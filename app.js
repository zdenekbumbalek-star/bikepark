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
const VER = '2026-12-02b';

/* ---------- obsah a motivy ---------- */
const OB = window.OBSAH || {};
const LETTERS = ['B','L','M','P','S','V','Z'];
const LV_EX = {servis:'g',pump:'g',rozcesti:'b',trail:'r',zavod:'k'};
const HARD = new Set(['příbytek','Přibyslav','přibyslavský','lýko','lýkový','pelyněk','vzlykot','lysina','nachomýtnout se','dmýchat','mýtit','mýtina','smýkat','smyk','chmýří','Litomyšl','pýr','pýřit se','zapýřit se','čepýřit se','zpytovat','pykat','kopytník','netopýří','sychravý','sychravo','syrovátka','syčivý','vyžle','výheň','cavyky','vyza','povykovat','Ruzyně','ruzyňský','nazývání','bystřina','dobytčí','nábytkový','bistro','bílek','zinek','zisk']);
const THEMES = {
  bike: {
    places:{B:'Bukový trail',L:'Lesní flow',M:'Mlýnský sjezd',P:'Pařezová lajna',S:'Skalní stezka',V:'Vrcholová lajna',Z:'Zlatý drop'}, big:'Velký závod',
    ex:{servis:['Servis','Pexeso: najdi slovo a jeho význam'],pump:['Pumptrack','Rychle: i, nebo y?'],rozcesti:['Rozcestí','Vyjmenované, příbuzné, nebo jiné?'],trail:['Jízda trailem','Doplň i/y ve větě'],zavod:['Závod','Otázky ze všeho – jeď na medaili']},
    h1:'Vyjmenovaná slova na kole', tag:'Každá správná odpověď je skok. Série správných odpovědí je trik.',
    ok:'Čistý skok!', no:'Zaváhání.', next:'Jedeme dál', win:'Čistá jízda!', lose:'Ještě jedna jízda a dáš to!', unit:'na trailu',
    map:'Mapa bikeparku', places_h:'Traily', garage:'Garáž', g1:'Rám kola', g2:'Helma', gsub:'Za body stylu si vylepši kolo a helmu.', pts:'Body stylu',
    stop:'Ukončit jízdu', again:'Jet znovu', back:'Zpět na trail', go:'Na trať!', learn:'Prohlídka trati', traps:'Kořeny a kameny – pozor na chytáky',
    lvl:'Zelená je lehká, modrá střední, červená těžká a černá je závod.', locked:'Odemkne se po závodu na předchozím trailu', zlock:'Odemkne se po medailích ze 4 tratí',
    tricks:{3:'Whip!',5:'Tabletop!',7:'360!',10:'Backflip!',13:'Superman!'}, fin:'Cíl!', hi:v=>`Ahoj ${v}, jedeme!`, where:'v bikeparku', short:'Bikepark',
    frames:[['f0','Červená','#e5484d',0],['f1','Modrá','#3b82f6',100],['f2','Limetková','#a3e635',150],['f3','Oranžová','#fb923c',200],['f4','Fialová','#a855f7',300],['f5','Zlatá','#facc15',500]],
    helms:[['h0','Bílá','#f5f5f5',0],['h1','Černá','#262626',80],['h2','Modrá','#2563eb',120],['h3','Neonová','#84cc16',180],['h4','Růžová','#ec4899',250],['h5','Zlatá','#facc15',400]]
  },
  dance: {
    places:{B:'Brokátový sál',L:'Latino parket',M:'Muzikálové jeviště',P:'Plesový sál',S:'Swingový klub',V:'Valčíková síň',Z:'Zlatá scéna'}, big:'Velká soutěž',
    ex:{servis:['Zrcadlo','Pexeso: najdi slovo a jeho význam'],pump:['Rytmus','Rychle: i, nebo y?'],rozcesti:['Choreografie','Vyjmenované, příbuzné, nebo jiné?'],trail:['Vystoupení','Doplň i/y ve větě'],zavod:['Soutěž','Otázky ze všeho – tanči o medaili']},
    h1:'Vyjmenovaná slova v tanečním sále', tag:'Každá správná odpověď je taneční krok. Série správných odpovědí je figura.',
    ok:'Krásný krok!', no:'Zakopnutí.', next:'Tančíme dál', win:'Skvělé vystoupení!', lose:'Ještě jedna zkouška a dáš to!', unit:'na parketu',
    map:'Mapa studia', places_h:'Sály', garage:'Šatník', g1:'Šaty', g2:'Mašle', gsub:'Za body za styl si vyber šaty a mašli.', pts:'Body za styl',
    stop:'Ukončit tanec', again:'Tančit znovu', back:'Zpět do sálu', go:'Na parket!', learn:'Rozcvička', traps:'Kluzký parket – pozor na chytáky',
    lvl:'Zelená je lehká, modrá střední, červená těžká a černá je soutěž.', locked:'Odemkne se po soutěži v předchozím sále', zlock:'Odemkne se po medailích ze 4 tanců',
    tricks:{3:'Piruetka!',5:'Skok!',7:'Otočka!',10:'Hvězda!',13:'Superhvězda!'}, fin:'Potlesk!', hi:v=>`Ahoj ${v}, jdeme tančit!`, where:'v tanečním studiu', short:'Taneční studio',
    frames:[['f0','Růžová','#ec4899',0],['f1','Fialová','#a855f7',100],['f2','Tyrkysová','#14b8a6',150],['f3','Červená','#e5484d',200],['f4','Modrá','#3b82f6',300],['f5','Zlatá','#facc15',500]],
    helms:[['h0','Bílá','#f5f5f5',0],['h1','Růžová','#f472b6',80],['h2','Žlutá','#fde047',120],['h3','Mátová','#6ee7b7',180],['h4','Červená','#ef4444',250],['h5','Zlatá','#facc15',400]]
  }
};
const DEF_KID = {id:'state',name:'Štěpán',voc:'Štěpáne',theme:'bike',level:4,g:'m'};
const kidTitle = p => p.theme==='dance' ? `Taneční studio – ${p.name}` : (p.id==='state' ? 'Štěpánův bikepark' : `Bikepark – ${p.name}`);
const cfgId = (kid,base) => kid==='state' ? base : base+'@'+kid;
const KLEVEL = p => p.level===3 ? {pump:10,trail:8,roz:3,zw:6,zs:6,big:[8,8],pairs:5} : {pump:15,trail:10,roz:4,zw:8,zs:7,big:[13,12],pairs:6};

