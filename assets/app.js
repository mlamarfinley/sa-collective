/* South African Collective: shared site code (v3). Pages call window.AIB. */
(()=>{
const API='https://bgrryypdbrxpywifcjya.supabase.co/functions/v1/aib-api';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const usd=n=>n==null?'Price on request':'$'+Math.round(n).toLocaleString('en-US');
const here=()=>location.href.split('#')[0];
const root=()=>location.href.split('#')[0].split('?')[0].replace(/[^/]*$/,'');
const PAGE={alp:'alpheus.html',mnc:'mncedi.html',tha:'thamsanqa.html'};
const ARTIST={alp:'Alpheus Ngoepe',mnc:'Mncedi Madolo',tha:'Thamsanqa Mfuphi'};

/* old links and printed QR codes: index.html#w-alp01, #a-alp, #display */
if(/(^|\/)(index\.html)?$/.test(location.pathname)){
  const h=location.hash.slice(1);let to='';
  if(/^w-[\w-]+$/.test(h))to='work.html?id='+encodeURIComponent(h.slice(2));
  else if(/^a-(alp|mnc|tha)$/.test(h))to=PAGE[h.slice(2)];
  else if(h==='display')to='display.html';
  if(to){location.replace(to);return}
}

async function api(body){
  const r=await fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
  const j=await r.json().catch(()=>({error:'Connection problem. Please try again.'}));
  if(!r.ok||j.error)throw new Error(j.error||'Something went wrong. Please try again.');
  return j;
}
let cache=null;
async function works(fresh){
  if(cache&&!fresh)return cache;
  cache=(await api({action:'works'})).works||[];
  return cache;
}
const sizeCm=w=>{const m=String(w.size||'').match(/([\d.]+)\s*[×x]\s*([\d.]+)/);return m?[+m[1],+m[2]]:null};
const inch=w=>{const s=sizeCm(w);return s?`${Math.round(s[0]/2.54)} × ${Math.round(s[1]/2.54)} in (${s[0]} × ${s[1]} cm)`:''};
const loadImg=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
/* height on the wall, in cm: the longer side if the photo is portrait, the shorter if landscape */
async function heightCm(w){const s=sizeCm(w);if(!s)return null;const i=await loadImg(w.img);if(!i)return s[0];const portrait=i.naturalHeight>=i.naturalWidth;return portrait?Math.max(...s):Math.min(...s)}
/* a deep tone of the painting's main strong colour */
function roomColour(img,f=.42){
  try{const c=document.createElement('canvas');c.width=c.height=40;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,40,40);
    const d=x.getImageData(0,0,40,40).data,b={};
    for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],bl=d[i+2];if(Math.max(r,g,bl)-Math.min(r,g,bl)<28)continue;const k=(r>>5)+','+(g>>5)+','+(bl>>5);const e=b[k]||(b[k]={n:0,r:0,g:0,b:0});e.n++;e.r+=r;e.g+=g;e.b+=bl}
    const t=Object.values(b).sort((p,q)=>q.n-p.n)[0];if(!t)return '#2a2725';
    return `rgb(${t.r/t.n*f|0},${t.g/t.n*f|0},${t.b/t.n*f|0})`}catch(e){return '#2a2725'}
}
const mark=w=>w.status==='sold'?'<span class="dot"></span>Sold':(w.status==='held'||w.status==='available_soon')?'<span class="ring"></span>On hold':w.price?esc(usd(w.price)):'Ask the price';
function makeQR(el,text,size){if(!el||!window.QRCode)return;el.innerHTML='';new QRCode(el,{text,width:size,height:size,correctLevel:QRCode.CorrectLevel.M})}

/* justified rows: fill a box edge to edge with pictures */
async function justify(el,list,rowH){
  const items=await Promise.all(list.map(async w=>{const i=await loadImg(w.img);return{w,a:i?i.naturalWidth/i.naturalHeight:1}}));
  const W=el.clientWidth;let row=[],sum=0,html='';
  const flush=last=>{const h=last?rowH:W/sum;html+=`<div class="jr" style="height:${h.toFixed(1)}px">`+row.map(x=>`<a href="work.html?id=${esc(x.w.id)}" style="width:${(x.a*h).toFixed(1)}px" tabindex="-1"><img src="${esc(x.w.img)}" alt=""></a>`).join('')+'</div>';row=[];sum=0};
  for(const x of items){row.push(x);sum+=x.a;if(W/sum<rowH)flush()}
  if(row.length)flush(true);
  el.innerHTML=html;
}

/* phone menu */
document.addEventListener('click',e=>{
  if(e.target.closest('.hd .menu')){
    const nav=$('.hd nav');const s=document.createElement('div');s.className='sheet';s.setAttribute('role','dialog');s.setAttribute('aria-label','Menu');
    s.innerHTML=`<div class="top"><a class="hd-mark" href="index.html" style="font-family:var(--head);font-size:27px">South African Collective</a><button class="close" style="font-weight:600;min-height:44px">Close</button></div><nav>${nav.innerHTML}</nav><p>American Black Film Festival, Los Angeles, 20–23 May 2027</p>`;
    document.body.append(s);document.body.style.overflow='hidden';s.querySelector('.close').focus();
    const shut=()=>{s.remove();document.body.style.overflow=''};s.querySelector('.close').onclick=shut;s.addEventListener('keydown',k=>{if(k.key==='Escape')shut()});
  }
});

/* after paying on Square: #paid-1234 */
function thanks(){
  const m=location.hash.match(/^#paid-(\w+)/);if(!m)return;
  const d=document.createElement('section');d.className='paid';d.setAttribute('role','dialog');d.setAttribute('aria-label','Thank you');
  d.innerHTML=`<h1 class="big">Thank you.<br>It’s yours.</h1><p>Order #${esc(m[1])} is paid. Square has emailed your receipt, and Allana has been told. She’ll be in touch about collecting it or having it delivered.</p><a class="act ink" href="works.html">Back to the wall</a>`;
  document.body.append(d);document.body.style.overflow='hidden';
  d.querySelector('a').addEventListener('click',()=>history.replaceState(null,'',here()));
}
thanks();
window.addEventListener('hashchange',thanks);

window.AIB={API,api,works,esc,usd,inch,sizeCm,heightCm,loadImg,roomColour,mark,makeQR,justify,here,root,PAGE,ARTIST};
})();
