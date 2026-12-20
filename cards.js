/* Avena multi-card add-on — load AFTER the main script and themes.js:  <script src="cards.js"></script>
   One citizen / ID code can hold many cards. Citizen count never changes. Every card ever made is kept
   (renewed and replaced cards move into the history). "Active cards" counters appear in the header,
   the Overview, the Citizens table and the idle screen. Card numbers are printed in each card's QR code. */
(function(){
'use strict';
if(window.__avenaCards)return;window.__avenaCards=1;
const $=s=>document.querySelector(s);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fresh=c=>db.find(x=>x.uid===c.uid)||c;

// ---------- card model: the citizen's own fields are the live "primary" card; c.cards holds the rest ----------
function allCards(c){return[{no:c.cardNo||1,issue:c.issue,expiry:c.expiry,style:c.style||'default',cs:c.cs||'Active',kind:c.ck||'Issued',primary:true}].concat((c.cards||[]).map(r=>Object.assign({},r,{arch:!!r.h})))}
function cardRec(c,no){const L=allCards(c);return no?L.find(r=>r.no===no)||null:L[0]}
function cardCount(c){let n=0,t=0;(c?[c]:db).forEach(x=>allCards(x).forEach(r=>{t++;if(status(r)==='Active')n++}));return{n,t}}
function nextNo(c){return Math.max(c.cardNo||1,...(c.cards||[]).map(r=>r.no||0))+1}
function reissue(c,kind,oldcs){c.cards=c.cards||[];
 c.cards.push({no:c.cardNo||1,issue:c.issue,expiry:c.expiry,style:c.style||'default',cs:oldcs||(c.cs==='Revoked'||c.cs==='Lost / Replaced'?c.cs:'Superseded'),kind:c.ck||'Issued',note:'',h:1,upd:Date.now()});
 c.cardNo=nextNo(c);c.issue=today();c.expiry=addY(today(),10);c.cs='Active';c.ck=kind}
const vcard=(c,r)=>Object.assign({},c,{issue:r.issue,expiry:r.expiry,style:r.style,cs:r.cs,_no:r.no});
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

// ---------- card artwork: put the card number in the QR code and under it ----------
const oCard=window.card;window.card=function(c,side){const n=c._no||c.cardNo||1;let h;
 if(side==='b'&&typeof window.qrcode==='function'){const oq=window.qrcode;
  window.qrcode=function(t,l){const q=oq(t,l),ad=q.addData;q.addData=function(s){return ad.call(q,typeof s==='string'&&s.indexOf('AVENA\n')===0?s+'\nCARD: '+n:s)};return q};
  try{h=oCard.call(this,c,side)}finally{window.qrcode=oq}}else h=oCard.call(this,c,side);
 return side==='b'?h.replace('SCAN TO VERIFY</div>','SCAN TO VERIFY · CARD '+n+'</div>'):h};

// a duplicated citizen starts with a clean card history
const oPut=window.putC;window.putC=function(c){if(c&&c.cards&&c.cards.length&&/ \(Copy\)$/.test(c.name||'')&&!db.some(x=>x.uid===c.uid)){c.cards=[];c.cardNo=1;c.ck=''}return oPut.apply(this,arguments)};

// ---------- counters and table ----------
function decorate(){const k=cardCount(),ch=$('#ccnt');if(ch)ch.textContent=k.n+' active card'+(k.n===1?'':'s')+' / '+k.t+' issued';
 const hr=$('#cit thead tr');if(hr&&!$('#cc_th')){const th=document.createElement('th');th.id='cc_th';th.title='Active / total cards';th.textContent='Cards';hr.insertBefore(th,hr.lastElementChild)}
 document.querySelectorAll('#tb tr').forEach(tr=>{const b=tr.querySelector('[data-u]');if(!b||tr.querySelector('.cc'))return;const c=db.find(x=>x.uid===b.dataset.u);if(!c)return;
  const k2=cardCount(c),td=document.createElement('td');td.className='mono cc';td.title='Active / total cards';td.textContent=k2.n+'/'+k2.t;tr.insertBefore(td,tr.lastElementChild)})}
const oList=window.list;window.list=function(){const e=db.find(x=>x.uid===cur.uid);
 if(e){cur.cards=JSON.parse(JSON.stringify(e.cards||[]));cur.cardNo=e.cardNo;cur.ck=e.ck}   // keep the editor in step so saving never drops cards
 oList.apply(this,arguments);decorate()};
const oDash=window.dash;window.dash=function(){oDash.apply(this,arguments);const k=cardCount(),s=$('#stats');
 if(s)s.insertAdjacentHTML('afterbegin','<div class="st"><b>'+k.n+'</b>Active cards</div><div class="st"><b>'+k.t+'</b>Cards ever issued</div>')};
const oIdle=window.idleLines;window.idleLines=function(){const L=oIdle.apply(this,arguments),k=cardCount().n;return L.map(x=>/^\d+ active cards?$/.test(x)?k+' active card'+(k===1?'':'s'):x)};

// ---------- record page: list of every card + actions ----------
function cardsBox(c){const k=cardCount(c),L=allCards(c).sort((a,b)=>a.no-b.no);
 const bt=(t,s,r,x)=>`<button class="btn sm ${x||''}" data-r="cst" data-n="${r.no}" data-s="${s}">${t}</button>`;
 const rows=L.map(r=>{const st=status(r);let a='';
  if(!r.arch){a='<button class="btn sm" data-r="cprn" data-n="'+r.no+'">Print</button>';
   if(!r.primary){if(r.cs==='Active')a+=bt('Renew','renew',r)+bt('Suspend','Suspended',r)+bt('Lost','Lost / Replaced',r)+bt('Revoke','Revoked',r,'dg');
    else if(r.cs==='Suspended')a+=bt('Reactivate','Active',r)+bt('Revoke','Revoked',r,'dg')}}
  return `<tr><td class="mono">#${r.no}${r.primary?' (primary)':''}</td><td>${E(r.kind||'Issued')}${r.note?' — '+E(r.note):''}</td><td>${E((thm(r)||{}).name||'Default')}</td><td>${fmt(r.issue)}</td><td>${fmt(r.expiry)}</td><td><span class="tag ${st!=='Active'?'x':''}">${st}</span></td><td><div class="row">${a}</div></td></tr>`}).join('');
 return `<div class="vbox"><div class="lab"><span>Cards on this ID — ${k.n} active · ${k.t} ever issued</span></div><div class="tw"><table><thead><tr><th>Card</th><th>Type</th><th>Style</th><th>Issued</th><th>Expires</th><th>Status</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
<div class="row" style="margin-top:10px"><select id="ac_s" style="width:auto">${themeOpts('')}</select><input type="text" id="ac_n" placeholder="Label (e.g. Spare, Work)" maxlength="60" style="width:auto;min-width:200px"><button class="btn pr sm" data-r="addc">Issue additional card</button></div>
<div class="lab" style="margin-top:6px;font-weight:400;letter-spacing:0;text-transform:none">Additional cards share this ID and citizen. The citizen count does not change.</div></div>`}
const oRec=window.openRec;window.openRec=function(c){oRec.apply(this,arguments);
 if(!recC||recC.uid!==c.uid||$('#rec').hidden)return;const b=$('#recb'),rs=b.querySelectorAll(':scope>.row'),last=rs[rs.length-1];
 if(last)last.insertAdjacentHTML('beforebegin',cardsBox(fresh(c)));const rp=b.querySelector('[data-r=repl]');if(rp)rp.textContent='Replace card (same ID)'};

$('#rec').addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-r]');if(!b)return;const a=b.dataset.r;
 if(!['renew','repl','addc','cst','cprn'].includes(a))return;e.stopPropagation();   // these now run here instead of the original handler
 const c=db.find(x=>recC&&x.uid===recC.uid);if(!c)return;
 if(a==='cprn'){const r=cardRec(c,+b.dataset.n);if(!r)return;const oc=cur,ps=$('#psrc').value;cur=vcard(c,r);$('#psrc').value='cur';$('#print').click();cur=oc;$('#psrc').value=ps;return}
 if(frozen())return;
 if(a==='renew'||a==='repl'){if(c.cs==='Revoked'){toast('Revoked cards cannot be '+(a==='renew'?'renewed':'replaced')+' — change Card Status in the editor first');return}
  const nv=c.sa&&vOK!==c.uid,old=c.cardNo||1;reissue(c,a==='renew'?'Renewal':'Replacement',a==='repl'?'Lost / Replaced':'');
  done(c,a==='renew'?'Card #'+c.cardNo+' renewed until '+fmt(c.expiry)+(nv?' · reminder: security answer was not checked':''):'New card #'+c.cardNo+' issued on the same ID. Old card #'+old+' is now invalid'+(nv?' · reminder: security answer was not checked':''));return}
 if(a==='addc'){if(c.cs==='Revoked'){toast('This ID is revoked — no new cards can be issued');return}
  const s=$('#ac_s').value,n=$('#ac_n').value.trim();if(s!=='default'){const t=THEMES.find(x=>x.id===s);if(!t||!avail(t)){toast('That card style is not on offer right now');return}}
  c.cards=c.cards||[];const no=nextNo(c);c.cards.push({no,issue:today(),expiry:addY(today(),10),style:s,cs:'Active',kind:'Additional',note:n,upd:Date.now()});
  done(c,'Card #'+no+' issued on ID '+c.id+' — still one citizen');return}
 if(a==='cst'){const s=b.dataset.s,no=+b.dataset.n;
  if(s==='Revoked'&&!await askCode('Authorization required to revoke card #'+no+'.'))return;
  const c2=db.find(x=>x.uid===c.uid),r=c2&&(c2.cards||[]).find(x=>x.no===no&&!x.h);if(!r)return;
  if(s==='renew'){r.cs='Superseded';r.h=1;c2.cards.push({no:nextNo(c2),issue:today(),expiry:addY(today(),10),style:r.style,cs:'Active',kind:'Renewal',note:r.note||'',upd:Date.now()});done(c2,'Card #'+no+' renewed as card #'+c2.cards[c2.cards.length-1].no)}
  else{r.cs=s;done(c2,'Card #'+no+': '+s)}}
},true);

// ---------- start ----------
const cl=$('#cnt');if(cl&&cl.parentElement)cl.parentElement.insertAdjacentHTML('afterend','<span class="tag" id="ccnt" style="background:#138a4b" title="Active cards / cards ever issued"></span>');
$('#q').oninput=()=>window.list();$('#so').onchange=()=>window.list();$('#sf').onchange=()=>window.list();   // the search boxes held the old list()
window.list();
})();
