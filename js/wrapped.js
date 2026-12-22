/* biof Wrapped 2026 (/wrapped). Story маягаар жилийн тоогоо үзэж, зургаар хуваалцана.
   Дата хэмнэлт: нэг л жижиг хүсэлт (wrapped_me, ≤1 KB; _dev/v28.sql). Зураг, видео, дуу татахгүй: бүх дүрс CSS, хуваалцах зураг төхөөрөмж дээр зурагдана.
   v28.sql ажиллаагүй бол өөрийн унших эрхтэй хүснэгтээс тооцно. Юу ч хадгалахгүй (зөвхөн санах ойд). */
const wt=(mn,en,ru)=>LANG=='en'?en:LANG=='ru'?ru:mn;
const wrN=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,LANG=='ru'?'\u00a0':',');
/* Англи (1/олон), орос (1/2-4/5+) олон тооны хэлбэр */
const wrPl=(n,mn,e1,e2,r1,r2,r5)=>{const a=n%10,b=n%100;return wt(mn,n==1?e1:e2,a==1&&b!=11?r1:a>1&&a<5&&(b<12||b>14)?r2:r5)};
const wrDate=d=>LANG=='mn'?(d.getMonth()+1)+'-р сарын '+d.getDate():d.toLocaleDateString(LANG=='en'?'en-US':'ru-RU',{month:'long',day:'numeric'});
const wrHash=u=>{let h=5381;for(const c of String(u))h=((h<<5)+h+c.charCodeAt(0))>>>0;return h.toString(36)};
/* [дэвсгэр, бичиг] */
const WRC={gold:['#e8b23a','#15100a'],blue:['#2436ff','#ffffff'],fire:['#ff5b34','#160a05'],lime:['#c6f135','#0f1404'],violet:['#6a2be8','#ffffff'],pink:['#ffb3d6','#1d0a14'],ink:['#0c0c10','#f7efe0']};
const WRDEMO={demo:1,p:{username:'biof',display_name:'biof',bid:1,views:12480,likes:932,followers:418,created_at:'2026-11-23T04:00:00Z',links:[{icon:'instagram',label:'Instagram'},{icon:'youtube',label:'YouTube'},{icon:'discord',label:'Discord'}]},
 w:{v:[180,210,260,240,320,410,380,300,350,420,520,610,480,450,500,560,720,930,640,590,610,570,540,600].map((n,i)=>{const d=new Date(2026,10,28+i);return[String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),n]}),top:[['instagram','Instagram',386],['youtube','YouTube',241],['discord','Discord',118]],r:3,t:124,gf:24,gl:57,li:6,ls:9}};

async function wrData(){
 if(wrData.d&&wrData.id==me.id)return wrData.d;
 let w=null;const r=await sb.rpc('wrapped_me');if(!r.error)w=r.data;
 if(!w||!Array.isArray(w.v)){
  const from=new Date(Date.now()-34*864e5).toISOString().slice(0,10),cnt=()=>sb.from('profiles').select('id',{count:'exact',head:true}).not('username','is',null);
  const[a,b,c,d]=await Promise.all([sb.from('views_daily').select('day,n').eq('profile_id',me.id).gte('day',from).order('day'),sb.from('link_clicks').select('k,n').eq('profile_id',me.id).gte('day',from).order('n',{ascending:false}).limit(300),cnt().gt('views',me.views||0),cnt()]);
  if(a.error)throw a.error;
  const C={};(b.data||[]).forEach(x=>C[x.k]=(C[x.k]||0)+x.n);
  w={v:(a.data||[]).filter(x=>x.n>0).map(x=>[String(x.day).slice(5),x.n]),c:C,r:c.error||c.count==null?0:c.count+1,t:d.error?0:d.count||0};
 }
 const T=w.c||{};w.top=(me.links||[]).filter(l=>l.url&&!l.emb).map(l=>{const u=String(l.url).replace(/^http:/i,'https:');return[PL[l.icon]?l.icon:platFor(l.url),l.label||l.url,T[wrHash(u)]||T[wrHash(l.url)]||0]}).filter(x=>x[2]>0).sort((x,y)=>y[2]-x[2]).slice(0,3);
 wrData.id=me.id;return wrData.d=w;
}

