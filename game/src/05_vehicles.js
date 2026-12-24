'use strict';
/* ================= vehicles ================= */
const VT={
  // trucks
  rustbucket:{n:'Rustbucket \'84',cls:'truck',price:0,max:36,acc:12,grip:3.4,hp:260,mass:1,style:'square',lift:.32,wr:.52,col:'#8a4a2c'},
  hogback:{n:'Hogback 1500',cls:'truck',price:6500,max:42,acc:14,grip:4.2,hp:320,mass:1,style:'modern',lift:.12,wr:.44,col:'#b22d2d'},
  dually:{n:'Double-Wide Dually',cls:'truck',price:14000,max:41,acc:15,grip:4.6,hp:460,mass:1.5,style:'dually',lift:.14,wr:.44,col:'#e8e6e0'},
  heavychevy:{n:'Heavy Chubby 2500',cls:'truck',price:18500,max:47,acc:17,grip:4.6,hp:420,mass:1.3,style:'crew',lift:.3,wr:.52,col:'#22335c'},
  minitruck:{n:'Slammed Lil Bubba',cls:'truck',price:9000,max:52,acc:19,grip:5.4,hp:220,mass:.7,style:'mini',lift:-.08,wr:.33,col:'#e0b020'},
  widowmaker:{n:'Widowmaker (Monster)',cls:'truck',price:42000,max:45,acc:18,grip:3.8,hp:800,mass:2.2,style:'square',lift:1.05,wr:.98,col:'#5a1f8a',monster:1},
  copper:{n:'Sheriff Interceptor',cls:'truck',price:0,max:47,acc:18,grip:5,hp:380,mass:1.2,style:'crew',lift:.12,wr:.45,col:'#f0eee6',cop:1},
  humvee:{n:'Army Humvee',cls:'truck',price:0,max:46,acc:17,grip:5,hp:620,mass:1.7,style:'square',lift:.34,wr:.56,col:'#94875f',cop:1,army:1},
  tank:{n:'M1 Abrams (Borrowed)',cls:'tank',price:0,max:17,acc:9,grip:7,hp:1900,mass:9,col:'#94875f',wr:.35,cop:1,army:1},
  langtruck:{n:'Langham Work Truck',cls:'truck',price:0,max:44,acc:16,grip:4.6,hp:440,mass:1.3,style:'crew',lift:.16,wr:.48,col:'#f2f2f0',lang:1},
  porkertruck:{n:'Porker\'s Mud Queen',cls:'truck',price:0,max:47,acc:18,grip:4.2,hp:600,mass:1.6,style:'crew',lift:.62,wr:.72,col:'#1f2850',beacons:1,mud:1},
  mafiatruck:{n:'Black Tie Dually',cls:'truck',price:0,max:49,acc:19,grip:5,hp:520,mass:1.4,style:'crew',lift:.06,wr:.46,col:'#0d0e12',mafia:1},
  basstruck:{n:'Bass Boss Hauler',cls:'truck',price:0,max:46,acc:17,grip:4.6,hp:440,mass:1.3,style:'modern',lift:.22,wr:.5,col:'#1f55b5',bass:1},
  cement:{n:'Langham Cement Mixer',cls:'truck',price:0,max:27,acc:8,grip:4,hp:520,mass:3,style:'mixer',lift:.2,wr:.55,col:'#f2f2f0'},
  conetruck:{n:'Snow Cone Truck',cls:'truck',price:0,max:36,acc:12,grip:4,hp:520,mass:1.8,style:'cone',lift:.08,wr:.44,col:'#e8c545'},
  // small
  quad:{n:'Mudbug 4-Wheeler',cls:'quad',price:3500,max:34,acc:19,grip:5,hp:150,mass:.4,col:'#c22d2d',wr:.32},
  golf:{n:'Golf Cart (Lifted)',cls:'golf',price:2200,max:21,acc:9,grip:5,hp:130,mass:.4,col:'#e8e6da',wr:.3},
  // boats
  skiff:{n:'Mud Minnow Skiff',cls:'boat',price:4000,max:36,acc:13,hp:200,mass:.7,L:5,Wd:1.9,col:'#5d6b38',eng:1},
  bay:{n:'Redfish Reaper',cls:'boat',price:12000,max:48,acc:18,hp:300,mass:1,L:7,Wd:2.4,col:'#e8e6e0',eng:1,con:1},
  charter:{n:'Langham Charter 32',cls:'boat',price:26000,max:56,acc:20,hp:450,mass:1.4,L:9.4,Wd:2.9,col:'#1b2748',eng:2,con:1,top:1},
  cigar:{n:'Hot Bass\'d 42 (Go-Fast)',cls:'boat',price:60000,max:74,acc:27,hp:420,mass:1.4,L:11,Wd:2.5,col:'#d8246a',eng:3,low:1},
  jetski:{n:'Wet Willie Jet Ski',cls:'boat',price:6000,max:54,acc:26,hp:120,mass:.35,L:3,Wd:1.1,col:'#2bd0c0',ski:1},
  airboat:{n:'Swamp Thang Airboat',cls:'boat',price:15000,max:46,acc:19,hp:240,mass:.7,L:5.4,Wd:2.4,col:'#3f6a3a',air:1},
  copboat:{n:'Sheriff Boat',cls:'boat',price:0,max:50,acc:18,hp:260,mass:1,L:7,Wd:2.4,col:'#f0eee6',eng:2,con:1,cop:1},
  gunboat:{n:'Army Gunboat',cls:'boat',price:0,max:54,acc:20,hp:420,mass:1.3,L:7.6,Wd:2.6,col:'#6a6f4a',eng:2,con:1,cop:1,army:1}
};
const PAINTS=['#b22d2d','#22335c','#e8e6e0','#17181b','#e0b020','#2f7a3a','#5a1f8a','#d8641c','#2bb0c0','#d8246a','#8a4a2c','#8a8f94','#a6e02a','#5d6b38'];

