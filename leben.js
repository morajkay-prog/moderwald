'use strict';
/* Gespräche, Startszene und Tutorial. S.leb hält alles, was dazu gespeichert wird. */
const WER={eichel:['Eichelkind','eichel'],gaertner:['Wurzelgärtner','gaertner'],schmied:['Käferschmied','schmied'],haendler:['Pilzhändler','haendler'],held:['','held1']};
// zeilen: [wer, Text, optional Klasse für den Hintergrund]. ende läuft nach dem Schließen, wahl = [[Text, Funktion], …]
function rede(zeilen,o={}){const q={zeilen,i:0,...o};if(offen)danach.push(['rede',q]);else panel('rede',q)}
let redeT=0;
function redeFenster(b,q){clearInterval(redeT);const[w,t,art]=q.zeilen[q.i],[n,s]=WER[w]||['',''],letzte=q.i==q.zeilen.length-1,P=$('panel');P.className='unten'+(q.dunkel&&art!='hell'?' dunkel':'')+(art=='blinzel'?' blinzel':'');b.className='rede';
 const bildK=el('div','kopfb');if(s)bildK.append(ico(s,84));const tx=el('div','text');if(n)tx.append(el('b','',n));const sp=el('p','');tx.append(sp);b.append(bildK,tx);if(!s)b.classList.add('ohne');
 let k=ruhig?t.length:0;const voll=()=>{clearInterval(redeT);k=t.length;sp.textContent=t;fuss.classList.add('da')},fuss=el('div','fuss');sp.textContent=t.slice(0,k);
 const weiter=()=>{if(offen!='rede')return;if(k<t.length)return voll();if(!letzte){q.i++;return panel('rede',q)}if(q.wahl)return;fertig()},fertig=f=>{clearInterval(redeT);zu();if(f)f();if(q.ende)q.ende()};
 if(letzte&&q.wahl)fuss.append(...q.wahl.map(([l,f])=>knopf(l,()=>fertig(f))));else{const w=knopf('',weiter);w.className='weiter';w.setAttribute('aria-label','Weiter');w.append(sym('zu',2));w.replaceChildren(el('span','','Weiter'));fuss.append(w);if(q.zeilen.length>3&&!letzte)fuss.append(Object.assign(knopf('Überspringen',()=>{if(q.wahl){q.i=q.zeilen.length-1;panel('rede',q)}else fertig()}),{className:'leise'}))}
 b.append(fuss);b.onclick=e=>{if(!e.target.closest('button'))weiter()};b._weiter=weiter;
 if(k<t.length){let n=0;redeT=setInterval(()=>{if(offen!='rede')return clearInterval(redeT);k=Math.min(t.length,k+2);sp.textContent=t.slice(0,k);if(++n%3==0&&w)piep(w=='eichel'?520:w=='held'?0:210,.03,'triangle',.02);if(k>=t.length)voll()},32)}else voll()}

/* ---------- Die ersten Minuten ---------- */
const ERWACHEN=[['','Es ist dunkel. Irgendwo tropft Wasser auf Holz.'],['','Seit sehr langer Zeit hast du nichts gespürt. Jetzt stupst dich jemand mit einem Stock.'],['eichel','Opa! Der Baum hat geblinzelt!','blinzel'],['gaertner','Bäume blinzeln nicht.'],['held','…','blinzel'],['eichel','Er hat es schon wieder gemacht!','hell'],['gaertner','Hm. Dann gieß ihn lieber. Und geh drei Schritte zurück.','hell'],['gaertner','Dreißig Winter stand er still. Ausgerechnet jetzt, wo der Nebel näher kommt.','hell']];
function erwachen(nochmal){H.dx=0;H.dy=1;rede(ERWACHEN.map(z=>z.slice()),{dunkel:1,ende:()=>{if(nochmal)return sag('Das war der Anfang deiner Geschichte.');H.wurz=1.1;S.leb.tut=0;tutZeigen()}})}
// Tutorial: jeder Schritt wartet, bis man ihn wirklich gemacht hat
const mitTasten=()=>!matchMedia('(any-pointer:coarse)').matches;
const TUT=[
 {k:'laufen',el:'joy',t:()=>H.wurz>0?(mitTasten()?'Zieh deine Wurzeln aus der Erde: Halte W, A, S oder D.':'Zieh deine Wurzeln aus der Erde: Beweg den Kreis links.'):(mitTasten()?'Lauf ein Stück mit W, A, S, D.':'Lauf ein Stück mit dem Kreis links.'),n:1.6},
 {k:'schlag',el:'atk',t:()=>mitTasten()?'Schlag dreimal zu: Leertaste. Der dritte Hieb ist der stärkste.':'Schlag dreimal zu. Der dritte Hieb ist der stärkste.',n:3},
 {k:'dreh',el:'atk',t:()=>mitTasten()?'Halte die Leertaste gedrückt und lass los: Drehschlag.':'Halte denselben Knopf und lass los: Drehschlag.',n:1},
 {k:'rolle',el:'roll',t:()=>mitTasten()?'Weich mit Umschalt aus. Zwei Rollen lädst du immer wieder auf.':'Weich aus. Die Punkte zeigen, wie viele Rollen geladen sind.',n:1},
 {k:'nutzen',el:'use',t:()=>mitTasten()?'Geh zum Eichelkind und drück E.':'Geh zum Eichelkind und tippe auf den Knopf mit der Sprechblase.',n:1,wo:()=>Z=='welt'&&inDorf(H.x,H.y)},
 {k:'ziel',el:'quest',t:()=>'Der gelbe Pfeil führt dich zum Ziel. Tippe oben auf das Ziel, wenn du einen Tipp brauchst.',n:1}];
