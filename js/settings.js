let S=null,busy={},curT='h';
const TABS=[['h','Нүүр','home'],['c','Чимэх','sliders'],['l','Холбоосууд','link'],['a','Миний мэдээлэл','user'],['b','Тэмдгүүд','badge']];
const DZ={bg:['Дэвсгэр','image','image/*,video/*','Зураг эсвэл видео. Том бол автоматаар шахна.'],music:['Дуу','music','audio/*,video/*','mp3, m4a, ogg. Видео сонговол дууг нь MP3 болгоно.'],avatar:['Профайл зураг','user','image/*','jpg, png, gif, webp. Сонгоод тайрч тааруулна.'],cursor:['Курсор','cursor','image/png,image/webp,image/gif','Жижиг зураг, 32px болгон багасгана']};
const ip=(l,k,i,ph,m)=>`<div class="fl"><label>${l}</label><div class="ipw">${ic(i,18)}<input data-k="${k}" maxlength="${m||60}" placeholder="${ph||''}" autocomplete="off"></div></div>`;
const sl=(l,k,o)=>`<div class="fl"><label>${l}</label><select data-k="${k}">${o.map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('')}</select></div>`;
const slx=(l,k,o)=>`<div class="fl"><label>${l}</label><select data-k="${k}">${o.map(x=>`<option value="${x[0]}"${x[2]?' disabled':''}>${x[1]}</option>`).join('')}</select></div>`;
const tg=(l,k,h,dis)=>`<div class="tgr${dis?' dis':''}"><div><b>${l}</b>${h?`<small>${h}</small>`:''}</div><label class="sw2"><input type="checkbox" data-k="${k}"${dis?' disabled':''}><i></i></label></div>`;
const cp=(l,k)=>`<div class="fl" data-w="${k}"><label>${l}</label><div class="cpk"><input type="color" data-k="${k}"><span data-o="${k}"></span></div></div>`;
const rg=(l,k,a,b,s,u,h)=>`<div class="fl"><label>${l}: <b data-o="${k}"></b>${u}</label><input type="range" data-k="${k}" min="${a}" max="${b}" step="${s}">${h?`<small>${h}</small>`:''}</div>`;
/* Хялбар тохиргоо: нээгддэг хэсэг (accordion) ба сонголтын товчнууд (chips) */
const accOn=k=>{try{return JSON.parse(localStorage.accOpen||'[]').includes(k)}catch{return false}};
const acc=(k,i,t,d,body,def)=>`<details class="acc" data-acc="${k}"${accOn(k)||(def&&!localStorage.accOpen)?' open':''}><summary><span class="acci">${ic(i,20)}</span><span class="acct"><b>${t}</b><small>${d}</small></span><span class="accv">${ic('down',18)}</span></summary><div class="cd">${body}</div></details>`;
const SHR={circle:'50%',round:'22%',square:'6%',blob:'42% 58% 63% 37% / 41% 44% 56% 59%',leaf:'50% 10% 50% 10%'};
const ch=(l,k,o)=>`<div class="fl"><label>${l}</label><div class="chips" data-ck="${k}">${o.map(x=>`<button type="button" data-cv="${x[0]}">${k=='sh'?`<i class="shp" style="border-radius:${SHR[x[0]]}"></i>`:''}<span>${x[1]}</span></button>`).join('')}</div><select data-k="${k}" hidden tabindex="-1">${o.map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('')}</select></div>`;
const chSync=root=>root.querySelectorAll('.chips').forEach(c=>{const s=c.parentElement.querySelector('select');c.querySelectorAll('[data-cv]').forEach(b=>{const on=s&&b.dataset.cv==s.value;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})});
const dzW=k=>`<div class="dzw"><label class="dzl">${DZ[k][0]}</label><div class="dz" data-dz="${k}"></div>${k=='bg'?'<div class="act dzx" id="bgpa"></div>':''}<input type="file" hidden data-f="${k}" accept="${DZ[k][2]}"></div>`;
const normUrl=(u,k)=>{u=(u||'').trim();if(!u)return'';if(/^(https?:\/\/|mailto:)/i.test(u))return u;if(k=='email'||/^[^\s@\/]+@[^\s@\/]+\.[^\s@\/]+$/.test(u))return'mailto:'+u.replace(/^mailto:/i,'');return'https://'+u.replace(/^\/+/,'')};
/* Хадгалаагүй өөрчлөлтийг төхөөрөмж дээр түр хадгална (цонх хаагдах, шинэчлэлтээр дахин ачаалахад алдагдахгүй) */
const DK=()=>me?'biofDraft_'+me.id:'';let dT=0;
function saveDraft(now){if(!S||!me||!S.dirty)return;const w=()=>{try{const{busy:_b,...x}=S;localStorage[DK()]=JSON.stringify({t:Date.now(),S:x})}catch{}};clearTimeout(dT);now?w():dT=setTimeout(w,400)}
const clearDraft=()=>{clearTimeout(dT);try{localStorage.removeItem(DK())}catch{}};
function loadDraft(){try{const d=JSON.parse(localStorage[DK()]||'null');if(!d||!d.S||Date.now()-d.t>3*864e5){clearDraft();return null}/* Хуулж дуусаагүй байсан файлын төлөвийг арилгана (эс бөгөөс "Хуулж байна…" гэж гацна) */(d.S.links||[]).forEach(l=>{delete l.up;if(l.chk=='…')l.chk=''});return d}catch{return null}}
const mark=()=>{const b=document.getElementById('sbar');if(S)S.dirty=true;if(b){b.hidden=false;window.onbeforeunload=ev=>{saveDraft(true);ev.preventDefault();ev.returnValue=''}}saveDraft();hPush();updPrev()};
const dav=()=>user&&user.user_metadata&&user.user_metadata.avatar_url||'';
function fromMe(){
 const t=me.theme||{};
 return{un:me.username||'',dn:me.display_name||'',bi:me.bio||'',pr:!!me.presence_id,loc:t.loc||'',en:t.enter||'',ento:!t.noent,ad:!t.noad,tlm:t.tlm=='gyro'?'gyro':'touch',
  ac:t.set?(me.accent||'#ffffff'):'#ffffff',tc:t.tc||'#f5f5f5',bgc:t.bgc||'#0a0a0a',cc:t.cc||'#141414',ic:t.ic||'#2a2a2a',
  picm:hx(t.pic)?'custom':(['brand','text'].includes(t.pic)?t.pic:'text'),pcc:hx(t.pic)?t.pic:'#ffffff',bgp:/^\d{1,3}% \d{1,3}%$/.test(t.bgp||'')?t.bgp:'50% 50%',
  op:Math.round((t.op??.93)*100),bl:t.bl||0,r:t.r??20,sh:t.sh||'circle',fx:t.fx||'none',ls:t.ls||'fill',bfx:t.bfx||'none',
  font:FONTS[t.font]?t.font:'def',idx:!t.noidx,frame:FRAMES.some(x=>x[0]==t.frame)?t.frame:'none',vsnd:['ask','use','off'].includes(t.vsnd)?t.vsnd:'ask',digest:!!t.digest,nyon:!t.nyoff,tw:!!t.tw,tl:!!t.tl,grad:!!t.grad,mono:!!t.mono,anim:!!t.anim,swap:!!t.swap,vol:!!t.vol,disc:!!t.disc,gn:!!t.gn,gs:!!t.gs,gb:!!t.gb,
  as:{avatar:me.avatar_url||'',bg:me.bg_url||'',video:t.video||'',music:t.music||'',cursor:t.cursor||''},
  st:t.st||'',lay:t.lay=='clean'?'clean':'card',al:t.al=='left'?'left':'center',mt:t.mt||'',bgon:!!(t.bgg&&hx(t.bgg.a)),bga:(t.bgg&&hx(t.bgg.a)&&t.bgg.a)||'#1e1b4b',bgb:(t.bgg&&hx(t.bgg.b)&&t.bgg.b)||'#0f172a',bgd:clampN(t.bgg&&t.bgg.d,0,360,135),cdt:(t.cd&&t.cd.t)||'',cdat:(t.cd&&t.cd.at)||'',hv:!!t.hv,bdim:clampN(t.bdim,0,80,0),bblur:clampN(t.bblur,0,20,0),lan:LANS.some(x=>x[0]==t.lan)?t.lan:'none',lh:LHS.some(x=>x[0]==t.lh)?t.lh:'none',tzon:!!(t.tz&&tzOk(t.tz)),tz:tzOk(t.tz)?t.tz:'',bdm:BDRX.test(t.bd||'')?t.bd.slice(0,2):'',bdd:BDRX.test(t.bd||'')?t.bd.slice(3):'',pb:typeof t.pb=='string'?t.pb:'',trail:TRAILS.some(x=>x[0]==t.trail)?t.trail:'none',
  ab_job:(t.ab&&t.ab.job)||'',ab_sch:(t.ab&&t.ab.sch)||'',ab_gm:(t.ab&&t.ab.gm)||'',
  links:(me.links||[]).map(l=>{if(BLK.includes(l.icon))return blkIn(l);if(l.icon=='hdr')return{icon:'hdr',label:l.label||'',url:'',id:'',mode:'hdr',img:'',chk:''};if(l.icon=='bank')return{icon:'bank',label:l.label||'',bank:l.bank||'khan',acc:l.acc||'',holder:l.holder||'',url:'',id:'',mode:'bank',img:'',chk:''};if(l.emb){const x=embInfo(l.url);return{label:l.label||'',url:l.url||'',icon:x?x.k:'youtube',id:'',mode:'emb',img:'',chk:'',play:l.play=='auto'?'auto':'tap'}}const k=PL[l.icon]?l.icon:platFor(l.url),T=TPL[k];let id=l.id||'',mode='url';
   if(T){if(!id)id=idFrom(k,l.url);if(T[3].test(String(id).replace(/^@/,'')))mode='id';else id=''}
   return{label:l.label||'',url:l.url||'',icon:k,id,mode,img:LKIMG.test(l.img||'')?l.img:'',chk:'',hl:!!l.hl,ds:l.ds||'',sf:DTRX.test(l.sf||'')?l.sf:'',su:DTRX.test(l.su||'')?l.su:'',at:/^\d{4}-\d{2}-\d{2}$/.test(l.at||'')?l.at:''}}),trash:[]};
}
function dzHTML(k){
 const[,icn,,hint]=DZ[k],cur=k=='bg'?(S.as.bg||S.as.video):S.as[k],u=cu(cur);
 if(busy[k])return`<div class="spin"></div><b>${busy[k].p>0?'Шахаж байна…':'Хуулж байна, түр хүлээнэ үү…'}</b><small class="pct">${busy[k].p>0?Math.round(busy[k].p*100)+'%':''}</small>`;
 if(u){const pv=k=='music'?`<span class="pvi">${ic('music',30)}</span>`:(k=='bg'&&S.as.video?`<video src="${e(u)}" muted playsinline></video>`:`<img src="${e(u)}" alt="">`);
  return`${pv}<div class="dzb"><span class="dbtn">${ic('upload',16)}Солих</span><span class="dbtn x" data-rm="${k}">${ic('trash',16)}Устгах</span></div>`}
 return`${ic(icn,38)}<b>Файл оруулахын тулд дарна уу</b><small>${hint}</small>`;
}
const paint=k=>{const d=document.querySelector('.dz[data-dz="'+k+'"]');if(d)d.innerHTML=dzHTML(k);
 if(k=='bg'){const a=document.getElementById('bgpa');if(a){const u=cu(S.as.bg||S.as.video);a.innerHTML=u&&!busy.bg?`<button type="button" class="g" id="bgpv">${ic('eye',16)}Утас, компьютер дээр харах</button>`:'';const b=document.getElementById('bgpv');if(b)b.onclick=async()=>{const pos=await bgDlg(u,!!S.as.video,S.bgp);if(pos&&pos!=S.bgp){S.bgp=pos;mark()}}}}};
const paintP=k=>{const d=document.querySelector('.dz[data-dz="'+k+'"] .pct');if(d&&busy[k])d.textContent=Math.round(busy[k].p*100)+'%';else paint(k)};
const trashIf=u=>{if(u)S.trash.push(u)};
function setAs(k,url){const o=S.as[k];if(o&&pathOf(o)!=pathOf(url))S.trash.push(o);S.as[k]=url}
async function handle(k,f){
 const kind=k=='bg'?(f.type.startsWith('video')?'video':'bg'):k;
 let raw=false;
 try{
  if(k=='avatar'&&f.type.startsWith('image/')){
   const gif=f.type=='image/gif'&&f.size<=LIM.image;
   const keep=gif&&await dlg({icon:'image',title:'Хөдөлгөөнтэй GIF',body:'GIF-ээ хэвээр нь (хөдөлгөөнтэй) үлдээх үү? Тайрвал хөдөлгөөнгүй зураг болно.',ok:'Хэвээр үлдээх',cancel:'Тайрч тааруулах'});
   if(!keep){const b=await cropDlg(f,{out:512,title:'Профайл зургаа тааруулах'});if(!b)return;f=new File([b],'avatar.'+(extOf(b.type)||'webp'),{type:b.type})}
   raw=true;
  }
  busy[k]={p:0};paint(k);
  const url=await up(kind,f,p=>{busy[k]={p};paintP(k)},raw);
  if(k=='bg'){const o=kind=='bg'?'video':'bg';trashIf(S.as[o]);S.as[o]='';setAs(kind,url)}else setAs(k,url);
  busy[k]=0;paint(k);mark();
  if(k=='bg'){const pos=await bgDlg(cu(url),kind=='video',S.bgp);if(pos&&pos!=S.bgp){S.bgp=pos;mark()}}
  if(k=='bg'&&kind=='video'&&S.vsnd!='off')await bgSound(f);
 }catch(x){toast(/row-level security|exceeded|too large|payload|maximum allowed/i.test(x.message||'')?'Хадгалах зай дүүрсэн, файл оруулалт түр хаалттай эсвэл файлын лимит хэтэрсэн байна':(x.message||String(x)))}
 finally{if(busy[k]){busy[k]=0;paint(k)}}
}
/* Дэвсгэр видео дуутай бол түүнийг хуудасны дуу (MP3) болгох — тохиргоо: асуух / автомат / ашиглахгүй */
async function bgSound(f){
 const buf=await soundOf(f);if(!buf)return;
 if(S.vsnd=='ask'){const ok=await dlg({icon:'music',title:'Видео дуутай байна',body:S.as.music?'Энэ видеоны дууг хуудасны дуу болгох уу? Одоогийн дуу солигдоно.':'Энэ видеоны дууг хуудасны дуу болгох уу? (Тохиргоо → Бусад хэсгээс "асуухгүй" болгож болно)',ok:'Дууг ашиглах',cancel:'Дуугүй'});if(!ok)return}
 busy.music={p:0};paint('music');
 try{const b=await toMp3(f,LIM.audio,p=>{busy.music={p};paintP('music')},buf);const url=(await putFile('music',b,'audio/mpeg')).url;setAs('music',url);mark();toast('Видеоны дуу хуудасны дуу боллоо')}
 catch(x){toast(x.message||String(x))}
 finally{busy.music=0;paint('music')}
}
function rm(k){
 if(k=='bg'){trashIf(S.as.bg);trashIf(S.as.video);S.as.bg='';S.as.video=''}else{trashIf(S.as[k]);S.as[k]=''}
 mark();paint(k);
}
/* Өөрийн холбоосын сайт HTTPS дэмждэг эсэхийг шалгана (http ↔ https автоматаар засна) */
const PRB={};let prbOK=null;
const ping=(u,ms)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);return fetch(u,{mode:'no-cors',credentials:'omit',cache:'no-store',redirect:'follow',referrerPolicy:'no-referrer',signal:c.signal}).then(()=>'ok',()=>c.signal.aborted?'slow':'fail').finally(()=>clearTimeout(t))};
async function probe(url){
 let u;try{u=new URL(url)}catch{return null}
 if(!/^https?:$/.test(u.protocol)||!u.hostname.includes('.'))return null;
 const h=u.hostname.toLowerCase();
 if(HOST[h.replace(/^www\.|^m\./,'')])return'https';
 if(PRB[h])return PRB[h];
 if(prbOK==null)prbOK=ping('https://cdn.jsdelivr.net/npm/simple-icons@11.14.0/package.json',6000).then(r=>r=='ok');
 if(!(await prbOK))return null;
 const r=await ping('https://'+u.host+'/',7000);
 return PRB[h]=r=='ok'?'https':r=='fail'?'http':null;
}
/* Зураг / текст / видео блок */
const blkIn=l=>({icon:l.icon,mode:l.icon,tx:String(l.tx||''),label:String(l.label||''),url:l.icon=='pic'?String(l.url||''):'',img:LKIMG.test(l.img||'')?l.img:'',vid:VBRX.test(l.vid||'')?l.vid:'',id:'',chk:''});
const picUrl=l=>{const u=String(l.url||'').trim();if(!u)return'';const n=normUrl(u,'web');return/^https?:\/\/[^\/\s]+\.[^\/\s]+/i.test(n)?n:null};
const blkOut=l=>l.mode=='txt'?(String(l.tx||'').trim()?{icon:'txt',tx:String(l.tx).trim().slice(0,500)}:null)
 :l.mode=='pic'?(l.img?{icon:'pic',img:l.img,...(String(l.label||'').trim()?{label:String(l.label).trim().slice(0,60)}:{}),...(picUrl(l)?{url:picUrl(l)}:{})}:null)
 :l.mode=='vid'?(l.vid||l.img?{icon:'vid',...(l.vid?{vid:l.vid}:{}),...(l.img?{img:l.img}:{}),...(String(l.label||'').trim()?{label:String(l.label).trim().slice(0,60)}:{})}:null)
 :undefined;
