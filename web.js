'use strict';
/* Nur in der Web-App: legt das Spiel für offline ab, zeigt den Weg auf den Home-Bildschirm */
(()=>{const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1,fest=navigator.standalone===true||matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches;
 const z=document.createElement('div');z.id='webinfo';z.hidden=true;document.getElementById('stage').append(z);let laden='';
 const text=()=>{const h=!fest&&ios?'Aufs iPhone holen: in Safari auf „Teilen“ tippen, dann „Zum Home-Bildschirm“. Spiel danach immer über das Symbol. Nur dort bleibt dein Spielstand sicher.':'';z.replaceChildren(...[h,laden].filter(Boolean).map(t=>{const p=document.createElement('p');p.textContent=t;return p}))};
 setInterval(()=>{const b=document.getElementById('box');z.hidden=!(z.childNodes.length&&b&&b.classList.contains('titel')&&(b.classList.contains('s0')||b.classList.contains('s1')&&false))},300);
 if('serviceWorker'in navigator){laden='Wird für offline gespeichert …';text();navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{laden='Läuft jetzt auch ohne Internet.';text()}).catch(()=>{laden='';text()})}else text();
 if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})})();
