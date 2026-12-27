'use strict';
// Dungeons: baut aus den Daten in raeume.js Räume, Tore und Rätsel. Gelöstes wird als Zeichen gemerkt (DG.an) und bleibt bis zum Sieg über den Boss gespeichert.
let DG=null,BW_raum=null;
const DING={siegel:1.6,schluessel:1.5,griff:1.5,scherbe:1.5,i_samen:1.2},FEUERZEIT=60;
const inOval=(q,x,y,m=0)=>((x-(q.x0+q.x1)/2)/((q.x1-q.x0)/2-m))**2+((y-(q.y0+q.y1)/2)/((q.y1-q.y0)/2-m))**2<1;
const inRaum=(q,x,y,m=0)=>x>q.x0+m&&x<q.x1-m&&y>q.y0+m&&y<q.y1-m&&(!q.o||inOval(q,x,y,m));
const nass=w=>!DG.an[w.weg];
// Fester Boden, ohne Rücksicht auf Tore und Wasser
const dgBoden=(x,y)=>DG.lauf.some(r=>x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1&&(!r.o||inOval(r,x,y)));
const dgFlug=(x,y)=>dgBoden(x,y)&&!(DG.sperr&&DG.sperr(x,y))&&!DG.tore.some(t=>!t.auf&&(t.quer?Math.abs(x-t.x)<32&&Math.abs(y-t.y)<90:Math.abs(y-t.y)<32&&Math.abs(x-t.x)<90));
const dgOk=(x,y)=>dgFlug(x,y)&&!DG.wasser.some(w=>x>w.x0&&x<w.x1&&y>w.y0&&y<w.y1&&nass(w));
// Punkt in den Bossraum holen
function imBossraum(x,y){const q=DG.boss,mx=(q.x0+q.x1)/2,my=(q.y0+q.y1)/2;x=cl(x,q.x0+60,q.x1-60);y=cl(y,q.y0+90,q.y1-40);for(let i=0;i<20&&!inRaum(q,x,y,50);i++){x=lerp(x,mx,.1);y=lerp(y,my,.1)}return[x,y]}

function baueDungeon(z,stufe){const B=dgPlan(z,stufe),du=DU[z],r=zufall(z*97+stufe*13+5),sp=stufe%2==0,X=x=>sp?B.w-x:x,o=new Ort(B.w,B.h),raum=[],lauf=[],key=z+'_'+stufe;
 S.dgs=S.dgs||{};if(S.dgs.k!=key){const alt=S.dgs;S.dgs=S.dgalt&&S.dgalt.k==key?S.dgalt:{k:key,an:[]};if(z>5!=+(alt.k||'0')[0]>5)S.dgalt=alt}
 const D=DG={z,stufe,B,o,X,sp,lauf,raum,fallen:[],tore:[],wasser:[],an:{},dinge:[],R:{},gesehen:{},welle:0,ver:0,amb:B.amb||du.amb,sand:[]};for(const k of S.dgs.an)D.an[k]=1;const F=D.fest=!!(S.vor==key);
 if(F)for(const q of B.dinge)if(q.z)D.an[q.z]=1;
 for(const n in B.raeume){const q=B.raeume[n],[a,y0,b,y1]=q.r,x0=X(sp?b:a),x1=x0+b-a;raum.push([x0/2,y0/2,(b-a)/2,(y1-y0)/2,q.tep?1:0,X((a+b)/2)/2,q.o?1:0,q.boden||'']);const R={id:n,n:q.n,x0,x1,y0,y1,o:q.o,geheim:q.geheim};D.R[n]=R;lauf.push({x0:x0+22,x1:x1-22,y0:y0+16,y1:y1-10,o:q.o})}
 D.boss=D.R.boss;D.gang=[];
 for(const[a,y0,b,y1,w,tep]of B.gaenge){const x0=X(sp?b:a),x1=x0+b-a;raum.push([x0/2,y0/2,(b-a)/2,(y1-y0)/2,tep?1:0,(x0+x1)/4,0,'']);D.gang.push([x0,y0,x1,y1]);lauf.push(w=='w'?{x0:x0-40,x1:x1+40,y0:y0+16,y1:y1-10}:{x0:x0+22,x1:x1-22,y0:y0-40,y1:y1+40})}
 const geh='geheim'+key;for(const q of B.tore){const t={...q,x:X(q.x),auf:0};const off=q.dorn||q.riss?S.offen[geh+q.id]:q.braucht.every(k=>D.an[k]);if(off)t.auf=1;else t.d=o.D(q.s,t.x,q.y+(q.quer?74:36));D.tore.push(t)}
 // Lichter: zwei bis vier Leuchter je Raum
 const L=(x,y)=>{o.D(z==5?'eislaterne':'licht',x,y);o.F(x,y-6,28,14);o.L(x,y-40,210,du.li)},dunkel=z==2;
 for(const n in D.R){const q=D.R[n],mx=(q.x0+q.x1)/2,w=q.x1-q.x0,h=q.y1-q.y0;if(dunkel&&/^(sw|nw|no|so)$/.test(n))continue;o.L(mx,(q.y0+q.y1)/2,Math.min(430,w*.5),dunkel?'tuerkis':'weiss',dunkel?.12:.4);if(q.o){for(const a of[-2.4,-.74,.74,2.4])L(mx+Math.cos(a)*w*.42,(q.y0+q.y1)/2+Math.sin(a)*h*.4)}else{L(q.x0+44,q.y0+52);L(q.x1-44,q.y0+52);if(h>600){L(q.x0+44,q.y1-30);L(q.x1-44,q.y1-30)}}}
 const q=D.boss,bx=(q.x0+q.x1)/2;if(z<4&&!q.o){o.D('altar',bx,q.y0+110);o.F(bx,q.y0+80,84,30)}o.L(bx,q.y0+60,260,du.li);
 D.vor=[X(B.vor[0]),B.vor[1]];D.start=[X(B.start[0]),B.start[1]];o.D('teleporter',D.start[0],D.start[1]+20);o.F(D.start[0],D.start[1]+5,85,26);o.L(D.start[0],D.start[1]-50,200,'tuerkis');o.T(D.start[0],D.start[1]+40,105,'Dungeon verlassen',()=>raus(),{});
 for(const d of B.dinge)ART[d.a]&&ART[d.a](D,{...d,x:d.x===undefined?undefined:X(d.x),p:d.p&&d.p.map(([x,y])=>[X(x),y]),r:Array.isArray(d.r)?[X(sp?d.r[2]:d.r[0]),d.r[1],X(sp?d.r[0]:d.r[2]),d.r[3]]:d.r},o,r);
 // Krüge an den Rand
 for(const n in D.R){const q=D.R[n];if(n=='boss')continue;for(let i=0,k=0;i<14&&k<3;i++){const x=q.x0+50+r()*(q.x1-q.x0-100),y=q.y0+(r()<.6?80:q.y1-q.y0-40);let ok=inRaum(q,x,y,30)&&!D.gang.some(g=>x>g[0]-50&&x<g[2]+50&&y>g[1]-90&&y<g[3]+90)&&!D.wasser.some(w=>x>w.x0-20&&x<w.x1+20&&y>w.y0-20&&y<w.y1+20)&&hyp(x-D.start[0],y-D.start[1])>150;o.fest.um(x-60,y-60,x+60,y+60,f=>{if(hyp(f.x-x,f.y-y)<Math.max(f.a,f.b)+28)ok=false});if(ok){krug(o,x,y);k++}}}
 if(F)brunnenDa();tiefenBau(D,o);BW_raum={k:du.k,r:raum,sd:z*11+stufe};return o}

