'use strict';
/* Neue Pflanzen entdecken: Pollen und ein eigener Ton in der Nähe, Gerüchte im Dorf, Rätselsätze im Buch.
   Fundorte mit eigener Aufgabe: Chili (Anführer mit bewachsener Kiste). Nach kette.js laden. */
const ort2=p=>p&&[p.x,p.y],poiP=p=>()=>ort2(POI.find(o=>o.p==p));
// z Gebiet, ort Fundort, c Farbe der Pollen, n Tonfolge, s Rätselsatz im Buch, g Gerücht im Dorf
const FUND={
 kaktus:{z:0,ort:poiP('kaktus'),c:'#c8f060',n:[392,494,587],s:'Sie steht still und wehrt sich trotzdem.'},
 chili:{z:0,ort:poiP('chili'),c:'#ff9a50',n:[440,554,659],s:'Ihr Wächter wirft mit Feuer. Seine eigene Kiste ist aus trockenen Dornen.',g:['schmied','Im Süden brennt nachts der Wald. Immer nur ein Fleck. Jemand bewacht dort eine Kiste und wirft mit Feuer nach allem, was kommt.']},
 falle:{z:0,s:'Was der Bischof füttert, schnappt auch nach ihm.'},
 liane:{z:1,ort:poiP('liane'),c:'#a0f080',n:[330,392,523],s:'Sie hält fest, was sie einmal hat.',g:['haendler','Im Dschungel hat mir etwas den Hut vom Kopf gezogen. Ganz langsam. Es hing von oben herunter.']},
 kanne:{z:1,ort:poiP('kanne'),c:'#d8f070',n:[294,370,440],s:'Ihr Bauch ist voller Säure, und sie lächelt dabei.',g:['schmied','Mir hat jemand einen Nagel gebracht, halb aufgelöst. Aus dem Dschungel. Kein Feuer macht so etwas.']},
 orchidee:{z:1,ort:()=>DORTE.orchidee,c:'#f0a8e0',n:[523,622,784],s:'Sie sieht aus wie jemand, den du kennst.',g:['eichel','Im Dschungel hat mir jemand zugewinkt. Es war ich.']},
 efeu:{z:1,ort:()=>DORTE.efeu,c:'#80d890',n:[262,330,392],s:'Wer stehen bleibt, gehört ihr.',g:['gaertner','Es gibt im Dschungel eine Stelle, da ist alles grün. Auch die, die sich dort nur kurz ausruhen wollten.']},
 passion:{z:1,s:'Eine Königin trägt sie im Haar.'},
 titan:{z:2,ort:poiP('titan'),c:'#c0a0f0',n:[196,233,294],s:'Du riechst sie, lange bevor du sie siehst.',g:['haendler','Ich war im Moor. Ich sage nur: Die Skelette halten sich dort die Nase zu. Und sie haben keine.']},
 mimose:{z:2,ort:poiP('mimose'),c:'#f8b8e0',n:[587,698,880],s:'Sie erschrickt vor allem, was rennt.',g:['eichel','Im Moor wächst was, das hat Angst vor mir. Ich bin extra leise gegangen, dann war es wieder da!']},
 lotus:{z:2,ort:()=>MORTE.lotus,c:'#a8d8ff',n:[349,440,523],s:'Sie trägt dich, solange sie wach ist.',g:['gaertner','Im Moor gibt es Seerosen, auf denen man stehen kann. Mein Bruder sagt das. Er war sehr nass, als er es sagte.']},
 loewe:{z:2,s:'Ein König hat den Mond verschluckt. Etwas davon blüht.'},
 sandb:{z:3,ort:poiP('sandb'),c:'#ffc870',n:[220,277,330],s:'Reif ist sie erst, wenn es knallt.',g:['schmied','Hörst du das Krachen aus der Wüste? Das ist kein Gewitter. Das ist Obst.']},
 bambus:{z:3,ort:poiP('bambus'),c:'#d0f0a0',n:[494,587,740],s:'Sie wächst schneller, als du springst.',g:['haendler','In der Wüste stoßen Speere aus dem Boden, immer im selben Takt. Ich habe ihn mir gemerkt. Dann habe ich niesen müssen.']},
 baobab:{z:3,ort:()=>WORTE.baobab,c:'#f0d0a0',n:[165,196,247],s:'Sie schluckt jeden Schlag und vergisst keinen.',g:['gaertner','Schlag nie einen Affenbrotbaum. Er gibt dir alles zurück, nur später.']},
 sternblume:{z:3,s:'Fünf Steine zeigen, wo der Himmel den Boden berührt.'},
 sonne:{z:3,s:'Unter dem Sand hält jemand den Mittag gefangen.'},
 nachtkerze:{z:1,s:'Ein Händler mit weißem Mantel verkauft sie. Er kommt nur, wenn der Mond ganz ist. Eine Blume, die nur dann blüht, wäre ihm lieber als Geld.'},
 schirm:{z:4,ort:()=>UORTE.schirm,c:'#f0f0ff',n:[659,784,988],s:'Sie wächst dort, wo der Wind nach oben weht.',g:['eichel','Beim großen Baum fliegen Samen nach oben. Nach OBEN! Opa sagt, das geht gar nicht.']}};
