const reward=document.querySelector('[name=reward]'),slots=document.querySelector('[name=slots]'),budget=document.querySelector('#budget');if(reward&&slots&&budget){const update=()=>{const n=Number(reward.value)*Number(slots.value);budget.textContent='Budget: ₦'+(Number.isFinite(n)?n.toLocaleString('en-NG'):'0')};reward.addEventListener('input',update);slots.addEventListener('input',update);update()};document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Link copied ✓'}catch{b.textContent='Copy unavailable; use address bar'}}));

// A restored mobile browser page may contain an old session's form token.
// Refresh the private lab via GET; do not replay a previous POST.
window.addEventListener('pageshow',event=>{if(event.persisted&&location.pathname==='/admin/test-lab'&&document.querySelector('form[action="/admin/test-lab"]'))location.replace('/admin/test-lab')});
