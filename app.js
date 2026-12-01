import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signInAnonymously, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, deleteDoc, updateDoc, addDoc, onSnapshot, collection, query, where, Timestamp, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const fb = initializeApp({
  apiKey: "AIzaSyDY0FqgN1x-oAqtCSVOm6svq9sYJbTj2-0",
  authDomain: "stepanuv-bikepark.firebaseapp.com",
  projectId: "stepanuv-bikepark",
  storageBucket: "stepanuv-bikepark.firebasestorage.app",
  messagingSenderId: "474996592739",
  appId: "1:474996592739:web:f7eba24477648e2b3de856"
});
const auth = getAuth(fb), db = getFirestore(fb);

const OB = window.OBSAH || {};
Object.defineProperty(OB,'ALL',{enumerable:false,get(){ const ks=Object.keys(OB); return {nazev:'Velký závod',slova:ks.flatMap(k=>OB[k].slova),vety:ks.flatMap(k=>OB[k].vety),chytaky:[]} }});
const EX = {
  servis:{n:'Servis',s:'Pexeso: najdi slovo a jeho význam',lv:'g'},
  pump:{n:'Pumptrack',s:'Rychle: i, nebo y?',lv:'g'},
  rozcesti:{n:'Rozcestí',s:'Vyjmenované, příbuzné, nebo jiné?',lv:'b'},
  trail:{n:'Jízda trailem',s:'Doplň i/y ve větě',lv:'r'},
  zavod:{n:'Závod',s:'15 otázek ze všeho – jeď na medaili',lv:'k'}
};
const TRAILS = [['B','Bukový trail'],['L','Lesní flow'],['M','Mlýnský sjezd'],['P','Pařezová lajna'],['S','Skalní stezka'],['V','Vrcholová lajna'],['Z','Zlatý drop']];
const FRAMES = [['f0','Červená','#e5484d',0],['f1','Modrá','#3b82f6',100],['f2','Limetková','#a3e635',150],['f3','Oranžová','#fb923c',200],['f4','Fialová','#a855f7',300],['f5','Zlatá','#facc15',500]];
const HELMS = [['h0','Bílá','#f5f5f5',0],['h1','Černá','#262626',80],['h2','Modrá','#2563eb',120],['h3','Neonová','#84cc16',180],['h4','Růžová','#ec4899',250],['h5','Zlatá','#facc15',400]];
const TRICKS = {3:'Whip!',5:'Tabletop!',7:'360!',10:'Backflip!',13:'Superman!'};

const $ = s => document.querySelector(s);
const app = $('#app');
const LS = { get:k=>{try{return localStorage.getItem('bp_'+k)}catch(e){return null}}, set:(k,v)=>{try{localStorage.setItem('bp_'+k,v)}catch(e){}}, del:k=>{try{localStorage.removeItem('bp_'+k)}catch(e){}} };
const dstr = d => d.toLocaleDateString('sv-SE');
const today = () => dstr(new Date());
const yday = () => dstr(new Date(Date.now()-864e5));
const shuf = a => { a=[...a]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]} return a };
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function fresh(){ return {pts:0,bank:0,earned:{date:'',min:0,done:{}},stats:{ex:{},words:{}},days:{},streak:{last:'',n:0},gar:{own:['f0','h0'],f:'f0',h:'h0'}} }
let S = fresh(), CFG = {thr:80,per:5,cap:30};
if(new URLSearchParams(location.search).get('app')==='1' && !LS.get('mode')) LS.set('mode','kid');
let MODE = LS.get('mode'), FAM = null, started = false, VIEW = '', R = null, T = 'B', msg = '';
let PEND = [], K = null, REQ = [], MEM = 0, PAIR = null, RW = {}, WELCOME = '', checking = false, hiddenAt = 0;

/* ---------- ukládání ---------- */
let saveT;
function save(){ LS.set('state', JSON.stringify(S)); clearTimeout(saveT); saveT = setTimeout(push, 2500) }
async function push(){ clearTimeout(saveT); if(!FAM) return; try{ await setDoc(doc(db,'families',FAM,'kid','state'), {...S, updated: serverTimestamp()}) }catch(e){ console.warn(e) } }
function dayCheck(){ const t=today(); if(S.earned.date!==t) S.earned={date:t,min:0,done:{}}; if(!S.days[t]) S.days[t]={sec:0,rounds:0} }

/* ---------- společné ---------- */
const col = (arr,id) => (arr.find(x=>x[0]===id)||arr[0])[2];
const tname = k => (OB[k]&&OB[k].nazev) || (TRAILS.find(t=>t[0]===k)||[k,k])[1];
function streakNow(st){ return st && st.n && (st.last===today()||st.last===yday()) ? st.n : 0 }
function chips(){
  if(MODE==='coach'){ $('#chips').innerHTML = `<span class="chip">Trenérská zóna</span>`; return }
  if(MODE!=='kid'||!FAM){ $('#chips').innerHTML=''; return }
  $('#chips').innerHTML = `<span class="chip">Body stylu <b>${S.pts}</b></span> <span class="chip">Minuty <b>${S.bank}</b></span> <span class="chip">Dní v řadě <b>${streakNow(S.streak)}</b></span>`;
}
function medal(b){ const t=CFG.thr; if(b>=100) return '<span class="medal m1">Zlato</span>'; if(b>=90&&b>=t) return '<span class="medal m2">Stříbro</span>'; if(b>=t) return '<span class="medal m3">Bronz</span>'; return '' }
const best = (t,ex,st=S) => ((st.stats.ex||{})[t+':'+ex]||{best:0}).best;
function unlocked(i){ const k=TRAILS[i][0]; if(!OB[k]) return false; return i===0 || best(TRAILS[i-1][0],'zavod')>=CFG.thr }
function show(view, html){ VIEW=view; app.innerHTML=html; window.scrollTo(0,0) }

