'use strict';
/* Titelbild, drei Spielstände mit Schwierigkeit, Bilderschau (Prolog und Ende), Umzug eines Spielstands auf ein anderes Gerät.
   Jeder Platz hat seinen eigenen Schlüssel im Speicher. Platz 1 nutzt den alten Schlüssel, damit der bisherige Stand bleibt.
   Ein gelöschter Platz hinterlässt {weg:1,t}, damit ihn die Kopie im Konto nicht zurückholt. */
const SCHWER=[{n:'Leicht',hp:.75,dmg:.6,t:'Für die Geschichte. Gegner halten weniger aus und treffen schwächer.'},{n:'Mittel',hp:1,dmg:1,t:'So ist das Spiel gedacht.'},{n:'Schwer',hp:1.5,dmg:1.6,t:'Gegner halten mehr aus und treffen hart. Ausweichen ist Pflicht.'}];
const schwer=()=>SCHWER[S.schwer]||SCHWER[1];
// Auf Schwer treffen spätere Gebiete immer härter, sonst holen Amulette und Kräfte den Helden aus jeder Gefahr
const schwerD=z=>S.schwer==2&&z>0?[0,3.8,3.8,3.7,4][Math.min(4,z)]:schwer().dmg;
let speicherVoll=0,SPLATZ=1;const platzKey=n=>n>1?KEY+'_'+n:KEY,roh=n=>{try{return localStorage.getItem(platzKey(n))||(n==1?localStorage.getItem(KEYALT):null)}catch(e){return null}},stand=n=>lese(roh(n)),
 ablegen=(n,s)=>{try{localStorage.setItem(platzKey(n),s);speicherVoll=0;return true}catch(e){if(!speicherVoll){speicherVoll=1;sag('Speichern hat nicht geklappt. Bitte schaff Platz auf dem Gerät oder nimm deinen Spielstand mit (Menü, Mehr).',9)}return false}},zeitVon=s=>{try{return JSON.parse(s).t||0}catch(e){return 0}};
// Alle drei Plätze als ein Dokument für das Konto. Platz 1 behält die alten Feldnamen
function wolkeDoc(s){const d={};for(let n=1;n<4;n++){const r=n==SPLATZ&&s?s:roh(n);d[n>1?'s'+n:'s']=r||'';d[n>1?'t'+n:'t']=zeitVon(r)}d.lv=S.lv;return d}
function wolkeHolen(d){let neuer=0;for(let n=1;n<4;n++){const r=d[n>1?'s'+n:'s'];if(!r)continue;const c=lese(r),l=stand(n),t=zeitVon(r),lt=zeitVon(roh(n));
  if(t<=lt+2000)continue;if(!c){if(l&&!(laeuft&&n==SPLATZ))ablegen(n,r);continue}if(l&&l.anf===c.anf&&(c.spiel||0)<(l.spiel||0))continue;
  if(laeuft&&n==SPLATZ){if(c.spiel>S.spiel+60)sag('In deinem Claude-Konto liegt ein neuerer Stand (Level '+c.lv+'). Lade die Seite neu, um ihn zu nutzen.',8);continue}ablegen(n,r);neuer=1}
 if(neuer&&offen=='start')panel('start',1)}

/* ---------- Szenenbilder ---------- */
// Gelieferte Bilder liegen in b/. Fehlt eines, wird die Szene aus den Figuren des Spiels gestellt
const SBILD=new Set(['titel','prolog1','prolog2','prolog3','prolog4','prolog5','prolog6','ende1','ende2','ende3','ende4']);
const STELL={titel:{f:['#0c1220','#26384a'],m:[['urbaum',290,176,.62],['tot1',40,186,.8],['tot1',378,188,.7],['held1',120,178,1.3]],n:1},
 prolog1:{f:['#5a8a9a','#a8c878'],b:'#4c6a34',m:[['urbaum',200,172,.66],['blumen1',90,180,1],['blumen2',300,184,1],['blumen3',130,190,1]]},
 prolog2:{f:['#7a9a78','#d8c078'],b:'#54703a',m:[['urbaum',330,160,.5],['held3',150,176,1.6],['setzling',210,182,1.2],['setzling',245,184,1],['setzling',275,182,.9]]},
 prolog3:{f:['#0a0c18','#1c2038'],b:'#1c2a20',m:[['urbaum',210,166,.62],['schattling',90,180,1.2],['schattling',130,188,.9],['schattling',320,184,1.1]],n:1},
 prolog4:{f:['#0a0810','#3a1c4a'],b:'#120e18',m:[['schatten',200,186,1.15]],n:1,dunkel:1},
 prolog5:{f:['#1a2030','#506070'],b:'#2a3430',m:[['urbaum',200,150,.4],['i_samen',60,60,1.3],['i_samen',340,60,1.3],['i_samen',90,120,1.3],['i_samen',320,120,1.3],['skelett',110,186,1.2],['leiche',290,188,1.2]],n:1},
 prolog6:{f:['#2c3850','#8090a8'],b:'#c8d4e0',m:[['tot1',60,176,.7],['setzling',200,176,1.6]],s:1},
 ende1:{f:['#180c20','#40304a'],b:'#1c1624',m:[['held3',140,180,1.7],['schattling',250,176,2.4]],n:1},
 ende2:{f:['#1c1430','#5a3a40'],b:'#3a3a28',m:[['brunnen',200,166,1],['held3',150,184,1.6],['held1',245,186,1.3],['eichel',280,186,1.2],['licht',60,150,1.2],['licht',340,150,1.2]]},
 tropfen:{f:['#000','#0c0a14'],b:'#08060c',m:[['schattling',200,130,.5]]},
 ende3:{f:['#14283c','#88b8d0'],b:'#a8c8d8',m:[['eistor',200,176,.9],['schattling',206,176,.7]],s:1}};
