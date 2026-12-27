'use strict';
/* Beute und Kraftwahl. S.am = Amulette [{k,r,an}], S.staub = Material beim Schmied, S.krK = gewählte Kräfte, S.krN = wie oft gewählt, S.krW = offene Auswahl.
   Amulette bleiben beim Tod am Helden. Es gibt sie erst nach den geführten Quests (nebenFrei). */
const AMF=['#a8e060','#78bcff','#ffd050'],AMN=['Gewöhnlich','Selten','Sagenhaft'],AMLI=['gruen','blau','gold'],AMMAX=30,AMSTAUB=[1,3,8],AMHOCH=[6,15];
const pz=n=>Math.round(n*100)+' %';
const AMU={
 gift:{n:'Giftsporn',i:'g_schleimkugel',v:[.5,.8,1.3],t:v=>'Deine Rolle hinterlässt eine Giftspur. Sie macht '+pz(v)+' eines Hiebs Schaden, immer wieder.'},
 kerbe:{n:'Dreikerbe',i:'baumscheibe',v:[.5,.75,1.1],t:v=>'Dein dritter Hieb trifft '+pz(v)+' härter.'},
 glut:{n:'Glutkern',i:'g_feuerkugel',v:[.8,1.2,1.9],t:v=>'Besonders starke Treffer explodieren und verletzen alle daneben mit '+pz(v)+' eines Hiebs.'},
 eichel:{n:'Bluteichel',i:'eichel',v:[.02,.03,.045],t:v=>'Jeder besiegte Gegner heilt dich um '+zahlK(v*100)+' % deines Lebens.'},
 irrlicht:{n:'Irrlicht im Glas',i:'flasche',v:[2,3,5],t:v=>'Jeder vierte Treffer springt als Licht auf bis zu '+v+' weitere Gegner über.'},
 igel:{n:'Igelkette',i:'kugelk',v:[1,1.6,2.6],t:v=>'Wirst du getroffen, schießen Stacheln aus dir heraus. Sie machen '+pz(v)+' eines Hiebs Schaden.'},
 feder:{n:'Windfeder',i:'tuft',v:[.3,.45,.7],t:v=>'Nach einer Rolle läufst du 2 Sekunden schneller, und dein nächster Hieb trifft '+pz(v)+' härter.'},
 fessel:{n:'Fesselwurzel',i:'i_liane',v:[1,1.6,2.4],t:v=>'Dein Drehschlag hält Gegner '+zahlK(v)+' Sekunden lang fest. Bosse nur kurz.'},
 zorn:{n:'Zornknolle',i:'knolle',v:[.25,.38,.6],t:v=>'Hast du weniger als 40 % Leben, machst du '+pz(v)+' mehr Schaden.'},
 elster:{n:'Elsterauge',i:'i_bernstein',v:[.3,.5,.9],t:v=>'Du sammelst '+pz(v)+' mehr Bernstein und ziehst Beute von weit her an.'},
 krone:{n:'Blütenkrone',i:'riesenblume',v:[.25,.4,.6],t:v=>'Nach einer Pflanzenkraft nimmst du 5 Sekunden lang '+pz(v)+' weniger Schaden.'},
 reif:{n:'Reifperle',i:'eiskristall1',v:[8,6,4],t:v=>'Jeder '+v+'. Treffer lässt den Gegner für 1,5 Sekunden erstarren. Danach ist er 4 Sekunden davor sicher, Bosse 8.'}};
