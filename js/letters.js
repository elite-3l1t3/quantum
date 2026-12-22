/* Шинэ жилийн захидал (дугтуй). SQL: _dev/v25.sql
   Хүн найзынхаа хуудсан дээр захидал бичнэ → битүүмжлэгдэнэ → 2027-01-01 00:00 (Улаанбаатар)-д нээгдэнэ.
   Агуулгыг шинэ жил болохоос өмнө сервер өгдөггүй (ny_inbox). Хэрэглэгчийн текстийг үргэлж e()-ээр харуулна. */
const NYENV=[['red','#c8343b'],['green','#1f7a4d'],['blue','#2a5bd7'],['gold','#c9962b'],['pink','#d9578c'],['snow','#e9eef5']];
const NYSTAMP=[['star','star'],['tree','tree'],['snow','snow'],['gift','gift'],['heart','heart'],['moon','moon']];
const NYERR={auth:'Захидал бичихийн тулд нэвтэрнэ үү',closed:'Энэ жилийн захидал бичих хугацаа дууссан',noname:'Эхлээд хуудасныхаа хаягийг сонгоно уу',banned:'Таньд эрх алга',none:'Хуудас олдсонгүй',off:'Энэ хүн захидал хүлээж авахгүй байна',len:'Захидал 1-1000 тэмдэгт байна',rate:'Хэт олон захидал бичлээ. Маргааш дахин оролдоно уу.',many:'Нэг хүнд хамгийн ихдээ 3 захидал бичнэ',full:'Энэ хүний шуудангийн хайрцаг дүүрсэн байна',style:'Дугтуйгаа дахин сонгоно уу'};
const nyCol=k=>(NYENV.find(x=>x[0]==k)||NYENV[0])[1];
const nyStamp=k=>(NYSTAMP.find(x=>x[0]==k)||NYSTAMP[0])[1];
const nyDate=s=>{const d=new Date(s),L=typeof LANG!='undefined'?LANG:'mn';if(isNaN(d))return'';/* Олон хөтөч монгол огнооны нэргүй (англиар гаргадаг) тул өөрөө бичнэ */if(L=='mn')return(d.getMonth()+1)+'/'+d.getDate();return d.toLocaleDateString(L=='en'?'en-GB':'ru-RU',{month:'short',day:'numeric'})};
/* Дугтуйны зураг (CSS): хаалт (flap), марк */
const nyEnvHTML=(env,stamp,cls='')=>`<div class="nye ${cls}" style="--ec:${nyCol(env)}"><i class="nyf"></i><span class="nys">${ic(nyStamp(stamp),18)}</span><i class="nyw"></i></div>`;

