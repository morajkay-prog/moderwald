'use strict';
/* Der Urbaum wird gesund: Reihenfolge, in der seine Pixel heilen, und die Szene der Verwandlung.
   Jeder Lichtsamen heilt eine Krone, nach dem Ende folgen Tor, Stamm und die übrigen Kronen. */
const HEIL=(()=>{
 const N=256,h2=(x,y)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,weich=k=>(k=cl(k,0,1))*k*(3-2*k);
 // Mitte, Größe, Anfang und Ende auf der Skala von 0 (krank) bis 1 (gesund)
 const KRONEN=[[43,114,44,0,.15],[217,52,40,.15,.3],[38,52,38,.3,.45],[216,124,40,.45,.6],[150,85,42,.8,.9],[121,30,58,.86,1]],STUFEN_=[0,.15,.3,.45,.6,1];
 let folge=null,K=null,G_=null;
 function ordnen(){folge=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const r=h2(x>>2,y>>2)*.03+h2(x,y)*.012;let v;
   const tor=Math.hypot((x-126)/27,(y-216)/36);if(tor<1.2)v=.6+tor*.035+r*.8;
   else{let m=1e9,b=null;for(const k of KRONEN){const d=Math.hypot(x-k[0],(y-k[1])*1.12)/k[2];if(d<m){m=d;b=k}}
    if(m<1.18&&!(y>128&&x>84&&x<172))v=mix(b[3],b[4]-.035,cl(m/1.18,0,1))+r;else v=mix(.63,.82,cl((250-y)/150,0,1))+Math.abs(x-126)/126*.05+r}
   folge[y*N+x]=cl(v,.001,.995)}}
 const lesen=b=>{const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.drawImage(b,0,0);return new Uint32Array(x.getImageData(0,0,N,N).data.buffer)};
 const bereit=(krank,gesund)=>{if(!folge)ordnen();K=lesen(krank);G_=lesen(gesund)};
 // Malt den Baum im Zustand p auf eine Fläche von 256 x 256. rand: Breite des leuchtenden Saums
 function male(c,p,rand=0){const x=c.getContext('2d'),d=c._d||(c._d=x.createImageData(N,N)),u=c._u||(c._u=new Uint32Array(d.data.buffer));for(let i=0;i<u.length;i++){const f=folge[i];if(f>p)u[i]=K[i];else if(rand&&f>p-rand&&p<1.02&&K[i]>>>24>60)u[i]=f>p-rand*.4?0xffe8fcff:0xff70d8ff;else u[i]=G_[i]}x.putImageData(d,0,0)}
 const flaeche=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

 /* ---------- Die Szene. bild(n) liefert [Quelle, x, y, Breite, Höhe, Fuß x, Fuß y, Größe] ---------- */
 const DAUER=19,TEXTE=[[0,'Der Moder ist fort. Zum ersten Mal ist es ganz still.'],[3.2,'Vier Lichtsamen kehren heim.'],[7,'Das Licht steigt durch den Stamm. Was krank war, fällt ab.'],[11.2,'In der Mitte der Welt treibt der Urbaum ein Blatt. Dann noch eins.'],[15,'Dann hört niemand mehr auf zu zählen.']];
 function szene(cv,bild,held='held3h',W=960){cv.width=W;cv.height=480;const g=cv.getContext('2d'),H=480,baum=flaeche(N,N),BX=720,BH=330,GY=214;
  // Wald und Wiese zweimal vorzeichnen: nachts und am Morgen
  const wald=[0,1].map(tag=>{const c=flaeche(BX,BH),x=c.getContext('2d');x.imageSmoothingEnabled=false;const L=['baum1','baum3','baum2','dsch1','baum4'];
   for(let r=0;r<3;r++){const e=flaeche(BX,BH),q=e.getContext('2d');q.imageSmoothingEnabled=false;for(let i=0;i<19;i++){const b=bild(L[(i*2+r*3)%5]),k=(r+1.7)*.36,X=i*42+h2(i,r)*26-20;q.drawImage(b[0],b[1],b[2],b[3],b[4],X-b[5]*k,206+r*9-b[6]*k,b[3]*k,b[4]*k)}q.globalCompositeOperation='source-atop';q.fillStyle=tag?['rgba(196,226,190,.78)','rgba(140,190,140,.6)','rgba(84,140,92,.4)'][r]:['rgba(34,48,72,.94)','rgba(22,32,52,.92)','rgba(14,20,36,.88)'][r];q.fillRect(0,0,BX,BH);x.drawImage(e,0,0)}
   for(let y=200;y<BH;y+=2)for(let X=0;X<BX;X+=2){const n=h2(X>>2,y>>1),m=h2(X,y),o=208+h2(X>>3,1)*8;if(y<o)continue;const p=tag?['#5c9a44','#6cab4a','#528c40','#84c052']:['#1c2a2c','#203032','#192628','#26343a'];x.fillStyle=p[(n*3|0)+(m>.94?1:0)];x.fillRect(X,y,2,2)}
   return c});
  const him=[['#0a0f1e','#1a2740','#2c3f58'],['#6cb4d0','#b8dcc8','#fbeeb0']].map(f=>{const v=g.createLinearGradient(0,0,0,H);f.forEach((c,i)=>v.addColorStop(i/2,c));return v});
  const schein=flaeche(128,128);{const x=schein.getContext('2d'),v=x.createRadialGradient(64,64,0,64,64,64);v.addColorStop(0,'rgba(255,240,170,1)');v.addColorStop(.35,'rgba(255,214,110,.45)');v.addColorStop(1,'rgba(255,200,80,0)');x.fillStyle=v;x.fillRect(0,0,128,128)}
  const SAMEN=['#c8f060','#ff8ab0','#a0e8ff','#ffc850'],P=t=>t<6.7?.6:t<11?mix(.6,.84,weich((t-6.7)/4.3)):t<14.4?mix(.84,1.06,(t-11)/3.4):1.1;let altP=-1;
  function zeig(t){const tag=weich((t-10.6)/4.2),zi=t<3?4.5:t<6.8?mix(4.5,4.9,weich((t-3)/3.5)):t<11?mix(4.9,3.1,weich((t-6.8)/4.2)):mix(3.1,1.78,weich((t-11)/3.6)),mx=128,my=t<6.8?212:t<11?mix(212,128,weich((t-6.8)/4.2)):mix(128,140,weich((t-11)/3.6)),beb=t>6.5&&t<8?(8-t)*2.4:t>11&&t<12.4?(12.4-t)*1.6:0,z=zi*(t<3?1+t*.012:1.036);
   const ox=W/2-mx*z+Math.sin(t*71)*beb,oy=H/2-my*z+Math.cos(t*57)*beb,X=x=>ox+x*z,Y=y=>oy+y*z;g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.globalAlpha=1;g.fillStyle=him[0];g.fillRect(0,0,W,H);
   if(tag<1)for(let i=0;i<60;i++){g.globalAlpha=(1-tag)*(.4+.4*Math.sin(t*1.5+i));g.fillStyle='#d8e4ff';g.fillRect(h2(i,1)*W|0,h2(i,2)*H*.5|0,3,3)}
   g.globalAlpha=tag;g.fillStyle=him[1];g.fillRect(0,0,W,H);g.globalAlpha=1;
   const wz=mix(1,z,.86),wx=W/2-BX/2*wz+Math.sin(t*71)*beb*.5,wy=oy+250*z-226*wz;g.drawImage(wald[0],wx,wy,BX*wz,BH*wz);
   // Das Grün breitet sich vom Stamm nach außen aus
   const w=weich((t-9.2)/5.2);if(w>0){g.save();g.globalAlpha=1;g.beginPath();g.ellipse(X(128),Y(246),w*760,w*620,0,0,7);g.clip();g.drawImage(wald[1],0,GY,BX,BH-GY,wx,wy+GY*wz,BX*wz,(BH-GY)*wz);g.restore();g.globalAlpha=tag;g.drawImage(wald[1],0,0,BX,GY,wx,wy,BX*wz,GY*wz);g.globalAlpha=1}
   // Lichtstrahlen
   if(tag>0){g.save();g.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const a=X(-40+i*56),b=26+h2(i,4)*40;g.globalAlpha=tag*(.07+.05*Math.sin(t*.7+i*2));g.fillStyle='#fff0b0';g.beginPath();g.moveTo(a+120,-10);g.lineTo(a+120+b*1.6,-10);g.lineTo(a-60+b*3,Y(256));g.lineTo(a-110,Y(256));g.fill()}g.restore()}
   const S=(n,x,y,k=1,f)=>{const b=bild(n),q=z*.5*b[7]*k;g.save();g.translate(X(x),Y(y));if(f)g.scale(f,1);g.drawImage(b[0],b[1],b[2],b[3],b[4],-b[5]*q,-b[6]*q,b[3]*q,b[4]*q);g.restore()};
   const licht=(x,y,r,a)=>{g.save();g.globalCompositeOperation='lighter';g.globalAlpha=cl(a,0,1);g.drawImage(schein,X(x)-r*z,Y(y)-r*z,r*2*z,r*2*z);g.restore()};
   const p=P(t);if(tag>0)licht(128,120,170,tag*.55);
   if(p!==altP){male(baum,p,t>6.7&&t<14.6?.035:0);altP=p}g.save();g.fillStyle='rgba(8,14,16,.35)';g.beginPath();g.ellipse(X(126),Y(247),112*z,11*z,0,0,7);g.fill();g.drawImage(baum,X(0),Y(0),N*z,N*z);g.restore();
   licht(126,214,t<6.6?30:mix(30,64,weich((t-6.6)/.8)),t<6.4?.12+.04*Math.sin(t*3):.85*(1-tag*.45)+.1*Math.sin(t*5));
   const auf=cl((t-6.6)/4.4,0,1);if(t>6.6&&t<11.5)licht(126,mix(214,110,weich(auf)),58,.8*(1-cl((t-10.8)/.7,0,1)));
   // Blumen gehen auf
   for(let i=0;i<34;i++){const s=i%2?1:-1,x=126+s*(34+h2(i,8)*150),y=247+h2(i,9)*38,k=weich((t-10-Math.abs(x-126)/60-h2(i,5))/.5);if(k>0)S(i%6==5?'farn':'blumen'+(1+i%3),x,y,.75*k)}
   for(const[x,y]of[[-44,250],[296,252],[-10,262],[270,266]])if(w>.5)S('busch1',x,y,1.2*weich((w-.5)*4));
   // Moder fällt als dunkle Blätter und löst sich in Gold auf
   for(let i=0;i<110;i++){const s=7+h2(i,11)*7,u=(t-s)/2.4;if(u<0||u>1)continue;const x=20+h2(i,12)*214,y=mix(30+h2(i,13)*150,248,u*u*.8)-6*Math.sin(u*9+i),q=1.6*z;g.globalAlpha=u>.75?(1-u)*4:1;g.fillStyle=u<.45?'#5c2a88':u<.62?'#b07ad0':'#ffd870';g.fillRect(X(x+Math.sin(u*8+i)*7),Y(y),q*1.7,q)}
   // Blüten und Lichtpunkte im neuen Morgen
   if(t>12)for(let i=0;i<70;i++){const v=5+h2(i,21)*4,u=((t-12+h2(i,22)*v)/v)%1,a=Math.min(1,(t-12)/1.5)*Math.sin(u*Math.PI),gold=i%3==0,x=-60+h2(i,23)*380+Math.sin(u*7+i)*12;g.globalAlpha=a;g.fillStyle=gold?'#ffe27a':i%3==1?'#fff4e4':'#b4e04c';const q=(gold?1.1:1.7)*z;g.fillRect(X(x),Y(gold?250-u*230:20+u*235),q*(gold?1:1.5),q)}
   g.globalAlpha=1;
   // Die zwei, die davorstehen
   const atem=Math.sin(t*2)*.35;S('bruderh',98,262+atem*.4,1);S(held,154,261-atem*.4,1);if(t>6.6){licht(100,232,20,.18);licht(151,238,16,.18)}
   // Vier Samen steigen auf und kreisen zum Tor
   if(t>2.6&&t<6.9)for(let i=0;i<4;i++){const a=t-2.6-i*.28;if(a<0)continue;const u=weich(a/3.1),r=34*Math.sin(Math.min(1,a/3.1)*Math.PI),w_=i*1.571+t*2.6,x=mix(151,126,u)+Math.cos(w_)*r,y=mix(236,214,u)-20*Math.sin(u*Math.PI)+Math.sin(w_)*r*.55,k=a>3?cl(1-(a-3)*4,0,1):Math.min(1,a*3);if(k<=0)continue;for(let j=1;j<7;j++){const w2=w_-j*.13;g.globalAlpha=.5*k*(1-j/7);g.fillStyle=SAMEN[i];const q=(2.4-j*.25)*z*.8;g.fillRect(X(mix(151,126,u)+Math.cos(w2)*r)-q/2,Y(mix(236,214,u)-20*Math.sin(u*Math.PI)+Math.sin(w2)*r*.55)-q/2,q,q)}g.globalAlpha=1;licht(x,y,15*k,.8);S('i_samen',x,y,.42*k)}
   if(t>6.4&&t<7.5){g.globalAlpha=t<6.7?(t-6.4)/.3*.9:(7.5-t)/.8*.9;g.fillStyle='#fff6d0';g.fillRect(0,0,W,H)}
   if(t<.8||t>DAUER-.8){g.globalAlpha=t<.8?1-t/.8:cl((t-DAUER+.8)/.8,0,1);g.fillStyle='#0a0c12';g.fillRect(0,0,W,H)}g.globalAlpha=1}
  return{zeig,DAUER,text:t=>{let s='';for(const[a,b]of TEXTE)if(t>=a)s=b;return s}}}
 return{bereit,male,szene,STUFEN:STUFEN_,DAUER}})();

