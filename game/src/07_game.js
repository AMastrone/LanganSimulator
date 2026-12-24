'use strict';
/* ================= core state, input, player ================= */
const G={state:'load',p:null,veh:null,peds:[],pickups:[],rockets:[],wanted:0,heat:0,evade:0,focus:{x:0,y:5,z:0},time:0,spirit:0,spiritCd:0,ctl:true,cash:0,slow:1,
  flags:{},stats:{kills:0,civ:0,cops:0,miles:0,robs:0,fixes:0,deaths:0}};
const IN={k:{},m:{},dx:0,dy:0,lock:false,p:{}};
const down=k=>!!IN.k[k],hit=k=>{if(IN.p[k]){IN.p[k]=0;return true}return false};
const CAM={cam:null,yaw:0,pitch:.18,shake:0,idle:0,cine:null,zoom:0,view:0};
function lockMouse(){if(MOB.on)return;const c=R3.domElement;try{const r=c.requestPointerLock&&c.requestPointerLock();if(r&&r.catch)r.catch(()=>{if((IN.nf=(IN.nf||0)+1)>2)IN.nolock=true})}catch(e){IN.nolock=true}}
function initInput(){
  addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(['Tab','Space','ArrowUp','ArrowDown','AltLeft'].includes(e.code)||(G.state==='play'&&e.code.startsWith('Digit')))e.preventDefault();if(!e.repeat){IN.p[e.code]=1;IN.k[e.code]=1;UI.key(e.code)}});
  addEventListener('keyup',e=>{IN.k[e.code]=0});addEventListener('blur',()=>{IN.k={};IN.m={}});
  const c=R3.domElement;
  c.addEventListener('mousedown',e=>{if(MOB.on)return;if(G.state==='play'&&!UI.modal){if(!IN.lock&&!IN.nolock){lockMouse();if(!UI.dlgOpen)return}IN.m[e.button]=1;IN.p['M'+e.button]=1}});
  addEventListener('mouseup',e=>{IN.m[e.button]=0});addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('mousemove',e=>{if(!MOB.on)if(IN.lock||IN.nolock&&G.state==='play'&&!UI.modal){IN.dx+=e.movementX;IN.dy+=e.movementY}});
  addEventListener('wheel',e=>{if(G.state==='play'&&!UI.modal&&G.p)G.p.cycle(Math.sign(e.deltaY))},{passive:true});
  document.addEventListener('pointerlockchange',()=>{const was=IN.lock;IN.lock=document.pointerLockElement===c;if(IN.lock){IN.nf=0;IN.nolock=false}if(was&&!IN.lock&&G.state==='play'&&!UI.modal&&!UI.expectUnlock)UI.pause();UI.expectUnlock=false});
}
const upK=()=>down('KeyW')||down('ArrowUp'),dnK=()=>down('KeyS')||down('ArrowDown'),lfK=()=>down('KeyA')||down('ArrowLeft'),rtK=()=>down('KeyD')||down('ArrowRight');
class Player{
  constructor(spec,x,z){this.isPlayer=true;this.spec=spec;this.char=new Char(spec);W.scene.add(this.char.g);this.x=x;this.z=z;this.y=groundAt(x,z,99,99);this.yaw=0;this.vx=this.vy=this.vz=0;this.tx=this.tz=0;this.hp=100;this.armor=0;this.w={fist:1};this.clip={};this.cur='fist';this.cd=0;this.rel=0;this.pt=0;this.st=1;this.inv=0}
  give(k,a){const T=WEAP[k];if(this.w[k]===undefined){this.w[k]=0;this.clip[k]=T.mag||0}if(T.melee)this.w[k]=1;else this.w[k]+=a??T.ammo;if(!G.veh)this.cur=k}
  owned(){return WORDER.filter(k=>this.w[k]!==undefined)}
  usable(k){const v=G.veh;return !v||!WEAP[k].melee&&(!WEAP[k].two||v.boat||v.T._straddle||G.passenger)}
  cycle(d){const L=this.owned();let i=L.indexOf(this.cur);for(let n=0;n<L.length;n++){i=(i+d+L.length)%L.length;if(this.usable(L[i]))break}this.cur=L[i];this.rel=0;AUDIO.play('click')}
  reload(){const T=WEAP[this.cur];if(T.melee||this.rel>0||this.clip[this.cur]>=T.mag||!this.w[this.cur])return;this.rel=T.rocket?1.6:T.two?1.3:1;AUDIO.play('reload')}
  update(dt){
    const c=this.char,v=G.veh;this.cd-=dt;this.inv-=dt;if((this.hitT=(this.hitT||0)+dt)>7&&this.hp>0&&this.hp<45)this.hp+=dt*4;
    if(this.rel>0){this.rel-=dt;if(this.rel<=0){const T=WEAP[this.cur],n=Math.min(T.mag-(this.clip[this.cur]||0),this.w[this.cur]);this.clip[this.cur]=(this.clip[this.cur]||0)+n;this.w[this.cur]-=n}}
    if(this.pt>0)this.pt-=dt*3;const en=G.ctl&&!UI.dlgOpen&&!UI.modal&&this.hp>0;
    if(en){const L=this.owned();for(let i=1;i<10;i++)if(hit('Digit'+i)&&L[i-1]&&this.usable(L[i-1])){this.cur=L[i-1];this.rel=0}}
    const T=WEAP[this.cur],aim=en&&IN.m[2]&&!T.melee;this.aim=aim;const fire=en&&(T.auto?IN.m[0]:hit('M0'));if(!en)IN.p.M0=0;
    if(v){
      this.x=v.x;this.y=v.y;this.z=v.z;this.yaw=v.yaw;
      if(!G.passenger){const k=v.ctrl;
        if(en){k.t=(upK()?1:0)-(dnK()?1:0);k.s=(lfK()?1:0)-(rtK()?1:0);if(MOB.jm>.1)k.s=-Math.sign(MOB.jx)*Math.pow(Math.abs(MOB.jx),1.4);k.b=down('Space')?1:0;if(hit('KeyH')){AUDIO.play(['horn','horn1','horn2'][v.cust.horn||0],v);G.honk(v)}if(v.cust.nos&&!(v.nosT>0)&&hit('ShiftLeft')){v.nitro=2.6;v.nosT=12;AUDIO.play('nitro',v)}}
        else if(!v.auto){k.t=0;k.s=0;k.b=1}
        if(v.nosT>0)v.nosT-=dt;if(v.nitro>0){const[a,b]=v.local(0,v.T._R-.2);FX.put(a,v.y+.6,b,0,.5,0,pick(['#4ab0ff','#fff','#ff8c1c']),.5,.2,0,.4,.9)}}
      if(v.tur)MIL.playerTank(v,dt,en&&(fire||hit('M0')||IN.m[0]));const can=!v.tur&&this.usable(this.cur),sh=can&&en&&(aim||IN.m[0]);c.setWeapon(sh?this.cur:null);c.g.rotation.y=sh?angDiff(CAM.yaw,v.yaw):0;c.anim(dt,{sit:1,car:v.cls==='truck',drive:!G.passenger&&!sh,steer:v.steer,straddle:v.T._straddle,aim:sh?this.cur:null,pitch:sh?-CAM.pitch:0});if(can&&fire)this.shoot();
      if(en&&hit('KeyR')){if(aim)this.reload();else RADIO.cycle(1)}if(this.clip[this.cur]===0&&this.rel<=0)this.reload();
      if(en&&hit('KeyF')&&!G.passenger&&!G.noExit)G.exitVeh();return}
    let mx=0,mz=0;if(en){mz=(upK()?1:0)-(dnK()?1:0);mx=(lfK()?1:0)-(rtK()?1:0);if(MOB.jm>.12){mx=-MOB.jx;mz=-MOB.jy}}
    const L=Math.hypot(mx,mz),sw=this.swim=terrH(this.x,this.z)<-1.15&&this.y<.1&&groundAt(this.x,this.z,this.y+.3,.8)<-1,run=(down('ShiftLeft')||MOB.jm>.93&&!this.sneak)&&L&&!aim&&this.st>.02;this.st=clamp(this.st+(run?-dt*.09:dt*.16));const fk=1-clamp((this.spec.fat||0)-.4)*.22;
    if(en&&hit('KeyC'))this.sneak=!this.sneak;if(run||sw||this.air)this.sneak=false;let sp=L?(sw?(run?3.6:2.3):aim?2.1:this.sneak?2:(run?7.4:4.1)*fk)*(MOB.jm>.12?clamp(MOB.jm/.7,.35,1):1):0;if(G.spirit>0)sp*=1.35;
    if(L){const a=CAM.yaw+Math.atan2(mx,mz);this.tx=Math.sin(a)*sp;this.tz=Math.cos(a)*sp;if(!aim&&!(this.pt>0))this.yaw=dampAng(this.yaw,a,11,dt)}else this.tx=this.tz=0;
    if(FPV.on())this.yaw=CAM.yaw;else if(aim||fire&&!T.melee)this.yaw=dampAng(this.yaw,CAM.yaw,24,dt);const K=this.air?2:12;this.vx=damp(this.vx,this.tx,K,dt);this.vz=damp(this.vz,this.tz,K,dt);
    this.x+=this.vx*dt;this.z+=this.vz*dt;collide(this,.36,this.y);for(const q of VEH)if(Math.abs(q.y-this.y)<2.2)pushOut(this,q,.36);
    const g=groundAt(this.x,this.z,this.y,.75);
    if(sw){this.y=damp(this.y,-.95+Math.sin(G.time*2)*.05,6,dt);this.vy=0;this.air=false;IN.p.Space=0;if(L&&Math.random()<dt*5)FX.put(this.x,.05,this.z,0,.6,0,'#eafafa',.5,.6,3,.8,.5)}
    else{if(en&&hit('Space')&&!this.air&&this.y<=g+.12){this.vy=6.4;this.air=true}this.vy-=18*dt;this.y+=this.vy*dt;
      if(this.y<=g){if(this.vy<-13&&!(this.bones>0))G.hurt((-this.vy-13)*7);if(g<-.4&&this.vy<-5)FX.splash(this.x,this.z,1.4);this.y=this.air||g-this.y>.5?g:damp(this.y,g,26,dt);this.vy=0;this.air=false}
      else if(!this.air&&this.y-g<.45){this.y=damp(this.y,g,26,dt);this.vy=0}else if(this.y-g>.5)this.air=true}
    const rs=Math.hypot(this.vx,this.vz);this.step=(this.step||0)+rs*dt;if(this.step>1.5&&!this.air&&!sw){this.step=0;AUDIO.play('step',this)}
    if(this.x<MAP.x0+40||this.x>MAP.x1-20||this.z>MAP.z1-20||this.z<-2140){this.x=clamp(this.x,MAP.x0+40,MAP.x1-20);this.z=clamp(this.z,-2140,MAP.z1-20);G.edge()}
    if(fire)this.shoot();if(en&&hit('KeyR'))this.reload();if(this.clip[this.cur]===0&&this.rel<=0)this.reload();
    c.setWeapon(sw?null:this.cur);c.g.position.set(this.x,this.y,this.z);c.g.rotation.y=this.yaw;c.anim(dt,{speed:rs,swim:sw,sneak:this.sneak,air:this.air&&this.y-g>.3,aim:!sw&&(aim||this.cd>-.35&&!T.melee)&&!UI.dlgOpen?this.cur:null,pitch:-CAM.pitch,punch:this.pt,punchL:this.pl,dead:this.hp<=0,talk:UI.dlgOpen&&UI.who==='you',pose:this.pose});
    if(en&&hit('KeyF'))G.tryEnter();
  }
  shoot(){
    const k=this.cur,T=WEAP[k];if(this.cd>0||this.rel>0||this.swim)return;
    if(T.melee){this.cd=T.rate;this.pt=1;this.pl=!this.pl;AUDIO.play('whiff');let b=null,bd=T.range;for(const p of G.peds){if(p.dead||p.inv||p.veh)continue;const d=dist2(p.x,p.z,this.x,this.z);if(d<bd&&Math.abs(p.y-this.y)<1.5&&Math.abs(angDiff(Math.atan2(p.x-this.x,p.z-this.z),CAM.yaw))<1.4){bd=d;b=p}}
      if(b){this.yaw=Math.atan2(b.x-this.x,b.z-this.z);setTimeout(()=>{if(b.gone)return;AUDIO.play('punch',b);FX.blood(b.x,b.y+1.5,b.z,4);b.kx=Math.sin(this.yaw)*5;b.kz=Math.cos(this.yaw)*5;b.hurt(T.dmg*rand(.8,1.3)*(G.spirit>0?2:1),this)},130)}
      else for(const v of VEH)if(dist2(v.x,v.z,this.x,this.z)<2.6){v.damage(T.dmg*.25,this);AUDIO.crash(v,8);break}return}
    if(!(this.clip[k]>0)){if(!this.w[k])AUDIO.play('empty');this.reload();this.cd=.3;return}
    this.clip[k]--;this.cd=T.rate;AUDIO.play(T.snd,this);const o=CAM.cam.position,d=new V3();CAM.cam.getWorldDirection(d);const m=new V3();(FPV.on()&&FPV.w?FPV.w:this.char.wpn||this.char.hand).getWorldPosition(m);const mz=m.clone().addScaledVector(d,.55);FX.muzzle(mz.x,mz.y,mz.z);CAM.pitch-=T.pel||k==='hunting'?.028:.005;CAM.shake=Math.max(CAM.shake,T.pel?.25:.07);if(!T.quiet)G.gunshot(this);
    const back=Math.max(0,o.distanceTo(new V3(this.x,this.y+1.4,this.z))-.6),so=o.clone().addScaledVector(d,back);
    if(T.rocket){const r=trace(so,d,T.range,this),e=so.clone().addScaledVector(d,r.t);fireRocket(mz,e.sub(mz).normalize(),this);return}
    const sp=T.spread*(this.aim?.45:1)*(G.veh?1.5:1);for(let i=0;i<(T.pel||1);i++){const q=d.clone();q.x+=rand(-sp,sp);q.y+=rand(-sp,sp);q.z+=rand(-sp,sp);bullet(so,q.normalize(),T.range,T.dmg*(G.spirit>0?1.6:1),this,mz,i<4)}
  }
}
function pushOut(p,v,r){const T=v.T,dx=p.x-v.x,dz=p.z-v.z;if(Math.abs(dx)>7||Math.abs(dz)>7)return false;const c=Math.cos(v.yaw),s=Math.sin(v.yaw),lx=dx*c-dz*s,lz=dx*s+dz*c,ex=T._W+r,ez=T._L+r;if(Math.abs(lx)<ex&&Math.abs(lz)<ez){let ox=lx,oz=lz;if(ex-Math.abs(lx)<ez-Math.abs(lz))ox=Math.sign(lx||1)*ex;else oz=Math.sign(lz||1)*ez;p.x=v.x+ox*c+oz*s;p.z=v.z-ox*s+oz*c;return true}return false}
/* ================= hitscan & explosives ================= */
function rayPed(o,d,p,max){const cx=p.x-o.x,cz=p.z-o.z,A=d.x*d.x+d.z*d.z;if(A<.0001)return null;const t=(cx*d.x+cz*d.z)/A;if(t<0||t>max+1)return null;const hx=o.x+d.x*t-p.x,hz=o.z+d.z*t-p.z,y=o.y+d.y*t-p.y,r=Math.hypot(hx,hz),h=p.h||1;if(r>.42*(p.wide||1)||y<0||y>1.92*h||p.dead)return null;return{t,head:y>1.56*h&&r<.24}}
function rayVeh(o,d,v,max){const T=v.T,c=Math.cos(v.yaw),s=Math.sin(v.yaw),dx=o.x-v.x,dz=o.z-v.z,ax=[[dx*c-dz*s,d.x*c-d.z*s,-T._W,T._W],[dx*s+dz*c,d.x*s+d.z*c,-T._L,T._L],[o.y-v.y,d.y,0,(v.ride||0)+(v.boat?1.3:T.monster?1.7:1.5)]];let a=0,b=max;for(const[p,q,l,h]of ax){if(Math.abs(q)<1e-6){if(p<l||p>h)return null;continue}let t0=(l-p)/q,t1=(h-p)/q;if(t0>t1){const z=t0;t0=t1;t1=z}a=Math.max(a,t0);b=Math.min(b,t1);if(a>b)return null}return a}
function trace(o,d,max,by){let t=rayWorld(o,d,max),h=null;
  for(const v of MIL.helis.length?[...VEH,...MIL.helis]:VEH){if(by&&(by.isPlayer?v===G.veh:by.veh===v))continue;if(Math.abs(v.x-o.x)>max+12||Math.abs(v.z-o.z)>max+12)continue;const r=rayVeh(o,d,v,t);if(r!==null&&r<t&&r>0){t=r;h={v}}}
  for(const p of G.peds){if(p===by||p.dead||p.veh&&!p.exposed)continue;const r=rayPed(o,d,p,t);if(r&&r.t<t){t=r.t;h={p,head:r.head}}}
  if(by&&!by.isPlayer&&!G.veh&&G.p.hp>0){const r=rayPed(o,d,G.p,t);if(r&&r.t<t){t=r.t;h={p:G.p}}}
  return{t,h}}