if(!ATLAS.baumscheibe)AMU.kerbe.i='i_holz';if(!ATLAS.eiskristall1)AMU.reif.i='g_irrlichtfunke';
const amBild=k=>ATLAS['am_'+k]&&IMG.beute?'am_'+k:AMU[k].i;
// Was getragen wird, einmal gerechnet und gemerkt
let amW={},amS=null,amV=0;const amNeu=()=>{amS=null};
const amu=k=>{if(amS!==S.am){amS=S.am;amW={};for(const a of S.am)if(a.an&&AMU[a.k])amW[a.k]=AMU[a.k].v[a.r]}return amW[k]||0};
const amuZahl=()=>S.am.filter(a=>a.an).length,amuFrei=()=>nebenFrei()&&S.lv>=7;
function amuAn(a,an){if(an){for(const b of S.am)if(b.k==a.k)b.an=0;const w=S.am.filter(b=>b.an);if(w.length>1)w[0].an=0;a.an=1}else a.an=0;amNeu();H.hp=Math.min(H.hp,hpMax());sichern()}
/* Würfeln: nicht zweimal hintereinander dasselbe, und spätestens nach 14 Funden kommt ein sagenhaftes */
function amuWurf(min=0,plus=0){const F=S.leb.fl;F.amz=(F.amz||0)+1;let r=rnd()<.045+plus*.12+S.gebiet*.004?2:rnd()<.24+plus*.5+S.gebiet*.015?1:0;if(F.amz>=14)r=2;r=Math.max(r,min);if(r==2)F.amz=0;const hab=k=>S.am.some(a=>a.k==k&&a.r>=r);let L=Object.keys(AMU).filter(k=>k!=F.aml&&!hab(k));if(!L.length)L=Object.keys(AMU).filter(k=>k!=F.aml);const k=wahl(L);F.aml=k;return{k,r}}
function amuDrop(x,y,p=1,min=0,plus=0){if(!amuFrei()||rnd()>p)return false;const a=amuWurf(min,plus);drop('amu',x,y,1);const d=drops[drops.length-1];d.am=a;d.vx*=.5;d.vy=Math.abs(d.vy)*.5+30;d.vh=300;amuKlang(a.r);fx.push({a:'ring',x,y:y-20,t:0,d:.7,c:AMF[a.r]});return true}
const amuKlang=r=>[[523,784],[523,659,988],[523,659,784,1046,1318]][r].forEach((f,i)=>setTimeout(()=>piep(f,.35+r*.15,'triangle',.09),i*(r==2?110:95)));
function amuNimm(a){const F=S.leb.fl,q=AMU[a.k],o={k:a.k,r:a.r,an:0};let platz=amuZahl()<2&&!S.am.some(b=>b.an&&b.k==a.k);S.am.push(o);if(platz)amuAn(o,1);amNeu();amuKlang(a.r);for(let i=0;i<10+a.r*12;i++)funke(H.x+rnd(-40,40),H.y-rnd(100),AMF[a.r]);
 if(S.am.length>AMMAX){const w=S.am.filter(b=>!b.an&&b!=o).sort((x,y)=>x.r-y.r)[0];if(w){S.am.splice(S.am.indexOf(w),1);S.staub+=AMSTAUB[w.r];fund_('i_salz','Amulettstaub',AMSTAUB[w.r])}}
 fund_(amBild(a.k),q.n,0,AMF[a.r]);S.amNeu=1;if(!F.amerst){F.amerst=1;spaeter.push({t:.7,f:()=>panel('amfund',o)})}else if(a.r==2)gross(q.n,'Sagenhaftes Amulett. '+(o.an?'Du trägst es schon.':'Du findest es im Menü.'),AMF[2])}
// Liegt beim Verlassen noch eins am Boden, geht es nicht verloren
const amuRest=()=>{for(const d of drops)if(d.a=='amu'&&!d.weg){d.weg=1;amuNimm(d.am)}};

