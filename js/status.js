async function pingAuth(){
 const t0=performance.now();
 try{const r=await fetch(SB_URL+'/auth/v1/health',{headers:{apikey:SB_KEY}});return{ok:r.ok,ms:Math.round(performance.now()-t0)}}
 catch{return{ok:false,ms:0}}
}
const stLabel=(ok,ms)=>!ok?['down','Саатсан']:ms>1500?['slow','Удаан']:['ok','Хэвийн'];
async function statusPage(v){
 v.innerHTML=`<div class="dash"><h1 class="sec2" style="margin:12px 0 6px">Системийн төлөв</h1><div class="cd" id="so"></div><div class="cd" id="sc" style="margin-top:14px"></div><div class="cd" id="ss" style="margin-top:14px"></div></div>`;
 let hist=[];try{hist=JSON.parse(sessionStorage.sth||'[]').filter(x=>typeof x=='number').slice(-24)}catch{}let last=Date.now();
 const spark=()=>{const m=Math.max(200,...hist),pts=hist.map((x,i)=>(i/(Math.max(1,hist.length-1))*100).toFixed(1)+','+(40-x/m*36).toFixed(1)).join(' ');if(hist.length<2)return`<p class="mu spn">Хариу өгөх хугацааг хэмжиж байна…</p>`;const avg=Math.round(hist.reduce((x,y)=>x+y,0)/hist.length);return`<svg class="spk" viewBox="0 0 100 44" preserveAspectRatio="none" role="img" aria-label="Хариу өгөх хугацааны график"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg><small class="mu spc"><span>Өгөгдлийн сангийн хариу</span> · ${hist.length} · ${avg} мс</small>`};
 const tick=async()=>{
  const[s,a]=await Promise.all([getStatus().catch(()=>({d:null,ms:0,err:1})),pingAuth()]);if(!v.querySelector('#so'))return;
  if(s.ms)hist.push(s.ms);if(hist.length>24)hist.shift();try{sessionStorage.sth=JSON.stringify(hist);sessionStorage.stl=JSON.stringify([{d:s.d,ms:s.ms,err:s.err?1:0},a])}catch{}last=Date.now();draw(s,a)};
 const draw=(s,a)=>{
  const db=stLabel(!!s.d&&!s.err,s.ms),au=stLabel(a.ok,a.ms),d=s.d||{};
  const all=db[0]=='ok'&&au[0]=='ok';
  const row=(n,l,ms)=>`<div class="srow"><span class="dot ${l[0]}"></span><b>${n}</b><span class="mu">${ms!=null?ms+' мс':''}</span><em class="${l[0]}">${l[1]}</em></div>`;
  v.querySelector('#so').innerHTML=`<div class="big2 ${all?'ok':'bad2'}"><span class="live"><i></i>Шууд</span><h2 class="sth">${all?'Бүх систем хэвийн ажиллаж байна':db[0]=='down'?'Өгөгдлийн сан түр саатсан байна. Бид засаж байна.':'Зарим үйлчилгээ удаан байна'}</h2><small class="mu">Сүүлд шинэчлэгдсэн: <span id="ago">0</span> сек өмнө</small></div>`;
  v.querySelector('#sc').innerHTML=row('Вэб сайт',['ok','Хэвийн'],null)+row('Өгөгдлийн сан',db,s.ms)+row('Нэвтрэлт',au,a.ms)+row('Файл хадгалалт',d.uploads===false?['slow','Түр хаалттай']:['ok','Хэвийн'],null)+`<div class="spw">${spark()}</div>`;
  v.querySelector('#ss').innerHTML=`<div class="stg">${[['total','Нийт бүртгэл'],['today','Өнөөдөр шинэ бүртгэл'],['live','Идэвхтэй хуудас']].map(x=>`<div><b>${d[x[0]]??'–'}</b><span>${x[1]}</span></div>`).join('')}</div>`;
 };
 try{const c=JSON.parse(sessionStorage.stl||'null');if(c)draw(c[0],c[1])}catch{}
 await tick();
 window.PI=setInterval(()=>{if(!document.hidden)tick()},15000);
 window.PJ=setInterval(()=>{const el=v.querySelector('#ago');if(el)el.textContent=Math.round((Date.now()-last)/1000)},1000);
}
