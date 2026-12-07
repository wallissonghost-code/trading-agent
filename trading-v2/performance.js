// Pure analytical summaries for PAPER trading only. No strategy mutations or live orders.
export function performance(trades=[],startingCash=10000){
 const sells=trades.filter(t=>t?.side==='SELL'&&Number.isFinite(Number(t.realizedPnl)));
 const wins=sells.filter(t=>Number(t.realizedPnl)>0);
 const losses=sells.filter(t=>Number(t.realizedPnl)<0);
 const sum=arr=>arr.reduce((total,x)=>total+Number(x.realizedPnl),0);
 const profit=sum(wins),loss=-sum(losses),net=sum(sells);
 const round=(n)=>Math.round(n*100)/100;
 const chron=[...sells].sort((a,b)=>Number(a.candleCloseTime||Date.parse(a.time)||0)-Number(b.candleCloseTime||Date.parse(b.time)||0));
 let equity=startingCash;
 const curve=[{time:null,equity:startingCash}];
 for(const sell of chron){equity+=Number(sell.realizedPnl);curve.push({time:sell.time||null,equity:round(equity)});}
 // Per-agent risk is calculated only from *closed* paper trades. Starting from
 // zero realized PnL avoids inventing an allocation of shared portfolio capital.
 // Open-position mark-to-market risk is not represented by this drawdown.
 const summary=group=>{
  const ordered=[...group].sort((a,b)=>Number(a.candleCloseTime||Date.parse(a.time)||0)-Number(b.candleCloseTime||Date.parse(b.time)||0));
  const winning=ordered.filter(t=>Number(t.realizedPnl)>0);
  const losing=ordered.filter(t=>Number(t.realizedPnl)<0);
  const grossProfit=sum(winning),grossLoss=-sum(losing);
  let realized=0,peak=0,drawdown=0;
  for(const trade of ordered){
   realized+=Number(trade.realizedPnl);
   peak=Math.max(peak,realized);
   drawdown=Math.max(drawdown,peak-realized);
  }
  return {
   closed:ordered.length,wins:winning.length,losses:losing.length,
   netPnl:round(sum(ordered)),
   winRate:ordered.length?round(winning.length/ordered.length*100):null,
   grossProfit:round(grossProfit),grossLoss:round(grossLoss),
   profitFactor:grossLoss>0?round(grossProfit/grossLoss):null,
   averageRealizedPnl:ordered.length?round(sum(ordered)/ordered.length):null,
   maxRealizedDrawdown:ordered.length?round(drawdown):null,
   riskBasis:'closed_paper_trades_only',openPositionsExcluded:true
  };
 };
 const bySymbol=Object.fromEntries(['BTCUSDT','ETHUSDT','SOLUSDT'].map(symbol=>[symbol,summary(sells.filter(t=>t.symbol===symbol))]));
 return {mode:'PAPER_ONLY',basis:'realized_trades_only',closed:sells.length,winRate:sells.length?round(wins.length/sells.length*100):null,averageWin:wins.length?round(profit/wins.length):null,averageLoss:losses.length?round(loss/losses.length):null,profitFactor:loss>0?round(profit/loss):null,netPnl:round(net),curve,bySymbol,partialHistory:false,learningMode:'observation_only',newsTradingEnabled:false};
}