function strip(p){
  const fr=col(FRAMES,S.gar.f), he=col(HELMS,S.gar.h);
  return `<div class="strip"><svg viewBox="0 0 400 120" role="img" aria-label="Jezdec na trati">
<g fill="#1d4a2c">${[28,92,150,236,296,356].map((x,i)=>`<path d="M${x} ${58+i%2*8}l15 38h-30z"/><path d="M${x} ${44+i%2*8}l11 28h-22z"/>`).join('')}</g>
<path d="M0 96H60Q95 96 110 74V96H170Q205 96 220 74V96H280Q315 96 330 74V96H400V120H0Z" fill="#b8692b"/>
<path d="M0 96H60Q95 96 110 74M110 96H170Q205 96 220 74M220 96H280Q315 96 330 74M330 96H400" stroke="#e8a86e" stroke-width="2" fill="none"/>
<g transform="translate(378 60)"><rect width="2" height="36" fill="#eee"/><path d="M2 0h16v10H2z" fill="#111"/><path d="M2 0h4v5H2zM10 0h4v5h-4zM6 5h4v5H6zM14 5h4v5h-4z" fill="#fff"/></g>
<g id="rider" style="transform:translate(${10+p*330}px,86px)"><g id="rb">
<circle r="9" fill="none" stroke="#111" stroke-width="3"/><circle cx="26" r="9" fill="none" stroke="#111" stroke-width="3"/>
<path d="M0 0L9-13L23-13L26 0M9-13L12 0L0 0M23-13L22-18L18-19" stroke="${fr}" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M9-15L15-8L12 0" stroke="#2b2b2b" stroke-width="3.5" fill="none" stroke-linecap="round"/>
<path d="M8-14L10-27L19-19" stroke="#2b2b2b" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="12" cy="-32" r="5" fill="#f1c7a0"/><path d="M6.5-33a5.5 5.5 0 0 1 11 0z" fill="${he}"/><path d="M17-34l4 1" stroke="${he}" stroke-width="2" stroke-linecap="round"/>
</g></g></svg><div class="trick" id="trick"></div></div>`;
}
function setRider(p){ const r=$('#rider'); if(r) r.style.transform=`translate(${10+p*330}px,86px)` }
function anim(c){ const b=$('#rb'); if(!b) return; b.classList.remove('jump','flip','wob'); void b.getBoundingClientRect(); b.classList.add(c) }
function trick(t){ const e=$('#trick'); if(!e) return; e.textContent=t; e.classList.remove('show'); void e.offsetWidth; e.classList.add('show') }

