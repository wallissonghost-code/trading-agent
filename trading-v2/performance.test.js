import test from 'node:test';
import assert from 'node:assert/strict';
import {performance,diagnosePaperLosses,researchPaperRoundTrips} from './performance.js';
test('empty portfolio analytics never invent results',()=>{
 const r=performance([]);
 assert.equal(r.closed,0);assert.equal(r.winRate,null);
 assert.equal(r.curve.length,1);assert.equal(r.netPnl,0);
 assert.equal(r.learningMode,'observation_only');
});
test('calculates closed-trade stats and realized equity curve',()=>{
 const r=performance([
 {side:'SELL',symbol:'BTCUSDT',realizedPnl:-40,time:'2026-01-02T00:00:00Z'},
 {side:'BUY',symbol:'BTCUSDT',realizedPnl:null,time:'2026-01-01T00:00:00Z'},
 {side:'SELL',symbol:'BTCUSDT',realizedPnl:60,time:'2026-01-01T00:00:00Z'},
 {side:'SELL',symbol:'ETHUSDT',realizedPnl:20,time:'2026-01-03T00:00:00Z'}
 ]);
 assert.equal(r.closed,3);assert.equal(r.winRate,66.67);
 assert.equal(r.averageWin,40);assert.equal(r.averageLoss,40);
 assert.equal(r.profitFactor,2);assert.equal(r.netPnl,40);
 assert.deepEqual(r.curve.map(x=>x.equity),[10000,10060,10020,10040]);
 assert.equal(r.bySymbol.BTCUSDT.closed,2);
});

test('per-agent metrics measure realized risk and never allocate imaginary capital',()=>{
 const trades=[
  {side:'SELL',symbol:'BTCUSDT',realizedPnl:100,time:'2026-01-01T00:00:00Z'},
  {side:'SELL',symbol:'BTCUSDT',realizedPnl:-70,time:'2026-01-02T00:00:00Z'},
  {side:'SELL',symbol:'BTCUSDT',realizedPnl:-50,time:'2026-01-03T00:00:00Z'},
  {side:'SELL',symbol:'ETHUSDT',realizedPnl:30,time:'2026-01-02T00:00:00Z'},
  {side:'BUY',symbol:'SOLUSDT',realizedPnl:null,time:'2026-01-02T00:00:00Z'}
 ];
 const r=performance(trades);
 assert.equal(r.bySymbol.BTCUSDT.closed,3);
 assert.equal(r.bySymbol.BTCUSDT.netPnl,-20);
 assert.equal(r.bySymbol.BTCUSDT.grossProfit,100);
 assert.equal(r.bySymbol.BTCUSDT.grossLoss,120);
 assert.equal(r.bySymbol.BTCUSDT.profitFactor,0.83);
 assert.equal(r.bySymbol.BTCUSDT.maxRealizedDrawdown,120);
 assert.equal(r.bySymbol.BTCUSDT.averageRealizedPnl,-6.67);
 assert.equal(r.bySymbol.ETHUSDT.maxRealizedDrawdown,0);
 assert.equal(r.bySymbol.ETHUSDT.profitFactor,null);
 assert.equal(r.bySymbol.SOLUSDT.closed,0);
 assert.equal(r.bySymbol.SOLUSDT.maxRealizedDrawdown,null);
 assert.equal(r.bySymbol.SOLUSDT.averageRealizedPnl,null);
 assert.equal(r.bySymbol.BTCUSDT.openPositionsExcluded,true);
 assert.equal(r.learningMode,'observation_only');
 assert.equal(r.mode,'PAPER_ONLY');
});
test('closed-trade drawdown sorts by execution time and leaves original ledger untouched',()=>{
 const trades=[
  {side:'SELL',symbol:'SOLUSDT',realizedPnl:-40,time:'2026-02-03T00:00:00Z'},
  {side:'SELL',symbol:'SOLUSDT',realizedPnl:80,time:'2026-02-01T00:00:00Z'},
  {side:'SELL',symbol:'SOLUSDT',realizedPnl:20,time:'2026-02-02T00:00:00Z'}
 ];
 const copy=structuredClone(trades);
 const s=performance(trades).bySymbol.SOLUSDT;
 assert.equal(s.maxRealizedDrawdown,40);
 assert.equal(s.netPnl,60);
 assert.deepEqual(trades,copy);
});

