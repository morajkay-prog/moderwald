// Boden: zeichnet Kacheln (128x128 kleine Pixel) für Welt und Dungeons. Läuft im Hintergrund (Worker) und auf der Seite.
const hash=(x,y)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,a=hash(X,Y),b=hash(X+1,Y),c=hash(X,Y+1),d=hash(X+1,Y+1),s=f*f*(3-2*f),t=g*g*(3-2*g);return(a+(b-a)*s)*(1-t)+(c+(d-c)*s)*t};
const KG=128,rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],pal=a=>a.map(rgb);
// Die Karte ist auf 12000x9000 entworfen und wird außerhalb des Dorfs (x bis 1760, y 4020 bis 4980) gestreckt.
const WEITE=2.2,wx=x=>x<=1760?x:1760+(x-1760)*WEITE,wy=y=>y<4020?4020-(4020-y)*WEITE:y>4980?4980+(y-4980)*WEITE:y,ux=x=>x<=1760?x:1760+(x-1760)/WEITE,uy=y=>y<4020?4020-(4020-y)/WEITE:y>4980?4980+(y-4980)/WEITE:y;
const MITTE=[6000,4500];
// Gebiet an einer Stelle: 0 Flüsterwald (Westen), 1 Dschungel (Norden), 2 Nebelmoor (Osten), 3 Dornenwüste (Süden), 4 Urbaum (Mitte)
function gebiet(x,y){x=ux(x);y=uy(y);const dx=x-MITTE[0]+(vn(x/400,y/400)-.5)*260,dy=y-MITTE[1]+(vn(x/400+50,y/400+9)-.5)*260;if(Math.hypot(dx,dy*1.2)<1300)return 4;return Math.abs(dx)/6000>Math.abs(dy)/4500?(dx<0?0:2):(dy<0?1:3)}
const GRAS=[['#141f22','#22342c','#2b4132','#395239','#557048'],['#0c211c','#16382a','#1d4a30','#2c6238','#4a8844'],['#10191c','#1c2c30','#253a3a','#335048','#4c6c5c'],['#3c2826','#5c3f34','#73523e','#8c6a4a','#b08c5e'],['#110e1a','#1f1a2c','#2a243a','#3a3350','#5c5078']].map(pal);
const WEG=[['#1c1a1e','#3c3430','#5c5040','#74664e','#8c7e60'],['#161a16','#33301f','#50472c','#6a5e3a','#8a7c4c'],['#141618','#2a2a2c','#403e38','#565246','#6e6a58'],['#33201e','#7c5a40','#a07a54','#b89468','#d8b888'],['#0e0c14','#332c40','#4c4458','#645a70','#84788c']].map(pal);
const SEE=[['#101a1c','#173c44','#1f4c54','#3c7a78'],['#0a1a18','#125048','#1a6a5a','#44a888'],['#101a16','#20382c','#2c4c38','#587c4c'],['#241a1c','#1c5a6c','#2c8ca0','#a0f0e8'],['#0c0a14','#2c1c48','#442c6c','#a878e8']].map(pal);
const RAUM={
 kapelle:{w:['#15151f','#252838','#3a4054','#545c70','#747c8c'],f:['#17161f','#262733','#343643','#434654'],t:'#6c1c2c'},
 tempel:{w:['#10201a','#1e3828','#345438','#507250','#74946a'],f:['#141f1a','#223428','#304838','#44604a'],t:'#2c5c28'},
 festung:{w:['#141a1c','#232e2e','#384640','#52625a','#74847a'],f:['#161c1a','#262e28','#363f34','#4a5242'],t:'#2c4438'},
 grab:{w:['#2a1a18','#4c3224','#765236','#a07a4c','#caa46c'],f:['#2c1e1a','#4a3426','#644a34','#806244'],t:'#6c2820'},
 sand:{w:['#2a1a18','#4c3224','#765236','#a07a4c','#caa46c'],f:['#6c4c30','#94703f','#b08a50','#c8a466'],t:'#6c2820'},
 eis:{w:['#101a2a','#1e3450','#345878','#5c88a8','#a0d0e4'],f:['#16243a','#223a54','#34546e','#4c7390'],t:'#2c5c7c'},
 eisglatt:{w:['#101a2a','#1e3450','#345878','#5c88a8','#a0d0e4'],f:['#3a6884','#5490ac','#6ca8c2','#a8dcea'],t:'#2c5c7c'},
 urbaum:{w:['#120e1a','#221a30','#382c48','#544464','#786488'],f:['#13101c','#211b2e','#2e263e','#403652'],t:'#4c2470'}};
