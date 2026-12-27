'use strict';
/* Der rote Faden: Hauptziel mit Grund, eine Pflichtszene je Gebiet, neue Geschichten fragen erst nach,
   Hinweis auf die Träume, Fragezeichen auf der Karte.
   Gespeichert in S.leb.fl: torschl (Schlüssel zum Urbaum), pflicht (Gebiet, dessen Szene sofort Ziel ist), muede (angesagte Träume), frage (gesehene Orte) */
const PFLICHT={
 1:{id:'lied',da:()=>POI.filter(p=>p.t=='stein'&&p.z==1).length>2,fertig:()=>Q('lied')>1||(S.leb.fl.lied||[]).length>2,
  ziel:()=>{const p=liedNah();return{t:'Im Dschungel singt jemand. Folge der Stimme ('+(S.leb.fl.lied||[]).length+' von 3 Strophen)',x:p.x,y:p.y+40,tipp:'An den Erinnerungssteinen im Dschungel hört man sie am deutlichsten. Zuerst müssen alle Gegner in der Nähe besiegt sein.'}},kurz:'Der Stimme folgen',
  zu:'Der Tempel summt. Sobald du die Hand an das Tor legst, werden deine Wurzeln schwer. Du musst erst wissen, was sie da singt. Folge der Stimme zu den Erinnerungssteinen im Dschungel.'},
 2:{id:'kind',da:()=>MORTE.kind&&MORTE.spur.some(Boolean),fertig:()=>Q('kind')==99,
  ziel:()=>Q('kind')?storyZiel('kind'):{t:'Im Dorf ist es still geworden. Sieh nach dem Eichelkind',x:1000,y:4560,tipp:'Nimm den Teleporter ins Dorf.'},kurz:'Das Eichelkind suchen',
  zu:'Neben dem Tor liegt eine Eichel im Schlamm. Sie ist noch ganz sauber. Sieh erst im Dorf nach dem Eichelkind.'},
 3:{id:'eskorte',da:()=>WORTE.mumie&&WORTE.grab,fertig:()=>Q('eskorte')==99,
  ziel:()=>Q('eskorte')?storyZiel('eskorte'):{t:'Jemand irrt allein durch die Wüste. Finde die Gestalt in Verbänden',x:WORTE.mumie[0],y:WORTE.mumie[1],tipp:'Sie kämpft nicht. Sprich sie einfach an.'},kurz:'Der Gestalt in der Wüste helfen',
  zu:'Über dem Tor stehen Zeichen, die du nicht lesen kannst. Im Sand davor liegt ein Stück Verband. Wer es verloren hat, kennt den Weg hinein. Such die Gestalt, die allein durch die Wüste irrt.'}};
const drinWar=z=>String(S.vor||'').startsWith(z+'_')||S.dgs&&S.dgs.k&&String(S.dgs.k).startsWith(z+'_');
const pflichtOffen=z=>{const p=PFLICHT[z];return!!p&&!S.dst[z]&&!drinWar(z)&&!!p.da()&&!p.fertig()};
const pflichtJetzt=z=>pflichtOffen(z)&&S.gebiet>z&&!!S.tp[z]&&(S.lv>=GEB[z].lv+3||!!Q(PFLICHT[z].id)||S.leb.fl.pflicht==z);
const schluesselFehlt=()=>S.gebiet>4&&!S.dst[4]&&!S.leb.fl.torschl&&!drinWar(4);
// Warum ein Dungeon noch zu ist, oder nichts
function torSperre(z){if(z==4)return schluesselFehlt()?'Die Ketten am Tor haben keine Naht. Nur einer im Dorf kann so etwas schmieden. Geh zum Käferschmied, er hat den Schlüssel.':'';return pflichtOffen(z)?PFLICHT[z].zu:''}
function sperreFenster(z,b,kopf,P){const t=torSperre(z);if(!t)return false;kopf(GEB[z].dn);P(t);b.append(reihe(knopf('Zeig mir den Weg',()=>{S.leb.fl.pflicht=z;S.auf.folge=0;zielQ=null;zu()}),knopf('Später',()=>zu())));return true}

