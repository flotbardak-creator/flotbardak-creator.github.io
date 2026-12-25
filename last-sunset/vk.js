// Слой ВКонтакте: язык, сохранение между устройствами, реклама, звук при сворачивании, «Поделиться», поддержка
const PF=window.PF={id:'vk',age:16},B=window.vkBridge,Q=new URLSearchParams(location.search);
const SUPPORT='https://vk.me/club244548316'; // страница или сообщество для вопросов игроков
const ask=(m,p={},ms=4000)=>Promise.race([B.send(m,p),new Promise((_,n)=>setTimeout(n,ms,new Error(m+': нет ответа')))]);
document.documentElement.classList.add('vk');if(/mobile/.test(Q.get('vk_platform')||''))document.documentElement.classList.add('vkm');
const l=(Q.get('vk_language')||'ru').slice(0,2);PF.lang=['en','de','es','zh'].includes(l)?l:'ru';
if(B){
 B.subscribe(({detail:{type:t,data:d}})=>{if(t=='VKWebAppViewHide')PF.hush?.(true);if(t=='VKWebAppViewRestore')PF.hush?.(false);
  if(t=='VKWebAppUpdateConfig'&&d?.insets)for(const k of['top','bottom'])document.documentElement.style.setProperty('--'+k,(d.insets[k]||0)+'px')});
 const init=ask('VKWebAppInit').catch(e=>console.warn(e));
 // Партия и победы: в облаке ВКонтакте лежит то же, что в памяти телефона. Берём более свежее
 const KEY='zakat1',KS=['side','lv','hn','wc','over','who','tu','ts'];let cloud=false,tm=0,last='';
 const pack=c=>{const o={};for(const k of KS)o[k]=c[k];o.wins=c.wins;o.m=(c.moves||[]).map(x=>x.toString(36)).join('.');let s=JSON.stringify(o);if(s.length>4000){delete o.m;s=JSON.stringify(o)}return s};
 const got=await ask('VKWebAppStorageGet',{keys:[KEY]},3500).catch(e=>(console.warn(e),null));
 if(got){cloud=true;try{const v=got.keys?.find(k=>k.key==KEY)?.value;if(v){const o=JSON.parse(v);let c={};try{c=JSON.parse(localStorage.getItem('zakat'))||{}}catch{}
  const w={...c.wins};for(const k in o.wins)w[k]=Math.max(w[k]||0,o.wins[k]);if((o.ts||0)>(c.ts||0)){for(const k of KS)if(o[k]!==undefined)c[k]=o[k];if(o.m!==undefined)c.moves=o.m?o.m.split('.').map(x=>parseInt(x,36)):[]}c.wins=w;PF.saved=c;try{localStorage.setItem('zakat',JSON.stringify(c))}catch{}}}catch(e){console.warn(e)}}
 const push=()=>{clearTimeout(tm);tm=0;const s=PF.now;if(cloud&&s&&s!=last){last=s;B.send('VKWebAppStorageSet',{key:KEY,value:s}).catch(e=>{last='';console.warn(e)})}};
 PF.sync=c=>{PF.now=pack(c);tm||=setTimeout(push,1500)};addEventListener('visibilitychange',()=>document.hidden&&push());
 // Реклама: за подсказку по нажатию игрока, между партиями не чаще раза в две минуты
 let adT=performance.now();const ad=async f=>{PF.hush?.(true);try{return(await B.send('VKWebAppShowNativeAds',{ad_format:f})).result}finally{adT=performance.now();PF.hush?.(false)}};
 const pre=()=>{for(const f of['reward','interstitial'])B.send('VKWebAppCheckNativeAds',{ad_format:f}).catch(()=>{})};
 PF.inter=async()=>{if(performance.now()-adT<12e4)return;try{await ad('interstitial')}catch(e){console.warn(e)}};
 // игрок закрыл ролик сам: подсказки нет. Ролика не нашлось: подсказка бесплатно
 window.ADS={reward:async()=>{try{return!!await ad('reward')}catch(e){console.warn(e);return e?.error_data?.error_code!=4}}};
 PF.ready=()=>setTimeout(pre,8000);
 const id=Q.get('vk_app_id');if(id)PF.share=()=>B.send('VKWebAppShare',{link:'https://vk.com/app'+id}).catch(()=>{});
 init.then(()=>{if(document.documentElement.classList.contains('vkm')){B.send('VKWebAppSetSwipeSettings',{history:false}).catch(()=>{});B.send('VKWebAppSetViewSettings',{status_bar_style:'light',action_bar_color:'#2a1016'}).catch(()=>{})}});
}
if(SUPPORT)PF.support=()=>window.open(SUPPORT,'_blank');
await import('./game.js');