for(const k in RAUM){const r=RAUM[k];r.w=pal(r.w);r.f=pal(r.f);r.t=rgb(r.t)}
// Kleine Muster im Boden: Grashalme, Laub, Kiesel am Wegrand, winzige Blüten. Gibt eine Farbe, 1 bis 4 für eine Grasfarbe oder null zurück.
const HALM=[[0,0,0,2,0, 2,0,0,2,0, 2,0,2,1,0, 1,2,2,0,0, 0,1,1,0,0],[0,2,0,0,0, 0,2,0,2,0, 0,1,2,1,0, 0,0,2,0,0, 0,0,1,0,0],[0,0,0,0,0, 0,0,2,0,0, 2,0,2,0,2, 1,2,2,2,1, 0,1,1,1,0],[0,0,0,0,0, 0,0,0,0,0, 0,2,0,0,0, 0,2,0,2,0, 0,1,2,1,0]];
const STREU=[[['#5a4426','#7a5428','#8c6a30'],['#c8c4dc','#d8b858']],[['#3e5a26','#6a5a28','#28502c'],['#e088b8','#e8c050']],[['#2c3a34','#48483a','#20302e'],['#88b8a8','#a8c8b8']]].map(q=>q.map(pal));
const KIES=pal(['#2a2c30','#565a58','#7c7e76']);
function bodenKlein(x,y,z,m,h,n){const i=Math.floor(x/7),j=Math.floor(y/7),u=hash(i+811,j+37),a=((x%7)+7)%7-(u*300&1),b=((y%7)+7)%7-(u*700&1);
 if(m<11&&u>.8){const k=hash(i,j+5),r=1.2+k*1.3,d=Math.hypot(a-2.5,(b-2.5)*1.3);if(d<r)return b<2.2?KIES[2]:KIES[1];if(d<r+1)return KIES[0]}
 const dicht=vn(x/34+80,y/30+11),laub=vn(x/42+200,y/36+60);
 if(laub>.78){const p=Math.floor((x+y*2)/4),q=Math.floor((y*2-x)/5),v=hash(p+17,q+9);if(v>1.56-laub*1.05&&hash(x,y)>.18)return STREU[z][0][v*997%3|0]}
 if(u>.95-dicht*.26&&a>=0&&b>=0&&a<5&&b<5){const e=HALM[u*9973&3][b*5+a];if(e)return e==2?(hash(i,j)>.5?2:3):1}
 if(dicht>.5&&h>.9965)return STREU[z][1][x+y&1];
 return h>.9985?4:null}
