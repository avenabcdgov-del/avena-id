/* Avena multi-card add-on v2 — load AFTER the main script and themes.js:  <script src="cards.js"></script>
   - One citizen / ID code can hold many cards. Citizen count never changes. Every card ever made is kept.
   - Every card style can be used at ANY time (the date limits are removed), and there are many more styles.
   - Full colour customisation: pick your own banner, accent and background colours, dark/light, frame, shimmer, decoration.
   - "New card for this citizen" opens a form like a new citizen (photo, position, residence, notes, dates, colours...)
     but the card is attached to the existing citizen and ID. Name, ID and date of birth are shared by all cards.
   - Card numbers are printed in each card's QR code. */
(function(){
'use strict';
if(window.__avenaCards)return;window.__avenaCards=1;
const $=s=>document.querySelector(s);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fresh=c=>db.find(x=>x.uid===c.uid)||c;

// =====================================================================================================
//  STYLES: unlock everything, add more
// =====================================================================================================
THEMES.forEach(t=>{t.from='';t.to=''});            // no more date limits: any style, any day
const SYM={leaf:'leaf',snow:'snow',fox:'fox',star:'star',heart:'heart',bolt:'bolt',diamond:'diamond',drop:'drop',flower:'flower'};
const POS=['right:70px;top:176px;width:90px;transform:rotate(25deg)','right:30px;top:290px;width:60px;transform:rotate(-30deg)','right:130px;top:390px;width:72px;transform:rotate(70deg)','right:200px;top:300px;width:46px;transform:rotate(-12deg)','right:22px;top:410px;width:50px;transform:rotate(15deg)'];
const DECOS=[['none','None'],['leaf','Leaves'],['snow','Snowflakes'],['fox','Foxes'],['star','Stars'],['heart','Hearts'],['bolt','Lightning'],['diamond','Diamonds'],['drop','Droplets'],['flower','Flowers']];
const decoFor=k=>SYM[k]?deco(SYM[k],POS):'';
{const a=THEMES.find(t=>t.id==='autumn'),f=THEMES.find(t=>t.id==='frost');if(a)a.dk='leaf';if(f)f.dk='snow'}
// id, name, edition text, banner colour, accent colour, background stops, decoration, dark?, frame?, shimmer?
const NEW=[
['royal','Royal Purple','ROYAL EDITION','#2e1065','#7c3aed','#faf5ff,#e9d5ff 55%,#d8b4fe','star',0,1,1],
['emerald','Emerald','EMERALD EDITION','#064e3b','#10b981','#f0fdf4,#bbf7d0 55%,#86efac','leaf',0,1,0],
['crimson','Crimson','CRIMSON EDITION','#7f1d1d','#dc2626','#fff5f5,#fecaca 55%,#fca5a5','',0,1,0],
['ocean','Ocean Blue','OCEAN EDITION','#0c4a6e','#0ea5e9','#f0f9ff,#bae6fd 55%,#7dd3fc','drop',0,0,1],
['sunset','Sunset','SUNSET EDITION','#7c2d12','#f97316','#fff7ed,#fed7aa 55%,#fdba74','',0,1,1],
['rose','Rose Blossom','ROSE EDITION','#831843','#ec4899','#fdf2f8,#fbcfe8 55%,#f9a8d4','flower',0,1,0],
['spring','Spring Meadow','SPRING EDITION','#14532d','#65a30d','#f7fee7,#d9f99d 55%,#bef264','flower',0,0,0],
['evergreen','Evergreen','EVERGREEN EDITION','#052e16','#16a34a','#f0fdf4,#86efac','leaf',0,1,0],
['mint','Mint Cream','MINT EDITION','#134e4a','#14b8a6','#f0fdfa,#99f6e4','',0,0,0],
['candy','Candy Pop','CANDY EDITION','#701a75','#d946ef','#fdf4ff,#fbcfe8 50%,#a5f3fc','diamond',0,0,1],
['copper','Copper','COPPER EDITION','#431407','#b45309','#fdf2e9,#f0c9a8 55%,#e3a982','',0,1,1],
['navygold','Navy & Gold','NAVY & GOLD EDITION','#0b1f4d','#d4a017','#fffdf5,#f3e7c3','',0,1,1],
['platinum','Platinum','PLATINUM EDITION','#334155','#94a3b8','#f8fafc,#e2e8f0 55%,#cbd5e1','',0,1,1],
['slate','Slate Grey','SLATE EDITION','#1f2937','#6b7280','#f9fafb,#d1d5db','',0,0,0],
['national','National Colours','NATIONAL EDITION','#0d1b2e','#c8202f','#fff5f5,#f0fff6 50%,#eef3ff','fox',0,1,0],
['midnight','Midnight','MIDNIGHT EDITION','#020617','#60a5fa','#0f172a,#1e293b','star',1,1,1],
['carbon','Carbon Black','CARBON EDITION','#000000','#f59e0b','#18181b,#27272a','',1,1,1],
['neon','Neon Night','NEON EDITION','#1e0b3a','#22d3ee','#0b1020,#2a0f4a','bolt',1,1,1],
['aurora','Aurora','AURORA EDITION','#022c22','#34d399','#022c22,#1e3a8a','snow',1,0,1]];
NEW.forEach(n=>{if(THEMES.some(t=>t.id==='x-'+n[0]))return;
 THEMES.push({id:'x-'+n[0],name:n[1],ed:n[2],from:'',to:'',a1:n[3],a2:n[4],cbg:'linear-gradient(135deg,'+n[5]+')',deco:decoFor(n[6]),dk:n[6],dark:!!n[7],frame:!!n[8],shim:!!n[9]})});

// extra artwork for decorations
document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+
 '<symbol id="star" viewBox="0 0 64 64"><polygon fill="currentColor" points="32,4 40,24 62,25 45,39 51,60 32,48 13,60 19,39 2,25 24,24"/></symbol>'+
 '<symbol id="heart" viewBox="0 0 64 64"><path fill="currentColor" d="M32 58C10 40 4 28 4 18 4 10 10 4 18 4c6 0 11 3 14 8 3-5 8-8 14-8 8 0 14 6 14 14 0 10-6 22-28 40z"/></symbol>'+
 '<symbol id="bolt" viewBox="0 0 64 64"><polygon fill="currentColor" points="36,2 10,36 28,36 22,62 54,24 34,24"/></symbol>'+
 '<symbol id="diamond" viewBox="0 0 64 64"><polygon fill="currentColor" points="32,2 58,32 32,62 6,32"/></symbol>'+
 '<symbol id="drop" viewBox="0 0 64 64"><path fill="currentColor" d="M32 4C18 24 10 34 10 44a22 22 0 0 0 44 0C54 34 46 24 32 4z"/></symbol>'+
 '<symbol id="flower" viewBox="0 0 64 64"><g fill="currentColor"><circle cx="32" cy="14" r="12"/><circle cx="50" cy="28" r="12"/><circle cx="43" cy="50" r="12"/><circle cx="21" cy="50" r="12"/><circle cx="14" cy="28" r="12"/></g><circle cx="32" cy="32" r="8" fill="#fff" opacity=".7"/></symbol>'+
 '</defs></svg>');

// styles for the new card looks and for the card editor
const css=document.createElement('style');css.textContent=`
.card[class*="th-x-"] .idn{color:var(--a1)}
.card.dk{color:#eef2f7}
.card.dk .br p,.card.dk .f i,.card.dk .pf,.card.dk .sgl,.card.dk .qc,.card.dk .mt{color:#aab6c6}
.card.dk .idn{color:var(--a2)}
.card.dk .wm{color:#fff;opacity:.07}
.card.dk .sg{border-bottom-color:#eef2f7}
.card.dk .sg span{color:#dbe7ff}
.card.dk .emb,.card.dk .bct{color:#e5ebf3}
.card.dk .pho{border-color:#e5e7eb}
.card.lt1 .ft,.card.lt1 .bhd,.card.lt1 .bf,.card.lt1 .ban{color:#10161f}
.card.lt1 .bhd .fx{color:#10161f}
.card.lt1 .ft .pill{color:#fff}
.card.frm::after{content:'';position:absolute;inset:8px;border:2px solid var(--a2);opacity:.75;border-radius:25px;pointer-events:none;z-index:3}
.card.shm::before{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 38%,#fff8 50%,transparent 62%) 130% 0/250% 100% no-repeat;animation:sheen 5.5s ease-in-out infinite;pointer-events:none;z-index:3}
#cm,#cv{position:fixed;inset:0;background:#000a;z-index:45;display:grid;place-items:center;padding:12px}#cm[hidden],#cv[hidden]{display:none}#cv{z-index:46}
#cmb,#cvb{background:var(--pn);color:var(--ink);border-radius:12px;width:100%;max-width:1060px;max-height:94vh;overflow:auto;padding:20px;border-top:5px solid var(--bl)}
.cm-h{display:flex;align-items:center;gap:12px;margin-bottom:12px}.cm-h h2{margin:0;font-size:22px;letter-spacing:1px;text-transform:uppercase;flex:1}
.cm-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,440px);gap:18px;align-items:start}
.cm-p{position:sticky;top:0}
.cm-s{margin:16px 0 8px;font-size:13px;letter-spacing:3px;text-transform:uppercase;color:var(--mu)}
@media(max-width:860px){.cm-g{grid-template-columns:minmax(0,1fr)}.cm-p{position:static;order:-1}}
.cm-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;margin:10px 0}
.cm-cols input[type=color]{width:100%;height:38px;padding:2px;border-radius:7px;border:1px solid var(--ln);background:var(--in);cursor:pointer}
.cm-th{width:84px;height:108px;border:1px dashed var(--mu);border-radius:6px;background:var(--in) center/cover;display:grid;place-items:center;color:var(--mu);font-size:12px;text-align:center;flex:none}
.cm-dot{display:inline-block;width:34px;height:12px;border-radius:99px;vertical-align:middle;margin-right:6px;box-shadow:0 0 0 1px #0004}
#cm [hidden]{display:none!important}
`;document.head.appendChild(css);

// ---------- colour helpers ----------
const isHex=v=>/^#[0-9a-f]{6}$/i.test(v||'');
const col=(v,d)=>isHex(v)?v.toLowerCase():d;
const lum=h=>{const n=parseInt(col(h,'#000000').slice(1),16);return(.2126*(n>>16&255)+.7152*(n>>8&255)+.0722*(n&255))/255};
const hsl=(h,s,l)=>{h=((h%360)+360)%360;s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return'#'+[f(0),f(8),f(4)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')};
function themeVals(id){const t=THEMES.find(x=>x.id===id);
 if(!t)return{a1:'#0d1b2e',a2:'#17335a',b1:'#fbfaf5',b2:'#e1e8f3',dk:false,fr:false,sh:false,deco:'none',ed:''};
 const h=(t.cbg.match(/#[0-9a-f]{6}/gi)||[]);
 return{a1:col(t.a1,'#0d1b2e'),a2:col(t.a2,'#17335a'),b1:h[0]||'#ffffff',b2:h[h.length-1]||'#dddddd',dk:!!t.dark,fr:!!t.frame,sh:!!t.shim,deco:t.dk||'none',ed:t.ed||''}}
// a user-made colour scheme becomes a theme on the fly (same colours = same theme)
function regCustom(cc){cc=cc||{};
 const v={a1:col(cc.a1,'#0d1b2e'),a2:col(cc.a2,'#17335a'),b1:col(cc.b1,'#fbfaf5'),b2:col(cc.b2,'#e1e8f3'),dk:!!cc.dk,fr:!!cc.fr,sh:!!cc.sh,deco:SYM[cc.deco]?cc.deco:'none',ed:String(cc.ed||'').slice(0,40)};
 const id='x-cu-'+cy(JSON.stringify(v)).toString(36);
 if(!THEMES.some(t=>t.id===id))THEMES.push({id,name:'Custom colours',ed:v.ed||'CUSTOM EDITION',from:'',to:'',a1:v.a1,a2:v.a2,cbg:'linear-gradient(135deg,'+v.b1+','+v.b2+')',deco:decoFor(v.deco),dk:v.deco,dark:v.dk,frame:v.fr,shim:v.sh});
 return id}
const themeOf=r=>r.style==='custom'&&r.cc?THEMES.find(t=>t.id===regCustom(r.cc)):thm(r);
const sName=r=>r.style==='custom'?'Custom colours':((thm(r)||{}).name||'Default');
const styleOpts=sel=>'<option value="default">Default — standard issue</option>'+THEMES.filter(t=>!/^x-cu-/.test(t.id)).map(t=>`<option value="${E(t.id)}" ${t.id===sel?'selected':''}>${E(t.name)}</option>`).join('')+`<option value="custom" ${sel==='custom'?'selected':''}>Custom colours…</option>`;

// the main editor's style list: no "limited" labels any more, and it can show "Custom colours"
const CUSTOPT='<option value="custom">Custom colours (set on the record page)</option>';
const tidy=s=>{if(!s)return;[...s.options].forEach(o=>{o.textContent=o.textContent.replace(/ — limited.*$/,'')})};
const oFill=window.fill;window.fill=function(){oFill.apply(this,arguments);try{const s=$('[data-k=style]');if(!s)return;tidy(s);
 if(cur.style==='custom'&&!s.querySelector('option[value=custom]'))s.insertAdjacentHTML('beforeend',CUSTOPT);s.value=cur.style}catch(e){}};
const oBk=window.bkField;window.bkField=function(){oBk.apply(this,arguments);try{tidy($('#bk_v'))}catch(e){}};$('#bk_a').onchange=window.bkField;
try{window.fill()}catch(e){}

// =====================================================================================================
//  CARD MODEL: the citizen's own fields are the live "primary" card; c.cards holds the rest
//  A card record: {no,issue,expiry,style,cc,cs,kind,note,ov,sh,h}
//    cc = custom colours (when style==='custom'), ov = details that differ from the citizen (position, photo ...),
//    sh = which fields are shown on this card, h = 1 when it is history (renewed / replaced)
// =====================================================================================================
function allCards(c){return[{no:c.cardNo||1,issue:c.issue,expiry:c.expiry,style:c.style||'default',cc:c.cc,cs:c.cs||'Active',kind:c.ck||'Issued',primary:true}].concat((c.cards||[]).map(r=>Object.assign({},r,{arch:!!r.h})))}
function cardRec(c,no){const L=allCards(c);return no?L.find(r=>r.no===no)||null:L[0]}
function cardCount(c){let n=0,t=0;(c?[c]:db).forEach(x=>allCards(x).forEach(r=>{t++;if(status(r)==='Active')n++}));return{n,t}}
function nextNo(c){return Math.max(c.cardNo||1,...(c.cards||[]).map(r=>r.no||0))+1}
function reissue(c,kind,oldcs){c.cards=c.cards||[];
 c.cards.push({no:c.cardNo||1,issue:c.issue,expiry:c.expiry,style:c.style||'default',cc:c.cc,cs:oldcs||(c.cs==='Revoked'||c.cs==='Lost / Replaced'?c.cs:'Superseded'),kind:c.ck||'Issued',note:'',h:1,upd:Date.now()});
 c.cardNo=nextNo(c);c.issue=today();c.expiry=addY(today(),10);c.cs='Active';c.ck=kind}
// a "virtual citizen" that looks like the citizen but carries one particular card's details
const vcard=(c,r)=>{const v=Object.assign({},c,r.ov||{},{issue:r.issue,expiry:r.expiry,style:r.style,cs:r.cs,_no:r.no,_cc:r.style==='custom'?r.cc:null});
 if(r.sh)v.show=Object.assign({},c.show,r.sh);return v};
function done(c,msg){putC(c);list();openRec(fresh(c));toast(msg)}

// ---------- scanning: card number + per-card seal check ----------
window.parseScan=function(raw){raw=String(raw||'');const g=k=>{const m=new RegExp('^'+k+':[ \\t]*(.*)$','im').exec(raw);return m?m[1].trim():''};
 if(/^ID:/im.test(raw))return{qr:true,id:g('ID'),name:g('NAME'),seal:g('SEAL'),card:g('CARD')};return{qr:false,id:raw.trim(),name:'',seal:'',card:''}};
window.check=function(c,p){if(!c)return{v:'NOT FOUND',k:'nf'};
 const rec=cardRec(c,parseInt(p.card)||0);
 if(p.qr){
  if(p.name&&p.name.toUpperCase()!==String(c.name||'').trim().toUpperCase())return{v:'FORGED',k:'bad f',why:'The name on this card does not match the name registered to this ID.'};
  if(!rec)return{v:'FORGED',k:'bad f',why:'This card number was never issued on this ID.'};
  if(p.seal&&p.seal.toUpperCase()!==cseal(Object.assign({},c,{issue:rec.issue})))return{v:'FORGED',k:'bad f',why:'The security seal on this card does not match the record. It was altered or counterfeited.'}}
 const x=rec||cardRec(c),st=status(x),r=st==='Active'?{v:'VALID',k:'ok'}:st==='Expired'||st==='Suspended'?{v:st.toUpperCase(),k:'wn'}:{v:st.toUpperCase(),k:'bad'};
 r.no=x.no;r.exp=x.expiry;
 if(!p.qr)r.note='ID entered without the card’s QR code, so the security seal was not checked.';else if(!p.seal)r.note='Older card with no security seal, so authenticity was not checked.';
 else if(!p.card)r.note='Older card with no card number: treated as the current primary card.';
 return r};
const oCk=window.ckCheck;window.ckCheck=function(raw){oCk.apply(this,arguments);try{if(locked)return;const p=parseScan(raw),c=db.find(x=>x.id.toLowerCase()===p.id.toLowerCase()),v=$('#ckr .vd');
 if(c&&v){const r=check(c,p);v.insertAdjacentHTML('afterend','<div class="ckw n">Card #'+r.no+' · expires '+fmt(r.exp)+'</div>')}}catch(e){}};
const oLk=window.lookup;window.lookup=function(raw){oLk.apply(this,arguments);try{if(locked)return;const p=parseScan(raw),c=db.find(x=>x.id.toLowerCase()===p.id.toLowerCase()),e=$('#sres');
 if(c&&p.card&&e&&!e.textContent){const r=check(c,p);e.textContent='Card #'+r.no+': '+r.v}}catch(x){}};

// ---------- card artwork: card number in the QR code, custom colours, dark / frame / shimmer ----------
const oCard=window.card;window.card=function(c,side){
 if(c.style==='custom'){const cc=c._cc||c.cc;if(cc)c=Object.assign({},c,{style:regCustom(cc)})}
 const n=c._no||c.cardNo||1;let h;
 if(side==='b'&&typeof window.qrcode==='function'){const oq=window.qrcode;
  window.qrcode=function(t,l){const q=oq(t,l),ad=q.addData;q.addData=function(s){return ad.call(q,typeof s==='string'&&s.indexOf('AVENA\n')===0?s+'\nCARD: '+n:s)};return q};
  try{h=oCard.call(this,c,side)}finally{window.qrcode=oq}}else h=oCard.call(this,c,side);
 const T=THEMES.find(t=>t.id===c.style);
 if(T){const k=[];if(T.dark)k.push('dk');if(T.frame)k.push('frm');if(T.shim)k.push('shm');if(lum(T.a1)>.6)k.push('lt1');
  if(k.length)h=h.replace('<div class="card','<div class="card '+k.join(' '))}
 return side==='b'?h.replace('SCAN TO VERIFY</div>','SCAN TO VERIFY · CARD '+n+'</div>'):h};

// a duplicated citizen starts with a clean card history
const oPut=window.putC;window.putC=function(c){if(c&&c.cards&&c.cards.length&&/ \(Copy\)$/.test(c.name||'')&&!db.some(x=>x.uid===c.uid)){c.cards=[];c.cardNo=1;c.ck=''}return oPut.apply(this,arguments)};

// ---------- counters and table ----------
function decorate(){const k=cardCount(),ch=$('#ccnt');if(ch)ch.textContent=k.n+' active card'+(k.n===1?'':'s')+' / '+k.t+' issued';
 const hr=$('#cit thead tr');if(hr&&!$('#cc_th')){const th=document.createElement('th');th.id='cc_th';th.title='Active / total cards';th.textContent='Cards';hr.insertBefore(th,hr.lastElementChild)}
 document.querySelectorAll('#tb tr').forEach(tr=>{const b=tr.querySelector('[data-u]');if(!b||tr.querySelector('.cc'))return;const c=db.find(x=>x.uid===b.dataset.u);if(!c)return;
  const k2=cardCount(c),td=document.createElement('td');td.className='mono cc';td.title='Active / total cards';td.textContent=k2.n+'/'+k2.t;tr.insertBefore(td,tr.lastElementChild)})}
const oList=window.list;window.list=function(){const e=db.find(x=>x.uid===cur.uid);
 if(e){cur.cards=JSON.parse(JSON.stringify(e.cards||[]));cur.cardNo=e.cardNo;cur.ck=e.ck;cur.cc=e.cc}   // keep the editor in step so saving never drops cards
 oList.apply(this,arguments);decorate()};
const oDash=window.dash;window.dash=function(){oDash.apply(this,arguments);const k=cardCount(),s=$('#stats');
 if(s)s.insertAdjacentHTML('afterbegin','<div class="st"><b>'+k.n+'</b>Active cards</div><div class="st"><b>'+k.t+'</b>Cards ever issued</div>')};
const oIdle=window.idleLines;window.idleLines=function(){const L=oIdle.apply(this,arguments),k=cardCount().n;return L.map(x=>/^\d+ active cards?$/.test(x)?k+' active card'+(k===1?'':'s'):x)};

// =====================================================================================================
//  RECORD PAGE: list of every card + actions
// =====================================================================================================
function cardsBox(c){const k=cardCount(c),L=allCards(c).sort((a,b)=>a.no-b.no);
 const bt=(t,s,r,x)=>`<button class="btn sm ${x||''}" data-r="cst" data-n="${r.no}" data-s="${s}">${t}</button>`;
 const rows=L.map(r=>{const st=status(r),T=themeOf(r);let a=`<button class="btn sm" data-r="cview" data-n="${r.no}">View</button>`;
  if(!r.arch){a+=`<button class="btn sm" data-r="cprn" data-n="${r.no}">Print</button>`;
   if(r.primary)a+=`<button class="btn sm" data-r="ccol" data-n="${r.no}">Colours</button>`;
   else{a+=`<button class="btn sm" data-r="cedit" data-n="${r.no}">Edit</button>`;
    if(r.cs==='Active')a+=bt('Renew','renew',r)+bt('Suspend','Suspended',r)+bt('Lost','Lost / Replaced',r)+bt('Revoke','Revoked',r,'dg');
    else if(r.cs==='Suspended')a+=bt('Reactivate','Active',r)+bt('Revoke','Revoked',r,'dg')}}
  const dot=T?`<span class="cm-dot" style="background:linear-gradient(90deg,${T.a1},${T.a2})"></span>`:'<span class="cm-dot" style="background:linear-gradient(90deg,#0d1b2e,#17335a)"></span>';
  return `<tr><td class="mono">#${r.no}${r.primary?' (primary)':''}</td><td>${E(r.kind||'Issued')}${r.note?' — '+E(r.note):''}</td><td>${dot}${E(sName(r))}</td><td>${fmt(r.issue)}</td><td>${fmt(r.expiry)}</td><td><span class="tag ${st!=='Active'?'x':''}">${st}</span></td><td><div class="row">${a}</div></td></tr>`}).join('');
 return `<div class="vbox"><div class="lab"><span>Cards on this ID — ${k.n} active · ${k.t} ever issued</span></div><div class="tw"><table><thead><tr><th>Card</th><th>Type</th><th>Style</th><th>Issued</th><th>Expires</th><th>Status</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
<div class="row" style="margin-top:10px"><button class="btn pr sm" data-r="newc">＋ New card for this citizen</button></div>
<div class="lab" style="margin-top:6px;font-weight:400;letter-spacing:0;text-transform:none">Fill in a card like a new citizen — its own photo, position, residence, notes, dates and colours — but it stays on this ID and the citizen count never changes.</div></div>`}
const oRec=window.openRec;window.openRec=function(c){oRec.apply(this,arguments);
 if(!recC||recC.uid!==c.uid||$('#rec').hidden)return;const b=$('#recb'),rs=b.querySelectorAll(':scope>.row'),last=rs[rs.length-1];
 if(last)last.insertAdjacentHTML('beforebegin',cardsBox(fresh(c)));const rp=b.querySelector('[data-r=repl]');if(rp)rp.textContent='Replace card (same ID)'};

$('#rec').addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-r]');if(!b)return;const a=b.dataset.r;
 if(!['renew','repl','newc','cst','cprn','cview','cedit','ccol'].includes(a))return;e.stopPropagation();   // these now run here instead of the original handler
 const c=db.find(x=>recC&&x.uid===recC.uid);if(!c)return;
 if(a==='cview'){cvOpen(c,+b.dataset.n);return}
 if(a==='cprn'){const r=cardRec(c,+b.dataset.n);if(!r)return;const oc=cur,ps=$('#psrc').value;cur=vcard(c,r);$('#psrc').value='cur';$('#print').click();cur=oc;$('#psrc').value=ps;return}
 if(frozen())return;
 if(a==='newc'){if(c.cs==='Revoked'){toast('This ID is revoked — no new cards can be issued');return}cmOpen(c,'new',0);return}
 if(a==='cedit'){cmOpen(c,'edit',+b.dataset.n);return}
 if(a==='ccol'){cmOpen(c,'primary',0);return}
 if(a==='renew'||a==='repl'){if(c.cs==='Revoked'){toast('Revoked cards cannot be '+(a==='renew'?'renewed':'replaced')+' — change Card Status in the editor first');return}
  const nv=c.sa&&vOK!==c.uid,old=c.cardNo||1;reissue(c,a==='renew'?'Renewal':'Replacement',a==='repl'?'Lost / Replaced':'');
  done(c,a==='renew'?'Card #'+c.cardNo+' renewed until '+fmt(c.expiry)+(nv?' · reminder: security answer was not checked':''):'New card #'+c.cardNo+' issued on the same ID. Old card #'+old+' is now invalid'+(nv?' · reminder: security answer was not checked':''));return}
 if(a==='cst'){const s=b.dataset.s,no=+b.dataset.n;
  if(s==='Revoked'&&!await askCode('Authorization required to revoke card #'+no+'.'))return;
  const c2=db.find(x=>x.uid===c.uid),r=c2&&(c2.cards||[]).find(x=>x.no===no&&!x.h);if(!r)return;
  if(s==='renew'){r.cs='Superseded';r.h=1;const n2={no:nextNo(c2),issue:today(),expiry:addY(today(),10),style:r.style,cs:'Active',kind:'Renewal',note:r.note||'',upd:Date.now()};
   if(r.cc)n2.cc=r.cc;if(r.ov)n2.ov=JSON.parse(JSON.stringify(r.ov));if(r.sh)n2.sh=Object.assign({},r.sh);
   c2.cards.push(n2);done(c2,'Card #'+no+' renewed as card #'+n2.no)}
  else{r.cs=s;done(c2,'Card #'+no+': '+s)}}
},true);

// =====================================================================================================
//  CARD VIEWER (both sides) and CARD EDITOR (new card / edit card / colours)
// =====================================================================================================
document.body.insertAdjacentHTML('beforeend','<div id="cv" hidden><div id="cvb"></div></div><div id="cm" hidden><div id="cmb"></div></div>');
const mini=(vc,side,s)=>`<div style="width:${856*s}px;height:${540*s}px;margin:0 auto 12px;border-radius:${32*s}px;overflow:hidden"><div class="sc" style="transform:scale(${s})">${window.card(vc,side)}</div></div>`;
function cvOpen(c,no){const r=cardRec(c,no);if(!r)return;const vc=vcard(c,r),s=Math.min(.7,Math.min(innerWidth-70,900)/856);
 $('#cvb').innerHTML=`<div class="cm-h"><h2>Card #${r.no} — ${E(c.name)}</h2><button class="btn sm" data-v="x">Close</button></div>`+mini(vc,'f',s)+mini(vc,'b',s)+`<div class="mu" style="text-align:center">${E(sName(r))} · ${status(r)} · expires ${fmt(r.expiry)}</div>`;$('#cv').hidden=false}
$('#cv').addEventListener('click',e=>{if(e.target.id==='cv'||(e.target.dataset&&e.target.dataset.v==='x'))$('#cv').hidden=true});

// per-card details that can differ from the citizen (name, ID and date of birth are always shared)
const OV=[['pref','Preferred name','t'],['cit','Citizenship status','s'],['role','Position / government role','t'],['prov','Province / territory','t'],['res','Place of residence','t'],['blood','Blood type','s'],['nat','Nationality','t'],['sig','Signature (typed)','t'],['notes','Notes (printed on the back)','a']];
const OPTS={cit:F.find(f=>f[0]==='cit')[4],blood:F.find(f=>f[0]==='blood')[4]};
let CM={uid:'',mode:'',no:0},CMph='';

function cmOpen(c,mode,no){
 const r=mode==='new'?null:cardRec(c,no);if(mode!=='new'&&!r)return;
 CM={uid:c.uid,mode,no:r?r.no:0};CMph=(r&&r.ov&&r.ov.photo)||'';
 const ov=(r&&r.ov)||{},shw=Object.assign({},c.show,(r&&r.sh)||{}),prim=mode==='primary',st=r?(r.style||'default'):'default';
 const v=st==='custom'&&r&&r.cc?Object.assign(themeVals('-'),r.cc):themeVals(st);
 const issue=r?r.issue:today(),expiry=r?r.expiry:addY(today(),10);
 const title=mode==='new'?'New card for '+c.name:mode==='edit'?'Edit card #'+r.no+' — '+c.name:'Card colours — '+c.name;
 const rows=OV.map(([k,l,t])=>{const ph=c[k]||'';let inp;
  if(t==='s'){const o=(OPTS[k]||[]).filter(Boolean);inp=`<select data-o="${k}"><option value="">— same as citizen${ph?' ('+E(ph)+')':''} —</option>${o.map(x=>`<option ${ov[k]===x?'selected':''}>${E(x)}</option>`).join('')}</select>`}
  else if(t==='a')inp=`<textarea data-o="${k}" rows="2" placeholder="${E(ph||'Same as citizen')}">${E(ov[k]||'')}</textarea>`;
  else inp=`<input type="text" data-o="${k}" value="${E(ov[k]||'')}" placeholder="${E(ph||'Same as citizen')}">`;
  return `<div class="${t==='a'||k==='role'||k==='res'?'w':''}"><div class="lab"><span>${l}</span><label class="sh"><input type="checkbox" data-sh="${k}" ${shw[k]?'checked':''}> show</label></div>${inp}</div>`}).join('');
 $('#cmb').innerHTML=`<div class="cm-h"><h2>${E(title)}</h2><button class="btn sm" data-m="x">Close</button></div>
<div class="cm-g"><div class="cm-f">
<div class="vbox" style="margin-top:0"><div class="lab"><span>Card holder — shared by every card on this ID</span></div><div><b>${E(c.name)}</b> · <span class="mono">ID ${E(c.id)}</span> · born ${fmt(c.dob)}</div></div>
<div ${prim?'hidden':''}><h3 class="cm-s">Card details</h3><div class="fg">
<div class="w"><div class="lab"><span>Card label</span></div><input type="text" id="cm_n" maxlength="60" placeholder="e.g. Spare, Work, Diplomatic" value="${E(r?r.note||'':'')}"></div>
<div><div class="lab"><span>Date of issue</span></div><input type="date" id="cm_i" value="${E(issue)}"></div>
<div><div class="lab"><span>Date of expiry</span></div><input type="date" id="cm_x" value="${E(expiry)}"></div>
<div class="w"><label class="sh row"><input type="checkbox" id="cm_auto" ${mode==='new'?'checked':''}> Auto-set expiry to 10 years after issue date</label></div>
<div class="w"><div class="lab"><span>Photo on this card</span></div><div class="row" style="align-items:flex-start;gap:14px"><div class="cm-th" id="cm_th"></div><div><div class="row"><label class="btn sm" style="cursor:pointer">Upload photo<input type="file" id="cm_ph" accept="image/*" hidden></label><label class="btn sm" style="cursor:pointer">Take photo<input type="file" id="cm_ph2" accept="image/*" capture="user" hidden></label><button class="btn sm dg" type="button" data-m="rmph">Use citizen’s photo</button></div><div class="lab" id="cm_phl" style="margin-top:6px;font-weight:400;letter-spacing:0;text-transform:none"></div></div></div></div>
${rows}</div>
${mode==='edit'?'<div class="lab" style="margin-top:8px;font-weight:400;letter-spacing:0;text-transform:none">Changing the issue date changes this card’s security seal: copies already printed with the old date will read FORGED when scanned. Re-print the card afterwards.</div>':''}
</div>
<h3 class="cm-s">Style &amp; colours</h3>
<div class="vbox" style="margin-top:0"><div class="lab"><span>Style (start from one, then change any colour)</span></div><select id="cm_s">${styleOpts(st)}</select>
<div class="cm-cols">
<div><div class="lab"><span>Banner &amp; footer</span></div><input type="color" class="cm-pick" id="cm_a1" value="${v.a1}"></div>
<div><div class="lab"><span>Accent</span></div><input type="color" class="cm-pick" id="cm_a2" value="${v.a2}"></div>
<div><div class="lab"><span>Background from</span></div><input type="color" class="cm-pick" id="cm_b1" value="${v.b1}"></div>
<div><div class="lab"><span>Background to</span></div><input type="color" class="cm-pick" id="cm_b2" value="${v.b2}"></div></div>
<div class="fg"><div><div class="lab"><span>Decoration</span></div><select id="cm_d" class="cm-pick">${DECOS.map(d=>`<option value="${d[0]}" ${v.deco===d[0]?'selected':''}>${d[1]}</option>`).join('')}</select></div>
<div><div class="lab"><span>Edition text (optional)</span></div><input type="text" id="cm_ed" class="cm-pick" maxlength="40" value="${E(v.ed)}" placeholder="e.g. FOUNDER EDITION"></div>
<div class="w row"><label class="sh"><input type="checkbox" class="cm-pick" id="cm_dk" ${v.dk?'checked':''}> Dark card (light text)</label><label class="sh"><input type="checkbox" class="cm-pick" id="cm_fr" ${v.fr?'checked':''}> Frame</label><label class="sh"><input type="checkbox" class="cm-pick" id="cm_sh" ${v.sh?'checked':''}> Shimmer</label><button class="btn sm" type="button" data-m="rnd">🎲 Surprise me</button></div></div></div>
<div class="row cm-a" style="margin-top:16px"><button class="btn pr" data-m="save">${mode==='new'?'Issue card':'Save'}</button><button class="btn" data-m="x">Cancel</button><span class="er" id="cm_e"></span></div>
</div><div class="cm-p"><div class="lab"><span>Live preview</span></div><div id="cm_pv"></div></div></div>`;
 $('#cm').hidden=false;cmThumb();cmPv()}
const closeCM=()=>{$('#cm').hidden=true};

function cmFill(v){$('#cm_a1').value=v.a1;$('#cm_a2').value=v.a2;$('#cm_b1').value=v.b1;$('#cm_b2').value=v.b2;$('#cm_d').value=v.deco;$('#cm_ed').value=v.ed;$('#cm_dk').checked=v.dk;$('#cm_fr').checked=v.fr;$('#cm_sh').checked=v.sh}
function cmRnd(){const h=Math.random()*360,dark=Math.random()<.25;
 cmFill(dark?{a1:hsl(h,50,8),a2:hsl(h,80,62),b1:hsl(h,45,12),b2:hsl(h+25,50,22),dk:true,fr:true,sh:true,deco:$('#cm_d').value,ed:$('#cm_ed').value}
  :{a1:hsl(h,60,20),a2:hsl(h,70,45),b1:hsl(h,70,97),b2:hsl(h+20,60,86),dk:false,fr:Math.random()<.5,sh:Math.random()<.5,deco:$('#cm_d').value,ed:$('#cm_ed').value});
 $('#cm_s').value='custom';cmPv()}
const cmCC=()=>({a1:$('#cm_a1').value,a2:$('#cm_a2').value,b1:$('#cm_b1').value,b2:$('#cm_b2').value,dk:$('#cm_dk').checked,fr:$('#cm_fr').checked,sh:$('#cm_sh').checked,deco:$('#cm_d').value,ed:$('#cm_ed').value.trim().slice(0,40).toUpperCase()});
function cmDraft(c){const st=$('#cm_s').value,d={style:st,cs:'Active'};if(st==='custom')d.cc=cmCC();
 if(CM.mode==='primary'){d.no=c.cardNo||1;d.issue=c.issue;d.expiry=c.expiry;d.cs=c.cs||'Active';return d}
 d.no=CM.no||nextNo(c);d.issue=$('#cm_i').value;d.expiry=$('#cm_x').value;
 const ov={},sh={};OV.forEach(([k])=>{const el=document.querySelector('#cm [data-o="'+k+'"]'),s=document.querySelector('#cm [data-sh="'+k+'"]');const val=((el&&el.value)||'').trim();if(val)ov[k]=val;sh[k]=!!(s&&s.checked)});
 if(CMph)ov.photo=CMph;d.ov=ov;d.sh=sh;return d}
function cmPv(){try{const c=db.find(x=>x.uid===CM.uid),el=$('#cm_pv');if(!c||!el||$('#cm').hidden)return;const s=Math.min(.62,(el.clientWidth||420)/856);const vc=vcard(c,cmDraft(c));el.innerHTML=mini(vc,'f',s)+mini(vc,'b',s)}catch(e){}}
function cmThumb(){const c=db.find(x=>x.uid===CM.uid),t=$('#cm_th');if(!t)return;const p=CMph||(c&&c.photo)||'';t.style.backgroundImage=p?'url("'+String(p).replace(/"/g,'%22')+'")':'';t.textContent=p?'':'No photo';const l=$('#cm_phl');if(l)l.textContent=CMph?'Using a photo made for this card only.':'Using the citizen’s own photo.'}
function cmPhoto(e){const f=e.target.files[0];e.target.value='';if(!f)return;const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const W=330,H=424,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),s=Math.max(W/im.width,H/im.height),w=im.width*s,h=im.height*s;x.fillStyle='#dfe5ea';x.fillRect(0,0,W,H);x.drawImage(im,(W-w)/2,(H-h)*.2,w,h);CMph=cv.toDataURL('image/jpeg',.78);cmThumb();cmPv()};im.onerror=()=>toast('Could not read that image');im.src=fr.result};fr.readAsDataURL(f)}
function syncEd(c){try{if(cur.uid!==c.uid)return;cur.style=c.style;cur.cc=c.cc;const s=$('[data-k=style]');if(s){if(c.style==='custom'&&!s.querySelector('option[value=custom]'))s.insertAdjacentHTML('beforeend',CUSTOPT);s.value=c.style}render()}catch(e){}}
function cmSave(){const c=db.find(x=>x.uid===CM.uid),e=$('#cm_e');if(!c)return;if(frozen())return;e.textContent='';
 const d=cmDraft(c),mode=CM.mode;
 if(mode!=='primary'){
  if(!okDate(d.issue)){e.textContent='Enter a valid issue date.';return}
  if(!okDate(d.expiry)){e.textContent='Enter a valid expiry date.';return}
  if(d.expiry<d.issue){e.textContent='Expiry cannot be before the issue date.';return}}
 const label=mode==='primary'?'':$('#cm_n').value.trim();
 closeCM();
 if(mode==='primary'){c.style=d.style;if(d.cc)c.cc=d.cc;else delete c.cc;syncEd(c);done(c,'Card #'+(c.cardNo||1)+' style saved');return}
 if(mode==='new'){c.cards=c.cards||[];const no=nextNo(c),rec={no,issue:d.issue,expiry:d.expiry,style:d.style,cs:'Active',kind:'Additional',note:label,ov:d.ov,sh:d.sh,upd:Date.now()};if(d.cc)rec.cc=d.cc;c.cards.push(rec);done(c,'Card #'+no+' issued on ID '+c.id+' — still one citizen');return}
 const r=(c.cards||[]).find(x=>x.no===CM.no&&!x.h);if(!r)return;
 Object.assign(r,{issue:d.issue,expiry:d.expiry,style:d.style,note:label,ov:d.ov,sh:d.sh,upd:Date.now()});if(d.cc)r.cc=d.cc;else delete r.cc;
 done(c,'Card #'+r.no+' updated')}

