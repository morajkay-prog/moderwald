'use strict';
/* Hinter dem Eis: Kampagne nach dem Ende. Ein Platz am Tor (Hub), vier Stufen mit je fünf Kämpfen und einem Boss, danach der Moder.
   Läuft als Dungeon 5 mit DG.ew. Gespeichert in S.leb.fl.ew:
   off Tür geöffnet, st geschaffte Stufen (0 bis 4), cp letztes Feuer {s Stufe, g Grad, k Kampf, kr Eiskräfte}, sieg Moder tot,
   w[g] geschaffte Stufen je Prüfung als Bits, n Siege ohne mystische Beute, tod Tode am selben Kampf
   Bilder und Bewegungen: ewbild.js, b/eiswelt.webp, anim-*.webp. Geschichte, Fenster und Beute: ewsage.js */
const ewF=()=>S.leb.fl.ew||(S.leb.fl.ew={off:0,st:0,cp:null,sieg:0,w:[0,0,0],n:0,tod:0}),ewSieg=()=>!!(S&&S.leb&&S.leb.fl.ew&&S.leb.fl.ew.sieg),ewLaeuft=()=>!!(DG&&DG.ew&&EW);
let EW=null,EWN=null,ewDa=0;
const EWFIG=new Set(['splitterskelett','frostwolf','reifspinne','eisegel','glasgolem','modertraeger','eisweberin','e-bischof','e-koenigin','e-kroete','e-pharao','e-moder','held4']);
function ewLaden(){return laden('ew','b/eiswelt.webp').then(()=>{Object.assign(ATLAS,EWATLAS);ATLAS.ewbluete=ATLAS.ew_riesenblume;ATLAS.ewtropf=ATLAS.ewtropfen;ewDa=1;if(H&&ewSieg())kopfNeu()}).catch(()=>{})}ewLaden();
{const alt=animHol;animHol=n=>{if(!EWFIG.has(n))return alt(n);if(ABL[n])return;ABL[n]=1;const i=new Image;i.onload=async()=>{try{if(i.decode)await i.decode()}catch(e){}if(g.vorab)g.vorab(i);AB[n]=i};i.onerror=()=>{setTimeout(()=>{ABL[n]=0},3000)};i.src='anim-'+n+'.webp'}}

/* ---------- Werte ---------- */
// Leben und Schaden je Stufe (die fünfte Zahl gilt für den Moder), dazu je Prüfung nach dem Sieg
const EWST={hp:[1.9,2.2,2.5,2.7,2.6],bo:[2.3,1.35,1.7,1.35,1.3],d:[2.2,2.4,2.5,2.45,2],bd:[1.4,1.3,1.35,1.2,1]},EWGR={hp:[1,1.55,2.2],d:[1,1.4,2.05]};
const ewStark=()=>({hp:EWST.hp[EW.s]*EWGR.hp[EW.g],d:EWST.d[EW.s]*EWGR.d[EW.g]});
Object.assign(GT,{
 splitterskelett:{n:'Splitterskelett',hp:40,dmg:9,spd:112,xp:14,r:17,g:4},
 frostwolf:{n:'Frostwolf',hp:62,dmg:12,spd:165,xp:20,r:20,g:4},
 reifspinne:{n:'Reifspinne',hp:44,dmg:11,spd:165,xp:18,r:20,g:4},
 eisegel:{n:'Eisegel',hp:62,dmg:13,spd:118,xp:20,r:21,g:4},
 glasgolem:{n:'Glasgolem',hp:100,dmg:17,spd:54,xp:26,r:22,g:4},
 modertraeger:{n:'Moderträger',hp:110,dmg:14,spd:74,xp:30,r:22,g:4},
 eisweberin:{n:'Eisweberin',hp:52,dmg:12,spd:82,xp:22,r:17,g:4},
 ewbluete:{n:'Gefrorene Blüte',hp:62,dmg:1,spd:0,xp:1,r:24,g:4,schwach:1},
 ewtropf:{n:'Der letzte Tropfen',hp:400,dmg:8,spd:210,xp:1,r:20,g:4},
 'e-bischof':{n:'Der befallene Dornenbischof',hp:1750,dmg:17,spd:66,art:'boss',xp:320,r:46,boss:1,ew:'bischof',akt:[0,1,3,2],akt2:[6,9],ruf:'splitterskelett',g:4},
 'e-koenigin':{n:'Die befallene Blutkönigin',hp:1800,dmg:17,spd:58,art:'boss',xp:340,r:48,boss:1,ew:'koenigin',akt:[0,3,1,2],akt2:[10,9],ruf:'reifspinne',g:4},
 'e-kroete':{n:'Der befallene Krötenkönig',hp:1950,dmg:17,spd:64,art:'boss',xp:360,r:54,boss:1,ew:'kroete',akt:[4,4,2,7],akt2:[7,10],ruf:'eisegel',g:4},
 'e-pharao':{n:'Der befallene Kaktuspharao',hp:1950,dmg:17,spd:70,art:'boss',xp:380,r:46,boss:1,ew:'pharao',akt:[3,5,1,0],akt2:[8,9],ruf:'schakal',g:4},
 'e-moder':{n:'Der Moder',hp:3000,dmg:18,spd:68,art:'boss',xp:600,r:56,boss:1,ew:'moder',akt:[0,1,2,3],akt2:[6,9,10],ruf:'schattling',g:4}});
// Namen der Bosse, wenn sie nach dem Sieg wieder frei vom Moder sind
const EWFREI={'e-bischof':['Der Dornenbischof','bischof'],'e-koenigin':['Die Blutkönigin','koenigin'],'e-kroete':['Der Krötenkönig','kroete'],'e-pharao':['Der Kaktuspharao','pharao']};
const EWWARM={splitterskelett:'skelett',frostwolf:'wolf',reifspinne:'spinne',eisegel:'egel',glasgolem:'golem',modertraeger:'stumpf',eisweberin:'hexe',ewbluete:'riesenblume','e-bischof':'bischof','e-koenigin':'koenigin','e-kroete':'kroete','e-pharao':'pharao'};
for(const k in EWFREI){const[n,f]=EWFREI[k];GT[k+'-frei']={...GT[k],n}}
Object.assign(ROLLE,{
 splitterskelett:{r:'Zerspringt',weg:'drauf',an:['doppel']},
 frostwolf:{r:'Anstürmer',weg:'kreis',an:['ewsturm']},
 reifspinne:{r:'Friert fest',weg:'kreis',an:['ewreif','satz']},
 eisegel:{r:'Taucher',weg:'drauf',an:['ewtauch','hieb']},
 glasgolem:{r:'Zerspringt',weg:'drauf',an:['fels','beben']},
 modertraeger:{r:'Wirt',weg:'drauf',an:['ewstoss','hieb']},
 eisweberin:{r:'Beschützerin',weg:'hinten',an:['ewweben','wurzeln']}});
