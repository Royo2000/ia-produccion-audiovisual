// Escenas 3D del manual. Un solo motor dibuja todas y solo trabaja con las que están a la vista.
import * as T from './lib/three.module.min.js';
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches,small=innerWidth<760;
const C={fondo:0x060b1a,navy:0x0a1230,medio:0x0f1a45,azul:0x1a4fe0,azul2:0x4776f0,cian:0x22d3ee,claro:0xdbeafe};
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setClearColor(C.fondo);
const stages=[],mouse={x:0,y:0},m={x:0,y:0},clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=v=>v*v*(3-2*v),lerp=(a,b,k)=>a+(b-a)*k;
let dirty=true,running=false;
const wake=()=>{dirty=true;if(!running){running=true;requestAnimationFrame(loop)}};
const loader=new T.TextureLoader(),tex=n=>{const t=loader.load(`media/3d/${n}.webp`,()=>wake());t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const cam=(f,z)=>{const c=new T.PerspectiveCamera(f,1,.1,60);c.position.z=z;return c};
const luz=(s,k=1)=>{s.add(new T.HemisphereLight(0xdbeafe,0x0a1230,1.5*k));const a=new T.DirectionalLight(0xffffff,2.2*k);a.position.set(-3,4,6);const b=new T.PointLight(C.cian,30*k,16);b.position.set(4,-1,3);s.add(a,b)};
const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
// polvo de luz, como en el haz de un proyector
function polvo(n,box,size=.03,color=C.cian){const p=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)p[i*3+k]=(Math.random()-.5)*box[k];const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));
  const o=new T.Points(g,new T.PointsMaterial({color,size,transparent:true,opacity:.7,blending:T.AdditiveBlending,depthWrite:false,map:lienzo(32,32,(x)=>{const r=x.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'#fff');r.addColorStop(1,'transparent');x.fillStyle=r;x.fillRect(0,0,32,32)})}));
  o.userData.sube=(d,v=.12)=>{for(let i=0;i<n;i++){p[i*3+1]+=d*v*(.4+(i%7)/7);if(p[i*3+1]>box[1]/2)p[i*3+1]=-box[1]/2}g.attributes.position.needsUpdate=true};return o}

const ESC={
// Portada: el fotograma del teaser separado en capas. Al bajar, las capas se juntan.
capas(){const s=new T.Scene(),c=cam(32,10),g=new T.Group();s.add(g);const W=4.8,H=2.7,geo=new T.PlaneGeometry(W,H);
  const capa=(n,z,o={})=>{const q=new T.Group();q.add(new T.Mesh(geo,new T.MeshBasicMaterial({map:tex(n),transparent:true,depthWrite:false,...o})));
    const e=new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color:C.cian,transparent:true}));q.add(e);q.userData={z,e};g.add(q);return q};
  const L=[capa('original',-3.1),capa('fondo',-1.05),capa('halo',.55,{blending:T.AdditiveBlending}),capa('actor',1.75)];L.forEach((q,i)=>{q.renderOrder=i;q.children.forEach(x=>x.renderOrder=i)});
  // guías que unen las esquinas de las capas
  const pos=new Float32Array(24),lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(pos,3));const guias=new T.LineSegments(lg,new T.LineBasicMaterial({color:C.azul2,transparent:true}));g.add(guias);
  const d=polvo(small?90:220,[11,7,7]);s.add(d);let angosto=false;
  return{s,c,fit(w,h){angosto=w<760;const a=w/h;c.position.z=angosto?Math.max(11.5,9.6/a):Math.max(10.4,15.6/a);c.setViewOffset(w,h,angosto?0:-w*.175,angosto?h*.29:0,w,h)},
    update(t,p,dt){const k=1-ease(clamp(p*1.35)),y=angosto?.62:.66;g.rotation.y=k*(y+Math.sin(t*.35)*.06)+m.x*.16;g.rotation.x=k*.13+m.y*.09;
      L.forEach((q,i)=>{q.position.z=q.userData.z*k+i*.004;q.userData.e.material.opacity=(i==3?.95:.5)*k+.12});L[2].children[0].material.opacity=.75+Math.sin(t*1.4)*.2;
      const a=L[0].position.z,b=L[3].position.z;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([x,yy],i)=>pos.set([x*W/2,yy*H/2,a,x*W/2,yy*H/2,b],i*6));lg.attributes.position.needsUpdate=true;guias.material.opacity=.45*k;d.userData.sube(dt)}}},