function szenenBild(n){if(SBILD.has(n)){const i=el('img','szene');i.src='b/'+n+'.webp';i.alt='';return i}
 const q=STELL[n]||STELL.titel,c=el('canvas','szene'),x=c.getContext('2d');c.width=400;c.height=200;x.imageSmoothingEnabled=false;const v=x.createLinearGradient(0,0,0,150);v.addColorStop(0,q.f[0]);v.addColorStop(1,q.f[1]);x.fillStyle=v;x.fillRect(0,0,400,200);x.fillStyle=q.b||'#16201c';x.fillRect(0,150,400,50);for(let i=0;i<260;i++){x.fillStyle=i%2?'rgba(0,0,0,.14)':'rgba(255,255,255,.06)';x.fillRect(hash(i,3)*400|0,150+(hash(3,i)*50|0),3,1)}
 for(const[a,X,Y,k]of q.m){const p=ATLAS[a];if(!p)continue;const s=k*(p[2]>120?.62:p[6]>1?1:.8);if(q.dunkel)x.filter='brightness(.12)';x.drawImage(FI(a),p[0],p[1],p[2],p[3],Math.round(X-p[4]*s),Math.round(Y-p[5]*s),p[2]*s,p[3]*s);x.filter='none'}
 if(q.n){x.fillStyle='rgba(10,8,24,.32)';x.fillRect(0,0,400,200)}if(q.s)for(let i=0;i<70;i++){x.fillStyle='#fff';x.fillRect(hash(i,1)*400|0,hash(1,i)*200|0,2,2)}return c}
// L: [[Bild, Text], …]. Tippen geht weiter, der Knopf überspringt alles
function bilderschau(L,ende){if(offen&&offen!='schau'&&offen!='start')return danach.push(['schau',L,0,ende]);panel('schau',L,0,ende)}
new Image().src='b/titel.webp';
FENSTER.schau=(b,kopf,P,[L,i,ende])=>{$('panel').className='voll';b.className='bildschau';const[n,t]=L[i],fertig=()=>{zu0();ende&&ende()},auf=performance.now(),weiter=()=>{if(performance.now()-auf<350)return;if(i+1<L.length)panel('schau',L,i+1,ende);else fertig()};
 const B=szenenBild(n);B.classList.add('fahrt'+i%2);b.append(B);const u=el('div','unterschrift');u.append(el('p','',t));const f=el('div','fuss');f.append(Object.assign(knopf('Weiter',weiter),{className:'weiterk'}));if(i+1<L.length)f.append(Object.assign(knopf('Überspringen',fertig),{className:'leise'}));u.append(f);b.append(u);
 if(L[i+1]&&SBILD.has(L[i+1][0]))new Image().src='b/'+L[i+1][0]+'.webp';b.onclick=e=>{if(!e.target.closest('button'))weiter()}};