const GRUND=['Der Bischof ruft jede Nacht die Toten','Die Königin singt noch','Der Krötenkönig hält den Nebel fest','Unter dem Sand liegt das letzte Licht'],FUER=['ihn','sie','ihn','das Grab'],KURZ_=['den Bischof','die Königin','den Krötenkönig','das Wüstengrab'];
function hauptZiel(){const z=Math.min(S.gebiet,5)-1,q=GEB[z];
 if(!z&&kettenAktiv())return kettenZiel();
 if(S.dst[4]&&!S.leb.fl.ende)return{t:'Dein Bruder ist noch nicht frei. Geh zurück in den Urbaum',k:'Zurück in den Urbaum',x:GEB[4].dg[0],y:GEB[4].dg[1]};
 {const e=eisZiel();if(e)return{...e,k:'Das Tor im Eis'}}
 if(S.dst[4])return{t:'Das Licht ist zurück. Erkunde weiter oder wage höhere Stufen',k:''};
 if(z==4&&schluesselFehlt()){const n=leut('schmied');return{t:'Der Käferschmied hat den Schlüssel zum Urbaum. Hol ihn im Dorf',k:'Schlüssel beim Käferschmied holen',x:n?n.x:1000,y:n?n.y:4500,tipp:'Nimm den Teleporter ins Dorf und geh zur Schmiede.'}}
 if(!S.tp[z])return{t:'Finde und wecke den Teleporter: '+q.n,k:'Teleporter wecken: '+q.n,x:q.tp[0],y:q.tp[1]};
 if(pflichtJetzt(z)){const p=PFLICHT[z];return{...p.ziel(),k:p.kurz}}
 if(S.lv<q.lv+6&&z<4){let b=null,m=1e9;for(const p of poi('lager',z)){const l=S.lg[p.id];if(l&&l.auf)continue;const d=hyp(p.x-H.x,p.y-H.y)*(p.gross&&S.lv<q.lv+4?2.5:1)*(l?.3:1);if(d<m){m=d;b=p}}return{t:GRUND[z]+'. Werde stark genug für '+FUER[z]+' (Level '+(q.lv+6)+')',k:'Stark werden für '+KURZ_[z],...(b?{x:b.x,y:b.y-40}:{})}}
 return{t:'Betritt den Dungeon: '+q.dn,k:q.dn+' betreten',x:q.dg[0],y:q.dg[1]+20}}
// Kleine Zeile unter einem Nebenziel
function hauptKlein(q){const z=S.gebiet-1;if(pflichtJetzt(z)&&S.auf.folge=='g:'+PFLICHT[z].id)return'';return Z!='welt'||S.graeber.length||!S.auf.folge||!q||q.k!==undefined?'':(hauptZiel().k||'')}

/* ---------- Neue Geschichten fragen erst nach ---------- */
const FRAGEN=[],DRANG={ei:1,eskorte:1,belag:2,dieb:4};
function neuVerfolgen(id,st,still,neu_){if(istPflicht(id)&&istKette(id)){S.auf.folge=0;return}if(!sichtbar(id)||leise(id)){if(neu_&&nebenFrei())sag('Neue Geschichte: '+GESCH[id].n+'. Du findest sie im Menü unter „Aufträge“.',4);return}if(still||DRANG[id]==st){S.auf.folge='g:'+id;if(neu_&&!still)sag('Neue Geschichte: '+GESCH[id].n,4);return}
 if(!neu_)return;const p=PFLICHT[S.gebiet-1];if(p&&p.id==id&&pflichtOffen(S.gebiet-1)){sag('Neue Geschichte: '+GESCH[id].n,4);return}FRAGEN.push(id)}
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
function fadenLaden(){const F=S.leb.fl;FRAGEN.length=0;if(S.leb.q.ei==4)S.leb.q.ei=3;if(S.leb.q.belag==2)S.leb.q.belag=1;const n=(F.haus||[]).length;if(n&&!Q('haus'))S.leb.q.haus=n>3?99:1;if((F.lied||[]).length>2&&Q('lied')<2)S.leb.q.lied=2;if(!Array.isArray(S.sd))S.sd=[0,0,0,0,0];for(const p in S.wachs)S.wachs[p]=0;wachsen();if(F.kn===undefined)F.kn=F.ks=S.intro&&S.spiel>30?kettenNr():0;fadenAufraeumen()}
function fadenSchritt(dt){if(Z!='welt'||!laeuft)return;kettenSchritt();traumSchritt();frageSchritt(dt);raetselSchritt(dt)}