/* ---------- Wirkungen von Amuletten und Kräften ---------- */
const KRAFT={
 welle:{n:'Wurzelwelle',i:'stachel2',t:'Dein dritter Hieb schickt eine Welle aus Wurzeln nach vorn.'},
 bombe:{n:'Samenbombe',i:'i_sandb',t:'Wo du losrollst, bleibt ein Samen liegen und platzt kurz darauf.'},
 zeitsaft:{n:'Zeitsaft',i:'i_mond',t:'Weichst du im letzten Moment aus, trifft dein nächster Hieb dreimal so hart.'},
 sog:{n:'Strudel',i:'tuft',t:'Dein Drehschlag zieht erst alle Gegner heran und trifft dann.'},
 irr:{n:'Irrlichtfreund',i:'g_irrlichtfunke',t:'Ein Irrlicht kreist um dich und greift von selbst an.'},
 samen:{n:'Samenregen',i:'i_loewe',t:'Jede Pflanzenkraft lässt vier Samen fliegen, die ihr Ziel selbst suchen.'},
 rausch:{n:'Jagdfieber',i:'i_falle',t:'Jeder besiegte Gegner macht dich 7 Sekunden lang stärker, bis zu 30 % mehr Schaden.'},
 bluete:{n:'Letzte Blüte',i:'lichtblume',t:'Fällst du unter 30 % Leben, erstarrt alles um dich, und du heilst. Einmal in 60 Sekunden.'},
 wild:{n:'Wilder Trieb',i:'dornenball',t:'Du machst 25 % mehr Schaden, hast aber 15 % weniger Leben.'},
 borke:{n:'Uralte Borke',i:'i_holz',t:'Du nimmst 20 % weniger Schaden, läufst aber 5 % langsamer.'},
 lang:{n:'Lange Wurzeln',i:'i_liane',max:2,t:'Deine Hiebe reichen 15 % weiter.'},
 schnell:{n:'Flinke Hiebe',i:'hieb1',max:2,t:'Du schlägst 10 % schneller zu.'},
 leicht:{n:'Leichter Fuß',i:'i_bambus',max:2,t:'Deine Rollen laden 20 % schneller nach.'},
 durst:{n:'Durstige Wurzeln',i:'heilfrucht',max:2,t:'Dein dritter Hieb heilt dich um 1,5 % deines Lebens, wenn er trifft.'}};
for(const k in KRAFT)if(!ATLAS[KRAFT[k].i])KRAFT[k].i='i_samen';
const K=k=>S.krK[k]||0,krMax=Object.values(KRAFT).reduce((a,q)=>a+(q.max||1),0);
// Die erste Wahl kommt mit Level 8, danach alle vier Level
const kraftOffen=()=>nebenFrei()?Math.max(0,Math.min(krMax,Math.floor((S.lv-4)/4))-S.krN):0;
let KSP=0,kraftT=0,amuAn_=0;
function kraftWahl(){if(!S.krW.length||S.krW.some(k=>!KRAFT[k]||K(k)>=(KRAFT[k].max||1))){const L=Object.keys(KRAFT).filter(k=>K(k)<(KRAFT[k].max||1)).sort(()=>rnd()-.5),neuK=L.filter(k=>!['lang','schnell','leicht','durst'].includes(k));/* mindestens eine Karte, die etwas Neues bringt */const w=neuK.slice(0,1);for(const k of L)if(w.length<3&&!w.includes(k))w.push(k);S.krW=w.sort(()=>rnd()-.5)}return S.krW}
const amuKraft=()=>(H&&H.hp<hpMax()*.4?1+amu('zorn'):1)*(K('wild')?1.25:1)*(H&&H.rauschT>0?1+.06*H.rauschN:1)*(H&&H.segen>0?1.35:1);
const kraftLeben=()=>K('wild')?.85:1,kraftSchutz=()=>(K('borke')?.8:1)*(H&&H.kroneT>0?1-amu('krone'):1),kraftTempo=()=>(K('borke')?.95:1)*(H&&H.federT>0?1.25:1)*(H&&H.segen>0?1.12:1),kraftHieb=()=>1-.1*K('schnell'),kraftWeit=()=>1+.15*K('lang');
function amuHieb(e,s,k){if(k==2)s*=1+amu('kerbe');if(H.federS>0){s*=1+amu('feder');H.federN=1}if(H.saftT>0){s*=3;H.saftN=1;zahl(e.x,e.y-104,'Zeitsaft','#a0f0e8',1.1)}return s}
// nach dem ganzen Schlag, damit er alle getroffenen Gegner gleich hart trifft
function amuNach(n,k){if(H.federN){H.federS=0;H.federN=0}if(H.saftN){H.saftT=0;H.saftN=0}if(k==2){if(n&&K('durst'))heil(hpMax()*.015*K('durst'));if(K('welle'))wurzelWelle()}}
function wurzelWelle(){const a=H.ha,l=330;for(let i=1;i<6;i++)flaechen.push({stachel:1,nur:1,still:1,x:H.x+Math.cos(a)*i*62,y:H.y+Math.sin(a)*i*62,r:46,t:-i*.05,wind:.02,dmg:0});rausch(.25,.12,420);amuAn_=1;for(const e of gegner.slice()){const x=e.x-H.x,y=e.y-H.y,u=x*Math.cos(a)+y*Math.sin(a),v=Math.abs(-x*Math.sin(a)+y*Math.cos(a));if(u>30&&u<l+e.r&&v<46+e.r)treffe(e,hieb()*.9,H.x,H.y,1)}amuAn_=0}
function amuTreff(e,s,kr,still){if(still||amuAn_||e.t=='puppe'&&!e.ev)return;amuAn_=1;try{const o=(r,f,n=99)=>{for(const q of gegner.slice().sort((a,b)=>hyp(a.x-e.x,a.y-e.y)-hyp(b.x-e.x,b.y-e.y)))if(q!=e&&q.hp>0&&n>0&&hyp(q.x-e.x,q.y-e.y)-q.r<r){n--;f(q)}};
 if(kr&&amu('glut')&&!(H.glutT>0)){H.glutT=.25;fx.push({a:'bumm',x:e.x,y:e.y,t:0,d:.3,k:.6});o(115,q=>treffe(q,hieb()*amu('glut'),e.x,e.y))}
 if(amu('irrlicht')&&(H.irrN=(H.irrN||0)+1)%4==0){let v=e;o(330,q=>{fx.push({a:'blitz',x:v.x,y:v.y-34,X:q.x,Y:q.y-34,t:0,d:.28});v=q;treffe(q,hieb()*.7,e.x,e.y)},amu('irrlicht'));if(v!=e)piep(1100,.16,'sine',.06,500)}
 if(amu('reif')&&(H.reifN=(H.reifN||0)+1)>=amu('reif')&&e.hp>0&&!(e.reifT>zeit)){H.reifN=0;e.reifT=zeit+(e.d.boss?8.5:5.5);e.starr=Math.max(e.starr||0,e.d.boss?.5:1.5);for(let i=0;i<8;i++)funke(e.x+rnd(-20,20),e.y-rnd(60),'#c8f0ff');zahl(e.x,e.y-100,'Erstarrt','#c8f0ff',.8)}}finally{amuAn_=0}}
