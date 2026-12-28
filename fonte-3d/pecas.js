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
export function bandeja(){ const g=new THREE.Group(); const t=textura(1024,1024,(x,w,h)=>{x.fillStyle=COR.barro;x.fillRect(0,0,w,h);x.fillStyle=COR.rosa;x.fillRect(0,h*.44,w,h*.56);graos(x,w,h,1500);});
  const geo=torno([[0,-.16],[.85,-.16],[1.2,.02],[1.42,.3],[1.36,.35],[1.16,.12],[.85,0],[0,0]],90,144), p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i),r=Math.hypot(X,Z),a=Math.atan2(Z,X),k=Math.max(0,(r-.75)/.65),f=1+.075*k*Math.cos(a*9);p.setXYZ(i,X*f,p.getY(i)+.02*k*Math.cos(a*9),Z*f);} geo.computeVertexNormals(); g.add(peca(geo,{mapa:t,traco:.028}));
  /* brincos de argola e de bolinha */
  [[-.42,.16,.12,.2],[-.02,.16,.36,-.3]].forEach(([x,y,z,r])=>{const a=peca(new THREE.TorusGeometry(.17,.045,12,40,5.2),{cor:COR.ouro,traco:.018});a.position.set(x,y,z);a.rotation.set(-1.25,0,r);g.add(a);});
  [[.42,.1,.2],[.62,.1,-.12]].forEach(([x,y,z])=>{const b=peca(new THREE.SphereGeometry(.12,24,18),{cor:COR.azul,traco:.018});b.position.set(x,y,z);g.add(b);});
  const c=coracao(.15,.06,COR.rosa); c.position.set(.05,.1,-.42); c.rotation.set(-1.2,0,.3); g.add(c); return g; }

/* gode: ima de geladeira da Amanda */
export function gode(){ const g=new THREE.Group(), e=175, N=([x,y])=>V((x-408)/e,-(y-315)/e);
  const c=new THREE.SplineCurve([[365,128],[415,150],[429,205],[442,256],[482,283],[540,278],[590,310],[606,370],[580,440],[520,485],[440,502],[350,485],[270,430],[222,350],[212,280],[235,205],[290,150],[365,128]].map(N));
  const sh=new THREE.Shape(c.getPoints(150)), furo=new THREE.Path(); furo.absellipse(...N([387,307]).toArray(),.185,.225,0,Math.PI*2,true,-.2); sh.holes.push(furo);
  const t=textura(640,640,(x,w,h)=>{x.fillStyle=COR.barro;x.fillRect(0,0,w,h);graos(x,w,h,700);for(let i=0;i<60;i++){x.fillStyle=`rgba(71,50,33,${.35+R()*.4})`;x.beginPath();x.ellipse(R()*w,R()*h,1.5+R()*4,1.5+R()*3,R()*3,0,7);x.fill();}});
  g.add(placa(sh,.2,{mapa:t,traco:.03}));
  [[316,228,COR.vermelho],[300,331,COR.oliva],[356,417,COR.roxo],[451,441,COR.ouro],[528,381,COR.azul]].forEach(([x,y,cor])=>{const p=N([x,y]),b=peca(new THREE.SphereGeometry(.185,28,20),{cor,traco:.0001});b.scale.z=.42;b.position.set(p.x,p.y,.27);g.add(b);
    const l=new THREE.Mesh(new THREE.SphereGeometry(.034,10,8),new THREE.MeshBasicMaterial({color:'#fffdf7'}));l.position.set(p.x-.06,p.y+.065,.345);g.add(l);}); return g; }
/* dois potinhos de tinta */
export function pote(cor){ const g=new THREE.Group(); const t=textura(768,768,(x,w,h)=>{x.fillStyle=cor;x.fillRect(0,0,w,h);x.fillStyle=COR.barro;x.fillRect(0,h*.36,w,h*.36);x.fillStyle=COR.marrom;x.fillRect(0,h*.36,w,6);x.fillRect(0,h*.72,w,6);
    for(let i=0;i<4;i++){const cx=(i+.5)*w/4,cy=h*.545;x.fillStyle=cor;x.beginPath();for(let k=0;k<=40;k++){const a=k/40*6.283,r=52*(1+.16*Math.sin(a*3+.6)+.07*Math.sin(a*5));x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r*1.12);}x.fill();} graos(x,w,h,700);});
  g.add(peca(torno([[0,-.66],[.46,-.66],[.57,-.6],[.6,-.45],[.6,.28],[.56,.44],[.47,.53],[.46,.62],[.4,.66],[0,.66]],120,72),{mapa:t,traco:.026}));
  /* tampa canelada */
  const geo=torno([[0,.58],[.5,.58],[.52,.62],[.52,.98],[.49,1.04],[.4,1.06],[0,1.06]],70,216), p=geo.attributes.position; for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),r=Math.hypot(X,Z);if(r>.5&&Y>.66&&Y<.98){const f=1+.035*Math.cos(Math.atan2(Z,X)*30);p.setX(i,X*f);p.setZ(i,Z*f);}} geo.computeVertexNormals(); g.add(peca(geo,{cor:'#d3cdc1',traco:.026}));
  for(let i=0;i<30;i++){const a=(i+.5)/30*6.283,m=new THREE.Mesh(new THREE.BoxGeometry(.014,.27,.014),new THREE.MeshBasicMaterial({color:'#8d8375'}));m.position.set(Math.cos(a)*.512,.82,Math.sin(a)*.512);g.add(m);}
  return g; }
