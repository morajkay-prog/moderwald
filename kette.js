'use strict';
/* Die Hauptgeschichte im Flüsterwald: Schritt für Schritt bis zur Kapelle, Flucht vor dem Bischof, Vorbereitung bis Level 10, danach zurück. Erst zum Schluss Nebengeschichten und Aufträge.
   Dazu: Dünger aus den späteren Welten, und Gegner aus einer zu leichten Welt bringen kaum noch Erfahrung.
   Gespeichert in S.leb.fl: kn (belohnte Schritte), ks (erzählter Schritt), kcamp (erstes Camp geräumt), kflieh (aus der Kapelle geflohen); S.sd (Dünger je Welt) */
const leutOrt=(id,x,y)=>{const n=leut(id);return n?{x:n.x,y:n.y+20}:{x,y}};
// lv: So stark ist man nach dem Schritt mindestens. szene läuft, wenn der Schritt beginnt, im Dorf oder überall
const KETTE=[
 {k:'Die erste Pflanze finden',lv:2,fertig:()=>S.kennt.length>0||S.lv>=4,ziel:()=>{const p=POI.find(p=>p.p=='kaktus');return{t:'Finde deine erste Pflanze',x:p.x,y:p.y}}},
 {k:'Das Camp vor dem Tor',lv:3,fertig:()=>!!S.leb.fl.kcamp||!!Q('kalle')||S.lv>=5||Object.keys(S.lg).some(k=>k.startsWith('la0')),
  szene:[['','Etwas in dir hat sich gerührt. Die Pflanze hält sich an deiner Rinde fest, als hätte sie auf dich gewartet.'],['','Weiter vorn, am Weg, brennt ein Feuer. Dort sitzen Tote. Von da kommen nachts die Schritte, die das Dorf nicht schlafen lassen.']],
  ziel:()=>{const p=POI.find(p=>p.id=='la0_0');return{t:'Räume das Camp der Toten am Weg nach Osten',x:p.x,y:p.y-40,tipp:'Besiege alle Gegner am Feuer. Danach geht ihre Truhe auf.'}}},
 {id:'kalle',k:'Das Skelett, das nicht kämpft',lv:3,fertig:()=>Q('kalle')==99,
  szene:[['','Das Feuer erlischt. In der Asche liegt ein Stück Brot, frisch gebacken. Jemand hat ein Gesicht hineingeritzt.'],['','Tote backen nicht. Von einem zweiten Feuer im Süden zieht derselbe Geruch herüber.']],
  ziel:()=>{const[x,y]=camp();return{t:S.lg[KALLE]?'Sprich mit dem Skelett, das die Hände hochhält':'Im Süden riecht es nach Brot. Räume das Camp und sieh nach',x,y,tipp:'Einer der Toten dort kämpft nicht. Mit ihm kannst du reden.'}}},
 {id:'suppe',k:'Suppe für das Dorf',lv:4,dorf:1,fertig:()=>Q('suppe')>1,
  szene:[['kalle','Früher läutete abends eine Glocke. Dann legten wir uns hin. Eines Abends blieb sie stumm. Am Morgen standen wir auf und waren so.'],['gaertner','Das war die Nacht, in der das Licht verschwand. Vier Samen, vier Diebe. Einen hat der Dornenbischof. Er sitzt in der Kapelle im Osten und predigt den Toten.'],['held','…'],['gaertner','Du willst zu ihm. Das sehe ich dir an. Allein schaffst du das nicht. Du brauchst das Dorf.'],['eichel','Und das Dorf braucht Suppe! Komm mal her!']],
  ziel:()=>Q('suppe')?storyZiel('suppe'):{t:'Sprich mit dem Eichelkind',...leutOrt('eichel',1000,4560)}},
 {id:'dieb',k:'Wer stiehlt im Dorf?',lv:5,dorf:1,fertig:()=>Q('dieb')==99,
  szene:[['gaertner','Es brennt wieder ein Feuer am Brunnen. Das habe ich lange nicht gesehen.'],['gaertner','Jetzt zu deinem Bischof. Die Kapelle ist verschlossen. Den Schlüssel verwahrt der Käferschmied, seit dreißig Wintern.'],['schmied','Verwahrte. Er ist weg. Und nicht nur er.']],
  ziel:()=>Q('dieb')?storyZiel('dieb'):{t:'Frag den Käferschmied nach dem Schlüssel zur Kapelle',...leutOrt('schmied',1500,4790)}},
 {k:'Den Teleporter im Osten wecken',lv:5,dorf:1,fertig:()=>!!S.tp[0],
  szene:[['schmied','Unter dem Teller der Ratte lag er. Der Schlüssel zur Kapelle. Nimm ihn.'],['gaertner','Die Tür ist nicht das Schlimmste. Dahinter beten hundert Stimmen. Solange sie wach sind, kommst du keine drei Schritte weit.'],['kalle','Die Glocke. Wenn sie läutet, schlafen wir. Alle. Das war immer so.'],['gaertner','Der Glöckner steht hoch im Nordosten, nahe der Kapelle. Weck unterwegs den alten Teleporter. Dann ist der Weg nach Hause kurz.']],
  ziel:()=>({t:'Wecke den Teleporter im Flüsterwald',x:GEB[0].tp[0],y:GEB[0].tp[1],tipp:'Er wird bewacht. Mit der Schmiede und deinem Fähigkeitenbaum wirst du kräftiger.'})},
 {id:'doppel',k:'Der letzte Setzling',lv:6,fertig:()=>Q('doppel')==99,
  szene:[['','An der Säule klebt ein Zettel. „Der letzte Setzling des Urbaums gibt Rat und Segen. Am Rastplatz im Süden. Ein Bernstein.“'],['held','…'],['','Der letzte Setzling. Das sagen sie im Dorf über dich.']],
  ziel:()=>Q('doppel')?storyZiel('doppel'):{t:'Finde den, der sich „der letzte Setzling“ nennt',x:HELDORT.x+120,y:HELDORT.y+80,tipp:'Er wartet am Rastplatz südlich vom Teleporter.'}},
 {id:'glocke',k:'Die Glocke ohne Ton',lv:7,fertig:()=>Q('glocke')==99,
  szene:[['','Es wird Abend, irgendwo. Weit im Norden, über den Bäumen, fliegt ein Schwarm Vögel auf.'],['','Dort zieht jemand an einem Seil, mit aller Kraft. Und nichts ist zu hören.']],
  ziel:()=>Q('glocke')?storyZiel('glocke'):{t:'Finde den Glöckner im Nordosten',x:LORT.glocke[0],y:LORT.glocke[1]+30}},
 {k:'Die Kapelle',lv:7,bis:9,kapelle:1,fertig:()=>!!S.leb.fl.kflieh,
  szene:[['','Der Ton läuft durch den Boden, durch deine Wurzeln, durch den ganzen Wald. In der Kapelle verstummt ein Gebet nach dem anderen.'],['','Nur eine Stimme betet weiter.'],['bruder','Klei… ner…'],['','Das kam nicht aus der Kapelle. Das kam von viel weiter her, aus der Mitte der Welt. Dann ist es wieder still.']],
  ziel:()=>({t:'Hinter dem Glöckner steht die Kapelle',x:GEB[0].dg[0],y:GEB[0].dg[1]+20})},
 {k:'Gute Erde',lv:7,dorf:1,start:()=>{S.dueng=Math.max(S.dueng,6)},fertig:()=>S.hat.some(p=>(S.stufe[p]||1)>1)||S.kennt.some(p=>(S.stufe[p]||1)>1),
  szene:[['','Dornen. Wurzeln. Dunkelheit. Du läufst, bis du Licht siehst.','dunkel'],['eichel','Opa! Er ist wieder da! Er hat ganz viele Stacheln im Rücken!'],['gaertner','Halt still. Das ist Dornenholz. Das wächst nur an einem Ort.'],['held','…'],['gaertner','Er hat dich laufen lassen. Er glaubt nicht, dass du wiederkommst.'],['gaertner','Du warst zu schnell dort, und deine Pflanze ist noch ein Keim. Bring sie in mein Beet. Etwas Dünger, und sie wächst, während du zusiehst.']],
  ziel:()=>({t:'Lass eine Pflanze im Beet des Wurzelgärtners wachsen',x:870,y:4870})},
 {k:'Neue Rinde',lv:8,dorf:1,start:()=>{S.inv.erz=Math.max(S.inv.erz,4);S.bern=Math.max(S.bern,30)},fertig:()=>S.schmied.ruestung+S.schmied.kralle>0,
  szene:[['schmied','Zeig mal deine Rinde. Hm. Da ist mehr Loch als Rinde.'],['schmied','Die Klinge des Bischofs war aus meiner Esse. Ich weiß, was sie kann. Ich weiß auch, was sie nicht durchdringt.'],['schmied','Hier hast du Erz. Komm an den Amboss.']],
  ziel:()=>({t:'Lass dir in der Schmiede die Rinde verstärken',x:1510,y:4790})},
 {k:'Die Frau, die Tote pflegt',lv:8,dorf:1,fertig:()=>S.rette.includes(0),
  szene:[['kalle','In der Kapelle war früher eine Frau. Sie hat Verbände gewechselt. Nicht bei den Lebenden. Bei uns.'],['kalle','Den Lebenden gefiel das nicht. Sie sitzt in einem Käfig, irgendwo '+richtung('ka0_0')+' von hier.'],['kalle','Sie kennt jeden, der dort betet. Auch ihn.']],
  ziel:()=>{const p=POI.find(p=>p.id=='ka0_0');return{t:'Finde Moosmarie. Sie sitzt in einem Käfig '+richtung('ka0_0')+' vom Dorf',x:p.x,y:p.y+30}}},
 {k:'Der das Tor gebaut hat',lv:9,fertig:()=>S.rette.includes(1),
  szene:[['marie','Du trägst seine Dornen. Und du stehst noch. Das kenne ich sonst nur von den Toten.'],['marie','Früher las er Kindern vor. Dann nahm er das Licht. Er sagte, nur er wisse, wofür es gut sei.'],['marie','Wenn er beide Arme hebt, kommt es von unten. Dann darfst du nicht stehen bleiben. Mehr weiß nur Tannenzapf. Er hat das Tor gebaut.'],['marie','Sie halten ihn '+richtung('ka0_1')+' vom Dorf fest. Beeil dich, er redet zu viel für einen Gefangenen.']],
  ziel:()=>{const p=POI.find(p=>p.id=='ka0_1');return{t:'Finde Tannenzapf. Er sitzt in einem Käfig '+richtung('ka0_1')+' vom Dorf',x:p.x,y:p.y+30}}},
 {k:'Kräfte sammeln',lv:0,bis:99,frei:1,fertig:()=>S.lv>=10,
  szene:[['zapf','Mein Tor öffnete sich nach außen. Jemand hat es umgedreht. Von innen. Mit bloßen Händen.'],['zapf','So stark ist er. Du bist es noch nicht. Aber ich sehe Knospen an dir.'],['zapf','Im Dorf hängt jetzt das ganze Brett voll. Hilf den Leuten, sieh dich um. Der alte Gärtner merkt es, wenn du so weit bist. Er hat ein Auge für Bäume.']],
  ziel:()=>({t:'Sieh dich um und hilf den Leuten im Dorf. Der Gärtner merkt, wenn du so weit bist'})}];
