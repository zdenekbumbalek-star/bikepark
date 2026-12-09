import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signInAnonymously, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, deleteDoc, updateDoc, addDoc, onSnapshot, collection, query, where, orderBy, limit, Timestamp, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const fb = initializeApp({
  apiKey: "AIzaSyDY0FqgN1x-oAqtCSVOm6svq9sYJbTj2-0",
  authDomain: "stepanuv-bikepark.firebaseapp.com",
  projectId: "stepanuv-bikepark",
  storageBucket: "stepanuv-bikepark.firebasestorage.app",
  messagingSenderId: "474996592739",
  appId: "1:474996592739:web:f7eba24477648e2b3de856"
});
const auth = getAuth(fb), db = getFirestore(fb);
const VER = '2026-12-09b';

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
    tricks:{3:'Whip!',5:'Tabletop!',7:'360!',10:'Backflip!',13:'Superman!'}, fin:'Cíl!',  hi:v=>`Ahoj ${v}, jedeme!`, where:'v bikeparku', short:'Bikepark',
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
/* ilustrace: img/<motiv>-<klíč>.webp */
const IMGS = {bike:['home','cj','mat','cteni','trenink','garaz'], dance:['home','mat','cteni','trenink','satnik']};
const SUBJ = {'Čeština':'cj','Matematika':'mat','Čtení':'cteni','Člověk a svět':'cteni'};
const imgOf = (key,theme=P.theme) => { const k=key==='garage'?(theme==='dance'?'satnik':'garaz'):key; return (IMGS[theme]||[]).includes(k)?`img/${theme}-${k}.webp`:'' };
const DEF_KID = {id:'state',name:'Štěpán',voc:'Štěpáne',theme:'bike',level:4,g:'m'};
const kidTitle = p => p.theme==='dance' ? `Taneční studio – ${p.name}` : (p.id==='state' ? 'Štěpánův bikepark' : `Bikepark – ${p.name}`);
const cfgId = (kid,base) => kid==='state' ? base : base+'@'+kid;
const KLEVEL = p => p.level===3 ? {pump:10,trail:8,roz:3,zw:6,zs:6,big:[8,8],pairs:5} : {pump:15,trail:10,roz:4,zw:8,zs:7,big:[13,12],pairs:6};

const $ = s => document.querySelector(s);
const app = $('#app');
const DEMO = new URLSearchParams(location.search).get('demo');
const LSP = DEMO ? 'bpdemo_'+DEMO+'_' : 'bp_';
const LS = { get:k=>{try{return localStorage.getItem(LSP+k)}catch(e){return null}}, set:(k,v)=>{try{localStorage.setItem(LSP+k,v)}catch(e){}}, del:k=>{try{localStorage.removeItem(LSP+k)}catch(e){}} };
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
let ECONF = {}, CHAL = [], PENDCH = [], ETL = {}, PARENTS = [], ME = null, LOG = [];
const PRESETS = {tata:{name:'Táta',pos:'Tátova',dat:'tátovi',voc:'Tati',g:'m'},mama:{name:'Máma',pos:'Mámina',dat:'mámě',voc:'Mami',g:'f'},babi:{name:'Babička',pos:'Babiččina',dat:'babičce',voc:'Babi',g:'f'},deda:{name:'Děda',pos:'Dědova',dat:'dědovi',voc:'Dědo',g:'m'}};
const mg = (m,f) => ME&&ME.g==='f' ? f : m;
const cfg0 = () => CONF[cfgId(CK,'settings')]||{};
let SIB = {}, SIBL = [], SIBU = {}, KD = {}, KDU = {}, PAIRP = null, ownerFixed = false, CT = 'home', REQMIN = () => '';
async function logA(what){ try{ await addDoc(collection(db,'families',FAM,'log'),{d:new Date().toISOString(),who:ME?ME.name:'Rodič',what}) }catch(e){} }
const parentOf = uid => PARENTS.find(x=>x.uid===uid);
const chLabel = c => { const p=parentOf(c.by); return p ? `${p.pos} challenge` : 'Výzva od rodičů' };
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
  if(MODE==='coach'){ $('#chips').innerHTML = `<span class="chip">${esc(ME?ME.name:'Rodič')}</span>`; return }
  if(MODE!=='kid'||(!FAM&&!DEMO)){ $('#chips').innerHTML=''; return }
  $('#chips').innerHTML = `<span class="chip">${TH.pts} <b>${S.pts}</b></span> <span class="chip">Minuty <b>${S.bank}</b></span> <span class="chip">Dní v řadě <b>${streakNow(S.streak)}</b></span>`;
}
function medal(b,thr=CFG.thr){ if(b>=100) return '<span class="medal m1">Zlato</span>'; if(b>=90&&b>=thr) return '<span class="medal m2">Stříbro</span>'; if(b>=thr) return '<span class="medal m3">Bronz</span>'; return '' }
const best = (t,ex,st=S) => (((st.stats||{}).ex||{})[t+':'+ex]||{best:0}).best;
/* pořadí trailů/sálů podle profilu dítěte (např. dcera začíná od Z) */
const ordOf = p => { const o=((p&&p.order)||[]).filter(l=>LETTERS.includes(l)); return [...new Set([...o,...LETTERS])] };
const ORD = () => ordOf(P);
function unlocked(i){ const O=ORD(), k=O[i]; if(!OB[k]) return false; return i===0 || best(O[i-1],'zavod')>=CFG.thr }
/* keep = obnovení stejné obrazovky (živá data): zachová pozici, otevřené sekce a rozepsané formuláře */
let pendingRe=null, dirty=false;
function show(view, html, keep){
  document.body.classList.toggle('coachmode', view==='coach'); document.body.classList.toggle('pz', MODE==='coach');
  if(keep&&VIEW===view){
    if(app.__last===html) return;
    const ae=document.activeElement;
    if(dirty||(ae&&app.contains(ae)&&/INPUT|SELECT|TEXTAREA/.test(ae.tagName))){ pendingRe=view; return }
    const y=window.scrollY, open=[...app.querySelectorAll('details[open] summary')].map(x=>x.textContent);
    app.innerHTML=html; app.__last=html;
    app.querySelectorAll('details summary').forEach(x=>{ if(open.includes(x.textContent)) x.parentElement.open=true });
    window.scrollTo(0,y); setTimeout(animScenes,60); return;
  }
  VIEW=view; dirty=false; pendingRe=null; app.innerHTML=html; app.__last=html; window.scrollTo(0,0); setTimeout(animScenes,60);
}
function animScenes(){ try{ startHero(); startBanner() }catch(e){ console.warn(e) } }
function toast(t){ const d=document.createElement('div'); d.className='toast'; d.textContent=t; document.body.appendChild(d); setTimeout(()=>d.remove(),3200) }
document.addEventListener('input',e=>{ if(e.target.closest&&e.target.closest('#app form')) dirty=true });
document.addEventListener('focusout',()=>setTimeout(()=>{ if(pendingRe&&!dirty&&!(document.activeElement&&app.contains(document.activeElement)&&/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))){ const v=pendingRe; pendingRe=null; if(v==='coach'&&VIEW==='coach') coach(); if(v==='home'&&VIEW==='home') home(true) } },250));

/* obsah podle úrovně a motivu dítěte */
function content(t){
  const keys = t==='ALL' ? Object.keys(OB) : [t];
  const easy = P.level===3;
  const slova = keys.flatMap(k=>OB[k].slova).filter(w=>!easy||!HARD.has(w.w));
  const vety = keys.flatMap(k=>(P.theme==='dance'&&OB[k].vety_tanec)||OB[k].vety).filter(v=>!easy||![...HARD].some(h=>v.why.toLowerCase().includes(h.toLowerCase())));
  return {slova, vety, chytaky: t==='ALL'?[]:(OB[t].chytaky||[])};
}

