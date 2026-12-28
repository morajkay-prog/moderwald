'use strict';
/* Fähigkeitenbaum. S.baum[id] = Punkte im Knoten. Drei Äste, je eine Entscheidung (oder), oben vier Lichtsamen, die nur Bosse öffnen.
   ast, x/y Platz auf dem Brett, max Punkte, von = Voraussetzung: einer dieser Knoten mit mindestens so vielen Punkten */
const BAUMK={
 ri1:{ast:0,x:85,y:330,max:10,i:'i_rinde',s:'i_kaktus',n:'Dicke Rinde',t:p=>p*10+' % mehr Leben'},
 ri2:{ast:0,x:30,y:256,max:5,s:'setzling',n:'Frisches Harz',t:p=>'Nach 5 Sekunden ohne Treffer heilst du '+zahlK(p*1.4)+' % Leben in der Sekunde',von:['ri1',3]},
 ri3:{ast:0,x:85,y:256,max:5,s:'i_erz',n:'Borkenpanzer',t:p=>p*6+' % weniger Schaden',von:['ri1',3]},
 ri6:{ast:0,x:140,y:256,max:3,s:'i_mond',n:'Tiefe Wurzelblase',t:p=>'Mondwasser heilt '+p*15+' % mehr, und du trägst '+p+(p>1?' Flaschen':' Flasche')+' mehr',von:['ri1',3]},
 ri4:{ast:0,x:55,y:182,max:1,s:'kugelk',n:'Dornenrinde',t:()=>'Wer dich schlägt, nimmt selbst eineinhalb Hiebe Schaden',von:['ri2',3,'ri3',3],oder:'ri5'},
 ri5:{ast:0,x:115,y:182,max:1,s:'heilfrucht',n:'Harzschild',t:()=>'Alle 14 Sekunden fängt eine Schicht Harz einen Treffer ganz ab',von:['ri2',3,'ri3',3],oder:'ri4'},
 ri7:{ast:0,x:85,y:112,max:1,s:'tot2',n:'Zweiter Austrieb',t:()=>'Ein tödlicher Treffer lässt dich mit halbem Leben stehen. Alle 4 Minuten',von:['ri4',1,'ri5',1]},
 wu1:{ast:1,x:240,y:330,max:10,s:'stachel2',n:'Harter Hieb',t:p=>p*12+' % mehr Schaden beim Hieb'},
 wu2:{ast:1,x:185,y:256,max:5,s:'tuft',n:'Flinke Wurzeln',t:p=>'Du läufst '+p*4+' % schneller und schlägst '+p*5+' % schneller',von:['wu1',3]},
 wu3:{ast:1,x:240,y:256,max:5,s:'scherbe',n:'Scharfe Spitze',t:p=>p*6+' % mehr besonders starke Treffer',von:['wu1',3]},
 wu6:{ast:1,x:295,y:256,max:3,s:'i_bambus',n:'Rollhieb',t:p=>'Deine Rolle verletzt Gegner, durch die du rollst: '+p*90+' % eines Hiebs',von:['wu1',3]},
 wu4:{ast:1,x:210,y:182,max:1,s:'stein',n:'Nachbeben',t:()=>'Der dritte Hieb lässt den Boden beben und trifft alle um dich herum mit 130 % eines Hiebs',von:['wu2',3,'wu3',3],oder:'wu5'},
 wu5:{ast:1,x:270,y:182,max:1,s:'i_liane',n:'Wirbelsturm',t:()=>'Der Drehschlag lädt fast doppelt so schnell und trifft 70 % härter',von:['wu2',3,'wu3',3],oder:'wu4'},
 wu7:{ast:1,x:240,y:112,max:1,s:'schaedel',n:'Entwurzeln',t:()=>'Gegner mit weniger als 25 % Leben fallen sofort. Bosse und Streuner mit Namen nicht',von:['wu4',1,'wu5',1]},
 kr1:{ast:2,x:395,y:330,max:10,s:'i_chili',n:'Kräftige Triebe',t:p=>'Alle Pflanzen sind '+p*12+' % stärker'},
 kr2:{ast:2,x:340,y:256,max:5,s:'i_passion',n:'Schneller Saft',t:p=>'Pflanzen sind '+p*8+' % schneller wieder bereit',von:['kr1',3]},
 kr3:{ast:2,x:395,y:256,max:5,s:'i_loewe',n:'Blütenstaub',t:p=>'Nach einer Pflanzenkraft machst du 6 Sekunden lang '+p*10+' % mehr Schaden',von:['kr1',3]},
 kr6:{ast:2,x:450,y:256,max:3,s:'i_sack',n:'Reiche Ernte',t:p=>'Gegner lassen '+p*35+' % öfter Dünger fallen, und deine Pflanzen brauchen '+p*12+' % weniger Dünger',von:['kr1',3]},
 kr4:{ast:2,x:365,y:182,max:1,s:'i_sonne',n:'Doppelblüte',t:()=>'Bei jeder vierten Pflanzenkraft ist die Pflanze sofort wieder bereit',von:['kr2',3,'kr3',3],oder:'kr5'},
 kr5:{ast:2,x:425,y:182,max:1,s:'i_kraut',n:'Lebenssaft',t:()=>'Jede Pflanzenkraft heilt dich um 16 % deines Lebens',von:['kr2',3,'kr3',3],oder:'kr4'},
 kr7:{ast:2,x:395,y:112,max:1,s:'lichtblume',n:'Urkraft',t:()=>'Jeder besiegte Gegner lädt alle Pflanzen um 3 Sekunden auf',von:['kr4',1,'kr5',1]},
 li0:{licht:0,x:60,y:36,max:3,s:'i_falle',n:'Samen des Bischofs',t:p=>lichtT('im Dschungel',p)},
 li1:{licht:1,x:180,y:36,max:3,s:'i_passion',n:'Samen der Königin',t:p=>lichtT('im Nebelmoor',p)},
 li2:{licht:2,x:300,y:36,max:3,s:'i_loewe',n:'Samen des Krötenkönigs',t:p=>lichtT('in der Dornenwüste',p)},
 li3:{licht:3,x:420,y:36,max:3,s:'i_sonne',n:'Samen des Pharaos',t:p=>lichtT('am Urbaum',p)},
 ring:{x:240,y:402,max:40,s:'baum2',n:'Jahresring',t:p=>p*2+' % mehr Leben, Schaden und Pflanzenkraft',ab:20}};