const KENDE=[['gaertner','Bleib mal stehen. Da, unter der Rinde. Eine zweite Knospe. Das habe ich bei einem Setzling noch nie gesehen.'],['gaertner','Jetzt trägst du zwei Pflanzen, wenn du willst.'],['kalle','Er predigt wieder. Lauter als früher. Ich glaube, er hat Angst.'],['schmied','Dann ist es Zeit. Geh zur Kapelle. Diesmal läufst nicht du.']];
const KAP=8;
// Himmelsrichtung vom Dorf aus
function richtung(id){const p=POI.find(p=>p.id==id),a=Math.atan2(p.y-4500,p.x-1120);return['im Osten','im Südosten','im Süden','im Südwesten','im Westen','im Nordwesten','im Norden','im Nordosten'][(Math.round(a/TAU*8)+8)%8]}
const kettenNr=()=>{const F=S.leb.fl,L=KETTE.length;if(S.dst[0])return L;const i=F.kflieh||drinWar(0)?KAP:KETTE.findIndex((q,i)=>i>=KAP||!q.fertig());if(i<KAP)return i;if(!F.kflieh)return S.lv>=10?L:KAP;const j=KETTE.findIndex((q,i)=>i>KAP&&!q.fertig());return S.lv>=10||j<0?L:j},kettenAktiv=()=>kettenNr()<KETTE.length;
const istKette=id=>KETTE.some(q=>q.id==id),kettenZiel=()=>{const q=KETTE[kettenNr()];return{...q.ziel(),k:q.k}};
WER.marie=['Moosmarie','moosmarie'];WER.zapf=['Tannenzapf','tannenzapf'];
// Zu ist die Kapelle vor der Glocke und nach der Flucht
const kapelleZu=()=>{const i=kettenNr();return i<KETTE.length&&i!=KAP};
PFLICHT[0]={get id(){const q=KETTE[kettenNr()];return q&&q.id||''},da:()=>true,fertig:()=>!kapelleZu(),ziel:kettenZiel,get kurz(){const q=KETTE[kettenNr()];return q?q.k:''},
 get zu(){return kettenNr()>KAP?'Die Dornen am Tor sind gewachsen. Sie kennen dich jetzt. So wie du bist, läufst du ihm nur ein zweites Mal davon. Im Dorf wissen sie, was dir fehlt.':kettenNr()<5?'Die Tür der Kapelle ist verschlossen, und du hast keinen Schlüssel. Dahinter beten viele Stimmen. Im Dorf weiß man mehr darüber.':'Der Schlüssel passt. Aber hinter der Tür beten hundert Stimmen, und keine davon schläft. Erst muss die Abendglocke wieder läuten.'}};
