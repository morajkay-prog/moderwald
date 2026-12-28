'use strict';
/* Musik, Geräusche, Umgebung und Vibration. Nach fenster.js laden. Alles liegt in einer Funktion, nach außen gibt es nur TON.
   Braucht aus spiel.js: let AC, let ton, let piep, let rausch, const T, tonAn(). Liest nur mit: Z, S, H, DG, gegner, offen, laeuft, gebiet(), inDorf(), nacht().
   Dateien in ton/ und ton/g/. Schleifen haben vorn und hinten 0,15 s Rand. <name>-mehr.mp3 ist die Kampfspur und läuft synchron mit. */
const TON=(()=>{
const EIN={musik:.8,laut:.8,vib:1};try{Object.assign(EIN,JSON.parse(localStorage.getItem('moderwald_ton'))||{})}catch(e){}
const merken=()=>{try{localStorage.setItem('moderwald_ton',JSON.stringify(EIN))}catch(e){}};

/* ---------- Dateien: auf 32 kHz entpackt, das spart Speicher ---------- */
const puffer={},entpacker=()=>new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,32000);
const lade=n=>puffer[n]??=fetch('ton/'+n+'.mp3').then(r=>{if(!r.ok&&r.status)throw Error(n);return r.arrayBuffer()}).then(b=>new Promise((ja,nein)=>entpacker().decodeAudioData(b,ja,nein))).catch(e=>{setTimeout(()=>delete puffer[n],5000);return null});

/* ---------- Mischpult ---------- */
let P=null;
function pult(){if(P&&P.ac===AC)return P;if(!AC)return null;const k=AC.createDynamicsCompressor(),m=AC.createGain(),f=AC.createBiquadFilter(),g=AC.createGain();k.threshold.value=-10;k.ratio.value=5;k.connect(AC.destination);f.type='lowpass';f.frequency.value=16000;m.gain.value=0;f.connect(m);m.connect(k);g.gain.value=ton?EIN.laut:0;g.connect(k);jetzt=null;return P={ac:AC,k,m,f,g}}
const zu=(p,v,s)=>{const t=AC.currentTime;p.cancelScheduledValues(t);p.setTargetAtTime(v,t,s)};

/* ---------- Musik ---------- */
const LAENGE={dorf:72*60/84,wald:64,dschungel:60,moor:60,wueste:64,urbaum:60,eis:60,boss:51.2,ende:144*60/184},OHNE={dorf:1,titel:1};
let jetzt=null,will='',holt='';const reihe=[];
async function spiele(n){will=n;if(jetzt&&jetzt.n==n||holt==n)return;holt=n;const[a,b]=await Promise.all([lade(n),OHNE[n]?null:lade(n+'-mehr')]);if(holt==n)holt='';if(will!=n||!a||!pult())return;
 aus(n=='boss'||n=='ende'?.25:1.1);const t=AC.currentTime+.05,L=LAENGE[n],q=[];
 for(const x of[a,b]){if(!x)continue;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=x;s.loop=true;if(L){s.loopStart=.15;s.loopEnd=.15+L}g.gain.value=0;s.connect(g);g.connect(P.f);s.start(t,L?.15:0);q.push({s,g})}
 zu(q[0].g.gain,1,n=='boss'||n=='ende'?.15:1.2);jetzt={n,q,mehr:0};
 // nur die letzten drei Stücke im Speicher behalten
 const i=reihe.indexOf(n);if(i>=0)reihe.splice(i,1);reihe.push(n);while(reihe.length>3){const w=reihe.shift();delete puffer[w];delete puffer[w+'-mehr']}}
function aus(s){if(!jetzt)return;for(const x of jetzt.q){zu(x.g.gain,0,s);x.s.stop(AC.currentTime+s*6)}jetzt=null}
const mehr=v=>{const x=jetzt&&jetzt.q[1];if(!x||jetzt.mehr==v)return;zu(x.g.gain,v,v>jetzt.mehr?.3:1.4);jetzt.mehr=v};

/* ---------- Was gerade passt ---------- */
const GEBIETE=['wald','dschungel','moor','wueste','urbaum','eis'];let kampfT=0,ort='wald',letztHp=0,totD=0,naechst=0;
const ruhig=e=>!e||e.hp<=0||e.leb||e.t=='puppe'||e.z=='ruhe'||e.z=='heim'||e.z=='tief';
function schauen(){
 const p=pult();if(!p)return;const an=ton&&!document.hidden,spielt=typeof laeuft!='undefined'&&laeuft&&H&&S;
 zu(p.g.gain,an?EIN.laut:0,.05);
 if(!an||!EIN.musik){zu(p.m.gain,0,.15);if(!an)return}
 if(!spielt||offen=='start'||offen=='schau'||offen=='abspann'||offen=='heilung'){spiele('titel');zu(p.m.gain,an?EIN.musik*.55:0,.3);zu(p.f.frequency,16000,.2);return}
 const tot=H.hp<=0;if(tot&&!totD){totD=1;klang('tot',.55);vib([80,60,160])}else if(!tot)totD=0;letztHp=H.hp;
 const dg=Z!='welt'&&DG?dgZ():-1,boss=dg>=0&&gegner.find(e=>e.d&&e.d.boss&&!ruhig(e));let n=0;for(const e of gegner)if(!ruhig(e)&&Math.abs(e.x-H.x)<560&&Math.abs(e.y-H.y)<420)n++;
 const dorf=dg<0&&inDorf(H.x,H.y,60),nah=zeitJ()-kampfT<4;if(n)kampfT=zeitJ();
 ort=dg>=0?GEBIETE[dg]||'wald':dorf?'dorf':GEBIETE[gebiet(H.x,H.y)]||'wald';
 const stueck=boss?(dg==4&&/^(schatten|kern)$/.test(boss.t)||boss.t=='e-moder'?'ende':'boss'):dorf&&n?'wald':ort;
 spiele(stueck);
 mehr(boss?(boss.t=='kern'||boss.hp<boss.mx*.4?1:0):n>2?.95:n?.65:nah&&jetzt&&jetzt.mehr?jetzt.mehr:0);
 zu(p.m.gain,EIN.musik*(tot?.15:offen?.45:1)*(boss?.85:.8),tot?.6:.35);
 zu(p.f.frequency,tot?500:dg>=0&&dg<5&&!boss?2600:16000,.5);
 if(!offen&&!tot)umgebung(dg,dorf)}
const zeitJ=()=>performance.now()/1000;

/* ---------- Umgebung: ab und zu ein leiser Klang aus der Nähe ---------- */
const UMG={wald:['uknarz','laub','laub'],dorf:['laub'],dschungel:['utropf','ufrosch','laub','utropf'],moor:['ufrosch','utropf','ufrosch','uknarz'],wueste:['uwind','uwind'],urbaum:['uknarz','uknarz','utropf'],eis:['utropf','uwind']},NACHT={wald:['ueule','ugrille'],dorf:['ugrille','ugrille','ueule'],dschungel:['ugrille'],moor:['ueule'],wueste:['ugrille']},ULAUT={uknarz:.1,laub:.12,utropf:.2,ufrosch:.16,uwind:.13,ueule:.12,ugrille:.06};
function umgebung(dg){const t=zeitJ();if(t<naechst)return;const erst=!naechst;naechst=t+3.5+Math.random()*7;if(erst)return;let l=dg>=0&&dg<5?['utropf','utropf','uknarz']:UMG[ort]||[];if(dg<0&&nacht()>.5)l=l.slice(0,1).concat(NACHT[ort]||[]);const n=l[Math.random()*l.length|0];if(n)klang(n,ULAUT[n]*(.6+Math.random()*.6),.92+Math.random()*.16,Math.random()*1.6-.8)}

/* ---------- Geräusche ---------- */
const ZAHL={hieb:3,treff:3,schwer:2,knochen:3,aua:3,rolle:3,nimm:3,zung:2,menue:3,tot:1,pflanze:1,lvl:1,gefahr:1,fund:2,falsch:1,zupf:1,glocke:1,tick:1,laub:2,stein:1,feuer:1,uknarz:2,ueule:1,utropf:3,ufrosch:2,ugrille:2,uwind:1};
const zuletzt={},variante={};let stimmen=0;
function klang(n,v=.5,r=0,seite=0){
 const p=pult();if(!p||!ton||AC.state!='running'||!(v>0))return;const t=zeitJ(),d=t-(zuletzt[n]||-9);if(d<.045||stimmen>14)return;if(d<.16)v*=.6;zuletzt[n]=t;
 const z=ZAHL[n];let i=Math.random()*z|0;if(z>1&&i==variante[n])i=(i+1)%z;variante[n]=i;
 lade('g/'+n+i).then(b=>{if(!b||zeitJ()-t>.4)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.playbackRate.value=r||.95+Math.random()*.1;g.gain.value=v;s.connect(g);if(seite&&AC.createStereoPanner){const q=AC.createStereoPanner();q.pan.value=seite;g.connect(q);q.connect(p.g)}else g.connect(p.g);stimmen++;s.onended=()=>stimmen--;s.start()})}
const vib=m=>{if(EIN.vib&&navigator.vibrate&&!document.hidden)try{navigator.vibrate(m)}catch(e){}};

/* ---------- Die Aufrufe des Spiels ---------- */
const KNOCHIG=/skelett|moench|knochen|bischof|kalle/,stufen=(a,b,x)=>Math.min(b,Math.max(a,x));
Object.assign(T,{
 hieb:()=>klang('hieb',.24),
 // e (Gegner) und stark sind freiwillig
 treff:(e,stark)=>{const k=e&&KNOCHIG.test(e.t);klang(stark?'schwer':'treff',stark?.34:.2);if(k)setTimeout(()=>klang('knochen',e.hp<=0?.26:.08),30);vib(stark?28:9)},
 // beim echten Treffer hat der Held schon weniger Leben, sonst ist es ein falscher Zug in einem Rätsel
 aua:()=>{if(H&&H.hp<letztHp){letztHp=H.hp;klang('aua',.42);vib(45)}else klang('falsch',.32)},
 nimm:()=>klang('nimm',.26),
 lvl:()=>{klang('lvl',.42);vib([25,50,60])},
 pflanze:()=>klang('fund',.34),neuePflanze:()=>{klang('pflanze',.5);vib([20,60,30])},
 feuer:()=>{klang('feuer',.45);vib(25)},rolle:()=>klang('rolle',.3),
 tot:()=>{klang('gefahr',.5);vib([40,80,90])},zung:()=>klang('zung',.4),menue:()=>klang('menue',.5)});
// Übrige Einzeltöne: gleiche Tonhöhe, aber gezupft, geläutet oder geknarzt statt gepiepst
piep=(f,d=.1,t='square',v=.05,z=0)=>{if(!f)return;const l=Math.min(.5,v*2.6);
 if(d<=.035)klang('tick',v*2.5,stufen(.5,2,f/400));
 else if(t=='sawtooth')klang('uknarz',l,stufen(.8,2.4,f/130));
 else if(d>=.45&&f>=90)klang('glocke',l,stufen(.22,3.2,f/440));
 else if(f<90)klang('stein',l,.8);
 else klang('zupf',l*.8,stufen(.3,3.6,(z>0?f+z*.4:f)/440))};
rausch=(d=.2,v=.08,f=900)=>{const l=Math.min(.6,v*2);
 if(f<=450||d>=.8)klang('stein',l,stufen(.7,1.3,.8+f/900));
 else if(f<=1000)klang(d>=.25?'schwer':'treff',l*.8);
 else klang('laub',l*.9,stufen(.8,1.5,f/2200))};

/* ---------- Start ---------- */
let geladen=0;
setInterval(()=>{if(!AC||AC.state!='running')return;if(!geladen){geladen=1;const l=Object.keys(ZAHL).flatMap(n=>Array.from({length:ZAHL[n]},(_,i)=>'g/'+n+i));(async()=>{for(const n of l)await lade(n)})()}schauen()},250);
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend&&AC.suspend().catch(()=>{});else AC.resume().catch(()=>{})});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#panel button');if(b&&!b.disabled)T.menue()},true);
return{EIN,vib,klang,
 setze(k,v){EIN[k]=v;merken();if(k=='vib'&&v)vib(40);if(AC)schauen()},
 // Knöpfe für das Menü: Musik, Geräusche, Vibration. knopf und neu kommen aus fenster.js
 knoepfe(knopf,neu){const st=v=>v>.6?'laut':v>.01?'leise':'aus',w=v=>v>.6?.35:v>.01?0:.8,l=[knopf('Musik: '+st(EIN.musik),()=>{TON.setze('musik',w(EIN.musik));neu()}),knopf('Geräusche: '+st(EIN.laut),()=>{TON.setze('laut',w(EIN.laut));neu()})];if(navigator.vibrate)l.push(knopf('Vibration: '+(EIN.vib?'an':'aus'),()=>{TON.setze('vib',EIN.vib?0:1);neu()}));return l},
 stand:()=>({stueck:jetzt&&jetzt.n,mehr:jetzt&&jetzt.mehr,ort,stimmen})}})();
