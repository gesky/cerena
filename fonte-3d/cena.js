import * as THREE from 'three';
import { COR, OBJ, placa, retangulo, ondulado, textura, graos, gode, estrela, pincel, tempo } from './pecas.js';
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

function palco(canvas, z=9.5){
  const r=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:!!window.CERENA_FOTO});
  const s=new THREE.Scene(), c=new THREE.PerspectiveCamera(28,1,.1,60); c.position.set(0,.7,z); c.lookAt(0,0,0);
  const l=new THREE.DirectionalLight('#fff',1.85); l.position.set(-3,5,6); s.add(l,new THREE.AmbientLight('#fff',1.28));
  const p={r,s,c,vis:false,quadro:null,leve:matchMedia('(pointer: coarse)').matches};
  const ajusta=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;r.setPixelRatio(Math.min(devicePixelRatio,p.leve?1.5:2));r.setSize(w,h,false);c.aspect=w/h;c.updateProjectionMatrix();p.aoAjustar?.(w,h);if(p.quadro)p.quadro(0,0);r.render(s,c);};
  new ResizeObserver(ajusta).observe(canvas); p.ajusta=ajusta;
  let t0=0,rodando=false;
  const loop=t=>{ if(!p.vis||document.hidden){rodando=false;return;} const dt=Math.min(.05,(t-t0)/1000||0); t0=t; if(!calmo) tempo.value=Math.floor(t/210)%40; p.quadro?.(dt,t/1000); r.render(s,c); requestAnimationFrame(loop); };
  const liga=()=>{ if(p.vis&&!rodando&&!window.CERENA_FOTO){rodando=true;t0=performance.now();requestAnimationFrame(loop);} };
  new IntersectionObserver(e=>{p.vis=e[0].isIntersecting;liga();}).observe(canvas); document.addEventListener('visibilitychange',liga);
  return p;
}

/* ---------- girar com o mouse ou o dedo: segue o arraste, desliza ao soltar e volta sozinho depois de um tempo ---------- */
const VOLTA=Math.PI*2, limita=(v,a,b)=>Math.max(a,Math.min(b,v));
function giravel(teto=.95){ return { x:0,y:0,vx:0,vy:0,preso:false,parado:9, solto:1,
  arrasta(dx,dy,dt){ this.y+=dx; this.x=limita(this.x+dy,-teto,teto); const k=Math.max(dt,.008); this.vy=this.vy*.5+dx/k*.5; this.vx=this.vx*.5+dy/k*.5; this.parado=0; },
  pega(){ this.preso=true; this.vx=this.vy=0; this.parado=0; }, larga(quieto){ if(!this.preso)return; this.preso=false; if(quieto||calmo)this.vx=this.vy=0; this.vy=limita(this.vy,-9,9); this.vx=limita(this.vx,-5,5); },
  zera(){ this.x=this.y=this.vx=this.vy=0; this.preso=false; this.parado=9; },
  passo(dt){ if(this.preso){ this.solto+=(0-this.solto)*(1-Math.pow(.001,dt)); return; } this.parado+=dt; this.y+=this.vy*dt; this.x=limita(this.x+this.vx*dt,-teto,teto); const f=Math.pow(.09,dt); this.vy*=f; this.vx*=f;
    if(this.parado>2.6){ this.y-=Math.round(this.y/VOLTA)*VOLTA; const q=calmo?0:Math.pow(.16,dt); this.y*=q; this.x*=q; this.solto+=(1-this.solto)*(1-Math.pow(.2,dt)); } } }; }

