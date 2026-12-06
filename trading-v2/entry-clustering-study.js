// Read-only concentration research for PAPER entries; never sends orders or changes portfolio.
const PAIRS=['BTCUSDT','ETHUSDT','SOLUSDT'];
const finite=n=>typeof n==='number'&&Number.isFinite(n);
const round=(n,d=2)=>Number(n.toFixed(d));
export function analyzeEntryClustering(trades,{windowMinutes=30,maxPriceSpreadPct=.25,capitalReferenceUsd=10000}={}){
 if(!Array.isArray(trades)||!finite(windowMinutes)||windowMinutes<=0||windowMinutes>1440||
 !finite(maxPriceSpreadPct)||maxPriceSpreadPct<0||maxPriceSpreadPct>10||
 !finite(capitalReferenceUsd)||capitalReferenceUsd<=0)throw Error('Invalid study inputs');
 const buys=trades.filter(t=>t?.simulated===true&&t.side==='BUY'&&PAIRS.includes(t.symbol)&&
 finite(t.price)&&t.price>0&&finite(t.quantity)&&t.quantity>0&&Number.isFinite(Date.parse(t.time)))
 .map(t=>({symbol:t.symbol,time:Date.parse(t.time),price:t.price,notional:t.price*t.quantity}))
 .sort((a,b)=>a.time-b.time);
 const robots=PAIRS.map(symbol=>{
  const entries=buys.filter(x=>x.symbol===symbol),clusters=[];
  for(let i=0;i<entries.length;i++){
   const nearby=entries.slice(i).filter(x=>x.time-entries[i].time<=windowMinutes*60000);
   if(nearby.length<2)continue;
   const low=Math.min(...nearby.map(x=>x.price)),high=Math.max(...nearby.map(x=>x.price));
   if((high-low)/low*100>maxPriceSpreadPct)continue;
   const notional=nearby.reduce((s,x)=>s+x.notional,0);
   clusters.push({entries:nearby.length,firstAt:new Date(nearby[0].time).toISOString(),
   lastAt:new Date(nearby.at(-1).time).toISOString(),priceSpreadPct:round((high-low)/low*100,4),
   cumulativeEntryNotionalUsd:round(notional),entryNotionalToReferencePct:round(notional/capitalReferenceUsd*100),
   classification:'DENSE_ENTRIES_OBSERVED'});
   i+=nearby.length-1;
  }
  return {symbol,observedEntries:entries.length,clusters,
  observation:clusters.length?'REVIEW_ENTRY_CONCENTRATION':'NO_DENSE_CLUSTER_IN_SAMPLE'};
 });
 return {mode:'READ_ONLY_ENTRY_CLUSTER_RESEARCH',source:'SIMULATED_BUY_EVENTS',
 windowMinutes,maxPriceSpreadPct,capitalReferenceUsd,robots,
 limitations:['Entry clusters do not prove overlapping open positions or simultaneous risk.',
 'Historical capital reference is illustrative; partial ledger can omit older events.',
 'Video does not establish actual execution prices, returns or a verified win rate.'],
 orderExecutionEnabled:false,autoPromotionEnabled:false,binaryOptionsEnabled:false};
}
