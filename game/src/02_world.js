'use strict';
/* ================= WORLD: terrain, collision, roads, water, sky, trees ================= */
const MAP={W:0,H:0,s:6,x0:0,z0:0,h:null,t:null};
const WATER_Y=0;
const W={scene:null,roads:[],nodes:[],grid:new Map(),plats:new Map(),houses:[],labels:[],time:17.6,sun:null};
const CELL=24,key=(a,b)=>a*4096+b;
function initMap(){
  const M=MAPDATA;MAP.W=M.W;MAP.H=M.H;MAP.s=M.step;MAP.x0=M.x0;MAP.z0=M.z0;MAP.pads=M.pads;
  const u=b64(M.h),q=new Uint16Array(u.buffer);MAP.h=new Float32Array(q.length);for(let i=0;i<q.length;i++)MAP.h[i]=q[i]/1000-20;
  MAP.t=b64(M.t);MAP.x1=MAP.x0+(MAP.W-1)*MAP.s;MAP.z1=MAP.z0+(MAP.H-1)*MAP.s;
  // lots added after the map was baked: [x,z,half w,half d,ground height]
  const NP={plaza:[-177,-56,18,16,2.25],bboard:[-131,-61,9,3,0],fieldS:[-117,-170,53,9.5,2.4],fieldN:[-150,-210,40,17,2.3],noel:[-150,287,27,21,2.2],condo:[-420,-259,25,14,1.5],gary:[738,176,32,25,2.62],garyrd:[684,165,30,4,0]};
  for(const k in NP){const p=MAP.pads[k]=NP[k];if(!p[4])continue;for(let j=0;j<MAP.H;j++)for(let i=0;i<MAP.W;i++){const x=MAP.x0+i*MAP.s,z=MAP.z0+j*MAP.s,d=Math.hypot(Math.max(0,Math.abs(x-p[0])-p[2]),Math.max(0,Math.abs(z-p[1])-p[3]));if(d<13)MAP.h[j*MAP.W+i]=lerp(p[4],MAP.h[j*MAP.W+i],smooth(2,13,d))}}
}
function terrH(x,z){
  let u=(x-MAP.x0)/MAP.s,v=(z-MAP.z0)/MAP.s;if(u<0||v<0||u>=MAP.W-1||v>=MAP.H-1)return -12;
  const i=u|0,j=v|0,f=u-i,g=v-j,w=MAP.W,h=MAP.h,a=h[j*w+i],b=h[j*w+i+1],c=h[(j+1)*w+i],d=h[(j+1)*w+i+1];
  return f+g<1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g);
}
const treeD=(x,z)=>{const i=Math.round((x-MAP.x0)/MAP.s),j=Math.round((z-MAP.z0)/MAP.s);return i<0||j<0||i>=MAP.W||j>=MAP.H?0:MAP.t[j*MAP.W+i]/255};
/* ---- bridge ---- */
const BR={pts:[],end:-640};
const HUMP_Z=-1793;
function bridgeX(z){const p=BR.pts;if(z<=p[0][1])return p[0][0];for(let i=1;i<p.length;i++)if(z<=p[i][1]){const a=p[i-1],b=p[i];return lerp(a[0],b[0],(z-a[1])/(b[1]-a[1]||1))}return p[p.length-1][0]}
function deckY(z){const base=5+30*Math.exp(-Math.pow(Math.max(0,Math.abs(z-HUMP_Z)-14)/125,2));const k=smooth(BR.end,BR.end-95,z);return k<=0?-99:lerp(Math.max(terrH(bridgeX(z),z),1.2)+.12,base,k)}
function onBridge(x,z,m=0){if(z>BR.end||z<BR.pts[0][1])return null;const lx=(x-bridgeX(z))*BR.cos;return Math.abs(lx)<5.4+m?lx:null}
/* highest walkable surface at or below y+step */
function groundAt(x,z,y=999,step=1.1){
  let h=terrH(x,z);
  if(z<BR.end&&onBridge(x,z)!==null){const d=deckY(z);if(d<=y+step+1&&d>h)h=d}
  const c=W.plats.get(key(Math.floor(x/CELL)+2048,Math.floor(z/CELL)+2048));
  if(c)for(const p of c){const dx=x-p.x,dz=z-p.z,lx=dx*p.c-dz*p.s,lz=dx*p.s+dz*p.c;if(Math.abs(lx)<=p.hw&&Math.abs(lz)<=p.hd){const t=p.y2===undefined?p.y:lerp(p.y,p.y2,(lz+p.hd)/(2*p.hd));if(t<=y+step&&t>h)h=t}}
  return h;
}
function addTo(map,o,r){const a=Math.floor((o.x-r)/CELL),b=Math.floor((o.x+r)/CELL),c=Math.floor((o.z-r)/CELL),d=Math.floor((o.z+r)/CELL);for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){const k=key(i+2048,j+2048);let l=map.get(k);if(!l)map.set(k,l=[]);l.push(o)}}
/* collider: oriented box. rot = yaw (three.js convention) */
function solid(x,z,hw,hd,rot,y0,y1,tag){const o={x,z,hw,hd,c:Math.cos(rot),s:Math.sin(rot),y0,y1,tag};if(W.rec)W.rec.push(o);addTo(W.grid,o,Math.hypot(hw,hd)+1);return o}
function solidCyl(x,z,r,y0,y1){const o={x,z,r,y0,y1};if(W.rec)W.rec.push(o);addTo(W.grid,o,r+1);return o}
function platform(x,z,hw,hd,rot,y,y2){const o={x,z,hw,hd,c:Math.cos(rot),s:Math.sin(rot),y,y2};if(W.rec)W.rec.push(o);addTo(W.plats,o,Math.hypot(hw,hd)+1);return o}
const nearCells=(x,z)=>W.grid.get(key(Math.floor(x/CELL)+2048,Math.floor(z/CELL)+2048));
/* push circle out of colliders; returns accumulated normal or null */
function collide(p,r,y,h=1.7,bv){
  let hit=null;
  for(let it=0;it<2;it++){
    const L=nearCells(p.x,p.z);if(!L)break;
    for(const o of L){
      if(o.off||o.gate&&!bv||y+h<o.y0||y+.35>o.y1)continue;
      const dx=p.x-o.x,dz=p.z-o.z;
      if(o.r!==undefined){const d=Math.hypot(dx,dz),R=o.r+r;if(d<R&&d>1e-4){if(bv&&o.brk&&BRK.ram(o,bv))continue;p.x=o.x+dx/d*R;p.z=o.z+dz/d*R;hit={x:dx/d,z:dz/d,o}}continue}
      const lx=dx*o.c-dz*o.s,lz=dx*o.s+dz*o.c,ex=o.hw+r,ez=o.hd+r;
      if(Math.abs(lx)<ex&&Math.abs(lz)<ez){
        let nx=0,nz=0,ox=lx,oz=lz;const cx=clamp(lx,-o.hw,o.hw),cz=clamp(lz,-o.hd,o.hd);
        if(cx!==lx||cz!==lz){const ddx=lx-cx,ddz=lz-cz,d=Math.hypot(ddx,ddz);if(d>=r)continue;nx=ddx/d;nz=ddz/d;ox=cx+nx*r;oz=cz+nz*r}
        else if(ex-Math.abs(lx)<ez-Math.abs(lz)){nx=Math.sign(lx)||1;ox=nx*ex}else{nz=Math.sign(lz)||1;oz=nz*ez}
        if(bv&&o.brk&&BRK.ram(o,bv))continue;
        p.x=o.x+ox*o.c+oz*o.s;p.z=o.z-ox*o.s+oz*o.c;hit={x:nx*o.c+nz*o.s,z:-nx*o.s+nz*o.c,o};
      }
    }
  }
  if(p.z<BR.end&&y>2.5){const l=onBridge(p.x,p.z,3);if(l!==null&&y>deckY(p.z)-1.5&&Math.abs(l)>4.9-r){const s=Math.sign(l);p.x=bridgeX(p.z)+s*(4.9-r)/BR.cos;hit={x:-s,z:0}}}
  return hit;
}
/* ray vs world. returns distance (or max) */
function rayWorld(o,d,max){
  let best=max;const seen=new Set();const st=6;
  for(let t=0;t<=best+st;t+=st){
    const x=o.x+d.x*t,z=o.z+d.z*t,L=nearCells(x,z);
    if(L)for(const b of L){if(seen.has(b)||b.off||b.gate)continue;seen.add(b);
      const dx=o.x-b.x,dz=o.z-b.z;let t0=0,t1=best,ok=true;
      const slab=(p,v,lo,hi)=>{if(Math.abs(v)<1e-7){if(p<lo||p>hi)ok=false;return}let a=(lo-p)/v,c=(hi-p)/v;if(a>c)[a,c]=[c,a];if(a>t0)t0=a;if(c<t1)t1=c;if(t0>t1)ok=false};
      if(b.r!==undefined){const A=d.x*d.x+d.z*d.z,B=dx*d.x+dz*d.z,C=dx*dx+dz*dz-b.r*b.r,D=B*B-A*C;if(D<0||A<1e-8)continue;const q=(-B-Math.sqrt(D))/A,yy=o.y+d.y*q;if(q>0&&q<best&&yy>b.y0&&yy<b.y1)best=q;continue}
      slab(dx*b.c-dz*b.s,d.x*b.c-d.z*b.s,-b.hw,b.hw);if(ok)slab(dx*b.s+dz*b.c,d.x*b.s+d.z*b.c,-b.hd,b.hd);if(ok)slab(o.y,d.y,b.y0,b.y1);
      if(ok&&t0>.01&&t0<best)best=t0;
    }
  }
  for(let t=1;t<best;t+=2){const y=o.y+d.y*t;if(y>16&&d.y>0)break;if(y<terrH(o.x+d.x*t,o.z+d.z*t)){best=Math.max(0,t-1);break}}
  return best;
}
const losClear=(a,b)=>{const d=new V3().subVectors(b,a),l=d.length();return rayWorld(a,d.divideScalar(l||1),l)>=l-.6};
/* ================= roads ================= */
const inPad=(x,z,m=0,skip)=>{for(const k in MAP.pads){if(k===skip)continue;const p=MAP.pads[k];if(Math.abs(x-p[0])<p[2]+m&&Math.abs(z-p[1])<p[3]+m)return k}return null};
function initRoads(){
  let br=[];
  MAPDATA.roads.forEach(r=>{
    const p=[];for(let i=0;i<r.p.length;i+=2)p.push([r.p[i],r.p[i+1]]);
    if(r.b)br.push(...p);
    if(r.b){const q=p.filter(a=>a[1]>BR.end-10);if(q.length>1)W.roads.push({m:1,n:r.n,p:q,w:4.6});return}
    if(!r.m){ // clip minor roads out of the location pads
      let seg=[];const push=()=>{if(seg.length>1)W.roads.push({m:0,n:r.n,p:seg,w:3});seg=[]};
      for(let i=0;i<p.length;i++){const a=p[i],b=p[i+1];if(inPad(a[0],a[1],2)){push()}else seg.push(a);
        if(b){const n=Math.ceil(dist2(a[0],a[1],b[0],b[1])/10);for(let k=1;k<n;k++){const x=lerp(a[0],b[0],k/n),z=lerp(a[1],b[1],k/n);if(inPad(x,z,2))push();else if(k%3===0||!seg.length)seg.push([x,z])}}}
      push();
    }else W.roads.push({m:1,n:r.n,p,w:4.6});
  });
  br.sort((a,b)=>a[1]-b[1]);BR.pts=br.filter((p,i)=>!i||p[1]-br[i-1][1]>2);
  const a=BR.pts[0],b=BR.pts[BR.pts.length-1];BR.cos=Math.cos(Math.atan2(b[0]-a[0],b[1]-a[1]));
  // driveways into key lots
  const D=(...p)=>W.roads.push({m:0,n:'',p:[],drv:1,w:3.4,p:p});
  D([-204,-128],[-172,-128]);D([-440,-32],[-440,-14]);D([-204,-170],[-224,-170]);D([-204,-250],[-178,-250]);D([-238,-300],[-218,-300]);D([20,-194],[20,-160],[5,-120],[0,-82]);
  D([-560,-132],[-560,-60],[-540,-22]);D([-20,388],[10,330],[60,290]);D([862,60],[862,84]);D([-158,213],[-157,242],[-150,264]);D([-420,-246],[-420,-238]);D([110,-108],[110,-72]);D([-330,-98],[-330,-58]);D([-1480,50],[-1480,66]);
  // graph
  const cell=new Map();const get=(x,z)=>{const kx=Math.round(x/5),kz=Math.round(z/5);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const l=cell.get(key(kx+i+2048,kz+j+2048));if(l)for(const n of l)if(dist2(n.x,n.z,x,z)<4.5)return n}
    const n={x,z,e:[],i:W.nodes.length};W.nodes.push(n);const k=key(kx+2048,kz+2048);if(!cell.has(k))cell.set(k,[]);cell.get(k).push(n);return n};
  const link=(a,b,m)=>{if(a===b||a.e.some(e=>e.n===b))return;const d=dist2(a.x,a.z,b.x,b.z);a.e.push({n:b,d,m});b.e.push({n:a,d,m})};
  W.roads.forEach(r=>{let prev=null;for(let i=0;i<r.p.length;i++){const n=get(r.p[i][0],r.p[i][1]);if(prev){const dd=dist2(prev.x,prev.z,n.x,n.z),k=Math.floor(dd/40);let q=prev;for(let j=1;j<=k;j++){const t=j/(k+1),nn=get(lerp(prev.x,n.x,t),lerp(prev.z,n.z,t));link(q,nn,r.m);q=nn}link(q,n,r.m)}prev=n}});
  let last=null;for(let z=BR.pts[0][1];z<BR.end+20;z+=40){const n=get(bridgeX(z),z);n.br=1;if(last)link(last,n,1);last=n}{const n=nearestNode(bridgeX(BR.end+24),BR.end+24,n=>!n.br);link(last,n,1)}
  // join dangling ends to nearest road segment node
  W.nodes.forEach(n=>{if(n.e.length===1){let b=null,bd=16;for(const o of W.nodes)if(o!==n&&o!==n.e[0].n){const d=dist2(n.x,n.z,o.x,o.z);if(d<bd){bd=d;b=o}}if(b)link(n,b,0)}});
  // keep main component id
  const st=[nearestNode(-204,-81)];st[0].c=1;while(st.length){const n=st.pop();n.e.forEach(e=>{if(!e.n.c){e.n.c=1;st.push(e.n)}})}
}
function nearestNode(x,z,f){let b=null,bd=1e9;for(const n of W.nodes){if(f&&!f(n))continue;const d=(n.x-x)**2+(n.z-z)**2;if(d<bd){bd=d;b=n}}return b}
function findPath(ax,az,bx,bz){
  const S=nearestNode(ax,az,n=>n.c),T=nearestNode(bx,bz,n=>n.c);if(!S||!T)return[];
  const g=new Map([[S,0]]),from=new Map(),open=[[0,S]],done=new Set();
  while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[bi][0])bi=i;const n=open[bi][1];open[bi]=open[open.length-1];open.pop();if(n===T)break;if(done.has(n))continue;done.add(n);
    for(const e of n.e){const c=g.get(n)+e.d*(e.m?.8:1);if(c<(g.get(e.n)??1e9)){g.set(e.n,c);from.set(e.n,n);open.push([c+dist2(e.n.x,e.n.z,T.x,T.z)*.8,e.n])}}}
  const p=[T];let q=T;while(from.has(q)){q=from.get(q);p.unshift(q)}return q===S?p:[T];
}
let roadGrid=null;
function roadDist(x,z){ // distance to nearest road centreline minus half width (coarse grid)
  if(!roadGrid){roadGrid=new Map();W.roads.forEach(r=>{for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],n=Math.max(1,Math.ceil(dist2(a[0],a[1],b[0],b[1])/3));for(let k=0;k<=n;k++){const X=lerp(a[0],b[0],k/n),Z=lerp(a[1],b[1],k/n),q=key(Math.floor(X/12)+2048,Math.floor(Z/12)+2048);let l=roadGrid.get(q);if(!l)roadGrid.set(q,l=[]);l.push(X,Z,r.w)}}})}
  const i=Math.floor(x/12)+2048,j=Math.floor(z/12)+2048;let m=99;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const l=roadGrid.get(key(i+a,j+b));if(l)for(let k=0;k<l.length;k+=3)m=Math.min(m,Math.hypot(l[k]-x,l[k+1]-z)-l[k+2])}
  return m;
}
/* ================= build ================= */
function buildTerrain(){
  const det=ctex(256,256,(x,w,h)=>{x.fillStyle='#999';x.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=Math.random()<.5?40:235;x.fillStyle=`rgba(${v},${v},${v},${Math.random()*.22})`;x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*4)}},true);det.colorSpace=THREE.NoColorSpace;
  const mk=(t)=>{const m=new THREE.MeshLambertMaterial({map:t});m.onBeforeCompile=s=>{s.uniforms.det={value:det};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;uniform sampler2D det;').replace('#include <map_fragment>','#include <map_fragment>\nfloat dt=texture2D(det,vWp.xz*.21).r*.6+texture2D(det,vWp.xz*.037).r*.55;diffuseColor.rgb*=mix(1.,.36+dt*.98,step(-.5,vWp.y));')};return m};
  const te=imgTex('ground_e'),tw=imgTex('ground_w');[te,tw].forEach(t=>{t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping});
  const me=mk(te),mw=mk(tw),XB=-2176*.9,C=48;
  for(let j=0;j<MAP.H-1;j+=C)for(let i=0;i<MAP.W-1;i+=C){
    const nx=Math.min(C,MAP.W-1-i),nz=Math.min(C,MAP.H-1-j);let mx=-99;const p=[],uv=[],ix=[];const west=MAP.x0+(i+nx*.5)*MAP.s<XB;
    for(let b=0;b<=nz;b++)for(let a=0;a<=nx;a++){const h=MAP.h[(j+b)*MAP.W+i+a],x=MAP.x0+(i+a)*MAP.s,z=MAP.z0+(j+b)*MAP.s;if(h>mx)mx=h;p.push(x,h,z);if(west)uv.push((x-MAP.x0)/(XB-MAP.x0),1-(z+300)/1740);else uv.push((x-XB)/(MAP.x1-XB),1-(z-MAP.z0)/(MAP.z1-MAP.z0))}
    if(mx<-7)continue;
    const S=nx+1;for(let b=0;b<nz;b++)for(let a=0;a<nx;a++){const q=b*S+a;ix.push(q,q+S,q+1,q+1,q+S,q+S+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    const m=new THREE.Mesh(g,west?mw:me);m.receiveShadow=true;m.matrixAutoUpdate=false;W.scene.add(m);
  }
}
const skyU={top:{value:new THREE.Color()},mid:{value:new THREE.Color()},hor:{value:new THREE.Color()},sun:{value:new V3(0,1,0)},sunC:{value:new THREE.Color()},t:{value:0},night:{value:0},spirit:{value:0}};
const NOISE=`float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}`;
function buildSky(){
  const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader:`varying vec3 d;uniform vec3 top,mid,hor,sun,sunC;uniform float t,night,spirit,cov;${NOISE}void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.22,y));c=mix(c,top,smoothstep(.15,.75,y));float s=max(dot(n,sun),0.);c+=sunC*(pow(s,700.)*3.+pow(s,24.)*.28+pow(s,5.)*.13);
  if(n.y>.015){vec2 q=n.xz/(n.y+.12);float f=fbm(q*1.3+t*.006);float k=smoothstep(.48-cov*.4,.8-cov*.3,f)*smoothstep(.015,.2,n.y);vec3 cc=mix(mix(hor,vec3(1.),.45),sunC,.35);cc=mix(cc,mid*(.55+.5*f),cov*.85);c=mix(c,cc*(1.-night*.85),k*(.75+cov*.2));}
  if(night>.02){vec2 g=floor(n.xz/(n.y+.4)*190.);c+=night*step(.9965,h2(g))*smoothstep(.02,.3,n.y);}
  c=mix(c,c*vec3(.4,1.15,1.1)+vec3(0.,.12,.12)*sin(t*2.+n.x*9.),spirit);gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`});
  const s=new THREE.Mesh(new THREE.SphereGeometry(10,32,20),m);s.frustumCulled=false;s.renderOrder=-10;W.sky=s;W.scene.add(s);
}
function buildWater(){
  const m=new THREE.ShaderMaterial({transparent:true,uniforms:{...skyU,cam:{value:new V3()},fogC:{value:new THREE.Color()},fogN:{value:200},fogF:{value:1200},lit:{value:1}},
  vertexShader:`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`varying vec3 w;uniform vec3 cam,hor,mid,sun,sunC,fogC;uniform float t,fogN,fogF,lit,spirit;${NOISE}void main(){vec3 v=cam-w;float D=length(v);v/=D;float fd=1.-smoothstep(60.,500.,D);vec2 p=w.xz;
  float e=.35;float a=fbm(p*.22+vec2(t*.35,t*.2))+.5*ns(p*1.1-t*.7);float b=fbm((p+vec2(e,0.))*.22+vec2(t*.35,t*.2))+.5*ns((p+vec2(e,0.))*1.1-t*.7);float c=fbm((p+vec2(0.,e))*.22+vec2(t*.35,t*.2))+.5*ns((p+vec2(0.,e))*1.1-t*.7);
  vec3 n=normalize(vec3((a-b)*(.5+fd),1.1,(a-c)*(.5+fd)));float fr=pow(1.-max(dot(n,v),0.),4.);vec3 deep=vec3(.02,.21,.25)*lit;vec3 r=mix(hor,mid,.5);vec3 col=mix(deep,r,clamp(fr*.8+.06,0.,.8));
  vec3 h=normalize(v+sun);col+=sunC*pow(max(dot(n,h),0.),160.)*1.3;col+=smoothstep(.98,1.12,a)*.13*lit*fd;col=mix(col,vec3(0.,.6,.6),spirit*.4);
  float f=smoothstep(fogN,fogF,D);gl_FragColor=vec4(mix(col,fogC,f),mix(.74+fr*.2,1.,f));
  #include <colorspace_fragment>
  }`});
  const g=new THREE.PlaneGeometry(9000,6000,1,1);g.rotateX(-PI/2);const w=new THREE.Mesh(g,m);w.position.set(-1300,WATER_Y,-400);w.renderOrder=2;W.water=w;W.scene.add(w);
  const d=new THREE.Mesh(new THREE.PlaneGeometry(9000,6000),new THREE.MeshLambertMaterial({color:0x145c68}));d.rotation.x=-PI/2;d.position.set(-1300,-12.6,-400);W.scene.add(d);
}
function buildRoads(){
  const mkT=(maj)=>ctex(128,256,(x,w,h)=>{x.fillStyle=maj?'#55555a':'#6d6a66';x.fillRect(0,0,w,h);noiseFill(x,w,h,3500,.13);for(let i=0;i<5;i++){x.strokeStyle='rgba(0,0,0,.25)';x.beginPath();let a=Math.random()*w,b=0;x.moveTo(a,b);for(let k=0;k<8;k++){a+=rand(-9,9);b+=h/8;x.lineTo(a,b)}x.stroke()}
    if(maj){x.fillStyle='#d8a52a';x.fillRect(w/2-4,0,2.5,h);x.fillRect(w/2+2,0,2.5,h);x.fillStyle='#ddd';x.fillRect(5,0,3,h);x.fillRect(w-8,0,3,h)}else{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(190,170,120,.75)');g.addColorStop(.1,'rgba(190,170,120,0)');g.addColorStop(.9,'rgba(190,170,120,0)');g.addColorStop(1,'rgba(190,170,120,.75)');x.fillStyle=g;x.fillRect(0,0,w,h)}},true);
  const mM=new THREE.MeshLambertMaterial({map:mkT(1),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),mL=new THREE.MeshLambertMaterial({map:mkT(0),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});W.roadMat=mM;
  const cells={};
  const ribbon=(pts,hw,maj,yf,lift)=>{const P=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],n=Math.max(1,Math.ceil(dist2(a[0],a[1],b[0],b[1])/3));for(let k=0;k<n;k++)P.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)])}P.push(pts[pts.length-1]);
    let L=0,prev=null;for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l;if(i)L+=dist2(P[i][0],P[i][1],P[i-1][0],P[i-1][1]);
      const row=[];for(let k=0;k<5;k++){const o=(k/2-1)*hw,x=P[i][0]+nx*o,z=P[i][1]+nz*o;row.push([x,yf(x,z)+lift,z,k/4,L/14])}
      if(prev){const ck=(maj?'M':'L')+Math.floor(P[i][0]/500)+','+Math.floor(P[i][1]/500),c=cells[ck]||(cells[ck]={p:[],u:[],i:[],maj});for(let k=0;k<4;k++){const q=c.p.length/3;[prev[k],prev[k+1],row[k],row[k+1]].forEach(v=>{c.p.push(v[0],v[1],v[2]);c.u.push(v[3],v[4])});c.i.push(q,q+1,q+3,q,q+3,q+2)}}prev=row}};
  const ty=(x,z)=>{const h=terrH(x,z);return Math.max(h,terrH(x+1.5,z),terrH(x-1.5,z),terrH(x,z+1.5),terrH(x,z-1.5))};
  W.roads.forEach(r=>ribbon(r.p,r.w,r.m,ty,r.m?.12:.07));
  const bp=[];for(let z=BR.pts[0][1];z<BR.end;z+=6)bp.push([bridgeX(z),z]);bp.push([bridgeX(BR.end),BR.end]);ribbon(bp,4.9,1,(x,z)=>Math.max(deckY(z),1),.05);
  for(const k in cells){const c=cells[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(c.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(c.u,2));g.setIndex(c.i);g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<N.count;i++)if(N.getY(i)<0)N.setXYZ(i,0,1,0);
    const mt=c.maj?mM:mL;mt.side=THREE.DoubleSide;const m=new THREE.Mesh(g,mt);m.receiveShadow=true;m.renderOrder=c.maj?-1:-2;W.scene.add(m)}
  // bridge structure (split in lengths for culling)
  const yaw=Math.atan2(BR.pts[BR.pts.length-1][0]-BR.pts[0][0],BR.pts[BR.pts.length-1][1]-BR.pts[0][1]);
  let b=new Build(),n=0;
  for(let z=BR.pts[0][1];z<BR.end-20;z+=8){const y=deckY(z),y2=deckY(z+8),x=bridgeX(z+4),pt=Math.atan2(y2-y,8),L=8.6/Math.cos(pt)/BR.cos;
    b.m('conc').add(G_BOX,'#b9b6ad',x,(y+y2)/2-.62,z+4,-pt,yaw,0,10.8,1.1,L);
    [-1,1].forEach(s=>b.add(G_BOX,'#cfccc2',x+s*5.15*BR.cos,(y+y2)/2+.4,z+4-s*5.15*Math.sin(yaw),-pt,yaw,0,.35,.95,L));
    if(n%2===0){const g=Math.max(-13,terrH(x,z)-1);if(y>16){b.box(x,g,z+4,9.6,y-1-g,2.2,'#c4bfb2',yaw)}else{[-3.4,3.4].forEach(s=>b.box(x+s,g,z+4,1.1,y-1-g,1.1,'#a9a69c',yaw));b.box(x,y-1.9,z+4,9.6,.8,1.4,'#a9a69c',yaw)}}
    if(++n%12===0){W.scene.add(b.group());b=new Build()}}
  W.scene.add(b.group());
}
/* ---- trees ---- */
function treeGeoms(){
  const leaf=(f)=>ctex(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);f(x,w,h)});
  const pineT=leaf((x,w,h)=>{for(let i=0;i<1500;i++){const v=Math.random(),y=h*(.03+.95*v),r=(w*.46)*(0.12+Math.pow(v,.7)*(.65+.35*Math.sin(v*31)))*Math.sqrt(Math.random())*(v>.93?.5:1),s=Math.random()<.5?-1:1;x.strokeStyle=`hsl(${84+rand(24)},${32+rand(18)}%,${15+rand(17)}%)`;x.lineWidth=2;const X=w/2+s*r;x.beginPath();x.moveTo(X,y);x.lineTo(X+rand(-11,11),y+rand(-9,5));x.stroke()}});
  const oakT=leaf((x,w,h)=>{for(let i=0;i<2600;i++){const a=rand(TAU),r=Math.sqrt(Math.random()),X=w/2+Math.cos(a)*r*w*.47,Y=h*.44+Math.sin(a)*r*h*.4;const l=16+26*(1-Y/h)+rand(8);x.fillStyle=`hsl(${80+rand(28)},${34+rand(18)}%,${l}%)`;x.beginPath();x.ellipse(X,Y,3+rand(4),2+rand(3),rand(3),0,7);x.fill()}for(let i=0;i<46;i++){const X=w*(.1+.8*Math.random()),Y=h*(.5+.25*Math.random());x.strokeStyle=`rgba(158,160,128,${.5+rand(.4)})`;x.lineWidth=1.5+rand(2);x.beginPath();x.moveTo(X,Y);x.lineTo(X+rand(-4,4),Y+rand(16,56));x.stroke()}});
  const frT=leaf((x,w,h)=>{x.strokeStyle='#6b6a2c';x.lineWidth=5;x.beginPath();x.moveTo(w/2,h);x.lineTo(w/2,0);x.stroke();for(let i=0;i<56;i++){const y=h*(1-i/58),L=w*.48*Math.sin(Math.min(1,(i+7)/30)*1.57)*(1-i/75);[-1,1].forEach(s=>{x.strokeStyle=`hsl(${72+rand(22)},${40+rand(15)}%,${24+rand(17)}%)`;x.lineWidth=4;x.beginPath();x.moveTo(w/2,y);x.quadraticCurveTo(w/2+s*L*.6,y-16,w/2+s*L,y-2+rand(10));x.stroke()})}});
  const lm=(t,o)=>new THREE.MeshLambertMaterial({map:t,alphaTest:.42,side:THREE.DoubleSide,...o});
  const cross=(w,h,y0,n)=>{const p=[],u=[],nn=[],ix=[];for(let i=0;i<n;i++){const a=i*PI/n,c=Math.cos(a)*w/2,s=Math.sin(a)*w/2,q=p.length/3;p.push(-c,y0,-s,c,y0,s,c,y0+h,s,-c,y0+h,-s);u.push(0,0,1,0,1,1,0,1);for(let k=0;k<4;k++)nn.push(0,.9,.2);ix.push(q,q+1,q+2,q,q+2,q+3)}return[p,u,nn,ix]};
  const G=(a)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a[0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute(a[1],2));g.setAttribute('normal',new THREE.Float32BufferAttribute(a[2],3));g.setIndex(a[3]);return g};
  const tr=(f)=>{const b=new Build();f(b);return b.geos().wood};
  const oak=cross(9.5,7.5,2.2,3);{const q=oak[0].length/3;oak[0].push(-4,5.8,-4,4,5.8,-4,4,5.8,4,-4,5.8,4);oak[1].push(.1,.3,.9,.3,.9,.95,.1,.95);for(let k=0;k<4;k++)oak[2].push(0,1,0);oak[3].push(q,q+1,q+2,q,q+2,q+3)}
  const palm=[[],[],[],[]];for(let i=0;i<11;i++){const a=i/11*TAU+(i%2)*.2,up=i%2?.55:.05,L=3.1,w=.75,ca=Math.cos(a),sa=Math.sin(a);let r=0,y=6.4,sl=up+.35;const seg=4;for(let k=0;k<=seg;k++){const q=palm[0].length/3;palm[0].push(ca*r-sa*w,y,sa*r+ca*w,ca*r+sa*w,y,sa*r-ca*w);palm[1].push(0,k/seg,1,k/seg);palm[2].push(0,.95,.1,0,.95,.1);if(k<seg)palm[3].push(q,q+1,q+3,q,q+3,q+2);r+=L/seg*Math.cos(sl);y+=L/seg*Math.sin(sl);sl-=.55}}
  const bush=[[],[],[],[]];for(let i=0;i<9;i++){const a=i/9*TAU,w=.42,ca=Math.cos(a),sa=Math.sin(a),q=bush[0].length/3;bush[0].push(-sa*w*.3,0,ca*w*.3,sa*w*.3,0,-ca*w*.3,ca*1.25+sa*w,1.15+(i%3)*.25,sa*1.25-ca*w,ca*1.25-sa*w,1.15+(i%3)*.25,sa*1.25+ca*w);bush[1].push(0,0,1,0,1,1,0,1);for(let k=0;k<4;k++)bush[2].push(0,.9,.2);bush[3].push(q,q+1,q+2,q,q+2,q+3)}
  return{pine:{t:tr(b=>b.m('wood').cyl(0,-.5,0,.26,9,'#7a5236',.13,6)),l:G(cross(5.4,8.6,4.2,3)),m:lm(pineT),r:.28},
    oak:{t:tr(b=>{b.m('wood').cyl(0,-.5,0,.48,3.6,'#5d5044',.34,7);[0,2.1,4.2].forEach(a=>b.add(new THREE.CylinderGeometry(.12,.24,3.6,5),'#5d5044',Math.cos(a)*1.1,4,Math.sin(a)*1.1,Math.sin(a)*.8,0,-Math.cos(a)*.8))}),l:G(oak),m:lm(oakT),r:.5},
    palm:{t:tr(b=>{b.m('wood').cyl(0,-.4,0,.24,6.9,'#8d7657',.17,7).sph(0,6.3,0,.42,'#7c6a41')}),l:G(palm),m:lm(frT),r:.24},
    bush:{l:G(bush),m:lm(frT)}};
}
/* empty lots. somebody's gonna build on 'em. who depends on you */
const SITES=[[304,108],[-1568,92],[840,76],[-56,108],[312,364],[96,84],[-72,12]];
function buildTrees(){
  const T=treeGeoms(),R=RNG(77),cells={};W.treeG=T;let n=0;
  const put=(k,x,z,s)=>{const so=SPOT.safe_out;if(so&&Math.abs(x-so.x)<9&&z<so.z+3&&z>so.z-110)return;const y=terrH(x,z);const c=Math.floor(x/260)+','+Math.floor(z/260);((cells[c]||(cells[c]={}))[k]||(cells[c][k]=[])).push([x,y,z,s,R()*TAU,T[k].r?solidCyl(x,z,T[k].r*s,y-1,y+5):null]);n++};
  const ok=(x,z,m)=>roadDist(x,z)>m&&!SITES.some(s=>dist2(s[0],s[1],x,z)<18)&&!inPad(x,z,2)&&!W.houses.some(h=>Math.abs(h.x-x)<9&&Math.abs(h.z-z)<9&&dist2(h.x,h.z,x,z)<h.r+m*.5)&&!nearTrail(x,z,2.6);
  for(let x=-2000;x<1420;x+=11)for(let z=-420;z<560;z+=11){const X=x+R()*10-5,Z=z+R()*10-5,d=treeD(X,Z);if(d<.12)continue;const h=terrH(X,Z);if(h<.9)continue;if(R()>d*(X>640&&X<1100?.95:.62))continue;if(!ok(X,Z,2.4))continue;put(R()<.62?'pine':'oak',X,Z,.8+R()*.6);if(X>640&&R()<.75){const a=X+R()*6-3,b=Z+R()*6-3;if(ok(a,b,1.5))put('bush',a,b,.8+R()*.8)}}
  // palms & palmetto along streets and dunes
  W.roads.forEach(r=>{if(!r.m||!r.p)return;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],L=dist2(a[0],a[1],b[0],b[1]);for(let t=8;t<L;t+=30){const x=lerp(a[0],b[0],t/L),z=lerp(a[1],b[1],t/L),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,s=R()<.5?-1:1,X=x+nx*s*7.8,Z=z+nz*s*7.8;if(R()<.6&&terrH(X,Z)>.8&&ok(X,Z,2))put('palm',X,Z,.85+R()*.4)}}});
  for(let i=0;i<5200;i++){const x=rand2(R,-4300,1400),z=rand2(R,-450,1300),h=terrH(x,z);if(h>1.5&&treeD(x,z)<.2&&ok(x,z,1.5))put(R()<.07?'palm':'bush',x,z,.5+R()*.7)}
  for(const p of[[714,196],[762,197],[765,158],[711,154],[748,199],[722,201]])put('oak',p[0],p[1],1.25+R()*.35);
  const PADPALM=[[-172,-98],[-172,-158],[-74,-98],[-500,-12],[-380,-12],[-14,-198],[54,-198],[-62,-22],[-30,-22],[-1000,106],[-960,106],[-900,106],[-860,106],[-224,-140],[-300,-582],[196,68]];PADPALM.forEach(p=>put('palm',p[0],p[1],1.05));
  const o=new THREE.Object3D();W.treeCells=[];
  for(const c in cells){const [cx,cz]=c.split(',').map(v=>+v*260+130),G=new THREE.Group();
    for(const k in cells[c]){const L=cells[c][k],t=T[k],ims=[];[[t.t,MATS.wood],[t.l,t.m]].forEach(([g,m],qi)=>{if(!g)return;const im=new THREE.InstancedMesh(g,m,L.length);L.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.rotation.y=a[4];o.scale.setScalar(a[3]);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=k!=='bush';im.receiveShadow=false;im.computeBoundingSphere();G.add(im);ims.push(im)});L.forEach((a,i)=>{if(a[5])a[5].brk={k:'tree',tree:k,ims,i,x:a[0],y:a[1],z:a[2],s:a[3],ry:a[4]}})}
    G.cx=cx;G.cz=cz;W.scene.add(G);W.treeCells.push(G)}
  W.treeCount=n;
}
const rand2=(R,a,b)=>a+R()*(b-a);
const TRAIL=[[862,84],[858,112],[842,136],[848,164],[836,190],[812,210],[800,238],[803,270],[822,298],[852,306],[880,322]];
function nearTrail(x,z,m){for(let i=1;i<TRAIL.length;i++){const a=TRAIL[i-1],b=TRAIL[i],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));if(Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z)<m+1.4)return true}return Math.hypot(x-795,z-250)<8+m||Math.hypot(x-885,z-326)<8+m}
/* ---- sun / day cycle ---- */
const PAL=[ // hour, top, mid, horizon, sun colour, sun intensity, ambient
 [0,'#070a1c','#101734','#1c2444','#8fa4d8',.28,.42],[5,'#121a3a','#33305c','#6d4a6b','#8fa4d8',.25,.45],[6.5,'#3f6aa8','#e08d8a','#ffb27a','#ffb074',1.5,.75],[9,'#3f86cc','#8fc3e4','#dfe8dc','#fff0d0',2.3,1.05],[15,'#3b82cb','#8cc2e2','#e8e3cc','#fff0cc',2.4,1.05],[17.6,'#4a7fc0','#f0a48c','#ffc07a','#ffc182',2.1,.95],[19,'#3a4f94','#e5648c','#ff9a55','#ff8c4a',1.4,.75],[20.3,'#151b42','#4b2f66','#8a4668','#7a88c0',.35,.5],[24,'#070a1c','#101734','#1c2444','#8fa4d8',.28,.42]].map(a=>a.map((v,i)=>i>0&&i<5?new THREE.Color(v):v));
function initLights(){
  const s=W.scene;W.sun=new THREE.DirectionalLight(0xffffff,2);W.sun.castShadow=true;W.sun.shadow.mapSize.set(2048,2048);const c=W.sun.shadow.camera;c.left=c.bottom=-75;c.right=c.top=75;c.near=10;c.far=420;W.sun.shadow.bias=-.0006;W.sun.shadow.normalBias=.06;s.add(W.sun,W.sun.target);
  W.hemi=new THREE.HemisphereLight(0xffffff,0x9a8460,1);s.add(W.hemi);s.fog=new THREE.Fog(0xffffff,180,1150);
}
const tc=new THREE.Color();
function updateSky(dt,focus,cam){
  W.time=(W.time+dt/75)%24;const h=W.time;let i=0;while(PAL[i+1][0]<h)i++;const a=PAL[i],b=PAL[i+1],t=(h-a[0])/(b[0]-a[0]);
  skyU.top.value.lerpColors(a[1],b[1],t);skyU.mid.value.lerpColors(a[2],b[2],t);skyU.hor.value.lerpColors(a[3],b[3],t);skyU.sunC.value.lerpColors(a[4],b[4],t);skyU.t.value+=dt;
  const day=h>5.8&&h<20,sa=day?(h-5.8)/14.2*PI:PI*.35,el=day?Math.max(.09,Math.sin(sa)):.6;
  const d=skyU.sun.value.set(-Math.cos(sa),el*1.05,.42).normalize();
  skyU.night.value=1-smooth(5,6.6,h)+smooth(19.4,20.6,h);
  W.sun.color.copy(skyU.sunC.value);W.sun.intensity=lerp(a[5],b[5],t);W.hemi.intensity=lerp(a[6],b[6],t)*1.35;WX.sky(focus);W.hemi.color.copy(skyU.mid.value).lerp(tc.set('#ffffff'),.55);
  const S=150/2048*4,fx=Math.round(focus.x/S)*S,fz=Math.round(focus.z/S)*S;W.sun.target.position.set(fx,focus.y,fz);W.sun.position.set(fx+d.x*190,focus.y+d.y*190,fz+d.z*190);
  const f=W.scene.fog;f.color.copy(skyU.hor.value).lerp(skyU.mid.value,.35);if(skyU.spirit.value>0)f.color.lerp(tc.set('#1aa79a'),skyU.spirit.value*.6);WX.fog(f);const vd=SET.view*WX.vis;f.near=vd*.2;f.far=vd;
  const u=W.water.material.uniforms;u.cam.value.copy(cam.position);u.fogC.value.copy(f.color);u.fogN.value=f.near;u.fogF.value=f.far*1.1;u.lit.value=clamp(W.sun.intensity/1.8,.22,1.1);
  W.treeCells&&W.treeCells.forEach(g=>g.visible=dist2(g.cx,g.cz,cam.position.x,cam.position.z)<Math.min(vd,820)+180);
}
