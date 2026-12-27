'use strict';
/* Die Hauptgeschichte im Flüsterwald: Schritt für Schritt bis Level 7, erst danach Nebengeschichten und Aufträge.
   Dazu: Dünger aus den späteren Welten, und Gegner aus einer zu leichten Welt bringen kaum noch Erfahrung.
   Gespeichert in S.leb.fl: kn (belohnte Schritte), ks (erzählter Schritt), kcamp (erstes Camp geräumt); S.sd (Dünger je Welt) */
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
  szene:[['schmied','Unter dem Teller der Ratte lag er. Der Schlüssel zur Kapelle. Nimm ihn.'],['gaertner','Die Tür ist nicht das Schlimmste. Dahinter beten hundert Stimmen. Solange sie wach sind, kommst du keine drei Schritte weit.'],['kalle','Die Glocke. Wenn sie läutet, schlafen wir. Alle. Das war immer so.'],['gaertner','Der Glöckner steht im Osten, weit hinter dem Wald. Weck unterwegs den alten Teleporter. Dann ist der Weg nach Hause kurz.']],
  ziel:()=>({t:'Wecke den Teleporter im Flüsterwald',x:GEB[0].tp[0],y:GEB[0].tp[1],tipp:'Er wird bewacht. Mit der Schmiede und deinem Fähigkeitenbaum wirst du kräftiger.'})},
 {id:'doppel',k:'Der letzte Setzling',lv:6,fertig:()=>Q('doppel')==99,
  szene:[['','An der Säule klebt ein Zettel. „Der letzte Setzling des Urbaums gibt Rat und Segen. Am Rastplatz im Süden. Ein Bernstein.“'],['held','…'],['','Der letzte Setzling. Das sagen sie im Dorf über dich.']],
  ziel:()=>Q('doppel')?storyZiel('doppel'):{t:'Finde den, der sich „der letzte Setzling“ nennt',x:HELDORT.x+120,y:HELDORT.y+80,tipp:'Er wartet am Rastplatz südlich vom Teleporter.'}},
 {id:'glocke',k:'Die Glocke ohne Ton',lv:7,fertig:()=>Q('glocke')==99,
  szene:[['','Es wird Abend, irgendwo. Weit im Osten fliegt ein Schwarm Vögel auf.'],['','Dort zieht jemand an einem Seil, mit aller Kraft. Und nichts ist zu hören.']],
  ziel:()=>Q('glocke')?storyZiel('glocke'):{t:'Finde den Glöckner im Osten',x:LORT.glocke[0],y:LORT.glocke[1]+30}}];
const KENDE=[['','Der Ton läuft durch den Boden, durch deine Wurzeln, durch den ganzen Wald. In der Kapelle verstummt ein Gebet nach dem anderen.'],['','Nur eine Stimme betet weiter.'],['bruder','Klei… ner…'],['','Das kam nicht aus der Kapelle. Das kam von viel weiter her, aus der Mitte der Welt. Dann ist es wieder still.']];
const kettenNr=()=>{if(S.dst[0]||drinWar(0))return KETTE.length;const i=KETTE.findIndex(q=>!q.fertig());return i<0?KETTE.length:i},kettenAktiv=()=>kettenNr()<KETTE.length;
const istKette=id=>KETTE.some(q=>q.id==id),kettenZiel=()=>{const q=KETTE[kettenNr()];return{...q.ziel(),k:q.k}};
PFLICHT[0]={get id(){const q=KETTE[kettenNr()];return q&&q.id||''},da:()=>true,fertig:()=>!kettenAktiv(),ziel:kettenZiel,get kurz(){const q=KETTE[kettenNr()];return q?q.k:''},
 get zu(){return kettenNr()<5?'Die Tür der Kapelle ist verschlossen, und du hast keinen Schlüssel. Dahinter beten viele Stimmen. Im Dorf weiß man mehr darüber.':'Der Schlüssel passt. Aber hinter der Tür beten hundert Stimmen, und keine davon schläft. Erst muss die Abendglocke wieder läuten.'}};
function kettenSchritt(){const F=S.leb.fl;if(F.kn===undefined)F.kn=F.ks=0;const i=kettenNr();if(i>1&&!F.kcamp)F.kcamp=1;
 if(F.kn<i&&!S.dst[0]){for(;F.kn<i;F.kn++){const l=KETTE[F.kn].lv;if(F.kn)gibXp(braucht()*.3,1);while(S.lv<l)gibXp(braucht()-S.xp+1,1)}zielQ=null;sichern()}
 if(F.ks>=i||S.dst[0]||offen||danach.length||!ruhigHier())return;const q=KETTE[i];if(q&&q.dorf&&!inDorf(H.x,H.y))return;F.ks=i;zielQ=null;
 rede((q?q.szene:KENDE).map(z=>z.slice()),{ende:()=>{if(!q){S.pop=1;sag('Die Kapelle steht dir offen. Ab jetzt findest du im Dorf auch Aufträge und Nebengeschichten.',6)}else sag('Neues Ziel: '+q.k,3);sichern()}})}