/* Arten von Dingen in den Räumen. Jede bekommt den Dungeon D, die Daten d, den Ort o. */
const ART={
 kerze(D,d,o){d.d=o.D(D.an[d.z]?'kerze1':'kerze0',d.x,d.y);o.F(d.x,d.y-6,16,10);if(D.an[d.z])o.L(d.x,d.y-60,130,'warm');D.dinge.push(d);d.zeichen=k=>{if(k==d.z){d.d.s='kerze1';o.L(d.x,d.y-60,130,'warm');for(let i=0;i<12;i++)funke(d.x,d.y-70,'#ffe090')}}},
 deko(D,d,o){for(const[x,y]of d.p){o.D(d.s,x,y,d.flach?{flach:1}:{klein:!d.hart});if(d.hart)o.F(x,y-6,d.s=='steinkopf'?40:d.s=='dornen'?70:24,d.s=='steinkopf'?20:16);if(d.licht)o.L(x,y-14,110,d.licht,.9)}},
 gedenk(D,d,o){o.D('gedenk',d.x,d.y);o.F(d.x,d.y-8,30,16);o.L(d.x,d.y-50,140,'lila',.8);o.T(d.x,d.y+10,85,'Lesen',()=>sag(d.s,6))},
 truhe(D,d,o){const st=D.stufe;truhe(o,'dg'+D.z+'_'+st+d.id,d.x,d.y,{dueng:d.dueng+st*2,bern:Math.round(d.bern*(1+(st-1)*.35))})},
 // Lied nachspielen: Glocken leuchten der Reihe nach auf, dann in derselben Folge anschlagen
 glocken(D,d,o){const n=Math.min(7,2+D.stufe),r=zufall(D.z*31+D.stufe*7+Date.now()%997);d.lied=[];while(d.lied.length<n){const k=r()*4|0;if(k!=d.lied[d.lied.length-1])d.lied.push(k)}d.nr=0;d.spiel=-1;d.g=d.p.map(([x,y],i)=>{o.F(x,y-8,30,16);o.L(x,y-50,90,'gold',.5);return{x,y,i,an:0,d:o.D('glocke',x,y)}});D.dinge.push(d);const[hx,hy]=[D.X(640),1290];
  if(!D.an[d.z]){o.D('gedenk',hx,hy);o.F(hx,hy-8,30,16);o.L(hx,hy-50,130,'gold',.7);o.T(hx,hy+10,85,'Glockenlied anhören',()=>{if(gegner.some(e=>e.raum==d.raum&&!e.ruf))return sag('Hier ist es noch nicht still genug. Besiege erst die Mönche.');d.nr=0;d.spiel=.5;d.sn=0;d.kennt=1},{wenn:()=>!D.an[d.z]})}
  const laeuten=(g,l=1)=>{g.an=.42;g.d.s='glockean';piep([392,494,587,784][g.i],.7,'triangle',.13*l);piep([784,988,1174,1568][g.i],.4,'sine',.04*l);fx.push({a:'ring',x:g.x,y:g.y-50,t:0,d:.4,c:'#ffe090'})};
  d.schritt=dt=>{for(const g of d.g)if(g.an>0&&(g.an-=dt)<=0)g.d.s='glocke';if(d.spiel>0&&(d.spiel-=dt)<=0){if(d.sn<d.lied.length){laeuten(d.g[d.lied[d.sn++]]);d.spiel=.62}else{d.spiel=-1;d.hz=.4;sag('Jetzt du! Schlag die Glocken in derselben Reihenfolge.')}}};
  // Nach zwei Fehlern leuchtet die nächste richtige Glocke auf
  const alt=d.schritt;d.schritt=dt=>{alt(dt);if(d.fehl>1&&d.kennt&&d.spiel<0&&!D.an[d.z]&&(d.hz=(d.hz||0)-dt)<0){d.hz=1.1;const q=d.g[d.lied[d.nr]];if(q)fx.push({a:'ring',x:q.x,y:q.y-50,t:0,d:.7,c:'#c8f060'})}};
  d.hieb=nahe=>D.an[d.z]?[]:d.g.filter(g=>nahe(g.x,g.y)).map(g=>[g,()=>{if(d.spiel>0||g.an>.1)return;if(!d.kennt)return sag('Hör dir zuerst das Lied am Stein vor den Glocken an.');laeuten(g);if(d.lied[d.nr]==g.i){if(++d.nr>=d.lied.length){dgZeichen(d.z,d.t);ereignis('ruine')}}else{d.nr=0;d.fehl=(d.fehl||0)+1;T.aua();d.spiel=1.3;d.sn=0;sag(d.fehl>1?'Falscher Ton! Hör noch einmal zu. Danach leuchtet immer die richtige Glocke.':'Falscher Ton! Hör noch einmal gut zu.');if(D.stufe>1)for(const s of[-1,1]){const x=g.x+s*70,y=g.y+110;if(dgOk(x,y))dgSpawn(DU[D.z].mob[0],x,y,{z:'jagd',ruf:1})}}}])},
 feld(D,d){const[a,b,c,e]=d.r,p=Math.max(1.9,3.2-D.stufe*.14);let j=0;for(let y=b;y<=e;y+=d.dy||9999,j++){let i=0;for(let x=a;x<=c;x+=d.dx||9999,i++){if(d.art=='schuss'){if(i%2==0)D.fallen.push({t:'schuss',x,y,ph:i*.4,p,vx:0,vy:d.vy})}else{if(d.muster=='schach'&&(i+j)%2)continue;D.fallen.push({t:'stachel',x,y,p,ph:d.muster=='zusammen'?0:d.muster=='gegen'?p/2:d.muster=='reihe'?j*p/3:(i+j)*p/5})}}}},
 speier(D,d){D.fallen.push({t:'schuss',x:d.x,y:d.y,ph:d.ph||0,p:Math.max(1.5,2.4-D.stufe*.12),vx:0,vy:d.vy,still:1})},
 // Alle Gegner eines Raums besiegen
 raeumen(D,d){D.dinge.push(d);d.schritt=()=>{if(!D.an[d.z]&&(!d.nach||D.an[d.nach])&&!gegner.some(e=>e.raum==d.raum))dgZeichen(d.z,d.t)}},
 // Gegenstand taucht auf, wenn sein Vorzeichen da ist
 fund(D,d){D.dinge.push(d);d.schritt=()=>{if(d.da||D.an[d.z]||!D.an[d.nach])return;d.da=1;for(let i=0;i<14;i++)funke(d.x+rnd(-30,30),d.y-rnd(60),'#ffe090');T.pflanze();drops.push({a:d.s,x:d.x,y:d.y,n:1,vx:0,vy:0,t:0,h:60,vh:0,ding:d})}},
 amtor(D,d){D.dinge.push(d);d.schritt=()=>{if(D.an[d.z])return;if(hyp(H.x-d.x,H.y-d.y)<d.r){if(D.an[d.nach])dgZeichen(d.z)}}},
 // Mehrere Angriffe hintereinander, beginnt beim Betreten
 wellen(D,d){D.dinge.push(d);d.w=0;d.t0=.6;const q=D.R[d.raum],n=d.n+(D.stufe>3?1:0);d.schritt=dt=>{if(D.an[d.z])return;if(!d.los){if(inRaum(q,H.x,H.y-10,60)&&!gegner.some(e=>e.raum==d.raum&&!e.ruf)){d.los=1;sag(d.start);T.tot();wackel=.2;D.dinge.forEach(k=>k.a=='sarg'&&k.auf())}return}if(gegner.some(e=>e.raum==d.raum)||(d.t0-=dt)>0)return;if(d.w>=n)return dgZeichen(d.z,d.t);d.w++;d.t0=1;const m=2+d.w,mx=(q.x0+q.x1)/2,my=(q.y0+q.y1)/2;for(let i=0;i<m;i++){let x,y;if(d.aus){[x,y]=d.aus[i%d.aus.length];x=D.X(x)+(i>2?40:0);y+=40}else{const a=i/m*TAU+d.w;x=mx+Math.cos(a)*(q.x1-q.x0)*.3;y=my+Math.sin(a)*(q.y1-q.y0)*.28}dgSpawn(d.mob[(i+d.w)%d.mob.length],x,y,{raum:d.raum,z:'jagd',zt:.8});for(let k=0;k<8;k++)staub(x+rnd(-20,20),y)}rausch(.3,.12,400);zahl(H.x,H.y-120,'Angriff '+d.w+' von '+n,'#ffe090',1.1)}},
 sarg(D,d,o){D.dinge.push(d);d.s=d.p.map(([x,y])=>{o.F(x,y-14,34,22);return o.D(D.an[d.z]?'sarkauf':'sarkophag',x,y)});d.auf=()=>d.s.forEach(q=>q.s='sarkauf')},
 hebel(D,d,o){D.dinge.push(d);d.d=o.D(D.an[d.z]?'hebelan':d.leer&&!D.an[d.nach]?'hebelleer':'hebel',d.x,d.y);o.F(d.x,d.y-10,30,16);o.L(d.x,d.y-20,110,'warm',.7);o.T(d.x,d.y+10,90,'Hebel umlegen',()=>{if(d.nach&&!D.an[d.nach])return sag(d.nein,4);d.d.s='hebelan';rausch(.5,.2,300);piep(120,.4,'square',.06,-40);wackel=.35;dgZeichen(d.z,d.t)},{wenn:()=>!D.an[d.z]})},
 // Platten in kurzer Zeit betreten
 platten(D,d,o){D.dinge.push(d);d.q=d.p.map(([x,y])=>({x,y,an:D.an[d.z]?1:0}));d.rest=0;const zeitX=Math.max(d.zeit*.7,d.zeit-(D.stufe-1)*.4);d.schritt=dt=>{if(D.an[d.z])return;if(d.rest>0){const v=Math.ceil(d.rest);d.rest-=dt;if(Math.ceil(d.rest)<v)piep(d.rest<3?520:360,.05,'square',.03);if(d.rest<=0){for(const q of d.q)q.an=0;T.aua();sag('Zu langsam! Tritt auf alle vier Platten, bevor die Zeit um ist.')}}for(const q of d.q)if(!q.an&&H.hp>0&&Math.abs(H.x-q.x)<44&&Math.abs(H.y-q.y)<30){q.an=1;if(d.rest<=0)d.rest=zeitX;piep(440+d.q.filter(k=>k.an).length*110,.2,'triangle',.1);for(let i=0;i<5;i++)staub(q.x,q.y);if(d.q.every(k=>k.an)){d.rest=0;dgZeichen(d.z,d.t);ereignis('ruine')}}}},
 // Feuerschalen: an einer brennenden Schale Feuer holen, an einer kalten entzünden. hand = geht ohne mitgebrachtes Feuer
 schale(D,d,o){D.dinge.push(d);d.d=o.D('schale',d.x,d.y);o.F(d.x,d.y-8,26,14);const licht=()=>o.L(d.x,d.y-60,D.z==2?430:300,'feuer');d.brennt=d.an||D.an[d.z]?1:0;if(d.brennt)licht();
  d.zuend=()=>{if(d.brennt)return;d.brennt=1;licht();T.feuer();fx.push({a:'bumm',x:d.x,y:d.y-50,t:0,d:.4,k:.7});dgZeichen(d.z,d.t);(d.hinterhalt||[]).forEach((m,i)=>{const a=i*2.1+.5;let x=d.x+Math.cos(a)*190,y=d.y+60+Math.sin(a)*100;if(!dgOk(x,y)){x=d.x;y=d.y+90}dgSpawn(m,x,y,{z:'jagd',zt:.9,ruf:1,echt:1});for(let k=0;k<7;k++)staub(x,y)})};
  o.T(d.x,d.y+10,95,'Feuer mitnehmen',()=>{H.fackel=FEUERZEIT;T.feuer();sag('Du trägst das Feuer. Es brennt '+FEUERZEIT+' Sekunden, und Egel löschen es.',3)},{wenn:()=>d.brennt&&!d.hand&&D.B.dinge.some(k=>k.a=='schale'&&k.z&&!k.hand&&!D.an[k.z])&&!(H.fackel>FEUERZEIT-4)});
  o.T(d.x,d.y+10,95,'Entzünden',()=>{if(!d.hand&&!(H.fackel>0)&&!hatEq('chili'))return sag('Du brauchst Feuer. Hol dir welches an einer brennenden Schale.',3);nah=null;d.zuend()},{wenn:()=>!d.brennt})},
 // Spiegel: a lenkt wie /, b wie \
 spiegel(D,d,o){D.dinge.push(d);if((S.dgs.sp||{})[d.id])d.o=S.dgs.sp[d.id];const da=()=>!d.leer||D.an[d.leer],bild=()=>da()?'spiegel'+(D.sp?(d.o=='a'?'b':'a'):d.o):'spiegelleer';d.ist=da;if(D.an.sonne)d.o={m1:'b',m2:'a',m3:'a'}[d.id];d.d=o.D(bild(),d.x,d.y+20);o.F(d.x,d.y+12,24,14);d.dreh=()=>{if(D.an.sonne)return;if(!da())return sag(d.nein,4);d.o=d.o=='a'?'b':'a';(S.dgs.sp=S.dgs.sp||{})[d.id]=d.o;d.d.s=bild();piep(700,.15,'triangle',.08,200);for(let i=0;i<8;i++)funke(d.x+rnd(-20,20),d.y-rnd(60),'#c8ffff');D.ver++};d.zeichen=()=>{d.d.s=bild()};
  o.T(d.x,d.y+30,90,'Spiegel drehen',()=>d.dreh(),{wenn:()=>!D.an.sonne});d.hieb=nahe=>!D.an.sonne&&nahe(d.x,d.y+14)?[[{x:d.x,y:d.y},()=>d.dreh()]]:[]},
 strahl(D,d,o){D.dinge.push(d);D.sonne=d;o.L(d.x,d.y-10,200,'gold');d.dx=D.sp?-1:1;d.weg=[];d.v=-1;
  d.schritt=()=>{if(d.v==D.ver)return;d.v=D.ver;let x=d.x,y=d.y,dx=d.dx,dy=0,l=null;d.weg=[[x,y]];for(let i=0;i<900;i++){x+=dx*8;y+=dy*8;const s=D.dinge.find(k=>k.a=='spiegel'&&k!=l&&k.ist()&&Math.abs(k.x-x)<5&&Math.abs(k.y-y)<5);if(s){l=s;x=s.x;y=s.y;d.weg.push([x,y]);const b=(s.o=='b')!=D.sp;[dx,dy]=b?[dy,dx]:[-dy,-dx];continue}const q=D.dinge.find(k=>k.a=='sonne');if(q&&Math.abs(q.x-x)<9&&Math.abs(q.y-y)<9){d.weg.push([x,y]);dgZeichen(q.z);break}if(!dgFlug(x,y)){d.weg.push([x,y]);break}}}},
 sonne(D,d){D.dinge.push(d)},
 wasser(D,d){const[a,b,c,e]=d.r,w={x0:a,y0:b,x1:c,y1:e,weg:d.weg,halb:d.halb,h:D.an[d.weg]?0:D.an[d.halb]?.62:1};D.wasser.push(w)},
 grube(D,d,o){for(const[x,y]of d.p){D.sand.push({grube:1,x,y});o.F(x,y,58,30)}},
 fall(D,d){D.fall=d},
 sandfeld(D,d){D.sand.push({x0:d.r[0],y0:d.r[1],x1:d.r[2],y1:d.r[3]})},
 quelle(D,d,o){D.quelle=d;o.L(d.x,d.y,260,'blau');o.F(d.x,d.y,120,46);o.T(d.x,d.y,190,'Aus der Heilquelle trinken',()=>{H.hp=hpMax();S.wasser=Math.max(S.wasser,3+(D.stufe<3?2:0));T.pflanze();for(let i=0;i<20;i++)funke(H.x+rnd(-30,30),H.y-rnd(90),'#a0f0e8');dgZeichen(d.z)})}};