/* ---------- lišta postupu ve hře: svět se posouvá, jezdec/tanečnice skáče přes překážky a sbírá mince/hvězdy ---------- */
const SEG=150, RX=86;
function stripN(){ try{ return R&&R.items?(R.ex==='servis'?R.pairs:R.items.length):10 }catch(e){ return 10 } }
function strip(p){
  const N=stripN(), dance=P.theme==='dance', k=Math.round(p*N), W=RX+N*SEG+420, G=128, im=imgOf('trenink');
  const cx=i=>RX+i*SEG+SEG*.55;
  let obs='', coins='';
  for(let i=0;i<N;i++){ const x=cx(i);
    if(dance){ obs+=`<path d="M${x-26} 0L${x+26} 0L${x+46} ${G}L${x-46} ${G}Z" fill="url(#spot)"/><ellipse cx="${x}" cy="${G+4}" rx="40" ry="7" fill="#fff3b0" opacity=".45"/><path d="M${x-14} ${G}h28" stroke="#ffd23f" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
      coins+=`<g class="coin" data-i="${i}" style="transform-origin:${x}px 86px"><path d="M${x} 72l4.4 9 9.9 1.4-7.2 7 1.7 9.9-8.8-4.7-8.8 4.7 1.7-9.9-7.2-7 9.9-1.4z" fill="#ffd23f" stroke="#b7791f" stroke-width="1.5"/></g>` }
    else { obs+=`<path d="M${x-52} ${G}Q${x-18} ${G} ${x-8} ${G-24}H${x+20}Q${x+38} ${G-10} ${x+64} ${G}Z" fill="#a85b24"/><path d="M${x-52} ${G}Q${x-18} ${G} ${x-8} ${G-24}H${x+20}Q${x+38} ${G-10} ${x+64} ${G}" fill="none" stroke="#e8a86e" stroke-width="3"/><path d="M${x-6} ${G-22}v22M${x+18} ${G-22}v22" stroke="#7a3f16" stroke-width="2" opacity=".5"/>`;
      coins+=`<g class="coin" data-i="${i}" style="transform-origin:${x+6}px 74px"><circle cx="${x+6}" cy="74" r="9" fill="#ffd23f" stroke="#b7791f" stroke-width="2.5"/><path d="M${x+6} 68v12" stroke="#b7791f" stroke-width="2.5" stroke-linecap="round"/></g>` }
  }
  const fx=RX+N*SEG+60;
  const fin=dance?`<g transform="translate(${fx} ${G})"><path d="M0 -70h70v70H0z" fill="#7a1035"/><path d="M0 -70Q14 -35 4 0H0zM70 -70Q56 -35 66 0h4z" fill="#be123c"/><path d="M35 -58l5 10 11 1.6-8 7.8 1.9 11-9.9-5.2-9.9 5.2 1.9-11-8-7.8 11-1.6z" fill="#ffd23f"/></g>`
    :`<g transform="translate(${fx} ${G-64})"><rect width="3" height="64" fill="#eee"/><path d="M3 0h30v18H3z" fill="#111"/><path d="M3 0h7.5v9H3zM18 0h7.5v9H18zM10.5 9h7.5v9h-7.5zM25.5 9h7.5v9h-7.5z" fill="#fff"/></g>`;
  const ground=dance?`<rect y="${G}" width="${W}" height="30" fill="#7b4a22"/>${[...Array(Math.ceil(W/44))].map((_,i)=>`<path d="M${i*44} ${G}l-14 30" stroke="#5e3515" stroke-width="2"/>`).join('')}<rect y="${G}" width="${W}" height="3" fill="#c08a4a"/>`
    :`<rect y="${G}" width="${W}" height="30" fill="#6b3f1d"/><rect y="${G}" width="${W}" height="4" fill="#c27a3e"/>${[...Array(Math.ceil(W/60))].map((_,i)=>`<circle cx="${i*60+20}" cy="${G+14}" r="2" fill="#4e2c12"/>`).join('')}`;
  return `<div class="strip v2 ${dance?'sd':'sb'}" data-n="${N}" ${im?`style="background-image:linear-gradient(rgba(0,0,0,0) 40%,rgba(0,0,0,.35)),url('${im}')"`:''}>
<div class="world" id="world" style="width:${W}px;transform:translateX(${-k*SEG}px)"><svg width="${W}" height="158" viewBox="0 0 ${W} 158"><defs><linearGradient id="spot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7c2" stop-opacity=".05"/><stop offset="1" stop-color="#fff7c2" stop-opacity=".45"/></linearGradient></defs>${obs}${fin}${ground}${coins}</svg></div>
<div class="srider${dance?' dancer':''}" id="rider"><div id="rb">${riderSVG('srsvg')}</div></div>
<div class="trick" id="trick"></div><div class="combo" id="combo"></div><div class="fx" id="fx"></div></div>`;
}
function setRider(p,ok){
  const w=$('#world'), r=$('#rider'), st=w&&w.closest('.strip'); if(!w) return;
  const N=+st.dataset.n||10, k=Math.round(p*N);
  if(ok!==undefined){ const c=w.querySelector(`.coin[data-i="${k-1}"]`); if(c) c.classList.add(ok?'got':'miss');
    if(ok) setTimeout(()=>burst(st,10,'#ffd23f'),380) }
  w.style.transform=`translateX(${-k*SEG}px)`; st.style.backgroundPositionX=`${30+40*p}%`;
  if(r){ r.classList.add('go'); clearTimeout(r.__t); r.__t=setTimeout(()=>r.classList.remove('go'),850);
    const cb=R&&R.combo||0; r.classList.toggle('hot',cb>=3); const ce=$('#combo'); if(ce){ ce.textContent=cb>=3?`🔥 ×${cb}`:''; ce.classList.toggle('on',cb>=3) } }
  if(p>=1) setTimeout(()=>burst(st,40),500);
}
function burst(st,n,color){
  const fx=st&&st.querySelector('.fx'); if(!fx) return;
  const cols=color?[color,'#fff']:['#ffd23f','#ff5d8f','#4ade80','#60a5fa','#fff','#f97316'];
  for(let i=0;i<n;i++){ const d=document.createElement('i'); const a=Math.random()*Math.PI*2, v=40+Math.random()*(color?50:120);
    d.style.cssText=`left:${color?RX+'px':(30+Math.random()*40)+'%'};top:${color?'45%':'30%'};background:${cols[i%cols.length]};--dx:${Math.cos(a)*v}px;--dy:${Math.sin(a)*v-(color?20:40)}px;--r:${Math.random()*720}deg`;
    fx.appendChild(d); setTimeout(()=>d.remove(),1200) }
}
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
  setRider(p,ok); chips(); save();
}
const progHTML = i => `<div class="prog"><span>${i}/${total()}</span><div class="bar"><i style="width:${i/total()*100}%"></i></div><span>Série ${R.combo}</span></div>`;
function drawQ(){
  const it=R.items[R.i]; let h=progHTML(R.i);
  if(it.kind==='gap') h+=`<div class="q ${it.sent?'sent':''}" id="qq">${esc(it.pre)}<span class="gap">_</span>${esc(it.post)}</div><div class="choices"><button class="btn big" data-a="i">i / í</button><button class="btn big" data-a="y">y / ý</button></div>`;
  else if(it.kind==='koren') h+=`<div class="q" id="qq">${esc(it.pre)}<span class="gap">_</span>${esc(it.post)}</div><p class="mut small">1. Z jakého slova to pochází?</p><div class="choices ${R.roots.length>4?'many':'three'}" id="k1">${R.roots.map(r=>`<button class="btn" data-a="r:${esc(r)}">${esc(r)}</button>`).join('')}</div><div id="k2"></div>`;
  else if(it.kind==='quiz') h+=`${it.svg?`<div class="qimg">${it.svg}</div>`:''}<div class="q sent">${esc(it.q)}</div><div class="choices three">${it.opts.map((o,i)=>`<button class="btn" data-a="o:${i}">${esc(o)}</button>`).join('')}</div>`;
  else h+=`<div class="q">${esc(it.w)}</div><div class="choices three"><button class="btn" data-a="v">Vyjmenované slovo</button><button class="btn" data-a="p">Příbuzné slovo</button><button class="btn" data-a="j">Jiné slovo (píše se i)</button></div>`;
  $('#qa').innerHTML = h + '<div id="fb"></div>';
}
const ALAB={i:'i/í',y:'y/ý',v:'vyjmenované',p:'příbuzné',j:'jiné'};
function rec(ok,q,a,r){ if(!R) return; (R.log=R.log||[]).push({ok,q:String(q).slice(0,140),a:String(a).slice(0,80),r:String(r).slice(0,80)}) }
function answer(a,btn){
  if(!R||R.lock) return; const it=R.items[R.i];
  if(it.kind==='koren'&&a.startsWith('r:')){
    R.rootOk = a==='r:'+it.root;
    document.querySelectorAll('#k1 [data-a]').forEach(b=>{ b.disabled=true; if(b.dataset.a==='r:'+it.root) b.classList.add('right') });
    if(!R.rootOk) btn.classList.add('wrong');
    $('#k2').innerHTML=`<p class="mut small">${R.rootOk?'Správně!':`Kořen je „${esc(it.root)}“.`} 2. Doplň písmeno:</p><div class="choices"><button class="btn big" data-a="i">i / í</button><button class="btn big" data-a="y">y / ý</button></div>`;
    return;
  }
  R.lock=true; let ok,right,txt;
  if(it.kind==='quiz'){ right='o:'+it.right; ok=a===right; txt=it.why; let sv=it.svg?it.svg.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim():''; if(/^[\d +]+( \?| \d+)$/.test(sv)){ const t=sv.split(' '); if(t[t.length-1]==='?') t.pop(); else t.splice(t.length-1,0,'='); sv=t.join(' ') } else sv=''; rec(ok,(sv?sv+' · ':'')+it.q,it.opts[+a.slice(2)],it.opts[it.right]) }
  else if(it.kind==='koren'){ right='yý'.includes(it.c)?'y':'i'; ok=a===right&&R.rootOk; rec(ok,it.pre+'_'+it.post,(R.rootOk?'':'kořen špatně, ')+ALAB[a],it.root+', '+it.c); $('#qq').innerHTML=`${esc(it.pre)}<b class="fill">${esc(it.c)}</b>${esc(it.post)}`; txt=it.why; document.querySelectorAll('#k2 [data-a]').forEach(b=>{ b.disabled=true; if(b.dataset.a===right) b.classList.add('right') }); if(a!==right) btn.classList.add('wrong'); R.rootOk=false;
    hit(ok, it.key, (R.i+1)/total());
    $('#fb').innerHTML = ok ? `<div class="fb ok">${TH.ok} ${esc(txt)}</div>` : `<div class="fb no">${TH.no} ${esc(txt)}<br><button class="btn sec" data-act="next">${TH.next}</button></div>`;
    if(ok) setTimeout(next,1300); return; }
  else if(it.kind==='gap'){ right='yý'.includes(it.c)?'y':'i'; ok=a===right; rec(ok,it.pre+'_'+it.post,ALAB[a],it.c); $('#qq').innerHTML=`${esc(it.pre)}<b class="fill">${esc(it.c)}</b>${esc(it.post)}`; txt=it.why }
  else { right=it.t; ok=a===right; txt=reason(it); rec(ok,it.w,ALAB[a],ALAB[right]) }
  document.querySelectorAll('[data-a]').forEach(b=>{ b.disabled=true; if(b.dataset.a===right) b.classList.add('right') });
  if(!ok) btn.classList.add('wrong');
  hit(ok, it.kind==='gap'?it.key:it.kind==='quiz'?null:it.w, (R.i+1)/total());
  $('#fb').innerHTML = ok ? `<div class="fb ok">${TH.ok} ${esc(txt)}</div>` : `<div class="fb no">${TH.no} ${esc(txt)}<br><button class="btn sec" data-act="next">${TH.next}</button></div>`;
  if(ok) setTimeout(next, R.ex==='pump'?700:it.kind==='quiz'?1600:1300);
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
  else { R.miss++; setTimeout(()=>{ R.open=[]; R.lock=false; drawServis() },1100) }
}
/* ---------- dlouhodobé statistiky: týdny a dovednosti ---------- */
const SUBJS=['Čeština','Matematika','Čtení','Člověk a svět','Angličtina','Výzvy od rodičů'];
const wkId = d => { const x=new Date(d); const day=(x.getDay()+6)%7; x.setDate(x.getDate()-day); return dstr(x) };
const wkAdd = (w,n) => { const x=new Date(w+'T12:00:00'); x.setDate(x.getDate()+7*n); return dstr(x) };
const fmtWk = w => { const a=new Date(w+'T12:00:00'), b=new Date(a); b.setDate(b.getDate()+6); return `${a.getDate()}. ${a.getMonth()+1}.–${b.getDate()}. ${b.getMonth()+1}.` };
function aggAdd(st,{d,s:subj,n:name,cnt,ok,sec,x}){
  st.wk=st.wk||{}; st.sk=st.sk||{}; const w=wkId(d);
  const W=st.wk[w]=st.wk[w]||{s:{},sec:0,r:0}; const ws=W.s[subj]=W.s[subj]||[0,0]; ws[0]+=cnt; ws[1]+=ok; W.sec+=sec||0; W.r++;
  const id=subj+'|'+name, K=st.sk[id]=st.sk[id]||{s:subj,n:name,t:[0,0],w:{},x:[]};
  K.t[0]+=cnt; K.t[1]+=ok; const kw=K.w[w]=K.w[w]||[0,0]; kw[0]+=cnt; kw[1]+=ok; K.last=String(d).slice(0,10);
  const ws2=Object.keys(K.w).sort(); while(ws2.length>16) delete K.w[ws2.shift()];
  if(x&&x.length) K.x=[...x.map(m=>({...m,d:String(d).slice(0,10)})),...K.x].slice(0,6);
}
function trailLetter(w){ for(const l of LETTERS) for(const th of Object.values(THEMES)) if(tname(l,th)===w) return l; return null }
function histSkill(h){
  const w=String(h.w||'').replace(' (archiv)','');
  if(SUBJS.includes(w)) return {s:w,n:h.t};
  if(String(h.k||'').startsWith('CH:')||/Výzva|challenge/i.test(w)){ const v=(window.VYZVY||[]).find(x=>'CH:'+x.id===h.k)||{}; return {s:v.subj||'Výzvy od rodičů',n:v.skill||h.t} }
  if(w==='Opakovačka') return {s:'Čeština',n:'Vyjmenovaná slova – opakování'};
  const l=trailLetter(w); return {s:'Čeština',n:l?'Vyjmenovaná slova po '+l:'Vyjmenovaná slova – všechna'};
}
function aggFromHist(st){
  if(st.agg) return st; st.wk={}; st.sk={};
  const MEM=Object.values(THEMES).map(t=>t.ex.servis[0]);
  for(const h of [...(st.hist||[])].reverse()){ const sk=histSkill(h), mem=!h.n&&MEM.includes(h.t), cnt=mem?0:(h.n||10), ok=mem?0:(h.n?h.o:Math.round((h.p||0)/10)); aggAdd(st,{d:h.d,s:sk.s,n:sk.n,cnt,ok,sec:h.s,x:h.x}) }
  st.agg=1; return st;
}
function roundSkill(){
  if(R.sk) return R.sk;
  return {s:'Čeština',n:T==='ALL'?'Vyjmenovaná slova – všechna':'Vyjmenovaná slova po '+T};
}
const xsHTML = xs => `<ul class="xs">${xs.map(x=>`<li>${esc(x.q)}<br><span class="no">✗ ${esc(x.a)}</span> · <span class="ok">✓ ${esc(x.r)}</span></li>`).join('')}</ul>`;
function finish(){
  dayCheck(); const t=today(), ex=R.ex, key=R.key||T+':'+ex, sec=Math.round((Date.now()-R.start)/1000);
  const pct = ex==='servis' ? Math.max(0,100-Math.max(0,R.miss-2*R.pairs)*4) : Math.round(R.ok/R.items.length*100);
  const st=S.stats.ex[key]||{plays:0,best:0}; st.plays++; st.best=Math.max(st.best,pct); st.last=t; S.stats.ex[key]=st;
  S.days[t].sec+=sec; S.days[t].rounds++;
  if(S.streak.last!==t){ S.streak.n = S.streak.last===yday() ? S.streak.n+1 : 1; S.streak.last=t }
  let earned=0, capped=false;
  if(R.noMin){}
  else if(pct>=CFG.thr&&R.low){ const a=S.earned.arch||0; earned=Math.max(0,Math.min(1,5-a,CFG.cap-S.earned.min)); S.earned.arch=a+earned; S.earned.min+=earned; S.bank+=earned; S.pts+=20 }
  else if(pct>=CFG.thr){ const base=S.earned.done[key]?Math.ceil(CFG.per/2):CFG.per; earned=Math.max(0,Math.min(base,CFG.cap-S.earned.min)); capped=earned<base; S.earned.min+=earned; S.earned.done[key]=1; S.bank+=earned; S.pts+=20 }
  if(R.onDone) R.onDone(pct);
  const LG=R.log||[], xs=LG.filter(x=>!x.ok).slice(0,15).map(({q,a,r})=>({q,a,r}));
  aggFromHist(S); { const sk=roundSkill(), mem=ex==='servis'; aggAdd(S,{d:new Date().toISOString(),s:sk.s,n:sk.n,cnt:mem?0:(LG.length||10),ok:mem?0:(LG.length?LG.filter(x=>x.ok).length:Math.round(pct/10)),sec,x:xs}) }
  S.hist=[{d:new Date().toISOString(),w:R.where||tname(T),t:R.title||exn(ex),p:pct,s:sec,k:key,...(LG.length?{n:LG.length,o:LG.filter(x=>x.ok).length,x:xs}:{})},...(S.hist||[])].slice(0,40);
  LS.set('state', JSON.stringify(S)); push(); chips();
  const wr=[...new Set(R.wrong)];
  show('result', `<h1>${pct>=CFG.thr?TH.win:TH.lose}</h1>${strip(1)}
<div class="panel"><div class="big-res">${pct} %</div><p>${esc(R.title||exn(ex))} · ${Math.floor(sec/60)} min ${sec%60} s ${medal(pct)}</p>
<p>${earned?`${gv('Vydělal','Vydělala')} sis <b class="fill">${earned} min</b> ${TH.unit}.`:pct>=CFG.thr?'':`Na minuty potřebuješ aspoň ${CFG.thr} %.`}${capped?' Dnešní strop minut je vyčerpaný.':''}</p>
${wr.length?`<p class="small mut">Na tyhle si dej pozor: ${wr.map(esc).join(', ')}</p>`:''}${!wr.length&&xs.length?`<details class="small"><summary>Kde jsi ${gv('chyboval','chybovala')} (${xs.length})</summary>${xsHTML(xs)}</details>`:''}</div>
<div class="row">${R.again||`<button class="btn" data-act="play" data-ex="${ex}">${TH.again}</button>`}${R.backBtn||(T==='ALL'?`<button class="btn sec" data-act="training">${TH.map}</button>`:`<button class="btn sec" data-act="trail">${TH.back}</button>`)}</div>`);
  R=null; if(pct>=CFG.thr) setTimeout(()=>{ anim('flip'); trick(TH.fin) },300);
}

/* ---------- obrazovky dítěte ---------- */
function training(){
  const last=ORD()[LETTERS.length-1], bigU=best(last,'zavod')>=CFG.thr, L=KLEVEL(P);
  show('training', `${banner('Trénink','trenink')}<p class="mut">Stálé ${TH.places_h.toLowerCase()} se vším učivem vyjmenovaných slov.</p>${imgOf('trenink')?'':strip(.3)}
<div class="list">${ORD().map((t,i)=>{ const u=unlocked(i); return `<button class="item" ${u?`data-act="trail" data-t="${t}"`:'disabled'}><span class="dot lv-l">${t}</span><span><span class="t">${esc(tname(t))}</span><br><span class="s">${u?'Vyjmenovaná slova po '+t:OB[t]?TH.locked:'Zamčeno – brzy'}</span></span>${u?medal(best(t,'zavod')):''}</button>` }).join('')}
<button class="item" ${bigU?'data-act="bigrace"':'disabled'}><span class="dot lv-k"></span><span><span class="t">${TH.big}</span><br><span class="s">${bigU?`${L.big[0]+L.big[1]} otázek ze všech vyjmenovaných slov`:`Odemkne se po: ${esc(tname(last))}`}</span></span>${bigU?medal(best('ALL','zavod')):''}</button></div>
<div class="row"><button class="btn sec" data-act="home">Domů</button></div>`);
}
function trail(){
  const allMed=['servis','pump','rozcesti','trail'].every(e=>best(T,e)>=CFG.thr);
  show('trail', `<h1>${esc(tname(T))}</h1><p class="mut">Vyjmenovaná slova po ${T}. ${TH.lvl}</p>
<div class="list"><button class="item" data-act="learn"><span class="dot lv-l">${T}</span><span><span class="t">${TH.learn}</span><br><span class="s">Slova, jejich význam a rodina slov</span></span></button>
${Object.keys(LV_EX).map(k=>{ const lock=k==='zavod'&&!allMed; return `<button class="item" ${lock?'disabled':`data-act="play" data-ex="${k}"`}><span class="dot lv-${LV_EX[k]}"></span><span><span class="t">${exn(k)}</span><br><span class="s">${lock?TH.zlock:TH.ex[k][1]}</span></span>${medal(best(T,k))}</button>` }).join('')}</div>
<div class="row"><button class="btn sec" data-act="training">Zpět na trénink</button></div>`);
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
  show('garage', `${imgOf('garage')?banner(TH.garage,'garage',P.theme==='dance'?'':riderSVG('gsprite')):`<h1>${TH.garage}</h1>${strip(.45)}`}<p class="mut">${TH.gsub} Máš <b class="fill">${S.pts}</b> bodů.</p>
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
  if(DEMO){ msg=`<div class="fb ok">V ukázce se žádost o minuty nikam neodesílá.</div>`; return home(true) }
  if(S.bank<5) return; const m=Math.floor(S.bank/5)*5;
  try{ await addDoc(collection(db,'families',FAM,'req'),{m,d:new Date().toISOString(),ok:false,kid:KID}) }
  catch(e){ msg=`<div class="fb no">Žádost se nepodařilo odeslat. Zkontroluj internet a zkus to znovu.</div>`; return home() }
  S.bank-=m; LS.set('state',JSON.stringify(S)); push(); chips();
  msg=`<div class="fb ok">Žádost poslána rodičům: ${m} min. Až je přidají ve Family Link, můžeš pokračovat.<br>${shareBtns(m)}</div>`;
  home();
}
function shareBtns(m){
  const ps=PARENTS.filter(x=>x.tel);
  if(!ps.length) return `<button class="btn sec" data-act="share" data-m="${m}">Napsat rodičům</button>`;
  return `<div class="row" style="margin:6px 0 0">${ps.map(x=>`<button class="btn sec" data-act="share" data-m="${m}" data-p="${esc(x.uid)}">Napsat ${esc(x.dat)}</button>`).join('')}</div>`;
}
async function share(m,puid){
  const pp=puid?parentOf(puid):null;
  const text=`${pp?pp.voc:'Ahoj'}, ${gv('vydělal','vydělala')} jsem si ${TH.where} ${m} minut. Přidáš mi je ve Family Link?`;
  const tel=String((pp&&pp.tel)||CFG.tel||'').replace(/[^+\d]/g,'');
  if(tel){ location.href=`sms:${tel}?body=${encodeURIComponent(text)}`; return }
  try{ if(navigator.share){ await navigator.share({text}); return } }catch(e){ return }
  location.href='sms:?body='+encodeURIComponent(text);
}




/* barvy: zesvětlení/ztmavení hex (f>0 světlejší, f<0 tmavší) */
function shade(hex,f){ const n=parseInt(hex.slice(1),16); let r=n>>16,g=n>>8&255,b=n&255; const t=f<0?0:255, a=Math.abs(f); r=Math.round(r+(t-r)*a); g=Math.round(g+(t-g)*a); b=Math.round(b+(t-b)*a); return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1) }
/* propracovaná tanečnice (malovaný herní styl); chodidla na y=176 z 200 = 88 % */
function dancerSVG(cls,fr,he){
  const u='d'+Math.random().toString(36).slice(2,7), ol='#5a2340', L=(d,w=7,c=`url(#${u}tg)`)=>`<path d="${d}" stroke="${ol}" stroke-width="${w+2}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<svg class="${cls} dancer" viewBox="0 0 120 200" aria-hidden="true"><defs>
<linearGradient id="${u}sk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe4d0"/><stop offset="1" stop-color="#e9a682"/></linearGradient>
<linearGradient id="${u}dr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(fr,.4)}"/><stop offset=".5" stop-color="${fr}"/><stop offset="1" stop-color="${shade(fr,-.35)}"/></linearGradient>
<radialGradient id="${u}tu" cx=".45" cy=".3" r=".75"><stop offset="0" stop-color="${shade(fr,.7)}"/><stop offset=".55" stop-color="${shade(fr,.3)}"/><stop offset="1" stop-color="${shade(fr,-.1)}"/></radialGradient>
<linearGradient id="${u}hr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9a6a3e"/><stop offset="1" stop-color="#3a2112"/></linearGradient>
<linearGradient id="${u}tg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffdbe2"/><stop offset="1" stop-color="#eea3b4"/></linearGradient>
<linearGradient id="${u}sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd0dc"/><stop offset="1" stop-color="#e98ea8"/></linearGradient>
</defs><g class="hop">
<ellipse class="shd" cx="60" cy="178" rx="22" ry="4.5" fill="rgba(0,0,0,.3)"/>
${L('M56 108C57 132 58 150 59 168')}
<path d="M56.5 160l5 5M61.5 160l-5 5" stroke="#f08aa8" stroke-width="1.5" stroke-linecap="round"/>
<path d="M55.5 166c0-4 7-4 7 0l-.7 8.5c-.4 3-5.2 3-5.6 0z" fill="url(#${u}sh)" stroke="${ol}" stroke-width="1"/>
<path d="M57.5 168v5" stroke="#fff" stroke-width="1" opacity=".6"/>
${L('M64 108C72 113 80 119 83 127C77 132 67 137 60 140')}
<path d="M62 136c-4 1-7 3-8 6 3 1 7 0 9-2z" fill="url(#${u}sh)" stroke="${ol}" stroke-width="1"/>
<path d="M48 82C36 70 35 44 52 28" stroke="${ol}" stroke-width="7.5" fill="none" stroke-linecap="round"/><path d="M48 82C36 70 35 44 52 28" stroke="url(#${u}sk)" stroke-width="5.5" fill="none" stroke-linecap="round"/>
<path d="M72 82C84 70 85 44 68 28" stroke="${ol}" stroke-width="7.5" fill="none" stroke-linecap="round"/><path d="M72 82C84 70 85 44 68 28" stroke="url(#${u}sk)" stroke-width="5.5" fill="none" stroke-linecap="round"/>
<ellipse cx="55" cy="25.5" rx="4" ry="3" fill="url(#${u}sk)" stroke="${ol}" stroke-width=".9" transform="rotate(-30 55 25.5)"/><ellipse cx="65" cy="25.5" rx="4" ry="3" fill="url(#${u}sk)" stroke="${ol}" stroke-width=".9" transform="rotate(30 65 25.5)"/>
<path d="M16 108c7-9 21-14 44-14s37 5 44 14c-4 5-9 3-12 7-4-3-8 2-12 0-4-3-8 1-12 0-3-1-5-3-8-3s-5 2-8 3c-4 1-8-3-12 0-4 2-8-3-12 0-3-4-8-2-12-7z" fill="${shade(fr,.15)}" stroke="${ol}" stroke-width="1"/>
<path d="M22 104c6-6 19-10 38-10s32 4 38 10c-5 4-9 2-12 5-4-2-8 1-12 0-4-2-7 1-11 0s-7-2-11 0c-4 1-8-2-12 0-3-3-8-1-12-5z" fill="url(#${u}tu)" stroke="${ol}" stroke-width="1"/>
${[[30,103],[38,99],[46,104],[54,100],[66,100],[74,104],[82,99],[90,103]].map(([x,y])=>`<path d="M60 96L${x} ${y+4}" stroke="${shade(fr,.6)}" stroke-width=".7" opacity=".7"/>`).join('')}
${[[32,104],[44,100],[58,105],[71,100],[86,104],[38,109],[79,110],[60,111]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3?1:1.5}" fill="#fff" opacity=".95"/>`).join('')}
<path d="M50 97c-1-8 0-15 2-20 5-3 11-3 16 0 2 5 3 12 2 20-6 3-14 3-20 0z" fill="url(#${u}dr)" stroke="${ol}" stroke-width="1"/>
<path d="M50 96c6 3 14 3 20 0" stroke="#ffd36b" stroke-width="2.2" fill="none"/>
<path d="M53 79c3 4 11 4 14 0" stroke="#ffd36b" stroke-width="1.5" fill="none"/>
<path d="M56 84l4 7 4-7" stroke="${shade(fr,.55)}" stroke-width="1.1" fill="none"/>
<path d="M53 80c-1 5-1 10 0 14" stroke="#fff" stroke-width="1.2" opacity=".35" fill="none"/>
<rect x="56.5" y="61" width="7" height="13" rx="3" fill="url(#${u}sk)" stroke="${ol}" stroke-width=".8"/>
<circle cx="60" cy="50" r="12.5" fill="url(#${u}sk)" stroke="${ol}" stroke-width="1"/>
<path d="M47.4 50c-1.5-15 9.6-20.5 16.6-18.5 8 2 10.5 9 10.3 15.5-2.5-6.5-8.6-10-15-9-6 1-10 5.5-11.9 12z" fill="url(#${u}hr)" stroke="${ol}" stroke-width="1"/>
<path d="M48 48c-1.5 4-1 8 1 11M72.5 47c1.5 4 1 8-1 11" stroke="#5a3519" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M53 38c3-3 8-4 12-2" stroke="#c49266" stroke-width="1.4" fill="none" opacity=".9"/>
<circle cx="60" cy="31" r="7.5" fill="url(#${u}hr)" stroke="${ol}" stroke-width="1"/>
<path d="M56 28c2-2 5-2 7 0" stroke="#d2a374" stroke-width="1.4" fill="none"/>
<path d="M60 37l-8.5-5.5 1 9.5zM60 37l8.5-5.5-1 9.5z" fill="${he}" stroke="${ol}" stroke-width=".9"/>
<circle cx="60" cy="37" r="2.3" fill="${shade(he,-.18)}" stroke="${ol}" stroke-width=".8"/>
<path d="M53.6 51.5c1.2 1.3 3 1.3 4.2 0M62.4 51.5c1.2 1.3 3 1.3 4.2 0" stroke="#4a2a1c" stroke-width="1.25" fill="none" stroke-linecap="round"/>
<path d="M53.4 50.6l-1-1M66.8 50.6l1-1" stroke="#4a2a1c" stroke-width=".9" stroke-linecap="round"/>
<circle cx="53.5" cy="56" r="2.7" fill="#ff8fa8" opacity=".5"/><circle cx="66.7" cy="56" r="2.7" fill="#ff8fa8" opacity=".5"/>
<path d="M57.8 58.6c1.3 1.4 3.1 1.4 4.4 0" stroke="#c4566e" stroke-width="1.3" fill="none" stroke-linecap="round"/>
<path d="M52 43c1.5-1.5 3.5-2.3 5-2.4" stroke="#fff" stroke-width="1" opacity=".4" fill="none"/>
</g></svg>`;
}

/* propracovaný jezdec na MTB (malovaný herní styl); kola dosedají na y=123, viewBox od -24 → 87,5 % výšky */
function riderBikeSVG(cls,fr,he){
  const u='r'+Math.random().toString(36).slice(2,7), ol='#1d1a17';
  const wheel=(cx,cy)=>`<circle cx="${cx}" cy="${cy}" r="22.5" fill="none" stroke="${ol}" stroke-width="7"/><circle cx="${cx}" cy="${cy}" r="22.5" fill="none" stroke="#2d2d2d" stroke-width="5"/>
