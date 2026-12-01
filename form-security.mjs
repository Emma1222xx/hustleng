import { timingSafeEqual } from 'node:crypto';

// A form is accepted only when it contains exactly one token matching the
// current server-side session. Never issue a replacement token on a POST.
export function formTokenStatus(form,sessionToken){
  const values=form.getAll('csrf');
  if(values.length===0)return 'missing';
  if(values.length!==1)return 'duplicate';
  const supplied=values[0];
  if(typeof sessionToken!=='string'||!(/^[a-f0-9]{64}$/).test(sessionToken)||!(/^[a-f0-9]{64}$/).test(supplied))return 'invalid';
  return timingSafeEqual(Buffer.from(supplied,'hex'),Buffer.from(sessionToken,'hex'))?'valid':'mismatch';
}
export function testLabRecovery(path,user,reason){
  if(path!=='/admin/test-lab')return null;
  if(!user)return '/login';
  if(!user.admin)return null;
  if(reason==='revision')return '/admin/test-lab?notice=stale-revision';
  return '/admin/test-lab?notice=expired-form';
}
export const privateResponseHeaders={
  'Cache-Control':'private, no-store, max-age=0',
  'Netlify-CDN-Cache-Control':'no-store',
  'CDN-Cache-Control':'no-store',
  'Vary':'Cookie'
};
