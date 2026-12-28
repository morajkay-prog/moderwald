'use strict';
/* Der rote Faden: Hauptziel mit Grund, Pflichtgeschichten je Gebiet (REIHE), neue Geschichten fragen erst nach,
   Hinweis auf die Träume, Fragezeichen auf der Karte.
   Gespeichert in S.leb.fl: torschl (Schlüssel zum Urbaum), pflicht (Gebiet, dessen Szene sofort Ziel ist), muede (angesagte Träume), frage (gesehene Orte) */
// Je Gebiet eine Folge von Pflichtgeschichten vor dem Dungeon. szene läuft, wenn der Schritt beginnt; dorf: erst im Dorf
const REIHE={
 1:[{id:'spuren',k:'Was hier wächst',fertig:()=>Q('spuren')==99,start:()=>({t:'Sieh dich im Dschungel um',tipp:'Achte auf Spuren am Boden.'}),
   szene:[['','Der Boden ist voller Spuren. Große, kleine, manche mit nur drei Zehen. Alle führen tiefer hinein.'],['','Keine einzige führt wieder heraus.']]},
  {id:'ei',k:'Das falsche Ei',da:()=>!!DORTE.ei,fertig:()=>Q('ei')>1,start:()=>({t:'Etwas piepst im Farn '+richtungVon(GEB[1].tp,DORTE.ei)+' vom Teleporter',x:DORTE.ei[0],y:DORTE.ei[1]+30,tipp:'Du suchst ein Nest aus Farn.'}),
   szene:()=>[['','Zwischen zwei Schreien ist es still. Da hörst du es: ein Piepsen, sehr leise, '+richtungVon(GEB[1].tp,DORTE.ei)+' vom Teleporter.'],['','So piepst etwas, das nicht gehört werden will.']]},
  {id:'lied',k:'Die Stimme im Dschungel',da:()=>POI.filter(p=>p.t=='stein'&&p.z==1).length>2,fertig:()=>Q('lied')>1||(S.leb.fl.lied||[]).length>2,start:liedOrt_,immer:1,
   szene:[['','Die kleine Schlange hebt den Kopf. Irgendwo singt jemand. Die Vögel sind verstummt, wie auf ein Zeichen.'],['','Sie hat keine Angst davor. Sie hört zu, wie man einer Mutter zuhört.'],['held','…'],['','Die Stimme kommt aus dem Boden. Am lautesten ist sie bei den alten Erinnerungssteinen.']]}],
 2:[{id:'nebel',k:'Was im Nebel wartet',fertig:()=>Q('nebel')==99,start:()=>({t:'Sieh dich im Nebelmoor um'}),
   szene:[['','Bei jedem Schritt gibt der Boden nach. Jemand hat Stangen in den Schlamm gesteckt, um den Weg zu markieren.'],['','An der letzten hängt eine Laterne. Sie brennt noch.']]},
  {id:'heim',k:'Das Licht, das nach Hause will',da:()=>!!MORTE.haus&&MORTE.heim.some(Boolean),fertig:()=>Q('heim')==99,start:()=>({t:'Etwas folgt dir durch das Moor. Bleib einen Moment stehen',tipp:'Es zeigt sich nur, wenn kein Gegner in der Nähe ist.'}),
   szene:[['','Zwischen den Binsen geht ein Licht an und wieder aus. Du bleibst stehen, und es bleibt auch stehen.'],['','Die anderen Lichter wollen dich in den Sumpf locken. Dieses hier sieht aus, als hätte es sich selbst verlaufen.']]},
  {id:'kind',k:'Das Eichelkind ist weg',da:()=>MORTE.kind&&MORTE.spur.some(Boolean),fertig:()=>Q('kind')==99,start:()=>({t:'Im Dorf ist es still geworden. Sieh nach dem Eichelkind',x:1000,y:4560,tipp:'Nimm den Teleporter ins Dorf.'}),
   szene:[['','Im Fenster des versunkenen Hauses flackert das Irrlicht. Dreimal kurz, dann zeigt es nach Westen.'],['','Dort liegt das Dorf. Du bist schon sehr lange nicht mehr mit einem Stock angestupst worden.']]}],
 3:[{id:'wueste',k:'Unter dem Sand',fertig:()=>Q('wueste')==99,start:()=>({t:'Sieh dich in der Dornenwüste um'}),
   szene:[['','Der Wind trägt Sand über einen Mosaikboden. Blaue Steine, grüne Steine. Wellen und Blätter.'],['','Das hier war einmal ein Garten. Jemand hat ihn nicht sterben lassen. Er hat ihn zugedeckt.']]},
  {id:'sterne',k:'Der Sternenweg',da:()=>WORTE.ob.filter(Boolean).length>4,fertig:()=>Q('sterne')==99,start:()=>({t:'Such die drehbaren Obelisken in der Wüste',...ort_(naechstes(WORTE.ob)),tipp:'Nachts leuchtet neben jedem Obelisken ein Stern.'}),
   szene:[['','Fünf Obelisken stehen in der Wüste, und keiner zeigt in dieselbe Richtung. Ihre Sockel sind blank gerieben.'],['','Jemand hat sie verdreht, damit niemand den Garten wiederfindet. Aber die Sterne konnte er nicht verdrehen.']]},
  {id:'eskorte',k:'Die Gestalt in der Wüste',da:()=>WORTE.mumie&&WORTE.grab,fertig:()=>Q('eskorte')==99,start:()=>({t:'Jemand irrt allein durch die Wüste. Finde die Gestalt in Verbänden',x:WORTE.mumie[0],y:WORTE.mumie[1],tipp:'Sie kämpft nicht. Sprich sie einfach an.'}),
   szene:()=>[['','Zwischen den Blumen des Gartens liegt ein Streifen Verband. Er ist frisch gerollt.'],['','Jemand war vor dir hier und hat an den Blüten gerochen. Die Spur führt fort, '+richtungVon(GEB[3].tp,WORTE.mumie)+' vom Teleporter. Sie wird mit jedem Schritt schmaler.']]}],
 4:[{id:'wurzeln',k:'Die drei Herzwurzeln',da:()=>UORTE.wurzel.some(Boolean),fertig:()=>Q('wurzeln')==99,start:()=>({t:'Finde die Herzwurzeln rund um den Urbaum',...ort_(naechstes(offene(UORTE.wurzel,S.leb.fl.wurzel)))}),
   szene:[['','Die Wurzeln des Urbaums sind schwarz. Drei davon schlagen noch, langsam, wie ein Herz, das nicht aufgeben will.'],['','Du kennst diesen Takt. Du bist dreißig Winter lang danach gewachsen.']]},
  {k:'Der Schlüssel des Schmieds',id:'',fertig:()=>!!S.leb.fl.torschl,start:()=>{const n=leut('schmied');return{t:'Der Käferschmied hat den Schlüssel zum Urbaum. Hol ihn im Dorf',x:n?n.x:1000,y:n?n.y:4500,tipp:'Nimm den Teleporter ins Dorf und geh zur Schmiede.'}},
   szene:[['','Mit jeder geheilten Wurzel werden die Ketten am Tor leiser. Aber sie fallen nicht.'],['','Sie haben keine Naht und kein Schloss, das man sieht. So etwas schmiedet nur einer. Er wohnt im Dorf.']]}]};