/* ---------- hra ---------- */
function reason(w){ return w.t==='v'?`${w.w} je vyjmenované slovo.`:w.t==='p'?`${w.w} je příbuzné se slovem ${w.r}.`:`${w.w} není vyjmenované ani příbuzné – píše se i.` }
const gw = w => { const k=w.m.indexOf('_'); return {kind:'gap',pre:w.m.slice(0,k),post:w.m.slice(k+1),c:w.w[k],why:reason(w),key:w.w} };
const gs = s => { const k=s.s.indexOf('_'); return {kind:'gap',sent:1,pre:s.s.slice(0,k),post:s.s.slice(k+1),c:s.c,why:s.why,key:s.why.split(' – ')[0]} };
function start(ex){
  const O=OB[T], W=O.slova, gapW=W.filter(w=>w.m&&w.m.split('_').length===2);
  let items=[];
  if(ex==='pump') items=shuf(gapW).slice(0,15).map(gw);
  if(ex==='trail') items=shuf(O.vety).slice(0,10).map(gs);
  if(ex==='zavod'){ const big=T==='ALL'; items=shuf([...shuf(gapW).slice(0,big?13:8).map(gw),...shuf(O.vety).slice(0,big?12:7).map(gs)]) }
  if(ex==='rozcesti'){ const by=t=>shuf(W.filter(w=>w.t===t)).slice(0,4); items=shuf([...by('v'),...by('p'),...by('j')]).map(w=>({...w,kind:'sort'})) }
  R={ex,items,i:0,ok:0,combo:0,start:Date.now(),wrong:[],lock:false};
  if(ex==='servis'){ const pick=shuf(W.filter(w=>w.t==='v'&&w.mean)).slice(0,6); R.pairs=pick.length; R.cards=shuf(pick.flatMap((w,k)=>[{id:k,txt:w.w,w:1},{id:k,txt:w.mean}])); R.open=[]; R.done=new Set(); R.miss=0 }
  show('game', `<h1>${EX[ex].n}</h1><p class="mut">${tname(T)} · ${EX[ex].s}</p>${strip(0)}<div id="qa"></div><div class="row"><button class="btn sec" data-act="${T==='ALL'?'home':'trail'}">Ukončit jízdu</button></div>`);
  ex==='servis' ? drawServis() : drawQ();
}
const total = () => R.ex==='servis' ? R.pairs : R.items.length;
function hit(ok,key,p){
  if(ok){ R.ok++; R.combo++; S.pts+=10+Math.min(R.combo,10); if(TRICKS[R.combo]){ trick(TRICKS[R.combo]); anim('flip') } else anim('jump') }
  else { R.combo=0; anim('wob'); if(key){ S.stats.words[key]=(S.stats.words[key]||0)+1; R.wrong.push(key) } }
  setRider(p); chips(); save();
}
const progHTML = i => `<div class="prog"><span>${i}/${total()}</span><div class="bar"><i style="width:${i/total()*100}%"></i></div><span>Série ${R.combo}</span></div>`;
function drawQ(){
  const it=R.items[R.i]; let h=progHTML(R.i);
  if(it.kind==='gap') h+=`<div class="q ${it.sent?'sent':''}" id="qq">${esc(it.pre)}<span class="gap">_</span>${esc(it.post)}</div><div class="choices"><button class="btn big" data-a="i">i / í</button><button class="btn big" data-a="y">y / ý</button></div>`;
  else h+=`<div class="q">${esc(it.w)}</div><div class="choices three"><button class="btn" data-a="v">Vyjmenované slovo</button><button class="btn" data-a="p">Příbuzné slovo</button><button class="btn" data-a="j">Jiné slovo (píše se i)</button></div>`;
  $('#qa').innerHTML = h + '<div id="fb"></div>';
}
function answer(a,btn){
  if(!R||R.lock) return; R.lock=true; const it=R.items[R.i]; let ok,right,txt;
  if(it.kind==='gap'){ right='yý'.includes(it.c)?'y':'i'; ok=a===right; $('#qq').innerHTML=`${esc(it.pre)}<b class="fill">${esc(it.c)}</b>${esc(it.post)}`; txt=it.why }
  else { right=it.t; ok=a===right; txt=reason(it) }
  document.querySelectorAll('[data-a]').forEach(b=>{ b.disabled=true; if(b.dataset.a===right) b.classList.add('right') });
  if(!ok) btn.classList.add('wrong');
  hit(ok, it.kind==='gap'?it.key:it.w, (R.i+1)/total());
  $('#fb').innerHTML = ok ? `<div class="fb ok">Čistý skok! ${esc(txt)}</div>` : `<div class="fb no">Zaváhání. ${esc(txt)}<br><button class="btn sec" data-act="next">Jedeme dál</button></div>`;
  if(ok) setTimeout(next, R.ex==='pump'?700:1300);
}
function next(){ if(!R||VIEW!=='game') return; R.i++; R.lock=false; if(R.i>=R.items.length) finish(); else drawQ() }
function drawServis(){
  $('#qa').innerHTML = progHTML(R.done.size/2) + `<div class="grid">${R.cards.map((c,i)=>{ const o=R.open.includes(i), d=R.done.has(i); return `<button class="card ${d?'done':o?'open':'back'} ${(o||d)&&c.w?'w':''}" data-card="${i}" aria-label="Karta ${i+1}">${o||d?esc(c.txt):esc(T)}</button>` }).join('')}</div><p class="note">Otáčej karty a hledej dvojice: vyjmenované slovo a jeho význam.</p>`;
}
function flipCard(i){
  if(!R||R.lock||R.open.includes(i)||R.done.has(i)) return;
  R.open.push(i); drawServis(); if(R.open.length<2) return;
  R.lock=true; const [a,b]=R.open.map(k=>R.cards[k]);
  if(a.id===b.id){ R.open.forEach(k=>R.done.add(k)); R.open=[]; hit(true,null,R.done.size/(R.pairs*2)); setTimeout(()=>{ R.lock=false; R.done.size===R.pairs*2?finish():drawServis() },500) }
  else { R.miss++; hit(false,null,R.done.size/(R.pairs*2)); setTimeout(()=>{ R.open=[]; R.lock=false; drawServis() },1100) }
}
function finish(){
  dayCheck(); const t=today(), ex=R.ex, key=T+':'+ex, sec=Math.round((Date.now()-R.start)/1000);
  const pct = ex==='servis' ? Math.max(0,100-Math.max(0,R.miss-4)*8) : Math.round(R.ok/R.items.length*100);
  const st=S.stats.ex[key]||{plays:0,best:0}; st.plays++; st.best=Math.max(st.best,pct); st.last=t; S.stats.ex[key]=st;
  S.days[t].sec+=sec; S.days[t].rounds++;
  if(S.streak.last!==t){ S.streak.n = S.streak.last===yday() ? S.streak.n+1 : 1; S.streak.last=t }
  let earned=0, capped=false;
  if(pct>=CFG.thr){ const base=S.earned.done[key]?Math.ceil(CFG.per/2):CFG.per; earned=Math.max(0,Math.min(base,CFG.cap-S.earned.min)); capped=earned<base; S.earned.min+=earned; S.earned.done[key]=1; S.bank+=earned; S.pts+=20 }
  LS.set('state', JSON.stringify(S)); push(); chips();
  const wr=[...new Set(R.wrong)];
  show('result', `<h1>${pct>=CFG.thr?'Čistá jízda!':'Ještě jedna jízda a dáš to!'}</h1>${strip(1)}
<div class="panel"><div class="big-res">${pct} %</div><p>${EX[ex].n} · ${Math.floor(sec/60)} min ${sec%60} s ${medal(pct)}</p>
<p>${earned?`Vydělal sis <b class="fill">${earned} min</b> na trailu.`:pct>=CFG.thr?'':`Na minuty potřebuješ aspoň ${CFG.thr} %.`}${capped?' Dnešní strop minut je vyčerpaný.':''}</p>
${wr.length?`<p class="small mut">Na tyhle si dej pozor: ${wr.map(esc).join(', ')}</p>`:''}</div>
<div class="row"><button class="btn" data-act="play" data-ex="${ex}">Jet znovu</button>${T==='ALL'?'<button class="btn sec" data-act="home">Mapa bikeparku</button>':'<button class="btn sec" data-act="trail">Zpět na trail</button>'}</div>`);
  R=null; if(pct>=CFG.thr) setTimeout(()=>{ anim('flip'); trick('Cíl!') },300);
}