function amuTot(e){if(e.t=='puppe'||e.ruf&&!e.d.boss)return;if(amu('eichel')&&H.hp>0)heil(hpMax()*amu('eichel'));if(K('rausch')){H.rauschN=Math.min(5,H.rauschT>0?H.rauschN+1:1);H.rauschT=7}
 if(DG&&DG.z>5)return;if(e.d.boss)amuDrop(e.x,e.y+20,1,S.dst[DG?DG.z:0]?0:1,1);else if(e.zwischen)amuDrop(e.x,e.y,.6,0,.4);else if(e.mini)amuDrop(e.x,e.y,.65,0,.4);else if(e.t=='mimik')amuDrop(e.x,e.y,.45,0,.3);else if(e.gr==1.25)amuDrop(e.x,e.y,.22);else if(!e.d.schwach)amuDrop(e.x,e.y,.012);if(amu('elster')&&!e.ev&&rnd()<amu('elster'))drop('bern',e.x,e.y,Math.max(1,Math.round(1.6*Math.sqrt((e.f||GF[0]).x))))}
function amuRolle(){if(K('bombe'))schuss.push({s:'i_sandb',x:H.x,y:H.y,x0:H.x,y0:H.y,x1:H.x,y1:H.y,t:0,bogen:.7,art:'samen',m:1});if(amu('feder')){H.federT=2.3;H.federS=2.8}H.spurN=0}
function amuPlatzt(s){T.feuer();fx.push({a:'bumm',x:s.x1,y:s.y1,t:0,d:.35,k:.75});amuAn_=1;for(const e of gegner.slice())if(hyp(e.x-s.x1,(e.y-s.y1)*1.3)<100+e.r)treffe(e,hieb()*1.5,s.x1,s.y1,1);amuAn_=0}
function amuDreh(){if(K('sog')){for(const e of gegner)if(!e.d.boss&&!e.ev&&e.z!='tief'&&e.z!='klebt'&&hyp(e.x-H.x,e.y-H.y)<330){const d=hyp(e.x-H.x,e.y-H.y)||1,q=Math.max(0,d-62);gehe(e,(H.x-e.x)/d*q,(H.y-e.y)/d*q,8);e.kx=e.ky=0}fx.push({a:'ring',x:H.x,y:H.y-10,t:0,d:.35,c:'#c8f060'})}}
const amuDrehTreff=e=>{const v=amu('fessel');if(v&&e.hp>0){e.starr=Math.max(e.starr||0,e.d.boss?.35:v);for(let i=0;i<5;i++)fx.push({a:'teil',x:e.x+rnd(-20,20),y:e.y-8,vx:rnd(-60,60),vy:rnd(-140,-40),t:0,d:.5,c:'#5c9a44'})}};
function amuAua(){if(amu('igel')&&!(H.igelT>0)){H.igelT=.8;fx.push({a:'stern',x:H.x,y:H.y-34,t:0,d:.3});amuAn_=1;for(const e of gegner.slice())if(hyp(e.x-H.x,e.y-H.y)-e.r<170)treffe(e,hieb()*amu('igel'),H.x,H.y,1);amuAn_=0}
 if(K('bluete')&&H.hp>0&&H.hp<hpMax()*.3&&!(H.blueT>0)){H.blueT=60;heil(hpMax()*.2);H.unv=1.2;for(const e of gegner)if(hyp(e.x-H.x,e.y-H.y)<520){e.starr=Math.max(e.starr||0,e.d.boss?1.2:2.5);if(e.z=='wind'){e.z='jagd';warnWeg(e)}}fx.push({a:'ring',x:H.x,y:H.y-40,t:0,d:.9,c:'#ffb0e0'});T.pflanze();zahl(H.x,H.y-130,'Letzte Blüte','#ffb0e0',1.2)}}