test('paper loss diagnostic attributes exit reasons and does not double-count fees',()=>{
 const ledger=[
  {symbol:'BTCUSDT',side:'BUY',reason:'EMA_RSI_WATCH_LONG',fee:2,realizedPnl:null},
  {symbol:'BTCUSDT',side:'SELL',reason:'STOP_LOSS',fee:2,realizedPnl:-10},
  {symbol:'BTCUSDT',side:'BUY',reason:'EMA_RSI_WATCH_LONG',fee:1,realizedPnl:null},
  {symbol:'BTCUSDT',side:'SELL',reason:'TAKE_PROFIT',fee:1,realizedPnl:5},
  {symbol:'ETHUSDT',side:'SELL',reason:'OTHER',fee:0.25,realizedPnl:-1}
 ];
 const original=structuredClone(ledger),r=diagnosePaperLosses(ledger);
 const a=r.bySymbol.BTCUSDT;
 assert.equal(a.closed,2);
 assert.equal(a.stopLossCount,1);
 assert.equal(a.takeProfitCount,1);
 assert.equal(a.stopLossRate,50);
 assert.equal(a.stopLossPnl,-10);
 assert.equal(a.takeProfitPnl,5);
 assert.equal(a.recordedFees,6);
 assert.equal(a.recordedBuyFees,3);
 assert.equal(a.recordedSellFees,3);
 assert.equal(a.feeInterpretation,'already_included_in_realized_pnl_do_not_subtract_again');
 assert.equal(a.causalConclusion,'NOT_ESTABLISHED');
 assert.equal(r.autoStrategyChanges,false);
 assert.equal(r.realOrdersEnabled,false);
 assert.equal(r.bySymbol.ETHUSDT.otherExitCount,1);
 assert.equal(r.bySymbol.SOLUSDT.stopLossRate,null);
 assert.deepEqual(ledger,original);
});
test('missing fees are explicitly unknown instead of misleading zero',()=>{
 const p=diagnosePaperLosses([{symbol:'SOLUSDT',side:'SELL',reason:'STOP_LOSS',realizedPnl:-12}]);
 assert.equal(p.bySymbol.SOLUSDT.recordedFees,null);
 assert.equal(p.bySymbol.SOLUSDT.feeCoverageComplete,false);
});