export function potinhos(){ const g=new THREE.Group(), a=pote(COR.vermelho), b=pote(COR.ouro); a.position.set(-.62,.02,-.15); a.rotation.set(0,.4,.05); b.position.set(.62,-.16,.22); b.rotation.set(0,-.5,-.05); g.add(a,b); return g; }

/* bisnagas de tinta: corpo redondo que achata ate a dobra do fundo */
export function bisnaga(cor){ const g=new THREE.Group();
  const t=textura(1024,768,(x,w,h)=>{x.fillStyle=COR.barro;x.fillRect(0,0,w,h);x.fillStyle=cor;x.beginPath();x.moveTo(0,h*.42);for(let i=0;i<=64;i++)x.lineTo(i/64*w,h*(.42+.028*Math.sin(i/64*Math.PI*2*8)));x.lineTo(w,h);x.lineTo(0,h);x.fill();
    for(let i=0;i<3;i++){const cx=i*.5*w,cy=h*.27;x.fillStyle=cor;x.beginPath();x.moveTo(cx,cy-74);x.bezierCurveTo(cx+18,cy-34,cx+50,cy-8,cx+48,cy+20);x.bezierCurveTo(cx+46,cy+66,cx-46,cy+66,cx-48,cy+20);x.bezierCurveTo(cx-50,cy-8,cx-18,cy-34,cx,cy-74);x.fill();x.strokeStyle='#fffdf7';x.lineWidth=8;x.lineCap='round';x.beginPath();x.arc(cx,cy+14,28,.5,1.5);x.stroke();}graos(x,w,h,900);});
  const geo=torno([[.5,-1.15],[.5,-.9],[.5,-.4],[.5,.2],[.5,.62],[.47,.74],[.36,.86],[.2,.93],[.17,.95]],90,72), p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const k=Math.max(0,Math.min(1,(.45-p.getY(i))/1.6)),e=k*k*(3-2*k);p.setX(i,p.getX(i)*(1+.3*e));p.setZ(i,p.getZ(i)*(1-.9*e));} geo.computeVertexNormals(); g.add(peca(geo,{mapa:t,traco:.026}));
  const dobra=placa(retangulo(1.36,.2,.04),.05,{cor:'#d3cdc1',traco:.024}); dobra.position.set(0,-1.2,-.03); g.add(dobra);
  g.add(peca(torno([[0,.92],[.23,.92],[.25,.96],[.21,1.3],[.18,1.34],[0,1.34]],50,36),{cor:COR.marrom===cor?COR.palha:cor,traco:.024}));
  for(let i=0;i<12;i++){const a=i/12*6.283,m=new THREE.Mesh(new THREE.BoxGeometry(.012,.24,.012),new THREE.MeshBasicMaterial({color:COR.marrom}));m.position.set(Math.cos(a)*.238,1.12,Math.sin(a)*.238);m.rotation.set(Math.sin(a)*-.12,0,Math.cos(a)*.12);g.add(m);}
  return g; }
export function bisnagas(){ const g=new THREE.Group(), a=bisnaga(COR.vermelho), b=bisnaga(COR.ouro); a.position.set(-.52,.1,-.25); a.rotation.set(0,Math.PI/2+.1,.24); b.position.set(.5,-.1,.3); b.rotation.set(0,Math.PI/2-.1,-.2); [a,b].forEach(o=>{const i=new THREE.Group();while(o.children.length)i.add(o.children[0]);i.rotation.y=-o.rotation.y;o.add(i);}); g.add(a,b); return g; }
/* esteca de madeira: uma ponta em espatula, outra em faca */
export function esteca(){ const g=new THREE.Group(), B=[[-.02,1.98],[.13,1.86],[.24,1.55],[.25,1.2],[.17,.86],[.11,.6],[.13,.2],[.15,-.2],[.12,-.6],[.13,-.85],[.2,-1.1],[.2,-1.45],[.08,-1.8],[-.12,-2.02],[-.17,-1.9],[-.14,-1.4],[-.13,-1.05],[-.11,-.6],[-.15,-.2],[-.13,.2],[-.11,.6],[-.17,.86],[-.25,1.2],[-.25,1.55],[-.15,1.86],[-.02,1.98]].map(a=>V(...a));
  const t=textura(256,1400,(x,w,h)=>{x.fillStyle='#d9a566';x.fillRect(0,0,w,h);for(let i=0;i<11;i++){x.strokeStyle=`rgba(71,50,33,${.16+R()*.24})`;x.lineWidth=2+R()*3;const a=R()*w,f=R()*6;x.beginPath();for(let y=0;y<=h;y+=20)x.lineTo(a+Math.sin(y/170+f)*12,y);x.stroke();}x.fillStyle=COR.rosa;x.fillRect(0,h*.4,w,h*.045);x.fillStyle=COR.barro;x.fillRect(0,h*.46,w,h*.02);x.fillStyle=COR.rosa;x.fillRect(0,h*.495,w,h*.045);graos(x,w,h,500);});
  const c=new THREE.SplineCurve(B); g.add(placa(new THREE.Shape(c.getPoints(200)),.09,{mapa:t,traco:.028})); return g; }