const zahlK=n=>(''+Math.round(n*10)/10).replace('.',','),lichtT=(o,p)=>p*12+' % mehr Schaden und '+p*8+' % weniger erlittener Schaden '+o;
const B=id=>S.baum[id]||0,baumSumme=()=>Object.values(S.baum).reduce((a,b)=>a+b,0),ringK=()=>1+B('ring')*.02;
const lichtHier=()=>{const z=Z=='welt'?H?gebiet(H.x,H.y):0:DG?dgZ():0;return z>0?B('li'+(z-1)):0};
// Warum geht es noch nicht? Leerer Text heißt: man kann hier einen Punkt setzen
function baumNein(id){const q=BAUMK[id];if(B(id)>=q.max)return'Ganz ausgewachsen.';if(q.oder&&B(q.oder))return'Du hast dich für „'+BAUMK[q.oder].n+'“ entschieden. Beim Neuverteilen kannst du wechseln.';if(q.licht!==undefined&&!S.dst[q.licht])return'Diesen Zweig öffnet erst: '+GT[DU[q.licht].boss].n+'.';if(q.ab&&baumSumme()<q.ab)return'Wächst, sobald '+q.ab+' Punkte im Baum stecken.';if(q.von){let ok=false,t=[];for(let i=0;i<q.von.length;i+=2){if(B(q.von[i])>=q.von[i+1])ok=true;t.push(q.von[i+1]>1?q.von[i+1]+' Punkte in „'+BAUMK[q.von[i]].n+'“':'„'+BAUMK[q.von[i]].n+'“')}if(!ok)return'Braucht '+t.join(' oder ')+'.'}return S.pkt<1?'Du hast keinen Punkt frei. Mit jedem Level kommt einer dazu.':''}
const baumZu=id=>{const q=BAUMK[id];if(q.licht!==undefined)return!S.dst[q.licht];if(q.ab)return baumSumme()<q.ab;if(!q.von)return false;for(let i=0;i<q.von.length;i+=2)if(B(q.von[i])>=q.von[i+1])return false;return true};
/* Punkte aus dem alten Menü (Rinde, Wurzeln, Krone) kommen frei zurück und lassen sich im Baum neu setzen */
function baumHebe(s){if(s.baum)return s;const k=s.skill||{},n=(k.rinde|0)+(k.wurzeln|0)+(k.krone|0);s.baum={};s.pkt=(s.pkt|0)+n;s.baumNeu=n;s.skill={rinde:0,wurzeln:0,krone:0};return s}
const umKosten=()=>Math.round(20+S.lv*4);

