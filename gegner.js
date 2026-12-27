'use strict';
/* Gegner: Jeder Typ hat eine Rolle, eine eigene Bewegung und eigene Angriffe mit Vorwarnung.
   weg: 'drauf' läuft direkt hin, 'kreis' umkreist, 'fern' hält Abstand, 'hinten' bleibt hinter den anderen. */
const ROLLE={
 skelett:{r:'Nahkämpfer',weg:'drauf',an:['doppel']},
 stumpf:{r:'Schildträger',weg:'drauf',an:['wucht'],schild:1},
 moder:{r:'Fernkämpfer',weg:'fern',an:['saat','spucke']},
 wolf:{r:'Anstürmer',weg:'kreis',an:['sturm']},
 moench:{r:'Heiler',weg:'hinten',an:['heilen','hieb']},
 kerze:{r:'Fernkämpfer',weg:'fern',an:['faecher']},
 speier:{r:'Sturzflieger',weg:'kreis',an:['sturz']},
 gloeckner:{r:'Störer',weg:'fern',an:['welle']},
 kannen:{r:'Werfer',weg:'fern',an:['saeure']},
 spinne:{r:'Lauerer',weg:'kreis',an:['netz','satz']},
 schlange:{r:'Lauerer',weg:'drauf',an:['tauch','hieb']},
 steinw:{r:'Schildträger',weg:'drauf',an:['beben'],schild:1},
 leiche:{r:'Explodierer',weg:'drauf',an:['platz']},
 hexe:{r:'Beschwörerin',weg:'hinten',an:['ruf','wurzeln']},
 egel:{r:'Klammerer',weg:'kreis',an:['klette']},
 irrlicht:{r:'Flackerer',weg:'fern',an:['flacker']},
 mumie:{r:'Fänger',weg:'drauf',an:['binde','hieb']},
 skorpion:{r:'Anstürmer',weg:'kreis',an:['stich','sturm']},
 schakal:{r:'Speerkämpfer',weg:'kreis',an:['speer']},
 golem:{r:'Werfer',weg:'drauf',an:['fels','beben']},
 sporling:{r:'Kleinzeug',weg:'drauf',an:['knuff']},
 knochenratte:{r:'Kleinzeug',weg:'kreis',an:['hopser']},
 moderkaefer:{r:'Kleinzeug',weg:'drauf',an:['knuff']},
 schlammling:{r:'Kleinzeug',weg:'fern',an:['klecks']},
 dornenball:{r:'Kleinzeug',weg:'drauf',an:['stacheln']},
 schattling:{r:'Kleinzeug',weg:'kreis',an:['hopser']},
 mimik:{r:'Falsche Truhe',weg:'drauf',an:['schnapp','satz']}};
