const banHTML=(name,adm)=>`<div class="nf"><span class="bnic">${ic('shield',44)}</span><h2>Энэ хэрэглэгчийг хориглосон</h2><p class="mu" style="margin-top:8px"><b>@${e(name)}</b></p><p class="mu" style="margin-top:6px">Дүрэм зөрчсөн тул энэ хуудсыг хаасан байна.</p>${adm?'<p class="mu" style="margin-top:6px">(Та админ тул харж байна. Хоригийг админ самбараас цуцална.)</p>':''}<div class="act" style="margin-top:18px"><a href="/"><button class="g">Нүүр хуудас</button></a>${adm?'<a href="/admin"><button>Админ самбар</button></a>':''}</div></div>`;
const hidHTML=name=>`<div class="nf"><span class="bnic">${ic('eye',44)}</span><h2>Энэ хуудас түр нуугдсан</h2><p class="mu" style="margin-top:8px"><b>@${e(name)}</b></p><p class="mu" style="margin-top:6px">Олон хүн мэдэгдсэн тул админ шалгаж байна. Шалгалт дуусмагц дахин нээгдэж магадгүй.</p><div class="act" style="margin-top:18px"><a href="/"><button class="g">Нүүр хуудас</button></a></div></div>`;
async function nf(v,name){
 document.documentElement.style.removeProperty('--bg0');document.body.style.cssText='';document.body.classList.remove('prof');chrome();document.title='404 · biof';
 const ok=/^[a-z0-9_]{2,20}$/.test(name);
 if(ok){
  let st=null;const r=await sb.rpc('page_info',{u:name});
  if(r.error){const b=(await sb.rpc('ban_info',{u:name})).data;if(b)st='banned'}else st=r.data;
  if(st=='banned'){document.title='biof';v.innerHTML=banHTML(name);return}
  if(st=='hidden'){document.title='biof';v.innerHTML=hidHTML(name);return}
 }
 v.innerHTML=`<div class="nf"><div class="big">404</div><h2>Хуудас олдсонгүй</h2><p class="mu" style="margin-top:8px">${ok?`<b>biof.site/${e(name)}</b> нэр сул байж болзошгүй.`:'Хаяг буруу байна.'}</p><div class="act" style="margin-top:18px">${ok?'<button id="cl">Энэ нэрийг авах</button>':''}<a href="/"><button class="g">Нүүр хуудас</button></a></div></div>`;
 if(ok)$('#cl').onclick=async()=>{
  if(!user){localStorage.pending=name;return login('signup',name)}
  if(me&&me.banned)return toast(ERR.banned);
  if(!cool('claim',2000))return;
  const{data,error}=await sb.rpc('claim_username',{u:name});if(error)return toast(NCHK);
  if(data=='ok'){await loadMe();go('/'+name)}else toast(ERR[data]||String(data))};
}
async function reportDlg(p){
 const r=await dlg({icon:'flag',title:'Хуудсыг мэдэгдэх',ok:'Мэдэгдэх',wide:true,
  html:`<p class="mu" style="margin-bottom:10px">@${e(p.username)} хуудсанд юу буруу байна вэ?</p>${optsHTML('rc',RCAT,'')}<textarea class="dli" id="rpn" rows="2" maxlength="300" placeholder="Нэмэлт тайлбар (заавал биш)"></textarea>`,
  collect:d=>{const c=d.querySelector('input[name=rc]:checked');if(!c){toast('Шалтгаанаа сонгоно уу');return undefined}const n=d.querySelector('#rpn').value.trim();if(c.value=='other'&&n.length<5){toast('"Бусад" бол тайлбар бичнэ үү');return undefined}return{cat:c.value,note:n}}});
 if(!r||!cool('report',5000))return;
 let{data,error}=await sb.rpc('flag_profile',{p_pid:p.id,p_cat:r.cat,p_note:r.note});
 if(error&&/flag_profile/.test(error.message||'')){const lbl=(RCAT.find(x=>x[0]==r.cat)||[])[1];({data,error}=await sb.rpc('report_profile',{p_pid:p.id,p_reason:(lbl+(r.note?': '+r.note:'')).slice(0,300)}))}
 toast(error?'Алдаа: '+error.message:data=='ok'?'Мэдэгдсэнд баярлалаа. Админ шалгана.':(ERR[data]||'Алдаа гарлаа'));
}
const PS={online:'#3ba55d',idle:'#faa61a',dnd:'#ed4245',offline:'#747f8d'};
async function presence(el,id){
 try{
  const j=await(await fetch('https://api.lanyard.rest/v1/users/'+encodeURIComponent(id))).json();
  if(!j.success||!el.isConnected)return;
  const d=j.data,A=d.activities||[],a=A.find(x=>x.type!=4),c=A.find(x=>x.type==4);
  el.innerHTML=`<i style="background:${PS[d.discord_status]||PS.offline}"></i>${e(a?.name||c?.state||d.discord_status)}`;
 }catch{}
}
/* Хулганы мөр: хөдлөхөд жижиг гялбаа/зүрх/од үлдээнэ (40мс тутам нэг, 700мс-д алга болно) */
function trail(kind,col){
 const box=document.createElement('div');box.className='fxp trl';document.body.append(box);let last=0;
 const ch={hearts:'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/></svg>',stars:'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z"/></svg>'}[kind]||'';
 addEventListener('pointermove',ev=>{if(ev.pointerType!='mouse'||!box.isConnected)return;const n=performance.now();if(n-last<40)return;last=n;
  const i=document.createElement('i');i.className='tr-'+kind;i.style.left=ev.clientX+'px';i.style.top=ev.clientY+'px';i.style.color=col;if(ch)i.innerHTML=ch;
  box.append(i);setTimeout(()=>i.remove(),700)},{passive:true,signal:window.RC?window.RC.signal:undefined});
}
/* Like дарахад конфетти */
function confetti(el,col){
 const r=el.getBoundingClientRect(),box=document.createElement('div');box.className='cft';box.style.left=(r.left+r.width/2)+'px';box.style.top=(r.top+r.height/2)+'px';
 const C=[col,'#ff5f8f','#ffd166','#5fd38a','#5cc8ff','#c56cf0'];
 box.innerHTML=Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2,d=40+(i*17)%30;return`<i style="--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d-20}px;background:${C[i%C.length]};--r:${(i*47)%360}deg"></i>`}).join('');
 document.body.append(box);setTimeout(()=>box.remove(),900);
}
/* Matrix дэвсгэр: хөнгөн canvas, 20fps, таб нуугдвал зогсоно */
function matrixFx(col){
 const c=document.createElement('canvas');c.className='fxp mtx';document.body.append(c);
 const x=c.getContext('2d'),fs=16,ch='アイウエオカキクケコサシスセソ0123456789biofБИОФ';let cols=[],last=0;
 const rs=()=>{c.width=innerWidth;c.height=innerHeight;cols=Array(Math.ceil(c.width/fs)).fill(0).map(()=>Math.random()*-50|0)};rs();addEventListener('resize',rs);
 const f=t=>{if(!c.isConnected){removeEventListener('resize',rs);return}requestAnimationFrame(f);if(document.hidden||t-last<50)return;last=t;
  x.fillStyle='rgba(0,0,0,.08)';x.fillRect(0,0,c.width,c.height);x.fillStyle=hx(col)&&lum(col)>.15?col:'#3dff7a';x.font=fs+'px monospace';
  cols.forEach((y,i)=>{x.fillText(ch[Math.random()*ch.length|0],i*fs,y*fs);cols[i]=y*fs>c.height&&Math.random()>.975?0:y+1})};
 requestAnimationFrame(f);
}
function fxp(kind){
 const d=document.createElement('div');d.className='fxp '+kind;
 d.innerHTML=Array.from({length:kind=='rain'?40:kind=='stars'?36:22},(_,i)=>`<i style="left:${(i*37+11)%100}%;${kind=='stars'?`top:${(i*53+7)%100}%;`:''}--d:${(kind=='rain'?1:6)+(i*7)%9*(kind=='rain'?.15:1)}s;--w:${(i*13)%10*(kind=='rain'?.2:1)}s;--s:${3+(i*5)%5}px"></i>`).join('');
 document.body.append(d);
}
/* 3D хөдөлгөөн: хулгана/хуруу чиглэсэн газар руу хазайна. Дарсан газартаа түгжигдэж үлдэнэ (дахин дарвал суллагдана) */
/* 3D хөдөлгөөн. Компьютер: хуудасны хаана ч хулгана хөдлөхөд хайрцаг дагана.
   Утас: mode='touch' — дарсан цэг рүү хазайна (дахин дарвал буцна); mode='gyro' — утсаа хазайлгахад дагана. */
