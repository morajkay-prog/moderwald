'use strict';
/* Lebendige Welt: düstere Lichtstimmung mit Lichtinseln, dichter Bewuchs an den Trampelpfaden, Wind, Tiere, Schmetterlinge, Lichtstrahlen, bewegtes Wasser.
   Reine Dekoration: verändert keine Orte, Gegner oder Spielstände und benutzt einen eigenen Zufall. Teile stammen aus build/anbau.py (Namen lw_…), Pfade aus build/pfade_neu.js. */
const LW={tiere:[],t:0,fuchsT:9};
// Tageslicht je Gebiet (Rot, Grün, Blau); der Bildrand wird zusätzlich dunkler
const LWTAG=[[164,180,196],[156,182,164],[146,166,182],[208,182,160],[158,144,194]];
const LWZ=[
 {baum:[['lw_eiche',.2],['lw_birke',.05],['lw_birke2',.04],['lw_tanne',.3]],wand:['lw_eiche','lw_tanne','lw_tanne','baum1'],
  gruppen:[['lw_farn','lw_farn2','lw_moos'],['lw_margerite','lw_klee'],['lw_fliegenpilz','lw_pilz','lw_laub'],['lw_glocken','lw_farn2'],['lw_laub','lw_ast'],['lw_gras','lw_beeren']],
  gross:[['lw_stammlog',58,18],['lw_stumpf',30,16],['lw_statue',38,20],['lw_bogen',0,0],['grab1',22,12],['grab2',22,12]],ufer:['lw_gras','lw_farn2'],lampe:'lampe',weide:['hirsch',.0],lauf:'fuchs'},
 {baum:[['lw_kapok',.22],['lw_banane',.16]],wand:['lw_kapok','lw_kapok','lw_banane','dsch1'],
  gruppen:[['lw_monstera','lw_palmling'],['lw_hibiskus','lw_monstera'],['lw_palmling','lw_farn'],['lw_bromelie','lw_kaladie'],['lw_heliko','lw_palmling'],['lw_blaupilz','lw_farn2']],
  gross:[['lw_totem',34,18],['lw_schale',66,26],['lw_stammlog',58,18],['lw_totem',34,18]],ufer:['lw_palmling','lw_farn'],lampe:'lampe',weide:['tapir'],lauf:'affe'},
 {baum:[['lw_weide',.26],['lw_krumm',.18]],wand:['lw_weide','lw_krumm','moor1','lw_weide'],
  gruppen:[['lw_moorfarn','lw_schilf'],['lw_schilf','lw_schilf','lw_dotter'],['lw_bleichpilz','lw_moosstein'],['lw_moorblume','lw_kohl'],['lw_planke','lw_knochenmoos'],['lw_kohl','lw_moorfarn']],
  gross:[['lw_boot',64,20],['grab1',22,12],['grab2',22,12],['lw_stumpf',30,16]],ufer:['lw_schilf','lw_schilf','lw_moorfarn'],lampe:'lw_laterne',weide:['reiher'],lauf:'otter'},
 {baum:[['lw_kaktus',.2],['lw_joshua',.2]],wand:['lw_joshua','fels1','lw_kaktus','fels1'],
  gruppen:[['lw_trocken','lw_steppe'],['lw_kugelkaktus','lw_sandstein'],['lw_agave','lw_trocken'],['lw_aloe','lw_wuestenblume'],['lw_dornzweig','lw_trocken'],['lw_topf','lw_sandstein']],
  gross:[['lw_kopf',80,30],['lw_gerippe',62,18],['saeule2',20,14],['lw_gerippe',62,18]],ufer:['lw_agave','lw_schilf'],lampe:'schale',weide:['gazelle'],lauf:'fennek'},
 {baum:[['lw_kristall',.28],['lw_schleier',.26]],wand:['lw_kristall','lw_schleier','schatt1'],
  gruppen:[['lw_dunkelfarn','lw_lilapilz'],['lw_kristallchen','lw_wurzelchen'],['lw_blaublume','lw_dunkelfarn'],['lw_dornranke','lw_dunkelfarn']],
  gross:[['lw_wurzel',0,0],['lw_runenstein',18,12],['grab1',22,12]],ufer:['lw_dunkelfarn'],lampe:'schale',weide:['hirsch'],lauf:'fuchs',geist:1}];