/* ---------- Im Spiel: Der Baum in der Welt zeigt, wie viele Lichtsamen zurück sind ---------- */
const URB={l:null,p:-1,c:null,bild:new Image};URB.bild.src='b/urbaum-gesund.png';
function baumStand(){const F=S.leb.fl,n=[0,1,2,3].filter(z=>S.dst[z]).length,p=F.ende?1.1:HEIL.STUFEN[n];if(!IMG.fig)return;if(!URB.bild.complete||!URB.bild.naturalWidth){URB.bild.onload=baumStand;return}
 if(!URB.c){HEIL.bereit(IMG.fig,URB.bild);const c=URB.c=document.createElement('canvas');c.width=c.height=256;IMG.heil=c;ATLAS.urbaum=[0,0,256,256,128,250,2,'heil']}
 if(p!==URB.p){URB.p=p;HEIL.male(URB.c,p);URB.c.neu=1}if(URB.l)URB.l.c=F.ende?'gold':'lila';
 // Auch tote Bäume in befreiten Gebieten treiben ohne Neuladen wieder aus
 const g_=Object.keys(S.dst).length;if(URB.g!==g_||URB.o!==OW){URB.g=g_;URB.o=OW;for(const L of OW.deko.m.values())for(const d of L)if(/^(tot|schaedel|schatt1)/.test(d.s)){const z=gebiet(d.x,d.y);if(S.dst[z])d.s=geheilt(d.s,z)}}
 weltHeilen();if(F.kronen===undefined)F.kronen=S.spiel>200?n:0;if(n>F.kronen){F.kronen=n;spaeter.push({t:9,f:()=>sag(['','Weit weg, in der Mitte der Welt, wird eine Krone des Urbaums grün.','Noch eine Krone des Urbaums trägt wieder Blätter.','Drei Kronen des Urbaums sind wieder grün.','Vier Kronen sind grün. Nur der Stamm des Urbaums ist noch krank.'][n],5)})}}
