'use strict';
/* ================= characters ================= */
const HEADPX=.0013; // metres per face-texture pixel
const hy=px=>(226-px)*HEADPX-.125; // face pixel row -> head-local y
const HEADP=[[-.128,.03,.035,.035],[-.12,.052,.06,.026],[-.1,.071,.082,.016],[-.07,.083,.095,.008],[-.03,.092,.104,.002],[.01,.098,.109,0],[.05,.1,.111,-.004],[.09,.096,.107,-.008],[.12,.083,.093,-.011],[.143,.058,.066,-.013],[.156,.028,.032,-.014]];
function headR(y){const P=HEADP;if(y<=P[3][0])return[P[3][1],P[3][2],P[3][3]];for(let i=1;i<P.length;i++)if(y<=P[i][0]){const t=(y-P[i-1][0])/(P[i][0]-P[i-1][0]);return[1,2,3].map(k=>lerp(P[i-1][k],P[i][k],t))}return[.012,.014,-.014]}
let _headG={};
function headGeo(w=1,jaw=1,nose=1){
  const id=w.toFixed(2)+jaw.toFixed(2)+nose.toFixed(2);if(_headG[id])return _headG[id];
  const g=loft(HEADP.map(r=>{const j=lerp(jaw,1,smooth(-.12,.02,r[0]));return[r[0],r[1]*w*j,r[2]*lerp(1,j,.5),r[3]]}),20);const P=g.attributes.position,U=g.attributes.uv;
  for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);
    const u=x/(w*lerp(jaw,1,smooth(-.12,.02,y)));if(z>.02&&Math.abs(x)<.022){const n=Math.max(0,1-Math.abs(y-hy(143))/.034);P.setZ(i,z+n*.02*nose*(1-Math.abs(x)/.024))}
    const X=z>0?.5+u/(256*HEADPX):.5+(Math.sign(x)||1)*(.3+.16*Math.min(1,-z/.1));U.setXY(i,X,clamp(1-((226-(y+.125)/HEADPX))/256,.01,.99))}
  g.computeVertexNormals();return _headG[id]=g;
}
const _faceC={};
const FSKIN={bigbass:'#dca382',porker:'#e2ae8c',coleman:'#d89c78',maisie:'#e0a987',marcus:'#d39a76',diane:'#dea680',abuela:'#bd865f',jose:'#bd865f',titi:'#d6a27e',noel:'#e0aa8c',scotty:'#c99070',creed:'#dba484',lila:'#8a5a3e',ryan:'#cf9470',johnny:'#d9a07c',gary:'#d59a78',andrea:'#cf9a78',matteo:'#d8a27e'};
function sampleSkin(name){return FSKIN[name]}
/* pull the painted face toward the natural body skin tone */
function matchFace(q,skin){const d=q.getImageData(0,0,256,256),p=d.data,a=[0,0,0];let n=0;for(const[X,Y]of[[84,140],[156,140],[120,60]])for(let y=0;y<14;y+=2)for(let x=0;x<16;x+=2){const i=((Y+y)*256+X+x)*4;for(let k=0;k<3;k++)a[k]+=p[i+k];n++}const t=[1,3,5].map(i=>parseInt(skin.substr(i,2),16)),m=t.map((v,k)=>clamp(lerp(1,v/(a[k]/n||1),.8),.55,1.9));for(let i=0;i<p.length;i+=4){const l=(p[i]+p[i+1]+p[i+2])/765,w=smooth(.08,.3,l);for(let k=0;k<3;k++)p[i+k]*=lerp(1,m[k],w)}q.putImageData(d,0,0)}
function faceTex(s){
  if(s.face&&_faceC[s.face])return _faceC[s.face];
  let skin=s.skin;if(s.face)skin=s.skin=sampleSkin(s.face);
  const t=ctex(256,256,(x)=>{x.fillStyle=skin;x.fillRect(0,0,256,256);
    if(s.face){const i=FACEN.indexOf(s.face);const m=cv(256,256,q=>{q.filter='saturate(.8)';q.drawImage(IMG.faces,(i%4)*256,(i/4|0)*256,256,256,0,0,256,256);q.filter='none';matchFace(q,skin);q.globalCompositeOperation='destination-in';q.save();q.translate(128,134);q.scale(.72,1);const g=q.createRadialGradient(0,0,74,0,0,101);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(-300,-200,600,400);q.restore()});x.drawImage(m,0,0);return}
    drawFace(x,s)});
  if(s.face)_faceC[s.face]=t;return t;
}
function shade(hex,k){_c.set(hex);return'#'+_c.multiplyScalar(k).getHexString()}
function drawFace(x,s){
  const f={eye:.5,brow:.5,mouth:.5,nose:.5,age:.3,eyeC:'#4a3420',...s.f},sk=s.skin,dk=shade(sk,.55),md=shade(sk,.78),lt=shade(sk,1.25);
  const soft=(X,Y,rx,ry,c,a)=>{x.save();x.translate(X,Y);x.scale(rx,ry);const g=x.createRadialGradient(0,0,0,0,0,1);x.globalAlpha=a;g.addColorStop(0,c);const q=new THREE.Color(c);g.addColorStop(1,`rgba(${q.r*255|0},${q.g*255|0},${q.b*255|0},0)`);x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore()};
  soft(128,74,70,34,lt,.55);soft(128,200,60,34,md,.55);[78,178].forEach(X=>{soft(X,150,26,24,'#c4553a',.28);soft(X,170,20,40,md,.6)});
  const sp=33+f.eye*6,ey=110;
  [-1,1].forEach(d=>{const X=128+d*sp;soft(X,ey-2,26,17,dk,.55);x.fillStyle='#efe6da';x.beginPath();x.ellipse(X,ey,13,4+f.eye*5,0,0,7);x.fill();x.fillStyle=f.eyeC;x.beginPath();x.arc(X-d*1,ey,5.6,0,7);x.fill();x.fillStyle='#0c0806';x.beginPath();x.arc(X-d*1,ey,2.8,0,7);x.fill();x.fillStyle='#fff';x.fillRect(X-1,ey-4,2,2);
    x.strokeStyle='#2a1a10';x.lineWidth=s.fem?4.5:3;x.beginPath();x.ellipse(X,ey,14,5+f.eye*5,0,PI*1.05,PI*1.95);x.stroke();if(s.fem){x.beginPath();x.moveTo(X+d*12,ey-3);x.lineTo(X+d*20,ey-9);x.stroke()}
    x.strokeStyle=shade(s.hairC||'#4a3018',.75);x.lineWidth=3+f.brow*8;x.lineCap='round';x.beginPath();x.moveTo(X-d*14,ey-17+f.brow*3);x.quadraticCurveTo(X,ey-25,X+d*17,ey-16);x.stroke();
    soft(X,ey+15,18,6,dk,.18+f.age*.55)});
  const nw=9+f.nose*9;soft(128,140,10,34,lt,.5);soft(128,155,nw+7,9,dk,.5);x.fillStyle=shade(sk,.35);[-1,1].forEach(d=>{x.beginPath();x.ellipse(128+d*nw*.55,154,3.5,2.4,0,0,7);x.fill()});
  const mw=20+f.mouth*13,my=178;soft(128,my+13,mw,8,dk,.45);x.fillStyle=s.fem?'#b23a48':shade(sk,.62);x.beginPath();x.ellipse(128,my,mw,s.fem?7:5,0,0,7);x.fill();x.strokeStyle=shade(sk,.25);x.lineWidth=2.4;x.beginPath();x.moveTo(128-mw,my-1);x.quadraticCurveTo(128,my+3+(s.smile||0)*7,128+mw,my-1-(s.smirk?5:0));x.stroke();if(s.teeth){x.fillStyle='#e9dca0';x.fillRect(118,my-3,8,5);x.fillRect(130,my-3,6,5)}
  x.strokeStyle=dk;x.globalAlpha=.25+f.age*.6;x.lineWidth=2;[-1,1].forEach(d=>{x.beginPath();x.moveTo(128+d*(nw+7),156);x.quadraticCurveTo(128+d*(nw+18),168,128+d*(mw+9),186);x.stroke()});if(f.age>.5)for(let i=0;i<3;i++){x.beginPath();x.moveTo(92,72-i*9);x.quadraticCurveTo(128,67-i*9,164,72-i*9);x.stroke()}x.globalAlpha=1;
  const bc=shade(s.hairC||'#4a3018',.85),hairs=(n,F,l)=>{for(let i=0;i<n;i++){const p=F();if(!p)continue;x.strokeStyle=shade(bc,rand(.6,1.4));x.globalAlpha=rand(.4,.95);x.lineWidth=1.6;x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0]+rand(-3,3),p[1]+rand(l*.5,l));x.stroke()}x.globalAlpha=1};
  const jaw=()=>{const X=rand(50,206),Y=rand(140,256),e=((X-128)/52)**2+((Y-142)/44)**2;return e<1&&Y<my+12||Math.abs(X-128)<mw&&Math.abs(Y-my)<7?null:[X,Y]};
  if(s.beard==='stubble')hairs(1500,jaw,3);if(s.beard==='full'||s.beard==='wizard')hairs(4200,jaw,9);if(s.beard==='goatee')hairs(1600,()=>{const X=rand(100,156),Y=rand(162,250);return Math.abs(X-128)<mw&&Math.abs(Y-my)<6?null:[X,Y]},7);if(['stache','full','goatee','handle','wizard'].includes(s.beard))hairs(900,()=>[rand(128-mw-4,128+mw+4),rand(161,170)],7);if(s.beard==='handle')hairs(700,()=>[128+(Math.random()<.5?-1:1)*rand(mw,mw+8),rand(164,212)],7);if(s.beard==='chops')hairs(1800,()=>{const X=Math.random()<.5?rand(50,84):rand(172,206);return[X,rand(110,205)]},7);
}
/* hair shell: hairline height varies with angle */
function hairShell(line,th=.014,seg=26,rows=7,down=0,jit=0){
  const p=[],ix=[];for(let i=0;i<=rows;i++)for(let j=0;j<=seg;j++){const a=j/seg*TAU,aa=Math.abs(angDiff(a,0)),lo=line(aa),t=i/rows,y=lerp(.166,lo,Math.pow(t,1.25)),R=headR(Math.max(y,-.06)),q=th*(t===1?.55:1)*(1+jit*Math.sin(j*5.1+i*7.7)),dd=y<-.06?(-.06-y)*down:0;p.push(Math.sin(a)*(R[0]+q+dd*.5),y+q*.7*(1-t),Math.cos(a)*(R[1]+q)+R[2]-dd*(aa>1?1:0))}
  const S=seg+1;for(let i=0;i<rows;i++)for(let j=0;j<seg;j++){const a=i*S+j;ix.push(a,a+S,a+1,a+1,a+S,a+S+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
const HL=(f,s,b)=>a=>a<1.05?lerp(f,f-.004,a/1.05):a<1.5?lerp(f-.004,s,smooth(1.05,1.5,a)):lerp(s,b,smooth(1.5,2.1,a));
const HAIRS={
  bald:()=>{},buzz:(b,c)=>b.add(hairShell(HL(.105,.0,-.06),.004),c),short:(b,c)=>{b.add(hairShell(HL(.098,.005,-.075),.016),c);b.sph(.03,.15,.055,.045,c,1.5,.55,.8)},
  crew:(b,c)=>b.add(hairShell(HL(.108,.01,-.07),.012),c),sidepart:(b,c)=>{b.add(hairShell(HL(.1,.0,-.08),.017),c);b.sph(-.03,.142,.07,.045,c,1.6,.6,.7)},
  mullet:(b,c)=>{b.add(hairShell(HL(.1,.03,-.24),.016,26,9,.18),c);b.sph(0,.148,.05,.05,c,1.6,.6,.9)},
  long:(b,c)=>{b.add(hairShell(HL(.1,-.27,-.33),.02,28,11,.3),c)},vlong:(b,c)=>{b.add(hairShell(HL(.104,-.34,-.46),.024,28,13,.32),c)},
  pony:(b,c)=>{b.add(hairShell(HL(.1,.0,-.05),.015),c);b.add(loft([[-.26,.01,.01,-.17],[-.12,.04,.035,-.17],[.03,.035,.03,-.13],[.07,.015,.02,-.1]],8),c)},
  bun:(b,c)=>{b.add(hairShell(HL(.1,-.01,-.07),.018),c);b.sph(0,-.035,-.135,.062,c)},
  topbun:(b,c)=>{b.add(hairShell(HL(.108,-.02,-.07),.02,26,7,0,.4),c);for(let i=0;i<26;i++){const a=i*2.4,r=.055*Math.sqrt(i/26);b.sph(Math.cos(a)*r*1.3,.17+.055*Math.cos(i),-.01+Math.sin(a)*r*1.3,.028,i%3?c:shade(c,1.3),1,1,1,6)}[-1,1].forEach(s=>{for(let i=0;i<4;i++)b.sph(s*(.106+.006*Math.sin(i*3)),.05-i*.035,.03,.017,c,1,1.3,1,6)})},
  messy:(b,c)=>{b.add(hairShell(HL(.1,.0,-.075),.018,26,7,0,.5),c);const R=RNG(6);for(let i=0;i<34;i++){const a=R()*TAU,aa=Math.abs(angDiff(a,0)),y=lerp(HL(.108,.03,-.04)(aa),.165,R()),q=headR(y);b.add(new THREE.ConeGeometry(.02,.055,4),R()<.3?shade(c,1.4):c,Math.sin(a)*(q[0]+.02),y+.014,Math.cos(a)*(q[1]+.018)+q[2],Math.cos(a)*1.1,0,-Math.sin(a)*1.1)}},
  curly:(b,c)=>{b.add(hairShell(HL(.1,-.01,-.08),.014),c);const R=RNG(9);for(let i=0;i<80;i++){const a=R()*TAU,aa=Math.abs(angDiff(a,0)),y=lerp(HL(.1,.0,-.07)(aa)+.012,.165,R()),q=headR(y);b.sph(Math.sin(a)*(q[0]+.014),y+.006,Math.cos(a)*(q[1]+.014)+q[2],.021+R()*.012,R()<.3?shade(c,1.5):c,1,1,1,6)}},
  afro:(b,c)=>{const R=RNG(4);for(let i=0;i<90;i++){const a=R()*TAU,aa=Math.abs(angDiff(a,0)),y=lerp(HL(.09,-.03,-.09)(aa)+.03,.17,R()),q=headR(y);b.sph(Math.sin(a)*(q[0]+.045),y+.03,Math.cos(a)*(q[1]+.045)+q[2],.05,c,1,1,1,6)}}
};
const dome=(r,h,c,b,y,z=-.004)=>b.add(new THREE.SphereGeometry(1,16,7,0,TAU,0,PI/2),c,0,y,z,0,0,0,r,h,r*1.1);
const HATS={none(){},helmet(b,c){dome(.13,.125,c,b,.055);b.add(loft([[.03,.132,.146],[.06,.13,.143]],16,false),shade(c,.85));b.box(0,.1,.135,.05,.035,.02,'#3a3a30')},cap(b,c,c2){dome(.112,.098,c,b,.083);b.add(G_BOX,c2||c,0,.09,.145,.16,0,0,.15,.012,.1);b.sph(0,.09,.19,.075,c2||c,1,.09,.35)},
  trucker(b,c,c2){dome(.114,.115,'#e8e4d8',b,.083);b.sph(0,.13,.05,.095,c,1,.85,.75);b.sph(0,.09,.165,.08,c2||c,1,.1,.75)},backcap(b,c){dome(.112,.1,c,b,.08);b.sph(0,.085,-.16,.08,c,1,.1,.7)},
  cowboy(b,c){b.add(loft([[0,.1,.11],[.07,.092,.105],[.12,.07,.09],[.115,.03,.05]],14),c,0,.09,-.005);b.add(loft([[.012,.21,.2],[0,.12,.13],[.012,.1,.11]],18),c,0,.09,0);b.add(loft([[0,.103,.113],[.022,.101,.111]],14,false),'#2a1a10',0,.092,-.005)},
  straw(b){HATS.cowboy(b,'#d8b870')},hardhat(b,c){dome(.122,.115,c,b,.075);b.box(0,.12,0,.03,.085,.2,c);b.sph(0,.08,.09,.1,c,1,.09,.8)},visor(b,c){b.add(loft([[.055,.112,.122],[.1,.11,.12]],16,false),c);b.sph(0,.065,.15,.09,c,1.05,.1,.8)},
  goggles(b){b.add(loft([[.095,.119,.129,-.004],[.112,.119,.129,-.004]],16,false),'#3a3f44');b.sph(0,.118,.098,.075,'#bcd4dc',1.05,.42,.5).box(0,.083,.118,.16,.012,.03,'#8a9298').box(0,.146,.108,.14,.012,.03,'#8a9298').box(0,.09,.135,.012,.055,.012,'#8a9298')},
  camo(b){HATS.cap(b,'#5b6238','#474d2b')},beanie(b,c){dome(.115,.115,c,b,.06);b.add(loft([[.04,.117,.127],[.08,.117,.127]],14,false),shade(c,.7))},sheriff(b){HATS.cowboy(b,'#c8b48a')},
  fedora(b,c){b.add(loft([[0,.104,.114],[.07,.098,.108],[.125,.075,.09],[.105,.03,.05]],14),c,0,.09,-.005);b.add(loft([[.004,.165,.175],[0,.12,.13],[.01,.1,.11]],18),c,0,.09,0);b.add(loft([[0,.107,.117],[.026,.104,.114]],14,false),'#8a1a24',0,.092,-.005)},
  crown(b,c){HATS.cap(b,c||'#7c7e82');b.sph(0,.145,.108,.03,'#e8b830',1.3,.8,.4);for(const d of[-1,0,1])b.add(new THREE.ConeGeometry(.012,.045,4),'#e8b830',d*.026,.17,.1)}};
function clothTex(kind,c,c2,s){return ctex(256,256,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);
  const P=(X,Y,S,col)=>{x.strokeStyle=x.fillStyle=col;x.lineWidth=S*.09;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+S*.12,Y-S*.4,X,Y-S*.7);x.stroke();for(let i=0;i<7;i++){const a=-PI*.05-i*PI*.15;x.beginPath();x.moveTo(X,Y-S*.7);x.quadraticCurveTo(X+Math.cos(a)*S*.3,Y-S*.7+Math.sin(a)*S*.42,X+Math.cos(a)*S*.52,Y-S*.62+Math.sin(a)*S*.2);x.stroke()}};
  if(kind==='palm')for(let i=0;i<11;i++)P(12+(i*67)%256,60+(i*97)%230,rand(52,78),c2);
  if(kind==='fern')for(let i=0;i<13;i++){const X=(i*71)%256,Y=40+(i*53)%230;x.strokeStyle=c2;x.lineWidth=5;for(let k=0;k<6;k++){x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(k*.45-2.4)*44,Y+Math.sin(k*.45-2.4)*44);x.stroke()}}
  if(kind==='plaid'){for(let i=0;i<256;i+=32){x.fillStyle=c2;x.globalAlpha=.55;x.fillRect(i,0,13,256);x.fillRect(0,i,256,13);x.globalAlpha=.35;x.fillStyle='#111';x.fillRect(i+20,0,3,256);x.fillRect(0,i+20,256,3)}x.globalAlpha=1}
  if(kind==='camo')for(let i=0;i<90;i++){x.fillStyle=pick(['#3f4526','#6b6a3c','#2b2d1b','#857a50']);x.beginPath();x.ellipse(rand(256),rand(256),rand(9,26),rand(6,15),rand(3),0,7);x.fill()}
  if(kind==='zebra')for(let i=0;i<22;i++){x.strokeStyle=c2;x.lineWidth=rand(5,10);x.beginPath();const Y=i*13;x.moveTo(0,Y);for(let X=0;X<=256;X+=16)x.lineTo(X,Y+Math.sin(X*.06+i*.7)*7+Math.sin(X*.17+i)*3);x.stroke()}
  if(kind==='tiedye'){const H=['#e84a5f','#f7b32b','#2bb3a3','#6a4bc4'];for(let r=170;r>0;r-=14){x.strokeStyle=H[(r/14|0)%4];x.lineWidth=15;x.beginPath();for(let a=0;a<=TAU+.1;a+=.2)x.lineTo(128+Math.cos(a)*(r+Math.sin(a*9)*7),128+Math.sin(a)*(r+Math.sin(a*9)*7));x.stroke()}}
  if(kind==='embroid'){const vine=(X,Y,dx,dy,n)=>{x.strokeStyle=c2;x.lineWidth=2.5;x.beginPath();x.moveTo(X,Y);x.lineTo(X+dx*n,Y+dy*n);x.stroke();x.fillStyle=c2;for(let i=0;i<n;i++)for(const s of[-1,1]){x.save();x.translate(X+dx*i,Y+dy*i);x.rotate(Math.atan2(dy,dx)+s*.9);x.beginPath();x.ellipse(7,0,7,2.8,0,0,7);x.fill();x.restore()}};
    for(const X of[0,256]){x.fillStyle='rgba(90,60,20,.45)';x.beginPath();x.moveTo(X,0);x.lineTo(X-7,74);x.lineTo(X+7,74);x.fill();for(const s of[-1,1])vine(X+s*11,4,0,11,9);vine(X,104,0,12,4)}for(let i=0;i<256;i+=64)vine(i,238,12,0,6);for(const X of[64,192])vine(X,4,0,12,4)}
  if(kind==='hibiscus'){for(let i=0;i<15;i++){const X=(i*67)%256,Y=(i*101+20)%256,a=i*1.3;x.strokeStyle=i%3?'#3f7f78':'#b9a884';x.lineWidth=3;for(let k=0;k<11;k++){const t=k/11,px=X+Math.cos(a)*t*46,py=Y+Math.sin(a)*t*46;for(const s of[-1,1]){x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a+s*.9)*17*(1.1-t),py+Math.sin(a+s*.9)*17*(1.1-t));x.stroke()}}}
    for(let i=0;i<10;i++){const X=(i*89+30)%256,Y=(i*59+34)%256;for(let k=0;k<5;k++){const a=k/5*TAU+i;x.fillStyle=k%2?'#e8604a':'#f0745a';x.beginPath();x.ellipse(X+Math.cos(a)*11,Y+Math.sin(a)*11,12,8,a,0,7);x.fill()}x.fillStyle='#9a2a22';x.beginPath();x.arc(X,Y,4,0,7);x.fill();x.strokeStyle='#ffd23c';x.lineWidth=3;x.beginPath();x.moveTo(X,Y);x.lineTo(X+11,Y-9);x.stroke()}}
  if(kind==='text'){x.fillStyle=c2;x.font='bold 24px Impact';x.textAlign='center';for(const X of[0,256])(s||'').split('|').forEach((t,i)=>x.fillText(t,X,86+i*28))}
  if(['palm','fern','plaid','button','work','camo','hibiscus'].includes(kind)){x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,0,2,h);x.fillRect(w-2,0,2,h);x.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<6;i++){x.fillRect(3,20+i*42,4,4)}}
  if(kind==='button'||kind==='work'){x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=2;[18,204].forEach(X=>{x.strokeRect(X,70,34,38);x.strokeRect(X,70,34,11)})}
  if(kind==='work'){x.fillStyle='#b8f02a';x.fillRect(14,52,42,4);x.fillRect(200,52,42,4)}
  if(kind==='vest'){x.fillStyle='#c9e84a';x.fillRect(0,20,60,236);x.fillRect(196,20,60,236);x.fillRect(70,20,116,236);x.fillStyle='#e8e8e8';x.fillRect(0,150,256,16);x.fillRect(24,20,12,236);x.fillRect(220,20,12,236)}
  if(kind==='cop'){x.fillStyle='#e8c040';x.beginPath();x.arc(32,82,9,0,7);x.fill();x.fillStyle='#3b2f1c';x.fillRect(0,0,4,130);x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=2;[16,206].forEach(X=>{x.strokeRect(X,96,34,34);x.strokeRect(X,96,34,10)});if(s){x.fillStyle='#111';x.fillRect(202,76,46,13);x.fillStyle='#fff';x.font='bold 9px Arial';x.textAlign='center';x.fillText(s,225,86)}x.fillStyle='#1f5a34';for(const X of[62,194]){x.beginPath();x.arc(X,56,13,0,7);x.fill();x.fillStyle='#e8c040';x.fillRect(X-8,53,16,5);x.fillStyle='#1f5a34'}}
  if(kind==='suit'){x.fillStyle='#f4f2ee';for(const X of[0,256]){x.beginPath();x.moveTo(X-26,0);x.lineTo(X+26,0);x.lineTo(X+13,150);x.lineTo(X+9,256);x.lineTo(X-9,256);x.lineTo(X-13,150);x.fill()}x.fillStyle=c2||'#101a33';for(const X of[0,256])for(const s of[-1,1]){x.beginPath();x.moveTo(X+s*22,0);x.lineTo(X+s*52,34);x.lineTo(X+s*42,50);x.lineTo(X+s*13,152);x.fill()}x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=2;for(const X of[0,256]){x.beginPath();x.moveTo(X,30);x.lineTo(X,256);x.stroke()}x.fillStyle='#d8b040';x.fillRect(208,64,16,3);if(s){x.fillStyle=s;for(const X of[0,256]){x.beginPath();x.moveTo(X-8,0);x.lineTo(X+8,0);x.lineTo(X+4,13);x.lineTo(X+10,118);x.lineTo(X,134);x.lineTo(X-10,118);x.lineTo(X-4,13);x.fill()}}}
  if(kind==='grease')for(let i=0;i<16;i++){x.fillStyle=`rgba(20,16,12,${rand(.15,.5)})`;x.beginPath();x.ellipse(rand(256),rand(60,250),rand(6,24),rand(4,13),rand(3),0,7);x.fill()}
  if(kind==='army'){for(let i=0;i<110;i++){x.fillStyle=pick(['#a8946a','#7d6f4a','#5f5c40','#c0ae84']);x.beginPath();x.ellipse(rand(256),rand(256),rand(8,24),rand(5,13),rand(3),0,7);x.fill()}x.fillStyle='#6a5f40';for(const X of[18,204])x.fillRect(X,120,34,50);x.fillRect(80,90,96,130);x.fillStyle='#22241a';x.fillRect(200,72,46,9)}
  if(kind==='rig'){x.fillStyle='#e8d84a';x.fillRect(0,140,256,16);x.fillRect(22,20,12,236);x.fillRect(222,20,12,236)}
  if(kind==='tank'||kind==='tee'||kind==='text'){}
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.28)');x.fillStyle=g;x.fillRect(0,0,w,h);noiseFill(x,w,h,900,.05)})}
/* little things people carry */
const HOLD={
  hatunder(C){const b=new Build().m('shiny');HATS.hardhat(b,'#f4f4f0');b.sph(0,.19,0,.026,'#d8a83a',.9,.4,1.5);const g=b.group();g.position.set(.05,-.1,-.02);g.rotation.set(PI/2-.2,0,0);C.fL.add(g);C.holdL=1},
  wine(C){const b=new Build().m('glass').cyl(0,.06,0,.036,.075,'#e8f0f0',.026,10).m('shiny').cyl(0,.055,0,.029,.045,'#5a0f1c',.022,10).cyl(0,-.06,0,.004,.12,'#dfe8e8').cyl(0,-.062,0,.028,.005,'#dfe8e8');const g=b.group();g.position.set(0,.02,.05);g.rotation.x=PI/2;C.handL.add(g)},
  bag(C){const b=new Build().m('shiny').box(0,-.3,0,.09,.2,.26,'#5a1420').box(0,-.13,0,.095,.03,.1,'#d8b040').m('metal').add(new THREE.TorusGeometry(.075,.008,5,12,PI),'#d8b040',0,-.1,0,0,PI/2,0);C.hand.add(b.group())},
  rag(C){const b=new Build().m('plain').box(-.13,-.3,-.17,.03,.26,.12,'#8a8478',.1).m('metal').add(new THREE.TorusGeometry(.028,.006,5,10),'#c8ccd0',.19,-.04,.03,0,PI/2,0).box(.2,-.17,.03,.01,.1,.03,'#d8b040').box(.2,-.15,.06,.01,.09,.02,'#c8ccd0');C.hips.add(b.group())}
};
/* spec: {face|f, skin, fem, fat(0..1), h, hair, hairC, hat, hatC, top:{k,c,c2,t}, sleeve:'short|long|none', pants, pantsK, shoes, dress, ...} */
class Char{
  constructor(s){
    this.s=s=Object.assign({pants:s.dressC||'#41557a',skin:'#d9a077',fat:.2,h:1,hair:'short',hairC:'#4a3018',hat:'none',top:{k:'tee',c:'#8a3b2e'},sleeve:'short',shoes:'#4a3222'},s);
    const face=faceTex(s),f=clamp(s.fat),F=s.fem?1:0,sk=s.skin,B=()=>new Build().m('plain');this.g=new THREE.Group();this.own=[];
    const J=()=>new THREE.Group(),add=(p,b)=>{for(const m of b.group().children.slice())p.add(m)};
    const hips=this.hips=J();hips.position.y=.93;this.body=J();this.body.add(hips);this.g.add(this.body);const torso=this.torso=J();hips.add(torso);
    // torso
    const m=s.muscle||0,rings=F?[s.dress?[-.04,.165+.08*f,.125+.09*f]:[-.07,.19+.1*f,.152+.13*f,.015*f],[.06,.155+.1*f,.12+.12*f,.01*f],[.18,.128+.13*f,.1+.13*f,.02*f],[.3,.15+.09*f,.115+.09*f,.028],[.36,.158+.07*f,.128+.07*f,.034],[.44,.165+.04*f,.105+.04*f,.01],[.5,.15,.08],[.535,.075,.062],[.56,.05,.05]]
      :[[-.075,.182+.118*f,.142+.158*f,.035*f],[.07,.162+.13*f,.12+.17*f,.045*f],[.18,.165+.14*f,.122+.18*f,.06*f],[.3,.178+.09*f+.02*m,.125+.11*f,.035*f],[.4,.2+.04*f+.03*m,.128+.05*f,.01],[.47,.195+.02*f+.03*m,.108+.02*f],[.52,.12+.02*f,.08],[.55,.066,.066],[.575,.06,.06]];
    const tt=clothTex(s.top.k,s.top.c,s.top.c2,s.top.t);const tm=new THREE.Mesh(loft(rings,16,true,.88),new THREE.MeshLambertMaterial({map:tt}));tm.castShadow=true;torso.add(tm);this.own.push(tm.geometry,tm.material,tt);
    const nb=B();nb.add(loft([[.5,.056+.02*f,.058+.02*f],[.6,.05+.02*f,.052+.02*f,.008]],10),sk);
    if(s.top.k==='tank'||s.dress==='strapless')nb.add(loft([[.455,.172,.1],[.515,.13,.082],[.545,.07,.064]],14,true,.88),sk);
    if(s.chain){nb.add(new THREE.TorusGeometry(.085,.009,5,18),s.chain,0,.505,.045,1.15,0,0)}if(s.pearls)[.09,.107].forEach((r,k)=>{for(let i=0;i<20;i++){const a=i/20*TAU;nb.sph(Math.sin(a)*r,.53-k*.03-Math.cos(a)*.028,Math.cos(a)*r*.95+.012,.011,'#f3eee4',1,1,1,6)}});
    if(s.collar!==0&&['button','palm','fern','plaid','work','cop','camo','hibiscus'].includes(s.top.k))[-1,1].forEach(d=>nb.add(G_BOX,s.top.c,d*.045,.535,.066,.6,d*.5,d*.5,.065,.012,.05));
    if(s.heart)nb.add(new THREE.TorusGeometry(.085,.005,5,18),'#d8a83a',0,.49,.05,1.05,0,0).sph(-.012,.395,.128,.02,'#d8a83a',1,1,.5,6).sph(.012,.395,.128,.02,'#d8a83a',1,1,.5,6).add(new THREE.ConeGeometry(.026,.04,4),'#d8a83a',0,.372,.128,PI);if(s.shawl){for(let i=0;i<44;i++){const a=i/44*TAU;nb.box(Math.sin(a)*.315,-.09,Math.cos(a)*.22,.012,.1,.012,i%2?'#221c1a':'#c9bba6')}nb.add(loft([[.05,.30,.2],[.2,.27,.18],[.4,.23,.15],[.5,.13,.1]],16,false),'#fff')}
    add(torso,nb);
    if(s.shawl){const g=loft([[0,.31,.215],[.2,.275,.19],[.4,.235,.155],[.52,.12,.095]],18,false),t2=clothTex('zebra','#c9bba6','#221c1a'),mm=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:t2,side:2}));mm.castShadow=true;torso.add(mm);this.own.push(g,mm.material,t2)}
    const pb=B();pb.add(loft([[-.1,.13+.07*f,.105+.07*f],[-.02,.168+.09*f+F*.012,.13+.1*f],[.05,.165+.1*f,.125+.12*f,.02*f]],14,true,.9),s.pants);if(!s.dress)pb.add(loft([[.03,.17+.1*f,.13+.13*f,.025*f],[.065,.168+.11*f,.13+.14*f,.03*f]],14,false,.9),s.belt||'#3a2414').box(0,.03,.135+.155*f,.06,.04,.02,'#d8b040');
    if(s.dress){const L=s.dress==='long'?-.82:-.5;pb.add(loft([[L,.27+.08*f,.24+.08*f],[L*.5,.215+.09*f,.18+.09*f],[-.05,.172+.09*f,.135+.1*f],[.07,.15+.1*f,.12+.11*f]],16,false),s.dressC||s.top.c)}
    add(hips,pb);
    if(s.train){const g=new THREE.CylinderGeometry(.19,.5,.88,14,1,true,PI*.55,PI*.9),mm=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:s.train,side:2,transparent:true,opacity:.5,depthWrite:false}));mm.position.set(0,-.4,-.02);hips.add(mm);this.own.push(g,mm.material)}
    // head
    this.neck=J();this.neck.position.set(0,.575,.012);torso.add(this.neck);this.head=J();this.head.position.y=.14;this.head.scale.setScalar(.95*(s.headS||1));this.neck.add(this.head);
    const hm=new THREE.Mesh(headGeo((s.f&&s.f.wide?lerp(.88,1.18,s.f.wide):1)*(1+f*.06),s.f&&s.f.jaw!==undefined?lerp(.78,1.25,s.f.jaw):1+f*.1,s.f&&s.f.nose!==undefined?.6+s.f.nose*1.4:1),new THREE.MeshLambertMaterial({map:face}));hm.castShadow=true;this.head.add(hm);this.own.push(hm.material);if(!s.face)this.own.push(face);
    const hb=B();[-1,1].forEach(d=>hb.sph(d*.1,hy(134),-.012,.027,sk,.45,1.15,.8,7));(HAIRS[s.hair]||HAIRS.short)(hb,s.hairC);(HATS[s.hat]||HATS.none)(hb,s.hatC||'#a33',s.hatC2);
    if(s.beard==='full'&&!s.face)hb.add(loft([[-.17,.03,.03,.05],[-.14,.066,.07,.035],[-.09,.088,.098,.016],[-.05,.094,.104,.004]],14,false),s.hairC);if(s.beard==='wizard')hb.add(loft([[-.42,.012,.012,.075],[-.28,.045,.035,.07],[-.14,.07,.066,.04],[-.09,.089,.098,.016],[-.05,.094,.104,.004]],14,false),s.hairC);
    if(s.glasses){const c=s.glasses==='shades'?'#0d0f12':'#c4d8de';[-1,1].forEach(d=>{if(s.glasses==='specs')hb.add(new THREE.TorusGeometry(.027,.0045,5,14),'#2a2220',d*.042,hy(110)-.002,.116);else hb.box(d*.042,hy(110)-.02,.112,.062,.036,.01,c);hb.box(d*.088,hy(108),.06,.008,.008,.1,c)});hb.box(0,hy(106),.116,.03,.008,.008,c)}
    if(s.earr)[-1,1].forEach(d=>s.drop?hb.sph(d*.112,hy(196),-.002,.022,s.earr,.7,1.7,.5,8).box(d*.108,hy(176),-.004,.004,.03,.004,s.earr):hb.sph(d*.106,hy(168),-.006,.017,s.earr,.7,1.5,.7,6));if(s.cigar)hb.add(new THREE.CylinderGeometry(.008,.011,.09,6),'#6b4424',.05,hy(178),.125,PI/2-.2,.7,0).sph(.08,hy(172),.16,.011,'#ff6a1c');if(s.straw)hb.add(new THREE.CylinderGeometry(.002,.002,.12,4),'#d8c060',.03,hy(178),.14,PI/2-.3,.4,0);
    add(this.head,hb);
    // arms
    const slv=s.sleeve,tc2=s.top.k==='vest'?'#d8822a':s.top.c,ar=1+f*.45+m*.3-F*.18;const arm=d=>{const U=J();U.position.set(d*(.205+.03*f+.02*m-F*.03),.445,0);torso.add(U);const u=B();const sc=slv==='none'?sk:tc2;u.add(loft([[-.29,.036*ar,.038*ar],[-.15,.043*ar,.046*ar],[-.03,.052*ar,.055*ar],[.03,.04*ar,.045*ar],[.05,.015,.02]],9),slv==='short'?sk:sc);if(slv==='short')u.add(loft([[-.19,.058*ar,.062*ar],[-.04,.059*ar,.063*ar],[.036,.044*ar,.05*ar],[.056,.015,.02]],9),sc);if(slv==='wide')u.add(loft([[-.28,.085,.085],[0,.056,.06],[.05,.02,.02]],9),sc);add(U,u);
      const L=J();L.position.y=-.28;U.add(L);const l=B();l.add(loft([[-.24,.025*ar,.027*ar],[-.1,.037*ar,.038*ar],[.01,.036*ar,.038*ar]],8),(slv==='long')?sc:sk);if(slv==='wide')l.add(loft([[-.2,.12,.11],[0,.08,.08]],10,false),sc);l.sph(0,-.285,.008,.04,sk,.62,1.25,.95,8).sph(-d*.022,-.27,.03,.014,sk,1,1.8,1,6);if(s.watch&&d===(s.watchS||-1))l.add(loft([[-.232,.034*ar,.036*ar],[-.2,.035*ar,.037*ar]],9,false),s.watch);if(s.bangle&&d>0)l.add(new THREE.TorusGeometry(.036,.006,5,12),s.bangle,0,-.2,0,PI/2);add(L,l);return[U,L]};
    [this.aL,this.fL]=arm(1);[this.aR,this.fR]=arm(-1); // +x is character's left (facing +z)
    this.hand=J();this.hand.position.set(0,-.29,.02);this.fR.add(this.hand);this.handL=J();this.handL.position.set(0,-.29,.02);this.fL.add(this.handL);
    const lr=1+f*.45-F*.04+m*.12,sh=s.pantsK==='shorts',lc=s.dress?sk:s.pants;const leg=d=>{const T=J();T.position.set(d*(.088+.03*f),-.045,0);hips.add(T);const t=B();t.add(loft([[-.44,.052*lr,.055*lr],[-.22,.068*lr,.074*lr],[-.04,.082*lr,.092*lr],[.03,.07*lr,.08*lr]],10),lc);if(sh)t.add(loft([[-.4,.082*lr,.09*lr],[0,.086*lr,.096*lr]],10,false),lc);add(T,t);const K=J();K.position.y=-.43;T.add(K);const k=B();k.add(loft([[-.4,.036*lr,.04*lr],[-.16,.05*lr,.056*lr,-.008],[.01,.05*lr,.054*lr]],9),sh||s.dress?sk:lc);if(!sh&&!s.dress)k.add(loft([[-.41,.056*lr,.062*lr],[-.3,.05*lr,.056*lr]],9,false),lc);k.add(loft([[-.455,.045,.115,.045],[-.43,.047,.118,.045],[-.4,.042,.09,.03],[-.36,.036,.045,0]],10,true,.8),s.shoes);if(s.boots)k.add(loft([[-.42,.046,.05],[-.22,.056*lr,.06*lr]],9,false),s.shoes);add(K,k);return[T,K]};
    [this.lL,this.kL]=leg(1);[this.lR,this.kR]=leg(-1);
    this.g.scale.setScalar(s.h);this.ph=Math.random()*9;this.t=Math.random()*99;this.wpn=null;this.dead=0;this.P={};this.blend=0;
    if(s.mustGrab)s.mustGrab(this);if(s.hold)for(const h of s.hold)HOLD[h](this);
  }
  prop(m,left){(left?this.handL:this.hand).add(m)}
  setWeapon(k){if(this.wk===k)return;this.wk=k;if(this.wpn){this.hand.remove(this.wpn);this.wpn=null}if(k&&WEAP[k]&&WEAP[k].mesh){this.wpn=weaponMesh(k);this.hand.add(this.wpn)}}
  /* st: {speed, aim, pitch, sit, swim, air, punch(0..1), talk, dead, crouch, drive, lounge} */
  anim(dt,st={}){
    this.t+=dt;const t=this.t,sp=st.speed||0,run=clamp((sp-2.2)/3.5),wk=clamp(sp/1.4);this.ph+=dt*(sp>.1?lerp(5.6,10.4,run)*clamp(sp/(run>.2?5.8:1.7),.5,1.5):0);const s=Math.sin(this.ph),c=Math.cos(this.ph);
    const o={bx:0,by:0,hy:.93,tx:.02,ty:0,tz:0,nx:0,ny:0,aLx:0,aLz:.12,fL:-.18,aRx:0,aRz:-.12,fR:-.18,aRy:0,aLy:0,lL:0,lR:0,kL:.04,kR:.04,lLz:0,lRz:0};
    const br=Math.sin(t*1.7)*.012;
    if(st.sit||st.lounge){o.hy=.5;o.lL=o.lR=-1.45;o.kL=o.kR=1.4;o.lLz=.1;o.lRz=-.1;if(st.drive){o.aLx=o.aRx=-1.05+(st.steer||0)*.0;o.aLx+=(st.steer||0)*.3;o.aRx-=(st.steer||0)*.3;o.fL=o.fR=-.55;o.tx=-.08}else{o.aLx=-.5;o.fL=-1.1;o.aRx=-.3;o.fR=-1.3-(Math.sin(t*.35)>.55?.9:0);o.tx=-.16;o.nx=.05;if(st.lounge){o.lL=-1.35;o.lR=-1.6;o.kR=1.1;o.lRz=.18}}if(st.car){o.hy=.52;o.lL=-1.34;o.lR=-1.42;o.kL=.42+(st.drive?.1:.25);o.kR=.46;o.lLz=.07;o.lRz=-.05}if(st.straddle){o.lLz=.5;o.lRz=-.5;o.kL=o.kR=1.5;o.tx=.18}}
    else if(st.swim){o.bx=1.25;o.hy=.75;o.aLx=-2.6+s*.9;o.aRx=-2.6-s*.9;o.lL=Math.sin(t*7)*.4;o.lR=-o.lL;o.kL=o.kR=.3;o.nx=-.7;if(sp<.4){o.bx=.25;o.aLx=-1.2+Math.sin(t*3)*.3;o.aRx=-1.2-Math.sin(t*3)*.3;o.aLz=.7;o.aRz=-.7}}
    else{const A=lerp(.5,.98,run)*wk;o.lL=s*A-.04*run;o.lR=-s*A-.04*run;o.kL=Math.max(0,-c)*lerp(.75,1.6,run)*wk+.06;o.kR=Math.max(0,c)*lerp(.75,1.6,run)*wk+.06;o.aLx=-s*lerp(.42,.9,run)*wk;o.aRx=s*lerp(.42,.9,run)*wk;o.fL=lerp(-.2,-1.4,run*wk);o.fR=o.fL;o.tx=.03+run*.16*wk;o.ty=s*.1*wk;o.hy=.93-Math.abs(c)*lerp(.012,.045,run)*wk+br*(1-wk)*.4-.03*run*wk;
      if(wk<.1){o.ty=Math.sin(t*.6)*.04;o.ny=Math.sin(t*.43)*.18}
      if(st.air){o.lL=-.5;o.lR=.25;o.kL=.8;o.kR=.6;o.aLz=.8;o.aRz=-.8}}
    if(st.sneak&&!st.sit&&!st.swim&&!st.air){o.hy=.7-Math.abs(c)*.02*wk;o.tx=.5;o.nx=-.35;o.lL=-.95+s*.45*wk;o.lR=-.95-s*.45*wk;o.kL=1.25+Math.max(0,-c)*.4*wk;o.kR=1.25+Math.max(0,c)*.4*wk}
    if(st.talk){o.nx+=Math.sin(t*8.5)*.055;o.aRx+=-.55-Math.sin(t*3.1)*.28;o.fR=-1-Math.sin(t*2.3)*.35;o.aRz=-.22;o.ny=Math.sin(t*1.2)*.1}
    if(st.pose==='phone'){o.aRx=-1.1;o.fR=-2.15;o.aRz=.1;o.nx=.05}if(st.pose==='arms'){o.aLx=o.aRx=-.55;o.fL=o.fR=-1.75;o.aLz=-.1;o.aRz=.1}if(st.pose==='paint'){o.aRx=-1.2+Math.sin(t*2)*.2;o.fR=-.5;o.aLx=-.7;o.fL=-1.2}if(st.pose==='hold'){o.aLx=o.aRx=-.65;o.fL=o.fR=-1.35;o.aLz=-.18;o.aRz=.18}if(st.pose==='dance'){o.aLx=-2.4+Math.sin(t*6)*.4;o.aRx=-2.4-Math.sin(t*6)*.4;o.ty=Math.sin(t*3)*.4;o.lLz=.2;o.lRz=-.2;o.hy=.9+Math.sin(t*6)*.03}if(st.pose==='hoe'){const k=Math.sin(t*2.6);o.aLx=o.aRx=-1.15-k*.55;o.fL=o.fR=-.55;o.aLz=-.2;o.aRz=.2;o.tx=.42+k*.14;o.nx=.1;o.lL=-.25;o.lR=.2;o.kL=.25}if(st.pose==='drink'){o.aRx=-1.75;o.fR=-1.85;o.aRz=.22;o.nx=-.38}if(st.pose==='emperor'){o.aRx=-2.25;o.aRz=-.3;o.fR=-.12;o.aLx=.25;o.aLz=.75;o.fL=-1.35;o.lLz=.08;o.lRz=-.08;o.lL=-.1;o.nx=-.12;o.ny=0;o.ty=0}if(st.pose==='wrench'){o.aRx=-1+Math.sin(t*4)*.18;o.fR=-.9;o.aLx=-.5;o.fL=-1.2;o.tx=.15}if(st.pose==='radio'){o.aLx=-1;o.fL=-2.2;o.aLz=-.1;o.aRx=.15;o.aRz=-.4;o.fR=-1.1}if(st.pose==='hands'){o.aLx=o.aRx=-2.8;o.fL=o.fR=-.5}
    if(st.aim){const two=!WEAP[st.aim]||WEAP[st.aim].two,p=st.pitch||0;o.aRx=-1.5-p;o.aRz=.02;o.fR=-.06;if(two){o.aRx=-1.25-p;o.fR=-.35;o.aLx=-1.35-p;o.aLy=0;o.aLz=-.42;o.fL=-.45;o.ty=st.sit?0:.0}o.nx=-p*.5;o.tx=.05}
    else if(this.wpn&&WEAP[this.wk].two&&!st.sit&&!st.talk){o.aRx=-.5+s*.12*wk;o.fR=-1.05;o.aRz=.02;o.aLx=-.85+s*.12*wk;o.fL=-.85;o.aLz=-.35}
    if(st.punch){const k=Math.sin(clamp(st.punch)*PI);if(st.punchL){o.aLx=-1.5*k-.6;o.fL=-1.6*(1-k);o.ty=-.5*k}else{o.aRx=-1.5*k-.6;o.fR=-1.6*(1-k);o.ty=.5*k}}
    if(st.dead){this.dead=Math.min(1,this.dead+dt*2.4);const d=1-Math.pow(1-this.dead,2);o.bx=-1.5*d;o.hy=lerp(.93,.17,d);o.aLz=1.1*d;o.aRz=-.8*d;o.aLx=-.5*d;o.lL=.12;o.lR=-.18;o.kL=.5*d;o.tx=0}else this.dead=0;
    const k=st.dead||st.snap?1:1-Math.exp(-14*dt),P=this.P;for(const q in o)P[q]=P[q]===undefined?o[q]:P[q]+(o[q]-P[q])*k;
    this.body.rotation.x=P.bx;this.hips.position.y=P.hy;this.torso.rotation.set(P.tx,P.ty,P.tz);this.neck.rotation.set(P.nx,P.ny-P.ty*.6,0);
    this.aL.rotation.set(P.aLx,P.aLy,P.aLz);this.aR.rotation.set(P.aRx,P.aRy,P.aRz);this.fL.rotation.x=P.fL;this.fR.rotation.x=P.fR;this.lL.rotation.set(P.lL,0,P.lLz);this.lR.rotation.set(P.lR,0,P.lRz);this.kL.rotation.x=P.kL;this.kR.rotation.x=P.kR;
  }
  dispose(){this.own.forEach(o=>o.dispose&&o.dispose());this.g.traverse(m=>{if(m.isMesh&&!m.userData.keep&&!Object.values(_headG).includes(m.geometry))m.geometry.dispose()})}
}
/* ================= weapons ================= */
const WEAP={
  fist:{n:'Fists',dmg:14,rate:.42,range:1.7,melee:1},
  bat:{n:'Ball Bat',dmg:42,rate:.55,range:2.1,melee:1,mesh:1,price:80},
  pistol:{n:'9mm "Lil Sis"',dmg:24,rate:.24,range:90,mag:15,spread:.012,mesh:1,price:250,ammo:30,snd:'pistol'},
  revolver:{n:'.44 "Granddaddy"',dmg:62,rate:.55,range:120,mag:6,spread:.008,mesh:1,price:650,ammo:18,snd:'big'},
  sawed:{n:'Sawed-Off "Mama Tried"',dmg:15,rate:.55,range:26,mag:2,pel:10,spread:.1,mesh:1,price:500,ammo:16,snd:'shot',two:1},
  pump:{n:'Pump "Dove Season"',dmg:17,rate:.8,range:48,mag:8,pel:9,spread:.05,mesh:1,price:900,ammo:24,snd:'shot',two:1},
  smg:{n:'SMG "Weed Eater"',dmg:15,rate:.075,range:70,mag:36,spread:.03,mesh:1,price:1200,ammo:108,snd:'smg',auto:1},
  tommy:{n:'Tommy Gun "Sunday Gravy"',dmg:21,rate:.07,range:95,mag:50,spread:.026,mesh:1,price:2600,ammo:150,snd:'smg',auto:1,two:1},
  ak:{n:'AK "Moscow Mule"',dmg:27,rate:.11,range:140,mag:30,spread:.018,mesh:1,price:2200,ammo:90,snd:'rifle',auto:1,two:1},
  ar:{n:'AR "Second Amendment"',dmg:24,rate:.085,range:160,mag:30,spread:.011,mesh:1,price:2800,ammo:90,snd:'rifle',auto:1,two:1},
  hunting:{n:'.30-06 "Deer John"',dmg:150,rate:1.15,range:400,mag:5,spread:.001,mesh:1,price:3000,ammo:20,snd:'big',two:1,zoom:20},
  minigun:{n:'Minigun "Church Organ"',dmg:20,rate:.04,range:140,mag:300,spread:.03,mesh:1,price:15000,ammo:600,snd:'smg',auto:1,two:1},
  rpg:{n:'RPG "Snow Cone"',dmg:0,rate:1.5,range:250,mag:1,rocket:1,mesh:1,price:6000,ammo:5,snd:'rocket',two:1}
};
const WORDER=['fist','bat','pistol','revolver','sawed','pump','smg','tommy','ak','ar','hunting','minigun','rpg'];
const _wg={};
function weaponMesh(k){ // barrel points along -y of the hand (arm direction) => build along +z then rotate
  if(!_wg[k]){const b=new Build().m('shiny'),D='#1b1d20',M='#3a3d42',Wd='#7a4522';const barrel=(z0,z1,r,y=0,c=D,x=0)=>b.add(new THREE.CylinderGeometry(r,r,z1-z0,8),c,x,y,(z0+z1)/2,PI/2);
    if(k==='bat')b.m('plain').add(new THREE.CylinderGeometry(.035,.016,.8,8),'#c79a5a',0,0,.36,PI/2);
    if(k==='hush'){b.box(0,0,.07,.03,.05,.2,D).box(0,-.09,0,.028,.1,.05,M);barrel(.17,.36,.022)}
    if(k==='pistol')b.box(0,.0,.07,.03,.05,.2,D).box(0,-.09,.0,.028,.1,.05,M);
    if(k==='revolver'){barrel(.0,.27,.016,.04,'#aab0b6');b.add(new THREE.CylinderGeometry(.032,.032,.07,8),'#8f959b',0,.03,.03,PI/2).box(0,-.1,-.03,.03,.12,.05,Wd)}
    if(k==='sawed'){barrel(.0,.34,.017,.03,D,.017);barrel(.0,.34,.017,.03,D,-.017);b.box(0,-.05,-.1,.04,.08,.18,Wd).box(0,-.02,.12,.05,.04,.16,Wd)}
    if(k==='pump'){barrel(-.05,.62,.016,.035);barrel(-.02,.5,.018,0);b.box(0,-.03,-.02,.045,.08,.2,D).box(0,-.07,-.24,.04,.1,.28,Wd).box(0,-.025,.3,.05,.05,.17,Wd)}
    if(k==='smg'){b.box(0,-.01,.06,.045,.075,.28,D).box(0,-.19,.05,.028,.18,.04,M).box(0,-.09,-.03,.03,.09,.04,M);barrel(.18,.3,.013,.03)}
    if(k==='tommy'){barrel(.12,.6,.014,.03);for(let i=0;i<9;i++)b.add(new THREE.CylinderGeometry(.021,.021,.012,8),M,0,.03,.2+i*.035,PI/2);b.box(0,.03,.6,.035,.04,.05,D).box(0,-.01,.03,.05,.085,.34,D).box(0,-.07,-.27,.045,.1,.28,Wd).box(0,-.1,-.05,.035,.12,.05,Wd).box(0,-.1,.32,.035,.12,.05,Wd);b.add(new THREE.CylinderGeometry(.105,.105,.06,16),M,0,-.13,.11,PI/2).add(new THREE.CylinderGeometry(.03,.03,.07,8),D,0,-.13,.11,PI/2)}
    if(k==='ak'){barrel(.1,.66,.012,.03);barrel(.12,.5,.012,.06);b.box(0,-.015,.05,.045,.08,.3,D).box(0,-.0,.3,.05,.05,.18,Wd).box(0,-.07,-.24,.04,.1,.28,Wd).box(0,-.2,.1,.03,.2,.06,M,0,-.35).box(0,-.1,-.06,.03,.1,.04,Wd)}
    if(k==='ar'){barrel(.1,.64,.012,.03);b.box(0,-.01,.05,.045,.08,.28,D).box(0,-.0,.3,.055,.055,.24,M).box(0,-.05,-.22,.04,.1,.2,D).box(0,-.17,.08,.03,.17,.06,M).box(0,-.1,-.05,.03,.1,.04,D).box(0,.07,.05,.035,.04,.12,M)}
    if(k==='hunting'){barrel(.0,.82,.014,.035);b.box(0,-.03,.08,.045,.06,.5,Wd).box(0,-.08,-.24,.04,.11,.32,Wd);barrel(-.1,.2,.024,.1)}
    if(k==='minigun'){for(let i=0;i<6;i++)b.add(new THREE.CylinderGeometry(.013,.013,.7,6),M,Math.cos(i/6*TAU)*.04,-.02+Math.sin(i/6*TAU)*.04,.42,PI/2);b.add(new THREE.CylinderGeometry(.085,.085,.26,10),D,0,-.02,0,PI/2).box(.13,-.12,0,.16,.18,.2,'#5d6b38')}
    if(k==='rpg'){barrel(-.5,.5,.045,.05,'#5d6b38');b.add(new THREE.ConeGeometry(.075,.22,10),'#6f7d3e',0,.05,.66,PI/2).add(new THREE.CylinderGeometry(.075,.045,.08,10),'#6f7d3e',0,.05,.52,PI/2).box(0,-.09,.05,.03,.12,.04,Wd)}
    _wg[k]=b.geos()}
  const G=new THREE.Group();for(const m in _wg[k]){const q=new THREE.Mesh(_wg[k][m],MATS[m]);q.userData.keep=true;q.castShadow=true;G.add(q)}G.rotation.x=PI/2;G.position.y=-.02;return G;
}
/* ================= named cast ================= */
const CAST={
  bigbass:{name:'BIG BASS',col:'#8fe02a',voice:{p:.55,r:.92},spec:{face:'bigbass',fat:.75,h:1.06,muscle:.5,hair:'crew',hairC:'#2e1c12',top:{k:'fern',c:'#22233f',c2:'#3a3b62'},pants:'#c2ab82',shoes:'#4a3020',chain:'#e8b830',watch:'#e8b830'}},
  porker:{name:'PORKER',col:'#8fe02a',voice:{p:.7,r:.8},spec:{face:'porker',fat:.55,h:1.07,hair:'sidepart',hairC:'#8a6236',top:{k:'button',c:'#eceaf0'},pants:'#bda67c',shoes:'#6b3f24',boots:1}},
  coleman:{name:'COLEMAN',col:'#8fe02a',voice:{p:.5,r:.95},spec:{face:'coleman',fat:.6,h:1.06,muscle:.8,hair:'crew',hairC:'#4a2e1c',top:{k:'palm',c:'#23223c',c2:'#c9ab74'},pants:'#5a5a50',shoes:'#3a2a1c',watch:'#9aa'}},
  maisie:{name:'MAISIE',col:'#8fe02a',voice:{p:1.35,r:1.02,f:1},spec:{face:'maisie',fem:1,fat:.08,h:.97,hair:'long',hairC:'#a8743c',top:{k:'plain',c:'#f4efe8'},sleeve:'none',dress:'strapless',dressC:'#f4efe8',shoes:'#c9a27a',watch:'#eee'}},
  abuela:{name:'ABUELA',col:'#ffb52e',voice:{p:.9,r:.85,f:1,es:1},spec:{face:'abuela',fem:1,fat:.42,h:.93,hair:'curly',hairC:'#c9c6c2',hold:['wine'],bangle:'#2f9a68',top:{k:'plain',c:'#17171a'},sleeve:'wide',shawl:1,dress:'long',dressC:'#17171a',pants:'#17171a',shoes:'#111',pearls:1,earr:'#e8e4da'}},
  marcus:{name:'MARCUS',col:'#ffb52e',voice:{p:.65,r:.95},spec:{face:'marcus',fat:.35,h:1.07,muscle:.5,hair:'buzz',hairC:'#5a4a3a',hat:'cap',hatC:'#d9cbb0',top:{k:'work',c:'#232326'},pants:'#a88b5e',shoes:'#4a3020',belt:'#5a3018'}},
  diane:{name:'DIANE',col:'#ffb52e',voice:{p:1.15,r:1.08,f:1},spec:{face:'diane',fem:1,fat:.08,h:.98,hair:'topbun',hairC:'#d8a04c',hat:'visor',hatC:'#f4f0ee',top:{k:'button',c:'#f4eef0'},sleeve:'none',pants:'#26304a',shoes:'#5a3a24',bangle:'#e8b830',watch:'#222',earr:'#f0e8da'}},
  jose:{name:'JOSE',col:'#ffb52e',voice:{p:.95,r:1.08},spec:{face:'jose',fat:.12,h:1.03,muscle:.4,hair:'curly',hairC:'#2a1a14',top:{k:'button',c:'#e8e4e0'},pants:'#2a2c3a',shoes:'#d8d0c0',watch:'#aab'}},
  titi:{name:'TITI',col:'#4fe0cf',voice:{p:.95,r:.78,f:1},spec:{face:'titi',fem:1,fat:.12,h:1,hair:'vlong',hairC:'#b3aaa0',top:{k:'embroid',c:'#ecd6a6',c2:'#c08a2c'},sleeve:'wide',dress:'long',dressC:'#e6cd9a',pants:'#e6cd9a',shoes:'#8a6a44',heart:1,earr:'#e8b03a',drop:1,cigar:1}},
  cac:{name:'CAC',col:'#ff7ad0',voice:{p:1.7,r:1.28,f:1},spec:{fem:1,fat:.15,h:.88,skin:'#d8a98c',hair:'afro',hairC:'#d8d0dc',top:{k:'tiedye',c:'#e84a5f'},sleeve:'long',pants:'#8a5aa8',shoes:'#ff7ad0',teeth:1,earr:'#3ad0c0',f:{eye:1,brow:.1,mouth:.7,nose:.6,age:1,jaw:.2,wide:.3,eyeC:'#3aa07a'}}},
  sheriff:{name:'SHERIFF BUFORD',col:'#6fb7ff',voice:{p:.4,r:.85},spec:{fat:.95,h:1.02,skin:'#e09a78',hair:'crew',hairC:'#8a8078',hat:'sheriff',beard:'stache',glasses:'shades',top:{k:'cop',c:'#c8b088',t:'BUFORD'},pants:'#2c4a38',shoes:'#22180f'}},
  noel:{name:'NOEL',col:'#39e6f2',voice:{i:'theremin',p:1.05,r:1.1},spec:{face:'noel',fat:.1,h:1.03,muscle:.35,hair:'messy',hairC:'#4a2a1a',hat:'goggles',top:{k:'hibiscus',c:'#1b2342'},pants:'#c0a077',shoes:'#5a4030',belt:'#6a4a2c'}},
  scotty:{name:'DEPUTY SCOTTY',col:'#6fb7ff',voice:{i:'harp',p:.75,r:1},spec:{face:'scotty',fat:.42,h:1.06,muscle:.55,hair:'curly',hairC:'#1e1612',top:{k:'cop',c:'#cbb28a',t:'S. LANGHAM'},pants:'#26432f',shoes:'#16130f',belt:'#111'}},
  earlene:{name:'MISS EARLENE, DISPATCH',col:'#6fb7ff',voice:{i:'trumpet',p:1.3,r:1,f:1},spec:{fem:1,fat:.6,h:.95,skin:'#a8704a',hair:'afro',hairC:'#6a625c',top:{k:'cop',c:'#cbb28a',t:'EARLENE'},pants:'#26432f',shoes:'#222',earr:'#e8c040',f:{eye:.7,brow:.4,mouth:.8,nose:.5,age:.7,eyeC:'#2a1a10'}}},
  randy:{name:'ACTING BIG BASS (RANDY)',col:'#8fe02a',voice:{i:'banjo',p:.8,r:1.1},spec:{fat:0,h:1.13,skin:'#f0c4a0',hair:'mullet',hairC:'#e0c070',beard:'handle',glasses:'shades',teeth:1,hat:'straw',top:{k:'tank',c:'#f7e11e'},sleeve:'none',pants:'#41557a',pantsK:'shorts',shoes:'#e8e0d0'}},
  hector:{name:'TÍO HECTOR',col:'#ffb52e',voice:{i:'guitar',p:.8,r:1},spec:{fat:.7,h:.96,skin:'#b07a52',hair:'bald',hairC:'#8a8078',beard:'stache',glasses:'shades',top:{k:'palm',c:'#a83a5a',c2:'#f0d8a0'},pants:'#e8e0d0',pantsK:'shorts',shoes:'#c9a27a'}},
  keeper:{name:'THE KEEPER',col:'#4fe0cf',voice:{p:.7,r:.75,f:1},spec:{fem:1,fat:.15,h:1,skin:'#9a6a48',hair:'vlong',hairC:'#2a2422',top:{k:'plain',c:'#c9b48a'},sleeve:'wide',dress:'long',dressC:'#c9b48a',pants:'#c9b48a',shoes:'#7a5a3a',chain:'#efe8d8',f:{eye:.4,brow:.4,mouth:.4,nose:.6,age:.8,eyeC:'#2a1a10'}}},
  elder:{name:'THE ELDER',col:'#4fe0cf',voice:{p:.4,r:.72},spec:{fat:.1,h:1.07,skin:'#96644a',hair:'long',hairC:'#2a2422',top:{k:'plain',c:'#b89a6a'},sleeve:'wide',pants:'#8a6a44',shoes:'#7a5a3a',chain:'#efe8d8',f:{eye:.3,brow:.5,mouth:.4,nose:.7,age:.7,eyeC:'#2a1a10'}}},
  creed:{name:'CREED',col:'#e8b830',voice:{p:.7,r:.95},spec:{face:'creed',fat:.18,h:1.12,muscle:.75,hair:'crew',hairC:'#2e1d14',top:{k:'suit',c:'#1b2748'},sleeve:'long',pants:'#1b2748',shoes:'#2a1a12',belt:'#6a3d1e',chain:'#e8b830',watch:'#e8b830',hold:['hatunder']}},
  lila:{name:'LILA',col:'#f4d9a0',voice:{p:1.1,r:.95,f:1},spec:{face:'lila',fem:1,fat:.04,h:.99,hair:'vlong',hairC:'#15100e',top:{k:'plain',c:'#f8f6f2'},sleeve:'none',dress:'strapless',dressC:'#f8f6f2',train:'#ffffff',shoes:'#e8d8b8',earr:'#e8b830',drop:1,chain:'#e8b830',bangle:'#e8b830'}},
  ryan:{name:'RYAN',col:'#ff6a4a',voice:{p:.6,r:1},spec:{face:'ryan',fat:.72,h:1.07,muscle:.7,hair:'sidepart',hairC:'#15100e',top:{k:'grease',c:'#b3222a'},pants:'#27304a',shoes:'#3a2416',boots:1,belt:'#3a2416',hold:['rag']}},
  johnny:{name:'JOHNNY',col:'#ffb52e',voice:{p:.9,r:1.05},spec:{face:'johnny',fat:.14,h:1.03,muscle:.4,hair:'messy',hairC:'#2a1a12',hat:'crown',hatC:'#7c7e82',top:{k:'plaid',c:'#6a1f26',c2:'#1a1416'},sleeve:'long',pants:'#3a4a68',shoes:'#5a3a24',boots:1,belt:'#6a4420',hold:['rag']}},
  gary:{name:'GARY',col:'#8fe02a',voice:{p:.65,r:.9},spec:{face:'gary',fat:.5,h:1,muscle:.6,hair:'crew',hairC:'#241812',top:{k:'button',c:'#6b6f45'},pants:'#3a4a68',shoes:'#4a3020',boots:1,belt:'#6a3d1e'}},
  capo:{name:'IL CAPO',col:'#ff4d63',voice:{p:.6,r:.9,it:1},spec:{por:1,skin:'#dba482',fat:.4,h:1.01,muscle:.3,hair:'short',hairC:'#a8a49c',top:{k:'suit',c:'#1a2340',c2:'#141b33'},sleeve:'long',pants:'#b39a6c',shoes:'#6a3d1e',belt:'#6a3d1e',watch:'#e8b830',hold:['wine'],f:{eye:.35,brow:.8,mouth:.45,nose:.85,age:.95,jaw:.6,wide:.55,eyeC:'#5a4a38'}}},
  andrea:{name:'ANDREA MASTARELLI',col:'#ff4d63',voice:{p:.8,r:1.02},spec:{face:'andrea',fat:.08,h:1.06,muscle:.5,hair:'crew',hairC:'#17110e',top:{k:'suit',c:'#2c2e36',c2:'#22242b',t:'#b3141f'},sleeve:'long',pants:'#2c2e36',shoes:'#15100c',belt:'#15100c',watch:'#c8ccd0'}},
  matteo:{name:'MATTEO MASTARELLI',col:'#ff4d63',voice:{p:.95,r:1.08},spec:{face:'matteo',fat:.1,h:1.05,muscle:.45,hair:'curly',hairC:'#8a5f38',top:{k:'button',c:'#9cc4e4'},sleeve:'long',pants:'#23252c',shoes:'#15100c',belt:'#15100c',chain:'#e8b830'}},
  dale:{name:'ONE-TOOTH DALE',col:'#ddd',voice:{p:.8,r:.9},spec:{fat:.5,h:.98,skin:'#d9a080',hair:'mullet',hairC:'#8a5a30',beard:'handle',teeth:1,hat:'trucker',hatC:'#2f6da8',top:{k:'tank',c:'#e8e4da'},sleeve:'none',pants:'#41557a',shoes:'#5a3a24'}},
  bubba:{name:'BUBBA',col:'#ddd',voice:{p:.6,r:1.05},spec:{fat:.85,h:1,skin:'#e0a585',hair:'short',hairC:'#a8743c',beard:'full',hat:'cowboy',hatC:'#5a3a24',top:{k:'plaid',c:'#a83a2a',c2:'#5a1a14'},pants:'#30405c',shoes:'#5a3a24'}},
  rusty:{name:'RUSTY NUTZ',col:'#ddd',voice:{p:.75,r:1},spec:{fat:.2,h:1.04,skin:'#d09470',hair:'bald',beard:'wizard',hairC:'#b8502a',hat:'backcap',hatC:'#222',top:{k:'text',c:'#30363c',c2:'#ffb52e',t:'TIGHTEN|DEEZ'},pants:'#30363c',shoes:'#222'}},
  marlene:{name:'CAPTAIN MARLENE',col:'#ddd',voice:{p:1.05,r:.92,f:1},spec:{fem:1,fat:.45,h:.98,skin:'#c98a64',hair:'pony',hairC:'#c9a060',hat:'visor',hatC:'#1d4f8f',glasses:'shades',top:{k:'tee',c:'#3aa0c0'},pants:'#d8c8a0',pantsK:'shorts',shoes:'#eee'}}
};
const SKINS=['#f0c4a0','#e8b48c','#d9a077','#c98a64','#a8704a','#7a4c30','#5a3622'],HAIRC=['#1c1410','#3a2416','#5c3a1e','#8a5a30','#b8863c','#d8b060','#a8421e','#8a8078','#d8d4cc'];
function redneckSpec(fem=Math.random()<.4){const hc=pick(HAIRC),top=pick([{k:'plaid',c:pick(['#a83a2a','#2f5a8a','#3f6a3a','#8a7a3a']),c2:'#1c1c22'},{k:'camo',c:'#55592f'},{k:'tank',c:pick(['#e8e4da','#5a6068','#a83a3a'])},{k:'text',c:pick(['#22262c','#5a2020','#22405a','#e8e0d0']),c2:'#e8a830',t:pick(['GONE|FISHIN','MAMA|TRIED','BASS|LIFE','HOLD MY|BEER','LAKE|HAIR','GIT|R|DUN','I BRAKE|FOR|BAIT','ROLL|TIDY'])},{k:'tiedye',c:'#fff'},{k:'button',c:'#c9b896'}]);
  return{fem,fat:Math.pow(Math.random(),.8),h:rand(.93,1.07)*(fem?.95:1),skin:pick(SKINS),hair:fem?pick(['long','pony','bun','short','afro','mullet']):pick(['mullet','mullet','short','bald','buzz','crew','long']),hairC:hc,hat:pick(['none','none','cap','trucker','cowboy','camo','straw','backcap']),hatC:pick(['#a33','#2f5a8a','#3f6a3a','#d8641c','#222']),beard:fem?'':pick(['','stubble','full','goatee','stache','handle','wizard','chops']),teeth:Math.random()<.3,straw:Math.random()<.15,glasses:Math.random()<.2?'shades':0,top,sleeve:top.k==='tank'?'none':top.k==='plaid'&&Math.random()<.5?'long':'short',pants:pick(['#41557a','#2f3d5a','#6b5a3c','#55592f','#8a7a5a']),pantsK:Math.random()<.35?'shorts':'',shoes:pick(['#5a3a24','#222','#e8e0d0','#8a5a34']),f:{eye:Math.random(),brow:Math.random(),mouth:Math.random(),nose:Math.random(),age:Math.random(),jaw:Math.random(),wide:Math.random()}}}
