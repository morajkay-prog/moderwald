'use strict';
/* Rund um den Urbaum: Schirmflieger, Herzholz, Moderflecken, drei Herzwurzeln, der endlose Wurzelturm, die geheime Kammer, die heilende Welt. */
for(const[n,e]of Object.entries({i_schirm:'i_loewe',p_schirm:'lichtblume',i_holz:'i_kraut',herzholz:'tot1',herzwurzel:'ranken',herzwurzelheil:'ranken',schirmchen:'lichtblume',bettgross:'bank',bettklein:'bank',wurzelturm:'turm'}))if(!ATLAS[n])ATLAS[n]=ATLAS[e]||ATLAS.stein;

PF.schirm={n:'Schirmflieger',cd:16,p:'Deine Rolle trägt dich ein Viertel weiter.',a:'Schirmchen heben dich 3 Sekunden über Fallen, Wasser und Gegner. Drück noch einmal für einen Sturzangriff.'};
HEIMAT.schirm=4;let SCHWEB=0;const amUrbaum=()=>Z=='welt'?gebiet(H.x,H.y)==4:DG&&dgZ()==4;
Object.assign(STOFF,{holz:['Herzholz vom Urbaum','Holz',5]});
Object.assign(AUSR,{herzrinde:{m:'holz',i:'i_holz',n:'Herzrinde',t:l=>l*3+' % mehr Leben'},herzkraft:{m:'holz',i:'i_samen',n:'Herzkraft',t:l=>l*3+' % mehr Schaden, am Urbaum '+l*5+' %'},lichtader:{m:'holz',i:'i_sonne',n:'Lichtader',t:l=>'Moder schadet dir '+l*15+' % weniger, und du heilst am Urbaum langsam'}});
Object.assign(DINGE,{erstblatt:['Dein erstes Blatt','10 % mehr Leben'],turmring:['Ring der Wurzelwächter','6 % mehr Schaden']});
const holzLeben=()=>(1+.03*ausr('herzrinde'))*(hatD('erstblatt')?1.1:1),holzKraft=()=>(1+(H&&amUrbaum()?.05:.03)*ausr('herzkraft'))*(hatD('turmring')?1.06:1);
function holz(n,x,y){S.inv.holz+=n;T.nimm();zahl(x||H.x,(y||H.y)-110,'+'+n+' Herzholz','#c8f0a0')}
// Wahr heißt: Die Fähigkeit ist verbraucht
function schirmPflanze(){if(SCHWEB<=0){SCHWEB=3;H.unv=Math.max(H.unv,.2);H.lahm=0;H.wurz=0;T.pflanze();return false}SCHWEB=0;sturz();return true}
function sturz(){H.cd.schirm=cdMax('schirm');fx.push({a:'krater',x:H.x,y:H.y,t:0,d:.5,g:2},{a:'ring',x:H.x,y:H.y-20,t:0,d:.4,c:'#f0f8e0'});rausch(.3,.22,350);wackel=.3;H.unv=Math.max(H.unv,.5);for(const e of gegner.slice())if(hyp(e.x-H.x,e.y-H.y)-e.r<140)treffe(e,48*pm('schirm'),H.x,H.y,1)}

/* ---------- Orte ---------- */
const UORTE=(()=>{const alle=[],r=zufall(2468),such=ortSuche(4,alle),W=(x,y)=>[wx(x),wy(y)],L={};
 L.turm=such(...W(5100,4300),230);L.schirm=such(...W(6900,4500),130);L.wurzel=[such(...W(5500,3950),150),such(...W(6700,4900),150),such(...W(5400,5000),150)];
 const viele=(n,d)=>{const q=[];for(let i=0;i<n;i++){const o=such(...W(4900+r()*2200,3500+r()*2000),d);o&&q.push(o)}return q};L.holz=viele(9,60);L.fleck=[];L.fleck.n=34;gefahrOrte(4,r,alle,[L.fleck]);return L})();