Object.assign(ANG,{
 ewsturm:{...ANG.sturm,start:e=>linieF(e,Math.atan2(e.ay,e.ax),320,26*e.gr,.62,{nur:1})},
 ewreif:{von:110,bis:340,wind:.5,pause:4,start:()=>{},los:e=>{const w=Math.atan2(H.y-e.y,H.x-e.x);for(const s of e.gr>1.3?[-.22,0,.22]:[0])wirf(e,w+s,340,{s:'glut',netz:1,festn:1,dmg:e.dmg*.4});piep(700,.12,'sine',.05,-400);ruhe(e,.7)}},
 ewtauch:{...ANG.tauch,pause:2.6},
 ewstoss:{bis:120,wind:.7,pause:3,start:e=>linieF(e,Math.atan2(e.ay,e.ax),190*Math.min(1.5,e.gr),30*e.gr,.7),los:e=>{e.kx=e.ax*420;e.ky=e.ay*420;e.hau=.3;ruhe(e,1.3)}},
 ewweben:{bis:460,wind:1.1,pause:4.5,wenn:e=>!!ewOhne(e),start:e=>{e.hz1=ewOhne(e);if(e.hz1)fx.push({a:'blitz',x:e.x,y:e.y-34,X:e.hz1.x,Y:e.hz1.y-34,t:0,d:.9})},los:e=>{const o=e.hz1;if(o&&o.hp>0){o.huelle=4;piep(900,.3,'sine',.06,400);for(let i=0;i<8;i++)funke(o.x+rnd(-20,20),o.y-rnd(60),EW&&EW.g?'#c8f060':'#c8f0ff')}ruhe(e,1.2)}}});
BEW.eisegel={ewtauch:'auftauchen',hieb:'laufen'};BEW.frostwolf={ewsturm:'ansturm'};BEW.reifspinne={ewreif:'netzschuss',satz:'laufen'};BEW.glasgolem={fels:'felswurf',beben:'felswurf'};BEW.modertraeger={ewstoss:'stoss',hieb:'stoss'};BEW.eisweberin={ewweben:'weben',wurzeln:'weben'};BEW.splitterskelett={doppel:'doppelhieb'};
BOSSBEW['e-bischof']=['stabschlag','beschwoeren','beschwoeren','stabschlag',,,'stabschlag',,,'beschwoeren',,'stabschlag'];
BOSSBEW['e-koenigin']=['rankenhieb','rankenhieb','bluete','rankenhieb',,,,,,'bluete','bluete','rankenhieb'];
BOSSBEW['e-kroete']=[,'verschlingen','verschlingen',,'sprung',,,'verschlingen',,'verschlingen','verschlingen','verschlingen'];
BOSSBEW['e-pharao']=['beschwoeren','beschwoeren','beschwoeren','beschwoeren',,'strahl',,,'laufen','strahl',,'strahl'];
BOSSBEW['e-moder']=['peitschen','peitschen','schleimwurf','peitschen','peitschen','schleimwurf','peitschen','peitschen','peitschen','schleimwurf','schleimwurf','schleimwurf'];
const ewOhne=e=>{let b=null,m=460;for(const o of gegner){if(o==e||o.huelle>0||o.hp<=0||o.t=='eisweberin'||o.t=='ewbluete')continue;const d=hyp(o.x-e.x,o.y-e.y);if(d<m){m=d;b=o}}return b};

/* ---------- Stufen und Kämpfe ----------
   w = Wellen [[Gegner, Anzahl, Zusätze], …]; rest = nächste Welle kommt, wenn nur noch so viele übrig sind; takt = spätestens nach so vielen Sekunden */
const EWL=[
 {n:'Die erfrorene Kapelle',warm:'Die moosige Kapelle',k:'kapelle',amb:[122,142,196],li:'blau',boss:'e-bischof',bild:'boss1',warmb:'kapelle',am:'ewb',my:'chilin'},
 {n:'Der erstarrte Dschungel',warm:'Der erwachte Dschungel',k:'tempel',o:1,amb:[122,158,186],li:'blau',boss:'e-koenigin',bild:'boss2',warmb:'dschungel',am:'ewk',my:'blutf'},
 {n:'Das zugefrorene Moor',warm:'Das lebendige Moor',k:'festung',o:1,amb:[112,152,176],li:'tuerkis',boss:'e-kroete',bild:'boss3',warmb:'moor',am:'ewr',my:'tief'},
 {n:'Die gläserne Wüste',warm:'Die blühende Wüste',k:'grab',amb:[140,136,186],li:'lila',boss:'e-pharao',bild:'boss4',warmb:'wueste',am:'ewp',my:'sonnes'},
 {n:'Der Moder',k:'urbaum',o:1,amb:[116,98,164],li:'lila',boss:'e-moder',bild:'moder1'}];