/* ---------- Bild: ein kleiner Pixelbaum hinter den Knoten ---------- */
function baumBild(){const c=el('canvas'),W=120,Hh=110,x=c.getContext('2d');c.width=W;c.height=Hh;c.className='baumb';const r=zufall(5),P=(X,Y,w,h,f)=>{x.fillStyle=f;x.fillRect(Math.round(X),Math.round(Y),w,h)};
 const ast=(a,b,d,an)=>{const n=Math.ceil(hyp(b[0]-a[0],b[1]-a[1]));for(let i=0;i<=n;i++){const k=i/n,X=lerp(a[0],b[0],k)+Math.sin(k*7+a[0])*.7,Y=lerp(a[1],b[1],k),w=Math.max(1,Math.round(d*(1-k*.3)));P(X-w/2-1,Y,w+2,1,'#0e130d');P(X-w/2,Y,w,1,an?'#7a5430':'#43382c');P(X-w/2,Y,Math.max(1,w>>2),1,an?'#a87844':'#574a3a');if(an&&w>1)P(X+w/2-1,Y,1,1,i%5<3?'#a8e04c':'#5a8a2c')}};
 const pt=id=>[BAUMK[id].x/4,BAUMK[id].y/4],laub=(X,Y,n,f)=>{for(let i=0;i<n;i++){const a=r()*TAU,d=Math.sqrt(r()),w=1+(r()*3|0);P(X+Math.cos(a)*d*17,Y+Math.sin(a)*d*7,w,Math.max(1,w-1),f[r()*f.length|0])}};
 // Laub im Hintergrund: je mehr Punkte ein Ast hat, desto grüner
 for(const[a,X]of[[0,21],[1,60],[2,99]]){const n=Object.keys(BAUMK).filter(k=>BAUMK[k].ast==a).reduce((s,k)=>s+B(k),0),g=n>12?['#2f5a24','#3f7a2c','#58963a','#24441e']:n>0?['#24401f','#2f5426','#3a6a2c']:['#20291f','#283326'];laub(X,30,150,g);laub(X,45,110,g);laub(X-9,62,50,g);laub(X+9,62,50,g)}
 const st=[60,109];P(50,107,20,3,'#0e130d');for(const s of[-1,1])ast([60,107],[60+s*22,109],4,1);ast(st,pt('ring'),13,1);ast(pt('ring'),pt('wu1'),10,1);ast([60,98],pt('ri1'),7,1);ast([60,98],pt('kr1'),7,1);
 for(const id in BAUMK){const q=BAUMK[id];if(q.von)for(let i=0;i<q.von.length;i+=2)ast(pt(q.von[i]),pt(id),i||q.oder?2:3,B(q.von[i])>=q.von[i+1]&&!(q.oder&&B(q.oder)))}
 ast(pt('ri7'),pt('li0'),2,S.dst[0]);ast(pt('wu7'),pt('li1'),2,S.dst[1]);ast(pt('wu7'),pt('li2'),2,S.dst[2]);ast(pt('kr7'),pt('li3'),2,S.dst[3]);return c}
let baumW='';
function baumFenster(b){if(S.baumNeu){b.append(el('p','stat',S.baumNeu+' Punkte aus dem alten Menü sind wieder frei. Setz sie im Baum neu.'))}if(!baumW||!BAUMK[baumW])baumW=['ri1','wu1','kr1'].find(k=>!B(k))||'wu1';const w=el('div','baum'),br=el('div','brettb'),rr=el('div','brettr'),d=el('div','infob');rr.append(br);br.append(baumBild());
 for(const[t,x]of[['Rinde',85],['Wurzeln',292],['Krone',395]]){const e=el('span','ast',t);e.style.left=x+'px';br.append(e)}
 for(const id in BAUMK){const q=BAUMK[id],p=B(id),z=baumZu(id)||q.oder&&B(q.oder),k=knopf('',()=>{baumW=id;panel('staerken')});k.className='knot'+(z?' zu':p?' an':'')+(p>=q.max?' voll':'')+(id==baumW?' wahl':'')+(!baumNein(id)?' geht':'')+(q.licht!==undefined?' licht':'');k.style.left=q.x+'px';k.style.top=q.y+'px';k.append(ico(q.s,28));k.setAttribute('aria-label',q.n+', '+p+' von '+q.max);if(q.max>1&&!z)k.append(el('b','',q.ab?''+p:p+'/'+q.max));br.append(k);if(q.oder&&id<q.oder){const o=el('span','oder','oder');o.style.left=(q.x+BAUMK[q.oder].x)/2+'px';o.style.top=q.y+'px';br.append(o)}}
 const q=BAUMK[baumW],p=B(baumW),nein=baumNein(baumW);d.append(el('p','frei','Freie Punkte: '+S.pkt),el('h2','',q.n+(q.max>1&&!q.ab?' '+p+'/'+q.max:'')));if(p)d.append(el('p','stat','Jetzt: '+q.t(p)));if(p<q.max)d.append(el('p','',(p?'Danach: ':'')+q.t(p+1)));if(nein)d.append(el('p','nein',nein));
 d.append(knopf(p&&q.max>1?'Verstärken':'Freischalten',()=>{if(baumNein(baumW))return;const alt=hpMax();S.pkt--;S.baum[baumW]=B(baumW)+1;S.baumNeu=0;H.hp+=Math.max(0,hpMax()-alt);T.lvl();sichern();panel('staerken')},!!nein));
 if(baumSumme()){const n=umKosten(),k=knopf('Alles neu verteilen ('+n+' Bernstein)',()=>{if(k._ja){S.bern-=n;S.pkt+=baumSumme();S.baum={};H.hp=Math.min(H.hp,hpMax());T.pflanze();sichern();return panel('staerken')}k._ja=1;k.textContent='Wirklich? Noch einmal tippen'},S.bern<n);k.classList.add('leise');d.append(k)}
 w.append(rr,d);b.append(w);kraftListe(b)}

