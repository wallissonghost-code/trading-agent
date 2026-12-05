import test from 'node:test';
import assert from 'node:assert/strict';
import {diagnosePaperEntries} from './paper-entry-risk-study.js';
const event=(symbol,side,time,pnl=null,fee=.1)=>({symbol,side,time,price:100,quantity:1,fee,realizedPnl:pnl,simulated:true,candleCloseTime:1000});
const decision=(symbol,ema9,ema21,atr14,rsi14=60)=>({symbol,action:'BUY',simulated:true,candleCloseTime:1000,ema9,ema21,atr14,rsi14,price:100});
test('matches BUY decisions, labels weak EMA and calculates fees without double subtract',()=>{
 const v=diagnosePaperEntries([event('SOLUSDT','SELL','2026-12-01T10:05:00Z',-1,.2),event('SOLUSDT','BUY','2026-12-01T10:00:00Z',null,.1)],[decision('SOLUSDT',100.1,100,1,67)]);
 const x=v.robots[2];
 assert.equal(x.pairedExits,1);assert.equal(x.weakTrendExits,1);assert.equal(x.weakTrendLosses,1);
 assert.equal(x.sumNetPnl,-1);assert.equal(x.sumFees,.3);assert.equal(x.sumGrossBeforeFees,-.7);
 assert.equal(x.feePctOfEntryNotional,.3);assert.equal(x.highRsiLosses,1);
 assert.equal(x.modeledStopAtrMultiples,2);
});
test('missing indicators produce unknown not a weak trend',()=>{
 const v=diagnosePaperEntries([event('ETHUSDT','BUY','2026-12-01T10:00:00Z'),event('ETHUSDT','SELL','2026-12-01T10:05:00Z',-1)],[]);
 assert.equal(v.robots[1].exitsMissingEntryIndicators,1);
 assert.equal(v.robots[1].weakTrendExits,0);
});
test('ambiguous repeated entry is excluded rather than assigned arbitrarily',()=>{
 const v=diagnosePaperEntries([event('BTCUSDT','BUY','2026-12-01T10:00:00Z'),event('BTCUSDT','BUY','2026-12-01T10:01:00Z'),event('BTCUSDT','SELL','2026-12-01T10:05:00Z',-1)],[]);
 assert.equal(v.robots[0].ambiguousExits,1);assert.equal(v.robots[0].pairedExits,0);
});
test('zero fees are supported; missing fees not fabricated',()=>{
 const v=diagnosePaperEntries([event('ETHUSDT','BUY','2026-12-01T10:00:00Z',null,0),event('ETHUSDT','SELL','2026-12-01T10:05:00Z',1,0)],[decision('ETHUSDT',102,100,1)]);
 assert.equal(v.robots[1].sumFees,0);
 assert.equal(v.robots[1].strongerTrendExits,1);
 assert.equal(v.realOrdersEnabled,false);
});
test('rejects invalid config and preserves original records',()=>{
 const trade=[event('BTCUSDT','BUY','2026-12-01T10:00:00Z')],before=JSON.stringify(trade);
 assert.throws(()=>diagnosePaperEntries(trade,[],{weakSpreadAtrThreshold:-1}));
 diagnosePaperEntries(trade,[]);
 assert.equal(JSON.stringify(trade),before);
});
