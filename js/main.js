const V='41';const T0=document.title;
const NEED={home:['board','home'],settings:['card','upload','tour','settings'],admin:['admin'],board:['board'],tutorial:['tutorial'],updates:['updates'],status:['status'],profile:['card','profile'],letters:['letters']};
const PROBE={card:'cardHTML',upload:'up',tour:'startTour',settings:'settings',home:'home',profile:'profile',admin:'admin',board:'board',tutorial:'tutorial',updates:'updates',status:'statusPage',letters:'letters'};
const loadJs=s=>new Promise((ok,no)=>{const x=document.createElement('script');x.src='/js/'+s+'.js?v='+V;x.onload=ok;x.onerror=()=>no(Error('Файл олдсонгүй: /js/'+s+'.js. GitHub дээр js хавтас руу оруулсан эсэхээ шалгана уу.'));document.head.append(x)});
async function ensure(P){for(const s of NEED[P]||[]){if(typeof window[PROBE[s]]!='function')await loadJs(s);if(typeof window[PROBE[s]]!='function')throw Error('/js/'+s+'.js ачаалагдсангүй')}}
let DOWN=false;
async function doRoute(){
 if(window.RC)window.RC.abort();window.RC=new AbortController();
 document.body.style.cssText='';clearInterval(window.TT);clearInterval(window.CDI);clearInterval(window.PI);clearInterval(window.PJ);clearInterval(window.TZI);clearInterval(window.SYI);clearInterval(window.STI);

 document.querySelectorAll('.cft,.fxp,.bgv,#ent,.wm,.tour,.tip2,.bad3,.lgm,.mnu,.mnbk,.dlgb,.hbn').forEach(x=>x.remove());
 if(aud){aud.pause();aud=null}
 document.documentElement.style.setProperty('--a','#e2b858');document.documentElement.style.removeProperty('--ic');document.title=T0;setMeta();
 document.body.classList.toggle('prof',document.body.dataset.p=='profile');document.body.classList.remove('ucur');
 const p=decU(location.pathname.slice(1)).toLowerCase().replace(/\/$/,'').replace(/\.html$/,'');
 const P=document.body.dataset.p,FT=foot();
 if(DOWN&&P!='status'&&P!='doc'){downPage('db');return}
 if(P=='doc'){window.DOC=window.DOC||app.innerHTML;app.innerHTML=bar()+DOC+FT;return}
 /* SEO хуудас: урьдчилан бэлдсэн (static) профайлыг бүрэн хувилбар бэлэн болтол харуулсаар байна (Google ч, хүн ч хоосон загвар харахгүй) */
 const hold=P=='profile'?app.querySelector('main.seo'):P=='home'?app.querySelector('main.pre'):null;
 if(hold&&hold.matches('.pre')&&!nySeason())hold.querySelector('.nyban')?.remove();
 app.innerHTML=(P=='profile'?'':bar())+'<div class="w" id="v"></div>'+(P=='profile'?'':FT);
 const v=$('#v');if(hold){v.hidden=true;v.before(hold)}else v.innerHTML='<div class="card sk"></div>';
 try{
  if(me&&me.banned&&['home','settings','admin','tutorial'].includes(P)){await banPage(v);return}
  await ensure(P);
  if(P=='home')await home(v);else if(P=='settings')await settings(v);else if(P=='admin')await admin(v);else if(P=='board')await board(v);else if(P=='tutorial')await tutorial(v);else if(P=='status')await statusPage(v);else if(P=='updates')updates(v);else if(P=='letters')await letters(v);else await profile(v,p);
  if(hold){hold.remove();v.hidden=false}
 }catch(x){
  if(hold){hold.remove();v.hidden=false}
  if(P!='status'&&!(await health())){DOWN=true;downPage('db');return}
  v.innerHTML='<div class="card">Алдаа гарлаа: '+e(x.message)+'<br><br><button type="button">Дахин ачаалах</button></div>';
  const b=v.querySelector("button");if(b)b.onclick=()=>location.reload()
 }
}
let q=Promise.resolve();
const route=()=>q=q.then(doRoute).catch(x=>toast('Алдаа: '+(x.message||x)));
let ready=false;
sb.auth.onAuthStateChange((_,s)=>{if(ready&&(s?.user?.id||null)!==(user?.id||null))setTimeout(async()=>{try{await loadMe()}catch{}route();if(me){setTimeout(()=>termsCheck().catch(()=>{}).then(()=>nameCheck()),1200);setTimeout(()=>pushAuto(true).catch(()=>{}),6000)}},0)});
if(!document.querySelector('link[rel=icon]'))document.head.insertAdjacentHTML('beforeend','<link rel="icon" href="/favicon.svg">');
if(/error_description/.test(location.hash+location.search)){
 const m=decU(((location.hash+location.search).match(/error_description=([^&]*)/)?.[1]||'').replace(/\+/g,' ')).slice(0,160);
 toast(/registration_closed|daily_limit|Database error/i.test(m)?'Одоогоор шинэ бүртгэл авах боломжгүй байна. Маргааш дахин оролдоно уу.':'Нэвтэрч чадсангүй: '+(m||'алдаа'));history.replaceState(0,'',location.pathname)}