const GOON={bass:()=>({...redneckSpec(false),top:pick([{k:'text',c:'#1f55b5',c2:'#f7e11e',t:'BIG|BASS'},{k:'fern',c:'#1f3f7a',c2:'#3a62a8'}]),sleeve:'short',hat:pick(['cap','trucker','backcap']),hatC:'#d22d2d'}),
  lang:()=>({...redneckSpec(false),top:{k:'vest',c:'#d8822a'},sleeve:'short',hat:'hardhat',hatC:'#b8f02a'}),
  mafia:()=>{const dk=pick([['#16171b','#0e0f12'],['#1d2130','#141724'],['#2a2320','#1c1715'],['#24262b','#17181c']]);return{fat:rand(0,.7),muscle:rand(.3,.8),h:rand(.97,1.09),skin:pick(['#e0ab84','#d59a74','#cf9672','#c98a64']),hair:pick(['sidepart','crew','short','curly']),hairC:pick(['#15100d','#241812','#1c1410','#6a6560']),beard:pick(['','','stubble','stache','goatee']),glasses:Math.random()<.4?'shades':0,hat:pick(['fedora','fedora','none','none']),hatC:dk[0],top:{k:'suit',c:dk[0],c2:dk[1],t:pick(['#b3141f','#1f7a3a','#e8e4da','#111'])},sleeve:'long',pants:dk[0],shoes:'#111',belt:'#111',watch:'#e8b830',f:{eye:Math.random(),brow:rand(.5,1),mouth:Math.random(),nose:rand(.4,1),age:Math.random(),jaw:Math.random(),wide:Math.random()}}},
  cop:()=>({...redneckSpec(false),top:{k:'cop',c:'#c8b088'},sleeve:'short',pants:'#2c4a38',pantsK:'',hat:'sheriff',shoes:'#22180f',straw:0,beard:pick(['stache','','stubble']),glasses:'shades'}),
  army:()=>({fat:rand(.05,.3),muscle:rand(.4,.9),h:rand(1,1.09),skin:pick(SKINS),hair:'buzz',hairC:pick(HAIRC),beard:'',hat:'helmet',hatC:'#8a7d58',glasses:'shades',top:{k:'army',c:'#94845c'},sleeve:'long',pants:'#8a7c56',shoes:'#6a5636',boots:1,belt:'#4a4630',f:{eye:Math.random(),brow:.7,mouth:Math.random(),nose:Math.random(),age:.4,jaw:.8,wide:Math.random()}}),
  rig:()=>({...redneckSpec(false),top:{k:'rig',c:'#1d2f5a'},sleeve:'long',hat:'hardhat',hatC:'#f4f4f0',pants:'#1d2f5a',pantsK:'',glasses:0}),
  mblf:()=>({...redneckSpec(false),top:{k:'camo',c:'#55592f'},sleeve:'long',hat:'beanie',hatC:'#333',glasses:'shades',beard:'full'})};
