// Private simulation only. This module has no production payment or task access.
export const REWARD=50000; // 500 simulated naira, in kobo
export const initial=()=>({stage:'empty',history:[]});
const transitions={
  empty:{create:['pending','Employer','Create sample task']},
  pending:{fund:['open','Administrator','Simulate funding and publish privately'],reject_listing:['listing_rejected','Administrator','Reject listing']},
  open:{claim:['claimed','Worker','Claim one slot'],close:['closed','Administrator','Close listing']},
  claimed:{submit:['submitted','Worker','Submit sample proof'],release:['open','Worker','Release slot']},
  submitted:{approve:['approved','Employer','Approve work'],reject:['rejected','Employer','Reject with sample reason']},
  rejected:{appeal:['disputed','Worker','Appeal rejection']},
  disputed:{resolve_approve:['approved','Administrator','Resolve: approve reward'],resolve_reject:['final_rejected','Administrator','Resolve: uphold rejection']},
  approved:{request:['requested','Worker','Request simulated payout']},
  requested:{pay:['paid','Administrator','Record simulated payment']},
  paid:{},closed:{},listing_rejected:{},final_rejected:{}
};
export function actions(state){
  return Object.entries(transitions[state.stage]||{}).map(([id,[next,actor,label]])=>({id,next,actor,label}));
}
export function balances(state){
  return {approved:['approved','requested','paid'].includes(state.stage)?REWARD:0,requested:state.stage==='requested'?REWARD:0,paid:state.stage==='paid'?REWARD:0};
}
export function advance(state,action){
  if(action==='reset')return initial();
  const choice=actions(state).find(a=>a.id===action);
  if(!choice)throw Object.assign(new Error('That action is unavailable at this stage. Refresh the test lab.'),{status:409});
  return {stage:choice.next,history:[...state.history,{actor:choice.actor,label:choice.label,stage:choice.next}].slice(-30)};
}