/* ---------- Wirkungen, die mehr als eine Zahl ändern ---------- */
function baumSchritt(dt){H.ruheT=(H.ruheT||0)+dt;H.harz=Math.max(0,(H.harz||0)-dt);H.staubT=Math.max(0,(H.staubT||0)-dt);if(B('ri2')&&H.ruheT>5&&H.hp>0)heil(hpMax()*.014*B('ri2')*dt);if(H.hp>0&&hatB('bad'))heil(hpMax()*.006*dt);
 if(H.rolle>0&&B('wu6')){H.rollT=H.rollT||new Set;for(const e of gegner.slice())if(!H.rollT.has(e)&&hyp(e.x-H.x,e.y-H.y)<34+e.r){H.rollT.add(e);treffe(e,hieb()*.9*B('wu6'),H.x,H.y)}}else if(H.rollT)H.rollT=null}
const pflanzeWirkt=p=>{H.staubT=6;amuPflanze();if(B('kr5'))heil(hpMax()*.16);if(B('kr4')&&(H.blN=(H.blN||0)+1)%4==0){H.cd[p]=.5;zahl(H.x,H.y-120,'Doppelblüte','#ffb0e0')}};
function nachbeben(){const r=165;wackel=Math.max(wackel,.22);fx.push({a:'ring',x:H.x,y:H.y-10,t:0,d:.4,c:'#d8b060'},{a:'krater',x:H.x,y:H.y,t:0,d:.5,g:2});for(const e of gegner.slice())if(hyp(e.x-H.x,(e.y-H.y)*1.2)-e.r<r)treffe(e,hieb()*1.3,H.x,H.y);froschHieb(H.x,H.y,r)}

/* ---------- Schwierigkeit ----------
   Der Anfang bleibt leicht. Im Flüsterwald wachsen die Gegner mit deinem Level mit. Ab dem Dschungel haben sie feste Werte (GF, DGK in daten.js): Wer Level überspringt, merkt es.
   Spanne im Flüsterwald:
   ab = Level, ab dem es losgeht, bis = danach wird man wieder stärker als das Gebiet. */