const ENDE_={1:[['','Jetzt kennst du das Lied. Und du kennst die Stelle, an der sie Luft holt.'],['','Der Tempel hat aufgehört zu summen. Als hätte er gemerkt, dass du zuhörst.']],
 2:[['eichel','Sie wollten zum Krötenkönig, die drei. Er hat ihnen ihr Licht versprochen, wenn sie ihm jemanden bringen.'],['eichel','Er sitzt in der Festung im Moor und schluckt alles, was leuchtet. Sag ihm, das ist unhöflich.']],
 3:[['','Über dem Grab stehen Zeichen. Jetzt kannst du sie lesen: „Hier schläft, wer allen das Wasser nahm, um es zu behalten.“'],['','Unter der Tür schimmert es. Das letzte Licht ist nah.']],
 4:[['','Der Schlüssel ist warm. Als hätte ihn eben erst jemand losgelassen.']]};
const ZU_={1:'Der Tempel summt. Sobald du die Hand an das Tor legst, werden deine Wurzeln schwer. Der Dschungel hat dir noch nicht alles gezeigt.',2:'Neben dem Tor liegt eine Laterne im Schlamm. Der Nebel lässt dich nicht vorbei. Er scheint zu warten, dass du etwas verstehst.',3:'Über dem Tor stehen Zeichen, die du nicht lesen kannst. Wer den Weg hinein kennt, irrt irgendwo da draußen herum.',4:'Die Ketten am Tor haben keine Naht. Hinter ihnen atmet etwas. Die Wurzeln ringsum sind schwarz.'};
const ort_=p=>p?{x:p[0],y:p[1]+40}:{};
function liedOrt_(){const p=liedNah();return{t:'Im Dschungel singt jemand. Folge der Stimme ('+(S.leb.fl.lied||[]).length+' von 3 Strophen)',...(p?{x:p.x,y:p.y+40}:{}),tipp:'An den Erinnerungssteinen im Dschungel hört man sie am deutlichsten. Zuerst müssen alle Gegner in der Nähe besiegt sein.'}}
const richtungVon=(a,b)=>['im Osten','im Südosten','im Süden','im Südwesten','im Westen','im Nordwesten','im Norden','im Nordosten'][(Math.round(Math.atan2(b[1]-a[1],b[0]-a[0])/TAU*8)+8)%8];
// Der laufende Schritt eines Gebiets, oder nichts, wenn alles erlebt ist
const reiheNr=z=>{const R=REIHE[z];if(!R)return 0;const i=R.findIndex(q=>!(q.da&&!q.da())&&!q.fertig());return i<0?R.length:i},reiheJetzt=z=>REIHE[z]&&REIHE[z][reiheNr(z)];
const PFLICHT={};for(const z of[1,2,3,4])PFLICHT[z]={get id(){const q=reiheJetzt(z);return q&&q.id||''},da:()=>true,fertig:()=>!reiheJetzt(z),ziel:()=>{const q=reiheJetzt(z);return!q.immer&&q.id&&Q(q.id)&&storyZiel(q.id)||q.start()},get kurz(){const q=reiheJetzt(z);return q?q.k:''},zu:ZU_[z]};
function reiheSchritt(){const z=S.gebiet-1;if(z<1||z>4||S.dst[z]||drinWar(z)||!S.tp[z])return;const F=S.leb.fl,R=F.reihe=F.reihe||{},n=reiheNr(z),i=n+1;if((R[z]||0)>=i||offen||danach.length||!ruhigHier())return;const q=REIHE[z][n];
 // Jeder erlebte Schritt macht den Helden etwas stärker. Für den Dungeon reicht das allein nicht, dafür sind Nebengeschichten, Camps und Aufträge da
 if(R[z]&&n)gibXp(braucht()*.4,1)
 if(z==2&&n==REIHE[2].length&&!inDorf(H.x,H.y))return;R[z]=i;TIPP.t=0;const s=q?q.szene:ENDE_[z];const los=()=>rede((typeof s=='function'?s():s).map(l=>l.slice()));if(!n)serie('g'+z,los);else los();sichern()}
