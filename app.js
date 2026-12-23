const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
// los videos cargan al pulsarlos, para que la página abra rápido
function load(b,mute){const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${b.dataset.id}?autoplay=1&enablejsapi=1&rel=0&playsinline=1${mute?'&mute=1':''}`;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.title=b.getAttribute('aria-label').replace('Reproducir: ','').replace('Reproducir ','');b.replaceWith(f);return f}
const cmd=(f,func,args=[])=>f.contentWindow.postMessage(JSON.stringify({event:'command',func,args}),'*');
document.addEventListener('click',e=>{const y=e.target.closest('.yt'),z=e.target.closest('.z');if(y)load(y).focus();if(z)soul(z)});
// al ampliar una imagen sube el "alma", con su sonido
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,lb=$('#lb-overlay');let back,snd;
function soul(z){const i=$('img',z),r=z.getBoundingClientRect(),open=()=>{$('#lb-img').src=i.src;$('#lb-img').alt=i.alt;lb.classList.add('open');$('#lb-close').focus()};back=z;if(still)return open();
  const s=Math.min(r.width,r.height)*.55,d=document.createElement('div');d.className='lb-soul';d.style.cssText=`width:${s}px;height:${s}px;left:${r.left+r.width/2}px;top:${r.top+r.height/2}px`;document.body.append(d);setTimeout(()=>d.remove(),800);
  snd=snd||new Audio('media/sfx-alma.m4a');snd.volume=.45;snd.currentTime=0;snd.play().catch(()=>{});setTimeout(open,220)}
const shut=()=>{lb.classList.remove('open');if(back)back.focus({preventScroll:true});back=null};lb.onclick=e=>{if(e.target.id!=='lb-img')shut()};
addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')shut();if(e.key==='Tab')e.preventDefault()});
$$('[data-sync]').forEach(r=>{const b=document.createElement('button');b.className='sync';b.textContent='Comparar al mismo tiempo';r.append(b);b.onclick=()=>{const w=$$('.yt',r);w.forEach(x=>load(x,true));$$('iframe',r).forEach(f=>{cmd(f,'mute');cmd(f,'seekTo',[0,true]);cmd(f,'playVideo')});b.textContent='Reiniciar los videos'}});
$$('.prompt').forEach(d=>{const p=$('pre',d),b=document.createElement('button');b.className='copy';b.textContent='Copiar prompt';d.append(b);b.onclick=async()=>{try{await navigator.clipboard.writeText(p.textContent);b.textContent='Copiado'}catch{getSelection().selectAllChildren(p);b.textContent='Texto seleccionado: usa Ctrl+C'}setTimeout(()=>b.textContent='Copiar prompt',2500)}});
// equivalente en dólares con el tipo de cambio del día; sin conexión, solo pesos
fetch('https://api.frankfurter.dev/v1/latest?base=MXN&symbols=USD').then(r=>r.json()).then(d=>$$('.usd[data-min]').forEach(s=>{if(!+s.dataset.min)return;const f=n=>'$'+Math.round(n*d.rates.USD).toLocaleString('en-US');s.textContent=`(${f(s.dataset.min)}–${f(s.dataset.max)} USD hoy)`})).catch(()=>{});
// en celular cada sección se abre y se cierra desde su título; en pantallas grandes todo queda abierto
const cel=matchMedia('(max-width:760px)');let armado=false;
const abre=(h,o)=>{h.classList.toggle('abierta',o);$('button',h).setAttribute('aria-expanded',o)};
function pliega(h,L){if(!L.length)return;const d=document.createElement('div'),b=document.createElement('button');d.className='pliegue';d.id='p-'+h.closest('[id]').id+'-'+$$('.pliegue').length;b.type='button';b.setAttribute('aria-controls',d.id);b.append(...h.childNodes);h.append(b);h.classList.add('plegable');h.after(d);d.append(...L);abre(h,false);
  b.onclick=()=>{const o=!h.classList.contains('abierta');abre(h,o);if(!o&&cel.matches){const y=h.getBoundingClientRect().top;if(y<70)scrollBy({top:y-72,behavior:'instant'})}spy()}}
const sigue=h=>{const L=[];for(let n=h.nextSibling;n;n=n.nextSibling)L.push(n);return L};
function arma(){if(armado||!cel.matches)return;armado=true;
  $$('#s3-1>div[id]').forEach(d=>{const h=$('h4',d);if(h&&h.parentNode===d)pliega(h,sigue(h))});
  $$('main>section').forEach(s=>{const h=s.firstElementChild;if(s.id!=='creditos'&&s.id!=='final'&&/^H[23]$/.test(h.tagName))pliega(h,sigue(h))});
  $$('#s4>h3').forEach(h=>{const L=[];for(let n=h.nextSibling;n&&n.nodeName!=='H3'&&!(n.nodeType===1&&n.matches('.quote:last-child'));n=n.nextSibling)L.push(n);pliega(h,L)})}
// un enlace a algo que está dentro de una sección cerrada la abre primero
function revela(id){const t=id&&document.getElementById(id);if(!t||!armado)return t;let n=t.matches('main>section')||t.parentNode.closest('#s3-1')&&t.matches('div')?$(':scope>.pliegue',t)||t:t;for(;n&&n!==document.body;n=n.parentElement)if(n.classList.contains('pliegue'))abre(n.previousElementSibling,true);return t}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a)revela(a.hash.slice(1))},true);
arma();cel.addEventListener('change',()=>{arma();spy()});
if(location.hash)addEventListener('load',()=>{const t=armado&&revela(decodeURIComponent(location.hash.slice(1)));if(t)t.scrollIntoView({behavior:'instant'})});addEventListener('hashchange',()=>revela(location.hash.slice(1)));
// índice y barra de avance
const bar=$('#sidebar'),tg=$('#sidebar-toggle'),A=$$('#sidebar a'),T=A.map(a=>$(a.getAttribute('href'))),small=matchMedia('(max-width:920px)');let last;
const menu=o=>{bar.classList.toggle('open',o);tg.setAttribute('aria-expanded',o);tg.textContent=o?'Cerrar':'Índice'};tg.onclick=()=>menu(!bar.classList.contains('open'));A.forEach(a=>a.addEventListener('click',()=>menu(false)));$('#main-wrapper').addEventListener('click',()=>menu(false));
function spy(){const d=document.documentElement;$('#progress-bar').style.width=d.scrollTop/(d.scrollHeight-d.clientHeight)*100+'%';let k=-1;T.forEach((t,i)=>{if(t.getClientRects().length&&t.getBoundingClientRect().top<innerHeight*.4)k=i});if(k===last)return;last=k;
  A.forEach((a,i)=>{a.classList.toggle('active',i===k);i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});if(k<0)return;const g=A[k].closest('details');if(g&&!g.open)g.open=true;
  const r=A[k].getBoundingClientRect(),q=bar.getBoundingClientRect();if(r.top<q.top+20||r.bottom>q.bottom-20)bar.scrollTop+=r.top-q.top-q.height/2}
addEventListener('scroll',spy,{passive:true});spy();
// las piezas se levantan en 3D al llegar; el texto siempre está visible
if(!still&&'IntersectionObserver'in window){const io=new IntersectionObserver(L=>L.forEach(x=>{if(x.isIntersecting){x.target.classList.remove('cae');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'});$$('.row,.compare-grid,.made,.prompts,.snds,.score,.cred,.warn').forEach(s=>{if(s.getBoundingClientRect().top>innerHeight){s.classList.add('cae');io.observe(s)}})}
// las imágenes, videos y fichas se inclinan hacia el puntero
if(!still&&matchMedia('(hover:hover) and (pointer:fine)').matches){let c=null;const T='.yt,.z,.made,.cred>div,.snd';document.addEventListener('pointermove',e=>{const n=e.target.closest&&e.target.closest(T);if(c&&c!==n){c.style.removeProperty('--rx');c.style.removeProperty('--ry');c.classList.remove('viva')}c=n;if(!c)return;const r=c.getBoundingClientRect(),k=Math.min(1,420/r.width);c.classList.add('viva');c.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*16*k+'deg');c.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*13*k+'deg')},{passive:true})}
// escenas 3D: se cargan aparte; sin ellas la página se lee igual
import('./escenas.js').catch(()=>document.documentElement.classList.add('sin3d'));
// puntero de luz
if(matchMedia('(hover:hover) and (pointer:fine)').matches){const g=$('#cursor-glow');let x=0,y=0,gx=0,gy=0,run=false;
  const dark='#sidebar,#hero,.stage,.onda,#final,.hoy,.prompt,#creditos,.pdf,.ref-hoy,#lb-overlay,.made>div:first-child';
  function go(){gx+=(x-gx)*(still?1:.2);gy+=(y-gy)*(still?1:.2);g.style.transform=`translate(${gx}px,${gy}px)`;if(Math.abs(x-gx)+Math.abs(y-gy)>.3)requestAnimationFrame(go);else run=false}
  addEventListener('mousemove',e=>{x=e.clientX;y=e.clientY;const t=e.target;if(t.closest){g.className=(t.closest(dark)&&!t.closest('.hoy .tw')?'mode-dark':'mode-light')+(t.closest('a,button,summary')?' hot':'')}g.style.opacity=1;if(!run){run=true;requestAnimationFrame(go)}},{passive:true});document.documentElement.addEventListener('mouseleave',()=>g.style.opacity=0)}