/* Дүр: зөвхөн өөрийнх нь тооноос гарна */
function wrRole(p,w){
 const top=wrTop(w),V=p.views||0;
 if(V<10)return['spark',wt('Шинэ гараа','Fresh start','Новый старт'),wt('Аялал чинь дөнгөж эхэлж байна. Ирэх жил чинийх!','Your journey has just begun. Next year is yours!','Ваш путь только начался. Следующий год — ваш!')];
 if(top&&top<=10)return['trophy',wt('Од','Star','Звезда'),wt('Чиний хуудас biof-ийн хамгийн их үзэлттэй хуудсуудын нэг.','Your page is among the most viewed on biof.','Ваша страница — одна из самых просматриваемых на biof.')];
 if((p.likes||0)>=5&&p.likes/V>=.06)return['heart',wt('Зүрх булаагч','Heart stealer','Покоритель сердец'),wt('Хуудсыг чинь үзсэн хүмүүс like даралгүй өнгөрдөггүй.','People who see your page can’t help but like it.','Увидев вашу страницу, люди не могут не поставить лайк.')];
 if((w.gf||0)+(w.gl||0)+(w.ls||0)>=10)return['users',wt('Нийгмийн гол хүн','Social spark','Душа компании'),wt('Бусдыг дагаж, like дарж, захидал бичсэн. Чамаар biof дулаан.','You followed, liked and wrote to others. You keep biof warm.','Вы подписывались, ставили лайки и писали письма. С вами biof теплее.')];
 if((p.links||[]).filter(l=>l.url).length>=6)return['link',wt('Холбогч','Connector','Связной'),wt('Бүх хаягаа нэг дор цуглуулсан жинхэнэ холбогч.','You brought all your places together in one link.','Вы собрали все свои ссылки в одном месте.')];
 if(p.theme&&p.theme.set&&p.avatar_url)return['drop',wt('Загвар зохиогч','Designer','Дизайнер'),wt('Хуудсаа өөрийнхөө өнгөөр чимсэн хүн.','You made your page truly yours.','Вы оформили страницу по-своему.')];
 return['eye',wt('Судлаач','Explorer','Исследователь'),wt('Тайван ажиглаж, өөрийн замаар явдаг хүн.','You look around calmly and go your own way.','Вы спокойно наблюдаете и идёте своим путём.')];
}
const wrTop=w=>w.r>0&&w.t>=10?Math.max(1,Math.ceil(w.r/w.t*100)):0;
const wrBest=w=>w.v.length?w.v.reduce((a,b)=>b[1]>a[1]?b:a):null;
const wrDay=s=>{const[m,d]=s.split('-').map(Number);return new Date(2026,m-1,d)};
const wrAv=p=>p.username=='biof'&&p.bid==1&&!p.id?'<img class="av" src="/icon-192.png" alt="">':av(p);

