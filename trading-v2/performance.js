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