// Zeichen setzen: speichern, Tore prüfen, Dinge benachrichtigen
function dgZeichen(k,text){const D=DG;if(!D||D.an[k])return;D.an[k]=1;D.ver++;if(!D.fest)(S.dgs.an=S.dgs.an||[]).push(k);T.pflanze();let s=text||'';for(const d of D.dinge)d.zeichen&&d.zeichen(k);
 for(const t of D.tore)if(!t.auf&&t.braucht&&t.braucht.includes(k)){if(t.braucht.every(b=>D.an[b])){tuer(t);s=t.t;if(t.id=='boss'&&D.z<6){S.vor=D.z+'_'+D.stufe;brunnenDa()}}else if(t.id=='boss'&&t.braucht.length>2){const n=t.braucht.filter(b=>D.an[b]).length;s=(s?s+' ':'')+n+' von '+t.braucht.length+'.'}}
 if(s)sag(s,4);sichern()}
function tuer(t){t.auf=1;DG.ver++;O.deko.weg(t.d);fx.push({a:'tor',s:t.d.s,x:t.x,y:t.y+36,t:0,d:.8});T.lvl();wackel=.25}
const geheimAuf=t=>{tuer(t);S.offen['geheim'+DG.z+'_'+DG.stufe+t.id]=1};
// Feuer im Dungeon: Dornen verbrennen, Schalen entzünden sich
function dgFeuer(x,y){for(const t of DG.tore)if(t.dorn&&!t.auf&&hyp(t.x-x,t.y-y)<170){geheimAuf(t);sag(t.eis?'Das Eis schmilzt. Dahinter ist es grün.':'Die Dornen verbrennen. Dahinter liegt etwas!')}for(const d of DG.dinge)if(d.a=='schale'&&!d.brennt&&hyp(d.x-x,d.y-y)<130)d.zuend()}
// Was der Wurzelhieb außer Gegnern noch trifft
function dgHiebe(nahe){const L=[];for(const d of DG.dinge)if(d.hieb)L.push(...d.hieb(nahe));for(const t of DG.tore)if(t.riss&&!t.auf&&(nahe(t.x,t.y-20)||hyp(H.x-t.x,H.y-t.y)<95&&H.dy>.3))L.push([t,()=>{wackel=.15;rausch(.2,.2,600);for(let i=0;i<9;i++)fx.push({a:'teil',x:t.x+rnd(-60,60),y:t.y,vx:rnd(-120,120),vy:rnd(-200,-40),t:0,d:.5,c:['#646b7c','#454a5a'][i%2]});if(--t.riss<=0){geheimAuf(t);sag(t.ranken?'Die Ranken reißen. Dahinter ist ein Gang, den es letztes Mal nicht gab.':'Die Wand bricht ein. Ein geheimer Raum!')}}]);return L}
function dgSpawn(t,x,y,o){const st=DG.stufe;return G(t,x,y,{f:dgGF(),st:1+(st-1)*.45,...o})}
function dgFuellen(){const D=DG,m=DU[D.z].mob,b=D.boss;if(DU[D.z].boss)dgSpawn(DU[D.z].boss,(b.x0+b.x1)/2,b.y0+(b.y1-b.y0)*.4,{raum:'boss'});if(D.fest)return;const zu={};for(const d of D.dinge)if((d.a=='raeumen'||d.a=='wellen'||d.a=='platten')&&D.an[d.z])zu[d.raum]=1;for(const[t,x,y,raum,o]of D.B.gegner){if(zu[raum])continue;dgSpawn(typeof t=='number'?m[t]:t,D.X(x),y,{raum,...o})}tiefenFuellen()}
function dgSchritt(dt){const D=DG,k=1+(D.stufe-1)*.2;for(const n in D.R)if(!D.gesehen[n]&&inRaum(D.R[n],H.x,H.y)){D.gesehen[n]=1;if(D.R[n].n&&n!='start'&&n!='boss')zahl(H.x,H.y-150,D.R[n].n,'#f3e6c4',1.1)}
 for(const w of D.wasser)w.h=lerp(w.h,D.an[w.weg]?0:D.an[w.halb]?.62:1,Math.min(1,dt*1.2));
 if(H.fackel>0){H.fackel-=dt;if(rnd()<.4)funke(H.x+rnd(-6,6),H.y-100,'#ffb050');if(H.egel)H.fackel=0;if(H.fackel<=0){H.fackel=0;rausch(.3,.08,3000);sag('Das Feuer ist erloschen. Hol dir neues an einer brennenden Schale.')}}
 for(const s of D.sand)if(!s.grube&&H.rolle<=0&&H.x>s.x0&&H.x<s.x1&&H.y>s.y0&&H.y<s.y1&&Math.sin(H.x/70)+Math.sin(H.y/50)>.5)H.lahm=Math.max(H.lahm,.12);
 for(const f of D.fallen){const v=((zeit+f.ph)%f.p)/f.p;if(f.t=='stachel'){const an=v>.68;if(an&&!f.an&&hyp(f.x-H.x,f.y-H.y)<500)rausch(.05,.03,2500);f.an=an;f.vor=v>.48&&!an;if(an&&Math.abs(H.x-f.x)<28&&Math.abs(H.y-f.y+4)<24)aua(7*dgGF().d*k,null)}else{if(v<(f.v||0)&&hyp(f.x-H.x,f.y-H.y)<900)schuss.push({s:'glut',x:f.x,y:f.y+34,vx:f.vx,vy:f.vy,t:2,dmg:9*dgGF().d*k});f.v=v}}
 for(const d of D.dinge)d.schritt&&d.schritt(dt);tiefenSchritt(dt);dgTueren(D,dt);if(D.weist&&(D.weist.t-=dt)<0)D.weist=null}