/* ---------- obrazovky jezdce ---------- */
function home(){
  dayCheck(); const pend=PEND.reduce((a,r)=>a+(r.m||0),0);
  show('home', `<h1>Vyjmenovaná slova na kole</h1><p class="mut">Každá správná odpověď je skok. Série správných odpovědí je trik.</p>${strip(.12)}
<div class="panel reward"><div><div class="n">${S.bank} min</div><div class="mut small">vydělaných minut na trailu · dnes ${S.earned.min}/${CFG.cap}</div></div><button class="btn" data-act="claim" ${S.bank>=5?'':'disabled'}>Vybrat ${Math.floor(S.bank/5)*5||''} min</button></div>
${S.bank%5?`<p class="note">Vybírá se po 5 minutách. ${S.bank<5?`Do první pětky ti chybí ${5-S.bank} min.`:`${S.bank%5} min ti zůstane na příště.`}</p>`:''}
${msg}${pend?`<p class="note">Čeká na tátu: ${pend} min.</p>`:''}
<h2>Traily</h2><div class="list">${TRAILS.map((t,i)=>{ const u=unlocked(i); return `<button class="item" ${u?`data-act="trail" data-t="${t[0]}"`:'disabled'}><span class="dot lv-l">${t[0]}</span><span><span class="t">${esc(tname(t[0]))}</span><br><span class="s">${u?'Vyjmenovaná slova po '+t[0]:OB[t[0]]?'Odemkne se po závodu na předchozím trailu':'Zamčeno – brzy'}</span></span>${u?medal(best(t[0],'zavod')):''}</button>` }).join('')}
${(()=>{ const u=best('Z','zavod')>=CFG.thr; return `<button class="item" ${u?'data-act="bigrace"':'disabled'}><span class="dot lv-k"></span><span><span class="t">Velký závod</span><br><span class="s">${u?'25 otázek ze všech vyjmenovaných slov':'Odemkne se po závodu na Zlatém dropu'}</span></span>${u?medal(best('ALL','zavod')):''}</button>` })()}</div>
<div class="row"><button class="btn sec" data-act="garage">Garáž</button><button class="btn sec" data-act="gallery">Sbírka odměn</button></div>`);
  setTimeout(checkRewards,400);
  msg='';
}
function trail(){
  const allMed=['servis','pump','rozcesti','trail'].every(e=>best(T,e)>=CFG.thr);
  show('trail', `<h1>${esc(tname(T))}</h1><p class="mut">Vyjmenovaná slova po ${T}. Zelená je lehká, modrá střední, červená těžká a černá je závod.</p>
<div class="list"><button class="item" data-act="learn"><span class="dot lv-l">${T}</span><span><span class="t">Prohlídka trati</span><br><span class="s">Slova, jejich význam a rodina slov</span></span></button>
${Object.entries(EX).map(([k,e])=>{ const lock=k==='zavod'&&!allMed; return `<button class="item" ${lock?'disabled':`data-act="play" data-ex="${k}"`}><span class="dot lv-${e.lv}"></span><span><span class="t">${e.n}</span><br><span class="s">${lock?'Odemkne se po medailích ze 4 tratí':e.s}</span></span>${medal(best(T,k))}</button>` }).join('')}</div>
<div class="row"><button class="btn sec" data-act="home">Mapa bikeparku</button></div>`);
}
function learn(){
  const O=OB[T], V=O.slova.filter(w=>w.t==='v');
  show('learn', `<h1>Prohlídka trati ${T}</h1><p class="mut">Zapamatuj si je: ${V.map(w=>esc(w.w)).join(', ')}.</p>
<div class="wcards">${V.map(w=>`<div class="wc"><div class="w">${esc(w.w)}</div><div>${esc(w.mean||'')}</div>${w.fam?`<div class="fam">Rodina: ${esc(w.fam)}</div>`:''}</div>`).join('')}</div>
${(O.chytaky||[]).length?`<h2>Kořeny a kameny – pozor na chytáky</h2><div class="list">${O.chytaky.map(c=>`<div class="wc"><div class="w" style="font-size:20px">${esc(c[0])}</div><div>${esc(c[1])}</div></div>`).join('')}</div>`:''}
<div class="row"><button class="btn" data-act="trail">Na trať!</button></div>`);
}
function garage(note){
  const sw=(arr,slot)=>arr.map(x=>{ const own=S.gar.own.includes(x[0]), sel=S.gar[slot]===x[0]; return `<button class="swb ${sel?'sel':''}" data-act="buy" data-id="${x[0]}" data-slot="${slot}"><i style="background:${x[2]}"></i><span>${x[1]}<small>${sel?'Vybráno':own?'Máš':x[3]+' bodů'}</small></span></button>` }).join('');
  show('garage', `<h1>Garáž</h1><p class="mut">Za body stylu si vylepši kolo a helmu. Máš <b class="fill">${S.pts}</b> bodů.</p>${strip(.45)}
${note?`<div class="fb no">${note}</div>`:''}<h2>Rám kola</h2><div class="sw">${sw(FRAMES,'f')}</div><h2>Helma</h2><div class="sw">${sw(HELMS,'h')}</div>
<div class="row"><button class="btn sec" data-act="home">Mapa bikeparku</button></div>`);
}
function buy(id,slot){
  const arr=slot==='f'?FRAMES:HELMS, x=arr.find(a=>a[0]===id);
  if(S.gar.own.includes(id)) S.gar[slot]=id;
  else if(S.pts>=x[3]){ S.pts-=x[3]; S.gar.own.push(id); S.gar[slot]=id }
  else return garage(`Chybí ti ${x[3]-S.pts} bodů. Jeď další trať!`);
  save(); chips(); garage();
}
async function claim(){
  if(S.bank<5) return; const m=Math.floor(S.bank/5)*5;
  try{ await addDoc(collection(db,'families',FAM,'req'),{m,d:new Date().toISOString(),ok:false}) }
  catch(e){ msg=`<div class="fb no">Žádost se nepodařilo odeslat. Zkontroluj internet a zkus to znovu.</div>`; return home() }
  S.bank-=m; LS.set('state',JSON.stringify(S)); push(); chips();
  msg=`<div class="fb ok">Žádost poslána tátovi: ${m} min. Až je přidá ve Family Link, můžeš vyrazit.<br><button class="btn sec" data-act="share" data-m="${m}">Napsat tátovi</button></div>`;
  home();
}
async function share(m){
  const text=`Tati, vydělal jsem si v bikeparku ${m} minut. Přidáš mi je ve Family Link?`;
  const tel=String(CFG.tel||'').replace(/[^+\d]/g,'');
  if(tel){ location.href=`sms:${tel}?body=${encodeURIComponent(text)}`; return }
  try{ if(navigator.share){ await navigator.share({text}); return } }catch(e){ return }
  location.href='sms:?body='+encodeURIComponent(text);
}

