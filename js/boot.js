/* Start */
'use strict';
(async function(){
 const a=document.getElementById('app'); 
 try{
  S=await Store.load(); Store.S=S;
  window.addEventListener('beforeunload',()=>{ if(Store.dirty) Store.save(); });
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden'&&Store.dirty) Store.save(); });
  window.addEventListener('pagehide',()=>{ if(Store.dirty) Store.save(); });
  Store.listeners.push(s=>{ if(s==='error') toast('⚠️ Speichern ist fehlgeschlagen. Bitte sichere deinen Beitrag über „Sichern“.',6000); });
  if(!DB.ok) setTimeout(()=>toast('Hinweis: Dein Browser erlaubt kein dauerhaftes Speichern (privates Surfen?). Bitte oft „Sichern“ benutzen.',7000),800);
  if('serviceWorker' in navigator&&/^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(()=>{});
  if(!location.hash) location.hash='#/';
  route();
 }catch(e){ console.error(e); a.innerHTML=''; a.appendChild(h('div',{style:'padding:30px;max-width:600px;margin:auto'},h('h1',null,'Hoppla!'),h('p',null,'Die Werkstatt konnte nicht gestartet werden: '+e.message),h('button',{class:'btn primary',onclick:()=>location.reload()},'Neu laden'))); }
})();