const playOpts=v=>[['tap','Дарж тоглуулах'],['auto','Автоматаар тоглох (дуугүй)']].map(o=>`<option value="${o[0]}"${o[0]==v?' selected':''}>${o[1]}</option>`).join('');
const upErr=x=>/row-level security|policy|403/i.test(x&&x.message||'')?'Файл оруулах хязгаар дүүрсэн байна. Хэрэггүй зураг, видеогоо устгаад хадгалаад дахин оролдоно уу.':(x&&x.message||String(x));
const chkTxt=l=>l.chk=='https'?ic('lock',13)+' HTTPS — шифрлэгдсэн, аюулгүй':l.chk=='http'?ic('alert',13)+' HTTP — шифрлэлтгүй сайт':l.chk=='…'?'Сайтыг шалгаж байна…':l.chk=='?'?'Сайтыг шалгаж чадсангүй':e(linkUrl(l)||'');
const paintPv=i=>{const l=S.links[i],pv=document.querySelector('#llist [data-pv="'+i+'"]');if(!l||!pv)return;if(l.mode=='emb'){const x=embInfo(l.url);pv.className='pvu'+(x?' okk':l.url?' bad2':'');pv.innerHTML=x?ic('play',13)+' '+(PL[x.k][0])+' — хуудсан дээр шууд тоглоно':l.url?'Танигдсангүй. YouTube видео, Spotify дуу/плэйлист эсвэл SoundCloud дууны холбоос оруулна уу':'';return}pv.className='pvu'+(l.chk=='https'?' okk':l.chk=='http'?' bad2':'');pv.innerHTML=l.mode=='id'?(String(l.id||'').trim()?e(linkUrl(l)||'Буруу байна — зөвхөн нэр/ID-гаа бичнэ үү'):''):chkTxt(l)};
async function chk(i,quiet){
 const l=S.links[i];if(!l||l.mode=='id'||l.mode=='emb'||l.icon=='email')return;
 const u=normUrl(l.url,l.icon);if(!/^https?:\/\/[^\/\s]+\.[^\/\s]+/i.test(u)){l.chk='';paintPv(i);return}
 l.chk='…';paintPv(i);
 const r=await probe(u);if(S.links[i]!==l)return;
 if(r){const fx=u.replace(/^https?:/i,r+':');l.chk=r;if(fx!==l.url){l.url=fx;const inp=document.querySelector('#llist input[data-li="'+i+'"][data-lf="url"]');if(inp)inp.value=fx;if(!quiet&&fx.toLowerCase()!=u.toLowerCase())toast(r=='https'?'Энэ сайт HTTPS дэмждэг тул https:// болголоо':'Энэ сайт HTTPS дэмждэггүй тул http:// болголоо');mark()}}
 else l.chk='?';
 paintPv(i);
}
function linkRow(l,i){
 const mv=`<div class="la"><button type="button" data-mv="${i}" data-d="-1" aria-label="Дээш">${ic('up',16)}</button><button type="button" data-mv="${i}" data-d="1" aria-label="Доош">${ic('down',16)}</button><button type="button" class="dg" data-del="${i}" aria-label="Устгах">${ic('trash',16)}</button></div>`;
 if(l.mode=='txt')return`<div class="lr blk"><div class="lic"><span class="pt hdi" style="width:42px;height:42px">${ic('text',20)}</span></div><div class="lf"><textarea data-li="${i}" data-lf="tx" maxlength="500" rows="3" placeholder="Юу ч бичиж болно: өөрийн тухай, мэдээ, ишлэл…">${e(l.tx)}</textarea><small class="mu">Текст блок · 500 тэмдэгт хүртэл. Мөр шилжүүлж болно.</small></div>${mv}</div>`;
 if(l.mode=='pic'){const im=limg({id:me.id},l);return`<div class="lr blk"><div class="lic"><button type="button" class="bth" data-bpick="${i}" aria-label="Зураг сонгох">${im?`<img src="${e(im)}" alt="">`:ic('image',22)}</button></div><div class="lf"><button type="button" class="g bup" data-bpick="${i}">${ic('upload',16)}${im?'Зураг солих':'Зураг сонгох'}</button><input data-li="${i}" data-lf="label" maxlength="60" placeholder="Тайлбар (заавал биш)" value="${e(l.label)}"><input data-li="${i}" data-lf="url" inputmode="url" placeholder="Дарахад нээгдэх холбоос (заавал биш)" value="${e(l.url)}" autocomplete="off" autocapitalize="none" spellcheck="false"><small class="pvu" data-pv="${i}"></small></div>${mv}</div>`}
 if(l.mode=='vid'){const po=limg({id:me.id},l);return`<div class="lr blk"><div class="lic"><button type="button" class="bth" data-vpick="${i}" aria-label="GIF сонгох">${po?`<img src="${e(po)}" alt="">`:ic('gif',22)}</button></div><div class="lf"><button type="button" class="g bup" data-vpick="${i}"${l.up?' disabled':''}>${l.up?'<span class="spin sm"></span>Хуулж байна…':ic('upload',16)+(l.vid||l.img?'GIF солих':'GIF сонгох')}</button><small class="mu" data-vpg="${i}">${l.vid||l.img||l.up?'':'GIF зураг (3MB хүртэл) эсвэл богино видео (45 сек хүртэл) сонгоно уу.'}</small><input data-li="${i}" data-lf="label" maxlength="60" placeholder="Тайлбар (заавал биш)" value="${e(l.label)}"><small class="mu">GIF шиг дуугүй, давтагдаж тоглоно. Видео сонговол автоматаар GIF шиг болгоно.</small></div>${mv}</div>`}
 if(l.mode=='hdr')return`<div class="lr hdr"><div class="lic"><span class="pt hdi" style="width:42px;height:42px">${ic('text',20)}</span></div><div class="lf"><input data-li="${i}" data-lf="label" maxlength="40" placeholder="Гарчиг (жишээ: Миний сошиал)" value="${e(l.label)}"><small class="mu">Холбоосуудыг бүлэглэх гарчиг. Хуудсан дээр жижиг гарчиг болж харагдана.</small></div><div class="la"><button type="button" data-mv="${i}" data-d="-1" aria-label="Дээш">${ic('up',16)}</button><button type="button" data-mv="${i}" data-d="1" aria-label="Доош">${ic('down',16)}</button><button type="button" class="dg" data-del="${i}" aria-label="Устгах">${ic('trash',16)}</button></div></div>`;
 if(l.mode=='bank')return`<div class="lr"><div class="lic">${bankSvg(l.bank,42)}</div><div class="lf"><input data-li="${i}" data-lf="label" maxlength="40" placeholder="Гарчиг (жишээ: Хандив)" value="${e(l.label)}"><select data-li="${i}" data-lf="bank">${BANKS.map(b=>`<option value="${b[0]}"${b[0]==l.bank?' selected':''}>${b[1]}</option>`).join('')}</select><input data-li="${i}" data-lf="acc" inputmode="numeric" maxlength="34" placeholder="Дансны дугаар" value="${e(l.acc)}" autocomplete="off"><input data-li="${i}" data-lf="holder" maxlength="40" placeholder="Данс эзэмшигчийн нэр (заавал биш)" value="${e(l.holder)}" autocomplete="off"><small class="mu">Хуудсан дээр дарахад дансны дугаар автоматаар хуулагдана.</small></div><div class="la"><button type="button" data-mv="${i}" data-d="-1" aria-label="Дээш">${ic('up',16)}</button><button type="button" data-mv="${i}" data-d="1" aria-label="Доош">${ic('down',16)}</button><button type="button" class="dg" data-del="${i}" aria-label="Устгах">${ic('trash',16)}</button></div></div>`;
 if(l.mode=='emb')return`<div class="lr emr"><div class="lic">${plat(l.icon,42)}</div><div class="lf"><input data-li="${i}" data-lf="label" maxlength="40" placeholder="Гарчиг (заавал биш)" value="${e(l.label)}"><input data-li="${i}" data-lf="url" inputmode="url" placeholder="YouTube, Spotify эсвэл SoundCloud холбоос" value="${e(l.url)}" autocomplete="off" autocapitalize="none" spellcheck="false"><small class="pvu" data-pv="${i}"></small><select data-li="${i}" data-lf="play">${playOpts(l.play)}</select><small class="mu">Автомат тоглуулалт зөвхөн YouTube-д ажиллана (дуугүй эхэлнэ).</small></div><div class="la"><button type="button" data-mv="${i}" data-d="-1" aria-label="Дээш">${ic('up',16)}</button><button type="button" data-mv="${i}" data-d="1" aria-label="Доош">${ic('down',16)}</button><button type="button" class="dg" data-del="${i}" aria-label="Устгах">${ic('trash',16)}</button></div></div>`;
 const t=TPL[l.icon],idm=t&&l.mode=='id',pre=t?t[0].split('{id}')[0].replace(/^https?:\/\/(www\.)?/,''):'',suf=t?t[0].split('{id}')[1]:'';
 const im=limg({id:me.id},l),can=l.icon=='web'||canIco(me);
 const icon=`<div class="lic">${plat(l.icon,42,im)}${can?`<button type="button" class="lib" data-ico="${i}" title="Дүрс солих" aria-label="Дүрс солих">${ic('image',13)}</button>`:''}</div>`;
 const body=idm
  ?`<div class="ipw idw"><span class="pfx">${e(pre)}</span><input data-li="${i}" data-lf="id" maxlength="80" placeholder="${e(t[2])}" value="${e(l.id||'')}" autocomplete="off" autocapitalize="none" spellcheck="false"><span class="sfx">${e(suf)}</span></div><small class="mu">Зөвхөн ${e(t[1].toLowerCase())}-аа бичнэ. Жишээ: ${e(t[2])}</small><small class="pvu" data-pv="${i}"></small>`
  :`<input data-li="${i}" data-lf="url" inputmode="${l.icon=='email'?'email':'url'}" placeholder="${l.icon=='email'?'name@mail.com':'https://...'}" value="${e(l.url)}" autocomplete="off" autocapitalize="none" spellcheck="false"><small class="pvu" data-pv="${i}"></small>${t?`<button type="button" class="lnk" data-mode="${i}">Зөвхөн нэрээр оруулах</button>`:''}`;
 return`<div class="lr${l.hl?' hlr':''}">${icon}<div class="lf"><input data-li="${i}" data-lf="label" maxlength="40" placeholder="Нэр" value="${e(l.label)}"><input data-li="${i}" data-lf="ds" maxlength="60" placeholder="Тайлбар (заавал биш)" value="${e(l.ds||'')}" class="dsi">${body}${l.img?`<button type="button" class="lnk" data-icx="${i}">Өөрийн дүрсийг арилгах</button>`:''}${l.schO||l.sf||l.su?`<div class="lsch"><div><label>Харагдаж эхлэх</label><input type="datetime-local" data-li="${i}" data-lf="sf" value="${e(l.sf||'')}"></div><div><label>Харагдахаа болих</label><input type="datetime-local" data-li="${i}" data-lf="su" value="${e(l.su||'')}"></div></div><small class="mu">Хоосон бол үргэлж харагдана. Хугацаа нь таны төхөөрөмжийн цагаар. <button type="button" class="lnk" data-schx="${i}">Хуваарь арилгах</button></small>`:''}</div><div class="la"><button type="button" class="${l.hl?'on':''}" data-hl="${i}" aria-label="Онцлох" title="Онцлох (гэрэлтэж харагдана)">${ic('star',16)}</button><button type="button" class="${l.sf||l.su?'on':''}" data-sch="${i}" aria-label="Хуваарь" title="Хуваарь: хэзээ харагдахыг тохируулах">${ic('cal',16)}</button><button type="button" data-mv="${i}" data-d="-1" aria-label="Дээш">${ic('up',16)}</button><button type="button" data-mv="${i}" data-d="1" aria-label="Доош">${ic('down',16)}</button><button type="button" class="dg" data-del="${i}" aria-label="Устгах">${ic('trash',16)}</button></div></div>`;
}
function paintLinks(){
 const L=document.getElementById('llist');if(!L)return;
 L.innerHTML=S.links.map(linkRow).join('')||'<p class="mu" style="text-align:center;margin-top:16px">Одоогоор холбоос алга.</p>';S.links.forEach((_,i)=>paintPv(i));
}
const preH=()=>`<div class="fl"><label>Бэлэн загвар</label><div class="pre">${PRE.map(p=>`<button type="button" class="ps" data-pre="${p[0]}" aria-label="${p[1]}"><i style="--s1:${p[2].bgc};--s2:${p[2].ac};--s3:${p[2].cc}"></i><span>${p[1]}</span></button>`).join('')}</div><small>Загвар сонговол өнгөнүүд автоматаар солигдоно. Дараа нь доороос өөрөөр засаж болно.</small></div>`;
const secC=()=>`<p class="mu acch">${ic('spark',16)}<span>Доорх хэсэг бүр дээр дарж нээгээрэй. Өөрчлөлт шууд урьдчилан харахад харагдана. Дуусаад "Хадгалах" товчийг дараарай.</span></p>${acc('tpl','spark','Загвар сонгох','Нэг товшоод өнгө, фонт, хэлбэр бүгд солигдоно',`<div id="tplc"><p class="mu" style="margin-bottom:10px">Таалагдсан загвар дээрээ "Ашиглах" дар. Дараа нь доорх хэсгүүдээс өөрөө засаж болно.</p><div class="tabs3">${[['pre','Бэлэн'],['pop','Алдартай'],['new','Шинэ'],['fav','Дуртай'],...(canIco(me)?[['mine','Миний']]:[])].map((x,i)=>`<button type="button" class="${i?'':'on'}" data-tt="${x[0]}">${x[1]}</button>`).join('')}</div><div class="tplg" id="tplg"></div>${canIco(me)?`<button type="button" class="g" id="tplp" style="margin-top:12px">${ic('upload',16)}Одоогийн загвараа нийтлэх</button>`:'<small class="mu" style="display:block;margin-top:10px">Баталгаажсан хэрэглэгчид өөрийн загвараа бусдад нийтэлж болно.</small>'}</div>`,1)}${acc('file','image','Зураг ба дуу','Профайл зураг, дэвсгэр, дуу оруулах',`${['avatar','bg','music','cursor'].map(dzW).join('')}${ip('Дууны нэр (тоглуулагчийн хажууд)','mt','music','Жишээ: Artist — Song',50)}`,1)}${acc('about','text','Миний тухай','Тайлбар, статус, байршил',`${ip('Тайлбар (bio)','bi','text','Өөрийнхөө тухай товч бичнэ үү',200)}${ip('Одоогийн статус','st','spark','Жишээ: Дизайнер | Хөгжимчин',60)}<small class="mu" style="display:block;margin:-6px 0 10px">Хэд хэдэн статусыг | тэмдгээр тусгаарлавал ээлжилж солигдоно.</small>${ip('Байршил','loc','pin','Жишээ нь: Улаанбаатар',30)}<div class="bdr">${sl('Төрсөн сар','bdm',[['','—'],...Array.from({length:12},(_,i)=>[String(i+1).padStart(2,'0'),(i+1)+'-р сар'])])}${sl('Төрсөн өдөр','bdd',[['','—'],...Array.from({length:31},(_,i)=>[String(i+1).padStart(2,'0'),String(i+1)])])}</div><small class="mu">Он бичихгүй. Төрсөн өдрөөрөө хуудсан дээр тань баярын тэмдэг, конфетти гарна.</small>${sl('Онцлох тэмдэг (нэрний хажууд)','pb',[['','Байхгүй'],...BADGES.filter(b=>b[3](me)).map(b=>[b[0],b[1]])])}`)}${acc('face','user','Зураг ба нэр','Профайл зургийн хүрээ, хэлбэр, нэрний эффект, фонт',`${slx('Профайл зургийн хүрээ','frame',FRAMES.map(f=>{const lk=!bOK(me,f[2]);return[f[0],f[1]+(lk?lockLbl(f[2]):''),lk]}))}${ch('Профайл зургийн хэлбэр','sh',[['circle','Дугуй'],['round','Зөөлөн дөрвөлжин'],['square','Дөрвөлжин'],['blob','Дусал (blob)'],['leaf','Навч']])}${slx('Нэрний эффект','fx',NAMEFX.map(f=>{const lk=!bOK(me,f[2]);return[f[0],f[1]+(lk?lockLbl(f[2]):''),lk]}))}${sl('Фонт','font',Object.keys(FONTS).map(k=>[k,FONTS[k][0]]))}${tg('Нэрэнд гэрэл нэмэх','gn')}`)}${acc('links','link','Холбоосын харагдах байдал','Хэлбэр, байрлал, хөдөлгөөн, гэрэл',`${ch('Холбоосын загвар','ls',[['fill','Дүүрэн'],['outline','Хүрээтэй'],['pill','Дугуйрсан'],['icons','Зөвхөн дүрс']])}${ch('Текстийн байрлал','al',[['center','Голдоо'],['left','Зүүн тийш']])}${sl('Холбоос гарч ирэх хөдөлгөөн','lan',LANS)}${sl('Холбоос дээр хулгана аваачихад','lh',LHS)}<small class="mu" style="display:block;margin:-4px 0 10px">Хөдөлгөөнийг багасгах тохиргоотой төхөөрөмжид автоматаар унтарна.</small>${tg('Холбоосуудад гэрэл нэмэх','gs')}${tg('Өнгө сольж харуулах','swap','Холбоосыг гол өнгөөр дүүргэнэ')}${tg('Тэмдгүүдэд гэрэл нэмэх','gb')}`)}${acc('bg','layers','Дэвсгэр ба хайрцаг','Дэвсгэрийн эффект, харанхуйлах, тунгалаг байдал',`${ch('Хуудасны хэлбэр','lay',[['card','Хайрцагтай'],['clean','Хайрцаггүй']])}<small class="mu" style="display:block;margin:-6px 0 10px">Хайрцаггүй бол бичиг шууд дэвсгэр дээр харагдана.</small>${sl('Дэвсгэрийн эффект','bfx',BGFX)}${rg('Дэвсгэрийг харанхуйлах','bdim',0,80,5,'%','Дэвсгэр зураг, видео тод байвал бичиг илүү уншигдана')}${rg('Дэвсгэрийг бүдгэрүүлэх','bblur',0,20,1,'px')}${rg('Хайрцгийн тунгалаг байдал','op',20,100,5,'%')}${rg('Хайрцгийн бүдгэрүүлэлт','bl',0,20,1,'px','Утсан дээр удаан ажиллаж болзошгүй')}${rg('Булангийн дугуйрал','r',0,40,1,'px')}${sl('Хулганы мөр (компьютер)','trail',TRAILS)}`)}${acc('color','drop','Өнгө','Гол өнгө, текст, дэвсгэрийн өнгө',`${preH()}<div class="ctl"><button type="button" class="g" id="cpic">${ic('drop',16)}Зурагнаасаа өнгө авах</button><button type="button" class="g" id="crnd">${ic('dice',16)}Санамсаргүй загвар</button></div>${cp('Гол өнгө','ac')}${cp('Текстийн өнгө','tc')}${cp('Дэвсгэрийн өнгө','bgc')}${cp('Хайрцгийн өнгө','cc')}<div class="ctw" id="ctw" hidden></div>${ch('Дүрсний өнгө','picm',[['text','Текстийн өнгө'],['brand','Платформын өнгө'],['custom','Өөрөө сонгох']])}${cp('Дүрсний өөрийн өнгө','pcc')}${tg('Градиент ашиглах','grad','Хайрцгийг гол өнгөөр зөөлөн сүүдэрлэнэ')}${tg('Градиент дэвсгэр','bgon','Дэвсгэр зураг/видеогүй үед хоёр өнгөөр будна')}${cp('Градиентын 1-р өнгө','bga')}${cp('Градиентын 2-р өнгө','bgb')}${rg('Градиентын өнцөг','bgd',0,360,15,'°')}`)}${acc('cd','pulse','Тоолуур','Тодорхой өдөр хүртэл үлдсэн хугацааг харуулах',`<p class="mu" style="margin-bottom:10px">Хуудсан дээр тодорхой өдөр хүртэл үлдсэн хугацааг харуулна (жишээ: шинэ дуу гарах, тэмцээн). Огноогоо арилгавал харагдахгүй.</p>${ip('Тоолуурын гарчиг','cdt','spark','Жишээ: Шинэ дуу гарахад',30)}<div class="fl"><label>Хэзээ хүртэл</label><div class="ipw">${ic('pulse',18)}<input type="datetime-local" data-k="cdat"></div></div>`)}${acc('more','sliders','Нэмэлт','Орох дэлгэц, дуу, 3D хөдөлгөөн гэх мэт',`${tg('Орох дэлгэц','ento','Хуудас нээгдэхэд эхлээд "дарж орох" дэлгэц гарна. Дуу автоматаар тоглоход хэрэгтэй.')}<div data-w="en">${ip('Орох дэлгэцийн бичвэр','en','spark','Орохын тулд дарна уу',40)}</div>${tg('Дууны хяналт','vol','Дууны түвшин тохируулагч гаргана')}${ch('Дэвсгэр видеоны дуу','vsnd',[['ask','Дуутай бол асуух'],['use','Хуудасны дуу болгох'],['off','Дууг ашиглахгүй']])}<small class="mu" style="display:block;margin:-6px 0 10px">Дэвсгэр видео дуутай бол түүнийг хуудасны дуу болгож болно.</small>${tg('Бичигдэх bio','tw','Тайлбар үсэг үсгээр бичигдэнэ')}${tg('Хөдөлгөөнт гарчиг','anim','Хөтчийн таб дээрх нэр хөдөлнө')}${tg('Үзэлтийн тоог нуух','hv','Хуудсан дээр үзэлтийн тоо харагдахгүй')}${tg('"Өөрийн хуудсаа үүсгэх" санал','ad','Таны хуудсанд анх удаа орж ирсэн зочинд biof-ийн жижиг санал нэг удаа, доод талд нь харагдана. Унтраавал харагдахгүй.')}${dav()?tg('Discord зургаа ашиглах','disc','Профайл зураг нь таны Discord зураг болно'):''}${tg('3D хөдөлгөөн','tl','Компьютер дээр хулганы хөдөлгөөнийг дагана. Утсан дээр доорх сонголтоор ажиллана.')}<div data-w="tlm">${ch('3D хөдөлгөөн утсан дээр','tlm',[['touch','Дарж хөдөлгөх'],['gyro','Утсаа хазайлгах']])}<small class="mu" style="display:block;margin:-6px 0 10px">Утсаа хазайлгахад gyroscope ашиглана.</small></div>`)}`;
const secL=()=>`<div class="cd"><h3>${ic('link',20)}Холбоосоо нэмэх</h3><p class="mu">Платформоо сонгоод зөвхөн нэр эсвэл ID-гаа бичнэ. Бүтэн холбоос хуулбал нэрийг нь өөрөө салгаж авна.${canIco(me)?' Та баталгаажсан тул дүрс бүрийг өөрийн зургаар сольж болно.':''}</p><div class="pgrid" id="pgr">${PLORD.filter(k=>PL[k]&&k!='web').map((k,i)=>`<button type="button" class="pb${i>8?' pmo':''}" data-add="${k}">${plat(k,44)}<span>${PL[k][0]}</span></button>`).join('')}</div><button type="button" class="g pmore" id="pmore">${ic('down',16)}<span>Бусад платформ (${PLORD.filter(k=>PL[k]&&k!='web').length-9})</span></button><button type="button" class="wide" data-add="web">${plat('web',36)}<span><b>Өөрийн холбоос нэмэх</b><small>Дурын хаяг, өөрөө нэр өгч болно</small></span></button><button type="button" class="wide" data-add="bank">${plat('bank',36)}<span><b>Данс нэмэх</b><small>Хаан, Голомт, Monpay гэх мэт — дарахад дансны дугаар хуулагдана</small></span></button><button type="button" class="wide" data-add="emb">${plat('youtube',36)}<span><b>Видео / дуу оруулах</b><small>YouTube, Spotify, SoundCloud — хуудсан дээр шууд тоглоно (3 хүртэл)</small></span></button><button type="button" class="wide" data-add="hdr"><span class="pt hdi" style="width:36px;height:36px">${ic('text',18)}</span><span><b>Гарчиг нэмэх</b><small>Холбоосуудаа бүлэглэнэ. Жишээ: "Сошиал", "Хөгжим" (4 хүртэл)</small></span></button><h3 class="bgh">${ic('image',20)}Зураг, текст, GIF</h3><p class="mu">Хуудсандаа гоё зураг, өөрийн бичвэр, GIF оруулаарай. Холбоосуудтай адил дээш доош зөөж байрлуулна.</p><div class="bgrid"><button type="button" class="pb" data-add="pic"><span class="pt hdi">${ic('image',22)}</span><span>Зураг</span></button><button type="button" class="pb" data-add="txt"><span class="pt hdi">${ic('text',22)}</span><span>Текст</span></button><button type="button" class="pb" data-add="vid"><span class="pt hdi">${ic('gif',22)}</span><span>GIF</span></button></div></div><div id="llist"></div><input type="file" hidden id="lif" accept="image/*"><input type="file" hidden id="bif">`;
const secA=()=>`<h2 class="sh">Үндсэн мэдээлэл</h2><div class="cd">${ip('Хэрэглэгчийн нэр','un','user','username',20)}<div class="fl"><label>Имэйл</label><div class="ipw emrow">${ic('link',18)}<span class="sel" style="padding:13px 0" id="emv">${user&&user.email?e(user.email):'<span class="mu">Имэйлгүй</span>'}</span><button type="button" class="g" data-emc="1">${ic('edit',14)}${user&&user.email?'Солих':'Нэмэх'}</button></div></div><small class="mu">Нэрээ 7 хоногт нэг л удаа солино. Зөвхөн a-z, 0-9, _ ашиглана.</small><br><br>${ip('Харагдах нэр','dn','text','Таны нэр',40)}<div class="fl"><label>Таны bid</label><div class="ipw">${ic('badge',18)}<span style="padding:13px 0">#${me.bid}</span></div></div></div>
<h2 class="sh">Миний тухай</h2><div class="cd"><p class="mu" style="margin-bottom:10px">Хуудсан дээр жижиг шошго болж харагдана. Хоосон үлдээвэл харагдахгүй.</p>${ip('Ажил','ab_job','work','Жишээ: Дизайнер',40)}${ip('Сургууль','ab_sch','school','Жишээ: МУИС',40)}${ip('Дуртай тоглоом','ab_gm','game','Жишээ: Roblox',40)}${tg('Миний цагийг харуулах','tzon','Зочид таны одоогийн цаг, цагийн бүсийг (жишээ: Ulaanbaatar) харна. Унтраавал харагдахгүй.')}</div>
<h2 class="sh">Хайлт</h2><div class="cd">${tg('Google хайлтад харагдах','idx','Асаалттай үед таны хуудас тэргүүлэгчдэд орвол Google-ээр хайхад гарч болно.')}</div>
<h2 class="sh">Мэдэгдэл</h2><div class="cd" id="pushc"><p class="mu">Ачаалж байна…</p></div>
${user&&user.email?`<h2 class="sh">Имэйл тайлан</h2><div class="cd">${tg('7 хоног бүрийн тайлан','digest','Даваа гараг бүр хуудсаа хэдэн хүн үзсэнийг '+e(user.email)+' хаяг руу авна.')}</div>`:''}${nySeason()?`<h2 class="sh">Шинэ жилийн захидал</h2><div class="cd">${tg('Захидал хүлээж авах','nyon','Бусад хүн таны хуудсан дээр шинэ жилийн захидал бичиж болно. Захидлууд шинэ жилийн шөнө нээгдэнэ.')}<a class="tpl" href="/letters">${ic('mail',14)}<span>Миний захидлууд</span>${ic('arrow',14)}</a></div>`:''}
<h2 class="sh">Миний мэдээлэл</h2><div class="cd"><p class="mu" style="margin-bottom:10px">Таны biof дээрх бүх мэдээллийг (профайл, холбоос, тохиргоо, хүсэлтүүд, загварууд) нэг файл болгон татна.</p><button type="button" class="g" id="exp">${ic('download',16)}Мэдээллээ татах (JSON)</button></div>
<h2 class="sh">Discord</h2><div class="cd">${PRESENCE_ON?tg('Discord төлөвөө харуулах','pr','Онлайн эсвэл идэвхтэй байгаагаа хуудсан дээрээ харуулна. Анхаар: таны Discord ID болон онлайн төлөв хуудас үзсэн хүн бүрт харагдана. discord.gg/lanyard серверт нэгдсэн байх шаардлагатай.'):`<div class="mnt">${ic('alert',18)}<div><b>Discord төлөв түр засвартай байна</b><small>Онлайн төлөв харуулах боломжийг сайжруулж байна. Удахгүй дахин нээгдэнэ.</small></div></div>`}</div>
<h2 class="sh">Бүртгэл устгах</h2><div class="cd dz2"><p class="mu" style="margin-bottom:12px">Бүртгэлээ устгавал хуудас, зураг, дуу, холбоос, үзэлт, like бүгд бүр мөсөн устна. Буцаах боломжгүй.</p><button class="g dng2" type="button" id="del">${ic('trash',18)}Бүртгэлээ устгах</button></div><h2 class="sh">Гарах</h2><div class="cd"><button class="g" type="button" id="lo">${ic('logout',18)}Системээс гарах</button></div>`;
const secB=()=>`<h2 class="sh">Баталгаажсан тэмдэг</h2><div class="cd" id="vrq"><p class="mu">Ачаалж байна…</p></div><h2 class="sh">Таны тэмдгүүд</h2><p class="mu">Тэмдэг бүр өөрийн онцгой гоёлтой (хүрээ, нэрний эффект). Зөвхөн харагдах байдал, давуу эрх биш. Авсан гоёлоо "Чимэх → Зураг ба нэр" хэсгээс сонгоно.</p>${BADGES.map(b=>{const on=b[3](me),pk=perksOf(b[0]);return`<div class="br${on?' on':''}"><span class="bi">${ic(b[4],26)}</span><div><b>${b[1]}</b><small>${b[2]}</small>${pk.length?`<ul class="bpk">${pk.map(x=>`<li>${ic(on?'spark':'lock',12)} ${x}</li>`).join('')}</ul>`:''}</div>${on?`<span class="ok">${ic('check',20)}</span>`:''}</div>`}).join('')}`;
/* Контраст шалгах (WCAG): текст ба хайрцаг/дэвсгэрийн өнгө хэт ойрхон бол анхааруулж, нэг товчоор засна */
const rLum=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return null;return[0,2,4].map(i=>{const c=parseInt(m[1].slice(i,i+2),16)/255;return c<=.03928?c/12.92:((c+.055)/1.055)**2.4}).reduce((s,c,i)=>s+c*[.2126,.7152,.0722][i],0)};
const ctr=(a,b)=>{const x=rLum(a),y=rLum(b);if(x==null||y==null)return 21;return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
function ctCheck(root){
 const w=root.querySelector('#ctw');if(!w)return;
 const bg=S.lay=='clean'?S.bgc:S.cc,r=ctr(S.tc,bg),ra=ctr(S.ac,bg);
 if(r>=4.5&&ra>=3){w.hidden=true;return}
 w.hidden=false;
 w.innerHTML=`${ic('alert',16)}<span><b>Уншигдахад хэцүү байж магадгүй</b><small>${r<4.5?`<span>Текст ба ${S.lay=='clean'?'дэвсгэр':'хайрцаг'}-ийн ялгаа бага</span> (${r.toFixed(1)}:1). `:''}${ra<3?`<span>Гол өнгө ба ${S.lay=='clean'?'дэвсгэр':'хайрцаг'}-ийн ялгаа бага</span> (${ra.toFixed(1)}:1).`:''}</small></span><button type="button" class="g sm" id="ctfix">Автоматаар засах</button>`;
 w.querySelector('#ctfix').onclick=()=>{const dark=rLum(bg)>.18;if(r<4.5)S.tc=dark?'#141414':'#f5f5f5';if(ra<3)S.ac=dark?'#7a4f00':'#f1d58a';S.tchg=true;refresh(root);mark();toast('Өнгийг заслаа')};
}
function refresh(root){
 root.querySelectorAll('[data-k]').forEach(el=>{
  const k=el.dataset.k,o=root.querySelector('[data-o="'+k+'"]');
  if(el.type=='checkbox')el.checked=!!S[k];else el.value=S[k];
  if(o)o.textContent=el.value});
 const pw=root.querySelector('[data-w="pcc"]');if(pw)pw.hidden=S.picm!='custom';
 wvis(root);chSync(root);ctCheck(root);
}
const wvis=root=>{const a=root.querySelector('[data-w="en"]'),b=root.querySelector('[data-w="tlm"]');if(a)a.hidden=!S.ento;if(b)b.hidden=!S.tl};
function bindAll(root){
 refresh(root);
 root.querySelectorAll('.chips').forEach(c=>c.addEventListener('click',ev=>{const b=ev.target.closest('[data-cv]');if(!b)return;const s=c.parentElement.querySelector('select');if(!s||s.value==b.dataset.cv)return;s.value=b.dataset.cv;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));chSync(c.parentElement)}));
 root.querySelectorAll('details.acc').forEach(d=>d.addEventListener('toggle',()=>{try{const o=[...document.querySelectorAll('details.acc[open]')].map(x=>x.dataset.acc);localStorage.accOpen=JSON.stringify(o)}catch{}}));
 root.querySelectorAll('[data-k]').forEach(el=>{
  const k=el.dataset.k,o=root.querySelector('[data-o="'+k+'"]');
  el.addEventListener('input',()=>{
   if(['ac','tc','bgc','cc','pcc','picm'].includes(k))S.tchg=true;
   if(k=='un')unFix(el);
   S[k]=el.type=='checkbox'?el.checked:el.type=='range'?+el.value:el.value;
   if(k=='tzon'&&S.tzon){try{S.tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch{S.tz=''}if(!tzOk(S.tz)){S.tzon=false;el.checked=false;toast('Таны цагийн бүсийг тодорхойлж чадсангүй');return}}
   if(k=='lan')S._lp=Date.now();
   if(k=='ento'||k=='tl')wvis(root);
   if(k=='picm'){const pw=root.querySelector('[data-w="pcc"]');if(pw)pw.hidden=S.picm!='custom'}
   if(o)o.textContent=el.value;mark();if(['ac','tc','bgc','cc','lay'].includes(k))ctCheck(root)});
 });
}
function wireDz(root){
 Object.keys(DZ).forEach(k=>{
  const d=root.querySelector('.dz[data-dz="'+k+'"]'),f=root.querySelector('[data-f="'+k+'"]');paint(k);
  d.onclick=ev=>{if(ev.target.closest('[data-rm]')){rm(k);return}if(!busy[k])f.click()};
  f.onchange=()=>{if(f.files[0])handle(k,f.files[0]);f.value=''};
  d.ondragover=ev=>{ev.preventDefault();d.classList.add('over')};
  d.ondragleave=()=>d.classList.remove('over');
  d.ondrop=ev=>{ev.preventDefault();d.classList.remove('over');const x=ev.dataTransfer.files[0];if(x&&!busy[k])handle(k,x)};
 });
}
async function save(v){
 const sv=document.getElementById('sv');if(!sv||sv.disabled)return;sv.disabled=true;sv.innerHTML='<span class="spin sm"></span>Хадгалж байна…';
 try{
  if(Object.values(busy).some(Boolean))return toast('Файл хуулж дуусахыг хүлээнэ үү');
  const bad=S.links.find(l=>l.mode=='pic'?picUrl(l)===null:BLK.includes(l.mode)||l.mode=='hdr'?false:l.mode=='bank'?!/^[0-9A-Za-z\- ]{4,34}$/.test(String(l.acc||'').trim()):!linkUrl(l));
  if(bad){openTab('l');toast((bad.label||(PL[bad.icon]||['Зураг'])[0])+': '+(bad.mode=='pic'?'дарахад нээгдэх холбоос буруу байна':bad.mode=='bank'?'дансны дугаар буруу байна':bad.mode=='id'?'нэр/ID буруу байна':'холбоос хоосон эсвэл буруу байна'));return}
  /* шалгаагүй өөрийн холбоосуудыг HTTPS эсэхээр шалгана (дээд тал нь ~8 сек) */
  const pend=S.links.map((l,i)=>l.mode!='id'&&l.icon!='email'&&!l.chk?chk(i,true):null).filter(Boolean);
  if(pend.length)await Promise.race([Promise.all(pend),new Promise(r=>setTimeout(r,8000))]);
  const bs=S.links.find(l=>DTRX.test(l.sf||'')&&DTRX.test(l.su||'')&&l.su<=l.sf);if(bs){openTab('l');toast((bs.label||PL[bs.icon][0])+': дуусах хугацаа эхлэхээсээ хойно байх ёстой');return}
  const un=S.un.trim().toLowerCase();
  if(un&&un!=me.username){const{data,error}=await sb.rpc('claim_username',{u:un});if(error)throw error;if(data!='ok'){openTab('a');toast(ERR[data]||String(data));return}}
  const ci=canIco(me);
  const links=S.links.filter(l=>l.mode!='hdr'||String(l.label||'').trim()).map(l=>blkOut(l)!==undefined?blkOut(l):l.mode=='hdr'?{icon:'hdr',label:String(l.label).trim().slice(0,40),url:''}:l.mode=='bank'?{label:(l.label.trim()||bankName(l.bank)).slice(0,40),icon:'bank',url:'',bank:BANKS.some(b=>b[0]==l.bank)?l.bank:'other',acc:String(l.acc).trim().slice(0,34),...(l.holder.trim()?{holder:l.holder.trim().slice(0,40)}:{})}:({label:(l.label.trim()||PL[l.icon][0]).slice(0,40),url:linkUrl(l),icon:l.icon,...(l.mode=='emb'?{emb:1,...(l.play=='auto'&&l.icon=='youtube'?{play:'auto'}:{})}:{}),...(l.mode=='id'&&TPL[l.icon]&&l.id?{id:idFrom(l.icon,l.id).slice(0,60)}:{}),...(l.img&&(l.icon=='web'||ci)?{img:l.img}:{}),...(l.hl?{hl:1}:{}),...(String(l.ds||'').trim()?{ds:String(l.ds).trim().slice(0,60)}:{}),...(DTRX.test(l.sf||'')?{sf:l.sf}:{}),...(DTRX.test(l.su||'')?{su:l.su}:{}),...(/^\d{4}-\d{2}-\d{2}$/.test(l.at||'')?{at:l.at}:{})})).filter(l=>l&&(BLK.includes(l.icon)||l.icon=='bank'||l.icon=='hdr'||safe(l.url)!='#')).slice(0,canIco(me)?25:12);
  const theme=themeObj(),avatar=S.disc&&dav()?dav():S.as.avatar;
  const{error}=await sb.from('profiles').update({display_name:S.dn.slice(0,40),bio:S.bi.slice(0,200),avatar_url:avatar||null,bg_url:S.as.bg||null,accent:S.ac,links,theme}).eq('id',me.id);
  if(error)throw error;
  if(PRESENCE_ON)await sb.rpc('set_presence',{p_on:S.pr});
  const keep=new Set([...Object.values(S.as).map(pathOf),...S.links.filter(l=>l.img).map(l=>me.id+'/'+l.img.split('?')[0]),...S.links.filter(l=>l.vid).map(l=>me.id+'/'+l.vid.split('?')[0])]);
  const del=[...new Set(S.trash.map(pathOf))].filter(p=>p&&!keep.has(p));
  if(del.length)await store.rm(del);
  /* хадгалаагүй орхисон блокийн файлуудыг цэвэрлэнэ (хязгаар дүүрэхээс сэргийлнэ) */
  try{const orf=(await store.list(me.id)).map(f=>me.id+'/'+f.name).filter(x=>/\/(lk|lr|vb|vr)_[a-z0-9]{8}\./.test(x)&&!keep.has(x));if(orf.length)await store.rm(orf)}catch{}
  window.onbeforeunload=null;clearDraft();try{sessionStorage.removeItem('pf_'+me.username);sessionStorage.removeItem('pf_'+un)}catch{}
  const y=scrollY;await loadMe();LK=meKey();document.documentElement.classList.add('still');
  if(!me)return go('/');
  settings(v,curT);scrollTo(0,y);toast('Амжилттай хадгаллаа');
 }catch(x){const xm=x.message||'';if(/^rate$|\brate\b/.test(xm)){toast('Хэт олон удаа хадгаллаа. Хэдэн минут хүлээгээд дахин хадгална уу. Өөрчлөлт тань хадгалагдаагүй ч устахгүй.');return}if(/banned/.test(xm)){toast('Таны бүртгэл түр хориглогдсон тул өөрчлөх боломжгүй.');return}if(/denied/.test(xm)){toast('Энэ өөрчлөлтийг хийх эрхгүй байна.');return}toast(/c_len|check constraint/i.test(x.message||'')?'Хэт урт мэдээлэл байна. Bio 200, нэр 40 тэмдэгтээс ихгүй, холбоос 12-оос ихгүй байна.':/c_media/.test(x.message||'')?'Зургийн хаяг зөвшөөрөгдөөгүй байна.':(x.message||String(x)))}
 finally{const b=document.getElementById('sv');if(b){b.disabled=false;b.textContent='Хадгалах'}}
}
function openTab(t){const b=document.querySelector('.tabs2 button[data-t="'+t+'"]');if(b)b.click()}
function settings(v,tab){
 if(!me)return v.innerHTML='<div class="card"><p>Эхлээд нэвтэрнэ үү.</p><br><button class="lg">Нэвтрэх</button></div>';
 S=fromMe();busy={};pushCard.done=0;window.onbeforeunload=null;curT=TABS.some(t=>t[0]==tab)?tab:'h';
 let restored=false;if(!settings.dr){settings.dr=1;const d=loadDraft();if(d){S={...S,...d.S,trash:d.S.trash||[]};restored=true}}
 v.innerHTML=`<div class="dashw"><div class="dash"><div class="tabs2">${TABS.map(t=>`<button type="button" class="${t[0]==curT?'on':''}" data-t="${t[0]}">${ic(t[2],18)}<span>${t[1]}</span></button>`).join('')}</div>
 ${me.username?`<a class="tpl" href="/${e(me.username)}">biof.site/${e(me.username)} ${ic('arrow',16)}</a>`:''}
 ${me.hidden?`<div class="tip warn">${ic('alert',18)}<span>Таны хуудас олон мэдэгдэл авсан тул түр нуугдсан байна. Админ шалгаад шийднэ. Дүрэм зөрчсөн зүйл байвал засна уу.</span></div>`:''}
 ${localStorage.tipx?'':'<div class="tip" id="tip">'+ic('spark',18)+'<span>Шинээр орж ирсэн үү? <a href="/tutorial">Заавар үзэх</a></span><button class="g" type="button" id="tx" aria-label="Хаах">'+ic('x',14)+'</button></div>'}${TABS.map(t=>`<section data-s="${t[0]}"${t[0]==curT?'':' hidden'}>${{h:secH,c:secC,l:secL,a:secA,b:secB}[t[0]]()}</section>`).join('')}
 <div class="sbar" id="sbar" hidden><b>Хадгалаагүй өөрчлөлт байна!</b><button class="g ur" type="button" id="und" title="Нэг алхам буцаах (Ctrl+Z)" aria-label="Нэг алхам буцаах">${ic('undo',16)}</button><button class="g ur" type="button" id="rdo" title="Дахин хийх (Ctrl+Y)" aria-label="Дахин хийх">${ic('redo',16)}</button><button class="g" type="button" id="rs">Буцаах</button><button type="button" id="sv">Хадгалах</button></div></div><aside class="pvside" id="pvside"><button class="g pvx" type="button" id="pvx">${ic('x',16)}Хаах</button><div class="pvl">Урьдчилан харах</div><div class="pvw" id="pvw"></div></aside></div>`;
 bindAll(v);wireDz(v);paintLinks();updPrev();homeInit(v);if(restored){mark();toast('Хадгалаагүй өөрчлөлтийг сэргээлээ. Хадгалахаа мартуузай!')}showNotice(v.querySelector('.dash'));tplInit(v);loadVerify();
 const tx=v.querySelector('#tx');if(tx)tx.onclick=()=>{localStorage.tipx=1;const t0=v.querySelector('#tip');if(t0)t0.remove()};
 v.querySelectorAll('[data-pre]').forEach(b=>b.onclick=()=>{const p=PRE.find(x=>x[0]==b.dataset.pre);Object.assign(S,p[2]);S.tchg=true;refresh(v);mark()});
 const tb=[...v.querySelectorAll('.tabs2 button[data-t]')];
 if(curT=='a')setTimeout(pushCard,0);
 tb.forEach(b=>b.onclick=()=>{curT=b.dataset.t;if(curT=='a'&&!pushCard.done)pushCard();tb.forEach(x=>x.classList.toggle('on',x==b));v.querySelectorAll('section[data-s]').forEach(x=>x.hidden=x.dataset.s!=curT)});
 v.querySelector('.tabs2').insertAdjacentHTML('beforeend','<button type="button" class="pvb" id="pvb">'+ic('eye',18)+'<span>Урьдчилан харах</span></button>');
 document.getElementById('pvb').onclick=()=>document.getElementById('pvside').classList.add('show');
 document.getElementById('pvx').onclick=()=>document.getElementById('pvside').classList.remove('show');
 document.getElementById('ck').onclick=ev=>{if(ev.target.closest('#cks')){cpyTxt(location.origin+'/'+me.username).then(ok=>{if(!ok)return toast('Хуулж чадсангүй');localStorage.shared=1;toast('Холбоос хуулагдлаа');updPrev()})}};
 v.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{
  const LMAX=canIco(me)?25:12;if(S.links.length>=LMAX)return toast(canIco(me)?'Хамгийн ихдээ 25 холбоос нэмнэ':'Хамгийн ихдээ 12 холбоос нэмнэ. Баталгаажсан хэрэглэгч 25 хүртэл нэмж болно.');
  const k=b.dataset.add;
  if(k=='bank'){if(S.links.filter(l=>l.mode=='bank').length>=3)return toast('Хамгийн ихдээ 3 данс нэмнэ');S.links.push({icon:'bank',label:'',bank:'khan',acc:'',holder:'',url:'',id:'',mode:'bank',img:'',chk:''})}
  else if(k=='hdr'){if(S.links.filter(l=>l.mode=='hdr').length>=4)return toast('Хамгийн ихдээ 4 гарчиг нэмнэ');S.links.push({icon:'hdr',label:'',url:'',id:'',mode:'hdr',img:'',chk:''});paintLinks();mark();setTimeout(()=>{const a=document.querySelectorAll('#llist .hdr input');const x=a[a.length-1];if(x){x.focus();x.scrollIntoView({block:'center'})}},60);return}
  else if(BLK.includes(k)){const n=S.links.filter(l=>l.mode==k).length;if(k=='txt'&&n>=6)return toast('Хамгийн ихдээ 6 текст блок нэмнэ');if(k=='pic'&&n>=6)return toast('Хамгийн ихдээ 6 зураг нэмнэ');if(k=='vid'&&n>=2)return toast('Хамгийн ихдээ 2 GIF нэмнэ');
   S.links.push(blkIn({icon:k}));paintLinks();mark();const i=S.links.length-1;
   if(k=='txt')setTimeout(()=>{const a=document.querySelector('#llist textarea[data-li="'+i+'"]');if(a){a.focus();a.scrollIntoView({block:'center'})}},60);
   else{bifI=i;BIF.accept=k=='pic'?'image/*':'image/gif,video/*';BIF.click();setTimeout(()=>{const r=document.querySelector('#llist [data-li="'+i+'"]');if(r)r.scrollIntoView({block:'center'})},60)}
   return}
  else if(k=='emb'){if(S.links.filter(l=>l.mode=='emb').length>=(canIco(me)?8:3))return toast(canIco(me)?'Хамгийн ихдээ 8 видео/дуу оруулна':'Хамгийн ихдээ 3 видео/дуу оруулна. Баталгаажсан хэрэглэгч 8 хүртэл оруулж болно.');S.links.push({icon:'youtube',label:'',url:'',id:'',mode:'emb',img:'',chk:''})}
  else S.links.push({icon:k,label:k=='web'?'':PL[k][0],url:'',id:'',mode:TPL[k]?'id':'url',img:'',chk:'',at:new Date().toISOString().slice(0,10)});paintLinks();mark();
  setTimeout(()=>{const a=document.querySelectorAll('#llist input[data-lf=url],#llist input[data-lf=id]');const x=a[a.length-1];if(x){x.focus();x.scrollIntoView({block:'center'})}},60)});
 const pm=document.getElementById('pmore');if(pm)pm.onclick=()=>{const g=document.getElementById('pgr'),on=g.classList.toggle('all');pm.querySelector('span').textContent=on?'Цөөнийг харуулах':'Бусад платформ ('+g.querySelectorAll('.pmo').length+')';pm.classList.toggle('up',on)};
 const L=document.getElementById('llist'),LIF=document.getElementById('lif'),BIF=document.getElementById('bif');let lt=0,lifI=-1,bifI=-1;
 L.oninput=ev=>{const i=ev.target.dataset.li;if(i==null)return;const f=ev.target.dataset.lf,l=S.links[i];l[f]=ev.target.value;
  if(f=='id')paintPv(i);
  if(f=='bank'){const ic0=ev.target.closest('.lr').querySelector('.lic');if(ic0)ic0.innerHTML=bankSvg(l.bank,42)}
  if(f=='url'&&l.mode=='emb'){const x=embInfo(l.url);if(x&&x.k!=l.icon){l.icon=x.k;const ic0=ev.target.closest('.lr').querySelector('.lic');if(ic0)ic0.innerHTML=plat(x.k,42)}paintPv(i)}
  else if(f=='url'){l.chk='';paintPv(i);clearTimeout(lt);lt=setTimeout(()=>chk(+i),900)}
  mark()};
 L.addEventListener('change',ev=>{const i=ev.target.dataset.li;if(i==null)return;const l=S.links[i];
  if(ev.target.dataset.lf=='id'){const id=idFrom(l.icon,ev.target.value);if(id!==ev.target.value){ev.target.value=id;l.id=id;paintPv(i);mark()}}
  if(ev.target.dataset.lf=='url'&&l.icon!='email'&&l.mode!='emb'){const n=normUrl(l.url,l.icon);if(n&&n!=l.url){l.url=n;ev.target.value=n}clearTimeout(lt);chk(+i)}});
 L.onclick=ev=>{
  const hl=ev.target.closest('[data-hl]');if(hl){const i=+hl.dataset.hl,on=!S.links[i].hl;S.links.forEach(l=>l.hl=false);S.links[i].hl=on;paintLinks();mark();if(on)toast('Энэ холбоос гэрэлтэж онцлогдоно');return}
  const sc=ev.target.closest('[data-sch]');if(sc){const l=S.links[+sc.dataset.sch];l.schO=!(l.schO||l.sf||l.su);if(!l.schO&&(l.sf||l.su))l.schO=true;paintLinks();return}
  const scx=ev.target.closest('[data-schx]');if(scx){const l=S.links[+scx.dataset.schx];l.sf=l.su='';l.schO=false;paintLinks();mark();return}
  const bp=ev.target.closest('[data-bpick]'),vp=ev.target.closest('[data-vpick]');if(bp||vp){const i=+(bp?bp.dataset.bpick:vp.dataset.vpick);if(S.links[i].up)return;bifI=i;BIF.accept=bp?'image/*':'image/gif,video/*';BIF.click();return}
  const m=ev.target.closest('[data-mv]'),d=ev.target.closest('[data-del]'),md=ev.target.closest('[data-mode]'),ico=ev.target.closest('[data-ico]'),icx=ev.target.closest('[data-icx]');
  if(m){const i=+m.dataset.mv,j=i+ +m.dataset.d;if(j>=0&&j<S.links.length){[S.links[i],S.links[j]]=[S.links[j],S.links[i]];paintLinks();mark()}}
  else if(d){const l=S.links[+d.dataset.del];if(l.up)return;if(l.img)trashIf(mUrl(me.id,l.img));if(l.vid)trashIf(mUrl(me.id,l.vid));S.links.splice(+d.dataset.del,1);paintLinks();mark()}
  else if(md){const l=S.links[+md.dataset.mode];l.id=idFrom(l.icon,l.url);l.mode='id';paintLinks();mark()}
  else if(ico){lifI=+ico.dataset.ico;LIF.click()}
  else if(icx){const l=S.links[+icx.dataset.icx];trashIf(mUrl(me.id,l.img));l.img='';paintLinks();mark()}};
 BIF.onchange=async()=>{
  const f=BIF.files[0];BIF.value='';const l=S.links[bifI];if(!f||!l)return;
  if(l.mode=='pic'){
   busy.pic=(busy.pic||0)+1;
   try{if(!f.type.startsWith('image/'))throw Error('Зөвхөн зураг сонгоно уу');toast('Зураг хуулж байна…');const url=await up('pic',f);if(l.img)trashIf(mUrl(me.id,l.img));l.img=url.slice(url.lastIndexOf('/')+1);paintLinks();mark()}
   catch(x){toast(upErr(x))}finally{busy.pic--}
  }else if(l.mode=='vid'&&f.type=='image/gif'){
   if(f.size>3*MB)return toast('GIF 3MB-аас бага байх ёстой. Эсвэл богино видео сонговол автоматаар GIF шиг болгоно.');
   busy.pic=(busy.pic||0)+1;l.up=1;paintLinks();
   try{const url=await up('gif',f);if(l.vid)trashIf(mUrl(me.id,l.vid));if(l.img)trashIf(mUrl(me.id,l.img));l.vid='';l.img=url.slice(url.lastIndexOf('/')+1);mark();toast('GIF бэлэн боллоо')}
   catch(x){toast(upErr(x))}finally{busy.pic--;l.up=0;paintLinks()}
  }else if(l.mode=='vid'){
   if(!f.type.startsWith('video/'))return toast('GIF эсвэл видео сонгоно уу');
   busy.vb=(busy.vb||0)+1;l.up=1;paintLinks();const pg=t=>{const x=document.querySelector('#llist [data-vpg="'+S.links.indexOf(l)+'"]');if(x)x.textContent=t};
   try{
    const url=await up('vb',f,p=>pg('Шахаж байна… '+Math.round(p*100)+'%'));pg('Нүүр зураг бэлдэж байна…');
    const po=await vidPoster(f);let pn='';if(po){try{const r=await putFile('pic',po,po.type);pn=r.url.slice(r.url.lastIndexOf('/')+1)}catch{}}
    if(l.vid)trashIf(mUrl(me.id,l.vid));if(l.img)trashIf(mUrl(me.id,l.img));l.vid=url.slice(url.lastIndexOf('/')+1);l.img=pn;mark();toast('GIF бэлэн боллоо')
   }catch(x){toast(upErr(x))}finally{busy.vb--;l.up=0;paintLinks()}
  }};
 LIF.onchange=async()=>{
  const f=LIF.files[0];LIF.value='';const l=S.links[lifI];if(!f||!l)return;
  try{
   if(!f.type.startsWith('image/'))throw Error('Зөвхөн зураг сонгоно уу');
   let b=f;if(!(f.type=='image/gif'&&f.size<=512*1024)){b=await cropDlg(f,{out:128,shape:'square',title:'Дүрсээ тааруулах'});if(!b)return}
   toast('Дүрс хуулж байна…');
   const url=await up('lk',new File([b],'lk.'+(extOf(b.type)||'webp'),{type:b.type}),null,true);
   if(l.img)trashIf(mUrl(me.id,l.img));
   l.img=url.slice(url.lastIndexOf('/')+1);paintLinks();mark();
  }catch(x){toast(/row-level security/i.test(x.message||'')?'Файл оруулах эрхгүй эсвэл хязгаар дүүрсэн байна.':(x.message||String(x)))}};
 document.getElementById('lo').onclick=async()=>{await pushOff();await sb.auth.signOut();go('/')};
 document.getElementById('del').onclick=delAccount;
 const ex=document.getElementById('exp');if(ex)ex.onclick=exportMe;
 const qs=document.getElementById('qrs');if(qs)qs.onclick=()=>qrDlg(location.origin+'/'+me.username,me.username,S.ac);
 const ss=document.getElementById('shs');if(ss)ss.onclick=()=>{localStorage.shared=1;shareUrl(location.origin+'/'+me.username,(me.display_name||me.username)+' · biof');updPrev()};
 const iv=document.getElementById('invc');if(iv)iv.onclick=async()=>toast(await cpyTxt(location.origin+'/?ref='+me.username)?'Урилгын холбоос хуулагдлаа':'Хуулж чадсангүй');
 document.getElementById('rs').onclick=()=>{window.onbeforeunload=null;clearDraft();const y=scrollY;settings(v,curT);scrollTo(0,y)};
 document.getElementById('sv').onclick=()=>save(v);
 SV=v;H=[snap()];HI=0;hBtn();
 document.getElementById('und').onclick=()=>hGo(-1);document.getElementById('rdo').onclick=()=>hGo(1);
 document.getElementById('cpic').onclick=()=>picColors(v);document.getElementById('crnd').onclick=()=>rndTheme(v);
 const st=document.getElementById('sts');if(st)st.onclick=storyImg;
 if(!settings.kb){settings.kb=1;addEventListener('keydown',ev=>{
  if(!(ev.ctrlKey||ev.metaKey)||!document.getElementById('sbar')||document.querySelector('.dlgb'))return;
  const k=ev.key.toLowerCase(),tx=ev.target.closest&&ev.target.closest('input:not([type=checkbox]):not([type=range]):not([type=color]),textarea,select');
  if(k=='s'){ev.preventDefault();if(S&&S.dirty)save(SV);return}
  if(tx)return;
  if(k=='z'&&!ev.shiftKey){ev.preventDefault();hGo(-1)}else if(k=='y'||(k=='z'&&ev.shiftKey)){ev.preventDefault();hGo(1)}})}
}
const abObj=()=>{const o={};[['job','ab_job'],['sch','ab_sch'],['gm','ab_gm']].forEach(x=>{const v=String(S[x[1]]||'').trim().slice(0,40);if(v)o[x[0]]=v});return Object.keys(o).length?o:undefined};
const themeObj=()=>({lay:S.lay,al:S.al,mt:String(S.mt||'').trim().slice(0,50),bgg:S.bgon&&hx(S.bga)&&hx(S.bgb)?{a:S.bga,b:S.bgb,d:clampN(S.bgd,0,360,135)}:undefined,st:String(S.st||'').trim().slice(0,60),cd:/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(S.cdat||'')?{t:String(S.cdt||'').trim().slice(0,30),at:S.cdat}:undefined,hv:!!S.hv,bdim:clampN(S.bdim,0,80,0)||undefined,bblur:clampN(S.bblur,0,20,0)||undefined,lan:S.lan,lh:S.lh,tz:S.tzon&&tzOk(S.tz)?S.tz:undefined,trail:S.trail,ab:abObj(),font:S.font,noidx:!S.idx,frame:S.frame,vsnd:S.vsnd,digest:!!S.digest,nyoff:S.nyon?undefined:true,loc:S.loc,bd:BDRX.test(S.bdm+'-'+S.bdd)?S.bdm+'-'+S.bdd:undefined,pb:BADGES.some(b=>b[0]==S.pb&&b[3](me))?S.pb:undefined,enter:S.en,noent:!S.ento,noad:!S.ad,tlm:S.tlm,video:S.as.video,music:S.as.music,cursor:S.as.cursor,tc:S.tc,bgc:S.bgc,cc:S.cc,ic:S.ic,pic:S.picm=='custom'?S.pcc:S.picm,bgp:S.bgp,set:true,op:S.op/100,bl:S.bl,r:S.r,sh:S.sh,fx:S.fx,ls:S.ls,bfx:S.bfx,tw:S.tw,tl:S.tl,grad:S.grad,mono:false,anim:S.anim,swap:S.swap,vol:S.vol,gn:S.gn,gs:S.gs,gb:S.gb,disc:S.disc});
function pObj(){
 return{id:me.id,username:S.un||'username',display_name:S.dn||S.un||'Нэр',bid:me.bid,bio:S.bi,avatar_url:S.disc&&dav()?dav():S.as.avatar,bg_url:S.as.bg,accent:S.ac,
  links:S.links.filter(l=>BLK.includes(l.mode)?blkOut(l):l.mode=='hdr'?String(l.label||'').trim():l.mode=='bank'?l.acc:linkUrl(l)).map(l=>BLK.includes(l.mode)?blkOut(l):l.mode=='hdr'?{icon:'hdr',label:l.label}:l.mode=='bank'?{icon:'bank',label:l.label,bank:l.bank,acc:l.acc,holder:l.holder}:({label:l.label||(l.mode=='emb'?'':PL[l.icon][0]),url:linkUrl(l),icon:l.icon,img:l.img,emb:l.mode=='emb'?1:0,play:l.play,hl:l.hl?1:0,ds:l.ds,sf:l.sf,su:l.su,at:l.at})),
  badges:me.badges,role:me.role,views:me.views,likes:me.likes,presence_id:null,theme:themeObj()};
}
function ckHTML(){
 const it=ckItems();
 const n=it.filter(x=>x[1]).length;
 return`<h3>${ic('spark',20)}Хуудсаа бэлдэх</h3><p class="mu">${n==5?'Гайхалтай! Хуудас чинь бүрэн бэлэн боллоо.':'Доорх алхмуудыг дуусгавал хуудас чинь бэлэн болно.'}</p><div class="pbar"><i style="width:${n*20}%"></i></div><ul class="ckl">${it.map(x=>`<li class="${x[1]?'on':''}"><span>${x[1]?ic('check',14,2.4):''}</span>${x[0]}<em class="xpc">+20 XP</em></li>`).join('')}</ul>${me.username?`<button type="button" class="g" id="cks">${ic('copy',16)}Хуудасныхаа холбоосыг хуулах</button>`:''}`;
}
let pvf=0;
function updPrev(){
 if(pvf||!S||!me)return;
 pvf=requestAnimationFrame(()=>{
  pvf=0;if(!me||!S)return;
  const ck=document.getElementById('ck');if(ck)ck.innerHTML=ckHTML();
  const xb=document.getElementById('xpb');if(xb)xb.innerHTML=xpHTML();
  const dn=ckItems().filter(x=>x[1]).length;if(S.xd!=null&&dn>S.xd)toast('Даалгавар биелэв! +20 XP');S.xd=dn;
  const pw=document.getElementById('pvw');if(!pw)return;
  const p=pObj(),k=skin(p),bg=cu(S.as.bg);
  const gg=bgGrad(p.theme);const dm=clampN(S.bdim,0,80,0)/100,ov=dm?'linear-gradient(rgba(0,0,0,'+dm+'),rgba(0,0,0,'+dm+')),':'';pw.style.cssText=k.vars+';background-color:'+k.bgc+(bg?';background-image:'+ov+'url('+bg+');background-position:'+S.bgp:gg?';background-image:'+ov+gg:'');
  pw.innerHTML=cardHTML(p,{pv:1,lanPlay:S._lp&&Date.now()-S._lp<1500});
 });
}