const $ = s => document.querySelector(s);
const app = $('#app');
const LS = { get:k=>{try{return localStorage.getItem('bp_'+k)}catch(e){return null}}, set:(k,v)=>{try{localStorage.setItem('bp_'+k,v)}catch(e){}}, del:k=>{try{localStorage.removeItem('bp_'+k)}catch(e){}} };
const dstr = d => d.toLocaleDateString('sv-SE');
const today = () => dstr(new Date());
const yday = () => dstr(new Date(Date.now()-864e5));
const shuf = a => { a=[...a]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]} return a };
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeImg = v => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v||'') ? v : '';

function fresh(){ return {pts:0,bank:0,earned:{date:'',min:0,done:{}},stats:{ex:{},words:{}},days:{},streak:{last:'',n:0},gar:{own:['f0','h0'],f:'f0',h:'h0'}} }
if(new URLSearchParams(location.search).get('app')==='1' && !LS.get('mode')) LS.set('mode','kid');
let S = fresh(), CFG = {thr:80,per:5,cap:30};
let MODE = LS.get('mode'), FAM = null, started = false, VIEW = '', R = null, T = 'B', msg = '';
let KID = LS.get('kid') || 'state', P = Object.assign({},DEF_KID), TH = THEMES.bike;
let PEND = [], K = null, REQ = [], MEMS = [], PAIR = null, CONF = {}, KIDS = [DEF_KID], CK = LS.get('ck') || 'state', unK = null, checking = false, hiddenAt = 0;

function setProfile(p){
  P = Object.assign({},DEF_KID,p); TH = THEMES[P.theme] || THEMES.bike;
  document.body.classList.toggle('th-dance', P.theme==='dance');
  if(MODE==='kid'){ document.title = kidTitle(P); $('.brand').textContent = kidTitle(P) }
}
const gv = (m,f) => P.g==='f' ? f : m;

/* ---------- ukládání ---------- */
let saveT;
function save(){ LS.set('state', JSON.stringify(S)); clearTimeout(saveT); saveT = setTimeout(push, 2500) }
const rn = x => (x&&x.reset&&x.reset.n)||0;
function adopt(d){ delete d.updated; S=Object.assign(fresh(),d); LS.set('state',JSON.stringify(S)); dayCheck(); chips(); if(VIEW!=='game'){ R=null; home() } }
/* Před každým zápisem ověří, jestli táta mezitím nevynuloval postup – jinak by ho telefon přepsal starými daty. */
async function remoteNewer(){ try{ const s=await getDoc(doc(db,'families',FAM,'kid',KID)); const d=s.exists()?s.data():null; if(d&&rn(d)>rn(S)){ adopt(d); return true } }catch(e){} return false }
async function push(){ clearTimeout(saveT); if(!FAM) return; if(await remoteNewer()) return; try{ await setDoc(doc(db,'families',FAM,'kid',KID), {...S, updated: serverTimestamp()}) }catch(e){ console.warn(e) } }
function dayCheck(){ const t=today(); if(S.earned.date!==t) S.earned={date:t,min:0,done:{}}; if(!S.days[t]) S.days[t]={sec:0,rounds:0} }

/* ---------- společné ---------- */
const col = (arr,id) => (arr.find(x=>x[0]===id)||arr[0])[2];
const tname = (k,th=TH) => k==='ALL' ? th.big : (th.places[k] || k);
const exn = (e,th=TH) => th.ex[e][0];
function streakNow(st){ return st && st.n && (st.last===today()||st.last===yday()) ? st.n : 0 }
function chips(){
  if(MODE==='coach'){ $('#chips').innerHTML = `<span class="chip">Trenérská zóna</span>`; return }
  if(MODE!=='kid'||!FAM){ $('#chips').innerHTML=''; return }
  $('#chips').innerHTML = `<span class="chip">${TH.pts} <b>${S.pts}</b></span> <span class="chip">Minuty <b>${S.bank}</b></span> <span class="chip">Dní v řadě <b>${streakNow(S.streak)}</b></span>`;
}
function medal(b,thr=CFG.thr){ if(b>=100) return '<span class="medal m1">Zlato</span>'; if(b>=90&&b>=thr) return '<span class="medal m2">Stříbro</span>'; if(b>=thr) return '<span class="medal m3">Bronz</span>'; return '' }
const best = (t,ex,st=S) => (((st.stats||{}).ex||{})[t+':'+ex]||{best:0}).best;
function unlocked(i){ const k=LETTERS[i]; if(!OB[k]) return false; return i===0 || best(LETTERS[i-1],'zavod')>=CFG.thr }
function show(view, html){ VIEW=view; app.innerHTML=html; window.scrollTo(0,0) }

/* obsah podle úrovně a motivu dítěte */
function content(t){
  const keys = t==='ALL' ? Object.keys(OB) : [t];
  const easy = P.level===3;
  const slova = keys.flatMap(k=>OB[k].slova).filter(w=>!easy||!HARD.has(w.w));
  const vety = keys.flatMap(k=>(P.theme==='dance'&&OB[k].vety_tanec)||OB[k].vety).filter(v=>!easy||![...HARD].some(h=>v.why.toLowerCase().includes(h.toLowerCase())));
  return {slova, vety, chytaky: t==='ALL'?[]:(OB[t].chytaky||[])};
}

