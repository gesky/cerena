import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const COR = { oliva:'#b9d17f', terra:'#573b28', vermelho:'#c9483f', ouro:'#ecb944', roxo:'#7d4560', verde:'#7f9a55', azul:'#63adb0', marrom:'#473221', musgo:'#bfe077', rosa:'#d37f9b', creme:'#e9decb', palha:'#eacb80', barro:'#fbf5ea' };
const V = (x,y)=>new THREE.Vector2(x,y);

/* luz chapada em 3 tons */
const grad = new THREE.DataTexture(new Uint8Array([188,188,188,255, 232,232,232,255, 255,255,255,255]),3,1);
grad.minFilter=grad.magFilter=THREE.NearestFilter; grad.needsUpdate=true;

/* contorno de nanquim: casca invertida com espessura irregular */
export const tempo = { value:0 };
const tinta = (w)=>new THREE.ShaderMaterial({ side:THREE.BackSide, uniforms:{w:{value:w},s:tempo,c:{value:new THREE.Color(COR.marrom)}},
 vertexShader:`uniform float w;uniform float s;
 float n(vec3 p){return sin(p.x*3.1+s*1.7)*sin(p.y*2.7-s*2.3+1.3)*sin(p.z*3.3+s*1.1+.7)+.5*sin(p.x*6.+p.y*5.+s*3.);}
 void main(){vec3 p=position;float k=n(p);p+=normal*w*(1.+.42*k);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`});
export function peca(geo,{cor=COR.barro,mapa=null,traco=.03,casca=null}={}){
  const g=new THREE.Group();
  const m=new THREE.Mesh(geo,new THREE.MeshToonMaterial({color:mapa?'#ffffff':cor,map:mapa,gradientMap:grad,side:THREE.DoubleSide}));
  let h=(casca||geo).clone(); h.deleteAttribute('uv'); h.deleteAttribute('normal'); h=mergeVertices(h,1e-3); h.computeVertexNormals();
  g.add(m,new THREE.Mesh(h,tinta(traco))); g.corpo=m; return g;
}
export function textura(w,h,fn){
  const c=document.createElement('canvas'); c.width=w;c.height=h; const x=c.getContext('2d'); fn(x,w,h); 
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=THREE.RepeatWrapping; t.anisotropy=8; t.tela=c; t.ctx=x; return t;
}
let sem=7; const R=()=>{sem=(sem*16807)%2147483647;return sem/2147483647;};
export function graos(x,w,h,n=2600,cor='71,50,33',a=.16){ for(let i=0;i<n;i++){x.fillStyle=`rgba(${cor},${R()*a})`;x.beginPath();x.arc(R()*w,R()*h,.6+R()*1.6,0,7);x.fill();} }
export function pontilhado(x,w,y0,y1,cor,n){ x.fillStyle=cor; for(let i=0;i<n;i++){const t=Math.pow(R(),2.1);x.beginPath();x.ellipse(R()*w,y0+(y1-y0)*t,1.5+R()*4,1.5+R()*3.4,R()*3,0,7);x.fill();} }
export function xadrez(x,w,y,cel,linhas,cor){ const n=Math.round(w/cel/2)*2, c=w/n; x.fillStyle=cor; for(let j=0;j<linhas;j++)for(let i=0;i<n;i++) if((i+j)%2){const o=()=>(R()-.5)*c*.16;x.beginPath();x.moveTo(i*c+o(),y+j*c+o());x.lineTo((i+1)*c+o(),y+j*c+o());x.lineTo((i+1)*c+o(),y+(j+1)*c+o());x.lineTo(i*c+o(),y+(j+1)*c+o());x.fill();} }
/* estrela rabiscada da Cerena: pontos tirados do desenho original */
const RABISCO=[[235,35],[178,163],[298,170],[188,205],[198,310],[149,225],[68,317],[118,213],[15,206],[113,180],[83,78],[142,163]];
function estrelaPts(r=1){ return RABISCO.map(([x,y])=>[(x-155)/148*r,-(y-178)/148*r]); }
export function estrelinha(x,cx,cy,r,cor,cheia=false,lw=6){ x.save();x.translate(cx,cy);x.beginPath();estrelaPts(r).forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.lineJoin='round';if(cheia){x.fillStyle=cor;x.fill();}else{x.strokeStyle=cor;x.lineWidth=lw;x.stroke();}x.restore(); }