/* ---------- topo: o porta polaroid que se pinta ---------- */
function topo(canvas,fotos){
  const p=palco(canvas,10.5), TW=1024, toque=matchMedia('(pointer: coarse)').matches;
  const L=2.72,A=3.36, forma=ondulado(L,A,14,.095); 
  const jan=new THREE.Path(retangulo(1.76,2.16,.05).getPoints(4)); forma.holes.push(jan);
  const mapa=textura(TW,Math.round(TW*(A+.31)/(L+.31)),()=>{}), TH=mapa.tela.height;
  const base=()=>{ const x=mapa.ctx; x.globalAlpha=1; x.fillStyle=COR.barro;x.fillRect(0,0,TW,TH); graos(x,TW,TH,2200); mapa.needsUpdate=true; }; base();
  const giro=Object.assign(new THREE.Group(),{base:{x:0,y:0}}), obj=new THREE.Group(); giro.add(obj); p.s.add(giro); obj.rotation.z=.045;
  const moldura=placa(forma,.2,{mapa,traco:.036}); obj.add(moldura);
  const fundo=placa(retangulo(2.25,2.8,.2),.04,{cor:'#dccbad',traco:.001}); fundo.position.z=-.08; obj.add(fundo);
  /* a foto, com a borda branca da polaroid */
  const PW=1.66,PH=2.04, tf=textura(600,Math.round(600*PH/PW),(x,w,h)=>{x.fillStyle='#fffdf7';x.fillRect(0,0,w,h);x.fillStyle=COR.creme;x.fillRect(38,38,w-76,w-76);});
  const borda=()=>{const x=tf.ctx;x.strokeStyle=COR.marrom;x.lineWidth=12;x.strokeRect(0,0,x.canvas.width,x.canvas.height);}; borda();
  const face=new THREE.Mesh(new THREE.PlaneGeometry(PW,PH),new THREE.MeshBasicMaterial({map:tf})); face.position.z=.15; obj.add(face);
  /* carrossel dentro da polaroid */
  const imgs=[], ESPERA=4.4, TROCA=.95; let vez=0, relogio=0, troca=null;
  const quadroFoto=k=>{ const x=tf.ctx,w=tf.tela.width,h=tf.tela.height,l=w-76,e=k===null?0:1-Math.pow(1-k,4), pr=(vez+1)%Math.max(1,imgs.length); x.fillStyle='#fffdf7';x.fillRect(0,0,w,h); x.save();x.beginPath();x.rect(38,38,l,l);x.clip();
    x.fillStyle=COR.creme;x.fillRect(38,38,l,l); if(imgs[vez])x.drawImage(imgs[vez],38-l*e,38,l,l); if(k!==null&&imgs[pr])x.drawImage(imgs[pr],38+l*(1-e),38,l,l); x.restore(); x.strokeStyle='rgba(71,50,33,.55)';x.lineWidth=3;x.strokeRect(38,38,l,l);
    if(imgs.length>1)imgs.forEach((_,i)=>{const on=(e>.5?pr:vez)===i;x.fillStyle=on?COR.marrom:'rgba(71,50,33,.25)';x.beginPath();x.ellipse(w/2+(i-(imgs.length-1)/2)*34,38+l+(h-38-l)/2,on?9:7,on?8.5:6.5,.3,0,7);x.fill();}); borda(); tf.needsUpdate=true; };
  const proxima=()=>{ if(imgs.length>1&&troca===null){ if(calmo){vez=(vez+1)%imgs.length;quadroFoto(null);p.pinta();} else troca=0; } };
  const passoFoto=dt=>{ if(imgs.length<2)return; if(troca!==null){ troca+=dt/TROCA; if(troca>=1){vez=(vez+1)%imgs.length;troca=null;relogio=0;quadroFoto(null);} else quadroFoto(troca); } else if(!calmo&&(relogio+=dt)>ESPERA) proxima(); };
  const carrega=fotos=>Promise.all(fotos.map(u=>new Promise(ok=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);im.src=u;}))).then(v=>{imgs.splice(0,imgs.length,...v.filter(Boolean));vez=0;troca=null;relogio=0;quadroFoto(null);p.pinta();}); carrega(fotos);

  const extras=[]; const poe=(o,x,y,z,e,rx,ry,rz)=>{o.position.set(x,y,z);o.scale.setScalar(e);o.rotation.set(rx,ry,rz);p.s.add(o);extras.push({o,e,x,y,ry,rx,f:extras.length*1.7,g:0,m:giravel()});return o;};
  poe(gode(),1.95,-1.4,.6,.5,.05,-.3,.05); poe(estrela(COR.terra,.75),-2.17,1.42,-.3,.74,.05,.25,0);
  const pin=pincel(COR.rosa,COR.azul); pin.scale.setScalar(.9); p.s.add(pin);

  const cx=moldura.caixa, uvDe=(x,y)=>[(x-cx.x)/cx.W,(y-cx.y)/cx.H];
  let cor=COR.rosa, ult=null, usou=false, pintando=false, tracos=0, armado=!toque; const alvo=new THREE.Vector3(1.5,.4,1.2), repouso=new THREE.Vector3(1.5,-.45,.5);
  const pincelada=(u,v)=>{ const x=mapa.ctx, X=u*TW, Y=(1-v)*TH, a=ult||{X,Y}, dx=X-a.X, dy=Y-a.Y, n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/5)); x.fillStyle=cor;
    for(let i=1;i<=n;i++){const px=a.X+dx*i/n,py=a.Y+dy*i/n; x.globalAlpha=1;x.beginPath();x.arc(px,py,26,0,7);x.fill(); x.globalAlpha=.7; for(let k=0;k<3;k++){const g=Math.random()*6.28;x.beginPath();x.arc(px+Math.cos(g)*27,py+Math.sin(g)*27,3,0,7);x.fill();}}
    x.globalAlpha=1; ult={X,Y}; mapa.needsUpdate=true; };
  const ray=new THREE.Raycaster(), m=new THREE.Vector2();
  let naFoto=false; const mira=e=>{const b=canvas.getBoundingClientRect();m.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(m,p.c);const h=ray.intersectObjects([moldura.corpo,face])[0];naFoto=!!h&&h.object===face;return h&&!naFoto?h:null;};
  const gp=giravel(.7); let px=0,py=0,girar=null, inicio=0, ultimo=0, ativo=0, avisou=false;
  canvas.addEventListener('touchstart',e=>{ if(armado&&mira(e.touches[0])) e.preventDefault(); },{passive:false});
  canvas.addEventListener('pointerdown',e=>{ const h=mira(e);
    if(h&&armado){ usou=true;pintando=true;ultimo=performance.now();ult=null;canvas.setPointerCapture(e.pointerId);alvo.copy(h.point);pincelada(h.uv.x,h.uv.y);canvas.dispatchEvent(new CustomEvent('pintou',{detail:++tracos})); }
    else { inicio=naFoto?e.clientX+e.clientY:0; const k=!h&&!naFoto&&extras.find(k=>ray.intersectObject(k.o,true).length); girar={m:k?k.m:gp,k,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),andou:0}; girar.m.pega(); if(e.pointerType==='mouse')canvas.setPointerCapture(e.pointerId); } });
  canvas.addEventListener('pointermove',e=>{ const b=canvas.getBoundingClientRect(); if(e.pointerType==='mouse'){px=(e.clientX-b.left)/b.width-.5;py=(e.clientY-b.top)/b.height-.5;}
    if(girar){ const a=performance.now(); girar.andou=Math.max(girar.andou,Math.hypot(e.clientX-girar.x0,e.clientY-girar.y0)); girar.m.arrasta((e.clientX-girar.x)*.0115,(e.clientY-girar.y)*.008,(a-girar.t)/1000); girar.x=e.clientX;girar.y=e.clientY;girar.t=a; canvas.style.cursor='grabbing'; return; }
    const h=mira(e); canvas.style.cursor=h?'none':naFoto?'pointer':'grab'; if(h){ if(usou||pintando)alvo.copy(h.point); if(pintando)pincelada(h.uv.x,h.uv.y); } else ult=null; });
  canvas.addEventListener('click',e=>{ mira(e); if(naFoto&&inicio&&Math.abs(e.clientX+e.clientY-inicio)<12)proxima(); inicio=0; });
  const solta=e=>{pintando=false;ult=null; if(girar){ girar.m.larga(performance.now()-girar.t>90); if(girar.k&&girar.andou<8&&e.type==='pointerup')girar.k.g=VOLTA; girar=null; canvas.style.cursor=''; } }; ['pointerup','pointercancel'].forEach(n=>canvas.addEventListener(n,solta)); canvas.addEventListener('pointerleave',()=>{if(!pintando)alvo.copy(repouso);});

  /* antes da primeira interacao, o pincel desenha sozinho uma onda pela moldura */
  let demo=0; const FIM=7.5, trilha=ondulado(L-.5,A-.54,14,.07).getPoints(1), cam=k=>{const v=trilha[Math.floor((k*1.005+.07)*trilha.length)%trilha.length];return [v.x,v.y];};
  const w=new THREE.Vector3(), passo=dt=>{ if(usou||demo>=FIM)return; demo=Math.min(FIM,demo+dt); const [x,y]=cam(demo/FIM); w.set(x,y,cx.z); alvo.copy(moldura.localToWorld(w)); pincelada(...uvDe(x,y)); if(demo>=FIM){alvo.copy(repouso);ult=null;} };
  const ux=new THREE.Vector3(0,1,0), q=new THREE.Quaternion(), dir=new THREE.Vector3(.72,.62,.62).normalize();
  let ent=calmo?9:0; const mola=(a,d)=>{const k=Math.max(0,Math.min(1,(ent-a)/d))-1;return Math.max(.001,1+2.2*k*k*k+1.2*k*k);};
  p.quadro=(dt,t)=>{ ent+=dt; passoFoto(dt);
    /* conta só o tempo em que a pessoa está mesmo pintando */
    if(usou&&!avisou){ const n=performance.now(); if(pintando)ultimo=n; if(ultimo&&n-ultimo<1200)ativo+=n-(p.antes||n); p.antes=n; if(ativo>=5000){avisou=true;canvas.dispatchEvent(new CustomEvent('inspirou'));} } giro.scale.setScalar(mola(.15,.9)); pin.scale.setScalar(.9*mola(.75,.6)); extras.forEach((k,i)=>k.o.scale.setScalar(k.e*mola(.4+i*.13,.8))); gp.passo(dt); const calma=calmo||pintando?0:1; giro.base.y+=((calma*Math.sin(t*.6)*.2*gp.solto+px*.35*gp.solto)-giro.base.y)*(dt?1-Math.pow(.02,dt):1); giro.base.x+=((.05+py*.2*gp.solto)-giro.base.x)*(dt?1-Math.pow(.02,dt):1); giro.rotation.set(giro.base.x+gp.x,giro.base.y+gp.y,0); giro.updateMatrixWorld(true);
    if(calmo&&!usou&&demo<FIM){while(demo<FIM)passo(.02);} else if(ent>1.1)passo(dt);
    pin.position.lerp(alvo,dt?1-Math.pow(1e-9,dt):1); q.setFromUnitVectors(ux,dir); pin.quaternion.copy(q);
    for(const k of extras){ k.o.position.y=k.y+(calmo?0:Math.sin(t*.8+k.f)*.07); const r=Math.min(k.g,dt*7); k.g-=r; k.giro=(k.giro||0)+r; k.m.passo(dt); k.o.rotation.y=k.ry+k.giro+k.m.y+px*.5*k.m.solto+(calmo?0:Math.sin(t*.5+k.f)*.14*k.m.solto); k.o.rotation.x=k.rx+k.m.x+py*.25*k.m.solto; } };
  p.aoAjustar=(lw,h)=>{ const a=lw/h; p.c.position.z=a<1.2?10.2*1.2/a:10.2; };
  p.pinta=()=>p.r.render(p.s,p.c); p.ajusta();
  return { fotos:carrega, cor(c){cor=c;armado=true;pin.ponta.color.set(c);}, desarma(){if(toque)armado=false;}, limpa(){usou=true;ult=null;base();},
    foto(seg=8,so=false){extras.forEach(k=>k.o.visible=!so);for(let i=0;i<seg*60;i++)p.quadro(1/60,i/60);p.pinta();} };
}