// Nach dem Ende schweben Blüten und Lichtpunkte um den Baum
function baumLeben(dt){if(Z!='welt'||offen||!S.leb.fl.ende)return;const[x,y]=GEB[4].dg;if(hyp(H.x-x,H.y-y)>900||rnd()>dt*9)return;const gold=rnd()<.5;fx.push({a:'funke',x:x+rnd(-250,250),y:gold?y-rnd(60):y-160-rnd(300),t:0,d:rnd(1.6,2.8),c:gold?'#ffe27a':rnd()<.5?'#fff4e4':'#b4e04c',vx:rnd(-14,14)})}
function heilSchau(ende){animHol('wbruder');panel('heilung',ende)}
FENSTER.heilung=(b,kopf,P,[ende])=>{$('panel').className='voll';b.className='bildschau heilung';const c=el('canvas','szene'),u=el('div','unterschrift'),t_=el('p','',' '),f=el('div','fuss');let aus=0,t0=0,takt=0;
 const fertig=()=>{if(aus)return;aus=1;zu0();ende&&ende()};f.append(Object.assign(knopf('Überspringen',fertig),{className:'leise'}));u.append(t_,f);b.append(c,u);if(!URB.bild.naturalWidth)return fertig();HEIL.bereit(IMG.fig,URB.bild);
 const br=ANIM.wbruder&&ANIM.wbruder.block.h[0],F=HEIL.szene(c,n=>n=='bruderh'?AB.wbruder&&br?[AB.wbruder,...br,1]:[FI('wbruder'),...ATLAS.wbruder]:[FI(n),...ATLAS[n]],'held'+heldNr()+'h',cl(Math.round(480*(c.clientWidth||2)/(c.clientHeight||1)/2)*2,960,1220));
 const KLANG=[[2.7,()=>piep(392,.8,'sine',.07)],[2.98,()=>piep(494,.8,'sine',.07)],[3.26,()=>piep(587,.8,'sine',.07)],[3.54,()=>piep(784,1,'sine',.07)],[6.5,()=>{T.lvl();rausch(1.2,.16,500)}],[8.4,()=>rausch(2.4,.05,1800)],[11.1,()=>{T.pflanze();rausch(.8,.1,900)}],[12.6,()=>T.pflanze()],[14.4,()=>T.neuePflanze()]];
 const lauf=n=>{if(aus||offen!='heilung'||!c.isConnected){aus=1;return}if(!t0)t0=n;if(n-takt>250&&takt)t0+=n-takt-16;takt=n;const t=(n-t0)/1000;if(t>=F.DAUER)return fertig();F.zeig(t);const s=F.text(t);if(t_.textContent!=s)t_.textContent=s;while(KLANG.length&&t>=KLANG[0][0])KLANG.shift()[1]();requestAnimationFrame(lauf)};F.zeig(0);requestAnimationFrame(lauf)};
