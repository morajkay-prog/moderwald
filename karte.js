'use strict';
// Weltkarte: fünf Gebiete rund um den Urbaum. Alle Orte in feinen Pixeln.
const TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t;
const zufall=s=>()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const WELT={w:Math.round(wx(12000)),y0:Math.round(wy(0)),h:Math.round(wy(9000))},DORF={x0:480,y0:4020,x1:1760,y1:4980};
const inDorf=(x,y,m=0)=>x>DORF.x0-m&&x<DORF.x1+m&&y>DORF.y0-m&&y<DORF.y1+m;
const GEB=[
 {k:'wald',n:'Flüsterwald',tp:[2700,4640],dg:[3700,3230],dn:'Kapelle',baum:['baum1','baum2','baum3','baum4','baum1','baum3','tot2'],klein:['tuft','tuft','blumen1','blumen2','blumen3','pilze','tuft'],hart:['stein','busch1','busch2','busch3'],mob:['skelett','stumpf','moder','wolf'],lv:1},
 {k:'dschungel',n:'Dschungel',tp:[5600,1360],dg:[8050,2560],dn:'Dschungeltempel',baum:['dsch1','dsch2','dsch1','palme','dsch2'],klein:['farn','farn','riesenblume','tuft','blumen1','leuchtpilz'],hart:['kopfstein','busch1','busch3','stein'],mob:['kannen','spinne','schlange','steinw'],lv:10},
 {k:'moor',n:'Nebelmoor',tp:[10200,4260],dg:[8500,5960],dn:'Moorfestung',baum:['moor1','moor2','moor1','tot1','moor2'],klein:['leuchtpilz','leuchtpilz','tuft','schaedel','tuft'],hart:['stein','busch2','grab1','grab2'],mob:['leiche','hexe','egel','irrlicht'],lv:19},
 {k:'wueste',n:'Dornenwüste',tp:[6200,7660],dg:[5900,6500],dn:'Wüstengrab',baum:['saeulenk','saeulenk2','palme','tot1','saeulenk','fels1'],klein:['knochen','schaedel','kugelk','feigenk'],hart:['fels1','fels2','kugelk','obelisk'],mob:['mumie','skorpion','schakal','golem'],lv:28},
 {k:'mitte',n:'Urbaum',tp:[6000,5390],dg:[6000,4300],dn:'Herz des Urbaums',baum:['schatt1','schatt1','tot1'],klein:['lichtblume','leuchtpilz','schaedel','lichtblume'],hart:['stein','grab1'],mob:['irrlicht','hexe','golem','steinw','schakal'],lv:37}];
for(const q of GEB)for(const k of['tp','dg'])q[k]=[Math.round(wx(q[k][0])),Math.round(wy(q[k][1]))];
const DORT={x:1240,y:4330};
const WEGE=[
 [11,[620,4500],[1000,4500],[1400,4500],[1760,4500],[2200,4440],[2700,4760],[3080,4260],[3380,3760],[3700,3330]],
 [9,[1100,4500],[1100,4980],[1200,5500],[1800,6000],[2500,5900],[2820,5300],[2700,4760]],
 [9,[2200,4440],[2080,3800],[1600,3400],[1900,2900],[2600,3000],[3100,3300],[3380,3760]],
 [8,[3080,4260],[3800,4500],[4250,4700]],[8,[1600,3400],[1000,3100],[700,2700]],[8,[1200,5500],[700,5900],[900,6500]],[8,[2500,5900],[3100,6100],[3500,5600]],
 [8,[760,4500],[760,4360]],[8,[1000,4500],[1000,4330]],[8,[1240,4500],[1240,4350]],[8,[860,4500],[860,4700]],[8,[1400,4500],[1480,4720]],
 [9,[3700,3330],[3420,3040],[3700,2700],[4100,2100],[4700,1700],[5600,1480],[6500,1700],[7400,1500],[8000,2100],[8050,2660]],
 [9,[5600,1480],[5200,800],[6200,600],[7000,900],[7400,1500]],[9,[5600,1480],[5500,2200],[6300,2600],[6500,1700]],[8,[6300,2600],[7200,2500],[8000,2100]],[8,[4700,1700],[4000,1100],[3300,700]],[8,[7400,1500],[8300,1000],[8900,500]],[8,[4100,2100],[4800,2600]],
 [9,[8050,2660],[8380,2680],[8700,2900],[9400,3400],[10200,4380],[10000,5200],[9200,5700],[8500,6060]],
 [9,[9400,3400],[10400,3000],[11200,3700],[11100,4600],[10200,4380]],[9,[10200,4380],[9100,4400],[8500,4000],[8700,2900]],[8,[9100,4400],[9300,5100],[9200,5700]],[9,[11100,4600],[11200,5700],[10300,6100],[10000,5200]],[8,[10400,3000],[10900,2300]],[8,[10300,6100],[10800,6700]],
 [9,[8500,6060],[8160,6180],[7900,6500],[7300,7200],[6200,7780],[5600,7100],[5900,6600]],
 [9,[7300,7200],[8000,7900],[7200,8400],[6200,8300],[6200,7780]],[9,[6200,8300],[5000,8400],[4300,7800],[4700,7100],[5600,7100]],[8,[6200,7780],[5300,7800],[4700,7100]],[8,[8000,7900],[8900,8300]],[8,[4300,7800],[3300,8400]],
 [10,[5900,6600],[6260,6300],[6000,5900],[6000,5510],[6000,4900],[6000,4420]],[8,[6000,4900],[5300,4700],[5200,4100],[5700,3700]],[8,[6000,4900],[6750,4700],[6800,4100]]];