// So stark sollte man vor dem Boss eines Gebiets sein
const SOLLV=[10,17,26,35,43],sollLv=z=>SOLLV[Math.min(4,z)];
const drinWar=z=>String(S.vor||'').startsWith(z+'_')||S.dgs&&S.dgs.k&&String(S.dgs.k).startsWith(z+'_');
const pflichtOffen=z=>{if(!z)return!S.dst[0]&&kapelleZu();const p=PFLICHT[z];return!!p&&!S.dst[z]&&!drinWar(z)&&!!p.da()&&!p.fertig()};
const pflichtJetzt=z=>pflichtOffen(z)&&S.gebiet>z&&!!S.tp[z];
const schluesselFehlt=()=>S.gebiet>4&&!S.dst[4]&&!S.leb.fl.torschl&&!drinWar(4);
// Warum ein Dungeon noch zu ist, oder nichts
function torSperre(z){return pflichtOffen(z)?PFLICHT[z].zu:''}
function sperreFenster(z,b,kopf,P){const t=torSperre(z);if(!t)return false;kopf(GEB[z].dn);P(t);b.append(reihe(knopf('Zeig mir den Weg',()=>{S.leb.fl.pflicht=z;S.auf.folge=0;zu();tippZeigen()}),knopf('Später',()=>zu())));return true}