/* Слайдууд: [өнгө, HTML]. Тоо байхгүй хэсгийг алгасна */
function wrSlides(p,w){
 const L=[],nm=e(p.display_name||p.username),V=p.views||0,cr=new Date(p.created_at),days=Math.max(1,Math.floor((Date.now()-cr)/864e5)+1),top=wrTop(w),best=wrBest(w),role=wrRole(p,w);
 const big=(n,pre='')=>`<b class="wrn" style="--l:${(pre+wrN(n)).length}">${pre}<span data-cnt="${n}">${wrN(n)}</span></b>`;
 const row=i=>`<div style="--i:${i}">${'<span>2026</span>'.repeat(6)}</div>`;
 L.push(['gold',`<div class="wrm wrq" aria-hidden="true">${[0,1,2,3,4,5,6].map(row).join('')}</div><div class="wrc wrend"><p class="wrk nm">${nm}</p><h2>${wt('2026 он чинь biof дээр ийм өнгөрлөө','This was your 2026 on biof','Вот каким был ваш 2026 на biof')}</h2></div>`]);
 if(p.bid&&!isNaN(cr))L.push(['blue',`<div class="wrm wrst" aria-hidden="true">${[0,1,2,3,4,5].map(i=>`<i style="--i:${i}"></i>`).join('')}</div><div class="wrc"><p>${wt('Чиний дугаар','Your number','Ваш номер')}</p>${big(p.bid,'#')}<h2>${days==1?wt('Чи өнөөдөр нэгдлээ','You joined today','Вы присоединились сегодня'):wt(`<span class="wrnb">${wrDate(cr)}-нд</span> нэгдээд ${wrN(days)} хоног болж байна`,`You joined on ${wrDate(cr)}, ${wrN(days)} days ago`,`Вы с нами с ${wrDate(cr)}, уже ${wrN(days)} ${wrPl(days,'','','','день','дня','дней')}`)}</h2></div>`]);
 if(V>0)L.push(['fire',`<div class="wrm wrr" aria-hidden="true">${[0,1,2,3].map(i=>`<i style="--i:${i}"></i>`).join('')}</div><div class="wrc"><p>${wt('Хуудсыг чинь','Your page was viewed','Вашу страницу посмотрели')}</p>${big(V)}<h2>${wrPl(V,'удаа үзжээ','time','times','раз','раза','раз')}</h2><p>${days>1&&V>=days?wt(`Өдөрт дунджаар ${wrN(V/days)} удаа.`,`About ${wrN(V/days)} a day.`,`Около ${wrN(V/days)} в день.`):''}</p>${top&&top<=50?`<span class="wrg">${wt(`Бүх хуудасны топ ${top}%`,`Top ${top}% of all pages`,`Топ ${top}% всех страниц`)}</span>`:''}</div>`]);
 if(best&&w.v.length>=3){const mx=best[1],n=w.v.length;L.push(['lime',`<div class="wrc"><p>${wt('Хамгийн их үзэлттэй өдөр','Your biggest day','Ваш лучший день')}</p><h2 class="wrd">${wrDate(wrDay(best[0]))}</h2><p>${wrN(best[1])} ${wrPl(best[1],'үзэлт','view','views','просмотр','просмотра','просмотров')}</p></div><div class="wrbars" role="img" aria-label="${wt('Өдрийн үзэлт','Views per day','Просмотры по дням')}">${w.v.map((x,i)=>`<i class="${x===best?'on':''}" style="--h:${Math.max(3,x[1]/mx*100)}%;--i:${i/n}"></i>`).join('')}</div><small class="wrf">${wt('Сүүлийн 35 хоногоос','From the last 35 days','За последние 35 дней')}</small>`])}
 if(w.top&&w.top.length){const mx=w.top[0][2];L.push(['violet',`<div class="wrc"><h2>${wt('Хүмүүс хамгийн их дарсан холбоос','The links people tapped most','Самые популярные ссылки')}</h2><ol class="wrl">${w.top.map((x,i)=>`<li style="--i:${i};--w:${Math.max(16,x[2]/mx*100)}%">${plat(x[0],44)}<div><b class="nm">${e(x[1])}</b><i></i></div><em>${wrN(x[2])}</em></li>`).join('')}</ol></div><small class="wrf">${wt('Сүүлийн 35 хоногоос','From the last 35 days','За последние 35 дней')}</small>`])}
 {const F=p.followers||0,K=p.likes||0,g=[[w.gf,wrPl(w.gf||0,'хүнийг дагасан','person you followed','people you followed','ваша подписка','ваши подписки','ваших подписок')],[w.gl,wrPl(w.gl||0,'хуудсанд like дарсан','page you liked','pages you liked','ваш лайк','ваших лайка','ваших лайков')],[w.li,wrPl(w.li||0,'захидал ирсэн','letter received','letters received','письмо получено','письма получено','писем получено')],[w.ls,wrPl(w.ls||0,'захидал бичсэн','letter written','letters written','письмо написано','письма написано','писем написано')]].filter(x=>x[0]>0);
  if(F||K||g.length)L.push(['pink',`<div class="wrm wro" aria-hidden="true"><i></i><i></i></div><div class="wrc"><h2>${wt('Чиний эргэн тойрны хүмүүс','The people around you','Люди вокруг вас')}</h2><div class="wr2">${[[F,wrPl(F,'дагагч','follower','followers','подписчик','подписчика','подписчиков')],[K,wrPl(K,'like','like','likes','лайк','лайка','лайков')]].map(x=>`<div><b><span data-cnt="${x[0]}">${wrN(x[0])}</span></b><span>${x[1]}</span></div>`).join('')}</div>${g.length?`<ul class="wru">${g.map((x,i)=>`<li style="--i:${i}"><b>${wrN(x[0])}</b> ${x[1]}</li>`).join('')}</ul>`:''}</div>`])}
 L.push(['ink',`<div class="wrm wrx" aria-hidden="true"></div><div class="wrc wrmid"><p>${wt('2026 оны чиний дүр','Your 2026 persona','Ваш образ в 2026')}</p><span class="wri">${ic(role[0],64,1.5)}</span><h2 class="wrd">${role[1]}</h2><p>${role[2]}</p></div>`]);
 const T=wrTiles(p,w,role);
 L.push(['ink',`<div class="wrc wrsum"><div class="wrh">${wrAv(p)}<div><b class="nm">${nm}</b><span>biof Wrapped 2026</span></div></div><div class="wrt4">${T.map((t,i)=>`<div class="${t[3]?'w2':''}" style="--b:${WRC[t[0]][0]};--f:${WRC[t[0]][1]};--i:${i}"><b class="${t[4]?'nm':''}">${e(t[1])}</b><span>${t[2]}</span></div>`).join('')}</div><div class="wra">${w===WRDEMO.w?`<button type="button" class="lg" data-mode="signup">${ic('user',18)}${wt('Өөрийн хуудсаа нээх','Create your page','Создать страницу')}</button>`:`<button type="button" data-w="share">${ic('share',18)}${wt('Зургаар хуваалцах','Share as image','Поделиться картинкой')}</button>`}<button type="button" class="wr2b" data-w="again">${ic('undo',18)}${wt('Дахин үзэх','Watch again','Ещё раз')}</button></div></div>`]);
 return L;
}
/* Дүгнэлтийн хавтангууд (дэлгэц ба хуваалцах зураг хоёул үүнийг ашиглана): [өнгө, тоо, тайлбар, өргөн, хэрэглэгчийн бичвэр] */
function wrTiles(p,w,role){
 const V=p.views||0,dd=Math.max(1,Math.floor((Date.now()-new Date(p.created_at))/864e5)+1),best=wrBest(w),top=wrTop(w);
 const T=[V?['fire',wrN(V),wrPl(V,'үзэлт','view','views','просмотр','просмотра','просмотров'),1]:['fire',wrN(dd),wrPl(dd,'хоног biof дээр','day on biof','days on biof','день на biof','дня на biof','дней на biof'),1]];
 T.push(['blue','#'+p.bid,wt('миний дугаар','my number','мой номер')],['pink',wrN(p.likes||0),wrPl(p.likes||0,'like','like','likes','лайк','лайка','лайков')]);
 if(best&&w.v.length>=3)T.push(['lime',wrDate(wrDay(best[0])),wt('шилдэг өдөр','best day','лучший день')]);
 if(top&&top<=50)T.push(['violet',wt('Топ ','Top ','Топ ')+top+'%',wt('бүх хуудаснаас','of all pages','всех страниц')]);
 else if(w.top&&w.top.length)T.push(['violet',w.top[0][1],wt('шилдэг холбоос','top link','лучшая ссылка'),0,1]);
 if(T.length%2==0)T.push(['violet',wrN(p.followers||0),wrPl(p.followers||0,'дагагч','follower','followers','подписчик','подписчика','подписчиков')]);
 T.push(['gold',role[1],wt('2026 оны дүр','2026 persona','образ 2026'),1]);return T;
}