/* ---------- start jezdce, párování ---------- */
function pairView(err){
  show('pair', `<h1>Spárování s tátou</h1><p class="mut">Táta ti ve své trenérské zóně vygeneruje šestimístný kód. Napiš ho sem.</p>
${err?`<div class="fb no">${esc(err)}</div>`:''}<form id="fpair" class="panel"><label for="pc">Kód od táty</label><input id="pc" class="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required><div class="row"><button class="btn">Spárovat</button><button type="button" class="btn sec" data-act="mode0">Zpět</button></div></form>`);
}
async function doPair(code){
  try{
    const p=await getDoc(doc(db,'pair',code));
    if(!p.exists()) return pairView('Tenhle kód neexistuje. Zkontroluj ho.');
    const d=p.data(); if(d.exp.toMillis()<Date.now()) return pairView('Kód už vypršel. Požádej tátu o nový.');
    await setDoc(doc(db,'families',d.fam,'members',auth.currentUser.uid),{code,joined:serverTimestamp()});
    FAM=d.fam; LS.set('fam',FAM); started=true; kidStart();
  }catch(e){ console.warn(e); pairView('Spárování se nepovedlo. Zkontroluj internet a kód.') }
}
async function kidStart(){
  app.innerHTML='<p>Načítám tvůj bikepark…</p>';
  const cached=safeImg(LS.get('welcome')); if(cached) splash(cached);
  getDoc(doc(db,'families',FAM,'config','welcome')).then(w=>{
    const img=w.exists()?safeImg(w.data().img):'';
    if(!img){ LS.del('welcome'); return }
    if(img!==cached){ LS.set('welcome',img); if(!cached) splash(img) }
  }).catch(()=>{});
  const loc=LS.get('state'); if(loc){ try{ S=Object.assign(fresh(),JSON.parse(loc)) }catch(e){} }
  try{
    const snap=await getDoc(doc(db,'families',FAM,'kid','state'));
    if(snap.exists()){ const d=snap.data(); delete d.updated; S=Object.assign(fresh(),d) }
  }catch(e){
    if(e.code==='permission-denied'){ LS.del('fam'); FAM=null; started=false; return pairView('Telefon už není spárovaný. Požádej tátu o nový kód.') }
  }
  onSnapshot(doc(db,'families',FAM,'config','settings'), s=>{ if(s.exists()) CFG=Object.assign({thr:80,per:5,cap:30},s.data()); if(VIEW==='home') home() }, ()=>{});
  onSnapshot(doc(db,'families',FAM,'kid','state'), s=>{
    const d=s.exists()?s.data():null; if(!d) return;
    if(((d.reset&&d.reset.n)||0) > ((S.reset&&S.reset.n)||0)){ delete d.updated; S=Object.assign(fresh(),d); LS.set('state',JSON.stringify(S)); dayCheck(); chips(); if(VIEW!=='game') home() }
  }, ()=>{});
  onSnapshot(query(collection(db,'families',FAM,'req'),where('ok','==',false)), q=>{ PEND=q.docs.map(d=>d.data()); if(VIEW==='home') home() }, ()=>{});
  dayCheck(); chips(); home();
}

