{
const $=i=>document.getElementById(i),$$=(s,r=document)=>[...r.querySelectorAll(s)],RM=matchMedia('(prefers-reduced-motion: reduce)').matches,root=document.documentElement;

/* in-page anchors glide only after the first paint has settled */
addEventListener('load',()=>requestAnimationFrame(()=>root.classList.remove('preload')));

/* page transitions: cross-document view transitions when available, slide-out fallback otherwise */
if(!root.classList.contains('vt')){
  if(!RM)document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank'||a.hasAttribute('download'))return;
    let u;try{u=new URL(a.href,location.href)}catch(_){return}
    if(u.origin!==location.origin||(u.pathname===location.pathname&&u.search===location.search))return;
    e.preventDefault();root.classList.add('leaving');setTimeout(()=>{location.href=u.href},270);
  });
  addEventListener('pageshow',()=>root.classList.remove('leaving'));
}

/* floating header + scroll progress */
const hdr=$('hdr'),prog=$('prog');let tick=false;
function onScroll(){if(tick)return;tick=true;requestAnimationFrame(()=>{const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;if(prog)prog.style.transform=`scaleX(${max>0?Math.min(1,y/max):0})`;if(hdr)hdr.classList.toggle('scrolled',y>12);tick=false})}
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* mobile menu */
const mb=$('mb'),nav=$('nav');
if(mb&&nav){mb.onclick=()=>{const o=mb.getAttribute('aria-expanded')!=='true';mb.setAttribute('aria-expanded',o);nav.classList.toggle('open',o)};nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');mb.setAttribute('aria-expanded','false')}});addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');mb.setAttribute('aria-expanded','false');mb.focus()}});addEventListener('click',e=>{if(nav.classList.contains('open')&&!e.target.closest('#nav')&&!e.target.closest('#mb')){nav.classList.remove('open');mb.setAttribute('aria-expanded','false')}})}

/* scroll reveal */
const io=new IntersectionObserver((es,o)=>{for(const e of es){if(e.isIntersecting){e.target.classList.add('rv');o.unobserve(e.target)}}},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
$$('[data-rv]').forEach(el=>{if(RM){el.classList.add('rv','rv-done');return}el.addEventListener('animationend',ev=>{if(ev.target===el)el.classList.add('rv-done')});io.observe(el)});

/* count up numbers */
$$('[data-count]').forEach(el=>{const end=+el.dataset.count,cio=new IntersectionObserver(es=>{if(es[0].isIntersecting){cio.disconnect();if(RM)return;const t0=performance.now(),D=1700,step=t=>{const p=Math.min(1,(t-t0)/D),e=1-Math.pow(1-p,3);el.textContent=Math.round(e*end);if(p<1)requestAnimationFrame(step)};el.textContent='0';requestAnimationFrame(step)}},{threshold:.5});cio.observe(el)});

/* steps: highlight in sequence */
const steps=$$('.step');
if(steps.length){let si=0,timer=null;const hot=i=>steps.forEach((s,j)=>s.classList.toggle('hot',j===i));hot(0);
const start=()=>{if(RM)return;clearInterval(timer);timer=setInterval(()=>{si=(si+1)%steps.length;hot(si)},2400)};
const stop=()=>{clearInterval(timer);timer=null;steps.forEach(s=>s.classList.remove('hot'))};
new IntersectionObserver(es=>{es[0].isIntersecting?start():stop()},{threshold:.3}).observe(steps[0].parentElement);
steps.forEach((s,i)=>{s.addEventListener('mouseenter',()=>{si=i;hot(i)})})}

/* accordion: one answer open at a time */
const dets=$$('.acc details');dets.forEach(d=>d.addEventListener('toggle',()=>{if(d.open)dets.forEach(o=>{if(o!==d)o.open=false})}));

/* hero glow follows the pointer */
const hero=document.querySelector('.hero');
if(hero&&!RM&&matchMedia('(pointer:fine)').matches){hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();hero.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5).toFixed(3));hero.style.setProperty('--my',((e.clientY-r.top)/r.height-.5).toFixed(3))})}

/* STATIONS: add one line here for each station that opens, then upload the site again.
   {name:'Station name', area:'Sector, landmark', lat:-1.95, lng:30.09, open:true, info:'Open 24 hours', photos:['photos/name-1.jpg']}
   open:true shows "Open", open:false shows "Opening soon". */