// Wohin, wenn das Level noch nicht reicht: erst Nebengeschichten, dann Gefangene, Ruinen, Streuner, Erinnerungen, das Schwarze Brett, zuletzt Camps.
// NZIEL merkt sich das gewählte Ziel, damit der Pfeil nicht springt. Wer dort war und weitergeht, bekommt ein anderes
const NZIEL={id:'',nah:0,weg:{}};
const ANFANG_={
 kalle:[0,()=>camp(),'Im Camp sitzt ein Skelett, das nicht kämpfen will'],hochzeit:[0,()=>S.lv>=5&&LORT.paar,'Zwei Skelette im Flüsterwald brauchen Hilfe'],doppel:[0,()=>S.leb.fl.doppel!='weg'&&[HELDORT.x+120,HELDORT.y+80],'Einer nennt sich „der letzte Setzling“. Sprich mit ihm'],
 haus:[0,()=>naechstes(LORT.haus.filter((p,i)=>!(S.leb.fl.haus||[]).includes(i))),'Sieh dir das verlassene Haus im Flüsterwald an'],sport:[0,()=>RORTE.frosch,'Such das Dorf im hohen Gras'],
 schuld:[0,()=>S.dst[0]&&[940,4405],'Beim Pilzhändler im Dorf steht eine Schakalwache'],belag:[0,()=>{const n=leut('schmied');return S.dst[0]&&S.lv>=8&&(!Q('dieb')||Q('dieb')==99)&&n&&[n.x,n.y+20]},'Der Käferschmied macht sich Sorgen. Sprich mit ihm'],
 kaefer:[1,()=>DORTE.kaefer,'Im Dschungel frisst ein riesiger Käfer Harz. Besuch ihn'],glucks:[2,()=>RORTE.glucks,'Im Nebelmoor sitzt eine Kröte ohne König'],sandra:[3,()=>RORTE.sandra,'In der Wüste wartet ein Skorpion ohne Last'],
 post:[0,()=>naechstes(offene(MORTE.flasche,S.leb.fl.post).filter(p=>S.gebiet>p[2])),'Am Ufer liegt eine Flaschenpost. Hol sie'],sterne:[3,()=>naechstes(WORTE.ob.filter(Boolean)),'Dreh die Obelisken in der Wüste']};
function nebenAuswahl(z){const L=[],da=y=>S.gebiet>y&&!!S.tp[y],P=(t,f)=>POI.filter(p=>p.t==t&&da(p.z)&&f(p)),wo=p=>' ('+GEB[p.z].n+')';
 const G1=[];for(const id of nebenAlle()){if(!sichtbar(id))continue;const q=storyZiel(id);if(q&&q.x!==undefined&&offenG(Math.max(0,gebiet(q.x,q.y))))G1.push({id:'g:'+id,x:q.x,y:q.y,t:q.t,tipp:q.tipp})}
 for(const id in ANFANG_){const[y,f,t]=ANFANG_[id];if(Q(id)||!da(y)||!darfNeu(id))continue;const p=f();if(p)G1.push({id:'g:'+id,x:p[0],y:p[1],t})}
 L.push(G1,P('kaefig',p=>!S.rette.includes(p.z*2+p.i)).map(p=>({id:p.id,x:p.x,y:p.y+20,t:'Jemand sitzt in einem Käfig. Befrei ihn'+wo(p)})),
  [...P('ruine',p=>!S.offen[p.id]).map(p=>({id:p.id,x:p.x,y:p.y+40,t:'Löse das Rätsel der Ruine'+wo(p)})),...P('stein',p=>!S.steine.includes(p.z*3+p.i)).map(p=>({id:p.id,x:p.x,y:p.y+20,t:'Lies den Erinnerungsstein'+wo(p)})),...P('mini',p=>p.z>=z-1&&!S.offen[p.id]).map(p=>({id:p.id,x:p.x,y:p.y,t:'Besiege den Streuner'+wo(p)}))]);
 const J=S.auf.an;if(J.some(jobFertig))L.unshift([{id:'lohn',x:1470,y:4370,t:'Hol deine Belohnung am Schwarzen Brett ab'}]);else if(!J.length)L.push([{id:'brett',x:1470,y:4370,t:'Nimm einen Auftrag am Schwarzen Brett an'}]);
 const C=y=>P('lager',p=>(y===undefined||p.z==y)&&!S.lg[p.id]).map(p=>({id:p.id,x:p.x,y:p.y-40,t:'Räum das Camp'+wo(p)}));L.push(C(z),z?C(z-1):[]);return L}
function nebenZiel(z){const L=nebenAuswahl(z),d=q=>hyp(q.x-H.x,q.y-H.y),alt=L.flat().find(q=>q.id==NZIEL.id);
 if(alt&&!(NZIEL.weg[alt.id]>S.spiel)){if(d(alt)<170)NZIEL.nah=1;if(!(NZIEL.nah&&d(alt)>700))return alt;NZIEL.weg[alt.id]=S.spiel+600}
 for(const M of L){const q=M.filter(q=>!(NZIEL.weg[q.id]>S.spiel)).sort((a,b)=>d(a)-d(b))[0];if(q){NZIEL.id=q.id;NZIEL.nah=0;return q}}
 if(Object.keys(NZIEL.weg).length){NZIEL.weg={[NZIEL.id]:S.spiel+30};NZIEL.id='';for(const M of L){const q=M.filter(q=>!NZIEL.weg[q.id])[0];if(q)return NZIEL.id=q.id,NZIEL.nah=0,q}}return{t:'Räum ein Camp, sobald es sich wieder gefüllt hat'}}
