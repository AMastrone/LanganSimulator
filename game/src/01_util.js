'use strict';
const V3=THREE.Vector3, PI=Math.PI, TAU=PI*2;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const rand=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const dist2=(ax,az,bx,bz)=>Math.hypot(ax-bx,az-bz);
const angDiff=(a,b)=>{let d=(a-b)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d};
const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const dampAng=(a,b,k,dt)=>a+angDiff(b,a)*(1-Math.exp(-k*dt));
function RNG(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const $=id=>document.getElementById(id);
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MOB={on:false}; /* touch controls, filled in by 09e_mobile */
function b64(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);return c}
function ctex(w,h,f,rep){const t=new THREE.CanvasTexture(cv(w,h,f));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}return t}
function noiseFill(x,w,h,n,a,dark=0){for(let i=0;i<n;i++){const v=Math.random()<.5+dark?0:255;x.fillStyle=`rgba(${v},${v},${v},${Math.random()*a})`;const s=1+Math.random()*3;x.fillRect(Math.random()*w,Math.random()*h,s,s)}}
const IMG={},TEX={};
function loadAssets(cb){
  const k=Object.keys(ASSETS);let n=k.length;
  const done=()=>{if(--n===0)cb()};
  k.forEach(q=>{const i=new Image();i.onload=()=>{IMG[q]=i;done()};i.onerror=done;i.src=ASSETS[q]});
}
function imgTex(k){if(TEX[k])return TEX[k];const t=new THREE.Texture(IMG[k]);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return TEX[k]=t}
/* ---------- shared procedural materials (greyscale tex * vertex colour, box-projected uvs) ---------- */
const MATS={};
function initMats(){
  const mk=(k,w,h,f,scale,o={})=>{const t=ctex(w,h,f,true);MATS[k]=new THREE.MeshLambertMaterial({map:t,vertexColors:true,...o});MATS[k].uvs=scale};
  MATS.plain=new THREE.MeshLambertMaterial({vertexColors:true});MATS.plain.uvs=1;
  mk('siding',64,64,(x,w,h)=>{x.fillStyle='#eee';x.fillRect(0,0,w,h);for(let i=0;i<h;i+=8){x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,i,w,1.5);x.fillStyle='rgba(255,255,255,.4)';x.fillRect(0,i+2,w,1)}noiseFill(x,w,h,250,.06)},.6);
  mk('brick',128,128,(x,w,h)=>{x.fillStyle='#bdb5aa';x.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let c=-1;c<8;c++){const v=165+Math.random()*90|0;x.fillStyle=`rgb(${v},${v-8},${v-16})`;x.fillRect(c*16+(r%2)*8+1,r*8+1,14,6)}noiseFill(x,w,h,500,.12)},.42);
  mk('metal',64,64,(x,w,h)=>{x.fillStyle='#ddd';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=16){x.fillStyle='rgba(0,0,0,.28)';x.fillRect(i,0,2,h);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(i+2,0,2,h)}noiseFill(x,w,h,200,.08)},.5);
  mk('wood',128,128,(x,w,h)=>{for(let i=0;i<8;i++){const v=185+Math.random()*50|0;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(0,i*16,w,16);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(0,i*16,w,1.5);for(let j=0;j<14;j++){x.fillStyle=`rgba(0,0,0,${Math.random()*.13})`;x.fillRect(Math.random()*w,i*16+Math.random()*16,20+Math.random()*50,1)}}},.5);
  mk('conc',128,128,(x,w,h)=>{x.fillStyle='#d8d8d4';x.fillRect(0,0,w,h);noiseFill(x,w,h,2500,.12);for(let i=0;i<6;i++){x.fillStyle='rgba(0,0,0,.05)';x.beginPath();x.arc(Math.random()*w,Math.random()*h,8+Math.random()*22,0,7);x.fill()}},.22);
  mk('asph',128,128,(x,w,h)=>{x.fillStyle='#bbb';x.fillRect(0,0,w,h);noiseFill(x,w,h,4000,.2,.1)},.2);
  mk('shingle',64,64,(x,w,h)=>{for(let r=0;r<8;r++)for(let c=0;c<8;c++){const v=170+Math.random()*70|0;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(c*8+(r%2)*4,r*8,8,8);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(c*8+(r%2)*4,r*8+7,8,1)}},.45);
  MATS.glass=new THREE.MeshPhongMaterial({vertexColors:true,shininess:90,specular:0x99aabb});MATS.glass.uvs=1;
  MATS.pane=new THREE.MeshPhongMaterial({vertexColors:true,shininess:90,specular:0x99aabb,transparent:true,opacity:.34,depthWrite:false});MATS.pane.uvs=1;
  MATS.glow=new THREE.MeshBasicMaterial({vertexColors:true});MATS.glow.uvs=1;
  MATS.shiny=new THREE.MeshPhongMaterial({vertexColors:true,shininess:80,specular:0x888888});MATS.shiny.uvs=1;
}
const _c=new THREE.Color(),_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_n3=new THREE.Matrix3(),_v=new V3();
/* Geometry builder: accumulates coloured primitives per material, then emits merged meshes */
class Build{
  constructor(){this.b={};this.mat='plain'}
  m(k){this.mat=k;return this}
  add(g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
    const mk=this.mat,o=this.b[mk]||(this.b[mk]={p:[],n:[],c:[],u:[]}),s=MATS[mk]?MATS[mk].uvs:1;
    if(g.index)g=g.toNonIndexed();
    const P=g.attributes.position,N=g.attributes.normal;
    _m.compose(_v.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),new V3(sx,sy,sz));_n3.getNormalMatrix(_m);
    _c.set(color);const a=new V3(),n=new V3();
    for(let i=0;i<P.count;i++){
      const lx=P.getX(i)*sx,ly=P.getY(i)*sy,lz=P.getZ(i)*sz;n.set(N.getX(i),N.getY(i),N.getZ(i));
      const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);
      if(ay>ax&&ay>az)o.u.push(lx*s,lz*s);else if(ax>az)o.u.push(lz*s,ly*s);else o.u.push(lx*s,ly*s);
      a.set(P.getX(i),P.getY(i),P.getZ(i)).applyMatrix4(_m);n.applyMatrix3(_n3).normalize();
      o.p.push(a.x,a.y,a.z);o.n.push(n.x,n.y,n.z);o.c.push(_c.r,_c.g,_c.b);
    }
    return this;
  }
  /* box: x,z centre; y = bottom */
  box(x,y,z,w,h,d,c,ry=0,rx=0,rz=0){return this.add(G_BOX,c,x,y+h/2,z,rx,ry,rz,w,h,d)}
  cyl(x,y,z,r,h,c,r2=r,seg=10,rx=0,rz=0){return this.add(new THREE.CylinderGeometry(r2,r,h,seg),c,x,y+h/2,z,rx,0,rz)}
  sph(x,y,z,r,c,sx=1,sy=1,sz=1,seg=10){return this.add(new THREE.SphereGeometry(r,seg,Math.max(6,seg*.7|0)),c,x,y,z,0,0,0,sx,sy,sz)}
  /* gable roof prism, ridge along local x (w), base y */
  gable(x,y,z,w,h,d,c,ry=0){return this.add(G_PRISM,c,x,y,z,0,ry,0,w,h,d)}
  hip(x,y,z,w,h,d,c,ry=0){return this.add(G_HIP,c,x,y,z,0,ry,0,w,h,d)}
  tri(pts,c){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.computeVertexNormals();return this.add(g,c)}
  geos(){const r={};for(const k in this.b){const o=this.b[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(o.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));r[k]=g}return r}
  group(shadow=true){const G=new THREE.Group(),g=this.geos();for(const k in g){const m=new THREE.Mesh(g[k],MATS[k]);m.castShadow=shadow&&k!=='glow'&&k!=='pane';m.receiveShadow=true;G.add(m)}return G}
}
const G_BOX=new THREE.BoxGeometry(1,1,1).toNonIndexed();
const mkPoly=(pts)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.computeVertexNormals();return g};
const G_PRISM=mkPoly([-.5,0,.5,.5,0,.5,.5,1,0, -.5,0,.5,.5,1,0,-.5,1,0, .5,0,-.5,-.5,0,-.5,-.5,1,0, .5,0,-.5,-.5,1,0,.5,1,0, .5,0,.5,.5,0,-.5,.5,1,0, -.5,0,-.5,-.5,0,.5,-.5,1,0, -.5,0,-.5,.5,0,-.5,.5,0,.5, -.5,0,-.5,.5,0,.5,-.5,0,.5]);
const G_HIP=mkPoly([-.5,0,.5,.5,0,.5,.25,1,0, -.5,0,.5,.25,1,0,-.25,1,0, .5,0,-.5,-.5,0,-.5,-.25,1,0, .5,0,-.5,-.25,1,0,.25,1,0, .5,0,.5,.5,0,-.5,.25,1,0, -.5,0,-.5,-.5,0,.5,-.25,1,0, -.5,0,-.5,.5,0,-.5,.5,0,.5, -.5,0,-.5,.5,0,.5,-.5,0,.5]);
/* loft: rings [y,rx,rz,zoff,xoff] bottom->top */
function loft(rings,seg=12,caps=true,pow=1){
  const p=[],uv=[],ix=[];const n=rings.length;
  const y0=rings[0][0],y1=rings[n-1][0];
  rings.forEach(r=>{for(let j=0;j<=seg;j++){const a=j/seg*TAU,s=Math.sin(a),c=Math.cos(a);
    const S=Math.sign(s)*Math.pow(Math.abs(s),pow),C=Math.sign(c)*Math.pow(Math.abs(c),pow);
    p.push(S*r[1]+(r[4]||0),r[0],C*r[2]+(r[3]||0));uv.push(j/seg,(r[0]-y0)/(y1-y0||1))}});
  const S=seg+1;for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++){const a=i*S+j,b=a+1,c=a+S,d=c+1;ix.push(a,b,d,a,d,c)}
  if(caps){[[0,1],[n-1,0]].forEach(([i,f])=>{const r=rings[i],ci=p.length/3;p.push(r[4]||0,r[0],r[3]||0);uv.push(.5,i?1:0);for(let j=0;j<seg;j++){const a=i*S+j;f?ix.push(ci,a+1,a):ix.push(ci,a,a+1)}})}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  // weld seam normals
  const N=g.attributes.normal;for(let i=0;i<n;i++){const a=i*S,b=a+seg,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}
  return g;
}
function fitText(x,t,w,size,font,weight='bold'){do{x.font=`${weight} ${size}px ${font}`;size-=2}while(x.measureText(t).width>w&&size>8)}
function signTex(lines,o={}){const w=o.w||512,h=o.h||256;return ctex(w,h,(x)=>{x.fillStyle=o.bg||'#fff';x.fillRect(0,0,w,h);if(o.border){x.strokeStyle=o.border;x.lineWidth=o.bw||12;x.strokeRect(6,6,w-12,h-12)}
  x.textAlign='center';x.textBaseline='middle';const n=lines.length;lines.forEach((l,i)=>{l=Array.isArray(l)?l:[l];x.fillStyle=l[1]||o.fg||'#111';fitText(x,l[0],w*.88,(h/n)*(l[2]||.72),o.font||'Impact, sans-serif',o.weight||'normal');if(o.stroke){x.strokeStyle=o.stroke;x.lineWidth=8;x.strokeText(l[0],w/2,h*(i+.53)/n)}x.fillText(l[0],w/2,h*(i+.53)/n)})})}
