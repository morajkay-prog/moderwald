'use strict';
/* Baumhöhlen: Von den Bäumen, die im Bild ein Loch haben, ist jeder fünfte bewohnt oder gefüllt.
   Augen im Loch heißen Moderhörnchen, ein Schimmer heißt Beute. Nach zehn Minuten Spielzeit ist ein geleertes Loch wieder voll. */
// Lage des Lochs vom Fußpunkt aus, in Bildpunkten der Welt
const BLOCH={lw_eiche:[4,-45]};
ATLAS.hoernchen=[0,194,31,28,15,27,1,'beute'];
ANIM.hoernchen={"laufen":{"s":[[510,0,14,34,7,34],[269,44,16,32,8,32],[525,0,18,34,9,34],[332,79,26,29,13,35],[128,170,29,22,16,34],[286,44,24,32,12,36],[311,44,16,32,8,32],[544,0,14,34,7,34],[559,0,14,34,7,34]],"o":[[46,111,31,28,15,28],[218,79,34,30,18,30],[568,44,39,31,21,31],[121,44,44,33,22,36],[107,0,42,40,21,40],[35,0,35,41,16,41],[307,0,30,37,12,37],[328,44,29,32,12,32],[78,111,31,28,15,28]],"h":[[0,79,15,31,7,31],[358,44,19,32,8,34],[443,0,16,36,8,33],[102,141,16,27,8,31],[16,79,15,31,7,31],[378,44,19,32,8,34],[460,0,16,36,8,33],[110,111,16,28,8,31],[32,79,15,31,7,31]],"w":[[127,111,31,28,16,28],[253,79,34,30,16,30],[48,79,39,31,18,31],[166,44,44,33,22,36],[150,0,42,40,21,40],[71,0,35,41,19,41],[338,0,30,37,18,37],[398,44,29,32,17,32],[159,111,31,28,16,28]]},"angriff":{"s":[[574,0,14,34,7,34],[191,111,18,28,10,38],[428,44,15,32,8,43],[119,141,18,27,9,42],[288,79,20,30,10,30],[266,141,24,26,12,26],[477,0,32,36,16,29],[0,0,34,43,17,34],[589,0,14,34,7,34]],"o":[[210,111,31,28,15,28],[242,111,32,28,17,28],[275,111,33,28,19,28],[309,111,34,28,24,28],[512,141,48,23,20,23],[561,141,48,23,20,23],[320,141,48,25,18,23],[138,141,49,27,18,24],[344,111,31,28,15,28]],"h":[[88,79,15,31,7,31],[359,79,19,29,8,29],[379,79,19,29,8,29],[193,0,19,40,8,39],[253,0,26,39,13,39],[211,44,28,33,14,40],[213,0,19,40,8,39],[399,79,19,29,8,29],[104,79,15,31,7,31]],"w":[[376,111,31,28,16,28],[408,111,32,28,15,28],[441,111,33,28,14,28],[475,111,34,28,10,28],[0,170,48,23,28,23],[49,170,48,23,28,23],[369,141,48,25,30,23],[188,141,49,27,31,24],[510,111,31,28,16,28]]},"sprung":{"s":[[604,0,14,34,7,34],[444,44,16,32,8,32],[542,111,17,28,9,28],[0,44,18,34,9,39],[419,79,26,29,13,42],[158,170,29,22,16,41],[98,170,29,23,16,40],[461,44,24,32,12,41],[19,44,15,34,7,34]],"o":[[560,111,31,28,15,28],[0,141,34,28,17,28],[486,44,40,32,23,32],[35,44,42,34,21,39],[446,79,44,29,21,41],[418,141,46,25,23,39],[491,79,45,29,23,37],[369,0,36,37,16,37],[120,79,32,31,14,31]],"h":[[153,79,15,31,7,31],[537,79,19,29,8,29],[233,0,19,40,8,39],[280,0,26,39,13,41],[240,44,28,33,14,42],[291,141,28,26,14,42],[238,141,27,27,13,40],[309,79,22,30,11,35],[169,79,15,31,7,31]],"w":[[35,141,31,28,16,28],[67,141,34,28,17,28],[527,44,40,32,17,32],[78,44,42,34,21,39],[557,79,44,29,23,41],[465,141,46,25,23,39],[0,111,45,29,22,37],[406,0,36,37,20,37],[185,79,32,31,18,31]]}};
const HOEHLE_VOLL=600,BHOEHLEN=new Map();
let hoehleOW=null;const HUEPF=[];
const hoehlenS=()=>S.leb.fl.hoehlen=S.leb.fl.hoehlen||{};
Object.assign(GT,{hoernchen:{n:'Moderhörnchen',hp:16,dmg:4,spd:165,xp:7,r:13,g:0,schwach:1}});
ROLLE.hoernchen={r:'Kleinzeug',weg:'kreis',an:['nussbiss']};KST.hoernchen=[1,0];
ANG.nussbiss={von:30,bis:165,wind:.6,start:e=>linieF(e,Math.atan2(e.ay,e.ax),145,16,.6,{nur:1}),los:e=>{e.z='sprung';e.zt=.3;e.traf=0;e.vs=480;e.hops=26;e.giftig=1}};
// Eigene Streuung: Die Bäume selbst werden schon mit hash() gewählt, derselbe Wert würde beides verkoppeln
const hoehleZahl=(d,n)=>hash(hash(Math.round(d.x),n*7919+3)*1e9|0,hash(Math.round(d.y),n*104729+11)*1e9|0),hoehleBewohnt=d=>hoehleZahl(d,1)<.2;
// Was drin ist, hängt am Ort und an der Zahl der Füllungen, damit Neuladen nichts ändert
function hoehleInhalt(d){const n=hoehlenS()[d.hk]?.[1]||0,q=hoehleZahl(d,n+2);return q<.4?'tier':q<.64?'bern':q<.82?'sack':'xp'}
const hoehleVoll=d=>{const q=hoehlenS()[d.hk];return!q||S.spiel-q[0]>HOEHLE_VOLL};
function hoehlenBau(){hoehleOW=OW;BHOEHLEN.clear();const alle=new Set;for(const a of OW.deko.m.values())for(const d of a)if(BLOCH[d.s]&&!d.pfl)alle.add(d);
 for(const d of alle){if(!hoehleBewohnt(d)||inDorf(d.x,d.y,60))continue;d.hk=Math.round(d.x)+'_'+Math.round(d.y);d.loch=BLOCH[d.s];BHOEHLEN.set(d.hk,d);const l=OW.L(d.x+d.loch[0],d.y+d.loch[1]+8,70,'gold',.8);l.wenn=()=>hoehleVoll(d)&&hoehleInhalt(d)!='tier';OW.T(d.x,d.y+14,72,'In das Loch greifen',()=>hoehleGreif(d),{sym:'hand',wenn:()=>hoehleVoll(d)&&!H.reit})}
 HUEPF.length=0;const F=hoehlenS();for(const k in F)if(!BHOEHLEN.has(k))delete F[k]}
