'use strict';
/* Was von den Ja-Ideen noch fehlte: das Dorf der Frösche, Wettessen und Rede beim Laternenfest, zwei weitere Reittiere, Camps mit Angst.
   Gespeichert wird in S.leb: q.sport, q.glucks, q.sandra (Geschichten), fl.essen Tag des letzten Wettessens, fl.rede gewählte Rede, fl.sport Tag des letzten Zungenspiels */
Object.assign(WER,{fkoenig:['Der mit der kleinsten Krone','froschkoenig'],fvolk:['Ein sehr kleiner Frosch','froschlein'],glucks:['Glucks','kroete'],sandra:['Der Lastskorpion','skorpion'],alle:['Das ganze Dorf','lampe']});
Object.assign(DINGE,{zunge:['Klebrige Zunge','Beute fliegt aus doppelter Entfernung zu dir, und kein Frosch schnappt mehr nach dir']});

/* ---------- Orte ---------- */
const RORTE=(()=>{const alle=[...dschOrte(),...moorOrte(),...wuestenOrte(),...urbaumOrte(),...extraOrte()].map(p=>[p.x,p.y]);return{frosch:ortSuche(0,alle)(wx(3700),wy(6100),210),glucks:ortSuche(2,alle)(wx(9700),wy(3400),150),sandra:ortSuche(3,alle)(wx(5900),wy(7000),150)}})();
const rundOrte=()=>[RORTE.frosch,...(RORTE.frosch?[[-170,-40],[170,-40],[0,-110],[0,80]].map(([a,b])=>[RORTE.frosch[0]+a,RORTE.frosch[1]+b]):[]),RORTE.glucks,RORTE.sandra].filter(Boolean).map(p=>({x:p[0],y:p[1],t:'dg'}));
const FHAUS=[[-150,-70],[-40,-118],[86,-104],[168,-34],[-186,36]];
Object.assign(GESCH,{
 sport:{n:'Das Dorf im hohen Gras',geb:'Flüsterwald',t:{1:'Such das Dorf der Frösche',2:'Gewinne das Zungenspiel der Frösche'},z:{1:()=>RORTE.frosch,2:()=>RORTE.frosch},tipp:'Es liegt abseits der Wege im hohen Gras. Die Häuser reichen dir bis zum Knie.'},
 glucks:{n:'Die Kröte ohne König',geb:'Nebelmoor',t:{1:()=>'Bring der Kröte 4 Glockenpilze ('+Math.min(4,S.inv.pilz)+' von 4)'},z:{1:()=>S.inv.pilz>=4?RORTE.glucks:pilzNah()},tipp:'Glockenpilze wachsen im Flüsterwald und leuchten blau.'},
 sandra:{n:'Der Lastskorpion',geb:'Dornenwüste',t:{1:()=>'Bring dem Skorpion 3 Sonnenglas ('+Math.min(3,S.inv.glas)+' von 3)'},z:{1:()=>S.inv.glas>=3?RORTE.sandra:null},tipp:'Sonnenglas glitzert im Wüstensand. Es bleibt lange warm.'}});