const zu0=()=>{offen=null;$('panel').hidden=true;$('panel').className='';$('box').className='';$('box').onclick=null};
const PROLOG=[['prolog1','Bevor es Nebel gab, stand in der Mitte der Welt ein Baum. Wo seine Wurzeln hinreichten, starb nichts.'],['prolog2','Ein Wächter passte auf ihn auf. Er goss die Setzlinge, jeden Morgen, einen nach dem anderen.'],['prolog3','Dann kam der Moder. Niemand weiß, woher. Er kroch in die Wurzeln und fragte nicht.'],['prolog4','In einer Nacht hat ihn jemand aufgehalten. Am Morgen war der Wächter fort, und etwas anderes trug seine Krone.'],['prolog5','Das Licht des Baumes zerfiel in vier Samen. Nebel legte sich über das Land. Und die Toten standen auf, weil ihnen niemand mehr sagte, dass sie tot waren.'],['prolog6','Einer der Setzlinge stand noch. Am Rand eines Dorfes, dreißig Winter lang, und rührte sich nicht.']];

/* ---------- Titel und Spielstände ---------- */
const spielZeit=t=>t<60?'gerade erst begonnen':t<3600?Math.round(t/60)+' Minuten gespielt':(t/3600).toFixed(1).replace('.',',')+' Stunden gespielt';
async function vollbild(){if(matchMedia('(pointer:coarse)').matches)try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}catch(e){}}
function startPlatz(n,s){SPLATZ=n;S=s;tonAn();vollbild();start()}
// sicht: 0 Titelbild, 1 Spielstände, 2 Schwierigkeit für Platz n, 3 Löschen bestätigen, 4 Spielstand einfügen
FENSTER.start=(b,kopf,P,[sicht,n])=>{$('panel').className='voll';b.className='titel s'+(sicht||0);b.append(szenenBild('titel'));const T_=el('div','tinhalt');b.append(T_);
 if(!sicht){T_.append(el('h1','','Moderwald'),el('p','','Tippe, um zu beginnen'));b.onclick=()=>{tonAn();vollbild();panel('start',1)};return}
 const zurueck=knopf('Zurück',()=>panel('start',sicht>1?1:0));zurueck.classList.add('leise');
 if(sicht==1){T_.append(el('h2','','Wähle deinen Spielstand'));const K=el('div','plaetze');for(let i=1;i<4;i++){const a=stand(i),k=el('div','platzk');if(a){const h=hebe(a);k.append(ico('held'+(h.lv>=PLATZ3?3:h.lv>=PLATZ2?2:1),64),el('b','','Level '+h.lv),el('small','',h.leb.fl.ende?'Kapitel 1 geschafft':GEB[Math.min(h.gebiet,5)-1].n),el('small','',spielZeit(h.spiel||0)),el('small','stat',(SCHWER[h.schwer]||SCHWER[1]).n));const w=knopf('Weiterspielen',()=>startPlatz(i,hebe(a)));const l=knopf('Löschen',()=>panel('start',3,i));l.classList.add('leise');k.append(w,l)}else{k.classList.add('frei');k.append(ico('setzling',64),el('b','','Platz '+i),el('small','','Noch leer'));const e=knopf('Einfügen',()=>panel('start',4,i));e.classList.add('leise');k.append(knopf('Neues Spiel',()=>panel('start',2,i)),e)}K.append(k)}T_.append(K,zurueck)}
 if(sicht==2){T_.append(el('h2','','Wie schwer soll es werden?'));const K=el('div','plaetze');SCHWER.forEach((q,i)=>{const k=el('div','platzk');k.append(ico(['blumen1','setzling','schaedel'][i],56),el('b','',q.n),el('small','',q.t),knopf('Los',()=>{const s=neu();s.schwer=i;s.anf=Date.now();tonAn();vollbild();bilderschau(PROLOG,()=>startPlatz(n,s))}));K.append(k)});T_.append(K,el('p','','Du kannst das später im Menü unter „Mehr“ ändern.'),el('p','','Achtung: Im Spiel gibt es Blitze und aufblitzende Treffer. Unter „Mehr“ kannst du sie ausschalten.'),zurueck)}
 if(sicht==3){const a=stand(n);T_.append(el('h2','','Spielstand wirklich löschen?'),el('p','','Level '+(a?a.lv:1)+' auf Platz '+n+'. Das lässt sich nicht rückgängig machen.'),reihe(knopf('Ja, löschen',()=>{ablegen(n,JSON.stringify({weg:1,t:Date.now()}));if(n==1)try{localStorage.removeItem(KEYALT)}catch(e){}SPLATZ=n;wolke('',1);panel('start',1)}),knopf('Nein',()=>panel('start',1))))}
 if(sicht==4){const f=el('textarea','code');f.placeholder='MW1:…';f.setAttribute('aria-label','Kopierter Spielstand');const m=el('p','','Kopiere im anderen Spiel unter „Mehr“ deinen Spielstand und füge ihn hier ein.');T_.append(el('h2','','Spielstand einfügen'),m,f,reihe(knopf('Übernehmen',async()=>{const s=await ausCode(f.value);if(!s)return m.textContent='Das ist kein vollständiger Spielstand. Kopiere ihn bitte noch einmal ganz.';s.t=Date.now();if(!ablegen(n,JSON.stringify(s)))return m.textContent='Der Speicher ist voll. Schaff bitte Platz auf dem Gerät und versuch es noch einmal.';panel('start',1)}),knopf('Zurück',()=>panel('start',1))))}};

