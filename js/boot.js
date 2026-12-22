/* Хамгийн эхэнд (зурагдахаас өмнө) ажиллах жижиг скрипт: нэвтэрсэн эсэх, хэл, дахин ачаалалт (refresh)-ыг мэдэж
   эхний кадрыг шууд зөв зурна → "Нэвтрэх" товч гялс харагдах, анивчихаас сэргийлнэ. Профайлын өгөгдлийг JS татагдахтай ЗЭРЭГ авч эхэлнэ. */
(function(){
 var h=document.documentElement,me=document.currentScript,L=null,S=null,t=null;
 try{L=localStorage;S=sessionStorage}catch(x){}
 h.classList.add('js');
 try{t=JSON.parse(L['sb-zyrpzoqdoorekspavocs-auth-token']||'null')}catch(x){}
 var q=location.hash+location.search;
 if((t&&t.user)||/access_token=|[?&]code=/.test(q))h.classList.add('in');
 try{var l=(/[?&]lang=(mn|en|ru)\b/.exec(location.search)||[])[1]||L.lang;if(l=='en'||l=='ru')h.classList.add('l10n')}catch(x){}
 /* Энэ таб дээр аль хэдийн үзсэн хуудас бол орох хөдөлгөөнийг давтахгүй */
 try{var k='seen:'+location.pathname;if(S[k])h.classList.add('still');S[k]=1}catch(x){}
 /* Фонт аль хэдийн кэшид бий (өмнө нь орж байсан) бол CSS-ээс өмнө авч эхэлнэ → үсгийн хэлбэр дараа нь солигдохгүй */
 try{if(L.fnt){var pf=me.hasAttribute('data-prof'),en=l=='en',F=['bricolage-grotesque-latin-400','bricolage-grotesque-latin-700','bricolage-grotesque-latin-800'];if(!pf)F.push('playfair-display-latin-700');if(!en){F.push('manrope-cyrillic-700','manrope-cyrillic-800');if(!pf)F.push('playfair-cyrillic-700');if(l!='ru'){F.push('manrope-cyrillic-ext-400','manrope-cyrillic-ext-700');if(!pf)F.push('playfair-cyrillic-ext-700')}}
  F.forEach(function(n){var k=document.createElement('link');k.rel='preload';k.as='font';k.type='font/woff2';k.crossOrigin='anonymous';k.href='/fonts/'+n+'-normal.woff2';document.head.appendChild(k)})}
  else addEventListener('load',function(){L.fnt=1})}catch(x){}
 if(me&&me.hasAttribute('data-prof')&&window.top===window.self)try{
  var n=decodeURIComponent(location.pathname).slice(1).toLowerCase().replace(/\/$/,'');
  /* Энэ табд үзсэн профайлын дэвсгэр өнгийг эхний кадраас тавина */
  try{var c=JSON.parse(S['pf_'+n]||'null'),d=c&&c.p&&c.p.theme;if(d&&d.set&&/^#[0-9a-f]{6}$/i.test(d.bgc))h.style.setProperty('--bg0',d.bgc)}catch(x){}
  var live=t&&t.access_token&&t.expires_at*1e3>Date.now()+6e4;
  if(/^[a-z0-9_]{2,20}$/.test(n)&&(!t||live)){
   var U='https://zyrpzoqdoorekspavocs.supabase.co',K=me.getAttribute('data-prof');
   window.PF={n:n,p:fetch(U+'/rest/v1/profiles?select=*&username=eq.'+n,{headers:{apikey:K,Authorization:'Bearer '+(live?t.access_token:K)}}).then(function(r){if(!r.ok)throw Error('pf '+r.status);return r.json()})};
   window.PF.p.catch(function(){});
  }}catch(x){}
})();