function kettenSchritt(){const F=S.leb.fl;if(F.kn===undefined)F.kn=F.ks=0;const i=kettenNr();if(i>1&&!F.kcamp)F.kcamp=1;
 if(F.kn<i&&!S.dst[0]){for(;F.kn<i;F.kn++){const l=KETTE[F.kn].lv;if(F.kn)gibXp(braucht()*.3,1);while(S.lv<l)gibXp(braucht()-S.xp+1,1)}zielQ=null;sichern()}
 if(F.ks>=i||S.dst[0]||offen||danach.length||!ruhigHier())return;const q=KETTE[i];if((!q||q.dorf)&&!inDorf(H.x,H.y))return;if(!q&&!F.kflieh)return;F.ks=i;zielQ=null;if(q&&q.start)q.start();
 const los=()=>rede((q?q.szene:KENDE).map(z=>z.slice()),{ende:()=>{if(q&&q.frei){S.pop=1;brettFuellen()}sichern()}});if(q&&q.id=='dieb')serie('dorfabend',los);else los()}

/* ---------- Nebengeschichten: erst nach der Hauptgeschichte, und höchstens zwei gleichzeitig ---------- */
const NEBENMAX=2,JOBMAX=2;
// Diese laufen nebenbei: Man findet sie unterwegs, sie zählen nicht mit
const LEISE={haus:1,post:1,sterne:1,spuren:1,nebel:1,wueste:1,wurzeln:1,lied:1};
const leise=id=>!!LEISE[id]||id=='suppe'&&Q('suppe')==2;
const nebenFrei=()=>{const q=KETTE[kettenNr()];return!q||!!q.frei};
const istPflicht=id=>{const z=S.gebiet-1,p=PFLICHT[z];return!!p&&p.id==id&&pflichtOffen(z)};
const nebenAlle=()=>geschOffen().filter(id=>id!='traum'&&!istPflicht(id)),vorn=(a,b)=>(S.auf.folge=='g:'+b)-(S.auf.folge=='g:'+a);
const nebenLaut=()=>nebenAlle().filter(id=>!leise(id)).sort(vorn),nebenLeise=()=>nebenAlle().filter(leise).sort(vorn);
// Darf diese Geschichte jetzt beginnen?
// Pflichtgeschichten des laufenden Gebiets kommen der Reihe nach
const reiheSpaeter=id=>{const z=S.gebiet-1;return!!REIHE[z]&&S.gebiet>z&&pflichtOffen(z)&&REIHE[z].slice(reiheNr(z)+1).some(q=>q.id==id)};
function darfNeu(id){if(Q(id)||istPflicht(id))return true;if(reiheSpaeter(id))return false;return nebenFrei()&&(leise(id)||nebenLaut().length<NEBENMAX)}
const sichtbar=id=>id=='traum'||istPflicht(id)||nebenFrei()&&(leise(id)?nebenLeise():nebenLaut()).slice(0,NEBENMAX).includes(id);
const BEGINN={gmum:'eskorte',gloeck:'glocke',doppel:'doppel',braut:'hochzeit',braeut:'hochzeit',kaefer:'kaefer',schakal_:'schuld',mhexe:'',glucks:'glucks',sandra:'sandra'};
const WARTET={gmum:'Die Gestalt murmelt etwas und wickelt sich neu ein. Sie sieht dich nicht.',gloeck:'Der Glöckner zieht am Seil und zählt leise mit. Er bemerkt dich nicht.',doppel:'„Der letzte Setzling hat gerade zu tun. Komm wieder, wenn du etwas erlebt hast.“',braut:'Die beiden halten sich an den Händen und sehen durch dich hindurch.',braeut:'Die beiden halten sich an den Händen und sehen durch dich hindurch.',kaefer:'Der Käfer kaut. Er dreht sich nicht um.'};
const nochNicht=n=>{const id=BEGINN[n.id];return!!id&&!Q(id)&&!darfNeu(id)};
function fadenAufraeumen(){const f=S.auf.folge;if(typeof f=='string'&&f.startsWith('g:')&&!sichtbar(f.slice(2))||f&&!nebenFrei()&&f!='g:traum')S.auf.folge=0}