const EWK=[[
 {n:'Die Bänke stehen auf',t:'Jedes Skelett zerbricht in zwei kleine',w:[[['splitterskelett',4]],[['splitterskelett',5]],[['splitterskelett',5],['kerze',2]]]},
 {n:'Die Weberin',t:'Sie hüllt andere in Eis. Hol sie dir zuerst',w:[[['eisweberin',1],['splitterskelett',4]],[['eisweberin',2],['moench',2],['splitterskelett',4]]]},
 {n:'Das letzte Licht',t:'Beschütze die Feuerschale 45 Sekunden lang',licht:1,zeit:45},
 {n:'Das Rudel',t:'Lass sie gegen die Wand rennen',w:[[['frostwolf',4]],[['frostwolf',6]]]},
 {n:'Der erste Träger',t:'Stirbt er, springt der Moder in den nächsten',w:[[['modertraeger',1,{hpx:1.5}],['gloeckner',2],['splitterskelett',4]],[['modertraeger',1,{hpx:1.5}],['kerze',2],['splitterskelett',3]]]}],[
 {n:'Weiße Netze',t:'Ihr Reif friert dich am Boden fest',w:[[['reifspinne',4]],[['reifspinne',6]]]},
 {n:'Unter dem Schnee',t:'Achte auf die Bewegung im Boden',w:[[['schlange',4]],[['schlange',5],['reifspinne',2]]]},
 {n:'Der Schwarm',t:'Halte 60 Sekunden durch',schwarm:'moderkaefer',zeit:60},
 {n:'Zwei Wächter',t:'Der dritte Hieb bricht ihren Schild',w:[[['steinw',2,{gr:1.35,hpx:1.7}],['eisweberin',2]]]},
 {n:'Zwei Träger',t:'Der Moder springt immer weiter',w:[[['modertraeger',2,{hpx:1.4}],['reifspinne',3],['schlange',2]]]}],[
 {n:'Schatten im Eis',t:'Sie schwimmen unter dir',w:[[['eisegel',4]],[['eisegel',6]]]},
 {n:'Hexennacht',t:'Jede Hexe ruft neue Lichter',w:[[['hexe',2],['eisegel',2]],[['hexe',3],['irrlicht',3]]]},
 {n:'Das Eis bricht',t:'Mit jeder Welle wird der Boden kleiner',bricht:1,w:[[['eisegel',3]],[['splitterskelett',4]],[['frostwolf',3]],[['reifspinne',3],['eisegel',1]]]},
 {n:'Kettenreaktion',t:'Eine platzt, und die nächste platzt mit',kette:1,w:[[['leiche',6]],[['leiche',8]]]},
 {n:'Die Mutter der Egel',t:'Sie gebiert immer neue',mutter:1,w:[[['eisegel',1,{gr:2.3,hpx:13,mama:1,name:'Die Mutter der Egel'}]]]}],[
 {n:'Glas',t:'Jeder Golem zerspringt in drei',w:[[['glasgolem',2]],[['glasgolem',3]]]},
 {n:'Mauer aus Speeren',t:'Brich durch und hol dir die Weberinnen',w:[[['schakal',4],['eisweberin',1]],[['schakal',5],['eisweberin',2]]]},
 {n:'Alle vier Welten',t:'Vier Wellen ohne Pause',rest:2,takt:16,w:[[['splitterskelett',4]],[['reifspinne',3],['schlange',1]],[['eisegel',3],['hexe',1]],[['glasgolem',1],['schakal',3]]]},
 {n:'Fünf Träger',t:'Halte sie getrennt, sonst wachsen sie zusammen',traeger:1,w:[[['modertraeger',5,{hpx:1.1}]]]},
 {n:'Die letzten beiden',t:'Sie jagen zu zweit',w:[[['glasgolem',1,{gr:2,hpx:6,name:'Der Glasberg'}],['frostwolf',1,{gr:1.9,hpx:6,name:'Der Winter'}]]]}]];

/* ---------- Räume ---------- */
const EWPROP=[['bank','saeule1','grab1','kopfstein','licht','saeule2','bank','gedenk','altar','busch3'],['steinkopf','riesenblume','lw_heliko','lw_monstera','farn','lw_banane','lw_kapok','riesenblume','farn'],['moor1','tot1','lw_schilf','moor2','grab2','lw_schilf','lw_weide','tot2'],['obelisk','palme','lw_kugelkaktus','walrippe2','saeule2','lw_joshua','obelisk0','lw_gerippe'],['saeulenk','tot1','steinkopf','obelisk','moor2','riesenblume','sarkophag','saeule1']];
const EWGRUEN=['lw_farn','lw_klee','lw_glocken','lw_margerite','lw_bromelie','lw_dotter','farn','blumen1','blumen2','lichtblume'];
const EWMASS=[{w:1560,h:1260,r:[170,250,1390,1090]},{w:1620,h:1300,r:[170,240,1450,1130]},{w:1620,h:1300,r:[170,240,1450,1130]},{w:1600,h:1260,r:[170,250,1430,1090]},{w:1680,h:1340,r:[170,240,1510,1170]}],EWTOR={w:1420,h:1180,r:[190,300,1230,1010]};
{const alt=baueDungeon;baueDungeon=(z,st)=>{if(z!=5||!EWN){EW=null;return alt(z,st)}const N=EWN;EWN=null;return ewBauen(N)}}
{const alt=dgFuellen;dgFuellen=()=>{if(DG&&DG.ew)return ewFuellen();alt()}}
{const alt=dgSpawn;dgSpawn=(t,x,y,o)=>DG&&DG.ew?ewG(t,x,y,o):alt(t,x,y,o)}
{const alt=dgZiel;dgZiel=()=>DG&&DG.ew?ewZiel():alt()}
{const alt=dgSchritt;dgSchritt=dt=>DG&&DG.ew?ewSchritt(dt):alt(dt)}
{const alt=dgBodenMalen;dgBodenMalen=()=>{alt();if(DG.ew)ewBoden()}}
// kennung merkt sich, ob Bodenkacheln eisig oder grün gefärbt werden
{const alt=kachelRein;kachelRein=(k,d)=>{if(DG&&DG.ew&&d&&+k.split('/')[0]===KNR)ewTon(d,DG.ew.warm,DG.ew.tor?.66:DG.ew.dkl);alt(k,d)}}
function ewTon(a,warm,m=1){for(let i=0;i<a.length;i+=4){const r=a[i],q=a[i+1],b=a[i+2];if(r+q+b<40)continue;const l=(r*3+q*5+b)/9;if(warm){const gr=q>r*1.12&&q>b;a[i]=gr?r*1.2:r*.62+l*.34+8;a[i+1]=gr?q*1.35:q*.62+l*.5+10;a[i+2]=gr?b*.9:b*.6+l*.2+4}else{const gr=q>r*1.12&&q>b;if(gr){a[i]=150+l*.5;a[i+1]=178+l*.5;a[i+2]=200+l*.5}else{a[i]=r*.34+l*.52+6;a[i+1]=q*.34+l*.72+16;a[i+2]=Math.min(255,b*.34+l*.98+34)}if(m<1){a[i]*=m*.94;a[i+1]*=m;a[i+2]*=Math.min(1,m*1.12)}}}}
function ewBauen(N){const tor=N.art!='stufe',s=N.s||0,L=EWL[s],M=tor?EWTOR:EWMASS[s],warm=tor?ewSieg():N.g>0,[a,b,c,d]=M.r,oval=tor?0:L.o||0,o=new Ort(M.w,M.h),mx=(a+c)/2,my=(b+d)/2,r=zufall(500+s*17+(tor?9:0));
 const R={id:'arena',n:'',x0:a,x1:c,y0:b,y1:d,o:oval},leer={id:'x',n:'',x0:0,x1:0,y0:0,y1:0};
 const D=DG={z:5,stufe:1,ew:{warm,tor,dkl:tor?1:[1,.7,.78,1,1][s]},B:{w:M.w,h:M.h,dinge:[],ziele:[],gegner:[],brunnen:[mx,my],vor:[mx,d-90],start:[mx,d-90],tipp:''},o,X:x=>x,sp:false,lauf:[{x0:a+22,x1:c-22,y0:b+16,y1:d-10,o:oval}],raum:[[a/2,b/2,(c-a)/2,(d-b)/2,tor||s==0||s==3?1:0,mx/2,oval,'']],fallen:[],tore:[{id:'boss',auf:1,x:-999,y:-999}],wasser:[],an:{},dinge:[],R:{arena:R,see:leer,boss:s==2&&!tor&&!warm?R:leer},gesehen:{arena:1},welle:0,ver:0,amb:warm?[196,206,168]:tor?[124,146,190]:L.amb,sand:[],boss:R,gang:[],start:[mx,d-90],vor:[mx,d-90]};
 BW_raum={k:tor?'festung':L.k,r:D.raum,sd:60+s};
 EW={art:N.art,s,g:N.g||0,k:N.k||0,kr:{...N.kr},t:0,warte:0,f:null,wahlen:N.wahlen||0,rT:0,zT:3,tag:0};
 const P=(n,x,y,fest=1)=>{const q=warm?n:'ew_'+n;if(!ATLAS[q])return;o.D(q,x,y);const p=ATLAS[q];if(fest)o.F(x,y-8,Math.min(46,p[2]*p[6]*.36),14)};
 const li=warm?'gold':tor?'blau':L.li;o.L(mx,my,620,warm?'gold':'weiss',warm?.5:tor?.16:oval?.24:.42);for(const[x,y]of[[a+110,b+110],[c-110,b+110],[a+110,d-90],[c-110,d-90]])o.L(x,y,300,li,.8);
 if(tor)ewTorBauen(D,o,P,mx,my,N);else{
  // Dinge am Rand, die Mitte bleibt frei
  const L_=EWPROP[s],n=oval?18:20;for(let i=0;i<n;i++){let x,y;if(oval){const w=i/n*TAU+.1;if(Math.abs(w-Math.PI/2)<.34)continue;x=mx+Math.cos(w)*(c-a)*.445;y=my+Math.sin(w)*(d-b)*.43+(Math.sin(w)<0?18:0)}else{const seite=i%4,k=((i>>2)+.5+r()*.3)/(n/4);if(seite==0){x=lerp(a+90,c-90,k);y=b+62}else if(seite==1){x=a+66;y=lerp(b+150,d-60,k)}else if(seite==2){x=c-66;y=lerp(b+150,d-60,k)}else continue}P(L_[i%L_.length],x,y)}
  if(warm)for(let i=0;i<34;i++){const x=a+60+r()*(c-a-120),y=b+90+r()*(d-b-130),q=EWGRUEN[r()*EWGRUEN.length|0];if(ATLAS[q]&&inRaum(R,x,y,50)&&hyp(x-mx,y-my)>150)o.D(q,x,y,{klein:1})}
  // Das Feuer oben in der Mitte: brennt nach dem dritten Kampf
  if(s<4){const fx_=mx,fy=b+(oval?120:104);D.ew.feuer=[fx_,fy];o.F(fx_,fy-8,34,18);D.ew.fd=o.D('campfeuer',fx_,fy,{wenn:()=>EW&&EW.k>=3});o.D('lager',fx_,fy,{wenn:()=>EW&&EW.k<3});const l=o.L(fx_,fy-30,340,'feuer',1);l.wenn=()=>EW&&EW.k>=3;o.T(fx_,fy+30,130,'Weitergehen',()=>{nah=null;EW.rast=0;EW.warte=.9;T.pflanze()},{wenn:()=>EW&&EW.rast,sym:'hand'})}
  const T1=o.T(mx,d-60,80,'Zurück zum Tor',()=>{nah=null;rede([['','Willst du zurück zum Tor? Du fängst dann wieder am letzten Feuer an.']],{wahl:[['Zurück zum Tor',ewHub],['Hierbleiben',()=>{}]]})},{sym:'tuer',wenn:()=>EW&&!EW.k||EW&&EW.rast});o.D('ew_licht',mx-44,d-34);o.D('ew_licht',mx+44,d-34);o.L(mx,d-50,130,'tuerkis',.8)}
 return o}