function bullet(o,d,max,dmg,by,mz,tr){const{t,h}=trace(o,d,max,by),e=o.clone().addScaledVector(d,t);if(tr&&Math.random()<.8)FX.tracer(mz,e);
  if(!h){if(t<max-.5){if(e.y<.1&&terrH(e.x,e.z)<0)FX.dust(e.x,.1,e.z,'#eafafa');else{FX.dust(e.x,e.y,e.z);if(Math.random()<.4)FX.spark(e.x,e.y,e.z,2)}}return}
  if(h.v){const v=h.v,D=v.occ[0];if(by.team==='ally'&&v===G.veh)return;v.damage(dmg*.8*(v===G.veh?.5:1),by);FX.spark(e.x,e.y,e.z,4);AUDIO.play('hit',e);if(by.isPlayer){UI.hitmark();if(D&&!D.isPlayer&&D.hurt&&Math.random()<.18)D.hurt(dmg*.8,by);if(v.T.cop&&v.chase)G.crime(.3)}else if(v===G.veh&&Math.random()<.2)G.hurt(dmg*.3,by);return}
  const p=h.p;if(p.isPlayer){if(by.team==='ally')return;FX.blood(e.x,e.y,e.z,5);G.hurt(dmg*.36,by);return}
  if(p.inv){FX.spark(e.x,e.y,e.z,2);return}FX.blood(e.x,e.y,e.z,h.head?14:6);if(by.isPlayer)UI.hitmark(h.head);p.hurt(dmg*(h.head?3.2:1),by,h.head)}
