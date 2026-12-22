/* Хамгийн эхэнд (зурагдахаас өмнө) ажиллах жижиг скрипт.
   1) Нэвтэрсэн эсэх, хэлийг мэдэж эхний кадрыг шууд зөв зурна → "Нэвтрэх" товч гялс харагдахгүй.
   2) Хуудсанд хэрэгтэй өгөгдлийн хүсэлтийг үлдсэн JS татагдахтай ЗЭРЭГ илгээнэ (window.EF → core.js early()). Юу ч ХАДГАЛАХГҮЙ. */
(function(){
 var h=document.documentElement,me=document.currentScript,L={},t=null,l='',P=me.getAttribute('data-pg'),K=me.getAttribute('data-k');
 try{L=localStorage;t=JSON.parse(L['sb-zyrpzoqdoorekspavocs-auth-token']||'null')}catch(x){}
 h.classList.add('js');
 if((t&&t.user)||/access_token=|[?&]code=/.test(location.hash+location.search))h.classList.add('in');
 try{l=(/[?&]lang=(mn|en|ru)\b/.exec(location.search)||[])[1]||L.lang;if(l=='en'||l=='ru')h.classList.add('l10n')}catch(x){}
 /* Фонтыг CSS уншигдахыг хүлээхгүй авч эхэлнэ → үсгийн хэлбэр дараа нь солигдохгүй */
 var pr=P=='profile',F=['bricolage-grotesque-latin-400','bricolage-grotesque-latin-700','bricolage-grotesque-latin-800'];
 if(!pr)F.push('playfair-display-latin-700');
 if(l!='en'){F.push('manrope-cyrillic-700','manrope-cyrillic-800');if(!pr)F.push('playfair-cyrillic-700');if(l!='ru'){F.push('manrope-cyrillic-ext-400','manrope-cyrillic-ext-700');if(!pr)F.push('playfair-cyrillic-ext-700')}}
 F.forEach(function(n){var k=document.createElement('link');k.rel='preload';k.as='font';k.type='font/woff2';k.crossOrigin='anonymous';k.href='/fonts/'+n+'-normal.woff2';document.head.appendChild(k)});
 /* Эрт хүсэлт: токен нь дуусах дөхсөн бол алгасна (supabase-js өөрөө шинэчилнэ) */
 if(window.top!==window.self||!K||!window.fetch)return;
 var live=t&&t.user&&t.access_token&&t.expires_at*1e3>Date.now()+6e4,E=window.EF={};
 var go=function(k,p,b){var o={headers:{apikey:K,Authorization:'Bearer '+(live?t.access_token:K)}};if(b){o.method='POST';o.headers['Content-Type']='application/json';o.body=JSON.stringify(b)}
  E[k]=fetch('https://zyrpzoqdoorekspavocs.supabase.co/rest/v1/'+p,o).then(function(r){if(!r.ok)throw Error(k+' '+r.status);return r.json()});E[k].catch(function(){})};
 if(live&&/^[0-9a-f-]{36}$/i.test(t.user.id))go('me','profiles?select=*&id=eq.'+t.user.id);
 if(t&&!live)return;
 if(pr){try{var n=decodeURIComponent(location.pathname).slice(1).toLowerCase().replace(/\/$/,'');if(/^[a-z0-9_]{2,20}$/.test(n)&&n!='a')go('pf_'+n,'profiles?select=*&username=eq.'+n)}catch(x){}}
 else if(P=='board')go('week50','rpc/top_week',{p_limit:50});
 else if(P=='tutorial')go('tut','site_content?select=body&k=eq.tutorial');
 else if(P=='letters'&&live){go('nyin','rpc/ny_inbox',{});go('nyout','rpc/ny_sent',{})}
})();
