'use strict';
/* ================= hand-built locations ================= */
const SPOT={};       // named world points used by quests / shops
class Loc{
  constructor(x,z,rot=0,y){this.x=x;this.z=z;this.rot=rot;this.c=Math.cos(rot);this.s=Math.sin(rot);this.y=y===undefined?terrH(x,z):y;this.b=new Build();this.extra=[]}
  w(lx,lz){return[this.x+lx*this.c+lz*this.s,this.z-lx*this.s+lz*this.c]}
  spot(n,lx,lz,ry=0){const[x,z]=this.w(lx,lz);return SPOT[n]={x,z,y:groundAt(x,z,this.y+30,30),r:this.rot+ry}}
  m(k){this.b.m(k);return this}
  box(x,y,z,w,h,d,c,ry=0){this.b.box(x,y,z,w,h,d,c,ry);return this}
  sbox(x,y,z,w,h,d,c,ry=0){this.b.box(x,y,z,w,h,d,c,ry);return this.col(x,y,z,w,h,d,ry)}
  col(x,y,z,w,h,d,ry=0){const[X,Z]=this.w(x,z);this.last=solid(X,Z,w/2,d/2,this.rot+ry,this.y+y-.6,this.y+y+h);return this}
  plat(x,z,w,d,y,y2,ry=0){const[X,Z]=this.w(x,z);platform(X,Z,w/2,d/2,this.rot+ry,this.y+y,y2===undefined?undefined:this.y+y2);return this}
  sign(tex,x,y,z,w,h,ry=0,o={}){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),o.glow?new THREE.MeshBasicMaterial({map:tex,side:0,color:0xe8e8e8}):new THREE.MeshLambertMaterial({map:tex,side:0,emissive:0x333333,emissiveMap:tex}));m.position.set(x,y,z);m.rotation.y=ry;this.extra.push(m);if(o.two){const k=new THREE.Mesh(m.geometry,m.material);k.position.copy(m.position);k.rotation.y=ry+Math.PI;this.extra.push(k)}return m}
  /* flat ground slab, no collision */
  slab(x,z,w,d,c,k='asph',h=.08){return this.m(k).box(x,-.3,z,w,.3+h,d,c)}
  win(x,y,z,w,h,ry=0,c='#3d5566'){const n=[Math.sin(ry)*.04,Math.cos(ry)*.04];this.m('plain').box(x,y-.08,z,w+.24,h+.16,.1,'#f4f1e8',ry);this.m('glass').box(x+n[0],y,z+n[1],w,h,.1,c,ry);return this}
  fence(x0,z0,x1,z1,h=1.8,c='#8d8d88',solidF=true){const L=dist2(x0,z0,x1,z1),a=Math.atan2(x1-x0,z1-z0),n=Math.max(1,Math.round(L/2.6));if(solidF){for(let i=0;i<n;i++){const t=(i+.5)/n;this.brk('fence',lerp(x0,x1,t),lerp(z0,z1,t),a,{sy:h/1.8,sz:L/n/2.6,c})}return this}this.m('plain');for(let i=0;i<=n;i++)this.box(lerp(x0,x1,i/n),0,lerp(z0,z1,i/n),.1,h,.1,c,a);[.25,.6,.97].forEach(k=>this.box((x0+x1)/2,h*k,(z0+z1)/2,.05,.06,L,c,a));return this}
  brk(k,lx,lz,ry=0,o={}){const[X,Z]=this.w(lx,lz);BRK.add(k,X,Z,this.rot+ry,{y:o.y===undefined?undefined:this.y+o.y,...o});return this}
  /* hollow building with real doorways. side: 0 front(+z) 1 left(+x) 2 back(-z) 3 right(-x); ops: [side, offset along wall, width, height, y0, glass] */
  room(x,z,w,d,h,mat,c,ops=[],o={}){const T=.35,y=o.y||0,B=this,ic=o.ic||'#e9e4d6';
    for(let s=0;s<4;s++){const along=s%2?d:w,L=ops.filter(p=>p[0]===s).sort((a,b)=>a[1]-b[1]);const px=t=>s===0?[x+t,z+d/2]:s===2?[x+t,z-d/2]:s===1?[x+w/2,z+t]:[x-w/2,z+t];
      const seg=(a,b,y0,y1,sol)=>{if(b-a<.02||y1-y0<.02)return;const[X,Z]=px((a+b)/2),W_=s%2?T:b-a+(s%2?0:.0),D=s%2?b-a:T;this.m(mat).box(X,y+y0,Z,W_,y1-y0,D,c);const n=[[0,-1],[-1,0],[0,1],[1,0]][s];this.m('plain').box(X+n[0]*(T/2+.02),y+y0,Z+n[1]*(T/2+.02),s%2?.03:W_,y1-y0,s%2?D:.03,ic);if(sol){const[a2,b2]=this.w(X,Z);solid(a2,b2,W_/2,D/2,this.rot,this.y+y+y0-(y0?0:.6),this.y+y+y1)}};
      let cur=-along/2;for(const p of L){const a=p[1]-p[2]/2,b=p[1]+p[2]/2,y0=p[4]||0,y1=y0+p[3];seg(cur,a,0,h,1);seg(a,b,0,y0,1);seg(a,b,y1,h,1);if(p[5]){const[X,Z]=px(p[1]);this.m('pane').box(X,y+y0,Z,s%2?.05:p[2],p[3],s%2?p[2]:.05,'#8fb4c4');this.m('plain');[a,b].forEach(q=>{const[u,v]=px(q);this.box(u,y+y0,v,.1,p[3],.1,'#d8d8d4')});const[a2,b2]=this.w(X,Z);solid(a2,b2,(s%2?.1:p[2])/2,(s%2?p[2]:.1)/2,this.rot,this.y+y+y0,this.y+y+y1)}else{this.m('plain');[a,b].forEach(q=>{const[u,v]=px(q);this.box(u,y,v,.42,p[3],.42,'#d8d2c4')})}cur=b}
      seg(cur,along/2,0,h,1)}
    this.m(o.fm||'conc').box(x,y-.3,z,w,.36,d,o.fc||'#c9c2b2');this.plat(x,z,w,d,y+.06);this.m('plain').box(x,y+h-.04,z,w,.1,d,o.cc||'#dcd8cc');{const[X,Z]=this.w(x,z);solid(X,Z,w/2,d/2,this.rot,this.y+y+h-.05,this.y+y+h+.25);W.rooms.push({x:X,z:Z,hw:w/2,hd:d/2,c:this.c,s:this.s,y0:this.y+y-.5,y1:this.y+y+h,n:o.n})}
    const nx=Math.max(1,Math.round(w/8)),nz=Math.max(1,Math.round(d/8));this.m('glow');for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)this.box(x-w/2+(i+.5)*w/nx,y+h-.12,z-d/2+(j+.5)*d/nz,1.8,.06,.35,o.lc||'#fff8e0');return this}
  done(){const g=this.b.group();this.extra.forEach(e=>g.add(e));g.position.set(this.x,this.y,this.z);g.rotation.y=this.rot;W.scene.add(g);this.g=g;return this}
}
let _reb;function rebTex(){return _reb||(_reb=ctex(200,130,(x,w,h)=>{x.fillStyle='#b8202a';x.fillRect(0,0,w,h);const X=(c,t)=>{x.strokeStyle=c;x.lineWidth=t;x.beginPath();x.moveTo(-10,-6.5);x.lineTo(w+10,h+6.5);x.moveTo(w+10,-6.5);x.lineTo(-10,h+6.5);x.stroke()};X('#f4f1ea',32);X('#22306b',23);x.fillStyle='#f4f1ea';const S=(a,b)=>{x.beginPath();for(let i=0;i<10;i++){const r=i%2?3.4:8,q=i*PI/5-PI/2;x.lineTo(a+Math.cos(q)*r,b+Math.sin(q)*r)}x.fill()};S(w/2,h/2);for(let i=1;i<4;i++){const u=i*.145;for(const s of[-1,1])for(const v of[-1,1])S(w/2+s*u*w,h/2+v*u*h)}x.strokeStyle='#f4f1ea';x.lineWidth=5;x.strokeRect(1,1,w-2,h-2)}))}
let _ita;function itaTex(){return _ita||(_ita=ctex(180,120,(x,w,h)=>{['#1f8a43','#f4f2ea','#c8242c'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(i*w/3,0,w/3+1,h)})}))}
let _flag;function flagTex(){return _flag||(_flag=ctex(190,100,(x,w,h)=>{for(let i=0;i<13;i++){x.fillStyle=i%2?'#f2ede2':'#b22234';x.fillRect(0,i*h/13,w,h/13+1)}x.fillStyle='#2b3568';x.fillRect(0,0,76,54);x.fillStyle='#fff';for(let r=0;r<5;r++)for(let c=0;c<7;c++)x.fillRect(5+c*10+(r%2)*4,5+r*10,3,3)}))}
function billboard(x,z,ry,tex){const L=new Loc(x,z,ry);L.m('metal').cyl;L.b.m('metal').cyl(0,-1,0,.5,9.5,'#6b6f73');L.col(0,0,0,1,9,1);L.m('plain').box(0,8,0,16.4,4.6,.5,'#33363a').box(0,7.7,.7,16.4,.12,1,'#555');L.sign(imgTex(tex),0,10.3,.27,16,4.1);L.sign(imgTex(tex),0,10.3,-.27,16,4.1,PI);L.done()}
function buildPlaces(){
  let L;
  /* ---- BIG BASS CAR WASH ---- */
  L=new Loc(-122,-128,0);W.carwash=L;W.rec=L.rec=[];{
    L.slab(0,0,96,68,'#8b8d91');
    const T='#cdbfa6',B='#1f55b5',G='#a6e02a';
    // main hall with a drive-through tunnel along z
    L.m('brick');L.sbox(-7.6,0,-4,7,8.2,26,T).sbox(7.6,0,-4,7,8.2,26,T);L.box(0,6.4,-4,8.4,1.8,26,T);
    for(let i=-7;i<=7;i++){const X=i*1.49,h=8.2+3.4*Math.cos(i/7.6*PI/2);L.m('brick').box(X,8.1,8.7,1.5,h-8.1,.6,T).box(X,8.1,-16.7,1.5,h-8.1,.6,T);L.m('metal').b.add(G_BOX,B,X,h+.05,-4,0,0,-Math.sin(i/7.6*PI/2)*.45,1.75,.35,28.6)}
    L.m('plain').box(0,5.9,9.1,22.3,.4,.3,G);[-11.2,11.2].forEach(x=>L.box(x,6.3,-4,.3,.5,26.4,G));
    // tunnel roof + giant bass mouth
    L.m('plain').box(0,6.2,-4,8.6,.25,26,'#24364c');
    const bass=new Build().m('shiny');
    for(let i=0;i<=18;i++){const a=PI*(i/18),x=Math.cos(a)*5.1,y=Math.sin(a)*5.7;bass.m('shiny').sph(x,y+.1,0,1.25,i%3===0?'#4c7a22':'#5f9430',1,1,1.25);bass.sph(x*.86,y*.86+.1,.75,.62,'#efe3b4');bass.sph(x*.76,y*.77,.35,.5,'#d4707c')}
    bass.sph(-3.9,6.7,.6,1.15,'#7db03d').sph(3.9,6.7,.6,1.15,'#7db03d').sph(-3.9,6.85,1.35,.72,'#f2c21f').sph(3.9,6.85,1.35,.72,'#f2c21f').sph(-3.9,6.9,1.9,.36,'#111').sph(3.9,6.9,1.9,.36,'#111');
    for(let i=0;i<7;i++){bass.add(new THREE.ConeGeometry(.55,2,4),'#41691c',-6.3-.25*Math.sin(i),1+i*.95,-.4,0,0,.9-.12*i)}
    bass.box(-5.2,-.2,.2,2.4,1.1,2,'#efe3b4').box(5.2,-.2,.2,2.4,1.1,2,'#efe3b4');
    const bg=bass.group();bg.position.set(0,0,9.6);L.extra.push(bg);L.col(-5.4,0,9.8,2.2,7,2.6);L.col(5.4,0,9.8,2.2,7,2.6);
    L.sign(imgTex('bb_logo'),0,10.05,9.35,9.4,4.4,0,{glow:1});
    // side wings, vacuum canopies
    L.room(-19,-6,16,18,4.5,'brick',T,[[0,-6.7,1.9,2.7],[0,-1.5,2.6,1.9,1,1],[0,2.4,2.6,1.9,1,1],[0,6,2.2,1.9,1,1]],{fc:'#6f8a58',n:'bboffice'});OFFICE.bass(L);L.m('metal').box(-19,4.6,-6,17,.5,19,B);L.m('plain').box(-19,4.2,3.1,16.2,.3,.2,G);
    for(let i=0;i<5;i++){const z=-20+i*7;L.m('metal').b.add(G_BOX,B,26,4.1,z,0,0,.12,9,.22,6.6);L.m('plain').cyl;L.b.cyl(22.3,0,z,.16,4,G);L.b.cyl(29.7,0,z,.16,3.8,G);L.col(22.3,0,z,.5,4,.5);L.col(29.7,0,z,.5,4,.5);}
    [[-7,13],[7,13],[-7,-20],[7,-20]].forEach(p=>L.brk('post',p[0],p[1],0,{c:G}));for(let i=0;i<5;i++)L.brk('vac',29.2,-18+i*7);[[-11,17],[12,17],[38,12],[38,-12]].forEach(p=>L.brk('bin',p[0],p[1]));
    // inflatable tube man
    W.tubeman=new THREE.Mesh(loft([[0,.7,.7],[2,.6,.6],[4,.5,.5],[5.6,.62,.62],[6.6,.5,.5],[7,.05,.05]],10),new THREE.MeshLambertMaterial({color:0xe33b2e}));W.tubeman.position.set(-40,0,27);W.tubeman.castShadow=true;L.extra.push(W.tubeman);
    L.m('shiny').b.cyl(33,0,28,.12,11,'#ccc');L.sign(flagTex(),34.6,9.8,28,3.2,1.8,0,{two:1});
    L.spot('carwash',-14,14);L.spot('wash_in',0,17);L.spot('wash_mid',0,-4);L.spot('wash_out',0,-25);L.spot('bassdoor',-25.6,6);L.spot('bb_war',0,24);L.spot('bb_a',16,10);L.spot('bb_b',-24,14);L.spot('bb_c',20,-22);L.spot('bb_d',-14,-24);
    L.done();W.rec=null;
    // rotating brushes
    W.brush=[];const bt=new THREE.MeshLambertMaterial({color:0x1b57d8});[[-3.6,2],[3.6,2],[-3.6,-6],[3.6,-6],[-3.6,-13],[3.6,-13]].forEach(p=>{const g=loft([[0,.8,.8],[1,1,1],[2.6,1.05,1.05],[4.2,.95,.95],[5,.7,.7]],9);const pa=g.attributes.position;for(let i=0;i<pa.count;i++){const k=i%2?1.12:.85;pa.setX(i,pa.getX(i)*k);pa.setZ(i,pa.getZ(i)*k)}g.computeVertexNormals();const m=new THREE.Mesh(g,bt);m.position.set(p[0],.3,p[1]);L.g.add(m);W.brush.push(m)});WASH.build(L);
  }
  billboard(-131,-61,.3,'bb_board');billboard(-640,-6,1.1,'bb_board');
  /* ---- LANGHAM CONSTRUCTION ---- */
  L=new Loc(-440,42,PI);W.langham=L;{
    L.slab(0,0,142,114,'#a8683c','conc',.05);L.slab(12,40,70,30,'#86888b');
    const T='#cdb89f';
    // brick office (gable parapet) with metal warehouse behind
    const o=[24,16];L.room(o[0],o[1],26,15,3.9,'brick',T,[[0,0,2.6,2.8],[0,-8,3,1.7,1,1],[0,8,3,1.7,1,1]],{fc:'#8f8a80',n:'lcoffice'});L.m('brick').box(o[0],3.9,o[1],26,4.1,15,T);OFFICE.lang(L,o);L.m('brick').b.gable(o[0],8,o[1]+7.3,26.4,1.4,.5,T);L.m('metal').b.gable(o[0],8,o[1],27,1.5,15.6,'#8d9094');
    for(const x of[-10.2,-5.6,5.6,10.2])L.win(o[0]+x,4.7,o[1]+7.6,1.4,2.3,0,'#1f2a33');
    L.m('metal').box(o[0],3.4,o[1]+8.8,5.4,.25,2.6,'#2d2f33');
    L.room(o[0]+4,o[1]-18,34,21,7.2,'metal','#b9bdc0',[[3,0,5.4,4.9],[2,8,1.7,2.7],[3,-7,2.4,1.4,3.4,1],[3,7,2.4,1.4,3.4,1],[2,-8,3.4,1.2,4.4,1],[1,0,3.4,1.2,4.4,1]],{fc:'#7f8285',ic:'#8d9399',cc:'#5a5f64',n:'lcware'});L.m('metal').b.gable(o[0]+4,7.4,o[1]-18,35,1.7,22,'#8d9094');L.m('metal').box(o[0]-13.1,5,o[1]-18,.5,.7,6,'#5a5f64');
    {const X=o[0]+4,Z=o[1]-18,rk=(x,z,l)=>{L.m('metal');for(const a of[-.65,.65])for(const b of[-1,1])L.box(X+x+a,.05,Z+z+b*(l/2-.1),.1,4,.1,'#d9612a');const R=RNG(x*7+z*3+90|0);for(let k=0;k<3;k++){const y=.12+k*1.35;L.m('metal').box(X+x,y,Z+z,1.4,.08,l,'#3a4046');for(let q=-l/2+.55;q<l/2-.3;q+=1.05)L.m('plain').box(X+x,y+.08,Z+z+q,1.2,.75+R()*.45,.98,['#c39a62','#b08850','#e8e4d8','#8a9aa8','#cfc0a0'][R()*5|0])}L.col(X+x,0,Z+z,1.4,3.6,l)};rk(-6,-5.6,6);rk(-6,5.4,5.4);rk(3,0,8.6);rk(9.4,-1.4,5.2);rk(9.4,5.6,3.4);L.m('wood').sbox(X-12.6,.06,Z-9,3,1.3,1.6,'#c39a62').sbox(X+15.4,.06,Z-4.6,1.8,1.5,1.8,'#b08850').sbox(X+1,.06,Z+6.8,2,1.2,1.6,'#c39a62').sbox(X-1.6,.06,Z-6,1.4,1.3,1.6,'#b08850');L.sign(signTex([['DAYS SINCE LAST ACCIDENT','#222',.6],['ACCIDENT','#b22']],{bg:'#ffd23c'}),X+4,5,Z+10.2,4,1.6,PI);L.sign(signTex([['NOT STOLEN','#fff']],{bg:'#2a6a3a',h:96}),X+13.2,3.4,Z+10.2,3,.7,PI)}
    L.sign(imgTex('lc_logo'),o[0],7.6,o[1]+7.75,5.6,3);
    // monument sign + flag
    L.m('brick').sbox(-14,0,49,1,3.1,1.2,T).sbox(-6,0,49,1,3.1,1.2,T);L.m('plain').sbox(-10,.4,49,7,2.5,.5,'#22262c');L.sign(imgTex('lc_logo'),-10,1.7,49.28,4.6,2.45);L.m('shiny').b.cyl(5,0,47,.1,12,'#ccc');L.sign(flagTex(),6.6,10.8,47,3.2,1.8,0,{two:1});
    // steel frame, 4 storeys
    const S='#7c3f2a',f=[-42,-8];for(let i=0;i<4;i++)for(let j=0;j<3;j++){L.m('metal').box(f[0]-12+i*8,0,f[1]-9+j*9,.55,15.5,.55,S);L.col(f[0]-12+i*8,0,f[1]-9+j*9,.6,15.5,.6)}
    for(let k=1;k<=4;k++){const y=k*3.8;for(let j=0;j<3;j++)L.box(f[0],y,f[1]-9+j*9,24.6,.4,.4,S);for(let i=0;i<4;i++)L.box(f[0]-12+i*8,y,f[1],.4,.4,18.4,S);if(k<4){const w=k===3?12:24;L.m('conc').box(f[0]-(24-w)/2,y+.35,f[1],w,.22,18,'#c2bfb6');L.plat(f[0]-(24-w)/2,f[1],w,18,y+.57);L.m('plain').box(f[0],y+1.4,f[1]+9,24,.08,.08,'#ff7a1c').m('metal')}}
    // ramps up the frame
    L.m('wood').b.add(G_BOX,'#a98254',f[0]+15,2.15,f[1],.243,0,0,2.6,.18,18.6);L.plat(f[0]+15,f[1],2.8,18.4,4.37,0);L.m('wood').box(f[0]+13.4,4.2,f[1]-10.4,6.4,.17,3,'#a98254');L.plat(f[0]+13.4,f[1]-10.4,6.4,3.2,4.37);
    // tower crane
    const c=[-62,-34];const Y='#f0b21c';L.m('conc').sbox(c[0],0,c[1],5,1.1,5,'#b5b2a8');for(const a of[-1,1])for(const b of[-1,1])L.m('metal').box(c[0]+a,1,c[1]+b,.25,30,.25,Y);for(let i=0;i<14;i++)L.box(c[0],2+i*2.1,c[1]+1,2,.15,.15,Y).box(c[0]+1,2+i*2.1,c[1],.15,.15,2,Y);L.col(c[0],0,c[1],2.4,30,2.4);
    const jib=new Build().m('metal');jib.box(12,0,0,38,.25,.3,Y).box(12,1.6,0,34,.2,.2,Y).box(0,0,0,2.4,2.2,2.4,Y).box(-9.5,-1.4,0,3,2.4,2,'#8a8a86').box(1.2,-2.2,1.6,1.8,2,1.8,'#dfe6ea');for(let i=0;i<16;i++)jib.box(-6+i*2.2,0,0,.12,1.7,.12,Y,0,0,(i%2?.7:-.7));jib.box(20,-13,0,.06,13,.06,'#222').box(20,-13.4,0,9,.5,.5,S);
    W.crane=jib.group();W.crane.position.set(c[0],31,c[1]);L.extra.push(W.crane);
    // wet cement pit
    L.m('wood').box(48,0,-36,17,.7,.3,'#a98254').box(48,0,-48,17,.7,.3,'#a98254').box(56.5,0,-42,.3,.7,12,'#a98254').box(39.5,0,-42,.3,.7,12,'#a98254');L.m('shiny').box(48,.05,-42,16.6,.42,11.6,'#8f9090');
    // site clutter
    L.m('wood').sbox(-14,0,-34,5,1.6,2.2,'#c39a62').sbox(-6,0,-36,5,1.1,2.2,'#c39a62');L.m('conc').sbox(-22,0,12,6,.9,.7,'#c9c6bc').sbox(-28,0,30,6,.9,.7,'#c9c6bc');L.m('metal').sbox(56,0,8,9,3,3.2,'#d9612a').sbox(56,0,14,9,3,3.2,'#2f6da8');
    [[-22,24],[0,6],[-52,18],[-20,25],[2,7],[-50,19.4]].forEach(p=>L.brk('drum',p[0],p[1]));[[16,30],[18,30],[20,30],[-34,36],[-32,36],[8,46],[-2,46]].forEach(p=>L.brk('cone',p[0],p[1]));[[-14,20],[-12,-44]].forEach(p=>L.brk('potty',p[0],p[1],.3));
    L.sign(imgTex('lc_board'),-42,12.6,2.4,16,4,0,{two:1});
    L.fence(-70,56,-70,-56).fence(-70,-56,30,-56).fence(34.4,-56,70,-56).fence(70,-56,70,56).fence(70,56,14,56).fence(-14,56,-70,56);
    L.spot('langham',o[0]-7,o[1]+13);L.spot('lang_park',2,36);L.spot('cement',48,-42);L.spot('cement_edge',34,-42);L.spot('bomb1',-46,-2);L.spot('bomb2',-58,-31);L.spot('bomb3',8,-4);L.spot('lang_truck',-4,30,PI);L.spot('lc_a',-20,0);L.spot('lc_b',40,34);L.spot('lc_c',-40,20);L.spot('lc_d',4,-20);L.spot('lang_gate',0,60);
    L.done();
  }
  billboard(-386,-20,2.6,'lc_board');billboard(-196,-330,.2,'lc_board');billboard(420,38,-1.2,'lc_board');
  /* ---- LANGHAM MANSION (Uncle Mark's house) ---- */
  L=new Loc(20,-232,0);W.mansion=L;{
    const Wt='#f4f2ea';
    L.slab(0,22,14,30,'#cfc4ad','conc');L.slab(0,14,34,10,'#cfc4ad','conc');
    L.m('siding').sbox(-9.4,0,-4,5.2,3.6,16,'#e9e6da').sbox(9.4,0,-4,5.2,3.6,16,'#e9e6da').sbox(0,0,-7,14,3.6,10,'#e9e6da');
    L.m('siding').sbox(0,3.6,-4,24,4.4,16,Wt).box(0,8,-4,16,4.6,14,Wt);L.m('plain').box(0,7.9,-4,25,.4,17,'#fff').box(0,12.4,-4,17.6,.5,15.6,'#fff');L.m('shingle').b.hip(0,12.9,-4,17.8,2.6,15.8,'#f0efe9');[-10,10].forEach(x=>L.b.hip(x,8.3,-4,5,1.1,17,'#f0efe9'));
    [-9.4,9.4].forEach(x=>L.m('plain').box(x,.2,4.05,3.8,2.9,.2,'#20242a'));
    // porch and grand stairs
    L.m('plain').box(0,3.3,5.6,9,.3,3.6,'#e8e4d8');L.plat(0,5.6,9,3.8,3.6);[-4.1,4.1].forEach(x=>{L.m('plain').b.cyl(x,3.6,7.1,.3,4.6,'#fff')});L.m('plain').box(0,8.1,5.8,9.6,.6,4,'#fff');L.b.gable(0,8.7,5.9,10,1.7,4.2,'#fff');
    for(let i=0;i<9;i++)L.m('plain').box(0,0,12.6-i*.6,5,.4*(i+1)-.0,.62,'#efece2');L.plat(0,10,5,5.6,3.6,0);[-2.7,2.7].forEach(x=>L.b.add(G_BOX,'#fff',x,2.9,10,.57,0,0,.14,.14,6.6));
    L.m('glass').box(-.75,3.8,4.1,1.3,3,.12,'#4b6675').box(.75,3.8,4.1,1.3,3,.12,'#4b6675');[-9,-5.4,5.4,9].forEach(x=>L.win(x,4.6,4.05,1.7,2.4));[-5,0,5].forEach(x=>L.win(x,9.2,3.05,1.5,2.4));[-8,-3,3,8].forEach(x=>L.win(x,4.6,-12.05,1.8,2.4,PI));
    // back terrace, pool, dock
    L.slab(0,-22,40,17,'#e3d8c2','conc',.12);L.m('shiny').box(-9,-.2,-22,15,.36,8,'#35b6cf');L.m('plain').box(-9,.05,-17.8,16,.14,.6,'#fff').box(-9,.05,-26.2,16,.14,.6,'#fff');
    for(let i=0;i<9;i++)L.m('plain').sbox(-19+i*4.75,0,-31,.4,1,.4,'#fff');L.m('plain').box(0,.95,-31,39,.14,.4,'#fff');
    L.m('wood').box(17,-.3,-45,3,.3,30,'#9c7c55');L.plat(17,-45,3,30,.02);for(let i=0;i<6;i++)L.b.cyl(17+(i%2?1.4:-1.4),-6,-34-i*4.6,.16,7,'#6b563c');
    // hedges + trash cans that say LARGAN
    L.m('plain').sph;[-6.5,6.5].forEach(x=>{L.b.m('plain').sph(x,.9,12,1.5,'#3f6b26',1.7,.8,1);L.col(x,0,12,4.4,1.6,2.4)});L.brk('bin',9,30).brk('bin',10.3,30);
    // Abuela's armchair and table
    const ch='#5a2320';L.m('shiny').box(9,.12,-22.92,1.05,.36,.8,ch).box(9,.12,-23.32,1.4,1.45,.24,ch).box(8.36,.12,-22.92,.24,.66,.95,ch).box(9.64,.12,-22.92,.24,.66,.95,ch);L.m('plain').b.cyl(10.4,.1,-22.5,.4,.6,'#d8cfc4');L.m('shiny').b.cyl(10.3,.7,-22.5,.05,.3,'#1c2a1c').cyl(10.3,1,-22.5,.02,.12,'#6d1d2c');L.b.box(10.55,.7,-22.4,.24,.1,.14,'#7c9a5e');
    L.fence(-42,36,-6,36,1.7,'#2a2c2e').fence(6,36,42,36,1.7,'#2a2c2e').fence(-42,36,-42,-28,1.7,'#2a2c2e').fence(42,36,42,-28,1.7,'#2a2c2e');
    L.spot('mansion',0,20);L.spot('abuela',9,-22.75);L.spot('terrace',4,-20);L.spot('mdock',14,-52);L.spot('mm_a',-14,18);L.spot('mm_b',14,18);L.spot('mm_c',-20,-14);L.spot('mm_d',20,-14);L.spot('mm_gate',0,40);
    L.done();SPOT.abuela.y=L.y+.12;
  }
  /* ---- SHIP & SHORE -> "SHIT N' SNORT" + Circle J ---- */
  L=new Loc(-262,-170,PI/2);{
    L.slab(0,2,78,60,'#8f8f92');for(let i=0;i<9;i++)L.m('plain').box(-26+i*4,.05,12,.14,.05,6,'#d8a52a');
    L.room(-10,-16,38,14,4.2,'metal','#d5d8d6',[[0,.6,2.4,2.7],[0,4,2.6,1.9,.9,1],[0,7.6,2.6,1.9,.9,1],[0,11.2,2.6,1.9,.9,1],[0,15.5,2.6,1.9,.9,1]],{fc:'#b8b09c',n:'snort'});SHOPFIT.snort(L);L.m('metal').box(-10,4.2,-16,38.6,.3,14.6,'#9aa0a0');L.m('metal').box(-1,3.1,-8.2,20,1.5,3.4,'#6d2a2a');L.m('plain');[-10,-4,2,8].forEach(x=>L.b.cyl(x,0,-6.8,.1,3.2,'#ddd'));
    L.sign(signTex([["SHIT N' SNORT",'#f2b21c']],{bg:'#17181a',h:128,font:'"Arial Black",Impact,sans-serif'}),-20,3.2,-8.93,14,2);L.sign(signTex([['GROCERIES • BAIT • TACKLE • OTHER','#eee']],{bg:'#6d2a2a',h:64,w:768}),0,3.9,-6.45,18,1);
    for(let i=0;i<4;i++)L.brk('icebox',-26+i*2,-8.3);[[-13,-7.6],[13,-7.4]].forEach(p=>L.brk('bin',p[0],p[1]));[[-30,20],[0,20],[36,22]].forEach(p=>L.brk('lamp',p[0],p[1]));[17,18.4,19.8].forEach(x=>L.brk('news',x,-7));
    L.m('metal');L.b.cyl(12,0,16,.24,10,'#e0b91f');L.col(12,0,16,.7,9,.7);L.m('plain').box(12,8.6,16,3.6,3.6,.4,'#ddd').box(12,6,16,3,1.8,.4,'#ddd');[.22,-.22].forEach(s=>{L.sign(signTex([["SHIT N'",'#1d4f8f'],['SNORT','#1d4f8f']],{bg:'#f4f4ee'}),12,10.4,16+s,3.4,3.4,s<0?PI:0);L.sign(signTex([['LIVE BAIT','#b22'],['DEAD MEAT','#b22']],{bg:'#fff'}),12,6.9,16+s,2.8,1.6,s<0?PI:0)});
    L.room(28,-15,18,14,4,'brick','#a8785a',[[0,0,2.2,2.6],[0,-5,3,1.9,.9,1],[0,5,3,1.9,.9,1]],{fc:'#d8d4c8',n:'circlej'});SHOPFIT.circlej(L);L.m('plain').box(28,3.2,-7.7,18.6,1.3,.6,'#c2202c').box(28,3.75,-7.6,18.7,.2,.65,'#fff');L.sign(signTex([['CIRCLE J','#fff']],{bg:'#c2202c',h:96}),28,3.85,-7.34,6,1.1);
    L.m('plain').b.cyl(24,0,6,.2,4.6,'#ddd').cyl(34,0,6,.2,4.6,'#ddd');L.m('metal').box(29,4.6,6,15,.7,9,'#c2202c');[24,34].forEach(x=>L.brk('pump',x,8));
    L.spot('ship',-9.4,-19.6);L.spot('ship_door',-9.4,-7);L.spot('ship_milk',4.6,-20.6);L.spot('ship_lot',-14,8);L.spot('circlej',28,-19.2);L.spot('cj_door',28,-6);L.spot('cj_milk',34,-19.6);L.done();
  }
  /* ---- ISLAND RAINBOW ---- */
  L=new Loc(-48,-40,PI);{
    L.slab(0,14,50,14,'#a9a091','conc');const y=1.3,Wd='#9d7f5c';
    L.m('wood').box(0,.4,1,24,y-.4,13,Wd);L.plat(0,1,24,13,y);L.m('siding').sbox(2,y,-6,18,4,8,'#e8c545');L.m('siding').col(0,0,-6,20,1.3,8);
    L.m('metal').b.add(G_BOX,'#4c4f52',0,5.9,0,.09,0,0,26,.25,17);L.m('plain').box(0,5.1,7.4,25,.5,.3,'#f2f0ea');[-11.5,-4,4,11.5].forEach(x=>{L.box(x,y,7,.35,4,.35,'#f2f0ea');L.b.add(G_BOX,'#f2f0ea',x+.7,4.9,7,0,0,.8,1.8,.2,.2)});
    L.sign(imgTex('ir_sign'),-1,5.4,9.3,8.2,3.9);L.m('plain').box(-1,3.3,9.2,8.4,.25,.12,'#1c2d55');
    L.win(5,2.4,-1.95,4,1.7);L.sign(signTex([['WALK-UP','#fff'],['NO REFUNDS','#ff5a5a']],{bg:'#1c2d55'}),0,3.3,-1.93,1.8,1);
    // ramp + rails
    L.m('wood').b.add(G_BOX,Wd,14.6,.65,1.8,-.108,0,0,2.6,.16,12.2);L.plat(14.6,1.8,2.8,12.2,y,0);L.box(13.4,y-.16,-4.5,5,.16,1.6,Wd);L.plat(13.4,-4.5,5,2,y);L.fence;
    for(let i=0;i<=20;i++){const x=-12+i*1.2;if(Math.abs(x)<1.5)continue;L.m('wood').box(x,y,7.4,.09,1,.09,Wd)}L.box(-6.9,y+1,7.4,10.4,.12,.3,Wd).box(6.9,y+1,7.4,10.4,.12,.3,Wd);L.col(-6.9,y,7.4,10.4,1.1,.2).col(6.9,y,7.4,10.4,1.1,.2);
    L.m('wood').box(0,.0,8.3,3,.45,1.6,Wd).box(0,.45,7.9,3,.4,.8,Wd);L.plat(0,8.6,3,2.4,y,0);
    [[-8,3],[-3,3.4],[8,3]].forEach(p=>{L.m('wood').sbox(p[0],y,p[1],2,.8,1,'#b9966b');L.box(p[0],y,p[1]+1.1,2,.45,.4,'#b9966b').box(p[0],y,p[1]-1.1,2,.45,.4,'#b9966b')});
    // big snow cone on the roof
    L.m('shiny').b.add(new THREE.ConeGeometry(1.1,2.8,14),'#fff',-9,8,-3,PI,0,0);[['#e4262c',-.55],['#f7d11e',0],['#1e6fe0',.55]].forEach(c=>L.b.sph(-9+c[1],9.7,-3,.85,c[0]));
    // green arms crates round the back
    L.m('wood').sbox(-6,0,-13,2.4,1.1,1.2,'#5d6b38').sbox(-3,0,-13,2.4,1.1,1.2,'#5d6b38').box(-4.6,1.1,-13,2.4,1,1.1,'#66743e');
    L.spot('rainbow',5,.2);L.spot('coleman',3.4,-.9);L.spot('maisie',6.4,-.9);L.spot('rainbow_lot',0,17);L.spot('rainbow_back',-4,-17);L.done();
  }
  /* ---- CHURCH + BASKETBALL COURT ---- */
  L=new Loc(235,100,PI);{
    L.room(-22,-8,14,30,6.4,'siding','#cbbf9d',[[0,0,2.6,3]],{fc:'#8a3a34',n:'church'});SHOPFIT.church(L);L.m('shingle').b.gable(-22,6.6,-8,31,3,15,'#6c6a66',PI/2);L.m('wood').box(-14.2,3.2,-8,2,.2,30,'#6b563c');for(let i=0;i<7;i++){L.m('plain').box(-13.3,0,-22+i*4.7,.18,6.4,.18,'#d8d0bc');L.win(-14.95,4,-20+i*4.4,1.3,1.6,PI/2);L.win(-14.95,.9,-20+i*4.4,1.3,1.6,PI/2)}L.m('wood').box(-13.3,4.2,-8,.12,.12,30,'#6b563c');
    L.m('plain').box(-22,6,10,.35,8.4,.35,'#eee').box(-22,12,10,2.6,.35,.35,'#eee');
    L.m('metal').sbox(20,0,-18,30,6,18,'#c9c2ae');L.b.gable(20,6,-18,30.6,3.4,19,'#a9a28f');L.m('siding').box(20,0,-7.4,14,4.6,3.4,'#b9ab8d');L.m('shingle').b.gable(20,4.6,-7.4,15,2.2,4,'#a9a28f');
    L.slab(18,14,26,17,'#b5b0a6','conc',.1);L.m('plain').box(18,.09,14,25,.04,.12,'#fff').box(18,.09,5.7,25,.04,.12,'#fff').box(18,.09,22.3,25,.04,.12,'#fff').box(5.5,.09,14,.12,.04,16.6,'#fff').box(30.5,.09,14,.12,.04,16.6,'#fff');
    [5.2,30.8].forEach((x,i)=>{const s=i?-1:1;L.brk('hoop',x,14,i?-PI/2:PI/2)});
    L.sign(signTex([['BELIEVERS BAPTIST'],['PARKING BY FAITH ONLY','#b22']],{bg:'#fff'}),4,1.9,31,4,2,0,{two:1});L.m('wood').box(2.2,0,31,.15,1.2,.1,'#6b563c').box(5.8,0,31,.15,1.2,.1,'#6b563c');
    for(let i=0;i<16;i++)L.brk('post',-30+i*4,34,0,{c:'#8a6a48'});for(let i=0;i<4;i++)L.brk('bench',9+i*6,24.4);
    L.spot('court',18,14);L.spot('church',0,24);L.done();
  }
  /* ---- FORT GAINES ---- */
  L=new Loc(1326,232,.2);{
    const Bk='#9c5a40',R=46,P=[];for(let i=0;i<5;i++){const a=i/5*TAU+.3;P.push([Math.sin(a)*R,Math.cos(a)*R])}
    for(let i=0;i<5;i++){const a=P[i],b=P[(i+1)%5],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,ang=Math.atan2(b[0]-a[0],b[1]-a[1]),Ln=dist2(a[0],a[1],b[0],b[1]);
      const seg=(t0,t1)=>{const x=lerp(a[0],b[0],(t0+t1)/2),z=lerp(a[1],b[1],(t0+t1)/2);L.m('brick').box(x,-1,z,3,5.4,Ln*(t1-t0),Bk,ang);L.col(x,-1,z,3,5.4,Ln*(t1-t0),ang);L.plat(x,z,3,Ln*(t1-t0),4.4,undefined,ang);L.m('conc').box(x,4.4,z,3.4,.25,Ln*(t1-t0),'#b9aa92',ang)};
      if(i===2){seg(0,.44);seg(.56,1);L.m('brick').box(mx,3.2,mz,3.2,1.6,Ln*.13,Bk,ang)}else seg(0,1);
      L.m('brick').b.add(new THREE.CylinderGeometry(6.4,6.8,5.8,5),Bk,a[0]*1.05,1.9,a[1]*1.05,0,i/5*TAU+.3);const[X,Z]=L.w(a[0]*1.05,a[1]*1.05);solidCyl(X,Z,6,L.y-1,L.y+4.7);platform(X,Z,4.6,4.6,0,L.y+4.8);
      // cannon
      L.m('metal').b.add(new THREE.CylinderGeometry(.22,.38,3.2,8),'#22242a',a[0]*1.08,5.7,a[1]*1.08,PI/2-.12,Math.atan2(a[0],a[1]),0);L.m('wood').box(a[0]*1.03,4.8,a[1]*1.03,1.3,.6,1.6,'#5e4327',Math.atan2(a[0],a[1]))}
    L.m('brick').sbox(-4,0,-14,16,4.2,7,'#8a4f38').sbox(20,0,-4,7,4,12,'#8a4f38').sbox(-22,0,6,6,3.6,10,'#8a4f38');L.m('conc').sbox(2,0,18,20,1.7,8,'#8e8a80').box(-4,4.2,-14,16.6,.3,7.6,'#7a766c').box(20,4,-4,7.6,.3,12.6,'#7a766c').box(-22,3.6,6,6.6,.3,10.6,'#7a766c');[-8,-4,0].forEach(x=>L.m('plain').box(x,0,-10.45,1.8,2.7,.15,'#1b1512'));
    L.m('conc').box(0,.02,2,2.4,.08,44,'#cbbfa4');L.m('shiny').b.cyl(6,0,4,.14,14,'#ddd');L.sign(signTex([['ALABAMA','#b22']],{bg:'#fff'}),7.7,12.6,4,3.2,1.8,0,{two:1});
    L.m('wood').b.add(G_BOX,'#7d6242',-17,2.2,-22,.36,.6,0,2.6,.2,12.6);L.plat(-17,-22,2.6,12.4,4.6,0,.6);
    W.fort=L;L.spot('fort_capo',-9,8);L.spot('fort_an',-6,5.4);L.spot('fort_ma',-12.4,5.8);L.spot('fort',0,2);L.spot('fort_a',10,10);L.spot('fort_b',-10,-4);L.spot('fort_c',12,-10);L.spot('fort_d',-12,14);{const a=P[2],b=P[3];L.spot('fort_gate',(a[0]+b[0])/2*1.35,(a[1]+b[1])/2*1.35)}L.done();
  }
  /* ---- AQUARIUM / SEA LAB ---- */
  L=new Loc(1205,78,0);{
    L.slab(0,20,80,18,'#8d8b86');const G='#4d8a78';L.m('metal').sbox(-6,0,-6,34,7,20,G);L.b.gable(-6,7,-6,35,3.6,21,'#3f7a69');L.m('siding').sbox(-10,7,-6,20,2.6,8,'#dfe6e0');L.m('metal').b.gable(-10,9.6,-6,21,1.6,9,'#3f7a69');
    L.m('metal');const r='#c2452e';for(const x of[13,16.5,20])for(const z of[2,7])L.box(x,0,z,.35,11,.35,r);for(const y of[4.5,8,11])L.box(16.5,y,2,7.4,.3,.3,r).box(16.5,y,7,7.4,.3,.3,r).box(13,y,4.5,.3,.3,5.3,r).box(20,y,4.5,.3,.3,5.3,r);L.b.gable(16.5,11.3,4.5,7.6,1.4,5.6,r);L.col(16.5,0,4.5,7.4,11,5.4);
    L.m('siding').sbox(33,0,-2,14,4,10,'#6f938c');L.m('shingle').b.gable(33,4,-2,15,2.2,11,'#9b9384');for(let i=0;i<5;i++)L.win(28+i*2.5,1.2,3.05,1.6,1.7);
    // round white lattice tank
    for(let i=0;i<14;i++){const a=i/14*TAU;L.m('plain').box(-34+Math.cos(a)*9,0,-8+Math.sin(a)*9,.35,11,.35,'#f2f2f2');}[4,8,11].forEach(y=>L.b.add(new THREE.TorusGeometry(9,.25,5,20),'#f2f2f2',-34,y,-8,PI/2));L.m('shiny').b.cyl(-34,0,-8,7,5.6,'#4fa6b8',7,18);{const[X,Z]=L.w(-34,-8);solidCyl(X,Z,9,L.y,L.y+11)}
    L.m('plain');[[-3,14],[3,14],[-3,18],[3,18]].forEach(p=>L.b.cyl(p[0],0,p[1],.15,2.8,'#d8b566'));L.m('metal').b.add(new THREE.ConeGeometry(5.4,2,4),'#c9ced2',0,3.8,16,0,PI/4);
    L.sign(signTex([['DAUPHIN ISLAND AQUARIUM','#fff'],['PLEASE STOP PUNCHING THE STINGRAYS','#ffd94a',.5]],{bg:'#1d4f6f',w:768}),-6,5.4,4.12,14,3);
    L.spot('aquarium',-6,14);L.done();
  }
  /* ---- FACE HOUSES (gated condos whose windows look like faces) ---- */
  L=new Loc(-930,132,PI);{
    L.slab(0,12,140,16,'#77777a');for(let u=0;u<4;u++){const x=-50+u*33;L.m('plain');for(let i=0;i<7;i++)for(const z of[-14,-4])L.box(x-12+i*4,0,z,.4,2.8,.4,'#b59b74');L.m('siding').sbox(x,2.8,-9,26,6.4,11,'#e6e4c4');L.m('metal').b.gable(x,9.2,-9,27,3,12,'#a9aeb0');
      for(let k=0;k<4;k++){const fx=x-9.6+k*6.4;L.m('plain').box(fx-3.15,2.8,-3.4,.15,6.4,.1,'#c8c6a8');[-1.3,1.3].forEach(s=>{L.m('glass').box(fx+s,6.6,-3.45,1.1,1.5,.14,'#27343d');L.m('plain').b.add(G_BOX,'#3a3f42',fx+s,7.9,-3.2,.55,0,s*.12,1.3,.1,.9)});L.m('glass').box(fx,3.7,-3.45,2.7,.9,.14,'#27343d');L.m('plain').b.add(G_BOX,'#3a3f42',fx,4.65,-3.2,.5,0,0,2.9,.1,.7)}}
    L.fence(-72,24,-6,24,1.7,'#1d1f22').fence(6,24,72,24,1.7,'#1d1f22');L.spot('face',0,12);L.spot('face_gate',0,28);L.done();
  }
  /* ---- LITTLE HOUSES (six candy-coloured cottages) + covered boat slips ---- */
  L=new Loc(-196,-452,-PI/2);{
    L.slab(0,14,78,10,'#b8b1a2','conc');['#e9c45a','#5f7f98','#58c8c0','#d1b083','#e88878','#a6b93c'].forEach((c,i)=>{const x=-27+i*9.4;L.m('conc').box(x,0,0,6,.8,9,'#aaa69a');L.m('siding').sbox(x,.8,0,6,6.4,9,c);L.m('metal').b.gable(x,7.2,0,9.8,3.4,6.8,'#a3a19a',PI/2);L.m('siding').b.gable(x,7.2,4.3,.5,3.0,6,c,PI/2);L.m('wood').b.add(G_BOX,'#d8d0c0',x+1.4,.5,6,.42,0,0,1.6,.15,2.6);L.plat(x+1.4,5.6,1.6,2.2,.8,0);L.m('plain').box(x+1.4,.8,4.55,1.1,2.2,.1,'#f4f1e8');L.b.add(G_BOX,'#2f4a52',x+1.4,3.4,5,.35,0,0,2,.1,1.2);L.win(x-1.4,1.8,4.5,1,1.4);L.win(x-1.3,4.9,4.5,1,1.4);L.win(x+1.3,4.9,4.5,1,1.4)});
    L.spot('little',0,12);L.done();
  }
  /* ---- REPAIR SHOP ---- */
  L=new Loc(-152,-250,-PI/2);{
    L.slab(0,0,42,48,'#6b6b6c');L.room(0,-12,30,14,6.4,'metal','#b8552c',[[0,-9,6.6,4.8],[0,0,6.6,4.8],[0,9,6.6,4.8]],{fc:'#77736a',ic:'#8a8a86',n:'rusty'});SHOPFIT.rusty(L);L.b.gable(0,6.4,-12,31,2.2,15,'#5d6063');
    L.sign(signTex([["RYAN'S",'#c0201c'],['TRUCK REPAIR','#1a1612',.72]],{bg:'#efe2c4',w:768}),0,6.4,-4.8,14,3.4);
    L.m('plain');for(let i=0;i<4;i++)L.b.add(new THREE.TorusGeometry(.42,.2,6,12),'#17181a',-16,.25+i*.42,2,PI/2);L.b.cyl(16,0,-2,.4,1.1,'#2f6da8').cyl(17,0,-1,.4,1.1,'#b22');
    L.spot('repair',0,2);L.spot('repair_out',0,14);L.done();
  }
  /* ---- TRUCK DEALER ---- */
  L=new Loc(-268,-300,PI/2);{
    L.slab(0,0,50,46,'#7c7c7e');L.m('siding').sbox(-12,0,-16,18,4.6,10,'#e8e6de');L.m('metal').box(-12,4.6,-16,19,.5,11,'#8a1f1f');for(let i=0;i<4;i++)L.win(-18+i*4,1,-10.95,2.8,2.4);
    L.sign(signTex([["BUBBA'S",'#ffd23c'],["LIFTED LUV TRUCKS",'#fff',.55]],{bg:'#8a1f1f'}),-12,6.4,-10.9,11,3.2);L.m('plain');for(let i=0;i<8;i++){L.b.cyl(-22+i*6.3,0,21,.07,4,'#ccc');L.box(-22+i*6.3+.5,3.3,21,1,.6,.05,['#d33','#fff','#36c'][i%3])}
    L.spot('dealer',-12,-8);L.spot('dealer_out',6,14);L.spot('show1',8,-4);L.spot('show2',16,-4);L.done();
  }
  /* ---- BOAT STORE + marina ---- */
  L=new Loc(-300,-610,-PI/2);{
    L.slab(0,6,44,30,'#b5ae9d','conc');L.m('metal').sbox(-10,0,-8,18,6,14,'#3b7fa6');L.b.gable(-10,6,-8,19,2.2,15,'#e8e8e4');L.sign(signTex([['DAUPHIN MARINE','#fff'],['FAST BOATS • SLOW FINANCING','#ffd94a',.5]],{bg:'#17344f',w:768}),-10,5.2,-.88,13,2.8);L.win(-14,1,-.95,3,2.2);L.win(-6,1,-.95,3,2.2);
    L.m('wood').box(8,-.4,-36,3,.35,46,'#9c7c55');L.plat(8,-36,3,46,-.02);for(let i=0;i<9;i++)L.b.cyl(8+(i%2?1.4:-1.4),-6,-16-i*5,.16,7.2,'#6b563c');
    W.marina=L;L.spot('boats',-10,2);L.spot('boat_slip',14,-46);L.spot('boat_slip2',2,-46);L.done();
  }
  /* ---- Langham Charters dock (Jose) ---- */
  L=new Loc(-330,-520,-PI/2);{
    L.m('siding').sbox(-8,0,2,7,3.4,6,'#e9ecee');L.m('metal').b.gable(-8,3.4,2,7.8,1.8,7,'#1c2d55');L.sign(signTex([['LANGHAM CHARTERS','#f4ecd8'],['you catch it • we clean it • no questions','#9fc0e8',.45]],{bg:'#1b2748',w:768,font:'Georgia,serif',weight:'italic bold'}),-8,4.4,5.6,8,2,0);L.m('wood').box(-11,0,5.5,.2,3.6,.2,'#ddd').box(-5,0,5.5,.2,3.6,.2,'#ddd');
    L.m('wood').box(4,-.4,47,3.2,.35,82,'#9c7c55');L.plat(4,47,3.2,82,-.02);for(let i=0;i<14;i++)L.b.cyl(4+(i%2?1.5:-1.5),-6,10+i*6,.16,7.4,'#6b563c');
    L.spot('jose',2,6);L.spot('jose_dock',4,80);L.spot('jose_boat',9.4,84);L.done();
  }
  /* ---- police / clinic / trailers / safehouse / mud pit / water tower ---- */
  L=new Loc(-330,-118,0);{L.slab(0,12,46,14,'#77777a');L.room(0,-6,28,14,4.4,'brick','#a89a84',[[0,0,2.4,2.7],[0,-6,2.6,1.8,1.1,1],[0,6,2.6,1.8,1.1,1]],{fc:'#a8a498',n:'police'});SHOPFIT.police(L);L.m('metal').b.hip(0,4.6,-6,30,2.2,16,'#4a4d52');L.sign(signTex([['DAUPHIN ISLAND SHERIFF','#f1d27a'],['"WE KNOW YOUR MAMA"','#fff',.5]],{bg:'#1c2d3a',w:768}),0,4.2,1.15,12,2.2);L.spot('police',0,8);L.spot('sheriffin',-6.5,-9.2);L.spot('scotty',7.2,-7.2);L.spot('dispatch',0,-7.6);L.spot('police_out',14,14);L.done()}
  L=new Loc(110,-128,0);{L.slab(0,10,50,14,'#8d8b86');L.room(0,-6,26,14,4.2,'siding','#dfe8ea',[[0,0,2.4,2.7],[0,-7,3,1.8,1.1,1],[0,7,3,1.8,1.1,1]],{fc:'#cfe0e0',n:'clinic'});SHOPFIT.clinic(L);L.m('shingle').b.hip(0,4.4,-6,28,2.4,16,'#5a6b78');L.sign(signTex([['URGENT CARE','#c22'],['& BAIT SHOP','#234',.7]],{bg:'#fff'}),0,4.4,1.2,9,3);L.spot('clinic',0,6);L.done()}
  const trailer=(L,x,z,c,ry=0)=>{L.m('metal').box(x,.6,z,12,3,4,c,ry);L.col(x,0,z,12,3.6,4,ry);L.m('metal').box(x,3.6,z,12.4,.2,4.4,'#8d9094',ry);L.m('plain').box(x,.05,z,11.6,.6,3.7,'#4a443c',ry);if(!ry){[-4,3.6].forEach(q=>L.win(x+q,1.6,z+2.02,1.6,1.1));L.m('plain').box(x,.7,z+2.03,1,2.1,.1,'#cfc6b0');L.m('wood').box(x,0,z+3,2.4,.5,2,'#8b6f4c');L.plat(x,z+3,2.4,2,.5)}};
  L=new Loc(-1480,28,0);{trailer(L,-6,-4,'#d9a8b8');trailer(L,-26,-6,'#cfd6c0');trailer(L,20,-6,'#d8d2b8');trailer(L,40,-4,'#b9c8d6');L.sign(signTex([['CAC MANOR','#b0307a'],['NO SOLICITORS (unless holding)','#444',.45]],{bg:'#fbeef4',w:768}),-6,4.6,-1.9,6,1.4);for(let i=0;i<9;i++){L.m('plain').b.sph(-12+i*1.7,.75,3+(i%3),.28,'#ff6fb0',1.4,.9,.8);L.b.cyl(-12+i*1.7,0,3+(i%3),.03,.6,'#e8a')}L.m('plain').sbox(8,0,4,1.8,1.6,1,'#e8e8e4').sbox(30,0,3,3,1,1.2,'#7a4a3a');L.spot('cac',-6,3.8);L.spot('cac_lot',4,18);L.done()}
  L=new Loc(-560,-150,0);{L.slab(6,10,14,14,'#a9a091','conc');trailer(L,-2,-4,'#c9b98e');L.sign(signTex([['LANGAN','#5a3a1c']],{bg:'#d8c39a',h:96}),-2,4.1,-1.9,3,.6);L.brk('cooler',8,-4).brk('bin',10,-3).brk('mail',11,19);L.spot('safe',-2,2.6);L.spot('safe_out',8,10);L.done()}
  L=new Loc(-20,428,0);{L.m('shiny').box(0,-.2,0,70,.24,40,'#5a3a20');L.m('conc').box(0,-.25,0,96,.2,64,'#7a5230');for(let i=0;i<34;i++){const a=i/34*TAU;L.m('plain').b.add(new THREE.TorusGeometry(.5,.24,6,10),'#17181a',Math.cos(a)*52,.24,Math.sin(a)*33,PI/2)}[[-14,-6],[12,8]].forEach(p=>{L.m('conc').b.add(G_BOX,'#7a5230',p[0],.7,p[1],-.2,0,0,9,.5,9);L.plat(p[0],p[1],9,9,0,1.9)});L.sign(signTex([["PORKER'S MUD HOLE",'#ffd23c'],['sign the waiver. you cant read it, its muddy','#fff',.4]],{bg:'#3d2614',w:768}),0,4.4,-34,12,3,0,{two:1});L.m('wood').box(-5.4,0,-34,.3,3,.3,'#6b563c').box(5.4,0,-34,.3,3,.3,'#6b563c');L.spot('mud',0,-24);L.spot('mud_mid',4,4);L.done()}
  L=new Loc(-226,-62,0);{L.m('shiny');for(let i=0;i<5;i++){const a=i/5*TAU;L.b.add(new THREE.CylinderGeometry(.3,.35,26,6),'#dfe6ea',Math.cos(a)*4.6,13,Math.sin(a)*4.6,-Math.sin(a)*.05,0,Math.cos(a)*.05);const[X,Z]=L.w(Math.cos(a)*5,Math.sin(a)*5);solidCyl(X,Z,.5,L.y,L.y+20)}L.b.cyl(0,0,0,.8,26,'#dfe6ea');L.b.sph(0,29,0,6.6,'#e8eef0',1,.72,1,18);L.sign(signTex([['DAUPHIN ISLAND','#1d4f8f'],['POP. ENOUGH','#b22',.5]],{bg:'#e8eef0',w:768}),0,29,6.7,8,2.2);L.done()}
  /* ---- bird sanctuary trail, shell mounds ---- */
  {const b=new Build(),R=RNG(5);for(let i=1;i<TRAIL.length;i++){const a=TRAIL[i-1],c=TRAIL[i],Ln=dist2(a[0],a[1],c[0],c[1]),ang=Math.atan2(c[0]-a[0],c[1]-a[1]),n=Math.ceil(Ln/2.4);let top=-9;for(let k=0;k<=8;k++)top=Math.max(top,terrH(lerp(a[0],c[0],k/8),lerp(a[1],c[1],k/8)));
      const y=Math.max(top,.6)+.35;platform((a[0]+c[0])/2,(a[1]+c[1])/2,1.35,Ln/2+.9,ang,y);
      b.m('wood').box((a[0]+c[0])/2,y-.14,(a[1]+c[1])/2,2.7,.14,Ln+1.7,'#a08763',ang);for(let k=0;k<=n;k++){const x=lerp(a[0],c[0],k/n),z=lerp(a[1],c[1],k/n);b.box(x,y,z,2.72,.02,.06,'#4c3c28',ang);[-1.3,1.3].forEach(s=>{if(k%2===0)b.box(x+Math.cos(ang)*s,y-1.4,z-Math.sin(ang)*s,.13,2.4,.13,'#7d6547',ang)})}
      [-1.3,1.3].forEach(s=>[.5,1].forEach(q=>b.box((a[0]+c[0])/2+Math.cos(ang)*s,y+q-.06,(a[1]+c[1])/2-Math.sin(ang)*s,.08,.12,Ln,'#8b7350',ang)))}
    b.m('wood');[[794,250],[885,326]].forEach(p=>{const y=Math.max(terrH(p[0],p[1]),.7)+.4;b.box(p[0],y-.2,p[1],11,.2,11,'#a08763');platform(p[0],p[1],5.5,5.5,0,y)});
    W.scene.add(b.group());
    L=new Loc(868,88,-.5+PI);L.m('wood').box(-2.6,0,0,.4,3.2,.4,'#6b4a2c').box(2.6,0,0,.4,3.2,.4,'#6b4a2c').box(0,1.2,.1,5.6,1.7,.16,'#a06c3a');L.sign(signTex([['DOLPHIN ISLAND','#3a2210'],['BIRD SANCTUARY','#3a2210']],{bg:'#b98148',font:'Georgia,serif',weight:'bold'}),0,2.05,.2,5.4,1.6);L.done();
    SPOT.sanctuary={x:862,z:88,y:terrH(862,88),r:0};SPOT.titi={x:796,z:248,y:groundAt(796,248,9,9),r:-.6};SPOT.heron={x:884,z:325,y:groundAt(884,325,9,9),r:PI};
    // shell mounds (NE maritime forest)
    const m=new Build();m.m('conc');[[372,-116,13,4],[394,-100,9,2.8],[352,-100,8,2.4]].forEach(p=>{const y=terrH(p[0],p[1]);m.add(new THREE.SphereGeometry(1,20,8,0,TAU,0,PI/2),'#d9d2be',p[0],y-.3,p[1],0,0,0,p[2],p[3],p[2]);for(let r=p[2],i=0;i<6;i++){const q=p[2]*Math.sqrt(1-Math.pow((i+1)/6.6,2));platform(p[0],p[1],q*.7,q*.7,0,y-.3+p[3]*(i+1)/6.6);platform(p[0],p[1],q*.95,q*.35,0,y-.3+p[3]*(i+1)/6.6);platform(p[0],p[1],q*.35,q*.95,0,y-.3+p[3]*(i+1)/6.6)}});for(let i=0;i<400;i++){const a=R()*TAU,r=Math.sqrt(R())*22,x=374+Math.cos(a)*r,z=-108+Math.sin(a)*r;m.m('plain').sph(x,groundAt(x,z,30,30)+.04,z,.12+R()*.12,R()<.5?'#f2ead6':'#cfc3a6',1.3,.5,1,5)}W.scene.add(m.group());
    SPOT.mounds={x:372,z:-134,y:terrH(372,-134),r:0};SPOT.moundtop={x:372,z:-116,y:groundAt(372,-116,30,30),r:0};
  }
  SPOT.airstrip={x:-720,z:-316,y:terrH(-720,-316),r:0};SPOT.westend={x:-2300,z:150,y:terrH(-2300,150),r:0};SPOT.pelican={x:215,z:1235,y:2,r:0};
}
/* ================= residential houses (instanced) ================= */
function houseTypes(){
  const mk=(f)=>{const b=new Build();f(b);return b.geos()};const W_='#ffffff';
  const win=(b,x,y,z,ry=0)=>{b.m('plain').box(x,y-.08,z,1.35,1.5,.1,'#f4f1e8',ry);b.m('glass').box(x+Math.sin(ry)*.05,y,z+Math.cos(ry)*.05,1.1,1.3,.08,'#3d5566',ry)};
  const stilts=(b,w,d,h)=>{b.m('plain');for(let i=0;i<4;i++)for(let j=0;j<3;j++)b.box(-w/2+.3+i*(w-.6)/3,-1.2,-d/2+.3+j*(d-.6)/2,.32,h+1.2,.32,'#a28c6a')};
  const stair=(b,x,z,h)=>{const n=7;b.m('wood');for(let i=0;i<n;i++)b.box(x,h*(i+1)/n-.12,z+n*.42-i*.42,1.4,.12,.42,'#b59b74')};
  return[
    {hw:4.6,hd:4.4,h:7.4,g:mk(b=>{stilts(b,9,8.6,2.8);b.m('siding').box(0,2.8,-.8,9,3.4,7,W_);b.m('wood').box(0,2.6,3.6,9,.2,2,'#b59b74');[-4.3,0,4.3].forEach(x=>b.m('plain').box(x,2.8,4.5,.16,3,.16,'#f4f1e8'));b.m('plain').box(0,3.7,4.5,8.8,.1,.1,'#f4f1e8');b.m('metal').gable(0,6.1,.2,9.8,2.4,9.8,'#a9aeb0');stair(b,3.2,4.7,2.8);b.m('plain').box(0,2.8,2.72,1,2.2,.1,'#7a3a2a');win(b,-2.7,3.9,2.7);win(b,2.7,3.9,2.7);[-2.5,1.5].forEach(z=>{win(b,4.5,3.9,z,PI/2);win(b,-4.5,3.9,z,-PI/2)})})},
    {hw:4.2,hd:4.4,h:4.4,g:mk(b=>{b.m('conc').box(0,-1,0,8.6,1.3,8.8,'#aaa69a');b.m('siding').box(0,.3,0,8.2,3.1,8.4,W_);b.m('shingle').gable(0,3.4,0,9.4,2.6,10,'#6e645c');b.m('wood').box(0,.1,5,4,.2,1.8,'#b59b74');b.m('plain').box(-1.9,.3,5.7,.14,2.6,.14,'#f4f1e8').box(1.9,.3,5.7,.14,2.6,.14,'#f4f1e8').box(0,.3,4.22,1,2.2,.1,'#2f5a4a');b.m('shingle').gable(0,2.9,5,4.6,1.1,2.2,'#6e645c');win(b,-2.7,1.4,4.2);win(b,2.7,1.4,4.2);[-2,2].forEach(z=>{win(b,4.1,1.4,z,PI/2);win(b,-4.1,1.4,z,-PI/2)})})},
    {hw:3.7,hd:4.6,h:10.6,g:mk(b=>{stilts(b,7.2,9,2.8);b.m('siding').box(0,2.8,-.4,7.2,6,8.2,W_);b.m('metal').gable(0,8.8,-.4,9,2.6,8.2,'#7f8c92',PI/2);b.m('wood').box(0,5.7,4.3,7.2,.16,1.6,'#b59b74').box(0,2.64,4.3,7.2,.16,1.6,'#b59b74');[-3.4,3.4].forEach(x=>b.m('plain').box(x,2.8,5,.16,5.8,.16,'#f4f1e8'));b.m('plain').box(0,6.7,5,7,.1,.1,'#f4f1e8').box(0,3.7,5,7,.1,.1,'#f4f1e8').box(0,2.8,3.74,1.6,2.3,.1,'#dfe8ea');stair(b,-2.4,5.2,2.8);[-2.2,2.2].forEach(x=>[3.9,7].forEach(y=>win(b,x,y,3.7)));[-2.5,1.5].forEach(z=>{win(b,3.6,7,z,PI/2);win(b,-3.6,7,z,-PI/2)})})},
    {hw:6,hd:2.3,h:3.8,g:mk(b=>{b.m('plain').box(0,-.8,0,11.6,1.4,3.7,'#4a443c');b.m('metal').box(0,.6,0,12,2.9,4,W_).box(0,3.5,0,12.3,.2,4.3,'#8d9094');b.m('plain').box(1,.6,2.02,1,2.1,.1,'#cfc6b0');b.m('wood').box(1,-.6,3,2.6,1.1,1.9,'#8b6f4c');win(b,-3.4,1.6,2);win(b,3.8,1.6,2);b.m('plain').box(-4.5,-.4,3.2,1.3,1,.7,'#d8d5cc')})}];
}
function buildHouses(){
  const T=houseTypes(),R=RNG(1234),COL=['#f2e9d0','#b9d6e2','#f0c9a8','#cfe0b8','#f3df8e','#e6b8b0','#dfe3e6','#a8c8b8','#d8c0d8','#f7f4ea','#9cb4c8'];const occ=[];const cells={};
  const free=(x,z,r)=>{for(const h of occ)if(Math.abs(h[0]-x)<h[2]+r&&Math.abs(h[1]-z)<h[2]+r&&dist2(h[0],h[1],x,z)<h[2]+r)return false;return true};
  W.roads.forEach(r=>{if(r.drv)return;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],L=dist2(a[0],a[1],b[0],b[1]);r.acc=r.acc||0;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;for(let t=r.acc;t<L;t+=17){for(const s of[-1,1]){if(R()<.14)continue;
      const west=a[0]<-560,ti=west?(R()<.62?0:2):(R()<.4?1:R()<.35?0:R()<.4?2:3),ty=T[ti],off=r.w+ty.hd+3.2+R()*2.5,x=a[0]+ux*t-uz*s*off,z=a[1]+uz*t+ux*s*off;
      if(inPad(x,z,8)||x>700&&z>60||x<-2560)continue;const rr=Math.max(ty.hw,ty.hd)+.8;if(!free(x,z,rr))continue;const h=terrH(x,z);if(h<1)continue;let ok=true;for(const q of[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]]){const X=x+q[0]*ty.hw,Z=z+q[1]*ty.hw;if(roadDist(X,Z)<1.2||terrH(X,Z)<.7||Math.abs(terrH(X,Z)-h)>1.3){ok=false;break}}if(!ok||dist2(x,z,372,-108)<34)continue;
      occ.push([x,z,rr]);const rot=Math.atan2(uz*s,-ux*s);W.houses.push({x,z,r:rr,rot});
      solid(x,z,ty.hw,ty.hd,rot,h-1,h+ty.h);{const fc=Math.cos(rot),fs=Math.sin(rot),P=(lx,lz)=>[x+lx*fc+lz*fs,z-lx*fs+lz*fc],q=R(),fz=ty.hd+2,ed=off-r.w-.9;if(R()<.55){const[a1,b1]=P(ty.hw-.6,ed);if(roadDist(a1,b1)>.4)BRK.add('mail',a1,b1,rot)}if(R()<.4){const[a1,b1]=P(-ty.hw+.4,ed-.3);if(roadDist(a1,b1)>.4)BRK.add('bin',a1,b1,rot)}if(q<.34&&ed>ty.hd+2)for(let k=-2;k<=2;k++){if(!k)continue;const[a1,b1]=P(k*2.5,ed-.6);if(roadDist(a1,b1)>.7)BRK.add('picket',a1,b1,rot+PI/2)}else if(q<.5){const[a1,b1]=P(ty.hw+1.6,fz-1);BRK.add(R()<.5?'gnome':'grill',a1,b1,rot)}}const c=ti+'_'+Math.floor(x/420)+'_'+Math.floor(z/420);(cells[c]||(cells[c]=[])).push([x,h,z,rot,COL[R()*COL.length|0]])}}r.acc=(17-((L-r.acc)%17))%17}});
  const o=new THREE.Object3D();for(const c in cells){const ty=T[+c[0]],L=cells[c];for(const k in ty.g){const im=new THREE.InstancedMesh(ty.g[k],MATS[k],L.length);L.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.rotation.y=a[3];o.scale.setScalar(1);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,_c.set((k==='siding'||(k==='metal'&&c[0]==='3'))?a[4]:'#fff'))});im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();W.scene.add(im)}}
  // power poles along the main roads
  const b={};W.roads.forEach(r=>{if(!r.m)return;let acc=0;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],q=r.p[i],L=dist2(a[0],a[1],q[0],q[1]),ux=(q[0]-a[0])/L,uz=(q[1]-a[1])/L;for(let t=acc;t<L;t+=42){const x=a[0]+ux*t+uz*7,z=a[1]+uz*t-ux*7;if(roadDist(x,z)<1.2||inPad(x,z,1)||terrH(x,z)<.8)continue;const k=Math.floor(x/500);const B=b[k]||(b[k]=new Build()),y=terrH(x,z),an=Math.atan2(ux,uz);B.box;BRK.add('pole',x,z,an)}acc=(42-((L-acc)%42))%42}});for(const k in b)W.scene.add(b[k].group());
}
function updatePlaces(dt,t){BRK.update(dt);WASH.idle(dt,t);
  if(W.crane&&!W.craneDown)W.crane.rotation.y=Math.sin(t*.06)*1.2+.6;
  if(W.tubeman){W.tubeman.rotation.x=Math.sin(t*5)*.28;W.tubeman.rotation.z=Math.sin(t*3.3)*.4;W.tubeman.scale.y=1+Math.sin(t*7)*.13}
}