// I. Las cinco hojas del storyboard, en arco
papel(){const s=new T.Scene(),c=cam(34,9),g=new T.Group();s.add(g);luz(s,.9);s.fog=new T.Fog(C.fondo,8,15);
  const H=[1,2,3,4,5].map(i=>{const q=new T.PlaneGeometry(1.9,3.4,14,14),v=q.attributes.position;for(let j=0;j<v.count;j++){const x=v.getX(j),y=v.getY(j);v.setZ(j,.1*x*x+.045*Math.sin(y*1.7+i)+(y<-1.1?(y+1.1)**2*.22:0))}q.computeVertexNormals();
    const o=new T.Mesh(q,new T.MeshStandardMaterial({map:tex('sb'+i),roughness:.85,side:T.DoubleSide}));g.add(o);return o});const d=polvo(small?50:120,[14,6,6]);s.add(d);
  return{s,c,fit(w,h){const a=w/h;c.position.z=a<1?10.5:8.4;c.setViewOffset(w,h,a<1?0:-w*.13,a<1?h*.12:0,w,h)},
    update(t,p,dt){const o=(p-.5)*2.6+m.x*.35;H.forEach((h,i)=>{const a=(i-2-o*.8)*.5;h.position.set(Math.sin(a)*4.6,Math.sin(t*.6+i*1.3)*.07+(i%2?.12:-.08),Math.cos(a)*4.6-4.9);h.rotation.set(Math.sin(t*.5+i)*.03-m.y*.06,a*.8,(i-2)*-.025)});d.userData.sube(dt,.06)}}},
// II. El teléfono que grabó el teaser y la claqueta
rodaje(){const s=new T.Scene(),c=cam(32,9),g=new T.Group();s.add(g);luz(s,1.15);
  const redondo=(w,h,r)=>{const q=new T.Shape(),x=-w/2,y=-h/2;q.moveTo(x+r,y);q.lineTo(x+w-r,y);q.quadraticCurveTo(x+w,y,x+w,y+r);q.lineTo(x+w,y+h-r);q.quadraticCurveTo(x+w,y+h,x+w-r,y+h);q.lineTo(x+r,y+h);q.quadraticCurveTo(x,y+h,x,y+h-r);q.lineTo(x,y+r);q.quadraticCurveTo(x,y,x+r,y);return q};
  const tel=new T.Group(),W=4,H=1.95,cuerpo=new T.Mesh(new T.ExtrudeGeometry(redondo(W,H,.28),{depth:.16,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:4,curveSegments:14}),new T.MeshStandardMaterial({color:0x24345f,metalness:.75,roughness:.32}));cuerpo.position.z=-.2;
  const pg=new T.ShapeGeometry(redondo(W-.16,H-.16,.21),14),uv=pg.attributes.uv,ps=pg.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,ps.getX(i)/(W-.16)+.5,(ps.getY(i)/(H-.16))*.86+.5);
  const pant=new T.Mesh(pg,new T.MeshBasicMaterial({map:tex('telefono')}));pant.position.z=.004;const isla=new T.Mesh(new T.CapsuleGeometry(.055,.26,4,10),new T.MeshBasicMaterial({color:0x02040a}));isla.position.set(-W/2+.26,0,.0);isla.scale.z=.1;
  const rec=new T.Mesh(new T.CircleGeometry(.05,20),new T.MeshBasicMaterial({color:C.cian,transparent:true}));rec.position.set(W/2-.3,H/2-.3,.012);tel.add(cuerpo,pant,isla,rec);g.add(tel);
  const raya=(x,w,h,n)=>{x.fillStyle='#f4f6ff';x.fillRect(0,0,w,h);x.fillStyle='#0a1230';for(let i=-1;i<n;i++){const a=i*w/n*1;x.beginPath();x.moveTo(a,h);x.lineTo(a+w/n/2,h);x.lineTo(a+w/n/2+h*.7,0);x.lineTo(a+h*.7,0);x.fill()}};
  const lado=new T.MeshStandardMaterial({color:C.medio,roughness:.6}),caja=(w,h,z,t)=>new T.Mesh(new T.BoxGeometry(w,h,z),[lado,lado,lado,lado,new T.MeshStandardMaterial({map:t,roughness:.7}),lado]);
  const cla=new T.Group(),rt=lienzo(1024,128,(x,w,h)=>raya(x,w,h,7));
  const tabla=caja(2.5,1.62,.09,lienzo(1024,664,(x,w,h)=>{x.fillStyle='#0a1230';x.fillRect(0,0,w,h);x.strokeStyle='#4776f0';x.lineWidth=5;x.strokeRect(22,22,w-44,h-44);x.beginPath();x.moveTo(22,215);x.lineTo(w-22,215);x.moveTo(22,470);x.lineTo(w-22,470);x.moveTo(w/2,215);x.lineTo(w/2,470);x.stroke();x.fillStyle='#fff';x.font="800 112px 'Big Shoulders',Impact,sans-serif";x.fillText('ENTRE SOMBRAS',60,158);x.font="800 170px 'Big Shoulders',Impact,sans-serif";x.fillText('E3',330,410);x.fillText('P2',w/2+300,410);x.fillStyle='#22d3ee';x.font="600 46px 'Hanken Grotesk',Arial";x.fillText('Escena',60,285);x.fillText('Plano',w/2+40,285);x.fillText('Rodrigo Vega Izcoa',60,585)}));
  const fija=caja(2.5,.3,.1,rt),piv=new T.Group(),pal=caja(2.5,.3,.1,rt);fija.position.y=.97;pal.position.set(1.25,.15,0);piv.position.set(-1.25,1.13,0);piv.add(pal);cla.add(tabla,fija,piv);g.add(cla);const d=polvo(small?50:120,[12,6,6]);s.add(d);let an=false;
  document.fonts&&document.fonts.ready.then(wake);
  return{s,c,fit(w,h){an=w/h<1;c.position.z=an?12.6:Math.max(8.9,16.5/(w/h));c.setViewOffset(w,h,an?0:-w*.14,an?h*.13:0,w,h)},
    update(t,p,dt){tel.position.set(an?-.1:-.75,(an?.95:.62)+Math.sin(t*.7)*.06,0);tel.rotation.set(-.1-m.y*.12,.42-p*.35+m.x*.22,.05);cla.position.set(an?.45:1.3,(an?-1.5:-.72)+Math.sin(t*.7+2)*.05,1.25);cla.rotation.set(-.08-m.y*.14,-.42+p*.2+m.x*.28,-.08);
      const golpe=(t*.22)%1;piv.rotation.z=still?.42:golpe<.06?.46*(1-golpe/.06):golpe<.16?0:.46*ease(clamp((golpe-.16)/.3));rec.material.opacity=still?1:(Math.sin(t*4)>0?1:.15);d.userData.sube(dt,.06)}}},