function strip(p){
  const fr=col(TH.frames,S.gar.f), he=col(TH.helms,S.gar.h), x=10+p*330;
  if(P.theme==='dance') return `<div class="strip"><svg viewBox="0 0 400 120" role="img" aria-label="Tanečnice na jevišti">
<defs><linearGradient id="sp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7c2" stop-opacity=".55"/><stop offset="1" stop-color="#fff7c2" stop-opacity="0"/></linearGradient></defs>
<rect width="400" height="120" fill="#2a1240"/><path d="M120 0L80 96H170Z" fill="url(#sp)"/><path d="M290 0L250 96H340Z" fill="url(#sp)"/>
<path d="M0 0H36Q26 46 34 96H0Z" fill="#9f1239"/><path d="M400 0H364Q374 46 366 96H400Z" fill="#9f1239"/><path d="M0 0H400V9Q390 16 380 9Q370 16 360 9H40Q30 16 20 9Q10 16 0 9Z" fill="#be123c"/>
<rect y="96" width="400" height="24" fill="#8a5a2b"/>${[...Array(11)].map((_,i)=>`<path d="M${i*40} 96L${i*40-12} 120" stroke="#6b4320" stroke-width="1.5"/>`).join('')}
<path d="M386 52l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#ffd23f"/>
<g id="rider" style="transform:translate(${x}px,86px)"><g id="rb">
<path d="M11-4L9 9M15-4L17 9" stroke="#f1c7a0" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="8" cy="9.5" rx="2.6" ry="1.4" fill="${fr}"/><ellipse cx="18" cy="9.5" rx="2.6" ry="1.4" fill="${fr}"/>
<path d="M2-2L13-19L24-2Z" fill="${fr}"/><path d="M10-18L16-18L15-27L11-27Z" fill="${fr}"/>
<path d="M11-25L2-33M15-25L24-33" stroke="#f1c7a0" stroke-width="2.2" stroke-linecap="round"/>
<circle cx="13" cy="-31.5" r="4.5" fill="#f1c7a0"/><path d="M8.5-32.5a4.5 4.5 0 0 1 9 0z" fill="#5b3a1e"/><circle cx="13" cy="-38" r="3" fill="#5b3a1e"/>
<path d="M8.5-39.5L13-38L8.5-36ZM17.5-39.5L13-38L17.5-36Z" fill="${he}"/>
</g></g></svg><div class="trick" id="trick"></div></div>`;
  return `<div class="strip"><svg viewBox="0 0 400 120" role="img" aria-label="Jezdec na trati">
<g fill="#1d4a2c">${[28,92,150,236,296,356].map((x,i)=>`<path d="M${x} ${58+i%2*8}l15 38h-30z"/><path d="M${x} ${44+i%2*8}l11 28h-22z"/>`).join('')}</g>
<path d="M0 96H60Q95 96 110 74V96H170Q205 96 220 74V96H280Q315 96 330 74V96H400V120H0Z" fill="#b8692b"/>
<path d="M0 96H60Q95 96 110 74M110 96H170Q205 96 220 74M220 96H280Q315 96 330 74M330 96H400" stroke="#e8a86e" stroke-width="2" fill="none"/>
<g transform="translate(378 60)"><rect width="2" height="36" fill="#eee"/><path d="M2 0h16v10H2z" fill="#111"/><path d="M2 0h4v5H2zM10 0h4v5h-4zM6 5h4v5H6zM14 5h4v5h-4z" fill="#fff"/></g>
<g id="rider" style="transform:translate(${x}px,86px)"><g id="rb">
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
  const O=content(T), W=O.slova, L=KLEVEL(P), gapW=W.filter(w=>w.m&&w.m.split('_').length===2);
  let items=[];
  if(ex==='pump') items=shuf(gapW).slice(0,L.pump).map(gw);
  if(ex==='trail') items=shuf(O.vety).slice(0,L.trail).map(gs);
  if(ex==='zavod'){ const [nw,ns]=T==='ALL'?L.big:[L.zw,L.zs]; items=shuf([...shuf(gapW).slice(0,nw).map(gw),...shuf(O.vety).slice(0,ns).map(gs)]) }
  if(ex==='rozcesti'){ const by=t=>shuf(W.filter(w=>w.t===t)).slice(0,L.roz); items=shuf([...by('v'),...by('p'),...by('j')]).map(w=>({...w,kind:'sort'})) }
  R={ex,items,i:0,ok:0,combo:0,start:Date.now(),wrong:[],lock:false};
  if(ex==='servis'){ const pick=shuf(W.filter(w=>w.t==='v'&&w.mean)).slice(0,L.pairs); R.pairs=pick.length; R.cards=shuf(pick.flatMap((w,k)=>[{id:k,txt:w.w,w:1},{id:k,txt:w.mean}])); R.open=[]; R.done=new Set(); R.miss=0 }
  show('game', `<h1>${exn(ex)}</h1><p class="mut">${esc(tname(T))} · ${TH.ex[ex][1]}</p>${strip(0)}<div id="qa"></div><div class="row"><button class="btn sec" data-act="${T==='ALL'?'home':'trail'}">${TH.stop}</button></div>`);
  ex==='servis' ? drawServis() : drawQ();
}
const total = () => R.ex==='servis' ? R.pairs : R.items.length;
function hit(ok,key,p){
  if(ok){ R.ok++; R.combo++; S.pts+=10+Math.min(R.combo,10); if(TH.tricks[R.combo]){ trick(TH.tricks[R.combo]); anim('flip') } else anim('jump') }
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
  $('#fb').innerHTML = ok ? `<div class="fb ok">${TH.ok} ${esc(txt)}</div>` : `<div class="fb no">${TH.no} ${esc(txt)}<br><button class="btn sec" data-act="next">${TH.next}</button></div>`;
  if(ok) setTimeout(next, R.ex==='pump'?700:1300);
}
function next(){ if(!R||VIEW!=='game') return; R.i++; R.lock=false; if(R.i>=R.items.length) finish(); else drawQ() }
function drawServis(){
  $('#qa').innerHTML = progHTML(R.done.size/2) + `<div class="grid">${R.cards.map((c,i)=>{ const o=R.open.includes(i), d=R.done.has(i); return `<button class="card ${d?'done':o?'open':'back'} ${(o||d)&&c.w?'w':''}" data-card="${i}" aria-label="Karta ${i+1}">${o||d?esc(c.txt):esc(T==='ALL'?'★':T)}</button>` }).join('')}</div><p class="note">Otáčej karty a hledej dvojice: vyjmenované slovo a jeho význam.</p>`;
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
  show('result', `<h1>${pct>=CFG.thr?TH.win:TH.lose}</h1>${strip(1)}
<div class="panel"><div class="big-res">${pct} %</div><p>${exn(ex)} · ${Math.floor(sec/60)} min ${sec%60} s ${medal(pct)}</p>
<p>${earned?`${gv('Vydělal','Vydělala')} sis <b class="fill">${earned} min</b> ${TH.unit}.`:pct>=CFG.thr?'':`Na minuty potřebuješ aspoň ${CFG.thr} %.`}${capped?' Dnešní strop minut je vyčerpaný.':''}</p>
${wr.length?`<p class="small mut">Na tyhle si dej pozor: ${wr.map(esc).join(', ')}</p>`:''}</div>
<div class="row"><button class="btn" data-act="play" data-ex="${ex}">${TH.again}</button>${T==='ALL'?`<button class="btn sec" data-act="home">${TH.map}</button>`:`<button class="btn sec" data-act="trail">${TH.back}</button>`}</div>`);
  R=null; if(pct>=CFG.thr) setTimeout(()=>{ anim('flip'); trick(TH.fin) },300);
}

/* ---------- obrazovky dítěte ---------- */
function home(){
  dayCheck(); const pend=PEND.reduce((a,r)=>a+(r.m||0),0);
  const bigU=best('Z','zavod')>=CFG.thr, L=KLEVEL(P);
  show('home', `<h1>${TH.h1}</h1><p class="mut">${TH.tag}</p>${strip(.12)}
<div class="panel reward"><div><div class="n">${S.bank} min</div><div class="mut small">vydělaných minut ${TH.unit} · dnes ${S.earned.min}/${CFG.cap}</div></div><button class="btn" data-act="claim" ${S.bank>=5?'':'disabled'}>Vybrat ${Math.floor(S.bank/5)*5||''} min</button></div>
${S.bank%5?`<p class="note">Vybírá se po 5 minutách. ${S.bank<5?`Do první pětky ti chybí ${5-S.bank} min.`:`${S.bank%5} min ti zůstane na příště.`}</p>`:''}
${msg}${pend?`<p class="note">Čeká na tátu: ${pend} min.</p>`:''}
<h2>${TH.places_h}</h2><div class="list">${LETTERS.map((t,i)=>{ const u=unlocked(i); return `<button class="item" ${u?`data-act="trail" data-t="${t}"`:'disabled'}><span class="dot lv-l">${t}</span><span><span class="t">${esc(tname(t))}</span><br><span class="s">${u?'Vyjmenovaná slova po '+t:OB[t]?TH.locked:'Zamčeno – brzy'}</span></span>${u?medal(best(t,'zavod')):''}</button>` }).join('')}
<button class="item" ${bigU?'data-act="bigrace"':'disabled'}><span class="dot lv-k"></span><span><span class="t">${TH.big}</span><br><span class="s">${bigU?`${L.big[0]+L.big[1]} otázek ze všech vyjmenovaných slov`:`Odemkne se po: ${esc(tname('Z'))}`}</span></span>${bigU?medal(best('ALL','zavod')):''}</button></div>
<div class="row"><button class="btn sec" data-act="garage">${TH.garage}</button><button class="btn sec" data-act="gallery">Sbírka odměn</button></div><p class="note">Verze ${VER}</p>`);
  setTimeout(checkRewards,400);
  msg='';
}
function trail(){
  const allMed=['servis','pump','rozcesti','trail'].every(e=>best(T,e)>=CFG.thr);
  show('trail', `<h1>${esc(tname(T))}</h1><p class="mut">Vyjmenovaná slova po ${T}. ${TH.lvl}</p>
<div class="list"><button class="item" data-act="learn"><span class="dot lv-l">${T}</span><span><span class="t">${TH.learn}</span><br><span class="s">Slova, jejich význam a rodina slov</span></span></button>
${Object.keys(LV_EX).map(k=>{ const lock=k==='zavod'&&!allMed; return `<button class="item" ${lock?'disabled':`data-act="play" data-ex="${k}"`}><span class="dot lv-${LV_EX[k]}"></span><span><span class="t">${exn(k)}</span><br><span class="s">${lock?TH.zlock:TH.ex[k][1]}</span></span>${medal(best(T,k))}</button>` }).join('')}</div>
<div class="row"><button class="btn sec" data-act="home">${TH.map}</button></div>`);
}
function learn(){
  const O=content(T), V=O.slova.filter(w=>w.t==='v');
  show('learn', `<h1>${TH.learn}: ${T}</h1><p class="mut">Zapamatuj si je: ${V.map(w=>esc(w.w)).join(', ')}.</p>
<div class="wcards">${V.map(w=>`<div class="wc"><div class="w">${esc(w.w)}</div><div>${esc(w.mean||'')}</div>${w.fam?`<div class="fam">Rodina: ${esc(w.fam)}</div>`:''}</div>`).join('')}</div>
${O.chytaky.length?`<h2>${TH.traps}</h2><div class="list">${O.chytaky.map(c=>`<div class="wc"><div class="w" style="font-size:20px">${esc(c[0])}</div><div>${esc(c[1])}</div></div>`).join('')}</div>`:''}
<div class="row"><button class="btn" data-act="trail">${TH.go}</button></div>`);
}
function garage(note){
  const sw=(arr,slot)=>arr.map(x=>{ const own=S.gar.own.includes(x[0]), sel=S.gar[slot]===x[0]; return `<button class="swb ${sel?'sel':''}" data-act="buy" data-id="${x[0]}" data-slot="${slot}"><i style="background:${x[2]}"></i><span>${x[1]}<small>${sel?'Vybráno':own?'Máš':x[3]+' bodů'}</small></span></button>` }).join('');
  show('garage', `<h1>${TH.garage}</h1><p class="mut">${TH.gsub} Máš <b class="fill">${S.pts}</b> bodů.</p>${strip(.45)}
${note?`<div class="fb no">${note}</div>`:''}<h2>${TH.g1}</h2><div class="sw">${sw(TH.frames,'f')}</div><h2>${TH.g2}</h2><div class="sw">${sw(TH.helms,'h')}</div>
<div class="row"><button class="btn sec" data-act="home">${TH.map}</button></div>`);
}
function buy(id,slot){
  const arr=slot==='f'?TH.frames:TH.helms, x=arr.find(a=>a[0]===id);
  if(S.gar.own.includes(id)) S.gar[slot]=id;
  else if(S.pts>=x[3]){ S.pts-=x[3]; S.gar.own.push(id); S.gar[slot]=id }
  else return garage(`Chybí ti ${x[3]-S.pts} bodů. Pokračuj v tréninku!`);
  save(); chips(); garage();
}
async function claim(){
  if(S.bank<5) return; const m=Math.floor(S.bank/5)*5;
  try{ await addDoc(collection(db,'families',FAM,'req'),{m,d:new Date().toISOString(),ok:false,kid:KID}) }
  catch(e){ msg=`<div class="fb no">Žádost se nepodařilo odeslat. Zkontroluj internet a zkus to znovu.</div>`; return home() }
  S.bank-=m; LS.set('state',JSON.stringify(S)); push(); chips();
  msg=`<div class="fb ok">Žádost poslána tátovi: ${m} min. Až je přidá ve Family Link, můžeš pokračovat.<br><button class="btn sec" data-act="share" data-m="${m}">Napsat tátovi</button></div>`;
  home();
}
async function share(m){
  const text=`Tati, ${gv('vydělal','vydělala')} jsem si ${TH.where} ${m} minut. Přidáš mi je ve Family Link?`;
  const tel=String(CFG.tel||'').replace(/[^+\d]/g,'');
  if(tel){ location.href=`sms:${tel}?body=${encodeURIComponent(text)}`; return }
  try{ if(navigator.share){ await navigator.share({text}); return } }catch(e){ return }
  location.href='sms:?body='+encodeURIComponent(text);
}

/* ---------- start dítěte, párování ---------- */
function pairView(err){
  show('pair', `<h1>Spárování s tátou</h1><p class="mut">Táta ti ve své trenérské zóně vygeneruje šestimístný kód. Napiš ho sem.</p>
${err?`<div class="fb no">${esc(err)}</div>`:''}<form id="fpair" class="panel"><label for="pc">Kód od táty</label><input id="pc" class="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required><div class="row"><button class="btn">Spárovat</button><button type="button" class="btn sec" data-act="mode0">Zpět</button></div></form>`);
}
async function doPair(code){
  try{
    const p=await getDoc(doc(db,'pair',code));
    if(!p.exists()) return pairView('Tenhle kód neexistuje. Zkontroluj ho.');
    const d=p.data(); if(d.exp.toMillis()<Date.now()) return pairView('Kód už vypršel. Požádej tátu o nový.');
    const kid=d.kid||'state';
    await setDoc(doc(db,'families',d.fam,'members',auth.currentUser.uid),{code,kid,joined:serverTimestamp()});
    if(kid!==KID){ LS.del('state'); LS.del('welcome'); S=fresh() }
    FAM=d.fam; KID=kid; LS.set('fam',FAM); LS.set('kid',KID); started=true; kidStart();
  }catch(e){ console.warn(e); pairView('Spárování se nepovedlo. Zkontroluj internet a kód.') }
}
async function kidStart(){
  app.innerHTML='<p>Načítám…</p>';
  try{ const pc=JSON.parse(LS.get('profile')||'null'); if(pc) setProfile(pc) }catch(e){}
  const cached=LS.get('profile')?safeImg(LS.get('welcome')):''; if(cached) splash(cached);
  const loc=LS.get('state'); if(loc){ try{ S=Object.assign(fresh(),JSON.parse(loc)) }catch(e){} }
  try{
    const kp=await getDoc(doc(db,'families',FAM,'config','kids'));
    const me=kp.exists()&&(kp.data().list||[]).find(k=>k.id===KID);
    setProfile(me||(KID==='state'?DEF_KID:{id:KID})); LS.set('profile',JSON.stringify(P));
    const snap=await getDoc(doc(db,'families',FAM,'kid',KID));
    if(snap.exists()){ const d=snap.data(); delete d.updated; S=Object.assign(fresh(),d) }
  }catch(e){
    if(e.code==='permission-denied'){ LS.del('fam'); FAM=null; started=false; return pairView('Telefon už není spárovaný. Požádej tátu o nový kód.') }
  }
  getDoc(doc(db,'families',FAM,'config',cfgId(KID,'welcome'))).then(w=>{
    const img=w.exists()?safeImg(w.data().img):'';
    if(!img){ LS.del('welcome'); return }
    if(img!==cached){ LS.set('welcome',img); if(!cached) splash(img) }
  }).catch(()=>{});
  onSnapshot(doc(db,'families',FAM,'config',cfgId(KID,'settings')), s=>{ CFG=Object.assign({thr:80,per:5,cap:30},s.exists()?s.data():{}); if(VIEW==='home') home() }, ()=>{});
  onSnapshot(doc(db,'families',FAM,'config','kids'), s=>{ const me=s.exists()&&(s.data().list||[]).find(k=>k.id===KID); if(me){ setProfile(me); LS.set('profile',JSON.stringify(P)); chips(); if(VIEW==='home') home() } }, ()=>{});
  onSnapshot(doc(db,'families',FAM,'kid',KID), s=>{
    const d=s.exists()?s.data():null; if(!d) return;
    if(rn(d)>rn(S)) adopt(d);
  }, ()=>{});
  onSnapshot(query(collection(db,'families',FAM,'req'),where('ok','==',false)), q=>{ PEND=q.docs.map(d=>d.data()).filter(r=>(r.kid||'state')===KID); if(VIEW==='home') home() }, ()=>{});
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
const ckProfile = () => Object.assign({},DEF_KID,KIDS.find(k=>k.id===CK)||{});
const ckName = id => (KIDS.find(k=>k.id===id)||{name:'?'}).name;
function subKid(){
  if(unK) unK(); K=null;
  unK=onSnapshot(doc(db,'families',FAM,'kid',CK), s=>{ K=s.exists()?s.data():null; if(VIEW==='coach') coach() }, e=>coach('Chyba čtení dat: '+e.code));
}
function coachStart(){
  FAM=auth.currentUser.uid; app.innerHTML='<p>Načítám trenérskou zónu…</p>';
  document.body.classList.remove('th-dance'); document.title='Trenérská zóna'; $('.brand').textContent='Trenérská zóna';
  const re=()=>{ if(VIEW==='coach') coach() };
  subKid();
  let first=true;
  onSnapshot(query(collection(db,'families',FAM,'req'),where('ok','==',false)), q=>{
    const before=new Set(REQ.map(r=>r.id));
    REQ=q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.d<b.d?-1:1);
    if(!first&&REQ.some(r=>!before.has(r.id))){ try{ navigator.vibrate&&navigator.vibrate([200,100,200]) }catch(e){} }
    first=false; document.title=REQ.length?`(${REQ.length}) Žádost o minuty`:'Trenérská zóna'; re();
  }, ()=>{});
  onSnapshot(collection(db,'families',FAM,'members'), q=>{ MEMS=q.docs.map(d=>d.data().kid||'state'); re() }, ()=>{});
  onSnapshot(collection(db,'families',FAM,'config'), q=>{
    CONF={}; q.docs.forEach(d=>CONF[d.id]=d.data());
    const list=(CONF.kids&&CONF.kids.list)||[];
    KIDS=list.length?list:[DEF_KID];
    if(!CONF.kids) setDoc(doc(db,'families',FAM,'config','kids'),{list:[DEF_KID]}).catch(()=>{});
    if(!KIDS.some(k=>k.id===CK)){ CK=KIDS[0].id; LS.set('ck',CK); subKid() }
    re();
  }, ()=>{});
  coach();
}
const FL_PKG='com.google.android.apps.kids.familylink';
const FL_URL=/Android/i.test(navigator.userAgent)
  ? `intent://#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=${FL_PKG};S.browser_fallback_url=${encodeURIComponent('https://play.google.com/store/apps/details?id='+FL_PKG)};end`
  : 'https://families.google.com/families';