export const OBJ = {
  autorais(){ const g=new THREE.Group(); const c=imaCamera(), e=imaEnvelope(), l=imaLivro();
    c.position.set(.62,.95,.1); c.rotation.z=-.16; e.position.set(-.12,-.85,.15); e.rotation.z=.16; l.position.set(-1.05,.95,-.1); l.rotation.z=.2; l.scale.setScalar(.95);
    g.add(c,e,l); g.scale.setScalar(.98); const o=new THREE.Group(); o.add(g); return o; },
  encomendas(){ const g=bandeja(); g.scale.setScalar(1.12); g.rotation.x=.42; g.position.y=-.1; const o=new THREE.Group(); o.add(g); return o; },
  oficinas(){ const g=new THREE.Group();
    const t=textura(512,512,(x,w,h)=>{x.fillStyle=COR.barro;x.fillRect(0,0,w,h);x.fillStyle=COR.rosa;x.fillRect(0,0,w,h*.46);pontilhado(x,w,h*.5,h*.78,COR.rosa,1100);graos(x,w,h,900);});
    const p=peca(torno([[0,-.85],[.6,-.85],[.7,-.75],[.68,0],[.72,.7],[.64,.74],[.58,.6],[.58,-.6],[0,-.68]]),{mapa:t}); p.position.y=-.55; g.add(p);
    [[COR.azul,COR.rosa,.26,-.32,.12],[COR.rosa,COR.azul,-.3,.34,-.05],[COR.oliva,COR.palha,0,.04,-.3]].forEach(([c,pt,x,rz,z])=>{const b=pincel(pt,c);b.rotation.z=Math.PI+rz;b.scale.setScalar(.92);b.position.set(-Math.sin(rz)*2.45,1.85+Math.abs(x)*-.4,z*.6);g.add(b);});
    const s=pote(COR.vermelho); s.scale.setScalar(.4); s.position.set(1.0,-1.17,.6); s.rotation.set(0,-.3,0); g.add(s); return g; },
  clube(){ const g=new THREE.Group(); const c=[COR.azul,COR.palha,COR.rosa,COR.oliva];
    c.forEach((k,i)=>{const t=textura(512,512,(x,w,h)=>{x.fillStyle=k;x.fillRect(0,0,w,h);if(i%2===0)for(let j=0;j<10;j++){x.fillStyle=COR.barro;x.beginPath();x.arc((j+.5)*w/10,h*.4,13,0,7);x.fill();}graos(x,w,h,900);});
      const b=tigela(k,t); b.position.set(Math.sin(i*2.1)*.09,-.95+i*.5,0); b.rotation.z=Math.sin(i*1.7)*.06; b.scale.setScalar(1.28-i*.08); g.add(b);});
    const s=new THREE.Group(), b=pincel(COR.rosa,COR.azul); b.scale.setScalar(.95); b.rotation.z=Math.PI/2; b.position.x=1.42; s.add(b); s.position.set(0,1.1,.12); s.rotation.set(0,.3,-.05); g.add(s); g.children.forEach(k=>k.position.y-=.34); return g; },
  aulas(){ const g=new THREE.Group();
    const sh=new THREE.Shape(); const n=9; const pts=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;pts.push(V(Math.cos(a)*(1.45+.13*Math.sin(i*2.3)),Math.sin(a)*(1.05+.1*Math.cos(i*3.1))));}
    sh.setFromPoints(new THREE.SplineCurve([...pts,pts[0]]).getPoints(90));
    const placa=peca(new THREE.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:3}),{cor:COR.barro}); placa.rotation.x=-Math.PI/2; placa.position.y=-.6; g.add(placa);
    const s=pote(COR.azul); s.scale.setScalar(.4); s.position.set(-.75,-.06,.5); s.rotation.set(-.1,.3,.03); g.add(s);
    const rolo=peca(torno([[0,-1.5],[.12,-1.48],[.15,-1.3],[.1,-1.05],[.3,-1.02],[.34,-.9],[.34,.9],[.3,1.02],[.1,1.05],[.15,1.3],[.12,1.48],[0,1.5]],140,40),{cor:COR.palha}); rolo.rotation.set(0,.3,1.25); rolo.scale.setScalar(.92); rolo.position.set(.45,.02,-.35); g.add(rolo); const o=new THREE.Group(); o.add(g); g.scale.setScalar(1.08); g.rotation.x=.32; return o; }
};