let _rk;
function fireRocket(o,d,by,sp=46){_rk=_rk||{g:new THREE.ConeGeometry(.1,.5,8),m:new THREE.MeshBasicMaterial({color:'#6f7d3e'})};const m=new THREE.Mesh(_rk.g,_rk.m);m.position.copy(o);m.quaternion.setFromUnitVectors(new V3(0,1,0),d);W.scene.add(m);G.rockets.push({m,p:o.clone(),d:d.clone(),by,l:6,sp})}
function updRockets(dt){for(let i=G.rockets.length-1;i>=0;i--){const r=G.rockets[i],s=r.sp*dt,{t}=trace(r.p,r.d,s+.3,r.by);r.l-=dt;FX.put(r.p.x,r.p.y,r.p.z,rand(-.4,.4),rand(.2,.8),rand(-.4,.4),'#ddd',.5,1.1,0,1.4,.6);FX.put(r.p.x,r.p.y,r.p.z,0,0,0,'#ff9a2a',.6,.12,0,0,1);if(t<s+.25||r.l<=0||r.by&&r.by.isPlayer&&MIL.helis.some(h=>!h.dead&&Math.hypot(h.x-r.p.x,h.y+1.5-r.p.y,h.z-r.p.z)<6)){r.p.addScaledVector(r.d,Math.max(0,t-.3));W.scene.remove(r.m);G.rockets.splice(i,1);explode(r.p.x,r.p.y,r.p.z,7,170,r.by);continue}r.p.addScaledVector(r.d,s);r.m.position.copy(r.p)}}
function explode(x,y,z,r,dmg,by,src){FX.boom(x,y,z,r);AUDIO.play('boom',{x,z});BRK.blast(x,z,r*.8,by);const cd=CAM.cam.position.distanceTo(new V3(x,y,z));CAM.shake=Math.max(CAM.shake,clamp(1.3-cd/55));
  const f=(o,k=1)=>{const d=Math.hypot(o.x-x,(o.y||0)+.8-y,o.z-z);return d<r?dmg*k*(1-d/r*.75):0};
  for(const p of G.peds.slice()){if(p.dead||p.veh)continue;const q=f(p);if(q){p.kx=(p.x-x)*3;p.kz=(p.z-z)*3;p.vy=4;p.y+=.2;p.hurt(q*1.5,by)}}
  for(const v of[...VEH,...MIL.helis]){if(v===src||v.boom||by&&by.veh===v&&!by.isPlayer)continue;const q=f(v,2);if(q){v.damage(q*(v===G.veh?.45:1),by,'boom');v.vy+=3;v.air=.1}}
  if(G.p.hp>0&&!G.veh){const q=f(G.p,by&&by.isPlayer?.5:.55);if(q)G.hurt(q,by)}
  if(by&&by.isPlayer)G.crime(1.5);if(G.onBoom)G.onBoom(x,y,z,by)}
/* ================= NPCs ================= */
const BARKS={civ:["Nice truck, dumbass!","You lost, city boy?","I got a cousin looks like you. He's in jail.","Lord, it's hotter'n a two-dollar pistol out here.","Y'all seen my other shoe?","Mama said don't talk to Langans.","I ain't sayin' it was aliens, but it was aliens.","That's a fine lookin' mullet.","Bait's thirty percent off at the Shit N' Snort.","Hey! Ain't you on the wall at the post office?","My septic's fulla shrimp again.","I'd offer you a beer but I'm out here to drink it.","You smell like a catfish's lawyer.","Them Langhams is pourin' concrete at midnight again.","Big Bass washed my truck. Took the paint clean off."],
  flee:["Sweet baby Jesus!","He's got a gun! Hide the beer!","I'm callin' my cousin! He's the law!","Lord, take Randy first!","Not today, Satan!"],
  fight:["Oh you done it now!","Hold my beer!","I been waitin' on this since breakfast!","I'll whup you like a rented mule!","Boy, I will END you!"],
  copf:["Sheriff's department! Git on the ground!","He's resistin' and I like it!","Shots fired, Buford! Bring snacks!","You picked the wrong island, boy!","I ain't runnin'. I'm shootin'."],
  bass:["Wash your bass!","This here's Big Bass turf!","Bass Boys, light 'em up!","Rinse cycle, sucker!"],lang:["Whole hog, boys!","Put 'em in the foundation!","OSHA can't save ya now!","Git off the jobsite!"],
  mblf:["Free Dauphin Island!","Secede THIS!","Death to the toll authority!"],mafia:["Buongiorno, bang bang!","This is a beautiful island. We take it now.","Nothing personal. It's a little personal.","For the Family!","You people have no espresso. NONE.","Minchia, he shoots like my nonna!"],ally:["I gotcha covered!","Yeehaw!","Got one! Did y'all see that?","Reloadin'! Somebody pray!"]};