// III. Los planos del teaser en una tira de película, en el orden de las escenas
montaje(){const s=new T.Scene(),c=cam(34,8.4);s.fog=new T.Fog(C.fondo,7,17);const N=15,A=1.78*1.25,PASO=A+.12,SEG=10,atl=tex('planos');
  const P=u=>[u*.86,.42*Math.sin(u*.42),1.35*Math.cos(u*.5)-1.4],F=[];
  const tira=lienzo(256,256,(x,w,h)=>{x.fillStyle='#0f1a45';x.fillRect(0,0,w,h);x.fillStyle='#dbeafe';for(let i=0;i<8;i++)for(const y of[7,h-23])x.fillRect(i*32+9,y,14,16)});
  for(let i=0;i<N;i++){const f=new T.PlaneGeometry(A,1.25,SEG,1),v=f.attributes.uv,cx=i%4,cy=i/4|0;for(let j=0;j<v.count;j++)v.setXY(j,(cx+.004+v.getX(j)*.992)/4,1-(cy+1-v.getY(j)*.992-.004)/4);
    const b=new T.PlaneGeometry(PASO,1.72,SEG,1),a=new T.Mesh(f,new T.MeshBasicMaterial({map:atl,side:T.DoubleSide})),e=new T.Mesh(b,new T.MeshBasicMaterial({map:tira,side:T.DoubleSide}));a.frustumCulled=e.frustumCulled=false;s.add(e,a);F.push([a,A,1.25,.03],[e,PASO,1.72,0])}
  const pon=(o,w,h,z,u0)=>{const v=o.geometry.attributes.position;for(let j=0;j<=SEG;j++){const u=u0+(j/SEG-.5)*w,[x,y,k]=P(u),[x2,,k2]=P(u+.01),n=Math.hypot(x2-x,k2-k)||1,nx=-(k2-k)/n,nz=(x2-x)/n,inc=.12*Math.sin(u*.4);v.setXYZ(j,x+nx*z,y+h/2,k+nz*z+inc*h);v.setXYZ(j+SEG+1,x+nx*z,y-h/2,k+nz*z-inc*h)}v.needsUpdate=true};
  const d=polvo(small?40:110,[14,6,5]);s.add(d);
  return{s,c,fit(w,h){const an=w/h<1;c.position.z=an?9.5:7.4;c.setViewOffset(w,h,0,an?h*.08:h*.1,w,h)},
    update(t,p,dt){const L=N*PASO,o=t*.28+p*7;F.forEach(([a,w,h,z],i)=>{let u=((i>>1)*PASO-o)%L;if(u<0)u+=L;u-=L/2;a.visible=Math.abs(u)<9.5;if(a.visible)pon(a,w,h,z,u)});s.rotation.y=-.12+m.x*.12;s.rotation.x=.06+m.y*.07;d.userData.sube(dt,.06)}}},