// Wer vor einer verschlossenen Tür steht, erfährt, was fehlt. Der Pfeil zeigt danach eine Weile dorthin.
const torNein=t=>t.nein||(t.dorn?'Dichte Dornen. Feuer würde sie verbrennen, zum Beispiel eine geworfene Chili.':t.riss?(t.ranken?'Hier war eine Wand. Jemand hat sie mit Ranken geflickt. Schlag ein paar Mal zu!':'Die Wand hat Risse. Schlag ein paar Mal zu!'):'');
function dgTueren(D,dt){for(const t of D.tore){if(t.auf){continue}const da=hyp(H.x-t.x,(H.y-t.y)*.8)<125;t.hz=Math.max(0,(t.hz||0)-dt);if(da&&!t.da&&!t.hz){t.hz=6;const s=torNein(t);if(s)sag(s,5.5);if(t.braucht){const z=D.B.ziele.find(k=>!D.an[k.z]&&t.braucht.includes(k.z))||D.B.ziele.find(k=>!D.an[k.z]);let q=z;if(t.id=='gruft'&&!D.an.schluessel)q=D.B.ziele.find(k=>k.z=='schluessel');if(q)D.weist={z:q.z,t:45}}}t.da=da}}
const dgTipp=()=>{const z=DG.zielJetzt;return DG.z>5?(DG.B.tipp||z&&z.tipp||'Sieh dich in Ruhe um.'):z&&z.tipp||(dgFertig()?'Achte auf die roten Flächen am Boden: Dort schlägt der Boss gleich zu.':'Folge dem gelben Pfeil.')};
// Lässt jemand die Pflanze eines besiegten Bosses stehen, läuft sie hinterher. So fehlt sie später niemandem
function raus(){if(!DG)return;const g=dgOrt(),p=DG.sieg&&DG.z<4&&BOSSPFL[DG.z];DG=null;H.fackel=0;wechsel('welt',g.dg[0],g.dg[1]+130);if(p&&!S.kennt.includes(p))spaeter.push({t:1.2,f:()=>{if(S.kennt.includes(p))return;nimmPflanze(p);sag('Die Pflanze aus dem Dungeon ist dir nachgelaufen.',4)}})}
const brunnenDa=()=>{const x=DG.X(DG.B.brunnen[0]),y=DG.B.brunnen[1],o=DG.o;o.D('brunnen',x,y);o.F(x,y-25,56,30);o.L(x,y-50,150,'blau');o.T(x,y+20,100,'Am Brunnen trinken',()=>{H.hp=hpMax();S.wasser=Math.max(S.wasser,3);T.nimm();sag('Du bist geheilt und deine Flasche ist gefüllt.')})};
// Wer schon bis zum Boss gekommen ist, fängt nach einem Tod kurz davor an. Sonst bleiben gelöste Rätsel gelöst.
function hinein(z,stufe){fluchN=(S.leb.fl.fluch||[]).slice();const B=dgPlan(z,stufe),vor=S.vor==z+'_'+stufe,sp=stufe%2==0,p=vor?B.vor:B.start;H.fackel=0;wechsel('d'+z,sp?B.w-p[0]:p[0],p[1]-(vor?0:50),stufe);sag(vor?'Der Weg zum Boss ist noch frei.':S.dgs.an.length?'Was du gelöst hast, bleibt gelöst. Weiter geht es!':(stufe>1?'Stufe '+stufe+': ':'')+B.intro,5)}

