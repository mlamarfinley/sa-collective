/* SA Collective · shared site code (v2) */
(()=>{
const API='https://bgrryypdbrxpywifcjya.supabase.co/functions/v1/aib-api';
const WA='https://wa.me/27788701417';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const usd=n=>n==null?'Price on request':'$'+Math.round(n).toLocaleString('en-US');
const DELIVERY=95;
const PAGE=document.body.dataset.page||'home';
const ARTISTS={
  alp:{name:'Alpheus Ngoepe',first:'Alpheus',page:'alpheus.html',room:'Room 01 · Paint',colour:'#1F3FBF'},
  mnc:{name:'Mncedi Madolo',first:'Mncedi',page:'mncedi.html',room:'Room 02 · Collage',colour:'#F2C230'},
  tha:{name:'Thamsanqa Mfuphi',first:'Thamsanqa',page:'thamsanqa.html',room:'Room 03 · Cloth',colour:'#6E1F1A'}
};
let W=[];
const here=()=>location.href.split('#')[0];
const root=()=>here().replace(/[^/]*$/,'');
const linkFor=id=>root()+'#w-'+id;
const toast=m=>{const t=$('#toast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),4200)};
async function api(body){const r=await fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});const j=await r.json().catch(()=>({error:'Connection problem. Please try again.'}));if(!r.ok||j.error)throw new Error(j.error||'Something went wrong.');return j}
async function load(){try{W=(await api({action:'works'})).works||[];return true}catch(e){document.querySelectorAll('[data-fill]').forEach(el=>el.innerHTML='<p class="loading">Could not load the works. Check your connection and refresh.</p>');return false}}

/* ---------- sizes: read real height from the size + the photo's shape ---------- */
const dims=new Map();
function realHeight(w,ratio){
  const m=String(w.size||'').match(/([\d.]+)\s*[×x]\s*([\d.]+)/);if(!m)return null;
  const a=+m[1],b=+m[2];if(!ratio)return a;
  return ratio>=1?Math.max(a,b):Math.min(a,b); // ratio = h / w of the photo
}
function imgRatio(src){return new Promise(res=>{if(dims.has(src))return res(dims.get(src));const i=new Image();i.onload=()=>{const r=i.naturalHeight/i.naturalWidth;dims.set(src,r);res(r)};i.onerror=()=>res(null);i.src=src})}
async function sizeHung(scope=document){
  for(const el of scope.querySelectorAll('[data-hw]')){const w=W.find(x=>x.id===el.dataset.hw);if(!w)continue;const h=realHeight(w,await imgRatio(w.img));if(h)el.style.setProperty('--h',h)}
}

/* ---------- small pieces ---------- */
const statusMark=w=>w.status==='sold'?'<span class="dot"></span>Sold':(w.status==='held'||w.status==='available_soon')?'<span class="ring"></span>On hold':esc(usd(w.price));
const hung=w=>`<a class="hung" href="#w-${esc(w.id)}" data-hw="${esc(w.id)}" style="--h:150"><img class="hang" src="${esc(w.img)}" alt="${esc(w.title)}, ${esc(w.artist_name)}" loading="lazy"><span class="lbl"><span class="t">${esc(w.title)}</span><span class="p">${statusMark(w)}</span></span></a>`;
const ROT=[-3,2,-1.5,3,-2,1.5,2.5,-2,1,-3,2,-1];
const pinned=(w,i)=>`<a class="pinned" href="#w-${esc(w.id)}" style="--r:${ROT[i%ROT.length]}deg"><span class="tape"></span><img src="${esc(w.img)}" alt="${esc(w.title)}, collage by ${esc(w.artist_name)}" loading="lazy"><span class="tag">${w.status==='sold'?'<span class="dot"></span>':w.status!=='available'?'<span class="ring"></span>':''}${esc(w.title)} · ${w.status==='sold'?'Sold':w.status!=='available'?'On hold':w.price?esc(usd(w.price)):'Ask the price'}</span></a>`;
function makeQR(el,text,size){if(!el)return;el.innerHTML='';try{new QRCode(el,{text,width:size,height:size,correctLevel:QRCode.CorrectLevel.M})}catch(e){}}

/* ---------- page renderers ---------- */
function renderPage(){
  const by=a=>W.filter(w=>w.artist===a);
  document.querySelectorAll('[data-count]').forEach(el=>{const k=el.dataset.count;el.textContent=k==='all'?W.length:by(k).length});
  const fill=(sel,html)=>{const el=$(sel);if(el)el.innerHTML=html};
  // home: five Alpheus works hung at true size
  fill('#homeWall',['alp04','alp01','alp03','alp05','alp09'].map(id=>W.find(w=>w.id===id)).filter(Boolean).map(hung).join(''));
  fill('#wallAlp',by('alp').map(hung).join(''));
  fill('#wallMnc',by('mnc').map(pinned).join(''));
  fill('#salon',by('alp').map(hung).join(''));
  fill('#twelve',by('mnc').map(pinned).join(''));
  sizeHung();
  window.dispatchEvent(new Event('aib:render'));
}

/* ---------- wall filters ---------- */
document.addEventListener('click',e=>{
  const f=e.target.closest('[data-f]');if(!f)return;
  const k=f.dataset.f;
  document.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',b===f));
  document.querySelectorAll('[data-room]').forEach(r=>r.hidden=!(k==='all'||r.dataset.room===k));
});

/* ---------- colour swatches sampled from the image ---------- */
function swatches(src){return new Promise(res=>{const i=new Image();i.onload=()=>{try{
  const c=document.createElement('canvas');const n=48;c.width=n;c.height=n;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,n,n);
  const d=x.getImageData(0,0,n,n).data;const b=new Map();
  for(let p=0;p<d.length;p+=4){const k=(d[p]>>4)+'|'+(d[p+1]>>4)+'|'+(d[p+2]>>4);const e=b.get(k)||{n:0,r:0,g:0,b:0};e.n++;e.r+=d[p];e.g+=d[p+1];e.b+=d[p+2];b.set(k,e)}
  const all=[...b.values()].sort((a,z)=>z.n-a.n).map(e=>[e.r/e.n,e.g/e.n,e.b/e.n]);const out=[];
  for(const c1 of all){if(out.every(c2=>Math.hypot(c1[0]-c2[0],c1[1]-c2[1],c1[2]-c2[2])>46))out.push(c1);if(out.length===6)break}
  res(out.map(c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('').toUpperCase()));
}catch(e){res([])}};i.onerror=()=>res([]);i.src=src})}
const light=h=>{const v=parseInt(h.slice(1),16);return((v>>16)*299+((v>>8)&255)*587+(v&255)*114)/1000>150};

/* ---------- overlay ---------- */
const sheet=()=>$('#sheet');
let lastFocus=null;
function openSheet(html){
  if(!sheet().classList.contains('open'))lastFocus=document.activeElement;
  sheet().innerHTML=`<div class="bar"><a class="logo" href="index.html"><span class="dot"></span><span class="an">SA Collective</span></a><button class="x" id="close">Close ✕</button></div>`+html;
  sheet().classList.add('open');sheet().scrollTop=0;document.body.style.overflow='hidden';
  $('#close').onclick=closeSheet;$('#close').focus({preventScroll:true});
}
function closeSheet(){
  sheet().classList.remove('open');document.body.style.overflow='';
  if(/^#(w|paid)-/.test(location.hash))history.replaceState(null,'',here());
  renderPage();lastFocus?.focus?.({preventScroll:true});
}
const PERSON='<svg viewBox="0 0 70 280" role="img" aria-label="A person 175 centimetres tall, for scale"><circle cx="35" cy="20" r="17" fill="#3A3631"/><path d="M14 46h42a8 8 0 0 1 8 8v84a6 6 0 0 1-12 0V74h-3v200a6 6 0 0 1-12 0V160h-4v114a6 6 0 0 1-12 0V74h-3v64a6 6 0 0 1-12 0V54a8 8 0 0 1 8-8z" fill="#3A3631"/></svg>';

async function openWork(id){
  const w=W.find(x=>x.id===id);if(!w)return;
  const a=ARTISTS[w.artist]||{name:w.artist_name,page:'works.html',room:''};
  const can=w.status==='available';
  const others=W.filter(x=>x.artist===w.artist&&x.id!==w.id);
  const ratio=await imgRatio(w.img);const H=realHeight(w,ratio);
  const m=String(w.size||'').match(/([\d.]+)\s*[×x]\s*([\d.]+)/);
  const inch=m?' · '+Math.round(m[1]/2.54)+' × '+Math.round(m[2]/2.54)+' in':'';
  const dep=w.price?Math.round(w.price*0.2):0;
  let state='';
  if(w.status==='sold')state='<p class="flag"><span class="dot"></span>Sold. This one has found its home.</p>';
  else if(w.status==='held')state='<p class="flag"><span class="ring"></span>On hold for another collector. Ask to be next in line.</p>';
  else if(w.status==='available_soon')state='<p class="flag"><span class="ring"></span>Someone is checking out right now. If they don\'t finish, it comes back within 30 minutes.</p>';
  openSheet(`
  <section class="wk">
    <div class="art spot grain">
      <nav class="crumb mono up muted" aria-label="Breadcrumb" style="font-size:11px"><a href="works.html">The wall</a><span>/</span><a href="${a.page}">${esc(a.name)}</a></nav>
      <img class="hang" src="${esc(w.img)}" alt="${esc(w.title)}, ${esc(w.artist_name)}${w.year?', '+esc(w.year):''}">
      <span class="mono up muted" style="font-size:11px">${esc(a.room)} · photographed in the studio</span>
    </div>
    <div class="panel">
      <span class="mono up who" style="font-size:12px;${w.artist==='mnc'?'color:#8A6A00':w.artist==='tha'?'color:#6E1F1A':''}">${esc(w.artist_name)}</span>
      <h1 class="is">${esc(w.title)}</h1>
      <dl>${w.year?`<dt>Year</dt><dd>${esc(w.year)}</dd>`:''}<dt>Medium</dt><dd>${esc(w.medium||'')}</dd>${w.size?`<dt>Size</dt><dd>${esc(w.size)}${inch}</dd>`:''}${w.artist==='alp'?'<dt>Travels</dt><dd>Rolled in a tube, or stretched</dd>':''}</dl>
      <span class="an price${w.price?'':' sm'}">${w.status==='sold'?'Sold':esc(usd(w.price))}</span>
      ${state}
      ${can&&w.price?`<div class="acts"><button class="btn red" id="buy"><span class="dot" style="background:#0E0D0C"></span>Buy it now</button><button class="btn line" id="hold"><span class="ring" style="border-color:#0E0D0C"></span>Hold it 48 hours · ${usd(dep)} down</button></div>
      <p class="note">Apple Pay or card through Square. A hold's deposit comes off the price, or is refunded if you change your mind.</p>`:''}
      ${can&&!w.price?`<div class="acts"><button class="btn red" id="ask2">Ask the price</button></div><p class="note">Mncedi prices each collage in conversation. Allana replies by email, usually within the hour during the show.</p>`:''}
      <div id="flow"></div>
      <div class="links"><button id="ask">Ask Allana a question</button><a href="commission.html?artist=${esc(w.artist)}">Commission one like it</a></div>
    </div>
  </section>
  <section aria-label="The colours in this work"><div class="sw" id="sw"></div>
    <div class="swcap"><span class="mono up muted" style="font-size:12px">Six colours, sampled from the work</span><p class="is">Every swatch above is taken from the photograph of this piece.</p></div></section>
  ${H?`<section class="scale grain"><div class="txt"><span class="mono up" style="font-size:12px">At home</span><h2 class="an">How big is it?</h2><p>${H>=190?'Taller than most doorways. ':H>=120?'About chest height on a grown-up. ':'A size that fits over a sofa or a desk. '}Here it is beside a person 175 cm tall, drawn to the same scale.</p></div>
    <div class="room"><div class="pc"><span class="h" style="height:calc(${H} * var(--k))">${H} cm</span><img src="${esc(w.img)}" alt="" style="height:calc(${H} * var(--k))"></div>${PERSON}</div></section>`:''}
  <section class="deliv">
    <div><span class="mono up muted" style="font-size:12px">Collect at the show</span><span class="an">Free</span><p>Wrapped at the packing table. Take it on the last day, or before 23 May.</p></div>
    <div><span class="mono up muted" style="font-size:12px">Delivered in Los Angeles</span><span class="an" style="color:var(--yellow)">$95</span><p>An insured art courier, at your door within three days after the show.</p></div>
    <div><span class="mono up muted" style="font-size:12px">Shipped anywhere else</span><span class="an">Quoted</span><p>Pay for the work now. We email an insured shipping quote before it leaves.</p></div>
  </section>
  ${others.length?`<section class="more" style="border-top-color:${a.colour||'#1F3FBF'}"><div class="sechead"><h2 class="an">More from ${esc(a.first||w.artist_name)}</h2><a class="mono up ul" style="font-size:12px" href="${a.page}">Enter the room →</a></div>
    ${w.artist==='mnc'?`<div class="pins">${others.slice(0,4).map(pinned).join('')}</div>`:`<div class="wall" id="moreWall">${others.filter(x=>x.status!=='sold').slice(0,5).map(hung).join('')}</div>`}</section>`:''}
  `);
  if(location.hash!=='#w-'+id)history.replaceState(null,'','#w-'+id);
  sizeHung(sheet());
  const room=$('.scale .room');if(room&&H){const fit=()=>{const wid=ratio?H/ratio:H;const k=Math.min(room.clientHeight*.62/Math.max(H,175),(room.clientWidth*.62)/wid);room.style.setProperty('--k',k+'px')};fit();addEventListener('resize',fit,{once:true})}
  swatches(w.img).then(c=>{const el=$('#sw');if(el)el.innerHTML=c.map(h=>`<div style="background:${h};color:${light(h)?'#0E0D0C':'#F3EEE4'}"><span>${h}</span></div>`).join('')});
  $('#buy')&&($('#buy').onclick=()=>checkout(w,'sale'));
  $('#hold')&&($('#hold').onclick=()=>checkout(w,'hold'));
  $('#ask').onclick=()=>askForm(w);$('#ask2')&&($('#ask2').onclick=()=>askForm(w));
}

function checkout(w,kind){
  const a=ARTISTS[w.artist]||{name:w.artist_name};
  const dep=Math.round(w.price*0.2);
  openSheet(`<section class="co">
  <aside class="spot grain">
    <img class="hang" src="${esc(w.img)}" alt="${esc(w.title)}">
    <div class="what"><span class="mono up muted" style="font-size:11px">${esc(w.artist_name)}</span><span class="is">${esc(w.title)}${w.year?', '+esc(w.year):''}</span><span style="font-size:14px;color:var(--m4)">${esc([w.medium,w.size].filter(Boolean).join(' · '))}</span></div>
    <dl id="lines"></dl>
    <div class="tot"><span class="mono up" style="font-size:12px">${kind==='hold'?'Deposit today':'Total'}</span><span class="an" id="tot"></span></div>
  </aside>
  <main>
    <div class="topline"><span class="mono up" style="font-size:12px;display:flex;gap:10px;align-items:center"><span class="ring"></span>${kind==='hold'?'Hold for 48 hours':'Buying'}</span><button id="back">← Back to the work</button></div>
    <h1 class="an">${kind==='hold'?'Hold it':'Make it yours'}</h1>
    ${kind==='hold'?`<p style="font-size:18px;line-height:1.6;max-width:620px;margin:24px 0 0">A 20% deposit (${usd(dep)}) keeps <i>${esc(w.title)}</i> off the market for 48 hours. It comes off the price if you buy, and is refunded if you don't.</p>`:''}
    <form id="co">
      ${kind==='sale'?`<fieldset class="step"><legend><span class="an">01</span><span class="mono">How it gets home</span></legend>
        <label class="opt"><input type="radio" name="how" value="pickup" checked><span class="d"><b>Collect at the show</b><span>Take it home on the last day, or pick it up before 23 May.</span></span><span class="an">Free</span></label>
        <label class="opt"><input type="radio" name="how" value="deliver"><span class="d"><b>Deliver in Los Angeles</b><span>Insured art courier, within 3 days after the show.</span></span><span class="an">$95</span></label>
        <label class="opt"><input type="radio" name="how" value="ship"><span class="d"><b>Ship it somewhere else</b><span>We email an insured quote before it ships.</span></span><span class="an">Quote</span></label>
      </fieldset>`:''}
      <fieldset class="step"><legend><span class="an">${kind==='sale'?'02':'01'}</span><span class="mono">Your details</span></legend>
        <div class="fields">
          <label class="fld"><span>Full name</span><input id="bName" required autocomplete="name"></label>
          <label class="fld"><span>Mobile</span><input id="bPhone" type="tel" required autocomplete="tel"></label>
          <label class="fld wide"><span>Email for your receipt</span><input id="bEmail" type="email" required autocomplete="email"></label>
          <label class="fld wide" id="addrBox" hidden><span id="addrLbl">Delivery address</span><input id="bAddr" autocomplete="street-address"></label>
        </div>
      </fieldset>
      <div style="display:flex;flex-direction:column;gap:14px">
        <button type="submit" class="btn ink pay" id="payBtn"><span class="dot"></span><span id="payTxt">Continue to secure payment</span></button>
        <p class="fine">You'll pay on Square's page with Apple Pay, Google Pay or a card. We never see your card. The moment you pay, Allana is alerted and a red dot goes on the wall.</p>
        <p class="bad" id="coErr" hidden></p>
      </div>
    </form>
  </main></section>`);
  const f=$('#co');
  const how=()=>kind==='sale'?f.how.value:'pickup';
  const upd=()=>{
    const h=how();$('#addrBox').hidden=h==='pickup';$('#bAddr').required=h!=='pickup';
    $('#addrLbl').textContent=h==='deliver'?'Delivery address in Los Angeles':'Shipping address';
    const total=kind==='hold'?dep:w.price+(h==='deliver'?DELIVERY:0);
    $('#lines').innerHTML=kind==='hold'?`<dt>Work</dt><dd>${usd(w.price)}</dd><dt>Deposit, 20%</dt><dd>${usd(dep)}</dd>`:`<dt>Work</dt><dd>${usd(w.price)}</dd>${h==='deliver'?`<dt>Delivery in Los Angeles</dt><dd>${usd(DELIVERY)}</dd>`:''}${h==='ship'?'<dt>Shipping</dt><dd>Quoted by email</dd>':''}`;
    $('#tot').textContent=usd(total);
    $('#payTxt').textContent=(kind==='hold'?'Pay '+usd(dep)+' deposit':'Pay '+usd(total))+' securely with Square';
  };
  f.addEventListener('change',upd);upd();
  $('#back').onclick=()=>openWork(w.id);
  $('#bName').focus({preventScroll:true});
  f.onsubmit=async e=>{e.preventDefault();$('#payBtn').disabled=true;$('#coErr').hidden=true;
    try{
      const o=await api({action:'order',kind,work:w.id,how:how(),buyer:$('#bName').value.trim(),email:$('#bEmail').value.trim(),phone:$('#bPhone').value.trim(),addr:$('#bAddr').value.trim(),ret:here()});
      if(o.url){location.href=o.url;return}
      f.outerHTML=`<div class="ok" style="margin-top:40px"><h3>It's reserved for you</h3><p>Order #${esc(o.no)}. Allana has been alerted and will text you a secure payment link within the next few minutes. The work is held for you for 30 minutes.</p></div>`;
    }catch(err){$('#coErr').textContent=err.message;$('#coErr').hidden=false;$('#payBtn').disabled=false;await load();}
  };
}

function askForm(w){
  const fl=$('#flow');if(!fl)return;
  fl.innerHTML=`<form id="af"><h3>Ask about ${esc(w.title)}</h3>
    <div class="fields"><label class="fld"><span>Name</span><input id="aName" required autocomplete="name"></label><label class="fld"><span>Email</span><input id="aEmail" type="email" required autocomplete="email"></label>
    <label class="fld wide"><span>Your question</span><textarea id="aText" rows="3" required>${w.price?'':'What is the price, and can it be delivered?'}</textarea></label></div>
    <button type="submit" class="btn ink">Send to Allana</button><p class="bad" id="aErr" hidden></p></form>`;
  const f=$('#af');f.scrollIntoView({behavior:'smooth',block:'center'});$('#aName').focus({preventScroll:true});
  f.onsubmit=async e=>{e.preventDefault();try{await api({action:'ask',kind:'question',name:$('#aName').value.trim(),email:$('#aEmail').value.trim(),about:w.title+' ('+w.artist_name+')',body:$('#aText').value.trim()});f.outerHTML='<p class="ok" style="margin-top:24px">Sent. Allana will reply by email, usually within the hour during the show.</p>'}catch(err){$('#aErr').textContent=err.message;$('#aErr').hidden=false}};
}

/* ---------- display screen (TV at the show) ---------- */
let dI=0,dTimer,dLoad;
function openDisplay(){
  const D=$('#display');D.classList.add('open');document.body.style.overflow='hidden';
  const show=()=>{const L=W.filter(w=>w.status!=='sold');if(!L.length)return;const w=L[dI%L.length];
    $('#dImg').src=w.img;$('#dImg').alt=w.title;$('#dArtist').textContent=w.artist_name;$('#dTitle').textContent=w.title;
    $('#dMeta').textContent=[w.year,w.medium,w.size].filter(Boolean).join(' · ');$('#dPrice').textContent=w.price?usd(w.price):'Ask the price';
    makeQR($('#dQr'),linkFor(w.id),150);
    const sold=W.filter(x=>x.status==='sold').length;$('#dSold').textContent=sold?sold+' collected so far · a red dot means it has gone home':'Scan the code to buy, hold or ask';
    $('#dNo').textContent=String(dI%L.length+1).padStart(2,'0')+' / '+String(L.length).padStart(2,'0');
    const bar=$('#dBar');bar.style.transition='none';bar.style.width='0';requestAnimationFrame(()=>requestAnimationFrame(()=>{bar.style.transition='width 9s linear';bar.style.width='100%'}));dI++};
  show();clearInterval(dTimer);dTimer=setInterval(show,9000);clearInterval(dLoad);dLoad=setInterval(load,60000);
  if(location.hash!=='#display')history.replaceState(null,'','#display');
}
function closeDisplay(){clearInterval(dTimer);clearInterval(dLoad);$('#display').classList.remove('open');document.body.style.overflow='';history.replaceState(null,'',here());renderPage()}

/* ---------- routing ---------- */
function route(){
  const h=location.hash.slice(1);
  if(h==='display')return openDisplay();
  if(h.startsWith('w-'))return openWork(h.slice(2));
  if(h.startsWith('paid-')){openSheet(`<section class="cHead" style="min-height:70svh"><span class="dot" style="width:22px;height:22px"></span><h1 class="an">Thank you.<br><span>It's yours.</span></h1><p>Order #${esc(h.slice(5))} is paid. Square has emailed your receipt, and Allana has been alerted. She'll be in touch about collection or delivery.</p><p style="margin-top:28px"><a class="btn chalk" href="works.html">Back to the wall</a></p></section>`);return}
  if(sheet()?.classList.contains('open'))closeSheet();
}
window.addEventListener('hashchange',route);
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('#display')?.classList.contains('open'))closeDisplay();else if(sheet()?.classList.contains('open'))closeSheet()});
document.addEventListener('click',e=>{const t=e.target.closest('[data-display]');if(t){e.preventDefault();openDisplay()}});
$('#dExit')&&($('#dExit').onclick=closeDisplay);