const ckItems=()=>[['Профайл зураг сонгох',!!(S.as.avatar||(S.disc&&dav()))],['Өөрийнхөө тухай бичих',!!S.bi.trim()],['Эхний холбоосоо нэмэх',S.links.some(l=>l.mode=='bank'?l.acc:linkUrl(l))],['Өнгө, загвараа сонгох',!!(me.theme&&me.theme.set)||!!S.tchg],['Хуудсаа хуваалцах',!!localStorage.shared]];
const xpNow=()=>ckItems().filter(x=>x[1]).length*20+(localStorage.toured?20:0);
function xpHTML(){
 const xp=xpNow(),lv=Math.floor(xp/40)+1,cur=xp%40;
 return`<div class="lvl"><div class="lv"><span>${ic('bolt',22)}</span><b>Түвшин ${lv}</b><small class="mu">${xp} XP</small></div><div class="pbar"><i style="width:${cur/40*100}%"></i></div><small class="mu">Дараагийн түвшин хүртэл ${40-cur} XP. Даалгавар биелүүлээд XP цуглуул!</small></div>`;
}
const TILES=[['c','image','Хуудсаа чимэх','Зураг, өнгө, дуу сонгоно'],['l','link','Холбоос нэмэх','Instagram, YouTube гэх мэт'],['a','user','Миний мэдээлэл','Нэр, хаяг, Discord'],['b','badge','Тэмдгүүд','Авсан тэмдгүүдээ хар']];
function secH(){
 return`<div class="cd hello"><h3>${ic('spark',20)}Сайн уу, ${e(me.display_name||me.username||'найз')}!</h3><p class="mu" style="margin:6px 0 14px">Энд хуудсаа гараараа чимнэ. Хэн ч ойлгохоор хялбар. Зүгээр л товчнуудыг дар.</p><div class="act" style="justify-content:flex-start"><button type="button" id="tourb">${ic('play',16)}Заавар эхлүүлэх</button>${me.username?`<a href="/${e(me.username)}" target="_blank"><button type="button" class="g">${ic('eye',16)}Хуудсаа үзэх</button></a>`:''}</div></div>

<div class="cd" id="xpb" style="margin-top:14px"></div>
<div class="cd" id="ck" style="margin-top:14px"></div>
${me.username?`<div class="cd" style="margin-top:14px"><h3>${ic('qr',20)}Хуудсаа хуваалцах</h3><p class="mu">QR код эсвэл бэлэн Story зургаа татаад Instagram, Facebook story-доо тавиарай.</p><div class="act" style="justify-content:flex-start"><button type="button" id="qrs">${ic('qr',16)}QR код</button><button type="button" class="g" id="shs">${ic('share',16)}Хуваалцах</button><button type="button" class="g" id="sts">${ic('story',16)}Story зураг</button><button type="button" class="g only-install" data-install="1">${ic('phone',16)}Апп суулгах</button></div></div>`:''}
${me.username?`<div class="cd" style="margin-top:14px"><h3>${ic('heart',20)}Найзаа урих</h3><p class="mu">Энэ холбоосоор найз чинь бүртгүүлбэл та хоёулаа <b>"Найз"</b> тэмдэг авна. 5-аас олон найз урибал <b>"5+ найз"</b> тэмдэг.</p><div class="inv"><code class="sel">${e(location.origin)}/?ref=${e(me.username)}</code><button type="button" class="g" id="invc">${ic('copy',16)}Хуулах</button></div><small class="mu">Урьсан найз: <b>${me.invites||0}</b></small></div>`:''}
<h2 class="sh">Юу хийх вэ?</h2><div class="tiles">${TILES.map(t=>`<button type="button" class="tile" data-go="${t[0]}"><span>${ic(t[1],26)}</span><b>${t[2]}</b><small>${t[3]}</small></button>`).join('')}</div>
<h2 class="sh">Миний статистик</h2><div class="cd" id="stt"><p class="mu">Ачаалж байна…</p></div>
${supportHTML()}`;
}
async function loadStats(){
 const el=document.getElementById('stt');if(!el)return;
 const from=new Date(Date.now()-13*864e5).toISOString().slice(0,10),K='sts_'+me.id;
 /* Сүүлийн статистикийг шууд харуулж, ард нь шинэчилнэ */
 let c0='';try{c0=sessionStorage[K]||'';if(c0){const c=JSON.parse(c0);statDraw(el,{data:c[0]},{data:c[1]},{data:c[2]})}}catch{}
 const[r,cr,fl]=await Promise.all([sb.from('views_daily').select('day,n').eq('profile_id',me.id).gte('day',from).order('day'),sb.from('link_clicks').select('k,n').eq('profile_id',me.id).gte('day',from),sb.rpc('my_following')]);
 if(!el.isConnected||!me)return;
 if(!r.error&&!cr.error&&!fl.error){const c=JSON.stringify([r.data,cr.data,fl.data]);if(c===c0)return;try{sessionStorage[K]=c}catch{}}
 statDraw(el,r,cr,fl);
}
function statDraw(el,r,cr,fl){
 const m={};(r.data||[]).forEach(x=>m[x.day]=x.n);
 const days=[];for(let i=13;i>=0;i--){const d=new Date(Date.now()-i*864e5).toISOString().slice(0,10);days.push([d,m[d]||0])}
 const mx=Math.max(1,...days.map(x=>x[1]));
 el.innerHTML=`<div class="stg"><div><b>${me.views}</b><span>Нийт үзэлт</span></div><div><b>${me.likes}</b><span>Нийт like</span></div><div><b>${me.followers??0}</b><span>Дагагч</span></div><div><b>${bdg(me).length}</b><span>Тэмдэг</span></div></div>${r.error?'<p class="mu">Статистик одоохондоо байхгүй.</p>':`<div class="chart">${days.map(x=>`<div class="bar" title="${x[0]}: ${x[1]}"><i style="height:${Math.max(4,x[1]/mx*100)}%"></i><small>${x[0].slice(8)}</small></div>`).join('')}</div><p class="mu" style="margin-top:8px">Сүүлийн 14 өдрийн үзэлт</p>`}${clkHTML(cr,days.reduce((a,x)=>a+x[1],0))}${folHTML(fl)}`;
}
const TOUR=[
 {t:'Тавтай морил!',x:'Би чамд хуудсаа хэрхэн хийхийг алхам алхмаар үзүүлье. "Дараах" товчийг дарж үргэлжлүүлээрэй.'},
 {t:'Эндээс эхэл',x:'Эдгээр таб бүр өөр хэсэг рүү аваачна.',sel:'.tabs2',tab:'h'},
 {t:'Профайл зураг',x:'Энд дарж зургаа сонгоод, чирж тааруулна. Том файл автоматаар шахагдана.',sel:'.dz[data-dz="avatar"]',tab:'c'},
 {t:'Дэвсгэр',x:'Зураг эсвэл видео оруулна. Утас, компьютер дээр хэрхэн харагдахыг шууд үзүүлнэ.',sel:'.dz[data-dz="bg"]',tab:'c'},
 {t:'Бэлэн загвар',x:'Өнгөө нэг товшоод сольж болно.',sel:'.pre',tab:'c'},
 {t:'Холбоосоо нэм',x:'Платформоо дараад зөвхөн нэрээ бичнэ. Жишээ нь TikTok дээр зөвхөн "bold" гэж бичихэд хангалттай.',sel:'.pgrid',tab:'l'},
 {t:'Хуудас чинь ингэж харагдана',x:'Таны хийсэн өөрчлөлт бүр энд шууд харагдана. Дуусмагц доор гарч ирэх "Хадгалах" товчийг дарна уу.',sel:'#pvw',open:'#pvb',tab:'c'},
 {t:'Баяр хүргэе!',x:'Заавар дууслаа. Даалгавруудаа биелүүлээд XP цуглуул!',tab:'h'}];