/* Story тоглуулагч: товших = дараах/өмнөх, удаан дарах = түр зогсоох, ← → Esc */
function wrPlay(p,w,demo){
 document.querySelectorAll('.wr').forEach(x=>x.remove());
 const S=wrSlides(p,w),RM=matchMedia('(prefers-reduced-motion:reduce)').matches,last=document.activeElement,d=document.createElement('div');let i=-1,an=null,held=false,off=false;
 d.className='wr';d.tabIndex=-1;d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','biof Wrapped 2026');
 d.innerHTML=`<button type="button" class="wrnav" data-w="prev" aria-label="${wt('Өмнөх','Previous','Назад')}">${ic('arrow',22)}</button><div class="wrs"><div class="wrb" aria-hidden="true">${S.map(()=>'<i><u></u></i>').join('')}</div><div class="wrtop"><b>biof</b>${demo?`<span class="wrg">${wt('Жишээ','Example','Пример')}</span>`:''}${RM?'':`<button type="button" data-w="pause" aria-label="${wt('Түр зогсоох','Pause','Пауза')}">${ic('pause',18)}</button>`}<button type="button" data-w="close" aria-label="${wt('Хаах','Close','Закрыть')}">${ic('x',20)}</button></div><div class="wrp" aria-live="polite"></div></div><button type="button" class="wrnav" data-w="next" aria-label="${wt('Дараах','Next','Далее')}">${ic('arrow',22)}</button>`;
 document.body.append(d);d.focus();
 const box=d.querySelector('.wrs'),pg=d.querySelector('.wrp'),bars=[...d.querySelectorAll('.wrb u')],pb=d.querySelector('[data-w=pause]');
 const run=()=>{if(an&&an.playState!='finished')(held||off||document.hidden||document.querySelector('.dlgb'))?an.pause():an.play()};
 const show=n=>{
  if(n<0)n=0;if(n>=S.length)return;i=n;if(an){an.onfinish=null;an.cancel();an=null}
  const[c,h]=S[n];box.style.setProperty('--b',WRC[c][0]);box.style.setProperty('--f',WRC[c][1]);pg.className='wrp '+c;pg.innerHTML=h;
  bars.forEach((b,j)=>b.style.transform='scaleX('+(j<n||RM&&j==n||j==n&&n==S.length-1?1:0)+')');
  d.querySelector('[data-w=prev]').disabled=n==0;d.querySelector('[data-w=next]').disabled=n==S.length-1;
  if(RM)return;
  pg.querySelectorAll('[data-cnt]').forEach(el=>{const to=+el.dataset.cnt;if(to<2)return;const t0=performance.now()+250,f=t=>{if(!el.isConnected)return;const k=Math.max(0,Math.min(1,(t-t0)/1100));el.textContent=wrN(to*(1-Math.pow(1-k,4)));if(k<1)requestAnimationFrame(f)};el.textContent='0';requestAnimationFrame(f)});
  if(n<S.length-1){an=bars[n].animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:n?6500:4500,fill:'forwards'});an.onfinish=()=>show(n+1);run()}
 };
 const kd=ev=>{if(!d.isConnected||document.querySelector('.dlgb'))return;const k=ev.key;
  if(k=='Escape')close();else if(k=='ArrowRight')show(i+1);else if(k=='ArrowLeft')show(i-1);
  else if(k==' '&&!ev.target.closest('.wr button')){ev.preventDefault();tog()}
  else if(k=='Tab'){const B=[...d.querySelectorAll('button:not(:disabled)')].filter(b=>b.offsetParent),f=B[0],l=B[B.length-1];if(ev.shiftKey&&(document.activeElement==f||document.activeElement==d)){ev.preventDefault();l.focus()}else if(!ev.shiftKey&&document.activeElement==l){ev.preventDefault();f.focus()}}};
 const tog=()=>{if(!pb)return;off=!off;pb.innerHTML=ic(off?'play':'pause',18);pb.setAttribute('aria-label',off?wt('Үргэлжлүүлэх','Resume','Продолжить'):wt('Түр зогсоох','Pause','Пауза'));d.classList.toggle('stop',off);run()};
 /* Утасны "буцах" товч story-г хаана (сайтаас гарахгүй) */
 const end=()=>{if(!d.isConnected)return;if(an){an.onfinish=null;an.cancel()}d.remove();document.removeEventListener('keydown',kd);document.removeEventListener('visibilitychange',run);removeEventListener('popstate',end);if(last&&last.isConnected)last.focus()};
 const close=()=>{end();if(history.state&&history.state.wr)history.back()};
 history.pushState({wr:1},'');addEventListener('popstate',end);document.addEventListener('keydown',kd);document.addEventListener('visibilitychange',run);
 let t0=0,x0=0,y0=0;
 box.addEventListener('pointerdown',ev=>{if(ev.target.closest('button,a'))return;t0=performance.now();x0=ev.clientX;y0=ev.clientY;held=true;run()});
 const up=()=>{if(held){held=false;run()}};
 addEventListener('pointerup',function f(ev){if(!d.isConnected){removeEventListener('pointerup',f);return}
  if(!held)return;const q=performance.now()-t0<350,dx=ev.clientX-x0,r=box.getBoundingClientRect();up();
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(ev.clientY-y0))show(i+(dx<0?1:-1));else if(q&&Math.abs(dx)<12)show(i+(ev.clientX-r.left<r.width*.32?-1:1))});
 box.addEventListener('pointercancel',up);box.addEventListener('contextmenu',ev=>ev.preventDefault());
 d.addEventListener('click',async ev=>{const b=ev.target.closest('[data-w]');if(ev.target.closest('.lg')){close();return}if(!b)return;const k=b.dataset.w;
  if(k=='close')close();else if(k=='next')show(i+1);else if(k=='prev')show(i-1);else if(k=='again')show(0);else if(k=='pause')tog();
  else if(k=='share'){b.disabled=true;try{await wrShare(p,w)}catch(x){toast(x.message||wt('Алдаа гарлаа','Something went wrong','Произошла ошибка'))}b.disabled=false}});
 show(0);
}

