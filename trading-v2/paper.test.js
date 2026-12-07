import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp,rm } from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import { createAccount,snapshot,processCandle,saveAccount,loadAccount,createPaperRunner,validatePaperRecovery,classifyPaperEntryBlock,assertPaperCandleContinuity,buildPaperEntryEvidence } from './paper.js';
import {generateMockCandles} from './engine.js';
function candles(base=100,end=Date.now()-300000){
 const rows=generateMockCandles(base,60);
 return rows.map((c,i)=>({...c,time:end-(59-i)*300000,closeTime:end-(59-i)*300000+299999}));
}
test('deduplicates the same closed candle',()=>{
 const a=createAccount(),cs=candles();
 assert.equal(processCandle(a,'BTCUSDT',cs).processed,true);
 assert.equal(processCandle(a,'BTCUSDT',cs).processed,false);
});
test('rejects unsupported markets',()=>assert.throws(()=>processCandle(createAccount(),'FAKEUSDT',candles()),/Unsupported/));
test('fills stops first if both stop and take hit, charges costs',()=>{
 const a=createAccount(),cs=candles(),last=cs.at(-1);
 a.cash=9000;
 a.positions.BTCUSDT={symbol:'BTCUSDT',entry:100,stop:95,take:110,quantity:10,cost:1001,openedAt:'today'};
 last.open=100;last.high=115;last.low=90;last.close=101;
 processCandle(a,'BTCUSDT',cs);
 assert.equal(a.positions.BTCUSDT,undefined);
 assert.equal(a.trades[0].reason,'STOP_LOSS');
 assert.ok(a.realizedPnl<0);
});
test('persist and restore account, no silent reset',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'paper-test-'));const path=join(dir,'paper.json');
 try{const a=createAccount();a.cash=9999;await saveAccount(path,a);assert.equal((await loadAccount(path)).cash,9999);}
 finally{await rm(dir,{recursive:true,force:true});}
});
test('paper runner works without any execution API',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'paper-run-'));const path=join(dir,'paper.json');
 try{const runner=createPaperRunner({path,fetchKlines:async()=>({candles:candles()})});
 await runner.init();const state=await runner.runOnce();
 assert.equal(state.executionEnabled,false);
 assert.equal(state.mode,'PAPER_ONLY');
 assert.equal(state.ready,true);
 assert.equal(state.trades.every(t=>t.simulated),true);}
 finally{await rm(dir,{recursive:true,force:true});}
});
test('account values reflect cash and marked positions',()=>{
 const a=createAccount();a.cash=8999;a.positions.BTCUSDT={symbol:'BTCUSDT',entry:100,quantity:10,cost:1001,stop:95,take:110};
 const s=snapshot(a,{BTCUSDT:105});assert.equal(s.equity,10049);
});

test('halts on persistence failure and does not commit an unsaved candle',async()=>{
 let writes=0;
 const runner=createPaperRunner({
   store:{kind:'test_remote',load:async()=>createAccount(),save:async()=>{writes++;throw Error('offline')}},
   fetchKlines:async()=>({candles:candles()})
 });
 await runner.init();
 const state=await runner.runOnce();
 assert.equal(writes,1);
 assert.equal(state.ready,false);
 assert.match(state.storageError,/offline/);
 assert.deepEqual(state.lastCandle,{});
 await assert.rejects(()=>runner.runOnce(),/halted/);
});

test('rejects stale or future candles before changing paper portfolio',()=>{
 const a=createAccount(),cs=candles();
 const before=structuredClone(a);
 assert.throws(()=>processCandle(a,'BTCUSDT',cs,{now:new Date(Date.now()+25*60*1000).toISOString()}),/Stale/);
 assert.deepEqual(a,before);
 assert.throws(()=>processCandle(a,'BTCUSDT',cs,{now:new Date(Date.now()-10*60*1000).toISOString()}),/future/);
 assert.deepEqual(a,before);
});
test('equity and per-agent unrealized return use mark prices, not entry prices',()=>{
 const a=createAccount();a.cash=8999;
 a.positions.BTCUSDT={symbol:'BTCUSDT',entry:100,quantity:10,cost:1001,stop:95,take:110};
 a.lastMarks.BTCUSDT=90;
 const state=snapshot(a);
 assert.equal(state.equity,9899);
 assert.equal(state.agentPnl.BTCUSDT.unrealizedPnl,-101.9);
 assert.equal(state.agentPnl.ETHUSDT.unrealizedPnl,0);
});

