// Observational, read-only matching of PAPER entry and exit events.
// Never alters portfolio state, exposure, stop, orders or gap locks.
import {analyzeEntryClustering} from './entry-clustering-study.js';
const symbols=['BTCUSDT','ETHUSDT','SOLUSDT'];
const finite=x=>typeof x==='number'&&Number.isFinite(x);
const round=(x,n=4)=>Number(x.toFixed(n));
export function correlateEntryClustersWithExits(trades,options={}){
 if(!Array.isArray(trades))throw new TypeError('PAPER ledger array required');
 const clusterReport=analyzeEntryClustering(trades,options);
 const prepared=trades.filter(t=>t?.simulated===true&&symbols.includes(t.symbol)&&
 ['BUY','SELL'].includes(t.side)&&Number.isFinite(Date.parse(t.time)))
 .map(t=>({...t,_ms:Date.parse(t.time)})).sort((a,b)=>a._ms-b._ms);
 const results=symbols.map(symbol=>{
  let active=null;let ambiguous=false;let unmatchedExits=0,ambiguousExits=0;
  const tradesClosed=[];
  const c=clusterReport.robots.find(x=>x.symbol===symbol);
  const entryIsCluster=ms=>c.clusters.some(g=>ms>=Date.parse(g.firstAt)&&ms<=Date.parse(g.lastAt));
  for(const event of prepared.filter(x=>x.symbol===symbol)){
   if(event.side==='BUY'){
    // Multiple buys before an exit make the pairing ambiguous; do not guess a fill.
    if(active)ambiguous=true;
    else active=event;
    continue;
   }
   if(!active){unmatchedExits++;continue;}
   if(ambiguous||!finite(event.realizedPnl)||!finite(event.quantity)||!finite(active.quantity)||
      Math.abs(event.quantity-active.quantity)>Math.max(1e-8,active.quantity*0.00001)){
    ambiguousExits++;active=null;ambiguous=false;continue;
   }
   tradesClosed.push({entryTime:new Date(active._ms).toISOString(),exitTime:new Date(event._ms).toISOString(),
    realizedPnl:event.realizedPnl,exitReason:typeof event.reason==='string'?event.reason:'UNKNOWN',
    entryClusterObserved:entryIsCluster(active._ms)});
   active=null;ambiguous=false;
  }
  const losses=tradesClosed.filter(x=>x.realizedPnl<0),wins=tradesClosed.filter(x=>x.realizedPnl>0);
  const lossByReason={};
  for(const x of losses)lossByReason[x.exitReason]=(lossByReason[x.exitReason]||0)+1;
  const clusterClosures=tradesClosed.filter(x=>x.entryClusterObserved);
  const withoutClusters=tradesClosed.filter(x=>!x.entryClusterObserved);
  return {symbol,matchedClosedTrades:tradesClosed.length,matchedWins:wins.length,
   matchedLosses:losses.length,matchedRealizedPnl:round(tradesClosed.reduce((s,x)=>s+x.realizedPnl,0)),
   lossByReason,entryClustersObserved:c.clusters.length,
   clusteredClosedTrades:clusterClosures.length,clusteredLosses:clusterClosures.filter(x=>x.realizedPnl<0).length,
   nonClusteredClosedTrades:withoutClusters.length,nonClusteredLosses:withoutClusters.filter(x=>x.realizedPnl<0).length,
   unpairedExits:unmatchedExits,ambiguousExits,
   openOrIncompleteEntry:Boolean(active),comparisonPossible:clusterClosures.length>0&&withoutClusters.length>0,
   conclusion:c.clusters.length===0?'NO_ENTRY_CLUSTERS_OBSERVED':clusterClosures.length===0?'NO_CLUSTER_EXITS_MATCHED':'DESCRIPTIVE_ONLY'};
 });
 return {mode:'READ_ONLY_ENTRY_LOSS_CORRELATION',source:'SIMULATED_PERSISTED_LEDGER',
  robots:results,partialHistory:options.historyLimited===true,
  limitations:[
   'Only one-to-one BUY/SELL pairs with matching quantities are included; ambiguous events are excluded.',
   'No detected cluster does not prove that historical trading risk was low.',
   'The presence or absence of clustering does not prove causation or strategy edge.',
   'Limited or missing ledger history can prevent pairing; totals may differ from full portfolio state.',
   'Loss counts reflect realized paper events; mark-to-market open risk is excluded.'
  ],autoPromotionEnabled:false,orderExecutionEnabled:false,binaryOptionsEnabled:false};
}