// IV. El mismo fotograma hecho de bloques que no terminan de encajar
riesgo(){const s=new T.Scene(),c=cam(32,9),g=new T.Group();s.add(g);luz(s,1.6);const NX=small?56:88,NY=Math.round(NX*9/16),n=NX*NY,q=5.6/NX,I=new T.InstancedMesh(new T.BoxGeometry(q*.93,q*.93,q*2.2),new T.MeshStandardMaterial({roughness:.55}),n);I.frustumCulled=false;g.add(I);
  const alto=new Float32Array(n),az=new Float32Array(n).map(()=>Math.random()),M=new T.Object3D(),col=new T.Color();let listo=false;
  const im=new Image();im.onload=()=>{const k=document.createElement('canvas');k.width=NX;k.height=NY;const x=k.getContext('2d');x.drawImage(im,0,0,NX,NY);const D=x.getImageData(0,0,NX,NY).data;for(let i=0;i<n;i++){const r=D[i*4]/255,G=D[i*4+1]/255,b=D[i*4+2]/255;alto[i]=(r+G+b)/3;col.setRGB(r+.015,G+.02,b+.05,T.SRGBColorSpace);I.setColorAt(i,col)}I.instanceColor.needsUpdate=true;listo=true;wake()};im.src='media/teaser.jpg';
  return{s,c,fit(w,h){const an=w/h<1;c.position.z=an?14:9.2;c.setViewOffset(w,h,an?0:-w*.17,an?h*.12:0,w,h)},
    update(t,p){I.visible=listo;const k=clamp(.2+p*.75);for(let i=0;i<n;i++){const x=i%NX,y=i/NX|0,u=x/NX,f=clamp((u-.76+az[i]*.2+Math.sin(y*.5+t*.5)*.03)*2.6)*k,a=az[i]*6.28;M.position.set((x-NX/2)*q+f*f*(1.1+az[i]*2.4),(NY/2-y)*q+f*f*Math.sin(a+t*.3)*1.1,alto[i]*.62+f*f*Math.cos(a)*1.9);M.rotation.set(f*a,f*a*.7,0);const e=1-f*.35;M.scale.set(e,e,e);M.updateMatrix();I.setMatrixAt(i,M.matrix)}I.instanceMatrix.needsUpdate=true;g.rotation.y=-.34+m.x*.25+p*.12;g.rotation.x=.1+m.y*.12}}},