test('journals every processed candle including a WAIT decision without replay',()=>{
 const a=createAccount(),cs=candles();
 const result=processCandle(a,'BTCUSDT',cs);
 assert.equal(result.processed,true);
 assert.equal(a.lastDecision.symbol,'BTCUSDT');
 assert.equal(a.lastDecision.candleCloseTime,cs.at(-1).closeTime);
 assert.equal(a.lastDecision.simulated,true);
 assert.ok(['WAIT','BUY','SELL'].includes(a.lastDecision.action));
 assert.equal(typeof a.lastDecision.reason,'string');
 const original=structuredClone(a.lastDecision);
 assert.equal(processCandle(a,'BTCUSDT',cs).processed,false);
 assert.deepEqual(a.lastDecision,original);
});

test('each paper robot retains its own causal latest decision without overwriting other robots',()=>{
 const a=createAccount();
 const cs=candles();
 for(const symbol of ['BTCUSDT','ETHUSDT','SOLUSDT']){
  assert.equal(processCandle(a,symbol,cs).processed,true);
  assert.equal(a.lastDecisions[symbol].symbol,symbol);
  assert.equal(a.lastDecisions[symbol].candleCloseTime,cs.at(-1).closeTime);
  assert.equal(a.lastDecisions[symbol].entryGates.paperOnly,true);
 }
 const paper=snapshot(a);
 assert.deepEqual(Object.keys(paper.lastDecisions).sort(),['BTCUSDT','ETHUSDT','SOLUSDT']);
 assert.equal(paper.lastDecision.symbol,'SOLUSDT');
 assert.equal(paper.executionEnabled,false);
 const saved=structuredClone(a.lastDecisions.ETHUSDT);
 processCandle(a,'ETHUSDT',cs);
 assert.deepEqual(a.lastDecisions.ETHUSDT,saved);
});
test('existing portfolios without per-symbol decisions migrate in memory, preserving cash and trades',()=>{
 const a=createAccount();
 delete a.lastDecisions;
 a.cash=9800;a.trades=[{symbol:'BTCUSDT',side:'BUY',simulated:true}];
 const before=structuredClone(a.trades);
 const report=snapshot(a);
 assert.deepEqual(report.lastDecisions,{});
 assert.equal(report.cash,9800);
 assert.deepEqual(report.trades,before);
 processCandle(a,'ETHUSDT',candles());
 assert.equal(a.lastDecisions.ETHUSDT.symbol,'ETHUSDT');
 assert.deepEqual(a.trades.filter(x=>x.symbol==='BTCUSDT'),before);
});
test('paper decision reports risk and trend gates without changing the existing trade path',()=>{
 const a=createAccount();
 const cs=candles();
 processCandle(a,'ETHUSDT',cs);
 const d=a.lastDecisions.ETHUSDT;
 assert.equal(typeof d.entryGates.emaBullish,'boolean');
 assert.equal(typeof d.entryGates.rsiInBuyRange,'boolean');
 assert.equal(typeof d.entryGates.positionSlotsAvailable,'boolean');
 assert.ok(['EMA_TREND_NOT_BULLISH','RSI_OUTSIDE_BUY_RANGE','MAX_OPEN_POSITIONS','CAPITAL_OR_RISK_LIMIT','EMA_RSI_WATCH_LONG','NO_NEW_ENTRY'].includes(d.reason));
 assert.equal(d.simulated,true);
});


test('paper exposure diagnostic distinguishes an exhausted 50% limit without placing orders',()=>{
 assert.equal(classifyPaperEntryBlock({exposureBudget:0}),'PORTFOLIO_EXPOSURE_LIMIT');
 assert.equal(classifyPaperEntryBlock({exposureBudget:9.99}),'PORTFOLIO_EXPOSURE_LIMIT');
 assert.equal(classifyPaperEntryBlock({exposureBudget:30}),'CAPITAL_OR_RISK_LIMIT');
 const account=createAccount();
 assert.deepEqual(account.trades,[]);
 assert.deepEqual(account.positions,{});
});


