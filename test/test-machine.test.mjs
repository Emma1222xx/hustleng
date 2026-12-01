import test from 'node:test';
import assert from 'node:assert/strict';
import { initial,actions,advance,balances,REWARD } from '../test-machine.mjs';
const walk=(...steps)=>steps.reduce(advance,initial());
test('happy path has no reward until approval and no paid balance until simulated payment',()=>{
  assert.deepEqual(balances(walk('create','fund','claim','submit')),{approved:0,requested:0,paid:0});
  assert.deepEqual(balances(walk('create','fund','claim','submit','approve','request')),{approved:REWARD,requested:REWARD,paid:0});
  const s=walk('create','fund','claim','submit','approve','request','pay');
  assert.equal(s.stage,'paid');assert.deepEqual(balances(s),{approved:REWARD,requested:0,paid:REWARD});
  assert.throws(()=>advance(s,'pay'),{status:409});
});
test('appeal can reverse rejection or uphold it',()=>{
  const s=walk('create','fund','claim','submit','reject','appeal');
  assert.equal(advance(s,'resolve_approve').stage,'approved');
  assert.deepEqual(balances(advance(s,'resolve_reject')),{approved:0,requested:0,paid:0});
});
test('cannot skip funding, submit twice, claim twice or pay early',()=>{
  assert.throws(()=>advance(initial(),'claim'),{status:409});
  assert.throws(()=>advance(walk('create'),'claim'),{status:409});
  const claimed=walk('create','fund','claim');
  assert.throws(()=>advance(claimed,'claim'),{status:409});
  assert.throws(()=>advance(claimed,'pay'),{status:409});
  assert.throws(()=>advance(advance(claimed,'submit'),'submit'),{status:409});
  assert.equal(advance(claimed,'release').stage,'open');
});
test('reset removes all simulated state and terminal actions are disabled',()=>{
  const s=walk('create','reject_listing');
  assert.equal(actions(s).length,0);
  assert.deepEqual(advance(s,'reset'),initial());
});
test('history is immutable and records acting role',()=>{
  const before=initial(),after=advance(before,'create');
  assert.equal(before.history.length,0);assert.equal(after.history[0].actor,'Employer');
});