function hoehleGreif(d){nah=null;const F=hoehlenS(),was=hoehleInhalt(d),z=Math.max(0,gebiet(d.x,d.y)),x=d.x+d.loch[0],y=d.y+18;F[d.hk]=[Math.round(S.spiel),(F[d.hk]?.[1]||0)+1];
 for(let i=0;i<7;i++)fx.push({a:'teil',x,y:d.y+d.loch[1],vx:rnd(-120,120),vy:rnd(-160,-20),t:0,d:.5,c:['#5a4430','#6f8a3a','#3a2a20'][i%3]});
 if(was=='tier'){T.zung?.();wackel=Math.max(wackel,.12);const n=z>0&&rnd()<.25?2:1;animHol('hoernchen');for(let i=0;i<n;i++){const w=rnd(-.5,.5)+(H.x<d.x?Math.PI*.75:Math.PI*.25);HUEPF.push({d,z,t:-i*.35,x0:x,y0:d.y+d.loch[1]+10,x1:d.x+Math.cos(w)*(74+i*20),y1:d.y+22+Math.sin(w)*30,ri:Math.cos(w)<0?'w':'o'})}zahl(x,d.y+d.loch[1]-24,n>1?'Zwei!':'Krrk!','#b8f050',1);return}
 T.nimm();if(was=='bern')for(let i=0;i<3;i++)drop('bern',x,y,Math.max(1,Math.round((1+rnd(2))*Math.sqrt(GF[z].x))));
 else if(was=='sack')drop('sack',x,y,1);else for(let i=0;i<3;i++)drop('xp',x,y,3*GF[z].x*weltK(z));
 if(!S.leb.fl.hoehle1){S.leb.fl.hoehle1=1;sag('In manchen Baumlöchern liegt etwas. In anderen wohnt jemand.',4)}}