/* Wegsuche auf einem groben Gitter, für den Pfeil. Das Feld wird nur neu berechnet, wenn sich Ziel oder Tore ändern. */
const WZ=40;
function dgWeg(x,y){const D=DG,w=Math.ceil(D.B.w/WZ),h=Math.ceil(D.B.h/WZ);if(!D.gitter){D.gitter=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=i*WZ+20,b=j*WZ+20;let ok=dgBoden(a,b);if(ok)O.fest.um(a-120,b-120,a+120,b+120,f=>{if(((a-f.x)/(f.a+14))**2+((b-f.y)/(f.b+10))**2<1)ok=false});D.gitter[j*w+i]=ok?1:0}}
 const frei=(i,j)=>{if(i<0||j<0||i>=w||j>=h||!D.gitter[j*w+i])return false;const a=i*WZ+20,b=j*WZ+20;return!D.tore.some(t=>!t.auf&&(t.quer?Math.abs(a-t.x)<34&&Math.abs(b-t.y)<90:Math.abs(b-t.y)<34&&Math.abs(a-t.x)<90))&&!D.wasser.some(q=>nass(q)&&a>q.x0-8&&a<q.x1+8&&b>q.y0-8&&b<q.y1+8)};
 const k=D.ver+'/'+(x/WZ|0)+'/'+(y/WZ|0);if(D.wk!=k){D.wk=k;const F=D.wf=new Int32Array(w*h).fill(-1),Q=[];let zi=x/WZ|0,zj=y/WZ|0;for(let r=0;r<5&&!Q.length;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(Math.max(Math.abs(i),Math.abs(j))==r&&frei(zi+i,zj+j)){const n=(zj+j)*w+zi+i;F[n]=0;Q.push(n)}for(let q=0;q<Q.length;q++){const n=Q[q],i=n%w,j=n/w|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(frei(i+a,j+b)){const m=n+a+b*w;if(F[m]<0){F[m]=F[n]+1;Q.push(m)}}}}
 const F=D.wf,P=[];let i=H.x/WZ|0,j=H.y/WZ|0;if(F[j*w+i]<0){let m=1e9,g=null;for(let b=-3;b<4;b++)for(let a=-3;a<4;a++){const v=F[(j+b)*w+i+a];if(v>=0&&hyp(a,b)<m){m=hyp(a,b);g=[i+a,j+b]}}if(!g)return null;[i,j]=g;P.push([i*WZ+20,j*WZ+20])}
 for(let s=0;s<9&&F[j*w+i]>0;s++){let b=F[j*w+i],g=null;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const v=F[(j+c)*w+i+a];if(v>=0&&v<b&&(!a||!c||F[j*w+i+a]>=0&&F[(j+c)*w+i]>=0)){b=v;g=[i+a,j+c]}}if(!g)break;[i,j]=g;P.push([i*WZ+20,j*WZ+20])}return P}