function amuPflanze(){if(amu('krone')){H.kroneT=5}if(K('samen'))for(let i=0;i<4;i++){const a=i/4*TAU+.4;schuss.push({s:'i_loewe',such:1,x:H.x,y:H.y,vx:Math.cos(a)*170,vy:Math.sin(a)*170,t:0,m:pm('loewe')*.8})}}
function amuSchritt(dt){if(H.egel&&!gegner.some(e=>e.z=='klebt'))H.egel=0;if(H.faden&&!gegner.includes(H.faden.e))H.faden=null;for(const k of['federT','federS','saftT','rauschT','kroneT','glutT','igelT','blueT','segen'])H[k]=Math.max(0,(H[k]||0)-dt);
 if(H.rolle>0&&amu('gift')&&(H.spurN=(H.spurN||0)-dt)<0){H.spurN=.09;flaechen.push({gift:1,x:H.x,y:H.y,r:52,t:0,d:3,n:.15,m:hieb()*amu('gift')/22})}
 if(K('irr')&&H.hp>0){H.irW=(H.irW||0)+dt*2.6;H.irT=(H.irT||0)-dt;if(H.irT<0){const e=naechster(H.x,H.y,300);if(e&&e.z!='ruhe'&&e.z!='tief'){H.irT=1.1;const[x,y]=irrOrt();fx.push({a:'blitz',x,y,X:e.x,Y:e.y-34,t:0,d:.22});amuAn_=1;treffe(e,hieb()*.55,x,y+30);amuAn_=0}else H.irT=.2}}
 // Kraftwahl erst zeigen, wenn es ruhig ist
 if(kraftOffen()&&KSP!=S.lv&&H.hp>0&&!FLIEH&&!MUM.los&&!(DG&&DG.sieg)&&!danach.length&&!gegner.some(e=>e.z!='ruhe'&&e.z!='heim'&&e.t!='puppe')&&!(EV&&EV.st==1)){if((kraftT+=dt)>1.6){kraftT=0;KSP=S.lv;panel('kraft')}}else kraftT=0}
const irrOrt=()=>[H.x+Math.cos(H.irW||0)*46,H.y-46+Math.sin(H.irW||0)*20];