/* ---------- commission form ---------- */
const cf=$('#cForm');
if(cf){
  const want=new URLSearchParams(location.search).get('artist');
  if(want&&cf.querySelector(`input[name=cArtist][value=${CSS.escape(want)}]`))cf.querySelector(`input[name=cArtist][value=${CSS.escape(want)}]`).checked=true;
  cf.onsubmit=async e=>{e.preventDefault();const a=ARTISTS[cf.cArtist.value]||{name:cf.cArtist.value};$('#cErr').hidden=true;const btn=cf.querySelector('[type=submit]');btn.disabled=true;
    try{await api({action:'ask',kind:'commission',name:$('#cName').value.trim(),email:$('#cEmail').value.trim(),about:a.name,body:`${$('#cSize').value}, ${$('#cBudget').value}. ${$('#cNote').value.trim()}`});
      $('#cDone').hidden=false;cf.reset();$('#cDone').scrollIntoView({behavior:'smooth',block:'center'})}
    catch(err){$('#cErr').textContent=err.message;$('#cErr').hidden=false}
    btn.disabled=false};
}

/* ---------- room share codes ---------- */
document.querySelectorAll('[data-qr]').forEach(el=>makeQR(el,root()+el.dataset.qr,el.dataset.size?+el.dataset.size:96));