const urbaumOrte=()=>[...[...(UORTE.turm?[[-200,60],[200,60],[0,200],[-160,230],[160,230],[0,60]].map(([a,b])=>[UORTE.turm[0]+a,UORTE.turm[1]+b]):[]),UORTE.turm,UORTE.schirm,...UORTE.wurzel].filter(Boolean).map(p=>({x:p[0],y:p[1],t:'dg'})),...[...UORTE.holz,...UORTE.fleck].map(p=>({x:p[0],y:p[1],t:'dk'}))];
const wurzelHeil=i=>(S.leb.fl.wurzel||[]).includes(i);
// Mit jedem Lichtsamen treiben in seinem Gebiet tote Bäume wieder aus und Schädel weichen Blumen
const geheilt=(s,z)=>!S.dst[z]?s:/^tot/.test(s)?['baum3','dsch1','moor1','palme','baum1'][z]:s=='schaedel'?'blumen'+(1+z%3):s=='schatt1'?'baum1':s;
function urbaumWelt(o){SCHWEB=0;TURM=null;RITUAL=null;
 if(UORTE.schirm)pflanzeSetzen(o,'schirm',...UORTE.schirm);
 for(const[x,y]of UORTE.holz){o.D('herzholz',x,y);const l=o.L(x,y-40,130,'gruen',.8);o.F(x,y-8,24,14);const setz=()=>{l.k=.8;const t=o.T(x,y+16,80,'Herzholz schneiden',()=>{nah=null;o.tun.weg(t);l.k=.1;rausch(.12,.12,1800);holz(1+(rnd()<.35?1:0));spaeter.push({t:900,f:setz})},{sym:'hand'})};setz()}
 for(const[x,y]of UORTE.fleck){const h={a:'fleck',x,y,z:0,t:0,n:3,ph:(x+y)%7};HAZ.add(h)}
 UORTE.wurzel.forEach((p,i)=>{if(!p)return;const[x,y]=p,da=()=>wurzelHeil(i);o.D('herzwurzel',x,y,{wenn:()=>!da()});o.D('herzwurzelheil',x,y,{wenn:da});o.F(x,y-10,44,22);const l=o.L(x,y-20,240,'lila',.9);l.wenn=()=>!da();o.L(x,y-20,300,'gruen').wenn=da;for(let k=0;k<9;k++){const a=k*.7,r=70+(k%3)*34;o.D(k%2?'lichtblume':'blumen'+(1+k%3),x+Math.cos(a)*r,y+Math.sin(a)*r*.7,{klein:1,wenn:da})}o.T(x,y+24,105,'Herzwurzel reinigen',()=>ritualStart(i),{sym:'hand',wenn:()=>S.gebiet>4&&!da()&&!RITUAL})});
 if(UORTE.turm){const[x,y]=UORTE.turm;o.D('wurzelturm',x,y-120);o.F(x,y-144,70,34);o.L(x,y-140,240,'lila');o.T(x,y-86,120,'Wurzelturm betreten',()=>turmFrage(),{sym:'tuer',wenn:()=>S.gebiet>4&&!TURM})}}

/* ---------- Moderflecken: schwarze Lachen, die Leben ziehen. Drei Hiebe vertreiben sie ---------- */
HAZART.fleck={schritt(h,dt){if(heil_())return;if(h.z){if((h.t-=dt)<0&&hyp(h.x-H.x,h.y-H.y)>500){h.z=0;h.n=3}return}if(hyp((H.x-h.x)/66,(H.y-h.y)/36)<1&&H.rolle<=0&&SCHWEB<=0&&H.hp>1&&H.unv<=0&&!offen){H.lahm=Math.max(H.lahm,.15);if((h.s=(h.s||0)-dt)<0){h.s=.5;const s=Math.max(1,Math.round(hpMax()*.025*(1-.15*ausr('lichtader'))));H.hp=Math.max(1,H.hp-s);zahl(H.x,H.y-90,'-'+s,'#b080f0',.8);if(!S.leb.fl.fleck){S.leb.fl.fleck=1;sag('Moder! Er zieht dir Leben ab. Schlag dreimal darauf, dann weicht er.',4)}}}},
 hieb(h){if(h.z||heil_())return;for(let i=0;i<5;i++)fx.push({a:'teil',x:h.x+rnd(-40,40),y:h.y,vx:rnd(-120,120),vy:rnd(-190,-50),t:0,d:.5,c:i%2?'#2a1838':'#8050c0'});if(--h.n<=0){h.z=1;h.t=240;T.pflanze();if(rnd()<.2)holz(1,h.x,h.y)}}};