/* torno: curva suave, amostrada por comprimento para a pintura nao distorcer */
export function torno(pts,n=110,seg=88){ const c=new THREE.SplineCurve(pts.map(p=>V(...p))); return new THREE.LatheGeometry(c.getSpacedPoints(n).map(p=>V(Math.max(0,p.x),p.y)),seg); }
function alca(pts,r=.11){ return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),40,r,12,false); }

export const PERFIL_VASO=[[0,-1.5],[.5,-1.5],[.78,-1.42],[1.08,-.95],[1.24,-.3],[1.12,.35],[.72,.86],[.52,1.15],[.56,1.4],[.74,1.58],[.66,1.6],[.46,1.38],[.42,1.1],[.6,.8],[.9,.3]];
export function xicara(mapa){ const g=new THREE.Group();
  g.add(peca(torno([[0,-.72],[.55,-.72],[.74,-.6],[.8,0],[.82,.7],[.75,.74],[.7,.66],[.68,0],[.6,-.5],[0,-.56]]),{mapa,traco:.028}));
  const a=peca(alca([[.7,.42,0],[1.12,.5,0],[1.34,.12,0],[1.14,-.3,0],[.7,-.36,0]],.1),{cor:COR.rosa,traco:.028}); g.add(a); return g; }
export function tigela(cor,mapa){ return peca(torno([[0,-.36],[.38,-.36],[.46,-.28],[.86,.02],[1.05,.42],[.98,.46],[.78,.12],[.4,-.16],[0,-.2]],80),{cor,mapa,traco:.028}); }
export function estrela(cor=COR.terra,r=.75,g=.034){ const P=estrelaPts(r), n=P.length, pts=[];
  P.forEach((a,i)=>{const b=P[(i+1)%n]; [.025,.06,.2,.35,.5,.65,.8,.94,.975].forEach(t=>pts.push(new THREE.Vector3(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,0)));});
  const e=new THREE.Group(), R0=g*r/.75; e.add(peca(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true,'centripetal'),720,R0,14,true),{cor,traco:.006}));
  P.forEach(([x,y])=>{const b=peca(new THREE.SphereGeometry(R0*1.12,16,12),{cor,traco:.006}); b.position.set(x*.985,y*.985,0); e.add(b);}); return e; }
export function pincel(corPonta=COR.rosa,corCabo=COR.azul){ const g=new THREE.Group();
  const cabo=peca(torno([[0,.62],[.075,.64],[.1,1.1],[.085,1.9],[.04,2.9],[0,2.94]],50,18),{cor:corCabo,traco:.022});
  const vir=peca(torno([[0,.3],[.085,.3],[.1,.45],[.085,.68],[0,.7]],20,18),{cor:COR.palha,traco:.022});
  const pon=peca(torno([[0,0],[.05,.07],[.115,.2],[.09,.34],[0,.36]],30,18),{cor:corPonta,traco:.02});
  g.add(cabo,vir,pon); g.ponta=pon.corpo.material; return g; }

