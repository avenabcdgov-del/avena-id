// Avena practice checkpoint. Uses only the made-up records below.
// It never reads or writes citizens, the scan log or GitHub sync.
(()=>{
const NAMES=['Mira Calloway','Tobin Ashgrove','Lena Marsh','Oskar Vale','Priya Sandhu','Felix Arden','Nora Quill','Dane Holloway','Iris Penn','Marco Bellamy','Yara Stone','Hugo Finch'];
const FACES=['👩','👨','👩‍🦰','👴','👩🏽','🧔','👵','👨‍🦱','👱‍♀️','👨🏻‍🦲','👩🏿','👨🏼'];
const KINDS=['ok','ok','ok','expired','suspended','revoked','lost','name','seal','face','nofile','ok'];
const ANSWER={ok:'allow',expired:'refuse',suspended:'refuse',nofile:'refuse',revoked:'detain',lost:'detain',name:'detain',seal:'detain',face:'detain'};
const WHY={ok:'Everything matched.',expired:'The card has expired.',suspended:'The record is suspended.',nofile:'No record exists for that ID.',revoked:'The card is revoked.',lost:'The card was reported lost, so someone else may be using it.',name:'The name on the card differs from the record.',seal:'The security seal differs from the record.',face:'The person does not match the photo on file.'};
const LINES=['Morning. Just passing through.','Here you go.','Can we be quick? I’m late.','I’m visiting family.','Is there a problem?','Long queue today.','Heading to work.'];
const $=s=>root.querySelector(s);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let recs=[],queue=[],n=0,score=0,done=false;

function newShift(){
 const kinds=shuffle(KINDS),faces=shuffle(FACES);
 const all=NAMES.map((name,i)=>{
  const kind=kinds[i],face=faces[i],seal='PX'+(1000+Math.random()*9000|0);
  return{id:'PRACTICE-'+String(i+1).padStart(3,'0'),kind,name,seal,
   dob:(1958+(Math.random()*45|0))+'-0'+(1+Math.random()*9|0)+'-1'+(Math.random()*9|0),
   expiry:kind==='expired'?'2025-03-14':'2034-08-20',
   status:{suspended:'Suspended',revoked:'Revoked',lost:'Lost / Replaced',expired:'Expired'}[kind]||'Active',
   photo:face,face:kind==='face'?faces[(i+1)%faces.length]:face,
   cardName:kind==='name'?NAMES[(i+1)%NAMES.length]:name,
   cardSeal:kind==='seal'?'PX0000':seal,
   line:LINES[Math.random()*LINES.length|0]};
 });
 recs=all.filter(r=>r.kind!=='nofile');
 queue=shuffle(all);n=0;score=0;show();
}
function show(){
 done=false;
 if(n>=queue.length){
  $('#pm_main').innerHTML=`<div class="pm-end"><h2>Shift over</h2><p>You got ${score} of ${queue.length} right.</p><button data-a="new">Start a new shift</button></div>`;
  $('#pm_q').textContent='';$('#pm_s').textContent=`Score ${score}`;return}
 const p=queue[n];
 $('#pm_s').textContent=`Traveller ${n+1} of ${queue.length}, score ${score}`;
 $('#pm_q').textContent=queue.slice(n+1,n+7).map(x=>x.face).join(' ');
 $('#pm_main').innerHTML=`
 <section class="pm-window"><div class="pm-person">${p.face}</div><p class="pm-say">“${p.line}”</p></section>
 <section class="pm-card"><b>Card handed over</b><div class="pm-row"><span class="pm-photo">${p.photo}</span>
  <dl><dt>Name</dt><dd>${p.cardName}</dd><dt>ID</dt><dd>${p.id}</dd><dt>Born</dt><dd>${p.dob}</dd><dt>Expires</dt><dd>${p.expiry}</dd><dt>Seal</dt><dd>${p.cardSeal}</dd></dl></div></section>
 <section class="pm-sys"><b>Practice database</b><div class="pm-find"><input id="pm_id" placeholder="Type the ID, e.g. PRACTICE-003" autocomplete="off"><button data-a="find">Check</button><button data-a="scan">Scan card</button></div><div id="pm_rec" aria-live="polite"></div></section>
 <div class="pm-act"><button class="ok" data-a="allow">Let through</button><button class="wn" data-a="refuse">Turn away</button><button class="no" data-a="detain">Detain</button></div>
 <div id="pm_res" aria-live="polite"></div>`;
}
function find(raw){
 const id=String(raw).trim().toUpperCase(),r=recs.find(x=>x.id===id),o=$('#pm_rec');
 o.innerHTML=r?`<div class="pm-row"><span class="pm-photo">${r.photo}</span><dl><dt>Name</dt><dd>${r.name}</dd><dt>ID</dt><dd>${r.id}</dd><dt>Born</dt><dd>${r.dob}</dd><dt>Status</dt><dd>${r.status}</dd><dt>Seal</dt><dd>${r.seal}</dd></dl></div>`
  :`<p>No practice record for “${id.replace(/[&<>"]/g,'')}”.</p>`;
}
function decide(a){
 if(done)return;done=true;
 const p=queue[n],right=ANSWER[p.kind];if(a===right)score++;
 const word={allow:'let them through',refuse:'turn them away',detain:'detain them'}[right];
 $('#pm_res').innerHTML=`<div class="pm-res ${a===right?'ok':'no'}"><strong>${a===right?'Correct.':'Wrong. You should '+word+'.'}</strong> ${WHY[p.kind]} <button data-a="next">Next person</button></div>`;
 root.querySelectorAll('.pm-act button').forEach(b=>b.disabled=true);
}

const css=document.createElement('style');
css.textContent=`
#pm{position:fixed;inset:0;z-index:80;overflow:auto;background:#10233a;color:#fff;font:16px/1.4 'Barlow Semi Condensed',system-ui,sans-serif;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}#pm[hidden]{display:none}
#pm header{display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:12px 16px;background:repeating-linear-gradient(-45deg,#f2b705 0 16px,#14181d 16px 32px) bottom/100% 7px no-repeat #0a1625}#pm header b{font-size:21px;margin-right:auto}
#pm button{font:600 16px 'Barlow Semi Condensed',sans-serif;border:0;border-radius:6px;padding:9px 14px;background:#e8edf2;color:#10233a;cursor:pointer}#pm button:disabled{opacity:.4;cursor:default}
#pm details,#pm_main{max-width:900px;margin:12px auto;padding:0 14px}
#pm_main{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr))}
.pm-window{grid-column:1/-1;text-align:center;background:linear-gradient(#9fc4e8,#dcebf7 75%,#5b4632 75%);color:#10233a;border:8px solid #47566a;border-radius:14px;padding:8px}.pm-person{font-size:96px;line-height:1.15}.pm-say{margin:4px auto;background:#fff;display:inline-block;padding:6px 14px;border-radius:14px}
.pm-card,.pm-sys{border-radius:10px;padding:14px}.pm-card{background:#f4f7f2;color:#14202e}.pm-sys{background:#071019;border:1px solid #37506e}
.pm-row{display:flex;gap:14px;margin-top:8px}.pm-photo{font-size:54px;background:#cbd6e0;border-radius:6px;padding:4px 10px;align-self:flex-start}
#pm dl{display:grid;grid-template-columns:auto 1fr;gap:2px 12px;margin:0}#pm dt{opacity:.65}#pm dd{margin:0;font-weight:700}
.pm-find{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.pm-find input{flex:1 1 200px;min-width:0;font:inherit;padding:8px;border-radius:6px;border:1px solid #37506e;background:#121f30;color:#fff}
.pm-act,#pm_res,.pm-end{grid-column:1/-1}.pm-act{display:flex;gap:8px}.pm-act button{flex:1;font-size:19px!important;padding:14px 4px!important}
#pm .ok{background:#138a4b;color:#fff}#pm .wn{background:#e09000;color:#111}#pm .no{background:#c8202f;color:#fff}
.pm-res{padding:12px;border-radius:8px}.pm-res button{margin-left:10px}.pm-end{text-align:center;padding:30px}#pm_q{font-size:24px}`;
document.head.appendChild(css);

const root=document.createElement('div');root.id='pm';root.hidden=true;
root.innerHTML=`<header><b>Practice checkpoint (not real data)</b><span id="pm_q" title="Waiting in line"></span><span id="pm_s"></span><button data-a="exit">Exit</button></header>
<details><summary>Rule sheet</summary><p>Let through: active card, and name, seal and face all match the record.<br>Turn away: expired, suspended, or no record.<br>Detain: revoked, lost or replaced, wrong name, wrong seal, or wrong face.</p></details><div id="pm_main"></div>`;
document.body.appendChild(root);

root.addEventListener('click',e=>{const a=e.target.dataset.a;if(!a)return;
 if(a==='exit'){root.hidden=true;document.body.style.overflow=''}
 else if(a==='new')newShift();
 else if(a==='find')find($('#pm_id').value);
 else if(a==='scan'){$('#pm_id').value=queue[n].id;find(queue[n].id)}
 else if(a==='next'){n++;show();root.scrollTop=0}
 else decide(a)});
root.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&e.target.id==='pm_id')find(e.target.value)});

const btn=document.createElement('button');btn.className='btn';btn.textContent='Practice checkpoint';
btn.onclick=()=>{if(document.querySelector('#lock:not([hidden])'))return;root.hidden=false;document.body.style.overflow='hidden';if(!queue.length)newShift()};
const at=document.querySelector('#ckopen');if(at)at.before(btn);
})();