test('round-trip research separates gross price movement, fees and holding time',()=>{
 const start=1800000299999;
 const t=(symbol,side,offset,price,fee,pnl,reason)=>({
  symbol,side,candleCloseTime:start+offset*300000,price,fee,
  quantity:1,realizedPnl:pnl,reason,simulated:true
 });
 const ledger=[
  t('BTCUSDT','SELL',3,90,0.1,-10.2,'STOP_LOSS'),
  t('BTCUSDT','BUY',0,100,0.1,null,'EMA_RSI_WATCH_LONG'),
  t('BTCUSDT','BUY',4,100,0.1,null,'EMA_RSI_WATCH_LONG'),
  t('BTCUSDT','SELL',6,105,0.1,4.8,'TAKE_PROFIT'),
  t('ETHUSDT','SELL',1,75,0.1,-3,'STOP_LOSS')
 ];
 const original=structuredClone(ledger);
 const r=researchPaperRoundTrips(ledger),b=r.bySymbol.BTCUSDT;
 assert.equal(b.matched,2);
 assert.equal(b.stops,1);
 assert.equal(b.targets,1);
 assert.equal(b.netPnl,-5.4);
 assert.equal(b.grossPriceMove,-5);
 assert.equal(b.pairedFees,0.4);
 assert.equal(b.averageStopHoldMinutes,15);
 assert.equal(b.averageTargetHoldMinutes,10);
 assert.equal(b.stopDistanceFromEntry,null);
 assert.equal(b.entryVolatilityATR,null);
 assert.equal(r.bySymbol.ETHUSDT.unmatchedExits,1);
 assert.equal(r.autoStrategyChanges,false);
 assert.equal(r.realOrdersEnabled,false);
 assert.deepEqual(ledger,original);
});
test('round trip integrity excludes mismatched, duplicated, ambiguous and missing data',()=>{
 const mk=(side,close,quantity,fee,pnl)=>({side,symbol:'SOLUSDT',candleCloseTime:close,quantity,price:10,fee,realizedPnl:pnl});
 const one=1800000299999;
 const qty=researchPaperRoundTrips([mk('BUY',one,1,0.01,null),mk('SELL',one+300000,2,0.02,-0.03)]);
 assert.equal(qty.bySymbol.SOLUSDT.invalidPairs,1);
 assert.equal(qty.bySymbol.SOLUSDT.matched,0);
 const double=researchPaperRoundTrips([mk('BUY',one,1,0.01,null),mk('BUY',one+300000,1,0.01,null),mk('SELL',one+600000,1,0.01,-0.02)]);
 assert.equal(double.bySymbol.SOLUSDT.invalidPairs,1);
 const fees=researchPaperRoundTrips([mk('BUY',one,1,null,null),mk('SELL',one+300000,1,0.01,-0.01)]);
 assert.equal(fees.bySymbol.SOLUSDT.invalidPairs,1);
 const missing=researchPaperRoundTrips([mk('BUY',one,1,0.01,null),mk('SELL',one+300000,1,0.01,null)]);
 assert.equal(missing.bySymbol.SOLUSDT.invalidPairs,1);
 const open=researchPaperRoundTrips([mk('BUY',one,1,0.01,null)]);
 assert.equal(open.bySymbol.SOLUSDT.unmatchedEntries,1);
});

test('future entry evidence is included only from explicitly recorded and verified BUY data',()=>{
 const start=1800000299999;
 const buy={symbol:'ETHUSDT',side:'BUY',candleCloseTime:start,time:'2027-01-01T00:00:00Z',
  quantity:1,price:100,fee:0.1,realizedPnl:null,entryEvidence:{
   version:1,source:'RECORDED_AT_PAPER_ENTRY',entryCandleCloseTime:start,
   initialStop:95,initialTarget:110,atr14:2.5
  }};
 const sell={symbol:'ETHUSDT',side:'SELL',candleCloseTime:start+300000,quantity:1,price:103,fee:0.1,
  realizedPnl:2.8,reason:'TAKE_PROFIT'};
 const r=researchPaperRoundTrips([sell,buy]).bySymbol.ETHUSDT;
 assert.equal(r.matched,1);
 assert.equal(r.entriesWithEvidence,1);
 assert.equal(r.stopDistanceFromEntry,5);
 assert.equal(r.targetDistanceFromEntry,10);
 assert.equal(r.entryVolatilityATR,2.5);
 assert.equal(r.averageStopDistanceAtr,2);
 assert.equal(r.evidenceCoveragePct,100);
 const legacy=researchPaperRoundTrips([sell,{...buy,entryEvidence:undefined}]).bySymbol.ETHUSDT;
 assert.equal(legacy.matched,1);
 assert.equal(legacy.entriesWithEvidence,0);
 assert.equal(legacy.entryVolatilityATR,null);
 assert.equal(legacy.stopDistanceFromEntry,null);
 assert.equal(legacy.evidenceCoveragePct,0);
 const tampered=researchPaperRoundTrips([sell,{...buy,entryEvidence:{...buy.entryEvidence,entryCandleCloseTime:start+300000}}]).bySymbol.ETHUSDT;
 assert.equal(tampered.entriesWithEvidence,0);
});
