import test from 'node:test';
import assert from 'node:assert/strict';
import {correlateEntryClustersWithExits} from './entry-loss-correlation.js';
const evt=(symbol,side,time,quantity=1,price=100,realizedPnl=null,reason=null)=>({symbol,side,time,quantity,price,realizedPnl,reason,simulated:true});
test('matches an entry and a stopped exit without falsely assigning clustered loss',()=>{
 const x=correlateEntryClustersWithExits([
 evt('ETHUSDT','SELL','2026-12-02T11:00:00Z',1,99,-1,'STOP_LOSS'),
 evt('ETHUSDT','BUY','2026-12-02T10:00:00Z')
 ]);
 assert.equal(x.robots[1].matchedLosses,1);
 assert.equal(x.robots[1].clusteredLosses,0);
 assert.equal(x.robots[1].lossByReason.STOP_LOSS,1);
 assert.equal(x.robots[1].comparisonPossible,false);
});
test('detects clusters and classifies paired losses without causal inference',()=>{
 const x=correlateEntryClustersWithExits([
 evt('SOLUSDT','BUY','2026-12-02T10:00:00Z'),
 evt('SOLUSDT','SELL','2026-12-02T10:04:00Z',1,99,-1,'STOP_LOSS'),
 evt('SOLUSDT','BUY','2026-12-02T10:10:00Z',1,100.1),
 evt('SOLUSDT','SELL','2026-12-02T11:00:00Z',1,101,.9,'TAKE_PROFIT'),
 evt('SOLUSDT','BUY','2026-12-02T13:00:00Z'),
 evt('SOLUSDT','SELL','2026-12-02T14:00:00Z',1,98,-2,'STOP_LOSS')
 ]);
 assert.equal(x.robots[2].matchedClosedTrades,3);
 assert.equal(x.robots[2].clusteredClosedTrades,2);
 assert.equal(x.robots[2].clusteredLosses,1);
 assert.equal(x.robots[2].nonClusteredLosses,1);
 assert.equal(x.robots[2].comparisonPossible,true);
});
test('does not invent pairing after gaps, multiple buys or mismatched quantities',()=>{
 const x=correlateEntryClustersWithExits([
 evt('BTCUSDT','SELL','2026-12-02T09:00:00Z',1,99,-1,'STOP_LOSS'),
 evt('BTCUSDT','BUY','2026-12-02T10:00:00Z'),
 evt('BTCUSDT','BUY','2026-12-02T10:05:00Z'),
 evt('BTCUSDT','SELL','2026-12-02T11:00:00Z',1,98,-2,'STOP_LOSS'),
 evt('BTCUSDT','BUY','2026-12-02T12:00:00Z',2),
 evt('BTCUSDT','SELL','2026-12-02T13:00:00Z',1,95,-5,'STOP_LOSS')
 ]);
 assert.equal(x.robots[0].unpairedExits,1);
 assert.equal(x.robots[0].ambiguousExits,2);
 assert.equal(x.robots[0].matchedClosedTrades,0);
});
test('does not change ledger and has no trading permissions',()=>{
 const ledger=[evt('BTCUSDT','BUY','2026-12-02T10:00:00Z')],save=JSON.stringify(ledger);
 const r=correlateEntryClustersWithExits(ledger,{historyLimited:true});
 assert.equal(JSON.stringify(ledger),save);
 assert.equal(r.partialHistory,true);
 assert.equal(r.orderExecutionEnabled,false);
 assert.equal(r.autoPromotionEnabled,false);
});
