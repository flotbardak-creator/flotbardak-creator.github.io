// Установка на телефон, работа без связи, номер версии
const T={ru:['Установить на телефон','Сохраняю игру на телефон для работы без интернета…','Игра сохранена на телефоне, интернет больше не нужен','Версия'],en:['Install on phone','Saving the game for offline play…','The game is saved on this device and works offline','Version'],de:['Auf dem Handy installieren','Spiel wird für offline gespeichert…','Das Spiel ist gespeichert und läuft ohne Internet','Version'],es:['Instalar en el teléfono','Guardando el juego para jugar sin internet…','El juego está guardado y funciona sin internet','Versión'],zh:['安装到手机','正在保存游戏以便离线使用…','游戏已保存，可离线使用','版本']};
const st=document.getElementById('off'),bt=document.getElementById('inst');let s=0,ask=null;
const draw=()=>{const t=T[document.documentElement.lang]||T.ru;st.textContent=(s?t[s]+'. ':'')+t[3]+' 0.9.26';bt.textContent=t[0];bt.hidden=!ask};
new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});draw();
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;draw()});addEventListener('appinstalled',()=>{ask=null;draw()});
bt.onclick=async()=>{const a=ask;ask=null;draw();a?.prompt()};
if('serviceWorker'in navigator){const had=!!navigator.serviceWorker.controller;let ready=null,re=false;
  // новая версия включается только на первом экране, чтобы не прервать партию
  const swap=()=>{if(ready&&window.atMenu)ready.postMessage('go')};setInterval(swap,1500);
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!re){re=true;location.reload()}});
  const reg=async()=>{try{if(!had){s=1;draw()}const r=await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});const see=w=>{if(!w)return;const f=()=>{if(w.state=='installed'){if(had)ready=w}if(w.state=='activated'){s=2;draw()}if(w.state=='redundant'&&!r.active){s=0;draw()}};w.addEventListener('statechange',f);f()};see(r.installing);if(r.waiting&&had)ready=r.waiting;if(r.active){s=2;draw()}r.addEventListener('updatefound',()=>see(r.installing));if(r.active)r.update().catch(()=>{});let last=Date.now();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>6e5){last=Date.now();r.update().catch(()=>{})}});navigator.storage?.persist?.()}catch(e){s=0;draw();console.warn(e)}};
  if(had){s=2;draw();reg()}else addEventListener('game-loaded',reg,{once:true})}
