import { one,run,tx } from './db.mjs';
import { initial,actions,advance,balances,REWARD } from './test-machine.mjs';
function requireAdmin(user){if(!user?.admin)throw Object.assign(new Error('Admin access required.'),{status:403});}
export async function getLab(user){
  requireAdmin(user);
  const row=await one('SELECT state,revision FROM admin_test_lab WHERE owner=?',user.id);
  return row||{state:initial(),revision:0};
}
export async function changeLab(user,action,revision){
  requireAdmin(user);
  if(!Number.isSafeInteger(revision)||revision<0)throw Object.assign(new Error('Invalid test revision.'),{status:400});
  return tx(async()=>{
    await run('INSERT INTO admin_test_lab(owner,state,revision) VALUES(?,?::jsonb,0) ON CONFLICT(owner) DO NOTHING',user.id,JSON.stringify(initial()));
    const row=await one('SELECT state,revision FROM admin_test_lab WHERE owner=? FOR UPDATE',user.id);
    if(row.revision!==revision)throw Object.assign(new Error('This test has changed in another tab. Return to the test lab.'),{status:409});
    const next=advance(row.state,action);
    await run('UPDATE admin_test_lab SET state=?::jsonb,revision=revision+1,updated_at=CURRENT_TIMESTAMP WHERE owner=?',JSON.stringify(next),user.id);
    return next;
  });
}
export function labBody(row,s,{e,form,button,hidden,money}){
  const state=row.state,b=balances(state),stage=state.stage.replaceAll('_',' ');
  const options=actions(state);
  const control=a=>form(s,'/admin/test-lab',hidden('revision',row.revision)+hidden('action',a.id)+button(a.label,'small'));
  const milestones=[
    ['Create task',['pending','listing_rejected','open','claimed','submitted','rejected','disputed','approved','final_rejected','requested','paid','closed']],
    ['Fund privately',['open','claimed','submitted','rejected','disputed','approved','final_rejected','requested','paid','closed']],
    ['Claim slot',['claimed','submitted','rejected','disputed','approved','final_rejected','requested','paid']],
    ['Submit proof',['submitted','rejected','disputed','approved','final_rejected','requested','paid']],
    ['Approve reward',['approved','requested','paid']],
    ['Request payout',['requested','paid']],
    ['Record payout',['paid']]
  ];
  return `<section class="sectionhead"><div class="wrap"><div class="eyebrow">ADMINISTRATOR · PRIVATE SANDBOX</div><h1>Marketplace test lab</h1><p>Try the full simulated task lifecycle without real funds or public listings.</p></div></section>
<div class="wrap section"><div class="lab-alert" role="note"><strong>TEST MODE — SIMULATED MONEY ONLY</strong><p>Only signed-in administrators can access this page. Each administrator has a separate saved simulation. No real task, balance, bank transfer or public listing is created.</p></div>
<div class="grid3 stats"><div><span>Simulated approved earnings</span><strong>${money(b.approved)}</strong></div><div><span>Simulated payout requested</span><strong>${money(b.requested)}</strong></div><div><span>Simulated paid out</span><strong>${money(b.paid)}</strong></div></div>
<div class="detail"><section class="panel"><div class="eyebrow">SAMPLE JOB · ONE WORKER</div><h2>Test a mobile website</h2><p>Find three usability improvements on an example website. Sample reward: ${money(REWARD)} (not payable).</p><p><strong>Current stage:</strong> <span class="tag">${e(stage)}</span></p>
<h3>Available next actions</h3>${options.length?options.map(a=>`<div class="lab-action"><span class="smalltext">${e(a.actor)} role</span>${control(a)}</div>`).join(''):'<p>This simulation has ended. Reset it to run another scenario.</p>'}
<div class="lab-reset">${form(s,'/admin/test-lab',hidden('revision',row.revision)+hidden('action','reset')+button('Reset simulation','ghost small'))}</div></section>
<aside class="panel"><h3>Workflow checklist</h3><ol class="lab-steps">${milestones.map(([label,stages])=>`<li><span aria-hidden="true">${stages.includes(state.stage)?'✓':'○'}</span> ${e(label)}</li>`).join('')}</ol><p class="smalltext">This tests the sandbox lifecycle, not the live marketplace endpoints or a payment provider.</p></aside></div>
<section class="panel"><h2>Simulation activity</h2>${state.history.length?state.history.map((h,i)=>`<p class="audit">${i+1}. <strong>${e(h.actor)}</strong> — ${e(h.label)} → ${e(h.stage.replaceAll('_',' '))}</p>`).join(''):'<p>No activity yet. Create the sample task to begin.</p>'}</section><a class="btn ghost" href="/admin">← Return to live admin</a></div>`;
}