// Wechselt in die Eiswelt, sobald die Bilder da sind
function ewRein(N){if(!ewDa){ewLaden();sag('Das Eis knirscht …',2);spaeter.push({t:.5,f:()=>ewRein(N)});return}const L=N.art=='stufe'?EWL[N.s]:null;EWN=N;const M=L?EWMASS[N.s]:EWTOR,mx=(M.r[0]+M.r[2])/2;if(L){const w=n=>N.g&&EWWARM[n]||n;animHol(w(L.boss));for(const k of EWK[N.s]||[])for(const W of k.w||[])for(const q of W)animHol(w(q[0]))}BRU=null;S.leb.fl.bruderMit=0;H.hp=Math.max(H.hp,1);wechsel('d5',mx,N.art=='tor'?M.r[1]+(ewSieg()?390:330):M.r[3]-150,1);H.dx=0;H.dy=-1;H.unv=1.5}
const ewHub=()=>ewRein({art:'tor'});
function ewStufe(s,g,cp){const F=ewF();if(!cp){F.cp={s,g,k:s>3?5:0,kr:{}};F.tod=0}const q=F.cp;if(q.s>4){H.hp=hpMax();return ewRein({art:'jagd',s:4})}S.wasser=Math.max(S.wasser,3);H.hp=hpMax();ewRein({art:'stufe',s:q.s,g:q.g,k:q.k,kr:q.kr,wahlen:q.s>3&&!Object.keys(q.kr).length?3:0});sichern()}
function ewFuellen(){const E=EW;if(E.art=='tor')return;if(E.art=='jagd')return ewJagdLos();ewBildAnfang(()=>{E.warte=E.k==3?0:1.3;if(E.k==3){E.rast=1;sag('Das Feuer brennt noch. Geh weiter, wenn du bereit bist.',4)}else if(!E.k)gross(EWL[E.s][E.g?'warm':'n']||EWL[E.s].n,E.s>3?'Der letzte Kampf':(E.g?['','Erste Prüfung','Zweite Prüfung'][E.g]+', ':'')+'Fünf Kämpfe, dann der Boss')})}