test('missing 5-minute candles are recorded without backdated paper orders',()=>{
 const a=createAccount(),cs=candles();
 const earlier=cs.at(-1).closeTime-4*300000;
 a.lastCandle.ETHUSDT=earlier;
 const result=processCandle(a,'ETHUSDT',cs);
 assert.equal(result.processed,true);
 assert.equal(result.missedCandles,3);
 assert.equal(a.dataGaps.ETHUSDT.missedCandles,3);
 assert.equal(a.lastDecisions.ETHUSDT.reason,'DATA_GAP_RESUMED');
 assert.equal(a.trades.length,0);
 assert.equal(a.lastCandle.ETHUSDT,cs.at(-1).closeTime);
 const repeated=processCandle(a,'ETHUSDT',cs);
 assert.equal(repeated.processed,false);
 assert.equal(a.trades.length,0);
});
test('open paper position remains quarantined after a missed candle, and state persists',async()=>{
 const a=createAccount(),cs=candles(),latest=cs.at(-1);
 a.cash=8999;
 a.positions.BTCUSDT={symbol:'BTCUSDT',entry:100,quantity:10,cost:1001,stop:95,take:110};
 a.lastCandle.BTCUSDT=latest.closeTime-3*300000;
 latest.open=99;latest.low=90;latest.high=112;latest.close=100;
 const snapshotBefore={cash:a.cash,tradeCount:a.trades.length};
 const resumed=processCandle(a,'BTCUSDT',cs);
 assert.equal(resumed.missedCandles,2);
 assert.equal(resumed.locked,true);
 assert.equal(a.lastDecisions.BTCUSDT.reason,'DATA_GAP_POSITION_LOCK');
 assert.equal(a.cash,snapshotBefore.cash);
 assert.equal(a.trades.length,snapshotBefore.tradeCount);
 assert.ok(a.positions.BTCUSDT);
 const dir=await mkdtemp(join(tmpdir(),'gap-lock-'));const path=join(dir,'state.json');
 try{
  await saveAccount(path,a);
  const restored=await loadAccount(path);
  assert.equal(restored.gapLocks.BTCUSDT,true);
  const newer=candles(100,latest.closeTime+300000);
  const second=processCandle(restored,'BTCUSDT',newer,{now:new Date(newer.at(-1).closeTime+1000).toISOString()});
  assert.equal(second.reason,'DATA_GAP_POSITION_LOCK');
  assert.equal(restored.trades.length,0);
  assert.ok(restored.positions.BTCUSDT);
 }finally{await rm(dir,{recursive:true,force:true});}
});
test('existing paper account without gap metadata remains compatible',()=>{
 const old=createAccount();delete old.dataGaps;delete old.gapLocks;
 const cs=candles();
 assert.equal(processCandle(old,'SOLUSDT',cs).processed,true);
 assert.deepEqual(old.dataGaps,{});
 assert.deepEqual(old.gapLocks,{});
});


test('paper indicators refuse missing candles inside the latest 35-bar window',()=>{
 const a=createAccount(),cs=candles();
 cs.splice(cs.length-9,1);
 const original=structuredClone(a);
 assert.throws(()=>processCandle(a,'ETHUSDT',cs),/Incomplete paper market candle window/);
 assert.deepEqual(a,original);
 assert.equal(a.trades.length,0);
});
test('paper refuses distorted OHLC values and tampered candle intervals',()=>{
 const a=createAccount(),cs=candles();
 cs.at(-2).high=cs.at(-2).low-1;
 assert.throws(()=>processCandle(a,'SOLUSDT',cs),/Invalid paper market candle/);
 assert.deepEqual(a,createAccount());
 const bad=candles();
 bad.at(-3).closeTime-=1000;
 assert.throws(()=>assertPaperCandleContinuity(bad),/Invalid paper market candle/);
});
test('continuity validation accepts normal five-minute closed market windows',()=>{
 assert.equal(assertPaperCandleContinuity(candles()),true);
});
test('paper runner does not present uncommitted quotes when remote persistence fails',async()=>{
 const account=createAccount();
 account.cash=8999;
 account.positions.BTCUSDT={symbol:'BTCUSDT',entry:100,quantity:10,cost:1001,stop:90,take:120};
 const cs=candles();
 cs.at(-1).close=101;
 cs.at(-1).high=Math.max(cs.at(-1).high,cs.at(-1).close);
 cs.at(-1).low=Math.min(cs.at(-1).low,cs.at(-1).close);
 let saves=0;
 const runner=createPaperRunner({
  store:{kind:'fake_remote',load:async()=>account,save:async()=>{saves++;throw Error('disk unavailable')}},
  fetchKlines:async()=>({candles:cs})
 });
 await runner.init();
 const initial=runner.status();
 await runner.runOnce();
 const after=runner.status();
 assert.equal(saves,1);
 assert.equal(after.ready,false);
 assert.equal(after.equity,initial.equity);
 assert.equal(after.positions[0].markPrice,100);
 assert.equal(after.positions[0].entry,100);
});