/* Хуваалцах зураг (1080×1920 PNG): төхөөрөмж дээр зурна, серверт юу ч илгээхгүй */
async function wrImage(p,w){
 const W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),FF='"Bricolage Grotesque",system-ui,sans-serif';
 try{await Promise.all([['800 80px "Bricolage Grotesque"','AЖө'],['700 40px "Bricolage Grotesque"','AЖө'],['700 60px "Playfair Display"','biof']].map(a=>document.fonts.load(a[0],a[1])))}catch{}
 const rr=(X,Y,w1,h1,r)=>{x.beginPath();x.roundRect?x.roundRect(X,Y,w1,h1,r):x.rect(X,Y,w1,h1)};
 const fit=(t,max,size,min=34)=>{t=String(t);let s=size;for(;;s-=4){x.font=`800 ${s}px ${FF}`;if(x.measureText(t).width<=max||s<=min)break}while(x.measureText(t).width>max&&t.length>2)t=t.replace(/…$/,'').slice(0,-1)+'…';return t};
 x.fillStyle='#0c0c10';x.fillRect(0,0,W,H);
 x.save();x.beginPath();x.rect(0,0,W,470);x.fillStyle=WRC.gold[0];x.fill();x.clip();x.fillStyle='rgba(21,16,10,.1)';x.font=`800 230px ${FF}`;x.textBaseline='alphabetic';for(let r=0;r<3;r++)x.fillText('2026 2026 2026',-90-r*170,190+r*190);x.restore();
 x.fillStyle=WRC.gold[1];x.textAlign='left';x.font='700 76px "Playfair Display",Georgia,serif';x.fillText('biof',72,150);x.font=`800 104px ${FF}`;x.fillText('Wrapped 2026',72,300);
 let bm=null;const A=cu(p.avatar_url)?p.avatar_url:'';if(A)try{const r=await fetch(A,{mode:'cors',credentials:'omit'});if(r.ok)bm=await createImageBitmap(await r.blob())}catch{}
 const ax=162,ay=470,ar=90;x.save();x.beginPath();x.arc(ax,ay,ar+12,0,7);x.fillStyle='#0c0c10';x.fill();x.beginPath();x.arc(ax,ay,ar,0,7);x.closePath();x.clip();
 if(bm){const s=Math.min(bm.width,bm.height);x.drawImage(bm,(bm.width-s)/2,(bm.height-s)/2,s,s,ax-ar,ay-ar,ar*2,ar*2)}else{x.fillStyle=WRC.fire[0];x.fillRect(ax-ar,ay-ar,ar*2,ar*2);x.fillStyle=WRC.fire[1];x.textAlign='center';x.textBaseline='middle';x.font=`800 92px ${FF}`;x.fillText(ch1(p.display_name||p.username),ax,ay+6);x.textAlign='left';x.textBaseline='alphabetic'}
 x.restore();
 x.fillStyle='#f7efe0';const nm=fit(p.display_name||p.username,740,58);x.fillText(nm,290,552);
 const T=wrTiles(p,w,wrRole(p,w)),G=24,X0=72,CW=(W-X0*2-G)/2,rows=[];let cur=[];T.forEach(t=>{if(t[3]){if(cur.length)rows.push(cur);rows.push([t]);cur=[]}else{cur.push(t);if(cur.length==2){rows.push(cur);cur=[]}}});if(cur.length)rows.push(cur);
 const top=620,RH=(1740-top-G*(rows.length-1))/rows.length;
 rows.forEach((R,ri)=>R.forEach((t,ci)=>{const wide=R.length==1,X=X0+ci*(CW+G),Y=top+ri*(RH+G),w1=wide?CW*2+G:CW,[b,f]=WRC[t[0]];rr(X,Y,w1,RH,40);x.fillStyle=b;x.fill();x.fillStyle=f;const s=fit(t[1],w1-72,wide?(ri?96:Math.min(170,RH*.58)):92);x.fillText(s,X+36,Y+RH/2+(wide&&!ri?22:14));x.font=`700 38px ${FF}`;x.fillText(t[2],X+36,Y+RH/2+(wide&&!ri?84:70),w1-72)}));
 x.fillStyle='#f7efe0';x.textAlign='center';x.font=`700 44px ${FF}`;x.fillText(location.host+'/'+p.username,W/2,1834,W-160);
 const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)throw Error(wt('Зураг үүсгэж чадсангүй','Could not create the image','Не удалось создать картинку'));return blob;
}
async function wrShare(p,w){
 const blob=await wrImage(p,w),f=new File([blob],'biof-wrapped-2026.png',{type:'image/png'});
 if(navigator.canShare&&matchMedia('(pointer:coarse)').matches&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'biof Wrapped 2026'});return}catch(x){if(x&&x.name=='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=f.name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);toast(wt('Зураг татагдлаа. Story-доо тавиарай!','Image downloaded. Post it to your story!','Картинка скачана. Выложите её в сторис!'));
}

/* /wrapped хуудас */
async function wrapped(v){
 document.title='biof Wrapped 2026';
 const poster=(t,s,b)=>`<section class="wrl0"><div class="wrm wrq" aria-hidden="true">${[0,1,2,3,4,5,6].map(i=>`<div style="--i:${i}">${'<span>2026</span>'.repeat(9)}</div>`).join('')}</div><div class="wrl1"><h1>biof Wrapped</h1><p>${s}</p><div class="act">${b}</div></div></section>`;
 if(!wrOn()){v.innerHTML=poster('',wt('2026 оны Wrapped дууслаа. Ирэх оны сүүлээр дахин уулзъя!','Wrapped 2026 has ended. See you at the end of next year!','Wrapped 2026 завершён. Увидимся в конце следующего года!'),`<a href="/"><button type="button">${wt('Нүүр хуудас','Home page','На главную')}</button></a>`);return}
 if(me&&!me.username){if(typeof nameCheck=='function')nameCheck()}
 const ok=me&&me.username&&!me.banned,sb2=`<button type="button" class="${ok?'':'wr2b'}" id="wrgo">${ic('play',18)}${ok?wt('Эхлэх','Start','Начать'):wt('Жишээ үзэх','See an example','Посмотреть пример')}</button>`;
 v.innerHTML=poster('',ok?wt('Энэ жил хуудсыг чинь хэдэн хүн үзэж, юу хамгийн их таалагдсан бэ? Нэг минутад үзээрэй.','How many people saw your page this year, and what did they like most? It takes a minute.','Сколько людей увидели вашу страницу и что понравилось больше всего? Это займёт минуту.'):wt('Энэ жил хуудас чинь хэр их үзэгдсэнийг story болгож харуулна. Нэвтрээд өөрийнхөө жилийг үзээрэй.','See your page’s year as a story. Log in to watch yours.','Ваш год на biof в формате сторис. Войдите, чтобы посмотреть свой.'),(ok||user?'':`<button type="button" class="lg" data-mode="login">${ic('user',18)}${wt('Нэвтрэх','Log in','Войти')}</button>`)+sb2)+
  `<p class="mu wrnote">${ic('lock',14)}<span>${wt('Зөвхөн чамд харагдана. Хуваалцах эсэхээ чи өөрөө шийднэ. 12-р сарын 31-ний шөнө 00:00 хүртэл нээлттэй.','Only you can see it. You decide whether to share. Open until midnight on December 31.','Видите только вы. Делиться или нет — решаете вы. Доступно до полуночи 31 декабря.')}</span></p>`;
 const b=v.querySelector('#wrgo');if(!ok){b.onclick=()=>wrPlay(WRDEMO.p,WRDEMO.w,true);return}
 const pr=wrData();pr.catch(()=>{}); /* хуудас нээгдмэгц нэг удаа татна → "Эхлэх" дарахад бэлэн */
 b.onclick=async()=>{b.disabled=true;try{wrPlay(me,await pr.catch(()=>wrData()))}catch{toast(wt('Мэдээлэл ачаалагдсангүй. Интернэтээ шалгаад дахин оролдоно уу.','Could not load your data. Check your internet and try again.','Не удалось загрузить данные. Проверьте интернет и попробуйте снова.'))}b.disabled=false};
}