/* ================= critters ================= */
class Critter{
  constructor(k){this.k=k;const dog=k==='dog',c=dog?'#4a2716':'#7a4a2c',c2=dog?'#5a3220':'#8f5c3a';this.g=new THREE.Group();const s=this.sg=new THREE.Group();this.g.add(s);const b=new Build().m('plain');
    if(dog)b.add(loft([[-.36,.03,.05],[-.3,.11,.12],[0,.115,.12],[.24,.13,.16],[.36,.07,.1]],12),c,0,.52,0,PI/2);else b.add(loft([[-.34,.05,.05],[-.24,.15,.16],[.05,.17,.18],[.25,.14,.14],[.33,.08,.08]],12),c,0,.38,0,PI/2);
    const add=(p,B)=>B.group().children.slice().forEach(m=>p.add(m));add(s,b);this.legs=[];[[-.08,.24],[.08,.24],[-.08,-.24],[.08,-.24]].forEach(p=>{const l=new THREE.Group(),q=new Build().m('plain'),h=dog?.46:.28;l.position.set(p[0],h,p[1]);q.add(loft([[-h,.03,.045,.012],[-h+.05,.026,.03],[0,.05,.065]],8),dog?c:p[1]>0?'#e8c8a8':c);add(l,q);s.add(l);this.legs.push(l)});
    const h=this.head=new THREE.Group();h.position.set(0,dog?.74:.46,dog?.38:.34);const q=new Build().m('plain');if(dog){q.sph(0,.03,.03,.1,c,1,1,1.1).add(loft([[0,.055,.05],[.12,.045,.035],[.15,.02,.02]],10),c2,0,-.01,.09,PI/2).sph(0,.01,.245,.022,'#111').box(0,-.06,.16,.045,.012,.12,'#e88a90');[-1,1].forEach(d=>{q.sph(d*.1,.0,.0,.05,'#3a1e10',.4,1.5,.9);q.sph(d*.045,.055,.115,.014,'#d8a040')});q.add(new THREE.TorusGeometry(.09,.018,5,14),'#e8641c',0,-.09,-.04,1.1)}
    else{q.sph(0,.02,.04,.12,c2,1,1,1.15).add(new THREE.CylinderGeometry(.045,.06,.1,10),'#e0a090',0,-.01,.19,PI/2);[-1,1].forEach(d=>{q.add(new THREE.ConeGeometry(.045,.1,5),c,d*.08,.12,0,0,0,-d*.4);q.sph(d*.05,.05,.13,.013,'#111')});HATS.hardhat(q,'#b8f02a')}
    add(h,q);s.add(h);this.tail=new THREE.Group();this.tail.position.set(0,dog?.6:.45,-.34);const t=new Build().m('plain');dog?t.add(new THREE.ConeGeometry(.03,.34,6),c,0,.12,-.1,-.7):t.add(new THREE.TorusGeometry(.03,.01,5,10),c2);add(this.tail,t);s.add(this.tail);this.t=rand(9)}
  anim(dt,sp){this.t+=dt*(sp>.2?Math.min(16,6+sp*1.6):0);const a=Math.min(.8,sp*.16);this.legs.forEach((l,i)=>l.rotation.x=Math.sin(this.t+(i===0||i===3?0:PI))*a);this.tw=(this.tw||0)+dt;this.tail.rotation.y=Math.sin(this.tw*14)*.6;this.head.rotation.x=Math.sin(this.tw*2)*.05;this.sg.position.y=Math.abs(Math.sin(this.t))*a*.05}
}