// Nächstes Ziel im Dungeon. zx/zy ist das echte Ziel, x/y der nächste Wegpunkt.
function dgZiel(){const D=DG,b=D.boss,mx=(b.x0+b.x1)/2,my=(b.y0+b.y1)/2;let q;if(D.sieg)q=D.z==5&&!S.leb.fl.eistor?{t:'Sieh dir das Tor im Eis an',x:D.X(1350),y:340}:{t:'Geschafft! Geh durch den Teleporter',x:mx,y:my+60};else if(D.tore.find(t=>t.id=='boss').auf)q=D.z>5?{t:'Dort wächst etwas',x:mx,y:D.boss.y0+230}:{t:'Besiege den Boss: '+GT[DU[D.z].boss].n,x:mx,y:my};else{const z=(D.weist&&!D.an[D.weist.z]&&D.B.ziele.find(k=>k.z==D.weist.z))||D.B.ziele.find(k=>!D.an[k.z])||{t:'Such den Weg zum Boss',x:B0(D)[0],y:B0(D)[1]};q={t:z.t,x:D.X(z.x||0),y:z.y,z:z.z};if(D.zielJetzt!==z){D.zielJetzt=z;D.zielSeit=S.spiel;D.half=0}else if(!D.half&&z.tipp&&S.spiel-D.zielSeit>75){D.half=1;sag('Tipp: '+z.tipp,7)}
  if(z.feuer&&!(H.fackel>0)&&!hatEq('chili')){let m=1e9;for(const d of D.dinge)if(d.a=='schale'&&d.brennt){const e=hyp(d.x-H.x,d.y-H.y);if(e<m){m=e;q.x=d.x;q.y=d.y+50}}q.t='Hol dir Feuer an einer brennenden Schale';q.holen=1}else if(z.feuer&&H.fackel>0)q.t+=' ('+Math.ceil(H.fackel)+')';
  if(z.spiegel){const L=D.dinge.filter(d=>d.a=='spiegel'),s=L.find(d=>d.o!={m1:'b',m2:'a',m3:'a'}[d.id])||L[0];q.x=s.x;q.y=s.y+50;q.dreh=1}}
 q.zx=q.x;q.zy=q.y;const p=dgWeg(q.x,q.y);if(p&&p.length)[q.x,q.y]=p[p.length-1];q.pfad=p;return q}
