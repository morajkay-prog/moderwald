'use strict';
/* Der Pfeil führt um gesperrte Gebiete, Mauern und Wasser herum statt durch sie hindurch.
   Vom Ziel aus wird einmal über ein grobes Netz gerechnet, danach folgt der Pfeil dem kürzesten Weg. Wege sind billiger als Gelände. */
const FZ=240;let FELD=null;const Y0=WELT.y0||0;
function fuehrFeld(x,y){const k=[Math.floor(x/FZ),Math.floor(y/FZ),S.gebiet].join();if(FELD&&FELD.k==k)return FELD;const B=Math.ceil(WELT.w/FZ),T_=Math.ceil((WELT.h-Y0)/FZ),n=B*T_,D=new Float32Array(n).fill(1e9),K=fuehrKosten(B,T_);
 const zi=cl(Math.floor((y-Y0)/FZ),0,T_-1)*B+cl(Math.floor(x/FZ),0,B-1),EI=[[]];D[zi]=0;EI[0].push(zi);
 for(let d=0;d<EI.length;d++)for(const i of EI[d]||[]){if(Math.floor(D[i]*2)<d)continue;const a=i%B,b=i/B|0;for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){if(!u&&!v||a+u<0||a+u>=B||b+v<0||b+v>=T_)continue;const j=i+u+v*B,c=K[j];if(c>90)continue;if(u&&v&&(K[i+u]>90||K[i+v*B]>90))continue;const w=D[i]+c*(u&&v?1.41:1);if(w<D[j]-.01){D[j]=w;const e=Math.floor(w*2);(EI[e]=EI[e]||[]).push(j)}}}
 return FELD={k,D,B,T:T_,K}}
let FKOST=null;function fuehrKosten(B,T_){if(FKOST&&FKOST.g==S.gebiet)return FKOST.K;const K=new Float32Array(B*T_);for(let j=0;j<T_;j++)for(let i=0;i<B;i++){const x=(i+.5)*FZ,y=(j+.5)*FZ+Y0;K[j*B+i]=!offenG(gebiet(x,y))?99:amWasser(x,y,0)?6:wegAbst(x,y,400)<150?1:1.7}FKOST={g:S.gebiet,K};return K}
const freieLinie=(x0,y0,x1,y1)=>{const n=Math.ceil(hyp(x1-x0,y1-y0)/70);for(let i=1;i<n;i++){const x=lerp(x0,x1,i/n),y=lerp(y0,y1,i/n);if(!offenG(gebiet(x,y))||amWasser(x,y,0))return false}return true};
// Punkt, auf den der Pfeil zeigen soll
// Das Dorf hat zwei Tore: im Süden und im Osten. Wer auf der anderen Seite der Mauer steht, wird zum näheren geführt
const DTORE=[[1100,4900,1100,5060],[1690,4512,1840,4512]];
function torOrt(q){const drin=inDorf(H.x,H.y,10),zi=inDorf(q.x,q.y,10);if(drin==zi)return q;let b=q,m=1e9;for(const[a,c,d,e]of DTORE){const[x,y,X,Y]=drin?[a,c,d,e]:[d,e,a,c],w=hyp(x-H.x,y-H.y)+hyp(q.x-X,q.y-Y);if(w<m){m=w;const quer=Math.abs(a==d?H.x-x:H.y-y),da=hyp(x-H.x,y-H.y)<60||quer<40&&hyp(X-H.x,Y-H.y)<230;b=da?{x:X,y:Y}:{x,y}}}
 return b}
function pfeilOrt(q){if(Z!='welt'||q.x===undefined)return q;const t=torOrt(q);if(t!==q&&hyp(t.x-H.x,t.y-H.y)<900)return t;return pfeilWeg(t)}
function pfeilWeg(q){if(hyp(q.x-H.x,q.y-H.y)<420||freieLinie(H.x,H.y,q.x,q.y))return q;const F=fuehrFeld(q.x,q.y),B=F.B;let i=cl(Math.floor((H.y-Y0)/FZ),0,F.T-1)*B+cl(Math.floor(H.x/FZ),0,B-1),o=null;if(F.D[i]>1e8)return q;
 for(let s=0;s<7&&F.D[i]>0;s++){let m=F.D[i],k=-1;const a=i%B,b=i/B|0;for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){if(!u&&!v||a+u<0||a+u>=B||b+v<0||b+v>=F.T)continue;const j=i+u+v*B;if(u&&v&&(F.K[i+u]>90||F.K[i+v*B]>90))continue;if(F.D[j]<m){m=F.D[j];k=j}}if(k<0)break;i=k;const x=(i%B+.5)*FZ,y=((i/B|0)+.5)*FZ+Y0;if(s>1&&!freieLinie(H.x,H.y,x,y))break;o={x,y}}
 return o||q}
// Wer das Ende gesehen hat, soll das Tor im Eis finden
function eisZiel(){const F=S.leb.fl,p=XORTE[2].eis;if(!F.ende||F.tor||!p)return null;return{t:S.lv<EIS.lv+3&&!S.dst[5]?'Unter dem Eis im Nebelmoor hat sich etwas bewegt (Level '+(EIS.lv+6)+' empfohlen)':'Sieh nach dem Tor in der Eishöhle im Nebelmoor',x:p[0],y:p[1]+60}}
