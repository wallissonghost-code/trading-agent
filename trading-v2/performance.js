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