const LWBAUM=/^(baum\d|dsch|palme|moor|schatt1|lw_(eiche|birke|tanne|kapok|banane|weide|schleier))/,LWGRAS=/^(tuft|farn|blumen|hohesgras|riesenblume|lichtblume|busch|lw_(farn|margerite|glocken|klee|gras|beeren|monstera|palmling|hibiskus|bromelie|heliko|kaladie|schilf|dotter|moorfarn|moorblume|kohl|trocken|steppe|wuestenblume|dunkelfarn|blaublume))/,LWBLUME=/^(blumen|lw_(margerite|glocken|hibiskus|bromelie|moorblume|wuestenblume|blaublume))/;
// Bäume verdecken mit der Krone, was hinter ihnen liegt: Pfade müssen auch dort frei bleiben
const lwBaumFrei=(x,y)=>pfadAbst(x,y)>56&&pfadAbst(x,y-90)>62&&pfadAbst(x,y-165)>56;
function lwWelt(o,fest,orte){const r=zufall(20261227),R=(a,b)=>a+r()*(b-a),weg=(G,d)=>{const L=G.m.get(G.k(d.x,d.y)),i=L?L.indexOf(d):-1;if(i>=0)L.splice(i,1)};
 // Bäume und Steine räumen, die auf einem Trampelpfad stünden; ein Teil der übrigen bekommt die neuen Baumarten
 const steht=new Set(['stein','busch1','busch2','busch3','fels2','kopfstein','kugelk','grab1','grab2','obelisk']);
 for(const L of o.deko.m.values())for(let i=L.length;i--;){const d=L[i],bm=istBaum(d.s);if(!bm&&!d.klein&&!steht.has(d.s))continue;if(inDorf(d.x,d.y,60))continue;const p=pfadAbst(d.x,d.y);
  if((bm?!lwBaumFrei(d.x,d.y):p<(d.klein?24:44))&&(d.klein||bm||steht.has(d.s))){if(!d.klein){const f=o.fest.bei(d.x,d.y).find(f=>f.x==d.x&&Math.abs(f.y-d.y)<9&&f.a<60);if(!f)continue;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const C=o.fest.m.get(o.fest.k(d.x+a*256,d.y+b*256)),j=C?C.indexOf(f):-1;if(j>=0)C.splice(j,1)}}L.splice(i,1);continue}
  if(bm&&!/^(tot|lw_)/.test(d.s)){const q=LWZ[zo(d)];const w=vn(d.x/900,d.y/900+7);let h=hash(d.x|0,d.y|0),s=0;for(const[n,a]of q.baum){s+=a*(w>.55?1.2:.85);if(h<s){d.s=n;break}}}}
 for(const s of SEEN)o.deko.um(s[0]-s[2],s[1]-s[3],s[0]+s[2],s[1]+s[3],d=>{if(d.klein&&/^(tuft|blumen|pilze|farn)/.test(d.s)&&hyp((d.x-s[0])/s[2],(d.y-s[1])/s[3])<.95)d.weg_=1});
 // Dickicht an den Pfaden: dicht genug zum Durchgraben, mit Lücken von gut zwei Schritten
 for(const p of PFADE)for(let i=0;i<p.length-2;i+=2)for(let v=0;v<8;v++){const a=Math.atan2(p[i+3]-p[i+1],p[i+2]-p[i]),t=r(),e=(r()<.5?-1:1)*R(70,270),x=lerp(p[i],p[i+2],t)-Math.sin(a)*e,y=lerp(p[i+1],p[i+3],t)+Math.cos(a)*e;if(inDorf(x,y,130)||wegAbst(x,y,120)<88||!lwBaumFrei(x,y)||!fest(x,y,52)||!orte(x,y,1)||amWasser(x,y,40))continue;const W=LWZ[gebiet(x,y)].wand,s=W[r()*W.length|0];o.D(s,x,y);o.F(x,y-8,s=='fels1'?56:24,s=='fels1'?30:17)}
 const y0=WELT.y0+200,y1=WELT.h-60;
 for(let i=0;i<30000;i++){const x=R(80,WELT.w-80),y=R(y0,y1);if(inDorf(x,y,60))continue;const q=LWZ[gebiet(x,y)];
  if(i<17000){const a=wegAbst(x,y,400);if(a<80||a>330||pfadAbst(x,y)<74)continue;const[s,b,h]=q.gross[r()*q.gross.length|0];if(!fest(x,y,b>60?80:b?48:66)||!orte(x,y,1))continue;o.D(s,x,y);if(b)o.F(x,y-8,b,h);else for(const e of[-1,1])o.F(x+e*46,y-(e<0?26:8),18,12);for(let k=0;k<3;k++){const w=r()*TAU;lwKlein(o,q.gruppen[(r()*2|0)*2],x+Math.cos(w)*R(50,90),y+Math.sin(w)*R(18,46)+6,r)}continue}
  // Bodenpflanzen in kleinen Gruppen am Fuß von Bäumen und Steinen, die freie Fläche bleibt ruhig
  let nahe=false;for(const f of o.fest.bei(x,y))if(hyp(x-f.x,y-f.y)<120){nahe=true;break}if(!nahe&&r()>.12)continue;
  const G=q.gruppen[Math.max(0,Math.min(q.gruppen.length-1,vn(x/620+3,y/620)*1.25*q.gruppen.length-.6|0))],n=1+r()*3|0;for(let k=0;k<n;k++)lwKlein(o,G,x+R(-46,46),y+R(-30,30),r)}
 for(const s of SEEN){const U=LWZ[gebiet(s[0],s[1])].ufer;for(let i=0;i<24;i++){const w=i/24*TAU+r()*.2;if(r()<.4)continue;const x=s[0]+Math.cos(w)*(s[2]+R(4,28)),y=s[1]+Math.sin(w)*(s[3]+R(4,24));if(pfadAbst(x,y)>30&&wegAbst(x,y,80)>50)o.D(U[r()*U.length|0],x,y,{klein:1})}}
 // Ein Licht am Abzweig heißt: Dieser Pfad führt zu etwas
 const ende=PFADE.length-PFADOHNE;PFADE.forEach((p,n)=>{if(n>=ende)return;const L=p.length,x=p[L-2],y=p[L-1];if(wegAbst(x,y,120)>84)return;const a=Math.atan2(p[L-3]-y,p[L-4]-x);for(const e of[1,-1]){const X=Math.round(x+Math.cos(a)*62-Math.sin(a)*46*e),Y=Math.round(y+Math.sin(a)*62+Math.cos(a)*46*e);if(wegAbst(X,Y,90)<58||pfadAbst(X,Y)<30||!fest(X,Y,14)||inDorf(X,Y,100)||amWasser(X,Y,20))continue;const s=LWZ[gebiet(X,Y)].lampe;o.D(s,X,Y);o.F(X,Y-2,7);o.L(X+(s=='lampe'?8:0),Y-(s=='schale'?30:56),170,s=='lw_laterne'?'gruen':'warm',.9);break}});
 for(const p of POI)if(p.t=='truhe')o.L(p.x,p.y-14,110,'warm',.45).wenn=()=>!S.offen[p.id];
 lwDorf(o,fest,r)}