/* ---------- Umzug: der Spielstand als Text zum Kopieren ---------- */
const strom=async(d,k)=>new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(k)).arrayBuffer());
// Eingefügter Stand: Unsinniges ablehnen, Zahlen und Listen auf gültige Werte begrenzen
function sauber(s){if(!s||!Number.isInteger(s.lv)||s.lv<1||s.lv>99)return null;if(s.v===1)return s;const n=neu(),obj=o=>!!o&&typeof o=='object'&&!Array.isArray(o);
 for(const k in n){if(s[k]===undefined)continue;if(Array.isArray(n[k])?!Array.isArray(s[k]):obj(n[k])&&!obj(s[k]))return null;if(typeof n[k]=='number'&&!Number.isFinite(s[k]))s[k]=n[k]}
 const z=(o,k,a,b)=>{if(o&&o[k]!==undefined)o[k]=cl(Math.round(+o[k]||0),a,b)};z(s,'gebiet',1,5);z(s,'schwer',0,2);z(s,'bern',0,999999);z(s,'dueng',0,99999);z(s,'wasser',0,20);z(s,'staub',0,99999);z(s,'pkt',0,s.lv+40);for(const o of[s.inv,s.stufe,s.schmied,s.ausr,s.baum])for(const k in o||{})if(typeof o[k]!='object')z(o,k,0,o==s.inv?99999:20);
 for(const k of['hat','kennt','eq'])if(s[k])s[k]=[...new Set(s[k].filter(p=>PF[p]))];if(s.eq)s.eq=s.eq.filter(p=>(s.hat||[]).includes(p)).slice(0,3);if(s.sd)s.sd=[0,1,2,3,4].map(i=>cl(Math.round(+s.sd[i]||0),0,99999));if(s.am)s.am=s.am.filter(a=>a&&AMU[a.k]).slice(0,30);
 if(s.graeber)s.graeber=s.graeber.filter(q=>obj(q)&&Number.isFinite(q.x)&&Number.isFinite(q.y)).map(q=>({...q,bern:cl(+q.bern||0,0,999999),dueng:cl(+q.dueng||0,0,99999),hat:(q.hat||[]).filter(p=>PF[p]),eq:(q.eq||[]).filter(p=>PF[p])}));return s}
async function alsCode(s){const d=await strom(new TextEncoder().encode(s),new CompressionStream('deflate'));let r='';for(let i=0;i<d.length;i+=4096)r+=String.fromCharCode(...d.subarray(i,i+4096));return'MW1:'+btoa(r)}
async function ausCode(c){try{c=c.replace(/\s+/g,'');if(!c.startsWith('MW1:'))return null;return sauber(lese(new TextDecoder().decode(await strom(Uint8Array.from(atob(c.slice(4)),z=>z.charCodeAt(0)),new DecompressionStream('deflate')))))}catch(e){return null}}
FENSTER.umzug=(b,kopf,P)=>{kopf('Spielstand mitnehmen');P('Kopiere diesen Text und füge ihn in der App auf einem leeren Platz ein. Der Stand hier bleibt erhalten.');const f=el('textarea','code');f.readOnly=true;f.setAttribute('aria-label','Dein Spielstand als Text');alsCode(JSON.stringify(packen())).then(c=>f.value=c);b.append(f,reihe(knopf('Kopieren',async()=>{f.select();let ok=false;try{await navigator.clipboard.writeText(f.value);ok=true}catch(e){try{ok=document.execCommand('copy')}catch(e){}}sag(ok?'Kopiert.':'Halte den Text gedrückt und wähle „Kopieren“.',4)})))};

// Zurück-Taste in der App: 1 heißt, das Spiel hat sie verbraucht
function appZurueck(){if(offen=='start'){if($('box').classList.contains('s0'))return 0;panel('start',$('box').classList.contains('s1')?0:1);return 1}if(offen=='tot'||offen=='kapitel')return 1;if(offen=='rede'){$('box')._weiter();return 1}if(offen=='schau'||offen=='abspann'){document.querySelector('.weiterk,.abw').click();return 1}if(offen){zu();return 1}if(laeuft){panel('mehr');return 1}return 0}