// 3.5 La onda real de la banda sonora; avanza con el audio
onda(el){const V=[0,1,2,12,13,24,29,36,33,38,54,52,50,43,42,47,45,58,42,77,57,57,56,57,49,54,54,61,52,76,46,64,59,65,53,57,54,65,95,83,59,68,55,68,60,58,63,53,62,53,56,51,41,45,49,52,53,69,90,63,78,62,72,66,60,74,58,87,99,88,76,85,49,49,49,56,47,92,53,67,58,59,53,47,50,45,54,43,51,68,58,71,58,58,62,61,91,71,58,51,41,36,29,32,34,45,94,84,78,77,92,70,55,67,60,83,74,75,79,86,85,57,60,50,67,88,87,74,84,80,85,68,75,69,80,78,73,82,85,84,82,68,73,82,87,87,81,88,95,92,67,71,77,72,73,75,73,67,69,69,70,71,64,43,25,15,72,58,44,17,9,1,0,0,0,0,0,0,0,0];
  const s=new T.Scene(),c=cam(28,9),n=V.length,I=new T.InstancedMesh(new T.BoxGeometry(.045,1,.34),new T.MeshStandardMaterial({roughness:.4}),n),M=new T.Object3D(),col=new T.Color(),A=el.parentNode.querySelector('audio');luz(s,1.1);s.add(I);I.frustumCulled=false;const g=I;
  for(const e of['play','timeupdate','seeked','pause'])A.addEventListener(e,wake);el.style.cursor='pointer';el.addEventListener('click',e=>{const r=el.getBoundingClientRect();A.currentTime=clamp((e.clientX-r.left)/r.width)*(A.duration||138);A.play()});
  return{s,c,fit(w,h){c.position.z=Math.max(7.3,20/(w/h))},update(t){const k=A.currentTime/(A.duration||138),on=!A.paused;for(let i=0;i<n;i++){const u=i/(n-1),cerca=Math.exp(-(((u-k)*26)**2)),h=.05+V[i]/99*2.1*(1+(on?cerca*.35*Math.sin(t*14+i):0));M.position.set((u-.5)*10.6,0,Math.sin(u*9)*.5+(on?cerca*.8:0));M.rotation.y=.35;M.scale.set(1,h,1);M.updateMatrix();I.setMatrixAt(i,M.matrix);col.set(u<=k&&k>0?C.cian:C.azul2);I.setColorAt(i,col)}I.instanceMatrix.needsUpdate=I.instanceColor.needsUpdate=true;g.rotation.x=.3+m.y*.1;g.rotation.y=m.x*.12}}}
};
function size(o){const r=o.el.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,small?1.6:1.75,2300/r.width);o.w=Math.round(r.width*d);o.h=Math.round(r.height*d);if(!o.w||!o.h)return;o.cv.width=o.w;o.cv.height=o.h;o.e.c.aspect=o.w/o.h;o.e.fit(o.w/d,o.h/d);o.e.c.updateProjectionMatrix();
  const W=Math.max(...stages.map(x=>x.w||1)),H=Math.max(...stages.map(x=>x.h||1));if(W!==R.domElement.width||H!==R.domElement.height)R.setSize(W,H,false);wake()}
let last=0;
function loop(now){const t=now/1000,dt=Math.min(.05,t-last);last=t;m.x+=(mouse.x-m.x)*Math.min(1,dt*4);m.y+=(mouse.y-m.y)*Math.min(1,dt*4);let vis=false;
  for(const o of stages){if(!o.on||!o.w)continue;vis=true;const r=o.el.getBoundingClientRect(),p=still?(o.n==='capas'?0:.5):o.n==='capas'?clamp((64-r.top)/r.height):clamp((innerHeight-r.top)/(innerHeight+r.height));
    o.e.update(still?1:t,p,still?0:dt);const H=R.domElement.height;R.setViewport(0,H-o.h,o.w,o.h);R.setScissor(0,H-o.h,o.w,o.h);R.setScissorTest(true);R.render(o.e.s,o.e.c);o.x.drawImage(R.domElement,0,0,o.w,o.h,0,0,o.w,o.h);o.el.classList.add('lista')}
  dirty=false;if(vis&&!still&&!document.hidden)requestAnimationFrame(loop);else running=false}
const io=new IntersectionObserver(L=>{for(const x of L){const o=stages.find(s=>s.el===x.target)||nueva(x.target,x.isIntersecting);if(o)o.on=x.isIntersecting}wake()},{rootMargin:'120px'});
function nueva(el,ya){if(!ya)return;const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');el.prepend(cv);const o={el,cv,x:cv.getContext('2d',{alpha:false}),n:el.dataset.escena,e:ESC[el.dataset.escena](el)};stages.push(o);size(o);ro.observe(el);return o}
const ro=new ResizeObserver(L=>L.forEach(x=>{const o=stages.find(s=>s.el===x.target);if(o){const r=o.el.getBoundingClientRect();if(Math.abs(r.width/r.height-o.w/o.h)>.004||Math.abs((o.lw||0)-r.width)>1){o.lw=r.width;size(o)}}}));
R.setPixelRatio(1);document.querySelectorAll('[data-escena]').forEach(e=>io.observe(e));
if(fine&&!still)addEventListener('mousemove',e=>{mouse.x=e.clientX/innerWidth*2-1;mouse.y=e.clientY/innerHeight*2-1},{passive:true});
document.addEventListener('visibilitychange',wake);
