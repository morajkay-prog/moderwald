'use strict';
/* Nur in der Web-App: legt das Spiel für offline ab, zeigt den Weg auf den Home-Bildschirm */
(()=>{const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1,fest=navigator.standalone===true||matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches;
 const z=document.createElement('div');z.id='webinfo';z.hidden=true;document.getElementById('stage').append(z);let laden='';
 const text=()=>{const h=!fest&&ios?'Aufs iPhone holen: in Safari auf „Teilen“ tippen, dann „Zum Home-Bildschirm“. Spiel danach immer über das Symbol. Nur dort bleibt dein Spielstand sicher.':'';z.replaceChildren(...[h,laden].filter(Boolean).map(t=>{const p=document.createElement('p');p.textContent=t;return p}))};
 setInterval(()=>{const b=document.getElementById('box');z.hidden=!(z.childNodes.length&&b&&b.classList.contains('titel')&&(b.classList.contains('s0')||b.classList.contains('s1')&&false))},300);
 // Erst wenn das Titelbild steht, kommt der Rest im Hintergrund. So muss der Start nicht auf alle Dateien warten
 const bereit=()=>{laden='Läuft jetzt auch ohne Internet.';text()},spaeter=()=>{if(document.getElementById('load'))return setTimeout(spaeter,400);const sw=navigator.serviceWorker,neu=!!sw.controller;
  sw.addEventListener('message',e=>{if(e.data&&e.data.anteil!==undefined){laden=e.data.anteil<1?(neu?'Neue Fassung lädt: ':'Wird für offline gespeichert: ')+Math.floor(e.data.anteil*100)+' %. Du kannst schon spielen.':neu?'Neue Fassung ist da. Sie startet beim nächsten Öffnen.':'Läuft jetzt auch ohne Internet.';text()}});
  if(!neu){laden='Wird für offline gespeichert …';text()}sw.register('sw.js').then(r=>{if(neu)r.update().catch(()=>{});return sw.ready}).then(()=>{if(!neu||!laden)bereit()}).catch(()=>{laden=neu?laden:'Offline speichern hat nicht geklappt. Beim nächsten Öffnen geht es weiter.';text()})};
 text();if('serviceWorker'in navigator)setTimeout(spaeter,600);
 if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})})();