const SPANNE=[[3,15],[12,26],[21,36],[30,46],[39,60]];
const drall=z=>{const[a,b]=SPANNE[z]||SPANNE[0];return cl(S.lv,a,b)-a};
const MITHP=[.11,0,0,0,0],MITD=[.055,0,0,0,0];
// Tempo der Angriffe: höhere Level lassen weniger Pause, spätere Gebiete auch
const hast=()=>{const z=Z=='welt'?Math.max(0,gebiet(H.x,H.y)):dgZ();return Math.max(.62,1-(z?.1:drall(0)*.014)-z*.045)};
/* Anführer und Streuner mit Namen haben je Gebiet eine eigene Art. Das ist die neue Aufgabe jedes Gebiets. */
const ANFART=[{n:'Rindenpanzer',c:'#c89058',t:'Der Anführer trägt einen Panzer aus Rinde. Drehschlag, dritter Hieb und Pflanzen brechen ihn.'},{n:'Giftblut',c:'#a8e040',t:'Der Anführer hat Gift im Blut. Geh weg, sobald er fällt.'},{n:'Nebelhaut',c:'#80d8d0',t:'Der Nebel heilt diesen Anführer. Lass ihm keine Pause, sonst wächst alles nach.'},{n:'Glutspur',c:'#ff9040',t:'Der Boden brennt, wo dieser Anführer läuft. Bleib nicht in seiner Spur stehen.'},{n:'Schattensprung',c:'#b070f0',t:'Dieser Anführer verschwindet und taucht hinter dir auf. Dreh dich um!'}];
function artGeben(e,z){if(S.lv<4||e.d.boss)return;e.art=z;if(z==0||z>1&&e.mini){e.rind=e.rmx=e.mx*.28}}
function artSchritt(e,dt){const z=e.art;if(z===undefined||e.z=='ruhe'||e.z=='heim')return;if(!S.leb.fl['art'+z]&&hyp(e.x-H.x,e.y-H.y)<340){S.leb.fl['art'+z]=1;sag(ANFART[z].t,6)}
 e.hitT=(e.hitT||0)+dt;if(z==2&&e.hitT>2.2&&e.hp<e.mx){e.hp=Math.min(e.mx,e.hp+e.mx*.035*dt);if(rnd()<dt*8)funke(e.x+rnd(-24,24),e.y-rnd(60),'#80f0d0')}
 if(z==3&&(e.spT=(e.spT||1)-dt)<0){e.spT=1.1;flaechen.push({pfuetze:1,glut:1,x:e.x,y:e.y,r:44,t:0,d:4.5,dmg:e.dmg*.3})}
 if(z==4&&e.hp<e.mx*(1-.25*((e.blink||0)+1))&&e.z=='jagd'){e.blink=(e.blink||0)+1;const x=H.x-H.dx*70,y=H.y-H.dy*60;if(Z=='welt'?!inDorf(x,y,40):dgOk(x,y)){for(let i=0;i<10;i++)funke(e.x+rnd(-16,16),e.y-rnd(60),'#c890ff');e.x=x;e.y=y;schieben(e,14);e.auf=1;e.zt=.35;piep(240,.25,'sine',.1,400)}}}
function rindeTrifft(e,s,stark){if(!(e.rind>0))return s;e.rind-=stark?s*1.5:s*.55;if(e.rind<=0){e.rind=0;e.starr=1.5;zahl(e.x,e.y-100*e.gr,'Rinde gebrochen!','#ffd070',1.1);rausch(.3,.22,900);wackel=Math.max(wackel,.2);for(let i=0;i<14;i++)fx.push({a:'teil',x:e.x,y:e.y-30,vx:rnd(-220,220),vy:rnd(-260,-60),t:0,d:.6,c:['#7a5430','#a87844','#4a3420'][i%3]});return s}return s*(stark?.55:.3)}
function artTot(e){if(e.art==1){flaechen.push({pfuetze:1,x:e.x,y:e.y,r:92,t:0,d:6,dmg:e.dmg*.35});fx.push({a:'bumm',x:e.x,y:e.y,t:0,d:.4,gift:1})}
 if(e.gr==1.25&&e.lager){let n=0;for(const o of gegner)if(o!=e&&o.lager==e.lager&&o.d.schwach){o.angst=5;n++}if(n)zahl(e.x,e.y-130,'Die Kleinen fliehen!','#c8f060');furchtMerken(e,n)}}
/* Pflanzen sind dort am stärksten, wo sie wachsen */
const HEIMAT={};for(const p of POI)if(p.p)HEIMAT[p.p]=p.z;BOSSPFL.forEach((p,z)=>HEIMAT[p]=z+1);
const heimK=p=>HEIMAT[p]>0&&H&&HEIMAT[p]==(Z=='welt'?gebiet(H.x,H.y):dgZ())?1.3:1;
/* Flüche für Dungeons: freiwillig schwerer, dafür mehr Beute */
const FLUCH={zorn:['Fluch des Zorns','Gegner machen 40 % mehr Schaden.'],eile:['Fluch der Eile','Gegner greifen viel schneller an.'],durst:['Fluch des Durstes','Mondwasser heilt nur halb so viel.']};
let fluchN=[];const fluchAn=k=>!!DG&&fluchN.includes(k),fluchLohn=()=>1+.4*(DG?fluchN.length:0);
const HEIMN=['','im Dschungel','im Nebelmoor','in der Dornenwüste','am Urbaum'],wachsK=()=>(1-.12*B('kr6'))*(hatD('kanne')?.75:1);