const B0=D=>[D.B.vor[0],D.B.vor[1]];
const dgFertig=()=>DG.tore.find(t=>t.id=='boss').auf;

/* Zeichnen: alles, was flach auf dem Boden liegt */
function dgBodenMalen(){const D=DG;tiefenBoden();
 for(const s of D.sand){if(s.grube){if(!sicht(s.x,s.y,80))continue;g.fillStyle='#0c140f';g.beginPath();g.ellipse(s.x-cx,s.y-cy,62,32,0,0,TAU);g.fill();g.fillStyle='#020403';g.beginPath();g.ellipse(s.x-cx,s.y-cy+5,52,24,0,0,TAU);g.fill();continue}
  for(let y=s.y0;y<=s.y1;y+=50)for(let x=s.x0;x<=s.x1;x+=56)if(sicht(x,y,60)&&Math.sin(x/70)+Math.sin(y/50)>.5){const k=(zeit*.6+x*.013)%1;g.globalAlpha=.3*(1-k);g.strokeStyle='#5c3c20';g.lineWidth=4;g.beginPath();g.ellipse(x-cx,y-cy,34*(1-k)+4,18*(1-k)+2,0,0,TAU);g.stroke();g.globalAlpha=1}}
 for(const w of D.wasser){if(w.h<.02||w.x1<cx||w.x0>cx+VB||w.y1<cy||w.y0>cy+VH)continue;const r=(1-w.h)*26,x=w.x0+r-cx,y=w.y0+r-cy,b=w.x1-w.x0-2*r,h=w.y1-w.y0-2*r;g.globalAlpha=Math.min(1,w.h*2.2);g.fillStyle='#0a1a18';g.fillRect(x-8,y-8,b+16,h+16);g.fillStyle='#125048';g.fillRect(x,y,b,h);g.fillStyle='#0d3c38';g.fillRect(x,y,b,14);
  for(let j=0,n=0;j<h-14;j+=22,n++)for(let i=0;i<b-60;i+=88){const q=hash(i+n*7,j+w.x0),v=(q*b*.1+zeit*(10+q*12)+i+n*31)%(b-50);g.fillStyle=q>.6?'#44a888':'#1a6a5a';g.fillRect(x+4+v,y+20+j,24+q*26|0,4)}g.globalAlpha=1}
 if(D.quelle){const q=D.quelle,x=q.x-cx,y=q.y-cy;if(sicht(q.x,q.y,200)){for(const[a,b,c]of[[138,58,'#241a30'],[126,50,'#1c4c8c'],[108,40,'#2c80c8'],[70,22,'#68c0f0']]){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a+Math.sin(zeit*2)*2,b,0,0,TAU);g.fill()}for(let i=0;i<8;i++){const k=(zeit*.5+i*.125)%1;g.globalAlpha=1-k;g.fillStyle='#e0ffff';g.fillRect(x+Math.sin(i*2.4)*80,y+Math.cos(i*3.1)*24-k*70,4,4)}g.globalAlpha=1}}
 for(const f of D.fallen){if(!sicht(f.x,f.y,60))continue;if(f.t=='stachel'){bild(f.an?'stachelan':'platte',f.x,f.y+(f.an?6:8));if(f.vor){g.fillStyle='rgba(230,80,40,'+(.25+.2*Math.sin(zeit*30))+')';g.fillRect(f.x-cx-28,f.y-cy-20,56,40)}}else if(!f.still)bild('speier_w',f.x,f.y)}
 for(const d of D.dinge){if(d.a=='platten')for(const q of d.q)if(sicht(q.x,q.y,80))bild(q.an?'druckan':'druck',q.x,q.y);
  if(d.a=='strahl')for(let i=1;i<d.weg.length;i++){const[a,b]=d.weg[i-1],[c,e]=d.weg[i],x=Math.min(a,c)-cx,y=Math.min(b,e)-cy,w=Math.abs(c-a),h=Math.abs(e-b);for(const[t,f]of[[11,'rgba(255,190,60,.22)'],[5,'rgba(255,220,110,.6)'],[2,'#fffbe0']]){g.fillStyle=f;g.fillRect(x-t,y-t,w+2*t,h+2*t)}}}}