/* ---------- Dünger aus den späteren Welten ---------- */
const SDN=['','Dschungelhumus','Moorschlamm','Sonnenasche','Herzerde'],SDI=['','i_sd1','i_sd2','i_sd3','i_sd4'],SDWO=['','im Dschungel','im Nebelmoor','in der Dornenwüste','am Urbaum'];
const hierZ=()=>DG?Math.min(3,dgZ()):Math.max(0,gebiet(H.x,H.y));
function sdDrop(x,y,n,z=hierZ()){if(z<1||z>4||n<1)return;drop('sd',x,y,n);drops[drops.length-1].z=z}
function sdNimm(z,n){S.sd[z]+=n;T.nimm();fund_(SDI[z],SDN[z],n,'#a8f0c0');const F=S.leb.fl;if(!((F.sdk=F.sdk||[]).includes(z))){F.sdk.push(z);sag(SDN[z]+'! Damit werden deine Pflanzen im Beet noch größer.',4)}}
function wachsWas(p){const s=S.stufe[p]||1,w=WACHS[s];if(!w)return null;return{d:Math.max(1,Math.round(w.d*wachsK())),z:w.z||0,n:w.n||0,neu:s+1}}
function wachsJetzt(p){const w=wachsWas(p);if(!w||S.dueng<w.d||w.z&&S.sd[w.z]<w.n)return false;S.dueng-=w.d;if(w.z)S.sd[w.z]-=w.n;S.stufe[p]=w.neu;T.pflanze();sag(PF[p].n+' ist gewachsen: '+STUFEN[w.neu-1]+'!');sichern();return true}