const kreisF=(e,o)=>{const f={t:0,wind:.6,dmg:e.dmg,e,...o};flaechen.push(f);return f};
const linieF=(e,w,l,b,wind,o)=>kreisF(e,{linie:1,x:e.x,y:e.y,w,l,b,wind,...o});
const ruhe=(e,z)=>{e.z='jagd';e.zt=z*rnd(.85,1.2)*hast()*(fluchAn('eile')?.6:1)};
const wirf=(e,w,v,o)=>schuss.push({s:'schleim',x:e.x+Math.cos(w)*22,y:e.y+Math.sin(w)*16,vx:Math.cos(w)*v,vy:Math.sin(w)*v,t:0,dmg:e.dmg,...o});
// Jeder Angriff: von/bis Abstand, wind Vorwarnzeit, start zeigt die Warnung, los führt aus
const ANG={
 // Einfache Angriffe der schwachen Gegner: lange Vorwarnung, lange Pause
 knuff:{bis:58,wind:.7,start:e=>kreisF(e,{x:e.x+e.ax*32,y:e.y+e.ay*28,r:36,wind:.7}),los:e=>{e.kx=e.ax*170;e.ky=e.ay*170;e.hau=.2;ruhe(e,1.7)}},
 stacheln:{bis:62,wind:.8,start:e=>{kreisF(e,{x:e.x,y:e.y,r:66,wind:.8})},los:e=>{e.hau=.3;ruhe(e,1.8)}},
 hopser:{von:30,bis:150,wind:.65,start:e=>linieF(e,Math.atan2(e.ay,e.ax),130,16,.65,{nur:1}),los:e=>{e.z='sprung';e.zt=.28;e.traf=0;e.vs=460;e.hops=22}},
 schnapp:{bis:82,wind:.6,start:e=>kreisF(e,{x:e.x+e.ax*44,y:e.y+e.ay*36,r:58,wind:.6}),los:e=>{e.kx=e.ax*280;e.ky=e.ay*280;e.hau=.3;if(!e.zwei){e.zwei=1;ausholen(e,'schnapp',.42)}else{e.zwei=0;e.offen=1;ruhe(e,1.5)}}},
 saat:{bis:380,wind:1,pause:8,wenn:e=>e.gr>1.2&&gegner.filter(o=>o.herr==e).length<3,start:e=>{fx.push({a:'ring',x:e.x,y:e.y-30,t:0,d:.9,c:'#c8f060'})},los:e=>{for(const s of[-1,1]){const x=e.x+s*70,y=e.y+34;if(Z=='welt'?!inDorf(x,y,30):dgOk(x,y)){const o=G('sporling',x,y,{f:e.f,z:'jagd',zt:1.6,herr:e,ruf:1,raum:e.raum});o.xp*=.3;o.starr=1.1;for(let i=0;i<6;i++)staub(x,y)}}piep(200,.3,'sine',.1,160);ruhe(e,1.6)}},
 klecks:{bis:260,wind:.7,start:()=>{},los:e=>{wirf(e,Math.atan2(H.y-e.y,H.x-e.x),190);e.hau=.2;ruhe(e,2.4)}},
 hieb:{bis:70,wind:.48,start:e=>kreisF(e,{x:e.x+e.ax*40*e.gr,y:e.y+e.ay*34*e.gr,r:46*e.gr,wind:.48}),los:e=>{e.kx=e.ax*230;e.ky=e.ay*230;e.hau=.2;ruhe(e,.9)}},
 doppel:{bis:74,wind:.45,start:e=>kreisF(e,{x:e.x+e.ax*42*e.gr,y:e.y+e.ay*36*e.gr,r:44*e.gr,wind:e.wd}),los:e=>{e.kx=e.ax*260;e.ky=e.ay*260;e.hau=.18;if(!e.zwei){e.zwei=1;ausholen(e,'doppel',.34)}else{e.zwei=0;ruhe(e,1.1)}}},
 wucht:{bis:88,wind:.95,start:e=>kreisF(e,{x:e.x+e.ax*56,y:e.y+e.ay*46,r:82*e.gr,wind:.95,dmg:e.dmg*1.4,gross:1}),los:e=>{e.hau=.4;e.offen=1.3;ruhe(e,1.7)}},
 spucke:{bis:330,wind:.5,start:()=>{},los:e=>{const t=hyp(H.x-e.x,H.y-e.y)/300,w=Math.atan2(H.y+H.vy*t*.7-e.y,H.x+H.vx*t*.7-e.x);wirf(e,w,300);if(e.gr>1.2||rnd()<.35)setTimeout(()=>e.hp>0&&wirf(e,w+rnd(-.1,.1),300),180);piep(260,.12,'square',.04,-100);ruhe(e,1.6)}},
 faecher:{bis:310,wind:.7,start:()=>{},los:e=>{const w=Math.atan2(H.y-e.y,H.x-e.x),n=e.gr>1.2?5:3;for(let i=0;i<n;i++)wirf(e,w+(i-(n-1)/2)*.32,230,{s:'glut',dmg:e.dmg*.8});T.feuer();ruhe(e,2)}},
 saeure:{bis:360,wind:.55,start:()=>{},los:e=>{for(let i=0;i<(e.gr>1.2?3:1);i++){const x=H.x+H.vx*.4+(i?rnd(-120,120):0),y=H.y+H.vy*.4+(i?rnd(-90,90):0);kreisF(e,{x,y,r:58,wind:.85,saeure:1,dmg:e.dmg*.8});schuss.push({s:'schleim',feind:1,x:e.x,y:e.y,x0:e.x,y0:e.y,x1:x,y1:y,t:0,bogen:.85})}piep(180,.2,'sine',.08,200);ruhe(e,2)}},
 sturm:{von:90,bis:270,wind:.62,start:e=>linieF(e,Math.atan2(e.ay,e.ax),300,24*e.gr,.62,{nur:1}),los:e=>{e.z='sprung';e.zt=.46;e.traf=0;e.vs=640;e.nachher=1;rausch(.2,.09,900)}},
 satz:{von:40,bis:170,wind:.4,start:e=>linieF(e,Math.atan2(e.ay,e.ax),170,20,.4,{nur:1}),los:e=>{e.z='sprung';e.zt=.3;e.traf=0;e.vs=560;e.hops=26;rausch(.12,.07,900)}},
 stich:{bis:86,wind:.42,start:e=>linieF(e,Math.atan2(e.ay,e.ax),120*e.gr,20,.42,{gift:1}),los:e=>{e.hau=.2;ruhe(e,1.1)}},
 speer:{bis:165,wind:.55,start:e=>linieF(e,Math.atan2(e.ay,e.ax),190*e.gr,17,e.wd),los:e=>{e.hau=.2;e.kx=e.ax*160;e.ky=e.ay*160;fx.push({a:'speer',x:e.x,y:e.y-20,w:Math.atan2(e.ay,e.ax),l:190*e.gr,t:0,d:.2,k:.6});e.zwei=(e.zwei||0)+1;if(e.zwei<3)ausholen(e,'speer',.3);else{e.zwei=0;ruhe(e,1.9)}}},
 sturz:{bis:240,wind:.8,start:e=>{e.hoch=0;e.zx=H.x;e.zy=H.y;e.fx=e.x;e.fy=e.y;kreisF(e,{x:H.x,y:H.y,r:62*e.gr,wind:.95,gross:1})},los:e=>{e.z='flug';e.zt=.18;e.fx=e.x;e.fy=e.y;rausch(.2,.1,1500)}},
 welle:{bis:260,wind:.8,start:()=>{},los:e=>{const n=e.gr>1.2?2:1;for(let i=0;i<n;i++)flaechen.push({welle:1,x:e.x,y:e.y,r:20-i*110,v:250,max:330,t:0,d:9,dmg:e.dmg,e});piep(196,.9,'sine',.16,-30);piep(392,.5,'triangle',.06,-40);wackel=Math.max(wackel,.12);ruhe(e,2.6)}},
 netz:{von:150,bis:320,wind:.45,pause:5,start:()=>{},los:e=>{wirf(e,Math.atan2(H.y-e.y,H.x-e.x),360,{s:'glut',netz:1,dmg:e.dmg*.3});piep(700,.12,'sine',.05,-400);ruhe(e,.5)}},
 tauch:{von:95,bis:400,wind:.35,pause:3,start:()=>{},los:e=>{e.z='tief';e.zt=1.15;for(let i=0;i<8;i++)staub(e.x,e.y);rausch(.3,.1,350)}},
 beben:{bis:240,wind:.85,start:e=>{const w=Math.atan2(e.ay,e.ax);for(const s of e.gr>1.2?[-.5,0,.5]:[0])for(let i=1;i<6;i++)kreisF(e,{x:e.x+Math.cos(w+s)*i*52,y:e.y+Math.sin(w+s)*i*48,r:36,t:-i*.07,wind:.8,stachel:1})},los:e=>{wackel=Math.max(wackel,.2);rausch(.3,.16,300);e.hau=.3;e.offen=1.2;ruhe(e,1.9)}},
 platz:{bis:74,wind:.95,start:e=>{e.bombe=1;kreisF(e,{x:e.x,y:e.y,r:125,wind:.95,dmg:e.dmg*2,gross:1})},los:e=>{fx.push({a:'bumm',x:e.x,y:e.y,t:0,d:.4,gift:1});T.feuer();wackel=.35;for(const o of gegner.slice())if(o!=e&&!o.d.boss&&hyp(o.x-e.x,(o.y-e.y)*1.35)<125+o.r)treffe(o,e.dmg*3,e.x,e.y,1);e.hp=0;stirb(e)}},
 ruf:{bis:360,wind:1.1,pause:9,wenn:e=>gegner.filter(o=>o.herr==e).length<2,start:e=>{fx.push({a:'ring',x:e.x,y:e.y-30,t:0,d:1,c:'#b070f0'})},los:e=>{e.rufN=(e.rufN||0)+1;for(const s of[-1,1]){const x=e.x+s*60,y=e.y+20;if(Z=='welt'||dgOk(x,y)){const o=G('irrlicht',x,y,{f:e.f,hpx:.35,z:'jagd',zt:1,herr:e,ruf:1,raum:e.raum});o.xp*=.2;if(e.rufN>3){o.xp=0;o.leer=1}for(let i=0;i<6;i++)funke(x,y-20,'#c890ff')}}T.pflanze();ruhe(e,1.6)}},
 wurzeln:{bis:310,wind:.8,start:e=>{for(let i=0;i<3;i++)kreisF(e,{x:H.x+H.vx*.35*i,y:H.y+H.vy*.35*i,r:48,t:-i*.22,wind:.8,stachel:1})},los:e=>ruhe(e,2.1)},
 heilen:{bis:420,wind:1.3,pause:5,wenn:e=>!!krank(e),start:e=>{e.hz1=krank(e);fx.push({a:'ring',x:e.x,y:e.y-30,t:0,d:.8,c:'#8ff08f'})},los:e=>{const o=e.hz1;if(o&&o.hp>0){const n=Math.round(o.mx*(o.mini||o.d.boss?.06:.35));o.hp=Math.min(o.mx,o.hp+n);zahl(o.x,o.y-80,'+'+n,'#8ff08f');T.nimm()}ruhe(e,1.4)}},
 klette:{von:50,bis:200,wind:.5,start:e=>linieF(e,Math.atan2(e.ay,e.ax),215,22,.5,{nur:1}),los:e=>{e.z='sprung';e.zt=.36;e.traf=0;e.vs=600;e.hops=30;e.saug=1;rausch(.12,.07,600)}},
 flacker:{bis:290,wind:.38,start:()=>{},los:e=>{const w=Math.atan2(H.y-e.y,H.x-e.x);for(const s of[-.16,.16])wirf(e,w+s,250,{s:'glut',funke:1,dmg:e.dmg*.7});for(let i=0;i<8;i++)funke(e.x+rnd(-12,12),e.y-rnd(50),'#a0f0e8');const a=w+Math.PI+rnd(-1.4,1.4),x=H.x+Math.cos(a)*220,y=H.y+Math.sin(a)*170;if(Z=='welt'?offenG(gebiet(x,y))&&!inDorf(x,y,40):dgOk(x,y)){e.x=x;e.y=y;schieben(e,14);e.auf=1}ruhe(e,1.3)}},
 binde:{von:110,bis:260,wind:.6,pause:4,start:e=>linieF(e,Math.atan2(e.ay,e.ax),270,16,.6,{zieh:1,dmg:e.dmg*.5}),los:e=>{fx.push({a:'band',x:e.x,y:e.y-24,w:Math.atan2(e.ay,e.ax),l:270,t:0,d:.3});rausch(.12,.08,1500);ruhe(e,.5)}},
 fels:{von:130,bis:400,wind:.75,start:()=>{},los:e=>{const x=H.x+H.vx*.5,y=H.y+H.vy*.5;kreisF(e,{x,y,r:78,wind:1,dmg:e.dmg*1.2,gross:1});schuss.push({s:'stein',feind:1,x:e.x,y:e.y,x0:e.x,y0:e.y,x1:x,y1:y,t:0,bogen:1});e.hau=.3;ruhe(e,2.2)}}};