function lwDorf(o,fest,r){const S1=['lw_fass','lw_kiste','lw_heu','lw_holz','lw_karre','lw_korb','lw_eimer','lw_kuerbis','lw_blumentopf','lw_blumentopf','lw_fass','lw_holz','lw_kuerbis','lw_heu'];let n=0;for(let i=0;i<1500&&n<S1.length;i++){const x=DORF.x0+70+r()*(DORF.x1-DORF.x0-140),y=DORF.y0+90+r()*(DORF.y1-DORF.y0-150);if(wegAbst(x,y,100)<70||!fest(x,y,34))continue;let ok=true,nah=false;o.tun.um(x-160,y-160,x+160,y+160,t=>{if(hyp(t.x-x,t.y-y)<t.r*.75+20)ok=false});for(const[a,b]of HAUS){if(hyp(a-x,b-y)<60)ok=false;if(hyp(a-x,b-y)<150)nah=true}for(const k in BAU)if(hyp(BAU[k].x-x,BAU[k].y-y)<150)ok=false;if(!ok||!nah&&r()>.25)continue;o.D(S1[n++],x,y);o.F(x,y-6,16,10)}}
function lwKlein(o,G,x,y,r){if(wegAbst(x,y,60)<46||pfadAbst(x,y)<26||inDorf(x,y,30)||SEEN.some(s=>hyp((x-s[0])/(s[2]+18),(y-s[1])/(s[3]+18))<1))return;for(const f of o.fest.bei(x,y))if(hyp((x-f.x)/(f.a+16),(y-f.y)/(f.b+12))<1)return;const s=G[r()*G.length|0];o.D(s,x,y,{klein:1});if(s=='lw_lilapilz'||s=='lw_kristallchen'||s=='lw_blaupilz')if(r()<.5)o.L(x,y-14,90,s=='lw_blaupilz'?'blau':'lila',.7)}
// Art je Bildname merken, sonst liefe die Textsuche für jedes Ding in jedem Bild
const LWK={},lwArt=s=>LWK[s]??(LWK[s]=(LWBAUM.test(s)?1:0)|(LWGRAS.test(s)?2:0)|(LWBLUME.test(s)?4:0)|(s=='lw_stumpf'?8:0));let lwW=1,lwWz=-1;
// Wie weit sich ein Ding gerade neigt (feine Pixel an der Spitze)
function lwNeig(o){if(ruhig||Z!='welt')return 0;const k_=lwArt(o.s);if(!(k_&3))return 0;if(lwWz!=zeit){lwWz=zeit;lwW=lwWind()}if(k_&1)return(Math.sin(zeit*.9+o.x*.006+o.y*.003)*2.6+Math.sin(zeit*2.1+o.x*.02)*1.1)*lwW;
 let v=(Math.sin(zeit*1.7+o.x*.012+o.y*.005)*3+Math.sin(zeit*3.7+o.x*.05)*1.2)*lwW;const dx=o.x-H.x,dy=(o.y-H.y)*1.6;if(Math.abs(dx)<48&&Math.abs(dy)<48){const k=1-hyp(dx,dy)/68;if(k>0)v+=(dx<0?-1:1)*k*17}return v}