/* ---------- Wer zu stark für eine Welt ist, lernt dort kaum noch etwas ---------- */
function weltK(z){if(z<0||z>3)return 1;return cl(1-(S.lv-GEB[z+1].lv)*.25,.08,1)}
function weltMeld(z){if(weltK(z)>.6||(S.leb.fl.wmeld||0)>z)return;S.leb.fl.wmeld=z+1;sag(S.dst[z]?'Hier lernst du kaum noch etwas. Die nächste Welt wartet.':'Hier lernst du kaum noch etwas. Du bist stark genug für den Dungeon: '+GEB[z].dn+'.',6)}

/* ---------- Der erste Kampf gegen den Bischof: Bei halber Lebensleiste flieht der Held ---------- */
let FLIEH=null;
function kapellenFlucht(e){if(e.t!='bischof'||S.dst[0]||S.leb.fl.kflieh||S.lv>=10||FLIEH||e.z=='ruhe'||e.z=='heim'||e.hp>e.mx*.5||H.hp<=0)return!!FLIEH;
 FLIEH={t:-1,e};schuss=[];flaechen=[];H.unv=9;schlagHalt=false;for(const o of gegner)o.starr=9;wackel=.7;halt=.2;T.tot();
 rede([['bischof','Genug.'],['','Er legt die Klinge weg. Er braucht sie nicht. Unter den Bänken bewegt sich der Boden.'],['bischof','Du bist kein Baum. Du bist ein Ast, den jemand vergessen hat.'],['bischof','Dreißig Winter habe ich gewartet, dass einer von euch kommt. Und dann schicken sie mir einen Keim.'],['held','…'],['','Aus jeder Fuge wachsen Dornen. Deine Wurzeln laufen, bevor du es entscheidest.']],{ende:()=>{FLIEH.t=0}});return true}