<circle cx="${cx}" cy="${cy}" r="24.3" fill="none" stroke="#3a3a3a" stroke-width="2.2" stroke-dasharray="2.5 3.5"/>
<circle cx="${cx}" cy="${cy}" r="19" fill="none" stroke="url(#${u}rim)" stroke-width="2.2"/>
<g class="spin" style="transform-origin:${cx}px ${cy}px">${[0,30,60,90,120,150].map(a=>{const t=a*Math.PI/180,dx=Math.cos(t)*18,dy=Math.sin(t)*18;return `<line x1="${cx-dx}" y1="${cy-dy}" x2="${cx+dx}" y2="${cy+dy}" stroke="#c9ced6" stroke-width=".8"/>`}).join('')}<circle cx="${cx}" cy="${cy}" r="7" fill="none" stroke="#9aa3ad" stroke-width="1.5"/></g>
<circle cx="${cx}" cy="${cy}" r="3" fill="#555" stroke="${ol}" stroke-width="1"/>`;
  const lim=(d,w,c)=>`<path d="${d}" stroke="${ol}" stroke-width="${w+2.5}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const jer='#27405e', pant='#2b2b30';
  return `<svg class="${cls}" viewBox="0 -24 200 168" aria-hidden="true"><defs>
<linearGradient id="${u}fr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(fr,.35)}"/><stop offset=".5" stop-color="${fr}"/><stop offset="1" stop-color="${shade(fr,-.35)}"/></linearGradient>
<linearGradient id="${u}rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8ecf0"/><stop offset="1" stop-color="#6d7680"/></linearGradient>
<linearGradient id="${u}hm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(he,.35)}"/><stop offset=".6" stop-color="${he}"/><stop offset="1" stop-color="${shade(he,-.3)}"/></linearGradient>
<linearGradient id="${u}gl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff9a2e"/><stop offset=".5" stop-color="#ffd36b"/><stop offset="1" stop-color="#e2582b"/></linearGradient>
<linearGradient id="${u}st" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#c78f1a"/></linearGradient>
<linearGradient id="${u}jr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(jer,.25)}"/><stop offset="1" stop-color="${shade(jer,-.25)}"/></linearGradient>
</defs><g class="hop">
<ellipse class="shd" cx="100" cy="125" rx="60" ry="4.5" fill="rgba(0,0,0,.28)"/>
${lim('M84 32L92 64L86 99',6.5,shade(pant,-.3))}
<path d="M80 101h11" fill="none" stroke="${ol}" stroke-width="4.5" stroke-linecap="round"/>
${wheel(55,100)}${wheel(145,100)}
<circle cx="145" cy="100" r="9.5" fill="none" stroke="#b9c0c8" stroke-width="1.5"/>
<path d="M98 98L55 100M84 63L55 100" fill="none" stroke="${ol}" stroke-width="5.5" stroke-linecap="round"/><path d="M98 98L55 100M84 63L55 100" fill="none" stroke="url(#${u}fr)" stroke-width="3.3" stroke-linecap="round"/>
<path d="M134 68L98 98L83 56M128 52L84 62" fill="none" stroke="${ol}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M134 68L98 98L83 56M128 52L84 62" fill="none" stroke="url(#${u}fr)" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M115 72L92 76" fill="none" stroke="${ol}" stroke-width="4.4" stroke-linecap="round"/><path d="M115 72L92 76" fill="none" stroke="#d9a228" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="2 1.5"/>
<path d="M126 48L134 70" fill="none" stroke="${ol}" stroke-width="8" stroke-linecap="round"/><path d="M126 48L134 70" fill="none" stroke="#2f2f33" stroke-width="6" stroke-linecap="round"/>
<path d="M133 66L145 100" fill="none" stroke="${ol}" stroke-width="6" stroke-linecap="round"/><path d="M133.5 67L140 86" fill="none" stroke="url(#${u}st)" stroke-width="3.6" stroke-linecap="round"/><path d="M140 86L145 100" fill="none" stroke="#2f2f33" stroke-width="4" stroke-linecap="round"/>
<path d="M125 48L125 40M117 37h15" fill="none" stroke="${ol}" stroke-width="3.2" stroke-linecap="round"/><path d="M117 37h15" fill="none" stroke="#3a3a40" stroke-width="1.8" stroke-linecap="round"/>
<path d="M76 53l13 1" fill="none" stroke="${ol}" stroke-width="4.5" stroke-linecap="round"/>
<circle cx="98" cy="98" r="7.5" fill="#8d959e" stroke="${ol}" stroke-width="1.4"/><circle cx="98" cy="98" r="4.8" fill="none" stroke="#d3d8de" stroke-width="1" stroke-dasharray="2 1.5"/>
<path d="M98 98L110 95" fill="none" stroke="${ol}" stroke-width="3" stroke-linecap="round"/><path d="M105 96h10" fill="none" stroke="${ol}" stroke-width="3.6" stroke-linecap="round"/>
${lim('M84 32L107 52L110 92',8,pant)}
<path d="M101 45l8 9" fill="none" stroke="#18181b" stroke-width="7.5" stroke-linecap="round"/><path d="M102 46.5l5 5.5" fill="none" stroke="#55555e" stroke-width="2" stroke-linecap="round"/>
<path d="M104 91c4-2 11-2 14 0 1 3-1 5-4 5h-9c-2 0-3-3-1-5z" fill="#1f1f24" stroke="${ol}" stroke-width="1"/><path d="M106 91h9" fill="none" stroke="${fr}" stroke-width="1.3"/>
<path d="M76 34C82 20 92 6 104 0L117 11C106 18 97 29 92 40Z" fill="url(#${u}jr)" stroke="${ol}" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M82 29C89 17 97 8 108 3" fill="none" stroke="${fr}" stroke-width="3.4" fill="none"/>
<path d="M88 35C94 25 101 17 111 10" fill="none" stroke="#fff" stroke-width="1" fill="none" opacity=".25"/>
<path d="M75 31c3-5 12-5 16 0l-1 9c-4 3-10 3-14 0z" fill="${pant}" stroke="${ol}" stroke-width="1.2"/>
${lim('M110 6L116 24L123 36',6.2,jer)}
<path d="M118 32c3-2 7-1 8 1l-1 5c-2 1-6 1-7-1z" fill="#1f1f24" stroke="${ol}" stroke-width="1"/>
<path d="M104 -10c0-10 9-16 18-14 8 2 12 9 11 16l-3 9c-3 4-10 5-15 3-7-2-10-7-11-14z" fill="url(#${u}hm)" stroke="${ol}" stroke-width="1.5"/>
<path d="M119 -3c3-1 9 0 13 2-1 5-5 9-11 9-3-1-4-6-2-11z" fill="${shade(he,-.4)}" stroke="${ol}" stroke-width="1.2"/>
<path d="M122 1l8 1M122 4l7 .5" fill="none" stroke="#111" stroke-width=".9" opacity=".7"/>
<path d="M108 -19c5-4 15-5 21-1l7 4c-5 1-11 1-16 0z" fill="${shade(he,.15)}" stroke="${ol}" stroke-width="1.2"/>
<path d="M112 -11c4-2 13-2 19 1l-1 6c-5-2-12-2-17-1z" fill="url(#${u}gl)" stroke="${ol}" stroke-width="1.2"/>
<path d="M115 -9.5c3-1 8-1 11 0" fill="none" stroke="#fff" stroke-width="1.1" opacity=".75"/>
<path d="M104 -10c2 0 5 .4 8 .5" fill="none" stroke="#222" stroke-width="2.4"/>
<path d="M107 -21c3-2 8-3 12-2" fill="none" stroke="#fff" stroke-width="1.4" opacity=".5" fill="none"/>
</g></svg>`;
}
/* úvodní obrázek s projíždějícím jezdcem (pokud má motiv vlastní ilustraci) */
function riderSVG(cls){
  const fr=col(TH.frames,S.gar.f), he=col(TH.helms,S.gar.h);
  if(P.theme==='dance') return dancerSVG(cls||'hrider',fr,he);
  return riderBikeSVG(cls||'hrider',fr,he);
}
/* trasa jezdce po skocích v ilustraci bike-home (souřadnice v % obrázku; a = ve vzduchu, l = dopad) */
const ROUTE=[[16,31],[19,35],[22,39],[27,44],[29,47],[24,50],[18,51.5],[21,54],[26,57],[30,54.5],[34,51,'a'],[38,48.5,'a'],[43,49,'a'],[48,52.5,'a'],[53,58,'l'],[57,61.5],[61,65.5],[62.5,69],[64.5,66],[66.5,63.5],[69,58,'a'],[72,55,'a'],[75.5,56,'a'],[78.5,60,'a'],[81,66,'l'],[88,73],[96,81],[108,90]];
const HTRICKS=[['Backflip!','flip'],['360!','spin'],['Tabletop!','table'],['Whip!','whip']];
const DROUTE=[[-8,84],[12,83],[24,82],[30,79,'a'],[35,75,'a'],[40,76,'a'],[45,81,'l'],[55,81],[62,80],[67,77,'a'],[72,73,'a'],[77,74,'a'],[82,80,'l'],[95,82],[110,84]];
const DTRICKS=[['Piruetka!','spin'],['Skok!','table'],['Hvězda!','flip'],['Otočka!','spin']];
function startHero(){
  const el=document.querySelector('.hero:not(.banner) .hrider'); if(!el||el.__run) return; el.__run=1;
  const hero=el.parentElement, lab=document.createElement('div'); lab.className='tlabel'; hero.appendChild(lab);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){ el.style.left='40%'; el.style.top='86%'; el.style.transform='translate(-50%,-88%) scale(1.05)'; return }
  const seg=[]; let T=0;
  const dance=P.theme==='dance', RT=dance?DROUTE:ROUTE, TRK=dance?DTRICKS:HTRICKS;
  for(let i=1;i<RT.length;i++){ const a=RT[i-1], b=RT[i], air=b[2]==='a'||b[2]==='l'&&a[2]==='a'; const d=Math.hypot((b[0]-a[0])*1.5,b[1]-a[1])*(air?46:30); seg.push({a,b,t0:T,t1:T+d,air}); T+=d }
  const spans=[]; let cur=null; seg.forEach(g=>{ if(g.air){ if(!cur){ cur={t0:g.t0}; spans.push(cur) } cur.t1=g.t1 } else cur=null });
  const PAUSE=900; let t0=null, cyc=-1, tr=[];
  const frame=ts=>{
    if(!el.isConnected) return;
    if(t0===null) t0=ts;
    const c=Math.floor((ts-t0)/(T+PAUSE)), t=(ts-t0)%(T+PAUSE);
    if(c!==cyc){ cyc=c; tr=spans.map(()=>TRK[Math.floor(Math.random()*TRK.length)]) }
    if(t>T){ el.style.opacity=0; lab.style.opacity=0; return requestAnimationFrame(frame) }
    el.style.opacity=1;
    const g=seg.find(x=>t<=x.t1)||seg[seg.length-1], k=(t-g.t0)/(g.t1-g.t0);
    const x=g.a[0]+(g.b[0]-g.a[0])*k, y=g.a[1]+(g.b[1]-g.a[1])*k;
    const dx=(g.b[0]-g.a[0])*1.5, dy=g.b[1]-g.a[1], dir=dx<0?-1:1;
    let ang=dance?0:Math.atan2(dy,Math.abs(dx))*180/Math.PI; ang=Math.max(-40,Math.min(40,ang));
    const sc=dance?1:0.3+Math.max(0,y-30)/60*0.8; let sx=1, extra=0, lt='';
    const si=spans.findIndex(sp=>t>=sp.t0&&t<=sp.t1);
    if(si>=0){ const sp=spans[si], u=(t-sp.t0)/(sp.t1-sp.t0), m=tr[si][1]; lt=tr[si][0];
      if(m==='flip') extra=-360*u; if(m==='spin') sx=Math.cos(u*2*Math.PI)>=0?1:-1; if(m==='table') extra=-38*Math.sin(Math.PI*u); if(m==='whip') extra=28*Math.sin(Math.PI*u)*Math.sin(3*Math.PI*u);
      ang=ang*(1-Math.sin(Math.PI*u)) }
    if(si<0&&el.__air){ const p=document.createElement('span'); p.className='dust'; p.style.left=x+'%'; p.style.top=y+'%'; p.style.transform=`translate(-50%,-50%) scale(${sc})`; hero.appendChild(p); setTimeout(()=>p.remove(),700) }
    el.__air=si>=0; el.classList.toggle('air',si>=0);
    el.style.left=x+'%'; el.style.top=y+'%';
    el.style.transform=`translate(-50%,-88%) scale(${sc*dir*sx},${sc}) rotate(${ang+extra}deg)`;
    if(lt){ lab.textContent=lt; lab.style.left=x+'%'; lab.style.top=(y-14*sc-6)+'%'; lab.style.opacity=1 } else lab.style.opacity=0;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
function hero(title){
  const im=imgOf('home'); if(!im) return `<h1>${esc(title)}</h1>${strip(.12)}`;
  return `<div class="hero" style="background-image:url('${im}')"><h1>${esc(title)}</h1>${riderSVG()}</div>`;
}
/* scény s pohyblivou postavičkou v bannerech (souřadnice v % banneru) */
const BSCENE={bike:{trenink:{m:'pump',y:82},cj:{m:'ride',y:91},mat:{m:'far',y:60,s:.55},cteni:{m:'far',y:60,s:.55}},
  dance:{mat:{m:'hop',y:93},trenink:{m:'hop',y:94},cteni:{m:'twirl',x:56,y:95},satnik:{m:'twirl',x:50,y:95}}};
const sceneOf=key=>{ const k=key==='garage'?(P.theme==='dance'?'satnik':'garaz'):key; return (BSCENE[P.theme]||{})[k]?k:'' };
function banner(title,key,extra){
  const im=imgOf(key); if(!im) return `<h1>${esc(title)}</h1>`;
  const sc=extra?'':sceneOf(key);
  return `<div class="hero banner" ${sc?`data-scene="${sc}"`:''} style="background-image:url('${im}')"><h1>${esc(title)}</h1>${extra||(sc?riderSVG():'')}</div>`;
}
function startBanner(){
  const b=document.querySelector('.hero.banner[data-scene]'), el=b&&b.querySelector('.hrider'); if(!el||el.__run) return; el.__run=1;
  const C=BSCENE[P.theme][b.dataset.scene], m=C.m, base=C.y, s0=C.s||1;
  const lab=document.createElement('div'); lab.className='tlabel'; b.appendChild(lab);
  const put=(x,y,sc,ang,sx)=>{ el.style.left=x+'%'; el.style.top=y+'%'; el.style.transform=`translate(-50%,-88%) scale(${sc*sx},${sc}) rotate(${ang}deg)` };
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){ put(C.x||50,base,s0,0,1); return }
  const TRK=P.theme==='dance'?DTRICKS:HTRICKS, DUR={ride:6500,pump:7500,far:9000,hop:8500,twirl:4200}[m], PAUSE=m==='twirl'?0:1100;
  let t0=null, cyc=-1, trk=TRK[0];
  const arc=(u,a,b)=>u>a&&u<b?Math.sin(Math.PI*(u-a)/(b-a)):0, inA=(u,a,b)=>u>a&&u<b?(u-a)/(b-a):-1;
  const frame=ts=>{
    if(!el.isConnected) return;
    if(t0===null) t0=ts;
    const c=Math.floor((ts-t0)/(DUR+PAUSE)), t=(ts-t0)%(DUR+PAUSE);
    if(c!==cyc){ cyc=c; trk=TRK[Math.floor(Math.random()*TRK.length)] }
    if(t>DUR){ el.style.opacity=0; lab.style.opacity=0; return requestAnimationFrame(frame) }
    el.style.opacity=1;
    const u=t/DUR; let x=-12+124*u, y=base, ang=0, sx=1, sc=s0, lt='', air=false;
    const trick=(k)=>{ const mm=trk[1]; lt=trk[0]; air=true;
      if(mm==='flip') ang=-360*k; else if(mm==='spin') sx=Math.cos(k*2*Math.PI)>=0?1:-1; else if(mm==='table') ang=-38*Math.sin(Math.PI*k); else ang=28*Math.sin(Math.PI*k)*Math.sin(3*Math.PI*k) };
    if(m==='ride'){ const k=inA(u,.42,.6); if(k>=0){ y=base-16*Math.sin(Math.PI*k); trick(k) } }
    else if(m==='pump'){ const ph=x/9*Math.PI; y=base-5*Math.abs(Math.sin(ph)); ang=-Math.atan(5*Math.cos(ph)*Math.sign(Math.sin(ph))*Math.PI/9/1.5)*180/Math.PI*.9;
      const k=inA(u,.45,.66); if(k>=0){ y=base-5-20*Math.sin(Math.PI*k); ang=0; trick(k) } }
    else if(m==='far'){ const k=inA(u,.4,.58); if(k>=0){ y=base-9*Math.sin(Math.PI*k); trick(k) } }
    else if(m==='hop'){ x=-10+120*u; const jumps=[[.12,.24],[.4,.54],[.7,.82]];
      jumps.forEach((j,i)=>{ const k=inA(u,j[0],j[1]); if(k>=0){ y=base-(i===1?20:13)*Math.sin(Math.PI*k); air=true; if(i===1) trick(k); else ang=-8*Math.sin(Math.PI*k) } });
      const sp=inA(u,.28,.36); if(sp>=0) sx=Math.cos(sp*4*Math.PI)>=0?1:-1; const sp2=inA(u,.58,.66); if(sp2>=0) sx=Math.cos(sp2*4*Math.PI)>=0?1:-1 }
    else if(m==='twirl'){ x=C.x; const sp=inA(u,0,.36); if(sp>=0) sx=Math.cos(sp*6*Math.PI)>=0?1:-1;
      const k=inA(u,.48,.7); if(k>=0){ y=base-18*Math.sin(Math.PI*k); trick(k) } else ang=3*Math.sin(u*4*Math.PI) }
    el.classList.toggle('air',air); put(x,y,sc,ang,sx);
    if(lt){ lab.textContent=lt; lab.style.left=x+'%'; lab.style.top=Math.max(8,y-(m==='far'?16:38))+'%'; lab.style.opacity=1 } else lab.style.opacity=0;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
/* ---------- týdenní etapy ---------- */
const fmtD = d => `${+d.slice(8)}. ${+d.slice(5,7)}.`;
const ekey = e => e.id+'@'+e.grade;
const pk = e => ETL[ekey(e)];
function loadPack(e){
  if(ETL[ekey(e)]) return Promise.resolve(ETL[ekey(e)]);
  if(window.ETAPA&&window.ETAPA[ekey(e)]){ ETL[ekey(e)]=window.ETAPA[ekey(e)]; return Promise.resolve(ETL[ekey(e)]) }
  return new Promise(res=>{ const sc=document.createElement('script'); sc.src=e.file+'?v='+VER; sc.onload=()=>{ ETL[ekey(e)]=(window.ETAPA||{})[ekey(e)]; res(ETL[ekey(e)]) }; sc.onerror=()=>res(null); document.head.appendChild(sc) });
}
const allIdx = () => (window.ETAPY_INDEX||[]).slice().sort((a,b)=>a.from<b.from?1:-1);
async function loadAllEtapy(grade){ await Promise.all(allIdx().filter(e=>!grade||e.grade===grade).map(loadPack)) }
const myIdx = () => allIdx().filter(e=>e.grade===(P.level||4)&&pk(e));
const isPub = (e,c=ECONF) => !!(c.pub&&c.pub[e.id]);
const eTopics = (e,c=ECONF) => (pk(e)?pk(e).topics:[]).filter(t=>!(c.off&&c.off[e.id]&&c.off[e.id][t.id]));
const chKey = (e,t,c) => `E:${e.id}:${t.id}:${c.id}`;
const chOk = (e,t,c,st=S,thr=CFG.thr) => (((st.stats||{}).ex||{})[chKey(e,t,c)]||{best:0}).best>=thr;
const tDone = (e,t,st,thr) => t.challenges.filter(c=>chOk(e,t,c,st,thr)).length;
function eProg(e,c=ECONF,st=S,thr=CFG.thr){ let d=0,n=0; for(const t of eTopics(e,c)){ d+=tDone(e,t,st,thr); n+=t.challenges.length } return {d,n,all:n>0&&d===n} }
const isDone = (e,c=ECONF) => !!(c.done&&c.done[e.id]);
const isArch = (e,c=ECONF) => isPub(e,c)&&(isDone(e,c)||today()>e.to);
const curEtapa = () => myIdx().filter(e=>isPub(e)&&!isDone(e)&&today()<=e.to&&e.from<=today()).sort((a,b)=>a.from<b.from?-1:1)[0];
const pastEtapy = () => myIdx().filter(e=>isArch(e));
function creditAll(){
  S.et=S.et||{}; S.chPaid=S.chPaid||{}; let changed=false; const notes=[];
  for(const e of myIdx().filter(x=>isPub(x))){
    const m=S.et[e.id]=S.et[e.id]||{}, b=pk(e).bonus||{};
    if(!m.b&&today()<=e.to&&eProg(e).all){ m.b=1; S.bank+=b.etapa||0; S.pts+=100; changed=true; notes.push(`Etapa splněna! Bonus ${b.etapa||0} min.`) }
    if(!m.l&&ECONF.list&&ECONF.list[e.id]){ m.l=1; S.bank+=b.list||0; changed=true; notes.push(`Rodiče potvrdili pracovní list: +${b.list||0} min.`) }
  }
  for(const c of CHAL){ const ks=c.kids||[]; if(ks.includes(KID)&&!S.chPaid[c.id]&&ks.every(k=>c.st&&c.st[k]==='ok')){ S.chPaid[c.id]=1; S.bank+=(+c.min||0); S.pts+=(+c.pts||0); changed=true; notes.push(`${chLabel(c)} „${c.title}“ splněna: +${+c.min||0} min.`) } }
  if(changed){ save(); push(); chips(); msg+=`<div class="fb ok">${notes.map(esc).join('<br>')}</div>` }
}
function topicCards(e,arch){
  return `<div class="list">${eTopics(e).map(t=>{ const d=tDone(e,t), n=t.challenges.length; const im=imgOf(SUBJ[t.subj]||''); return `<button class="item ${im?'tc':''}" ${im?`style="--img:url('${im}')"`:''} data-act="topic" data-e="${e.id}" data-t="${t.id}" data-arch="${arch?1:0}"><span class="dot lv-l">${esc(t.subj[0])}</span><span><span class="t">${esc(t.name)}</span><br><span class="s">${esc(t.subj)} · ${d}/${n} výzev</span></span>${d===n?'<span class="medal m1">Splněno</span>':''}</button>` }).join('')}</div>`;
}
function dailyPick(e){ for(const t of eTopics(e)) for(const c of t.challenges) if(!chOk(e,t,c)) return [t,c]; return null }
function reviewItems(){
  const keys=new Set(Object.entries(S.stats.words||{}).sort((a,b)=>b[1]-a[1]).slice(0,15).map(x=>x[0]));
  const C=content('ALL');
  return [...C.slova.filter(w=>w.m&&w.m.split('_').length===2&&keys.has(w.w)).map(gw), ...C.vety.filter(v=>keys.has(v.why.split(' – ')[0])).map(gs)];
}
function home(keep){
  dayCheck(); creditAll(); const pend=PEND.reduce((a,r)=>a+(r.m||0),0), e=curEtapa();
  let et='';
  if(e){ const pr=eProg(e), dp=dailyPick(e), b=pk(e).bonus||{}, ld=ECONF.list&&ECONF.list[e.id];
    et=`<h2>${esc(e.title)}</h2><div class="prog"><span>${pr.d}/${pr.n} výzev</span><div class="bar"><i style="width:${pr.n?pr.d/pr.n*100:0}%"></i></div><span>do ${fmtD(e.to)}</span></div>
${dp?`<div class="panel daily"><div><b>Výzva dne</b><div class="small mut">${esc(dp[0].subj)} · ${esc(dp[1].name)}</div></div><button class="btn" data-act="ch" data-e="${e.id}" data-t="${dp[0].id}" data-c="${dp[1].id}" data-arch="0">Jedeme!</button></div>`:`<div class="fb ok">Celá etapa splněna! Skvělá práce.</div>`}
${topicCards(e,false)}
<p class="note">Za celou etapu bonus ${b.etapa||0} min. Pracovní list: ${ld?'rodiče potvrdili ✓':`odevzdej na papíře, rodič ho odškrtne (+${b.list||0} min)`}.</p>`;
  } else { const nt=ORD().find((t,i)=>unlocked(i)&&best(t,'zavod')<CFG.thr)||ORD()[0];
    et=`<h2>Etapa týdne</h2><div class="panel"><p>Tento týden zatím žádná etapa. Rodiče ji brzy připraví – mezitím můžeš trénovat.</p></div>
<button class="item" data-act="trail" data-t="${nt}"><span class="dot lv-l">${nt}</span><span><span class="t">Pokračuj: ${esc(tname(nt))}</span><br><span class="s">Vyjmenovaná slova po ${nt}</span></span>${medal(best(nt,'zavod'))}</button>`; }
  const rv=reviewItems().length;
  show('home', `${hero(TH.hi(P.voc||P.name))}
<div class="panel reward"><div><div class="n">${S.bank} min</div><div class="mut small">vydělaných minut ${TH.unit} · dnes ${S.earned.min}/${CFG.cap}</div></div><button class="btn" data-act="claim" ${S.bank>=5?'':'disabled'}>Vybrat ${Math.floor(S.bank/5)*5||''} min</button></div>
${S.bank%5?`<p class="note">Vybírá se po 5 minutách. ${S.bank<5?`Do první pětky ti chybí ${5-S.bank} min.`:`${S.bank%5} min ti zůstane na příště.`}</p>`:''}
${msg}${pend?`<p class="note">Čeká na rodiče: ${pend} min.</p>`:''}
${et}
${kidChallenges()}
${sibHTML()}
${rv>=4?`<h2>Opakovačka</h2><button class="item" data-act="review"><span class="dot lv-b"></span><span><span class="t">Slova, ve kterých chybuješ</span><br><span class="s">${Math.min(rv,10)} otázek · body a trocha minut</span></span></button>`:''}
<div class="row"><button class="btn sec" data-act="training">Trénink</button><button class="btn sec" data-act="archive">Archiv</button><button class="btn sec" data-act="garage">${TH.garage}</button><button class="btn sec" data-act="gallery">Sbírka odměn</button></div><p class="note">Verze ${VER}</p>`, keep);
  setTimeout(checkRewards,400); setTimeout(startHero,60);
  if(msg&&!msgT) msgT=setTimeout(()=>{ msg=''; msgT=null },8000);
}
let msgT=null;
function etapaView(id,arch){
  const e=myIdx().find(x=>x.id===id); if(!e) return home();
  const pr=eProg(e);
  show('etapa', `<h1>${esc(e.title)}</h1><p class="mut">${arch?'Archiv':'Aktuální etapa'} · ${pr.d}/${pr.n} výzev splněno</p>${topicCards(e,arch)}
<div class="row"><button class="btn sec" data-act="${arch?'archive':'home'}">Zpět</button></div>`);
}
function topicView(eid,tid,arch){
  const e=myIdx().find(x=>x.id===eid), t=e&&eTopics(e).find(x=>x.id===tid); if(!t) return home();
  const lv=['g','b','r','k'];
  show('topic', `${banner(t.name,SUBJ[t.subj]||'')}<p class="mut">${esc(t.subj)} · ${esc(e.title)}${arch?' · archiv':''}</p>
<div class="panel tip"><b>Tahák</b><p>${esc(t.tip||'')}</p></div>
<h2>Výzvy</h2><div class="list">${t.challenges.map((c,i)=>`<button class="item" data-act="ch" data-e="${e.id}" data-t="${t.id}" data-c="${c.id}" data-arch="${arch?1:0}"><span class="dot lv-${lv[i%4]}"></span><span><span class="t">${esc(c.name)}</span><br><span class="s">${esc(c.sub||'')} · ${c.items.length} otázek</span></span>${medal(((S.stats.ex||{})[chKey(e,t,c)]||{best:0}).best)}</button>`).join('')}</div>
<div class="row"><button class="btn sec" data-act="${arch?'etapa':'home'}" data-e="${e.id}" data-arch="1">Zpět</button></div>`);
}
function quizItems(list){ return list.map(i=>{ const ord=shuf(i.opts.map((o,x)=>x)); return {kind:'quiz',q:i.q,svg:i.svg,opts:ord.map(x=>i.opts[x]),right:ord.indexOf(i.a||0),why:i.why||''} }) }
function startCh(eid,tid,cid,arch){
  const e=myIdx().find(x=>x.id===eid), t=e&&pk(e).topics.find(x=>x.id===tid), c=t&&t.challenges.find(x=>x.id===cid); if(!c) return home();
  let items=[];
  if(c.type==='gap') items=shuf(c.items).map(gs);
  if(c.type==='koren') items=shuf(c.items).map(i=>{ const k=i.m.indexOf('_'); return {kind:'koren',pre:i.m.slice(0,k),post:i.m.slice(k+1),c:i.c,root:i.root,why:i.why,key:i.why.split(' – ')[0]} });
  if(c.type==='quiz') items=c.story?quizItems(c.items):shuf(quizItems(c.items));
  const da=`data-e="${eid}" data-t="${tid}" data-arch="${arch?1:0}"`;
  R={ex:'e',items,i:0,ok:0,combo:0,start:Date.now(),wrong:[],lock:false,key:chKey(e,t,c),title:c.name,where:t.subj+(arch?' (archiv)':''),sk:{s:t.subj,n:c.skill||c.name},low:arch,roots:c.roots||[],
     again:`<button class="btn" data-act="ch" ${da} data-c="${cid}">${TH.again}</button>`, backBtn:`<button class="btn sec" data-act="topic" ${da}>Zpět na téma</button>`};
  show('game', `<h1>${esc(c.name)}</h1><p class="mut">${esc(t.subj)} · ${esc(c.sub||'')}</p>${c.story?`<details class="panel story" open><summary><b>Příběh – přečti si ho</b></summary><p>${esc(c.story)}</p></details>`:''}${strip(0)}<div id="qa"></div><div class="row"><button class="btn sec" data-act="topic" ${da}>${TH.stop}</button></div>`);
  drawQ();
}
function startReview(){
  const items=shuf(reviewItems()).slice(0,10); if(items.length<4) return home();
  R={ex:'e',items,i:0,ok:0,combo:0,start:Date.now(),wrong:[],lock:false,key:'REV:opak',title:'Opakovačka',where:'Opakovačka',sk:{s:'Čeština',n:'Vyjmenovaná slova – opakování'},low:true,
     again:`<button class="btn" data-act="review">${TH.again}</button>`, backBtn:`<button class="btn sec" data-act="home">Domů</button>`};
  show('game', `<h1>Opakovačka</h1><p class="mut">Slova, ve kterých jsi chyboval${gv('','a')}.</p>${strip(0)}<div id="qa"></div><div class="row"><button class="btn sec" data-act="home">${TH.stop}</button></div>`);
  drawQ();
}
function archive(){
  const list=pastEtapy();
  show('archive', `<h1>Archiv</h1><p class="mut">Minulé etapy. Můžeš si je kdykoli zopakovat – za opakování jsou body a trocha minut.</p>
${list.length?`<div class="list">${list.map(e=>{ const pr=eProg(e); return `<button class="item" data-act="etapa" data-e="${e.id}" data-arch="1"><span class="dot lv-l">★</span><span><span class="t">${esc(e.title)}</span><br><span class="s">${pr.d}/${pr.n} výzev</span></span>${pr.all?'<span class="medal m1">Splněno</span>':''}</button>` }).join('')}</div>`:'<div class="panel"><p>Zatím tu nic není. Etapy se sem přesunou vždy v neděli večer.</p></div>'}
<div class="row"><button class="btn sec" data-act="home">Domů</button></div>`);
}

/* ---------- sourozenci: jak se daří ostatním dětem ---------- */
function subSibs(list){
  SIBL=list.filter(k=>k.id!==KID);
  for(const k of SIBL) if(!SIBU[k.id]) SIBU[k.id]=onSnapshot(doc(db,'families',FAM,'kid',k.id), d=>{ SIB[k.id]=d.exists()?d.data():null; if(VIEW==='home') home(true) }, ()=>{});
}
function sibStats(d){
  const A=kidAgg(d), W=((A&&A.wk)||{})[wkId(new Date())]||{s:{},sec:0,r:0};
  const t=Object.values(W.s).reduce((a,x)=>[a[0]+x[0],a[1]+x[1]],[0,0]);
  return {p:pctOf(t),q:t[0],ok:t[1],min:Math.round(W.sec/60),r:W.r,st:streakNow(d&&d.streak),pts:(d&&d.pts)||0};
}
function avatarSVG(theme,gar){
  const th=THEMES[theme]||THEMES.bike, g=gar||{}, fr=col(th.frames,g.f), he=col(th.helms,g.h);
  return theme==='dance'?dancerSVG('mav dancer',fr,he):riderBikeSVG('mav',fr,he);
}
function sibCard(name,theme,g,x,me,gar){
  const has=x&&x.q;
  return `<details class="sibr${me?' me':''}"><summary><span class="avw">${avatarSVG(theme,gar)}</span><b class="sn">${esc(name)}</b><b class="sp ${has?pcol(x.p):'mutt'}">${has?x.p+' %':'–'}</b></summary>${has?`<div class="sibs"><div><b>${x.q}</b><span>otázek</span></div><div><b>${x.ok}</b><span>správně</span></div><div><b>${x.min}</b><span>minut</span></div><div><b>${x.st}</b><span>dní v řadě</span></div></div>`:`<p class="small mut">${me?'Tento týden jsi ještě netrénoval'+(g==='f'?'a':'')+' – jdeme na to!':'Tento týden ještě netrénoval'+(g==='f'?'a':'')+'.'}</p>`}</details>`;
}
function sibHTML(){
  if(!SIBL.length) return '';
  const me=sibStats(S);
  return `<h2>Tento týden</h2><div class="panel sibp">${sibCard('Ty',P.theme,P.g,me,true,S.gar)}${SIBL.map(k=>{ const d=SIB[k.id]; return sibCard(k.name,k.theme,k.g,d?sibStats(d):null,false,d&&d.gar) }).join('')}</div>`;
}
/* ---------- oznámení dítěti: rodič schválil odměnu ---------- */
async function watchReq(ids){
  let prev=[]; try{ prev=JSON.parse(LS.get('pq')||'[]') }catch(e){}
  LS.set('pq',JSON.stringify(ids));
  const gone=prev.filter(id=>!ids.includes(id));
  for(const id of gone){ try{ const d=await getDoc(doc(db,'families',FAM,'req',id)); if(d.exists()&&d.data().ok) notifyKid(d.data()) }catch(e){} }
}
const NQ=[];
function notifyKid(r){ NQ.push(r); if(!document.querySelector('.notif')) nextNotif() }
function nextNotif(){
  const r=NQ.shift(); if(!r) return;
  const who=esc(r.by||'Rodiče'), c=r.type==='ch'?CHAL.find(x=>x.id===r.ch):null, ok=r.type!=='ch'||r.res!=='no';
  const big=r.type==='ch'?(ok?'🏆':'🤔'):'⏱️';
  const title=r.type==='ch'?(ok?`${who} ${r.by?'uznal'+((PARENTS.find(x=>x.name===r.by)||{}).g==='f'?'a':''):'uznali'} tvou výzvu!`:'Výzvu zatím neuznali'):`${who} ti ${r.by?'přidal'+((PARENTS.find(x=>x.name===r.by)||{}).g==='f'?'a':''):'přidali'} ${esc(r.m)} min!`;
  const sub=r.type==='ch'?`${esc(r.title||'')}${ok&&c?` · +${+c.min||0} min${+c.pts?` · +${+c.pts} bodů`:''}`:ok?'':' – zkus to ještě jednou.'}`:'Čas navíc už máš v telefonu. Užij si ho!';
  const el=document.createElement('div'); el.className='notif';
  el.innerHTML=`<div class="nbox"><div class="nbig">${big}</div><h2>${title}</h2><p>${sub}</p><button class="btn" id="nok">${ok?'Super!':'Dobře'}</button></div>`;
  document.body.appendChild(el); try{ navigator.vibrate&&navigator.vibrate([120,60,120]) }catch(e){}
  if(ok) setTimeout(()=>{ const st=el.querySelector('.nbox'); for(let i=0;i<36;i++){ const d=document.createElement('i'); const a=Math.random()*Math.PI*2,v=60+Math.random()*140; d.style.cssText=`left:50%;top:30%;background:${['#ffd23f','#ff5d8f','#4ade80','#60a5fa','#fff'][i%5]};--dx:${Math.cos(a)*v}px;--dy:${Math.sin(a)*v-40}px;--r:${Math.random()*720}deg`; st.appendChild(d) } },150);
  el.querySelector('#nok').onclick=()=>{ el.remove(); nextNotif() };
}
/* ---------- výzvy od rodičů (dítě) ---------- */
function kidChallenges(){
  const mine=CHAL.filter(c=>(c.kids||[]).includes(KID)&&!(S.chPaid||{})[c.id]&&(!c.to||c.to>=today()));
  if(!mine.length) return '';
  return `<h2>Výzvy od rodičů</h2><div class="list">${mine.map(c=>{
    const st=(c.st||{})[KID], wait=PENDCH.includes(c.id), days=Object.keys(((S.ch||{})[c.id])||{}).length, tick=((S.ch||{})[c.id]||{})[today()];
    let act='';
    if(st==='ok') act=`<p class="small">Splněno ✓ – čeká se na sourozence.</p>`;
    else if(wait) act=`<p class="small">Čeká na schválení rodičů.</p>`;
    else if(c.type==='daily') act=`<p class="small">Splněno ${days}/${c.days||1} dní</p><div class="row" style="margin:0">${days>=(c.days||1)?`<button class="btn" data-act="chdone" data-id="${esc(c.id)}">Hotovo!</button>`:`<button class="btn" data-act="chday" data-id="${esc(c.id)}" ${tick?'disabled':''}>${tick?'Dnes splněno ✓':'Dnes splněno'}</button>`}</div>`;
    else if(c.type==='quiz') act=`<div class="row" style="margin:0"><button class="btn" data-act="chquiz" data-id="${esc(c.id)}">Spustit kvíz</button></div>`;
    else act=`<div class="row" style="margin:0"><button class="btn" data-act="chdone" data-id="${esc(c.id)}">Hotovo!</button></div>`;
    const gi=imgOf('mat');
    return `<div class="panel chal">${gi?`<div class="chimg" style="background-image:url('${gi}')"></div>`:''}<span class="small mut">${esc(chLabel(c))}</span><br><b>${esc(c.title)}</b>${(c.kids||[]).length>1?' <span class="small mut">(společná)</span>':''}<p>${esc(c.desc||'')}</p><p class="small mut">Odměna: ${+c.min||0} min${+c.pts?` + ${+c.pts} bodů`:''}${c.to?` · do ${fmtD(c.to)}`:''}</p>${st==='no'?'<p class="small">Rodiče to zatím neuznali – zkus to znovu.</p>':''}${act}</div>`;
  }).join('')}</div>`;
}
async function chDone(id,silent){
  if(DEMO){ if(!silent){ msg=`<div class="fb ok">V ukázce se splnění rodičům neposílá.</div>`; home() } return }
  const c=CHAL.find(x=>x.id===id); if(!c) return;
  try{ await addDoc(collection(db,'families',FAM,'req'),{type:'ch',ch:id,title:c.title,kid:KID,d:new Date().toISOString(),ok:false}); PENDCH=[...PENDCH,id]; if(!silent){ msg=`<div class="fb ok">Hotovo! Rodiče to teď zkontrolují a schválí.</div>`; home() } }
  catch(e){ if(!silent){ msg=`<div class="fb no">Nepodařilo se odeslat. Zkontroluj internet.</div>`; home() } }
}
function chDay(id){ S.ch=S.ch||{}; S.ch[id]=Object.assign({},S.ch[id],{[today()]:1}); save(); home() }
function chQuiz(id){
  const c=CHAL.find(x=>x.id===id); if(!c||!(c.quiz||[]).length) return;
  R={ex:'e',items:shuf(quizItems(c.quiz)),i:0,ok:0,combo:0,start:Date.now(),wrong:[],lock:false,key:'CH:'+id,where:chLabel(c),title:c.title,sk:(()=>{ const v=(window.VYZVY||[]).find(x=>x.id===c.id)||{}; return {s:c.subj||v.subj||'Výzvy od rodičů',n:c.skill||v.skill||c.title} })(),noMin:true,
     onDone:pct=>{ if(pct>=CFG.thr&&!PENDCH.includes(id)) chDone(id,true) },
     again:`<button class="btn" data-act="chquiz" data-id="${esc(id)}">${TH.again}</button>`, backBtn:`<button class="btn sec" data-act="home">Domů</button>`};
  show('game', `<h1>${esc(c.title)}</h1><p class="mut">${esc(chLabel(c))} · kvíz · na splnění potřebuješ ${CFG.thr} %</p>${strip(0)}<div id="qa"></div><div class="row"><button class="btn sec" data-act="home">${TH.stop}</button></div>`);
  drawQ();
}

/* ---------- trenérská zóna: etapy a challenge ---------- */
function coachEtapy(p){
  const ec=CONF[cfgId(CK,'etapy')]||{}, cfg=Object.assign({thr:80},CONF[cfgId(CK,'settings')]||{}), k=K?Object.assign(fresh(),K):fresh();
  const list=allIdx().filter(e=>e.grade===p.level&&pk(e)).slice(0,20);
  if(!list.length) return `<div class="panel"><p class="mut">Pro ${p.level}. třídu zatím není připravená žádná etapa. Pošlete Claudovi týdenní přehled z EduPage.</p></div>`;
  const card=e=>{
    const pub=isPub(e,ec), arch=isArch(e,ec), past=today()>e.to, pr=eProg(e,ec,k,cfg.thr), ld=ec.list&&ec.list[e.id];
    if(arch) return `<div class="panel"><b>${esc(e.title)}</b> <span class="medal m2" style="margin-left:6px">Archiv</span>
<p class="small mut">Splněno ${pr.d}/${pr.n} výzev${pr.all?' · celá etapa ✓':''}${ld?' · pracovní list ✓':''}</p>
<p class="small mut">${pk(e).topics.map(t=>t.challenges.map(c=>{ const x=(k.stats.ex||{})[chKey(e,t,c)]; return `${esc(c.name)}: ${x?`${x.best} %`:'–'}` }).join(' · ')).join(' · ')}</p>
<div class="row">${!past?`<button class="btn sec" data-act="earch" data-e="${e.id}" data-v="0">Vrátit mezi aktivní</button>`:''}<button class="btn sec" data-act="elist" data-e="${e.id}" data-v="${ld?0:1}">${ld?'Pracovní list ✓ (zrušit)':'Pracovní list hotový'}</button></div></div>`;
    return `<div class="panel"><b>${esc(e.title)}</b> <span class="medal ${pub?'m1':'m3'}" style="margin-left:6px">${pub?'Zveřejněno':'Koncept'}</span>
<p class="small mut">Splněno ${pr.d}/${pr.n} výzev${pr.all?' · celá etapa ✓':''}</p>
<table><tbody>${pk(e).topics.map(t=>{ const off=ec.off&&ec.off[e.id]&&ec.off[e.id][t.id]; return `<tr><td>${esc(t.subj)}: ${esc(t.name)}<br><span class="small mut">${t.challenges.map(c=>{ const x=(k.stats.ex||{})[chKey(e,t,c)]; return `${esc(c.name)}: ${x?`${x.best} % (${x.plays}×)`:'–'}` }).join(' · ')}</span></td><td class="n">${off?'–':tDone(e,t,k,cfg.thr)+'/'+t.challenges.length}</td><td class="n"><button class="mini" data-act="etop" data-e="${e.id}" data-t="${t.id}" data-v="${off?0:1}">${off?'Zapnout':'Vypnout'}</button></td></tr>` }).join('')}</tbody></table>
<div class="row"><button class="btn ${pub?'sec':''}" data-act="epub" data-e="${e.id}" data-v="${pub?0:1}">${pub?'Skrýt':'Zveřejnit'}</button>${pub||pr.d?`<button class="btn sec" data-act="earch" data-e="${e.id}" data-v="1">Uzavřít do archivu</button>`:''}${pub?`<button class="btn sec" data-act="elist" data-e="${e.id}" data-v="${ld?0:1}">${ld?'Pracovní list ✓ (zrušit)':'Pracovní list hotový'}</button>`:''}</div>
<p class="small mut">Skrýt = dítě etapu vůbec neuvidí. Uzavřít do archivu = zmizí z hlavní stránky a dítě ji najde v Archivu.</p></div>`;
  };
  const act=list.filter(e=>!isArch(e,ec)&&!(today()>e.to&&!isPub(e,ec))), arc=list.filter(e=>isArch(e,ec));
  return `<h2>Etapy</h2>${act.length?`<div class="list">${act.map(card).join('')}</div>`:'<div class="panel"><p class="mut">Žádná aktivní etapa. Pošlete Claudovi týdenní přehled z EduPage.</p></div>'}
${arc.length?`<details class="panel" style="margin-top:10px"><summary><b>Archiv etap (${arc.length})</b></summary><div class="list" style="margin-top:10px">${arc.map(card).join('')}</div></details>`:''}`;
}
async function setEarch(eid,val){
  const id=cfgId(CK,'etapy'), c=JSON.parse(JSON.stringify(CONF[id]||{}));
  c.done=Object.assign({},c.done,{[eid]:val}); if(val) c.pub=Object.assign({},c.pub,{[eid]:true});
  try{ await setDoc(doc(db,'families',FAM,'config',id),c); CONF[id]=c; logA(`${val?mg('uzavřel','uzavřela'):mg('znovu otevřel','znovu otevřela')} etapu ${eid} – ${ckName(CK)}`); coach(val?'Etapa přesunuta do archivu.':'Etapa je znovu aktivní.') }
  catch(e){ coach('Uložení se nepovedlo: '+e.code) }
}
async function setEconf(eid,field,val,tid){
  const id=cfgId(CK,'etapy'), c=JSON.parse(JSON.stringify(CONF[id]||{}));
  if(field==='off'){ c.off=c.off||{}; c.off[eid]=Object.assign({},c.off[eid],{[tid]:val}) } else { c[field]=Object.assign({},c[field],{[eid]:val}) }
  try{ await setDoc(doc(db,'families',FAM,'config',id),c); CONF[id]=c; if(field!=='off') logA(field==='pub'?`${val?mg('zveřejnil','zveřejnila'):mg('skryl','skryla')} etapu ${eid} – ${ckName(CK)}`:`${val?mg('potvrdil','potvrdila'):mg('zrušil','zrušila')} pracovní list ${eid} – ${ckName(CK)}`); coach(field==='pub'?(val?'Etapa zveřejněna.':'Etapa skryta.'):field==='list'?(val?'Pracovní list potvrzen.':'Potvrzení zrušeno.'):'Uloženo.') }
  catch(e){ coach('Uložení se nepovedlo: '+e.code) }
}
function chResHTML(c){
  if(c.type!=='quiz'||!K||!(c.kids||[]).includes(CK)) return '';
  const st=(K.stats&&K.stats.ex||{})['CH:'+c.id]; if(!st) return `<p class="small mut">${esc(ckName(CK))} zatím nezkoušel${(KIDS.find(x=>x.id===CK)||{}).g==='f'?'a':''}.</p>`;
  const hs=(K.hist||[]).filter(h=>h.k==='CH:'+c.id), l=hs[0];
  return `<p class="small"><b>${esc(ckName(CK))}:</b> nejlepší ${st.best} % · pokusů ${st.plays}${l?` · poslední ${l.p} %${l.n?` (${l.o}/${l.n})`:''}`:''}</p>${l&&(l.x||[]).length?`<details class="small"><summary>Chyby v posledním pokusu (${l.x.length})</summary>${xsHTML(l.x)}</details>`:l&&l.n?'<p class="small">Poslední pokus bez chyby ✓</p>':l?'<p class="small mut">Podrobnosti chyb se ukládají od dalšího pokusu.</p>':''}`;
}
function coachChallenges(){
  const pend=REQ.filter(r=>r.type==='ch'), act=CHAL.filter(c=>!c.to||c.to>=dstr(new Date(Date.now()-7*864e5)));
  const stTxt=(c,k)=>{ const s=(c.st||{})[k], by=(c.stBy||{})[k]; return s==='ok'?`splněno ✓${by?` (${by})`:''}`:s==='no'?'neuznáno':REQ.some(r=>r.type==='ch'&&r.ch===c.id&&r.kid===k)?'čeká na vás':'—' };
  return `<h2>Výzvy od rodičů</h2>
${''&&pend.map(r=>`<div class="panel reward"><div><b>${esc(ckName(r.kid||'state'))}</b> hlásí splnění:<br><span class="fill">${esc(r.title||'')}</span></div><div class="row" style="margin:0"><button class="btn" data-act="chappr" data-id="${esc(r.id)}">Uznat</button><button class="btn sec" data-act="chrej" data-id="${esc(r.id)}">Neuznat</button></div></div>`).join('')}
${act.length?`<div class="list">${act.map(c=>`<div class="panel"><b>${esc(c.title)}</b> <span class="small mut">${{once:'jednorázová',daily:`${c.days||1}× denně`,quiz:'kvíz'}[c.type]||''} · ${+c.min||0} min${c.to?` · do ${fmtD(c.to)}`:''}</span><p class="small">${(c.kids||[]).map(k=>`${esc(ckName(k))}: ${stTxt(c,k)}`).join(' · ')}</p>${chResHTML(c)}<button class="mini" data-act="chdel" data-id="${esc(c.id)}">Smazat</button></div>`).join('')}</div>`:'<p class="mut">Žádná aktivní challenge.</p>'}
${(window.VYZVY||[]).filter(v=>!CHAL.some(c=>c.id===v.id)&&vKids(v).length&&(!v.to||v.to>=dstr(new Date()))).map(v=>`<div class="panel"><span class="small mut">Připravená výzva · ${esc(vKids(v).map(ckName).join(', '))}</span><br><b>${esc(v.title)}</b> <span class="small mut">${+v.min||0} min · ${+v.pts||0} bodů${v.to?` · do ${fmtD(v.to)}`:''}</span><details class="small"><summary>Zadání</summary><p class="pdesc">${esc(v.desc)}</p></details><button class="btn" data-act="chpreset" data-id="${esc(v.id)}">Zadat výzvu</button></div>`).join('')}
<div class="row"><button class="btn sec" data-act="chnew">+ Nová challenge</button></div>`;
}
function chNewView(){
  const sun=new Date(); sun.setDate(sun.getDate()+((7-sun.getDay())%7));
  show('chnew', `<h1>Nová výzva od rodičů</h1><form id="fch" class="panel">
<label for="c1">Název</label><input id="c1" maxlength="60" required placeholder="Projeď trail bez sesednutí">
<label for="c2">Popis</label><textarea id="c2" rows="3" maxlength="400"></textarea>
<label for="c3">Druh</label><select id="c3"><option value="once">Jednorázová (klepne Hotovo)</option><option value="daily">Opakovaná (každý den)</option><option value="quiz">Kvíz (vlastní otázky)</option></select>
<label for="c4">Počet dní (u opakované)</label><input id="c4" type="number" min="1" max="14" value="5">
<label for="c5">Otázky kvízu – každá na nový řádek: otázka | správná odpověď | špatná | špatná</label><textarea id="c5" rows="5" placeholder="Hlavní město Francie? | Paříž | Řím | Berlín"></textarea>
<label>Pro koho</label>${KIDS.map(x=>`<label class="chk"><input type="checkbox" name="ck" value="${esc(x.id)}" ${x.id===CK?'checked':''}> ${esc(x.name)}</label>`).join('')}
<p class="small mut">Když vyberete víc dětí, je challenge společná – odměnu dostanou, až ji splní oba.</p>
<label for="c6">Odměna (minuty)</label><input id="c6" type="number" min="0" max="120" value="10">
<label for="c7">Odměna (body)</label><input id="c7" type="number" min="0" max="1000" value="100">
<label for="c8">Termín</label><input id="c8" type="date" value="${dstr(sun)}">
<div class="row"><button class="btn">Vytvořit</button><button type="button" class="btn sec" data-act="home">Zpět</button></div></form>`);
}
function chCreate(){
  const kids=[...document.querySelectorAll('input[name=ck]:checked')].map(x=>x.value), type=$('#c3').value;
  const quiz=type==='quiz'?$('#c5').value.split('\n').map(l=>l.split('|').map(x=>x.trim()).filter(Boolean)).filter(a=>a.length>=3).map(a=>({q:a[0],opts:a.slice(1,5),a:0})):[];
  const c={id:'c'+Date.now().toString(36),title:$('#c1').value.trim().slice(0,60),desc:$('#c2').value.trim().slice(0,400),type:['once','daily','quiz'].includes(type)?type:'once',days:Math.max(1,Math.min(14,+$('#c4').value||1)),quiz,kids,min:Math.max(0,Math.min(120,+$('#c6').value||0)),pts:Math.max(0,Math.min(1000,+$('#c7').value||0)),to:$('#c8').value||'',st:{}};
  if(!c.title||!kids.length) return;
  if(type==='quiz'&&!quiz.length) return chNewView();
  c.by=ME?ME.uid:FAM; saveChal([...CHAL,c],'Výzva vytvořena.'); logA(`${mg('zadal','zadala')} výzvu „${c.title}“`);
}
async function saveChal(list,note){ try{ await setDoc(doc(db,'families',FAM,'config','challenges'),{list}); CHAL=list; coach(note) }catch(e){ coach('Uložení se nepovedlo: '+e.code) } }
async function chDecide(reqId,ok){
  const r=REQ.find(x=>x.id===reqId); if(!r) return;
  try{
    await updateDoc(doc(db,'families',FAM,'req',reqId),{ok:true,res:ok?'ok':'no',by:ME?ME.name:'',okAt:serverTimestamp()});
    await saveChal(CHAL.map(c=>c.id===r.ch?Object.assign({},c,{st:Object.assign({},c.st,{[r.kid||'state']:ok?'ok':'no'}),stBy:Object.assign({},c.stBy,{[r.kid||'state']:ME?ME.name:''})}):c), ok?'Výzva uznána.':'Výzva neuznána.');
    logA(`${ok?mg('uznal','uznala'):mg('neuznal','neuznala')} výzvu „${r.title||''}“ – ${ckName(r.kid||'state')}`);
  }catch(e){ coach('Nepovedlo se: '+e.code) }
}


/* ---------- rodiče ---------- */
function parentJoinView(err){
  show('pjoin', `<h1>Rodičovská zóna</h1><p class="mut">Připojujete se k rodině, kterou už spravuje druhý rodič? Zadejte pozvánku, kterou vám vygeneroval v rodičovské zóně.</p>
${err?`<div class="fb no">${esc(err)}</div>`:''}<form id="fpjoin" class="panel"><label for="j1">Kód pozvánky</label><input id="j1" class="code" inputmode="numeric" maxlength="6" required>
<label for="j2">Jak vám děti říkají?</label><select id="j2">${Object.entries(PRESETS).map(([k,v])=>`<option value="${k}" ${k==='mama'?'selected':''}>${v.name}</option>`).join('')}</select>
<div class="row"><button class="btn">Připojit se</button></div></form>
<p class="note">Spravujete rodinu jako první rodič a jste tu poprvé? <button class="mini" data-act="newfam">Založit novou rodinu</button></p>`);
}
async function doJoin(code,preset){
  const u=auth.currentUser;
  try{
    const p=await getDoc(doc(db,'pair',code));
    if(!p.exists()) return parentJoinView('Tahle pozvánka neexistuje.');
    const d=p.data(); if(d.role!=='parent') return parentJoinView('Tohle je kód pro dětský telefon, ne pozvánka pro rodiče.');
    if(d.exp.toMillis()<Date.now()) return parentJoinView('Pozvánka vypršela. Požádejte o novou.');
    await setDoc(doc(db,'families',d.fam,'parents',u.uid),{code,joined:serverTimestamp()});
    await setDoc(doc(db,'parentOf',u.uid),{fam:d.fam,code});
    const pl=await getDoc(doc(db,'families',d.fam,'config','parents')); const list=(pl.exists()&&pl.data().list)||[];
    ME={uid:u.uid,...(PRESETS[preset]||PRESETS.mama),tel:''};
    await setDoc(doc(db,'families',d.fam,'config','parents'),{list:[...list.filter(x=>x.uid!==u.uid),ME]});
    FAM=d.fam; await logA(`${mg('se připojil','se připojila')} do rodičovské zóny`);
    started=true; coachStart();
  }catch(e){ console.warn(e); parentJoinView('Připojení se nepovedlo: '+(e.code||'chyba')) }
}
function coachParents(){
  return `<h2>Rodiče</h2><div class="panel"><p>${PARENTS.map(x=>`${esc(x.name)}${x.uid===(ME&&ME.uid)?' (vy)':''}${x.tel?` · ${esc(x.tel)}`:''}${x.uid!==(ME&&ME.uid)&&x.uid!==FAM?` <button class="mini" data-act="rmparent" data-id="${esc(x.uid)}">Odebrat</button>`:''}`).join('<br>')||'—'}</p>
${PAIRP?`<p>Pozvánka pro dalšího rodiče (platí 15 minut):</p><div class="pair">${PAIRP}</div><p class="small mut">Druhý rodič otevře aplikaci v prohlížeči, zvolí Rodič, přihlásí se svým Google účtem a zadá tento kód.</p>`:''}
<div class="row"><button class="btn sec" data-act="invitep">Pozvat dalšího rodiče</button></div></div>
<form id="fme" class="panel"><b>Můj profil</b><label for="m1">Jak vám děti říkají?</label><select id="m1">${Object.entries(PRESETS).map(([k,v])=>`<option value="${k}" ${ME&&ME.name===v.name?'selected':''}>${v.name}</option>`).join('')}</select>
<label for="m2">Můj telefon pro zprávy od dětí („Napsat ${esc(ME?ME.dat:'rodiči')}“)</label><input id="m2" type="tel" placeholder="+420 …" value="${esc(ME&&ME.tel||'')}">
<div class="row"><button class="btn">Uložit profil</button></div></form>`;
}
async function saveParents(list,note){ try{ await setDoc(doc(db,'families',FAM,'config','parents'),{list}); PARENTS=list; ME=parentOf(auth.currentUser.uid)||ME; coach(note) }catch(e){ coach('Uložení se nepovedlo: '+e.code) } }
async function inviteParent(){
  const code=String(Math.floor(100000+Math.random()*900000));
  try{ await setDoc(doc(db,'pair',code),{fam:FAM,role:'parent',exp:Timestamp.fromMillis(Date.now()+15*60000)}); PAIRP=code; coach() }
  catch(e){ coach('Pozvánku se nepodařilo vytvořit: '+e.code+'. Jsou ve Firebase vložená nová pravidla?') }
}
async function rmParent(uid){
  try{ await deleteDoc(doc(db,'families',FAM,'parents',uid)) }catch(e){}
  const who=parentOf(uid); await saveParents(PARENTS.filter(x=>x.uid!==uid),'Rodič odebrán.'); logA(`${mg('odebral','odebrala')} rodiče ${who?who.name:''}`);
}

/* ---------- start dítěte, párování ---------- */
function pairView(err){
  show('pair', `<h1>Spárování s rodiči</h1><p class="mut">Rodič ti v rodičovské zóně vygeneruje šestimístný kód. Napiš ho sem.</p>
${err?`<div class="fb no">${esc(err)}</div>`:''}<form id="fpair" class="panel"><label for="pc">Kód od rodičů</label><input id="pc" class="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required><div class="row"><button class="btn">Spárovat</button><button type="button" class="btn sec" data-act="mode0">Zpět</button></div></form>`);
}
async function doPair(code){
  try{
    const p=await getDoc(doc(db,'pair',code));
    if(!p.exists()) return pairView('Tenhle kód neexistuje. Zkontroluj ho.');
    const d=p.data(); if(d.exp.toMillis()<Date.now()) return pairView('Kód už vypršel. Požádej rodiče o nový.');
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
    if(e.code==='permission-denied'){ LS.del('fam'); FAM=null; started=false; return pairView('Telefon už není spárovaný. Požádej rodiče o nový kód.') }
  }
  getDoc(doc(db,'families',FAM,'config',cfgId(KID,'welcome'))).then(w=>{
    const img=w.exists()?safeImg(w.data().img):'';
    if(!img){ LS.del('welcome'); return }
    if(img!==cached){ LS.set('welcome',img); if(!cached) splash(img) }
  }).catch(()=>{});
  onSnapshot(doc(db,'families',FAM,'config',cfgId(KID,'settings')), s=>{ CFG=Object.assign({thr:80,per:5,cap:30},s.exists()?s.data():{}); if(VIEW==='home') home(true) }, ()=>{});
  onSnapshot(doc(db,'families',FAM,'config',cfgId(KID,'etapy')), s=>{ ECONF=s.exists()?s.data():{}; if(VIEW==='home') home(true) }, ()=>{});
  onSnapshot(doc(db,'families',FAM,'config','parents'), s=>{ PARENTS=(s.exists()&&s.data().list)||[] }, ()=>{});
  onSnapshot(doc(db,'families',FAM,'config','challenges'), s=>{ CHAL=(s.exists()&&s.data().list)||[]; if(VIEW==='home') home(true) }, ()=>{});
  onSnapshot(doc(db,'families',FAM,'config','kids'), s=>{ subSibs(s.exists()?(s.data().list||[]):[]); const me=s.exists()&&(s.data().list||[]).find(k=>k.id===KID); if(me){ setProfile(me); LS.set('profile',JSON.stringify(P)); chips(); if(VIEW==='home') home(true) } }, ()=>{});
  onSnapshot(doc(db,'families',FAM,'kid',KID), s=>{
    const d=s.exists()?s.data():null; if(!d) return;
    if(rn(d)>rn(S)) adopt(d);
  }, ()=>{});
  onSnapshot(query(collection(db,'families',FAM,'req'),where('ok','==',false)), q=>{ watchReq(q.docs.filter(d=>(d.data().kid||'state')===KID).map(d=>d.id)); const all=q.docs.map(d=>d.data()).filter(r=>(r.kid||'state')===KID); PEND=all.filter(r=>r.type!=='ch'); PENDCH=all.filter(r=>r.type==='ch').map(r=>r.ch); if(VIEW==='home') home(true) }, ()=>{});
  await loadAllEtapy(P.level||4);
  dayCheck(); chips(); home();
}

/* ---------- trenérská zóna ---------- */
function coachLogin(err){
  show('login', `<h1>Rodičovská zóna</h1><p class="mut">Přihlaste se svým Google účtem.</p>
${err?`<div class="fb no">${esc(err)}</div>`:''}<div class="row"><button class="btn" data-act="google">Přihlásit přes Google</button><button class="btn sec" data-act="mode0">Zpět</button></div>`);
}
async function google(){
  const pr=new GoogleAuthProvider();
  try{ await signInWithPopup(auth,pr) }
  catch(e){ if(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment') return signInWithRedirect(auth,pr); if(e.code!=='auth/popup-closed-by-user') coachLogin('Přihlášení se nepovedlo: '+e.code) }
}
const ckProfile = () => Object.assign({},DEF_KID,KIDS.find(k=>k.id===CK)||{});
const vKids = v => [...new Set((v.kids||[]).flatMap(k=>k[0]==='@'?KIDS.filter(x=>(x.theme||'bike')===k.slice(1)).map(x=>x.id):[k]))];
const ckName = id => (KIDS.find(k=>k.id===id)||{name:'?'}).name;
function subKid(){
  if(unK) unK(); K=null;
  unK=onSnapshot(doc(db,'families',FAM,'kid',CK), s=>{ K=s.exists()?s.data():null; if(VIEW==='coach') coach() }, e=>coach('Chyba čtení dat: '+e.code));
}
async function coachStart(){
  const u=auth.currentUser; app.innerHTML='<p>Načítám rodičovskou zónu…</p>';
  let fam=u.uid;
  try{ const po=await getDoc(doc(db,'parentOf',u.uid)); if(po.exists()) fam=po.data().fam }catch(e){}
  if(fam===u.uid&&!LS.get('owner')){
    let has=false; try{ has=(await getDoc(doc(db,'families',u.uid,'config','kids'))).exists() }catch(e){}
    if(!has){ started=false; return parentJoinView() }
    LS.set('owner','1');
  }
  FAM=fam; CT=LS.get('ct')||'home';
  document.body.classList.remove('th-dance'); document.title='Rodičovská zóna'; $('.brand').textContent='Rodičovská zóna';
  const re=()=>{ if(VIEW==='coach') coach() };
  subKid();
  let first=true;
  onSnapshot(query(collection(db,'families',FAM,'req'),where('ok','==',false)), q=>{
    const before=new Set(REQ.map(r=>r.id));
    REQ=q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.d<b.d?-1:1);
    if(!first&&REQ.some(r=>!before.has(r.id))){ try{ navigator.vibrate&&navigator.vibrate([200,100,200]) }catch(e){} }
    first=false; document.title=REQ.length?`(${REQ.length}) Žádost o minuty`:'Rodičovská zóna'; re();
  }, ()=>{});
  onSnapshot(collection(db,'families',FAM,'members'), q=>{ MEMS=q.docs.map(d=>d.data().kid||'state'); re() }, ()=>{});
  loadAllEtapy().then(re);
  onSnapshot(query(collection(db,'families',FAM,'log'),orderBy('d','desc'),limit(12)), q=>{ LOG=q.docs.map(d=>d.data()); re() }, ()=>{});
  onSnapshot(collection(db,'families',FAM,'config'), q=>{
    CONF={}; q.docs.forEach(d=>CONF[d.id]=d.data()); CHAL=(CONF.challenges&&CONF.challenges.list)||[];
    PARENTS=(CONF.parents&&CONF.parents.list)||[]; ME=parentOf(auth.currentUser.uid)||null;
    if(!ME&&FAM===auth.currentUser.uid&&!ownerFixed){ ownerFixed=true; const me={uid:FAM,...PRESETS.tata,tel:(CONF.settings&&CONF.settings.tel)||''}; setDoc(doc(db,'families',FAM,'config','parents'),{list:[me,...PARENTS]}).catch(()=>{}) }
    const list=(CONF.kids&&CONF.kids.list)||[];
    KIDS=list.length?list:[DEF_KID];
    for(const x of KIDS) if(!KDU[x.id]) KDU[x.id]=onSnapshot(doc(db,'families',FAM,'kid',x.id), d=>{ KD[x.id]=d.exists()?d.data():null; if(VIEW==='coach'&&CT==='home') coach() }, ()=>{});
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
/* ---------- rodičovská zóna: záložky ---------- */
const CTABS=[['home','Přehled','⌂'],['ukoly','Úkoly','✓'],['hist','Historie','▤'],['nast','Nastavení','⚙']];
function todoCount(){ return REQ.length }
function navHTML(){ const n=todoCount(); return `<nav class="cnav">${CTABS.map(t=>`<button class="${CT===t[0]?'on':''}" data-act="ctab" data-id="${t[0]}"><span class="ci">${t[2]}</span>${t[1]}${t[0]==='home'&&n?`<b class="cbadge">${n}</b>`:''}</button>`).join('')}</nav>` }
function todoHTML(){
  const pend=REQ.filter(r=>r.type==='ch'), mins=REQ.filter(r=>r.type!=='ch');
  if(!pend.length&&!mins.length) return '';
  const when=d=>esc(new Date(d).toLocaleString('cs-CZ',{weekday:'short',hour:'2-digit',minute:'2-digit'}));
  return `<div class="panel todo"><b>K vyřízení (${pend.length+mins.length})</b>
${pend.map(r=>`<div class="trow"><span><b>${esc(ckName(r.kid||'state'))}</b> · ${esc(r.title||'výzva')}<br><span class="small mut">splnil${(KIDS.find(x=>x.id===r.kid)||{}).g==='f'?'a':''} výzvu · ${when(r.d)}</span></span><span class="tb"><button class="mini ok" data-act="chappr" data-id="${esc(r.id)}">Uznat</button><button class="mini" data-act="chrej" data-id="${esc(r.id)}">Ne</button></span></div>`).join('')}
${mins.map(r=>`<div class="trow"><span><b>${esc(ckName(r.kid||'state'))}</b> · <b class="fill">${esc(r.m)} min</b><br><span class="small mut">žádost o čas · ${when(r.d)}</span></span><span class="tb"><a class="mini ok" href="${FL_URL}">Family Link</a><button class="mini" data-act="appr" data-id="${esc(r.id)}">Přidáno</button></span></div>`).join('')}
${mins.length?'<p class="small mut" style="margin:6px 0 0">Family Link: dítě → Čas u obrazovky → Bonusový čas. Pak klepněte na Přidáno.</p>':''}</div>`;
}
const pctOf = a => a&&a[0]?Math.round(a[1]/a[0]*100):null;
const pcol = v => v==null?'':v<70?'bad':v<85?'mid':'good';
function spark(vals){
  const vv=vals.filter(v=>v!=null), lo=Math.max(0,Math.min(...vv)-10), hi=Math.min(100,Math.max(...vv)+10), rg=Math.max(20,hi-lo); const pts=vals.map((v,i)=>v==null?null:[i*16,22-((v-lo)/rg)*20]).filter(Boolean); if(pts.length<2) return '<svg class="spark" viewBox="0 0 112 24"></svg>';
  return `<svg class="spark" viewBox="0 0 112 24"><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>${pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="1.8" fill="currentColor"/>`).join('')}</svg>`;
}
function kidAgg(k){ if(!k) return null; const c=JSON.parse(JSON.stringify(k)); return aggFromHist(c) }
function famHTML(){
  if(KIDS.length<2) return '';
  return `<div class="panel fam"><table><thead><tr><th>Tento týden</th><th class="n">Úspěšnost</th><th class="n">Otázek</th><th class="n">Minut</th><th class="n">Dní v řadě</th></tr></thead><tbody>${KIDS.map(k=>{ const d=KD[k.id], x=d?sibStats(d):null;
    return `<tr class="${k.id===CK?'on':''}" data-act="ck" data-id="${esc(k.id)}"><td>${k.theme==='dance'?'💃':'🚵'} ${esc(k.name)}</td><td class="n ${x?pcol(x.p):''}">${x&&x.q?x.p+' %':'–'}</td><td class="n">${x?x.q:0}</td><td class="n">${x?x.min:0}</td><td class="n">${x?x.st:0}</td></tr>` }).join('')}</tbody></table></div>`;
}
function dashHTML(p,k){
  if(!k) return `<div class="panel"><p class="mut">${esc(p.name)} zatím nic nehrál${p.g==='f'?'a':''}. Jakmile začne, uvidíte tu přehled.</p></div>`;
  const A=kidAgg(k), w0=wkId(new Date()), W=(A.wk||{})[w0]||{s:{},sec:0,r:0};
  const ec=CONF[cfgId(CK,'etapy')]||{}, thr=(CONF[cfgId(CK,'settings')]||{}).thr||80;
  const et=allIdx().filter(e=>e.grade===p.level&&pk(e)&&isPub(e,ec)&&e.from<=dstr(new Date(Date.now()+3*864e5))&&e.to>=w0)[0];
  const ep=et?eProg(et,ec,k,thr):null;
  const chs=CHAL.filter(c=>(c.kids||[]).includes(CK)&&(!c.to||c.to>=w0)), chd=chs.filter(c=>(c.st||{})[CK]==='ok').length;
  const tw=Object.values(W.s).reduce((a,x)=>[a[0]+x[0],a[1]+x[1]],[0,0]);
  const weeks=[...Array(8)].map((_,i)=>wkAdd(w0,i-7));
  const subs=[...new Set(weeks.flatMap(w=>Object.keys(((A.wk||{})[w]||{}).s||{})))].sort((a,b)=>SUBJS.indexOf(a)-SUBJS.indexOf(b));
  const subRows=subs.map(su=>{ const vals=weeks.map(w=>pctOf((((A.wk||{})[w]||{}).s||{})[su])); const last2=[vals[6],vals[7]].filter(v=>v!=null), prev=vals.slice(0,6).filter(v=>v!=null);
    const cur=last2.length?Math.round(last2.reduce((a,b)=>a+b)/last2.length):[...vals].reverse().find(v=>v!=null); const avg=prev.length?prev.reduce((a,b)=>a+b)/prev.length:null;
    const tr=avg==null||cur==null?'':cur-avg>=5?' ↑':avg-cur>=5?' ↓':'';
    return `<div class="srow"><span class="sn">${esc(su)}</span><span class="${pcol(cur)}">${spark(vals)}</span><b class="${pcol(cur)}">${cur==null?'–':cur+' %'}${tr}</b></div>` }).join('');
  const w4=weeks.slice(4), sk=Object.entries(A.sk||{}).map(([id,x])=>{ const c=w4.reduce((a,w)=>{ const v=x.w[w]; return v?[a[0]+v[0],a[1]+v[1]]:a },[0,0]); return {id,...x,c,p:pctOf(c),tp:pctOf(x.t)} });
  const cur=sk.filter(x=>x.c[0]>0).sort((a,b)=>a.p-b.p);
  const old=sk.filter(x=>!x.c[0]&&x.t[0]>=5&&x.tp<70).sort((a,b)=>a.tp-b.tp).slice(0,3);
  const ago=d=>{ const n=Math.round((Date.now()-new Date(d+'T12:00:00'))/(7*864e5)); return n<=1?'před týdnem':`před ${n} týdny` };
  const skRow=x=>`<details class="skrow"><summary><span>${esc(x.n)}<br><span class="small mut">${esc(x.s)} · ${x.c[1]}/${x.c[0]} správně</span></span><b class="${pcol(x.p)}">${x.p} %</b></summary>${x.x&&x.x.length?xsHTML(x.x)+(x.c[0]-x.c[1]>x.x.length?`<p class="small mut">Ukázka posledních chyb. U starších kol se ukládala jen procenta, bez podrobností.</p>`:''):x.c[1]<x.c[0]?'<p class="small mut">Podrobnosti k těmto chybám nemáme – jde o starší kola, u kterých se ukládala jen procenta. U nových kol se chyby zapisují.</p>':'<p class="small mut">Bez chyb ✓</p>'}</details>`;
  return `<div class="kpis"><div class="kpi"><span>Školní úkoly</span><b>${ep?`${ep.d}/${ep.n}`:'–'}</b></div><div class="kpi"><span>Výzvy od rodičů</span><b>${chs.length?`${chd}/${chs.length}`:'–'}</b></div>
<div class="kpi"><span>Úspěšnost</span><b class="${pcol(pctOf(tw))}">${tw[0]?pctOf(tw)+' %':'–'}</b></div><div class="kpi"><span>Čas učení</span><b>${Math.round(W.sec/60)} min</b></div></div>
<p class="small mut" style="margin-top:4px">Tento týden · ${fmtWk(w0)}</p>
<h3>Úspěšnost po předmětech · 8 týdnů</h3><div class="panel">${subRows||'<p class="mut small">Zatím málo dat.</p>'}</div>
<h3>Kde chybuje · poslední 4 týdny</h3><div class="panel">${cur.length?cur.slice(0,8).map(skRow).join(''):'<p class="mut small">Za poslední 4 týdny nic neprocvičoval'+(p.g==='f'?'a':'')+'.</p>'}</div>
${old.length?`<h3>Starší nedotažené</h3><div class="panel">${old.map(x=>`<div class="skrow old"><span>${esc(x.n)}<br><span class="small mut">${esc(x.s)} · naposledy ${ago(x.last)}</span></span><b class="bad">${x.tp} %</b></div><button class="mini" data-act="cpreq" data-t="${esc(`Připrav pro ${p.name} opakovací výzvu: ${x.s} – ${x.n} (úspěšnost ${x.tp} %).`)}">Zkopírovat žádost pro Clauda</button>`).join('')}</div>`:''}`;
}
function subjChart(A,su,weeks){
  const W=330,H=120,top=14,bot=22,ch=H-top-bot,bw=W/weeks.length, thr=80;
  const vals=weeks.map(w=>{ const v=((((A.wk||{})[w]||{}).s||{})[su]); return v&&v[0]?{p:pctOf(v),n:v[0]}:null });
  const y=p=>top+ch-(p/100)*ch;
  const bars=vals.map((v,i)=>{ const x=i*bw+bw*.18, w=bw*.64, lab=new Date(weeks[i]+'T12:00:00'), dl=`${lab.getDate()}.${lab.getMonth()+1}.`;
    return `${v?`<rect x="${x}" y="${y(v.p)}" width="${w}" height="${top+ch-y(v.p)}" rx="3" class="b-${pcol(v.p)}"><title>${dl}: ${v.p} % (${v.n} otázek)</title></rect><text x="${x+w/2}" y="${y(v.p)-3}" class="cv">${v.p}</text>`:`<text x="${x+w/2}" y="${top+ch-3}" class="cv mutt">–</text>`}${i%2===weeks.length%2?'':`<text x="${x+w/2}" y="${H-6}" class="cx">${dl}</text>`}` }).join('');
  const vv=vals.filter(Boolean), last=vv.length?vv[vv.length-1].p:null, avg=vv.length?Math.round(vv.reduce((a,b)=>a+b.p,0)/vv.length):null;
  return `<div class="panel chart"><div class="chead"><b>${esc(su)}</b><span class="small mut">průměr ${avg??'–'} %${last!=null?` · poslední <b class="${pcol(last)}">${last} %</b>`:''}</span></div>
<svg viewBox="0 0 ${W} ${H}" class="cbars" role="img" aria-label="${esc(su)} – úspěšnost po týdnech"><line x1="0" x2="${W}" y1="${y(thr)}" y2="${y(thr)}" class="cthr"/><text x="0" y="${y(thr)-3}" class="cx" style="text-anchor:start">${thr} %</text><line x1="0" x2="${W}" y1="${top+ch}" y2="${top+ch}" class="cax"/>${bars}</svg></div>`;
}
function histHTML(k){
  const A=kidAgg(k); if(!A||!A.wk||!Object.keys(A.wk).length) return '<h2>Týden po týdnu</h2><div class="panel"><p class="mut">Zatím žádná data.</p></div>';
  const w0=wkId(new Date()), weeks=[...Array(12)].map((_,i)=>wkAdd(w0,i-11));
  const subs=[...new Set(weeks.flatMap(w=>Object.keys(((A.wk||{})[w]||{}).s||{})))].sort((a,b)=>SUBJS.indexOf(a)-SUBJS.indexOf(b));
  const charts=subs.length?`<h2>Předměty po týdnech</h2><p class="small mut">Úspěšnost v % za posledních 12 týdnů. Čárkovaná čára je hranice pro minuty.</p>${subs.map(su=>subjChart(A,su,weeks)).join('')}`:'';
  const ws=Object.keys(A.wk).sort().reverse().slice(0,26);
  return `${charts}<h2>Týden po týdnu</h2><div class="panel">${ws.map(w=>{ const W=A.wk[w], t=Object.values(W.s).reduce((a,x)=>[a[0]+x[0],a[1]+x[1]],[0,0]);
    return `<details class="skrow"><summary><span>${fmtWk(w)}<br><span class="small mut">${W.r} kol · ${Math.round(W.sec/60)} min</span></span><b class="${pcol(pctOf(t))}">${pctOf(t)??'–'} %</b></summary><table><tbody>${Object.entries(W.s).map(([su,v])=>`<tr><td>${esc(su)}</td><td class="n">${v[1]}/${v[0]}</td><td class="n ${pcol(pctOf(v))}">${pctOf(v)} %</td></tr>`).join('')}${Object.values(A.sk).filter(x=>x.w[w]).map(x=>`<tr><td class="small mut" colspan="2">· ${esc(x.n)}</td><td class="n small ${pcol(pctOf(x.w[w]))}">${pctOf(x.w[w])} %</td></tr>`).join('')}</tbody></table></details>` }).join('')}</div>`;
}
function coach(note,top){
  const p=ckProfile(), th=THEMES[p.theme]||THEMES.bike, cfg=Object.assign({thr:80,per:5,cap:30},CONF[cfgId(CK,'settings')]||{});
  const k=K?Object.assign(fresh(),K):null, t=today();
  const d=k&&k.days[t]||{sec:0,rounds:0}, earnedToday=k&&k.earned.date===t?k.earned.min:0;
  const days=[...Array(7)].map((_,i)=>{ const key=dstr(new Date(Date.now()-(6-i)*864e5)); return [key.slice(8)+'.'+key.slice(5,7)+'.', Math.round((((k&&k.days[key])||{}).sec||0)/60)] });
  const mx=Math.max(1,...days.map(x=>x[1]));
  const words=k?Object.entries(k.stats.words).sort((a,b)=>b[1]-a[1]).slice(0,10):[];
  const mem=MEMS.filter(x=>x===CK).length;
    const SEC={home:()=>`${todoHTML()}
${famHTML()}
<div class="dhead"><h2>${esc(p.name)} · ${p.level}. třída</h2><a class="mini" href="./?demo=${p.theme}&lvl=${p.level}&k=${encodeURIComponent(CK)}">👁 Náhled</a></div>
${dashHTML(p,k)}`,ukoly:()=>`${coachEtapy(p)}
${coachChallenges()}`,hist:()=>`${histHTML(k)}
<div class="panel">${k?`<p>Dnes trénink <b>${Math.round(d.sec/60)} min</b> · ${d.rounds} kol · vydělané minuty <b>${earnedToday}/${cfg.cap}</b> · nevybráno ${k.bank} min · dní v řadě ${streakNow(k.streak)}</p>`:`<p class="mut">${esc(p.name)} zatím netrénoval${p.g==='f'?'a':''}.</p>`}</div>
<h2>Poslední kola</h2><div class="panel">${k&&(k.hist||[]).length?`<table><tbody>${k.hist.slice(0,12).map(h=>`<tr><td><span class="small mut">${esc(new Date(h.d).toLocaleString('cs-CZ',{weekday:'short',day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'}))}</span><br>${esc(h.w)} – ${esc(h.t)}${h.n?` <span class="small mut">(${h.o}/${h.n} správně)</span>`:''}${(h.x||[]).length?`<details class="small"><summary>Chyby (${h.x.length})</summary>${xsHTML(h.x)}</details>`:''}</td><td class="n"><b>${esc(h.p)} %</b><br><span class="small mut">${Math.floor(h.s/60)}:${String(h.s%60).padStart(2,'0')}</span></td></tr>`).join('')}</tbody></table>`:'<p class="mut">Historie kol se začne ukládat od této verze. Starší výsledky jsou v tabulkách níže.</p>'}</div>
<h2>Posledních 7 dní (minuty tréninku)</h2><div class="panel">${days.map(x=>`<div class="brow"><span>${x[0]}</span><div class="bar"><i style="width:${x[1]/mx*100}%"></i></div><span>${x[1]} min</span></div>`).join('')}</div>
<details class="panel"><summary><b>Trénink vyjmenovaných slov – podrobně</b></summary>
${ordOf(p).filter(l=>OB[l]).map(tr=>`<h2>${esc(tname(tr,th))}</h2><div class="panel"><table><thead><tr><th>Cvičení</th><th class="n">Kol</th><th class="n">Nejlepší</th><th></th></tr></thead><tbody>${Object.keys(LV_EX).map(e=>{ const s=k&&k.stats.ex[tr+':'+e]||{plays:0,best:0}; return `<tr><td>${exn(e,th)}</td><td class="n">${s.plays}</td><td class="n">${s.plays?s.best+' %':'–'}</td><td class="n">${s.plays?`<button class="mini" data-act="rst" data-scope="ex" data-t="${tr}" data-ex="${e}">Vynulovat</button>`:''}</td></tr>` }).join('')}</tbody></table>${k&&Object.keys(k.stats.ex).some(x=>x.startsWith(tr+':'))?`<div class="row"><button class="btn sec" data-act="rst" data-scope="trail" data-t="${tr}">Vynulovat celý ${p.theme==='dance'?'sál':'trail'}</button></div>`:''}</div>`).join('')}
${k&&k.stats.ex['ALL:zavod']?`<h2>${th.big}</h2><div class="panel"><p>${k.stats.ex['ALL:zavod'].plays} kol · nejlepší ${k.stats.ex['ALL:zavod'].best} %</p></div>`:''}
<h2>Slova, ve kterých chybuje</h2><div class="panel">${words.length?`<table><tbody>${words.map(w=>`<tr><td>${esc(w[0])}</td><td class="n">${esc(w[1])}×</td></tr>`).join('')}</tbody></table>`:'<p class="mut">Zatím žádné chyby.</p>'}</div>
</details>`,nast:()=>`<p><a class="btn sec" style="text-decoration:none;display:inline-flex;align-items:center" href="./?demo=${p.theme}&lvl=${p.level}&k=${encodeURIComponent(CK)}">Náhled očima dítěte</a></p>
<h2>Profil</h2><form id="fprof" class="panel"><label for="p1">Jméno</label><input id="p1" value="${esc(p.name)}" maxlength="30" required>
<label for="p2">Oslovení (5. pád, např. Štěpáne, Aničko)</label><input id="p2" value="${esc(p.voc||p.name)}" maxlength="30">
<label for="p3">Motiv</label><select id="p3"><option value="bike" ${p.theme==='bike'?'selected':''}>Bikepark (kola)</option><option value="dance" ${p.theme==='dance'?'selected':''}>Taneční studio</option></select>
<label for="p4">Úroveň</label><select id="p4"><option value="3" ${p.level===3?'selected':''}>3. třída (lehčí)</option><option value="4" ${p.level!==3?'selected':''}>4. třída</option></select>
<label for="p6">Začít od ${p.theme==='dance'?'sálu':'trailu'} (vyjmenovaná slova po…)</label><select id="p6">${LETTERS.map(l=>`<option value="${l}" ${ordOf(p)[0]===l?'selected':''}>${l} – ${esc(tname(l,th))}</option>`).join('')}</select>
<p class="small mut">Ostatní se pak odemykají v pořadí B, L, M, P, S, V, Z.</p>
<label for="p5">Pohlaví (kvůli tvarům slov)</label><select id="p5"><option value="m" ${p.g!=='f'?'selected':''}>kluk</option><option value="f" ${p.g==='f'?'selected':''}>holka</option></select>
<div class="row"><button class="btn">Uložit profil</button></div></form>
<h2>Pravidla odměn</h2><form id="fset" class="panel"><label for="s1">Minimální úspěšnost pro minuty (%)</label><input id="s1" type="number" min="50" max="100" value="${cfg.thr}">
<label for="s2">Minut za úspěšné kolo (opakování = polovina)</label><input id="s2" type="number" min="1" max="30" value="${cfg.per}">
<label for="s3">Denní strop minut</label><input id="s3" type="number" min="5" max="180" value="${cfg.cap}"><div class="row"><button class="btn">Uložit pravidla</button></div></form>
<h2>Telefon: ${esc(p.name)}</h2><div class="panel"><p>Spárovaná zařízení: <b>${mem}</b></p>${PAIR&&PAIR.kid===CK?`<p>Kód pro telefon (platí 15 minut):</p><div class="pair">${PAIR.code}</div>`:''}<div class="row"><button class="btn sec" data-act="paircode">Vygenerovat párovací kód</button></div></div>
${coachParents()}
<details class="panel"><summary><b>Obrázky (úvodní a odměny)</b></summary>
<h2>Úvodní obrázek</h2><p class="mut small">Ukáže se při každém otevření aplikace.</p>${imgRow('welcome','Při otevření aplikace')}
<h2>Odměny za ${p.theme==='dance'?'sály':'traily'}</h2><p class="mut small">Obrázek se ukáže po úspěšném ${p.theme==='dance'?'soutěžním kole v sále':'závodu na trailu'}. Ukládá se jen do vaší databáze, ne na GitHub.</p><div class="list">${[...LETTERS,'ALL'].map(x=>imgRow('reward_'+x,tname(x,th))).join('')}</div>
</details>
${LOG.length?`<details class="panel"><summary><b>Aktivita rodičů</b></summary>${LOG.slice(0,10).map(l=>`<p class="small">${esc(new Date(l.d).toLocaleString('cs-CZ',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'}))} · <b>${esc(l.who)}</b> · ${esc(l.what)}</p>`).join('')}</details>`:''}
<div class="row">${k?'<button class="btn sec" data-act="rst" data-scope="all">Vynulovat úplně vše</button>':''}<button class="btn sec" data-act="logout">Odhlásit</button></div><p class="note">Verze ${VER}</p>`};
  REQMIN=()=>`<h3>Žádosti o minuty</h3>${REQ.filter(r=>r.type!=='ch').length?`<div class="list">${REQ.filter(r=>r.type!=='ch').map(r=>`<div class="panel reward"><div><b class="fill">${esc(r.m)} min</b> · ${esc(ckName(r.kid||'state'))}<div class="small mut">${esc(new Date(r.d).toLocaleString('cs-CZ'))}</div></div><div class="row" style="margin:0"><a class="btn" href="${FL_URL}" style="text-decoration:none;display:inline-flex;align-items:center">Otevřít Family Link</a><button class="btn sec" data-act="appr" data-id="${esc(r.id)}">Hotovo – přidáno</button></div></div>`).join('')}</div><p class="note">Ve Family Linku: dítě → Čas u obrazovky → Bonusový čas → nastavit minuty. Pak se vraťte sem a dejte „Hotovo – přidáno“.</p>`:'<p class="mut">Žádné čekající žádosti.</p>'}`;
  show('coach', `<h1>Rodičovská zóna</h1><p class="mut">${mg('Přihlášen','Přihlášena')}: ${esc(ME?ME.name:'')}</p>${note?`<div class="fb ok">${esc(note)}</div>`:''}
<div class="tabs">${KIDS.map(x=>`<button class="tab ${x.id===CK?'on':''}" data-act="ck" data-id="${esc(x.id)}">${esc(x.name)}</button>`).join('')}<button class="tab" data-act="addkid">+ Přidat dítě</button></div>
${(SEC[CT]||SEC.home)()}
${navHTML()}`, !top);
  if(note&&!top) toast(note);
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
  try{ await setDoc(doc(db,'families',FAM,'kid',CK),{...k,updated:serverTimestamp()}); logA(`${mg('vynuloval','vynulovala')} postup – ${ckName(CK)}`); coach(scope==='all'?'Vše vynulováno.':scope==='trail'?`${tname(t,th)}: vynulováno.`:`${exn(ex,th)} – ${tname(t,th)}: vynulováno.`) }
  catch(e){ coach('Vynulování se nepovedlo: '+e.code) }
}

/* ---------- obrázky od rodičů ---------- */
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
  show('reward', `<h1>${esc(tname(t))}: ${gv('zvládnuto','zvládnuto')}!</h1><p class="mut">Odměna od rodičů.</p><img class="rw" src="${img}" alt="Odměna"><div class="row"><button class="btn" data-act="home">Pokračovat</button><button class="btn sec" data-act="gallery">Sbírka odměn</button></div>`);
  setTimeout(()=>{ try{ navigator.vibrate&&navigator.vibrate([100,60,100,60,300]) }catch(e){} },200);
}
async function viewReward(t){ const img=await getReward(t); if(img) showReward(t,img) }
async function gallery(){
  show('gallery','<h1>Sbírka odměn</h1><p class="mut">Načítám…</p>');
  const ts=doneTrails(), imgs=await Promise.all(ts.map(getReward));
  const got=ts.map((t,i)=>[t,imgs[i]]).filter(x=>x[1]);
  if(VIEW!=='gallery') return;
  show('gallery', `<h1>Sbírka odměn</h1><p class="mut">Za každé zvládnuté místo tě tu čeká odměna od rodičů.</p>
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
<button class="item" data-act="modecoach"><span class="dot lv-k"></span><span><span class="t">Rodič</span><br><span class="s">Přehled, odměny a nastavení</span></span></button></div>`);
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
function demoStart(){
  MODE='kid'; FAM=null; KID='demo';
  const lv=new URLSearchParams(location.search).get('lvl');
  setProfile(DEMO==='dance'?{id:'demo',name:'Ukázka',voc:'tanečnice',theme:'dance',level:lv==='4'?4:3,g:'f',order:['Z']}:{...DEF_KID,id:'demo',level:lv==='3'?3:4});
  document.title='Ukázka – '+kidTitle(P);
  try{ const loc=LS.get('state'); if(loc) S=Object.assign(fresh(),JSON.parse(loc)) }catch(e){}
  CHAL=(window.VYZVY||[]).filter(v=>DEMO==='dance'?(v.kids||[]).includes('@dance'):((v.kids||[]).includes('state')||(v.kids||[]).includes('@bike'))).map(v=>Object.assign({st:{}},v,{kids:['demo']}));
  const live=new URLSearchParams(location.search).get('k');
  const generic=()=>loadAllEtapy(P.level).then(()=>{ ECONF={pub:Object.fromEntries(myIdx().map(e=>[e.id,true]))}; dayCheck(); chips(); home() });
  if(live){ app.innerHTML='<p>Načítám náhled…</p>'; let once=false; const un=onAuthStateChanged(auth,async u=>{ u=u||auth.currentUser; if(once) return; once=true; setTimeout(()=>{ try{ un&&un() }catch(e){} },0); if(!(u&&!u.isAnonymous&&await liveDemo(u,live))){ const m=document.getElementById('demoMsg'); if(m) m.textContent='Skutečná data se nenačetla – v tomto okně nejste přihlášen jako rodič. Zobrazuji obecnou ukázku.'; generic() } }) } else generic();
  const bar=document.createElement('div'); bar.className='demobar';
  bar.innerHTML=(live?'<span id="demoMsg">Náhled – skutečný stav dítěte, nic se neukládá</span> <a class="mini" href="./">← Zpět</a>':'Ukázka – výsledky se nikam neukládají')+' <button class="mini" id="demoReset">Začít znovu</button>';
  document.body.prepend(bar);
  document.getElementById('demoReset').onclick=()=>{ LS.del('state'); location.reload() };
}
/* náhled rodiče: načte skutečná data dítěte jen pro čtení (FAM zůstává null → nic se nezapisuje) */
async function liveDemo(u,k){
  try{
    let fam=u.uid; const po=await getDoc(doc(db,'parentOf',u.uid)); if(po.exists()) fam=po.data().fam;
    const g=async id=>{ const d=await getDoc(doc(db,'families',fam,'config',id)); return d.exists()?d.data():null };
    const kids=await g('kids'), prof=((kids&&kids.list)||[DEF_KID]).find(x=>x.id===k); if(!prof) return false;
    const [et,ch,st,kd]=await Promise.all([g(cfgId(k,'etapy')),g('challenges'),g(cfgId(k,'settings')),getDoc(doc(db,'families',fam,'kid',k))]);
    KID=k; setProfile(prof); document.title='Náhled – '+kidTitle(P);
    SIBL=((kids&&kids.list)||[]).filter(x=>x.id!==k); for(const x of SIBL){ try{ const sd=await getDoc(doc(db,'families',fam,'kid',x.id)); SIB[x.id]=sd.exists()?sd.data():null }catch(e){} }
    S=Object.assign(fresh(),kd.exists()?kd.data():{}); LS.set('state',JSON.stringify(S));
    CFG=Object.assign({thr:80,per:5,cap:30},st||{});
    CHAL=((ch&&ch.list)||[]);
    await loadAllEtapy(P.level); ECONF=et||{};
    dayCheck(); chips(); home(); return true;
  }catch(e){ console.warn('náhled',e); return false }
}
if(DEMO) demoStart(); else onAuthStateChanged(auth, route);

document.addEventListener('click', e=>{
  const b=e.target.closest('[data-act],[data-a],[data-card]'); if(!b||b.disabled) return;
  if(b.dataset.a) return answer(b.dataset.a,b);
  if(b.dataset.card) return flipCard(+b.dataset.card);
  const a=b.dataset.act;
  if(a==='home'){ R=null; MODE==='coach'&&started?coach():MODE==='kid'&&(FAM||DEMO)?home():route() }
  else if(a==='trail'){ R=null; if(b.dataset.t) T=b.dataset.t; trail() }
  else if(a==='learn') learn();
  else if(a==='training'){ R=null; training() }
  else if(a==='archive') archive();
  else if(a==='etapa') etapaView(b.dataset.e, b.dataset.arch==='1');
  else if(a==='topic') topicView(b.dataset.e,b.dataset.t,b.dataset.arch==='1');
  else if(a==='ch') startCh(b.dataset.e,b.dataset.t,b.dataset.c,b.dataset.arch==='1');
  else if(a==='review') startReview();
  else if(a==='chdone') chDone(b.dataset.id);
  else if(a==='chday') chDay(b.dataset.id);
  else if(a==='chquiz') chQuiz(b.dataset.id);
  else if(a==='epub') setEconf(b.dataset.e,'pub',b.dataset.v==='1');
  else if(a==='earch') setEarch(b.dataset.e,b.dataset.v==='1');
  else if(a==='elist') setEconf(b.dataset.e,'list',b.dataset.v==='1');
  else if(a==='etop') setEconf(b.dataset.e,'off',b.dataset.v==='1',b.dataset.t);
  else if(a==='chappr') chDecide(b.dataset.id,true);
  else if(a==='chrej') chDecide(b.dataset.id,false);
  else if(a==='ctab'){ CT=b.dataset.id; LS.set('ct',CT); coach(null,true); window.scrollTo(0,0) }
  else if(a==='cpreq'){ const t=b.dataset.t; (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Zkopírováno – vložte to do chatu s Claudem.')).catch(()=>prompt('Zkopírujte a pošlete Claudovi:',t)) }
  else if(a==='chpreset'){ const v=(window.VYZVY||[]).find(x=>x.id===b.dataset.id); if(!v||CHAL.some(c=>c.id===v.id)) return; const c={id:v.id,title:v.title,desc:v.desc,subj:v.subj||'',skill:v.skill||'',type:v.type||'once',days:v.days||1,quiz:v.quiz||[],kids:vKids(v).filter(k=>KIDS.some(x=>x.id===k)),min:+v.min||0,pts:+v.pts||0,to:v.to||'',st:{},by:ME?ME.uid:FAM}; if(!c.kids.length) return coach('Dítě pro tuto výzvu nenalezeno.'); saveChal([...CHAL,c],'Výzva zadána.'); logA(`${mg('zadal','zadala')} výzvu „${c.title}“`) }
  else if(a==='chdel'){ if(!b.dataset.ok){ b.dataset.ok='1'; b.textContent='Opravdu smazat?'; b.classList.add('warn'); return } saveChal(CHAL.filter(c=>c.id!==b.dataset.id),'Challenge smazána.') }
  else if(a==='chnew') chNewView();
  else if(a==='bigrace'){ T='ALL'; start('zavod') }
  else if(a==='gallery') gallery();
  else if(a==='rwview') viewReward(b.dataset.t);
  else if(a==='rwdel') deleteDoc(doc(db,'families',FAM,'config',cfgId(CK,b.dataset.t))).then(()=>coach('Obrázek odebrán.')).catch(e=>coach('Nepovedlo se: '+e.code));
  else if(a==='play') start(b.dataset.ex);
  else if(a==='next') next();
  else if(a==='garage') garage();
  else if(a==='buy') buy(b.dataset.id,b.dataset.slot);
  else if(a==='claim') claim();
  else if(a==='share') share(b.dataset.m,b.dataset.p);
  else if(a==='modekid'){ MODE='kid'; LS.set('mode','kid'); route() }
  else if(a==='modecoach'){ MODE='coach'; LS.set('mode','coach'); route() }
  else if(a==='mode0'){ MODE=null; LS.del('mode'); route() }
  else if(a==='google') google();
  else if(a==='appr'){ const r=REQ.find(x=>x.id===b.dataset.id); updateDoc(doc(db,'families',FAM,'req',b.dataset.id),{ok:true,by:ME?ME.name:'',okAt:serverTimestamp()}).then(()=>logA(`${mg('přidal','přidala')} ${r?r.m:''} min – ${ckName((r&&r.kid)||'state')}`)).catch(e=>coach('Nepovedlo se: '+e.code)) }
  else if(a==='newfam'){ LS.set('owner','1'); started=true; coachStart() }
  else if(a==='invitep') inviteParent();
  else if(a==='rmparent'){ if(!b.dataset.ok){ b.dataset.ok='1'; b.textContent='Opravdu odebrat?'; b.classList.add('warn'); return } rmParent(b.dataset.id) }
  else if(a==='paircode') pairCode();
  else if(a==='ck'){ CK=b.dataset.id; LS.set('ck',CK); PAIR=null; subKid(); coach(null,true) }
  else if(a==='addkid') addKidView();
  else if(a==='rst'){ if(!b.dataset.ok){ b.dataset.ok='1'; b.textContent='Opravdu smazat?'; b.classList.add('warn'); return } doReset(b.dataset.scope,b.dataset.t,b.dataset.ex) }
  else if(a==='logout'){ signOut(auth); LS.del('mode'); MODE=null; started=false; FAM=null; location.reload() }
});
document.addEventListener('submit', e=>{
  e.preventDefault(); const f=e.target; dirty=false;
  if(f.id==='fpair'){ const v=$('#pc').value.trim(); if(/^\d{6}$/.test(v)) doPair(v); else pairView('Kód má 6 číslic.') }
  if(f.id==='fset'){
    const n=(id,lo,hi,d)=>{ const v=parseInt($(id).value,10); return isNaN(v)?d:Math.min(hi,Math.max(lo,v)) };
    const s={thr:n('#s1',50,100,80),per:n('#s2',1,30,5),cap:n('#s3',5,180,30),tel:cfg0().tel||''};
    setDoc(doc(db,'families',FAM,'config',cfgId(CK,'settings')),s).then(()=>coach('Pravidla uložena.')).catch(err=>coach('Uložení se nepovedlo: '+err.code));
  }
  if(f.id==='fprof'){
    const cur=ckProfile(), np={id:CK,name:$('#p1').value.trim().slice(0,30)||cur.name,voc:$('#p2').value.trim().slice(0,30),theme:$('#p3').value==='dance'?'dance':'bike',level:$('#p4').value==='3'?3:4,g:$('#p5').value==='f'?'f':'m',order:LETTERS.includes($('#p6').value)?[$('#p6').value]:[]};
    saveKids(KIDS.map(x=>x.id===CK?np:x),'Profil uložen.');
  }
  if(f.id==='fch') chCreate();
  if(f.id==='fpjoin'){ const v=$('#j1').value.trim(); if(/^\d{6}$/.test(v)) doJoin(v,$('#j2').value); else parentJoinView('Kód má 6 číslic.') }
  if(f.id==='fme'){ const pr=PRESETS[$('#m1').value]||PRESETS.tata, me={...(ME||{uid:auth.currentUser.uid}),...pr,tel:$('#m2').value.replace(/[^+\d ]/g,'').slice(0,20)}; saveParents([...PARENTS.filter(x=>x.uid!==me.uid),me],'Profil uložen.') }
  if(f.id==='fadd'){
    const id='k'+Date.now().toString(36), np={id,name:$('#a1').value.trim().slice(0,30),voc:$('#a2').value.trim().slice(0,30),theme:$('#a3').value==='bike'?'bike':'dance',level:$('#a4').value==='4'?4:3,g:$('#a5').value==='m'?'m':'f'};
    if(!np.name) return;
    CK=id; LS.set('ck',CK); PAIR=null; subKid();
    saveKids([...KIDS,np],`${np.name} přidán${np.g==='f'?'a':''}. Vygenerujte párovací kód pro ${np.g==='f'?'její':'jeho'} telefon.`);
  }
});
document.addEventListener('change', e=>{ const t=e.target.dataset&&e.target.dataset.rw; if(t&&e.target.files[0]) uploadImg(t,e.target.files[0]) });
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