/* ---------- placas: tudo que e chapado (imas, porta polaroid) ---------- */
const bordas={bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:4};
export function retangulo(w,h,r){ const s=new THREE.Shape(),x=-w/2,y=-h/2; s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y); return s; }
/* contorno ondulado do porta polaroid: retangulo macio + onda ao longo do perimetro */
export function ondulado(w,h,ondas=14,amp=.1){ const base=retangulo(w,h,.42).getSpacedPoints(420), n=base.length-1, out=[]; for(let i=0;i<n;i++){const a=base[(i-3+n)%n],b=base[(i+3)%n],tx=b.x-a.x,ty=b.y-a.y,l=Math.hypot(tx,ty)||1,d=amp*Math.cos(i/n*Math.PI*2*ondas); out.push(V(base[i].x+ty/l*d,base[i].y-tx/l*d));} return new THREE.Shape(out); }
export function uvPlano(geo){ geo.computeBoundingBox(); const b=geo.boundingBox,p=geo.attributes.position,u=geo.attributes.uv,W=b.max.x-b.min.x,H=b.max.y-b.min.y; for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)-b.min.x)/W,(p.getY(i)-b.min.y)/H); geo.caixa={x:b.min.x,y:b.min.y,W,H,z:b.max.z}; return geo; }
export function placa(shape,d,op={}){ const g=uvPlano(new THREE.ExtrudeGeometry(shape,{depth:d,curveSegments:20,...bordas})); const m=peca(g,op); m.caixa=g.caixa; return m; }
const flor=(x,cx,cy,r,cor)=>{x.fillStyle=cor;for(let i=0;i<5;i++){const a=i/5*6.283+.3;x.beginPath();x.arc(cx+Math.cos(a)*r*.62,cy+Math.sin(a)*r*.62,r*.5,0,7);x.fill();}x.fillStyle=COR.palha;x.beginPath();x.arc(cx,cy,r*.34,0,7);x.fill();};
const folha=(x,cx,cy,r,a,cor)=>{x.save();x.translate(cx,cy);x.rotate(a);x.fillStyle=cor;x.beginPath();x.ellipse(r,0,r,r*.42,0,0,7);x.fill();x.restore();};
function coracao(r,d,cor){ const s=new THREE.Shape(); s.moveTo(0,-r);s.bezierCurveTo(-r*1.5,-r*.1,-r*1.05,r*1.05,0,r*.42);s.bezierCurveTo(r*1.05,r*1.05,r*1.5,-r*.1,0,-r); return placa(s,d,{cor,traco:.024}); }
export function imaCamera(){ const g=new THREE.Group(), s=new THREE.Shape([[-.98,-.62],[.98,-.62],[.98,.5],[.42,.5],[.36,.7],[-.2,.7],[-.26,.5],[-.98,.5]].map(p=>V(...p)));
  const t=textura(768,512,(x,w,h)=>{x.fillStyle=COR.barro;x.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<17;i++){x.fillStyle=COR.verde;x.beginPath();x.arc(i*48+(j%2)*24+6,22+j*42,8,0,7);x.fill();}x.fillStyle=COR.oliva;x.fillRect(0,h*.36,w,h);x.strokeStyle=COR.barro;x.lineWidth=7;for(let i=0;i<14;i++){x.beginPath();x.moveTo(i*60+20,h*.4);x.lineTo(i*60+14+R()*10,h*.96);x.stroke();}graos(x,w,h,900);});
  g.add(placa(s,.2,{mapa:t,traco:.028}));
  const disco=(r,h,cor,z)=>{const m=peca(new THREE.CylinderGeometry(r,r*1.04,h,40),{cor,traco:.024});m.rotation.x=Math.PI/2;m.position.set(0,-.12,z);g.add(m);}; disco(.44,.2,COR.barro,.34);disco(.32,.1,COR.azul,.46);disco(.11,.06,COR.barro,.53);
  const b=peca(new THREE.CylinderGeometry(.1,.1,.14,20),{cor:COR.rosa,traco:.022});b.position.set(-.66,.62,.1);g.add(b); return g; }
export function imaEnvelope(){ const g=new THREE.Group(); const t=textura(768,512,(x,w,h)=>{x.fillStyle=COR.barro;x.fillRect(0,0,w,h);graos(x,w,h,900,'71,50,33',.6);x.strokeStyle=COR.marrom;x.lineWidth=9;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(34,h-34);x.lineTo(w*.4,h*.5);x.moveTo(w-34,h-34);x.lineTo(w*.6,h*.5);x.stroke();x.beginPath();x.moveTo(26,34);x.quadraticCurveTo(w*.3,h*.42,w*.5,h*.62);x.quadraticCurveTo(w*.7,h*.42,w-26,34);x.stroke();});
  g.add(placa(retangulo(1.95,1.25,.12),.16,{mapa:t,traco:.028})); const c=coracao(.2,.08,COR.rosa); c.position.set(0,-.12,.28); g.add(c); return g; }
export function imaLivro(){ const t=textura(512,680,(x,w,h)=>{x.fillStyle=COR.azul;x.fillRect(0,0,w,h);x.fillStyle='rgba(71,50,33,.85)';x.fillRect(w*.14,0,7,h);[[.52,.3,40],[.72,.4,30],[.45,.47,28],[.74,.8,34],[.56,.86,24]].forEach(([a,b,r],i)=>{folha(x,a*w,b*h,r,.6+i,COR.oliva);folha(x,a*w,b*h,r,3.4+i,COR.oliva);flor(x,a*w,b*h,r,i%2?COR.barro:COR.rosa);});graos(x,w,h,900);});
  return placa(retangulo(1.05,1.42,.07),.2,{mapa:t,traco:.028}); }
