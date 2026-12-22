const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
// los videos cargan al pulsarlos, para que la página abra rápido
function load(b,mute){const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${b.dataset.id}?autoplay=1&enablejsapi=1&rel=0&playsinline=1${mute?'&mute=1':''}`;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.title=b.getAttribute('aria-label').replace('Reproducir: ','').replace('Reproducir ','');b.replaceWith(f);return f}
const cmd=(f,func,args=[])=>f.contentWindow.postMessage(JSON.stringify({event:'command',func,args}),'*');
document.addEventListener('click',e=>{const y=e.target.closest('.yt'),z=e.target.closest('.z');if(y)load(y).focus();if(z){const i=$('img',z);$('#lb img').src=i.src;$('#lb img').alt=i.alt;$('#lb').showModal()}});
$('#lb').onclick=()=>$('#lb').close();
$$('[data-sync]').forEach(r=>{const b=document.createElement('button');b.className='sync';b.textContent='Comparar al mismo tiempo';r.append(b);b.onclick=()=>{const w=$$('.yt',r);w.forEach(x=>load(x,true));$$('iframe',r).forEach(f=>{cmd(f,'mute');cmd(f,'seekTo',[0,true]);cmd(f,'playVideo')});b.textContent='Reiniciar los videos'}});
$$('.prompt').forEach(d=>{const p=$('pre',d),b=document.createElement('button');b.className='copy';b.textContent='Copiar prompt';d.append(b);b.onclick=async()=>{try{await navigator.clipboard.writeText(p.textContent);b.textContent='Copiado'}catch{getSelection().selectAllChildren(p);b.textContent='Texto seleccionado: usa Ctrl+C'}setTimeout(()=>b.textContent='Copiar prompt',2500)}});
// equivalente en dólares con el tipo de cambio del día; sin conexión, solo pesos
fetch('https://api.frankfurter.dev/v1/latest?base=MXN&symbols=USD').then(r=>r.json()).then(d=>$$('.usd[data-min]').forEach(s=>{if(!+s.dataset.min)return;const f=n=>'$'+Math.round(n*d.rates.USD).toLocaleString('en-US');s.textContent=`(${f(s.dataset.min)}–${f(s.dataset.max)} USD hoy)`})).catch(()=>{});
// índice
const A=$$('#toc a'),T=A.map(a=>$(a.getAttribute('href'))),D=$('#toc details'),m=matchMedia('(max-width:960px)');if(m.matches)D.open=false;m.onchange=()=>D.open=!m.matches;
let last;function spy(){let k=-1;T.forEach((t,i)=>{if(t.getBoundingClientRect().top<innerHeight*.35)k=i});if(k===last)return;last=k;A.forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));if(k>=0&&!m.matches){const n=$('#toc'),r=A[k].getBoundingClientRect();if(r.top<20||r.bottom>innerHeight-20)n.scrollTop+=r.top-innerHeight/2}}
addEventListener('scroll',spy,{passive:true});spy();A.forEach(a=>a.addEventListener('click',()=>{if(m.matches)D.open=false}));
