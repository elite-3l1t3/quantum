/* Дундын UI: custom цонх, холбоос баталгаажуулалт, тэмдгийн тайлбар, click эффект, курсор, цэс, хамгаалалт, хэл, JPG */
function dlg(o){
 return new Promise(res=>{
  const d=document.createElement('div');d.className='dlgb';
  d.innerHTML=`<div class="dlg${o.wide?' wide':''}" role="dialog" aria-modal="true">${o.icon===false?'':`<div class="dlgi${o.danger?' risk':''}">${ic(o.icon||'spark',26)}</div>`}<h3>${e(o.title||'')}</h3>${o.html||(o.body?`<p class="mu">${e(o.body)}</p>`:'')}${o.input?`<input class="dli" maxlength="${o.input.max||300}" placeholder="${e(o.input.placeholder||'')}" value="${e(o.input.value||'')}" autocomplete="off">`:''}<div class="act dla"><button type="button" class="g" data-r="0">${e(o.cancel||'Болих')}</button><button type="button" class="${o.danger?'dng':''}" data-r="1">${e(o.ok||'Тийм')}</button></div></div>`;
  const no=o.input||o.collect?null:false;
  /* collect(d) нь утга буцаана; undefined буцаавал цонх хаагдахгүй (шалгалт) */
  const ok=()=>{const v=o.collect?o.collect(d):(o.input?d.querySelector('.dli').value.trim():true);if(v!==undefined)done(v)};
  const done=v=>{d.classList.add('out');setTimeout(()=>d.remove(),180);document.removeEventListener('keydown',kd);res(v)};
  const kd=ev=>{if(ev.key=='Escape')done(no);else if(ev.key=='Enter'&&o.input&&document.activeElement&&document.activeElement.classList.contains('dli'))ok()};
  d.onclick=ev=>{if(ev.target==d){done(no);return}const b=ev.target.closest('[data-r]');if(b){if(b.dataset.r=='1')ok();else done(no)}};
  document.addEventListener('keydown',kd);document.body.append(d);
  if(o.wire)o.wire(d);
  const i=d.querySelector('.dli');if(i)setTimeout(()=>i.focus(),60);
 });
}
/* Сонголтын жагсаалт (radio) */
const optsHTML=(name,L,cur)=>`<div class="opts">${L.map(x=>`<label class="opt"><input type="radio" name="${name}" value="${e(x[0])}"${x[0]==cur?' checked':''}><span>${x[2]?ic(x[2],18):''}<b>${e(x[1])}</b>${x[3]?`<small>${e(x[3])}</small>`:''}</span></label>`).join('')}</div>`;
/* Гадны холбоос: баталгаажсан (мэдэгдэж буй платформын https) холбоосыг асуухгүй нээнэ */
async function linkGo(url){
 let host='',https=false,mail=false,trusted=false;
 try{
  if(/^mailto:/i.test(url)){mail=true;host=url.slice(7)}
  else{const u=new URL(url);host=u.hostname;https=u.protocol=='https:';trusted=https&&!!HOST[host.replace(/^www\./,'')]}
 }catch{}
 if(trusted){window.open(url,'_blank','noopener,noreferrer');return}
 const ok=await dlg({icon:mail?'link':(https?'lock':'alert'),danger:!https&&!mail,title:'Гадны холбоос руу орох гэж байна',
  html:`<div class="lkc ${https||mail?'safe':'risk'}"><b>${e(host)}</b><span>${mail?ic('link',16)+' Имэйл илгээх холбоос':https?ic('lock',16)+' HTTPS — шифрлэгдсэн, аюулгүй холболт':ic('alert',16)+' HTTP — шифрлэгдээгүй, аюултай байж болно'}</span></div><p class="mu">Энэ холбоосыг хуудасны эзэн оруулсан. Итгэлтэй байна уу?</p>`,ok:'Үргэлжлүүлэх',cancel:'Болих'});
 if(ok)window.open(url,'_blank','noopener,noreferrer');
}
/* Тэмдгийн тайлбар: дарахад гарна; тэр тэмдгийг дахин эсвэл өөр газар дарахад, гүйлгэхэд, Esc-д хаагдана */
let tipT=0,lpT=0,tipEl=null,lpAt=0;
function hideTip(){clearTimeout(tipT);const t=document.querySelector('.tip2');if(t)t.remove();if(tipEl)tipEl.removeAttribute('aria-describedby');tipEl=null}
function showTip(el){
 hideTip();
 const d=document.createElement('div');d.className='tip2';d.id='tip2';d.setAttribute('role','tooltip');d.textContent=el.dataset.d||'';document.body.append(d);
 const r=el.getBoundingClientRect(),w=d.offsetWidth,h=d.offsetHeight;
 d.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';
 d.style.top=(r.top-h-10<8?r.bottom+10:r.top-h-10)+'px';
 tipEl=el;el.setAttribute('aria-describedby','tip2');tipT=setTimeout(hideTip,8000);
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest&&ev.target.closest('.bd[data-d]');
 if(b){if(Date.now()-lpAt<700)return;if(tipEl===b&&document.querySelector('.tip2'))hideTip();else showTip(b);return}
 if(tipEl)hideTip();
});
document.addEventListener('pointerdown',ev=>{const b=ev.target.closest&&ev.target.closest('.bd[data-d]');if(b&&ev.pointerType!='mouse'){clearTimeout(lpT);lpT=setTimeout(()=>{if(tipEl!==b){showTip(b);lpAt=Date.now()}},450)}},{passive:true});
document.addEventListener('keydown',ev=>{if(ev.key=='Escape'&&tipEl)hideTip();else if((ev.key=='Enter'||ev.key==' ')&&ev.target.matches&&ev.target.matches('.bd[data-d]')){ev.preventDefault();tipEl===ev.target?hideTip():showTip(ev.target)}});
addEventListener('scroll',()=>{if(tipEl)hideTip()},{passive:true});
['pointerup','pointercancel','pointermove'].forEach(t=>document.addEventListener(t,()=>clearTimeout(lpT),{passive:true}));
/* Click хийсэн газар эффект (тусдаа хайрцагт тул утсан дээр хуудас хөдлөхгүй) + курсор */
(function(){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const box=document.createElement('div');box.className='ripc';document.body.append(box);
 document.addEventListener('pointerdown',ev=>{const r=document.createElement('i');r.className='rip';r.style.left=ev.clientX+'px';r.style.top=ev.clientY+'px';box.append(r);setTimeout(()=>r.remove(),700)},{passive:true});
 let c=null,x=0,y=0,f=0;
 addEventListener('pointermove',ev=>{
  if(ev.pointerType=='touch')return;
  if(document.body.classList.contains('ucur')){if(c)c.classList.remove('show');return}
  if(!c){c=document.createElement('i');c.className='cur';box.append(c)}
  x=ev.clientX;y=ev.clientY;
  if(f)return;
  f=requestAnimationFrame(()=>{f=0;c.style.transform='translate3d('+x+'px,'+y+'px,0)';c.classList.add('show');const t=ev.target;c.classList.toggle('cbig',!!(t&&t.closest&&t.closest('a,button,.dz,.pb,.fqh,.bd,.tile')))});
 },{passive:true});
 document.addEventListener('mouseleave',()=>{if(c)c.classList.remove('show')});
})();
/* Зураг, бичлэг татахаас сэргийлэх (бүрэн хамгаалалт биш, зөвхөн саад) */
document.addEventListener('contextmenu',ev=>{const t=ev.target;if(t.closest&&t.closest('img,video,.av,.bgv,.pt,.lk')&&!t.closest('input,textarea'))ev.preventDefault()});
document.addEventListener('dragstart',ev=>{if(ev.target.closest&&ev.target.closest('img,video'))ev.preventDefault()});
/* Гурван зураасан цэс */
function menuItems(){
 const L=[['/','home','Нүүр'],['#search','search','Хүн хайх'],['/leaderboard','trophy','Тэргүүлэгчид'],['/updates','bolt','Шинэчлэлт'],['/tutorial','spark','Заавар'],['/a','eye','Жишээ хуудас'],['/status','pulse','Статус'],['#plus','spark','biof+']];
 if(typeof me!='undefined'&&me){L.unshift(['/settings','user','Миний самбар']);if(me.role=='admin')L.splice(1,0,['/admin','shield','Админ самбар']);else if(me.role=='moderator')L.splice(1,0,['/admin','shield','Модератор самбар'])}
 if(!matchMedia('(display-mode: standalone)').matches)L.push(['#install','phone','Апп суулгах']);
 L.push(['/tos','link','Үйлчилгээний нөхцөл'],['/privacy','lock','Нууцлалын бодлого']);
 return L;
}
function closeMenu(){document.querySelectorAll('.mnu,.mnbk').forEach(x=>{x.classList.add('out');setTimeout(()=>x.remove(),200)});const b=document.getElementById('mnb');if(b)b.setAttribute('aria-expanded','false')}
document.addEventListener('click',ev=>{
 const b=ev.target.closest&&ev.target.closest('#mnb');
 if(b){
  if(document.querySelector('.mnu')){closeMenu();return}
  const k=document.createElement('div');k.className='mnbk';
  const m=document.createElement('div');m.className='mnu';
  m.innerHTML=`<div class="mnh"><b>biof</b><span class="mu">Bio Flex</span><button class="g mnx" type="button" aria-label="Хаах">${ic('x',18)}</button></div>`+menuItems().map((x,i)=>`<a href="${x[0]}"${x[0]=='#search'?' data-search="1"':x[0]=='#install'?' data-install="1"':x[0]=='#plus'?' data-plus="1"':''} style="--i:${i}">${ic(x[1],20)}<span>${x[2]}</span>${x[0]=='/updates'&&typeof updNew=='function'&&updNew()?'<i class="mdot"></i>':''}</a>`).join('');
  document.body.append(k,m);b.setAttribute('aria-expanded','true');return;
 }
 if(ev.target.closest&&(ev.target.closest('.mnbk')||ev.target.closest('.mnx')||ev.target.closest('.mnu a')))closeMenu();
});
document.addEventListener('keydown',ev=>{if(ev.key=='Escape')closeMenu()});
/* Хэл сонгох цэс */
document.addEventListener('click',ev=>{
 const old=document.querySelector('.lgm');
 const b=ev.target.closest&&ev.target.closest('#lgs');
 if(old){old.remove();if(b)return}
 if(b){
  const r=b.getBoundingClientRect(),m=document.createElement('div');m.className='lgm';
  m.innerHTML=[['mn','Монгол'],['en','English'],['ru','Русский']].map(x=>`<button type="button" data-l="${x[0]}" class="${(localStorage.lang||'mn')==x[0]?'on':''}">${x[1]}</button>`).join('');
  m.style.top=(r.bottom+8)+'px';m.style.left=Math.max(8,Math.min(innerWidth-150,r.right-140))+'px';
  m.onclick=e2=>{const l=e2.target.closest('[data-l]');if(l){localStorage.lang=l.dataset.l;location.reload()}};
  document.body.append(m);
 }
});
/* Дэмжлэг: данс хуулах */
const ACC='MN620050099106666308';
const supportHTML=()=>`<div class="sup plusp rv" id="support"><span class="cup">${ic('spark',34)}</span><div class="supb"><h3>biof+ — biof-ийг дэмжих</h3><p class="mu">biof-ийг үнэгүй байлгахад тусалж, хариуд нь хуудсандаа онцгой төрх аваарай. Pay-to-win биш: тэргүүлэгчид, хайлтад давуу тал өгөхгүй.</p><ul class="pk">${PERKS.slice(0,4).map(x=>`<li>${ic(x[0],16)}<span>${x[1]}</span></li>`).join('')}</ul><button type="button" class="wide2" data-plus="1">${ic('spark',18)}biof+ авах · 1,500₮-өөс</button></div></div>`;
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-cpy]');if(!b)return;try{navigator.clipboard.writeText(ACC)}catch{}b.innerHTML=ic('check',16)+'Хуулагдлаа';toast('Данс хуулагдлаа. Баярлалаа!');setTimeout(()=>{b.innerHTML=ic('copy',16)+'Хуулах'},2200)});
/* Load/error: жинхэнэ платформын логог CDN-ээс авна, олдохгүй бол тэмдэглэгээ үлдэнэ */
document.addEventListener('load',ev=>{const t=ev.target;if(t&&t.classList&&t.classList.contains('si')&&t.parentNode)t.parentNode.classList.add('ok')},true);
document.addEventListener('error',ev=>{const t=ev.target;if(t&&t.classList&&t.classList.contains('si'))t.remove()},true);