const newSee=(a,T)=>losClear(new V3(a.x,a.y+1.5,a.z),new V3(T.x,T.y+1.25+(T.isPlayer&&G.veh?.4:0),T.z));
class Ped{
  constructor(spec,x,z,o={}){this.s=spec;this.char=new Char(spec);this.h=this.char.s.h;this.wide=1+(this.char.s.fat||0)*.35;W.scene.add(this.char.g);this.x=x;this.z=z;this.y=o.y??groundAt(x,z,o.y0??99,99);this.yaw=o.yaw??rand(TAU);this.hp=this.mhp=o.hp??70;this.team=o.team||'civ';this.ai=o.ai||'idle';this.wpn=o.weapon||null;this.t=rand(5);this.sp=0;this.cd=rand(.4,1.4);this.clr=rand(1);this.pt=0;this.kx=this.kz=this.vy=0;this.spd=o.spd||rand(3.6,4.8);this.acc=o.acc??.45;
    for(const k of['pose','boss','inv','name','keep','tag','gang','hold','still','follow','range','nodrop','dmgK','ghost','seatF'])if(o[k]!==undefined)this[k]=o[k];this.home=[x,z];if(this.wpn)this.char.setWeapon(this.wpn);G.peds.push(this);this.sync()}
  sync(){if(this.veh)return;const g=this.char.g;g.position.set(this.x,this.y,this.z);g.rotation.y=this.yaw}
  arm(w){this.wpn=w;this.char.setWeapon(w)}
  bark(k){if(G.time<(G.bk||0)||dist2(this.x,this.z,G.focus.x,G.focus.z)>26||UI.dlgOpen||G.state!=='play')return;G.bk=G.time+rand(3.5,7);const t=pick(BARKS[k]||BARKS.civ);UI.bark(this,t)}
  provoke(by){this.angry=1;this.team='foe';this.tgt=by;this.ai='fight';this.bark('fight')}
  hurt(d,by){if(this.dead||this.inv||this.y<-20)return;if(this.act&&!(by&&by.isPlayer))return;if(this.team==='ally'&&by&&by.isPlayer)d*=.05;if(by&&by.team==='ally'&&this.boss)d*=.12;this.hp-=d;if(this.onhurt)this.onhurt(d,by);if(this.hp<=0){this.die(by);return}
    if(this.act&&!this.angry){if(Q.cur&&(CAM.cine||UI.dlgOpen))return;SIDE.hurtBy(this,by);return}
    if(this.team==='feud'){if(by&&by.isPlayer&&Math.random()<.6)this.provoke(by);return}
    if(this.team==='civ'){if(by&&by.isPlayer){G.crime(.5);if(this.veh)this.exitCar();if(this.wpn||Math.random()<.4){if(!this.wpn&&Math.random()<.45)this.arm(pick(['revolver','pistol','sawed']));this.provoke(by)}else{this.ai='flee';this.bark('flee')}}}
    else if(by&&by.isPlayer&&this.team==='cop')G.crime(1.2)}
  die(by){if(this.dead)return;this.dead=true;this.hp=0;this.td=0;AUDIO.play('yell',this);if(this.veh)this.exitCar();
    if(by&&by.isPlayer){G.stats.kills++;if(G.p.cur==='tommy')G.stats.tommy=(G.stats.tommy||0)+1;if(this.team==='civ'||this.angry){G.stats.civ++;G.crime(1.2)}if(this.team==='cop'){G.stats.cops++;G.crime(1.5)}
      if(!this.boss&&!this.nodrop){G.drop(this.x,this.z,'cash',Math.round(rand(8,60)));if(this.wpn&&Math.random()<.55)G.drop(this.x+.8,this.z,'gun',this.wpn)}}
    this.char.setWeapon(null);if(this.ondie)this.ondie(by)}
  exitCar(){const v=this.veh;if(!v)return;const i=v.occ.indexOf(this);if(i>=0)v.occ.splice(i,1);const s=this.seat?-1:1,[x,z]=v.local(s*(v.T._W+.8),.4);this.veh=null;v.bodyG.remove(this.char.g);W.scene.add(this.char.g);this.x=x;this.z=z;this.y=groundAt(x,z,v.y+1,2);this.char.g.rotation.set(0,0,0);v.ctrl={t:0,s:0,b:1};if(this.wpn)this.char.setWeapon(this.wpn);this.home=[x,z];this.sync()}
  enter(v,seat=0){if(this.veh)this.exitCar();this.veh=v;this.seat=seat;if(seat)v.occ.push(this);else v.occ.unshift(this);W.scene.remove(this.char.g);v.seatChar(this.char,seat);this.char.setWeapon(null)}
  onRammed(){if(this.team==='civ'&&!this.keep&&Math.random()<.3&&this.veh&&!this.dead){this.exitCar();if(Math.random()<.5)this.arm('sawed');this.provoke(G.p)}}
  findTarget(){let b=null,bd=this.range||95;const c=p=>{const d=dist2(p.x,p.z,this.x,this.z);if(d<bd){bd=d;b=p}};if(this.team==='feud'){for(const p of G.peds)if(!p.dead&&p.team==='feud'&&p.gang!==this.gang)c(p)}else if(this.team==='ally'){for(const p of G.peds)if(!p.dead&&p.team==='foe'&&!p.angry&&!p.inv)c(p)}else{if(G.p.hp>0)c(G.p);if(this.team==='foe')for(const p of G.peds)if(!p.dead&&p.team==='ally'&&!p.inv)c(p)}this.tgt=b}
  update(dt){
    const c=this.char,P=G.p;this.t+=dt;if(this.talkT>0)this.talkT-=dt;
    if(this.veh){const v=this.veh;this.x=v.x;this.y=v.y;this.z=v.z;const T=this.tgt,sh=this.gunner&&T&&!this.dead;c.anim(dt,{sit:1,car:v.cls==='truck',drive:!this.seat&&!sh,steer:v.steer,aim:sh?this.wpn:null,straddle:v.T._straddle,talk:this.talkT>0&&this.seat});if(sh){c.setWeapon(this.wpn);c.g.rotation.y=angDiff(Math.atan2(T.x-v.x,T.z-v.z),v.yaw);this.tryShoot(dt,T,dist2(T.x,T.z,v.x,v.z))}else c.g.rotation.y=0;return}
    if(this.off&&!this.dead){this.char.g.visible=!this.ghost||this.y>-20;if(this.y<-20)return}
    if(this.dead){this.td+=dt;this.vy-=18*dt;this.y+=this.vy*dt;this.x+=this.kx*dt;this.z+=this.kz*dt;this.kx*=Math.exp(-3*dt);this.kz*=Math.exp(-3*dt);const g=Math.max(-1,groundAt(this.x,this.z,this.y,.8));if(this.y<g){this.y=g;this.vy=0}if(Math.abs(this.kx)+Math.abs(this.kz)>.2)collide(this,.3,this.y);c.anim(dt,{dead:1});this.sync();return}
    const far=dist2(this.x,this.z,G.focus.x,G.focus.z);if(far>210&&this.keep&&this.ai!=='goto'){this.char.g.visible=false;return}this.char.g.visible=true;
    let tx=null,tz=null,sp=0,aim=null,face=null,pitch=0;const pd=dist2(P.x,P.z,this.x,this.z);
    if(this.team!=='civ'&&this.ai==='fight'){
      if((this.tt=(this.tt||0)-dt)<=0){this.tt=rand(.6,1.2);if(!this.angry)this.findTarget();this.see=this.tgt?newSee(this,this.tgt):false}
      const T=this.tgt;
      if(T&&(T.isPlayer?T.hp>0:!T.dead)){const d=dist2(T.x,T.z,this.x,this.z);face=Math.atan2(T.x-this.x,T.z-this.z);const w=WEAP[this.wpn||'fist'],rg=w.melee?1.4:Math.min(w.range*.55,this.boss?26:24);
        if(d>rg||!this.see&&d>3){tx=T.x;tz=T.z;sp=this.spd*(d>rg+14?1.15:.95);if(!this.see){if((this.fl=(this.fl||0)-dt)<=0){this.fl=rand(1.5,3);this.fs=rand(-1,1)}const a=face+(this.fs||0)*1.1;tx=this.x+Math.sin(a)*8;tz=this.z+Math.cos(a)*8}}
        else if(!w.melee){if((this.sf=(this.sf||0)-dt)<=0){this.sf=rand(.8,2.4);this.sd=pick([-1,0,0,1])}if(this.sd){const a=face+PI/2*this.sd;tx=this.x+Math.sin(a)*5;tz=this.z+Math.cos(a)*5;sp=1.9}}
        if(this.hold&&dist2(this.x,this.z,this.home[0],this.home[1])>this.hold){tx=this.home[0];tz=this.home[1];sp=this.spd}if(this.still){tx=null;sp=0}
        if(this.see&&d<w.range*.8){aim=w.melee?null:this.wpn;pitch=Math.atan2(T.y+(T.isPlayer&&G.veh?1.1:.9)-(this.y+1.2),d);this.tryShoot(dt,T,d)}if(Math.random()<dt*.12)this.bark(this.team==='cop'?'copf':this.team==='ally'?'ally':this.gang||'fight')}
      else if(this.follow){const F=this.follow,d=dist2(F.x,F.z,this.x,this.z);if(d>6+this.clr*4){tx=F.x;tz=F.z;sp=d>14?6.6:4}}
    }
    else if(this.ai==='flee'){if((this.tt=(this.tt||0)-dt)<=0){this.tt=rand(1,2);this.fa=Math.atan2(this.x-P.x,this.z-P.z)+rand(-.6,.6)}tx=this.x+Math.sin(this.fa)*10;tz=this.z+Math.cos(this.fa)*10;sp=6;if(pd>70)this.ai='wander'}
    else if(this.ai==='wander'){
      if(!this.wp||dist2(this.wp[0],this.wp[1],this.x,this.z)<1.5||(this.wt=(this.wt||0)-dt)<=0){this.wt=rand(9,16);if(Math.random()<.3)this.wait=rand(2,6);const n=this.node?pick(this.node.e).n:nearestNode(this.x,this.z);this.node=n;const s=pick([-1,1])*5.6;this.wp=[n.x+s*rand(.7,1),n.z+s*rand(.7,1)]}
      if(this.wait>0)this.wait-=dt;else{tx=this.wp[0];tz=this.wp[1];sp=1.35}
      if(pd<5&&!(this.lookP>0)&&Math.random()<dt*.35){this.bark('civ');this.lookP=2}if(this.lookP>0){this.lookP-=dt;face=Math.atan2(P.x-this.x,P.z-this.z);sp=0;tx=null}
      for(const v of VEH)if(v.speed()>7&&dist2(v.x,v.z,this.x,this.z)<13){const m=Math.atan2(v.vx,v.vz),e=angDiff(Math.atan2(this.x-v.x,this.z-v.z),m);if(Math.abs(e)<.6){const q=m+(Math.sign(e)||1)*PI/2;tx=this.x+Math.sin(q)*5;tz=this.z+Math.cos(q)*5;sp=6.2}}}
    else if(this.ai==='goto'&&this.go){const o=this.go,d=dist2(o.x,o.z,this.x,this.z);if(d<(o.r||1)){this.go=null;this.ai='idle';if(o.f)o.f()}else if(o.wait&&pd>o.wait){face=Math.atan2(P.x-this.x,P.z-this.z)}else{tx=o.x;tz=o.z;sp=o.sp||2.2}}
    else if(this.ai==='follow'){const F=this.follow||P,d=dist2(F.x,F.z,this.x,this.z);if(d>3){tx=F.x;tz=F.z;sp=d>9?6.8:d>5?4:1.6}}
    else if(pd<9&&this.ai==='idle'&&!this.still)face=Math.atan2(P.x-this.x,P.z-this.z);
    if(tx!==null){let a=Math.atan2(tx-this.x,tz-this.z);if(this.av>0){this.av-=dt;a+=this.as}this.yaw=dampAng(this.yaw,aim?face:a,9,dt);this.sp=damp(this.sp,sp,8,dt);this.x+=Math.sin(a)*this.sp*dt;this.z+=Math.cos(a)*this.sp*dt}
    else{this.sp=damp(this.sp,0,10,dt);if(face!==null&&this.ai!=='sit')this.yaw=dampAng(this.yaw,face,8,dt)}
    this.x+=this.kx*dt;this.z+=this.kz*dt;this.kx*=Math.exp(-7*dt);this.kz*=Math.exp(-7*dt);
    if(this.ai!=='sit'&&!this.ghost){
      const h=collide(this,.36,this.y);if(h&&tx!==null&&!(this.av>0)){this.av=rand(.5,1.1);const cr=Math.sin(this.yaw)*h.z-Math.cos(this.yaw)*h.x;this.as=(cr>0?-1:1)*1.15}
      for(const v of VEH)if(Math.abs(v.y-this.y)<2&&v.speed()<4&&pushOut(this,v,.38)&&tx!==null&&!(this.av>0)){this.av=.7;this.as=pick([-1,1])*1.2}
      if(far<70)for(const q of G.peds)if(q!==this&&!q.dead&&!q.veh&&!q.beast){const dx=this.x-q.x,dz=this.z-q.z;if(Math.abs(dx)>.7||Math.abs(dz)>.7)continue;const d=Math.hypot(dx,dz);if(d<.7&&d>.01){this.x+=dx/d*(.7-d)*.5;this.z+=dz/d*(.7-d)*.5}}
      const g=groundAt(this.x,this.z,this.y,.8);if(g<-.9&&tx!==null&&!(this.av>0)){this.av=1;this.as=pick([-1,1])*2}
      if(this.y>g+.1){this.vy-=18*dt;this.y=Math.max(g,this.y+this.vy*dt)}else if(this.vy>.5){this.vy-=18*dt;this.y+=this.vy*dt}else{this.y=damp(this.y,g,20,dt);this.vy=0}if(this.y<-1.1)this.y=-1.1}
    if(this.pt>0)this.pt-=dt*3;this.sync();const sit=this.ai==='sit'||this.seatF;c.anim(dt,{speed:sit?0:this.sp,aim,pitch,punch:this.pt,sit,lounge:sit&&!aim,talk:this.talkT>0&&!sit,pose:this.talkT>0?null:this.pose,swim:this.y<-1});
  }
  tryShoot(dt,T,d){this.cd-=dt;if(this.cd>0)return;const w=WEAP[this.wpn||'fist'];
    if(w.melee){if(d<2&&!(T.isPlayer&&G.veh)){this.cd=rand(.7,1.3);this.pt=1;AUDIO.play('punch',this);T.isPlayer?G.hurt(9,this):T.hurt(18,this)}return}
    if(d>w.range*.85)return;if(this.veh&&!newSee({x:this.x,y:this.y+.4,z:this.z},T)){this.cd=.4;return}
    this.burst=(this.burst||0)-1;if(this.burst<=0){this.burst=w.auto?Math.round(rand(3,this.boss?12:6)):1;this.cd=rand(.7,1.7)*(this.boss?.75:1)}else this.cd=w.rate*1.25;AUDIO.play(w.snd,this);
    const a=Math.atan2(T.x-this.x,T.z-this.z),m=new V3(this.x+Math.sin(a)*.8,this.y+(this.veh?1.6:1.35),this.z+Math.cos(a)*.8);FX.muzzle(m.x,m.y,m.z);
    const dd=new V3(T.x-m.x,T.y+1.02-m.y,T.z-m.z).normalize(),mv=T.isPlayer?(G.veh?G.veh.speed():Math.hypot(T.vx,T.vz)):T.sp,er=lerp(.08,.022,this.acc)*(1+mv*.055);
    if(w.rocket){this.cd=rand(3,4.5);dd.x+=rand(-.04,.04);dd.z+=rand(-.04,.04);fireRocket(m,dd.normalize(),this,30);return}
    for(let i=0;i<(w.pel?5:1);i++){const q=dd.clone(),s=er+(w.pel?.04:0);q.x+=rand(-s,s);q.y+=rand(-s,s)*.8;q.z+=rand(-s,s);bullet(m,q.normalize(),w.range,w.dmg*.58*(this.dmgK||1),this,m,i<2)}}
  remove(){if(this.gone)return;const i=G.peds.indexOf(this);if(i>=0)G.peds.splice(i,1);if(this.veh){const v=this.veh,j=v.occ.indexOf(this);if(j>=0)v.occ.splice(j,1);v.bodyG.remove(this.char.g)}W.scene.remove(this.char.g);this.char.dispose();this.gone=1}
}
/* ================= game rules ================= */
const sleep=ms=>new Promise(r=>{let e=0,l=performance.now();const f=()=>{const n=performance.now();if(G.state!=='pause'&&!UI.hold)e+=n-l;l=n;if(e>=ms)r();else setTimeout(f,30)};f()});
Object.assign(G,{
  hurt(d,by){const p=this.p;if(p.hp<=0||p.inv>0||this.god||this.dying||UI.dlgOpen||CAM.cine)return;if(this.spirit>0)d*=.35;if(p.armor>0){const a=Math.min(p.armor,d*.8);p.armor-=a;d-=a}p.hp-=d;p.hitT=0;UI.hurt(d);if(p.hp<=0){p.hp=0;this.wasted('WASTED')}},
  money(n,why){this.cash=Math.max(0,this.cash+n);UI.money(n);if(n>0)AUDIO.play('cash');if(why)UI.note((n>=0?'+$':'-$')+Math.abs(n).toLocaleString()+' &mdash; '+why)},
  crime(k){if(this.noCops||this.state!=='play'||this.dying||UI.dlgOpen)return;this.heat+=k;const h=this.heat,w=h>=22&&(!Q.cur||Q.cur.war||this.wanted>4)?5:h>=12?4:h>=6?3:h>=2.6?2:h>=.9?1:0;if(w>this.wanted){this.wanted=w;UI.wanted();if(w===1)UI.note("Sheriff's lookin' for ya.")}this.evade=0},
  setWanted(n){this.wanted=n;this.heat=[0,1,3,7,13,23][n];this.evade=0;UI.wanted()},
  gunshot(by){if(Q.hook.shot)Q.hook.shot(by);for(const p of this.peds)if(p.team==='civ'&&!p.dead&&!p.inv&&!p.keep&&!p.veh&&p.ai!=='flee'&&dist2(p.x,p.z,by.x,by.z)<45){if(Math.random()<.18){p.arm(pick(['revolver','sawed','pistol']));p.provoke(by)}else{p.ai='flee';p.bark('flee')}}
    if(this.time-(this._gs||-9)>6){this._gs=this.time;if(this.peds.some(p=>(p.team==='civ'||p.team==='cop')&&!p.dead&&!p.keep&&dist2(p.x,p.z,by.x,by.z)<55))this.crime(.35)}},
  honk(v){for(const p of this.peds)if(p.team==='civ'&&!p.veh&&!p.keep&&dist2(p.x,p.z,v.x,v.z)<14)p.bark('civ')},
  edge(){if((this._ed||0)>this.time)return;this._ed=this.time+6;UI.note(pick(["Coast Guard's got the water blocked. You ain't leavin', Langan.","Fog so thick you can chew it. Turn around.","The island don't let folks go. Never has."]))},
  drop(x,z,k,v,o={}){const b=new Build();if(k==='cash')b.m('plain').box(0,0,0,.42,.14,.2,'#6f9a55').box(0,.03,0,.1,.13,.21,'#e8e0c8');else if(k==='gun')b.m('plain').box(0,0,0,.6,.12,.2,'#5d6b38').box(0,.12,0,.5,.05,.08,'#222');else if(k==='hp')b.m('shiny').add(new THREE.ConeGeometry(.2,.5,10),'#fff',0,.25,0,PI).sph(-.08,.55,0,.15,'#e4262c').sph(.08,.55,0,.15,'#1e6fe0').sph(0,.62,0,.15,'#f7d11e');else if(k==='armor')b.m('plain').box(0,0,0,.5,.6,.2,'#22303a').box(0,.2,.1,.3,.2,.05,'#e8c040');else b.m('plain').box(0,0,0,.7,.55,.5,o.c||'#c39a62').box(0,.22,0,.72,.09,.52,'#e8e0c8');
    const g=b.group();g.position.set(x,(o.y??Math.max(-.1,groundAt(x,z,99,99)))+.35,z);W.scene.add(g);const q=Object.assign({x,z,k,v,g,t:0},o);this.pickups.push(q);return q},
  undrop(o){W.scene.remove(o.g);const i=this.pickups.indexOf(o);if(i>=0)this.pickups.splice(i,1)},
  updPickups(dt){const p=this.p;for(let i=this.pickups.length-1;i>=0;i--){const o=this.pickups[i];if(!o)continue;o.t+=dt;o.g.rotation.y+=dt*2;if(!o.fix&&!o.on&&o.t>60){this.undrop(o);continue}if(o.hide>0){o.hide-=dt;o.g.visible=o.hide<=0;continue}
      if(p.hp<=0||dist2(o.x,o.z,p.x,p.z)>(this.veh?(o.vr||2.8):1.3)||Math.abs(o.g.position.y-p.y)>3)continue;
      if(o.k==='cash')this.money(o.v);else if(o.k==='gun'){const T=WEAP[o.v];if(p.w[o.v]===undefined)p.give(o.v,T.mag);else p.w[o.v]+=T.mag;UI.note('Picked up '+T.n);AUDIO.play('reload')}else if(o.k==='hp'){if(p.hp>=100)continue;p.hp=Math.min(100,p.hp+50);AUDIO.play('cash')}else if(o.k==='armor'){if(p.armor>=100)continue;p.armor=100;AUDIO.play('reload')}
      if(o.fix){o.hide=90;o.g.visible=false;continue}this.undrop(o);if(o.on)o.on()}},
  nearVeh(r=2.6){let b=null,bd=r;for(const v of VEH){if(v.boom||v.lock||v.sunk||Math.abs(v.y-this.p.y)>3.2)continue;const c=Math.cos(v.yaw),s=Math.sin(v.yaw),dx=this.p.x-v.x,dz=this.p.z-v.z,d=Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-v.T._W),Math.max(0,Math.abs(dx*s+dz*c)-v.T._L));if(d<bd){bd=d;b=v}}return b},
  tryEnter(){const v=this.nearVeh();if(!v)return;const o=v.occ[0];if(o&&o.team==='ally'){}else if(o){if(o.team==='cop'||o.inv)return;v.occ.slice().forEach(q=>{q.exitCar();if(q.keep)return;if(Math.random()<.4)q.provoke(this.p);else{q.ai='flee';q.bark('flee')}});this.crime(.9)}else if(v.T.cop)this.crime(1);this.enterVeh(v)},
  enterVeh(v,seat=0){const p=this.p;if(this.veh)this.exitVeh(true);this.veh=v;p.veh=v;v.traffic=0;if(seat)v.occ.push(p);else v.occ.unshift(p);W.scene.remove(p.char.g);v.seatChar(p.char,seat);v.ctrl={t:0,s:0,b:0};this.passenger=!!seat;AUDIO.play('door');CAM.idle=2;if(!p.usable(p.cur)){const k=['smg','pistol','revolver'].find(k=>p.w[k]!==undefined);if(k)p.cur=k}if(this._rad!==false&&!RADIO.on)RADIO.start(this._rst??0);UI.veh(v);if(!this.flags.radioTip&&this.state==='play'){this.flags.radioTip=1;UI.tip("Press <b>R</b> to flip radio stations. It's country or it's gospel. Them's the choices.")}},
  exitVeh(force){const v=this.veh,p=this.p;if(!v)return;if(!force&&v.speed()>16&&!v.boat){UI.note('Slow down first, hoss.');return}const i=v.occ.indexOf(p);if(i>=0)v.occ.splice(i,1);v.bodyG.remove(p.char.g);W.scene.add(p.char.g);p.char.g.rotation.set(0,0,0);
    let best=null;const L=v.T._L+.8,S=v.T._W+.75;for(const[a,b]of[[S,.4],[-S,.4],[0,-L],[0,L],[S+1.6,0],[-S-1.6,0],[S+1.5,-L*.6],[-S-1.5,-L*.6],[S+1.5,L*.6],[-S-1.5,L*.6]]){const[x,z]=v.local(a,b),t={x,z};collide(t,.4,v.y+.3);const g=groundAt(t.x,t.z,v.y+1,1.6),sc=dist2(t.x,t.z,x,z)*3+(g<-.9?(v.boat?4:9):0)+Math.abs(g-v.y)*.3+Math.abs(a)*.05;if(!best||sc<best.sc)best={sc,x:t.x,z:t.z,g}}
    p.x=best.x;p.z=best.z;p.y=Math.max(best.g,-.95);p.yaw=v.yaw;p.vx=p.vz=p.vy=0;p.air=false;p.veh=null;v.ctrl={t:0,s:0,b:1};this.veh=null;this.passenger=false;this._rad=RADIO.on;this._rst=RADIO.st;RADIO.stop();UI.radio(null);AUDIO.play('door');UI.veh(null)},
  async wasted(kind){if(this.dying)return;this.dying=true;const w=kind!=='BUSTED',p=this.p;this.stats.deaths++;if(w)AUDIO.play('yell');RADIO.stop();this.slow=.35;UI.big(kind,w?'#d22':'#4a8cff');if(this.veh)this.exitVeh(true);await sleep(3000);await UI.fade(1);this.slow=1;if(Q.cur)Q.abort(w?"You died. Real embarrassin'.":'You got locked up.');if(this.veh)this.exitVeh(true);if(SIDE.rev){SIDE.rewind();this.dying=false;CAM.pitch=.15;await sleep(300);await UI.fade(0);return}if(kind==='EATEN')ACH.get('eaten');const shk=LIFE.ateBy==='shark';if(kind==='EATEN'&&shk)ACH.get('shark');if(kind==='BUSTED')ACH.get('busted');
    const s=w?SPOT.clinic:SPOT.police;p.hp=100;p.armor=0;p.x=s.x;p.z=s.z+2;p.y=groundAt(p.x,p.z,99,99);p.vx=p.vz=p.vy=0;p.char.dead=0;p.inv=2;this.setWanted(0);for(const q of this.peds.slice())if((q.team==='cop'||q.angry)&&!q.act)q.remove();for(const v of VEH.slice())if(v.T.cop&&!v.keep)v.remove();
    const fee=Math.min(this.cash,Math.round(100+this.cash*.06));this.cash-=fee;if(!w)for(const k in p.w)if(!WEAP[k].melee)p.w[k]=Math.floor(p.w[k]/2);this.dying=false;CAM.yaw=0;CAM.pitch=.15;await sleep(300);await UI.fade(0);UI.note(kind==='EATEN'?(shk?'You washed up in three places. Doc Hollis used the good glue. -$':'Doc Hollis found most of you in the gator. -$')+fee:w?'Doc Hollis dug the bullets out with a fish knife. -$'+fee:'Sheriff Buford "processed" you. -$'+fee+' and half your bullets.')}
});
/* ================= population & cops ================= */
const POP={t:0,
  spot(min,max,f){const a=rand(TAU),d=rand(min,max),F=G.focus,n=nearestNode(F.x+Math.sin(a)*d,F.z+Math.cos(a)*d,n=>n.c&&!n.br);if(!n)return null;const q=dist2(n.x,n.z,F.x,F.z);if(q<min*.8||q>max*1.3)return null;const c=CAM.cam,dv=new V3();c.getWorldDirection(dv);if(q<95&&((n.x-c.position.x)*dv.x+(n.z-c.position.z)*dv.z)/(dist2(n.x,n.z,c.position.x,c.position.z)||1)>.45)return null;return!f||f(n)?n:null},
  update(dt){this.t-=dt;if(this.t>0)return;this.t=.35;const F=G.focus,q=SET.quality;let civ=0,tr=0;
    for(const p of G.peds.slice()){if(p.keep)continue;const d=dist2(p.x,p.z,F.x,F.z);if(p.dead){if(p.td>14||d>90)p.remove();continue}if((p.team==='civ'||p.angry)&&!p.veh){civ++;if(d>(p.angry?90:125))p.remove()}}
    for(const v of VEH.slice()){if(v.keep||v===G.veh)continue;const d=dist2(v.x,v.z,F.x,F.z);if(v.boom&&(v.tDead=(v.tDead||0)+.35)>18&&d>25){v.remove();continue}if(v.own)continue;if(v.traffic)tr++;if(d>(v.T.cop?240:210)){v.occ.slice().forEach(o=>o.remove&&o.remove());v.remove()}}
    if(G.noPop)return;
    if(civ<5+q*4){const n=this.spot(40,95);if(n){const s=pick([-1,1])*5.4,x=n.x+s,z=n.z+s*.6;if(terrH(x,z)>.8&&!W.houses.some(h=>dist2(h.x,h.z,x,z)<h.r+.5))new Ped(redneckSpec(),x,z,{ai:'wander',hp:55})}}
    if(tr<3+q*2){const n=this.spot(90,165);if(n&&!VEH.some(v=>dist2(v.x,v.z,n.x,n.z)<16)){const e=pick(n.e),m=e.n,v=new Vehicle(pick(['hogback','hogback','dually','heavychevy','minitruck','rustbucket','golf','quad','heavychevy']),n.x,n.z,Math.atan2(m.x-n.x,m.z-n.z),{paint:pick(PAINTS),lift:Math.random()<.4?rand(3)|0:0,pipes:Math.random()<.3?2:0,flag:Math.random()<.32?pick([1,5]):0,lights:Math.random()<.2?1:0});v.traffic=1;v.nd=m;v.pv=n;v.cs=e.m?rand(11,16):rand(7,10);new Ped(redneckSpec(),n.x,n.z,{hp:60}).enter(v)}}},
  traffic(v,dt){const n=v.nd,D=v.occ[0];if(!n||!D||D.isPlayer){v.traffic=0;return}const dx=n.x-v.pv.x,dz=n.z-v.pv.z,l=Math.hypot(dx,dz)||1,tx=n.x-dz/l*2.1,tz=n.z+dx/l*2.1;let sp=v.cs;const[fx,fz]=v.fwd();
    for(const q of VEH)if(q!==v){const ax=q.x-v.x,az=q.z-v.z,f=ax*fx+az*fz,s=Math.abs(ax*fz-az*fx);if(f>0&&f<9+v.f*.8&&s<2.2)sp=Math.min(sp,Math.max(0,q.f*Math.cos(angDiff(q.yaw,v.yaw))-1+(f-7)*.6))}
    const wk=p=>{const ax=p.x-v.x,az=p.z-v.z,f=ax*fx+az*fz,s=Math.abs(ax*fz-az*fx);if(f>0&&f<8+v.f*.6&&s<1.6)sp=0};for(const p of G.peds)if(!p.veh&&!p.dead&&!(p.beast&&p.K.air))wk(p);if(!G.veh)wk(G.p);
    if(sp<1){v.ctrl={t:v.f>1?-1:0,b:1,s:0};v.blk=(v.blk||0)+dt;if(v.blk>5&&dist2(v.x,v.z,G.p.x,G.p.z)<20){v.blk=0;AUDIO.play('horn',v);if(D.bark)D.bark('civ')}return}
    v.blk=0;if(driveTo(v,tx,tz,sp,dt)<5){const c=n.e.filter(e=>e.n!==v.pv&&!e.n.br),e=c.length?pick(c):n.e[0];v.pv=n;v.nd=e.n;v.cs=e.m?rand(11,16):rand(7,10)}}
};
const COPS={t:0,
  spawn(){const F=G.focus,lvl=G.wanted,wat=G.veh&&G.veh.boat||terrH(F.x,F.z)<-2&&G.p.y<2,wp=()=>lvl>=4?pick(['ar','pump','ar']):lvl>=3?pick(['smg','pump','pistol']):lvl===2?pick(['pistol','pump']):'pistol';let k='copper',x,z;if(lvl===5)return MIL.spawn(wat);
    if(wat){k='copboat';for(let i=0;i<14&&x===undefined;i++){const a=rand(TAU),d=rand(80,130),X=F.x+Math.sin(a)*d,Z=F.z+Math.cos(a)*d;if(terrH(X,Z)<-2&&X>MAP.x0+80&&X<MAP.x1-60&&Z<MAP.z1-60&&Z>-2100){x=X;z=Z}}if(x===undefined)return}
    else{const n=POP.spot(85,150,n=>!VEH.some(v=>dist2(v.x,v.z,n.x,n.z)<14));if(!n)return;x=n.x;z=n.z}
    const v=new Vehicle(k,x,z,Math.atan2(F.x-x,F.z-z));v.siren=1;v.chase=1;for(let i=0;i<2;i++){const c=new Ped(GOON.cop(),x,z,{team:'cop',hp:60+lvl*12,weapon:wp(),ai:'fight',acc:.28+lvl*.08});if(wat){c.exposed=1;c.gunner=i}c.enter(v,i)}},
  update(dt){MIL.tick(dt);const n=G.wanted,P=G.p;let tr=0,see=!!MIL.seen,near=1e9,foot=0;
    for(const p of G.peds.slice())if(p.team==='cop'&&!p.dead){const d=dist2(p.x,p.z,P.x,P.z);near=Math.min(near,d);if(d<60)see=true;foot++;if(!n&&!p.veh&&d>45)p.remove()}
    if(!n){for(const v of VEH.slice())if(v.T.cop&&v.chase){v.siren=0;v.ctrl={t:0,s:0,b:1};if(v!==G.veh&&!v.own&&dist2(v.x,v.z,P.x,P.z)>90){v.occ.slice().forEach(o=>o.remove&&o.remove());v.remove()}}for(const p of G.peds)if(p.team==='cop'&&p.ai==='fight')p.ai='idle';return}
    for(const v of VEH)if(v.T.cop&&v.chase&&!v.dead)tr++;for(const p of G.peds)if(p.team==='cop'&&p.ai==='idle')p.ai='fight';
    this.t-=dt;if(this.t<=0){this.t=rand(2.4,4.5);if(n===5)this.t*=.7;if(tr<[0,1,2,3,4,6][n]&&foot<[0,3,5,8,10,14][n])this.spawn()}
    G.evade=see?0:G.evade+dt;if(G.evade>[0,12,16,20,26,45][n]){G.setWanted(n-1);if(!G.wanted)UI.note("You lost 'em. Buford went to supper.")}
    if(n===1&&!G.veh&&P.hp>0&&near<1.9&&Math.hypot(P.vx,P.vz)<1&&P.cd<-1.5){this.b=(this.b||0)+dt;if(this.b>2.2){this.b=0;G.wasted('BUSTED')}}else this.b=0},
  drive(v,dt){const D=v.occ[0];if(!D||D.isPlayer||!G.wanted)return;const P=G.p,d=dist2(P.x,P.z,v.x,v.z);
    if(v.boat){driveTo(v,P.x+Math.sin(v.id)*9,P.z+Math.cos(v.id)*9,Math.max(18,(G.veh?G.veh.speed():0)+7),dt);v.occ.forEach(o=>{o.tgt=P});return}
    if(!G.veh&&d<17||G.veh&&d<13&&G.veh.speed()<3){v.ctrl={t:v.f>1?-1:0,b:1,s:0};if(v.speed()<4)v.occ.slice().forEach(o=>{o.exitCar();o.ai='fight'});return}
    let tx=P.x,tz=P.z;if(d>34){v.rt=(v.rt||0)-dt;if(v.rt<=0||!v.path){v.rt=rand(2,3);v.path=findPath(v.x,v.z,P.x,P.z);v.pi=Math.min(1,v.path.length-1)}while(v.pi<v.path.length-1&&dist2(v.path[v.pi].x,v.path[v.pi].z,v.x,v.z)<9)v.pi++;const n=v.path[v.pi];if(n){tx=n.x;tz=n.z}}else if(G.veh){tx+=G.veh.vx*.35;tz+=G.veh.vz*.35}
    driveTo(v,tx,tz,d>34?27+G.wanted*2:Math.max(16,G.veh?G.veh.speed()+7:12),dt)}
};
/* follow road path to a point: used by quest drivers */
function driveRoute(v,tx,tz,spd,dt){v.rt=(v.rt||0)-dt;if(v.rt<=0||!v.path){v.rt=4;v.path=findPath(v.x,v.z,tx,tz);v.pi=Math.min(1,v.path.length-1)}while(v.pi<v.path.length-1&&dist2(v.path[v.pi].x,v.path[v.pi].z,v.x,v.z)<8)v.pi++;const n=v.path[v.pi],end=dist2(v.x,v.z,tx,tz);const T=!n||end<22||v.pi>=v.path.length-1&&end<dist2(n.x,n.z,tx,tz)+14||v.pi>=v.path.length-1&&dist2(n.x,n.z,v.x,v.z)<9?{x:tx,z:tz}:n;driveTo(v,T.x,T.z,spd,dt);return end}
/* ================= camera ================= */
function updateCam(dt){
  const c=CAM.cam,p=G.p,v=G.veh;
  if(CAM.cine){const q=CAM.cine;q.t=(q.t||0)+dt;const k=q.d?clamp(q.t/q.d):0,a=q.p0,b=q.p1||a,l=q.l0,m=q.l1||l;c.position.set(lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k));c.lookAt(lerp(l[0],m[0],k),lerp(l[1],m[1],k),lerp(l[2],m[2],k));c.fov=q.fov||46;c.updateProjectionMatrix();IN.dx=IN.dy=0;CAM.sy=CAM.cd=undefined;if(p)p.char.g.visible=true;if(FPV.g)FPV.g.visible=false;return}
  const wz=WEAP[p.cur].zoom,s=.0023*SET.sens*(CAM.zoom>.5&&wz?.3:1);
  if(IN.dx||IN.dy){CAM.idle=0;CAM.yaw-=IN.dx*s;CAM.pitch=clamp(CAM.pitch+IN.dy*s*(SET.inv?-1:1),-.75,1.15);IN.dx=IN.dy=0}else CAM.idle+=dt;
  const aim=p.aim;CAM.zoom=damp(CAM.zoom,aim?1:0,10,dt);if(G.ctl&&hit('KeyV'))FPV.set((CAM.view+1)%4);const VW=CAM.view%3;
  let tx,ty,tz,D;const fp=FPV.on();if(!fp&&FPV.g){FPV.g.visible=false;FPV.dash(null)}
  if(v){if(CAM.idle>1.1&&v.speed()>3&&!aim&&!IN.m[0]&&!G.passenger){CAM.yaw=dampAng(CAM.yaw,v.f<-2?v.yaw+PI:v.yaw,2.6,dt);CAM.pitch=damp(CAM.pitch,fp?.06:.17,1.6,dt)}D=(v.T._L*1.35+4.2+(v.T.lift||0)*2)*[1,1.45,.78][VW]*(1+clamp(v.speed()/80)*.18)*(1-CAM.zoom*.3);tx=v.x;ty=v.y+(v.boat?1.8:1.7)+(v.ride||0)*.7+(v.T.monster?.6:0)+(v.tur?1.9:0);tz=v.z}
  else{D=lerp([4.3,6.2,3][VW],1.75,CAM.zoom);const r=lerp(0,-.62,CAM.zoom);tx=p.x+Math.cos(CAM.yaw)*r;tz=p.z-Math.sin(CAM.yaw)*r;ty=p.y+(p.swim?1.3:p.sneak?1.25:1.62)*p.char.s.h}
  if(fp)return FPV.cam(c,v,p,dt);
  CAM.sy=CAM.sy===undefined||Math.abs(CAM.sy-ty)>6?ty:damp(CAM.sy,ty,v?14:16,dt);ty=CAM.sy;
  const cp=Math.cos(CAM.pitch),d=new V3(-Math.sin(CAM.yaw)*cp,Math.sin(CAM.pitch),-Math.cos(CAM.yaw)*cp),o=new V3(tx,ty,tz),q=clamp(rayWorld(o,d,D+.4)-.35,.5,D);CAM.cd=CAM.cd===undefined||q<CAM.cd?q:damp(CAM.cd,q,5,dt);c.position.copy(o).addScaledVector(d,CAM.cd);
  const gy=Math.max(.35,groundAt(c.position.x,c.position.z,ty,1)+.3);if(c.position.y<gy)c.position.y=gy;c.lookAt(c.position.x-d.x*20,c.position.y-d.y*20,c.position.z-d.z*20);
  if(CAM.shake>.001){c.position.x+=rand(-1,1)*CAM.shake*.14;c.position.y+=rand(-1,1)*CAM.shake*.14;c.rotateZ(rand(-1,1)*CAM.shake*.014);CAM.shake*=Math.exp(-5*dt)}
  c.fov=damp(c.fov,lerp(v?64+clamp(v.speed()/60)*14:62,wz&&!v?wz:v?52:46,CAM.zoom),9,dt);c.updateProjectionMatrix();p.char.g.visible=!(v&&v.tur||!v&&(wz&&CAM.zoom>.7||CAM.cd<1));
}
/* ================= main tick ================= */
function tick(dt){
  G.time+=dt;const p=G.p,su=skyU.spirit;
  if(G.spirit>0){G.spirit-=dt;p.hp=Math.min(100,p.hp+dt*7);su.value=damp(su.value,.7,3,dt)}else su.value=damp(su.value,G.trip||0,2,dt);
  if(G.spiritCd>0&&G.spirit<=0)G.spiritCd-=dt;const wdt=G.spirit>0?dt*.42:dt;
  for(const v of VEH.slice()){if(v.gone)continue;if(v!==G.veh||G.passenger){if(v.brain)v.brain(v,wdt);else if(v.traffic)POP.traffic(v,wdt);else if(v.T.cop&&v.chase)COPS.drive(v,wdt)}
    const near=v===G.veh||v.brain||dist2(v.x,v.z,G.focus.x,G.focus.z)<240;v.g.visible=near||dist2(v.x,v.z,G.focus.x,G.focus.z)<600;if(near)v.update(v===G.veh?dt:wdt);
    if(v.siren&&(v.bl=(v.bl||0)+wdt)>.12){v.bl=0;const s=v.bs=-(v.bs||1),[a,b]=v.local(s*.35,0);FX.put(a,v.y+v.ride+(v.boat?1.8:1.65),b,0,0,0,s>0?'#ff3a3a':'#3a6aff',1.3,.13,0,0,.9)}}
  vehCollide();
  for(const v of VEH){const s=v.speed();if(s<5||v.boat)continue;const c=Math.cos(v.yaw),sn=Math.sin(v.yaw),inside=(q,m)=>{const dx=q.x-v.x,dz=q.z-v.z;return Math.abs(dx*c-dz*sn)<v.T._W+m&&Math.abs(dx*sn+dz*c)<v.T._L+m};
    for(const q of G.peds){if(q.dead||q.veh||q.inv||Math.abs(q.y-v.y)>1.8||q.hitT>G.time||!inside(q,.3))continue;q.hitT=G.time+.8;q.kx=v.vx*.7;q.kz=v.vz*.7;q.vy=3+s*.12;q.y+=.2;AUDIO.play('punch',q);FX.blood(q.x,q.y+1,q.z,10);q.hurt(s*6,v===G.veh&&!G.passenger?p:v.occ[0]);v.vx*=.94;v.vz*=.94}
    if(v!==G.veh&&!G.veh&&p.hp>0&&!(p.hitT>G.time)&&Math.abs(p.y-v.y)<1.6&&inside(p,.45)){p.hitT=G.time+1;p.vx=v.vx*.8;p.vz=v.vz*.8;p.vy=4;p.air=true;p.y+=.2;G.hurt(s*2.2)}}
  p.update(dt);for(const q of G.peds.slice())if(!q.gone)q.update(wdt);updRockets(wdt);G.updPickups(dt);G.focus=G.veh||p;POP.update(dt);COPS.update(wdt);
  if(G.veh)G.stats.miles+=G.veh.speed()*dt/700;if(p.hp>0&&p.hp<35&&!G.wanted)p.hp+=dt*1.2;Q.update(dt);
}