const FUER=['den Bischof','die Königin','den Krötenkönig','den Pharao','den Schattenwächter'];
function hauptZiel(){const z=Math.min(S.gebiet,5)-1,q=GEB[z];
 if(!z&&kettenAktiv())return kettenZiel();
 if(S.dst[4]&&!S.leb.fl.ende)return{t:'Dein Bruder ist noch nicht frei. Geh zurück in den Urbaum',k:'Zurück in den Urbaum',x:GEB[4].dg[0],y:GEB[4].dg[1]};
 {const e=eisZiel();if(e)return{...e,k:'Das Tor im Eis'}}
 if(S.dst[4])return{t:'Das Licht ist zurück. Erkunde weiter oder wage höhere Stufen',k:''};
 if(!S.tp[z])return{t:'Finde und wecke den Teleporter: '+q.n,k:'Teleporter wecken: '+q.n,x:q.tp[0],y:q.tp[1]};
 if(pflichtJetzt(z)){const p=PFLICHT[z];return{...p.ziel(),k:p.kurz}}
 if(S.lv<sollLv(z)&&!drinWar(z)){const b=nebenZiel(z);return{t:'Level '+S.lv+' von '+sollLv(z)+(b?': '+b.t:''),k:'Stark werden für '+FUER[z],tipp:b&&b.tipp||'Nebengeschichten machen dich am schnellsten stark für '+FUER[z]+'.',...(b&&b.x!==undefined?{x:b.x,y:b.y}:{})}}
 return{t:'Betritt den Dungeon: '+q.dn,k:q.dn+' betreten',x:q.dg[0],y:q.dg[1]+20}}
// Kleine Zeile unter einem Nebenziel
function hauptKlein(q){const z=S.gebiet-1;if(pflichtJetzt(z)&&S.auf.folge=='g:'+PFLICHT[z].id)return'';return Z!='welt'||S.graeber.length||!S.auf.folge||!q||q.k!==undefined?'':(hauptZiel().k||'')}

/* ---------- Neue Geschichten fragen erst nach ---------- */
const FRAGEN=[],DRANG={ei:1,eskorte:1,belag:2,dieb:4};
function neuVerfolgen(id,st,still,neu_){if(istPflicht(id)&&istKette(id)){S.auf.folge=0;return}if(!sichtbar(id)||leise(id)){if(neu_&&nebenFrei())sag('Neue Geschichte: '+GESCH[id].n+'. Du findest sie im Menü unter „Aufträge“.',4);return}if(still||DRANG[id]==st){S.auf.folge='g:'+id;if(neu_&&!still)sag('Neue Geschichte: '+GESCH[id].n,4);return}
 if(!neu_)return;const p=PFLICHT[S.gebiet-1];if(p&&p.id==id&&pflichtOffen(S.gebiet-1)){sag('Neue Geschichte: '+GESCH[id].n,4);return}sag('Neue Geschichte: '+GESCH[id].n+'. Du findest sie im Menü unter „Aufträge“.',4)}
const ruhigHier=()=>H.hp>0&&!H.reit&&!MUM.los&&!gegner.some(e=>e.z!='ruhe'&&e.z!='heim'&&hyp(e.x-H.x,e.y-H.y)<700);
let frageW=0;function frageSchritt(dt){if(!FRAGEN.length)return;if(offen||danach.length||!ruhigHier()){frageW=.7;return}if((frageW-=dt)>0)return;const id=FRAGEN.shift(),st=Q(id);if(!st||st==99||S.auf.folge=='g:'+id)return;
 rede([['','Neue Geschichte: '+GESCH[id].n+'. '+text_(GESCH[id].t[st])+'.']],{wahl:[['Jetzt verfolgen',()=>{S.auf.folge='g:'+id;zielQ=null;sichern()}],['Später',()=>{if(!S.leb.fl.spaeterT){S.leb.fl.spaeterT=1;sag('Du findest sie im Menü unter „Aufträge“.',4)}}]]})}