function rundWelt(o){
 if(RORTE.frosch){const[x,y]=RORTE.frosch;for(let i=0;i<22;i++){const a=i/22*TAU;if(i>4&&i<8)continue;o.D('hohesgras',x+Math.cos(a)*(262+i%3*14),y+Math.sin(a)*(176+i%2*12),{klein:1})}
  for(const[a,b]of FHAUS){o.F(x+a,y+b-8,30,14);o.L(x+a,y+b-16,70,'warm',.6)}o.D('leuchtpilz',x-96,y+92,{klein:1});o.D('leuchtpilz',x+122,y+78,{klein:1});o.D('pilze',x+30,y+120,{klein:1});o.L(x,y,240,'gruen',.5);
  leutNeu({id:'fkoenig',s:'froschkoenig',x,y:y-34,steht:1,r:80,szene:sportSzene,zeichen:()=>Q('sport')<99&&Q('sport')!=2});
  for(const[i,a,b]of[[0,-100,20],[1,90,24],[2,-60,78],[3,58,-44]])leutNeu({id:'fvolk'+i,s:'froschlein',x:x+a,y:y+b,wander:34,r:40,szene:()=>{rede(FVOLK[i].map(t=>['fvolk',t]));return true}})}
 bruderDorf();
 for(const k of['glucks','sandra']){const p=RORTE[k],T=REIT[k];if(p)leutNeu({id:k,s:T.s,x:p[0],y:p[1],steht:1,r:80,k:T.k,wenn:()=>S.gebiet>T.ab&&H.reit!=k,zeichen:()=>!Q(k)||Q(k)==1&&S.inv[T.mag]>=T.n,szene:()=>zahmSzene(k)})}
 // Fest: Rede und Wettessen
 o.T(960,4560,60,'Vor alle treten',redeSzene,{sym:'rede',wenn:()=>festAn()&&!S.leb.fl.rede});
 o.T(1340,4590,60,'Wettessen',()=>S.leb.fl.essen===spielTag()?sag('Kein Löffel passt mehr hinein. Morgen vielleicht.'):panel('essen'),{sym:'geschenk',wenn:festAn});o.D('campkessel',1340,4570,{klein:1,wenn:festAn})}

/* ---------- Das Dorf der Frösche ---------- */
const FVOLK=[['Du stehst auf unserem Marktplatz.','Bitte nicht bewegen. Oder doch. Aber langsam.'],['Mein Großvater hat einmal einen Vogel getroffen. Im Flug.','Der Vogel erzählt es heute noch.'],['Hier war nie Moder. Er hat uns übersehen.','Man muss nur klein genug sein.'],['Nachts hören wir ihn weinen. Den Großen am Baum.','Wir sagen es niemandem. Uns fragt ja keiner.']];
function sportSzene(){const q=Q('sport');if(q==99){if(S.leb.fl.sport===spielTag()){rede([['fkoenig','Für heute ist der Pokal vergeben. Er ist sehr klein. Du hast ihn vermutlich übersehen.']]);return true}rede([['fkoenig','Noch eine Runde? Das Volk hat Zeit.']],{wahl:[['Spielen',()=>panel('sport')],['Heute nicht',()=>{}]]});return true}
 if(q==2){rede([['fkoenig','Fünf Fliegen. Drei musst du erwischen. So steht es geschrieben, sehr klein.']],{wahl:[['Spielen',()=>panel('sport')],['Später',()=>{}]]});return true}
 rede([['','Winzige Türen gehen auf. Jemand räuspert sich, weit unten.'],['fkoenig','Du bist also der, den alle treffen wollen.'],['held','…'],['fkoenig','Du glaubst, wir greifen dich an. Das ist ein Irrtum.'],['fkoenig','Es ist Sport. Seit vierhundert Jahren. Du bist das größte Ziel, das je hier vorbeikam.'],...(S.leb.fl.fro?[['fkoenig','Mein Bruder wohnt jetzt an eurem Brunnen. Er schreibt, das Wasser sei gut und die Leute seien laut.']]:[]),['fkoenig','Willst du, dass es aufhört? Dann gewinne. Anders geht es nicht.']],{ende:()=>{setQ('sport',2,1);panel('sport')}});return true}