function tutZeigen(){const d=$('tut'),i=S.leb.tut;document.querySelectorAll('.tutan').forEach(e=>e.classList.remove('tutan'));if(i>=TUT.length||i<0||!laeuft){d.hidden=true;return}const q=TUT[i];if(q.wo&&!q.wo()){S.leb.tut++;return tutZeigen()}d.hidden=false;d.replaceChildren(el('span','',q.t()),Object.assign(knopf('Tutorial beenden',()=>{S.leb.tut=99;tutZeigen();sichern()}),{className:'leise'}));$(q.el).classList.add('tutan')}
let tutN=0;
function tut(k,n=1){if(!S.leb||S.leb.tut>=TUT.length)return;const q=TUT[S.leb.tut];if(!q||q.k!=k)return;tutN+=n;if(tutN<q.n)return;tutN=0;S.leb.tut++;piep(784,.15,'triangle',.07,200);tutZeigen();if(S.leb.tut>=TUT.length){S.leb.tut=99;sag('Gut gemacht! Mehr brauchst du nicht zu wissen.');sichern()}}
function tutNeu(){S.leb.tut=0;tutN=0;zu();tutZeigen()}
// Wird in jedem Schritt aufgerufen
function lebSchritt(dt,m){if(m&&(m.x||m.y)){if(H.wurz>0){H.wurz-=dt;if(rnd()<dt*30)staub(H.x+rnd(-20,20),H.y);wackel=Math.max(wackel,.12);if(H.wurz<=0){H.wurz=0;S.leb.wach=1;T.pflanze();for(let i=0;i<20;i++)fx.push({a:'teil',x:H.x,y:H.y,vx:rnd(-190,190),vy:rnd(-260,-60),t:0,d:.6,c:['#4a3420','#6a5238','#3a2a1c'][i%3]});sag('Du bist frei.',2.5);tutN=0;tutZeigen()}}else tut('laufen',dt)}}
// Tipp zum aktuellen Ziel, wenn man oben darauf tippt
function zielTipp(){tut('ziel');if(DG)return sag('Tipp: '+dgTipp(),7);const q=ziel0(),t=q.t||'';sag('Tipp: '+(q.tipp?q.tipp:/Setzling zurück/.test(t)?'Dein Setzling steht dort, wo du gefallen bist. Lauf hin, und du bekommst alles zurück.':/erste Pflanze/.test(t)?'Sie wächst vor dem Tor im Osten. Lauf einfach darüber und nimm sie auf.':/Teleporter/.test(t)?'Der Teleporter wird bewacht. Mit der Schmiede und deinem Fähigkeitenbaum wirst du kräftiger.':/Werde stark/.test(t)?'Jedes geräumte Camp gibt viel Erfahrung. Kleine Camps haben fünf Gegner, große haben einen Anführer.':/Dungeon/.test(t)?'Füll vorher am Brunnen deine Flasche und verteile freie Punkte im Fähigkeitenbaum.':/Belohnung/.test(t)?'Das Schwarze Brett steht im Dorf neben dem Teleporter.':'Folge dem gelben Pfeil. Auf der Karte siehst du alle Orte.'),7)}