test('runner sends exact processed candle evidence to persistence without replay',async()=>{
 const saved=[];
 const state=createAccount();
 const cs=candles();
 const runner=createPaperRunner({store:{
  kind:'remote',load:async()=>state,
  save:async(s,meta)=>saved.push({state:structuredClone(s),journal:structuredClone(meta.journal)})
 },fetchKlines:async()=>({candles:cs})});
 await runner.init();
 await runner.runOnce();
 assert.equal(saved.length,3);
 assert.deepEqual(saved.map(x=>x.journal.symbol),['BTCUSDT','ETHUSDT','SOLUSDT']);
 for(const x of saved){
  assert.equal(x.journal.previousClose,null);
  assert.equal(x.journal.candleCloseTime,cs.at(-1).closeTime);
  assert.equal(x.journal.action,x.state.lastDecisions[x.journal.symbol].action);
  assert.equal(x.journal.reason,x.state.lastDecisions[x.journal.symbol].reason);
 }
 await runner.runOnce();
 assert.equal(saved.length,3);
});
test('runner rolls back paper state on failed atomic candle journal transaction',async()=>{
 const cs=candles();
 let attempts=0;
 const runner=createPaperRunner({store:{kind:'remote',
  load:async()=>createAccount(),
  save:async()=>{attempts++;throw Error('journal transaction rejected');}
 },fetchKlines:async()=>({candles:cs})});
 await runner.init();
 const state=await runner.runOnce();
 assert.equal(attempts,1);
 assert.deepEqual(state.lastCandle,{});
 assert.equal(state.ready,false);
 assert.match(state.storageError,/journal transaction rejected/);
 await assert.rejects(()=>runner.runOnce(),/halted/);
});

test('recovery rejects regressed durable cursors and removed quarantine',()=>{
 const previous=createAccount();
 previous.lastCandle.BTCUSDT=1796541899999;
 previous.gapLocks.BTCUSDT=true;
 const old=createAccount();
 assert.throws(()=>validatePaperRecovery(previous,old),/cursor regression/);
 old.lastCandle.BTCUSDT=previous.lastCandle.BTCUSDT;
 assert.throws(()=>validatePaperRecovery(previous,old),/gap lock regression/);
 old.gapLocks.BTCUSDT=true;
 assert.equal(validatePaperRecovery(previous,old),old);
});
test('uncertain paper write reloads durable state without resending the write',async()=>{
 const cs=candles();
 let durable=createAccount(),saveCalls=0,readCalls=0;
 let now=new Date();
 const runner=createPaperRunner({
  store:{kind:'supabase',
    load:async()=>{readCalls++;return structuredClone(durable);},
    save:async(state)=>{saveCalls++;durable=structuredClone(state);if(saveCalls===1)throw Error('This operation was aborted');}
  },
  fetchKlines:async()=>({candles:cs}),clock:()=>now
 });
 await runner.init();
 const first=await runner.runOnce();
 assert.equal(first.ready,false);
 assert.equal(saveCalls,1);
 now=new Date(now.getTime()+5*60*1000+1);
 const resumed=await runner.runOnce();
 assert.equal(resumed.recovered,true);
 assert.equal(resumed.ready,true);
 assert.equal(resumed.lastCandle.BTCUSDT,cs.at(-1).closeTime);
 assert.equal(readCalls,2);
 assert.equal(saveCalls,1);
 await runner.runOnce();
 assert.equal(saveCalls,3);
});