/* ---------- start ---------- */
load().then(ok=>{if(ok)renderPage();route()});
})();

/* ---------- motion ---------- */
(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce||!window.gsap)return;
  if(window.ScrollTrigger)gsap.registerPlugin(ScrollTrigger);
  const letters=document.querySelectorAll('.hero .l2 .an');
  if(letters.length){gsap.from(letters,{yPercent:-120,rotate:()=>gsap.utils.random(-25,25),opacity:0,duration:1.1,ease:'back.out(1.6)',stagger:.07,delay:.25});gsap.from('.hero .l1',{yPercent:40,opacity:0,duration:1,ease:'expo.out'});gsap.from('.hero .pin',{y:-80,rotate:30,opacity:0,duration:1,ease:'back.out(1.4)',delay:1})}
  gsap.from('.ransom span',{y:-30,rotate:()=>gsap.utils.random(-30,30),opacity:0,duration:.6,ease:'back.out(2)',stagger:.04});
  gsap.from('.aHero h1, .tHero h1, .wallhead h1, .cHead h1',{yPercent:30,opacity:0,duration:1.1,ease:'expo.out'});
  if(!window.ScrollTrigger)return;
  gsap.utils.toArray('[data-rv]').forEach(el=>gsap.from(el,{opacity:0,y:50,duration:1,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%'}}));
  gsap.utils.toArray('.buy3 dt').forEach((el,i)=>gsap.from(el,{xPercent:-30,opacity:0,duration:.9,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 90%'}}));
  const once=new WeakSet();
  window.addEventListener('aib:render',()=>{
    document.querySelectorAll('.hung,.pinned').forEach(el=>{if(once.has(el)||el.closest('#sheet'))return;once.add(el);gsap.from(el,{opacity:0,y:40,duration:.9,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 95%'}})});
    ScrollTrigger.refresh();
  });
})();