/* Хэрэглэгч хайх (нэр эсвэл @хаяг) */
async function searchUsers(q){
 q=String(q||'').trim().replace(/^@/,'');if(q.length<2)return[];
 const r=await sb.rpc('search_users',{q});
 if(!r.error)return r.data||[];
 const c=q.toLowerCase().replace(/[^a-z0-9_ёөүа-я .-]/gi,'');if(c.length<2)return[];
 const f=await sb.from('profiles').select('bid,username,display_name,avatar_url,views,badges').not('username','is',null).or('username.ilike.'+c+'%,display_name.ilike.%'+c+'%').order('views',{ascending:false}).limit(12);
 return(f.data||[]).map(p=>({...p,verified:(p.badges||[]).some(x=>String(x).toLowerCase()=='verified')}));
}
const srRow=p=>`<a href="/${e(p.username)}">${av(p)}<span><b>${e(p.display_name||p.username)}${p.verified?` <span class="vb">${ic('badge',15)}</span>`:''}</b><small>@${e(p.username)} · ${ic('eye',12)} ${p.views||0}</small></span></a>`;
function searchDlg(){
 if(document.querySelector('.srd'))return;
 const d=document.createElement('div');d.className='dlgb srd';
 d.innerHTML=`<div class="dlg" role="dialog" aria-modal="true"><h3>Хүн хайх</h3><div class="sri">${ic('search',18)}<input id="srq" maxlength="30" placeholder="Нэр эсвэл @хаяг" autocomplete="off" autocapitalize="none" spellcheck="false"></div><div class="srl" id="srl"><p class="mu" style="text-align:center;padding:10px">Дор хаяж 2 үсэг бичнэ үү</p></div><div class="act"><button type="button" class="g" data-x="1">Хаах</button></div></div>`;
 const close=()=>{d.classList.add('out');setTimeout(()=>d.remove(),180);document.removeEventListener('keydown',kd)};
 const kd=ev=>{if(ev.key=='Escape')close()};
 d.onclick=ev=>{if(ev.target==d||ev.target.closest('[data-x]'))close()};
 document.addEventListener('keydown',kd);document.body.append(d);
 const i=d.querySelector('#srq'),L=d.querySelector('#srl');let t=0,n=0;
 i.oninput=()=>{clearTimeout(t);const q=i.value;if(q.trim().replace(/^@/,'').length<2){L.innerHTML='<p class="mu" style="text-align:center;padding:10px">Дор хаяж 2 үсэг бичнэ үү</p>';return}
  L.innerHTML='<p class="mu" style="text-align:center;padding:10px">Хайж байна…</p>';
  t=setTimeout(async()=>{const my=++n,R=await searchUsers(q).catch(()=>[]);if(my!=n||!L.isConnected)return;L.innerHTML=R.map(srRow).join('')||'<p class="mu" style="text-align:center;padding:10px">Олдсонгүй</p>'},300)};
 i.onkeydown=ev=>{if(ev.key=='Enter'){const a=L.querySelector('a');if(a)location.href=a.href}};
 setTimeout(()=>i.focus(),60);
}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('#srb,[data-search]');if(b){ev.preventDefault();searchDlg()}});