const lwWind=()=>.75+.5*Math.sin(zeit*.23)+regen()*.9;
/* ---------- Tiere ---------- */
const LWT={hirsch:['hirschL','hirschF',30],tapir:['tapirL','tapirF',26],gazelle:['gazelleL','gazelleF',26],reiher:[null,'reiherF',16],huhn:[null,'huhnF',10],fuchs:['fuchs',null,20],affe:['affe',null,16],otter:['otter',null,20],fennek:['fennek',null,16],katze:['katze',null,14]};
const lwFrei=(x,y)=>wegAbst(x,y,60)>=50&&!amWasser(x,y);
function lwSchritt(dt){if(Z!='welt'){LW.tiere.length=0;return}const z=gebiet(H.x,H.y),q=LWZ[z],dorf=inDorf(H.x,H.y,150);
 for(let i=LW.tiere.length;i--;){const t=LW.tiere[i],d=hyp(t.x-H.x,t.y-H.y);if(d>1300||t.hoch>420){LW.tiere.splice(i,1);continue}t.zt-=dt;t.ph+=dt;const T=LWT[t.a];
  if(T[1]){const scheu=t.a=='huhn'?60:t.a=='reiher'?200:230;if(d<scheu&&t.z!='flucht'){t.z='flucht';t.zt=t.a=='huhn'?.9:4;const w=Math.atan2(t.y-H.y,t.x-H.x),v=t.a=='huhn'?120:330;t.vx=Math.cos(w)*v;t.vy=Math.sin(w)*v*.7;if(!q.geist)for(let k=0;k<4;k++)staub(t.x+rnd(-14,14),t.y)}
   if(t.a=='reiher'&&t.z=='flucht')t.hoch=(t.hoch||0)+130*dt;
   if(t.zt<=0){const w=rnd(TAU);if(t.z=='gras'&&T[0]||t.z=='gras'&&t.a=='huhn'&&rnd()<.6){t.z='geht';t.zt=rnd(1.2,3);t.vx=Math.cos(w)*40;t.vy=Math.sin(w)*25}else{t.z='gras';t.zt=rnd(3,7);t.ph=0;t.vx=t.vy=0}}}
  // schnelle Läufer umrunden Teiche
  if(!T[1]&&t.a!='katze')for(const s of SEEN)if(Math.abs(s[0]-t.x-t.vx*.35)<s[2]+70&&Math.abs(s[1]-t.y)<s[3]+34)t.vy=(t.y<s[1]?-1:1)*210;else if(Math.abs(t.vy)>60&&Math.abs(s[0]-t.x)<s[2]+200)t.vy*=.9;
  if(t.a=='katze'&&t.zt<=0){t.zt=rnd(2,5);const w=rnd(TAU),v=rnd()<.4?0:46;t.vx=Math.cos(w)*v;t.vy=Math.sin(w)*v*.6}
  if(t.vx||t.vy){const x=t.x+t.vx*dt,y=t.y+t.vy*dt,zahm=t.a=='huhn'||t.a=='katze';if(zahm&&(!inDorf(x,y,-60)||OW.fest.bei(x,y).some(f=>hyp((x-f.x)/(f.a+12),(y-f.y)/(f.b+10))<1))||t.z=='geht'&&T[1]&&!zahm&&(!lwFrei(x,y)||inDorf(x,y,120))){t.vx*=-1;t.vy*=-1}else{t.x=x;t.y=y}if(Math.abs(t.vx)>4)t.bl=t.vx<0?-1:1}}
 if((LW.t-=dt)<0){LW.t=3;const n=a=>LW.tiere.filter(t=>t.a==a).length;
  if(dorf){for(let v=0;v<12&&n('huhn')<4;v++){const x=rnd(DORF.x0+90,DORF.x1-90),y=rnd(DORF.y0+90,DORF.y1-90);if(!OW.fest.bei(x,y).some(f=>hyp(x-f.x,y-f.y)<Math.max(f.a,f.b)+16))LW.tiere.push({a:'huhn',x,y,vx:0,vy:0,z:'gras',zt:rnd(2,6),ph:rnd(3),bl:rnd()<.5?1:-1})}if(!n('katze'))LW.tiere.push({a:'katze',x:1100,y:4600,vx:40,vy:0,z:'geht',zt:3,ph:0,bl:1})}
  else{const a=q.weide[0];if(n(a)<2){const w=rnd(TAU),x=H.x+Math.cos(w)*rnd(620,800),y=H.y+Math.sin(w)*rnd(420,560);if(gebiet(x,y)==z&&wegAbst(x,y,200)>110&&lwFrei(x,y)&&!inDorf(x,y,200))LW.tiere.push({a,x,y,vx:0,vy:0,z:'gras',zt:rnd(3,7),ph:0,bl:rnd()<.5?1:-1})}}}
 if(!dorf&&(LW.fuchsT-=dt)<0){LW.fuchsT=rnd(20,38);const s=rnd()<.5?-1:1,x=H.x-s*(VB/2+90),y=H.y+rnd(-190,190);if(!inDorf(x,y,200)&&!inDorf(H.x,H.y,300)&&!amWasser(x,y))LW.tiere.push({a:q.lauf,x,y,vx:s*250,vy:rnd(-30,30),z:'geht',zt:9,ph:0,bl:s})}}