/* bandejinha de joias da Amanda: retangulo macio, rosa, com a borda pintada de dourado */
export function bandeja(){ const g=new THREE.Group(), W=1.62, D=.78, CR=.44, N=168, ROSA='#f3c6c4', LADO='#f4d0da', OURO='#cfab45';
  /* perfil de fora para dentro: [recuo a partir da borda, altura] */
  const pf=[[.78,-.2],[.2,-.2],[.12,-.19],[.06,-.14],[.015,-.02],[0,.13],[.003,.185],[.014,.208],[.035,.215],[.056,.208],[.068,.185],[.074,.13],[.095,.02],[.14,-.045],[.205,-.075],[.3,-.08],[.52,-.08],[.78,-.08]];
  /* ponto k do contorno, com recuo d, sempre pelo mesmo angulo para as faixas nao torcerem */
  const per=(k,d)=>{const w=W-d,h=D-d,r=Math.max(.001,Math.min(CR,h)-Math.min(d*.55,CR*.6)),R2=Math.min(r,h,w),q=Math.PI*R2/2,L=[2*(h-R2),q,2*(w-R2),q,2*(h-R2),q,2*(w-R2),q],W0=Math.min(CR,D),B=[2*(D-W0),Math.PI*W0/2,2*(W-W0),Math.PI*W0/2]; const tot=2*B.reduce((a,b)=>a+b,0); let u=(k/N%1)*tot,m=0; while(m<7&&u>B[m%4]){u-=B[m%4];m++;} const f=B[m%4]?u/B[m%4]:0, t=f*L[m];
    const a=f*Math.PI/2, c=[[w,-(h-R2)+t],null,[w-R2-t,h],null,[-w,h-R2-t],null,[-(w-R2)+t,-h],null][m]; if(c)return c; const [cx,cy,a0]={1:[w-R2,h-R2,0],3:[-(w-R2),h-R2,Math.PI/2],5:[-(w-R2),-(h-R2),Math.PI],7:[w-R2,-(h-R2),Math.PI*1.5]}[m]; return [cx+R2*Math.cos(a0+a),cy+R2*Math.sin(a0+a)]; };
  const M=pf.length, pos=[],uv=[],ix=[]; pf.forEach(([d,y],l)=>{for(let k=0;k<=N;k++){const [x,z]=per(k,d);pos.push(x,y+(y>0?.008*Math.sin(k/N*37)+.006*Math.sin(k/N*81):0),z);uv.push(k/N*4,l/(M-1));}});
  for(let l=0;l<M-1;l++)for(let k=0;k<N;k++){const a=l*(N+1)+k,b=a+N+1;ix.push(a,b,a+1,b,b+1,a+1);}
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  const faixa=(l)=>1-l/(M-1), t=textura(512,1024,(x,w,h)=>{const f=(a,b,c)=>{x.fillStyle=c;x.fillRect(0,faixa(b)*h,w,(b-a)/(M-1)*h);}; f(0,5.6,LADO);f(5.6,10.5,OURO);f(10.5,13.5,'#e9b0b4');f(13.5,M-1,ROSA);
    /* pinceladas do dourado e do rosa */
    for(let i=0;i<70;i++){x.strokeStyle=i%2?'rgba(255,240,180,.55)':'rgba(96,66,20,.4)';x.lineWidth=2+R()*3;const y=(faixa(10.3)+R()*(faixa(5.9)-faixa(10.3)))*h,a=R()*w;x.beginPath();x.moveTo(a,y);x.lineTo(a+30+R()*90,y+R()*6-3);x.stroke();}
    graos(x,w,faixa(13.5)*h,260); });
  const casca=geo.clone(); casca.setIndex(ix.slice(0,(M-2)*N*6)); /* sem o meio, onde os aneis se fecham */
  g.add(peca(geo,{mapa:t,traco:.026,casca}));
  /* riscos do pincel no fundo e o brilho do verniz */
  const chao=(pts,cor,op)=>{const s=new THREE.Shape(pts.map(p=>V(...p))),m=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshBasicMaterial({color:cor,transparent:true,opacity:op}));m.rotation.x=-Math.PI/2;m.position.y=-.072;g.add(m);};
  [[-1.02,.22,.62],[-.5,-.24,.8],[.1,.3,.55],[-.95,-.02,.4]].forEach(([x,y,l])=>chao([[x,y],[x+l*.5,y+.014],[x+l,y+.004],[x+l*.5,y-.012]],'#d79aa2',.75));
  [[-1.12,.4,.5],[-.52,.415,.13]].forEach(([x,y,l])=>chao([[x,y],[x+.02,y+.026],[x+l,y+.026],[x+l+.02,y]],'#fffdf7',.9));
  /* joias: argolas, brincos de bolinha e um anel */
  [[.5,.03,.2,.2],[.86,.03,-.08,-.35]].forEach(([x,y,z,r])=>{const a=peca(new THREE.TorusGeometry(.17,.042,12,40,5.2),{cor:COR.ouro,traco:.016});a.position.set(x,y,z);a.rotation.set(-1.25,0,r);g.add(a);});
  [[.3,.02,-.22],[.52,.02,-.3]].forEach(([x,y,z])=>{const b=peca(new THREE.SphereGeometry(.095,24,18),{cor:COR.azul,traco:.016});b.position.set(x,y,z);g.add(b);});
  return g; }