FENSTER.sport=(b,kopf,P)=>{kopf('Das Zungenspiel');P('Tippe genau dann, wenn die Fliege über dem Blatt ist. Fünf Fliegen, drei Treffer.');const l=el('div','bahn'),f=el('i','feld'),z=el('i','zeiger'),e=el('p','stat','Fliege 1 von 5');f.style.left='41%';f.style.width='18%';l.append(f,z);let n=0,tr=0,x=0,t=rnd(9),lz=performance.now(),zu_=0;
 const lauf=j=>{if(offen!='sport'||!z.isConnected||n>4)return;const d=Math.min(.05,(j-lz)/1000);lz=j;if(zu_>0)zu_-=d;else t+=d*(1.15+n*.16);x=50+46*Math.sin(t*1.7)*Math.cos(t*.63+n);z.style.left='calc('+x+'% - 3px)';requestAnimationFrame(lauf)};requestAnimationFrame(lauf);
 const k=knopf('Schnappen',()=>{if(n>4||zu_>0)return;const ok=x>40&&x<60;n++;zu_=.45;if(ok){tr++;T.zung()}else T.aua();e.textContent=(ok?'Erwischt! ':'Daneben. ')+tr+' von '+n+(n<5?'. Nächste Fliege.':'');if(n<5)return;k.disabled=true;if(tr<3){e.textContent=tr+' von 5. Das Volk quakt mitleidig.';w.append(knopf('Noch einmal',()=>panel('sport')));return}
  S.leb.fl.sport=spielTag();w.append(knopf('Weiter',()=>{zu();if(Q('sport')!=99)rede([['','Stille. Dann quakt das ganze Dorf auf einmal. Es klingt wie Regen.'],['fkoenig','Drei Treffer. Ein Fremder. Das wird in die Chronik geschrieben.'],['fkoenig','Nimm sie. Mein Urgroßvater hatte zwei davon.'],['fkoenig','Und sag dem Großen am Baum, wenn du ihn triffst: Wir haben ihn gehört. Jede Nacht.']],{ende:()=>{setQ('sport',99);lohnen(40,4,.35);gibDing('zunge')}});else sag('Der Pokal gehört dir. '+lohnen(12*S.gebiet,2,.05),4)}))});
 const w=reihe(k);b.append(l,e,w)};
function froReden(){if(!Q('sport'))rede([['frosch','Mmmpf.'],['eichel','Er sagt, du schmeckst immer noch nach Holz.'],['','Der Frosch hebt ein Bein und zeigt über die Mauer, dorthin, wo das Gras am höchsten steht.'],['eichel','Er sagt, sein Bruder will dich sprechen. Er sagt, du sollst aufpassen, wo du hintrittst.']],{ende:()=>setQ('sport',1)});else rede([['frosch','Mmmpf.'],['eichel','Er sagt, du schmeckst immer noch nach Holz.']]);return true}

/* ---------- Laternenfest: die Rede und das Wettessen ---------- */
function redeSzene(){nah=null;const fertig=(nr,L)=>()=>rede(L,{ende:()=>{S.leb.fl.rede=nr;const n=['eichel','gaertner','schmied','haendler',...S.rette.map(r=>'r'+r)];for(const id of n)S.leb.fr[id]=(S.leb.fr[id]||0)+2;TANZ=8;sag('Alle im Dorf vertrauen dir jetzt mehr. '+lohnen(30,3,.25),5)}});
 rede([['gaertner','Heute bist du dran. Sag etwas. Oder sag nichts. Aber steh vorne.'],['','Alle Laternen drehen sich zu dir. Es wird sehr leise.'],['held','…']],{wahl:[
 ['Eine Laterne hochheben',fertig(1,[['','Du hebst deine Laterne, so hoch dein Ast reicht. Eine nach der anderen gehen die anderen mit nach oben.'],['eichel','Von hier unten sieht es aus, als wären es Sterne.'],['alle','…']])],
 ['Zum Nebel zeigen',fertig(2,[['','Du zeigst über die Mauer, in den Nebel. Niemand dreht sich weg.'],['schmied','Da draußen ist noch jemand. Ja. Ich weiß, wen du meinst.'],['alle','Wir warten auf ihn.']])],
 ['Einfach dastehen',fertig(3,[['','Du stehst da. Der Wind geht durch deine Blätter. Es klingt fast wie ein Wort.'],['gaertner','Besser hätte ich es nicht sagen können.'],['alle','…']])]]});return true}