test('recovery mutex prevents simultaneous reload and candle processing',async()=>{
 const cs=candles();
 let durable=createAccount(),loads=0,saves=0,unblock;
 let now=new Date();
 let hold=false;
 const gate=new Promise(resolve=>{unblock=resolve;});
 const runner=createPaperRunner({
  store:{kind:'supabase',
   load:async()=>{loads++;if(hold)await gate;return structuredClone(durable);},
   save:async state=>{saves++;durable=structuredClone(state);if(saves===1)throw Error('This operation was aborted');}
  },
  fetchKlines:async()=>({candles:cs}),clock:()=>now
 });
 await runner.init();
 const fault=await runner.runOnce();
 assert.equal(fault.ready,false);
 now=new Date(now.getTime()+300001);
 hold=true;
 const pending=runner.runOnce();
 const concurrent=await runner.runOnce();
 assert.deepEqual(concurrent,{skipped:true,reason:'busy'});
 assert.equal(loads,2);
 unblock();
 const restored=await pending;
 assert.equal(restored.recovered,true);
 assert.equal(restored.ready,true);
 assert.equal(saves,1);
 assert.equal(loads,2);
 await runner.runOnce();
 assert.equal(saves,3);
});

test('future paper BUY evidence captures exact placed stop target and indicators only',()=>{
 const pos={entry:100,stop:96,take:108,quantity:1,cost:100.1};
 const signal={atr14:2,rsi14:61,ema9:99.5,ema21:98.4};
 const at=1800000299999,position=structuredClone(pos),frozen=structuredClone(signal);
 const evidence=buildPaperEntryEvidence(pos,signal,at);
 assert.equal(evidence.version,1);
 assert.equal(evidence.source,'RECORDED_AT_PAPER_ENTRY');
 assert.equal(evidence.strategy,'EMA_RSI_V1');
 assert.equal(evidence.entryCandleCloseTime,at);
 assert.equal(evidence.initialStop,96);
 assert.equal(evidence.initialTarget,108);
 assert.equal(evidence.stopDistance,4);
 assert.equal(evidence.targetDistance,8);
 assert.equal(evidence.stopDistancePct,4);
 assert.equal(evidence.targetDistancePct,8);
 assert.equal(evidence.stopDistanceAtr,2);
 assert.equal(evidence.atr14,2);
 assert.equal(evidence.rsi14,61);
 assert.equal(evidence.ema9,99.5);
 assert.equal(evidence.ema21,98.4);
 assert.equal(evidence.feeRate,0.001);
 assert.equal(evidence.simulated,true);
 assert.deepEqual(pos,position);
 assert.deepEqual(signal,frozen);
});
test('missing indicator measurements remain null, never fabricated',()=>{
 const e=buildPaperEntryEvidence({entry:50,stop:48,take:54},{atr14:NaN,rsi14:undefined,ema9:Infinity,ema21:0},1800000299999);
 assert.equal(e.atr14,null);
 assert.equal(e.rsi14,null);
 assert.equal(e.ema9,null);
 assert.equal(e.stopDistanceAtr,null);
 assert.equal(e.ema21,0);
});
test('enriched BUY metadata persists unchanged and does not amend older trades',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'paper-entry-evidence-')),path=join(dir,'portfolio.json');
 try{
  const account=createAccount();
  const legacy={side:'BUY',symbol:'BTCUSDT',price:100,fee:0.1,simulated:true};
  account.trades.push(legacy);
  const entryEvidence=buildPaperEntryEvidence({entry:100,stop:95,take:110},{atr14:1.25,rsi14:62,ema9:101,ema21:99},1800000299999);
  account.trades.unshift({side:'BUY',symbol:'ETHUSDT',price:100,fee:0.1,simulated:true,entryEvidence});
  account.gapLocks.BTCUSDT=true;
  await saveAccount(path,account);
  const restored=await loadAccount(path);
  assert.deepEqual(restored.trades[0].entryEvidence,entryEvidence);
  assert.deepEqual(restored.trades[1],legacy);
  assert.equal(restored.gapLocks.BTCUSDT,true);
 }finally{await rm(dir,{force:true,recursive:true});}
});