/* bloco de ceramica fria: macio e liso, com poucas dobras */
export function massa(){ const g=new THREE.Group(), H=[1.4,.44,.86], r=.3;
  const b=new THREE.BoxGeometry(2,2,2,72,30,48), p=b.attributes.position, uv=b.attributes.uv, n0=b.attributes.normal, onda=(x,y,z)=>Math.sin(x*1.6+z*1.1)*.6+Math.sin(z*2.3-x*.9+y)*.4;
  for(let i=0;i<p.count;i++){const nx=n0.getX(i),ny=n0.getY(i), q=[p.getX(i)*H[0],p.getY(i)*H[1],p.getZ(i)*H[2]], c=q.map((v,a)=>limite(v,H[a]-r)), d=q.map((v,a)=>v-c[a]), l=Math.hypot(...d)||1, n=d.map(v=>v/l), e=c.map((v,a)=>v+n[a]*r), k=.032*onda(...q);
    p.setXYZ(i,e[0]+n[0]*k,e[1]+n[1]*k,e[2]+n[2]*k); const u=uv.getX(i),v=uv.getY(i); if(ny>.5)uv.setXY(i,u,.42+v*.58); else uv.setXY(i,nx?u*.5+(nx>0?.5:0):u,v*.4); }
  const liso=mergeVertices((()=>{const c=b.clone();c.deleteAttribute('uv');c.deleteAttribute('normal');return c;})(),1e-3); liso.computeVertexNormals(); const mapa=new Map(), ch=(x,y,z)=>`${Math.round(x*500)},${Math.round(y*500)},${Math.round(z*500)}`, lp=liso.attributes.position, ln=liso.attributes.normal; for(let i=0;i<lp.count;i++)mapa.set(ch(lp.getX(i),lp.getY(i),lp.getZ(i)),i); for(let i=0;i<p.count;i++){const k=mapa.get(ch(p.getX(i),p.getY(i),p.getZ(i)));if(k!==undefined)n0.setXYZ(i,ln.getX(k),ln.getY(k),ln.getZ(k));}
  const t=textura(1400,1200,(x,w,h)=>{x.fillStyle='#fdfaf4';x.fillRect(0,0,w,h);const lado=x.createLinearGradient(0,h*.625,0,h*.69);lado.addColorStop(0,'#fdfaf4');lado.addColorStop(1,'#e9e0d2');x.fillStyle=lado;x.fillRect(0,h*.6,w,h*.4);
    /* dobras: poucas curvas de nanquim que afinam nas pontas */
    const dobra=(a,b,c,g)=>{x.fillStyle='rgba(71,50,33,.8)';x.beginPath();x.moveTo(a[0]*w,a[1]*h);x.quadraticCurveTo(b[0]*w,b[1]*h-g,c[0]*w,c[1]*h);x.quadraticCurveTo(b[0]*w,b[1]*h+g,a[0]*w,a[1]*h);x.fill();};
    dobra([.13,.42],[.2,.475],[.3,.468],9); dobra([.2,.505],[.24,.52],[.29,.517],6); dobra([.74,.5],[.83,.485],[.88,.43],9);
    dobra([.3,.86],[.4,.9],[.52,.875],10); dobra([.4,.925],[.45,.94],[.51,.932],6); dobra([.76,.78],[.82,.81],[.9,.795],9); graos(x,w,h,260); });
  g.add(peca(b,{mapa:t,traco:.032})); return g; }