function imgRow(id,label,hint){
  const im=safeImg((CONF[cfgId(CK,id)]||{}).img);
  return `<div class="panel" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">${im?`<img class="thumb" src="${im}" alt="">`:'<div class="thumb" style="background:var(--card2)"></div>'}<div style="flex:1;min-width:140px"><b>${esc(label)}</b><br><span class="small mut">${im?'Obrázek nahrán':hint||'Bez obrázku'}</span></div><label class="btn sec" style="display:inline-flex;align-items:center">${im?'Změnit':'Nahrát'}<input type="file" accept="image/*" data-rw="${id}" hidden></label>${im?`<button class="btn sec" data-act="rwdel" data-t="${id}">Odebrat</button>`:''}</div>`;
}
function coach(note){
  const p=ckProfile(), th=THEMES[p.theme]||THEMES.bike, cfg=Object.assign({thr:80,per:5,cap:30},CONF[cfgId(CK,'settings')]||{});
  const k=K?Object.assign(fresh(),K):null, t=today();
  const d=k&&k.days[t]||{sec:0,rounds:0}, earnedToday=k&&k.earned.date===t?k.earned.min:0;
  const days=[...Array(7)].map((_,i)=>{ const key=dstr(new Date(Date.now()-(6-i)*864e5)); return [key.slice(8)+'.'+key.slice(5,7)+'.', Math.round((((k&&k.days[key])||{}).sec||0)/60)] });
  const mx=Math.max(1,...days.map(x=>x[1]));
  const words=k?Object.entries(k.stats.words).sort((a,b)=>b[1]-a[1]).slice(0,10):[];
  const mem=MEMS.filter(x=>x===CK).length;
  show('coach', `<h1>Trenérská zóna</h1>${note?`<div class="fb ok">${esc(note)}</div>`:''}
<div class="tabs">${KIDS.map(x=>`<button class="tab ${x.id===CK?'on':''}" data-act="ck" data-id="${esc(x.id)}">${esc(x.name)}</button>`).join('')}<button class="tab" data-act="addkid">+ Přidat dítě</button></div>
<h2>Žádosti o odměnu</h2>${REQ.length?`<div class="list">${REQ.map(r=>`<div class="panel reward"><div><b class="fill">${esc(r.m)} min</b> · ${esc(ckName(r.kid||'state'))}<div class="small mut">${esc(new Date(r.d).toLocaleString('cs-CZ'))}</div></div><div class="row" style="margin:0"><a class="btn" href="${FL_URL}" style="text-decoration:none;display:inline-flex;align-items:center">Otevřít Family Link</a><button class="btn sec" data-act="appr" data-id="${esc(r.id)}">Hotovo – přidáno</button></div></div>`).join('')}</div><p class="note">Ve Family Linku: dítě → Čas u obrazovky → Bonusový čas → nastavit minuty. Pak se vraťte sem a dejte „Hotovo – přidáno“.</p>`:'<p class="mut">Žádné čekající žádosti.</p>'}
<h2>${esc(p.name)} · ${th.short} · ${p.level}. třída</h2>
<div class="panel">${k?`<p>Dnes trénink <b>${Math.round(d.sec/60)} min</b> · ${d.rounds} kol · vydělané minuty <b>${earnedToday}/${cfg.cap}</b> · nevybráno ${k.bank} min · dní v řadě ${streakNow(k.streak)}</p>`:`<p class="mut">${esc(p.name)} zatím netrénoval${p.g==='f'?'a':''}.</p>`}</div>
<h2>Posledních 7 dní (minuty tréninku)</h2><div class="panel">${days.map(x=>`<div class="brow"><span>${x[0]}</span><div class="bar"><i style="width:${x[1]/mx*100}%"></i></div><span>${x[1]} min</span></div>`).join('')}</div>
${LETTERS.filter(l=>OB[l]).map(tr=>`<h2>${esc(tname(tr,th))}</h2><div class="panel"><table><thead><tr><th>Cvičení</th><th class="n">Kol</th><th class="n">Nejlepší</th><th></th></tr></thead><tbody>${Object.keys(LV_EX).map(e=>{ const s=k&&k.stats.ex[tr+':'+e]||{plays:0,best:0}; return `<tr><td>${exn(e,th)}</td><td class="n">${s.plays}</td><td class="n">${s.plays?s.best+' %':'–'}</td><td class="n">${s.plays?`<button class="mini" data-act="rst" data-scope="ex" data-t="${tr}" data-ex="${e}">Vynulovat</button>`:''}</td></tr>` }).join('')}</tbody></table>${k&&Object.keys(k.stats.ex).some(x=>x.startsWith(tr+':'))?`<div class="row"><button class="btn sec" data-act="rst" data-scope="trail" data-t="${tr}">Vynulovat celý ${p.theme==='dance'?'sál':'trail'}</button></div>`:''}</div>`).join('')}
${k&&k.stats.ex['ALL:zavod']?`<h2>${th.big}</h2><div class="panel"><p>${k.stats.ex['ALL:zavod'].plays} kol · nejlepší ${k.stats.ex['ALL:zavod'].best} %</p></div>`:''}
<h2>Slova, ve kterých chybuje</h2><div class="panel">${words.length?`<table><tbody>${words.map(w=>`<tr><td>${esc(w[0])}</td><td class="n">${esc(w[1])}×</td></tr>`).join('')}</tbody></table>`:'<p class="mut">Zatím žádné chyby.</p>'}</div>
<h2>Pravidla odměn</h2><form id="fset" class="panel"><label for="s1">Minimální úspěšnost pro minuty (%)</label><input id="s1" type="number" min="50" max="100" value="${cfg.thr}">
<label for="s2">Minut za úspěšné kolo (opakování = polovina)</label><input id="s2" type="number" min="1" max="30" value="${cfg.per}">
<label for="s3">Denní strop minut</label><input id="s3" type="number" min="5" max="180" value="${cfg.cap}">
<label for="s5">Telefon pro zprávu „Napsat tátovi“</label><input id="s5" type="tel" placeholder="+420 …" value="${esc(cfg.tel||'')}"><div class="row"><button class="btn">Uložit pravidla</button></div></form>
<h2>Úvodní obrázek</h2><p class="mut small">Ukáže se při každém otevření aplikace.</p>${imgRow('welcome','Při otevření aplikace')}
<h2>Odměny za ${p.theme==='dance'?'sály':'traily'}</h2><p class="mut small">Obrázek se ukáže po úspěšném ${p.theme==='dance'?'soutěžním kole v sále':'závodu na trailu'}. Ukládá se jen do vaší databáze, ne na GitHub.</p><div class="list">${[...LETTERS,'ALL'].map(x=>imgRow('reward_'+x,tname(x,th))).join('')}</div>
<h2>Profil</h2><form id="fprof" class="panel"><label for="p1">Jméno</label><input id="p1" value="${esc(p.name)}" maxlength="30" required>
<label for="p2">Oslovení (5. pád, např. Štěpáne, Aničko)</label><input id="p2" value="${esc(p.voc||p.name)}" maxlength="30">
<label for="p3">Motiv</label><select id="p3"><option value="bike" ${p.theme==='bike'?'selected':''}>Bikepark (kola)</option><option value="dance" ${p.theme==='dance'?'selected':''}>Taneční studio</option></select>
<label for="p4">Úroveň</label><select id="p4"><option value="3" ${p.level===3?'selected':''}>3. třída (lehčí)</option><option value="4" ${p.level!==3?'selected':''}>4. třída</option></select>
<label for="p5">Pohlaví (kvůli tvarům slov)</label><select id="p5"><option value="m" ${p.g!=='f'?'selected':''}>kluk</option><option value="f" ${p.g==='f'?'selected':''}>holka</option></select>
<div class="row"><button class="btn">Uložit profil</button></div></form>
<h2>Telefon: ${esc(p.name)}</h2><div class="panel"><p>Spárovaná zařízení: <b>${mem}</b></p>${PAIR&&PAIR.kid===CK?`<p>Kód pro telefon (platí 15 minut):</p><div class="pair">${PAIR.code}</div>`:''}<div class="row"><button class="btn sec" data-act="paircode">Vygenerovat párovací kód</button></div></div>
<div class="row">${k?'<button class="btn sec" data-act="rst" data-scope="all">Vynulovat úplně vše</button>':''}<button class="btn sec" data-act="logout">Odhlásit</button></div><p class="note">Verze ${VER}</p>`);
}
function addKidView(){
  show('addkid', `<h1>Přidat dítě</h1><form id="fadd" class="panel"><label for="a1">Jméno</label><input id="a1" maxlength="30" required>
<label for="a2">Oslovení (5. pád, např. Aničko)</label><input id="a2" maxlength="30">
<label for="a3">Motiv</label><select id="a3"><option value="dance">Taneční studio</option><option value="bike">Bikepark (kola)</option></select>
<label for="a4">Úroveň</label><select id="a4"><option value="3">3. třída (lehčí)</option><option value="4">4. třída</option></select>
<label for="a5">Pohlaví</label><select id="a5"><option value="f">holka</option><option value="m">kluk</option></select>
<div class="row"><button class="btn">Přidat</button><button type="button" class="btn sec" data-act="home">Zpět</button></div></form>`);
}
async function saveKids(list,note){ try{ await setDoc(doc(db,'families',FAM,'config','kids'),{list}); coach(note) }catch(e){ coach('Uložení se nepovedlo: '+e.code) } }
async function pairCode(){
  const code=String(Math.floor(100000+Math.random()*900000));
  try{ await setDoc(doc(db,'pair',code),{fam:FAM,kid:CK,exp:Timestamp.fromMillis(Date.now()+15*60000)}); PAIR={code,kid:CK}; coach() }
  catch(e){ coach('Kód se nepodařilo vytvořit: '+e.code) }
}
async function doReset(scope,t,ex){
  const n=((K&&K.reset&&K.reset.n)||0)+1, th=THEMES[ckProfile().theme]||THEMES.bike;
  let k=K?Object.assign(fresh(),JSON.parse(JSON.stringify(K))):fresh(); delete k.updated;
  if(scope==='all') k=fresh();
  else {
    const pre=t+':', keys=scope==='ex'?[pre+ex]:Object.keys(k.stats.ex).filter(x=>x.startsWith(pre));
    keys.forEach(x=>{ delete k.stats.ex[x]; delete k.earned.done[x] });
    if((scope==='trail'||ex==='zavod')&&k.seenRw) delete k.seenRw[t];
    if(scope==='trail'&&OB[t]){ const ws=new Set([...OB[t].slova.map(w=>w.w),...OB[t].vety.map(v=>v.why.split(' – ')[0]),...(OB[t].vety_tanec||[]).map(v=>v.why.split(' – ')[0])]); for(const w of Object.keys(k.stats.words)) if(ws.has(w)) delete k.stats.words[w] }
  }
  k.reset={n};
  try{ await setDoc(doc(db,'families',FAM,'kid',CK),{...k,updated:serverTimestamp()}); coach(scope==='all'?'Vše vynulováno.':scope==='trail'?`${tname(t,th)}: vynulováno.`:`${exn(ex,th)} – ${tname(t,th)}: vynulováno.`) }
  catch(e){ coach('Vynulování se nepovedlo: '+e.code) }
}