function lwTier(t){const T=LWT[t.a];let n;if(!T[1])n='lw_'+T[0]+(t.vx||t.vy?1+(t.ph*13|0)%8:0);else if(t.z=='gras'||!T[0]){const p=t.ph*2.4;n='lw_'+T[1]+(t.z!='gras'?0:t.a=='huhn'||t.a=='reiher'?(t.ph%4<1.2?Math.min(8,t.ph%4*7|0):0):p<4?p|0:t.zt<.9?Math.min(8,8-(t.zt/.9*4|0)):4)}else n='lw_'+T[0]+(1+(t.ph*(t.z=='flucht'?16:8)|0)%8);
 const p=ATLAS[n];if(!p)return;const geist=LWZ[gebiet(t.x,t.y)].geist;if(!t.hoch&&!geist)schatten(t.x,t.y,T[2]);const hop=(t.hoch||0)+(t.z=='flucht'&&!t.hoch?Math.abs(Math.sin(t.ph*9))*(t.a=='huhn'?6:16):0);g.save();if(geist)g.globalAlpha=.5+.15*Math.sin(zeit*2+t.x*.01);if(t.hoch)g.globalAlpha=1-t.hoch/430;g.translate(Math.round(t.x-cx),Math.round(t.y-cy-hop));g.scale(t.bl,1);g.drawImage(IMG.fig,p[0],p[1],p[2],p[3],-p[4],-p[5],p[2],p[3]);g.restore()}
