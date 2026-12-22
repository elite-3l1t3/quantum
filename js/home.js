const HHINT='Зөвхөн англи жижиг үсэг, тоо, _ ашиглана (3-20 тэмдэгт).';
/* Нүүр хуудасны бүх HTML. index.html дотор яг энэ нь бэлэн байдаг (_dev/prerender.js) → JS дахин зурахгүй, зөвхөн "амилуулна".
   Нэвтэрсэн/нэвтрээгүйн ялгааг .nin/.nout классаар (style.css) шийднэ. */
function homeHTML(closed){
 const hint=HHINT;
 const F=[['link','Бүх холбоос нэг дор','Instagram, YouTube, TikTok, Discord-оо нэг хуудсанд цуглуулна.'],['image','Зураг, текст, GIF','Хуудсандаа гоё зураг, өөрийн бичвэр, GIF оруулна.'],['drop','Өөрийн загвар','Өнгө, фонт, дэвсгэрээ өөрөө сонгож хуудсаа чимнэ.'],['music','Дуу тавих','Хүн таны хуудсыг нээхэд таны сонгосон дуу тоглоно.'],['badge','Тэмдэг ба гоёл','Тэмдэг бүр онцгой хүрээ, нэрний эффект нээнэ.'],['eye','Статистик','Хуудсыг тань хэдэн хүн үзэж, like дарсныг харна.']];
 const STEP=[['user','Нэвтрэх','Discord эсвэл имэйлээр орно. Имэйл сонговол код ирнэ — нууц үг хэрэггүй.'],['link','Хаягаа сонгох','Жишээ нь biof.site/biof гэх мэт өөрийн хаягийг авна.'],['spark','Хуудсаа чимэх','Холбоос, зураг, дуугаа нэмнэ. Өөрчлөлт бүр хажууд шууд харагдана.']];
 const Q=[['biof гэж юу вэ?','biof нь Bio Flex гэсэн утгатай. Өөрийн гэсэн нэг хуудас үүсгэдэг сайт. Хуудсан дээрээ холбоос, зураг, дуугаа тавиад хүмүүст нэг хаягаар явуулна.'],['Яаж нэвтрэх вэ?','Discord-оороо эсвэл имэйлээрээ нэвтэрнэ. Имэйл сонговол таны хаяг руу богино код очно. Нууц үг санах шаардлагагүй.'],['Үнэгүй юу?','Тийм, biof бүрэн үнэгүй. Хүсвэл сайн дураараа дэмжиж болно.'],['Нэрээ солих боломжтой юу?','Боломжтой, гэхдээ 7 хоногт нэг л удаа.'],['Шинэ Discord акаунтаар бүртгүүлж болох уу?','Болно. Акаунт хэр удаан болсон нь хамаагүй.'],['Хуудсыг минь буруу хориглосон бол?','Нэвтэрмэгц "Давж заалдах" хэсэг гарч ирнэ. Тэнд юу болсныг бичээд илгээвэл админ шалгана.']];
 const W=['Холбоос','Дуу','GIF','Тэмдэг','Өнгө','Зураг','Discord'];
 const head=(t,d)=>`<div class="shd rv"><h2 class="sec2">${t}</h2><p class="mu">${d}</p></div>`;
 return`${nySeason()?`<!--NY--><a class="nyban" href="/letters"><span class="nyic">${ic('mail',22)}</span><span><b>${Date.now()<NY.open?'Шинэ жилийн захидал':'Шинэ жил мэнд хүргэе!'}</b><small>${Date.now()<NY.open?'Найзууддаа захидал бичээрэй. Шинэ жилийн шөнө 00:00-д нээгдэнэ.':'Захидлуудаа нээж уншаарай.'}</small></span>${ic('arrow',16)}</a><!--/NY-->`:''}<section class="h2"><div class="h2l">${closed?'<span class="pill">Бүртгэл түр хаалттай</span>':''}<h1>Өөрийн хуудсаа<br>үүсгээрэй</h1><p>Instagram, YouTube, Discord зэрэг бүх холбоосоо нэг хаяг дээр цуглуулна. Жишээ нь <b>biof.site/biof</b></p>
 ${closed?`<div class="closed">${ic('x',18)}<span>Одоогоор шинэ бүртгэл авахгүй байна. Бүртгэлтэй бол нэвтэрч болно.</span></div>`:''}<div class="claim"><span>biof.site/</span><input id="n" maxlength="20" placeholder="таны нэр" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="таны нэр"${closed?' disabled':''}><button id="b"${closed?' disabled':''}><span class="nin">Миний хуудас</span><span class="nout">Нэрээ авах</span></button></div><p class="st mu" id="s">${hint}</p>
 ${`<div class="or nout">эсвэл</div><button class="dc lg nout" data-mode="signup" type="button">${ic('user',22)}${closed?'Бүртгэлтэй бол нэвтрэх':'Нэвтрэх / Бүртгүүлэх'}</button>`}
 <div class="hst">${hstHTML(null)}</div>
 <a class="tpl htl" href="/tutorial">${ic('play',14)}<span>Заавар унших</span>${ic('arrow',14)}</a></div>
 <a class="h2r" href="/a"><span class="vh">Жишээ хуудас: </span><div class="pv back"></div><div class="pv front"><img class="av" id="hav" src="/icon-192.png" alt="" width="72" height="72" decoding="async"><div style="font-weight:800;font-size:20px;margin-top:8px" id="hnm">biof</div><small class="mu" id="hn">@biof · #1</small><div style="margin:10px 0"><span class="bd">${ic('badge',14)}Баталгаажсан</span></div>${['facebook','instagram','youtube','discord'].map(k=>`<span class="pl">${plat(k,30)}${PL[k][0]}</span>`).join('')}<small class="mu" style="display:block;margin-top:12px">Жишээ хуудас харах ${ic('arrow',14)}</small></div></a></section>
 <div class="mq"><div role="list" aria-label="Боломжууд">${W.map(x=>`<span role="listitem">${x}</span>`).join('')}${W.map(x=>`<span aria-hidden="true">${x}</span>`).join('')}</div></div>
 <section class="hsec">${head('Яаж ажилладаг вэ?','Нэг минутад хуудсаа бэлэн болгоно.')}<ol class="stps">${STEP.map((s,i)=>`<li class="stp rv"><em>${i+1}</em><span class="fi">${ic(s[0],22)}</span><div><b>${s[1]}</b><small>${s[2]}</small></div></li>`).join('')}</ol></section>
 <section class="hsec">${head('Юу хийж болох вэ?','Хуудсаа өөрийнхөөрөө, хүссэнээрээ чимээрэй.')}<div class="g3">${F.map(f=>`<div class="f2 rv"><span class="fi">${ic(f[0],24)}</span><b>${f[1]}</b><small>${f[2]}</small></div>`).join('')}</div></section>
 <section class="hsec">${head('Тэргүүлэгчид','Хамгийн их үзэлттэй, идэвхтэй хуудсууд.')}<div class="cd rv lbh" id="lbx">${lbTabsHTML('week')}<div class="lbw"></div></div></section>
 <section class="hsec">${head('Түгээмэл асуултууд','Хариултаа олохгүй бол support@biof.site хаягаар бичээрэй.')}<div class="w-narrow">${Q.map((q,i)=>`<div class="fq rv"><button class="fqh" type="button" aria-expanded="false"><span>${q[0]}</span><i class="fqi">${ic('plus',18)}</i></button><div class="fqb"><div><p>${q[1]}</p></div></div></div>`).join('')}</div></section>
 <section class="hsec"><div class="w-narrow">${supportHTML()}</div></section>
 <div class="cta rv"><h2>Одоо нэрээ аваарай</h2><p class="mu" style="margin-bottom:18px">Таны нэрийг өөр хүн авчихаагүй байгаа үед шууд аваарай.</p><button id="cta"${closed?' disabled':''}>Нэрээ авах</button></div>`;
}
const hstHTML=h=>`<div><b class="cnt">${h?h.live:'–'}</b><span>хуудас идэвхтэй</span></div><div><b class="cnt">${h?(h.today>0?h.today:h.total||'–'):'–'}</b><span>${h&&h.today>0?'Өнөөдөр шинээр бүртгүүлсэн':'нийт бүртгэл'}</span></div>`;
async function home(v){
 const get=()=>{try{return JSON.parse(localStorage.hst||'null')}catch{return null}},c0=get(),shut=r=>r===false&&!me;
 let closed=shut(c0&&c0.reg);
 const hyd=v.dataset.pre===V&&!closed;v.removeAttribute('data-pre');
 if(!hyd)v.innerHTML=homeHTML(closed);
 else if(!nySeason())v.querySelector('.nyban')?.remove();
 else if(Date.now()>=NY.open){const b=v.querySelector('.nyban b'),m=v.querySelector('.nyban small');if(b){b.textContent='Шинэ жил мэнд хүргэе!';m.textContent='Захидлуудаа нээж уншаарай.'}}
 if(c0)v.querySelector('.hst').innerHTML=hstHTML(c0);
 homeWire(v,closed);
 /* Тоонууд ард нь ирнэ; өөрчлөгдсөн бол л байранд нь солино */
 if(c0&&Date.now()-c0.t<6e4)return;
 Promise.all([sb.rpc('site_stats').then(r=>r.data),getStatus().catch(()=>({d:null}))]).then(([st,ss])=>{
  if(!v.isConnected||(!st&&!ss.d))return;const d=ss.d||{},n={live:+(d.live??(st&&st.live)??0),today:+d.today||0,total:+d.total||0,reg:st?st.reg:c0?c0.reg:undefined,t:Date.now()};
  try{localStorage.hst=JSON.stringify(n)}catch{}
  if(shut(n.reg)!==closed){closed=!closed;document.documentElement.classList.add('still');v.innerHTML=homeHTML(closed);v.querySelector('.hst').innerHTML=hstHTML(n);homeWire(v,closed);return}
  const box=v.querySelector('.hst'),h=hstHTML(n);if(!box||(c0&&h===hstHTML(c0)))return;box.innerHTML=h;
  if(!c0)box.querySelectorAll('.cnt').forEach(el=>{const to=+el.textContent;if(!(to>0))return;const t0=performance.now(),f=tt=>{const p=Math.max(0,Math.min(1,(tt-t0)/900));el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)};el.textContent=0;requestAnimationFrame(f)});
 }).catch(()=>{});
}
function homeWire(v,closed){
 const hint=HHINT;
 showNotice(v);
 let t;const n=v.querySelector('#n'),S=v.querySelector('#s');
 n.oninput=()=>{unFix(n);clearTimeout(t);
  const x=n.value,a=v.querySelector('#hav'),b=v.querySelector('#hnm'),c=v.querySelector('#hn');
  if(a&&!x&&a.tagName!='IMG'){const im=document.createElement('img');im.className='av';im.id='hav';im.src='/icon-192.png';im.alt='';a.replaceWith(im)}else if(a&&x){if(a.tagName=='IMG'){const s=document.createElement('span');s.className='av';s.id='hav';a.replaceWith(s);s.textContent=x[0].toUpperCase()}else a.textContent=x[0].toUpperCase()}if(b)b.textContent=x||'biof';if(c)c.textContent='@'+(x||'biof')+' · #1';
  t=setTimeout(async()=>{if(!n.value){S.className='st mu';S.textContent=hint;return}
   const u=n.value,{data,error}=await sb.rpc('username_status',{u});if(u!==n.value)return;if(error){S.className='st bad2';S.textContent=NCHK;return}S.className='st '+(data=='available'?'okk':'bad2');
   S.innerHTML=data=='available'?ic('check',16)+' Энэ нэр сул байна':e(ERR[data]||'Энэ нэрийг авах боломжгүй')},300)};
 n.onkeydown=ev=>{if(ev.key=='Enter')v.querySelector('#b').click()};
 v.querySelector('#b').onclick=async()=>{
  if(me?.username)return go(me.approved?'/'+me.username:'/settings');
  if(!n.value){n.focus();return}
  if(!cool('claim',2000))return;
  if(!user){localStorage.pending=n.value;return login('signup',n.value)}
  const{data,error}=await sb.rpc('claim_username',{u:n.value});if(error){S.className='st bad2';S.textContent=NCHK;return}
  if(data!='ok'){S.className='st bad2';S.textContent=ERR[data]||String(data);return}
  await loadMe();go(me?.approved?'/'+n.value:'/settings')};
 v.querySelector('#cta').onclick=()=>{scrollTo({top:0,behavior:'smooth'});n.focus({preventScroll:true})};
 let lbN=0;const drawLb=(by,rows)=>{const x=v.querySelector('#lbx');if(!x)return;const h=`${lbTabsHTML(by)}<div class="lbw">${lbRowsHTML(rows,by)}</div><div class="act"><a href="/leaderboard"><button class="g" type="button">Бүгдийг харах ${ic('arrow',14)}</button></a></div>`;if(x._h===h)return;x._h=h;x.innerHTML=h;x.querySelectorAll('[data-by]').forEach(b=>b.onclick=async()=>{const my=++lbN,R=await lbFetch(b.dataset.by,10);if(my==lbN)drawLb(b.dataset.by,R||[])})};
 {const w=lbPeek('week',10),a=w&&w.length?['week',w]:w?['views',lbPeek('views',10)]:null;if(a&&a[1])drawLb(a[0],a[1]);
  lbFetch('week',10).then(r=>r&&r.length?['week',r]:lbFetch('views',10).then(x=>['views',x||[]])).then(x=>{if(!lbN&&v.isConnected)drawLb(x[0],x[1])}).catch(()=>{})}
 v.querySelectorAll('.fqh').forEach(b=>b.onclick=()=>{const f=b.parentNode,o=f.classList.toggle('open');b.setAttribute('aria-expanded',o)});
 const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.12}):null;
 v.querySelectorAll('.rv').forEach(x=>io?io.observe(x):x.classList.add('in'));
 /* /#support гэх мэт хэсэг рүү (өөр хуудаснаас ирсэн ч) зөөлөн гүйлгэнэ */
 const toHash=()=>{const h=decU(location.hash.slice(1));if(!/^[a-z0-9_-]{2,30}$/i.test(h))return;const el=document.getElementById(h);if(!el)return;el.classList.add('in');requestAnimationFrame(()=>el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'center'}));el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')};
 toHash();addEventListener('hashchange',toHash,{signal:window.RC?window.RC.signal:undefined});
}