// Der Fundort der Chili liegt abseits der Wege, mit Platz für einen Kampf
(()=>{const p=POI.find(o=>o.p=='chili'),alle=Object.values(LORT).flatMap(v=>Array.isArray(v)&&Array.isArray(v[0])?v:[v]).filter(v=>Array.isArray(v)&&v[0]>0),q=p&&ortSuche(0,alle)(p.x,p.y,260,240);if(q){p.x=q[0];p.y=q[1]}})();
const fundOffen=p=>!!FUND[p]&&!S.kennt.includes(p)&&offenG(FUND[p].z)&&(FUND[p].z==0||!!S.tp[FUND[p].z]);

/* ---------- Pollen und Ton: nur in der Nähe, nie im Kampf ---------- */
let pollenT=0,fundT=0,fundNah=null;
function fundSuche(){fundNah=null;let m=1050;for(const p in FUND){const f=FUND[p];if(!f.ort||!fundOffen(p))continue;const o=f.ort();if(!o)continue;const d=hyp(o[0]-H.x,o[1]-H.y);if(d<m){m=d;fundNah={p,x:o[0],y:o[1],d}}}}
function pollenSchritt(dt){
 if(Z!='welt'){fundNah=null;return}
 if((fundT-=dt)<0){fundT=.5;fundSuche()}
 const f=fundNah;if(!f||offen)return;f.d=hyp(f.x-H.x,f.y-H.y);const F=FUND[f.p];
 // Weiter weg weniger Pollen. Höchstens etwa zwanzig gleichzeitig
 if((pollenT-=dt)<0&&f.d>130){pollenT=.09+f.d/1050*.13;const a=Math.random()*TAU,x=H.x+Math.cos(a)*Math.random()*420,y=H.y+Math.sin(a)*Math.random()*230,q=hyp(x-f.x,y-f.y)||1;fx.push({a:'pollen',x,y:y-30,c:F.c,t:0,d:3.2,wx:(f.x-x)/q*46,wy:(f.y-y)/q*46,ph:Math.random()*6})}
 if(f.d<800&&!gegner.some(e=>e.z!='ruhe'&&e.z!='heim')&&(fundTon-=dt)<0){fundTon=9;const v=.035*(1-f.d/900);F.n.forEach((h,i)=>setTimeout(()=>piep(h,.7,'sine',v,0),i*260))}}
let fundTon=2;
function pollenMalen(){for(const f of fx)if(f.a=='pollen'){const k=f.t/f.d,x=f.x+f.wx*f.t-cx,y=f.y+f.wy*f.t+Math.sin(f.t*2.4+f.ph)*7-cy;g.fillStyle=f.c;const s=Math.sin(k*Math.PI);for(let i=5;i;i--){const u=Math.max(0,f.t-i*.13);g.globalAlpha=s*.6*(1-i/6);g.fillRect(f.x+f.wx*u-cx-2,f.y+f.wy*u+Math.sin(u*2.4+f.ph)*7-cy-2,6,6)}g.globalAlpha=.3*s;g.fillRect(x-8,y-4,18,10);g.fillRect(x-4,y-8,10,18);g.globalAlpha=s;g.fillRect(x-4,y-4,10,10);g.fillStyle='#ffffff';g.fillRect(x-1,y-1,3,3)}g.globalAlpha=1}