/* ---------- Gegner ---------- */
function ewG(t,x,y,o={}){const q=ewStark(),e=G(t,x,y,{f:GF[4],raum:'arena',z:'jagd',zt:rnd(.7,1.8),...o});e.raum='arena';e.hp=e.mx=Math.round(e.mx*q.hp*(e.d.boss?EWST.bo[EW.s]:1));e.dmg*=q.d*(e.d.boss?EWST.bd[EW.s]:1);e.xp*=.55;if(EW.g){const f=EWWARM[t.replace('-frei','')];if(f){e.fig=f;animHol(f)}}else if(t.startsWith('e-')&&t.endsWith('-frei'))e.fig=t.slice(0,-5);return e}
function ewPlatz(min=250,rand=100){const R=DG.R.arena;for(let i=0;i<60;i++){const x=rnd(R.x0+rand,R.x1-rand),y=rnd(R.y0+rand+30,R.y1-rand*.7);if(!inRaum(R,x,y,rand*.6)||!dgOk(x,y)||hyp(x-H.x,y-H.y)<min||gegner.some(e=>hyp(e.x-x,e.y-y)<50))continue;return[x,y]}return[(R.x0+R.x1)/2,(R.y0+R.y1)/2-60]}
const ewDampf=(x,y)=>{const c=EW&&EW.g?'#c8f060':'#c8f0ff';fx.push({a:'ring',x,y:y-16,t:0,d:.45,c});for(let i=0;i<7;i++)fx.push({a:'teil',x:x+rnd(-14,14),y:y-rnd(30),vx:rnd(-150,150),vy:rnd(-240,-60),t:0,d:.5,c:i%2?c:EW&&EW.g?'#5c9a44':'#78b8d8'})};
function ewNeu(t,n=1,o={}){for(let i=0;i<n;i++){const[x,y]=ewPlatz();ewG(t,x,y,{...o});ewDampf(x,y)}}
function ewWelle(W){for(const[t,n,o]of W)ewNeu(t,n,o);rausch(.3,.12,2600);T.tot()}
const ewLeb=()=>gegner.filter(e=>e.hp>0&&!e.zaehltNicht);

/* ---------- Ablauf einer Stufe ---------- */
function ewLos(){const E=EW,F=ewF();E.f={zt:0,wi:0,wt:0,n:0};H.ewAst=0;if(E.k>=5)return ewBossLos();const d=E.f.d=EWK[E.s][E.k];gross(d.n,d.t);piep(196,.6,'sine',.12,-20);if(d.w){E.f.wi=1;ewWelle(d.w[0])}if(d.licht){const R=DG.R.arena;E.f.x=(R.x0+R.x1)/2;E.f.y=(R.y0+R.y1)/2+20;E.f.hp=100;E.f.dk=O.D('schale',E.f.x,E.f.y);E.f.l=O.L(E.f.x,E.f.y-50,420,'feuer');E.f.fe=O.F(E.f.x,E.f.y-8,26,14)}}
function ewKampf(E,dt){const f=E.f,d=f.d;if(!d)return;f.zt+=dt;f.wt+=dt;const L=ewLeb(),R=DG.R.arena;
 // Hängt einer irgendwo fest, kommt er nach 16 Sekunden ohne Treffer von selbst wieder hervor
 const su=L.reduce((a,e)=>a+e.hp,0);if(su!=f.su||!L.length){f.su=su;f.stT=0}else if((f.stT+=dt)>16){f.stT=0;for(const e of L)if(e.z!='klebt'){[e.x,e.y]=ewPlatz(160);e.z='jagd';e.zt=1;e.hoch=0;ewDampf(e.x,e.y)}}
 if(d.w){if(f.wi<d.w.length&&(L.length<=(d.rest||0)||d.takt&&f.wt>d.takt)){f.wt=0;if(f.pa===undefined&&!d.rest)f.pa=.8;else if((f.pa=(f.pa||0)-dt)<=0||d.rest){f.pa=undefined;const W=d.w[f.wi++];if(d.bricht)ewSchrumpf(f.wi-1);ewWelle(W);zahl(H.x,H.y-140,'Welle '+f.wi+' von '+d.w.length,'#ffe090',1.2)}}else if(f.wi>=d.w.length&&!L.length)return ewGeschafft()}
 if(d.zeit){const alt=Math.ceil(d.zeit-f.zt+dt),jetzt=Math.ceil(d.zeit-f.zt);if(jetzt<4&&jetzt!=alt&&jetzt>0)piep(520,.08,'square',.04);if(f.zt>=d.zeit){for(const e of gegner.slice()){e.leer=1;e.hp=0;e.keinSplit=1;stirb(e)}return ewGeschafft()}
  if((f.nT=(f.nT||.3)-dt)<0){if(d.licht){f.nT=Math.max(1.5,2.7-f.zt*.02);if(L.length<8){ewNeu(f.n%4==3?'kerze':'moench',1,{zum:1,hpx:.62,leer:f.n>9?1:0});f.n++}}else{f.nT=f.zt>35?.55:.8;if(L.length<15){ewNeu(d.schwarm,1,{hpx:1.5,leer:f.n>16?1:0});f.n++;if(f.n%14==0)ewNeu('reifspinne',1,{leer:1})}}}}
 if(d.licht){f.l.r=170+f.hp*2.6;if(f.hp<=0){for(const e of gegner.slice())gegner.splice(gegner.indexOf(e),1);O.deko.weg(f.dk);O.licht.weg(f.l);O.fest.weg(f.fe);E.f=null;E.warte=2.4;H.hp=Math.max(1,H.hp-hpMax()*.2);sag('Das Licht ist aus. Noch einmal, bevor der Docht kalt wird!',4);T.aua();schuss=[];flaechen=[]}}
 if(d.mutter){const m=gegner.find(e=>e.mama);if(m&&m.z!='tief'&&(f.nT=(f.nT||4)-dt)<0&&L.length<7){f.nT=6;for(const s of[-1,1]){const o=ewG('eisegel',m.x+s*46,m.y+20,{gr:.7,hpx:.34,leer:1,zt:1.2});o.kx=s*200;ewDampf(o.x,o.y)}zahl(m.x,m.y-150,'Neue Brut','#c8f0ff',1)}if(!m&&L.length)for(const e of L)if(!e.spaetT){e.spaetT=1;e.hp=Math.min(e.hp,e.mx*.5)}}
 if(d.traeger)ewWachsen(dt)}