const krank=e=>{let b=null,m=.75;for(const o of gegner)if(o!=e&&!o.d.boss&&o.hp>0&&o.hp/o.mx<m&&hyp(o.x-e.x,o.y-e.y)<360){m=o.hp/o.mx;b=o}return b};
function ausholen(e,a,wind){const dx=H.x-e.x,dy=H.y-e.y,q=hyp(dx,dy)||1;e.ax=dx/q;e.ay=dy/q;if(Math.abs(dx)>4)e.bl=dx<0?-1:1;e.z='wind';e.a=a;e.zt=e.wd=wind;ANG[a].start(e)}
// Schild vorn: normale Hiebe prallen ab. Von hinten, mit dem dritten Hieb oder dem Drehschlag kommt man durch.
const geschuetzt=(e,x,y)=>{if(!e.schild||e.offen>0||e.starr>0||e.angst>0)return false;let a=Math.abs(Math.atan2(y-e.y,x-e.x)-e.fw);while(a>Math.PI)a=Math.abs(a-TAU);return a<1.15};
const drau_=()=>Z=='welt';
const angreifer=()=>{let n=0;for(const e of gegner)if(e.z=='wind'||e.z=='sprung'||e.z=='flug')n++;return n};
function gegnerSchritt(e,dt){if(e.eis>0)return eisSchritt(e,dt);if(e.t=='puppe')return puppeSchritt(e,dt);if(e.t=='teppich')return teppichSchritt(e,dt);if(e.t=='riesen')return riesenSchritt(e,dt);if(e.art!==undefined)artSchritt(e,dt);const d=e.d,R=ROLLE[e.t];e.fl=Math.max(0,e.fl-dt);e.ruck=Math.max(0,(e.ruck||0)-dt);e.saeure=Math.max(0,e.saeure-dt);e.auf=Math.max(0,e.auf-dt*3);e.hau=Math.max(0,(e.hau||0)-dt);e.offen=Math.max(0,(e.offen||0)-dt);e.steig=Math.max(0,(e.steig||0)-dt);if(e.kx||e.ky){gehe(e,e.kx*dt,e.ky*dt,8);e.kx*=.86;e.ky*=.86;if(Math.abs(e.kx)+Math.abs(e.ky)<8)e.kx=e.ky=0}
 if(e.brand>0){e.brand-=dt;e.bn=(e.bn||0)-dt;if(e.bn<=0){e.bn=.6;treffe(e,3*pm('chili'),e.x,e.y+1,0,1);if(e.hp<=0)return}}
 if(drau_()&&S.leb.fl.still>S.spiel&&/skelett|moench/.test(e.t)&&!e.leb)e.angst=Math.max(e.angst||0,.3);e.geh=0;const dx=H.x-e.x,dy=H.y-e.y,q=hyp(dx,dy)||1;if(e.fw===undefined)e.fw=Math.atan2(dy,dx);
 if(e.starr>0){e.starr-=dt;if(e.z=='wind'){e.z='jagd';warnWeg(e)}return}e.zt-=dt;
 if(H.hp<=0&&e.z!='ruhe'&&e.z!='tief')e.z='heim';
 const lauf=(x,y,s)=>{const l=hyp(x,y)||1;e.geh=1;e.ph+=dt*s*.085;if(Math.abs(x)>4)e.bl=x<0?-1:1;e.lx=(e.lx||0)+(x/l*s-(e.lx||0))*Math.min(1,dt*8);e.ly=(e.ly||0)+(y/l*s-(e.ly||0))*Math.min(1,dt*8);gehe(e,e.lx*dt,e.ly*dt,e.r*.7)};
 if(e.angst>0){e.angst-=dt;if(e.z!='tief')e.z='jagd';lauf(-dx,-dy,d.spd*1.3);return}
 if(d.boss)return boss(e,dt,dx,dy,q,lauf);
 if(R.schild){e.schild=1;let w=Math.atan2(dy,dx)-e.fw;while(w>Math.PI)w-=TAU;while(w<-Math.PI)w+=TAU;if(e.z!='wind'&&!(e.offen>0))e.fw+=cl(w,-1.9*dt,1.9*dt)}
 const v=d.spd*(Z=='welt'&&nacht()>.5?1.15:1);
 const drau=Z=='welt',sieht=(hatEq('titan')?170:drau?(d.schwach?190:250):320)*(e.raum?1.15:1)*(hatB('leise')?.65:1)*(hatD('geistermaske')?.75:1)*(hatD('stillbuch')?.85:1)*(drau?sturmK():1),da=!e.raum||e.ruf||!DG.R[e.raum]||inRaum(DG.R[e.raum],H.x,H.y);
 if(e.z=='ruhe'){if(q<sieht&&da&&H.hp>0&&!(e.t=='schlange'&&drau&&S.leb.fl.frieden)&&!(Z=='welt'&&inDorf(H.x,H.y))){e.z='jagd';e.zt=rnd(.3,.9);e.ruf1=.6;if(drau)furchtSehen(e);let mit=!drau||e.cw>1?99:S.lv<4?1:2;for(const o of gegner)if(mit>0&&o!=e&&o.z=='ruhe'&&hyp(o.x-e.x,o.y-e.y)<(e.cw>1?380:230)){mit--;o.z='jagd';o.zt=rnd(.4,1.4);o.ruf1=.6}return}if(e.zt<0){e.zt=rnd(1.5,4);e.w=rnd()<.5?null:[e.hx+rnd(-80,80),e.hy+rnd(-60,60)]}if(e.w&&hyp(e.w[0]-e.x,e.w[1]-e.y)>12)lauf(e.w[0]-e.x,e.w[1]-e.y,v*.4);return}
 if(e.ruf1>0)e.ruf1-=dt;
 if(e.z=='heim'){const a=e.hx-e.x,b=e.hy-e.y;e.hz=(e.hz||0)+dt;if(hyp(a,b)<24||e.hz>9){e.z='ruhe';e.hz=0;e.hp=e.mx;return}lauf(a,b,v*1.2);if(q<(drau?150:240)&&H.hp>0&&hyp(a,b)<(drau?300:500)&&!(Z=='welt'&&inDorf(H.x,H.y)))e.z='jagd';return}
 if(e.z=='jagd'){if(!e.raum&&Z=='welt'&&(inDorf(H.x,H.y)||hyp(e.hx-e.x,e.hy-e.y)>(e.leb?1400:e.nest&&e.nest.chef?820:560))){e.z='heim';e.hz=0;return}
  e.pau=e.pau||{};for(const k in e.pau)if((e.pau[k]-=dt)<0)delete e.pau[k];
  if(e.zt<0&&!e.haengt&&(angreifer()<(drau?((CAMP[e.cw]?.zug||(S.lv<4?1:2))+(e.cw>1&&drall(Math.max(0,gebiet(H.x,H.y)))>5?1:0)):gegner.length>5?3:2)||e.mini)){for(const a of e.nest&&e.nest.an?e.nest.an:e.mini?R.an.slice().sort(()=>rnd()-.5):R.an){const A=ANG[a];if(q<=A.bis*(e.gr>1.3?1.2:1)&&q>=(A.von||0)&&!e.pau[a]&&(!A.wenn||A.wenn(e))){if(A.pause)e.pau[a]=A.pause;e.zwei=0;ausholen(e,a,A.wind);return}}}
  const s=(e.ks=e.ks||(rnd()<.5?-1:1));e.kt=(e.kt||rnd(1,3))-dt;if(e.kt<0){e.kt=rnd(1.2,3);e.ks=-s}
  const W=R.weg=='drauf'?48+e.r:R.weg=='kreis'?165:R.weg=='fern'?215:260;
  if(R.weg=='drauf'){if(e.offen>0)return;if(q>W)lauf(dx,dy,v);else lauf(-dy*s,dx*s,v*.3)}
  else if(q>W+50)lauf(dx-dy*s*.35,dy+dx*s*.35,v);else if(q<W-45)lauf(-dx-dy*s*.5,-dy+dx*s*.5,v*(R.weg=='kreis'?.6:.85));else{lauf(-dy*s,dx*s,v*(R.weg=='kreis'?.7:.35));e.bl=dx<0?-1:1}return}
 if(e.z=='wind'){if(e.zt<=0)ANG[e.a].los(e);return}
 if(e.z=='flug'){const k=1-Math.max(0,e.zt)/.18;e.x=lerp(e.fx,e.zx,k);e.y=lerp(e.fy,e.zy,k);if(e.zt<=0){schieben(e,12);e.offen=.9;wackel=Math.max(wackel,.15);for(let i=0;i<8;i++)staub(e.x+rnd(-30,30),e.y);ruhe(e,1.5)}return}
 if(e.z=='tief'){const s=e.zt>.0;if(s&&q>12)gehe(e,dx/q*235*dt,dy/q*235*dt,6);if(rnd()<dt*22)staub(e.x,e.y);if(!s){if(!e.auftauch){e.auftauch=.5;kreisF(e,{x:e.x,y:e.y,r:56*e.gr,wind:.5,dmg:e.dmg*1.3,stachel:1})}else if((e.auftauch-=dt)<=0){e.auftauch=0;e.offen=.8;e.steig=.4;for(let i=0;i<10;i++)staub(e.x,e.y);ruhe(e,1.1)}}return}
 if(e.z=='klebt'){e.x=H.x+16;e.y=H.y+2;e.sn=(e.sn||0)-dt;if(e.sn<0){e.sn=.5;H.hp=Math.max(1,H.hp-e.dmg*.3*schutz());e.hp=Math.min(e.mx,e.hp+e.mx*.04);zahl(H.x,H.y-90,'-'+Math.max(1,Math.round(e.dmg*.3*schutz())),'#ff7a5a',.8)}if(H.rolle>0||e.zt<0||H.hp<=0){H.egel=0;e.kx=-H.dx*420;e.ky=-H.dy*420;e.offen=1;ruhe(e,1.6)}return}
 if(e.z=='sprung'){const x=e.x,y=e.y;gehe(e,e.ax*e.vs*dt,e.ay*e.vs*dt,10);if(rnd()<.5)staub(e.x,e.y);if(!e.traf&&hyp(H.x-e.x,H.y-e.y)<30+e.r*.7){e.traf=1;const hp=H.hp;aua(e.dmg,e);if(H.hp<hp)hoehleBiss(e);if(e.saug&&H.hp<hp&&H.hp>0){e.z='klebt';e.zt=3.5;H.egel=1;sag('Ein Egel saugt sich fest! Roll dich frei.',2);return}}
  if(e.nachher&&hyp(e.x-x,e.y-y)<e.vs*dt*.35&&e.zt<.4){e.starr=1.5;e.nachher=0;wackel=.2;rausch(.15,.15,400);zahl(e.x,e.y-70,'Benommen','#ffe090',.8)}
  if(e.zt<=0||e.starr>0){e.hops=0;e.nachher=0;for(let i=0;i<4;i++)staub(e.x,e.y);ruhe(e,R.weg=='kreis'?1.7:1.1)}}}
const warnWeg=e=>{for(let i=flaechen.length;i--;)if(flaechen[i].e==e&&!flaechen[i].los&&!flaechen[i].welle)flaechen.splice(i,1)};