// Research-only loss attribution from the original PAPER ledger. Fees are
// already included in realizedPnl of closed SELL trades; never deduct twice.
export function diagnosePaperLosses(trades=[]){
 const symbols=['BTCUSDT','ETHUSDT','SOLUSDT'];
 const round=n=>Math.round(n*100)/100;
 const bySymbol=Object.fromEntries(symbols.map(symbol=>{
  const records=trades.filter(t=>t?.symbol===symbol&&(t.side==='BUY'||t.side==='SELL'));
  const closed=records.filter(t=>t.side==='SELL'&&t.realizedPnl!==null&&t.realizedPnl!==undefined&&Number.isFinite(Number(t.realizedPnl)));
  const stops=closed.filter(t=>t.reason==='STOP_LOSS');
  const targets=closed.filter(t=>t.reason==='TAKE_PROFIT');
  const other=closed.filter(t=>t.reason!=='STOP_LOSS'&&t.reason!=='TAKE_PROFIT');
  const sumPnl=rows=>rows.reduce((v,t)=>v+Number(t.realizedPnl),0);
  const fees=rows=>rows.reduce((v,t)=>v+(Number.isFinite(Number(t.fee))&&Number(t.fee)>=0?Number(t.fee):0),0);
  const missingFees=records.some(t=>t.fee===null||t.fee===undefined||!Number.isFinite(Number(t.fee))||Number(t.fee)<0);
  const buy=records.filter(t=>t.side==='BUY'),sell=records.filter(t=>t.side==='SELL');
  const totalFees=fees(records);
  return [symbol,{
   closed:closed.length,stopLossCount:stops.length,takeProfitCount:targets.length,
   otherExitCount:other.length,
   stopLossRate:closed.length?round(stops.length/closed.length*100):null,
   stopLossPnl:round(sumPnl(stops)),takeProfitPnl:round(sumPnl(targets)),
   otherExitPnl:round(sumPnl(other)),
   recordedFees:missingFees?null:round(totalFees),
   recordedBuyFees:missingFees?null:round(fees(buy)),
   recordedSellFees:missingFees?null:round(fees(sell)),
   feeCoverageComplete:!missingFees,
   feeInterpretation:'already_included_in_realized_pnl_do_not_subtract_again',
   diagnosisBasis:'paper_ledger_observed_exits_only',causalConclusion:'NOT_ESTABLISHED',
   samplePartial:false,autoStrategyChanges:false
  }];
 }));
 return {mode:'PAPER_LOSS_RESEARCH_ONLY',basis:'recorded_paper_ledger',
  bySymbol,newsTradingEnabled:false,realOrdersEnabled:false,autoStrategyChanges:false,
  note:'Stop counts and recorded fees describe past PAPER exits; they do not prove entry quality, slippage, future performance, or the cause of losses. Realized PnL already includes simulated entry and exit fees.'};
}

 
// Read-only, reproducible forensic research. Pair BUY->SELL for each symbol
// chronologically; never manufacture an opening trade when the ledger is partial.
// Distance of the original stop/target and market volatility were not saved in
// the trade ledger. Neither can be inferred from just entry/exit fills.
export function researchPaperRoundTrips(trades=[]){
 const symbols=['BTCUSDT','ETHUSDT','SOLUSDT'];
 const round=(n,d=2)=>Number(n.toFixed(d));
 const totals=Object.fromEntries(symbols.map(symbol=>[symbol,{
  matched:0,unmatchedExits:0,unmatchedEntries:0,invalidPairs:0,
  stops:0,targets:0,otherExits:0,netPnl:0,grossPriceMove:0,
  pairedFees:0,stopHoldMinutes:0,targetHoldMinutes:0,
  stopGrossMove:0,targetGrossMove:0,stopFees:0,targetFees:0,
  entriesWithEvidence:0,stopDistancePercentSum:0,targetDistancePercentSum:0,entryAtrSum:0,stopDistanceAtrSum:0
 }]));
 const pending=new Map();
 const stamp=t=>Number.isSafeInteger(t?.candleCloseTime)?t.candleCloseTime:Date.parse(t?.time);
 const ordered=trades.filter(t=>symbols.includes(t?.symbol)&&['BUY','SELL'].includes(t.side))
  .map((trade,index)=>({trade,index,ms:stamp(trade)}))
  .sort((a,b)=>(Number.isFinite(a.ms)?a.ms:Infinity)-(Number.isFinite(b.ms)?b.ms:Infinity)||a.index-b.index);
 for(const {trade:t,ms} of ordered){
  const row=totals[t.symbol];
  if(t.side==='BUY'){
   // Multiple BUYs before a SELL are ambiguous without position IDs.
   if(pending.has(t.symbol)){
    const state=pending.get(t.symbol);
    pending.set(t.symbol,{ambiguous:true,trade:state.trade,ms:state.ms});
   }else pending.set(t.symbol,{ambiguous:false,trade:t,ms});
   continue;
  }
  const entry=pending.get(t.symbol);
  if(!entry){row.unmatchedExits++;continue;}
  pending.delete(t.symbol);
  const b=entry.trade;
  const quantity=Number(t.quantity),entryQuantity=Number(b.quantity);
  const ep=Number(b.price),xp=Number(t.price);
  const entryFee=Number(b.fee),exitFee=Number(t.fee);
  const pnl=Number(t.realizedPnl);
  if(entry.ambiguous||t.realizedPnl===null||t.realizedPnl===undefined||
   b.fee===null||b.fee===undefined||t.fee===null||t.fee===undefined||
   !Number.isFinite(ms)||!Number.isFinite(entry.ms)||ms<=entry.ms||
   ![quantity,entryQuantity,ep,xp,entryFee,exitFee,pnl].every(Number.isFinite)||
   quantity<=0||entryQuantity<=0||ep<=0||xp<=0||entryFee<0||exitFee<0||
   Math.abs(quantity-entryQuantity)>Math.max(1e-8,quantity*1e-6)){
   row.invalidPairs++;continue;
  }
  const gross=(xp-ep)*quantity,fees=entryFee+exitFee;
  // Existing ledger rounds the realized SELL PnL to cents.
  // Reject any mismatched pair instead of inventing gross-vs-fee attribution.
  if(Math.abs((gross-fees)-pnl)>0.02){row.invalidPairs++;continue;}
  const duration=(ms-entry.ms)/60000;
  row.matched++;
  row.netPnl+=pnl;row.grossPriceMove+=gross;row.pairedFees+=fees;
  const e=b.entryEvidence;
  if(e?.source==='RECORDED_AT_PAPER_ENTRY'&&e.version===1&&
     e.entryCandleCloseTime===b.candleCloseTime&&
     Number.isFinite(e.initialStop)&&e.initialStop>0&&e.initialStop<ep&&
     Number.isFinite(e.initialTarget)&&e.initialTarget>ep&&
     Number.isFinite(e.atr14)&&e.atr14>0){
    row.entriesWithEvidence++;
    row.stopDistancePercentSum+=(ep-e.initialStop)/ep*100;
    row.targetDistancePercentSum+=(e.initialTarget-ep)/ep*100;
    row.entryAtrSum+=e.atr14;
    row.stopDistanceAtrSum+=(ep-e.initialStop)/e.atr14;
  }
  if(t.reason==='STOP_LOSS'){
   row.stops++;row.stopHoldMinutes+=duration;row.stopGrossMove+=gross;row.stopFees+=fees;
  }else if(t.reason==='TAKE_PROFIT'){
   row.targets++;row.targetHoldMinutes+=duration;row.targetGrossMove+=gross;row.targetFees+=fees;
  }else row.otherExits++;
 }
 for(const [symbol] of pending)totals[symbol].unmatchedEntries++;
 const bySymbol=Object.fromEntries(symbols.map(symbol=>{
  const r=totals[symbol];
  return [symbol,{
   matched:r.matched,unmatchedExits:r.unmatchedExits,unmatchedEntries:r.unmatchedEntries,
   invalidPairs:r.invalidPairs,stops:r.stops,targets:r.targets,otherExits:r.otherExits,
   netPnl:round(r.netPnl),grossPriceMove:round(r.grossPriceMove),pairedFees:round(r.pairedFees),
   averageStopHoldMinutes:r.stops?round(r.stopHoldMinutes/r.stops,1):null,
   averageTargetHoldMinutes:r.targets?round(r.targetHoldMinutes/r.targets,1):null,
   averageStopGrossMove:r.stops?round(r.stopGrossMove/r.stops):null,
   averageTargetGrossMove:r.targets?round(r.targetGrossMove/r.targets):null,
   stopExitFees:round(r.stopFees),targetExitFees:round(r.targetFees),
   entriesWithEvidence:r.entriesWithEvidence,
   stopDistanceFromEntry:r.entriesWithEvidence?round(r.stopDistancePercentSum/r.entriesWithEvidence,4):null,
   targetDistanceFromEntry:r.entriesWithEvidence?round(r.targetDistancePercentSum/r.entriesWithEvidence,4):null,
   entryVolatilityATR:r.entriesWithEvidence?round(r.entryAtrSum/r.entriesWithEvidence,4):null,
   averageStopDistanceAtr:r.entriesWithEvidence?round(r.stopDistanceAtrSum/r.entriesWithEvidence,4):null,
   evidenceCoveragePct:r.matched?round(r.entriesWithEvidence/r.matched*100):null,
   causalInference:'NOT_ESTABLISHED'
  }];
 }));
 return {mode:'PAPER_ROUND_TRIP_RESEARCH',source:'recorded_paper_ledger',
  bySymbol,realOrdersEnabled:false,autoStrategyChanges:false,
  completeness:'MATCHED_PAIRS_ONLY',
  note:'Only unambiguous, consistent BUY/SELL pairs are used. Stop, target and ATR are reported only when recorded explicitly in future entryEvidence, never reconstructed for legacy trades. Realized PnL already includes simulated fees. Partial ledgers may omit earlier BUY events.'};
}