// Träger, die zu lange beieinander stehen, werden einer
function ewWachsen(dt){const L=gegner.filter(e=>e.t=='modertraeger');for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.hp<=0||b.hp<=0||a.gr+b.gr>3.4)continue;if(hyp(a.x-b.x,a.y-b.y)<92){a.nahT=(a.nahT||0)+dt*2;if(rnd()<dt*20)fx.push({a:'blitz',x:a.x,y:a.y-30,X:b.x,Y:b.y-30,t:0,d:.15});if(a.nahT>4.4){a.nahT=0;gegner.splice(gegner.indexOf(b),1);warnWeg(b);a.gr=Math.min(2.4,a.gr+.4);a.r*=1.2;a.mx+=b.mx*.8;a.hp=Math.min(a.mx,a.hp+b.hp+a.mx*.1);a.dmg*=1.18;fx.push({a:'ring',x:a.x,y:a.y-40,t:0,d:.7,c:'#b070f0'});T.tot();zahl(a.x,a.y-120,'Zusammengewachsen','#d0a0ff',1.2);return}}}for(const a of L)a.nahT=Math.max(0,(a.nahT||0)-dt)}
function ewSchrumpf(n){const R=DG.R.arena,q=DG.lauf[0],k=1-n*.155,mx=(R.x0+R.x1)/2,my=(R.y0+R.y1)/2,a=(R.x1-R.x0)/2-22,b=(R.y1-R.y0)/2-16;EW.eng=k;q.x0=mx-a*k;q.x1=mx+a*k;q.y0=my-b*k;q.y1=my+b*k;wackel=.5;rausch(.5,.25,700);sag('Das Eis bricht!',2);for(const e of[H,...gegner])ewHolen(e)}
function ewHolen(e){const q=DG.lauf[0],mx=(q.x0+q.x1)/2,my=(q.y0+q.y1)/2;for(let i=0;i<40&&!dgBoden(e.x,e.y);i++){e.x=lerp(e.x,mx,.06);e.y=lerp(e.y,my,.06)}}
function ewGeschafft(){const E=EW,F=ewF();E.f=null;schuss=[];flaechen=[];H.fest=0;H.egel=0;if(E.eng){E.eng=0;const R=DG.R.arena,q=DG.lauf[0];q.x0=R.x0+22;q.x1=R.x1-22;q.y0=R.y0+16;q.y1=R.y1-10}
 E.k++;F.tod=0;T.lvl();if(E.kr.tau)heil(hpMax()*.12);const R=DG.R.arena,mx=(R.x0+R.x1)/2,my=(R.y0+R.y1)/2;beute(H.x+(H.x<mx?90:-90),H.y+(H.y<my?60:-60),{dueng:4+E.s*2+E.g*3,bern:Math.round(26*GF[4].x*.35*(1+E.s*.2+E.g*.5))});gibA(.05);
 if(E.k==3)ewFeuer();E.warte=0;spaeter.push({t:1.5,f:()=>{if(ewLaeuft()&&EW==E&&H.hp>0)E.wahlen=1}})}
function ewFeuer(){H.hp=hpMax();S.wasser=Math.max(S.wasser,Math.min(wasserMax(),4));const[x,y]=DG.ew.feuer;T.feuer();fx.push({a:'bumm',x,y:y-20,t:0,d:.5,k:1});for(let i=0;i<20;i++)funke(x+rnd(-40,40),y-rnd(80),'#ffc060');sag('Das Feuer brennt. Du bist geheilt, und deine Flasche ist gefüllt. Fällst du, fängst du hier wieder an.',5)}
// Nach der Kraftwahl geht es weiter; am Feuer erst auf Knopfdruck
function ewWeiter(){const E=EW;if(!E)return;E.wahlen--;if(E.wahlen>0)return panel('eiswahl');const F=ewF();if(E.k==3||E.s>3){F.cp={s:E.s,g:E.g,k:E.k,kr:{...E.kr}};sichern()}if(E.k==3)E.rast=1;else E.warte=1.1}
function ewBossLos(){const E=EW,F=ewF(),L=EWL[E.s];const los=()=>{const R=DG.R.arena,mx=(R.x0+R.x1)/2,t=E.g?L.boss+'-frei':L.boss,e=ewG(t,mx,R.y0+(R.y1-R.y0)*.36,{zt:1.8});E.boss=e;E.f={zt:0};if(e.fig===undefined&&t!=L.boss)e.fig=L.boss;const n=Math.min(5,F.tod-(S.schwer==2?3:0));if(n>0){e.mx=Math.round(e.mx*(1-.05*n));e.hp=e.mx;e.dmg*=1-.05*n;if(n==1)sag('Du kennst seine Angriffe jetzt besser. Es wird ein wenig leichter.',4)}ewDampf(e.x,e.y);T.tot();wackel=.5;gross(GT[t].n,E.g?'„Zeig mir, wer jetzt Wache hält.“':['Schlag dorthin, wo das Auge sitzt','Zerstöre zuerst die drei Blüten','Achte auf den Schatten unter dir','Lock seinen Strahl in die Spiegel','Was er gefressen hat, kann er jetzt auch'][E.s],E.g?'#c8f060':'#d0a0ff');
  if(L.boss=='e-koenigin'&&!E.g)ewBlueten();if(L.boss=='e-pharao')ewSpiegel()};
 E.f={zt:0};if(E.g)return los();serie('ewboss'+(E.s+1),los)}
function ewZiel(){const E=EW,D=DG,R=D.R.arena,mx=(R.x0+R.x1)/2,my=(R.y0+R.y1)/2,q=(t,x=mx,y=my)=>({t,x,y,zx:x,zy:y});if(E.art=='tor')return q(ewSieg()?'Besuche den Baum oder geh durch das Tor':ewF().st>3?'Hinter dem Tor wartet der Moder':'Öffne die Tür',mx,R.y0+80);if(E.art=='jagd')return q(E.zu?'Triff den letzten Tropfen!':'Hinterher! Er will hinaus',E.tr?E.tr.x:mx,E.tr?E.tr.y:my);
 if(E.rast)return q('Geh am Feuer vorbei weiter',...D.ew.feuer);const f=E.f;if(!f||!f.d)return q(E.k<5?'Kampf '+(E.k+1)+' von 5':'Der Boss');const d=f.d;let t=d.n;if(d.zeit)t+=': noch '+Math.max(0,Math.ceil(d.zeit-f.zt))+' Sekunden'+(d.licht?', Licht '+Math.max(0,Math.round(f.hp))+' %':'');else if(d.w.length>1)t+=': Welle '+f.wi+' von '+d.w.length;return q(t)}
function ewSchritt(dt){const E=EW;if(!E)return;E.t+=dt;if(rnd()<dt*(DG.ew.warm?5:14))fx.push({a:'funke',x:H.x+rnd(-VB/2,VB/2),y:H.y+rnd(-VH/2,VH/2),t:0,d:rnd(1.2,2.4),c:DG.ew.warm?'#e8ffa0':'#e8f8ff',vx:rnd(-30,-8)});
 if(E.art=='tor')return ewTorSchritt(dt);if(H.hp<=0){if(!offen&&(E.totT=(E.totT||0)+dt)>1.4)panel('eistot');return}if(E.art=='jagd')return ewJagd(dt);ewKraefte(dt);if(E.bauch)return ewBauch(dt);if(E.dunkel>0)E.dunkel-=dt;for(const e of gegner.slice())ewWesen(e,dt);if(!dgBoden(H.x,H.y))ewHolen(H);
 if(E.wahlen>0){if(!offen)panel('eiswahl');return}
 if(E.warte>0){E.warte-=dt;if(E.warte<=0)ewLos();return}if(E.f)ewKampf(E,dt)}