function fliehSchritt(dt){const F=FLIEH;if(!F||F.t<0)return;F.t+=dt;H.unv=1;H.hp=Math.max(H.hp,1);H.lahm=0;H.fest=0;const b=DG?DG.boss:null;if(!b){FLIEH=null;return}const x=(b.x0+b.x1)/2,y=b.y1+60,d=hyp(x-H.x,y-H.y)||1;F.r=d>20?{x:(x-H.x)/d,y:(y-H.y)/d}:{x:0,y:1};wackel=Math.max(wackel,.3);
 if((F.n=(F.n||0)-dt)<0){F.n=.13;const w=Math.atan2(F.r.y,F.r.x)+Math.PI+rnd(-1.1,1.1),q=rnd(50,150);flaechen.push({stachel:1,nur:1,x:H.x+Math.cos(w)*q,y:H.y+Math.sin(w)*q*.7,r:40,wind:.05,t:0,dmg:0,e:F.e});for(let i=0;i<3;i++)staub(H.x+rnd(-60,60),H.y+rnd(-30,30))}
 if(F.t>1.7)schwarz=Math.max(schwarz,(F.t-1.7)*1.6);if(F.t<2.5)return;S.leb.fl.kflieh=1;S.stat.flucht=1;FLIEH=null;S.leb.fl.bossN=null;DG=null;H.fackel=0;H.hp=Math.max(H.hp,hpMax()*.4);wechsel('welt',1000,4640);S.zeit+=(.6*480-S.zeit%480+480)%480;schwarz=2;serie('flucht',kettenSchritt)}

/* ---------- Ziel oben in der Mitte. Antippen zeigt den ganzen Tipp und den Pfeil, bis man dort ist ---------- */
const TIPP={t:0,key:'',zeig:0,pfeil:0,text:''};
const tippKurz=z=>{if(!z||!z.t)return'';return z.t+(z.tipp?'. '+z.tipp:'')};
// Eine kurze Zeile, was gerade ansteht. Im Bosskampf und in Szenen steht dort nichts
let ZZ={t:-9,s:''};function zielZeile(){if(!laeuft||FLIEH||!$('boss').hidden||DG&&DG.sieg)return'';if(Math.abs(zeit-ZZ.t)<.5)return ZZ.s;const z=zielQ||ziel();ZZ={t:zeit,s:(z&&z.t||'').replace(/\.$/,'')};return ZZ.s}
function zielTipp(){if(TIPP.pfeil>0){TIPP.pfeil=TIPP.zeig=0;return}tippZeigen(1)}
function tippZeigen(s=1){const z=DG?{t:dgTipp()}:ziel0();TIPP.text=tippKurz(z).replace('..','.');TIPP.zeig=9;TIPP.pfeil=s;TIPP.t=0;zielQ=null}
function tippSchritt(dt){if(TIPP.zeig>0)TIPP.zeig-=dt;if(TIPP.pfeil>0){const q=zielQ;if(q&&q.x!==undefined&&hyp((q.zx??q.x)-H.x,(q.zy??q.y)-H.y)<(DG?90:130))TIPP.pfeil=0}if(offen||H.hp<=0||FLIEH||MUM.los||DG&&DG.sieg)return;const z=DG?null:hauptZiel(),key=DG?'d'+DG.z+Object.keys(DG.an).length+DG.dinge.length:(z.t||'')+[S.rette.length,S.steine.length,Object.keys(S.offen).length,Object.keys(S.lg).length,S.inv.pilz,S.kennt.length];
 if(key!=TIPP.key){TIPP.key=key;TIPP.t=0;TIPP.pfeil=0;return}if(gegner.some(e=>e.z!='ruhe'&&e.z!='heim'))return;TIPP.t+=dt;if(TIPP.t>(DG?100:180))tippZeigen()}
// Der gelbe Pfeil: nach dem Antippen des Ziels, bei einer verfolgten Geschichte, auf der Flucht und zum verlorenen Inventar
const pfeilAn=()=>TIPP.pfeil>0||!!S.auf.folge||S.graeber.length>0&&!DG||MUM.los||!!(DG&&DG.flucht)||Q('dieb')==4||Q('ei')==1;