/* ---------- obrázky od táty ---------- */
function splash(img){
  const old=document.getElementById('splash'); if(old) old.remove();
  const d=document.createElement('div'); d.id='splash'; d.setAttribute('role','button'); d.setAttribute('aria-label','Pokračovat');
  d.innerHTML=`<img src="${img}" alt=""><div class="sp-t">${esc(TH.hi(P.voc||P.name))}</div>`;
  const close=()=>{ d.classList.add('out'); setTimeout(()=>d.remove(),450) };
  d.addEventListener('click',close); document.body.appendChild(d); setTimeout(close,3500);
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){ hiddenAt=Date.now(); return }
  if(MODE==='kid'&&FAM) remoteNewer();
  if(MODE==='kid'&&FAM&&hiddenAt&&Date.now()-hiddenAt>10*60000){ const c=safeImg(LS.get('welcome')); if(c) splash(c) }
});
async function getReward(t){ try{ const s=await getDoc(doc(db,'families',FAM,'config',cfgId(KID,'reward_'+t))); return s.exists()?safeImg(s.data().img):'' }catch(e){ return '' } }
const doneTrails = () => [...LETTERS,'ALL'].filter(t=>best(t,'zavod')>=CFG.thr);
async function checkRewards(){
  if(checking||VIEW!=='home'||MODE!=='kid') return; checking=true;
  try{ for(const t of doneTrails()){ if((S.seenRw||{})[t]) continue; const img=await getReward(t); if(img&&VIEW==='home'){ S.seenRw=Object.assign({},S.seenRw,{[t]:1}); save(); showReward(t,img); break } } }
  finally{ checking=false }
}
function showReward(t,img){
  show('reward', `<h1>${esc(tname(t))}: ${gv('zvládnuto','zvládnuto')}!</h1><p class="mut">Odměna od táty.</p><img class="rw" src="${img}" alt="Odměna"><div class="row"><button class="btn" data-act="home">Pokračovat</button><button class="btn sec" data-act="gallery">Sbírka odměn</button></div>`);
  setTimeout(()=>{ try{ navigator.vibrate&&navigator.vibrate([100,60,100,60,300]) }catch(e){} },200);
}
async function viewReward(t){ const img=await getReward(t); if(img) showReward(t,img) }
async function gallery(){
  show('gallery','<h1>Sbírka odměn</h1><p class="mut">Načítám…</p>');
  const ts=doneTrails(), imgs=await Promise.all(ts.map(getReward));
  const got=ts.map((t,i)=>[t,imgs[i]]).filter(x=>x[1]);
  if(VIEW!=='gallery') return;
  show('gallery', `<h1>Sbírka odměn</h1><p class="mut">Za každé zvládnuté místo tě tu čeká odměna od táty.</p>
${got.length?`<div class="gal">${got.map(([t,im])=>`<button class="galb" data-act="rwview" data-t="${t}"><img src="${im}" alt=""><span>${esc(tname(t))}</span></button>`).join('')}</div>`:`<div class="panel"><p>Zatím tu nic není. Zvládni ${esc(exn('zavod').toLowerCase())}: ${esc(tname('B'))}!</p></div>`}
<div class="row"><button class="btn sec" data-act="home">${TH.map}</button></div>`);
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
async function uploadImg(id,f){
  coach('Zpracovávám obrázek…'); const img=await shrink(f);
  if(!img) return coach('Obrázek se nepodařilo zpracovat. Zkuste jiný.');
  try{ await setDoc(doc(db,'families',FAM,'config',cfgId(CK,id)),{img,at:serverTimestamp()}); coach('Obrázek uložen.') }
  catch(e){ coach('Uložení se nepovedlo: '+e.code) }
}

/* ---------- výběr režimu a směrování ---------- */
function chooseView(){
  show('choose', `<h1>Vítej</h1>${strip(.12)}<p class="mut">Kdo bude aplikaci na tomhle telefonu používat?</p>
<div class="list"><button class="item" data-act="modekid"><span class="dot lv-l">★</span><span><span class="t">Dítě – hráč</span><br><span class="s">Trénink vyjmenovaných slov (spáruje se kódem od táty)</span></span></button>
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
  else if(a==='rwdel') deleteDoc(doc(db,'families',FAM,'config',cfgId(CK,b.dataset.t))).then(()=>coach('Obrázek odebrán.')).catch(e=>coach('Nepovedlo se: '+e.code));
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
  else if(a==='ck'){ CK=b.dataset.id; LS.set('ck',CK); PAIR=null; subKid(); coach() }
  else if(a==='addkid') addKidView();
  else if(a==='rst'){ if(!b.dataset.ok){ b.dataset.ok='1'; b.textContent='Opravdu smazat?'; b.classList.add('warn'); return } doReset(b.dataset.scope,b.dataset.t,b.dataset.ex) }
  else if(a==='logout'){ signOut(auth); LS.del('mode'); MODE=null; started=false; FAM=null; location.reload() }
});
document.addEventListener('submit', e=>{
  e.preventDefault(); const f=e.target;
  if(f.id==='fpair'){ const v=$('#pc').value.trim(); if(/^\d{6}$/.test(v)) doPair(v); else pairView('Kód má 6 číslic.') }
  if(f.id==='fset'){
    const n=(id,lo,hi,d)=>{ const v=parseInt($(id).value,10); return isNaN(v)?d:Math.min(hi,Math.max(lo,v)) };
    const s={thr:n('#s1',50,100,80),per:n('#s2',1,30,5),cap:n('#s3',5,180,30),tel:$('#s5').value.replace(/[^+\d ]/g,'').slice(0,20)};
    setDoc(doc(db,'families',FAM,'config',cfgId(CK,'settings')),s).then(()=>coach('Pravidla uložena.')).catch(err=>coach('Uložení se nepovedlo: '+err.code));
  }
  if(f.id==='fprof'){
    const cur=ckProfile(), np={id:CK,name:$('#p1').value.trim().slice(0,30)||cur.name,voc:$('#p2').value.trim().slice(0,30),theme:$('#p3').value==='dance'?'dance':'bike',level:$('#p4').value==='3'?3:4,g:$('#p5').value==='f'?'f':'m'};
    saveKids(KIDS.map(x=>x.id===CK?np:x),'Profil uložen.');
  }
  if(f.id==='fadd'){
    const id='k'+Date.now().toString(36), np={id,name:$('#a1').value.trim().slice(0,30),voc:$('#a2').value.trim().slice(0,30),theme:$('#a3').value==='bike'?'bike':'dance',level:$('#a4').value==='4'?4:3,g:$('#a5').value==='m'?'m':'f'};
    if(!np.name) return;
    CK=id; LS.set('ck',CK); PAIR=null; subKid();
    saveKids([...KIDS,np],`${np.name} přidán${np.g==='f'?'a':''}. Vygenerujte párovací kód pro ${np.g==='f'?'její':'jeho'} telefon.`);
  }
});
document.addEventListener('change', e=>{ const t=e.target.dataset&&e.target.dataset.rw; if(t&&e.target.files[0]) uploadImg(t,e.target.files[0]) });
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