/* ---------- Was die neuen Gegner besonders macht ---------- */
function ewWesen(e,dt){if(e.t=='frostwolf'&&e.z=='sprung'){if((e.spT=(e.spT||0)-dt)<0){e.spT=.07;flaechen.push({pfuetze:1,x:e.x,y:e.y,r:30*Math.min(1.6,e.gr),t:0,d:2.6,dmg:e.dmg*.12})}}
 if(e.t=='eisegel'){if(e.z=='tief')e.war=1;else if(e.war){e.war=0;e.hau=.4;ewDampf(e.x,e.y)}}}
{const alt=gegnerSchritt;gegnerSchritt=(e,dt)=>{if(!ewLaeuft())return alt(e,dt);if(EW.bauch)return;if(e.t=='ewbluete'){e.fl=Math.max(0,e.fl-dt);e.auf=Math.max(0,e.auf-dt*3);e.ruck=0;e.kx=e.ky=0;e.z='jagd';return}if(e.t=='ewtropf')return ewTropfSchritt(e,dt);
 if(e.zum&&EW.f&&EW.f.hp>0&&!(e.zorn>0)&&!(e.starr>0)&&!(e.angst>0)&&e.z=='jagd'){const f=EW.f,dx=f.x-e.x,dy=f.y+14-e.y,q=hyp(dx,dy)||1;e.fl=Math.max(0,e.fl-dt);e.auf=Math.max(0,e.auf-dt*3);e.hau=Math.max(0,(e.hau||0)-dt);e.ruck=Math.max(0,(e.ruck||0)-dt);e.lx=dx/q*70;e.ly=dy/q*70;e.bl=dx<0?-1:1;if(q>62){e.geh=1;e.ph+=dt*8;gehe(e,dx/q*86*dt,dy/q*86*dt,10)}else{e.geh=0;e.loT=(e.loT||.8)-dt;if(e.loT<0){e.loT=1.1;e.hau=.25;f.hp-=5;for(let i=0;i<5;i++)funke(f.x+rnd(-20,20),f.y-rnd(60),'#80b8ff');rausch(.12,.08,2600)}}return}
 if(e.zorn>0)e.zorn-=dt;alt(e,dt)}}
// Geschosse: Reif friert fest, Spiegelglas wirft zurück
function ewSchussAlle(){for(let i=schuss.length;i--;){const s=schuss[i];if(s.bogen||s.such||s.m!==undefined||hyp(s.x-H.x,(s.y-H.y+6)*1.1)>=27||H.unv>0||H.rolle>.12)continue;const v=amu('ewp');if(v&&!s.gepr){s.gepr=1;if(rnd()<v){schuss.splice(i,1);piep(1200,.12,'triangle',.07,500);fx.push({a:'ring',x:H.x,y:H.y-40,t:0,d:.3,c:'#c8f0ff'});const e=naechster(H.x,H.y,520);if(e){fx.push({a:'blitz',x:H.x,y:H.y-40,X:e.x,Y:e.y-34,t:0,d:.25});treffe(e,hieb()*1.2,H.x,H.y,0,1)}continue}}
 if(s.festn){schuss.splice(i,1);const hp=H.hp;aua(s.dmg,null);if(H.hp<hp&&!(H.festS>zeit)){H.fest=1.25*fesselK();H.festS=zeit+4;zahl(H.x,H.y-110,'Festgefroren',DG&&DG.ew&&DG.ew.warm?'#c8f060':'#c8f0ff',1);sag('Roll dich frei!',1.6)}}}}
// Schaden an Gegnern: Eishülle, schwache Stellen der Bosse, Eiskräfte. 0 heißt: Treffer zählt nicht
function ewTreff(e,s,x,y,stark,still){const E=EW;if(e.t=='ewtropf')return ewTropfTreff(e,still);if(e.zum)e.zorn=3;
 if(e.huelle>0){if(!still){e.huelle-=stark?2.5:1;rausch(.06,.12,3600);zahl(e.x,e.y-84*e.gr,E.g?'Ranken':'Eis',E.g?'#c8f060':'#c8f0ff',.7);if(e.huelle<=0){e.huelle=0;e.starr=Math.max(e.starr||0,.9);ewDampf(e.x,e.y);zahl(e.x,e.y-100*e.gr,'Zersprungen','#ffe090',.9)}}s*=.1}
 if(E.kr.herz)s*=1.2;if(e.d.ew)s*=ewBossTreff(e,x,y,still);return s}
{const alt=treffe;treffe=(e,s,x,y,stark,still)=>{if(e.hp>0&&e.z!='tief'){if(ewLaeuft()){s=ewTreff(e,s,x,y,stark,still);if(!s)return}s=ewAmuTreff(e,s,still)}alt(e,s,x,y,stark,still)}}
// Der Moder springt aus dem Träger in den nächsten Gegner
function ewSprung(e){let b=null,m=1e9;for(const o of gegner){if(o==e||o.hp<=0||o.t=='ewbluete'||o.befallen)continue;const d=hyp(o.x-e.x,o.y-e.y)+(o.t=='modertraeger'?900:0);if(d<m){m=d;b=o}}if(!b)return;b.befallen=1;b.huelle=0;fx.push({a:'blitz',x:e.x,y:e.y-34,X:b.x,Y:b.y-34,t:0,d:.5});fx.push({a:'ring',x:b.x,y:b.y-30,t:0,d:.7,c:'#b070f0'});b.gr=Math.min(1.9,b.gr*1.25);b.mx=Math.round(b.mx*1.35);b.hp=b.mx;b.dmg*=1.2;b.starr=.7;T.tot();zahl(b.x,b.y-110,'Befallen','#d0a0ff',1.2)}
{const alt=stirb;stirb=e=>{const da=gegner.includes(e),E=ewLaeuft()?EW:null;alt(e);if(!E||!da)return;
 if((e.t=='splitterskelett'&&!e.klein)&&!e.keinSplit)ewSplitter(e,2,.68,.3);if(e.t=='glasgolem'&&!e.klein&&!e.keinSplit)ewSplitter(e,3,.6,.24);
 if((e.t=='modertraeger'||e.befallen)&&!e.keinSplit&&H.hp>0)ewSprung(e);
 if(e.t=='leiche'&&E.f&&E.f.d&&E.f.d.kette&&!e.bombe){const x=e.x,y=e.y,dm=e.dmg;flaechen.push({t:0,wind:.75,x,y,r:118,dmg:dm*1.5,gross:1});spaeter.push({t:.75,f:()=>{if(EW!=E)return;fx.push({a:'bumm',x,y,t:0,d:.4,gift:1});T.feuer();wackel=Math.max(wackel,.25);for(const o of gegner.slice())if(o.hp>0&&hyp(o.x-x,(o.y-y)*1.3)<124+o.r)treffe(o,o.mx*.62,x,y,1,1)}})}
 if(E.kr.splitter&&!e.d.boss&&e.t!='ewbluete'){fx.push({a:'stern',x:e.x,y:e.y-20,t:0,d:.3});const x=e.x,y=e.y;spaeter.push({t:.05,f:()=>{for(const o of gegner.slice())if(o.hp>0&&hyp(o.x-x,o.y-y)-o.r<130)treffe(o,hieb()*.9,x,y,0,1)}})}}}