/* Апп суулгах: Android/Chrome дээр шууд, iPhone дээр заавар */
async function installApp(){
 if(window.BIP){const p=window.BIP;window.BIP=null;p.prompt();try{const r=await p.userChoice;if(r&&r.outcome=='accepted')toast('Суулгаж байна…')}catch{}return}
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 dlg({icon:'phone',title:'biof-ийг апп болгох',ok:'Ойлголоо',cancel:'Хаах',html:ios?`<ol class="ins"><li>Safari-ийн доод талын <b>Хуваалцах</b> товчийг дарна</li><li><b>Add to Home Screen</b> (Нүүр дэлгэцэд нэмэх)-г сонгоно</li><li><b>Add</b> дарна. Ингээд biof апп шиг нээгдэнэ.</li></ol>`:`<ol class="ins"><li>Хөтчийн цэс (<b>⋮</b>)-ийг нээнэ</li><li><b>Install app</b> эсвэл <b>Add to Home screen</b>-г сонгоно</li><li>Ингээд biof дэлгэцэн дээр апп болж харагдана, илүү хурдан нээгдэнэ.</li></ol>`});
}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-install]');if(b){ev.preventDefault();installApp()}});
/* Хуваалцах: утсан дээр системийн хуваалцах цонх, үгүй бол хуулна */
async function shareUrl(url,title){
 if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:title||'biof',url});return true}catch(x){if(x&&x.name=='AbortError')return false}}
 try{await navigator.clipboard.writeText(url);toast('Холбоос хуулагдлаа')}catch{toast(url)}return true;
}
/* QR код (сайт дээрээ хадгалсан qrcode-generator, хэрэгтэй үед л ачаална) */
let QRL=null;
const loadQR=()=>QRL||(QRL=new Promise((ok,no)=>{if(window.qrcode)return ok(window.qrcode);const x=document.createElement('script');x.src='/js/vendor/qrcode.js?v=1.4.4';x.onload=()=>window.qrcode?ok(window.qrcode):no(Error('qr'));x.onerror=()=>{QRL=null;no(Error('QR ачаалагдсангүй'))};document.head.append(x)}));
async function qrCanvas(text,size,fg,bg){
 const Q=await loadQR(),q=Q(0,'Q');q.addData(text);q.make();
 const n=q.getModuleCount(),pad=4,cell=Math.floor(size/(n+pad*2)),S=cell*(n+pad*2),c=document.createElement('canvas');c.width=c.height=S;
 const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,S,S);x.fillStyle=fg;
 const eye=(r,cc)=>(r<7&&cc<7)||(r<7&&cc>=n-7)||(r>=n-7&&cc<7);
 const rr=(X,Y,w,h,rad)=>{x.beginPath();x.roundRect?x.roundRect(X,Y,w,h,rad):x.rect(X,Y,w,h);x.fill()};
 for(let r=0;r<n;r++)for(let cc=0;cc<n;cc++)if(q.isDark(r,cc)&&!eye(r,cc))x.fillRect((cc+pad)*cell,(r+pad)*cell,cell,cell);
 const ey=(r,cc)=>{const X=(cc+pad)*cell,Y=(r+pad)*cell;x.fillStyle=fg;x.beginPath();x.roundRect?x.roundRect(X,Y,cell*7,cell*7,cell*.6):x.rect(X,Y,cell*7,cell*7);x.fill();x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(X+cell,Y+cell,cell*5,cell*5,cell*.4):x.rect(X+cell,Y+cell,cell*5,cell*5);x.fill();x.fillStyle=fg;x.beginPath();x.roundRect?x.roundRect(X+cell*2,Y+cell*2,cell*3,cell*3,cell*.3):x.rect(X+cell*2,Y+cell*2,cell*3,cell*3);x.fill()};
 ey(0,0);ey(0,n-7);ey(n-7,0);
 return c;
}
async function qrDlg(url,name,fg){
 const L=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return(.299*v[0]+.587*v[1]+.114*v[2])/255};
 fg=/^#[0-9a-f]{6}$/i.test(fg||'')&&L(fg)<.5?fg:'#111111';
 let c;try{c=await qrCanvas(url,600,fg,'#ffffff')}catch(x){return toast(x.message||'QR алдаа')}
 const u=c.toDataURL('image/png');
 const r=await dlg({icon:'qr',title:'QR код',ok:'PNG татах',cancel:'Хаах',html:`<div class="qrw"><img src="${u}" alt="QR" width="240" height="240"></div><p class="mu sel" style="margin-top:8px">${e(url.replace(/^https?:\/\//,''))}</p><p class="mu" style="font-size:12px">Утасны камераар уншуулахад таны хуудас нээгдэнэ. Story, нэрийн хуудсандаа ашиглаарай.</p>`});
 if(r){const a=document.createElement('a');a.href=u;a.download='biof-'+(name||'qr')+'-qr.png';document.body.append(a);a.click();a.remove()}
}