function homeInit(v){
 const xb=document.getElementById('xpb');if(xb)xb.innerHTML=xpHTML();
 v.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{openTab(b.dataset.go);scrollTo({top:0,behavior:'smooth'})});
 const tb=document.getElementById('tourb');if(tb)tb.onclick=()=>startTour(TOUR);
 loadStats();
 const tp=new URLSearchParams(location.search).get('tour');
 if(tp!=null)history.replaceState(0,'',location.pathname);
 if(!homeInit.done&&(tp==='1'||(!localStorage.tourSeen&&!localStorage.toured&&tp!=='0')))setTimeout(()=>{if(document.querySelector('.tabs2')&&!document.querySelector('.tour,.dlgb'))startTour(TOUR)},700);
 homeInit.done=1;
}

/* Холбоосын загвараас URL бүтээх (бүтэн холбоос хуулсан ч нэрийг нь салгана) */
function linkUrl(l){
 const t=TPL[l.icon];
 if(l.mode=='emb')return embInfo(normUrl(l.url))?normUrl(l.url):'';
 if(l.mode=='id'&&t){const id=idFrom(l.icon,l.id);return t[3].test(id)?t[0].replace('{id}',encodeURIComponent(id)):''}
 const u=normUrl(l.url,l.icon);
 if(l.icon=='email')return/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(u)?u:'';
 return/^https?:\/\/[^\/\s]+\.[^\/\s]{2,}/i.test(u)?u:'';
}
/* Бүртгэл устгах: 3 шат баталгаажуулалт — (1) юу устахыг ойлгох, (2) нэрээ бичих, (3) эцсийн баталгаа (3 сек хүлээнэ) */
async function delAccount(){
 if(me.role=='admin')return toast('Админы бүртгэлийг устгах боломжгүй');
 if(me.banned)return toast('Хаагдсан бүртгэлийг устгах боломжгүй');
 const nm=me.username||'устгах';
 if(!(await dlg({icon:'trash',danger:true,title:'1/3 · Бүртгэлээ устгах уу?',html:`<p class="mu">Дараах бүх зүйл <b>бүр мөсөн</b> устна:</p><ul class="ins"><li>Таны хуудас${me.username?' (biof.site/'+e(me.username)+')':''}</li><li>Зураг, видео, дуу</li><li>Холбоос, тохиргоо</li><li>Үзэлт, like, дагагч, тэмдэг</li></ul><p class="mu">Хүсвэл эхлээд "Мэдээллээ татах (JSON)" товчоор хуулбар аваарай.</p>`,ok:'Үргэлжлүүлэх',cancel:'Болих'})))return;
 const typed=await dlg({icon:'trash',danger:true,title:'2/3 · Нэрээ бичнэ үү',body:'Баталгаажуулахын тулд доор яг "'+nm+'" гэж бичнэ үү.',input:{placeholder:nm,max:40},ok:'Үргэлжлүүлэх',cancel:'Болих'});
 if(typed==null||typed===false)return;
 if(String(typed).trim().toLowerCase()!==nm.toLowerCase())return toast('Нэр таарсангүй. Бүртгэл устгагдсангүй.');
 const p3=dlg({icon:'alert',danger:true,title:'3/3 · Та үнэхээр итгэлтэй байна уу?',body:'Энэ бол сүүлчийн асуулт. Устгасны дараа буцааж сэргээх боломжгүй.',ok:'Бүр мөсөн устгах',cancel:'Үгүй, үлдээе',wire:d=>{const ob=d.querySelector('[data-r="1"]');if(ob){const t0=ob.textContent;let n=3;ob.disabled=true;ob.textContent=t0+' ('+n+')';const iv=setInterval(()=>{if(!ob.isConnected){clearInterval(iv);return}if(--n<=0){clearInterval(iv);ob.disabled=false;ob.textContent=t0}else ob.textContent=t0+' ('+n+')'},1000)}}});
 if(!(await p3))return;
 try{await store.purge(me.id)}catch{}
 const{data,error}=await sb.rpc('delete_my_account');
 if(error||data!='ok'){toast(data=='admin'?'Админы бүртгэлийг устгах боломжгүй':data=='banned'?'Хаагдсан бүртгэлийг устгах боломжгүй':(ERR[data]||(error&&error.message)||'Алдаа гарлаа'));return}
 clearDraft();await pushOff();await sb.auth.signOut();toast('Бүртгэл устгагдлаа. biof-ийг ашиглаж байсанд баярлалаа.');setTimeout(()=>go('/'),900);
}