/* ---------- Gerüchte: höchstens eins auf einmal ---------- */
function geruecht(id){const F=S.leb.fl;if(!nebenFrei()||F.geru&&fundOffen(F.geru)||!inDorf(H.x,H.y))return false;
 const p=Object.keys(FUND).find(p=>FUND[p].g&&FUND[p].g[0]==id&&fundOffen(p));if(!p)return false;F.geru=p;rede([[id,FUND[p].g[1]]]);sichern();return true}

/* ---------- Buch: alle Pflanzen als Schatten ---------- */
function pflanzenSeite(b){const n=Object.keys(FUND).filter(p=>S.kennt.includes(p)).length,w=el('div','buch');b.append(el('h2','zwi','Pflanzen: '+n+' von '+Object.keys(FUND).length));
 for(const p in FUND){const f=FUND[p],k=S.kennt.includes(p),auf=S.gebiet>f.z&&(f.z==0||S.tp[f.z]),d=el('div',k?'':'unb');d.append(ico(ATLAS['p_'+p]?'p_'+p:'i_'+p,56),el('b','',k?PF[p].n:'???'),el('small','',k?GEB[f.z].n:auf?f.s:'Dort warst du noch nicht.'));w.append(d)}b.append(w)}

/* ---------- Chili: Der Anführer wirft mit Feuer. Seine Früchte brennen auch die Dornen um seine Kiste weg ---------- */
const DORNEN=[[-104,-6],[104,-6],[0,62]];let CH=null;
function chiliLager(o,x,y){CH=null;if(S.kennt.includes('chili'))return;const F=S.leb.fl,weg=F.chDorn=F.chDorn||[];
 const C=CH={o,x,y,d:o.D('truhe',x,y),l:o.L(x,y-30,190,'feuer',.7),dorn:[],t:0};o.F(x,y-10,30,14);
 DORNEN.forEach(([a,b],i)=>{if(weg.includes(i)){C.dorn.push(null);return}C.dorn.push({x:x+a,y:y+b,d:o.D('dornen',x+a,y+b),f:o.F(x+a,y+b-10,74,26)})});
 for(const[a,b]of[[-250,-120],[250,-120]]){o.D('camppfahl',x+a,y+b);o.F(x+a,y+b-6,12,10)}o.D('campknochen',x-190,y+150);
 const da=()=>S.kennt.includes('chili');
 C.tk=o.T(x,y+26,150,'Kiste ansehen',()=>{nah=null;if(chDornen()){if(F.chGlut){chBrennt(x,y,999);return}sag('Trockene Dornen halten die Kiste fest. Ein Funke würde reichen.',3);return}if(!F.chTot){sag('Er lässt die Kiste nicht aus den Augen.',3);return}chOeffnen()},{wenn:()=>!da()&&!gegner.some(e=>e.z!='ruhe'&&e.z!='heim'&&hyp(e.x-H.x,e.y-H.y)<420)});
 if(F.chTot){if(chDornen()&&!F.chGlut)chFrucht(F.chTot[0],F.chTot[1]);return}
 NEST.push({t:'kerze',x:x+20,y:y-150,z:0,name:'Der Funkenmönch',mini:1,chef:'chili',gr:1.6,hpx:7,tot:0,an:['glutwurf','faecher']});
 for(let i=0;i<2;i++)NEST.push({t:SCHWACH[0][i],x:x+(i?230:-230),y:y+30,z:0,tot:0})}
