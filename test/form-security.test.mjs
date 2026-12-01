import test from 'node:test';
import assert from 'node:assert/strict';
import { formTokenStatus,testLabRecovery,privateResponseHeaders } from '../form-security.mjs';
const token='a'.repeat(64),other='b'.repeat(64);
const form=(...values)=>new URLSearchParams(values.map(v=>['csrf',v]));
test('valid form token is accepted',()=>assert.equal(formTokenStatus(form(token),token),'valid'));
test('missing, malformed, duplicate and stale tokens are rejected',()=>{
  assert.equal(formTokenStatus(form(),token),'missing');
  assert.equal(formTokenStatus(form('invalid'),token),'invalid');
  assert.equal(formTokenStatus(form(token,other),token),'duplicate');
  assert.equal(formTokenStatus(form(other),token),'mismatch');
});
test('stale test lab POST recovers to a fresh GET without authorizing any action',()=>{
  assert.equal(testLabRecovery('/admin/test-lab',{admin:1},'token'),'/admin/test-lab?notice=expired-form');
  assert.equal(testLabRecovery('/admin/test-lab',{admin:1},'revision'),'/admin/test-lab?notice=stale-revision');
  assert.equal(testLabRecovery('/admin/test-lab',null,'token'),'/login');
  assert.equal(testLabRecovery('/admin/test-lab',{admin:0},'token'),null);
  assert.equal(testLabRecovery('/admin/payout/1',{admin:1},'token'),null);
});
test('private forms and redirects explicitly disable browser and CDN caching',()=>{
  assert.match(privateResponseHeaders['Cache-Control'],/private, no-store/);
  assert.equal(privateResponseHeaders['Netlify-CDN-Cache-Control'],'no-store');
  assert.equal(privateResponseHeaders['CDN-Cache-Control'],'no-store');
  assert.equal(privateResponseHeaders.Vary,'Cookie');
});
