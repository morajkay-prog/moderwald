'use strict';
/* Bildergeschichten zwischen den Kapiteln, die drei Stufen des letzten Kampfes und die helle Welt danach.
   Gespeichert in S.leb.fl: bs (gesehene Bildergeschichten), stimme (der Bruder hat schon einmal aus dem Schatten gesprochen) */
for(const n of['flucht1','flucht2','bischof1','bischof2','dschungel','koenigin1','koenigin2','moor','kroete1','kroete2','wueste','pharao1','pharao2','urbaum','dorfabend','stimme1','stimme2','zuzweit','weltheil1','weltheil2'])SBILD.add('s_'+n);
const BSERIE={
 dorfabend:[['dorfabend','Am Abend stand wieder ein Topf über dem Feuer am Brunnen. Zum ersten Mal seit dreißig Wintern.'],['dorfabend','Niemand fragte, was für ein Wesen du bist. Sie rückten ein Stück zusammen, und dann war da Platz.']],
 flucht:[['flucht1','Er hob beide Arme. Und der ganze Boden stand auf.'],['flucht2','Du bist gelaufen, bis die Stimmen leiser wurden. Hinter dir läutete er zum Gebet, als wäre nichts gewesen.'],['flucht2','Er hat dich nicht verfolgt. Das war das Schlimmste daran.']],
 k1:[['bischof1','Zuletzt predigte er für niemanden mehr. Dann war er nur noch Dornen, und dann Asche.'],['bischof2','Das Licht fand den Weg allein. Es war klein und warm, und es kannte dich.'],['bischof2','Auf den Bänken legten sie sich hin, einer nach dem anderen. Diesmal durften sie liegen bleiben.']],
 g1:[['dschungel','Im Norden riss der Nebel auf. Dahinter wuchs alles, was das Dorf vergessen hatte.'],['dschungel','Und irgendwo in diesem Grün sang jemand.']],
 k2:[['koenigin1','Als sie fiel, sang sie die letzte Strophe zu Ende. Ihre Hand ging auf wie eine Blüte. Darin lag das zweite Licht.'],['koenigin2','Mit dem Licht kam ein Bild, das nicht deines war. Jemand lief nachts durch den Wald und trug etwas sehr Kleines.'],['koenigin2','Er sah sich nicht um. Er wusste, was hinter ihm war.']],
 g2:[['moor','Das Moor hat keine Wege. Es hat nur Stellen, an denen noch niemand versunken ist.'],['moor','Jemand hat Laternen aufgehängt. Und etwas im Wasser zählt mit, wie viele daran vorbeigehen.']],
 k3:[['kroete1','Alles, was er je verschluckt hatte, flog hinaus. Einen Augenblick lang war es über dem Moor taghell.'],['kroete2','Wieder ein Bild. Regen, eine Mauer, ein Tor. Der Große stellte den Kleinen in die Erde und klopfte dreimal.'],['kroete2','Dann ging er fort, bevor jemand öffnete. Sein Arm war schon schwarz.']],
 g3:[['wueste','Unter dem Sand liegt ein Garten. Darüber geht seit neunhundert Jahren die Sonne unter, und niemand sieht hin.']],
 k4:[['pharao1','Er hatte das Licht nicht gestohlen. Er hatte es aufbewahrt, bis jemand kommt, der es zurückbringt. Jetzt durfte er schlafen.'],['pharao2','Vier Lichter. Sie drehten sich langsam um dich, als müssten sie sich erst wieder aneinander gewöhnen.'],['pharao2','Dann fiel in der Mitte der Welt der Nebel. Und da stand er.']],
 g4:[['urbaum','Er war größer als in allen Geschichten. Und er war kränker.'],['urbaum','Hinter den Ketten atmete jemand. Du kanntest diesen Atem. Du bist neben ihm eingeschlafen, als du noch ein Samen warst.']],
 stimme:[['stimme1','Seine Faust war so groß wie die Tür, durch die du gekommen warst. Du konntest nicht mehr aufstehen.'],['stimme1','„Kleiner.“'],['stimme2','Die Faust hielt an. Sie zitterte. Unter der schwarzen Rinde lief ein grüner Riss, und dann noch einer.'],['stimme2','„Ich halte ihn fest. Nicht lange. Steh auf, Kleiner. Steh auf und schlag zu.“']],
 zuzweit:[['zuzweit','Dreißig Winter lang hattest du vor einer Mauer gestanden und auf ihn gewartet.'],['zuzweit','Jetzt stand er neben dir. Und keiner von euch beiden ging noch einmal allein.']],
 heil:[['weltheil1','Zuerst wurde es am Urbaum hell. Wo der Moder gelegen hatte, kam Gras, und wo Gras war, kamen Blüten.'],['weltheil2','Dann ging das Licht weiter, über den Dschungel, über das Moor, bis in den Sand. Es ließ nichts aus.'],['weltheil2','An diesem Morgen merkten die Leute, wie dunkel es all die Jahre gewesen war. Und dass die Nacht jetzt wieder einfach nur Nacht war.']]};