function urbaumBoden(){if(!offenG(4)||heil_())return;HAZ.um(cx-120,cy-120,cx+VB+120,cy+VH+120,h=>{if(h.a!='fleck'||h.z)return;const x=Math.round(h.x-cx),y=Math.round(h.y-cy),p=1+Math.sin(zeit*1.6+h.ph)*.05;for(const[k,f,a]of[[1,'#3a2050',.55],[.86,'#1a0e24',.85],[.5,'#0c0612',.9]]){g.globalAlpha=a;g.fillStyle=f;for(let v=-36*k;v<36*k;v+=4){const w=Math.round(66*k*p*Math.sqrt(1-(v/(36*k))**2)/4)*4;if(w>0)g.fillRect(x-w,Math.round(y+v),w*2,4)}}if((zeit+h.ph)%4>.25){g.globalAlpha=.9;g.fillStyle='#c080ff';g.fillRect(x-14,y-4,6,5);g.fillRect(x+8,y-4,6,5)}g.globalAlpha=1})}

/* ---------- Die drei Herzwurzeln ---------- */
let RITUAL=null;const WTEXT=['Unter dem Moder ist das Holz noch warm. Du siehst zwei Schatten unter dem Baum. Der große hebt den kleinen hoch, damit er die Blätter berühren kann.','Die Wurzel zuckt. Jemand hat hier Namen eingeritzt. Deinen und seinen. Seiner ist fast zugewachsen.','Du hörst ein Lachen, sehr weit weg. Es ist seins. Du hattest vergessen, wie es klingt.'];
Object.assign(GESCH,{wurzeln:{n:'Die drei Herzwurzeln',geb:'Urbaum',t:{1:()=>RITUAL?'Bleib im Lichtkreis ('+Math.max(0,Math.ceil(RITUAL.t))+')':'Reinige die Herzwurzeln ('+(S.leb.fl.wurzel||[]).length+' von '+UORTE.wurzel.filter(Boolean).length+')'},z:{1:()=>naechstes(offene(UORTE.wurzel,S.leb.fl.wurzel))},tipp:'Leg die Hand auf die Wurzel und bleib im Kreis, bis das Licht sie ganz erfüllt.'}});
function ritualStart(i){nah=null;if(!Q('wurzeln'))setQ('wurzeln',1,1);const[x,y]=UORTE.wurzel[i];RITUAL={i,x,y,t:22,w:.8,weg:0};T.tot();sag('Das Licht braucht Zeit. Bleib im Kreis!',3)}
function ritualSchritt(dt){const R=RITUAL;if(!R||offen)return;const d=hyp(H.x-R.x,(H.y-R.y)*1.3);if(H.hp<=0||d>900){ritualWeg();return}if(d<230)R.t-=dt;else if((R.weg-=dt)<0){R.weg=4;sag('Zurück in den Kreis! Draußen wächst das Licht nicht.',2)}
 if((R.w-=dt)<0){R.w=5.2;if(gegner.filter(e=>e.leb=='wurzel').length<5)for(let k=0;k<2;k++){const a=rnd(TAU);G(k?'schattling':GEB[4].mob[rnd(5)|0],R.x+Math.cos(a)*330,R.y+Math.sin(a)*240,{f:GF[4],z:'jagd',zt:1.2,leb:'wurzel',hpx:k?1:.6})}}
 if(rnd()<dt*10)funke(R.x+rnd(-200,200),R.y+rnd(-120,120),'#c8f090');if(R.t<=0){const F=S.leb.fl;F.wurzel=(F.wurzel||[]).concat(R.i);const n=F.wurzel.length;ritualWeg();T.lvl();for(let k=0;k<30;k++)funke(R.x+rnd(-140,140),R.y-rnd(90),'#c8ffa0');zielQ=null;const alle=n>=UORTE.wurzel.filter(Boolean).length;rede([['',WTEXT[(n-1)%3]],...(alle?[['held','…'],['','Der Urbaum atmet tief ein. Zum ersten Mal seit sehr langer Zeit.']]:[])],{ende:()=>{holz(alle?6:3);if(alle){setQ('wurzeln',99);sag('Alle Herzwurzeln leben wieder. '+lohnen(500,30,1),6)}else{sag(lohnen(160,10,.3),4);sichern()}}})}}