const stations=[];
const px=(a,b)=>[40+(b-28.8617)*451.42,40+(-1.0472-a)*448.7],D='<path d="M1 -17H15L4 -1H-10Z" fill="#B9E34B"/><path d="M-1 2H13L2 18H-12Z" fill="#FFFFFF"/>',esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
let curArea='';
function pickArea(n){$$('#sec path').forEach(p=>{const o=p.dataset.n===n;p.classList.toggle('on',o);if(o){curArea=n+', '+p.dataset.q;if($('pt'))$('pt').textContent=curArea;if($('m-area'))$('m-area').value=curArea}});if(!n){curArea='';if($('pt'))$('pt').textContent='Need a charger near you?'}if($('m-sec'))$('m-sec').value=n}
function show(L,i){const s=L[i];$$('.pin').forEach((p,j)=>p.classList.toggle('on',j===i));$$('#ls button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
$('card').innerHTML=`<div class="ph">${(s.photos||[]).map(u=>`<img src="${esc(u)}" alt="${esc(s.name)} station" loading="lazy">`).join('')||s.art||''}</div><h3>${esc(s.name)}</h3><p>${esc(s.area)}${s.info?'<br>'+esc(s.info):''}</p>${s.open?`<a class="btn" href="https://www.google.com/maps/dir/?api=1&destination=${+s.lat},${+s.lng}">Get directions</a>`:''}`}
function draw(L){$('card').hidden=$('ls').hidden=!L.length;
$('pins').innerHTML=L.map((s,i)=>{const[x,y]=px(s.lat,s.lng);return`<g class="pin${s.open?'':' s'}" data-i="${i}" transform="translate(${x.toFixed()} ${y.toFixed()})"><g><circle class="r" r="30"/><circle class="b" r="30"/>${D}</g></g>`}).join('');
$('ls').innerHTML=L.map((s,i)=>`<button class="${s.open?'':'s'}" data-i="${i}">${esc(s.name)}<span>${s.open?'Open':'Opening soon'}</span></button>`).join('');
for(const b of $$('.pin,#ls button'))b.onclick=()=>show(L,+b.dataset.i);if(L.length)show(L,0)}
if($('sec')){
  $('sec').onclick=e=>e.target.dataset.n&&pickArea(e.target.dataset.n);$('m-sec').onchange=e=>pickArea(e.target.value);draw(stations);/*PREVIEW*/
  const mapSvg=document.querySelector('.m'),secPaths=$$('#sec path');secPaths.forEach((p,i)=>p.style.setProperty('--i',i));
  if(RM)mapSvg.classList.add('map-in');else new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){mapSvg.classList.add('map-in');o.disconnect()}},{threshold:.2}).observe(mapSvg);
  $('ask').addEventListener('click',()=>{const o=$('m-sec').selectedOptions[0],v=curArea||(o&&o.value?o.value+', '+o.parentElement.label:'');try{v?sessionStorage.setItem('simbi-area',v):sessionStorage.removeItem('simbi-area')}catch(_){}});
}

/* request form + prefill from the map picker */
const hf=$('hf');
if(hf){
  if($('m-area')&&$('m-car')&&$('m-use')&&$('m-often'))hf.addEventListener('submit',e=>{e.preventDefault();const t=$('m-topic')?$('m-topic').value+'.':'';const m=`Hello SIM--BI Energy.${t?' '+t:''}\nArea: ${$('m-area').value}\nCar: ${$('m-car').value}\nUse: ${$('m-use').value}\nI charge: ${$('m-often').value}`;const a=document.createElement('a');a.href='https://wa.me/250781272103?text='+encodeURIComponent(m);a.textContent='Open WhatsApp with your message';a.style.fontWeight=700;$('hs').replaceChildren('If WhatsApp did not open: ',a);window.open(a.href,'_blank','noopener')});
  try{const a=sessionStorage.getItem('simbi-area');if(a){sessionStorage.removeItem('simbi-area');$('m-area').value=a;setTimeout(()=>{hf.scrollIntoView({behavior:RM?'auto':'smooth',block:'center'});const f=$('m-area');f.focus({preventScroll:true});setTimeout(()=>{hf.classList.remove('flash');void hf.offsetWidth;hf.classList.add('flash')},RM?0:520)},RM?0:280)}}catch(_){}
}
}