// Zeigt eine Bildergeschichte genau einmal, danach geht es mit ende weiter
function serie(id,ende){const F=S.leb.fl,G_=F.bs=F.bs||[],L=BSERIE[id];if(!L||G_.includes(id)){ende&&ende();return false}G_.push(id);F.bo=id;sichern();bilderschau(schauVon(L),()=>{if(F.bo==id)F.bo='';ende&&ende()});return true}
const schauVon=L=>L.map(([b,t])=>['s_'+b,t]);
// Wurde die App mitten in einer Bildergeschichte geschlossen, läuft sie beim Laden noch einmal
function serieOffen(){const F=S.leb.fl,id=F.bo;if(!id||!BSERIE[id]||F.so){F.bo='';return}spaeter.push({t:.8,f:()=>bilderschau(schauVon(BSERIE[id]),()=>{F.bo='';sichern()})})}
// Album im Menü: alles, was man schon gesehen hat
const ALBUM=[['dorfabend','Abend im Dorf'],['flucht','Flucht aus der Kapelle'],['k1','Der Dornenbischof ist besiegt'],['g1','Ankunft im Dschungel'],['k2','Die Blutkönigin ist besiegt'],['g2','Ankunft im Nebelmoor'],['k3','Der Krötenkönig ist besiegt'],['g3','Ankunft in der Dornenwüste'],['k4','Der Pharao ist besiegt'],['g4','Ankunft am Urbaum'],['stimme','Die Stimme im Schatten'],['zuzweit','Zu zweit'],['heil','Die Welt wird hell'],
 ['ewtor','Das Tor im Eis'],['ewboss1','Das Echo des Bischofs'],['ewnach1','Nach dem Bischof'],['ewboss2','Das Echo der Königin'],['ewnach2','Nach der Königin'],['ewboss3','Das Echo des Krötenkönigs'],['ewnach3','Nach dem Krötenkönig'],['ewboss4','Das Echo des Pharaos'],['ewnach4','Nach dem Pharao'],['ewboss5','Der Moder'],['ewstimme','Die falsche Stimme'],['ewflucht','Der letzte Tropfen'],['ewzu','Das Tor fällt zu'],['ewwarm1','Die grüne Kapelle'],['ewwarm2','Der singende Dschungel'],['ewwarm3','Das stille Moor'],['ewwarm4','Der Garten über dem Sand']];
FENSTER.album=(b,kopf,P)=>{const F=S.leb.fl,B=F.bs||[],w=el('div','knopfr'),K=(n,f)=>w.append(knopf(n,()=>{zu();f(()=>panel('album'))}));b.classList.add('breit');kopf('Bilder ansehen');
 K('Wie alles begann',z=>bilderschau(PROLOG,z));for(const[id,n]of ALBUM)if(B.includes(id)&&BSERIE[id])K(n,z=>bilderschau(schauVon(BSERIE[id]),z));if(F.ende)K('Das Ende von Kapitel 1',z=>endeZeigen(z));if(ewSieg())K('Das Ende im Eis',z=>bilderschau(schauVon(EWSCHLUSS),z));w.style.flexWrap='wrap';b.append(w,reihe(knopf('Zurück',()=>panel('mehr'))))};