/* Сайтын мэдэгдэл (админ бичнэ). 5 мин кэш, хаасныг дахин харуулахгүй */
async function showNotice(el){
 if(!el)return;let b=null;
 try{const c=JSON.parse(sessionStorage.ntc||'null');if(c&&Date.now()-c.t<3e5)b=c.b}catch{}
 if(b==null){const r=await Promise.resolve(sb.from('site_content').select('body').eq('k','notice').maybeSingle()).catch(()=>({}));b=(r&&r.data&&r.data.body)||'';try{sessionStorage.ntc=JSON.stringify({t:Date.now(),b})}catch{}}
 b=String(b||'').trim();if(!b||!el.isConnected)return;
 let h=0;for(const ch of b)h=(h*31+ch.charCodeAt(0))|0;if(localStorage.nd==String(h))return;
 el.insertAdjacentHTML('afterbegin',`<div class="ntc">${ic('bolt',18)}<span class="sel">${e(b)}</span><button type="button" class="g" aria-label="Хаах">${ic('x',14)}</button></div>`);
 const n=el.querySelector('.ntc');n.querySelector('button').onclick=()=>{localStorage.nd=String(h);n.remove()};
}

/* Хажуу тийш гүйлгэх табууд: хулганы дугуйгаар гүйлгэх, сонгосон табыг харагдуулах, сүүдэр */
(function(){
 const upd=t=>{const o=t.scrollWidth>t.clientWidth+2;t.classList.toggle('ovf',o);t.classList.toggle('end',o&&t.scrollLeft+t.clientWidth>=t.scrollWidth-4)};
 document.addEventListener('wheel',ev=>{const t=ev.target.closest&&ev.target.closest('.tabs2,.tabs3,.lbt');if(!t||t.scrollWidth<=t.clientWidth+2||Math.abs(ev.deltaX)>Math.abs(ev.deltaY))return;ev.preventDefault();t.scrollLeft+=ev.deltaY;upd(t)},{passive:false});
 document.addEventListener('scroll',ev=>{const t=ev.target;if(t&&t.classList&&t.classList.contains('tabs2'))upd(t)},true);
 document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('.tabs2 button');if(b&&b.parentElement.scrollWidth>b.parentElement.clientWidth+2)b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})});
 new MutationObserver(()=>document.querySelectorAll('.tabs2').forEach(upd)).observe(document.documentElement,{childList:true,subtree:true});
 addEventListener('resize',()=>document.querySelectorAll('.tabs2').forEach(upd),{passive:true});
})();
/* Хурдан шилжилт: холбоос дээр хулгана очиход хуудсыг урьдчилан ачаална (нэг удаа) */
(function(){
 const done=new Set();
 const pf=ev=>{const a=ev.target.closest&&ev.target.closest('a[href^="/"]');if(!a||a.target=='_blank')return;const u=a.getAttribute('href').split('#')[0];if(!u||done.has(u)||u==location.pathname||done.size>20)return;done.add(u);const l=document.createElement('link');l.rel='prefetch';l.href=u;document.head.append(l)};
 document.addEventListener('pointerover',pf,{passive:true});document.addEventListener('touchstart',pf,{passive:true});
})();
/* Нүүр хуудсан дээр байхдаа "/#support" г.м. холбоос дарвал (hash өөрчлөгдөөгүй ч) тэр хэсэг рүү гүйлгэнэ */
document.addEventListener('click',ev=>{
 const a=ev.target.closest&&ev.target.closest('a[href^="/#"]');if(!a||ev.ctrlKey||ev.metaKey||ev.shiftKey)return;
 if(location.pathname!='/'||document.body.dataset.p!='home')return;
 ev.preventDefault();if(typeof closeMenu=='function')closeMenu();
 const h=a.getAttribute('href').slice(1);if(location.hash!=h)history.replaceState(null,'',h);dispatchEvent(new HashChangeEvent('hashchange'));
});

