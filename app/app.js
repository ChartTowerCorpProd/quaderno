{
'use strict';
const VERSIONE='1.2.1';
/* ---------- utilities ---------- */
const $=(s,r=document)=>r.querySelector(s);
const esc=QB.esc;
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const p=String(s).split('-').map(Number);return new Date(p[0],(p[1]||1)-1,p[2]||1)};
const addD=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return ymd(d)};
const diffD=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
const today=()=>ymd(new Date());
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const hm=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
const clone=o=>JSON.parse(JSON.stringify(o==null?{}:o));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const num=v=>{if(v===''||v==null)return null;if(typeof v==='number')return isFinite(v)?v:null;const n=parseFloat(String(v).replace(/\s/g,'').replace(',','.'));return isFinite(n)?n:null};
const GG=['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
const MM=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const fDate=s=>{const d=parse(s);return cap(GG[d.getDay()])+' '+d.getDate()+' '+MM[d.getMonth()]};
const fShort=s=>{const d=parse(s);return d.getDate()+' '+MM[d.getMonth()].slice(0,3)};
const fLong=s=>{const d=parse(s);return d.getDate()+' '+MM[d.getMonth()]+' '+d.getFullYear()};
const fMonth=k=>{const p=k.split('-');return cap(MM[+p[1]-1])+' '+p[0]};
const fDM=s=>s.slice(8,10)+'/'+s.slice(5,7);
const mAdd=(k,n)=>{const p=k.split('-').map(Number);const d=new Date(p[0],p[1]-1+n,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
const NFc={};const NF=d=>NFc[d]||(NFc[d]=new Intl.NumberFormat('it-IT',{maximumFractionDigits:d,minimumFractionDigits:0}));
const NF2=new Intl.NumberFormat('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
const ok=v=>v!=null&&isFinite(v);
const n2=(v,d=2)=>ok(v)?NF(d).format(v):'–';
const sgn=(v,d=2)=>ok(v)?(v>0?'+':v<0?'−':'')+NF(d).format(Math.abs(v)):'–';
const mon=(v,c)=>ok(v)?(v<0?'−':'')+(c==='$'?'$':'')+NF2.format(Math.abs(v))+(c==='€'?' €':''):'–';
const smon=(v,c)=>ok(v)?(v>0?'+':v<0?'−':'')+(c==='$'?'$':'')+NF2.format(Math.abs(v))+(c==='€'?' €':''):'–';
const fR=v=>ok(v)?sgn(v)+' R':'–';
const pc=(v,d=0)=>ok(v)?NF(d).format(v*100)+'%':'–';
const cls=v=>v>0?'pos':v<0?'neg':'';
const pcls=v=>v>0?'ppos':v<0?'pneg':'';
const words=s=>(String(s||'').trim().match(/\S+/g)||[]).length;
const tm=s=>{const m=String(s||'').match(/^(\d{1,2})[:.](\d{2})/);return m?(+m[1])*60+(+m[2]):null};
const kfmt=v=>!ok(v)?'–':v>=1e6?NF(1).format(v/1e6)+'M':v>=1e4?NF(0).format(v/1e3)+'k':NF(0).format(v);
const sum=(a,f)=>a.reduce((s,x)=>s+(f?f(x):x),0);
// valuta del conto personale: euro (predefinita) o dollari, da Conti → La tua scaletta
const PCY=()=>(C().pers&&C().pers.ccy)==='$'?'$':'€';
const CCY=a=>a==='pers'?PCY():'$';
const CHK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5.5L20.5 5.5"/></svg>';
const LOGO='<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#f5b83d"/><circle cx="20" cy="20" r="13.5" fill="#1d3a94"/><circle cx="20" cy="20" r="9" fill="#f7f4ec"/><path d="M15 20.5l3.5 3.5L25.5 16" fill="none" stroke="#b3201f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---------- valori predefiniti (generici: i dati veri arrivano dalla cassaforte) ---------- */
const DEF={
 routines:{lm:{name:'Lunedì – Martedì',items:[]},mv:{name:'Mercoledì – Venerdì',items:[]},we:{name:'Sabato – Domenica',items:[]}},
 checklists:[],
 tags:{err:['FOMO','Revenge trade','Overtrading','SL spostato','Entrata senza checklist','Size troppo grande','Uscita anticipata','Distrazione','Poco sonno'],good:['Disciplina','Pazienza','Rispetto del piano','Gestione del rischio','Puntualità','Focus','Lucidità','Costanza']},
 emo:['Calmo','Fiducioso','Neutro','Ansioso','Impaziente','Annoiato','Euforico','Frustrato'],
 rules:{maxLossR:2,maxTrades:3,minSleep:6,minEnergy:3},
 axi:{stage:0,reset:'',allocStart:5000,equityStart:0,fx:1.13},
 pers:{start:0,ladder:[],rules:'',ccy:'€'},
 mt5:{map:{},tz:0,tzAcct:{},from:''},
 goal:0,
 profile:'',
 lockMin:10,
 rule:'',
 dash:['semaforo','regola','partenza','contesto','risultati','axi','personale','prelievi','scadenze'],
 dashRoutine:true,
 tok:{pc:'',tel:'',mt5:''}
};
const STAGES=[
 {n:'Seed',eq:500,edge:50,mult:10,max:5000,share:0,target:7,days:30,trades:20,loss:7},
 {n:'Incubation',eq:1000,edge:60,mult:10,max:20000,share:40,target:7,days:60,trades:40,loss:7},
 {n:'Acceleration',eq:2000,edge:70,mult:25,max:100000,share:50,target:7,days:60,trades:50,loss:7},
 {n:'Pro',eq:5000,edge:90,mult:40,max:200000,share:60,target:7,days:60,trades:50,loss:7},
 {n:'Pro 500',eq:10000,edge:90,mult:50,max:500000,share:70,target:7,days:60,trades:50,loss:7},
 {n:'Pro M',eq:20000,edge:90,mult:50,max:1000000,share:80,target:null,days:null,trades:null,loss:10}];

const MOTIVI=['Notizia o evento macro','Lettura discrezionale del grafico','Impulso o FOMO','Recupero di una perdita','Test o prova','Gestione o copertura di un altro trade','Altro'];
const originLabel=t=>{if(!t.strat)return t.cxd?'Già contestualizzato':'Origine da indicare';if(t.strat==='-')return 'Fuori checklist'+(t.motivo?' · '+t.motivo:'');const c=C().checklists.find(x=>x.id===t.strat);return c?c.name:'Checklist '+t.strat};
// contesto valido: almeno due parole e 10 caratteri
const ctxOk=s=>{s=String(s||'').trim();return s.length>=10&&words(s)>=2};
const needsCtx=t=>t.stato!=='skip'&&!t.cxd&&(!t.strat||(t.strat==='-'&&!t.motivo)||!ctxOk(t.ctx));
/* ---------- state ---------- */
const S={cfg:null,days:{},trades:{},snaps:{},book:{},coach:{},note:{text:''}};
function mergeCfg(doc){const c=clone(DEF);if(doc&&typeof doc==='object'){for(const k of Object.keys(doc)){if(!QB.safeKey(k))continue;const v=doc[k];if(v&&typeof v==='object'&&!Array.isArray(v)&&c[k]&&typeof c[k]==='object'&&!Array.isArray(c[k]))c[k]=Object.assign(c[k],clone(v));else c[k]=clone(v)}}return c}
S.cfg=mergeCfg(null);
const C=()=>S.cfg;
let BK={from:'',to:''},JUST='',LACCT='axi',NOTE_EDIT=false,VIEW='oggi',CUR=today(),FORM=false,TF=null,ET='lm',DTAB='pag',RSEL='',CHED=null,CM=today().slice(0,7),NEQ='',PEND=false,RQ=0,ROS=[],AFTER=[],IMPORTING=false;
const JF={acct:'all',strat:'all',side:'all',res:'all',month:today().slice(0,7)};
const AF={acct:'all',per:'all'};
const SF={axi:{d:today(),kind:'saldo',eq:'',alloc:'',edge:'',n:'',amt:'',note:''},pers:{d:today(),kind:'saldo',eq:'',amt:'',note:''}};
const CO={busy:false,err:'',sel:null,ctl:null};
const SYNC={last:0,msg:''};
const OPEN={};

/* ---------- cassaforte: dati cifrati sul dispositivo e nel repository ---------- */
const DK='qb-dispositivo-v2',VK='qb-cassaforte-v2',KEYFILE='chiave.json',PRF_IN=QB.utf8('quaderno-di-bordo/prf/v1');
let NEWCODE='';
// accetta un nuovo chiave.json solo se la prova, legata al suo "recupero", è stata scritta con la chiave dati (un token rubato da solo non basta)
async function adoptKeyfile(sha){try{const kf=QB.parseJSON(b64dec((await gh('GET','/git/blobs/'+sha)).content));if(!DEV||!kf.recupero||deq(kf.recupero,DEV.rec))return;if(!await QB.checkKeyProof(DEK,kf))return;DEV.rec=kf.recupero;saveDev()}catch(e){}}
let DEV=null;try{DEV=JSON.parse(localStorage.getItem(DK)||'null')}catch(e){}
let DEK=null,LOCKED=true,GH=null,SETUP=null;
let SH={},HEAD='',LAST=0,SYNCING=false,STT=0,CST=0,ERRMSG='',AGAIN=false,STK='local',ACTIVE=Date.now(),HIDDEN=0,SYNCI=0;
const DIRTY=new Map();let GEN=0;
let BASE={cfg:null,days:{},trades:{},snaps:{},book:{},coach:{},note:null};
const deq=QB.deq,merge3=QB.merge3;
const connected=()=>!!(GH&&GH.owner&&GH.repo&&GH.token&&DEK);
const STX={ok:()=>'Sincronizzato'+(LAST?' alle '+new Date(LAST).toTimeString().slice(0,5):''),saving:()=>'Sincronizzo…',dirty:()=>'Modifiche da inviare',offline:()=>'Offline: salvato sul dispositivo',local:()=>'Non collegato',auth:()=>'Token non valido o scaduto',err:()=>'Sincronizzazione non riuscita',locked:()=>'Bloccato'};
function status(k){STK=k;const el=$('#status');if(!el)return;el.className='status '+({ok:'ok',saving:'saving',dirty:'dirty',offline:'slow',local:'local',auth:'err',err:'err',locked:'local'}[k]||'');el.textContent=STX[k]?STX[k]():k;el.title=k==='err'&&ERRMSG?ERRMSG:''}
const filesOf=p=>{const i=p.indexOf('/'),c=p.slice(0,i),id=p.slice(i+1);if(c==='days')return[QB.dayFile(id)];if(c==='trades'){const t=S.trades[id];return t&&t.d?[QB.tradeFile(t.d)]:[]}return QB.FILE[c]?[QB.FILE[c]]:[]};
const kindOf=QB.kindOf;
// segna un file da inviare: solo percorsi che l'app sa rileggere (mai file inventati nel repository dei dati)
function mark(f){const k=kindOf(f);if(k&&k!=='mt5')DIRTY.set(f,++GEN)}
function save(p,get,delay){const o=get();if(o&&typeof o==='object')o.upd=Date.now();filesOf(p).forEach(mark);cacheStore();schedule(Math.max(delay||0,2500))}
function remove(p){const i=p.indexOf('/'),c=p.slice(0,i),id=p.slice(i+1);if(!['trades','snaps','book'].includes(c)||!S[c][id])return;S[c][id].del=true;S[c][id].delAt=Date.now();save(p,()=>S[c][id])}
function schedule(ms){if(!connected()){if(!LOCKED)status('local');return}if(STK!=='saving')status('dirty');clearTimeout(STT);STT=setTimeout(sync,ms)}
function flushAll(){const p=cacheStoreNow();if(connected()&&DIRTY.size){clearTimeout(STT);sync()}return p}
function cacheStore(){clearTimeout(CST);CST=setTimeout(cacheStoreNow,300)}
let CQ=Promise.resolve();
function cacheStoreNow(){clearTimeout(CST);if(!DEK)return CQ;const key=DEK,txt=JSON.stringify({S,SH,HEAD,LAST,BASE,DIRTY:[...DIRTY.keys()],GH,DRAFT:FORM&&TF?TF:null});CQ=CQ.then(()=>QB.sealText(key,txt,'cassaforte-dispositivo')).then(b=>{try{localStorage.setItem(VK,JSON.stringify(b))}catch(e){toast('Memoria del dispositivo piena: sincronizza ed esporta un backup')}}).catch(()=>{});return CQ}
async function cacheLoad(){const raw=localStorage.getItem(VK);if(!raw)return;const o=QB.parseJSON(await QB.openText(DEK,JSON.parse(raw),'cassaforte-dispositivo'));const s=o.S||{};S.cfg=mergeCfg(s.cfg);for(const k of ['days','trades','snaps','book','coach'])S[k]=s[k]||{};S.note=s.note&&typeof s.note==='object'?s.note:{text:''};SH=o.SH||{};HEAD=o.HEAD||'';LAST=o.LAST||0;if(o.BASE)BASE=o.BASE;(o.DIRTY||[]).forEach(mark);GH=o.GH||null;if(o.DRAFT&&typeof o.DRAFT==='object'){TF=Object.assign(newTF(),o.DRAFT);FORM=true}}
const pick=(o,f)=>{const r={};Object.keys(o).sort().forEach(k=>{if(f(k,o[k]))r[k]=o[k]});return r};
function plainOf(p){let m;if(p==='dati/config.enc')return S.cfg;if(p==='dati/conti.enc')return pick(S.snaps,()=>true);if(p==='dati/libro.enc')return pick(S.book,()=>true);if(p==='dati/mentore.enc')return pick(S.coach,()=>true);if(p==='dati/note.enc')return S.note;
 if((m=p.match(/^dati\/giorni-(\d{4}-\d{2})\.enc$/)))return pick(S.days,k=>k.startsWith(m[1]));if((m=p.match(/^dati\/trade-(\d{4}-\d{2})\.enc$/)))return pick(S.trades,(k,t)=>!!(t.d&&t.d.startsWith(m[1])));return {}}
function markAll(){mark('dati/config.enc');mark('dati/conti.enc');mark('dati/libro.enc');mark('dati/mentore.enc');mark('dati/note.enc');Object.keys(S.days).forEach(d=>mark(QB.dayFile(d)));Object.values(S.trades).forEach(t=>{if(t.d)mark(QB.tradeFile(t.d))})}
function wanted(){const w=new Set(['dati/config.enc']);if(Object.keys(S.snaps).length)w.add('dati/conti.enc');if(Object.keys(S.book).length)w.add('dati/libro.enc');if(Object.keys(S.coach).length)w.add('dati/mentore.enc');if(S.note&&S.note.text)w.add('dati/note.enc');Object.keys(S.days).forEach(d=>w.add(QB.dayFile(d)));Object.values(S.trades).forEach(t=>{if(t.d)w.add(QB.tradeFile(t.d))});return w}
const b64dec=s=>QB.unutf8(QB.fromB64(s)).replace(/^﻿/,'');
const b64enc=s=>QB.toB64(QB.utf8(s));
async function gh(method,path,body,conn){const c=conn||GH;const r=await fetch('https://api.github.com/repos/'+encodeURIComponent(c.owner)+'/'+encodeURIComponent(c.repo)+path,{method,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',headers:Object.assign({'Authorization':'Bearer '+c.token,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},body?{'Content-Type':'application/json'}:{}),body:body?JSON.stringify(body):undefined});
 if(!r.ok){const e=new Error('GitHub '+r.status);e.status=r.status;try{e.body=await r.json()}catch(_){}throw e}return r.status===204?null:r.json()}
async function getHead(conn){const c=conn||GH,br=encodeURIComponent(c.branch||'main');let r;try{r=await gh('GET','/git/ref/heads/'+br,null,c)}catch(e){if(e.status===409||e.status===404){await gh('PUT','/contents/README.md',{message:'Quaderno di bordo: inizio',content:b64enc('# Quaderno di bordo · dati\n\nDati cifrati (AES-256-GCM) del quaderno. Senza la chiave sono illeggibili. Non renderlo pubblico.\n'),branch:c.branch||'main'},c);r=await gh('GET','/git/ref/heads/'+br,null,c)}else throw e}
 const cm=await gh('GET','/git/commits/'+r.object.sha,null,c);return{commit:r.object.sha,tree:cm.tree.sha}}
function mergeColl(coll,inc){let ch=false;for(const [id,r] of Object.entries(inc||{})){if(!r||typeof r!=='object')continue;const l=S[coll][id];let v;
 if(!l||!l.upd||deq(l,r))v=r;else{v=merge3(BASE[coll][id],l,r);if(!v||typeof v!=='object')v=l;v.upd=Math.max(l.upd||0,r.upd||0)}
 if(!deq(v,l)){S[coll][id]=v;ch=true}if(!deq(v,r))filesOf(coll+'/'+id).forEach(mark);BASE[coll][id]=clone(r)}return ch}
function mergeOne(kind,o){const cur=kind==='cfg'?S.cfg:S.note,v=cur&&cur.upd?merge3(BASE[kind],cur,o):o;let nv=kind==='cfg'?mergeCfg(v):Object.assign({text:''},v);if(cur&&cur.upd&&o.upd)nv.upd=Math.max(cur.upd,o.upd);const ch=!deq(nv,cur);if(kind==='cfg')S.cfg=nv;else S.note=nv;if(!deq(nv,o))mark(kind==='cfg'?'dati/config.enc':'dati/note.enc');BASE[kind]=clone(o);return ch}
async function pull(head){const tr=await gh('GET','/git/trees/'+head.tree+'?recursive=1'),nsh={},csv=[];let ch=false;
 for(const it of tr.tree||[])if(it.type==='blob')nsh[it.path]=it.sha;
 for(const [p,sha] of Object.entries(nsh)){if(SH[p]===sha)continue;if(p===KEYFILE){await adoptKeyfile(sha);continue}const kind=kindOf(p);if(!kind)continue;
  const txt=b64dec((await gh('GET','/git/blobs/'+sha)).content);if(kind==='mt5'){csv.push(txt);continue}
  let o;try{o=QB.parseJSON(await QB.openText(DEK,JSON.parse(txt),p))}catch(e){ERRMSG='File non decifrabile: '+p;continue}
  if(kind==='cfg'||kind==='note')ch=mergeOne(kind,o)||ch;else ch=mergeColl(kind,o)||ch}
 SH=nsh;for(const f of wanted())if(!nsh[f])mark(f);
 for(const t of csv)await importMT5(t,false);
 if(ch)soft();return ch}
async function sync(){if(!connected())return;if(SYNCING){AGAIN=true;return}if(!navigator.onLine){status('offline');return}SYNCING=true;AGAIN=false;status('saving');clearTimeout(STT);
 try{for(let n=0;n<4;n++){const head=await getHead();if(head.commit!==HEAD)await pull(head);
   if(!DIRTY.size){HEAD=head.commit;break}
   const snap=new Map(DIRTY),files=[...snap.keys()].sort(),plain=files.map(p=>[p,JSON.stringify(plainOf(p))]),snapS=JSON.stringify({cfg:S.cfg,days:S.days,trades:S.trades,snaps:S.snaps,book:S.book,coach:S.coach,note:S.note});
   const tree=[];for(const [p,txt] of plain)tree.push({path:p,mode:'100644',type:'blob',content:JSON.stringify(await QB.sealText(DEK,txt,p))+'\n'});
   const t=await gh('POST','/git/trees',{base_tree:head.tree,tree});
   // messaggio generico: non dice cosa è cambiato (trade, diario, conti…)
   const c=await gh('POST','/git/commits',{message:'Quaderno: aggiornamento cifrato',tree:t.sha,parents:[head.commit]});
   try{await gh('PATCH','/git/refs/heads/'+encodeURIComponent(GH.branch||'main'),{sha:c.sha})}catch(e){if(e.status===422)continue;throw e}
   for(const [p,g] of snap)if(DIRTY.get(p)===g)DIRTY.delete(p);BASE=JSON.parse(snapS);
   HEAD=c.sha;const nt=await gh('GET','/git/trees/'+t.sha+'?recursive=1');SH={};for(const it of nt.tree||[])if(it.type==='blob')SH[it.path]=it.sha;
   if(!DIRTY.size)break}
  LAST=Date.now();if(!/decifrabile/.test(ERRMSG))ERRMSG='';cacheStoreNow();status(DIRTY.size?'dirty':ERRMSG?'err':'ok')}
 catch(e){ERRMSG=e&&e.status?('GitHub ha risposto '+e.status+(e.body&&e.body.message?': '+e.body.message:'')):String(e&&e.message||e);cacheStoreNow();status(e&&(e.status===401||e.status===403)?'auth':!navigator.onLine||!(e&&e.status)?'offline':'err')}
 SYNCING=false;if(AGAIN||(DIRTY.size&&STK!=='auth'&&STK!=='err'))schedule(AGAIN?500:15000);if(VIEW==='note')soft()}
function toast(m){const t=$('#toast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),3200)}
const day=d=>S.days[d]||(S.days[d]={});
const saveDay=(d,delay)=>save('days/'+d,()=>S.days[d]||{},delay||0);
const saveCfg=delay=>save('cfg/main',()=>S.cfg,delay||0);
const liveT=()=>Object.values(S.trades).filter(t=>!t.del);

/* ---------- sblocco: impronta / Face ID (passkey con estensione PRF) o PIN ---------- */
const hasWebAuthn=()=>!!(window.PublicKeyCredential&&navigator.credentials&&window.isSecureContext);
async function pkGet(idB64){const a=await navigator.credentials.get({publicKey:{challenge:QB.rnd(32),allowCredentials:[{type:'public-key',id:QB.fromB64(idB64)}],userVerification:'required',timeout:120000,extensions:{prf:{eval:{first:PRF_IN}}}}});const r=a.getClientExtensionResults();if(!r.prf||!r.prf.results||!r.prf.results.first)throw new Error('Questo dispositivo non restituisce la chiave dell’impronta: usa il PIN.');return new Uint8Array(r.prf.results.first)}
async function pkCreate(){const cred=await navigator.credentials.create({publicKey:{challenge:QB.rnd(32),rp:{name:'Quaderno di bordo'},user:{id:QB.rnd(16),name:'quaderno-di-bordo',displayName:'Quaderno di bordo'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{residentKey:'preferred',userVerification:'required'},timeout:120000,extensions:{prf:{eval:{first:PRF_IN}}}}});
 const ext=cred.getClientExtensionResults(),id=QB.toB64(new Uint8Array(cred.rawId));if(ext.prf&&ext.prf.enabled===false)throw new Error('Questo dispositivo non supporta l’impronta per la cifratura: usa il PIN.');
 const out=ext.prf&&ext.prf.results&&ext.prf.results.first?new Uint8Array(ext.prf.results.first):await pkGet(id);return{id,out}}
async function wrapPasskey(dek){const{id,out}=await pkCreate(),salt=QB.rnd(16),box=await QB.seal(await QB.prfKey(out,salt),dek,'chiave-dati/passkey');return Object.assign({id,salt:QB.toB64(salt)},box)}
async function unwrapPasskey(w){const out=await pkGet(w.id);return QB.open(await QB.prfKey(out,QB.fromB64(w.salt)),w,'chiave-dati/passkey')}
function saveDev(){try{localStorage.setItem(DK,JSON.stringify(DEV))}catch(e){toast('Non riesco a salvare sul dispositivo')}}
async function afterUnlock(){LOCKED=false;document.body.classList.remove('gated');ACTIVE=Date.now();try{await cacheLoad()}catch(e){toast('Copia locale non leggibile: la riscarico dal repository');SH={};HEAD=''}
 if(DEV){DEV.fails=0;saveDev()}onHash();if(FORM&&TF)toast('Ho ripreso il trade che stavi scrivendo: lo trovi in Registro');status(connected()?(DIRTY.size?'dirty':'ok'):'local');if(connected()){sync();clearInterval(SYNCI);SYNCI=setInterval(()=>{if(document.visibilityState==='visible')sync()},60000)}}
async function lockNow(){if(LOCKED)return;await flushAll();LOCKED=true;location.reload()}
async function wipeDevice(){localStorage.removeItem(DK);localStorage.removeItem(VK);try{const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}catch(e){}location.reload()}
// minuti di inattività prima del blocco: da 1 a 120, 10 se il valore non è valido
const lockMs=()=>{const m=Math.round(+C().lockMin);return(m>=1?Math.min(m,120):10)*60000};
function idleCheck(){if(LOCKED)return;if(Date.now()-ACTIVE>lockMs())lockNow()}

/* ---------- schermate di sblocco e di prima configurazione ---------- */
function gate(){document.body.classList.add('gated');status('locked');
 if(!DEV)return setupView();
 const pin=!!DEV.pin,pk=!!DEV.pk&&hasWebAuthn();
 return `<div class="gate"><div class="card"><span class="lbl">Cassaforte</span><h2 class="sec">Quaderno bloccato</h2><p class="muted">I dati su questo dispositivo sono cifrati. Sbloccalo per aprirli.</p>
 ${pk?'<button class="btn go big mt" data-act="un-pk" id="un-pk">Sblocca con impronta o Face ID</button>':''}
 ${pin?`<form class="mt" data-form="un-pin"><label class="f">PIN o frase di sblocco<input type="password" id="un-pin" autocomplete="current-password" inputmode="text" required></label><button class="btn ${pk?'':'go'} mt" type="submit">Sblocca</button></form>`:''}
 <p id="un-msg" class="small neg" role="alert"></p>${DEV.fails?`<p class="small muted">Tentativi sbagliati: ${esc(DEV.fails)} su 10. Al decimo i dati locali vengono cancellati (nel repository restano al sicuro).</p>`:''}
 <details class="mt"><summary class="small">Ho perso PIN e impronta</summary><form class="mt" data-form="un-rec"><label class="f">Codice di recupero<input id="un-rec" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXXX-XXXXX-XXXXX-…"></label><button class="btn mt" type="submit">Sblocca con il codice</button></form><p class="small muted mt">Dopo lo sblocco imposti un nuovo PIN o una nuova impronta in Note → Sicurezza.</p></details></div></div>`}
function setupView(){const s=SETUP||(SETUP={step:'conn',owner:'ChartTowerCorpProd',repo:'quaderno-dati',branch:'main'});let body='';
 if(s.step==='conn')body=`<h2 class="sec">Collega la cassaforte</h2><p class="lead">I tuoi dati stanno cifrati nel repository privato. Servono il repository e un token con accesso solo a quello.</p>
 <form data-form="su-conn" class="mt"><div class="fg"><label class="f">Account o organizzazione<input id="su-owner" value="${esc(s.owner)}" autocomplete="off" required></label><label class="f">Repository dei dati<input id="su-repo" value="${esc(s.repo)}" autocomplete="off" required></label><label class="f">Ramo<input id="su-branch" value="${esc(s.branch)}" autocomplete="off" required></label></div>
 <label class="f mt">Token di accesso<input id="su-token" type="password" autocomplete="off" placeholder="github_pat_…" required></label><button class="btn go mt" type="submit">Continua</button></form>`;
 else if(s.step==='code')body=`<h2 class="sec">Cassaforte trovata</h2><p class="lead">Scrivi il codice di recupero che hai salvato quando l’hai creata.</p><form data-form="su-code" class="mt"><label class="f">Codice di recupero<input id="su-code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXXX-XXXXX-XXXXX-…" required></label><button class="btn go mt" type="submit">Apri</button></form>`;
 else if(s.step==='new')body=`<h2 class="sec">Crea la cassaforte</h2><p class="lead">Questo è il tuo <b>codice di recupero</b>. Serve per aprire i dati su un nuovo dispositivo o se perdi PIN e impronta. Nessuno, nemmeno io, può recuperarlo al posto tuo: salvalo nel gestore password o stampalo e conservalo.</p>
 <div class="code mt" id="su-codebox">${esc(s.code)}</div><div class="row mt"><button class="btn" type="button" data-act="su-copy">Copia</button><button class="btn" type="button" data-act="su-kit">Scarica il kit di recupero</button></div>
 <form data-form="su-new" class="mt"><label class="f">Per conferma, scrivi gli ultimi 5 caratteri del codice<input id="su-last" autocomplete="off" autocapitalize="characters" maxlength="5" required></label><label class="cb mt"><input type="checkbox" id="su-saved" required> L’ho salvato in un posto sicuro</label><button class="btn go mt" type="submit">Crea la cassaforte</button></form>`;
 else if(s.step==='seed')body=`<h2 class="sec">Dati iniziali</h2><p class="lead">Se hai il file <span class="mono">dati-iniziali.json</span>, importalo adesso: routine, checklist, saldi di partenza e note entrano cifrati nella cassaforte.</p><div class="row mt"><label class="btn go filebtn">Importa dati iniziali<input type="file" accept=".json,application/json" data-file="seed"></label><button class="btn" type="button" data-act="su-skip">Salta</button></div>`;
 else if(s.step==='device'){const pk=s.pk,pin=s.pin;body=`<h2 class="sec">Sblocco di questo dispositivo</h2><p class="lead">Scegli come aprire il quaderno su questo dispositivo. Consiglio entrambi: l’impronta per tutti i giorni, il PIN come riserva.</p>
 ${hasWebAuthn()?`<div class="card sub mt"><h4>Impronta o Face ID ${pk?'<span class="badge ok">attiva</span>':''}</h4><p class="small muted">Usa una passkey del dispositivo: la chiave non lascia mai il telefono o il PC.</p>${pk?'':'<button class="btn go mt" type="button" data-act="su-pk">Attiva impronta o Face ID</button>'}</div>`:''}
 <div class="card sub mt"><h4>PIN o frase di sblocco ${pin?'<span class="badge ok">attivo</span>':''}</h4>${pin?'':`<form data-form="su-pin"><div class="fg"><label class="f">PIN o frase (almeno 8 caratteri)<input type="password" id="su-pin1" autocomplete="new-password" minlength="8" required></label><label class="f">Ripeti<input type="password" id="su-pin2" autocomplete="new-password" minlength="8" required></label></div><button class="btn mt" type="submit">Imposta</button></form>`}</div>
 <button class="btn go big mt" type="button" data-act="su-done"${pk||pin?'':' disabled'}>Apri il quaderno</button>`}
 return `<div class="gate"><div class="card"><span class="lbl">Primo avvio su questo dispositivo</span>${body}<p id="su-msg" class="small neg mt" role="alert"></p></div><p class="small muted mt">Cifratura AES-256-GCM sul dispositivo. Il token e i dati restano cifrati anche qui, e su GitHub arrivano solo file illeggibili senza la chiave.</p></div>`}
const msg=(id,t)=>{const e=$('#'+id);if(e)e.textContent=t};
const busy=async(form,fn)=>{const b=form&&form.querySelector('button[type=submit]');if(b)b.disabled=true;try{await fn()}finally{if(b&&b.isConnected)b.disabled=false}};
const FORMS={
 'un-pin':async f=>{const v=$('#un-pin').value;msg('un-msg','');try{DEK=await QB.unwrapWithSecret(DEV.pin,v,'chiave-dati/pin');await afterUnlock()}catch(e){DEV.fails=(DEV.fails||0)+1;saveDev();if(DEV.fails>=10){toast('Troppi tentativi: cancello i dati locali');await wipeDevice();return}msg('un-msg','PIN non corretto ('+DEV.fails+'/10).')}},
 'un-rec':async f=>{const code=QB.normCode($('#un-rec').value);try{DEK=await QB.unwrapWithSecret(DEV.rec,code,'chiave-dati/recupero');OPEN.sec=true;await afterUnlock();go('note');toast('Sbloccato: imposta un nuovo PIN o una nuova impronta')}catch(e){msg('un-msg','Codice non corretto.')}},
 'su-conn':async f=>{const c={owner:$('#su-owner').value.trim(),repo:$('#su-repo').value.trim(),branch:$('#su-branch').value.trim()||'main',token:$('#su-token').value.trim()};Object.assign(SETUP,{owner:c.owner,repo:c.repo,branch:c.branch});msg('su-msg','Controllo il repository…');
  try{const info=await gh('GET','',null,c);if(info&&info.private===false){msg('su-msg','Il repository è pubblico: per i dati serve un repository privato.');return}}
  catch(e){msg('su-msg',e.status===401?'Token non valido.':e.status===404?'Repository non trovato: controlla nome e permessi del token.':e.status===403?'Accesso negato: il token non ha il permesso Contents su questo repository (o, se il repository è di un’organizzazione, non è ancora approvato).':'Collegamento non riuscito: '+(e.message||e));return}
  SETUP.conn=c;try{const k=await gh('GET','/contents/'+KEYFILE+'?ref='+encodeURIComponent(c.branch),null,c);SETUP.keyfile=QB.parseJSON(b64dec(k.content));SETUP.step='code'}catch(e){if(e.status!==404){msg('su-msg','Non riesco a leggere la chiave: '+(e.message||e));return}SETUP.dek=QB.newDataKey();SETUP.code=QB.recoveryCode();SETUP.step='new'}render()},
 'su-code':async f=>{const code=QB.normCode($('#su-code').value);msg('su-msg','Apro la cassaforte…');try{SETUP.dek=await QB.unwrapWithSecret(SETUP.keyfile.recupero,code,'chiave-dati/recupero');SETUP.rec=SETUP.keyfile.recupero;SETUP.step='device';render()}catch(e){msg('su-msg','Codice non corretto.')}},
 'su-new':async f=>{if($('#su-last').value.trim().toUpperCase()!==SETUP.code.slice(-5)){msg('su-msg','Gli ultimi 5 caratteri non corrispondono.');return}msg('su-msg','Creo la cassaforte…');
  const rec=await QB.wrapWithSecret(SETUP.dek,SETUP.code,'chiave-dati/recupero'),kf={app:'quaderno-di-bordo',v:1,creata:new Date().toISOString(),cifratura:'AES-256-GCM; chiave dati avvolta con PBKDF2-HMAC-SHA-256',recupero:rec,prova:await QB.keyProof(SETUP.dek,rec)};
  try{await getHead(SETUP.conn);await gh('PUT','/contents/'+KEYFILE,{message:'Cassaforte creata',content:b64enc(JSON.stringify(kf,null,1)+'\n'),branch:SETUP.conn.branch},SETUP.conn)}catch(e){msg('su-msg','Non riesco a scrivere nel repository: '+(e.status===403?'il token non ha il permesso Contents in scrittura.':(e.message||e)));return}
  SETUP.rec=rec;SETUP.code='';SETUP.step='seed';render()},
 'su-pin':async f=>{const a=$('#su-pin1').value,b=$('#su-pin2').value;if(a.length<8){msg('su-msg','Almeno 8 caratteri.');return}if(a!==b){msg('su-msg','I due PIN non coincidono.');return}msg('su-msg','');SETUP.pin=await QB.wrapWithSecret(SETUP.dek,a,'chiave-dati/pin');render()},
 'sec-pin':async f=>{const a=$('#sec-pin1').value,b=$('#sec-pin2').value;if(a.length<8||a!==b){toast(a.length<8?'Almeno 8 caratteri':'I due PIN non coincidono');return}DEV.pin=await QB.wrapWithSecret(DEK,a,'chiave-dati/pin');saveDev();toast('PIN aggiornato');render()},
 'sec-token':async f=>{const t=$('#sec-token').value.trim();if(!t)return;const c=Object.assign({},GH,{token:t});try{await gh('GET','',null,c)}catch(e){toast(e.status===401?'Token non valido':'Token non accettato ('+(e.status||'rete')+')');return}GH=c;await cacheStoreNow();toast('Token aggiornato');sync();render()}
};

/* ---------- derived ---------- */
const defTpl=d=>{const w=parse(d).getDay();return w===1||w===2?'lm':w===0||w===6?'we':'mv'};
const tplOf=d=>{const t=S.days[d]&&S.days[d].tpl;return t&&C().routines[t]?t:(C().routines[defTpl(d)]?defTpl(d):Object.keys(C().routines)[0])};
const itemsOf=d=>(C().routines[tplOf(d)]||{items:[]}).items;
const hasRec=d=>{const D=S.days[d];return !!(D&&D.r&&Object.keys(D.r).length)};
const rp=d=>{const D=S.days[d],it=itemsOf(d);if(!D||!D.r||!it.length)return 0;return it.filter(i=>D.r[i.id]).length/it.length};
function streak(){let d=today(),n=0;if(rp(d)<.8)d=addD(d,-1);while(rp(d)>=.8&&n<3650){n++;d=addD(d,-1)}return n}
const firstRec=()=>Object.keys(S.days).filter(hasRec).sort()[0]||null;
function nowIdx(it,D){const m=new Date().getHours()*60+new Date().getMinutes();let lt=null,last=-1;it.forEach((x,i)=>{const t=tm(x.t);if(t!=null)lt=t;if(lt!=null&&lt<=m)last=i});if(last<0)return -1;let i=last;while(i<it.length&&D.r&&D.r[it[i].id])i++;return i<it.length?i:-1}
const tlist=()=>Object.entries(S.trades).filter(([,t])=>!t.del).map(([id,t])=>Object.assign({},t,{_id:id})).sort((a,b)=>a.d!==b.d?(a.d<b.d?1:-1):((b.h||'')>(a.h||'')?1:(b.h||'')<(a.h||'')?-1:(b.ts||0)-(a.ts||0)));
const asc=(a,b)=>a.d!==b.d?(a.d<b.d?-1:1):((a.h||'')<(b.h||'')?-1:(a.h||'')>(b.h||'')?1:(a.ts||0)-(b.ts||0));
const isExec=t=>t.stato!=='skip'&&t.esito!=='open';
const ckById=c=>C().checklists.find(x=>x.id===c)||{items:[]};
function ckValid(ck,tk){tk=tk||{};if(!ck.items||!ck.items.length)return null;const req=ck.items.filter(i=>i.g==='req'),or=ck.items.filter(i=>i.g==='or');return req.every(i=>tk[i.id])&&(!or.length||or.some(i=>tk[i.id]))}
function calcRR(t){const e=num(t.entry),s=num(t.sl),p=num(t.tp);if(e==null||s==null||p==null)return null;const r=Math.abs(e-s);return r>0?Math.round(Math.abs(p-e)/r*100)/100:null}
function calcR(t){if(t.stato==='skip'||t.esito==='open'||!t.esito)return null;const k=num(t.risk),p=num(t.pnl);if(k>0&&p!=null)return p/k;if(t.Rp!=null)return t.Rp;const rr=calcRR(t);if(t.esito==='tp'&&rr!=null)return rr;if(t.esito==='sl')return -1;if(t.esito==='be')return 0;return null}
function stats(ts){const e=ts.filter(t=>t.R!=null);const n=e.length,w=e.filter(t=>t.R>0).length,s=sum(e,t=>t.R);return{n,win:n?w/n:null,avg:n?s/n:null,sum:s}}
function light(d){const R=C().rules,D=S.days[d]||{},tr=liveT().filter(t=>t.d===d&&t.stato!=='skip'),s=sum(tr,t=>t.R||0),why=[];let l=0;
 if(tr.length&&s<=-R.maxLossR){l=2;why.push('perdita di giornata '+fR(s))}
 if(tr.length>=R.maxTrades){l=2;why.push(tr.length+' trade su '+R.maxTrades+' massimi')}
 if(D.sleep!=null&&D.sleep<R.minSleep){l=Math.max(l,1);why.push('sonno '+n2(D.sleep,1)+' h')}
 if(D.energy!=null&&D.energy<R.minEnergy){l=Math.max(l,1);why.push('energia '+D.energy+'/5')}
 return{l,why,n:tr.length,sum:s}}
const snapsOf=a=>Object.entries(S.snaps).map(([id,s])=>Object.assign({},s,{_id:id})).filter(s=>s.acct===a&&!s.del).sort((x,y)=>x.d!==y.d?(x.d<y.d?-1:1):(x.ts||0)-(y.ts||0));
function axiState(){const A0=C().axi,A=Object.assign({},A0,{reset:A0.reset||today()}),si=Math.min(Math.max(+A.stage||0,0),STAGES.length-1),st=STAGES[si],nx=STAGES[si+1]||null,sn=snapsOf('axi').filter(s=>s.kind==='saldo');
 const lastW=(k,f)=>{for(let i=sn.length-1;i>=0;i--)if(sn[i][k]!=null&&(!f||f(sn[i])))return sn[i];return null};
 const se=lastW('eq'),sa=lastW('alloc'),sg=lastW('edge'),sp=lastW('n',s=>s.d>=A.reset);
 const eq=se?se.eq:A.equityStart,alloc=sa?sa.alloc:null,edge=sg?sg.edge:null;
 const nJ=liveT().filter(t=>t.acct==='axi'&&isExec(t)&&t.d>=A.reset).length,n=sp?sp.n:nJ;
 const days=Math.max(0,diffD(A.reset,today())),prof=alloc!=null&&A.allocStart?(alloc-A.allocStart)/A.allocStart:null,reqs=[];
 if(nx){const tg=st.target/100;
  reqs.push({k:'Profitto allocation',p:prof==null?0:prof/tg,ok:prof!=null&&prof>=tg,txt:prof==null?'inserisci il saldo allocation':sgn(prof*100,1)+'% di +'+st.target+'%',s:prof==null?'–':sgn(prof*100,1)+'%'});
  reqs.push({k:'Giorni nella fase',p:days/st.days,ok:days>=st.days,txt:days+' di '+st.days+' · dal '+fShort(addD(A.reset,st.days)),s:days+'/'+st.days});
  reqs.push({k:'Edge Score',p:edge==null?0:edge/nx.edge,ok:edge!=null&&edge>=nx.edge,txt:edge==null?'inseriscilo dal portale':n2(edge,0)+' di '+nx.edge,s:edge==null?'–':n2(edge,0)+'/'+nx.edge});
  reqs.push({k:'Trade nella fase',p:n/st.trades,ok:n>=st.trades,txt:n+' di '+st.trades+(sp?'':' (dal Registro)'),s:n+'/'+st.trades});
  reqs.push({k:'Equity',p:eq/nx.eq,ok:eq>=nx.eq,txt:!(eq>0)?'inserisci il saldo in Conti':mon(eq,'$')+' di '+mon(nx.eq,'$')+(eq<nx.eq?' · mancano '+mon(nx.eq-eq,'$')+' (+'+n2((nx.eq/eq-1)*100,1)+'%)':''),s:kfmt(eq)+'/'+kfmt(nx.eq)+' $'})}
 const floor=A.allocStart*(1-st.loss/100),margin=alloc!=null?alloc-floor:null;
 return{A,si,st,nx,eq,alloc,edge,n,days,prof,reqs,okN:reqs.filter(r=>r.ok).length,floor,margin,marginPct:margin!=null?margin/A.allocStart:null,sn}}
// saldo del conto personale: il saldo di MT5 (balance) quando c'è, altrimenti il valore scritto a mano
const snapVal=s=>s.bal!=null?s.bal:s.eq;
function persState(){const P=C().pers,L=P.ladder||[],sn=snapsOf('pers').filter(s=>s.kind==='saldo'&&snapVal(s)!=null),last=sn[sn.length-1]||null,b=last?snapVal(last):P.start;
 if(!L.length)return{b,li:0,lv:null,prog:0,riskEur:null,done:false,sn,last};
 let li=L.findIndex(x=>b<x.b);const done=li<0;if(done)li=L.length-1;const lv=L[li];
 return{b,li,lv,prog:done?1:Math.max(0,Math.min(1,(b-lv.a)/((lv.b-lv.a)||1))),riskEur:b*(lv.risk||0)/100,done,sn,last}}
function wdByMonth(){const fx=C().axi.fx||1.13,m={};for(const s of Object.values(S.snaps)){if(s.del||s.kind!=='wd'||!s.amt||!s.d)continue;const k=s.d.slice(0,7);m[k]=(m[k]||0)+(CCY(s.acct)==='$'?s.amt/fx:s.amt)}return m}
function needRows(E){const A=Object.assign({},C().axi,{reset:C().axi.reset||today()}),fx=A.fx||1.13,T=C().goal*fx,si=Math.min(+A.stage||0,STAGES.length-1),cur=axiState().eq;let entry=A.reset;const out=[];
 for(let i=si;i<STAGES.length;i++){const s=STAGES[i];if(i>si)entry=addD(entry,STAGES[i-1].days||0);const e=E!=null?E:(i===si?cur:s.eq),al=Math.min(e*s.mult,s.max),base=e+al*s.share/100;
  out.push({s,i,e,al,r:base>0?T/base:null,date:i===si?'adesso':fLong(entry),cur:i===si,below:E!=null&&E<s.eq})}return out}
// a quale conto del quaderno va un conto MT5: scelta in Conti, poi l'indicazione dell'EA (ContoQuaderno), poi la valuta
const okAcct=a=>a==='axi'||a==='pers'?a:'';
const acctOf=(login,ccy,hint)=>{const m=C().mt5.map||{};return okAcct(m[login])||okAcct(hint)||(ccy==='EUR'?'pers':'axi')};

/* ---------- small components ---------- */
const scale=(k,l,v)=>`<div class="f"><span>${l}</span><div class="scale" role="group" aria-label="${l}">${[1,2,3,4,5].map(n=>`<button data-act="scale" data-k="${k}" data-v="${n}" aria-pressed="${v===n}">${n}</button>`).join('')}</div></div>`;
const meter=(r,short)=>`<div class="meter${r.ok?' ok':''}"><span class="x">${esc(r.k)}</span><div class="bar${r.cl?' '+r.cl:''}"><i style="width:${Math.max(0,Math.min(100,Math.round((r.p||0)*100)))}%"></i></div><span class="v">${esc(short?r.s:r.txt)}</span></div>`;
const kpi=(l,v,s,c)=>`<div class="card kpi"><span class="lbl">${l}</span><b class="${c||''}">${v}</b>${s?`<small>${s}</small>`:''}</div>`;
function dayNav(d,tpl){const t=today();return `<div class="daynav"><button class="btn sm" data-act="dprev" aria-label="Giorno precedente">‹</button><h2>${fDate(d)}${d===t?' <span class="dim small">oggi</span>':''}</h2><button class="btn sm" data-act="dnext" aria-label="Giorno successivo">›</button>${d!==t?'<button class="btn sm ghost" data-act="dtoday">Torna a oggi</button>':''}${tpl?`<select data-f="day.tpl" aria-label="Schema della routine">${Object.entries(C().routines).map(([k,r])=>`<option value="${esc(k)}"${tplOf(d)===k?' selected':''}>${esc(r.name)}</option>`).join('')}</select>`:''}</div>`}

/* ---------- view: Oggi, la pagina principale: scegli tu cosa vedere e in che ordine (Personalizza questa pagina) ---------- */
const DASH=[['semaforo','Semaforo operativo'],['regola','Regola della settimana'],['partenza','Come parti oggi'],['contesto','Trade da contestualizzare'],['risultati','Risultati di oggi e della settimana'],['ultimi','Ultimi trade'],['axi','Axi Select'],['personale','Conto personale'],['prelievi','Obiettivo prelievi'],['scadenze','Scadenze dei token']];
const DASHN=Object.fromEntries(DASH);
const dashList=()=>[...new Set((Array.isArray(C().dash)?C().dash:DEF.dash).filter(k=>DASHN[k]))];
function dashCard(k,d,D){
 if(k==='semaforo')return lightCard(light(d));
 if(k==='regola')return C().rule?`<div class="card rulec"><span class="lbl">Regola della settimana</span><p>${esc(C().rule)}</p></div>`:'';
 if(k==='partenza')return `<div class="card"><span class="lbl">Come parti oggi</span><div class="start mt">${scale('energy','Energia',D.energy)}${scale('mood','Umore',D.mood)}<label class="f sl">Ore di sonno<input type="number" inputmode="decimal" step="0.5" min="0" max="14" data-f="day.sleep" data-num data-rr value="${esc(D.sleep??'')}" placeholder="7,5"></label></div></div>`;
 if(k==='contesto')return ctxCard();
 if(k==='risultati')return resCard();
 if(k==='ultimi')return lastCard();
 if(k==='axi')return axiMini();
 if(k==='personale')return persMini();
 if(k==='prelievi')return goalMini();
 if(k==='scadenze')return tokCard();
 return ''}
function vOggi(){const d=CUR,D=S.days[d]||{},T=C().routines[tplOf(d)]||{name:'',items:[]},it=T.items,dn=it.filter(i=>D.r&&D.r[i.id]).length,ni=d===today()?nowIdx(it,D):-1,routine=C().dashRoutine!==false,cards=dashList().map(k=>dashCard(k,d,D)).join('');
 const sheet=`<div class="sheet"><h2>${esc(T.name)}</h2>
 <div class="prog"><b>${dn}/${it.length}</b><div class="sq" aria-hidden="true">${it.map(i=>`<i class="${D.r&&D.r[i.id]?'on':''}"></i>`).join('')}</div><span>${it.length?pc(dn/it.length)+' della routine':''}</span></div>
 ${it.length?`<ol class="sched">${it.map((x,i)=>{const v=D.r&&D.r[x.id];return `<li class="${v?'done':''}${i===ni?' now':''}"><span class="t">${esc(x.t)}</span><button class="tick" data-act="rt" data-i="${esc(x.id)}" aria-pressed="${!!v}" aria-label="${esc(x.x)}"><i>${CHK}</i></button><div class="x"><span>${esc(x.x)}</span>${v&&v!==true?`<small>fatto alle ${esc(v)}</small>`:''}</div></li>`}).join('')}</ol>`:'<p>Schema vuoto: aggiungi le attività in Routine.</p>'}
 <label class="f mt">Nota del giorno<textarea data-f="day.note" rows="2" placeholder="Clienti, cambi di programma, com'è andata">${esc(D.note||'')}</textarea></label></div>`;
 return dayNav(d,routine)+(routine?`<div class="grid2">${sheet}<div class="stackv">${cards}</div></div>`:`<div class="dashgrid">${cards}</div>`)+dashEditor()}
function dashEditor(){const on=dashList(),off=DASH.map(x=>x[0]).filter(k=>!on.includes(k));
 return `<details class="card mt" data-open="dash"${OPEN.dash?' open':''}><summary>Personalizza questa pagina</summary><p class="small muted">Scegli cosa vedere e in che ordine. La scelta vale su tutti i tuoi dispositivi; le sezioni complete restano nelle loro pagine.</p>
 <label class="cb mt"><input type="checkbox" data-f="cfg.dashRoutine"${C().dashRoutine!==false?' checked':''}> Routine del giorno a sinistra</label>
 <ol class="edl dash">${on.map((k,i)=>`<li><span>${esc(DASHN[k])}</span><button class="btn sm ghost" data-act="dmv" data-k="${k}" data-d="-1" aria-label="Sposta su"${i?'':' disabled'}>↑</button><button class="btn sm ghost" data-act="dmv" data-k="${k}" data-d="1" aria-label="Sposta giù"${i<on.length-1?'':' disabled'}>↓</button><button class="btn sm ghost" data-act="doff" data-k="${k}" aria-label="Nascondi">✕</button></li>`).join('')}</ol>
 ${off.length?`<p class="lbl mt">Nascosti</p><div class="chips mt">${off.map(k=>`<button class="chip" data-act="don" data-k="${k}">+ ${esc(DASHN[k])}</button>`).join('')}</div>`:''}</details>`}
function resCard(){const t=today(),wk=addD(t,-((parse(t).getDay()+6)%7)),E=liveT().filter(isExec);
 const row=(a,from)=>{const x=E.filter(z=>z.acct===a&&z.d>=from&&z.d<=t),r=sum(x,z=>z.R||0),p=sum(x,z=>z.pnl||0);return `<td class="n">${x.length}</td><td class="n ${x.length?cls(r):''}">${x.length?fR(r):'–'}</td><td class="n ${x.length?cls(p):''}">${x.length?smon(p,CCY(a)):'–'}</td>`};
 return `<div class="card"><span class="lbl">Risultati</span><div class="scroll mt"><table><thead><tr><th></th><th class="n">Trade</th><th class="n">R</th><th class="n">PnL</th></tr></thead><tbody>${[['axi','Axi'],['pers','Personale']].map(([a,l])=>`<tr><td>${l} · oggi</td>${row(a,t)}</tr><tr><td>${l} · settimana</td>${row(a,wk)}</tr>`).join('')}</tbody></table></div></div>`}
function lastCard(){const a=tlist().slice(0,5);
 return `<div class="card"><div class="row" style="justify-content:space-between"><span class="lbl">Ultimi trade</span><a class="small" href="#registro">Registro</a></div>${a.length?`<div class="stackv mt" style="gap:6px">${a.map(t=>`<button class="btn sm ghost" style="justify-content:space-between;width:100%" data-act="tedit" data-id="${esc(t._id)}"><span>${esc(fShort(t.d))} · ${esc(t.sym||'—')} · ${t.acct==='pers'?'Personale':'Axi'}${t.todo||needsCtx(t)?' · da contestualizzare':''}</span><span class="mono ${t.stato==='skip'||t.esito==='open'?'':cls(t.R)}">${t.stato==='skip'?'scartato':t.esito==='open'?'aperto':fR(t.R)}</span></button>`).join('')}</div>`:'<p class="small muted mt">Nessun trade ancora.</p>'}</div>`}
/* ---------- scadenze dei token (le date le inserisci tu: il browser non può leggerle da GitHub) ---------- */
const TOK=[['pc','Token PC','quaderno-pc'],['tel','Token telefono','quaderno-telefono'],['mt5','Token MT5','quaderno-mt5']];
const tokDate=k=>{const v=(C().tok||{})[k];return /^\d{4}-\d{2}-\d{2}$/.test(v||'')?v:''};
const tokDays=k=>tokDate(k)?diffD(today(),tokDate(k)):null;
const tokTxt=g=>g<0?'scaduto':g===0?'scade oggi':'scade tra '+g+(g===1?' giorno':' giorni');
function tokCard(){
 return `<div class="card"><span class="lbl">Scadenze dei token</span>${TOK.map(([k,l,n])=>{const g=tokDays(k);return `<div class="meter${g!=null&&g>14?' ok':''}"><span class="x">${l}<br><span class="mono dim" style="font-size:13px">${n}</span></span><div class="bar${g==null?'':g<=3?' bad':g<=14?' warn':''}"><i style="width:${g==null?0:Math.max(4,Math.min(100,Math.round(g/90*100)))}%"></i></div><span class="v">${g==null?'data da impostare':esc(tokTxt(g)+' · '+fShort(tokDate(k)))}</span></div>`}).join('')}
 <details class="mt" data-open="tokedit"${OPEN.tokedit?' open':''}><summary class="small">Imposta le date di scadenza</summary><div class="fg mt">${TOK.map(([k,l])=>`<label class="f">${l}<input type="date" data-f="cfg.tok.${k}" value="${esc(tokDate(k))}"></label>`).join('')}</div><p class="stepnote">È la data di <i>Expiration</i> che scegli su GitHub quando crei il token. Per rinnovare: crea il nuovo token, inseriscilo in Note → Cassaforte e collegamento → Aggiorna token (per MT5 negli Input dell’EA), aggiorna qui la data e cancella il vecchio token su GitHub.</p></details></div>`}
function tokBanner(){const a=TOK.map(([k,l])=>({l,g:tokDays(k)})).filter(x=>x.g!=null&&x.g<=7);
 if(a.length)return `<div class="banner" style="border-color:#5a4416;color:var(--amber)">${esc(a.map(x=>x.l+' '+tokTxt(x.g)).join(' · '))}: rinnovalo e aggiorna la data in <a href="#note">Note → Scadenze dei token</a>.</div>`;
 // nessuna data ancora: in Oggi un invito ad attivare il promemoria
 return VIEW==='oggi'&&!TOK.some(([k])=>tokDate(k))?`<div class="banner">Promemoria delle scadenze non ancora attivo: scrivi le date dei tuoi token in <a href="#note">Note → Scadenze dei token</a>.</div>`:''}
function ctxCard(){const n=liveT().filter(t=>t.todo||needsCtx(t)).length;return n?`<div class="card" style="border-color:#5a4416"><span class="lbl">Registro</span><h3 class="mt">${n} ${n===1?'trade da contestualizzare':'trade da contestualizzare'}</h3><p class="small muted">Indica la checklist usata, o il motivo se era fuori checklist, e due righe di contesto.</p><button class="btn go sm mt" data-act="gotodo">Apri</button></div>`:''}
function lightCard(L){const lab=['Via libera: segui la checklist','Prudenza: rischio dimezzato','Stop: oggi niente trade'][L.l];return `<div class="card light l${L.l}"><div class="tl" aria-hidden="true"><i></i><i></i><i></i></div><div><span class="lbl">Semaforo operativo</span><b>${lab}</b><p class="small muted">${L.why.length?esc(cap(L.why.join(' · '))):'Sonno, energia e limiti di giornata nella norma.'}${L.n?' · oggi '+L.n+' trade, '+fR(L.sum):''}</p></div></div>`}
function axiMini(){const A=axiState();if(!A.nx)return '';return `<div class="card mini"><div class="row" style="justify-content:space-between"><span class="lbl">Axi Select · ${esc(A.st.n)}</span><a class="small" href="#conti">Apri Conti</a></div><h3>${A.okN} requisiti su ${A.reqs.length} per ${esc(A.nx.n)}</h3>${A.reqs.map(r=>meter(r,true)).join('')}${A.margin!=null?`<p class="small ${A.marginPct<.02?'neg':'muted'}">Margine prima del −${A.st.loss}%: <span class="mono">${mon(A.margin,'$')}</span></p>`:''}</div>`}
function persMini(){const P=persState(),L=C().pers.ladder||[];return `<div class="card mini"><div class="row" style="justify-content:space-between"><span class="lbl">Conto personale</span><a class="small" href="#conti">Scaletta</a></div><h3>Livello ${P.li+1} di ${L.length}${P.done?' · scaletta completata':''}</h3><div class="big">${mon(P.b,PCY())}</div>${P.lv?`<div class="meter"><span class="x small">verso ${mon(P.lv.b,PCY())}</span><div class="bar"><i style="width:${Math.round(P.prog*100)}%"></i></div><span class="v">${pc(P.prog)}</span></div><p class="small muted">Rischio a trade <span class="mono">${mon(P.riskEur,PCY())}</span> (${n2(P.lv.risk)}%) · al massimo ${esc(P.lv.max)} trade al giorno</p>`:''}</div>`}
function goalMini(){const k=today().slice(0,7),v=wdByMonth()[k]||0,g=C().goal||0;if(!g)return '';return `<div class="card mini"><span class="lbl">Obiettivo prelievi</span><h3>${mon(v,'€')} di ${mon(g,'€')} a ${MM[+k.slice(5)-1]}</h3><div class="bar"><i style="width:${Math.min(100,Math.round(v/g*100))}%"></i></div><p class="small muted mt">Somma dei prelievi dai due conti, registrati in Conti.</p></div>`}

/* ---------- view: Routine ---------- */
function vRoutine(){const t=today(),W=window.innerWidth<560?14:24,start=addD(t,-((parse(t).getDay()+6)%7)-7*(W-1));
 let h='<span></span>';for(let w=0;w<W;w++){const d0=addD(start,w*7);let lab='';for(let i=0;i<7;i++){const di=addD(d0,i);if(di.slice(8)==='01'||(w===0&&i===0)){lab=MM[+di.slice(5,7)-1].slice(0,3);break}}h+=`<span class="hl">${lab}</span>`}
 ['L','M','M','G','V','S','D'].forEach((L,r)=>{h+=`<span class="hl">${L}</span>`;for(let w=0;w<W;w++){const d=addD(start,w*7+r);if(d>t){h+='<span class="hf"></span>';continue}const rec=hasRec(d),p=rp(d),lab=fDate(d)+': '+(rec?pc(p):'nessun dato');h+=`<button class="hc${d===t?' today':''}" style="${rec?`background:color-mix(in srgb,#3ddc84 ${Math.round(18+82*p)}%,#100e15)`:''}" data-act="goday" data-d="${d}" aria-label="${esc(lab)}" title="${esc(lab)}"></button>`}});
 const s=streak(),first=firstRec(),ms=t.slice(0,8)+'01',from=first&&first>ms?first:ms;let tot=0,nd=0;if(first)for(let d=from;d<=t;d=addD(d,1)){tot+=rp(d);nd++}const avg=nd?tot/nd:null;
 const rates=Object.entries(C().routines).map(([k,R])=>{const ds=[];for(let i=0;i<30;i++){const d=addD(t,-i);if(hasRec(d)&&tplOf(d)===k)ds.push(d)}return{k,R,n:ds.length,it:R.items.map(x=>({x,r:ds.length?ds.filter(d=>S.days[d].r[x.id]).length/ds.length:null}))}}).filter(g=>g.n);
 let low=null;rates.forEach(g=>{if(g.n>=3)g.it.forEach(i=>{if(i.r!=null&&(!low||i.r<low.r))low=Object.assign({g:g.R.name},i)})});
 const head=s>0?`Serie di ${s} ${s===1?'giorno':'giorni'} con la routine sopra l’80%`:avg!=null?`Questo mese hai fatto il ${pc(avg)} della routine`:'Lo storico parte dal primo giorno che spunti';
 const R=C().routines[ET]||C().routines[Object.keys(C().routines)[0]];if(!C().routines[ET])ET=Object.keys(C().routines)[0];
 return `<h2 class="sec">${esc(head)}</h2><p class="lead">${avg!=null?`Media del mese ${pc(avg)} · ${nd} giorni contati da quando hai iniziato.`:'Spunta le attività in Oggi: ogni quadratino qui sotto è un giorno.'}${low&&low.r<.7?` Il punto che salti di più: “${esc(low.x.x)}” (${pc(low.r)}).`:''}</p>
 <div class="card mt"><span class="lbl">Ultime ${W} settimane</span><div class="heat mt" style="grid-template-columns:1.4em repeat(${W},minmax(0,1fr))">${h}</div><div class="legend">meno<i style="background:#100e15"></i><i style="background:color-mix(in srgb,#3ddc84 35%,#100e15)"></i><i style="background:color-mix(in srgb,#3ddc84 65%,#100e15)"></i><i style="background:#3ddc84"></i>più · tocca un giorno per aprirlo</div></div>
 <div class="grid2e mt"><div class="card rates"><span class="lbl">Quanto rispetti ogni attività · ultimi 30 giorni</span>${rates.length?rates.map(g=>`<h4>${esc(g.R.name)} · ${g.n} giorni</h4>${g.it.map(i=>`<div class="meter${i.r!=null&&i.r>=.8?' ok':''}"><span class="x">${esc(i.x.t?i.x.t+' · ':'')}${esc(i.x.x)}</span><div class="bar${i.r!=null&&i.r<.5?' warn':''}"><i style="width:${Math.round((i.r||0)*100)}%"></i></div><span class="v">${pc(i.r)}</span></div>`).join('')}`).join(''):'<p class="muted mt">Ancora nessun giorno registrato.</p>'}</div>
 <details class="card" data-open="redit"${OPEN.redit?' open':''}><summary>Modifica gli schemi della routine</summary>
 <div class="seg">${Object.entries(C().routines).map(([k,r])=>`<button class="chip" data-act="etab" data-k="${esc(k)}" aria-pressed="${ET===k}">${esc(r.name)}</button>`).join('')}</div>
 <label class="f mt">Nome dello schema<input data-f="cfg.routines.${esc(ET)}.name" value="${esc(R.name)}"></label>
 <ol class="edl">${R.items.map((it,i)=>`<li><input data-f="cfg.routines.${esc(ET)}.items.${i}.t" value="${esc(it.t)}" aria-label="Orario" placeholder="--:--"><input data-f="cfg.routines.${esc(ET)}.items.${i}.x" value="${esc(it.x)}" aria-label="Attività"><button class="btn sm ghost mv" data-act="rmv" data-k="${esc(ET)}" data-i="${i}" data-d="-1" aria-label="Sposta su">↑</button><button class="btn sm ghost mv" data-act="rmv" data-k="${esc(ET)}" data-i="${i}" data-d="1" aria-label="Sposta giù">↓</button><button class="btn sm ghost" data-act="rdel" data-k="${esc(ET)}" data-i="${i}" data-confirm aria-label="Elimina">✕</button></li>`).join('')}</ol>
 <button class="btn" data-act="radd" data-k="${esc(ET)}">+ Aggiungi attività</button><p class="stepnote">Lo schema si sceglie da solo in base al giorno; in Oggi puoi cambiarlo per un giorno singolo.</p></details></div>`}

/* ---------- view: Opera ---------- */
function vOpera(){const d=CUR,D=S.days[d]||{},R=C().rules;
 const cards=C().checklists.map(ck=>{const tk=(D.ops&&D.ops[ck.id])||{},v=ckValid(ck,tk),dt=liveT().filter(t=>t.d===d&&t.strat===ck.id);
  return `<article class="card ck"><div class="hd"><h3>${esc(ck.name)}</h3>${v===null?'<span class="badge todo">Da completare</span>':v?'<span class="badge ok">Setup valido</span>':'<span class="badge">In attesa</span>'}</div>
  <p class="meta">TF ${esc(ck.tf||'–')}${ck.rr?' · RR '+esc(ck.rr):''}</p>${ck.note?`<ul class="notes">${ck.note.split('\n').filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
  ${ck.items.length?`<ol>${ck.items.map((x,i)=>`<li><button class="tick dk" data-act="ck" data-c="${esc(ck.id)}" data-i="${esc(x.id)}" aria-pressed="${!!tk[x.id]}" aria-label="${esc(x.x)}"><i>${CHK}</i></button><span>${i+1}. ${esc(x.x)}${x.g==='or'?'<small>alternativo: basta uno dei punti alternativi</small>':x.g==='opt'?'<small>facoltativo</small>':''}</span></li>`).join('')}</ol>`:'<p class="muted small">Nessun punto ancora.</p>'}
  <div class="row"><button class="btn ${v?'go':''}" data-act="cktrade" data-c="${esc(ck.id)}">${v?'Registra trade':'Registra comunque'}</button><button class="btn" data-act="ckskip" data-c="${esc(ck.id)}">Setup scartato</button>${Object.keys(tk).length?`<button class="btn ghost sm" data-act="ckreset" data-c="${esc(ck.id)}">Azzera</button>`:''}</div>
  ${dt.length?`<p class="small muted mt">Oggi: ${dt.filter(t=>t.stato!=='skip').length} trade · ${dt.filter(t=>t.stato==='skip').length} scartati</p>`:''}</article>`}).join('');
 const hist=[];for(let i=0;i<45&&hist.length<14;i++){const x=addD(today(),-i),Dx=S.days[x]||{},tr=liveT().filter(t=>t.d===x);if(!tr.length&&!(Dx.ops&&Object.keys(Dx.ops).some(k=>Object.keys(Dx.ops[k]).length)))continue;hist.push({x,Dx,tr})}
 return dayNav(d)+`<div class="hd2"><div><h2 class="sec">Checklist operative</h2><p class="lead">Spunta sul grafico. “Setup valido” compare quando tutti i punti obbligatori, e almeno uno degli alternativi, sono spuntati.</p></div></div>
 <div class="grid2e mt" style="margin-bottom:16px">${lightCard(light(d))}${C().rule?`<div class="card rulec"><span class="lbl">Regola della settimana</span><p>${esc(C().rule)}</p></div>`:`<div class="card"><span class="lbl">Regola della settimana</span><p class="muted">Nessuna ancora: sceglila la domenica nel Diario o dal mentore in Analisi.</p></div>`}</div>
 <div class="cks">${cards}</div>
 <div class="grid2e mt"><div class="card"><span class="lbl">Storico delle checklist</span>${hist.length?`<div class="scroll mt"><table class="stack"><thead><tr><th>Giorno</th>${C().checklists.map(c=>`<th>${esc(c.id)}</th>`).join('')}<th class="n">R del giorno</th></tr></thead><tbody>${hist.map(h=>`<tr><td data-l="Giorno">${fShort(h.x)}</td>${C().checklists.map(c=>{const a=h.tr.filter(t=>t.strat===c.id),e=a.filter(t=>t.stato!=='skip').length,k=a.length-e,tk=h.Dx.ops&&h.Dx.ops[c.id]&&Object.keys(h.Dx.ops[c.id]).length;return `<td data-l="${esc(c.id)}">${e||k?(e?e+' trade':'')+(e&&k?' · ':'')+(k?k+' scartati':''):tk?'spuntata':'–'}</td>`}).join('')}<td class="n ${cls(sum(h.tr,t=>t.R||0))}" data-l="R del giorno">${h.tr.some(t=>t.R!=null)?fR(sum(h.tr,t=>t.R||0)):'–'}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted mt">Lo storico si riempie quando spunti una checklist o registri un setup.</p>'}</div>
 <div class="stackv"><details class="card" data-open="rules"${OPEN.rules?' open':''}><summary>Regole del semaforo</summary><div class="fg"><label class="f">Stop di giornata (R)<input type="number" step="0.5" min="0" data-f="cfg.rules.maxLossR" data-num data-rr value="${esc(R.maxLossR)}"></label><label class="f">Trade massimi al giorno<input type="number" min="1" data-f="cfg.rules.maxTrades" data-num data-rr value="${esc(R.maxTrades)}"></label><label class="f">Sonno minimo (ore)<input type="number" step="0.5" min="0" data-f="cfg.rules.minSleep" data-num data-rr value="${esc(R.minSleep)}"></label><label class="f">Energia minima (1-5)<input type="number" min="1" max="5" data-f="cfg.rules.minEnergy" data-num data-rr value="${esc(R.minEnergy)}"></label></div></details>
 <details class="card" data-open="ckedit"${OPEN.ckedit?' open':''}><summary>Modifica le checklist</summary>${C().checklists.map((ck,ci)=>`<div class="card sub mt"><div class="fg"><label class="f">Nome<input data-f="cfg.checklists.${ci}.name" value="${esc(ck.name)}"></label><label class="f">Timeframe<input data-f="cfg.checklists.${ci}.tf" value="${esc(ck.tf)}"></label><label class="f">RR<input data-f="cfg.checklists.${ci}.rr" value="${esc(ck.rr)}"></label></div><label class="f mt">Note, una per riga<textarea rows="2" data-f="cfg.checklists.${ci}.note">${esc(ck.note||'')}</textarea></label>
 <ol class="edl ck">${ck.items.map((x,i)=>`<li><input data-f="cfg.checklists.${ci}.items.${i}.x" value="${esc(x.x)}" aria-label="Punto ${i+1}"><select data-f="cfg.checklists.${ci}.items.${i}.g" aria-label="Tipo">${[['req','Obbligatorio'],['or','Alternativo'],['opt','Facoltativo']].map(([v,l])=>`<option value="${v}"${x.g===v?' selected':''}>${l}</option>`).join('')}</select><button class="btn sm ghost" data-act="cdel" data-ci="${ci}" data-i="${i}" data-confirm aria-label="Elimina punto">✕</button></li>`).join('')}</ol>
 <div class="row"><button class="btn sm" data-act="cadd" data-ci="${ci}">+ Punto</button><button class="btn sm ghost" data-act="cdelck" data-ci="${ci}" data-confirm>Elimina checklist</button></div></div>`).join('')}<button class="btn mt" data-act="cnew">+ Nuova checklist</button></details></div></div>`}

/* ---------- view: Registro (the book) ---------- */
const pb=(k,v,l)=>`<button class="pbtn" data-act="jf" data-k="${k}" data-v="${esc(v)}" aria-pressed="${JF[k]===v}">${esc(l)}</button>`;
// filtri del Registro: un trade è visibile solo se li passa tutti
const jfVal=t=>JF.acct!=='all'?(t.pnl!=null?t.pnl:0):(t.R!=null?t.R:0);
const jfPass=t=>{const F=JF;return(F.acct==='all'||t.acct===F.acct)&&(F.strat==='all'||t.strat===F.strat)&&(F.side==='all'||(t.stato!=='skip'&&t.dir===F.side))&&(F.res==='all'||(F.res==='todo'?(t.todo||needsCtx(t)):F.res==='skip'?t.stato==='skip':F.res==='win'?t.stato!=='skip'&&jfVal(t)>0:t.stato!=='skip'&&jfVal(t)<0))};
const jfDesc=()=>[JF.acct!=='all'?'conto '+(JF.acct==='pers'?'Personale':'Axi'):'',JF.strat!=='all'?(JF.strat==='-'?'fuori checklist':'setup '+JF.strat):'',JF.side!=='all'?(JF.side==='sell'?'solo short':'solo long'):'',JF.res!=='all'?({win:'solo win',loss:'solo loss',skip:'solo scartati',todo:'da contestualizzare'}[JF.res]||''):''].filter(Boolean).join(' · ');
const jfClear=()=>{JF.acct='all';JF.strat='all';JF.side='all';JF.res='all'};
function vRegistro(){const all=tlist(),F=JF,money=F.acct!=='all',c=CCY(F.acct),val=jfVal;
 const pass=jfPass;if(JUST)AFTER.push(()=>{const e=$('.entry.just');if(e)e.scrollIntoView({block:'center'});setTimeout(()=>{JUST=''},2500)});
 const base=all.filter(pass),ex=base.filter(isExec),inM=base.filter(t=>t.d.slice(0,7)===F.month),mEx=inM.filter(isExec),st=stats(ex);
 const net=sum(ex,val),best=ex.length?Math.max(...ex.map(val)):null,mNet=sum(mEx,val),todo=all.filter(t=>t.todo||needsCtx(t)).length,fm=v=>money?smon(v,c):fR(v);
 const lp=Object.keys(S.days).filter(d=>S.days[d].page).sort().pop();let q=C().rule||(lp?String(S.days[lp].page).trim():'Aspetta il setup: se manca un punto della checklist, non è un trade.');if(q.length>220)q=q.slice(0,220)+'…';
 const mm=F.month.split('-');
 return (FORM&&TF?tradeForm():'')+`<div class="book"><div class="spread">
 <div class="page l"><h2 class="ptitle">${LOGO}Registro personale</h2><p class="psub">Quaderno di bordo</p><hr class="prule">
 <div class="pin"><h4>Riepilogo conto</h4><div class="rw"><span>N° operazioni</span><b>${ex.length}</b></div><div class="rw"><span>${money?'PnL netto':'Risultato'}</span><b class="${pcls(net)}">${fm(net)}</b></div><div class="rw"><span>Win rate</span><b>${pc(st.win)}</b></div><div class="rw"><span>R medio</span><b class="${pcls(st.avg)}">${fR(st.avg)}</b></div><div class="rw"><span>Miglior trade</span><b class="${pcls(best)}">${best==null?'–':fm(best)}</b></div><div class="rw"><span>Setup scartati</span><b>${base.filter(t=>t.stato==='skip').length}</b></div></div>
 <p class="plab">Conto</p><div class="prow">${pb('acct','all','Tutti (R)')}${pb('acct','axi','Axi $')}${pb('acct','pers','Personale '+PCY())}</div>
 <p class="plab">Setup</p><div class="prow">${C().checklists.map(x=>pb('strat',x.id,x.id)).join('')}${pb('strat','-','Fuori checklist')}<button class="pbtn" data-act="tnew">+ Nuovo trade</button></div>
 <div class="row" style="gap:6px 26px;align-items:flex-start"><div><p class="plab">Filtra per side</p><div class="prow">${pb('side','buy','Long')}${pb('side','sell','Short')}</div></div><div><p class="plab">Filtra per risultato</p><div class="prow">${pb('res','win','Win')}${pb('res','loss','Loss')}${pb('res','skip','Scartati')}${pb('res','todo','Da contestualizzare')}</div></div></div>
 <p class="plab">MetaTrader 5</p><div class="prow"><label class="pbtn filebtn">Importa CSV<input type="file" accept=".csv,text/csv,text/plain" data-file="mt5"></label>${connected()?'<button class="pbtn" data-act="resync">Sincronizza ora</button>':''}<a class="pbtn" href="#conti">Collega MT5</a></div>${SYNC.msg?`<p class="small muted">${esc(SYNC.msg)}</p>`:''}
 <blockquote class="quote">«${esc(q)}»</blockquote></div>
 <div class="page r"><div class="ribbon"></div><div class="rhead"><p class="hmonth">${esc(fMonth(F.month))}</p>${todo?`<p class="small"><span class="todo">${todo} da contestualizzare</span> indica la checklist (o il motivo) e due righe di contesto</p>`:''}${jfDesc()?`<p class="small"><span class="todo">Filtri attivi: ${esc(jfDesc())}</span> <button class="pbtn" data-act="jfclear">Mostra tutto</button></p>`:''}</div>
 ${F.res==='todo'?`<div class="pin" style="margin:6px 0 26px"><h4>Già contestualizzati?</h4><p class="small">Per i trade che hai già valutato altrove: escono da “Da contestualizzare” senza origine né contesto (in Analisi restano senza origine).</p><div class="fg"><label class="f">Dal<input type="date" data-bk="from" value="${esc(BK.from)}"></label><label class="f">Al<input type="date" data-bk="to" value="${esc(BK.to||today())}"></label></div><p class="mt"><button class="pbtn" data-act="bkdone" data-confirm>Segna ${bkList().length} trade come già contestualizzati</button></p></div>`:''}
 ${inM.length?inM.map(entry).join(''):`<p class="empty-hand">Nessuna operazione${jfDesc()?' con questi filtri':' registrata'}<small>in ${MM[+mm[1]-1]} ${esc(mm[0])}</small></p>`}
 <div class="pfoot"><button class="corner" data-act="jmonth" data-v="-1" aria-label="Mese precedente">◄</button><div><h4>Riepilogo ${MM[+mm[1]-1]} ${esc(mm[0])}</h4><p>trade: ${mEx.length} · ${money?'PnL':'R'}: <b class="${pcls(mNet)}">${fm(mNet)}</b> · win: ${pc(stats(mEx).win)}</p></div><button class="corner nx" data-act="jmonth" data-v="1" aria-label="Mese successivo">►</button></div></div>
 </div></div>`}
function entry(t){const c=CCY(t.acct),sk=t.stato==='skip',ck=C().checklists.find(x=>x.id===t.strat),op=t.esito==='open';
 return `<div class="entry${t._id===JUST?' just':''}" role="button" tabindex="0" data-act="tedit" data-id="${esc(t._id)}"><span class="ed">${esc(fDM(t.d))}<br>${esc(t.h||'')}</span><span class="es">${esc(t.sym||'—')}${sk?'<i class="stamp skip">SCARTATO</i>':`<i class="stamp ${t.dir==='sell'?'sell':'buy'}">${t.dir==='sell'?'SELL':'BUY'}</i>`}${t.todo||needsCtx(t)?'<span class="todo">da contestualizzare</span>':''}<br><small>${esc(originLabel(t))} · ${t.acct==='pers'?'Personale':'Axi'}${t.chkOk?' · checklist ✓':''}${op?' · aperto':''}</small></span><span class="ev ${pcls(t.R)}">${sk||op?'–':fR(t.R)}<br><small>${sk||op?'':smon(t.pnl,c)}</small></span></div>`}
// il conto proposto è quello del filtro attivo, altrimenti l'ultimo usato
function newTF(p){return Object.assign({d:today(),h:hm(),acct:JF.acct!=='all'?JF.acct:LACCT,sym:'',dir:'buy',strat:'',motivo:'',ctx:'',chk:{},chkOk:false,entry:'',sl:'',tp:'',size:'',risk:'',esito:'open',pnl:'',emo:'',err:[],good:[],note:'',stato:'ok',be:false},p||{})}
function tradeForm(){const t=TF,c=CCY(t.acct),sk=t.stato==='skip',o=(v,l,cur)=>`<option value="${esc(v)}"${String(cur)===String(v)?' selected':''}>${esc(l)}</option>`;
 AFTER.push(updCalc);
 return `<form class="card tform" id="tform" data-form="tform" style="margin-bottom:22px"><div class="row" style="justify-content:space-between"><h3>${t.id?'Modifica trade':'Nuovo trade'}${t.src==='mt5'?' <span class="badge">da MT5</span>':''}</h3><div class="seg">${[['ok','Eseguito'],['skip','Scartato']].map(([v,l])=>`<button type="button" class="chip" data-act="tfset" data-k="stato" data-v="${v}" aria-pressed="${t.stato===v}">${l}</button>`).join('')}</div></div>
 <div class="origin mt"><span class="lbl">Origine del trade · obbligatoria</span><div class="chips mt">${C().checklists.map(x=>`<button type="button" class="chip" data-act="tfset" data-k="strat" data-v="${esc(x.id)}" aria-pressed="${t.strat===x.id}">${esc(x.name)}</button>`).join('')}<button type="button" class="chip err" data-act="tfset" data-k="strat" data-v="-" aria-pressed="${t.strat==='-'}">Fuori checklist</button></div>
 ${t.strat==='-'?`<label class="f mt">Motivo · obbligatorio<select id="tf-motivo" data-tf="motivo">${o('','Scegli il motivo',t.motivo)}${MOTIVI.map(m=>o(m,m,t.motivo)).join('')}</select></label>`:''}
 <label class="f mt">${t.stato==='skip'?'Perché l’ho scartato':'Contesto · obbligatorio'}<textarea id="tf-ctx" data-tf="ctx" rows="2" placeholder="${t.strat==='-'?'Perché sono entrato fuori checklist e cosa ho visto':'Cosa ho visto: livello, conferme, timeframe'}">${esc(t.ctx||'')}</textarea></label>
 ${twinBox(t)}<label class="cb"><input type="checkbox" data-tf="cxd"${t.cxd?' checked':''}> Già contestualizzato altrove: non chiedere origine e contesto</label></div>
 <div class="fg mt"><label class="f">Data<input type="date" id="tf-d" data-tf="d" value="${esc(t.d)}"></label><label class="f">Ora<input type="time" id="tf-h" data-tf="h" value="${esc(t.h)}"></label>
 <label class="f">Conto<select id="tf-acct" data-tf="acct" data-rr>${o('axi','Axi Select ($)',t.acct)}${o('pers','Personale ('+PCY()+')',t.acct)}</select></label>
 <label class="f">Strumento<input id="tf-sym" data-tf="sym" list="syms" autocomplete="off" value="${esc(t.sym)}" placeholder="XAUUSD"></label>
 <label class="f">Direzione<select id="tf-dir" data-tf="dir">${o('buy','Buy · long',t.dir)}${o('sell','Sell · short',t.dir)}</select></label>

 ${sk?'':`<label class="f">Entry<input id="tf-entry" inputmode="decimal" data-tf="entry" value="${esc(t.entry)}"></label><label class="f">Stop loss<input id="tf-sl" inputmode="decimal" data-tf="sl" value="${esc(t.sl)}"></label><label class="f">Take profit<input id="tf-tp" inputmode="decimal" data-tf="tp" value="${esc(t.tp)}"></label><label class="f">Lotti<input id="tf-size" inputmode="decimal" data-tf="size" value="${esc(t.size)}"></label><label class="f">Rischio in ${c}<input id="tf-risk" inputmode="decimal" data-tf="risk" value="${esc(t.risk)}" placeholder="es. 8,60"></label>
 <label class="f">Esito<select id="tf-esito" data-tf="esito" data-rr>${o('open','Ancora aperto',t.esito)}${o('tp','Take profit',t.esito)}${o('sl','Stop loss',t.esito)}${o('be','Break even',t.esito)}${o('man','Chiuso a mano',t.esito)}</select></label><label class="f">PnL netto in ${c}<input id="tf-pnl" inputmode="decimal" data-tf="pnl" value="${esc(t.pnl)}" placeholder="es. 17,20 o -8,60"></label>`}
 <label class="f">Emozione prima<select id="tf-emo" data-tf="emo">${o('','—',t.emo)}${C().emo.map(e=>o(e,e,t.emo)).join('')}</select></label></div>
 ${sk?'':`<div class="calc"><span>RR pianificato <b class="mono" id="tf-rr">–</b></span><span>Risultato <b class="mono" id="tf-R">–</b></span><label class="cb"><input type="checkbox" data-tf="be"${t.be?' checked':''}> SL a BE dopo TP1</label></div>`}
 <label class="cb mt"><input type="checkbox" data-tf="chkOk"${t.chkOk?' checked':''}> Checklist completa prima di entrare</label>
 <span class="lbl" style="display:block;margin:14px 0 6px">Errori</span><div class="chips">${C().tags.err.map(x=>`<button type="button" class="chip err" data-act="tfchip" data-k="err" data-t="${esc(x)}" aria-pressed="${(t.err||[]).includes(x)}">${esc(x)}</button>`).join('')}</div>
 <span class="lbl" style="display:block;margin:14px 0 6px">Pregi</span><div class="chips">${C().tags.good.map(x=>`<button type="button" class="chip" data-act="tfchip" data-k="good" data-t="${esc(x)}" aria-pressed="${(t.good||[]).includes(x)}">${esc(x)}</button>`).join('')}</div>
 <label class="f mt">Note<textarea id="tf-note" data-tf="note" rows="2" placeholder="Perché sono entrato, cosa ho visto, cosa rifarei">${esc(t.note)}</textarea></label>
 <p id="tf-err" class="small neg mt" role="alert"></p><div class="row mt"><button type="button" class="btn go" data-act="tfsave">Salva trade</button><button type="button" class="btn ghost" data-act="tfcancel">Annulla</button>${t.id?'<button type="button" class="btn ghost" data-act="tfdel" data-confirm>Elimina</button>':''}</div></form>`}
function updCalc(){if(!TF)return;const rr=calcRR(TF),R=calcR(TF),a=$('#tf-rr'),b=$('#tf-R');if(a)a.textContent=rr!=null?'1:'+n2(rr):'–';if(b){b.textContent=R!=null?fR(R):'–';b.className='mono '+cls(R)}}
function tfSave(){const miss=TF.cxd?'':!TF.strat?'Indica da quale checklist viene il trade, oppure “Fuori checklist”.':TF.strat==='-'&&!TF.motivo&&TF.stato!=='skip'?'Scegli il motivo del trade fuori checklist.':TF.stato!=='skip'&&!ctxOk(TF.ctx)?'Scrivi almeno due parole di contesto (almeno 10 caratteri).':'';if(miss){const e=$('#tf-err');if(e){e.textContent=miss;e.scrollIntoView({block:'center'})}return}
 const t=clone(TF),id=t.id||uid(),from=t.fromCk;delete t.id;delete t.fromCk;delete t._id;
 ['entry','sl','tp','size','risk','pnl','close'].forEach(k=>{t[k]=num(t[k])});if(!t.d)t.d=today();
 t.rr=calcRR(t);const R=calcR(t);t.R=R!=null?Math.round(R*100)/100:null;if(t.strat!=='-')t.motivo='';if(!needsCtx(t))delete t.todo;
 t.ts=t.ts||Date.now();const old=S.trades[id];if(old&&old.d&&old.d.slice(0,7)!==t.d.slice(0,7))mark(QB.tradeFile(old.d));S.trades[id]=t;save('trades/'+id,()=>S.trades[id]);
 if(from){const D=S.days[t.d];if(D&&D.ops&&D.ops[from]){delete D.ops[from];saveDay(t.d)}}
 // stesso metodo sull'altro conto: se il trade gemello c'è già lo aggiorno, altrimenti lo farà l'import MT5
 let twMsg='';if(t.both){const tw=twinOf(t,id);if(tw){copyCtx(t,S.trades[tw._id]);save('trades/'+tw._id,()=>S.trades[tw._id]);t.both=false;twMsg=' e copiato sull’altro conto'}}
 // il trade appena salvato deve vedersi: se un filtro lo nasconde, i filtri si tolgono; poi si evidenzia
 FORM=false;TF=null;LACCT=t.acct==='pers'?'pers':'axi';JF.month=t.d.slice(0,7);const vis=jfPass(Object.assign({},t,{_id:id}));if(!vis)jfClear();
 JUST=id;toast((vis?'Trade salvato':'Trade salvato: ho tolto i filtri che lo nascondevano')+twMsg);cacheStoreNow();schedule(800);render()}

/* ---------- view: Analisi ---------- */
function deep(E,val){const v=E.map(val),n=E.length,w=v.filter(x=>x>0),l=v.filter(x=>x<0),gw=sum(w),gl=-sum(l),R=E.filter(t=>t.R!=null).map(t=>t.R);
 let cum=0,peak=0,dd=0;const pts=E.map((t,i)=>{cum+=v[i];peak=Math.max(peak,cum);dd=Math.min(dd,cum-peak);return{y:cum,xl:fShort(t.d),tip:fShort(t.d)+' '+(t.sym||'')+': '+(t.R!=null?fR(t.R):'')+' · totale '+n2(cum)}});
 const mR=R.length?sum(R)/R.length:null,sd=R.length>1?Math.sqrt(sum(R,x=>(x-mR)**2)/(R.length-1)):null,sz=E.map(t=>t.size).filter(x=>x>0),mz=sz.length?sum(sz)/sz.length:null,cv=sz.length>1?Math.sqrt(sum(sz,x=>(x-mz)**2)/(sz.length-1))/mz:null;
 return{n,wins:w.length,net:sum(v),win:n?w.length/n:null,pf:gl>0?gw/gl:gw>0?Infinity:null,dd,best:n?Math.max(...v):null,worst:n?Math.min(...v):null,avgR:mR,sharpe:sd?mR/sd:null,cv,pts,chk:n?E.filter(t=>t.chkOk).length/n:null}}
const afb=(k,v,l)=>`<button class="chip" data-act="af" data-k="${k}" data-v="${v}" aria-pressed="${AF[k]===v}">${l}</button>`;
function vAnalisi(){const F=AF,money=F.acct!=='all',c=CCY(F.acct),from=F.per==='all'?'0000-00-00':addD(today(),-(+F.per)+1);
 const T=tlist().filter(t=>(F.acct==='all'||t.acct===F.acct)&&t.d>=from),E=T.filter(isExec).sort(asc),val=t=>money?(t.pnl!=null?t.pnl:0):(t.R!=null?t.R:0),X=deep(E,val),fm=v=>money?smon(v,c):fR(v);
 const base=money?(F.acct==='axi'?C().axi.equityStart:C().pers.start):null,skips=T.filter(t=>t.stato==='skip').length;
 AFTER.push(()=>lineChart('ch-cum',X.pts,{fmt:money?v=>(v<0?'−':'')+(c==='$'?'$':'')+NF(0).format(Math.abs(v))+(c==='€'?'€':''):v=>sgn(v,1)+'R',zero:true,empty:'In attesa del primo trade'}));
 return `<div class="hd2"><div><h2 class="sec">Analisi</h2><p class="muted">${E.length} trade analizzati${skips?' · '+skips+' setup scartati':''}</p></div><div class="row"><div class="seg">${afb('acct','all','Tutti (R)')}${afb('acct','axi','Axi $')}${afb('acct','pers','Personale '+PCY())}</div><div class="seg">${afb('per','all','Tutto')}${afb('per','30','30 g')}${afb('per','90','90 g')}</div></div></div>
 ${money?'':'<div class="banner">In “Tutti” i risultati sono in R: Axi in dollari e Personale in euro non si sommano. Scegli un conto per vedere i soldi.</div>'}
 <div class="hero3"><div><span class="lbl">${money?'PnL netto':'Risultato netto'}</span><div class="hero ${cls(X.net)}">${fm(X.net)}</div>${base&&E.length?`<span class="muted mono small">${sgn(X.net/base*100,1)}% sul capitale iniziale</span>`:''}</div><div><span class="lbl">Efficienza</span><div class="hero m ${cls(X.avgR)}">${ok(X.avgR)?fR(X.avgR):'–'}</div><span class="muted small">R medio a trade</span></div><div><span class="lbl">Trade totali</span><div class="hero">${E.length}</div></div></div>
 <div class="kpis">${kpi('Win rate',pc(X.win),X.n?X.wins+' vinti su '+X.n:'')}${kpi('Profit factor',X.pf===Infinity?'∞':n2(X.pf),'guadagni / perdite')}${kpi('Max drawdown',X.n?fm(X.dd):'–','dal picco',X.dd<0?'neg':'')}${kpi('Miglior trade',X.n?fm(X.best):'–','',cls(X.best))}${kpi('Peggior trade',X.n?fm(X.worst):'–','',cls(X.worst))}${kpi('Checklist completa',pc(X.chk),'dei trade eseguiti')}</div>
 <div class="card mt"><div class="row" style="justify-content:space-between"><span class="lbl">PnL cumulato ${money?'('+c+')':'(R)'}</span><span class="mono small muted">${fm(X.net)} · trade ${X.n}</span></div><div class="fig"><svg id="ch-cum" role="img" aria-label="Risultato cumulato nel tempo"></svg></div></div>
 <div class="grid2e mt">${symCard(E,val,fm)}${hourCard(E,val,fm)}</div>${calCard(money,c)}
 <div class="kpis mt">${kpi('Sharpe per trade',ok(X.sharpe)?n2(X.sharpe):'–','R medio diviso deviazione')}${kpi('CV size',ok(X.cv)?'±'+pc(X.cv):'–',ok(X.cv)?(X.cv<.25?'size consistente':'size variabile'):'servono i lotti')}${kpi('Setup scartati',String(skips),'trade non forzati')}</div>
 ${mirrorSec(T,E,from)}${coachCard()}`}
function symCard(E,val,fm){const g={};E.forEach(t=>{const k=t.sym||'—';const o=g[k]||(g[k]={k,v:0,n:0});o.v+=val(t);o.n++});const a=Object.values(g).sort((x,y)=>y.v-x.v).slice(0,10),mx=Math.max(1e-9,...a.map(x=>Math.abs(x.v)));
 return `<div class="card"><span class="lbl">Performance per strumento</span>${a.length?`<div class="mt">${a.map(x=>`<div class="div"><span title="${esc(x.k)}">${esc(x.k)} <span class="dim">${x.n}</span></span><span class="l">${x.v<0?`<i style="width:${Math.round(-x.v/mx*100)}%"></i>`:''}</span><span class="r">${x.v>0?`<i style="width:${Math.round(x.v/mx*100)}%"></i>`:''}</span><span class="v ${cls(x.v)}">${fm(x.v)}</span></div>`).join('')}</div>`:'<div class="fig s"><div class="chartempty">In attesa del primo trade</div></div>'}</div>`}
function hourCard(E,val,fm){const h=Array.from({length:24},()=>({n:0,v:0}));E.forEach(t=>{const m=tm(t.h);if(m==null)return;const x=h[Math.min(23,Math.floor(m/60))];x.n++;x.v+=val(t)});const mx=Math.max(0,...h.map(x=>x.n));
 return `<div class="card"><span class="lbl">Distribuzione oraria</span>${mx?`<div class="hours mt">${h.map((x,i)=>`<i class="${x.n?(x.v>0?'p':x.v<0?'n':''):''}" style="height:${x.n?Math.max(6,Math.round(x.n/mx*100)):0}%" title="${pad(i)}:00 · ${x.n} trade · ${esc(fm(x.v))}"></i>`).join('')}</div><div class="hlab">${[0,3,6,9,12,15,18,21].map(i=>`<span>${pad(i)}</span>`).join('')}</div><p class="small muted mt">Altezza: numero di trade. Verde se in quell'ora sei in utile, rosso se in perdita.</p>`:'<div class="fig s"><div class="chartempty">In attesa del primo trade</div></div>'}</div>`}
function calCard(money,c){const k=CM,first=parse(k+'-01'),off=(first.getDay()+6)%7,dim=new Date(first.getFullYear(),first.getMonth()+1,0).getDate(),val=t=>money?(t.pnl||0):(t.R||0);
 const T=tlist().filter(t=>isExec(t)&&(AF.acct==='all'||t.acct===AF.acct)&&t.d.startsWith(k)),by={};T.forEach(t=>{(by[t.d]||(by[t.d]=[])).push(t)});const mx=Math.max(1e-9,...Object.values(by).map(a=>Math.abs(sum(a,val))));
 let cells=['L','M','M','G','V','S','D'].map(x=>`<span class="h">${x}</span>`).join('');for(let i=0;i<off;i++)cells+='<span class="x"></span>';
 for(let i=1;i<=dim;i++){const d=k+'-'+pad(i),a=by[d],v=a?sum(a,val):null,r=hasRec(d)?rp(d):null;cells+=`<button class="${d===today()?'today':''}" style="${v?`background:color-mix(in srgb,${v>0?'#3ddc84':'#f26461'} ${Math.round(14+36*Math.abs(v)/mx)}%,#100e15)`:''}" data-act="goday" data-d="${d}" aria-label="${esc(fDate(d)+(a?': '+a.length+' trade':''))}"><span class="dn">${i}</span><span class="dv">${v==null?'':money?(v>0?'+':v<0?'−':'')+NF(0).format(Math.abs(v)):sgn(v,1)}</span>${r!=null?`<span class="rt"><i style="width:${Math.round(r*100)}%"></i></span>`:''}</button>`}
 const mT=sum(T,val);return `<div class="card mt"><div class="row" style="justify-content:space-between"><span class="lbl">Calendario mensile</span><div class="row"><button class="btn sm" data-act="cmonth" data-v="-1" aria-label="Mese precedente">‹</button><b>${esc(fMonth(k))}</b><button class="btn sm" data-act="cmonth" data-v="1" aria-label="Mese successivo">›</button></div></div><p class="small muted">${T.length} trade · ${money?smon(mT,c):fR(mT)} · la barretta viola sotto ogni giorno è la routine</p><div class="cal mt">${cells}</div></div>`}
function mirror(E){const cmp=(la,a,lb,b)=>{const A=stats(a),B=stats(b),rows=[[la,A],[lb,B]];if(A.n<3||B.n<3)return{weak:true,h:cap(la)+' contro '+lb,p:'Servono almeno 3 trade per gruppo: ora '+A.n+' e '+B.n+'.',rows};const g=A.avg>=B.avg;if(Math.abs(A.avg-B.avg)<.05)return{h:'Nessuna differenza tra '+la+' e '+lb,p:'Con '+la+': '+fR(A.avg)+' a trade, '+pc(A.win)+' vinti. Con '+lb+': '+fR(B.avg)+', '+pc(B.win)+'.',rows};return{h:'Con '+(g?la:lb)+' rendi '+n2(Math.abs(A.avg-B.avg))+' R in più a trade',p:'Con '+la+': '+fR(A.avg)+' a trade, '+pc(A.win)+' vinti. Con '+lb+': '+fR(B.avg)+', '+pc(B.win)+'.',rows}};
 const ms=C().rules.minSleep,sl=t=>S.days[t.d]&&S.days[t.d].sleep;
 return[cmp('trade da checklist',E.filter(t=>t.strat&&t.strat!=='-'),'trade fuori checklist',E.filter(t=>t.strat==='-')),cmp('routine sopra l’80%',E.filter(t=>rp(t.d)>=.8),'routine sotto l’80%',E.filter(t=>rp(t.d)<.8)),cmp('checklist completa',E.filter(t=>t.chkOk),'checklist incompleta',E.filter(t=>!t.chkOk)),cmp('sonno da '+ms+' ore in su',E.filter(t=>sl(t)!=null&&sl(t)>=ms),'sonno sotto '+ms+' ore',E.filter(t=>sl(t)!=null&&sl(t)<ms))]}
function mirrorSec(T,E,from){const ER=E.filter(t=>t.R!=null),fs=mirror(ER);
 const strat=[...C().checklists.map(x=>[x.id,x.name]),['-','Fuori checklist'],['','Origine non indicata']].map(([id,nm])=>({nm,s:stats(ER.filter(t=>t.strat===id)),sk:T.filter(t=>t.strat===id&&t.stato==='skip').length})).filter(x=>x.s.n||x.sk);
 const em={};ER.forEach(t=>{if(t.emo)(em[t.emo]||(em[t.emo]=[])).push(t)});const emA=Object.entries(em).map(([k,a])=>({k,s:stats(a)})).sort((a,b)=>b.s.avg-a.s.avg),emM=Math.max(1e-9,...emA.map(x=>Math.abs(x.s.avg)));
 const ec={},gc={};for(const [d,D] of Object.entries(S.days)){if(d<from||d>today())continue;(D.err||[]).forEach(x=>{(ec[x]||(ec[x]={n:0,r:0,t:0})).n++});(D.good||[]).forEach(x=>{gc[x]=(gc[x]||0)+1})}
 T.forEach(t=>{(t.err||[]).forEach(x=>{const o=ec[x]||(ec[x]={n:0,r:0,t:0});o.n++;o.t++;if(t.R!=null)o.r+=t.R});(t.good||[]).forEach(x=>{gc[x]=(gc[x]||0)+1})});
 const errs=Object.entries(ec).sort((a,b)=>b[1].n-a[1].n).slice(0,8),goods=Object.entries(gc).sort((a,b)=>b[1]-a[1]).slice(0,8);
 const dd=Object.keys(S.days).filter(d=>d>=from&&d<=today()),av=k=>{const a=dd.map(d=>S.days[d][k]).filter(v=>v!=null);return a.length?sum(a)/a.length:null};
 return `<h2 class="sec" style="margin-top:40px">Specchio</h2><p class="lead">Cosa dicono i tuoi dati su routine, checklist, sonno ed emozioni. Le frasi si riscrivono da sole a ogni registrazione.</p>
 <div class="find mt">${fs.map(f=>`<div class="card${f.weak?' weak':''}"><h3>${esc(f.h)}</h3><p class="small muted">${esc(f.p)}</p><div class="scroll"><table class="mt"><thead><tr><th>Gruppo</th><th class="n">Trade</th><th class="n">Vinti</th><th class="n">R medio</th></tr></thead><tbody>${f.rows.map(([l,s])=>`<tr><td>${esc(l)}</td><td class="n">${s.n}</td><td class="n">${pc(s.win)}</td><td class="n ${cls(s.avg)}">${fR(s.avg)}</td></tr>`).join('')}</tbody></table></div></div>`).join('')}</div>
 <div class="grid2e mt"><div class="card"><span class="lbl">Per origine del trade</span>${strat.length?`<div class="scroll mt"><table class="stack"><thead><tr><th>Strategia</th><th class="n">Trade</th><th class="n">Vinti</th><th class="n">R medio</th><th class="n">Somma R</th><th class="n">Scartati</th></tr></thead><tbody>${strat.map(x=>`<tr><td data-l="Strategia">${esc(x.nm)}</td><td class="n" data-l="Trade">${x.s.n}</td><td class="n" data-l="Vinti">${pc(x.s.win)}</td><td class="n ${cls(x.s.avg)}" data-l="R medio">${fR(x.s.avg)}</td><td class="n ${cls(x.s.sum)}" data-l="Somma R">${fR(x.s.sum)}</td><td class="n" data-l="Scartati">${x.sk}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted mt">Nessun dato ancora.</p>'}</div>
 ${motiviCard(ER)}</div><div class="grid2e mt"><div class="card"><span class="lbl">Emozione prima del trade</span>${emA.length?`<div class="mt">${emA.map(x=>`<div class="div"><span>${esc(x.k)} <span class="dim">${x.s.n}</span></span><span class="l">${x.s.avg<0?`<i style="width:${Math.round(-x.s.avg/emM*100)}%"></i>`:''}</span><span class="r">${x.s.avg>0?`<i style="width:${Math.round(x.s.avg/emM*100)}%"></i>`:''}</span><span class="v ${cls(x.s.avg)}">${fR(x.s.avg)}</span></div>`).join('')}</div>`:'<p class="muted mt">Segna l’emozione nei trade per vedere quale ti costa.</p>'}</div>
 <div class="card"><span class="lbl">Errori più frequenti</span>${errs.length?`<div class="scroll mt"><table><thead><tr><th>Errore</th><th class="n">Volte</th><th class="n">R nei trade</th></tr></thead><tbody>${errs.map(([k,o])=>`<tr><td>${esc(k)}</td><td class="n">${o.n}</td><td class="n ${cls(o.r)}">${o.t?fR(o.r):'–'}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted mt">Nessun errore segnato: segnali nel diario e nei trade, anche quelli piccoli.</p>'}</div>
 <div class="card" style="grid-column:1/-1"><span class="lbl">Pregi e abitudini</span>${goods.length?`<div class="chips mt">${goods.map(([k,n])=>`<span class="chip" aria-pressed="true">${esc(k)} · ${n}</span>`).join('')}</div>`:'<p class="muted mt">Segna i pregi nel diario: contano quanto gli errori.</p>'}<div class="kpis mt">${kpi('Sonno medio',ok(av('sleep'))?n2(av('sleep'),1)+' h':'–')}${kpi('Energia',ok(av('energy'))?n2(av('energy'),1)+'/5':'–')}${kpi('Umore',ok(av('mood'))?n2(av('mood'),1)+'/5':'–')}</div></div></div>`}
function motiviCard(ER){const a=MOTIVI.map(m=>({m,s:stats(ER.filter(t=>t.strat==='-'&&t.motivo===m))})).filter(x=>x.s.n);return `<div class="card"><span class="lbl">Fuori checklist, per motivo</span>${a.length?`<div class="scroll mt"><table class="stack"><thead><tr><th>Motivo</th><th class="n">Trade</th><th class="n">Vinti</th><th class="n">R medio</th><th class="n">Somma R</th></tr></thead><tbody>${a.map(x=>`<tr><td data-l="Motivo">${esc(x.m)}</td><td class="n" data-l="Trade">${x.s.n}</td><td class="n" data-l="Vinti">${pc(x.s.win)}</td><td class="n ${cls(x.s.avg)}" data-l="R medio">${fR(x.s.avg)}</td><td class="n ${cls(x.s.sum)}" data-l="Somma R">${fR(x.s.sum)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted mt">Nessun trade fuori checklist: è il risultato migliore.</p>'}</div>`}
const arrS=x=>Array.isArray(x)?x.map(v=>typeof v==='string'?v:(v&&typeof v==='object'?Object.values(v).join(' — '):String(v))).filter(Boolean):(x?[String(x)]:[]);
const blk=(t,a)=>{a=arrS(a);return a.length?`<div><h4>${t}</h4><ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''};
const pj=t=>{if(!t)return null;const a=t.indexOf('{'),b=t.lastIndexOf('}');if(a<0||b<=a)return null;try{return QB.parseJSON(t.slice(a,b+1))}catch(e){return null}};
function coachData(P){const from=addD(today(),-P+1),cut=(s,n)=>{s=String(s||'').trim();return s.length>n?s.slice(0,n)+'…':s},giorni=[];
 for(let d=from;d<=today();d=addD(d,1)){const D=S.days[d];if(!D)continue;giorni.push({data:d,giorno:GG[parse(d).getDay()],routine_pct:Math.round(rp(d)*100),umore:D.mood??null,energia:D.energy??null,sonno_ore:D.sleep??null,pregi:D.good||[],errori:D.err||[],pregio:cut(D.q&&D.q.bene,200),errore:cut(D.q&&D.q.err,200),gestione:cut(D.q&&D.q.gest,200),pagina:cut(D.page,350),nota:cut(D.note,150)})}
 const trade=tlist().filter(t=>t.d>=from).reverse().map(t=>({data:t.d,ora:t.h,conto:t.acct==='pers'?'personale '+PCY():'axi $',strumento:t.sym,dir:t.dir,origine:originLabel(t),motivo_fuori_checklist:t.motivo||null,contesto:cut(t.ctx,200),stato:t.stato==='skip'?'scartato':'eseguito',checklist_completa:!!t.chkOk,rr_pianificato:t.rr??null,esito:t.esito,R:t.R??null,pnl:t.pnl??null,emozione:t.emo||null,errori:t.err||[],pregi:t.good||[],nota:cut(t.note,150)}));
 const A=axiState();return{periodo_giorni:P,regole_semaforo:C().rules,regola_della_settimana:C().rule||null,axi:{fase:A.st.n,equity:A.eq,requisiti:A.reqs.map(r=>r.k+': '+r.txt)},giorni,trade}}
/* ---------- view: Conti ---------- */
function vConti(){const A=axiState(),P=persState(),L=C().pers.ladder||[];
 const head=!C().axi.reset?'Imposta la fase e la data di inizio in “Impostazioni Axi”.':A.nx?`${A.st.n}: ${A.okN} requisiti su ${A.reqs.length}. Il passaggio a ${A.nx.n} è possibile dal ${fLong(addD(A.A.reset,A.st.days))}${A.days>=A.st.days?' (già maturato)':''}.`:'Sei nella fase più alta di Axi Select.';
 AFTER.push(()=>lineChart('ch-axi',A.sn.filter(s=>s.eq!=null).map(s=>({y:s.eq,xl:fShort(s.d),tip:fShort(s.d)+': '+mon(s.eq,'$')})),{fmt:v=>'$'+NF(0).format(v),target:A.nx?A.nx.eq:null,tlab:A.nx?mon(A.nx.eq,'$')+' per '+A.nx.n:'',empty:'Aggiungi un saldo per vedere la curva'}));
 AFTER.push(()=>lineChart('ch-pers',P.sn.map(s=>({y:snapVal(s),xl:fShort(s.d),tip:fShort(s.d)+': '+mon(snapVal(s),PCY())})),{fmt:v=>PCY()==='$'?'$'+NF(0).format(v):NF(0).format(v)+'€',target:P.lv?P.lv.b:null,tlab:P.lv?'livello '+(P.li+2>L.length?L.length:P.li+2)+' da '+mon(P.lv.b,PCY()):'',empty:'Aggiungi un saldo per vedere la curva'}));
 const sl=A.sn.slice().reverse().concat(snapsOf('axi').filter(s=>s.kind!=='saldo').reverse());
 return `<h2 class="sec">Conti</h2><p class="lead">${esc(head)}</p><div class="grid2 mt">
 <div class="card"><div class="row" style="justify-content:space-between"><span class="lbl">Axi Select · conto in dollari</span><span class="badge ok">${esc(A.st.n)}</span></div>
 <div class="path">${STAGES.map((s,i)=>`<div class="st${i<A.si?' done':i===A.si?' cur':''}"><b>${s.n}</b><span class="mono">${kfmt(s.max)} $</span><br>quota ${s.share}%<br>equity ${kfmt(s.eq)} $</div>`).join('')}</div>
 ${A.nx?`<h3>Per passare a ${esc(A.nx.n)}</h3>${A.reqs.map(r=>meter(r)).join('')}`:''}
 ${A.margin!=null?`<div class="meter"><span class="x">Margine dal −${A.st.loss}%</span><div class="bar ${A.marginPct<.02?'bad':A.marginPct<.04?'warn':''}"><i style="width:${Math.max(0,Math.min(100,Math.round(A.margin/(A.A.allocStart*A.st.loss/100)*100)))}%"></i></div><span class="v">${mon(A.margin,'$')} sopra ${mon(A.floor,'$')}</span></div>`:'<p class="small muted">Inserisci il saldo dell’allocation per vedere quanto margine hai prima della quarantena.</p>'}
 <div class="fig s mt"><svg id="ch-axi" role="img" aria-label="Equity del conto Axi nel tempo"></svg></div>
 ${snapForm('axi')}
 <details class="card sub mt" data-open="axiset"${OPEN.axiset?' open':''}><summary>Impostazioni Axi</summary><div class="fg"><label class="f">Fase attuale<select data-f="cfg.axi.stage" data-num>${STAGES.map((s,i)=>`<option value="${i}"${i===A.si?' selected':''}>${s.n}</option>`).join('')}</select></label><label class="f">Inizio fase (reset)<input type="date" data-f="cfg.axi.reset" value="${esc(A.A.reset)}"></label><label class="f">Allocation a inizio fase $<input inputmode="decimal" data-f="cfg.axi.allocStart" data-num data-rr value="${esc(A.A.allocStart)}"></label><label class="f">Equity a inizio fase $<input inputmode="decimal" data-f="cfg.axi.equityStart" data-num data-rr value="${esc(A.A.equityStart)}"></label><label class="f">Cambio EUR/USD<input inputmode="decimal" data-f="cfg.axi.fx" data-num data-rr value="${esc(A.A.fx)}"></label></div><p class="stepnote">L’allocation di partenza (5.000 $) è una stima: equity × 10 con tetto a 5.000 $ in Seed. Controlla il numero esatto nel portale.</p></details>
 ${sl.length?`<details class="card sub mt" data-open="axilist"${OPEN.axilist?' open':''}><summary>Storico registrazioni (${sl.length})</summary>${snapTable(sl,'$')}</details>`:''}</div>
 <div class="stackv"><div class="card"><span class="lbl">Conto personale · in ${PCY()==='$'?'dollari':'euro'}</span>${P.lv?`<h3 class="mt">Livello ${P.li+1}: da ${mon(P.lv.a,PCY())} a ${mon(P.lv.b,PCY())}</h3>`:''}<div class="mini"><div class="big">${mon(P.b,PCY())}</div>${P.last&&P.last.src==='mt5'?`<p class="small muted">Saldo da MT5 del ${esc(fShort(P.last.d))}${P.last.eq!=null&&P.last.eq!==P.last.bal?` · equity ${mon(P.last.eq,PCY())}`:''}</p>`:''}</div>
 ${L.length?`<div class="stairs">${L.map((s,i)=>`<div class="${i<P.li?'past':i===P.li?'cur':''}" style="height:${Math.round(22+78*(L.length>1?i/(L.length-1):1))}%">${i===P.li?'<span class="here">sei qui</span>':''}<b>${kfmt(s.b)}</b><span>L${i+1}</span></div>`).join('')}</div><p class="small muted">${P.lv?`Rischio a trade ${mon(P.riskEur,PCY())} (${n2(P.lv.risk)}%) · al massimo ${esc(P.lv.max)} trade al giorno · ${pc(P.prog)} del livello`:''}</p>`:''}
 <div class="fig s mt"><svg id="ch-pers" role="img" aria-label="Saldo del conto personale nel tempo"></svg></div>${snapForm('pers')}
 <details class="card sub mt" data-open="ladder"${OPEN.ladder?' open':''}><summary>La tua scaletta (decidi tu)</summary><p class="stepnote">Proposta di partenza: cambia soglie, rischio e trade massimi come preferisci.</p><ol class="edl ld">${L.map((s,i)=>`<li><label class="f">Da ${PCY()}<input inputmode="decimal" data-f="cfg.pers.ladder.${i}.a" data-num data-rr value="${esc(s.a)}"></label><label class="f">A ${PCY()}<input inputmode="decimal" data-f="cfg.pers.ladder.${i}.b" data-num data-rr value="${esc(s.b)}"></label><label class="f">Rischio %<input inputmode="decimal" data-f="cfg.pers.ladder.${i}.risk" data-num data-rr value="${esc(s.risk)}"></label><label class="f">Trade/giorno<input inputmode="numeric" data-f="cfg.pers.ladder.${i}.max" data-num data-rr value="${esc(s.max)}"></label><button class="btn sm ghost" data-act="ldel" data-i="${i}" data-confirm aria-label="Elimina livello" style="align-self:end">✕</button></li>`).join('')}</ol><button class="btn sm" data-act="ladd">+ Livello</button><label class="f mt">Regole di salita, discesa e prelievo<textarea rows="4" data-f="cfg.pers.rules">${esc(C().pers.rules||'')}</textarea></label><div class="fg mt"><label class="f">Valuta del conto<select data-f="cfg.pers.ccy">${[["€","Euro (€)"],["$","Dollari ($)"]].map(([v,l])=>`<option value="${v}"${PCY()===v?" selected":""}>${l}</option>`).join("")}</select></label><label class="f">Saldo iniziale ${PCY()}<input inputmode="decimal" data-f="cfg.pers.start" data-num data-rr value="${esc(C().pers.start)}"></label></div></details>
 ${P.sn.length?`<details class="card sub mt" data-open="perslist"${OPEN.perslist?' open':''}><summary>Storico registrazioni</summary>${snapTable(snapsOf('pers').reverse(),PCY())}</details>`:''}</div>
 ${wdCard()}</div></div>
 ${needCard()}${mt5Card()}`}
function snapTable(a,c){return `<div class="scroll"><table class="stack"><thead><tr><th>Data</th><th>Tipo</th><th class="n">Valore</th><th>Nota</th><th></th></tr></thead><tbody>${a.map(s=>`<tr><td data-l="Data">${fShort(s.d)}</td><td data-l="Tipo">${s.kind==='saldo'?'Saldo':s.kind==='dep'?'Deposito':'Prelievo'}</td><td class="n" data-l="Valore">${s.kind==='saldo'?[s.eq!=null?'eq '+mon(s.eq,c):'',s.alloc!=null?'alloc '+mon(s.alloc,'$'):'',s.edge!=null?'edge '+n2(s.edge,0):'',s.n!=null?esc(s.n)+' trade':''].filter(Boolean).join(' · '):mon(s.amt,c)}</td><td data-l="Nota">${esc(s.note||'')}</td><td><button class="btn sm ghost" data-act="snapdel" data-id="${esc(s._id)}" data-confirm aria-label="Elimina">✕</button></td></tr>`).join('')}</tbody></table></div>`}
function snapForm(a){const f=SF[a],c=CCY(a),k=f.kind;return `<div class="card sub mt"><h4>${a==='axi'?'Aggiorna i dati Axi':'Aggiorna il conto personale'}</h4><div class="seg" style="margin-bottom:10px">${[['saldo','Saldo'],['dep','Deposito'],['wd','Prelievo']].map(([v,l])=>`<button class="chip" data-act="sfkind" data-a="${a}" data-v="${v}" aria-pressed="${k===v}">${l}</button>`).join('')}</div>
 <div class="fg"><label class="f">Data<input type="date" data-sf="${a}.d" value="${esc(f.d)}"></label>${k==='saldo'?`<label class="f">Equity in ${c}<input inputmode="decimal" data-sf="${a}.eq" value="${esc(f.eq)}"></label>${a==='axi'?`<label class="f">Saldo allocation $<input inputmode="decimal" data-sf="axi.alloc" value="${esc(f.alloc)}"></label><label class="f">Edge Score<input inputmode="decimal" data-sf="axi.edge" value="${esc(f.edge)}"></label><label class="f">Trade nel portale<input inputmode="numeric" data-sf="axi.n" value="${esc(f.n)}"></label>`:''}`:`<label class="f">Importo in ${c}<input inputmode="decimal" data-sf="${a}.amt" value="${esc(f.amt)}"></label>`}<label class="f">Nota<input data-sf="${a}.note" value="${esc(f.note)}"></label></div><button class="btn go mt" data-act="snapsave" data-a="${a}">Salva</button></div>`}
function snapSave(a){const f=SF[a],s={d:f.d||today(),acct:a,kind:f.kind,note:f.note||'',ts:Date.now()};
 if(f.kind==='saldo'){s.eq=num(f.eq);if(a==='axi'){s.alloc=num(f.alloc);s.edge=num(f.edge);s.n=num(f.n)}if(s.eq==null&&s.alloc==null&&s.edge==null&&s.n==null){toast('Inserisci almeno un valore');return}}
 else{s.amt=num(f.amt);if(!s.amt){toast('Inserisci l’importo');return}s.amt=Math.abs(s.amt)}
 const id=uid();S.snaps[id]=s;save('snaps/'+id,()=>S.snaps[id]);Object.assign(SF[a],{eq:'',alloc:'',edge:'',n:'',amt:'',note:''});toast('Salvato');render()}
function wdCard(){const m=wdByMonth(),g=C().goal||1,k0=today().slice(0,7),ks=[];for(let i=5;i>=0;i--)ks.push(mAdd(k0,-i));
 return `<div class="card"><span class="lbl">Prelievi dai due conti</span><h3 class="mt">${mon(m[k0]||0,'€')} su ${mon(g,'€')} questo mese</h3>${ks.map(k=>{const v=m[k]||0;return `<div class="meter${v>=g?' ok':''}"><span class="x">${esc(fMonth(k))}</span><div class="bar"><i style="width:${Math.min(100,Math.round(v/g*100))}%"></i></div><span class="v">${mon(v,'€')}</span></div>`}).join('')}<label class="f mt">Obiettivo mensile in €<input inputmode="decimal" data-f="cfg.goal" data-num data-rr value="${esc(g)}"></label><p class="stepnote">Registra i prelievi con “Prelievo” nei due conti; i dollari sono convertiti al cambio ${n2(C().axi.fx)}.</p></div>`}
function needBody(){const E=num(NEQ),rows=needRows(E);return rows.map(r=>`<tr class="${r.cur?'cur':''}"><td data-l="Fase">${esc(r.s.n)}${r.cur?' · ora':''}</td><td class="n" data-l="Equity">${mon(r.e,'$')}${r.below?' <span class="neg">sotto il minimo</span>':''}</td><td class="n" data-l="Allocation">${mon(r.al,'$')}</td><td class="n" data-l="Quota">${r.s.share}%</td><td class="n r" data-l="Al mese per l’obiettivo">${r.r==null?'–':r.r>.2?`<span class="neg">${pc(r.r)}: non realistico</span>`:pc(r.r,1)}</td><td data-l="Prima data">${esc(r.date)}</td></tr>`).join('')}
function updNeed(){const b=$('#need-body');if(b)b.innerHTML=needBody()}
function needCard(){if(!C().goal)return '';return `<div class="card mt"><span class="lbl">Obiettivo ${mon(C().goal,'€')} al mese</span><h3 class="mt">Quanto devi rendere al mese, fase per fase</h3><p class="small muted">Utile sul tuo conto più la tua quota sull’allocation, cambio ${n2(C().axi.fx)}. Senza equity scritta, ogni fase usa il suo minimo (la fase attuale la tua equity).</p><label class="f mt" style="max-width:16em">Prova con un’equity di ($)<input inputmode="decimal" data-ne value="${esc(NEQ)}" placeholder="es. 4000"></label><div class="scroll mt"><table class="stack need"><thead><tr><th>Fase</th><th class="n">Equity</th><th class="n">Allocation</th><th class="n">Quota</th><th class="n">Al mese per l’obiettivo</th><th>Prima data</th></tr></thead><tbody id="need-body">${needBody()}</tbody></table></div></div>`}
/* ---------- MT5 import ---------- */
function parseMT5(txt){const lines=String(txt||'').replace(/^﻿/,'').replace(/\r/g,'').split('\n').filter(x=>x.trim());let acc=null,hdr=null;const rows=[];
 for(const ln of lines){const c=ln.split(';').map(x=>x.trim());if(c[0]==='#conto'){acc={login:c[1],ccy:c[2],bal:num(c[3]),eq:num(c[4]),hint:okAcct(c[6])};continue}if(!hdr){if(c[0]==='account')hdr=c;continue}const o={};hdr.forEach((h,i)=>{o[h]=c[i]});rows.push(o)}return{acc,rows}}
/* ---------- coerenza tra registro, Opera e MT5 ---------- */
const otherAcct=a=>a==='pers'?'axi':'pers';
const CTXF=['strat','motivo','ctx','chk','chkOk','emo','err','good'];
const copyCtx=(a,b)=>{for(const k of CTXF)b[k]=a[k]&&typeof a[k]==='object'?clone(a[k]):a[k];if(!needsCtx(b))delete b.todo};
// lo stesso trade sull'altro conto: stesso giorno, strumento (senza suffisso del broker) e direzione, ora più vicina entro 90 minuti
function twinOf(t,id){if(!t||!t.sym||!t.d)return null;const o=otherAcct(t.acct),s=QB.normSym(t.sym);
 return QB.closest(Object.entries(S.trades).filter(([k,x])=>k!==id&&!x.del&&x.acct===o&&x.d===t.d&&x.dir===t.dir&&x.stato!=='skip'&&QB.normSym(x.sym)===s).map(([k,x])=>Object.assign({},x,{_id:k})),t.h,90)}
function twinBox(t){if(!t.sym)return '<p class="small muted">Indica lo strumento per poter applicare lo stesso metodo all’altro conto.</p>';const tw=twinOf(t,t.id),o=otherAcct(t.acct)==='pers'?'Personale':'Axi';
 return `<label class="cb"><input type="checkbox" data-tf="both"${t.both?' checked':''}> ${tw?`Stesso metodo anche su ${esc(o)}: ${esc(tw.sym)} ${tw.dir==='sell'?'SELL':'BUY'} delle ${esc(tw.h||'?')}${tw.todo||needsCtx(tw)?' (da contestualizzare)':''}`:`Ho fatto lo stesso trade anche su ${esc(o)}: copia origine e contesto quando arriva da MT5`}</label>`}
// un trade registrato a mano (es. da Opera) e lo stesso trade arrivato da MT5 diventano uno solo: numeri da MT5, contesto tuo
function mergeManual(t,id){const s=QB.normSym(t.sym);
 const m=QB.closest(Object.entries(S.trades).filter(([k,x])=>!x.del&&x.src!=='mt5'&&x.stato!=='skip'&&x.acct===t.acct&&x.d===t.d&&x.dir===t.dir&&x.sym&&QB.normSym(x.sym)===s).map(([k,x])=>Object.assign({},x,{_id:k})),t.h,180);
 if(!m)return false;for(const k of [...CTXF,'risk','both','cxd','be'])if(m[k]!=null&&m[k]!=='')t[k]=typeof m[k]==='object'?clone(m[k]):m[k];
 t.risk=num(t.risk);if(m.note)t.note=m.note+(t.note?' · MT5: '+t.note:'');const o=S.trades[m._id];o.del=true;o.merged=id;o.delAt=Date.now();save('trades/'+m._id,()=>o);return true}
// scegliendo una checklist, le spunte fatte in Opera quel giorno vengono collegate al trade
function attachTicks(T){if(!T||!T.strat||T.strat==='-'||T.fromCk===T.strat)return;const D=S.days[T.d],tk=D&&D.ops&&D.ops[T.strat];if(!tk||!Object.keys(tk).length)return;T.chk=clone(tk);T.chkOk=!!ckValid(ckById(T.strat),tk);T.fromCk=T.strat}
// trade già valutati altrove: escono da "Da contestualizzare" senza origine né contesto
const bkList=()=>{const a=BK.from||'0000-00-00',b=BK.to||today();return Object.entries(S.trades).filter(([,t])=>!t.del&&(t.todo||needsCtx(t))&&t.d>=a&&t.d<=b)};
function bulkDone(){const L=bkList();for(const [id,t] of L){t.cxd=true;delete t.todo;save('trades/'+id,()=>S.trades[id])}toast(L.length?L.length+(L.length===1?' trade segnato':' trade segnati')+' come già contestualizzati':'Nessun trade da segnare in queste date');render()}
// ore da aggiungere all'ora del server del broker, per conto (Conti → MetaTrader 5)
const tzOf=a=>{const v=num((C().mt5.tzAcct||{})[a]);return v!=null?v:+(C().mt5.tz||0)};
function mt5Time(s,off){const m=String(s||'').match(/(\d{4})[.\-](\d{2})[.\-](\d{2})[ T](\d{2}):(\d{2})/);if(!m)return null;off=off!=null?off:+(C().mt5.tz||0);const d=new Date(+m[1],+m[2]-1,+m[3],+m[4]+off,+m[5]);return{d:ymd(d),h:pad(d.getHours())+':'+pad(d.getMinutes())}}
const sid=s=>String(s||'').replace(/[^\w-]/g,'');
async function importMT5(txt,manual){if(IMPORTING)return 0;IMPORTING=true;let n=0,old=0,mrg=0,twn=0;
 try{const{acc,rows}=parseMT5(txt);if(!rows.length&&!acc){toast('File non riconosciuto: usa il CSV dell’EA QuadernoExport');return 0}
 for(const r of rows){const login=sid(r.account||(acc&&acc.login)||'mt5'),id='mt5-'+login+'-'+sid(r.position);if(!r.position||S.trades[id])continue;const hint=acc&&sid(acc.login)===login?acc.hint:'',acct=acctOf(login,r.currency||(acc&&acc.ccy)||'',hint),off=tzOf(acct);const op=mt5Time(r.open_time,off);if(!op)continue;const cl=mt5Time(r.close_time,off)||op;if(C().mt5.from&&cl.d<C().mt5.from){old++;continue}
  const ccy=r.currency||(acc&&acc.ccy)||'',dir=r.type==='sell'?'sell':'buy',entry=num(r.open_price),close=num(r.close_price);let sl=num(r.sl_open);if(!sl)sl=num(r.sl_close);if(!sl)sl=null;let tp=num(r.tp_open);if(!tp)tp=num(r.tp_close);if(!tp)tp=null;
  const pnl=Math.round(((num(r.profit)||0)+(num(r.commission)||0)+(num(r.swap)||0))*100)/100,sg=dir==='buy'?1:-1,tol=Math.abs(entry||0)*0.00003;
  let Rp=null;if(sl!=null&&entry!=null&&close!=null&&Math.abs(entry-sl)>tol)Rp=Math.round(sg*(close-entry)/Math.abs(entry-sl)*100)/100;
  let es='man';if(tp!=null&&close!=null&&Math.abs(close-tp)<=tol)es='tp';else if(sl!=null&&close!=null&&Math.abs(close-sl)<=tol)es=Math.abs(sl-entry)<=tol?'be':'sl';else if(close!=null&&entry!=null&&Math.abs(close-entry)<=tol)es='be';
  const t={d:op.d,h:op.h,dc:cl.d,acct,ccy,sym:r.symbol||'',dir,strat:'',motivo:'',ctx:'',chk:{},chkOk:false,entry,sl,tp,close,size:num(r.volume),risk:null,pnl,esito:es,Rp,emo:'',err:[],good:[],note:r.comment||'',stato:'ok',be:false,src:'mt5',login,pos:sid(r.position),ts:Date.now(),todo:true};
  if(mergeManual(t,id))mrg++;else{const tw=twinOf(t,id);if(tw&&tw.both){copyCtx(tw,t);S.trades[tw._id].both=false;save('trades/'+tw._id,()=>S.trades[tw._id]);twn++}}
  t.rr=calcRR(t);const R=calcR(t);t.R=R!=null?Math.round(R*100)/100:null;if(!needsCtx(t))delete t.todo;S.trades[id]=t;save('trades/'+id,()=>S.trades[id]);n++}
 if(acc&&acc.login){const L=sid(acc.login),a=acctOf(L,acc.ccy,acc.hint);
  // senza abbinamento scelto a mano vale l'indicazione dell'EA: sposta trade e saldi di questo conto finiti altrove
  if(acc.hint&&!okAcct((C().mt5.map||{})[L]))remap(L,acc.hint);
  // la valuta del conto personale è quella del conto MT5 abbinato
  const cy=a==='pers'?(acc.ccy==='USD'?'$':acc.ccy==='EUR'?'€':''):'';if(cy&&PCY()!==cy){S.cfg.pers.ccy=cy;saveCfg()}}
 if(acc&&acc.eq!=null&&acc.login){const a=acctOf(sid(acc.login),acc.ccy,acc.hint),d=today(),k='mt5-'+sid(acc.login)+'-'+d,p=S.snaps[k];if(!p||p.eq!==acc.eq){S.snaps[k]={d,acct:a,kind:'saldo',eq:acc.eq,bal:acc.bal,note:'da MT5',src:'mt5',login:sid(acc.login),ts:Date.now()};save('snaps/'+k,()=>S.snaps[k])}}
 SYNC.last=Date.now();SYNC.msg=(n?n+(n===1?' trade importato':' trade importati')+' da MT5':'MT5 letto: nessun trade nuovo')+(mrg?' · '+mrg+' uniti al trade registrato a mano':'')+(twn?' · '+twn+' con il contesto dell’altro conto':'')+(old?' · '+old+' chiusi prima del '+fShort(C().mt5.from)+' ignorati':'');if(manual||n)toast(SYNC.msg)}
 finally{IMPORTING=false;soft()}return n}
function readFile(el){const f=el.files&&el.files[0],k=el.dataset.file;if(!f)return;f.text().then(t=>{if(k==='seed'){try{JSON.parse(t)}catch(e){msg('su-msg','File non valido');return}SETUP.seed=t;SETUP.step='device';render();return}return k==='backup'?importBackup(t):importMT5(t,true)}).catch(()=>toast('File non leggibile'));el.value=''}
/* ---------- view: Diario ---------- */
const dchip=(k,x,D,e)=>`<button class="chip${e?' err':''}" data-act="dchip" data-k="${k}" data-t="${esc(x)}" aria-pressed="${(D[k]||[]).includes(x)}">${esc(x)}</button>`;
const paras=s=>String(s||'').split(/\n+/).map(x=>x.trim()).filter(Boolean).map(x=>`<p>${esc(x)}</p>`).join('');
const hasW=D=>!!(D&&(D.page||(D.q&&Object.values(D.q).some(Boolean))||D.lingua||(D.wk&&(D.wk.ok||D.wk.chg))));
const dayW=D=>words(D.page)+words(D.lingua)+(D.q?sum(Object.values(D.q),words):0);
function vDiario(){return `<div class="hd2" style="margin-bottom:18px"><h2 class="sec">Diario</h2><div class="seg">${[['pag','Pagina del giorno'],['libro','Il libro'],['cap','Capitoli']].map(([k,l])=>`<button class="chip" data-act="dtab" data-k="${k}" aria-pressed="${DTAB===k}">${l}</button>`).join('')}</div></div>`+(DTAB==='libro'?bookView():DTAB==='cap'?chapView():pageView())}
function pageView(){const d=CUR,D=S.days[d]||{},t=today(),q=D.q||{},sun=parse(d).getDay()===0;
 const Qs=[['bene','Un pregio di oggi','Cosa ho fatto bene, anche di piccolo'],['err','Un errore e cosa cambio domani','Cosa è andato storto e la correzione'],['gest','Gestione: piano, rischio e orari','Ho rispettato regole, size e routine?'],['grazie','Sono grato per','Una cosa, una persona, un momento']];
 return `<div class="book"><div class="spread eq"><div class="page l"><h2 class="ptitle">Pagina di diario</h2><p class="psub">${fDate(d)}</p>
 <div class="prow" style="justify-content:center;margin:12px 0 22px"><button class="pbtn" data-act="dprev">◄ Prima</button>${d!==t?'<button class="pbtn" data-act="dtoday">Oggi</button>':''}<button class="pbtn" data-act="dnext">Dopo ►</button></div>
 <div class="scales">${scale('mood','Umore',D.mood)}${scale('energy','Energia',D.energy)}</div><label class="f mt" style="max-width:10em">Ore di sonno<input type="number" inputmode="decimal" step="0.5" min="0" max="14" data-f="day.sleep" data-num value="${esc(D.sleep??'')}" placeholder="7,5"></label>
 ${Qs.map(([k,l,ph])=>`<label class="f mt">${l}<textarea rows="2" data-f="day.q.${k}" placeholder="${ph}">${esc(q[k]||'')}</textarea></label>`).join('')}
 <p class="plab">Pregi di oggi</p><div class="chips">${C().tags.good.map(x=>dchip('good',x,D)).join('')}</div><p class="plab">Errori di oggi</p><div class="chips">${C().tags.err.map(x=>dchip('err',x,D,1)).join('')}</div></div>
 <div class="page r"><div class="ribbon"></div><div class="rhead"><p class="hmonth">Pagina libera</p><p class="small muted">${words(D.page)} parole</p><p class="small muted">Sul telefono puoi dettare con il microfono della tastiera.</p></div>
 <textarea id="page-ta" class="big" data-f="day.page" aria-label="Pagina libera" placeholder="Scrivi come se fosse una pagina del tuo libro…">${esc(D.page||'')}</textarea>
 <label class="f mt">Lettura e lingua<textarea rows="3" data-f="day.lingua" placeholder="Cosa ho letto, parole nuove, frasi da ricordare">${esc(D.lingua||'')}</textarea></label>
 ${sun||D.wk?weekly(D):'<p class="mt"><button class="pbtn" data-act="wkopen">Apri la revisione settimanale</button></p>'}</div></div></div>`}
function weekly(D){const w=D.wk||{};return `<p class="plab">Revisione settimanale</p><label class="f">Cosa ha funzionato<textarea rows="2" data-f="day.wk.ok">${esc(w.ok||'')}</textarea></label><label class="f mt">Cosa cambio<textarea rows="2" data-f="day.wk.chg">${esc(w.chg||'')}</textarea></label><label class="f mt">Una regola per la prossima settimana<input data-f="day.wk.rule" value="${esc(w.rule||'')}" placeholder="es. niente trade dopo due stop"></label><p class="mt"><button class="pbtn" data-act="userule">Usala come regola della settimana</button></p>`}
function dayRead(d){const D=S.days[d],q=D.q||{},meta=[D.mood?'umore '+D.mood+'/5':'',D.energy?'energia '+D.energy+'/5':'',D.sleep!=null?'sonno '+n2(D.sleep,1)+' h':'',hasRec(d)?'routine '+pc(rp(d)):''].filter(Boolean).join(' · ');
 return `<p class="dd">${fDate(d)}</p>${meta?`<p class="mt2">${esc(meta)}</p>`:''}${paras(D.page)}${[['bene','Pregio'],['err','Errore'],['gest','Gestione'],['grazie','Grazie a']].filter(([k])=>q[k]).map(([k,l])=>`<p class="qa">${l}: ${esc(q[k])}</p>`).join('')}${D.lingua?`<p class="qa">Lettura e lingua: ${esc(D.lingua)}</p>`:''}${D.wk&&(D.wk.ok||D.wk.chg||D.wk.rule)?`<p class="qa">La settimana: ${esc([D.wk.ok,D.wk.chg,D.wk.rule?'regola: '+D.wk.rule:''].filter(Boolean).join(' — '))}</p>`:''}`}
function bookView(){const pages=Object.keys(S.days).filter(d=>hasW(S.days[d])).sort(),months=[...new Set(pages.map(d=>d.slice(0,7)))],ch=Object.entries(S.book).filter(([,b])=>!b.del).sort((a,b)=>(a[1].ord||0)-(b[1].ord||0)),nW=sum(pages,d=>dayW(S.days[d]))+sum(ch,([,b])=>words(b.text));
 if(!RSEL||(RSEL.startsWith('m:')&&!months.includes(RSEL.slice(2)))||(RSEL.startsWith('c:')&&!S.book[RSEL.slice(2)]))RSEL=months.length?'m:'+months[months.length-1]:ch.length?'c:'+ch[0][0]:'';
 let read='';if(RSEL.startsWith('m:')){const m=RSEL.slice(2);read=`<h3>Capitolo ${months.indexOf(m)+1}</h3><p class="mt2">${esc(fMonth(m))}</p>`+pages.filter(d=>d.startsWith(m)).map(dayRead).join('')}
 else if(RSEL.startsWith('c:')){const id=RSEL.slice(2),b=S.book[id];read=`<h3>${esc(b.title||'Senza titolo')}</h3><p class="mt2">${words(b.text)} parole</p>${paras(b.text)}<p class="mt"><button class="pbtn" data-act="bopen" data-id="${esc(id)}">Modifica</button></p>`}
 else read='<p class="empty-hand">Il libro si scrive da solo<small>ogni pagina del diario diventa un paragrafo, un capitolo al mese</small></p>';
 return `<div class="book"><div class="spread"><div class="page l toc"><h2 class="ptitle">Il libro di bordo</h2><p class="psub">${pages.length} pagine · ${NF(0).format(nW)} parole</p><hr class="prule">
 <p class="plab">Parte prima · I giorni</p>${months.length?months.map((m,i)=>`<button class="pbtn" data-act="rsel" data-k="m:${esc(m)}" aria-pressed="${RSEL==='m:'+m}"><span>Capitolo ${i+1} · ${esc(fMonth(m))}</span><span>${pages.filter(d=>d.startsWith(m)).length} pag.</span></button>`).join(''):'<p class="muted">Ancora nessuna pagina scritta.</p>'}
 <p class="plab">Parte seconda · Scritti</p>${ch.length?ch.map(([id,b])=>`<button class="pbtn" data-act="rsel" data-k="c:${esc(id)}" aria-pressed="${RSEL==='c:'+id}"><span>${esc(b.title||'Senza titolo')}</span><span>${words(b.text)} parole</span></button>`).join(''):'<p class="muted">Nessun capitolo scritto.</p>'}<p class="mt"><button class="pbtn" data-act="bnew">+ Nuovo capitolo</button></p></div>
 <div class="page r"><div class="ribbon"></div><div class="reading rhead">${read}</div></div></div></div>`}
function chapView(){const ch=Object.entries(S.book).filter(([,b])=>!b.del).sort((a,b)=>(a[1].ord||0)-(b[1].ord||0));if(CHED&&!S.book[CHED])CHED=null;const b=CHED&&S.book[CHED];
 return `<div class="book"><div class="spread"><div class="page l toc"><h2 class="ptitle">Capitoli</h2><p class="psub">la scrittura lunga</p><hr class="prule"><p><button class="pbtn" data-act="bnew">+ Nuovo capitolo</button></p>${ch.map(([id,x])=>`<button class="pbtn" data-act="bopen" data-id="${esc(id)}" aria-pressed="${CHED===id}"><span>${esc(x.title||'Senza titolo')}</span><span>${words(x.text)} parole</span></button>`).join('')||'<p class="muted mt">Qui scrivi i capitoli del tuo libro, separati dal diario di ogni giorno.</p>'}</div>
 <div class="page r"><div class="ribbon"></div>${b?`<div class="rhead"><label class="f">Titolo<input data-f="book.${esc(CHED)}.title" value="${esc(b.title||'')}"></label><p class="small muted">${words(b.text)} parole</p></div><textarea class="big" data-f="book.${esc(CHED)}.text" aria-label="Testo del capitolo" placeholder="Inizia a scrivere…">${esc(b.text||'')}</textarea><p class="mt"><button class="pbtn red" data-act="bdel" data-id="${esc(CHED)}" data-confirm>Elimina capitolo</button></p>`:'<p class="empty-hand">Scegli un capitolo<small>o creane uno nuovo a sinistra</small></p>'}</div></div></div>`}
/* ---------- view: Note, collegamento, cestino, backup ---------- */
function vNote(){const bin=[...Object.entries(S.trades).filter(([,x])=>x.del&&!x.merged).map(([id,x])=>({c:'trades',id,l:'Trade '+(x.sym||'')+' del '+(x.d?fShort(x.d):'?'),at:x.delAt})),...Object.entries(S.snaps).filter(([,x])=>x.del).map(([id,x])=>({c:'snaps',id,l:(x.kind==='saldo'?'Saldo':x.kind==='dep'?'Deposito':'Prelievo')+' '+(x.acct==='pers'?'personale':'Axi')+' del '+(x.d?fShort(x.d):'?'),at:x.delAt})),...Object.entries(S.book).filter(([,x])=>x.del).map(([id,x])=>({c:'book',id,l:'Capitolo “'+(x.title||'Senza titolo')+'”',at:x.delAt}))].sort((a,b)=>(b.at||0)-(a.at||0));
 const nt=(S.note&&S.note.text)||'';
 return `<div class="grid2e">${secCard()}<div class="stackv">${tokCard()}<div class="card"><span class="lbl">Storico e backup</span><h3 class="mt">Niente si perde</h3><p class="small muted">Ogni modifica è un salvataggio cifrato e datato nel repository. Il backup e l’Excel invece sono in chiaro: conservali in un posto sicuro.</p><div class="row mt"><button class="btn go" data-act="xlsx">Scarica Excel</button><button class="btn" data-act="exp">Backup completo (JSON)</button><button class="btn ghost" data-act="csv">Trade in CSV</button></div><label class="btn ghost filebtn mt">Importa un backup<input type="file" accept=".json,application/json" data-file="backup"></label></div>
 <div class="card"><span class="lbl">Cestino</span><h3 class="mt">${bin.length?bin.length+(bin.length===1?' voce eliminata':' voci eliminate'):'Vuoto'}</h3>${bin.length?bin.slice(0,40).map(x=>`<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><span class="small">${esc(x.l)}</span><button class="btn sm" data-act="restore" data-c="${esc(x.c)}" data-id="${esc(x.id)}">Ripristina</button></div>`).join(''):'<p class="small muted">Quello che elimini finisce qui e resta salvato nella cassaforte.</p>'}</div></div></div>
 <section class="note">${NOTE_EDIT?`<div class="row" style="justify-content:space-between"><h2 class="sec">Modifica le note</h2><button class="btn go" data-act="noteedit">Fine</button></div><p class="small muted">Titoli con #, elenchi con -, tabelle con |, grassetto con **testo**.</p><textarea class="noteta" data-f="note.text" rows="24" aria-label="Note">${esc(nt)}</textarea>`:`<div class="row" style="justify-content:flex-end"><button class="btn sm" data-act="noteedit">Modifica le note</button></div>${nt?QB.md(nt):'<h2 class="sec">Note e consigli</h2><p class="lead">Nessuna nota ancora: premi “Modifica le note” per scriverle.</p>'}`}</section>`}
function secCard(){const c=GH||{},hist=c.owner?`https://github.com/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/commits/${encodeURIComponent(c.branch||'main')}`:'';
 return `<div class="card" id="conn"><span class="lbl">Cassaforte e collegamento</span><h3 class="mt">${esc(c.owner||'')}/${esc(c.repo||'')}</h3><p class="small muted">${esc(STX[STK]?STX[STK]():'')}${ERRMSG?' · '+esc(ERRMSG):''}</p>
 <div class="row mt"><button class="btn" data-act="resync">Sincronizza ora</button><button class="btn" data-act="lock">Blocca ora</button>${hist?`<a class="btn ghost" href="${esc(hist)}" target="_blank" rel="noopener noreferrer">Cronologia</a>`:''}</div>
 <h4 class="mt">Sblocco di questo dispositivo</h4><div class="row mt">${DEV&&DEV.pk?'<span class="badge ok">Impronta attiva</span>':'<span class="badge">Impronta non attiva</span>'}${DEV&&DEV.pin?'<span class="badge ok">PIN attivo</span>':'<span class="badge">PIN non attivo</span>'}</div>
 <div class="row mt">${hasWebAuthn()?(DEV&&DEV.pk?'<button class="btn sm ghost" data-act="sec-pkoff" data-confirm>Disattiva impronta</button>':'<button class="btn sm go" data-act="sec-pk">Attiva impronta o Face ID</button>'):''}</div>
 <form data-form="sec-pin" class="mt"><div class="fg"><label class="f">${DEV&&DEV.pin?'Nuovo PIN':'Imposta un PIN'} (almeno 8 caratteri)<input type="password" id="sec-pin1" autocomplete="new-password" minlength="8"></label><label class="f">Ripeti<input type="password" id="sec-pin2" autocomplete="new-password" minlength="8"></label></div><button class="btn sm mt" type="submit">Salva PIN</button></form>
 <label class="f mt">Blocco automatico dopo (minuti, da 1 a 120)<input type="number" min="1" max="120" data-f="cfg.lockMin" data-num value="${esc(C().lockMin||10)}" style="max-width:8em"></label>
 <h4 class="mt">Codice di recupero</h4>${NEWCODE?`<p class="small">Nuovo codice: salvalo adesso, non verrà più mostrato. Da ora serve questo per aprire i dati su un nuovo dispositivo.</p><div class="code mt">${esc(NEWCODE)}</div><div class="row mt"><button class="btn sm" data-act="sec-codecopy">Copia</button><button class="btn sm" data-act="sec-codekit">Scarica il kit</button><button class="btn sm go" data-act="sec-codedone">L’ho salvato</button></div>`:`<p class="small muted">Se l’hai perso, creane uno nuovo finché questo dispositivo è sbloccato. Se temi che qualcuno l’abbia visto, un codice nuovo non basta: segui “Codice compromesso” nella guida alla sicurezza.</p><div class="row mt"><button class="btn sm ghost" data-act="sec-newcode" data-confirm>Crea un nuovo codice di recupero</button></div>`}
 <form data-form="sec-token" class="mt"><label class="f">Nuovo token, quando scade<input type="password" id="sec-token" autocomplete="off" placeholder="github_pat_…"></label><button class="btn sm mt" type="submit">Aggiorna token</button></form>
 <p class="mt"><button class="btn sm ghost" data-act="sec-wipe" data-confirm>Cancella i dati da questo dispositivo</button></p>
 <p class="small muted mt">Quaderno di bordo · versione ${VERSIONE}</p>
 <p class="stepnote">Il codice di recupero lo conservi solo tu: senza, se perdi tutti i dispositivi, i dati non si possono più aprire.</p></div>`}
function tradeRows(){const h=['data','ora','conto','strumento','direzione','origine','motivo fuori checklist','contesto','stato','entry','sl','tp','chiusura','lotti','rischio','esito','pnl','R','rr','checklist','emozione','errori','pregi','fonte','note'];return [h].concat(tlist().reverse().map(t=>[t.d,t.h,t.acct==='pers'?'Personale '+PCY():'Axi $',t.sym,t.dir,originLabel(t),t.motivo,t.ctx,t.stato==='skip'?'scartato':'eseguito',t.entry,t.sl,t.tp,t.close,t.size,t.risk,t.esito,t.pnl,t.R,t.rr,t.chkOk?'si':'no',t.emo,(t.err||[]).join(', '),(t.good||[]).join(', '),t.src||'manuale',t.note]))}
function dayRows(){const h=['data','giorno','schema','routine %','attività fatte','sonno','energia','umore','pregi','errori','pregio','errore','gestione','grazie','pagina','lettura e lingua','nota'];return [h].concat(Object.keys(S.days).sort().map(d=>{const D=S.days[d],q=D.q||{},it=itemsOf(d);return [d,GG[parse(d).getDay()],(C().routines[tplOf(d)]||{}).name,Math.round(rp(d)*100),it.filter(i=>D.r&&D.r[i.id]).map(i=>i.x).join(' | '),D.sleep,D.energy,D.mood,(D.good||[]).join(', '),(D.err||[]).join(', '),q.bene,q.err,q.gest,q.grazie,D.page,D.lingua,D.note]}))}
function contiRows(){const h=['data','conto','tipo','equity','allocation','edge score','trade portale','importo','nota'];return [h].concat(Object.values(S.snaps).filter(s=>!s.del).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0).map(s=>[s.d,s.acct==='pers'?'Personale '+PCY():'Axi $',s.kind==='saldo'?'saldo':s.kind==='dep'?'deposito':'prelievo',s.eq,s.alloc,s.edge,s.n,s.amt,s.note]))}
const toCSV=QB.csv;
function download(name,data,mime){try{const u=URL.createObjectURL(new Blob([data],{type:mime})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},2000)}catch(e){toast('Download non riuscito')}}
function exportXLSX(){try{const clean=r=>r.map(row=>row.map(v=>v==null?'':v));
 const bytes=QB.xlsx([{name:'Trade',rows:clean(tradeRows())},{name:'Giornate',rows:clean(dayRows())},{name:'Conti',rows:clean(contiRows())},{name:'Checklist',rows:clean([['checklist','punto','tipo']].concat(...C().checklists.map(c=>c.items.map(i=>[c.name,i.x,i.g==='req'?'obbligatorio':i.g==='or'?'alternativo':'facoltativo']))))}]);
 download('quaderno-di-bordo-'+today()+'.xlsx',bytes,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');toast('Excel pronto: è in chiaro, conservalo con cura')}catch(e){console.error(e);toast('Non sono riuscito a creare l’Excel')}}
function importBackup(txt){let o;try{o=typeof txt==='string'?QB.parseJSON(txt):txt}catch(e){toast('File non valido');return false}if(!o||typeof o!=='object'){toast('File non valido');return false}
 if(o.cfg&&typeof o.cfg==='object'){S.cfg=mergeCfg(Object.assign({},o.cfg,{upd:Date.now()}));mark('dati/config.enc')}
 if(o.note){const tx=typeof o.note==='string'?o.note:o.note.text;if(tx){S.note={text:String(tx),upd:Date.now()};mark('dati/note.enc')}}
 for(const k of ['days','trades','snaps','book','coach'])if(o[k]&&typeof o[k]==='object')for(const [id,r] of Object.entries(o[k])){if(!r||typeof r!=='object')continue;const l=S[k][id];if(!l||(r.upd||0)>=(l.upd||0))S[k][id]=r}
 markAll();cacheStore();schedule(500);toast('Dati importati');render();return true}
/* ---------- mentore: copia per Claude ---------- */
function claudeText(P){const ck=C().checklists.map(c=>c.name).join('; ');return 'Sei il mio mentore personale di trading e abitudini. '+(C().profile||'')+(ck?' Le mie strategie a checklist: '+ck+'.':'')+' Voglio migliorare con costanza capendo errori, pregi e gestione.\nQui sotto ci sono i miei dati degli ultimi '+P+' giorni: routine, diario e trade (R = multipli del rischio).\nUsa solo questi dati e cita numeri concreti; niente previsioni di mercato né consigli di investimento; tono diretto e caldo, frasi brevi, in italiano. Se i dati sono pochi, dillo e indica cosa registrare.\nRispondi SOLO con un oggetto JSON con queste chiavi: {"sintesi":"2-3 frasi","pregi":["massimo 3"],"errori":["massimo 3: cosa succede e quanto costa"],"gestione":["massimo 3 osservazioni su rischio, regole e routine"],"esperimento":"una sola regola concreta e misurabile per i prossimi 7 giorni, massimo 14 parole","domanda":"una domanda da scrivermi nel diario stasera"}\nDATI:\n'+JSON.stringify(coachData(P))}
async function copyClaude(){const P=AF.per==='all'?30:+AF.per,txt=claudeText(P);try{await navigator.clipboard.writeText(txt);toast('Copiato: incollalo in una chat con Claude')}catch(e){const b=$('#co-out');if(b){b.hidden=false;b.value=txt;b.select();toast('Copia il testo dal riquadro')}}}
function pasteClaude(){const el=$('#co-paste'),t=el&&el.value.trim();if(!t){toast('Incolla prima la risposta di Claude');return}const out=pj(t)||{sintesi:t};const id=uid();S.coach[id]={d:today(),per:AF.per==='all'?30:+AF.per,out,ts:Date.now()};save('coach/'+id,()=>S.coach[id]);CO.sel=id;toast('Analisi salvata');render()}
function coachCard(){const list=Object.entries(S.coach).filter(([,x])=>!x.del).sort((a,b)=>(b[1].ts||0)-(a[1].ts||0)),sel=CO.sel&&S.coach[CO.sel]?CO.sel:(list[0]&&list[0][0]),c=sel&&S.coach[sel],o=(c&&c.out)||{},P=AF.per==='all'?30:+AF.per;
 return `<div class="card coach mt"><span class="lbl">Il mentore</span><h3 class="mt">Fai leggere a Claude i tuoi ultimi ${P} giorni</h3><p class="small muted">Funziona con qualsiasi account Claude: copi i dati, li incolli in una chat, poi incolli qui la risposta e resta nel tuo storico. Attenzione: il testo copiato è in chiaro, incollalo solo in una chat di cui ti fidi.</p>
 <div class="row mt"><button class="btn go" data-act="cpclaude">Copia per Claude</button><a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener noreferrer">Apri Claude</a></div><textarea id="co-out" rows="3" hidden readonly aria-label="Testo da copiare"></textarea>
 <label class="f mt">Risposta di Claude<textarea id="co-paste" rows="3" placeholder="Incolla qui la risposta"></textarea></label><button class="btn sm mt" data-act="copaste">Salva l’analisi</button>
 ${c?`<p class="small muted mt">Analisi del ${fLong(c.d)} su ${esc(c.per)} giorni</p><p>${esc(o.sintesi||'')}</p><div class="grid3">${blk('Pregi',o.pregi)}${blk('Errori',o.errori)}${blk('Gestione',o.gestione)}</div>
 ${o.esperimento?`<h4>Esperimento per 7 giorni</h4><p class="exp">${esc(o.esperimento)}</p><button class="btn sm" data-act="corule" data-id="${esc(sel)}">Usala come regola della settimana</button>`:''}
 ${o.domanda?`<h4>Domanda per il diario</h4><p>${esc(o.domanda)}</p><button class="btn sm" data-act="coask" data-id="${esc(sel)}">Scrivila nel diario di oggi</button>`:''}
 ${list.length>1?`<details class="mt"><summary class="small">Analisi precedenti (${list.length-1})</summary><div class="row mt">${list.slice(0,12).map(([id,x])=>`<button class="chip" data-act="cosel" data-id="${esc(id)}" aria-pressed="${id===sel}">${fShort(x.d)}</button>`).join('')}</div></details>`:''}`:''}</div>`}
// conti MT5 visti finora (da trade e saldi importati) con il conto del quaderno a cui sono abbinati
const snapLogin=(id,s)=>s.login||((id.match(/^mt5-(\w+)-\d{4}-\d{2}-\d{2}$/)||[])[1])||'';
function mt5Logins(){const m=new Map();const put=(l,a,ts)=>{if(!l||!QB.safeKey(l))return;const p=m.get(l);if(!p||(ts||0)>=p.ts)m.set(l,{a,ts:ts||0})};
 liveT().forEach(t=>{if(t.src==='mt5')put(t.login,t.acct,t.ts)});Object.entries(S.snaps).forEach(([id,s])=>{if(s.src==='mt5'&&!s.del)put(snapLogin(id,s),s.acct,s.ts)});Object.keys(C().mt5.map||{}).forEach(l=>{if(!m.has(l))put(l,'',0)});
 return [...m].sort().map(([l,x])=>({l,a:okAcct((C().mt5.map||{})[l])||okAcct(x.a)||'axi'}))}
function mt5Card(){const L=mt5Logins(),from=C().mt5.from||'';
 return `<div class="card mt5 mt"><span class="lbl">MetaTrader 5</span><h3 class="mt">Un EA per ogni terminale, senza referral</h3><ol><li>In ogni MT5: Strumenti → Opzioni → Expert Advisors → spunta “Consenti WebRequest per gli URL elencati” e aggiungi <span class="mono">https://api.github.com</span>.</li><li>Copia <b>QuadernoExport.mq5</b> in File → Apri cartella dati → MQL5 → Experts di ogni terminale, compilalo (F7) e trascinalo su un grafico.</li><li>Negli Input: proprietario (il tuo account GitHub), repository dati, token MT5, <b>ContoQuaderno</b> (<span class="mono">axi</span> sul terminale Axi, <span class="mono">pers</span> su quello del conto personale) e <b>DaData</b> (il giorno da cui contare). Non apre trade: quando ne chiudi uno, e ogni ora per l’equity, invia lo storico al repository dati e il quaderno lo importa e lo cifra da solo.</li></ol>
 <div class="fg mt"><label class="f">Conta i trade MT5 chiusi dal<input type="date" data-f="cfg.mt5.from" value="${esc(from)}"></label></div><p class="stepnote">${from?`I trade chiusi prima del ${esc(fLong(from))} non vengono importati: analisi e metriche partono da lì.`:'Vuoto: si importano tutti i trade che l’EA invia (al massimo 90 giorni).'}</p>
 <div class="fg mt"><label class="f">Ore da aggiungere · Axi<input inputmode="decimal" data-f="cfg.mt5.tzAcct.axi" data-num value="${esc((C().mt5.tzAcct||{}).axi??'')}" placeholder="0"></label><label class="f">Ore da aggiungere · Personale<input inputmode="decimal" data-f="cfg.mt5.tzAcct.pers" data-num value="${esc((C().mt5.tzAcct||{}).pers??'')}" placeholder="0"></label></div><p class="stepnote">Gli orari arrivano nell’ora del server del broker. Se il broker è un’ora avanti rispetto all’Italia scrivi −1. Vale per i trade importati da quel momento.</p>
 ${from?`<p><button class="btn sm ghost" data-act="mt5purge" data-confirm>Sposta nel Cestino trade e saldi MT5 precedenti al ${esc(fShort(from))}</button></p>`:''}
 <div class="row mt"><label class="btn filebtn">Importa un file CSV a mano<input type="file" accept=".csv,text/csv,text/plain" data-file="mt5"></label>${connected()?'<button class="btn" data-act="resync">Controlla adesso</button>':''}</div>
 <p class="small muted mt">${esc(SYNC.msg||'Nessuna importazione ancora.')}${SYNC.last?' · ultima alle '+new Date(SYNC.last).toTimeString().slice(0,5):''}</p>
 ${L.length?`<p class="plab" style="margin-top:14px">Abbinamento dei conti</p><div class="fg">${L.map(x=>`<label class="f">Conto MT5 n° ${esc(x.l)}<select data-f="cfg.mt5.map.${esc(x.l)}">${['axi','pers'].map(a=>`<option value="${a}"${x.a===a?' selected':''}>${a==='axi'?'Axi Select ($)':'Personale ('+PCY()+')'}</option>`).join('')}</select></label>`).join('')}</div>`:''}</div>`}

/* ---------- actions ---------- */
function go(v){if(location.hash==='#'+v)onHash();else location.hash='#'+v}
const scrollTop=()=>window.scrollTo({top:0,behavior:'smooth'});
function remap(login,acct){if(!okAcct(acct))return;for(const [id,t] of Object.entries(S.trades)){if(t.src==='mt5'&&t.login===login&&t.acct!==acct){t.acct=acct;save('trades/'+id,()=>S.trades[id])}}
 for(const [id,s] of Object.entries(S.snaps)){if(s.src==='mt5'&&snapLogin(id,s)===login&&s.acct!==acct){s.acct=acct;save('snaps/'+id,()=>S.snaps[id])}}}
// sposta nel Cestino (si possono ripristinare) trade e saldi MT5 precedenti alla data scelta
function mt5Purge(){const from=C().mt5.from;if(!from)return;let n=0;
 for(const [id,t] of Object.entries(S.trades))if(t.src==='mt5'&&!t.del&&(t.dc||t.d)<from){remove('trades/'+id);n++}
 for(const [id,s] of Object.entries(S.snaps))if(s.src==='mt5'&&!s.del&&s.d<from){remove('snaps/'+id);n++}
 toast(n?n+(n===1?' voce spostata':' voci spostate')+' nel Cestino (Note → Cestino per ripristinarle)':'Niente da spostare: nessun dato MT5 precedente');render()}
const opsOf=c=>clone((S.days[CUR]&&S.days[CUR].ops&&S.days[CUR].ops[c])||{});
const ACT={
 dprev:()=>{CUR=addD(CUR,-1);render()},dnext:()=>{CUR=addD(CUR,1);render()},dtoday:()=>{CUR=today();render()},
 goday:b=>{CUR=b.dataset.d;go('oggi')},
 rt:b=>{const D=day(CUR),i=b.dataset.i;D.r=D.r||{};if(D.r[i])delete D.r[i];else D.r[i]=CUR===today()?hm():true;saveDay(CUR);render()},
 scale:b=>{const D=day(CUR),k=b.dataset.k,v=+b.dataset.v;D[k]=D[k]===v?null:v;saveDay(CUR);render()},
 dchip:b=>{const D=day(CUR),k=b.dataset.k,t=b.dataset.t,a=D[k]||(D[k]=[]),i=a.indexOf(t);if(i>=0)a.splice(i,1);else a.push(t);saveDay(CUR);render()},
 wkopen:()=>{const D=day(CUR);D.wk=D.wk||{};saveDay(CUR);render()},
 userule:()=>{const D=S.days[CUR],r=D&&D.wk&&D.wk.rule;if(!r||!r.trim()){toast('Scrivi prima la regola');return}S.cfg.rule=r.trim();saveCfg();toast('Regola della settimana aggiornata')},
 ck:b=>{const D=day(CUR),c=b.dataset.c,i=b.dataset.i;D.ops=D.ops||{};const o=D.ops[c]||(D.ops[c]={});if(o[i])delete o[i];else o[i]=CUR===today()?hm():true;saveDay(CUR);render()},
 ckreset:b=>{const D=day(CUR);if(D.ops)delete D.ops[b.dataset.c];saveDay(CUR);render()},
 cktrade:b=>{const c=b.dataset.c,tk=opsOf(c);TF=newTF({strat:c,chk:tk,chkOk:!!ckValid(ckById(c),tk),fromCk:c,d:CUR,h:CUR===today()?hm():''});FORM=true;go('registro')},
 ckskip:b=>{const c=b.dataset.c,tk=opsOf(c),id=uid();S.trades[id]={d:CUR,h:CUR===today()?hm():'',acct:'axi',sym:'',dir:'buy',strat:c,chk:tk,chkOk:!!ckValid(ckById(c),tk),stato:'skip',esito:'',R:null,pnl:null,err:[],good:[],emo:'',note:'',ts:Date.now()};save('trades/'+id,()=>S.trades[id]);const D=day(CUR);if(D.ops&&D.ops[c]){delete D.ops[c];saveDay(CUR)}toast('Setup scartato registrato: bravo a non forzare');render()},
 etab:b=>{ET=b.dataset.k;render()},
 radd:b=>{S.cfg.routines[b.dataset.k].items.push({id:'i'+uid(),t:'',x:'Nuova attività'});saveCfg();render()},
 rdel:b=>{S.cfg.routines[b.dataset.k].items.splice(+b.dataset.i,1);saveCfg();render()},
 rmv:b=>{const a=S.cfg.routines[b.dataset.k].items,i=+b.dataset.i,j=i+(+b.dataset.d);if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];saveCfg();render()},
 cadd:b=>{S.cfg.checklists[+b.dataset.ci].items.push({id:'k'+uid(),x:'Nuovo punto',g:'req'});saveCfg();render()},
 cdel:b=>{S.cfg.checklists[+b.dataset.ci].items.splice(+b.dataset.i,1);saveCfg();render()},
 cnew:()=>{const ids=S.cfg.checklists.map(c=>c.id);let L='Z';for(const ch of 'DEFGHIJKLMNOPQRSTUVWXYZ'){if(!ids.includes(ch)){L=ch;break}}S.cfg.checklists.push({id:L,name:L+' · Nuova strategia',tf:'',rr:'',note:'',items:[]});OPEN.ckedit=true;saveCfg();render()},
 cdelck:b=>{S.cfg.checklists.splice(+b.dataset.ci,1);saveCfg();render()},
 tnew:()=>{TF=newTF();FORM=true;render();scrollTop()},
 tedit:b=>{const t=S.trades[b.dataset.id];if(!t)return;TF=Object.assign(newTF(),clone(t),{id:b.dataset.id});['entry','sl','tp','size','risk','pnl'].forEach(k=>{TF[k]=TF[k]==null?'':String(TF[k]).replace('.',',')});FORM=true;if(VIEW!=='registro')go('registro');else{render();scrollTop()}},
 tfset:b=>{TF[b.dataset.k]=b.dataset.v;if(b.dataset.k==='strat')attachTicks(TF);cacheStore();render()},
 bkdone:()=>bulkDone(),
 tfchip:b=>{const a=TF[b.dataset.k]||(TF[b.dataset.k]=[]),t=b.dataset.t,i=a.indexOf(t);if(i>=0)a.splice(i,1);else a.push(t);b.setAttribute('aria-pressed',String(i<0));cacheStore()},
 tfsave:()=>tfSave(),
 tfcancel:()=>{FORM=false;TF=null;cacheStore();render()},
 jfclear:()=>{jfClear();render()},
 dmv:b=>{const a=dashList(),i=a.indexOf(b.dataset.k),j=i+(+b.dataset.d);if(i<0||j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];S.cfg.dash=a;OPEN.dash=true;saveCfg();render()},
 doff:b=>{S.cfg.dash=dashList().filter(k=>k!==b.dataset.k);OPEN.dash=true;saveCfg();render()},
 don:b=>{const a=dashList();if(DASHN[b.dataset.k]&&!a.includes(b.dataset.k))a.push(b.dataset.k);S.cfg.dash=a;OPEN.dash=true;saveCfg();render()},
 mt5purge:()=>mt5Purge(),
 tfdel:()=>{if(TF&&TF.id)remove('trades/'+TF.id);FORM=false;TF=null;toast('Trade spostato nel Cestino');render()},
 jf:b=>{const k=b.dataset.k,v=b.dataset.v;JF[k]=(k!=='acct'&&JF[k]===v)?'all':v;render()},
 jmonth:b=>{JF.month=mAdd(JF.month,+b.dataset.v);render()},
 af:b=>{AF[b.dataset.k]=b.dataset.v;render()},
 cmonth:b=>{CM=mAdd(CM,+b.dataset.v);render()},
 cosel:b=>{CO.sel=b.dataset.id;render()},
 corule:b=>{const c=S.coach[b.dataset.id];if(c&&c.out&&c.out.esperimento){S.cfg.rule=String(c.out.esperimento);saveCfg();toast('Regola della settimana aggiornata');render()}},
 coask:b=>{const c=S.coach[b.dataset.id];if(!c||!c.out||!c.out.domanda)return;const t=today(),D=day(t);D.page=(D.page?D.page.replace(/\s*$/,'\n\n'):'')+'Domanda del mentore: '+String(c.out.domanda)+'\n';saveDay(t);CUR=t;DTAB='pag';go('diario')},
 sfkind:b=>{SF[b.dataset.a].kind=b.dataset.v;render()},
 snapsave:b=>snapSave(b.dataset.a),
 snapdel:b=>{remove('snaps/'+b.dataset.id);toast('Spostato nel Cestino');render()},
 ladd:()=>{const L=S.cfg.pers.ladder,l=L[L.length-1]||{b:200,risk:1,max:2};L.push({a:l.b,b:Math.round(l.b*1.3/5)*5,risk:l.risk,max:l.max});OPEN.ladder=true;saveCfg();render()},
 ldel:b=>{S.cfg.pers.ladder.splice(+b.dataset.i,1);saveCfg();render()},
 dtab:b=>{DTAB=b.dataset.k;render()},rsel:b=>{RSEL=b.dataset.k;render()},
 bnew:()=>{const id=uid();S.book[id]={title:'Senza titolo',text:'',ord:Date.now(),upd:Date.now()};save('book/'+id,()=>S.book[id]);CHED=id;DTAB='cap';render()},
 bopen:b=>{CHED=b.dataset.id;DTAB='cap';render()},
 bdel:b=>{remove('book/'+b.dataset.id);CHED=null;toast('Capitolo spostato nel Cestino');render()},
 exp:()=>download('quaderno-di-bordo-'+today()+'.json',JSON.stringify({app:'Quaderno di bordo',esportato:new Date().toISOString(),cfg:S.cfg,days:S.days,trades:S.trades,snaps:S.snaps,book:S.book,coach:S.coach},null,1),'application/json'),
 csv:()=>download('trade-'+today()+'.csv',toCSV(tradeRows()),'text/csv'),
 xlsx:()=>exportXLSX(),
 cpclaude:()=>copyClaude(),copaste:()=>pasteClaude(),
 restore:b=>{const c=b.dataset.c,id=b.dataset.id,o=S[c]&&S[c][id];if(!o)return;o.del=false;delete o.delAt;save(c+'/'+id,()=>o);toast('Ripristinato');render()},
 gosettings:()=>{go('note');setTimeout(()=>{const e=$('#conn');if(e)e.scrollIntoView({block:'start'})},60)},

 resync:()=>{clearTimeout(STT);sync()},
 gotodo:()=>{JF.res='todo';JF.month=today().slice(0,7);go('registro')},
 noteedit:()=>{NOTE_EDIT=!NOTE_EDIT;render()},
 lock:()=>lockNow(),
 'un-pk':async()=>{msg('un-msg','');try{DEK=await unwrapPasskey(DEV.pk);await afterUnlock()}catch(e){msg('un-msg',e&&e.name==='NotAllowedError'?'Sblocco annullato.':(e&&e.message)||'Sblocco non riuscito.')}},
 'su-copy':async()=>{try{await navigator.clipboard.writeText(SETUP.code);toast('Codice copiato: incollalo nel gestore password, poi svuota gli appunti (Win+V → Cancella tutto)')}catch(e){toast('Copia non riuscita: trascrivilo')}},
 'su-kit':()=>download('quaderno-kit-di-recupero.txt','Quaderno di bordo · kit di recupero\r\n\r\nCodice di recupero: '+SETUP.code+'\r\nRepository dati: '+SETUP.conn.owner+'/'+SETUP.conn.repo+' (ramo '+SETUP.conn.branch+')\r\nCreato il: '+fLong(today())+'\r\n\r\nServe per aprire i dati su un nuovo dispositivo o se perdi PIN e impronta.\r\nConservalo offline o nel gestore password. Chi ha questo codice e accesso al repository può leggere i dati.\r\n','text/plain'),
 'su-skip':()=>{SETUP.step='device';render()},
 'su-pk':async()=>{msg('su-msg','');try{SETUP.pk=await wrapPasskey(SETUP.dek);render()}catch(e){msg('su-msg',e&&e.name==='NotAllowedError'?'Operazione annullata.':(e&&e.message)||String(e))}},
 'su-done':async()=>{const s=SETUP;if(!s||(!s.pk&&!s.pin))return;DEV={v:2,owner:s.conn.owner,repo:s.conn.repo,branch:s.conn.branch,rec:s.rec,pk:s.pk||null,pin:s.pin||null,fails:0,creato:new Date().toISOString()};saveDev();DEK=s.dek;GH=s.conn;const seed=s.seed;SETUP=null;
  SH={};HEAD='';await cacheStoreNow();await afterUnlock();if(seed)importBackup(seed);toast('Cassaforte aperta')},
 'sec-pk':async()=>{try{DEV.pk=await wrapPasskey(DEK);saveDev();toast('Impronta attiva');render()}catch(e){toast(e&&e.name==='NotAllowedError'?'Operazione annullata':(e&&e.message)||'Impronta non disponibile')}},
 'sec-pkoff':()=>{if(!DEV.pin){toast('Prima imposta un PIN, così non resti chiuso fuori');return}DEV.pk=null;saveDev();render()},
 'sec-newcode':async()=>{if(!connected()||!navigator.onLine){toast('Serve la connessione al repository dei dati');return}
  const code=QB.recoveryCode(),rec=await QB.wrapWithSecret(DEK,code,'chiave-dati/recupero');
  try{const cur=await gh('GET','/contents/'+KEYFILE+'?ref='+encodeURIComponent(GH.branch||'main'));const kf=QB.parseJSON(b64dec(cur.content));kf.recupero=rec;kf.prova=await QB.keyProof(DEK,rec);kf.aggiornata=new Date().toISOString();
   await gh('PUT','/contents/'+KEYFILE,{message:'Nuovo codice di recupero',content:b64enc(JSON.stringify(kf,null,1)+'\n'),branch:GH.branch||'main',sha:cur.sha})}catch(e){toast('Non riesco ad aggiornare la chiave: '+(e.message||e));return}
  DEV.rec=rec;saveDev();NEWCODE=code;render();sync()},
 'sec-codecopy':async()=>{try{await navigator.clipboard.writeText(NEWCODE);toast('Codice copiato: incollalo nel gestore password, poi svuota gli appunti (Win+V → Cancella tutto)')}catch(e){toast('Copia non riuscita: trascrivilo')}},
 'sec-codekit':()=>download('quaderno-kit-di-recupero.txt','Quaderno di bordo · kit di recupero\r\n\r\nCodice di recupero: '+NEWCODE+'\r\nRepository dati: '+GH.owner+'/'+GH.repo+' (ramo '+(GH.branch||'main')+')\r\nCreato il: '+fLong(today())+'\r\n\r\nSostituisce i codici precedenti per i nuovi dispositivi.\r\nServe per aprire i dati su un nuovo dispositivo o se perdi PIN e impronta.\r\nConservalo offline o nel gestore password. Chi ha questo codice e accesso al repository può leggere i dati.\r\n','text/plain'),
 'sec-codedone':()=>{NEWCODE='';render()},
 'sec-wipe':async()=>{await flushAll();await wipeDevice()}
};
function setP(o,p,v){const ks=p.split('.');if(!ks.every(QB.safeKey))return;let x=o;for(let i=0;i<ks.length-1;i++){const k=ks[i];if(typeof x[k]!=='object'||x[k]===null)x[k]={};x=x[k]}x[ks[ks.length-1]]=v}
function apply(f,v,delay){const i=f.indexOf('.'),root=f.slice(0,i),p=f.slice(i+1);
 if(root==='day'){const d=CUR;setP(day(d),p,v);saveDay(d,delay)}
 else if(root==='cfg'){setP(S.cfg,p,v);saveCfg(delay);if(p.startsWith('mt5.map.'))remap(p.slice(8),v)}
 else if(root==='note'){setP(S.note,p,v);save('note/main',()=>S.note,delay)}
 else if(root==='book'){const j=p.indexOf('.'),id=p.slice(0,j),k=p.slice(j+1),b=S.book[id];if(b){b[k]=v;b.upd=Date.now();save('book/'+id,()=>S.book[id],delay)}}}
function onField(el,type){const tag=el.tagName,kind=el.type,typed=tag==='TEXTAREA'||(tag==='INPUT'&&!['checkbox','radio','date','time','file'].includes(kind));
 if(type==='input'&&!typed)return;if(type==='change'&&typed){if(el.hasAttribute('data-rr'))soft();return}
 let v=kind==='checkbox'?el.checked:el.value;if(el.hasAttribute('data-num'))v=num(v);apply(el.dataset.f,v,typed?800:0);if(!typed)render()}
function onTF(el,type){if(!TF)return;const k=el.dataset.tf;TF[k]=el.type==='checkbox'?el.checked:el.value;cacheStore();if(type==='change'&&el.hasAttribute('data-rr')){render();return}updCalc()}

/* ---------- charts ---------- */
function nice(a,b,n){const sp=b-a;if(!(sp>0))return[a];const raw=sp/n,mg=Math.pow(10,Math.floor(Math.log10(raw))),st=[1,2,2.5,5,10].map(k=>k*mg).find(k=>sp/k<=n)||mg*10,out=[];for(let v=Math.ceil(a/st)*st;v<=b+st*1e-9;v+=st)out.push(Math.abs(v)<st*1e-9?0:+v.toPrecision(12));return out}
function lineChart(id,pts,o){const svg=document.getElementById(id);if(!svg)return;const box=svg.parentElement;
 const draw=()=>{const W=svg.clientWidth,H=svg.clientHeight;if(!W||!H)return;const old=box.querySelector('.chartempty');if(old)old.remove();
  if(!pts.length){svg.innerHTML='';const e=document.createElement('div');e.className='chartempty';e.textContent=o.empty||'In attesa del primo trade';box.appendChild(e);return}
  const sm=W<520,m={l:sm?50:66,r:sm?14:22,t:24,b:28},ys=pts.map(p=>p.y);if(o.target!=null)ys.push(o.target);if(o.zero)ys.push(0);
  let y0=Math.min(...ys),y1=Math.max(...ys);if(y0===y1){y0-=Math.abs(y0)*.05||1;y1+=Math.abs(y1)*.05||1}const pd=(y1-y0)*.12;y0-=pd;y1+=pd;
  const n=pts.length,X=i=>m.l+(n===1?(W-m.l-m.r)/2:i*(W-m.l-m.r)/(n-1)),Y=v=>m.t+(y1-v)*(H-m.t-m.b)/(y1-y0),tk=nice(y0,y1,sm?3:5),gid='ga'+id;
  let s=`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3ddc84" stop-opacity=".26"/><stop offset="1" stop-color="#3ddc84" stop-opacity="0"/></linearGradient></defs>`;
  s+=tk.map(v=>`<line class="gl" x1="${m.l}" x2="${W-m.r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text class="ax" x="${m.l-8}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end">${esc(o.fmt(v))}</text>`).join('');
  if(o.zero)s+=`<line class="zl" x1="${m.l}" x2="${W-m.r}" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}"/>`;
  if(o.target!=null)s+=`<line class="tg" x1="${m.l}" x2="${W-m.r}" y1="${Y(o.target).toFixed(1)}" y2="${Y(o.target).toFixed(1)}"/><text class="tgl" x="${m.l+6}" y="${(Y(o.target)-7).toFixed(1)}">${esc(o.tlab||'')}</text>`;
  const d=pts.map((p,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(p.y).toFixed(1)).join(''),base=Y(o.zero?0:y0);
  if(n>1)s+=`<path d="${d}L${X(n-1).toFixed(1)} ${base.toFixed(1)}L${X(0).toFixed(1)} ${base.toFixed(1)}Z" fill="url(#${gid})"/><path class="ln" d="${d}"/>`;
  s+=`<text class="ax" x="${X(0).toFixed(1)}" y="${H-6}" text-anchor="${n===1?'middle':'start'}">${esc(pts[0].xl)}</text>`;if(n>1)s+=`<text class="ax" x="${X(n-1).toFixed(1)}" y="${H-6}" text-anchor="end">${esc(pts[n-1].xl)}</text>`;
  const step=Math.max(1,Math.ceil(n/150));pts.forEach((p,i)=>{if(i%step&&i!==n-1)return;s+=`<circle class="hit" cx="${X(i).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="12"><title>${esc(p.tip)}</title></circle><circle class="pt" cx="${X(i).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${i===n-1?5:n>60?2:3}" pointer-events="none"/>`});
  const lp=pts[n-1];s+=`<text class="lv" x="${Math.max(m.l+40,X(n-1)-8).toFixed(1)}" y="${(Y(lp.y)-12).toFixed(1)}" text-anchor="end">${esc(o.fmt(lp.y))}</text>`;svg.innerHTML=s};
 const ro=new ResizeObserver(draw);ro.observe(svg);ROS.push(ro)}

/* ---------- render loop ---------- */
const VIEWS={oggi:vOggi,routine:vRoutine,opera:vOpera,registro:vRegistro,analisi:vAnalisi,conti:vConti,diario:vDiario,note:vNote};
function draw(){RQ=0;ROS.forEach(r=>r.disconnect());ROS=[];AFTER=[];let html;try{html=LOCKED?gate():tokBanner()+VIEWS[VIEW]()}catch(e){console.error(e);html=`<div class="empty">Questa sezione non si è aperta: ${esc(e.message)}</div>`}
 $('#view').innerHTML=html;AFTER.forEach(f=>{try{f()}catch(e){console.error(e)}});
 const dl=$('#syms');if(dl){const s=[...new Set(['XAUUSD','EURUSD','GBPUSD','USDJPY','NAS100','US30','GER40','BTCUSD'].concat(liveT().map(t=>t.sym).filter(Boolean)))];dl.innerHTML=s.map(x=>`<option value="${esc(x)}"></option>`).join('')}}
function render(){if(RQ)return;RQ=requestAnimationFrame(draw)}
function soft(){if(LOCKED)return;const a=document.activeElement;if(a&&a.matches&&a.matches('input,textarea,select')&&$('#view').contains(a)){PEND=true;return}render()}
function onHash(){const h=(location.hash||'').slice(1);VIEW=VIEWS[h]?h:'oggi';document.querySelectorAll('.tabrow a').forEach(a=>{if(a.dataset.v===VIEW)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});PEND=false;if(RQ){cancelAnimationFrame(RQ);RQ=0}draw();window.scrollTo(0,0);const a=$('.tabrow a[aria-current]');if(a&&a.scrollIntoView)a.scrollIntoView({block:'nearest',inline:'center'})}

/* ---------- boot ---------- */
function bind(){
 document.addEventListener('submit',e=>{const f=e.target.closest('form[data-form]');if(!f)return;e.preventDefault();const fn=FORMS[f.dataset.form];if(fn)busy(f,()=>fn(f));else if(f.dataset.form==='tform')tfSave()});
 ['pointerdown','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,()=>{ACTIVE=Date.now()},{passive:true}));
 setInterval(idleCheck,30000);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;if(b.hasAttribute('data-confirm')&&b.dataset.armed!=='1'){e.preventDefault();b.dataset.armed='1';b.dataset.lbl=b.textContent;b.textContent='Conferma';setTimeout(()=>{if(b.isConnected&&b.dataset.armed==='1'){b.dataset.armed='';b.textContent=b.dataset.lbl}},3500);return}const f=ACT[b.dataset.act];if(f){e.preventDefault();f(b,e)}});
 document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('[role=button][data-act]')){e.preventDefault();e.target.click()}});
 document.addEventListener('input',e=>{const el=e.target;if(!el.dataset)return;if(el.dataset.f)onField(el,'input');else if(el.dataset.tf)onTF(el,'input');else if(el.dataset.sf){const p=el.dataset.sf.split('.');SF[p[0]][p[1]]=el.value}else if(el.dataset.ne!=null){NEQ=el.value;updNeed()}});
 document.addEventListener('change',e=>{const el=e.target;if(!el.dataset)return;if(el.dataset.f)onField(el,'change');else if(el.dataset.tf)onTF(el,'change');else if(el.dataset.sf){const p=el.dataset.sf.split('.');SF[p[0]][p[1]]=el.value}else if(el.dataset.bk){BK[el.dataset.bk]=el.value;render()}else if(el.dataset.file)readFile(el)});
 document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.dataset&&d.dataset.open)OPEN[d.dataset.open]=d.open},true);
 document.addEventListener('focusout',()=>{if(PEND)setTimeout(()=>{const a=document.activeElement;if(!(a&&a.matches&&a.matches('input,textarea,select'))){PEND=false;render()}},60)});
 window.addEventListener('hashchange',onHash);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){HIDDEN=Date.now();flushAll()}else if(!LOCKED&&HIDDEN&&Date.now()-HIDDEN>Math.min(5*60000,lockMs()))lockNow()});
 window.addEventListener('pagehide',flushAll);
 let lw=window.innerWidth;window.addEventListener('resize',()=>{if(VIEW==='routine'&&(lw<560)!==(window.innerWidth<560)){lw=window.innerWidth;soft()}});
}
// mai dentro la pagina di un altro sito (clickjacking): la CSP in <meta> non può vietarlo, GitHub Pages nemmeno
function boot(){if(window.top!==window.self){document.body.classList.add('gated');const v=$('#view');if(v)v.textContent='Il quaderno si apre solo nella sua pagina, non dentro un altro sito.';return}bind();
 if('serviceWorker' in navigator&&window.isSecureContext&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
 LOCKED=true;draw();
 window.addEventListener('online',()=>sync());document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!LOCKED)sync()})}
boot();
}