/* ---------- Letzter Kampf ----------
   Stufe 1: Nichts verletzt ihn, seine Treffer sind hart. Kurz bevor der Held fällt, spätestens nach einer guten Minute, hält der Bruder ihn von innen fest.
   Stufe 2: Risse in der Rinde, der Schatten ist verletzlich, vor allem solange der Bruder ihn festhält. Das Dorf hilft.
   Stufe 3: der Moder, zusammen mit dem Bruder. Der letzte Schlag gehört beiden. */
const STARR=70;
function schattenStufe(e){if(S.leb.fl.stimme||S.leb.fl.kern)return;e.hart=1;e.hartT=0;e.dmg*=1.45}
const hartDa=()=>DG&&gegner.find(e=>e.hart);
function prallt(e){if(!e.hart&&!e.finale)return false;if(e.finale)return false;if(!(e.prT>zeit)){e.prT=zeit+.35;zahl(e.x,e.y-190,'Prallt ab!','#c0a8e0',1.1);piep(900,.08,'square',.05,-500);fx.push({a:'ring',x:e.x,y:e.y-70,t:0,d:.35,c:'#7a4ab0'})}
 if(e.hartT>9&&!e.hartS){e.hartS=1;sag('Nichts dringt durch seine Rinde. Weich aus!',4)}return true}
function hartSchritt(e,dt){e.hp=e.mx;e.hartT+=dt;if(rnd()<dt*14)funke(e.x+rnd(-60,60),e.y-rnd(170),'#9050e0');if(e.hartT>STARR&&!(H.unv>0))stimme(e)}
// Fängt den tödlichen Treffer der ersten Stufe ab
function hartFang(s){const e=hartDa();if(!e||H.hp-s>hpMax()*.1)return s;stimme(e);return Math.max(0,Math.round(H.hp-hpMax()*.06))}
function stimme(e){if(!e.hart)return;e.hart=0;e.dmg/=1.45;S.leb.fl.stimme=1;schuss=[];flaechen=[];warnWeg(e);for(const o of gegner.slice())if(o.ruf)gegner.splice(gegner.indexOf(o),1);H.unv=6;H.egel=0;H.fest=0;H.gift=0;e.halt=5;e.zt=2;e.hau=0;halt=.25;wackel=.6;T.tot();
 spaeter.push({t:.55,f:()=>serie('stimme',()=>{H.unv=3;H.hp=Math.max(H.hp,Math.round(hpMax()*.7));H.wahn=0;e.halt=5;e.wehr=11;T.pflanze();for(let i=0;i<40;i++)funke(e.x+rnd(-60,60),e.y-rnd(170),'#c8f060');fx.push({a:'ring',x:e.x,y:e.y-70,t:0,d:.9,c:'#c8f060'});helferDa(e);sichern()})})}
// Der letzte Schlag: Der Moder bleibt mit einem Rest Leben stehen, bis der Held selbst zuschlägt
function finaleTreff(e,s,still){if(e.t!='kern'||!imEnde())return s;const m=Math.max(1,e.mx*.05);if(!e.finale&&e.hp-s<=m){e.finale=1;e.hp=m;e.zt=99;schuss=[];flaechen=[];warnWeg(e);for(const o of gegner.slice())if(o.ruf)gegner.splice(gegner.indexOf(o),1);wackel=.5;halt=.2;H.unv=30;zahl(e.x,e.y-190,'Zusammen!','#ffe070',1.6);sag('„Jetzt, Kleiner. Zusammen!“ Schlag zu!',30);return 0}
 if(!e.finale)return s;if(still)return 0;if(!e.aus){e.aus=1;if(BRU){BRU.x=e.x+(H.x<e.x?70:-70);BRU.y=e.y+20;BRU.hau=.45;BRU.bl=H.x<e.x?-1:1}halt=.45;wackel=1.2;for(let i=0;i<3;i++)fx.push({a:'ring',x:e.x,y:e.y-60,t:-i*.12,d:.9,c:i%2?'#c8f060':'#fff0b0'});for(let i=0;i<60;i++)funke(e.x+rnd(-90,90),e.y-rnd(160),i%2?'#c8f060':'#ffe070');T.feuer()}return e.mx*9}
const endeSteht=e=>!!e.finale;