/* ---------- Bild ---------- */
function amuMalen(){const an=drops.filter(d=>d.a=='amu'&&!d.weg&&sicht(d.x,d.y,300));if(K('irr')&&H.hp>0){const[x,y]=irrOrt();g.globalAlpha=.8;g.drawImage(schein.tuerkis,x-cx-24,y-cy-24,48,48);g.globalAlpha=1}for(const d of an){const r=d.am.r,k=Math.min(1,d.t*2.5)*(.8+.2*Math.sin(zeit*4)),h=[230,300,430][r],b=[22,28,38][r],x=d.x-cx,y=d.y-cy;g.globalAlpha=k*[.7,.85,1][r];g.drawImage(schein[AMLI[r]],x-b,y-h,b*2,h*1.16);g.drawImage(schein[AMLI[r]],x-b*.45,y-h*.9,b*.9,h*1.05);g.drawImage(schein[AMLI[r]],x-60,y-38,120,64);g.globalAlpha=1;if(rnd()<.12+r*.1)funke(d.x+rnd(-22,22),d.y-rnd(60),AMF[r])}}
function amuFx(f,x,y,k){if(f.a=='blitz'){const X=f.X-cx,Y=f.Y-cy,a=[[x,y]];for(let i=1;i<5;i++)a.push([lerp(x,X,i/5)+Math.sin(i*7+f.x)*12,lerp(y,Y,i/5)+Math.cos(i*5+f.y)*12]);a.push([X,Y]);for(const[b,c]of[[8,'#1c5a78'],[4,'#8ce0ff'],[2,'#ffffff']]){g.globalAlpha=1-k;g.strokeStyle=c;g.lineWidth=b;g.beginPath();a.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}}
 if(f.a=='stern'){g.globalAlpha=1-k;for(let i=0;i<14;i++){const a=i/14*TAU,r=30+k*140;g.strokeStyle='#17131c';g.lineWidth=8;for(let j=0;j<2;j++){g.beginPath();g.moveTo(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.45);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*.75);g.stroke();g.strokeStyle='#e0d8b0';g.lineWidth=4}}}}