// Lichter, die sich bewegen oder ändern: li(x, y, Radius, Farbe, Stärke)
function dgLichter(li){const D=DG;if(H.fackel>0)li(H.x,H.y-90,150+Math.min(1,H.fackel/8)*190,'feuer',1);for(const d of D.dinge){if(d.a=='strahl')for(let i=1;i<d.weg.length;i++){const[a,b]=d.weg[i-1],[c,e]=d.weg[i],n=Math.ceil(hyp(c-a,e-b)/110);for(let k=0;k<=n;k++)li(lerp(a,c,k/n),lerp(b,e,k/n),95,'gold',.75)}if(d.a=='sonne'&&!D.an[d.z])li(d.x,d.y,100,'gold',.5)}}
// Aufrechte Zusätze nach den Figuren: Flammen, Wasserfall, Uhr der Platten
function dgObenMalen(){const D=DG;for(const d of D.dinge){if(d.a=='schale'&&d.brennt&&sicht(d.x,d.y,120))for(let i=0;i<3;i++)bild('feuer'+(((zeit*9|0)+i)%3),d.x+(i-1)*14,d.y-52+(i==1?4:0),i==1?1.9:1.3);
  if(d.a=='platten'&&d.rest>0){const r=D.R[d.raum],x=H.x-cx,y=H.y-cy-128;g.fillStyle='#120e14';g.fillRect(x-42,y-6,84,12);g.fillStyle='#ffd050';g.fillRect(x-39,y-3,78*Math.min(1,d.rest/d.zeit),6)}}
 for(const t of D.tore)if(t.schloss&&!t.auf&&!D.an.schluessel&&sicht(t.x,t.y,120))bild('schluessel',t.x,t.y-86+Math.sin(zeit*3)*5,1.7);
 if(H.fackel>0&&H.hp>0)bild('feuer'+((zeit*9|0)%3),H.x+(H.dx<0?-20:20),H.y-62,Math.min(1.5,.6+H.fackel/12));
 if(D.fall&&sicht(D.fall.x,D.fall.y,140)){const x=D.fall.x-cx-70,y=D.fall.y-cy-110,na=hyp(H.x-D.fall.x,H.y-D.fall.y)<150;g.globalAlpha=na?.45:.94;g.fillStyle='#1a6a5a';g.fillRect(x,y,140,128);for(let i=0;i<14;i++){const h=hash(i,3),v=(zeit*(150+h*90)+h*300)%128;g.fillStyle=i%3?'#68c8b0':'#c8fff0';g.fillRect(x+4+i*10,y+v,5,Math.min(34,128-v))}g.fillStyle='#e0fff8';for(let i=0;i<9;i++)g.fillRect(x+i*16+Math.sin(zeit*7+i)*4,y+120+Math.cos(zeit*9+i)*3,12,8);g.globalAlpha=1}}
// Karte des Dungeons: nur Räume, die man schon kennt
function dgKarte(klein){const D=DG,c=document.createElement('canvas'),x=c.getContext('2d'),k=Math.min(600/D.B.w,450/D.B.h);c.width=D.B.w*k;c.height=D.B.h*k;c.id='karte';x.fillStyle='#120e14';x.fillRect(0,0,c.width,c.height);const da=n=>D.gesehen[n];
 const R=Object.keys(D.R).filter(da),nah=g=>R.some(n=>{const q=D.R[n];return g[0]<=q.x1+50&&g[2]>=q.x0-50&&g[1]<=q.y1+50&&g[3]>=q.y0-50});x.fillStyle='#4a5068';for(const g of D.gang)if(nah(g))x.fillRect(g[0]*k,g[1]*k,(g[2]-g[0])*k,(g[3]-g[1])*k);
 for(const n of R){const q=D.R[n];x.fillStyle=n=='boss'?'#8c3040':q.geheim?'#8c6c28':'#5c647e';x.beginPath();if(q.o)x.ellipse((q.x0+q.x1)/2*k,(q.y0+q.y1)/2*k,(q.x1-q.x0)/2*k,(q.y1-q.y0)/2*k,0,0,TAU);else x.rect(q.x0*k,q.y0*k,(q.x1-q.x0)*k,(q.y1-q.y0)*k);x.fill()}
 for(const t of D.tore)if(!t.auf&&!t.dorn&&!t.riss&&!t.stein&&nah([t.x,t.y,t.x,t.y].map((v,i)=>v+(i<2?-90:90)))){x.fillStyle='#e8a040';x.fillRect((t.x-60)*k,(t.y-20)*k,120*k,40*k)}
 if(klein)return c;const q=dgZiel();x.fillStyle='#ffe070';x.beginPath();x.arc(q.zx*k,q.zy*k,6,0,TAU);x.fill();x.fillStyle='#120e14';x.beginPath();x.arc(H.x*k,H.y*k,8,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(H.x*k,H.y*k,5,0,TAU);x.fill();
 x.textAlign='center';x.font='400 19px "Jersey 15",sans-serif';x.lineWidth=5;x.strokeStyle='#120e14';for(const n of R){const r=D.R[n],X=(r.x0+r.x1)/2*k,Y=(r.y0+r.y1)/2*k+5;x.strokeText(r.n,X,Y);x.fillStyle='#f3e6c4';x.fillText(r.n,X,Y)}return c}