const chDornen=()=>CH.dorn.filter(Boolean).length;
function chBrennt(x,y,r=150){if(!CH)return;let n=0;CH.dorn.forEach((q,i)=>{if(!q||hyp(q.x-x,(q.y-y)*1.2)>r)return;n++;CH.dorn[i]=null;S.leb.fl.chDorn.push(i);CH.o.deko.weg(q.d);CH.o.fest.weg(q.f);fx.push({a:'bumm',x:q.x,y:q.y-20,t:0,d:.5});for(let k=0;k<16;k++)funke(q.x+rnd(-60,60),q.y-rnd(50),k%2?'#ffb040':'#ff7a30')});if(!n)return;
 T.feuer();wackel=Math.max(wackel,.3);CH.t=0;zielQ=null;const e=gegner.find(e=>e.nest&&e.nest.chef=='chili');if(e){e.offen=chDornen()?1.2:5;e.starr=Math.max(e.starr||0,chDornen()?1:4);zahl(e.x,e.y-130,chDornen()?'Nein!':'Meine Kiste!','#ffb040',1.3)}if(!chDornen())spaeter.push({t:.7,f:()=>piep(660,.5,'sine',.08,220)});sichern()}
ANG.glutwurf={bis:520,wind:.75,start:e=>{fx.push({a:'ring',x:e.x,y:e.y-60,t:0,d:.7,c:'#ff9a40'})},los:e=>{const x=H.x+H.vx*.22,y=H.y+H.vy*.22;kreisF(e,{x,y,r:76,wind:1.1,dmg:e.dmg,gross:1});schuss.push({s:'i_chili',feind:1,x:e.x,y:e.y,x0:e.x,y0:e.y,x1:x,y1:y,t:0,bogen:1.1,auf:s=>{T.feuer();fx.push({a:'bumm',x:s.x1,y:s.y1,t:0,d:.4});flaechen.push({pfuetze:1,glut:1,x:s.x1,y:s.y1,r:58,t:0,d:3,dmg:e.dmg*.3});chBrennt(s.x1,s.y1)}});e.hau=.25;ruhe(e,1.7)}};
function chFrucht(x,y){const o=CH.o,d=o.D('i_chili',x,y),l=o.L(x,y-10,130,'feuer');const t=o.T(x,y+6,85,'Glimmende Frucht aufheben',()=>{nah=null;S.leb.fl.chGlut=1;o.deko.weg(d);o.licht.weg(l);o.tun.weg(t);T.nimm();sag('Sie glimmt noch. Trockenes Holz solltest du damit besser nicht berühren.',3.5);sichern()})}
function fundTot(e){if(!e.nest||e.nest.chef!='chili'||!CH)return;e.nest.tot=1e12;S.leb.fl.chTot=[Math.round(e.x),Math.round(e.y)];if(chDornen())chFrucht(e.x,e.y);sichern()}
function chOeffnen(){const o=CH.o,{x,y}=CH;CH.d.s='truheauf';T.pflanze();const d=o.D('p_chili',x,y+4,{pfl:'chili'});
 rede([['','In der Kiste liegt kein Gold. Auf einem Bett aus Asche wächst eine einzige rote Pflanze.'],['','Sie ist heiß. Du bist aus Holz. Ihr seht euch eine Weile an.'],['held','…'],['','Dann legt sie sich in deine Hand, als hätte sie auf jemanden gewartet, der trotzdem zugreift.']],{ende:()=>{o.deko.weg(d);nimmPflanze('chili');probe('chili',x,y)}})}
// Nach dem Fund stehen drei schwache Gegner bereit, an denen man die neue Kraft ausprobiert
function probe(p,x,y){const z=FUND[p].z;spaeter.push({t:1.2,f:()=>{if(Z!='welt')return;H.cd[p]=0;for(let i=0;i<3;i++){const a=-.6+i*.6-Math.PI/2+Math.PI*(H.y<y?1:0),X=H.x+Math.cos(a)*270,Y=H.y+Math.sin(a)*190,e=G(SCHWACH[z][0],X,Y,{f:GF[z],z:'jagd',zt:2.4,cw:1});e.starr=.7;for(let k=0;k<6;k++)staub(X,Y)}}})}
function fundSchritt(dt){pollenSchritt(dt);if(!CH||Z!='welt'||offen||!chDornen())return;const e=gegner.find(e=>e.nest&&e.nest.chef=='chili');if(!e||e.z=='ruhe'||e.z=='heim')return;if((CH.t+=dt)>22){CH.t=-60;sag('Die Dornen um seine Kiste geben ihm Kraft. Sie sind trocken. Seine eigenen Früchte könnten sie anzünden.',4)}}