const exGeo=(pts,w,arches=[],bev=.05)=>{const s=new THREE.Shape();pts.forEach((p,i)=>{if(p.a){s.absarc(p.a[0],p.a[1],p.a[2],p.a[3],p.a[4],p.a[5])}else i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1])});const g=new THREE.ExtrudeGeometry(s,{depth:w-bev*2,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:9});g.translate(0,0,-(w-bev*2)/2);g.rotateY(-PI/2);return g};
const beam=(b,a,c,t,col)=>{const d=new V3(c[0]-a[0],c[1]-a[1],c[2]-a[2]),L=d.length();const g=new THREE.BoxGeometry(t,L,t);const q=new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize());g.applyQuaternion(q);b.add(g,col,(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2)};
function cabin(b,z0,z1,r0,r1,y0,y1,w0,w1,crew,open){ // tapered greenhouse
  const p=[];const A=[[-w0,y0,z0],[w0,y0,z0],[w0,y0,z1],[-w0,y0,z1]],B=[[-w1,y1,r0],[w1,y1,r0],[w1,y1,r1],[-w1,y1,r1]];const quad=(a,c,d,e)=>p.push(...a,...c,...d,...a,...d,...e);
  quad(A[1],A[0],B[0],B[1]);quad(A[2],A[1],B[1],B[2]);quad(A[3],A[2],B[2],B[3]);quad(A[0],A[3],B[3],B[0]);b.m('glass').tri(p,'#1b2630');
  b.m('paint').box(0,y1-.03,(r0+r1)/2,w1*2+.08,.09,r1-r0+.1,'#fff');for(let i=0;i<4;i++)beam(b,A[i],B[i],.075,'#fff');const n=crew?2:1;for(const s of[-1,1])for(let i=1;i<=n;i++){const t=crew?i/3*.98:.12;if(!crew)continue;beam(b,[s*w0,y0,lerp(z0,z1-.55,t)],[s*w1,y1,lerp(r0,r1,t)],.085,'#fff')}
}
const _vg={};
function vehGeo(k){
  if(_vg[k])return _vg[k];const T=VT[k],b=new Build(),Ch='#d4d8dc',Dk='#17181a';b.m('paint');
  if(T.cls==='truck'){
    const st=T.style,sq=st==='square',crew=st==='crew'||st==='dually',mini=st==='mini',big=st==='mixer'||st==='cone';
    const Wd=mini?1.7:2.02,fz=mini?1.5:1.86,rz=mini?-1.55:-1.95,ar=mini?.4:.55,cf=1.12,cb=crew?-1.0:mini?-.5:-.55,F=mini?2.35:2.85,R=mini?-2.45:-3,by=.05,belt=sq?.86:.84,hd=sq?.8:.78;
    const front=[[cb,by],[fz-ar,by],{a:[fz,by,ar,PI,0,true]},[F-.02,by],[F,hd-.12],[F-.12,hd],[cf+.05,belt],[cb,belt]];b.add(exGeo(front,Wd),'#fff');
    if(!big){const side=[[R,by+.1],[rz-ar,by],{a:[rz,by,ar,PI,0,true]},[cb-.04,by],[cb-.04,belt-.02],[R,belt-.02]];for(const s of[-1,1]){const g=exGeo(side,.14,[],.03);g.translate(s*(Wd/2-.07),0,0);b.add(g,'#fff')}
      b.box(0,by+.1,R+.04,Wd-.1,belt-.14,.1,'#fff');b.m('plain').box(0,.3,(R+cb)/2,Wd-.24,.06,cb-R-.1,'#2a2b2d');for(const s of[-1,1])b.box(s*(Wd/2-.32),.3,rz,.34,.26,1.1,'#2a2b2d')}
    if(st==='dually')for(const s of[-1,1]){const g=exGeo([[rz-ar-.2,by],[rz-ar,by],{a:[rz,by,ar,PI,0,true]},[rz+ar+.2,by],[rz+ar+.1,by+.62],[rz-ar-.1,by+.62]],.3,[],.04);g.translate(s*(Wd/2+.1),0,0);b.m('paint').add(g,'#fff')}
    const y1=belt+(mini?.5:sq?.6:.62);cabin(b,cb+.05,cf,cb+(sq?.08:.16),cf-(sq?.42:.72),belt-.02,y1,Wd/2-.06,Wd/2-(sq?.13:.2),crew);
    b.m('plain').box(0,-.12,0,Wd-.5,.22,F-R-.8,Dk);
    // grille, lights, bumpers
    b.m('shiny').box(0,.28,F+.005,Wd*.62,.36,.05,Ch);b.m('plain').box(0,.32,F+.025,Wd*.56,.27,.04,Dk);b.m('shiny');for(let i=0;i<3;i++)b.box(0,.36+i*.08,F+.04,Wd*.56,.022,.03,Ch);b.box(0,-.08,F+.08,Wd+.02,.24,.2,Ch).box(0,-.02,R-.08,Wd+.02,.2,.18,Ch);
    b.m('glow');for(const s of[-1,1]){b.box(s*Wd*.4,.32,F+.03,.3,.24,.05,'#fff6d8');b.box(s*(Wd/2-.1),.36,R-.02,.16,.3,.05,'#e01818')}
    for(const s of[-1,1]){b.m('shiny').box(s*(Wd/2+.17),belt+.04,cf-.35,.2,.24,.1,Ch);b.m('plain').box(s*(Wd/2+.01),belt-.2,cb+.35,.03,.04,.16,'#111').box(s*(Wd/2),-.04,(cf+cb)/2,.12,.07,cf-cb,'#2a2b2d')}
    b.m('plain').box(Wd/2+.005,.1,cf-.04,.012,.7,.02,'#111').box(-Wd/2-.005,.1,cf-.04,.012,.7,.02,'#111');
    if(k==='rustbucket'){b.m('plain');const Rr=RNG(3);for(let i=0;i<26;i++){const s=i%2?1:-1;b.box(s*(Wd/2+.004),.02+Rr()*.6,R+.3+Rr()*5,.012,.05+Rr()*.18,.1+Rr()*.4,Rr()<.5?'#5a2c16':'#a8643c')}b.m('paint').box(.0,hd-.02,1.9,1.2,.035,1.2,'#b9a58c')}
    if(T.beacons){b.m('glow');for(let i=0;i<5;i++)b.box(-.5+i*.25,y1+.06,cf-.75,.13,.07,.1,'#ffa21c')}
    if(T.mud){b.m('plain');const Rr=RNG(8);for(let i=0;i<60;i++){const s=i%2?1:-1,z=R+Rr()*5.6;b.sph(s*(Wd/2+.0),.02+Rr()*Rr()*.45,z,.05+Rr()*.1,'#8a4a24',.15,1,1.4,5)}}
    if(T.cop&&!T.army){b.m('glow').box(-.32,y1+.06,.1,.5,.13,.2,'#ff2a2a').box(.32,y1+.06,.1,.5,.13,.2,'#2a5aff');b.m('plain').box(0,.3,F+.2,Wd*.7,.5,.1,Dk);for(const s of[-1,1])b.box(s*(Wd/2+.006),.34,.1,.012,.2,1.9,'#6b4a1c')}
    if(T.lang){b.m('metal');for(const s of[-1,1]){beam(b,[s*.9,belt,R+.2],[s*.9,1.6,R+.3],.07,Dk);beam(b,[s*.9,belt,cb-.2],[s*.9,1.6,cb-.2],.07,Dk);beam(b,[s*.9,1.6,R+.3],[s*.9,1.6,cf-.8],.07,Dk);b.m('plain').box(s*(Wd/2+.006),belt-.2,-2,.012,.06,1.8,'#b8f02a')}b.m('shiny').box(0,.36,cb-.45,1.7,.6,.6,'#c4c8cc').box(.5,1.64,-.9,.4,.06,4,Ch)}
    if(st==='mixer'){b.m('metal').box(0,.1,-2,1.9,.25,3.6,'#3a3d42');b.m('siding').add(loft([[-1.9,.45,.45],[-1.1,1,1],[.3,1.15,1.15],[1.4,.62,.62],[1.75,.5,.5]],14),'#f2f2f0',0,1.5,-2.1,-PI/2+.18);b.m('plain').add(loft([[-.25,1.12,1.12],[.05,1.17,1.17]],14,false),'#b8f02a',0,1.5,-2.1,-PI/2+.18).box(0,.2,-4,.5,1.2,.7,'#3a3d42')}
    if(st==='cone'){b.m('siding').box(0,.1,-1.9,2.1,2.3,3.6,'#e8c545');b.m('plain').box(1.07,1,-1.9,.05,.8,2,'#1b2630').box(1.3,1.85,-1.9,.6,.06,2.2,'#d8242a');b.m('shiny').add(new THREE.ConeGeometry(.55,1.4,12),'#fff',0,3.1,-1.9,PI).sph(-.25,3.9,-1.9,.42,'#e4262c').sph(.25,3.9,-1.9,.42,'#1e6fe0').sph(0,4.05,-1.9,.42,'#f7d11e')}
    T._w=[[Wd/2-.1,fz],[-(Wd/2-.1),fz],[Wd/2-.1,rz],[-(Wd/2-.1),rz]];T._r=2.4;T._L=(F-R)/2+.1;T._W=Wd/2;T._seat=[.42,mini?.24:.33,cf-.98];T._roof=y1;T._F=F;T._R=R;T._belt=belt;T._cf=cf;
  }else if(T.cls==='quad'){b.m('paint').sph(0,.42,.62,.32,'#fff',1.5,.55,1).sph(0,.42,-.55,.32,'#fff',1.5,.5,1.1).box(0,.3,0,.36,.26,1.1,'#fff');b.m('plain').box(0,.54,-.2,.36,.14,.75,Dk).box(0,.1,0,.7,.14,.9,'#2a2b2d');b.m('shiny');beam(b,[0,.45,.5],[0,.85,.3],.05,Dk);beam(b,[-.36,.86,.28],[.36,.86,.28],.045,Dk);b.box(0,.6,.72,.7,.03,.4,Dk).box(0,.6,-.78,.7,.03,.45,Dk);b.m('glow').box(-.15,.4,.93,.13,.09,.04,'#fff6d8').box(.15,.4,.93,.13,.09,.04,'#fff6d8').box(0,.4,-.93,.3,.07,.04,'#e01818');T._w=[[.5,.66],[-.5,.66],[.5,-.66],[-.5,-.66]];T._r=1;T._L=1;T._W=.6;T._seat=[0,.6,-.25];T._F=1;T._R=-1;T._straddle=1}
  else if(T.cls==='tank'){MIL.hull(b);T._w=[[.6,1.6],[-.6,1.6],[.6,-1.6],[-.6,-1.6]];T._r=1;T._L=3.2;T._W=1.75;T._seat=[0,.3,0];T._F=3;T._R=-3}
  else if(T.cls==='golf'){b.m('paint').add(exGeo([[-1.15,0],[1.15,0],[1.2,.35],[.85,.62],[.7,.62],[.62,.12],[-.15,.12],[-.15,.42],[-1.15,.42]],1.2),'#fff');b.m('plain').box(0,.42,-.4,1.1,.12,.55,'#d8c8a0').box(0,.54,-.68,1.1,.42,.1,'#d8c8a0').box(0,1.62,-.05,1.3,.07,2,'#f0ece0');for(const s of[-1,1]){beam(b,[s*.56,.6,.82],[s*.56,1.62,.7],.045,Dk);beam(b,[s*.56,.42,-.95],[s*.56,1.62,-.85],.045,Dk)}b.add(new THREE.TorusGeometry(.16,.02,5,14),Dk,.28,.82,.42,-.7);b.m('glow').box(-.4,.34,1.17,.18,.1,.05,'#fff6d8').box(.4,.34,1.17,.18,.1,.05,'#fff6d8');b.m('plain').cyl(-.3,.42,-1.05,.1,.75,'#2a5a3a').cyl(.1,.42,-1.05,.1,.75,'#8a2a2a');T._w=[[.55,.8],[-.55,.8],[.55,-.8],[-.55,-.8]];T._r=1.2;T._L=1.2;T._W=.65;T._seat=[.28,.5,-.42];T._F=1.2;T._R=-1.15}
  else{const L=T.L/2,w=T.Wd/2,H=T.low?.75:T.ski?.55:.85,p=[],c2=[];const N=10,S=[];for(let i=0;i<=N;i++){const t=i/N,z=lerp(-L,L,t),q=Math.pow(clamp((t-.35)/.65),2.1);S.push([z,w*(1-q*.97)*(t<.1?.94:1),H*(1+q*.38),lerp(-.38,-.38+q*q*.75,1),lerp(-.02,.38,q)])}
    const ring=s=>[[-s[1],s[2]],[-s[1]*.86,s[4]],[0,s[3]],[s[1]*.86,s[4]],[s[1],s[2]]];for(let i=0;i<N;i++){const a=ring(S[i]),d=ring(S[i+1]);for(let k=0;k<4;k++){const arr=(k===0||k===3)?p:c2;const A=[a[k][0],a[k][1],S[i][0]],B=[a[k+1][0],a[k+1][1],S[i][0]],C=[d[k+1][0],d[k+1][1],S[i+1][0]],D=[d[k][0],d[k][1],S[i+1][0]];arr.push(...A,...B,...C,...A,...C,...D,...C,...B,...A,...D,...C,...A)}}
    b.m('paint').tri(p,'#fff');b.m('shiny').tri(c2,'#e8e6e0');const tr=ring(S[0]),tp=[];for(let k=1;k<4;k++)tp.push(tr[0][0],tr[0][1],-L,tr[k+1][0],tr[k+1][1],-L,tr[k][0],tr[k][1],-L,tr[k][0],tr[k][1],-L,tr[k+1][0],tr[k+1][1],-L,tr[0][0],tr[0][1],-L);b.m('paint').tri(tp,'#fff');beam(b,[0,S[N][3]-.03,L-.02],[0,S[N][2]+.02,L-.02],.1,'#fff');b.box(0,-.05,-L+.06,w*1.72,H+.03,.12,'#fff');for(let i=0;i<N;i++)for(const s of[-1,1])beam(b,[s*(S[i][1]-.03),S[i][2],S[i][0]],[s*(S[i+1][1]-.03),S[i+1][2],S[i+1][0]+.02],.085,'#fff');
    const deck=(y,z0,z1,c)=>{const q=[],f=.9;for(let i=0;i<N;i++){const a=S[i],d=S[i+1];if(d[0]<z0||a[0]>z1)continue;const A=[-a[1]*f,y(a),a[0]],B=[a[1]*f,y(a),a[0]],C=[d[1]*f,y(d),d[0]],D=[-d[1]*f,y(d),d[0]];q.push(...A,...B,...C,...A,...C,...D,...C,...B,...A,...D,...C,...A)}b.m('plain').tri(q,c)};
    if(T.low){deck(s=>s[2]-.02,-L*.05,L,'#f4f0ea');deck(()=>.25,-L,0,'#d8d0c4');b.m('glass').box(0,.72,-.1,w*1.5,.35,.06,'#1b2630',0,-.6);b.m('plain').box(0,.25,-1.2,w*1.6,.5,.6,'#e8e0d4').box(0,.25,-2.6,w*1.6,.5,.6,'#e8e0d4');b.m('paint').box(0,.3,-L+1.1,w*1.7,.5,1.6,'#fff')}
    else if(T.ski){deck(s=>s[2]-.02,-L,L,'#f4f0ea');b.m('plain').box(0,.5,-.35,.4,.3,1.3,Dk);b.m('paint').add(loft([[0,.32,.5],[.35,.2,.25]],10),'#fff',0,.55,.6);b.m('shiny').box(0,.95,.45,.8,.05,.05,Dk)}
    else{deck(()=>.22,-L,L,'#e4e0d6');deck(s=>s[2]-.04,L*.45,L,'#f0ece4');if(T.con){b.m('siding').box(0,.22,-.1,.9,.95,.8,'#f4f2ec');b.m('glass').box(0,1.17,.2,.85,.38,.05,'#1b2630',0,-.3);b.m('plain').box(0,.22,-1.1,1.1,.7,.5,'#e8e0d0').box(0,.92,-1.32,1.1,.4,.1,'#e8e0d0');b.m('shiny').add(new THREE.TorusGeometry(.17,.02,5,14),Ch,0,1.12,-.55,-.5)}
      if(T.top){b.m('shiny');for(const s of[-1,1])for(const z of[-.9,.5])beam(b,[s*.65,.25,z],[s*.75,2.25,z*.9],.05,Ch);b.m('plain').box(0,2.25,-.2,2.1,.08,2.4,'#f4f2ec');b.m('shiny');for(let i=0;i<4;i++){beam(b,[-.75+i*.5,2.1,-1.4],[-.8+i*.53,4,-2.1],.025,'#2a2b2d')}}
      if(T.air){b.m('metal').box(0,.22,-1.4,1,1,.6,'#3a3d42').add(new THREE.TorusGeometry(1.05,.04,5,20),Ch,0,1.6,-1.95).add(new THREE.TorusGeometry(.6,.03,5,16),Ch,0,1.6,-2);b.m('plain').box(0,.22,.0,.6,1.1,.6,Dk)}
      if(!T.con&&!T.air)b.m('plain').box(0,.22,-1.2,w*1.66,.35,.4,'#8a7a5a').box(0,.22,.5,w*1.44,.35,.4,'#8a7a5a')}
    if(T.eng)for(let i=0;i<T.eng;i++){const x=(i-(T.eng-1)/2)*.58;b.m('shiny').box(x,.5,-L-.3,.42,.72,.55,Dk).box(x,-.5,-L-.25,.14,1.05,.24,'#2a2b2d').box(x,.9,-L-.3,.43,.06,.56,i%2?'#d22':'#c4c8cc')}
    if(T.cop)b.m('glow').box(-.25,1.62,-.1,.35,.12,.18,'#ff2a2a').box(.25,1.62,-.1,.35,.12,.18,'#2a5aff');if(T.cop)b.m('shiny').box(0,1.2,-.1,.06,.42,.06,Ch);
    T._r=L*.8;T._L=L;T._W=w;T._seat=T.air?[0,1.3,.05]:T.ski?[0,.76,-.4]:T.low?[.35,.72,-1.2]:T.con?[0,.88,-1.05]:[0,.54,-1.15];T._F=L;T._R=-L;T._straddle=T.ski;T._w=[]}
  return _vg[k]=b.geos();
}
let _wheelG;function wheelGeo(){if(_wheelG)return _wheelG;const b=new Build().m('plain');b.add(new THREE.CylinderGeometry(1,1,.62,18),'#17181a',0,0,0,0,0,PI/2);for(let i=0;i<18;i++){const a=i/18*TAU;b.add(G_BOX,'#0f1011',0,Math.cos(a)*1.0,Math.sin(a)*1.0,a,0,0,.66,.12,.17)}b.m('shiny');for(const s of[-1,1]){b.add(new THREE.CylinderGeometry(.62,.55,.08,14),'#c9cdd2',s*.31,0,0,0,0,PI/2).add(new THREE.CylinderGeometry(.16,.16,.12,8),'#777',s*.33,0,0,0,0,PI/2);for(let i=0;i<6;i++){const a=i/6*TAU;b.add(G_BOX,'#5a5e63',s*.352,Math.cos(a)*.36,Math.sin(a)*.36,a,0,0,.02,.2,.13)}}return _wheelG=b.geos()}
let VID=1;
class Vehicle{
  constructor(k,x,z,yaw=0,cust={}){
    const T=this.T=VT[k];this.k=k;this.id=VID++;this.cls=T.cls;this.boat=T.cls==='boat';const G=vehGeo(k);this.cust={paint:T.col,lift:0,tires:0,eng:0,pipes:0,lights:0,armor:0,flag:0,decal:0,neon:0,horn:0,...cust};
    this.g=new THREE.Group();this.bodyG=new THREE.Group();this.g.add(this.bodyG);this.paint=new THREE.MeshPhongMaterial({color:this.cust.paint,shininess:70,specular:0x666666,vertexColors:true});
    for(const m in G){const q=new THREE.Mesh(G[m],m==='paint'?this.paint:MATS[m]);q.castShadow=m!=='glow';q.receiveShadow=true;q.userData.keep=1;this.bodyG.add(q)}
    this.wheels=(T._w||[]).map(w=>{const g=new THREE.Group(),i=new THREE.Group();g.add(i);const wg=wheelGeo();for(const m in wg){const q=new THREE.Mesh(wg[m],MATS[m]);q.castShadow=true;i.add(q)}g.sp=i;g.bx=w[0];g.bz=w[1];this.g.add(g);return g});
    this.x=x;this.z=z;this.yaw=yaw;this.vx=this.vz=this.vy=0;this.f=0;this.lat=0;this.steer=0;this.hp=this.maxhp=T.hp;this.extra=new THREE.Group();this.bodyG.add(this.extra);this.applyCustom();if(T.cls==='tank')MIL.top(this);
    this.y=groundAt(x,z,99,99);if(this.boat)this.y=Math.max(0,this.y);this.pitch=this.roll=0;this.air=0;this.occ=[];this.ctrl={t:0,s:0,b:0};this.r=T._r;this.sync(0);W.scene.add(this.g);VEH.push(this);this.dirtT=0;
  }
  applyCustom(){
    const T=this.T,c=this.cust;if(T.mafia&&!c.flag)c.flag=6;this.paint.color.set(c.paint);this.wr=(T.wr||0)*(1+c.tires*.16);this.ride=this.boat||T.cls==='tank'?0:this.wr+(T.lift||0)+c.lift*.2+(T.cls!=='truck'?-.05:-.02);this.bodyG.position.y=this.ride;
    this.wheels.forEach(w=>{const d=T.style==='dually'&&w.bz<0?1.55:1;w.scale.set(this.wr*(T.monster?1.05:.62+c.tires*.1)*d,this.wr,this.wr);w.position.set(w.bx+(c.tires*.06+(T.monster?.3:0))*Math.sign(w.bx),this.wr,w.bz)});
    this.max=T.max*(1+c.eng*.09);this.acc=T.acc*(1+c.eng*.16);this.maxhp=T.hp*(1+c.armor*.4);if(this.hp>this.maxhp||!this.hp)this.hp=this.maxhp;
    const e=this.extra;while(e.children.length)e.remove(e.children[0]);const b=new Build();if(this.boat&&!T.ski)this.boatBits(b,e);
    if(T.cls==='truck'){const W2=T._W;
      if(c.pipes===1){b.m('shiny');for(const s of[-1,1])b.add(new THREE.CylinderGeometry(.07,.07,.7,8),'#d4d8dc',s*(W2-.2),-.08,T._R-.1,PI/2-.2)}
      if(c.pipes>=2){b.m('shiny');for(const s of[-1,1]){b.cyl(s*(W2-.22),.3,(T.style==='crew'||T.style==='dually'?-1.25:-.78),.09,c.pipes===3?2.1:1.4,'#d4d8dc');b.add(new THREE.CylinderGeometry(.09,.09,.3,8),'#d4d8dc',s*(W2-.22),(c.pipes===3?2.5:1.8),(T.style==='crew'||T.style==='dually'?-1.34:-.87),-.6)}}
      if(c.lights){b.m('plain').box(0,T._roof+.05,.25,1.3,.05,.08,'#17181a');b.m('glow');for(let i=0;i<5;i++)b.add(new THREE.CylinderGeometry(.1,.1,.08,10),'#fff2b8',-.52+i*.26,T._roof+.17,.27,PI/2)}
      if(c.flag){b.m('shiny').cyl(W2-.15,.8,T._R+.25,.025,2.2,'#ccc');const F=[null,null,null,['#4fe0cf','#ead9b4','#4fe0cf']][c.flag-1];if(F&&c.flag<5){b.m('plain');for(let i=0;i<3;i++)b.box(W2-.15,2.3+i*.25,T._R-.35,.03,.24,1.2,F[i])}else{const m=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.8),new THREE.MeshLambertMaterial({map:c.flag===1?flagTex():imgTex(c.flag===2?'bb_logo':'lc_logo'),side:2}));if(c.flag===5)m.material.map=rebTex();if(c.flag===6)m.material.map=itaTex();m.position.set(W2-.15,2.55,T._R-.42);m.rotation.y=PI/2;e.add(m)}}
      if(c.decal){b.m('plain');for(const s of[-1,1]){if(c.decal===1)for(let i=0;i<7;i++)b.add(new THREE.ConeGeometry(.16-.012*i,1.1+.1*i,4),['#ff7a1c','#ffc21c','#e8281c'][i%3],s*(W2+.004),.4+.05*Math.sin(i*2),2-i*.42,-PI/2,0,0,.05,1,1);if(c.decal===2)b.box(s*(W2+.004),.45,0,.012,.09,5,'#fff').box(s*(W2+.004),.31,0,.012,.05,5,'#fff');if(c.decal===3){const R=RNG(3);for(let i=0;i<40;i++)b.sph(s*(W2+.002),.1+R()*.65,-2.8+R()*5.4,.1+R()*.16,pick(['#3f4526','#2b2d1b','#857a50']),.05,.7,1.4,6)}}if(c.decal===2)b.box(-.2,T._belt+.0,1.9,.16,.012,1.6,'#fff').box(.2,T._belt,1.9,.16,.012,1.6,'#fff')}
      if(c.neon){const nc=['#2bffb0','#ff2bd0','#2b9aff','#b8f02a'][c.neon-1];b.m('glow').box(0,-.2,0,W2*1.7,.04,4.2,nc)}
    }
    const g=b.group();g.children.slice().forEach(m=>e.add(m));
    if(T.lang||T.bass){for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(T.lang?1.15:1.3,.62),new THREE.MeshLambertMaterial({map:imgTex(T.lang?'lc_logo':'bb_logo')}));m.position.set(s*(T._W+.012),.42,T.lang?.05:.15);m.rotation.y=s*PI/2;e.add(m)}}
    if(T.cop&&!T.army){for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.36),new THREE.MeshLambertMaterial({map:this.copT||(VT.copper._t=VT.copper._t||signTex([['SHERIFF','#e8c040',.9],['DOLPHIN ISLAND','#e8c040',.5]],{bg:'#1f4a30',h:128}))}));m.position.set(s*(T._W+.02),.5,.1);m.rotation.y=s*PI/2;e.add(m)}}
  }
  speed(){return Math.hypot(this.vx,this.vz)}
  tint(){if(this.boom)return;this.paint.color.set(this.cust.paint).lerp(tc.set('#7a5c3a'),(this.dirt||0)*.62)}
  fwd(){return[Math.sin(this.yaw),Math.cos(this.yaw)]}
  local(lx,lz){const c=Math.cos(this.yaw),s=Math.sin(this.yaw);return[this.x+lx*c+lz*s,this.z-lx*s+lz*c]}
  update(dt){
    const T=this.T,c=this.ctrl,[fx,fz]=this.fwd();if(this.dead){c.t=0;c.s=0;c.b=1}
    if(this.frozen){this.sync(dt);return}if(this.wax>0)this.wax-=dt;
    let f=this.vx*fx+this.vz*fz,l=this.vx*fz-this.vz*fx; // l: +left (local x)
    this.steer=damp(this.steer,c.s,c.s?6:9,dt);const boost=this.nitro>0?1.45:1;if(this.nitro>0)this.nitro-=dt;const af=Math.abs(f);
    if(this.boat){
      const g=terrH(this.x,this.z),wet=g<-.35;const mx=this.max*boost;
      if(wet){if(c.t>0)f+=this.acc*c.t*boost*dt*(1-clamp(f/mx,0,1));else if(c.t<0)f+=c.t*this.acc*(f>1?1.1:.45)*dt*(f<-9?0:1);f*=Math.exp(-.22*dt);l*=Math.exp(-(c.b?1.1:2.2)*dt);const sf=clamp(af/7)*(1-clamp(af/mx)*.42);this.yaw+=this.steer*1.45*sf*Math.sign(f||1)*dt*(T.ski?1.4:T.L>8?.85:1)*(c.b?1.35:1)}
      else{f*=Math.exp(-3.4*dt);l*=Math.exp(-5*dt);if(c.t)f+=c.t*3*dt;if(af<1.4&&c.t){f=c.t*1.6}this.yaw+=this.steer*.5*dt}
      const [nx,nz]=this.fwd();this.vx=nx*f+nz*l;this.vz=nz*f-nx*l;this.move(dt);const t=performance.now()/1000,sp=clamp(af/20);const wv=Math.sin(t*1.7+this.x*.08)*.1+Math.sin(t*2.6+this.z*.11)*.07+(af>12?Math.sin(t*9+this.id)*.08*sp:0);const ty=wet?wv+.14+sp*.42:Math.max(g+.2,wv);
      if(this.y>ty+.05){this.vy-=14*dt;this.y+=this.vy*dt;if(this.y<ty){this.y=ty;if(this.vy<-4)FX.splash(this.x,this.z,2);this.vy=0}}else{this.y=damp(this.y,ty,8,dt);this.vy=0}
      this.pitch=damp(this.pitch,-clamp(f/mx)*.13-(c.t>0?.06:0)+wv*.12,4,dt);this.roll=damp(this.roll,-this.steer*clamp(af/18)*.22,4,dt);this.f=f;this.lat=l;
      if(wet&&af>6&&(this.wk=(this.wk||0)+dt)>.045){this.wk=0;const[ax,az]=this.local(0,-T._L);FX.wake(ax,az,clamp(af/35),this.yaw)}
      this.sync(dt);return;
    }
    // --- wheeled
    const surf=roadDist(this.x,this.z)<.6||this.y>terrH(this.x,this.z)+.4;const off=surf?1:(T.cls==='quad'?.95:lerp(.72,.95,clamp((this.cust.tires*.3)+(T.lift||0)+this.cust.lift*.15)));const mx=this.max*off*boost,grounded=this.air<=0;
    if(grounded){
      if(c.t>0)f+=this.acc*c.t*boost*dt*(f<0?2.2:Math.max(0,1-Math.pow(clamp(f/mx,0,1.2),2)));else if(c.t<0)f+=c.t*dt*(f>.5?this.acc*2.1:this.acc*.7*(f<-11?0:1));else f*=Math.exp(-.45*dt);
      if(c.b)f*=Math.exp(-1.5*dt);if(f>mx)f=damp(f,mx,1.5,dt);if(!surf&&af>7&&!(this.wax>0)&&(this.dirt||0)<1){this.dirt=Math.min(1,(this.dirt||0)+dt*(WX.wet>.3?.05:.02));if((this.dtk=(this.dtk||0)-dt)<0){this.dtk=1;this.tint()}}const gr=(T.grip*(1+this.cust.tires*.08))*(surf?1-WX.wet*.22:.66)*(c.b?.22:1);l*=Math.exp(-gr*dt);
      const sr=clamp(af/6)*lerp(1,.4,clamp(af/45))*(c.b?1.5:1);this.yaw+=this.steer*sr*2.05*(f<0?-1:1)*dt*(T.mass>1.8?.75:1)*(T.cls==='truck'?1:1.15);if(Math.abs(l)>5&&af>5){FX.skid&&(this.sk=(this.sk||0)+dt)>.05&&(this.sk=0,FX.smoke(this.x-fx*1.8,this.y+.2,this.z-fz*1.8,surf?'#cfcfcf':'#c9ad7a',.7,.25))}
    }
    const [nx,nz]=this.fwd();this.vx=nx*f+nz*l;this.vz=nz*f-nx*l;const py=this.y;this.move(dt);this.f=f;this.lat=l;
    // ground follow
    const hs=(lx,lz)=>{const[a,b]=this.local(lx,lz);return groundAt(a,b,this.y,1.2)};const w=T._W*.85,L=T._L*.62;const a=hs(w,L),b=hs(-w,L),d=hs(w,-L),e=hs(-w,-L);const g=(a+b+d+e)/4+(T.monster?0:0),tp=-Math.atan2((a+b-d-e)/2,2*L),tr=Math.atan2((a+d-b-e)/2,2*w);
    if(this.y>g+.06||this.vy>2.4){this.vy-=19*dt;this.y+=this.vy*dt;this.air+=dt;if(this.y<=g){if(this.vy<-7){this.squat=clamp(-this.vy*.025,0,.32);FX.smoke(this.x,g+.2,this.z,'#c9ad7a',1.6,.4);if(this.vy<-15)this.damage((-this.vy-15)*6)}this.y=g;this.vy=0;this.air=0}}
    else{this.vy=clamp((g-(this.pg??g))/Math.max(dt,.001),-14,14);if(g>this.y)this.y=damp(this.y,g,22,dt);else this.y=g;if(this.vy<0)this.vy=0;this.air=0}
    this.pg=g;if(this.air<=0||this.y<g+.4){this.pitch=damp(this.pitch,tp,12,dt);this.roll=damp(this.roll,tr,12,dt)}else this.pitch=damp(this.pitch,.12,.8,dt);
    this.squat=damp(this.squat||0,0,5,dt);const ac=clamp((f-(this.pf??f))/Math.max(dt,.001)/20,-1,1);this.pf=f;this.bp=damp(this.bp||0,-ac*.05,6,dt);this.br=damp(this.br||0,clamp(this.steer*af*.0035+l*.012,-.12,.12)*(T.lift>0?1.4:1),6,dt);
    const wd=groundAt(this.x,this.z,this.y,1);if(wd<-.7&&this.y<-.3){f*=.9;this.vx*=Math.exp(-3*dt);this.vz*=Math.exp(-3*dt);if(wd<-1.2&&!this.sunk){this.sunk=1;this.dead=1;FX.splash(this.x,this.z,4);if(this===G.veh)UI.note('Truck\'s gone fishin\'. Swim for it!')}}else if(wd<-.1&&af>3)Math.random()<.4&&FX.splash(this.x,this.z,.8);
    if(this.hp<this.maxhp*.35&&!this.sunk&&(this.sm=(this.sm||0)+dt)>.09){this.sm=0;const[p,q]=this.local(0,T._F*.7);FX.smoke(p,this.y+this.ride+.8,q,this.hp<this.maxhp*.15?'#ff7a1c':'#444',.8,.6)}
    if(this.burn>0){this.burn-=dt;if(this.burn<=0)this.explode()}
    this.sync(dt);
  }
  move(dt){
    const T=this.T,n=Math.max(1,Math.ceil(this.speed()*dt/1.2));for(let i=0;i<n;i++){this.x+=this.vx*dt/n;this.z+=this.vz*dt/n;const R=T._W+.05,off=T._L-R;for(const o of(T._L>1.5?[off,0,-off]:[0])){const[px,pz]=this.local(0,o),p={x:px,z:pz},h=collide(p,R,this.y+.35,1.4+(this.ride||0),this);if(h){if(h.o&&h.o.gate&&this===G.veh)WASH.bump(this);this.x+=p.x-px;this.z+=p.z-pz;const vn=this.vx*h.x+this.vz*h.z;if(vn<0){const im=-vn;this.vx-=h.x*vn*1.25;this.vz-=h.z*vn*1.25;if(o){const cr=(px-this.x)*h.z-(pz-this.z)*h.x;this.yaw+=clamp(cr*im*.0022*Math.sign(1),-.06,.06)}if(im>7){this.damage((im-6)*(this.T.monster?1.2:3.2)/(T.mass**.4),null,'crash');AUDIO.crash(this,im);if(this===G.veh)CAM.shake=Math.min(1,im/25);FX.spark(p.x-h.x*R,this.y+.8,p.z-h.z*R,6)}}}}}
    if(this.x<MAP.x0+60||this.x>MAP.x1-30||this.z>MAP.z1-30||(this.z<-2140&&this!==G.intro)){const cx=clamp(this.x,MAP.x0+60,MAP.x1-30),cz=clamp(this.z,-2140,MAP.z1-30);if(this===G.veh)G.edge();this.x=cx;this.z=cz;this.vx*=-.4;this.vz*=-.4}
  }
  boatBits(b,e){const T=this.T,c=this.cust,w=T._W,L=T._L,dk=T.L>8?.72:.62,cz=-L*.12;
    if(c.lift){b.m('shiny');const h=[0,2.05,3.5,2.5][c.lift],S=.62;for(const x of[-S,S])for(const z of[cz-.5,cz+.6])beam(b,[x*w,dk-.2,z],[x*w*.8,h,z*1],.06,'#d8dce0');b.m('plain').box(0,h,cz,w*1.5,.08,1.9,c.lift===3?'#55592f':c.paint).box(0,h+.08,cz,w*1.3,.03,1.7,'#f4f4f0');if(c.lift===2){b.m('shiny');for(const x of[-1,1])for(const z of[-.6,.6])b.cyl(x*w*.55,h+.1,cz+z,.03,.9,'#d8dce0',.03,6);for(const x of[-1,1])b.box(x*w*.55,h+.95,cz,.05,.05,1.25,'#d8dce0');b.box(0,h+.95,cz+.62,w*1.1,.05,.05,'#d8dce0');for(let i=0;i<7;i++)b.box(-w*.5,dk+i*.42,cz-.56,.34,.04,.05,'#d8dce0')}if(c.lift===3){b.m('plain').box(0,h+.1,cz-.8,w*1.3,.7,.06,'#4a5030').box(0,h+.1,cz+.8,w*1.3,.7,.06,'#4a5030').box(-w*.64,h+.1,cz,.06,.7,1.6,'#5d6b38').box(w*.64,h+.1,cz,.06,.7,1.6,'#5d6b38').box(0,h+.1,cz,.5,.5,.5,'#8a5a34')}}
    if(c.tires){const rod=(x,y,z,rx,rz)=>{b.m('plain').add(new THREE.CylinderGeometry(.008,.022,2.2,5),'#22262a',x+Math.sin(-rz)*1.05,y+1.05,z+Math.sin(rx)*1.05,rx,0,rz);b.m('shiny').cyl(x,y+.1,z,.045,.09,'#d8b040')};for(let i=0;i<4;i++)rod((i-1.5)*w*.42,dk+.05,-L+.75,-.22,0);if(c.tires===2)for(const s of[-1,1]){b.m('shiny').add(new THREE.CylinderGeometry(.012,.035,5.4,6),'#d8dce0',s*(w+1.5),3.3,cz,0,0,-s*.62)}}
    if(c.pipes){b.m('shiny');for(const s of[-1,1])for(let i=0;i<2;i++)b.add(new THREE.CylinderGeometry(.09,.09,.45,10),'#d8dce0',s*(.35+i*.26),.32,-L-.1,PI/2)}
    if(c.lights){const y=c.lift?[0,2.05,3.5,2.5][c.lift]+.12:dk+.62;b.m('plain').box(0,y,cz+.96,w*1.1,.1,.08,'#17181a');b.m('glow');for(let i=0;i<5;i++)b.add(new THREE.CylinderGeometry(.09,.09,.06,10),'#fff2b8',(i-2)*w*.25,y+.06,cz+1.01,PI/2)}
    if(c.flag){b.m('shiny').cyl(w-.25,dk,-L+.35,.025,2,'#ccc');const F=c.flag===4?['#4fe0cf','#ead9b4','#4fe0cf']:null;if(F){b.m('plain');for(let i=0;i<3;i++)b.box(w-.25,dk+1.2+i*.25,-L-.25,.03,.24,1.2,F[i])}else{const m=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.8),new THREE.MeshLambertMaterial({map:c.flag===1?flagTex():imgTex(c.flag===2?'bb_logo':'lc_logo'),side:2}));if(c.flag===5)m.material.map=rebTex();if(c.flag===6)m.material.map=itaTex();m.position.set(w-.25,dk+1.55,-L-.32);m.rotation.y=PI/2;e.add(m)}}
    if(c.decal){b.m('plain');for(const s of[-1,1]){if(c.decal===1)for(let i=0;i<6;i++)b.add(new THREE.ConeGeometry(.14,1.1,4),['#ff7a1c','#ffc21c','#e8281c'][i%3],s*(w+.015),.42+.05*Math.sin(i*2),L*.4-i*.42,-PI/2,0,0,.1,1,1);if(c.decal===2)b.box(s*(w+.012),.5,-L*.15,.02,.08,L*1.35,'#fff').box(s*(w+.012),.36,-L*.15,.02,.05,L*1.35,'#fff');if(c.decal===3){const R=RNG(5);for(let i=0;i<30;i++)b.sph(s*w,.2+R()*.4,-L*.95+R()*L*1.35,.1+R()*.16,['#3f4526','#2b2d1b','#857a50'][i%3],.08,.7,1.4,6)}}}
    if(c.neon){const n=['#2bffb0','#ff2bd0','#2b9aff','#b8f02a'][c.neon-1];b.m('glow');for(const s of[-1,1])b.box(s*(w+.03),.1,-L*.12,.05,.07,L*1.5,n);b.box(0,.1,-L-.05,w*1.7,.07,.05,n)}}
  damage(d,by,why){if(this.god||this.dead&&this.boom)return;this.hp-=d;if(this.onhit)this.onhit(d,by);if(by&&by.isPlayer)this.byP=1;if(this.hp<=0&&!this.burn&&!this.boom){this.burn=why==='boom'?.05:2.6;this.dead=1;AUDIO.play('fire',this)}}
  explode(){if(this.boom)return;this.boom=1;this.dead=1;this.burn=0;this.paint.color.set('#1a1512');explode(this.x,this.y+1,this.z,7,150,this.byP?G.p:null,this);this.vy=6;this.y+=.3;this.air=.1;this.occ.slice().forEach(o=>{if(o.isPlayer){G.exitVeh(true);G.hurt(160)}else o.die&&o.die(this.byP?G.p:null)});this.tDead=0;if(this.ondie)this.ondie()}
  sync(dt){this.g.position.set(this.x,this.y,this.z);this.g.rotation.set(0,this.yaw,0);const q=this.g.quaternion;q.setFromEuler(_e.set(this.pitch,this.yaw,this.roll,'YXZ'));_e.order='XYZ';
    if(!this.boat){this.bodyG.rotation.set(this.bp||0,0,this.br||0);this.bodyG.position.y=this.ride-(this.squat||0)+(this.occ.length&&this.T.cls==='truck'?Math.sin(performance.now()*.045+this.id)*.004*(1+this.cust.eng):0);this.wheels.forEach((w,i)=>{w.sp.rotation.x+=this.f*dt/this.wr;if(i<2)w.rotation.y=this.steer*.5})}}
  seatChar(ch,i=0){const s=this.T._seat;this.bodyG.add(ch.g);ch.g.position.set(i?-s[0]:s[0],s[1]-.42*ch.s.h+(this.cls==='truck'?-.02:0),s[2]+(i&&this.T._straddle?-.4:0));ch.g.rotation.set(0,0,0)}
  remove(){this.occ.forEach(o=>o.char&&o.remove&&o.remove());W.scene.remove(this.g);const i=VEH.indexOf(this);if(i>=0)VEH.splice(i,1);this.gone=1;this.paint.dispose()}
}
const VEH=[];
/* vehicle-vehicle pushes */
function vehCollide(){
  for(let i=0;i<VEH.length;i++)for(let j=i+1;j<VEH.length;j++){const a=VEH[i],b=VEH[j];if(Math.abs(a.x-b.x)>14||Math.abs(a.z-b.z)>14||Math.abs(a.y-b.y)>2.4)continue;
    const ca=a.T._L>1.5?[a.T._L-a.T._W,0,-(a.T._L-a.T._W)]:[0],cb=b.T._L>1.5?[b.T._L-b.T._W,0,-(b.T._L-b.T._W)]:[0];let best=null;for(const p of ca)for(const q of cb){const A=a.local(0,p),B=b.local(0,q),d=dist2(A[0],A[1],B[0],B[1]),R=a.T._W+b.T._W+.1;if(d<R&&(!best||R-d>best.o))best={o:R-d,x:(A[0]-B[0])/(d||1),z:(A[1]-B[1])/(d||1)}}
    if(best){const ma=a.T.mass*(a.frozen?99:1),mb=b.T.mass*(b.frozen?99:1),s=ma+mb,vn=(a.vx-b.vx)*best.x+(a.vz-b.vz)*best.z;a.x+=best.x*best.o*mb/s;a.z+=best.z*best.o*mb/s;b.x-=best.x*best.o*ma/s;b.z-=best.z*best.o*ma/s;
      if(vn<0){const im=-vn*1.25;a.vx+=best.x*im*mb/s;a.vz+=best.z*im*mb/s;b.vx-=best.x*im*ma/s;b.vz-=best.z*im*ma/s;if(-vn>5){AUDIO.crash(a,-vn);const d=(-vn-4)*3;a.damage(d*mb/s*(a===G.veh?.8:1.5),b===G.veh?G.p:null,'crash');b.damage(d*ma/s*(b===G.veh?.8:1.5),a===G.veh?G.p:null,'crash');FX.spark((a.x+b.x)/2,a.y+.8,(a.z+b.z)/2,8);if(a===G.veh||b===G.veh){CAM.shake=Math.min(1,-vn/25);const o=a===G.veh?b:a;if(o.T.cop)G.crime(1);if(o.occ[0]&&o.occ[0].onRammed)o.occ[0].onRammed()}}}}}
}
/* steer a vehicle toward a point */
function driveTo(v,tx,tz,spd,dt,o={}){const d=dist2(v.x,v.z,tx,tz),want=Math.atan2(tx-v.x,tz-v.z),e=angDiff(want,v.yaw),c=v.ctrl;
  if(v.rev>0){v.rev-=dt;c.t=-1;c.s=-Math.sign(e||1)*.8;c.b=0;return d}
  c.s=clamp(e*2.2,-1,1);const slow=Math.abs(e)>.5?Math.min(spd,v.boat?14:9):spd;c.t=v.f<slow?1:v.f>slow+3?-.8:0;c.b=0;if(Math.abs(e)>2&&!v.boat)c.t=.6;
  if(Math.abs(v.f)<1.2)v.stk=(v.stk||0)+dt;else v.stk=Math.max(0,(v.stk||0)-dt*2);if(v.stk>1.6&&!o.norev){v.stk=0;v.rev=1.3}return d}
