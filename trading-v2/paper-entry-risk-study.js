// Observational PAPER entry research: fee drag, EMA spread relative to ATR, RSI.
// Sources: durable PAPER ledger + the exact BUY decision's recorded closed candle.
// No actual historical stop is reconstructed; the ATR calculation is explicitly theoretical.
const pairs=['BTCUSDT','ETHUSDT','SOLUSDT'];
const finite=n=>typeof n==='number'&&Number.isFinite(n);
const r=(v,d=4)=>finite(v)?Number(v.toFixed(d)):null;
const key=e=>e.symbol+'|'+e.candleCloseTime;
export function diagnosePaperEntries(trades,decisions,{weakSpreadAtrThreshold=.5,highRsiThreshold=65,historyLimited=false}={}){
 if(!Array.isArray(trades)||!Array.isArray(decisions)||!finite(weakSpreadAtrThreshold)||weakSpreadAtrThreshold<=0||
 !finite(highRsiThreshold)||highRsiThreshold<50||highRsiThreshold>100)throw Error('Invalid entry diagnosis inputs');
 const decisionsByKey=new Map();
 for(const d of decisions){
  if(d?.simulated===true&&d.action==='BUY'&&pairs.includes(d.symbol)&&Number.isSafeInteger(d.candleCloseTime))
   decisionsByKey.set(key(d),d);
 }
 const events=trades.filter(x=>x?.simulated===true&&pairs.includes(x.symbol)&&['BUY','SELL'].includes(x.side)&&
  Number.isFinite(Date.parse(x.time))).sort((a,b)=>Date.parse(a.time)-Date.parse(b.time));
 const robots=pairs.map(symbol=>{
  const entries=events.filter(x=>x.symbol===symbol&&x.side==='BUY');
  const exits=events.filter(x=>x.symbol===symbol&&x.side==='SELL');
  let active=null,ambiguous=false,unpairedExits=0,unmatchedIndicatorEntries=0,ambiguousExits=0;
  const paired=[];
  for(const e of events.filter(x=>x.symbol===symbol)){
   if(e.side==='BUY'){if(active)ambiguous=true;else active=e;continue;}
   if(!active){unpairedExits++;continue;}
   if(ambiguous||!finite(active.quantity)||!finite(e.quantity)||
     Math.abs(active.quantity-e.quantity)>Math.max(1e-8,active.quantity*.00001)||
     !finite(e.realizedPnl)||!finite(active.fee)||!finite(e.fee)||
     !finite(active.price)||active.price<=0){
    ambiguousExits++;active=null;ambiguous=false;continue;
   }
   const d=decisionsByKey.get(key(active));
   const indicatorsAvailable=finite(d?.ema9)&&finite(d?.ema21)&&finite(d?.atr14)&&d.atr14>0&&
    finite(d?.rsi14)&&finite(d?.price)&&d.price>0;
   const spreadAtr=indicatorsAvailable?(d.ema9-d.ema21)/d.atr14:null;
   const weakTrend=indicatorsAvailable?spreadAtr<weakSpreadAtrThreshold:null;
   const theoreticalStopDistance=indicatorsAvailable?Math.max(2*d.atr14,.002*d.price):null;
   // The stored realizedPnl already includes both fees; never subtract them again.
   const totalFees=active.fee+e.fee;
   paired.push({pnl:e.realizedPnl,fees:totalFees,grossBeforeFees:e.realizedPnl+totalFees,
    entryNotional:active.price*active.quantity,weakTrend,spreadAtr,indicatorsAvailable,
    highRsi:indicatorsAvailable?d.rsi14>=highRsiThreshold:null,
    atrStopProxy:indicatorsAvailable?theoreticalStopDistance/d.atr14:null});
   active=null;ambiguous=false;
  }
  const known=paired.filter(x=>x.indicatorsAvailable),weak=known.filter(x=>x.weakTrend),strong=known.filter(x=>!x.weakTrend);
  // Frozen descriptive partitions. Compare both sides; never infer improvement from a single bucket.
  const bucket=(items)=>({
    closes:items.length,
    wins:items.filter(x=>x.pnl>0).length,
    losses:items.filter(x=>x.pnl<0).length,
    winRatePct:items.length?r(items.filter(x=>x.pnl>0).length/items.length*100,2):null,
    netPnl:r(items.reduce((a,x)=>a+x.pnl,0),2),
    avgPnl:items.length?r(items.reduce((a,x)=>a+x.pnl,0)/items.length,4):null,
    totalFees:r(items.reduce((a,x)=>a+x.fees,0),4)
  });
  const highRsi=known.filter(x=>x.highRsi),lowRsi=known.filter(x=>!x.highRsi);
  const segments={
    weakTrend:bucket(weak),strongerTrend:bucket(strong),
    highRsi:bucket(highRsi),lowerRsi:bucket(lowRsi)
  };
  const comparisonsReady={
    emaSpread:weak.length>=10&&strong.length>=10,
    rsi:highRsi.length>=10&&lowRsi.length>=10
  };
  const lossCount=x=>x.filter(y=>y.pnl<0).length;
  const sum=(list,field)=>list.reduce((a,x)=>a+x[field],0);
  return {symbol,recordedEntries:entries.length,recordedExits:exits.length,pairedExits:paired.length,
   unpairedExits,ambiguousExits,openOrIncompleteEntry:Boolean(active),
   exitsWithEntryIndicators:known.length,exitsMissingEntryIndicators:paired.length-known.length,
   weakTrendExits:weak.length,weakTrendLosses:lossCount(weak),
   strongerTrendExits:strong.length,strongerTrendLosses:lossCount(strong),
   highRsiExits:known.filter(x=>x.highRsi).length,
   highRsiLosses:lossCount(known.filter(x=>x.highRsi)),
   sumNetPnl:r(sum(paired,'pnl'),2),sumFees:r(sum(paired,'fees'),4),
   sumGrossBeforeFees:r(sum(paired,'grossBeforeFees'),4),
   feePctOfEntryNotional:sum(paired,'entryNotional')>0?r(sum(paired,'fees')/sum(paired,'entryNotional')*100,4):null,
   modeledStopAtrMultiples:known.length?r(known.reduce((s,x)=>s+x.atrStopProxy,0)/known.length,2):null,
   weakTrendMeanNetPnl:weak.length?r(sum(weak,'pnl')/weak.length,4):null,
   strongerTrendMeanNetPnl:strong.length?r(sum(strong,'pnl')/strong.length,4):null,
   segments,comparisonsReady,
   assessment:known.length<10?'INSUFFICIENT_INDICATOR_SAMPLE':'DESCRIPTIVE_ONLY'};
 });
 return {mode:'PAPER_ENTRY_RISK_DIAGNOSTICS',source:'PERSISTED_LEDGER_AND_BUY_DECISIONS',
  thresholds:{weakSpreadAtrThreshold,highRsiThreshold,optimized:false},historyLimited,
  robots,limitations:[
   'EMA spread divided by ATR and RSI thresholds are fixed research descriptors, not validated trading filters.',
   'The modeled stop equals max(2×ATR14,0.2% of price); actual historic stop prices are not stored in the trade ledger.',
   'Fees are already included in realized PnL. Gross before fees is an accounting approximation, not market slippage.',
   'Missing decision records, ambiguous BUY/SELL pairing or capped history reduce coverage.',
   'Open positions, gap locks, intrabar order book impact and any unrecorded costs are excluded.',
   'Partitioned comparisons require at least 10 settled entries per group even for preliminary discussion.',
   'Descriptive differences do not prove cause, learning or out-of-sample profitability.'
  ],orderExecutionEnabled:false,autoPromotionEnabled:false,realOrdersEnabled:false};
}