{const cm=$('#cm');
 cm.addEventListener('input',e=>{const t=e.target;if(t.classList&&t.classList.contains('cm-pick'))$('#cm_s').value='custom';
  if(t.id==='cm_i'&&$('#cm_auto').checked&&okDate(t.value))$('#cm_x').value=addY(t.value,10);cmPv()});
 cm.addEventListener('change',e=>{const t=e.target;if(t.id==='cm_s'&&t.value!=='custom')cmFill(themeVals(t.value));
  if(t.id==='cm_ph'||t.id==='cm_ph2')cmPhoto(e);cmPv()});
 cm.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;const m=b.dataset.m;
  if(m==='x')closeCM();else if(m==='save')cmSave();else if(m==='rnd')cmRnd();else if(m==='rmph'){CMph='';cmThumb();cmPv()}});
 addEventListener('resize',()=>{if(!cm.hidden)cmPv()});
 addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('#cm').hidden){closeCM();e.stopPropagation();e.preventDefault()}else if(!$('#cv').hidden){$('#cv').hidden=true;e.stopPropagation()}},true)}

// ---------- start ----------
const cl=$('#cnt');if(cl&&cl.parentElement)cl.parentElement.insertAdjacentHTML('afterend','<span class="tag" id="ccnt" style="background:#138a4b" title="Active cards / cards ever issued"></span>');
$('#q').oninput=()=>window.list();$('#so').onchange=()=>window.list();$('#sf').onchange=()=>window.list();   // the search boxes held the old list()
window.list();
})();