/* Захидал бичих цонх */
async function nyWrite(p){
 if(!user){toast('Захидал бичихийн тулд нэвтэрнэ үү');return login('login')}
 if(!me||!me.username){if(typeof nameCheck=='function')nameCheck();return}
 if(!nyOn())return toast(NYERR.closed);
 if(document.querySelector('.nyd'))return;
 let env='red',stamp='star',anon=true;
 const nm=p.display_name||p.username,self=me.id==p.id;
 const d=document.createElement('div');d.className='dlgb nyd';
 d.innerHTML=`<div class="dlg nybox" role="dialog" aria-modal="true" aria-labelledby="nyt"><button class="g mnx lgx" type="button" aria-label="Хаах">${ic('x',18)}</button>
 <div class="nyhd"><div id="nyp">${nyEnvHTML(env,stamp,'sm')}</div><div><h3 id="nyt">${self?'Ирээдүйн өөртөө захидал':'Шинэ жилийн захидал'}</h3><p class="mu">Хэнд: <b class="sel">${e(nm)}</b> <span class="sel">@${e(p.username)}</span></p></div></div>
 <textarea id="nyx" class="nyx" maxlength="1000" rows="7" placeholder="${self?'Ирэх жилийн өөртөө юу хэлэх вэ?':'Шинэ жилийн мэнд, сэтгэлийн үгээ бичээрэй…'}"></textarea>
 <div class="nyc mu"><span id="nyn">0</span>/1000</div>
 <div class="fl"><label>Дугтуйны өнгө</label><div class="nysw" id="nyenv">${NYENV.map(x=>`<button type="button" class="nyo${x[0]==env?' on':''}" data-e="${x[0]}" style="--ec:${x[1]}" aria-label="${x[0]}"></button>`).join('')}</div></div>
 <div class="fl"><label>Марк</label><div class="nysw" id="nyst">${NYSTAMP.map(x=>`<button type="button" class="nyo nyo2${x[0]==stamp?' on':''}" data-s="${x[0]}" aria-label="${x[0]}">${ic(x[1],18)}</button>`).join('')}</div></div>
 ${self?'':`<div class="tgr"><div><b>Нэрээ нууцлах</b><small>Хүлээн авагч таныг хэн болохыг мэдэхгүй. Зөрчил гарвал модератор харж болно.</small></div><label class="sw2"><input type="checkbox" id="nya" checked><i></i></label></div>`}
 <p class="mu nyi">${ic('lock',14)}<span>Захидал битүүмжлэгдэж, шинэ жилийн шөнө 00:00-д нээгдэнэ.</span></p>
 <div class="act dla"><button type="button" class="g" id="nyc">Болих</button><button type="button" id="nyo">${ic('send',16)}Илгээх</button></div></div>`;
 const close=()=>{d.classList.add('out');setTimeout(()=>d.remove(),180)};
 d.onclick=ev=>{if(ev.target==d||ev.target.closest('.lgx,#nyc'))close()};
 document.body.append(d);
 const x=d.querySelector('#nyx'),n=d.querySelector('#nyn'),pv=d.querySelector('#nyp'),b=d.querySelector('#nyo');
 const draw=()=>{pv.innerHTML=nyEnvHTML(env,stamp,'sm');d.querySelectorAll('[data-e]').forEach(z=>z.classList.toggle('on',z.dataset.e==env));d.querySelectorAll('[data-s]').forEach(z=>z.classList.toggle('on',z.dataset.s==stamp))};
 d.querySelector('#nyenv').onclick=ev=>{const z=ev.target.closest('[data-e]');if(z){env=z.dataset.e;draw()}};
 d.querySelector('#nyst').onclick=ev=>{const z=ev.target.closest('[data-s]');if(z){stamp=z.dataset.s;draw()}};
 const DK='nyd_'+p.username;try{x.value=localStorage[DK]||''}catch{}
 x.oninput=()=>{n.textContent=x.value.length;try{localStorage[DK]=x.value}catch{}};x.oninput();setTimeout(()=>x.focus(),80);
 b.onclick=async()=>{
  const body=x.value.trim();if(!body){x.focus();return toast('Захидлаа бичнэ үү')}
  if(!cool('ny',2000))return;
  const a=d.querySelector('#nya');anon=a?a.checked:true;
  b.disabled=true;b.innerHTML='<span class="spin sm"></span>Илгээж байна…';
  const{data,error}=await sb.rpc('ny_send',{p_to:p.username,p_body:body,p_anon:anon,p_env:env,p_stamp:stamp});
  if(error||data!='ok'){b.disabled=false;b.innerHTML=ic('send',16)+'Илгээх';return toast(error?(/ny_send|PGRST202|schema cache/.test(error.message)?'Захидлын боломж түр ажиллахгүй байна. Дараа дахин оролдоно уу.':error.message):(NYERR[data]||String(data)))}
  try{localStorage.removeItem(DK)}catch{}
  const box=d.querySelector('.nybox');box.innerHTML=`<div class="nydone">${nyEnvHTML(env,stamp,'fly')}<h3>Захидал илгээгдлээ!</h3>${self?'':`<p class="sel nyto">${e(nm)}</p>`}<p class="mu">Шинэ жилийн шөнө 00:00-д нээгдэнэ.</p><div class="act dla"><button type="button" class="g" id="nyk">Хаах</button><a href="/letters"><button type="button">${ic('mail',16)}Миний захидлууд</button></a></div></div>`;
  box.querySelector('#nyk').onclick=close};
}