function tilt(c,mode){
 const sig=window.RC?window.RC.signal:undefined,opt={passive:true,signal:sig},K=16,cl=v=>Math.max(-.5,Math.min(.5,v));
 let f=0,nx=0,ny=0;
 const apply=(x,y,smooth)=>{nx=x;ny=y;c.classList.toggle('tla',!!smooth);c.classList.toggle('tlm',!smooth);if(f)return;f=requestAnimationFrame(()=>{f=0;c.style.transform=(nx||ny)?'perspective(900px) rotateY('+(nx*K*2).toFixed(2)+'deg) rotateX('+(-ny*K*2).toFixed(2)+'deg) scale(1.015)':''})};
 const reset=()=>{c.classList.remove('tlock');apply(0,0,true)};
 if(matchMedia('(hover:hover) and (pointer:fine)').matches){
  /* хулгана: картын төвөөс хэр хол байгаагаар (дэлгэцийн хэмжээгээр) */
  document.addEventListener('pointermove',ev=>{if(ev.pointerType!='mouse')return;const r=c.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;apply(cl((ev.clientX-cx)/Math.max(innerWidth,1)),cl((ev.clientY-cy)/Math.max(innerHeight,1)))},opt);
  document.documentElement.addEventListener('mouseleave',reset,{signal:sig});
  addEventListener('blur',reset,{signal:sig});
  return;
 }
 if(mode=='gyro'&&window.DeviceOrientationEvent){
  let b0=null;
  const on=()=>addEventListener('deviceorientation',ev=>{if(ev.gamma==null||ev.beta==null)return;if(b0==null)b0=Math.max(15,Math.min(75,ev.beta));apply(cl(ev.gamma/45),cl((ev.beta-b0)/45))},opt);
  if(typeof DeviceOrientationEvent.requestPermission=='function'){
   /* iPhone: зөвшөөрлийг зөвхөн хэрэглэгч дарахад асууна */
   const ask=()=>{DeviceOrientationEvent.requestPermission().then(s=>{if(s=='granted')on()}).catch(()=>{})};
   document.addEventListener('click',ask,{once:true,signal:sig});
  }else on();
  return;
 }
 /* touch: дарсан цэг рүү хазайна, ижил газар эсвэл гадна дарвал буцна */
 let lock=null;
 c.addEventListener('pointerdown',ev=>{
  if(ev.target.closest('a,button,input,[role=button]'))return;
  const r=c.getBoundingClientRect(),q=[cl((ev.clientX-r.left)/r.width-.5),cl((ev.clientY-r.top)/r.height-.5)];
  if(lock&&Math.hypot(q[0]-lock[0],q[1]-lock[1])<.12){lock=null;reset();return}
  lock=q;c.classList.add('tlock');apply(q[0],q[1],true);
 },{signal:sig});
 document.addEventListener('pointerdown',ev=>{if(lock&&!c.contains(ev.target)){lock=null;reset()}},{capture:true,signal:sig});
}
/* Сүүлд үзсэн хуудсыг энэ таб дээр санана → refresh хийхэд шууд гарна, ард нь серверээс шалгаж өөрчлөгдсөн бол л дахин зурна */
const pfGet=n=>{try{const c=JSON.parse(sessionStorage['pf_'+n]||'null');return c&&Date.now()-c.t<864e5?c.p:null}catch{return null}};
const pfSet=(n,p)=>{try{if(p)sessionStorage['pf_'+n]=JSON.stringify({t:Date.now(),p});else sessionStorage.removeItem('pf_'+n)}catch{}};
const pfSig=p=>p?JSON.stringify(['username','display_name','bio','avatar_url','bg_url','accent','links','theme','badges','role','banned','hidden','bid','presence_id'].map(k=>p[k]??null)):'';
async function pfFetch(name){
 const w=window.PF;window.PF=null; /* boot.js эхлүүлсэн хүсэлт */
 if(w&&w.n==name){const r=await w.p.catch(()=>null);if(Array.isArray(r))return r[0]||null}
 const r=await sb.from('profiles').select('*').eq('username',name).maybeSingle();
 /* Сервер/сүлжээний алдааг "404" гэж харуулахгүй */
 if(r.error&&(!r.status||r.status>=500||r.status==429))throw Error('Сервертэй холбогдож чадсангүй. Дахин оролдоно уу.');
 return r.data;
}
async function profile(v,name){
 let demo=name=='a';
 let p=DEMO,later=null;
 if(!demo){const c=pfGet(name),f=pfFetch(name);if(c){p=c;later=f;f.catch(()=>{})}else{p=await f;pfSet(name,p&&!p.banned?p:null)}}
 if(!p&&name=='biof'){demo=true;p=DEMO}
 if(!p)return nf(v,name);
 const own=!!(me&&me.id==p.id),adm=!!(me&&me.role=='admin');
 if(p.banned){document.documentElement.style.removeProperty('--bg0');document.body.style.cssText='';document.body.classList.remove('prof');chrome();document.title='biof';v.innerHTML=banHTML(p.username,adm);return}
 if(p.hidden&&!own&&!adm){document.documentElement.style.removeProperty('--bg0');document.body.style.cssText='';document.body.classList.remove('prof');chrome();document.title='biof';v.innerHTML=hidHTML(p.username);return}
 if(demo)chrome();
 const k=skin(p),t=k.t,R=document.body.style;
 k.vars.split(';').forEach(s=>{const j=s.indexOf(':');R.setProperty(s.slice(0,j),s.slice(j+1))});
 const nm=String(p.display_name||'').trim();document.title=(nm&&nm!=p.username?nm+' (@'+p.username+')':'@'+p.username)+' · biof';
 {const bio=String(p.bio||'').trim();setMeta(bio?cutW(bio,155):(nm||p.username)+' (@'+p.username+') — Instagram, YouTube, Discord зэрэг бүх холбоос нэг дор. biof',location.origin+'/'+(demo?'a':p.username+'/'))}
 if(cu(p.avatar_url))document.querySelectorAll('link[rel=icon]').forEach(l=>{l.href=p.avatar_url;l.removeAttribute('type');l.removeAttribute('sizes')});
 R.backgroundColor=k.bgc;
 const bgg=bgGrad(t);if(bgg&&!cu(p.bg_url)&&!cu(t.video))R.backgroundImage=bgg;
 if(cu(p.bg_url)&&!cu(t.video)){const d=document.createElement('div');d.className='bgv bgi';d.style.backgroundImage=`url("${p.bg_url}")`;d.style.backgroundPosition=bgPos(t);document.body.prepend(d)}
 if(cu(t.cursor)){R.cursor=`url(${t.cursor}) 0 0,auto`;document.body.classList.add('ucur')}
 if(cu(t.video)&&!(navigator.connection&&navigator.connection.saveData)){const d=document.createElement('video');Object.assign(d,{src:t.video,muted:true,loop:true,autoplay:true,playsInline:true,className:'bgv'});d.setAttribute('controlsList','nodownload');d.setAttribute('playsinline','');d.style.objectPosition=bgPos(t);d.disablePictureInPicture=true;if(cu(p.bg_url))d.poster=p.bg_url;document.body.prepend(d)}
 /* Дэвсгэрийг харанхуйлах / бүдгэрүүлэх (уншигдахуйц болгоно) */
 {const bv=document.querySelector('.bgv'),dim=clampN(t.bdim,0,80,0),blr=clampN(t.bblur,0,20,0);
  if(bv&&blr){bv.style.filter='blur('+blr+'px)';bv.style.transform='scale(1.06)'}
  if(dim&&(bv||bgg)){const o=document.createElement('div');o.className='bgv bgdm';o.style.background='rgba(0,0,0,'+dim/100+')';(bv||document.body.firstChild)?document.body.insertBefore(o,(bv&&bv.nextSibling)||document.body.firstChild):document.body.prepend(o)}}
 const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(!RM){if(t.bfx=='matrix')matrixFx(k.ac);else if(BGFX.some(x=>x[0]==t.bfx&&x[0]!='none'))fxp(t.bfx)}
 if(t.anim&&!isBot){const full=[...document.title+' '];let i=0;window.TT=setInterval(()=>{document.title=full.slice(i).concat(full.slice(0,i)).join('');i=(i+1)%full.length},400)}
 /* Like/дагасан төлөвийг хүлээхгүй зурж, ирмэгц товчинд тавина */
 const plk=me&&!demo?'pl_'+me.id+'_'+p.id:'';let liked=false,following=false;
 if(plk)try{const c=JSON.parse(sessionStorage[plk]||'null');if(c){liked=!!c[0];following=!!c[1]}}catch{}
 const plSet=(l,f)=>{liked=l;following=f;if(plk)try{sessionStorage[plk]=JSON.stringify([l,f])}catch{}};let lkT=0;
 v.innerHTML=cardHTML(p,{liked,demo,own,following});
 if(p.hidden)v.insertAdjacentHTML('afterbegin',`<div class="tip warn hbx">${ic('alert',18)}<span>${own?'Таны хуудас олон мэдэгдэл авсан тул нийтэд түр нуугдсан байна. Админ шалгаад шийднэ.':'Энэ хуудас нийтэд нуугдсан (олон мэдэгдэл). Админ самбараас шийднэ үү.'}</span></div>`);
 const hk=u=>{let h=5381;for(const c of String(u))h=((h<<5)+h+c.charCodeAt(0))>>>0;return h.toString(36)};
 v.querySelectorAll('a.lk').forEach(a=>a.onclick=ev=>{ev.preventDefault();const u=a.getAttribute('href');if(!demo&&p.id){const k=hk(u),key='ck_'+p.id+'_'+k;let t=0;try{t=+localStorage[key]||0}catch{}if(Date.now()-t>18e5){try{localStorage[key]=Date.now()}catch{}sb.rpc('add_click',{p_pid:p.id,p_k:k}).then(()=>{},()=>{})}}linkGo(u)});
 v.querySelectorAll('.lk.bnk').forEach(b=>b.onclick=()=>bankDlg({acc:b.dataset.acc,bank:b.dataset.bank,holder:b.dataset.hold}));
 const lowData=matchMedia('(prefers-reduced-motion:reduce)').matches||!!(navigator.connection&&navigator.connection.saveData);
 v.querySelectorAll('[data-emb]').forEach(d=>{const go=auto=>{const f=document.createElement('iframe');f.src=auto?d.dataset.emb.replace('autoplay=1','autoplay=1&mute=1&playsinline=1'):d.dataset.emb;f.title=d.getAttribute('aria-label')||'';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.loading='lazy';f.referrerPolicy='strict-origin-when-cross-origin';if(+d.dataset.h)f.style.height=d.dataset.h+'px';d.replaceChildren(f);d.classList.add('on');d.removeAttribute('role');d.onclick=d.onkeydown=null;if(!auto&&aud&&!aud.paused)aud.pause()};d.onclick=()=>go();d.onkeydown=ev=>{if(ev.key=='Enter'||ev.key==' '){ev.preventDefault();go()}};
  if(d.dataset.auto&&!lowData&&'IntersectionObserver' in window){const io=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){io.disconnect();go(true)}},{threshold:.5});io.observe(d)}});
 /* Видео блок: "tap" — дарахад тоглоно; "auto" — дэлгэцэнд харагдахад дуугүй тоглож, гарахад зогсоно. Хэмнэлттэй горимд үргэлж "tap". */
 /* GIF блок (видео): GIF шиг — үргэлж дуугүй, давтагдана, удирдлагагүй. Дэлгэцэнд харагдахад тоглож, гарахад зогсоно.
    Хэмнэлттэй горимд эхлээд нүүр зураг харагдаж, дарахад тоглоно. */
 v.querySelectorAll('[data-vb]').forEach(f=>{const w=f.querySelector('.bvw'),po=w.querySelector('img'),tag=w.querySelector('.bva');let vd=null;
  const mk=()=>{vd=document.createElement('video');vd.src=f.dataset.vb;vd.muted=true;vd.defaultMuted=true;vd.setAttribute('muted','');vd.loop=true;vd.autoplay=true;vd.playsInline=true;vd.setAttribute('playsinline','');vd.disablePictureInPicture=true;vd.preload='auto';vd.setAttribute('aria-hidden','true');if(po)vd.poster=po.src;
   w.replaceChildren(vd,...(tag?[tag]:[]));f.classList.add('on');f.removeAttribute('role');f.removeAttribute('tabindex');f.onclick=f.onkeydown=null};
  if(!lowData&&'IntersectionObserver' in window){new IntersectionObserver(es=>{const x=es[es.length-1];if(x.isIntersecting){if(!vd)mk();vd.play().catch(()=>{})}else if(vd)vd.pause()},{threshold:.25,rootMargin:'120px 0px'}).observe(f)}
  else{f.setAttribute('role','button');f.tabIndex=0;w.insertAdjacentHTML('beforeend',`<span class="emp">${icf('play',26)}</span>`);f.onclick=()=>{if(!vd){mk();vd.play().catch(()=>{})}};f.onkeydown=ev=>{if((ev.key=='Enter'||ev.key==' ')&&!vd){ev.preventDefault();f.onclick()}}}});
 v.querySelectorAll('a.bpic').forEach(a=>a.onclick=ev=>{ev.preventDefault();const u=a.getAttribute('href');if(!demo&&p.id){const k=hk(u),key='ck_'+p.id+'_'+k;let t=0;try{t=+localStorage[key]||0}catch{}if(Date.now()-t>18e5){try{localStorage[key]=Date.now()}catch{}sb.rpc('add_click',{p_pid:p.id,p_k:k}).then(()=>{},()=>{})}}linkGo(u)});
 if(demo){
  v.insertAdjacentHTML('beforeend',`<div class="demo-tools"><h3>${ic('sliders',20)}Загвар сонгоод үз</h3><p class="mu">Доорх өнгөнүүдээс сонгоход энэ хуудас шууд өөрчлөгдөнө. Өөрийн хуудсанд ч ингэж сонгоно.</p><div class="pre">${PRE.map(x=>`<button type="button" class="ps" data-dp="${x[0]}" aria-label="${x[1]}"><i style="--s1:${x[2].bgc};--s2:${x[2].ac};--s3:${x[2].cc}"></i><span>${x[1]}</span></button>`).join('')}</div></div>`);
  v.querySelectorAll('[data-dp]').forEach(b=>b.onclick=()=>{const x=PRE.find(y=>y[0]==b.dataset.dp);DEMO.accent=x[2].ac;Object.assign(DEMO.theme,{tc:x[2].tc,bgc:x[2].bgc,cc:x[2].cc,ic:x[2].ic,bgg:{a:x[2].ic,b:x[2].bgc,d:160}});route()});
 }
 /* Анх удаа орж ирсэн, нэвтрээгүй зочинд "өөрийнхөөрөө үүсгэх үү" гэсэн жижиг санал (нэг удаа, хаагдана). Эзэн нь унтрааж болно (theme.noad). */
 if(!demo&&!own&&!user&&!t.noad){let seen=1;try{seen=localStorage.adSeen}catch{}if(!seen){const shw=()=>{if(document.querySelector('#ent,.dlgb,.bad3')||!v.isConnected)return setTimeout(shw,1500);
   try{localStorage.adSeen=1}catch{}const a=document.createElement('div');a.className='bad3';a.setAttribute('role','complementary');
   a.innerHTML=`<span class="bai">b</span><span class="bat"><b>Танд ч ийм хуудас хэрэгтэй юу?</b><small>biof дээр үнэгүй, 1 минутад үүсгэнэ.</small></span><a href="/?ref=${e(p.username)}" class="bago">Үүсгэх</a><button type="button" class="g bax" aria-label="Хаах">${ic('x',14)}</button>`;
   document.body.append(a);requestAnimationFrame(()=>a.classList.add('in'));
   const bye=()=>{a.classList.remove('in');setTimeout(()=>a.remove(),400)};a.querySelector('.bax').onclick=bye;setTimeout(()=>{if(a.isConnected)bye()},14000)};
  setTimeout(shw,7000)}}
 if(!demo){const w=document.createElement('a');w.className='wm';w.href='/';w.textContent='biof';w.style.color=k.tc;document.body.append(w)}
 if(PRESENCE_ON&&p.presence_id)presence(v.querySelector('#pres'),p.presence_id);
 const cdEl=v.querySelector('.cdn[data-at]');if(cdEl){const at=cdEl.dataset.at,cv=cdEl.querySelector('.cdv');clearInterval(window.CDI);window.CDI=setInterval(()=>{if(!cv.isConnected){clearInterval(window.CDI);return}cv.innerHTML=cdInner(at);if(!cdParts(at))clearInterval(window.CDI)},1000)}
 if(!RM&&TRAILS.some(x=>x[0]==t.trail&&x[0]!='none')&&matchMedia('(pointer:fine)').matches)trail(t.trail,k.ac);
 const nmEl=v.querySelector('h2.nm[data-full]');if(nmEl){const s=[...nmEl.dataset.full];let i=0;nmEl.classList.add('typing');const iv=setInterval(()=>{if(!nmEl.isConnected){clearInterval(iv);return}nmEl.textContent=s.slice(0,++i).join('');if(i>=s.length){clearInterval(iv);setTimeout(()=>nmEl.classList.remove('typing'),1600)}},90)}
 if(t.tw){const el=v.querySelector('#bio'),s=[...String(p.bio||'')];let i=0;const iv=setInterval(()=>{if(!el||!el.isConnected){clearInterval(iv);return}el.textContent=s.slice(0,++i).join('');if(i>=s.length)clearInterval(iv)},40)}
 if(t.tl&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const c=v.querySelector('#pcard');if(c)tilt(c,t.tlm)}
 let lc=+p.likes;
 /* Төрсөн өдөр: өнөөдөр бол нэг удаа конфетти */
 if(bdToday(p.theme)&&!RM){let k2='bd'+(p.id||p.username);try{if(!sessionStorage[k2]){sessionStorage[k2]=1;const a=document.querySelector('#pcard .av');if(a)setTimeout(()=>{confetti(a,k.ac);setTimeout(()=>confetti(a,k.ac),350)},700)}}catch{}}
 $('#lk').onclick=async()=>{
  const was0=!$('#lk').classList.contains('g');if(!was0&&(demo||user)&&!RM)confetti($('#lk'),k.ac);
  const b=$('#lk'),c=$('#lc');
  if(demo){lc+=b.classList.contains('g')?1:-1;c.textContent=lc;b.classList.toggle('g');return}
  if(!user)return login('signup');
  if(!cool('like',600))return;
  lkT=1;const was=!b.classList.contains('g');lc+=was?-1:1;c.textContent=lc;b.className=(was?'g':'')+' pop';
  const{data,error}=await sb.rpc('toggle_like',{pid:p.id});
  if(!error&&data!=null&&data!==was)plSet(!!data,following);
  if(error||data==null||data===was){lc+=was?1:-1;c.textContent=lc;b.className=was?'':'g';if(error||data==null)toast(ERR.rate)}};
 const fw=v.querySelector('#fw');
 if(fw)fw.onclick=async()=>{
  if(!user)return login('signup');if(!cool('follow',800))return;lkT=1;
  const was=fw.classList.contains('g'),fc=v.querySelector('#fc');
  const set=on=>{fw.className=on?'g':'';fw.innerHTML=ic(on?'check':'plus',16)+'<span>'+(on?'Дагаж байна':'Дагах')+'</span>'};
  set(!was);
  const{data,error}=await sb.rpc('toggle_follow',{p_pid:p.id});
  if(error||data==null){set(was);return toast(error?'Одоогоор дагах боломжгүй байна':ERR.rate)}
  set(data);plSet(liked,!!data);p.followers=Math.max(0,(p.followers||0)+(data?1:-1));if(fc)fc.textContent=p.followers;else if(data){const ch=v.querySelector('.chip');if(ch)ch.insertAdjacentHTML('afterend',`<span class="chip">${ic('users',16)}<span id="fc">${p.followers}</span></span>`)}};
 if(plk)Promise.all([sb.from('likes').select('user_id').eq('profile_id',p.id).eq('user_id',me.id).maybeSingle(),own||p.followers==null?{data:null}:sb.from('follows').select('followee').eq('follower',me.id).eq('followee',p.id).maybeSingle()]).then(([a,b])=>{
  if(lkT||!v.isConnected||a.error)return;const l=!!a.data,f=!!(b&&b.data),k1=$('#lk');if(l!==liked&&k1)k1.className=l?'':'g';
  if(f!==following&&fw){fw.className=f?'g':'';fw.innerHTML=ic(f?'check':'plus',16)+'<span>'+(f?'Дагаж байна':'Дагах')+'</span>'}plSet(l,f)}).catch(()=>{});
 if(later){let tch=0;addEventListener('pointerdown',()=>{tch=1},{once:true,signal:window.RC.signal});const sg=window.RC.signal;
  later.then(n=>{if(sg.aborted)return;const same=pfSig(n)===pfSig(p);pfSet(name,n&&!n.banned?n:null);
   if(!same){if(!tch||!n||n.banned||n.hidden)route();return}
   if(!lkT&&+n.likes!==lc){lc=+n.likes;const x=$('#lc');if(x)x.textContent=lc}
   const vn=v.querySelector('#vn');if(vn&&+n.views>+vn.textContent)vn.textContent=n.views;
   const fc=v.querySelector('#fc');if(fc&&!lkT&&n.followers)fc.textContent=n.followers;p.views=n.views;p.likes=n.likes;p.followers=n.followers}).catch(()=>{})}
 $('#sh').onclick=()=>shareUrl(location.origin+'/'+p.username,(p.display_name||p.username)+' · biof');
 const qb=v.querySelector('#qrb');if(qb)qb.onclick=()=>qrDlg(location.origin+'/'+p.username,p.username,k.ac);
 const rp=v.querySelector('#rp');if(rp)rp.onclick=()=>reportDlg(p);
 /* Шинэ жилийн захидал (letters.js-ийг дарахад л ачаална) */
 if(!demo&&p.id&&nySeason()&&(own||!(p.theme&&p.theme.nyoff))){const pc=v.querySelector('#pcard');if(pc){
  pc.insertAdjacentHTML('beforeend',own?`<a class="nyb" href="/letters">${ic('mail',18)}<span>Миний шинэ жилийн захидлууд</span>${ic('arrow',14)}</a>`:nyOn()?`<button type="button" class="nyb" id="nyw">${ic('mail',18)}<span>Шинэ жилийн захидал бичих</span>${ic('arrow',14)}</button>`:'');
  const w=pc.querySelector('#nyw'),nw=()=>(typeof nyWrite=='function'?Promise.resolve():loadJs('letters')).then(()=>nyWrite(p)).catch(x=>toast(x.message));
  if(w){w.onclick=nw;if(new URLSearchParams(location.search).get('ny')=='1'){if(user)history.replaceState(0,'',location.pathname);setTimeout(nw,700)}}}}
 const sts=v.querySelector('.stt2[data-sts]');if(sts&&!RM){let L=[];try{L=JSON.parse(sts.dataset.sts)}catch{}let i=0;clearInterval(window.STI);window.STI=setInterval(()=>{if(!sts.isConnected){clearInterval(window.STI);return}sts.classList.add('swp2');setTimeout(()=>{i=(i+1)%L.length;sts.textContent=L[i];sts.classList.remove('swp2')},260)},3200)}
 const tzb=v.querySelector('[data-tz]');if(tzb){clearInterval(window.TZI);window.TZI=setInterval(()=>{if(!tzb.isConnected){clearInterval(window.TZI);return}tzb.textContent=tzNow(tzb.dataset.tz)},15000)}
 /* Дуу: хуудас нээгдмэгц урьдчилан ачаална; орох дэлгэц дарахад видео ба дууг 0-ээс зэрэг эхлүүлнэ.
    Дуу нь видеоноос гаргасан (урт нь ойролцоо) бол тоглож байх хугацаанд видеотой тааруулна. */
 const hasEnt=!t.noent&&(t.enter||cu(t.music));
 if(cu(t.music)){
  aud=new Audio();aud.preload=hasEnt?'auto':'metadata';aud.src=t.music;aud.loop=true;aud.volume=.5;if(hasEnt)try{aud.load()}catch{}
  const setI=()=>{const b=v.querySelector('#mp');if(b)b.innerHTML=ic(aud&&!aud.paused?'pause':'play',18)};
  aud.addEventListener('play',setI);aud.addEventListener('pause',setI);
  $('#mp').onclick=()=>{aud.paused?aud.play().then(sync).catch(()=>{}):aud.pause()};
  const vs=v.querySelector('#vol');if(vs)vs.oninput=ev=>{aud.volume=ev.target.value}}
 const bvid=()=>document.querySelector('video.bgv');
 const same=()=>{const bv=bvid();return!!(aud&&bv&&isFinite(aud.duration)&&isFinite(bv.duration)&&Math.abs(aud.duration-bv.duration)<1.5)};
 function sync(){const bv=bvid();if(!same()||aud.paused||bv.paused)return;const dt=aud.currentTime-bv.currentTime;if(Math.abs(dt)>.12&&Math.abs(dt)<aud.duration-1)aud.currentTime=Math.min(bv.currentTime,aud.duration-.05)}
 {const bv=bvid();if(bv&&aud){let last=0;bv.addEventListener('timeupdate',()=>{if(bv.currentTime+.5<last)sync();last=bv.currentTime});clearInterval(window.SYI);window.SYI=setInterval(()=>{if(!aud||!bv.isConnected){clearInterval(window.SYI);return}sync()},2000)}}
 const ready=(m,ms)=>m&&m.readyState<3&&!m.error?new Promise(ok=>{const f=()=>ok();m.addEventListener('canplaythrough',f,{once:true});m.addEventListener('canplay',f,{once:true});m.addEventListener('error',f,{once:true});setTimeout(f,ms)}):Promise.resolve();
 const startAll=el=>{
  const bv=bvid();if(el)el.classList.add('ld');
  /* iPhone: дууг дарсан агшинд (gesture дотор) дуугүй эхлүүлж "нээнэ", бэлэн болмогц хоёуланг 0-д аваачиж дууг нээнэ */
  if(aud){aud.muted=true;aud.play().catch(()=>{})}if(bv)bv.play().catch(()=>{});
  return Promise.all([ready(aud,3000),ready(bv,3000)]).then(()=>{
   if(bv){try{bv.currentTime=0;bv.addEventListener('seeked',sync,{once:true})}catch{}}
   if(aud){try{aud.currentTime=0}catch{}aud.muted=false;if(aud.paused)aud.play().catch(()=>{})}
   setTimeout(sync,600)})};
 if(hasEnt){const d=document.createElement('div');d.id='ent';d.setAttribute('role','button');d.tabIndex=0;d.className='ent';d.style.background=k.bgc;d.style.color=k.tc;d.innerHTML='<span>'+e(t.enter||'Орохын тулд дарна уу')+'</span>';
  const pc0=v.querySelector('#pcard.go');if(pc0)pc0.classList.remove('go');
  d.onclick=async()=>{if(d.dataset.on)return;d.dataset.on=1;await startAll(d);d.classList.add('out');setTimeout(()=>d.remove(),350);if(pc0)pc0.classList.add('go')};d.onkeydown=ev=>{if(ev.key=='Enter'||ev.key==' '){ev.preventDefault();d.click()}};document.body.append(d)}
 else if(aud){/* орох дэлгэцгүй: хөтөч зөвшөөрвөл шууд, үгүй бол эхний товшилтоор */
  aud.play().then(sync).catch(()=>{const go1=()=>{if(aud&&aud.paused)aud.play().then(sync).catch(()=>{})};document.addEventListener('pointerdown',go1,{once:true,signal:window.RC?window.RC.signal:undefined})})}
 if(!demo){
  let vid=localStorage.vid;if(!vid){const r=crypto.getRandomValues(new Uint8Array(16));r[6]=r[6]&15|64;r[8]=r[8]&63|128;const h=[...r].map(x=>x.toString(16).padStart(2,'0')).join('');vid=localStorage.vid=h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20)}
  sb.rpc('add_view',{pid:p.id,v:vid}).then(r=>{
   if(r.error){console.warn('add_view',r.error.message);if(me&&me.role=='admin')toast('Үзэлт: '+r.error.message);return}
   if(r.data!=null){const n=v.querySelector('#vn');if(n)n.textContent=r.data;const c=pfGet(name);if(c){c.views=r.data;pfSet(name,c)}}});
 }
}