// Trampelpfad: Abstand zum Rand, negativ heißt auf dem Pfad. Breite schwankt, damit er getreten wirkt.
function pfadM(pf,x,y){let m=99;for(const s of pf){const a=s[2]-s[0],b=s[3]-s[1],t=Math.max(0,Math.min(1,((x-s[0])*a+(y-s[1])*b)/(a*a+b*b||1))),d=Math.hypot(x-s[0]-a*t,y-s[1]-b*t);if(d<m)m=d}return m<12?m-5.2+(vn(x/5+300,y/5)-.5)*4:99}
let BW={segs:[],pools:[]},BR=null;
function kachel(art,cx,cy){const N=KG,out=new Uint8ClampedArray(N*N*4),x0=cx*N,y0=cy*N,set=(i,c,m)=>{if(m){out[i]+=(c[0]-out[i])*m;out[i+1]+=(c[1]-out[i+1])*m;out[i+2]+=(c[2]-out[i+2])*m}else{out[i]=c[0];out[i+1]=c[1];out[i+2]=c[2];out[i+3]=255}};
 if(art=='welt'){
  const sg=BW.segs.filter(s=>Math.max(s[0],s[2])>x0-24&&Math.min(s[0],s[2])<x0+N+24&&Math.max(s[1],s[3])>y0-24&&Math.min(s[1],s[3])<y0+N+24),po=BW.pools.filter(p=>p[0]+p[2]*1.3>x0&&p[0]-p[2]*1.3<x0+N&&p[1]+p[3]*1.3>y0&&p[1]-p[3]*1.3<y0+N);
  const pf=(BW.pfade||[]).filter(s=>Math.max(s[0],s[2])>x0-12&&Math.min(s[0],s[2])<x0+N+12&&Math.max(s[1],s[3])>y0-12&&Math.min(s[1],s[3])<y0+N+12);
  const q=N/8+3,R=new Uint8Array(q*q);let misch=0;for(let j=0;j<q;j++)for(let i=0;i<q;i++){R[j*q+i]=gebiet((x0+i*8-8)*2,(y0+j*8-8)*2);if(R[j*q+i]!=R[0])misch=1}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=x0+i,y=y0+j,k=(j*N+i)*4,h=hash(x,y);const z=misch?R[((j+8+hash(y,x)*7|0)>>3)*q+((i+8+h*7|0)>>3)]:R[0],G=GRAS[z],D=WEG[z];
   let pm,m=99;for(const s of sg){const a=s[2]-s[0],b=s[3]-s[1],t=Math.max(0,Math.min(1,((x-s[0])*a+(y-s[1])*b)/(a*a+b*b))),e=Math.hypot(x-s[0]-a*t,y-s[1]-b*t)-s[4];if(e<m)m=e}
   if(m<8)m+=(vn(x/3.2,y/3.2)-.5)*4.2+(vn(x/11,y/11)-.5)*4;
   let c;if(m<-2.5){const v=vn(x/5+70,y/4);c=h>.985?D[4]:v>.72?D[3]:v<.24?D[1]:D[2]}else if(m<-.6)c=D[1];else if(m<.9)c=D[0];else if(m<2.4)c=G[0];
   else if((pm=pfadM(pf,x,y))<1.6)c=pm<-1.2?(h>.93?D[3]:vn(x/4+20,y/4)>.62?D[1]:D[2]).map(v=>v*.97):pm<0?(h>.35?D[1]:G[1]):h>.5?G[0]:G[1];
   else{const n=vn(x/26+9,y/20)+vn(x/7,y/6+40)*.45;c=n>.98?G[3]:n>.6?G[2]:G[1];if(z==3&&Math.sin(y*.55+vn(x/22,y/30)*9)>.86)c=G[n>.7?3:2];else{const e=z<4&&z!=3?bodenKlein(x,y,z,m,h,n):null;if(e)c=e===1?G[0]:e===2?G[3]:e===3?G[2]:e===4?G[4]:e}if(z==3&&h>.9985)c=G[4]}
   for(const p of po){const d=((x-p[0])/p[2])**2+((y-p[1])/p[3])**2+(vn(x/9,y/7)-.5)*.5;if(d<1){const W=SEE[z];c=d>.86?W[0]:vn(x/14,y/3)>.66?W[3]:vn(x/8,y/2)<.3?W[1]:W[2]}}
   set(k,c)}
  return out}
 const o=RAUM[BR.k],S=o.w,A=BR.r.filter(r=>r[0]<x0+N+20&&r[0]+r[2]>x0-20&&r[1]<y0+N+60&&r[1]+r[3]>y0-20),drin=(r,x,y,m)=>x>=r[0]-m&&y>=r[1]-m&&x<r[0]+r[2]+m&&y<r[1]+r[3]+m&&(!r[6]||((x-r[0]-r[2]/2)/(r[2]/2+m))**2+((y-r[1]-r[3]/2)/(r[3]/2+m))**2<1),ins=(x,y,m=0)=>{for(const r of A)if(drin(r,x,y,m))return r;return null},oben=(r,x)=>r[6]?r[1]+r[3]/2*(1-Math.sqrt(Math.max(0,1-((x-r[0]-r[2]/2)/(r[2]/2))**2))):r[1],M=BR.k=='eis'?[[150,190,214],[196,226,240],[230,244,250]]:[[34,68,45],[52,98,54],[70,122,60]],LEER=[10,9,16];
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=x0+i,y=y0+j,k=(j*N+i)*4,r=ins(x,y);
  if(r){const F=RAUM[r[7]||BR.k].f,sand=r[7]=='sand';if(sand){const v=vn(x/9,y/3)+vn(x/40,y/30)*.6;set(k,F[v>1.05?3:v>.7?2:v>.4?1:0])}else{const J=Math.floor(y/20),q=J&1?20:0,I=Math.floor((x+q)/40),u=((x+q)%40+40)%40,v=((y%20)+20)%20,h=hash(I+BR.sd,J);let c=h>.7?3:h<.25?1:2;if(u==1||v==1)c=Math.min(3,c+1);if(hash(x,y)>.95)c--;if(h>.86&&Math.abs(u-v*1.6-4-hash(I,v>>2)*4)<1)c=0;if(!u||!v)c=0;set(k,F[Math.max(0,c)])}
   if(r[4]==1){const e=Math.abs(x-r[5]);if(e<15&&vn(x/9,y/8)<.76)set(k,e>11&&e<14?[200,154,72]:o.t,e>11&&e<14?.6:.62)}
   const m=vn(x/22+5,y/18);if(!sand&&m>.72&&hash(x+3,y)>.45)set(k,M[m>.8?1:0],.8)}
  else{let w=0;for(const r of A)if(x>=r[0]&&x<r[0]+r[2]&&y<r[1]+(r[6]?r[3]/2:0)&&y>=r[1]-48){const d=Math.ceil(oben(r,x))-y;if(d>0&&d<=48&&(!w||d<w))w=d}
   if(w){const J=48-w,q=(J/11|0)&1?12:0;const e=J%11==10||(x+q)%25==24,h=hash(((x+q)/25|0)+99,(J/11|0)+r1(A,x));let c=h>.8?3:h<.3?1:2;if(J%11==0)c++;if(w<7)c=Math.max(0,c-1);set(k,J<5?S[J<1?4:3]:e?S[0]:S[Math.min(4,c)]);if(w<3)set(k,S[0]);if(vn(x/6,1)>.62&&J>5&&J<8+vn(x/2,7)*34)set(k,M[(x+J)%3],.85)}
   else if(ins(x,y,9))set(k,S[(x*3+y)%11==0?2:3]);else if(ins(x,y,11))set(k,S[0]);else set(k,LEER)}}
 return out}
const r1=(A,x)=>x>>9;
if(typeof WorkerGlobalScope!='undefined'&&self instanceof WorkerGlobalScope)self.onmessage=e=>{const m=e.data;if(m.welt)BW=m.welt;if('raum' in m)BR=m.raum;if(m.k){const d=kachel(m.art,m.x,m.y);self.postMessage({k:m.k,d},[d.buffer])}};