FENSTER.essen=(b,kopf,P)=>{kopf('Wettessen');P('Du gegen das Eichelkind. Tippe so schnell du kannst, zehn Sekunden lang.');const ziel=26+(spielTag()*7%5)*3,mk=(n,c)=>{const r=el('div'),l=el('div','bahn'),f=el('i','feld');f.style.left=0;f.style.width='0%';if(c)f.style.background=c;l.append(f);r.append(el('small','',n),l);b.append(r);return f},a=mk('Du'),c=mk('Eichelkind','#c8803a'),e=el('p','stat','Der erste Bissen startet die Zeit.');let n=0,t=0,lz=0,an=0,ende=0;
 const lauf=j=>{if(offen!='essen'||!a.isConnected||ende)return;t+=Math.min(.05,(j-lz)/1000);lz=j;const g=Math.min(ziel,ziel*(t/10+.05*Math.sin(t*2.4)));c.style.width=cl(g/(ziel*1.25)*100,0,100)+'%';e.textContent='Noch '+Math.max(0,Math.ceil(10-t))+' Sekunden';if(t<10)return requestAnimationFrame(lauf);
  ende=1;k.disabled=true;S.leb.fl.essen=spielTag();const sieg=n>ziel;if(sieg){gibB('brot',600);e.textContent='Gewonnen! Das Eichelkind liegt auf dem Rücken und lacht. '+lohnen(25*Math.max(1,S.gebiet-1),2,.08)}else{gibB('zaeh',480);e.textContent='Verloren, aber satt. Du bist eine Weile zäher.'}sichern()};
 const k=knopf('Löffeln',()=>{if(ende)return;if(!an){an=1;lz=performance.now();requestAnimationFrame(lauf)}n++;if(n%4==0)piep(220+rnd(60),.05,'triangle',.05,-60);a.style.width=cl(n/(ziel*1.25)*100,0,100)+'%'});b.append(e,reihe(k))};

/* ---------- Reittiere: jedes hat eine eigene Macke ---------- */
const REIT={kaefer:{s:'riesenkaefer',k:1,sitz:0,ab:1,wo:[1960,4600],v:()=>1.65},
 glucks:{s:'kroete',k:.6,sitz:4,ab:2,wo:[2060,4700],mag:'pilz',n:4,v:()=>.75+1.95*Math.max(0,Math.sin(H.ph*.55))},
 sandra:{s:'skorpion',k:1.35,sitz:-10,ab:3,wo:[2060,4500],mag:'glas',n:3,v:()=>1.9}};
const reitTier=()=>REIT[H.reit]||REIT.kaefer,reitTempo=()=>H.reit?reitTier().v():1,aufKroete=()=>H&&H.reit=='glucks';
function zahmSzene(k){const T=REIT[k];if(Q(k)==99){aufsitzen(k);return true}
 if(k=='glucks'){if(!Q(k)){rede([['','Eine Kröte, groß wie ein Karren. Um ihren Hals hängt noch ein Halsband mit einer Krone darauf.'],['glucks','Gluck.'],['','Sie sieht zur Festung hinüber. Dann sieht sie dich an. Dann deine Taschen.'],['','Sie riecht nach Glockenpilz. Vier Stück, und sie vergisst vielleicht, wem sie gehört hat.']],{ende:()=>setQ(k,1)});return true}
  if(S.inv.pilz<T.n){rede([['glucks','Gluck?'],['','Sie stupst deine leeren Hände an.']]);return true}S.inv.pilz-=T.n;rede([['','Sie schluckt alle vier auf einmal. Es klingelt leise in ihrem Bauch.'],['','Dann streift sie das Halsband ab und schiebt es ins Wasser.'],['glucks','Gluck.']],{ende:()=>{setQ(k,99);sag('Glucks trägt dich jetzt, auch quer übers Wasser. Sie springt aber nur in ihrem eigenen Takt. '+lohnen(60,6,.35),7);aufsitzen(k)}});return true}
 if(!Q(k)){rede([['','Ein Skorpion mit einem Sattel aus altem Leder. Die Karawane, zu der er gehört, gibt es schon lange nicht mehr.'],['sandra','Klick.'],['','Er friert. Nachts wird die Wüste kalt, und niemand deckt ihn mehr zu.'],['','Sonnenglas bleibt lange warm. Drei Stück würden reichen.']],{ende:()=>setQ(k,1)});return true}
 if(S.inv.glas<T.n){rede([['sandra','Klick. Klick.'],['','Er rückt ein Stück näher an dich heran. Du bist ihm nicht warm genug.']]);return true}S.inv.glas-=T.n;rede([['','Du schiebst das warme Glas unter den Sattel. Er wird ganz still.'],['','Dann senkt er den Stachel und lässt dich aufsteigen.']],{ende:()=>{setQ(k,99);sag('Der Lastskorpion ist das schnellste Tier der Wüste. Regen hasst er. Wenn ihn etwas erschreckt, sticht er um sich. '+lohnen(90,8,.35),7);aufsitzen(k)}});return true}