// Ein Biss vergiftet kurz
function hoehleBiss(e){if(e&&e.t=='hoernchen'&&H.hp>0)H.gift=Math.max(H.gift||0,2.4)}
function hoehlenSchritt(dt){if(Z!='welt'||!OW)return;if(hoehleOW!==OW)hoehlenBau();
 for(let i=HUEPF.length;i--;){const h=HUEPF[i];if((h.t+=dt)<.62)continue;HUEPF.splice(i,1);if(H.hp<=0)continue;G('hoernchen',h.x1,h.y1,{f:GF[h.z],z:'jagd',zt:.5}).ri=h.ri;for(let k=0;k<4;k++)staub(h.x1,h.y1)}}
// Bild 0 bis 2 duckt es sich noch im Loch, danach fliegt es zum Boden. Die Höhe des Sprungs steckt im Bild
function huepfMalen(h){if(h.t<0)return;const i=Math.min(8,h.t/.62*9),k=cl((i-2)/5,0,1);if(AB.hoernchen)szene('hoernchen','sprung',h.ri,i,lerp(h.x0,h.x1,k),lerp(h.y0,h.y1,k*k));else bild('hoernchen',lerp(h.x0,h.x1,k),lerp(h.y0,h.y1,k*k))}
// Augen blinzeln alle paar Sekunden auf, Beute glimmt bernsteinfarben, grün oder erdig
function hoehlenMalen(Q){if(Z!='welt'||!BHOEHLEN.size)return;for(const h of HUEPF)Q.push([Math.max(h.d.y,h.y1)+1,()=>huepfMalen(h),10]);OW.deko.um(cx-160,cy-60,cx+VB+160,cy+VH+300,d=>{if(!d.hk||!sicht(d.x,d.y,240)||!offenG(gebiet(d.x,d.y))||!hoehleVoll(d))return;
  const was=hoehleInhalt(d),ph=hash(d.x,d.y)*9,t=(zeit+ph)%4.6,nk=typeof lwNeig=='function'?-lwNeig(d)*d.loch[1]/(ATLAS[d.s][5]*ATLAS[d.s][6]):0,x=Math.round(d.x+d.loch[0]+nk-cx),y=Math.round(d.y+d.loch[1]-cy);
  Q.push([d.y+.5,()=>{if(was=='tier'){if(t>2.6||t>1.2&&t<1.32)return;const s=Math.sin((zeit+ph)*.7)>0?2:-2;g.globalAlpha=Math.min(1,t*5,(2.6-t)*5);for(const a of[-6,4]){g.fillStyle='#2c5a10';g.fillRect(x+a+s-1,y-3,5,6);g.fillStyle='#c8ff50';g.fillRect(x+a+s,y-2,3,4)}g.globalAlpha=1}
   else{const c={bern:'#ffb040',sack:'#d0a070',xp:'#a8f05f'}[was],k=.5+.5*Math.sin((zeit+ph)*2.2);g.globalAlpha=.3*k+.1;g.fillStyle=c;g.fillRect(x-7,y-6,14,14);g.globalAlpha=.8+.2*k;g.fillRect(x-5,y+3,10,4);g.fillRect(x-2,y-1,5,4);g.globalAlpha=k>.6?1:0;g.fillStyle='#ffffff';g.fillRect(x+(k>.85?1:-3),y,3,3);g.globalAlpha=1}},10])})}