function ritualWeg(){RITUAL=null;for(const e of gegner.slice())if(e.leb=='wurzel'){gegner.splice(gegner.indexOf(e),1);warnWeg(e);staub(e.x,e.y)}}

/* ---------- Der endlose Wurzelturm: Stockwerk für Stockwerk, nach jedem fünften darf man gehen ---------- */
let TURM=null;const TURMR=330,turmLohn=n=>({bern:Math.round(26*n*(1+n*.05)),dueng:Math.round(1.6*n),holz:Math.floor(n/3)});
function turmFrage(){nah=null;rede([['','Der Turm hat keine Treppe. Die Stockwerke kommen zu dir.'],['','Nach jedem fünften darfst du gehen und die Beute behalten. Fällst du vorher, bekommst du nichts davon.'+(S.stat.turm?' Dein höchstes Stockwerk ist '+S.stat.turm+'.':'')]],{wahl:[['Hinein',()=>{TURM={n:0,t:1.2,x:UORTE.turm[0],y:UORTE.turm[1]+90};H.x=TURM.x;H.y=TURM.y;for(const e of gegner.slice())if(!e.leb){if(e.nest)e.nest.e=null;if(e.aufT)e.aufT();warnWeg(e);gegner.splice(gegner.indexOf(e),1)}T.tot()}],['Lieber nicht',()=>{}]]})}
function turmWelle(){const n=++TURM.n,alle=[...new Set([...GEB[4].mob,...GEB[(n*3)%4].mob])],z=Math.min(7,2+Math.floor(n/3)),gross=n%5==0;TURM.auf=0;zahl(H.x,H.y-130,'Stockwerk '+n,'#e0c0ff',1.4);
 for(let i=0;i<(gross?2:z);i++){const a=i/(gross?2:z)*TAU+rnd(.5),e=G(alle[rnd(alle.length)|0],TURM.x+Math.cos(a)*240,TURM.y+Math.sin(a)*170,{f:GF[4],z:'jagd',zt:rnd(.8,2),leb:'turm',hpx:(gross?2.4:.7)*(1+n*.07),...(gross?{gr:1.3}:{})});e.dmg*=(gross?1:.68)*(1+n*.03);e.xp*=.5}}
function turmSchritt(dt){const M=TURM;if(!M)return;if(H.hp<=0){turmEnde(0);return}const a=H.x-M.x,b=(H.y-M.y)*1.35,d=hyp(a,b);if(d>TURMR){H.x=M.x+a/d*TURMR;H.y=M.y+b/d*TURMR/1.35}if(offen||gegner.some(e=>e.leb=='turm'))return;
 if(M.n&&!M.auf){M.auf=1;M.t=1.6;S.stat.turm=Math.max(S.stat.turm||0,M.n);heil(hpMax()*.22);if(M.n%5==0){const l=turmLohn(M.n);rede([['','Stockwerk '+M.n+' ist still. Eine Tür steht offen.'],['','Deine Beute bisher: '+l.bern+' Bernstein, '+l.dueng+' Dünger und '+l.holz+' Herzholz.']],{wahl:[['Weiter hinauf',()=>{}],['Mit der Beute gehen',()=>turmEnde(1)]]});return}}
 if((M.t-=dt)<0)turmWelle()}
function turmEnde(gut){const M=TURM;TURM=null;for(const e of gegner.slice())if(e.leb=='turm'){gegner.splice(gegner.indexOf(e),1);warnWeg(e)}if(!gut)return;const l=turmLohn(M.n);S.bern+=l.bern;S.dueng+=l.dueng;if(l.holz)holz(l.holz);gibA(Math.min(2,M.n*.06));T.lvl();if(M.n>=10&&!hatD('turmring'))gibDing('turmring');else sag('Stockwerk '+M.n+' geschafft. '+l.bern+' Bernstein und '+l.dueng+' Dünger gehören dir.',5);sichern()}