function lwMalen(Q){if(Z!='welt')return;for(const t of LW.tiere)if(sicht(t.x,t.y,120))Q.push([t.y,()=>lwTier(t),10])}
/* ---------- Kleines: Schmetterlinge, Eulen, Blätter, Wasser ---------- */
const LWF=['#d8b448','#d0ccd8','#70a0d8','#d87c50'];
function lwDing(o){if(guete<1||ruhig||!(lwArt(o.s)&12))return;const h=hash(o.x|0,(o.y|0)+5);
 if(o.s=='lw_stumpf'){if(h<.3){bild('lw_eule',o.x-4,o.y-58+(Math.sin(zeit*.7+o.x)>.96?2:0));if(Math.sin(zeit*1.3+o.x)>.97){g.fillStyle='#4a3020';g.fillRect(o.x-cx-14,o.y-cy-92,20,8)}}return}
 if(h<(heil_()?.4:.12)&&nacht()<.5&&regen()<.2){const t=zeit+h*300,x=o.x+Math.sin(t*.7)*46+Math.sin(t*1.9)*12-cx,y=o.y-34+Math.sin(t*1.1)*20+Math.cos(t*2.7)*6-cy,w=2+Math.abs(Math.sin(t*13))*6;g.fillStyle='#17131c';g.fillRect(x-w-2,y-5,w*2+4,10);g.fillStyle=LWF[h*999&3];g.fillRect(x-w,y-4,w*2,5);g.fillRect(x-w*.7,y+1,w*1.4,3);g.fillStyle='#17131c';g.fillRect(x-1,y-5,2,10)}}
function lwBoden(){if(Z!='welt')return;for(const s of SEEN){if(!sicht(s[0],s[1],s[2]+60))continue;const z=zo({x:s[0],y:s[1]});if(!offenG(z))continue;const X=s[0]-cx,Y=s[1]-cy;
  for(let i=0;i<16;i++){const w=i*2.4,q=Math.sqrt((i+.5)/16)*.8,k=Math.sin(zeit*1.3+i*1.9);if(k<=0)continue;g.globalAlpha=k*.5;g.fillStyle=['#a8dcd4','#90d8b0','#98b890','#d0f8f0',heil_()?'#d8fff0':'#c8a0f0'][z];const l=14+(i*7)%18;g.fillRect(Math.round(X+Math.cos(w)*s[2]*q-l/2+Math.sin(zeit*.5+i)*6),Math.round(Y+Math.sin(w)*s[3]*q),l,2)}
  g.globalAlpha=1;if(z>2)continue;for(let i=0;i<7;i++){const w=i*2.4+s[0],q=.55+(i%3)*.14,x=Math.round(X+Math.cos(w)*s[2]*q),y=Math.round(Y+Math.sin(w)*s[3]*q+Math.sin(zeit*1.1+i)*1.5),b=11+(i%3)*3;g.fillStyle='#10261c';g.beginPath();g.ellipse(x,y+2,b+2,b*.55+2,0,0,TAU);g.fill();g.fillStyle=i%2?'#3a6e3c':'#4c8446';g.beginPath();g.ellipse(x,y,b,b*.55,0,.35,TAU-.1);g.lineTo(x,y);g.fill();if(i%4==1){g.fillStyle='#f4c8dc';g.fillRect(x-4,y-9,8,6);g.fillStyle='#fff0f6';g.fillRect(x-2,y-11,4,6)}}}}