const limite=(v,m)=>Math.max(-m,Math.min(m,v));

/* gode: ima de geladeira da Amanda */
export function gode(){ const g=new THREE.Group(), e=175, N=([x,y])=>V((x-408)/e,-(y-315)/e);
  const c=new THREE.CatmullRomCurve3([[365,128],[415,150],[429,205],[442,256],[482,283],[540,278],[590,310],[606,370],[580,440],[520,485],[440,502],[350,485],[270,430],[222,350],[212,280],[235,205],[290,150]].map(a=>{const v=N(a);return new THREE.Vector3(v.x,v.y,0);}),true,'catmullrom');
  const sh=new THREE.Shape(c.getPoints(170).map(v=>V(v.x,v.y))), furo=new THREE.Path(); furo.absellipse(...N([387,307]).toArray(),.185,.225,0,Math.PI*2,true,-.2); sh.holes.push(furo);
  const t=textura(64,64,(x,w,h)=>{x.fillStyle=COR.barro;x.fillRect(0,0,w,h);});
  g.add(placa(sh,.2,{mapa:t,traco:.03}));
  [[316,228,COR.vermelho],[300,331,COR.oliva],[356,417,COR.roxo],[451,441,COR.ouro],[528,381,COR.azul]].forEach(([x,y,cor])=>{const p=N([x,y]),b=peca(new THREE.SphereGeometry(.185,28,20),{cor,traco:.0001});b.scale.z=.42;b.position.set(p.x,p.y,.27);g.add(b);
    const l=new THREE.Mesh(new THREE.SphereGeometry(.034,10,8),new THREE.MeshBasicMaterial({color:'#fffdf7'}));l.position.set(p.x-.06,p.y+.065,.345);g.add(l);}); return g; }
/* potinho de tinta: vidro cheio de cor, sem etiqueta */
export function pote(cor){ const g=new THREE.Group(); const t=textura(768,768,(x,w,h)=>{x.fillStyle=cor;x.fillRect(0,0,w,h);x.lineCap='round';x.strokeStyle='rgba(255,253,247,.75)';
    for(let i=0;i<4;i++){const X=(i+.32)*w/4;x.lineWidth=15;x.beginPath();x.moveTo(X,h*.42);x.lineTo(X,h*.62);x.moveTo(X,h*.69);x.lineTo(X,h*.7);x.stroke();} graos(x,w,h,420);});
  g.add(peca(torno([[0,-.66],[.46,-.66],[.57,-.6],[.6,-.45],[.6,.28],[.56,.44],[.47,.53],[.46,.62],[.4,.66],[0,.66]],120,72),{mapa:t,traco:.026}));
  /* tampa canelada */
  const geo=torno([[0,.58],[.5,.58],[.52,.62],[.52,.98],[.49,1.04],[.4,1.06],[0,1.06]],70,216), p=geo.attributes.position; for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),r=Math.hypot(X,Z);if(r>.5&&Y>.66&&Y<.98){const f=1+.035*Math.cos(Math.atan2(Z,X)*30);p.setX(i,X*f);p.setZ(i,Z*f);}} geo.computeVertexNormals(); g.add(peca(geo,{cor:'#d3cdc1',traco:.026}));
  for(let i=0;i<30;i++){const a=(i+.5)/30*6.283,m=new THREE.Mesh(new THREE.BoxGeometry(.014,.27,.014),new THREE.MeshBasicMaterial({color:'#8d8375'}));m.position.set(Math.cos(a)*.512,.82,Math.sin(a)*.512);g.add(m);}
  return g; }