const SEEN=[[2350,5250,150,70],[1400,3750,120,55],[3300,4900,130,60],[900,5450,110,50],[4600,1250,160,70],[6000,1950,190,80],[7000,2050,140,60],[5900,950,150,60],[7600,1950,120,50],[9000,3800,170,75],[9700,4800,190,80],[10700,3600,200,80],[10500,5400,190,85],[9600,6200,150,60],[8900,4900,130,60],[11400,4200,130,60],[10900,5100,120,50],[5700,8080,170,70],[7500,7800,120,50],[5500,5150,130,55],[6600,5200,120,50]].map(([x,y,a,b])=>[Math.round(wx(x)),Math.round(wy(y)),Math.round(a*1.25),Math.round(b*1.25)]);
// Lange Wege bekommen Kurven: jedes Stück wird unterteilt und sanft zur Seite geschoben
const SEGS=[];WEGE.forEach(([w,...p],n)=>{for(let i=1;i<p.length;i++){const a=[wx(p[i-1][0]),wy(p[i-1][1])],b=[wx(p[i][0]),wy(p[i][1])],l=hyp(b[0]-a[0],b[1]-a[1]),k=l<700?1:Math.ceil(l/230),nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,q=[];for(let j=0;j<=k;j++){const t=j/k,x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t);let v=j&&j<k?(vn(t*l/620+n*17,i*9.3)-.5)*330*Math.sqrt(Math.sin(t*Math.PI)):0;while(Math.abs(v)>8&&SEEN.some(s=>hyp((x+nx*v-s[0])/(s[2]+110),(y+ny*v-s[1])/(s[3]+100))<1))v*=.6;q.push([x+nx*v,y+ny*v])}for(let j=1;j<=k;j++)SEGS.push([q[j-1][0]/2,q[j-1][1]/2,q[j][0]/2,q[j][1]/2,w])}});
const SGZ=300,SG=new Map;for(const s of SEGS)for(let i=Math.floor((Math.min(s[0],s[2])-420)/SGZ);i<=(Math.max(s[0],s[2])+420)/SGZ;i++)for(let j=Math.floor((Math.min(s[1],s[3])-420)/SGZ);j<=(Math.max(s[1],s[3])+420)/SGZ;j++){const k=i*4096+j;SG.has(k)?SG.get(k).push(s):SG.set(k,[s])}
// Abstand zum nächsten Weg, gilt bis 800
const wegAbst=(x,y,grenz=700)=>{x/=2;y/=2;let m=grenz;for(const s of SG.get(Math.floor(x/SGZ)*4096+Math.floor(y/SGZ))||[]){if(Math.min(s[0],s[2])-x>m||x-Math.max(s[0],s[2])>m||Math.min(s[1],s[3])-y>m||y-Math.max(s[1],s[3])>m)continue;const a=s[2]-s[0],b=s[3]-s[1],t=cl(((x-s[0])*a+(y-s[1])*b)/(a*a+b*b),0,1),d=hyp(x-s[0]-a*t,y-s[1]-b*t);if(d<m)m=d}return m*2};
// Gitter, damit nur die nahe Umgebung geprüft und gezeichnet wird
class Gitter{constructor(z=400){this.z=z;this.m=new Map}k(x,y){return Math.floor(x/this.z)*4096+Math.floor(y/this.z)}add(o,r=0){for(let i=Math.floor((o.x-r)/this.z);i<=Math.floor((o.x+r)/this.z);i++)for(let j=Math.floor((o.y-r)/this.z);j<=Math.floor((o.y+r)/this.z);j++){const k=i*4096+j;let a=this.m.get(k);if(!a)this.m.set(k,a=[]);a.push(o)}return o}
 weg(o){for(const a of this.m.values()){const i=a.indexOf(o);if(i>=0)a.splice(i,1)}}
 um(x0,y0,x1,y1,f){for(let i=Math.floor(x0/this.z);i<=Math.floor(x1/this.z);i++)for(let j=Math.floor(y0/this.z);j<=Math.floor(y1/this.z);j++){const a=this.m.get(i*4096+j);if(a)for(const o of a)f(o)}}
 bei(x,y){return this.m.get(this.k(x,y))||[]}}