/* "Захидлууд" хуудас (/letters) */
async function letters(v){
 document.title='Шинэ жилийн захидал · biof';
 const cd=()=>{const ms=Math.max(0,NY.open-Date.now()),dd=Math.floor(ms/864e5),hh=Math.floor(ms/36e5)%24,mm=Math.floor(ms/6e4)%60,ss=Math.floor(ms/1e3)%60;return[dd,hh,mm,ss]};
 const cdHTML=()=>{const c=cd();return['хоног','цаг','минут','секунд'].map((l,i)=>`<div><b>${String(c[i]).padStart(2,'0')}</b><span>${l}</span></div>`).join('')};
 const sealed=Date.now()<NY.open,over=Date.now()>=NY.purge;
 const top=`<div class="nyhero"><div class="nysnow" aria-hidden="true">${Array.from({length:24},(_,i)=>`<i style="--x:${(i*37)%100}%;--d:${6+(i*7)%9}s;--l:${-(i*1.3)%9}s;--s:${3+(i%4)}px"></i>`).join('')}</div>
  <span class="nyic">${ic('mail',30)}</span><h1>Шинэ жилийн захидал</h1>
  <p class="mu">${over?'Энэ жилийн захидлын улирал дууслаа. Дараа жил дахин уулзъя!':sealed?'Найзууддаа захидал бичээрэй. Бүх захидал шинэ жилийн шөнө 00:00-д нээгдэнэ.':'Шинэ жил мэнд хүргэе! Захидлууд чинь нээгдлээ.'}</p>
  ${sealed?`<div class="nycd" id="nycd">${cdHTML()}</div>`:''}</div>`;
 if(over){v.innerHTML=top;return}
 if(!user){v.innerHTML=top+`<div class="card nyc2"><p>Өөрийн дугтуйгаа нээж, найзуудаасаа захидал авахын тулд нэвтэрнэ үү.</p><button type="button" class="lg" data-mode="signup">${ic('user',18)}Нэвтрэх / Бүртгүүлэх</button></div>`;return}
 if(!me||!me.username){v.innerHTML=top;if(typeof nameCheck=='function')nameCheck();return}
 const link=location.origin+'/'+me.username+'?ny=1';
 v.innerHTML=top+`<div class="card nyshare"><div><b>Надад захидал бичээрэй!</b><small class="mu">Энэ холбоосыг найзууддаа хуваалцаад шинэ жилийн захидал аваарай.</small><code class="sel">${e(link.replace(/^https?:\/\//,''))}</code></div><div class="act"><button type="button" id="nycp">${ic('copy',16)}Хуулах</button><button type="button" class="g" id="nysh">${ic('share',16)}Хуваалцах</button><button type="button" class="g" id="nyme">${ic('mail',16)}Өөртөө бичих</button></div></div>
  <div class="lgt nytabs" role="tablist"><button type="button" role="tab" aria-selected="true" class="on" data-t="in">Ирсэн <span id="nyc1"></span></button><button type="button" role="tab" aria-selected="false" data-t="out">Илгээсэн <span id="nyc2"></span></button></div>
  <div id="nyl"><div class="card sk"></div></div>
  <p class="mu nyft">${ic('shield',14)}<span>Захидлууд зөвхөн танд харагдана. 2027 оны 3-р сарын 1-нд бүгд автоматаар устна.</span> ${me.theme&&me.theme.nyoff?'<b>Та захидал хүлээж авахыг унтраасан байна.</b> ':''}<a href="/settings">Тохиргоо</a></p>`;
 if(sealed){clearInterval(window.CDI);window.CDI=setInterval(()=>{const c=v.querySelector('#nycd');if(!c){clearInterval(window.CDI);return}if(Date.now()>=NY.open){clearInterval(window.CDI);route();return}c.innerHTML=cdHTML()},1000)}
 v.querySelector('#nycp').onclick=async()=>{toast(await cpyTxt(link)?'Холбоос хуулагдлаа':link)};
 v.querySelector('#nysh').onclick=()=>shareUrl(link,LANG=='en'?'Write me a New Year letter ✉ · biof':LANG=='ru'?'Напиши мне новогоднее письмо ✉ · biof':'Надад шинэ жилийн захидал бичээрэй ✉ · biof');
 v.querySelector('#nyme').onclick=()=>nyWrite(me);
 let tab='in',IN=[],OUT=[];
 const[r1,r2]=await Promise.all([early('nyin').then(w=>Array.isArray(w)?{data:w}:sb.rpc('ny_inbox')),early('nyout').then(w=>Array.isArray(w)?{data:w}:sb.rpc('ny_sent'))]);
 const L=v.querySelector('#nyl');if(!L)return;
 if(r1.error){L.innerHTML=`<div class="card mu">${/ny_inbox|PGRST202|schema cache/.test(r1.error.message)?'Захидлын боломж түр ажиллахгүй байна. Дараа дахин оролдоно уу.':e(r1.error.message)}</div>`;return}
 IN=r1.data||[];OUT=(r2&&r2.data)||[];
 const cnt=()=>{v.querySelector('#nyc1').textContent=IN.length?'('+IN.length+')':'';v.querySelector('#nyc2').textContent=OUT.length?'('+OUT.length+')':''};
 const draw=()=>{cnt();
  if(tab=='in'){
   if(!IN.length){L.innerHTML=`<div class="card nyempty">${nyEnvHTML('snow','star','sm')}<p class="mu">Одоогоор захидал ирээгүй байна. Холбоосоо хуваалцаарай!</p></div>`;return}
   L.innerHTML=`<div class="nygrid">${IN.map((x,i)=>`<button type="button" class="nyit${x.sealed?' seal':''}${x.read_at?' rd':''}" data-i="${i}" style="--i:${i%12}">${nyEnvHTML(x.env,x.stamp)}<small>${x.sealed?ic('lock',12)+'<span>Битүүмжтэй</span>':x.read_at?'<span>Уншсан</span>':'<b>Шинэ</b>'}<span> · ${nyDate(x.created_at)}</span></small></button>`).join('')}</div>`;
  }else{
   if(!OUT.length){L.innerHTML=`<div class="card nyempty"><p class="mu">Та захидал бичээгүй байна. Найзынхаа biof хуудсан дээр "Захидал бичих" товчийг дараарай.</p></div>`;return}
   L.innerHTML=`<div class="nysent">${OUT.map((x,i)=>`<div class="card nyso"><div class="nysm" style="--ec:${nyCol(x.env)}">${ic(nyStamp(x.stamp),16)}</div><div class="nysb"><a href="/${e(x.to_user)}" class="sel"><b>${e(x.to_name)}</b> @${e(x.to_user)}</a><p class="sel">${e(x.body)}</p><small class="mu"><span>${nyDate(x.created_at)} · </span><span>${x.opened?'Уншсан':'Битүүмжтэй'}</span>${x.anon?'<span> · </span><span>Нэргүй</span>':''}</small></div>${x.opened?'':`<button type="button" class="g sm" data-un="${i}">Буцааж авах</button>`}</div>`).join('')}</div>`;
  }};
 v.querySelector('.nytabs').onclick=ev=>{const b=ev.target.closest('[data-t]');if(!b)return;tab=b.dataset.t;v.querySelectorAll('.nytabs [data-t]').forEach(z=>{z.classList.toggle('on',z==b);z.setAttribute('aria-selected',z==b)});draw()};
 L.onclick=async ev=>{
  const u=ev.target.closest('[data-un]');
  if(u){const x=OUT[+u.dataset.un];if(!(await dlg({icon:'trash',danger:true,title:'Захидлаа буцааж авах уу?',body:'Захидал устгагдаж, хүлээн авагчид очихгүй.',ok:'Буцааж авах',cancel:'Үгүй'})))return;
   const{data,error}=await sb.rpc('ny_delete',{p_id:x.id});if(error)return toast('Сервертэй холбогдож чадсангүй. Дахин оролдоно уу.');if(data=='ok'){OUT=OUT.filter(y=>y!==x);draw();toast('Захидал буцаагдлаа')}else toast('Захидал аль хэдийн уншигдсан байна');return}
  const it=ev.target.closest('.nyit');if(!it)return;const x=IN[+it.dataset.i];
  if(x.sealed){it.classList.remove('shk');void it.offsetWidth;it.classList.add('shk');return toast('Шинэ жилийн шөнө 00:00-д нээгдэнэ')}
  nyOpen(x,()=>{IN=IN.filter(y=>y!==x);draw()});if(!x.read_at){x.read_at=new Date().toISOString();sb.rpc('ny_read',{p_id:x.id}).then(()=>{},()=>{});it.classList.add('rd')}};
 draw();
}