/* ---------- Fenster ---------- */
let amSel=null;
function amZettel(b,o,knoepfe){const q=AMU[o.k],d=el('div','aminfo');d.append(ico(amBild(o.k),56));const t=el('div'),n=el('b','',q.n);n.style.color=AMF[o.r];t.append(n,el('small','',AMN[o.r]+(o.an?', getragen':'')),el('p','',q.t(q.v[o.r])));if(knoepfe)t.append(reihe(...knoepfe));d.append(t);b.append(d)}
function amGitter(L,f){const w=el('div','amgit');for(const o of L){const k=knopf('',()=>f(o));k.className='amk'+(o.an?' an':'')+(o==amSel?' wahl':'');k.style.setProperty('--f',AMF[o.r]);k.append(ico(amBild(o.k),38));if(o.an)k.append(el('i','','✓'));k.setAttribute('aria-label',AMU[o.k].n+', '+AMN[o.r]+(o.an?', getragen':''));w.append(k)}return w}
const amSort=()=>S.am.slice().sort((a,b)=>(b.an|0)-(a.an|0)||b.r-a.r||(a.k<b.k?-1:1));
function gross(t,s,f){const d=$('gross');d.replaceChildren(el('b','',t),el('span','',s||''));d.firstChild.style.color=f||'';d.classList.remove('an');void d.offsetWidth;d.classList.add('an');clearTimeout(d._t);d._t=setTimeout(()=>d.classList.remove('an'),3400)}
/* Kleine Fundzeilen am Rand. Gleiche Dinge kurz hintereinander zählen zusammen */
function fund_(bild_,name,n=0,f=''){const w=$('funde'),j=performance.now();let z=[...w.children].find(z=>z._n==name&&n&&j-z._j<2200);if(z){z._z+=n;z.lastChild.textContent='+'+z._z+' '+name}else{z=el('div','fundz');z._n=name;z._z=n;z.append(ico(bild_,22),el('span','',(n?'+'+n+' ':'')+name));if(f)z.style.color=f;w.append(z);while(w.children.length>4)w.firstChild.remove()}z._j=j;clearTimeout(z._t);z._t=setTimeout(()=>z.remove(),n?2400:4200)}
Object.assign(FENSTER,{
 amulette(b,kopf,P){S.amNeu=0;const L=amSort();if(!L.includes(amSel))amSel=L[0]||null;P('Du kannst zwei Amulette tragen. Sie bleiben bei dir, auch wenn du fällst. Was du nicht brauchst, macht der Käferschmied zu Staub.');if(!L.length)return P(amuFrei()?'Du hast noch keins. Große Camps, Anführer, Bosse und Truhen verstecken manchmal eins.':'Du hast noch keins. Im Wald erzählt man, dass manche Tote etwas um den Hals tragen.');
  const o=amSel;b.append(amGitter(L,q=>{amSel=q;panel('amulette')}));amZettel(b,o,[knopf(o.an?'Ablegen':'Anlegen',()=>{amuAn(o,!o.an);T.nimm();panel('amulette')})])},
 amschmiede(b,kopf,P){b.classList.add('breit');kopf('Amulette beim Käferschmied');const L=amSort();if(!L.includes(amSel))amSel=L[0]||null;P('Amulettstaub: '+S.staub+'. Aus Amuletten wird Staub, und mit Staub werden andere Amulette stärker.');if(!L.length)return P('Bring mir erst eins mit.');const o=amSel,weg=S.am.filter(a=>!a.an&&a.r==0);b.append(amGitter(L,q=>{amSel=q;panel('amschmiede')}));
  const k=[];if(o.r<2)k.push(knopf('Zu „'+AMN[o.r+1]+'“ machen ('+AMHOCH[o.r]+' Staub)',()=>{S.staub-=AMHOCH[o.r];o.r++;amNeu();amuKlang(o.r);sichern();panel('amschmiede')},S.staub<AMHOCH[o.r]));k.push(knopf('Einschmelzen (+'+AMSTAUB[o.r]+' Staub)',()=>{S.am.splice(S.am.indexOf(o),1);S.staub+=AMSTAUB[o.r];amNeu();T.nimm();sichern();panel('amschmiede')},o.an));amZettel(b,o,k);if(o.r<2)P('Danach: '+AMU[o.k].t(AMU[o.k].v[o.r+1]));
  b.append(reihe(knopf('Zurück zur Schmiede',()=>panel('schmiede')),...(weg.length>1?[knopf('Alle '+weg.length+' gewöhnlichen einschmelzen, die du nicht trägst',()=>{S.am=S.am.filter(a=>!weg.includes(a));S.staub+=weg.length;amNeu();T.nimm();sichern();panel('amschmiede')})]:[])))},
 amfund(b,kopf,P,x){const o=x[0],q=AMU[o.k];b.className='start';const n=el('h2','',q.n);n.style.color=AMF[o.r];b.append(ico(amBild(o.k),80),n,el('p','',q.t(q.v[o.r])),el('p','','Das ist ein Amulett. Zwei kannst du tragen, und du behältst sie auch, wenn du fällst. Grün ist gewöhnlich, Blau selten, Gold sagenhaft.'),reihe(knopf('Weiter',zu)))},
 kraft(b,kopf,P){const n=kraftOffen(),W=kraftWahl();b.className='start kraftw';b.append(el('h2','','Etwas in dir wächst'),el('p','',n>1?'Wähle eine Kraft. Danach darfst du noch '+(n-1)+'-mal wählen.':'Wähle eine Kraft. Sie bleibt für immer bei dir.'));const w=el('div','kraefte');for(const k of W){const q=KRAFT[k],c=knopf('',()=>{if(!kraftOffen())return zu();const alt=hpMax();S.krK[k]=K(k)+1;S.krN++;S.krW=[];H.hp=Math.min(hpMax(),H.hp+Math.max(0,hpMax()-alt));T.neuePflanze();for(let i=0;i<24;i++)funke(H.x+rnd(-50,50),H.y-rnd(110),'#c8f060');sichern();if(kraftOffen())panel('kraft');else{zu();gross(q.n,'Neue Kraft')}});c.className='kraftk';c.append(ico(q.i,52),el('b','',q.n+(K(k)?' II':'')),el('small','',q.t));w.append(c)}b.append(w,reihe(Object.assign(knopf('Später wählen',zu),{className:'leise'})))}});
// Im Baumfenster: gewählte Kräfte und die offene Wahl
function kraftListe(b){const n=kraftOffen(),L=Object.keys(S.krK).filter(k=>KRAFT[k]);if(n)b.append(reihe(knopf('Kraft wählen'+(n>1?' ('+n+')':''),()=>panel('kraft'))));if(L.length){b.append(el('h2','zwi','Deine Kräfte'));for(const k of L)b.append(zeile(ico(KRAFT[k].i,36),KRAFT[k].n+(K(k)>1?' II':''),KRAFT[k].t,el('span','')))}}