/* ---------- Träume ---------- */
GESCH.traum={n:'Etwas wartet im Schlaf',geb:'Dorf',t:{1:'Schlaf im Baumhaus. Du bist müde'},z:{1:()=>[760,4400]},tipp:'Dein Baumhaus steht im Westen des Dorfs. Geh hinein und schlaf bis zum Morgen.'};
function traumSchritt(){const F=S.leb.fl;if(Q('traum')==1&&!traumDa()){S.leb.q.traum=0;if(S.auf.folge=='g:traum')S.auf.folge=F.folgeVor||0;F.folgeVor=0;zielQ=null;sichern();return}
 if(offen||kettenAktiv()||!traumDa()||F.muede>S.leb.traum||!inDorf(H.x,H.y)||S.leb.fest==1||S.leb.fest==2&&S.leb.festBis-S.spiel>660||BEL||FRAGEN.length||Q('kind')==1||Q('kind')==2)return;
 F.muede=S.leb.traum+1;rede([['eichel',['Du siehst müde aus. Bäume sehen sonst nie müde aus.','Deine Augen gehen schon wieder von allein zu.','Du hast im Stehen geschlafen. Ich habe dich angestupst. Zweimal.','Opa sagt, wer so gähnt, auf den wartet jemand.'][S.leb.traum]||'Du siehst müde aus.'],['eichel','Geh schlafen. Dein Baumhaus ist warm. Ich passe so lange auf.']],{ende:()=>{F.folgeVor=S.auf.folge;S.leb.q.traum=1;S.auf.folge='g:traum';zielQ=null;sichern()}})}

/* ---------- Fragezeichen auf der Karte ---------- */
const RAETSEL={frosch:[()=>RORTE.frosch,()=>S.leb.fl.fdorf],mumie:[()=>WORTE.mumie,()=>Q('eskorte')],glucks:[()=>RORTE.glucks,()=>Q('glucks')],sandra:[()=>RORTE.sandra,()=>Q('sandra')],eis:[()=>XORTE[2].eis,()=>S.leb.fl.eis]};
const raetselOrte=()=>(S.leb.fl.frage||[]).filter(k=>RAETSEL[k]&&RAETSEL[k][0]()&&!RAETSEL[k][1]()).map(k=>RAETSEL[k][0]());
let raetselT=0;function raetselSchritt(dt){if((raetselT-=dt)>0||offen)return;raetselT=.8;const F=S.leb.fl;for(const k in RAETSEL){const[o,f]=RAETSEL[k],p=o();if(!p||f()||(F.frage||[]).includes(k)||!offenG(gebiet(...p))||hyp(p[0]-H.x,p[1]-H.y)>1050)continue;(F.frage=F.frage||[]).push(k);sag('Abseits des Weges ist etwas. Auf deiner Karte steht jetzt ein Fragezeichen.',5);sichern();return}}

GESCH.haus={n:'Die vier verlassenen Häuser',geb:'Flüsterwald',t:{1:()=>'Finde die verlassenen Häuser im Flüsterwald ('+(S.leb.fl.haus||[]).length+' von 4)'},z:{1:()=>naechstes(LORT.haus.filter((p,i)=>!(S.leb.fl.haus||[]).includes(i)))},tipp:'In allen vier Häusern ist in derselben Nacht etwas geschehen.'};
// Alte Spielstände auf den neuen Stand bringen
function fadenLaden(){const F=S.leb.fl;NZIEL.id='';NZIEL.nah=0;NZIEL.weg={};FRAGEN.length=0;if(S.leb.q.ei==4)S.leb.q.ei=3;if(S.leb.q.belag==2)S.leb.q.belag=1;const n=(F.haus||[]).length;if(n&&!Q('haus'))S.leb.q.haus=n>3?99:1;if((F.lied||[]).length>2&&Q('lied')<2)S.leb.q.lied=2;if(!Array.isArray(S.sd))S.sd=[0,0,0,0,0];for(const p in S.wachs)S.wachs[p]=0;wachsen();if(S.dst[0]&&!F.reihe){F.reihe={};for(const z of[1,2,3,4])if(S.gebiet>z&&S.tp[z])F.reihe[z]=reiheNr(z)+1}if(F.kn===undefined)F.kn=F.ks=S.intro&&S.spiel>30?kettenNr():0;fadenAufraeumen()}
function fadenSchritt(dt){if(Z!='welt'||!laeuft)return;kettenSchritt();reiheSchritt();traumSchritt();frageSchritt(dt);raetselSchritt(dt)}