/* ---------- trenérská zóna ---------- */
function coachLogin(err){
  show('login', `<h1>Trenérská zóna</h1><p class="mut">Přihlaste se Google účtem, pod kterým jste založil projekt ve Firebase.</p>
${err?`<div class="fb no">${esc(err)}</div>`:''}<div class="row"><button class="btn" data-act="google">Přihlásit přes Google</button><button class="btn sec" data-act="mode0">Zpět</button></div>`);
}
async function google(){
  const pr=new GoogleAuthProvider();
  try{ await signInWithPopup(auth,pr) }
  catch(e){ if(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment') return signInWithRedirect(auth,pr); if(e.code!=='auth/popup-closed-by-user') coachLogin('Přihlášení se nepovedlo: '+e.code) }
}
function coachStart(){
  FAM=auth.currentUser.uid; app.innerHTML='<p>Načítám trenérskou zónu…</p>';
  const re=()=>{ if(VIEW==='coach') coach() };
  onSnapshot(doc(db,'families',FAM,'kid','state'), s=>{ K=s.exists()?s.data():null; re() }, e=>coach('Chyba čtení dat: '+e.code));
  onSnapshot(doc(db,'families',FAM,'config','settings'), s=>{ if(s.exists()) CFG=Object.assign({thr:80,per:5,cap:30},s.data()); re() }, ()=>{});
  let first=true;
  onSnapshot(query(collection(db,'families',FAM,'req'),where('ok','==',false)), q=>{
    const before=new Set(REQ.map(r=>r.id));
    REQ=q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.d<b.d?-1:1);
    if(!first&&REQ.some(r=>!before.has(r.id))){ try{ navigator.vibrate&&navigator.vibrate([200,100,200]) }catch(e){} }
    first=false; document.title=REQ.length?`(${REQ.length}) Žádost o minuty – Bikepark`:'Štěpánův bikepark'; re();
  }, ()=>{});
  onSnapshot(collection(db,'families',FAM,'members'), q=>{ MEM=q.size; re() }, ()=>{});
  onSnapshot(collection(db,'families',FAM,'config'), q=>{ RW={}; WELCOME=''; q.docs.forEach(d=>{ if(d.id.startsWith('reward_')) RW[d.id.slice(7)]=d.data().img; if(d.id==='welcome') WELCOME=d.data().img }); re() }, ()=>{});
  coach();
}
const FL_PKG='com.google.android.apps.kids.familylink';
const FL_URL=/Android/i.test(navigator.userAgent)
  ? `intent://#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=${FL_PKG};S.browser_fallback_url=${encodeURIComponent('https://play.google.com/store/apps/details?id='+FL_PKG)};end`
  : 'https://families.google.com/families';
function coach(note){
  const k=K?Object.assign(fresh(),K):null, t=today();
  const d=k&&k.days[t]||{sec:0,rounds:0}, earnedToday=k&&k.earned.date===t?k.earned.min:0;
  const days=[...Array(7)].map((_,i)=>{ const key=dstr(new Date(Date.now()-(6-i)*864e5)); return [key.slice(8)+'.'+key.slice(5,7)+'.', Math.round((((k&&k.days[key])||{}).sec||0)/60)] });
  const mx=Math.max(1,...days.map(x=>x[1]));
  const words=k?Object.entries(k.stats.words).sort((a,b)=>b[1]-a[1]).slice(0,10):[];
  const trails=Object.keys(OB);
  show('coach', `<h1>Trenérská zóna</h1>${note?`<div class="fb ok">${esc(note)}</div>`:''}
<h2>Žádosti o odměnu</h2>${REQ.length?`<div class="list">${REQ.map(r=>`<div class="panel reward"><div><b class="fill">${esc(r.m)} min</b><div class="small mut">${esc(new Date(r.d).toLocaleString('cs-CZ'))}</div></div><div class="row" style="margin:0"><a class="btn" href="${FL_URL}" style="text-decoration:none;display:inline-flex;align-items:center">Otevřít Family Link</a><button class="btn sec" data-act="appr" data-id="${esc(r.id)}">Hotovo – přidáno</button></div></div>`).join('')}</div><p class="note">Ve Family Linku: Štěpán → Čas u obrazovky → Bonusový čas → nastavit minuty. Pak se vraťte sem a dejte „Hotovo – přidáno“.</p>`:'<p class="mut">Žádné čekající žádosti.</p>'}
<h2>Dnes</h2><div class="panel">${k?`<p>Trénink <b>${Math.round(d.sec/60)} min</b> · ${d.rounds} jízd · vydělal <b>${earnedToday}/${CFG.cap} min</b> · nevybráno ${k.bank} min · dní v řadě ${streakNow(k.streak)}</p>`:'<p class="mut">Štěpán zatím nejel.</p>'}</div>
<h2>Posledních 7 dní (minuty tréninku)</h2><div class="panel">${days.map(x=>`<div class="brow"><span>${x[0]}</span><div class="bar"><i style="width:${x[1]/mx*100}%"></i></div><span>${x[1]} min</span></div>`).join('')}</div>
${trails.map(tr=>`<h2>${esc(tname(tr))}</h2><div class="panel"><table><thead><tr><th>Cvičení</th><th class="n">Jízd</th><th class="n">Nejlepší</th><th></th></tr></thead><tbody>${Object.entries(EX).map(([e,x])=>{ const s=k&&k.stats.ex[tr+':'+e]||{plays:0,best:0}; return `<tr><td>${x.n}</td><td class="n">${s.plays}</td><td class="n">${s.plays?s.best+' %':'–'}</td><td class="n">${s.plays?`<button class="mini" data-act="rst" data-scope="ex" data-t="${tr}" data-ex="${e}">Vynulovat</button>`:''}</td></tr>` }).join('')}</tbody></table>${k&&Object.keys(k.stats.ex).some(x=>x.startsWith(tr+':'))?`<div class="row"><button class="btn sec" data-act="rst" data-scope="trail" data-t="${tr}">Vynulovat celý trail</button></div>`:''}</div>`).join('')}
${k&&k.stats.ex['ALL:zavod']?`<h2>Velký závod</h2><div class="panel"><p>${k.stats.ex['ALL:zavod'].plays} jízd · nejlepší ${k.stats.ex['ALL:zavod'].best} %</p></div>`:''}
<h2>Slova, ve kterých chybuje</h2><div class="panel">${words.length?`<table><tbody>${words.map(w=>`<tr><td>${esc(w[0])}</td><td class="n">${esc(w[1])}×</td></tr>`).join('')}</tbody></table>`:'<p class="mut">Zatím žádné chyby.</p>'}</div>
<h2>Pravidla odměn</h2><form id="fset" class="panel"><label for="s1">Minimální úspěšnost pro minuty (%)</label><input id="s1" type="number" min="50" max="100" value="${CFG.thr}">
<label for="s2">Minut za úspěšnou jízdu (opakování = polovina)</label><input id="s2" type="number" min="1" max="30" value="${CFG.per}">
<label for="s3">Denní strop minut</label><input id="s3" type="number" min="5" max="180" value="${CFG.cap}">
<label for="s5">Telefon pro zprávu „Napsat tátovi“</label><input id="s5" type="tel" placeholder="+420 …" value="${esc(CFG.tel||'')}"><div class="row"><button class="btn">Uložit pravidla</button></div></form>
<h2>Úvodní obrázek</h2><p class="mut small">Ukáže se Štěpánovi při každém otevření aplikace.</p><div class="panel" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">${WELCOME?`<img class="thumb" src="${safeImg(WELCOME)}" alt="">`:'<div class="thumb" style="background:var(--card2)"></div>'}<div style="flex:1;min-width:140px"><b>Při otevření aplikace</b><br><span class="small mut">${WELCOME?'Obrázek nahrán':'Bez obrázku'}</span></div><label class="btn sec" style="display:inline-flex;align-items:center">${WELCOME?'Změnit':'Nahrát'}<input type="file" accept="image/*" data-rw="welcome" hidden></label>${WELCOME?'<button class="btn sec" data-act="rwdel" data-t="welcome">Odebrat</button>':''}</div>
<h2>Odměny za traily</h2><p class="mut small">Obrázek se Štěpánovi ukáže, až na daném trailu dá závod. Ukládá se jen do vaší databáze, ne na GitHub.</p><div class="list">${[...TRAILS.map(t=>t[0]),'ALL'].map(t=>{ const im=RW[t]; return `<div class="panel" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">${im?`<img class="thumb" src="${safeImg(im)}" alt="">`:'<div class="thumb" style="background:var(--card2)"></div>'}<div style="flex:1;min-width:140px"><b>${esc(tname(t))}</b><br><span class="small mut">${im?'Obrázek nahrán':'Bez obrázku'}</span></div><label class="btn sec" style="display:inline-flex;align-items:center">${im?'Změnit':'Nahrát'}<input type="file" accept="image/*" data-rw="${t}" hidden></label>${im?`<button class="btn sec" data-act="rwdel" data-t="${t}">Odebrat</button>`:''}</div>` }).join('')}</div>
<h2>Štěpánův telefon</h2><div class="panel"><p>Spárovaná zařízení: <b>${MEM}</b></p>${PAIR?`<p>Kód pro Štěpánův telefon (platí 15 minut):</p><div class="pair">${PAIR}</div>`:''}<div class="row"><button class="btn sec" data-act="paircode">Vygenerovat párovací kód</button></div></div>
<div class="row">${k?'<button class="btn sec" data-act="rst" data-scope="all">Vynulovat úplně vše</button>':''}<button class="btn sec" data-act="logout">Odhlásit</button></div>`);
}
async function pairCode(){
  const code=String(Math.floor(100000+Math.random()*900000));
  try{ await setDoc(doc(db,'pair',code),{fam:FAM,exp:Timestamp.fromMillis(Date.now()+15*60000)}); PAIR=code; coach() }
  catch(e){ coach('Kód se nepodařilo vytvořit: '+e.code) }
}



async function doReset(scope,t,ex){
  const n=((K&&K.reset&&K.reset.n)||0)+1;
  let k=K?Object.assign(fresh(),JSON.parse(JSON.stringify(K))):fresh(); delete k.updated;
  if(scope==='all') k=fresh();
  else {
    const pre=t+':', keys=scope==='ex'?[pre+ex]:Object.keys(k.stats.ex).filter(x=>x.startsWith(pre));
    keys.forEach(x=>{ delete k.stats.ex[x]; delete k.earned.done[x] });
    if((scope==='trail'||ex==='zavod')&&k.seenRw) delete k.seenRw[t];
    if(scope==='trail'&&OB[t]){ const ws=new Set([...OB[t].slova.map(w=>w.w),...OB[t].vety.map(v=>v.why.split(' – ')[0])]); for(const w of Object.keys(k.stats.words)) if(ws.has(w)) delete k.stats.words[w] }
  }
  k.reset={n};
  try{ await setDoc(doc(db,'families',FAM,'kid','state'),{...k,updated:serverTimestamp()}); coach(scope==='all'?'Vše vynulováno. Štěpán začne úplně od začátku.':scope==='trail'?`${tname(t)} vynulován.`:`${EX[ex].n} na trailu ${tname(t)} vynulováno.`) }
  catch(e){ coach('Vynulování se nepovedlo: '+e.code) }
}

/* ---------- odměny (obrázky od táty) ---------- */
const rwId = t => t==='welcome' ? 'welcome' : 'reward_'+t;
function splash(img){
  const old=document.getElementById('splash'); if(old) old.remove();
  const d=document.createElement('div'); d.id='splash'; d.setAttribute('role','button'); d.setAttribute('aria-label','Pokračovat');
  d.innerHTML=`<img src="${img}" alt=""><div class="sp-t">Ahoj Štěpáne, jedeme!</div>`;
  const close=()=>{ d.classList.add('out'); setTimeout(()=>d.remove(),450) };
  d.addEventListener('click',close); document.body.appendChild(d); setTimeout(close,3500);
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){ hiddenAt=Date.now(); return }
  if(MODE==='kid'&&FAM&&hiddenAt&&Date.now()-hiddenAt>10*60000){ const c=safeImg(LS.get('welcome')); if(c) splash(c) }
});
const safeImg = v => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v||'') ? v : '';
async function getReward(t){ try{ const s=await getDoc(doc(db,'families',FAM,'config','reward_'+t)); return s.exists()?safeImg(s.data().img):'' }catch(e){ return '' } }
const doneTrails = () => [...TRAILS.map(t=>t[0]),'ALL'].filter(t=>best(t,'zavod')>=CFG.thr);
async function checkRewards(){
  if(checking||VIEW!=='home'||MODE!=='kid') return; checking=true;
  try{ for(const t of doneTrails()){ if((S.seenRw||{})[t]) continue; const img=await getReward(t); if(img&&VIEW==='home'){ S.seenRw=Object.assign({},S.seenRw,{[t]:1}); save(); showReward(t,img); break } } }
  finally{ checking=false }
}
function showReward(t,img){
  show('reward', `<h1>${esc(tname(t))} zvládnutý!</h1><p class="mut">Odměna od táty za čistou jízdu.</p><img class="rw" src="${img}" alt="Odměna za ${esc(tname(t))}"><div class="row"><button class="btn" data-act="home">Pokračovat</button><button class="btn sec" data-act="gallery">Sbírka odměn</button></div>`);
  setTimeout(()=>{ try{ navigator.vibrate&&navigator.vibrate([100,60,100,60,300]) }catch(e){} },200);
}
async function viewReward(t){ const img=await getReward(t); if(img) showReward(t,img) }
async function gallery(){
  show('gallery','<h1>Sbírka odměn</h1><p class="mut">Načítám…</p>');
  const ts=doneTrails(), imgs=await Promise.all(ts.map(getReward));
  const got=ts.map((t,i)=>[t,imgs[i]]).filter(x=>x[1]);
  if(VIEW!=='gallery') return;
  show('gallery', `<h1>Sbírka odměn</h1><p class="mut">Za každý zvládnutý trail tě tu čeká odměna od táty.</p>
${got.length?`<div class="gal">${got.map(([t,im])=>`<button class="galb" data-act="rwview" data-t="${t}"><img src="${im}" alt=""><span>${esc(tname(t))}</span></button>`).join('')}</div>`:'<div class="panel"><p>Zatím tu nic není. Dej závod na Bukovém trailu!</p></div>'}
<div class="row"><button class="btn sec" data-act="home">Mapa bikeparku</button></div>`);
}
function shrink(file){
  return new Promise(res=>{
    const url=URL.createObjectURL(file), im=new Image();
    im.onload=()=>{ const max=1200, k=Math.min(1,max/Math.max(im.width,im.height)), c=document.createElement('canvas');
      c.width=Math.round(im.width*k); c.height=Math.round(im.height*k); c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      let q=.85, d=c.toDataURL('image/jpeg',q); while(d.length>900000&&q>.35){ q-=.1; d=c.toDataURL('image/jpeg',q) }
      URL.revokeObjectURL(url); res(d.length<=900000?d:'') };
    im.onerror=()=>{ URL.revokeObjectURL(url); res('') };
    im.src=url;
  });
}
async function uploadReward(t,f){
  coach('Zpracovávám obrázek…'); const img=await shrink(f);
  if(!img) return coach('Obrázek se nepodařilo zpracovat. Zkuste jiný.');
  try{ await setDoc(doc(db,'families',FAM,'config',rwId(t)),{img,at:serverTimestamp()}); coach(t==='welcome'?'Úvodní obrázek uložen.':`Odměna pro ${tname(t)} uložena.`) }
  catch(e){ coach('Uložení se nepovedlo: '+e.code) }
}