function ewSplitter(e,n,gr,hp){for(let i=0;i<n;i++){const a=i/n*TAU+rnd(1),o=ewG(e.t,e.x+Math.cos(a)*32,e.y+Math.sin(a)*22,{gr:gr*Math.min(1.6,e.gr),hpx:hp*(e.gr>1.6?2.2:1),leer:1,klein:1,zt:rnd(.7,1.4)});o.r*=.7;o.dmg*=.62;o.kx=Math.cos(a)*260;o.ky=Math.sin(a)*200}ewDampf(e.x,e.y);rausch(.2,.16,4200)}

/* ---------- Eiskräfte: gelten nur in dieser Stufe ---------- */
const EISK={
 frost:{n:'Frosthieb',i:'eiskristall1',t:'Dein dritter Hieb lässt Gegner kurz erstarren.'},
 splitter:{n:'Splitter',i:'eiskristall2',t:'Besiegte Gegner zerspringen und verletzen alle daneben.'},
 rinde:{n:'Eisrinde',i:'eisblock',t:'Alle 12 Sekunden prallt ein Treffer einfach an dir ab.'},
 spur:{n:'Rollspur',i:'tuft',t:'Wer von deiner Rolle gestreift wird, friert fest.'},
 herz:{n:'Kaltes Herz',i:'i_mond',t:'Du machst 20 % mehr Schaden.'},
 welle:{n:'Frostwelle',i:'i_loewe',t:'Dein Drehschlag schleudert Eissplitter weit nach außen.'},
 tau:{n:'Tauwasser',i:'heilfrucht',t:'Nach jedem Kampf heilst du 12 % deines Lebens.'},
 wind:{n:'Nordwind',i:'i_bambus',t:'Du läufst schneller, und deine Rollen laden schneller nach.'},
 zapfen:{n:'Eiszapfen',i:'stachel2',t:'Alle 4 Sekunden fällt ein Eiszapfen auf den nächsten Gegner.'},
 blick:{n:'Stiller Augenblick',i:'eisblume',t:'Weichst du im letzten Moment aus, erstarrt alles um dich.'}};
function eisWahl(){const E=EW;if(!E.wl||E.wl.some(k=>E.kr[k]))E.wl=Object.keys(EISK).filter(k=>!E.kr[k]).sort(()=>rnd()-.5).slice(0,3);return E.wl}
function ewKraefte(dt){const E=EW,K=E.kr;E.rT=Math.max(0,E.rT-dt);if(K.wind){H.rl=Math.min(ROLLEN,H.rl+dt*.07);if(H.geh)gehe(H,H.vx*dt*.12,H.vy*dt*.12,16,1)}
 if(K.zapfen&&(E.zT-=dt)<0){const e=naechster(H.x,H.y,480);if(e&&e.z!='tief'){E.zT=4;const{x,y}=e;fx.push({a:'zapfen',x,y,t:0,d:.28});spaeter.push({t:.26,f:()=>{ewDampf(x,y);for(const o of gegner.slice())if(hyp(o.x-x,o.y-y)-o.r<44)treffe(o,hieb()*1.5,x,y,0,1)}})}else E.zT=.3}
 if(K.spur&&H.rolle>0)for(const e of gegner)if(!e.d.boss&&!(e.spurT>zeit)&&hyp(e.x-H.x,e.y-H.y)-e.r<58){e.spurT=zeit+2.5;e.starr=Math.max(e.starr||0,1.3);ewDampf(e.x,e.y)}
 if(K.blick){if(H.perf&&!E.pf){E.pf=1;for(const e of gegner)if(hyp(e.x-H.x,e.y-H.y)<300){e.starr=Math.max(e.starr||0,e.d.boss?.6:1.6);if(e.z=='wind'){e.z='jagd';warnWeg(e)}}fx.push({a:'ring',x:H.x,y:H.y-30,t:0,d:.6,c:'#c8f0ff'})}else if(!H.perf||H.rolle<=0)E.pf=0}}
{const alt=amuNach;amuNach=(n,k)=>{alt(n,k);if(k==2){if(n&&ewLaeuft()&&EW.kr.frost)for(const e of gegner)if(e.fl>.08&&e.ruck>.1){e.starr=Math.max(e.starr||0,e.d.boss?.18:.9)}ewAmuDrei(n)}}}
{const alt=amuDreh;amuDreh=()=>{alt();ewAmuDreh();if(ewLaeuft()&&EW.kr.welle){fx.push({a:'stern',x:H.x,y:H.y-20,t:0,d:.45});spaeter.push({t:.1,f:()=>{for(const e of gegner.slice())if(hyp(e.x-H.x,e.y-H.y)-e.r<300)treffe(e,hieb()*1.1,H.x,H.y,0,1)}})}}}
{const alt=aua;aua=(s,e)=>{if(s>0&&ewLaeuft()&&EW.kr.rinde&&!EW.rT&&!(H.unv>0)&&H.hp>0&&!(H.rolle>.12)){EW.rT=12;H.unv=.6;ewDampf(H.x,H.y);zahl(H.x,H.y-100,'Eisrinde','#c8f0ff');piep(1300,.12,'triangle',.07,-500);return}alt(s,e)}}

/* ---------- Tod: zurück zum letzten Feuer, nichts geht verloren ---------- */
{const alt=sterben;sterben=()=>{if(!ewLaeuft())return alt();H.hp=0;T.tot();S.stat.tode=(S.stat.tode||0)+1;const F=ewF();F.tod=(F.tod||0)+1;H.faden=null;H.egel=0;H.schild=H.block=0;EW.bauch=null;sichern();setTimeout(()=>H.hp<=0&&offen!='eistot'&&panel('eistot'),900)}}