/* Дугтуй нээх (анимэйшн) */
function nyOpen(x,onDel){
 const d=document.createElement('div');d.className='dlgb nyd nyopen';
 const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
 d.innerHTML=`<div class="nystage${RM?' done':''}">${nyEnvHTML(x.env,x.stamp,'big')}<div class="nyletter" role="dialog" aria-modal="true"><div class="nylh">${ic(nyStamp(x.stamp),18)}<span>${nyDate(x.created_at)}</span></div><div class="nylb sel">${e(x.body)}</div><div class="nylf">— ${x.from_user?`<a class="sel" href="/${e(x.from_user)}">${e(x.from_name)}</a>`:'<span>Нэргүй найз</span>'}</div>
 <div class="act"><button type="button" class="g sm" data-a="cp">${ic('copy',14)}Хуулах</button><button type="button" class="g sm" data-a="del">${ic('trash',14)}Устгах</button><button type="button" class="g sm" data-a="rep">${ic('flag',14)}Мэдэгдэх</button><button type="button" class="sm" data-a="x">Хаах</button></div></div></div>`;
 document.body.append(d);
 if(!RM)setTimeout(()=>d.querySelector('.nystage').classList.add('done'),60);
 const close=()=>{d.classList.add('out');setTimeout(()=>d.remove(),180)};
 d.onclick=async ev=>{if(ev.target==d)return close();const b=ev.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a=='x')return close();
  if(a=='cp')return toast(await cpyTxt(x.body)?'Хуулагдлаа':'Хуулж чадсангүй');
  if(a=='del'){if(!(await dlg({icon:'trash',danger:true,title:'Захидлыг устгах уу?',body:'Устгасны дараа сэргээх боломжгүй.',ok:'Устгах',cancel:'Үгүй'})))return;const{data}=await sb.rpc('ny_delete',{p_id:x.id});if(data=='ok'){close();onDel&&onDel();toast('Устгагдлаа')}else toast('Сервертэй холбогдож чадсангүй. Дахин оролдоно уу.');return}
  if(a=='rep'){if(!(await dlg({icon:'flag',danger:true,title:'Энэ захидлыг мэдэгдэх үү?',body:'Модератор шалгаж, шаардлагатай бол илгээгчид арга хэмжээ авна.',ok:'Мэдэгдэх',cancel:'Үгүй'})))return;const{data}=await sb.rpc('ny_report',{p_id:x.id});toast(data=='ok'?'Мэдэгдлээ. Баярлалаа!':ERR.rate)}};
}