class Ort{constructor(w,h,y0=0){this.w=w;this.h=h;this.y0=y0;this.deko=new Gitter(400);this.fest=new Gitter(256);this.licht=new Gitter(400);this.frosch=new Gitter(400);this.tun=new Gitter(400)}
 D(s,x,y,o){return this.deko.add({s,x,y,...o})}F(x,y,a,b=a*.6,o){const f={x,y,a,b,...o};this.fest.add(f,Math.max(a,b)+40);return f}L(x,y,r,c,k=1){return this.licht.add({x,y,r,c,k})}T(x,y,r,l,f,o){return this.tun.add({x,y,r,l,f,...o},r)}}
/* Orte mit Inhalt: Lager, Truhen, Kartenstücke, Ruinen, Steine, Käfige, Mini-Bosse. Jeder Ort hat eine feste Nummer für den Spielstand. */
const ANZ={lager:11,truhe:18,rolle:7,schatz:2,ruine:5,stein:3,kaefig:2,mini:2,frucht:18,krug:16,erz:28,kraut:34,pflanze:2,rast:4};
const PLATZ={truhe:480,lager:1750,ruine:700,mini:900,schatz:600,rolle:450,stein:480,kaefig:800,frucht:380,krug:400,erz:300,kraut:260,pflanze:600,rast:1300};
const POI=[];
(function verteilen(){const r=zufall(4711),G=new Gitter(600);
 const frei=(x,y,d)=>{let ok=true;G.um(x-1260,y-1260,x+1260,y+1260,o=>{if(hyp(o.x-x,o.y-y)<Math.min(Math.max(d,PLATZ[o.t]),d==PLATZ[o.t]?9999:520)*.72)ok=false});return ok};
 const gut=(x,y,z,d)=>x>260&&y>WELT.y0+300&&x<WELT.w-260&&y<WELT.h-240&&gebiet(x,y)==z&&!inDorf(x,y,220)&&frei(x,y,d)&&!SEEN.some(s=>hyp((x-s[0])/(s[2]+90),(y-s[1])/(s[3]+80))<1)&&!GEB.some(g=>hyp(x-g.tp[0],y-g.tp[1])<360||hyp(x-g.dg[0],y-g.dg[1])<430);
 const PFL=[['kaktus','chili'],['liane','kanne'],['titan','mimose'],['sandb','bambus'],[]];const FEST={kaktus:[1990,4810],chili:[Math.round(wx(2650)),Math.round(wy(5560))]};
 GEB.forEach((g,z)=>{const mitte=z==4;for(const t of['pflanze','lager','rast','mini','ruine','kaefig','schatz','stein','truhe','rolle','krug','frucht','erz','kraut']){let n=mitte?({lager:3,rast:1,truhe:4,stein:1,frucht:4,krug:2,erz:3,kraut:3}[t]||0):ANZ[t];for(let i=0;i<n;i++){let x,y,ok=false;const f=t=='pflanze'&&FEST[PFL[z][i]];if(f){[x,y]=f;ok=true}
   for(let v=0;v<4000&&!ok;v++){if(z<4){x=r()*WELT.w;y=lerp(WELT.y0,WELT.h,r())}else{x=wx(4900+r()*2200);y=wy(3500+r()*2000)}if(gebiet(x,y)!=z)continue;const a=wegAbst(x,y,800),nah={lager:[150,560],rast:[80,150],truhe:[150,700],rolle:[90,500],frucht:[50,260],krug:[60,300],erz:[80,700],kraut:[40,600],mini:[190,600],ruine:[170,560],kaefig:[190,600],schatz:[260,790],stein:[90,400],pflanze:[90,320]}[t],e=v>2800?1.5:1;ok=(t!='lager'||!inDorf(x,y,650)&&(z||i||v>3500||x>2300&&hyp(x-1760,y-4500)<1500))&&a>nah[0]&&a<nah[1]*e&&gut(x,y,z,PLATZ[t])}
   if(ok){const o={id:t[0]+t[1]+z+'_'+i,t,x:Math.round(x),y:Math.round(y),z,i};if(t=='pflanze')o.p=PFL[z][i];POI.push(o);G.add(o)}}}})})();
const poi=(t,z)=>POI.filter(o=>o.t==t&&(z===undefined||o.z==z));