function tierSchritt(dt){for(const k in REIT){const n=leut(k),T=REIT[k];if(!n||Q(k)!=99)continue;if(H.reit==k){n.x=H.x;n.y=H.y;H.staubK=(H.staubK||0)-dt;if(H.geh&&H.staubK<0){H.staubK=.12;staub(H.x,H.y)}
   if(inDorf(H.x,H.y,-90)){absteigen();sag('Ins Dorf passt das Tier nicht. Es wartet am Osttor auf dich.',3);n.x=T.wo[0];n.y=T.wo[1]}else if(k=='sandra'&&gebiet(H.x,H.y)<3&&regen()>.5){absteigen();sag('Regen! Der Skorpion bleibt stehen und wirft dich höflich ab.',3)}continue}
  // Die Tiere finden dich wieder: Nach einer Weile stehen sie am nächsten Rastplatz oder Teleporter
  if(hyp(n.x-H.x,n.y-H.y)>1500&&(n.w=(n.w||0)+dt)>20){n.w=0;const v={kaefer:[170,70,-190,50],glucks:[-180,80,190,60],sandra:[170,-60,-190,-60]}[k],L=[...GEB.filter((q,z)=>S.tp[z]&&offenG(z)).map(q=>[q.tp[0]+v[0],q.tp[1]+v[1]]),...poi('rast').filter(p=>offenG(p.z)).map(p=>[p.x+v[2],p.y+v[3]]),T.wo].sort((a,b)=>hyp(a[0]-H.x,a[1]-H.y)-hyp(b[0]-H.x,b[1]-H.y))[0];n.x=L[0];n.y=L[1];schieben(n,20)}}}
// Der Skorpion sticht um sich, wenn er erschrickt
function tierSchreck(k){if(k!='sandra')return;fx.push({a:'ring',x:H.x,y:H.y-20,t:0,d:.4,c:'#e0a050'});for(const e of gegner.slice())if(hyp(e.x-H.x,e.y-H.y)<150)treffe(e,hieb()*1.6,H.x,H.y)}

/* ---------- Camps haben Angst: Entkommene Kleine erzählen vom Tod ihres Anführers ---------- */
function furchtMerken(e,n){if(n<1||Z!='welt')return;S.leb.fl.furcht={z:gebiet(e.x,e.y),l:e.lager,bis:S.spiel+600}}
function furchtSehen(e){const f=S.leb.fl.furcht;if(!f||e.furcht||!e.lager||e.lager==f.l||S.spiel>f.bis||gebiet(e.x,e.y)!=f.z)return;let n=0;e.furcht=1;for(const o of gegner)if(o.lager==e.lager&&o.d.schwach&&!o.furcht){o.furcht=1;if(rnd()<.6){o.angst=rnd(3,5);if(o.z=='ruhe')o.z='jagd';n++}}if(n){zahl(e.x,e.y-120,'Das ist er!','#c8f060',1.1);if(!S.leb.fl.furchtT){S.leb.fl.furchtT=1;sag('Die Entkommenen haben von dir erzählt. Dieses Camp hat Angst vor dir.',4)}}}

/* ---------- Hooks ---------- */
function rundSchritt(dt){if(Z!='welt')return;const p=RORTE.frosch;if(p&&Q('sport')==1&&hyp(H.x-p[0],H.y-p[1])<230&&!S.leb.fl.fdorf){S.leb.fl.fdorf=1;sag('Zwischen den Halmen stehen Häuser. Sie sind winzig.',4)}}
function rundMalen(Q_){if(Z!='welt'||!RORTE.frosch)return;const[x,y]=RORTE.frosch;if(!sicht(x,y,420))return;for(const[i,[a,b]]of FHAUS.entries())Q_.push([y+b,()=>{schatten(x+a,y+b,24);bild('huette',x+a,y+b,ATLAS.huette[6]*(.42+.05*(i%2)))},10])}