/* ---------- Nebengeschichten: erst nach der Hauptgeschichte, und höchstens zwei gleichzeitig ---------- */
const NEBENMAX=2,JOBMAX=2;
// Diese laufen nebenbei: Man findet sie unterwegs, sie zählen nicht mit
const LEISE={haus:1,post:1,sterne:1,spuren:1,nebel:1,wueste:1,wurzeln:1,lied:1};
const leise=id=>!!LEISE[id]||id=='suppe'&&Q('suppe')==2;
const nebenFrei=()=>!!S.dst[0]||!kettenAktiv()&&S.lv>=7;
const istPflicht=id=>{const z=S.gebiet-1,p=PFLICHT[z];return!!p&&p.id==id&&pflichtOffen(z)};
const nebenAlle=()=>geschOffen().filter(id=>id!='traum'&&!istPflicht(id)),vorn=(a,b)=>(S.auf.folge=='g:'+b)-(S.auf.folge=='g:'+a);
const nebenLaut=()=>nebenAlle().filter(id=>!leise(id)).sort(vorn),nebenLeise=()=>nebenAlle().filter(leise).sort(vorn);
// Darf diese Geschichte jetzt beginnen?
function darfNeu(id){if(Q(id)||istPflicht(id))return true;return nebenFrei()&&(leise(id)||nebenLaut().length<NEBENMAX)}
const sichtbar=id=>id=='traum'||istPflicht(id)||nebenFrei()&&(leise(id)?nebenLeise():nebenLaut()).slice(0,NEBENMAX).includes(id);
const BEGINN={gloeck:'glocke',doppel:'doppel',braut:'hochzeit',braeut:'hochzeit',kaefer:'kaefer',schakal_:'schuld',mhexe:'',glucks:'glucks',sandra:'sandra'};
const WARTET={gloeck:'Der Glöckner zieht am Seil und zählt leise mit. Er bemerkt dich nicht.',doppel:'„Der letzte Setzling hat gerade zu tun. Komm wieder, wenn du etwas erlebt hast.“',braut:'Die beiden halten sich an den Händen und sehen durch dich hindurch.',braeut:'Die beiden halten sich an den Händen und sehen durch dich hindurch.',kaefer:'Der Käfer kaut. Er dreht sich nicht um.'};
const nochNicht=n=>{const id=BEGINN[n.id];return!!id&&!Q(id)&&!darfNeu(id)};
function fadenAufraeumen(){const f=S.auf.folge;if(typeof f=='string'&&f.startsWith('g:')&&!sichtbar(f.slice(2))||f&&kettenAktiv()&&f!='g:traum')S.auf.folge=0}

/* ---------- Dünger aus den späteren Welten ---------- */
const SDN=['','Dschungelhumus','Moorschlamm','Sonnenasche','Herzerde'],SDI=['','i_smaragd','i_salz','i_glas','i_holz'],SDWO=['','im Dschungel','im Nebelmoor','in der Dornenwüste','am Urbaum'];
const hierZ=()=>DG?Math.min(3,DG.z):Math.max(0,gebiet(H.x,H.y));
function sdDrop(x,y,n,z=hierZ()){if(z<1||z>4||n<1)return;drop('sd',x,y,n);drops[drops.length-1].z=z}
function sdNimm(z,n){S.sd[z]+=n;T.nimm();zahl(H.x,H.y-118,'+'+n+' '+SDN[z],'#a8f0c0');const F=S.leb.fl;if(!((F.sdk=F.sdk||[]).includes(z))){F.sdk.push(z);sag(SDN[z]+'! Damit werden deine Pflanzen im Beet noch größer.',4)}}
function wachsWas(p){const s=S.stufe[p]||1,w=WACHS[s];if(!w)return null;return{d:Math.max(1,Math.round(w.d*wachsK())),z:w.z||0,n:w.n||0,neu:s+1}}
function wachsJetzt(p){const w=wachsWas(p);if(!w||S.dueng<w.d||w.z&&S.sd[w.z]<w.n)return false;S.dueng-=w.d;if(w.z)S.sd[w.z]-=w.n;S.stufe[p]=w.neu;T.pflanze();sag(PF[p].n+' ist gewachsen: '+STUFEN[w.neu-1]+'!');sichern();return true}

/* ---------- Wer zu stark für eine Welt ist, lernt dort kaum noch etwas ---------- */
function weltK(z){if(z<0||z>3)return 1;return cl(1-(S.lv-GEB[z+1].lv)*.25,.08,1)}
function weltMeld(z){if(weltK(z)>.6||(S.leb.fl.wmeld||0)>z)return;S.leb.fl.wmeld=z+1;sag(S.dst[z]?'Hier lernst du kaum noch etwas. Die nächste Welt wartet.':'Hier lernst du kaum noch etwas. Du bist stark genug für den Dungeon: '+GEB[z].dn+'.',6)}