/* Банкны апп сонгох: дансыг хуулж, сонгосон банкны аппыг нээнэ (QPay-д хэрэглэгддэг схем).
   Апп нээгдээгүй бол (суулгаагүй г.м.) хуулсан дансаа аппдаа буулгахыг зааж өгнө. */
const BAPPS=[['khan','Хаан банк','khanbank','khan'],['golomt','SocialPay (Голомт)','socialpay-payment','socialpay'],['tdb','ХХБ (TDB)','tdbbank','tdb'],['state','Төрийн банк','statebank','state'],['xac','Хас банк','xacbank','xac'],['monpay','Monpay','monpay','monpay'],['most','Мост мони','most','most'],['capitron','Капитрон банк','capitronbank','capitron'],['bogd','Богд банк','bogdbank','bogd'],['mbank','М банк','mbank','mbank'],['arig','Ариг банк','arigbank','arig'],['ckbank','Чингис хаан банк','ckbank','ckbank']];
const isPhone=()=>matchMedia('(pointer:coarse)').matches&&/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
async function cpyTxt(t){try{await navigator.clipboard.writeText(t);return true}catch{try{const x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0';document.body.append(x);x.select();const ok=document.execCommand('copy');x.remove();return ok}catch{return false}}}
/* Банкны апп нээх: дансыг хуулаад аппыг нээнэ; нээгдээгүй бол заавар өгнө */
async function bankOpen(k,raw,after){
 const B=BAPPS.find(x=>x[0]==k);if(!B)return;
 const ok=await cpyTxt(raw);toast((ok?'Данс хуулагдлаа. ':'')+B[1]+' апп нээгдэж байна…');
 let hid=false;const vh=()=>{if(document.hidden)hid=true};document.addEventListener('visibilitychange',vh);
 setTimeout(()=>{location.href=B[2]+'://q'},120);
 setTimeout(()=>{document.removeEventListener('visibilitychange',vh);if(!hid&&!document.hidden)toast(B[1]+' апп нээгдсэнгүй бол аппаа өөрөө нээгээд хуулсан дансаа буулгана уу.');if(after)after()},2200);
}
const bankGrid=()=>`<div class="bkg">${BAPPS.map(b=>`<button type="button" class="bka" data-bk="${b[0]}" style="--bk:${BANKMARK[b[3]][0]}">${bankSvg(b[3],42)}<span>${e(b[1])}</span></button>`).join('')}</div>`;
function bankDlg(o){
 const acc=String(o.acc||''),raw=acc.replace(/\s/g,''),ph=isPhone();
 dlg({icon:'bank',title:o.title||'Мөнгө шилжүүлэх',ok:'Хаах',cancel:'Хуулах',wide:false,
  html:`<div class="bnkd"><small class="mu">${e(o.bank||'')}</small><b class="sel">${e(acc)}</b>${o.holder?`<span class="sel">${e(o.holder)}</span>`:''}</div>${ph?`<p class="mu bkh">Банкны аппаа сонговол данс автоматаар хуулагдаж, апп нээгдэнэ. Аппдаа "Хүлээн авагчийн данс" хэсэгт буулгана (paste).</p>${bankGrid()}`:`<p class="mu bkh">Утаснаасаа орвол банкны аппаа сонгоод шууд нээж болно.</p>`}<p class="mu" style="font-size:12px;margin-top:8px">Шилжүүлэхийн өмнө хүлээн авагчийн нэрийг заавал шалгаарай.</p>`,
  wire:d=>{
   const cancel=d.querySelector('[data-r="0"]');if(cancel){cancel.innerHTML=ic('copy',16)+'Хуулах';cancel.onclick=async ev=>{ev.stopPropagation();const ok=await cpyTxt(raw);cancel.innerHTML=ic('check',16)+(ok?'Хуулагдлаа':'Хуулж чадсангүй');toast(ok?'Дансны дугаар хуулагдлаа':'Хуулж чадсангүй. Дугаарыг гараар хуулна уу.')}}
   d.querySelectorAll('[data-bk]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();bankOpen(b.dataset.bk,raw)});
  }});
}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-bkd]');if(!b)return;bankDlg({acc:ACC,bank:'Monpay данс (IBAN)',holder:'biof',title:'biof-ийг дэмжих'})});

/* ===================== biof+ (урьдчилж төлдөг subscription) =====================
   Pay-to-win БИШ: зөвхөн гадаад төрх, тав тух. Автоматаар мөнгө татахгүй.
   Төлбөр: дансаар + код → "Төлсөн" → админ баталгаажуулна → push мэдэгдэл. Үнийг v21.sql-ийн biof_plus_plan-тай ижил байлга. */
const PAY={acc:ACC,holder:'biof',bank:'Monpay данс (IBAN)'};
const PLANS=[['intro',7,990,'Анх удаа · 7 хоног'],['d7',7,1500,'7 хоног'],['d14',14,2500,'14 хоног'],['m1',30,3900,'1 сар'],['m3',90,9900,'3 сар']];
const PERKS=[['spark','biof+ тэмдэг'],['badge','6 онцгой хүрээ, 3 нэрийн эффект'],['link','25 холбоос, 8 видео/дуу'],['eye','"biof" тамга, зочны санал арилна'],['pulse','Холбоос бүрийн дарсан хувь'],['trophy','Эхний 100 хүнд "Анхны дэмжигч" тэмдэг']];
const tg2=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',')+'₮';
function plusUp(msg){dlg({icon:'spark',title:'biof+',body:msg,ok:'biof+ үзэх',cancel:'Хаах'}).then(r=>{if(r)plusDlg()})}
async function plusOrders(){const r=await sb.from('plus_orders').select('id,plan,days,amount,status,code,created_at,gift_to,user_id').order('id',{ascending:false}).limit(20);return r.error?null:(r.data||[])}
async function plusDlg(o){
 o=o||{};
 if(typeof user=='undefined'||!user)return login('signup');
 if(!me||!me.username)return toast('Эхлээд хуудасныхаа хаягийг сонгоно уу');
 if(document.querySelector('.pdlg'))return;
 const L=await plusOrders();if(L==null)return toast('biof+ удахгүй нээгдэнэ. Түр хүлээгээрэй.');
 const mine=L.filter(x=>x.user_id==me.id),introOk=!mine.some(x=>x.plan=='intro'&&['pending','claimed','paid'].includes(x.status)||x.status=='paid'&&!x.gift_to);
 const d=document.createElement('div');d.className='dlgb pdlg';document.body.append(d);
 const close=()=>{d.classList.add('out');setTimeout(()=>d.remove(),180);document.removeEventListener('keydown',kd)};
 const kd=ev=>{if(ev.key=='Escape')close()};document.addEventListener('keydown',kd);
 d.onclick=ev=>{if(ev.target==d||ev.target.closest('.pdx'))close()};
 const shell=h=>`<div class="dlg lgbox plusd" role="dialog" aria-modal="true" aria-label="biof+"><button class="g mnx pdx" type="button" aria-label="Хаах">${ic('x',18)}</button>${h}</div>`;
 /* 1) Багц сонгох */
 const step1=()=>{
  let plan=introOk?'intro':'m1';
  const plans=PLANS.filter(p=>p[0]!='intro'||introOk);
  d.innerHTML=shell(`<div class="pdh"><span class="pdi">${ic('spark',26)}</span><h3>biof+</h3><p class="mu">biof-ийг дэмжээд хуудсандаа онцгой төрх аваарай.</p></div>
  <ul class="pk">${PERKS.map(x=>`<li>${ic(x[0],16)}<span>${x[1]}</span></li>`).join('')}</ul>
  <p class="mu pnote">${ic('shield',14)} Pay-to-win биш: тэргүүлэгчид, хайлт, баталгаажуулалтад ямар ч давуу тал өгөхгүй. Автоматаар мөнгө татахгүй — хугацаа дуусахад өөрөө сунгана.</p>
  <div class="pps">${plans.map(p=>`<button type="button" class="ppc${p[0]==plan?' on':''}${p[0]=='intro'?' hot':''}" data-pl="${p[0]}">${p[0]=='m1'?'<em>Түгээмэл</em>':p[0]=='intro'?'<em>Анх удаа</em>':''}<b>${e(p[3].replace('Анх удаа · ',''))}</b><strong>${tg2(p[2])}</strong><small>${Math.round(p[2]/p[1])}₮ / өдөр</small></button>`).join('')}</div>
  <label class="pgf"><input type="checkbox" id="pgift">${ic('gift',16)}<span>Найздаа бэлэглэх</span></label>
  <div class="lgu" id="pgu" hidden><span>biof.site/</span><input id="pgn" maxlength="20" placeholder="найзын нэр" autocomplete="off" autocapitalize="none" spellcheck="false"></div>
  <label class="cns"><input type="checkbox" id="pcn"><span>Би <a href="/tos#plus${typeof LANG!='undefined'&&LANG!='mn'?'-'+LANG:''}" target="_blank">biof+ нөхцөл</a>-ийг уншсан. Урьдчилж төлдөг, бодлоо өөрчилсөн бол буцаан олгохгүй гэдгийг ойлгосон. 16 хүрээгүй бол эцэг эх, асран хамгаалагчийн зөвшөөрөлтэй.</span></label>
  <button type="button" id="pgo" class="pgo">Үргэлжлүүлэх</button>`);
  const go=d.querySelector('#pgo'),upd=()=>{const p=PLANS.find(x=>x[0]==plan);go.textContent='Үргэлжлүүлэх · '+tg2(p[2])};upd();
  d.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>{plan=b.dataset.pl;d.querySelectorAll('[data-pl]').forEach(x=>x.classList.toggle('on',x==b));upd()});
  const gf=d.querySelector('#pgift'),gu=d.querySelector('#pgu'),gn=d.querySelector('#pgn');
  gf.onchange=()=>{gu.hidden=!gf.checked;if(gf.checked){if(plan=='intro'){plan='m1';d.querySelectorAll('[data-pl]').forEach(x=>x.classList.toggle('on',x.dataset.pl==plan));upd()}const ib=d.querySelector('[data-pl=intro]');if(ib)ib.disabled=true;setTimeout(()=>gn.focus(),50)}else{const ib=d.querySelector('[data-pl=intro]');if(ib)ib.disabled=false}};
  gn.oninput=()=>{gn.value=gn.value.toLowerCase().replace(/[^a-z0-9_]/g,'')};
  go.onclick=async()=>{
   if(!d.querySelector('#pcn').checked)return cnErr(d);
   const gift=gf.checked?gn.value.trim():'';if(gf.checked&&!/^[a-z0-9_]{3,20}$/.test(gift)){toast('Найзынхаа хэрэглэгчийн нэрийг зөв бичнэ үү');return gn.focus()}
   if(gift&&gift==me.username){toast('Өөртөө бэлэглэх боломжгүй. "Найздаа бэлэглэх"-ийг унтраана уу.');return}
   go.disabled=true;go.innerHTML='<span class="spin sm"></span>Үүсгэж байна…';
   const{data,error}=await sb.rpc('plus_order',{p_plan:plan,p_gift:gift||null});
   go.disabled=false;upd();
   const er=(data&&data.error)||(error&&'err');
   if(er)return toast({gift_user:'Ийм нэртэй хэрэглэгч олдсонгүй',intro_used:'Анхны хямдралыг аль хэдийн ашигласан байна',too_many:'Төлөгдөөгүй 3 захиалга байна. Эхлээд тэдгээрийг төлөх эсвэл цуцлана уу.',rate:'Хэт олон оролдлого. Түр хүлээнэ үү.',denied:'Энэ үйлдлийг хийх боломжгүй'}[er]||'Алдаа гарлаа. Дахин оролдоно уу.');
   step2({...data,gift_name:gift});
  };
 };
 /* 2) Төлөх */
 const step2=x=>{
  const ph=typeof isPhone=='function'&&isPhone(),raw=PAY.acc.replace(/\s/g,'');
  d.innerHTML=shell(`<div class="pdh"><span class="pdi">${ic('bank',24)}</span><h3>Төлбөр төлөх</h3><p class="mu">${x.gift_name?'<span>@'+e(x.gift_name)+'-д бэлэг</span> · ':''}<span>${e((PLANS.find(p=>p[0]==x.plan)||[])[3]||'')}</span></p></div>
  <div class="pam">${tg2(x.amount)}</div>
  <div class="prw"><small>Хүлээн авах данс · ${e(PAY.bank)}</small><div><b class="sel">${e(PAY.acc)}</b><button type="button" class="g" data-cp="acc">${ic('copy',15)}Хуулах</button></div><small class="mu">Хүлээн авагч: ${e(PAY.holder)}</small></div>
  <div class="prw hl"><small>Гүйлгээний утга (заавал)</small><div><b class="sel pcode">${e(x.code)}</b><button type="button" class="g" data-cp="code">${ic('copy',15)}Хуулах</button></div><small class="mu">Энэ кодгүй бол таны төлбөрийг таньж чадахгүй.</small></div>
  ${ph?`<p class="mu bkh">Банкны аппаа сонговол данс хуулагдаж, апп нээгдэнэ. Гүйлгээний утга дээр <b>${e(x.code)}</b> гэж бичнэ.</p>${bankGrid()}`:'<p class="mu bkh">Банкны аппаараа дээрх данс руу шилжүүлээд, гүйлгээний утга дээр кодыг бичнэ үү.</p>'}
  <button type="button" id="ppaid" class="pgo">${ic('check',16)}Би төлсөн</button><button type="button" class="g" id="plater" style="width:100%;margin-top:8px">Дараа төлөх</button>
  <small class="mu" style="display:block;margin-top:8px;text-align:center">Код 48 цаг хүчинтэй. "Миний самбар → biof+" хэсгээс дахин харж болно.</small>`);
  d.querySelectorAll('[data-cp]').forEach(b=>b.onclick=async()=>{const ok=await cpyTxt(b.dataset.cp=='acc'?raw:x.code);b.innerHTML=ic('check',15)+(ok?'Хуулагдлаа':'…');toast(ok?(b.dataset.cp=='acc'?'Данс хуулагдлаа':'Код хуулагдлаа'):'Хуулж чадсангүй. Гараар хуулна уу.')});
  d.querySelectorAll('[data-bk]').forEach(b=>b.onclick=()=>bankOpen(b.dataset.bk,raw));
  d.querySelector('#plater').onclick=()=>{close();toast('Захиалга хадгалагдлаа. 48 цагийн дотор төлнө үү.');if(typeof plusCard=='function')plusCard()};
  d.querySelector('#ppaid').onclick=async()=>{const b=d.querySelector('#ppaid');b.disabled=true;b.innerHTML='<span class="spin sm"></span>Илгээж байна…';
   const{data,error}=await sb.rpc('plus_claim',{p_id:x.id});
   if(error||data!='ok'){b.disabled=false;b.innerHTML=ic('check',16)+'Би төлсөн';return toast(data=='none'?'Захиалгын хугацаа дууссан байна. Шинээр үүсгэнэ үү.':'Алдаа гарлаа. Дахин оролдоно уу.')}
   step3()};
 };
 /* 3) Баярлалаа */
 const step3=()=>{
  d.innerHTML=shell(`<div class="pdh"><span class="pdi ok">${ic('check',26)}</span><h3>Баярлалаа!</h3><p class="mu">Төлбөрийг шалгаад ихэвчлэн 24 цагийн дотор biof+ идэвхжүүлнэ. Идэвхжмэгц мэдэгдэл ирнэ.</p></div>
  <p class="mu pnote">${ic('bell',14)} Мэдэгдэл авахын тулд "Миний мэдээлэл → Мэдэгдэл" хэсгээс асаагаарай.</p><button type="button" class="pgo" id="pok">Ойлголоо</button>`);
  d.querySelector('#pok').onclick=()=>{close();if(typeof plusCard=='function')plusCard()};
 };
 if(o.order)step2(o.order);else{step1();if(o.gift){const gf=d.querySelector('#pgift');if(gf){gf.checked=true;gf.onchange()}}}
}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-plus]');if(!b)return;ev.preventDefault();if(typeof closeMenu=='function')closeMenu();plusDlg()});