/* ---------- Хуудасны загварууд: бэлэн + хэрэглэгчдийн нийтэлсэн (verified) ---------- */
const TKEYS=['tc','bgc','cc','op','bl','r','sh','fx','ls','bfx','grad','gn','gs','gb','swap','pic','font','tw','tl','frame'];
const oneOf=(x,L,d)=>L.includes(x)?x:d;
function applyTpl(v,theme,accent){
 const th={...TBASE,...(theme&&typeof theme=='object'?theme:{})},pic=th.pic;
 Object.assign(S,{ac:hx(accent)?accent:S.ac,tc:hx(th.tc)?th.tc:TBASE.tc,bgc:hx(th.bgc)?th.bgc:TBASE.bgc,cc:hx(th.cc)?th.cc:TBASE.cc,
  op:Math.round(clampN(th.op,.2,1,.93)*100),bl:clampN(th.bl,0,20,0),r:clampN(th.r,0,40,20),sh:oneOf(th.sh,Object.keys(SHR),'circle'),
  fx:oneOf(th.fx,NAMEFX.filter(x=>bOK(me,x[2])).map(x=>x[0]),'none'),ls:oneOf(th.ls,['fill','outline','pill','icons'],'fill'),bfx:oneOf(th.bfx,BGFX.map(x=>x[0]),'none'),frame:(()=>{const f=FRAMES.find(x=>x[0]==th.frame);return f&&bOK(me,f[2])?f[0]:S.frame})(),
  grad:!!th.grad,gn:!!th.gn,gs:!!th.gs,gb:!!th.gb,swap:!!th.swap,font:FONTS[th.font]?th.font:'def',
  picm:hx(pic)?'custom':oneOf(pic,['brand','text'],'text'),pcc:hx(pic)?pic:S.pcc,tchg:true});
 if('tw' in th)S.tw=!!th.tw;if('tl' in th)S.tl=!!th.tl;
 refresh(v);mark();
}
const tplTile=(x,kind,own)=>{
 const th={...TBASE,...(x.theme||{})},ff=fontCss(th.font),bg=hx(th.bgc)?th.bgc:'#0a0a0a',cc=hx(th.cc)?th.cc:'#141414',tc=hx(th.tc)?th.tc:'#fff',ac=hx(x.accent)?x.accent:'#fff';
 if(ff)loadFont(th.font);
 return`<div class="tpi"><div class="tpv" style="background:${bg}"><div class="tpc" style="background:${cc};color:${tc};border-radius:${Math.round(clampN(th.r,0,40,20)/2)}px${ff?';font-family:'+ff:''}"><i style="background:${ac}"></i><b>Aa</b><span style="border-color:${ac};border-radius:${th.ls=='pill'?99:Math.round(clampN(th.r,0,40,20)/3)}px;${th.ls=='outline'?'':'background:'+ac+'33'}"></span><span style="border-color:${ac};border-radius:${th.ls=='pill'?99:Math.round(clampN(th.r,0,40,20)/3)}px;${th.ls=='outline'?'':'background:'+ac+'33'}"></span></div></div><div class="tpm"><b>${e(x.name)}</b>${kind=='pre'?'<small class="mu">biof</small>':`<small class="mu">${x.owner?'@'+e(x.owner)+' · ':''}${x.uses||0} хэрэглэсэн</small>`}</div><div class="tpa"><button type="button" class="tuse" data-use="${kind}:${x.id}">Ашиглах</button>${kind=='pre'?'':`<button type="button" class="g tfv${x.fav?' on':''}" data-fav="${x.id}" aria-label="Дуртай">${icf('heart',14)}<span>${x.favs||0}</span></button>`}${own?`<button type="button" class="g" data-tdel="${x.id}" aria-label="Устгах">${ic('trash',14)}</button>`:''}</div></div>`;
};
let TPLD={};
async function tplLoad(kind){
 const g=document.getElementById('tplg');if(!g)return;const my=tplLoad.n=(tplLoad.n||0)+1;
 if(kind=='pre'){g.innerHTML=PAGE_TPL.map(t=>tplTile({id:t[0],name:t[1],accent:t[2],theme:t[3]},'pre')).join('');return}
 g.innerHTML='<p class="mu">Ачаалж байна…</p>';
 const cols='id,name,theme,accent,uses,favs,owner,profiles!tpls_owner_fkey(username)';let r;
 if(kind=='fav'){r=await sb.from('tpl_favs').select('tpls('+cols+')').eq('user_id',me.id).limit(30);r={data:(r.data||[]).map(x=>x.tpls).filter(Boolean),error:r.error}}
 else{let q=sb.from('tpls').select(cols).limit(30);q=kind=='mine'?q.eq('owner',me.id).order('id',{ascending:false}):q.eq('hidden',false).order(kind=='pop'?'uses':'id',{ascending:false});r=await q}
 if(!g.isConnected||my!=tplLoad.n)return;
 if(r.error){console.warn('tpls',r.error);g.innerHTML='<p class="mu">Загварууд ачаалагдсангүй: '+e(r.error.message||'')+(me&&me.role=='admin'?'<br>(Админ: _dev/v10.sql)':'')+'</p>';return}
 const fv=await sb.from('tpl_favs').select('tpl_id').eq('user_id',me.id);if(!g.isConnected||my!=tplLoad.n)return;const F=new Set((fv.data||[]).map(x=>x.tpl_id));
 TPLD={};(r.data||[]).forEach(x=>{x.owner=x.profiles&&x.profiles.username;x.fav=F.has(x.id);TPLD[x.id]=x});
 const mod=me.role=='admin'||me.role=='moderator';
 g.innerHTML=(r.data||[]).map(x=>tplTile(x,kind,kind=='mine'||mod)).join('')||`<p class="mu">${kind=='fav'?'Дуртай загвар алга. Зүрхэн дээр дарж хадгалаарай.':kind=='mine'?'Та одоогоор загвар нийтлээгүй байна.':'Одоогоор нийтэлсэн загвар алга.'}</p>`;
}
function tplInit(v){
 const c=document.getElementById('tplc');if(!c)return;let cur='pre';
 c.querySelectorAll('[data-tt]').forEach(b=>b.onclick=()=>{cur=b.dataset.tt;c.querySelectorAll('[data-tt]').forEach(x=>x.classList.toggle('on',x==b));tplLoad(cur)});
 tplLoad('pre');
 c.addEventListener('click',async ev=>{
  const u=ev.target.closest('[data-use]'),f=ev.target.closest('[data-fav]'),d=ev.target.closest('[data-tdel]');
  if(u){const[k,id]=u.dataset.use.split(':');
   if(k=='pre'){const t=PAGE_TPL.find(x=>x[0]==id);if(t){applyTpl(v,t[3],t[2]);toast('"'+t[1]+'" загвар хэрэглэгдлээ. Хадгалахаа мартуузай!')}}
   else{const t=TPLD[id];if(t){applyTpl(v,t.theme,t.accent);sb.rpc('tpl_use',{p_id:+id}).then(()=>{},()=>{});toast('"'+t.name+'" загвар хэрэглэгдлээ. Хадгалахаа мартуузай!')}}}
  else if(f){if(!cool('fav',500))return;const{data}=await sb.rpc('tpl_fav',{p_id:+f.dataset.fav});if(data==null)return toast(ERR.rate);const n=f.querySelector('span');f.classList.toggle('on',data);n.textContent=Math.max(0,+n.textContent+(data?1:-1))}
  else if(d){if(!(await dlg({icon:'trash',danger:true,title:'Загварыг устгах уу?',ok:'Устгах'})))return;const{data,error}=await sb.rpc('tpl_delete',{p_id:+d.dataset.tdel});toast(error?error.message:data=='ok'?'Устгагдлаа':(ERR[data]||data));tplLoad(cur)}
 });
 const pb=document.getElementById('tplp');
 if(pb)pb.onclick=async()=>{
  const name=await dlg({icon:'upload',title:'Загвараа нийтлэх',body:'Таны одоогийн өнгө, фонт, хэлбэр бусдад загвар болж харагдана (зураг, дуу, видео ороогүй). Хамгийн ихдээ 5 загвар.',input:{placeholder:'Загварын нэр (жишээ: Night Gold)',max:30},ok:'Нийтлэх'});
  if(!name)return;if(name.length<2)return toast('Нэр хэт богино байна');
  const t=themeObj(),th={};TKEYS.forEach(k=>{if(t[k]!==undefined)th[k]=t[k]});
  const{data,error}=await sb.rpc('tpl_publish',{p_name:name,p_theme:th,p_accent:S.ac});
  toast(error?error.message:data=='ok'?'Загвар нийтлэгдлээ!':{verified:'Зөвхөн баталгаажсан хэрэглэгч нийтэлнэ',max:'Хамгийн ихдээ 5 загвар нийтэлнэ',name:'Нэр 2-30 тэмдэгт байна',rate:ERR.rate,invalid:'Загвар буруу байна'}[data]||String(data));
  if(data=='ok'){const m=c.querySelector('[data-tt="mine"]');if(m)m.click()}};
}
/* ---------- Баталгаажсан тэмдэг хүсэх ---------- */
const VERR={need:'Эхлээд нэр, профайл зураг, дор хаяж 1 холбоосоо хадгална уу',proof:'Нотлох холбоос https:// -ээр эхэлсэн байх ёстой',open:'Таны хүсэлт шалгагдаж байна',wait:'Татгалзсанаас хойш 14 хоногийн дараа дахин илгээнэ',already:'Та аль хэдийн баталгаажсан',denied:'Боломжгүй'};
async function loadVerify(){
 const el=document.getElementById('vrq');if(!el)return;
 if((me.badges||[]).some(x=>String(x).toLowerCase()=='verified')){el.innerHTML=`<div class="vok">${ic('badge',28)}<div><b>Та баталгаажсан хэрэглэгч!</b><small class="mu">Платформын дүрсээ өөрийн зургаар солих, загвараа нийтлэх боломжтой.</small></div></div>`;return}
 const r=await sb.from('verify_req').select('status,reply,created_at').eq('user_id',me.id).order('id',{ascending:false}).limit(1);
 if(!el.isConnected)return;
 const last=(r.data||[])[0],need=[['Хэрэглэгчийн нэр',!!me.username],['Профайл зураг',!!me.avatar_url],['Дор хаяж 1 холбоос',(me.links||[]).length>0]],ok=need.every(x=>x[1]);
 if(last&&last.status=='open'){el.innerHTML=`<div class="vok wait">${ic('pulse',24)}<div><b>Хүсэлт шалгагдаж байна</b><small class="mu">${new Date(last.created_at).toLocaleDateString()}-нд илгээсэн. Модератор удахгүй шийднэ.</small></div></div>`;return}
 el.innerHTML=`<p class="mu" style="margin-bottom:10px">Баталгаажсан тэмдэг нь таныг жинхэнэ хүн/брэнд гэдгийг харуулна. Мөн платформын дүрсээ солих, загвараа нийтлэх эрх нээгдэнэ.</p>${last&&last.status=='rejected'?`<div class="tip warn">${ic('alert',16)}<span>Өмнөх хүсэлт татгалзагдсан${last.reply?': '+e(last.reply):''}</span></div>`:''}<ul class="ckl">${need.map(x=>`<li class="${x[1]?'on':''}"><span>${x[1]?ic('check',14,2.4):''}</span>${x[0]}</li>`).join('')}</ul>
 <div class="fl"><label>Таныг нотлох холбоос</label><input id="vpf" maxlength="300" placeholder="https://instagram.com/таны_нэр" autocomplete="off" autocapitalize="none"${ok?'':' disabled'}><small>Таны нэртэй, олон дагагчтай сошиал хуудас. Тэр хуудасныхаа bio-д biof.site/${e(me.username||'нэр')} холбоосыг түр тавивал хурдан баталгаажна.</small></div>
 <div class="fl"><label>Нэмэлт тайлбар (заавал биш)</label><textarea id="vnt" rows="2" maxlength="500"${ok?'':' disabled'}></textarea></div><button type="button" id="vsb"${ok?'':' disabled'}>${ic('badge',16)}Хүсэлт илгээх</button>`;
 const b=document.getElementById('vsb');
 b.onclick=async()=>{
  let pf=document.getElementById('vpf').value.trim();if(pf&&!/^https?:\/\//i.test(pf))pf='https://'+pf;
  if(!/^https:\/\/\S{4,}$/.test(pf))return toast(VERR.proof);
  if(!cool('verify',4000))return;b.disabled=true;
  const{data,error}=await sb.rpc('request_verify',{p_proof:pf,p_note:document.getElementById('vnt').value});
  b.disabled=false;if(error)return toast(error.message);
  if(data=='ok'){toast('Хүсэлт илгээгдлээ!');loadVerify()}else toast(VERR[data]||String(data))};
}

/* Өөрийн бүх мэдээллийг JSON болгон татах */
async function exportMe(){
 if(!cool('exp',5000))return;
 const q=(t,c,col)=>sb.from(t).select(c||'*').eq(col||'user_id',me.id).then(r=>r.data||[],()=>[]);
 const[pv,ap,vr,tp,fv,lk]=await Promise.all([sb.from('profile_private').select('*').eq('id',me.id).maybeSingle().then(r=>r.data,()=>null),q('appeals'),q('verify_req'),q('tpls','*','owner'),q('tpl_favs','tpl_id'),q('likes','profile_id')]);
 let files=[];try{files=await store.list(me.id)}catch{}
 let ny;if(typeof nySeason=='function'&&nySeason()){const rp=n=>sb.rpc(n).then(r=>r.data||[],()=>[]);const[ni,no]=await Promise.all([rp('ny_inbox'),rp('ny_sent')]);ny={received:ni,sent:no}}
 const out={exported_at:new Date().toISOString(),site:'biof.site',account:{email:user&&user.email||null,provider:user&&user.app_metadata&&user.app_metadata.provider||null},profile:me,private:pv,appeals:ap,verify_requests:vr,templates:tp,favourite_templates:fv,likes_given:lk,files,new_year_letters:ny};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'}));a.download='biof-'+(me.username||me.bid)+'.json';document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
 toast('Мэдээлэл татагдлаа');
}

/* Холбоос бүрийн дарсан тоо (сүүлийн 14 хоног) */
const hk=u=>{let h=5381;for(const c of String(u))h=((h<<5)+h+c.charCodeAt(0))>>>0;return h.toString(36)};
function clkHTML(r,vt){
 if(!r||r.error)return'';
 const T={};(r.data||[]).forEach(x=>T[x.k]=(T[x.k]||0)+x.n);
 const L=(me.links||[]).filter(l=>l.url&&!l.emb).map(l=>{let u=l.url;try{u=upU(u)}catch{}return{l,n:T[hk(u)]||T[hk(l.url)]||0}}).sort((a,b)=>b.n-a.n);
 if(!L.length)return'';const mx=Math.max(1,...L.map(x=>x.n));
 return`<h3 style="margin-top:16px">${ic('link',18)} Холбоос дарсан тоо <small class="mu">(14 хоног)</small></h3><div class="clk">${L.map(x=>`<div class="clr">${plat(PL[x.l.icon]?x.l.icon:platFor(x.l.url),26)}<span>${e(x.l.label||x.l.url)}</span><i style="width:${Math.max(3,x.n/mx*100)}%"></i><b>${x.n}${canIco(me)&&vt?` <small class="ctr">${Math.round(x.n/vt*1000)/10}%</small>`:''}</b></div>`).join('')}</div>${canIco(me)?'<small class="mu">% = дарсан тоо / үзэлт (14 хоног)</small>':'<small class="mu">Баталгаажсан хэрэглэгчид холбоос бүрийн дарсан хувийг харна.</small>'}`;
}
function folHTML(r){
 if(!r||r.error)return'';const L=r.data||[];
 return`<h3 style="margin-top:16px">${ic('users',18)} Миний дагадаг хүмүүс <small class="mu">(${L.length})</small></h3>${L.length?`<div class="srl">${L.slice(0,30).map(p=>`<a href="/${e(p.username)}">${av(p)}<span><b>${e(p.display_name||p.username)}</b><small>@${e(p.username)}</small></span></a>`).join('')}</div>`:'<p class="mu">Та одоогоор хэнийг ч дагаагүй байна. Хуудсууд дээрх "Дагах" товчийг дараарай.</p>'}`;
}

/* v18: Буцаах/дахин хийх (Ctrl+Z / Ctrl+Y), Ctrl+S хадгална */
let SV=null,H=[],HI=-1,hT=0,hLock=false;
const snap=()=>{const{busy:_b,trash:_t,dirty:_d,_lp:_l,xd:_x,...x}=S;return JSON.stringify(x)};
const upBusy=()=>Object.values(busy).some(Boolean);
function hBtn(){const u=document.getElementById('und'),r=document.getElementById('rdo');if(u)u.disabled=HI<=0;if(r)r.disabled=HI>=H.length-1}
function hFlush(){if(!hT)return;clearTimeout(hT);hT=0;const x=snap();if(H[HI]===x)return;H=H.slice(0,HI+1);H.push(x);if(H.length>80)H.shift();HI=H.length-1;hBtn()}
function hPush(){if(hLock||!S)return;clearTimeout(hT);hT=setTimeout(hFlush,400)}
function hGo(d){
 if(!S||!SV)return;if(upBusy())return toast('Файл хуулж дуусахыг хүлээнэ үү');hFlush();const j=HI+d;if(j<0||j>=H.length)return toast(d<0?'Буцаах алхам алга':'Дахин хийх алхам алга');
 HI=j;const x=JSON.parse(H[j]);(x.links||[]).forEach(l=>{delete l.up;if(l.chk=='…')l.chk=''});Object.keys(x).forEach(k=>S[k]=x[k]);
 hLock=true;try{refresh(SV);paintLinks();Object.keys(DZ).forEach(paint);mark()}finally{hLock=false}hBtn();
}
/* HSL → #hex */
const hsl2hex=(h,s,l)=>{const f=n=>{const k=(n+h/30)%12,a=s*Math.min(l,1-l),c=l-a*Math.max(-1,Math.min(k-3,9-k,1));return Math.round(c*255).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)};
function palFrom(h,s,light){
 s=Math.max(.35,Math.min(.9,s));
 return light?{ac:hsl2hex(h,s,.42),tc:hsl2hex(h,.25,.12),bgc:hsl2hex(h,.35,.93),cc:'#ffffff',ic:hsl2hex(h,.3,.88),bga:hsl2hex(h,.5,.9),bgb:hsl2hex((h+40)%360,.45,.84)}
  :{ac:hsl2hex(h,s,.62),tc:hsl2hex(h,.3,.95),bgc:hsl2hex(h,s*.5,.05),cc:hsl2hex(h,s*.45,.09),ic:hsl2hex(h,s*.45,.2),bga:hsl2hex(h,s*.6,.16),bgb:hsl2hex((h+35)%360,s*.5,.07)};
}
/* Профайл зураг (эсвэл дэвсгэр)-ийн гол өнгөөр бүх өнгийг тааруулна. Зураг төхөөрөмж дээр л уншигдана. */
async function picColors(v){
 const src=(S.disc&&dav())||S.as.avatar||S.as.bg;if(!cu(src))return toast('Эхлээд профайл зураг эсвэл дэвсгэр зураг оруулна уу');
 let bm;try{const r=await fetch(src,{mode:'cors',credentials:'omit'});if(!r.ok)throw 0;bm=await createImageBitmap(await r.blob())}catch{return toast('Зургийг уншиж чадсангүй. Өөр зураг оруулаад үзээрэй.')}
 hFlush();const N=48,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(bm,0,0,N,N);
 const d=x.getImageData(0,0,N,N).data,B=Array.from({length:24},()=>({w:0,s:0}));
 for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,dd=mx-mn;if(dd<.08)continue;
  const sa=dd/(1-Math.abs(2*l-1)||1);let h=mx==r?((g-b)/dd)%6:mx==g?(b-r)/dd+2:(r-g)/dd+4;h=(h*60+360)%360;const w=sa*(1-Math.abs(l-.5)*1.6);if(w<=0)continue;const q=B[Math.floor(h/15)%24];q.w+=w;q.s+=sa*w;q.h=(q.h||0)+h*w}
 const best=B.reduce((a,b)=>b.w>a.w?b:a);
 if(best.w<8){Object.assign(S,palFrom(0,0,false),{ac:'#ffffff',tc:'#f5f5f5',bgc:'#0a0a0a',cc:'#141414',ic:'#2a2a2a'})}
 else Object.assign(S,palFrom(best.h/best.w,best.s/best.w,false));
 S.tchg=true;refresh(v);mark();hFlush();toast('Зурагнаасаа өнгө авлаа!');
}
/* Санамсаргүй загвар: зохицсон өнгө + хэлбэр + хөдөлгөөн */
function rndTheme(v){
 hFlush();const R=a=>a[Math.floor(Math.random()*a.length)],h=Math.floor(Math.random()*360),light=Math.random()<.18;
 Object.assign(S,palFrom(h,.55+Math.random()*.35,light),{ls:R(['fill','outline','pill']),sh:R(['circle','round','square']),grad:Math.random()<.6,lan:R(['up','zoom','slide','blur']),lh:R(['lift','shine','wiggle','press']),gs:Math.random()<.4,r:R([14,18,22,26,30])});
 if(!S.as.bg&&!S.as.video)S.bgon=Math.random()<.6;
 S.tchg=true;S._lp=Date.now();refresh(v);mark();hFlush();toast('Санамсаргүй загвар! Дахин дарж өөрийг үзээрэй');
}
/* Story зураг (1080×1920 PNG): төхөөрөмж дээрээ зурна, серверт юу ч илгээхгүй */
async function storyImg(){
 if(!me||!me.username)return toast('Эхлээд хэрэглэгчийн нэрээ сонгоно уу');
 const b0=document.getElementById('sts');if(b0){b0.disabled=true}
 try{
  const p=pObj(),k=skin(p),W=1080,HH=1920,url=location.origin+'/'+me.username,c=document.createElement('canvas');c.width=W;c.height=HH;const x=c.getContext('2d');
  try{await Promise.all([document.fonts.load('800 80px "Bricolage Grotesque"'),document.fonts.load('700 60px "Playfair Display"')])}catch{}
  const FF='"Bricolage Grotesque",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif',ac=k.ac,lt=k.lt;
  const g=x.createLinearGradient(0,0,W,HH);g.addColorStop(0,k.bgc);g.addColorStop(1,`rgba(${rgb(ac)},.55)`);x.fillStyle=k.bgc;x.fillRect(0,0,W,HH);x.fillStyle=g;x.fillRect(0,0,W,HH);
  const glow=(cx,cy,r,a)=>{const q=x.createRadialGradient(cx,cy,0,cx,cy,r);q.addColorStop(0,`rgba(${rgb(ac)},${a})`);q.addColorStop(1,`rgba(${rgb(ac)},0)`);x.fillStyle=q;x.fillRect(0,0,W,HH)};
  glow(180,260,520,.45);glow(940,1650,620,.35);
  const rr=(X,Y,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(X,Y,w,h,r):x.rect(X,Y,w,h)};
  rr(90,400,900,1240,56);x.fillStyle=`rgba(${rgb(k.cc)},.88)`;x.fill();x.lineWidth=3;x.strokeStyle=`rgba(${rgb(ac)},.5)`;x.stroke();
  const A=cu(p.avatar_url)?p.avatar_url:'';let bm=null;if(A){try{const r=await fetch(A,{mode:'cors',credentials:'omit'});if(r.ok)bm=await createImageBitmap(await r.blob())}catch{}}
  const ay=400,ar=150,acx=W/2;x.save();x.beginPath();x.arc(acx,ay,ar+12,0,7);x.fillStyle=ac;x.fill();x.beginPath();x.arc(acx,ay,ar,0,7);x.closePath();x.clip();
  if(bm){const s0=Math.min(bm.width,bm.height);x.drawImage(bm,(bm.width-s0)/2,(bm.height-s0)/2,s0,s0,acx-ar,ay-ar,ar*2,ar*2)}else{const q=x.createLinearGradient(acx-ar,ay-ar,acx+ar,ay+ar);q.addColorStop(0,ac);q.addColorStop(1,k.cc);x.fillStyle=q;x.fillRect(acx-ar,ay-ar,ar*2,ar*2);x.fillStyle=k.tc;x.font='800 120px '+FF;x.textAlign='center';x.textBaseline='middle';x.fillText(ch1(p.display_name||me.username),acx,ay+6)}
  x.restore();
  x.textAlign='center';x.textBaseline='alphabetic';
  const fit=(t,max,size,wt)=>{let s1=size;do{x.font=`${wt} ${s1}px ${FF}`;if(x.measureText(t).width<=max)break;s1-=4}while(s1>30);return t};
  x.fillStyle=k.tc;fit(p.display_name||me.username,800,84,800);x.fillText(p.display_name||me.username,acx,660,820);
  x.fillStyle=`rgba(${rgb(k.tc)},.6)`;x.font='600 40px '+FF;x.fillText('@'+me.username,acx,720);
  let y=800;if(p.bio){x.fillStyle=`rgba(${rgb(k.tc)},.85)`;x.font='500 36px '+FF;const words=String(p.bio).replace(/\s+/g,' ').trim().split(' '),lines=[];let line='';
   for(const w of words){const t=line?line+' '+w:w;if(x.measureText(t).width>780&&line){lines.push(line);line=w}else line=t}if(line)lines.push(line);
   const show=lines.slice(0,3);if(lines.length>3)show[2]=show[2].replace(/\s*\S*$/,'')+'…';show.forEach(l=>{x.fillText(l,acx,y,800);y+=50})}
  const fg=lum(ac)<.5?ac:'#111111',qs=440,qc=await qrCanvas(url,qs,fg,'#ffffff'),qy=Math.max(y+30,880);
  rr(acx-qs/2-20,qy-20,qs+40,qs+40,36);x.fillStyle='#ffffff';x.fill();x.drawImage(qc,acx-qs/2,qy,qs,qs);
  x.fillStyle=k.tc;x.font='700 46px '+FF;x.fillText(url.replace(/^https?:\/\//,''),acx,qy+qs+110);
  x.fillStyle=`rgba(${rgb(k.tc)},.55)`;x.font='500 32px '+FF;x.fillText(['Камераар уншуулаад хуудсыг минь үзээрэй','Scan to visit my page','Отсканируй, чтобы открыть мою страницу'][typeof LANG!='undefined'?(LANG=='en'?1:LANG=='ru'?2:0):0],acx,qy+qs+165);
  x.fillStyle=lt?'#111':'#ffffff';x.globalAlpha=.9;x.font='700 64px "Playfair Display",Georgia,serif';x.fillText('biof',acx,1740);x.globalAlpha=1;
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)throw Error('Зураг үүсгэж чадсангүй');
  const f=new File([blob],'biof-'+me.username+'-story.png',{type:'image/png'}),u=URL.createObjectURL(blob),can=!!(navigator.canShare&&matchMedia('(pointer:coarse)').matches&&navigator.canShare({files:[f]}));
  const r=await dlg({icon:'story',title:'Story зураг бэлэн',ok:can?'Хуваалцах':'PNG татах',cancel:'Хаах',html:`<img class="story-pv" src="${u}" alt="Story" width="220" height="391"><p class="mu" style="font-size:12px;margin-top:10px">Instagram, Facebook story-доо тавиарай. QR кодыг уншуулахад таны хуудас нээгдэнэ.</p>`});
  if(r){if(can){try{await navigator.share({files:[f],title:'biof'})}catch{}}else{const a=document.createElement('a');a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove()}}
  setTimeout(()=>URL.revokeObjectURL(u),6e4);localStorage.shared=1;updPrev();
 }catch(x){toast(x.message||'Алдаа гарлаа')}
 finally{if(b0)b0.disabled=false}
}

/* ---------- Push мэдэгдэл (утас, компьютер). Анхнаасаа асаалттай — хөтөч нэг удаа зөвшөөрөл асууна (core.js: pushAuto). ---------- */
async function pushCard(){
 pushCard.done=1;const c=document.getElementById('pushc');if(!c)return;
 const iOS=/iPhone|iPad|iPod/.test(navigator.userAgent),standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 if(!pushOK()){c.innerHTML=iOS&&!standalone?`<div class="mnt">${ic('phone',18)}<div><b>iPhone дээр эхлээд апп болгон суулгана уу</b><small>Safari → "Хуваалцах" → "Нүүр дэлгэцэнд нэмэх". Дараа нь нүүр дэлгэц дээрх biof-оос энд орж мэдэгдлээ асаана.</small></div></div>`:`<p class="mu">Энэ хөтөч мэдэгдэл дэмжихгүй байна. Chrome, Edge, Firefox эсвэл Safari-ийн шинэ хувилбар ашиглана уу.</p>`;return}
 const[k,st]=await Promise.all([sb.rpc('push_public_key'),sb.rpc('push_status')]);if(!c.isConnected)return;
 if(k.error||st.error){c.innerHTML='<p class="mu">Мэдэгдэл түр бэлэн биш байна. Удахгүй нээгдэнэ.</p>';return}
 if(!k.data){c.innerHTML='<p class="mu">Мэдэгдлийн үйлчилгээ тохируулагдаж байна. 10-20 минутын дараа дахин оролдоно уу.</p>';return}
 let sub=null;try{const r=await navigator.serviceWorker.getRegistration();sub=r&&await r.pushManager.getSubscription()}catch{}
 const perm=Notification.permission,on=!!sub&&perm=='granted'&&st.data&&st.data.subs>0,P=(st.data&&st.data.prefs)||{};
 const row=(k2,t,h)=>`<div class="tgr"><div><b>${t}</b><small>${h}</small></div><label class="sw2"><input type="checkbox" data-pp="${k2}"${P[k2]!==false?' checked':''}><i></i></label></div>`;
 c.innerHTML=`<div class="psh ${on?'on':'off'}">${ic(on?'check':'bell',16)}<b>${on?'Энэ төхөөрөмж дээр асаалттай':'Унтраалттай'}</b></div>
 <p class="mu" style="margin:8px 0 12px">Хэн нэгэн таныг дагах, хуудсанд тань like дарах, хуудас тань баталгаажих үед утас эсвэл компьютер дээр тань мэдэгдэл ирнэ.</p>
 ${perm=='denied'?`<div class="mnt">${ic('alert',18)}<div><b>Хөтөч мэдэгдлийг хаасан байна</b><small>Хаягийн мөрний цоож тэмдэг → "Notifications/Мэдэгдэл" → "Allow/Зөвшөөрөх" болгоод хуудсаа дахин ачаална уу.</small></div></div>`:
 `<button type="button" id="pshb" class="${on?'g':''}">${ic(on?'x':'bell',16)}${on?'Мэдэгдэл унтраах':'Мэдэгдэл асаах'}</button>`}
 ${on?`<div style="margin-top:12px">${row('follow','Шинэ дагагч','Хэн нэгэн таныг дагахад')}${row('like','Like','Хуудсанд тань like дарахад (хэд хэдийг нэгтгэж)')}${row('verify','Баталгаажуулалт','Хуудас тань баталгаажихад')}</div>`:''}
 <small class="mu" style="display:block;margin-top:10px">Асаахад энэ төхөөрөмжийн мэдэгдлийн хаяг хадгалагдаж, мэдэгдэл Google, Apple, Mozilla эсвэл Microsoft-ийн push үйлчилгээгээр дамжин ирнэ. Хэзээ ч унтрааж болно. Системээс гарахад автоматаар унтарна. <a href="/privacy" target="_blank">Нууцлалын бодлого</a></small>`;
 const b=c.querySelector('#pshb');
 if(b)b.onclick=async()=>{b.disabled=true;b.innerHTML='<span class="spin sm"></span>'+(on?'Унтрааж байна…':'Асааж байна…');
  try{
   if(on){try{localStorage.pushOff='1'}catch{}await pushOff();toast('Мэдэгдэл унтарлаа')}
   else{
    try{localStorage.removeItem('pushOff')}catch{}
    const pm=await Notification.requestPermission();if(pm!='granted'){toast('Мэдэгдэл зөвшөөрөгдсөнгүй');return pushCard()}
    const res=await pushSub();
    if(res!='ok'){toast(res=='rate'?ERR.rate:res=='endpoint'?'Энэ хөтчийн мэдэгдлийн үйлчилгээг дэмжихгүй байна':'Мэдэгдэл асаахад алдаа гарлаа');return pushCard()}
    const r=await swReg();
    try{const L=typeof LANG!='undefined'?LANG:'mn',X=L=='en'?1:L=='ru'?2:0;await r.showNotification('biof',{body:['Мэдэгдэл ажиллаж байна ✓ Шинэ дагагч, like ирэхэд энд мэдэгдэнэ.','Notifications are working ✓ You will be notified about new followers and likes here.','Уведомления работают ✓ Здесь появятся новые подписчики и лайки.'][X],icon:'/icon-192.png',badge:'/favicon-96.png',tag:'biof-test',data:{u:'/settings'}})}catch{}
    toast('Мэдэгдэл асаалаа! Шинэ дагагч, like ирэхэд мэдэгдэнэ.');
   }
  }catch(x){toast('Мэдэгдэл асаах боломжгүй байна: '+(x&&x.message||x))}
  pushCard()};
 c.querySelectorAll('[data-pp]').forEach(x=>x.onchange=async()=>{const p={};c.querySelectorAll('[data-pp]').forEach(y=>p[y.dataset.pp]=y.checked);const{data,error}=await sb.rpc('set_push_prefs',{p});toast(error||data!='ok'?'Хадгалж чадсангүй':'Хадгаллаа')});
}


/* ---------- Имэйл солих: шинэ имэйл рүү 4 оронтой код очно, оруулмагц солигдоно ---------- */
function emailDlg(){
 if(document.querySelector('.emd')||!user)return;
 const d=document.createElement('div');d.className='dlgb lgd emd';let ne='',CL=0;
 const close=()=>{d.classList.add('out');setTimeout(()=>d.remove(),180);document.removeEventListener('keydown',kd)};
 const kd=ev=>{if(ev.key=='Escape')close()};document.addEventListener('keydown',kd);
 d.onclick=ev=>{if((ev.target==d&&!d.querySelector('#ncode'))||ev.target.closest('.lgx'))close()};
 const box=h=>`<div class="dlg lgbox" role="dialog" aria-modal="true" aria-label="Имэйл солих"><button class="g mnx lgx" type="button" aria-label="Хаах">${ic('x',18)}</button><div class="dlgi">${ic('link',26)}</div>${h}</div>`;
 const s1=()=>{
  d.innerHTML=box(`<h3>Имэйл солих</h3><p class="mu">${user.email?`Одоогийн имэйл: <b>${e(user.email)}</b><br>`:''}Шинэ имэйлээ бичнэ үү. Тэр хаяг руу 4 оронтой код очно.</p><input class="dli" id="nem" type="email" inputmode="email" autocomplete="email" maxlength="120" placeholder="name@mail.com" value="${e(ne)}"><button type="button" id="nsend">${ic('arrow',16)}Код илгээх</button>`);
  const i=d.querySelector('#nem'),b=d.querySelector('#nsend');setTimeout(()=>i.focus(),60);
  const go=async()=>{ne=i.value.trim().toLowerCase();
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(ne)){toast('Имэйл хаягаа зөв бичнэ үү');return i.focus()}
   if(ne==String(user.email||'').toLowerCase()){toast('Энэ бол таны одоогийн имэйл');return}
   if(!cool('emc',3000))return;b.disabled=true;b.innerHTML='<span class="spin sm"></span>Илгээж байна…';
   const r=await codeFn({act:'send',email:ne,purpose:'change'});
   if(r&&r.ok){CL=4;return s2()}
   if(r&&r.error){toast(codeErr(r.error));b.disabled=false;b.innerHTML=ic('arrow',16)+'Код илгээх';return}
   /* Нөөц: Supabase-ийн өөрийн имэйл солих (шинэ хаяг руу 6 оронтой код/холбоос) */
   const{error}=await sb.auth.updateUser({email:ne},{emailRedirectTo:location.origin+'/settings'});
   if(error){toast(authErr(error.message,error.status));b.disabled=false;b.innerHTML=ic('arrow',16)+'Код илгээх';return}
   CL=0;s2()};
  b.onclick=go;i.onkeydown=ev=>{if(ev.key=='Enter')go()}};
 const s2=()=>{
  d.innerHTML=box(`<h3>Шинэ имэйлээ шалгана уу</h3><p class="mu"><b>${e(ne)}</b> хаяг руу ${CL==4?'4 оронтой ':''}код илгээлээ. Ирэхгүй бол Spam хавтсаа шалгаарай.</p><input class="dli otp${CL==4?' otp4':''}" id="ncode" inputmode="numeric" autocomplete="one-time-code" maxlength="${CL==4?4:10}" placeholder="${CL==4?'0000':'Код'}" aria-label="Код"><button type="button" id="nver">${ic('check',16)}Баталгаажуулах</button><div class="act" style="margin-top:6px"><button type="button" class="g" id="nback">Буцах</button></div>`);
  const c=d.querySelector('#ncode'),b=d.querySelector('#nver');setTimeout(()=>c.focus(),60);
  const ver=async()=>{const t=c.value.trim();if(!(CL==4?/^\d{4}$/:/^\d{6,10}$/).test(t)){toast('Имэйлд ирсэн кодоо бүтэн оруулна уу');return}
   if(b.disabled)return;b.disabled=true;b.innerHTML='<span class="spin sm"></span>Шалгаж байна…';
   let err='';
   if(CL==4){const r=await codeFn({act:'verify',email:ne,code:t,purpose:'change'});if(!r||!r.ok)err=r?codeErr(r.error,r.left):'Сервертэй холбогдож чадсангүй. Дахин оролдоно уу.'}
   else{const{error}=await sb.auth.verifyOtp({email:ne,token:t,type:'email_change'});if(error)err=authErr(error.message,error.status)}
   if(err){toast(err);b.disabled=false;b.innerHTML=ic('check',16)+'Баталгаажуулах';c.value='';return c.focus()}
   await sb.auth.refreshSession().catch(()=>{});const g=await sb.auth.getUser().catch(()=>null);if(g&&g.data&&g.data.user)user=g.data.user;
   close();const v=document.getElementById('emv');if(v)v.textContent=user.email||ne;toast('Имэйл амжилттай солигдлоо: '+ne)};
  let at=0;c.oninput=()=>{c.value=c.value.replace(/\D/g,'').slice(0,CL==4?4:10);clearTimeout(at);if(CL==4?c.value.length==4:c.value.length>=6)at=setTimeout(ver,CL==4?150:1200)};
  c.onkeydown=ev=>{if(ev.key=='Enter')ver()};b.onclick=ver;d.querySelector('#nback').onclick=s1};
 document.body.append(d);s1();
}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-emc]');if(b){ev.preventDefault();emailDlg()}});