/* esteca de madeira: uma ponta em espatula, outra em faca */
export function esteca(){ const g=new THREE.Group(), B=[[-.02,1.98],[.13,1.86],[.24,1.55],[.25,1.2],[.17,.86],[.11,.6],[.13,.2],[.15,-.2],[.12,-.6],[.13,-.85],[.2,-1.1],[.2,-1.45],[.08,-1.8],[-.12,-2.02],[-.17,-1.9],[-.14,-1.4],[-.13,-1.05],[-.11,-.6],[-.15,-.2],[-.13,.2],[-.11,.6],[-.17,.86],[-.25,1.2],[-.25,1.55],[-.15,1.86],[-.02,1.98]].map(a=>V(...a));
  const t=textura(256,1400,(x,w,h)=>{x.fillStyle='#d9a566';x.fillRect(0,0,w,h);for(let i=0;i<11;i++){x.strokeStyle=`rgba(71,50,33,${.16+R()*.24})`;x.lineWidth=2+R()*3;const a=R()*w,f=R()*6;x.beginPath();for(let y=0;y<=h;y+=20)x.lineTo(a+Math.sin(y/170+f)*12,y);x.stroke();}graos(x,w,h,500);});
  const c=new THREE.SplineCurve(B); g.add(placa(new THREE.Shape(c.getPoints(200)),.09,{mapa:t,traco:.028})); return g; }

export const OBJ = {
  autorais(){ const g=new THREE.Group(); const c=imaCamera(), e=imaEnvelope(), l=imaLivro();
    c.position.set(.62,.95,.1); c.rotation.z=-.16; e.position.set(-.12,-.85,.15); e.rotation.z=.16; l.position.set(-1.05,.95,-.1); l.rotation.z=.2; l.scale.setScalar(.95);
    g.add(c,e,l); g.scale.setScalar(.98); const o=new THREE.Group(); o.add(g); return o; },
  encomendas(){ const g=bandeja(); g.scale.setScalar(1.12); g.rotation.set(.78,.4,0,'XYZ'); g.position.y=.05; const o=new THREE.Group(); o.add(g); return o; },
  oficinas(){ const g=new THREE.Group();
    const p=peca(torno([[0,-.85],[.6,-.85],[.7,-.75],[.68,0],[.72,.7],[.64,.74],[.58,.6],[.58,-.6],[0,-.68]]),{cor:COR.barro}); p.position.y=-.55; g.add(p);
    [[COR.azul,COR.rosa,.26,-.32,.12],[COR.rosa,COR.azul,-.3,.34,-.05],[COR.oliva,COR.palha,0,.04,-.3]].forEach(([c,pt,x,rz,z])=>{const b=pincel(pt,c);b.rotation.z=Math.PI+rz;b.scale.setScalar(.92);b.position.set(-Math.sin(rz)*2.45,1.85+Math.abs(x)*-.4,z*.6);g.add(b);});
    [[COR.vermelho,.86,.52,-.3],[COR.ouro,1.38,.3,.2],['#2f6d9c',1.9,.5,-.15]].forEach(([c,x,z,r])=>{const s=pote(c);s.scale.setScalar(.4);s.position.set(x,-1.17,z);s.rotation.set(0,r,0);g.add(s);});
    g.children.forEach(k=>k.position.x-=.58); const o=new THREE.Group(); o.add(g); return o; },
  clube(){ const g=new THREE.Group(), a=gode(); a.scale.setScalar(1.12); a.position.set(-.18,-.12,0); g.add(a);
    const b=pincel(COR.rosa,COR.azul), s=new THREE.Group(); b.scale.setScalar(.7); s.add(b); s.position.set(.42,.02,.42); s.rotation.set(0,0,-.5); g.add(s);
    const o=new THREE.Group(); g.rotation.set(-.3,.25,0); o.add(g); return o; },
  aulas(){ const g=new THREE.Group();
    const m=massa(); m.position.set(-.1,-.35,-.1); m.rotation.y=.12; g.add(m);
    /* esteca deitada na frente da massa */
    const s=esteca(); s.scale.setScalar(.44); s.position.set(-.62,-.74,1.3); s.rotation.set(-1.3,0,1.3); g.add(s);
    const rolo=peca(torno([[0,-1.5],[.12,-1.48],[.15,-1.3],[.1,-1.05],[.3,-1.02],[.34,-.9],[.34,.9],[.3,1.02],[.1,1.05],[.15,1.3],[.12,1.48],[0,1.5]],140,40),{cor:COR.palha}); rolo.scale.setScalar(.8); rolo.rotation.set(0,.32,Math.PI/2-.04); rolo.position.set(.28,.36,-.42); g.add(rolo);
    const o=new THREE.Group(); o.add(g); g.scale.setScalar(1.02); g.rotation.x=.3; return o; }
};