/* Эхлэл: сервер амьд эсэх ба хэрэглэгчийг зэрэг шалгана. Сервер унтарсан бол засварын хуудас. */
/* Эхний зураг: толгой хэсэг + араг (skeleton). Дараа нь бодит агуулга яг ижил байрлалд орно → layout shift үгүй */
if(document.body.dataset.p!='doc'&&!app.querySelector('main.seo,main.pre'))app.innerHTML=(document.body.dataset.p=='profile'?'':bar())+'<div class="w" id="v"><div class="card sk"></div></div>';
/* Орчуулга: зөвхөн English/Русский үед толь бичгийг ачаална */
const I18P=LANG!='mn'?loadJs('i18n').catch(x=>console.warn('i18n',x)):null;
(async()=>{
 const P0=document.body.dataset.p,tmo=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('timeout')),ms))]);
 /* Хурдан эхлэл: хэрэглэгчийг ачаалмагц хуудсаа зурна. Сервер шалгалт ард нь зэрэг явна. */
 const hp=P0=='doc'?Promise.resolve(true):health();
 const lm=await tmo(loadMe(),15000).then(()=>null,x=>x);
 if(lm){const h=await hp;if(!h&&P0!='status')DOWN=true;else if(lm.message!='timeout')console.warn('loadMe',lm)}
 if(I18P)await I18P;
 ready=true;route();
 if(me)setTimeout(()=>pushAuto(!['doc','profile'].includes(P0)).catch(()=>{}),4000);
 if(user)setTimeout(()=>emailSync().catch(()=>{}),3000);
 if(me&&P0!='doc')setTimeout(()=>termsCheck().catch(()=>{}).then(()=>nameCheck()),1200);
 if(!lm)hp.then(h=>{if(!h&&P0!='status'&&P0!='doc'&&!DOWN){DOWN=true;downPage('db')}});
})();
/* Апп (PWA): service worker бүртгэх, суулгах товч */
if('serviceWorker' in navigator&&location.protocol=='https:')addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
addEventListener('appinstalled',()=>{window.BIP=null;document.documentElement.classList.remove('can-install');toast('biof апп суулаа!')});

/* Шинэ хувилбар гарвал (version.json) нээлттэй хуудсанд мэдэгдэж, хадгалаагүй өөрчлөлтийг хадгалаад дахин ачаална */
let UPD=0,SNZ=0;
async function checkVer(){
 if(UPD||Date.now()<SNZ||document.hidden||!navigator.onLine)return;
 try{const r=await fetch('/version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const j=await r.json();if(!j||!j.v||String(j.v)===V)return;/* Энэ хувилбар руу аль хэдийн дахин ачаалсан ч хуучин файл ирсэн бол (кэш) дахин дахин ачаалахгүй */
  let done='';try{done=sessionStorage.updV||''}catch{}if(done!==String(j.v))showUpdate(j)}catch{}
}
function showUpdate(j){
 if(UPD)return;UPD=1;
 const X=typeof LANG!='undefined'?(LANG=='en'?1:LANG=='ru'?2:0):0,T=(m,en,ru)=>[m,en,ru][X];
 const title=Array.isArray(j.t)?(j.t[X]||j.t[0]):'';
 const d=document.createElement('div');d.className='updb';d.setAttribute('role','status');
 d.innerHTML=`<div class="updi">${ic('spark',22)}</div><div class="updt"><b>${T('Шинэчлэлт гарлаа!','Update available!','Доступно обновление!')}</b><small>${title?e(title)+' · ':''}${T('Таны өөрчлөлтүүд хадгалагдаж, хэвээр үлдэнэ.','Your changes are kept.','Ваши изменения сохранятся.')}</small><div class="updp"><i></i></div></div><div class="upda"><button type="button" id="updn">${T('Одоо шинэчлэх','Update now','Обновить')}</button><button type="button" class="g" id="updl">${T('Дараа','Later','Позже')}</button></div>`;
 document.body.append(d);requestAnimationFrame(()=>d.classList.add('in'));
 const go2=()=>{try{sessionStorage.updV=String(j.v)}catch{}try{if(typeof saveDraft=='function')saveDraft(true)}catch{}window.onbeforeunload=null;d.querySelector('#updn').disabled=true;d.querySelector('#updn').innerHTML='<span class="spin sm"></span>'+T('Ачаалж байна…','Reloading…','Загрузка…');setTimeout(()=>location.reload(),350)};
 let left=10;const bar=d.querySelector('.updp i');bar.style.animationDuration=left+'s';
 const busyUp=()=>document.querySelector('.dz .spin,.dlgb,.tour,.lgd');
 const tm=setInterval(()=>{if(busyUp()){bar.style.animationPlayState='paused';return}bar.style.animationPlayState='running';if(--left<=0){clearInterval(tm);go2()}},1000);
 d.querySelector('#updn').onclick=()=>{clearInterval(tm);go2()};
 d.querySelector('#updl').onclick=()=>{clearInterval(tm);d.classList.remove('in');setTimeout(()=>d.remove(),300);UPD=0;SNZ=Date.now()+6e5};
}
setTimeout(checkVer,20000);setInterval(checkVer,18e4);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkVer()});