/* ---------- lista "o que a gente faz" ---------- */
function vitrine(canvas){
  const p=palco(canvas,10), mao=giravel(1.05); const itens={}; let atual=null;
  const monta=k=>{const o=OBJ[k]();o.scale.setScalar(.001);o.e=0;p.s.add(o);itens[k]=o;return o;};
  const mostra=(k,ida=true)=>{ if(k===atual||!OBJ[k])return; atual=k; if(!itens[k])monta(k); itens[k].giro=ida?-2.6:2.6; mao.zera(); mao.solto=1; arr=null; if(!p.vis){p.quadro(1,0);p.r.render(p.s,p.c);} };
  let arr=null; canvas.addEventListener('pointerdown',e=>{ if(e.button||arr)return; arr={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()}; mao.pega(); if(e.pointerType==='mouse')canvas.setPointerCapture(e.pointerId); canvas.style.cursor='grabbing'; });
  canvas.addEventListener('pointermove',e=>{ if(!arr||e.pointerId!==arr.id)return; const a=performance.now(); mao.arrasta((e.clientX-arr.x)*.0105,(e.clientY-arr.y)*.008,(a-arr.t)/1000); if(Math.abs(mao.y)>.35)canvas.dispatchEvent(new CustomEvent('girou')); arr.x=e.clientX;arr.y=e.clientY;arr.t=a; });
  const fim=e=>{ if(!arr||e.pointerId!==arr.id)return; mao.larga(performance.now()-arr.t>90); arr=null; canvas.style.cursor=''; }; ['pointerup','pointercancel'].forEach(n=>canvas.addEventListener(n,fim));
  p.quadro=(dt,t)=>{ mao.passo(dt); for(const k in itens){const o=itens[k],al=k===atual?1:0;o.e+=(al-o.e)*(calmo?1:1-Math.pow(k===atual?.004:.00005,dt));o.visible=o.e>.02;o.scale.setScalar(Math.max(.001,o.e));o.giro=(o.giro||0)*Math.pow(.03,dt);const m=k===atual?mao:null; o.rotation.set(.28+(m?m.x:0),(calmo?-.45:Math.sin(t*.5)*.55*(m?m.solto:1)-.2)+(calmo?0:o.giro)+(m?m.y:0),0);o.position.y=calmo?0:Math.sin(t*.9)*.06;} };
  p.aoAjustar=(w,h)=>{ p.c.position.z=w/h<1?10/(w/h):10; };
  /* monta e desenha uma vez cada peça antes de a pessoa chegar na seção: sem isso, a rolagem engasga a cada assunto novo */
  const prepara=chaves=>{ const fila=[...chaves], pausa=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:700}):f=>setTimeout(f,60);
    const vez=()=>{const k=fila.shift();if(!k)return;const o=itens[k]||monta(k);if(k!==atual){const e=o.visible;o.visible=true;p.r.compile(p.s,p.c);p.r.render(p.s,p.c);o.visible=e;}pausa(vez);}; pausa(vez); };
  return {mostra, prepara, foto(k){mostra(k);for(const j in itens)itens[j].visible=false;const o=itens[k];o.visible=true;o.e=1;o.scale.setScalar(1);o.rotation.set(.28,-.45,0);p.r.render(p.s,p.c);}};
}
window.CerenaCena={topo,vitrine,COR};