/* ---------- Geheime Kammer im Urbaum: Wer alle zehn Flaschenbriefe gelesen hat, darf hinein ---------- */
RAEUME[4].raeume.kammer={n:'Kammer des Bruders',r:[1660,4160,2260,4620],geheim:1};
RAEUME[4].gaenge.push([1860,3860,2000,4180,'s']);
RAEUME[4].tore.push({id:'kammer',x:1930,y:4070,s:'tor',braucht:['kammer'],nein:'Eine Tür ohne Schloss. Jemand hat ein kleines Blatt hineingeritzt, wie auf den Briefen in den Flaschen. Zehn waren es wohl.'});
RAEUME[4].dinge.push({a:'kammer',x:1960,y:4380});
ART.kammer=(D,d,o)=>{const t=D.tore.find(t=>t.id=='kammer');if(S.leb.fl.kammer&&!t.auf){t.auf=1;o.deko.weg(t.d)}const x=d.x,y=d.y;o.D('bettgross',x-190,y+30);o.F(x-190,y-6,42,40);o.D('bettklein',x-100,y-10);o.F(x-100,y-30,26,24);o.D('flasche',x+130,y-70);o.D('flasche',x+160,y-52);o.D('flasche',x+104,y-48);o.D('setzling',x,y-40);o.F(x,y-46,24,14);o.L(x,y-60,300,'warm');o.L(x,y-60,160,'gruen');for(const a of[-90,90])o.D('lichtblume',x+a,y+30,{klein:1});
 o.T(x,y-20,100,'Ansehen',()=>kammerSzene(),{sym:'hand'})};
function kammerSzene(){nah=null;if(S.leb.fl.kammerS){rede([['','Der Blumentopf ist noch da. Die Erde darin ist feucht.']]);return}S.leb.fl.kammerS=1;rede([['','Ein kleines Zimmer im Holz. Ein Bett, viel zu groß für dich. Daneben eines, viel zu klein für ihn.'],['','An der Wand sind Striche. Neben jedem steht dein Name, und jedes Mal ist der Strich ein wenig höher.'],['held','…'],['','Auf dem Tisch liegen leere Flaschen und ein angefangener Brief. „Kleiner Bruder, heute habe ich fast“'],['','Mehr steht dort nicht.'],['','Im Blumentopf liegt ein winziges, gepresstes Blatt. Dein erstes. Er hat es aufgehoben.']],{ende:()=>{gibDing('erstblatt');holz(5);spaeter.push({t:5,f:()=>sag('Du kennst jetzt die geheime Kammer. '+lohnen(400,24,.8),5)})}})}

/* ---------- Haken ---------- */
function urbaumSchritt(dt){if(SCHWEB>0){H.unv=Math.max(H.unv,.12);H.lahm=0;if(rnd()<dt*16)funke(H.x+rnd(-26,26),H.y-90-rnd(30),'#f0f8e0');if((SCHWEB-=dt)<=0){SCHWEB=0;if(H.hp>0)sturz()}}if(ausr('lichtader')&&amUrbaum()&&H.hp>0&&H.hp<hpMax())H.hp=Math.min(hpMax(),H.hp+hpMax()*.001*ausr('lichtader')*dt);
 if(Z!='welt'){RITUAL=TURM=null;return}ritualSchritt(dt);turmSchritt(dt);
 if(S.gebiet>4&&S.tp[4]&&!Q('wurzeln')&&!offen&&gebiet(H.x,H.y)==4){setQ('wurzeln',1);sag('Der Urbaum ist krank bis in die Wurzeln. Drei davon kannst du noch retten.',5)}}
function urbaumTot(e){if(Z=='welt'&&e.f==GF[4]&&e.art!==undefined&&!e.leb)holz(2,e.x,e.y)}
function urbaumMalen(Q_){if(SCHWEB>0)Q_.push([H.y+4,()=>{bild('schirmchen',H.x+Math.sin(zeit*2)*3,H.y-62+Math.sin(zeit*4)*3)},10]);
 const kreis=(x,y,r,k,c,a)=>Q_.push([y-999,()=>{g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=5;g.beginPath();g.ellipse(x-cx,y-cy,r,r/k,0,0,TAU);g.stroke();g.globalAlpha=1},10]);
 if(RITUAL){kreis(RITUAL.x,RITUAL.y,230,1.3,'#b8f080',.5+.25*Math.sin(zeit*4));kreis(RITUAL.x,RITUAL.y,Math.max(8,230*(1-RITUAL.t/22)),1.3,'#f0ffb0',.8)}if(TURM)kreis(TURM.x,TURM.y,TURMR+20,1.35,'#a060e0',.6+.2*Math.sin(zeit*3))}