/* ---------- Nach dem Sieg: helle Tage, klare Nächte, der Moder verschwindet ---------- */
const heil_=()=>!!(S&&S.leb&&S.leb.fl&&S.leb.fl.ende);
const TAGHELL=[[250,250,232],[246,252,230],[236,246,242],[255,246,224],[252,250,236]],NACHTHELL=[78,98,176];
const HEILT={lw_kristall:['lw_eiche','lw_birke','lw_kapok'],lw_schleier:['lw_birke','baum3','lw_eiche'],schatt1:['lw_eiche','baum1','lw_birke'],tot1:['lw_eiche','baum3'],tot2:['lw_birke'],lw_dunkelfarn:['lw_farn','lw_farn2','lw_margerite'],lw_lilapilz:['lw_margerite','lw_klee'],lw_kristallchen:['lw_glocken','blumen2'],lw_wurzelchen:['lw_klee','lw_gras'],lw_blaublume:['lw_glocken','blumen1'],lw_dornranke:['lw_hibiskus','lw_monstera'],schaedel:['blumen3','lw_margerite'],lichtblume:['lichtblume','lw_bromelie'],lw_bleichpilz:['lw_moorblume','lw_dotter'],lw_knochenmoos:['lw_dotter','lw_moorfarn'],lw_dornzweig:['lw_wuestenblume','lw_agave'],lw_trocken:['lw_wuestenblume','lw_steppe','lw_steppe'],lw_krumm:['baum2','lw_birke'],moor1:['baum1','lw_birke','moor1'],moor2:['lw_eiche','baum4','baum2'],lw_weide:['lw_birke','baum3','lw_eiche','lw_birke'],lw_birke2:['lw_birke','lw_birke','lw_birke2'],lw_knochenmoos:['lw_moorblume','lw_dotter'],knochen:['lw_agave','lw_wuestenblume']};
let HELLO=null;
function weltHeilen(){if(!heil_()||HELLO===OW)return;HELLO=OW;for(const L of OW.deko.m.values())for(const d of L){const q=HEILT[d.s];if(!q)continue;const z=gebiet(d.x,d.y);if(z<4&&/^lw_dunkel|^lichtblume/.test(d.s))continue;const n=q[hash(d.x|0,(d.y|0)+3)*q.length|0];if(ATLAS[n])d.s=n}
 for(const L of OW.licht.m.values())for(const l of L)if(l.c=='lila')l.c='gold';if(g.vergiss)for(const q of WB.values())if(q.b)g.vergiss(q.b);WB.clear()}
// Boden: überall etwas heller, das Violett rund um den Urbaum wird zu Wiese
function bodenHell(i,x,y){if(!heil_())return i;const c=document.createElement('canvas'),W=c.width=i.naturalWidth,h=c.height=i.naturalHeight,X=c.getContext('2d',{willReadFrequently:true});X.drawImage(i,0,0);const D=X.getImageData(0,0,W,h),a=D.data,N=32,sx=WD2/W,sy=WS/h,Z4=[],S4=SEEN.filter(s=>s[0]+s[2]+20>x*WD2&&s[0]-s[2]-20<(x+1)*WD2&&s[1]+s[3]+20>y*WS&&s[1]-s[3]-20<(y+1)*WS),max4=Math.max;for(let v=0;v<=h/N;v++)for(let u=0;u<=W/N;u++)Z4[v*99+u]=gebiet(x*WD2+(u+.5)*N*sx,y*WS+(v+.5)*N*sy)==4;
 for(let v=0,k=0;v<h;v++)for(let u=0;u<W;u++,k+=4){let r=a[k],q=a[k+1],b=a[k+2];if(b>q&&Z4[(v/N|0)*99+(u/N|0)]){const U=x*WD2+u*sx,V=y*WS+v*sy;if(max4(r,q,b)<70&&S4.some(s=>hyp((U-s[0])/(s[2]+14),(V-s[1])/(s[3]+14))<1)){const l=Math.max(r,b);a[k]=34+l*.5;a[k+1]=104+l*.8;a[k+2]=112+l*.9;continue}const m=Math.max(r,b);const r0=q*1.05+m*.14;q=m*.98+q*.35;b=q*.42;r=r0}a[k]=r*1.16+7;a[k+1]=q*1.18+9;a[k+2]=b*1.1+4}
 X.putImageData(D,0,0);return c}
