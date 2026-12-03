import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeEntryClustering} from './entry-clustering-study.js';
const buy=(symbol,time,price,quantity=1)=>({symbol,side:'BUY',time,price,quantity,simulated:true});
test('flags nearby PAPER entries',()=>{
 const x=analyzeEntryClustering([buy('SOLUSDT','2026-12-02T14:00:00Z',100),
 buy('SOLUSDT','2026-12-02T14:05:00Z',100.1),buy('SOLUSDT','2026-12-02T14:10:00Z',100.15)]);
 assert.equal(x.robots[2].clusters.length,1);
 assert.equal(x.robots[2].clusters[0].entries,3);
 assert.equal(x.robots[2].clusters[0].cumulativeEntryNotionalUsd,300.25);
 assert.equal(x.orderExecutionEnabled,false);
});
test('does not group separated or distant entries',()=>{
 const x=analyzeEntryClustering([buy('ETHUSDT','2026-12-02T10:00:00Z',100),
 buy('ETHUSDT','2026-12-02T10:40:00Z',100.1),buy('ETHUSDT','2026-12-02T10:45:00Z',105)]);
 assert.equal(x.robots[1].clusters.length,0);
});
test('excludes sells, real events and invalid price',()=>{
 const t=buy('BTCUSDT','2026-12-02T10:00:00Z',60000,.01);
 const x=analyzeEntryClustering([t,{...t,simulated:false},{...t,side:'SELL'},{...t,price:NaN}]);
 assert.equal(x.robots[0].observedEntries,1);
});
test('is immutable and has no order execution',()=>{
 const input=[buy('BTCUSDT','2026-12-02T10:00:00Z',60000,.01)];
 const snapshot=JSON.stringify(input);
 const x=analyzeEntryClustering(input);
 assert.equal(JSON.stringify(input),snapshot);
 assert.equal(x.autoPromotionEnabled,false);
 assert.equal(x.binaryOptionsEnabled,false);
});
test('rejects invalid scope',()=>{
 assert.throws(()=>analyzeEntryClustering([], {windowMinutes:0}));
 assert.throws(()=>analyzeEntryClustering([], {capitalReferenceUsd:-100}));
});