/* ---------- výběr režimu a směrování ---------- */
function chooseView(){
  show('choose', `<h1>Vítej v bikeparku</h1>${strip(.12)}<p class="mut">Kdo bude aplikaci na tomhle telefonu používat?</p>
<div class="list"><button class="item" data-act="modekid"><span class="dot lv-l">Š</span><span><span class="t">Štěpán – jezdec</span><br><span class="s">Trénink vyjmenovaných slov</span></span></button>
<button class="item" data-act="modecoach"><span class="dot lv-k"></span><span><span class="t">Táta – trenér</span><br><span class="s">Přehled, odměny a nastavení</span></span></button></div>`);
}
function route(){
  const u=auth.currentUser; chips();
  if(MODE==='kid'){
    if(!u){ signInAnonymously(auth).catch(e=>pairView('Nepodařilo se připojit: '+e.code)); return }
    FAM=LS.get('fam'); if(!FAM) return pairView();
    if(!started){ started=true; kidStart() } return;
  }
  if(MODE==='coach'){
    if(!u||u.isAnonymous) return coachLogin();
    if(!started){ started=true; coachStart() } return;
  }
  chooseView();
}
onAuthStateChanged(auth, route);

document.addEventListener('click', e=>{
  const b=e.target.closest('[data-act],[data-a],[data-card]'); if(!b||b.disabled) return;
  if(b.dataset.a) return answer(b.dataset.a,b);
  if(b.dataset.card) return flipCard(+b.dataset.card);
  const a=b.dataset.act;
  if(a==='home'){ R=null; MODE==='coach'&&started?coach():MODE==='kid'&&FAM?home():route() }
  else if(a==='trail'){ R=null; if(b.dataset.t) T=b.dataset.t; trail() }
  else if(a==='learn') learn();
  else if(a==='bigrace'){ T='ALL'; start('zavod') }
  else if(a==='gallery') gallery();
  else if(a==='rwview') viewReward(b.dataset.t);
  else if(a==='rwdel') deleteDoc(doc(db,'families',FAM,'config',rwId(b.dataset.t))).then(()=>coach('Obrázek odebrán.')).catch(e=>coach('Nepovedlo se: '+e.code));
  else if(a==='play') start(b.dataset.ex);
  else if(a==='next') next();
  else if(a==='garage') garage();
  else if(a==='buy') buy(b.dataset.id,b.dataset.slot);
  else if(a==='claim') claim();
  else if(a==='share') share(b.dataset.m);
  else if(a==='modekid'){ MODE='kid'; LS.set('mode','kid'); route() }
  else if(a==='modecoach'){ MODE='coach'; LS.set('mode','coach'); route() }
  else if(a==='mode0'){ MODE=null; LS.del('mode'); route() }
  else if(a==='google') google();
  else if(a==='appr') updateDoc(doc(db,'families',FAM,'req',b.dataset.id),{ok:true,okAt:serverTimestamp()}).catch(e=>coach('Nepovedlo se: '+e.code));
  else if(a==='paircode') pairCode();
  else if(a==='rst'){ if(!b.dataset.ok){ b.dataset.ok='1'; b.textContent='Opravdu smazat?'; b.classList.add('warn'); return } doReset(b.dataset.scope,b.dataset.t,b.dataset.ex) }
  else if(a==='logout'){ signOut(auth); LS.del('mode'); MODE=null; started=false; FAM=null; location.reload() }
});
document.addEventListener('submit', e=>{
  e.preventDefault(); const f=e.target;
  if(f.id==='fpair'){ const v=$('#pc').value.trim(); if(/^\d{6}$/.test(v)) doPair(v); else pairView('Kód má 6 číslic.') }
  if(f.id==='fset'){
    const n=(id,lo,hi,d)=>{ const v=parseInt($(id).value,10); return isNaN(v)?d:Math.min(hi,Math.max(lo,v)) };
    const s={thr:n('#s1',50,100,80),per:n('#s2',1,30,5),cap:n('#s3',5,180,30),tel:$('#s5').value.replace(/[^+\d ]/g,'').slice(0,20)};
    setDoc(doc(db,'families',FAM,'config','settings'),s).then(()=>coach('Pravidla uložena.')).catch(err=>coach('Uložení se nepovedlo: '+err.code));
  }
});
document.addEventListener('change', e=>{ const t=e.target.dataset&&e.target.dataset.rw; if(t&&e.target.files[0]) uploadReward(t,e.target.files[0]) });
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