/* ---------- Licht ---------- */
let LWR=null,LWS=null;
// Dunkler Rand, wird in das kleine Lichtbild gerechnet und kostet deshalb fast nichts. Lichter kommen danach und leuchten auch am Rand.
function lwRand(){if(!LWR){const c=LWR=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,13,32,32,43);r.addColorStop(0,'rgb(255,255,255)');r.addColorStop(.55,'rgb(212,214,222)');r.addColorStop(1,'rgb(140,142,158)');x.fillStyle=r;x.fillRect(0,0,64,64)}lg.globalCompositeOperation='multiply';lg.drawImage(LWR,0,0,lc.width,lc.height)}
// Gegner bleiben auch im Schatten erkennbar
function lwFigurLicht(li){if(Z!='welt')return;for(const e of gegner)if(!e.d.boss&&e.z!='tief'&&nebelAlpha(e)>.6)li(e.x,e.y-30,95,'weiss',.3)}
function lwLicht(){ // schräge Lichtstrahlen zwischen den Bäumen
 if(Z!='welt'||guete<1)return;const z=gebiet(H.x,H.y);if(z>1&&!(heil_()&&z!=3))return;const st=(1-nacht()*(heil_()?1:.6))*(1-regen());if(st<.05)return;
 if(!LWS){const c=LWS=document.createElement('canvas');c.width=32;c.height=128;const x=c.getContext('2d'),D=x.createImageData(32,128);for(let j=0;j<128;j++)for(let i=0;i<32;i++){const a=Math.sin((i+.5)/32*Math.PI)**1.6*Math.min(1,j/18)*(1-j/128)**.8,k=(j*32+i)*4;D.data[k]=214;D.data[k+1]=232;D.data[k+2]=224;D.data[k+3]=a*255}x.putImageData(D,0,0)}
 const C=560;for(let a=Math.floor((cx-400)/C);a<=(cx+VB+100)/C;a++)for(let b=Math.floor((cy-300)/C);b<=(cy+VH)/C;b++){const h=hash(a+31,b+77);if(h>.5)continue;g.globalAlpha=st*(.24+.06*Math.sin(zeit*.4+h*40));g.neig=150;g.drawImage(LWS,a*C+h*400-cx,b*C+hash(b,a)*200-cy,80+h*170,430);g.neig=0}}
function lwLaub(){if(Z!='welt'||ruhig||guete<1||gebiet(H.x,H.y)!=0)return;const w=lwWind();for(let i=0;i<6;i++){const t=zeit*(26+i*3)+i*177,y=((t-cy)%(VH+60)+VH+60)%(VH+60)-30,x=((i*233+Math.sin(zeit*.9+i*2)*46+zeit*14-cx)%(VB+60)+VB+60)%(VB+60)-30,f=Math.abs(Math.sin(zeit*2.6+i));g.globalAlpha=.8;g.fillStyle='#1c1410';g.fillRect(x-1,y-1,10,3+f*6);g.fillStyle=['#8c6428','#647834','#9c7030'][i%3];g.fillRect(x,y,8,1+f*6)}g.globalAlpha=1}
