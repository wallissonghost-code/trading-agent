import test from 'node:test';
import assert from 'node:assert/strict';
import {performance} from './performance.js';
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
