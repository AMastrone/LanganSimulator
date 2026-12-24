'use strict';
/* ================= boot, loop, start/load ================= */
let R3=null;
function applyQuality(){const q=SET.quality;R3.setPixelRatio(Math.min(devicePixelRatio||1,(MOB.on?[1,1.4,2]:[.7,1,1.6])[q]));const was=R3.shadowMap.enabled;R3.shadowMap.enabled=q>0;if(W.sun){const s=[1024,1536,2048][q];if(W.sun.shadow.mapSize.x!==s){W.sun.shadow.mapSize.set(s,s);if(W.sun.shadow.map){W.sun.shadow.map.dispose();W.sun.shadow.map=null}}}if(was!==R3.shadowMap.enabled&&W.scene)W.scene.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)});R3.setSize(innerWidth,innerHeight,false)}
const START={
  place(spec,x,z,yaw){G.p=new Player(spec,x,z);G.p.yaw=yaw||0;CAM.yaw=yaw||0;G.focus=G.p;Q.populate()},
  begin(){G.state='play';UI.hud(true);UI.wanted();UI.fade(0);lockMouse()},
  async newGame(spec){await UI.fade(1);G.cash=60;G.flags.r4=1;this.place(spec,SPOT.safe_out.x,SPOT.safe_out.z,0);Q.intro()},
  async load(d){await UI.fade(1);RADIO.stop();Object.assign(G.flags,d.flags);SIDE.migrate(d);Object.assign(G.stats,d.stats);G.cash=d.cash;G.garage=d.garage||[];G.hasSpirit=d.spirit;W.time=d.time;ZONES.forEach(z=>{if(d.turf[z.id]!==undefined)z.o=d.turf[z.id]});this.place(d.spec,d.pos[0],d.pos[1],0);const p=G.p;Object.assign(p.w,d.w);Object.assign(p.clip,d.clip);p.cur=d.cur;p.hp=Math.max(30,d.hp||0);p.armor=d.armor;if(terrH(p.x,p.z)<0){p.x=SPOT.safe_out.x;p.z=SPOT.safe_out.z}p.y=groundAt(p.x,p.z,99,99);Q.loaded();this.begin()}
};
const FP={n:0,t:0,fps:0,ms:0};
function frame(now){
  requestAnimationFrame(frame);const dt=Math.min(.05,(now-(frame.l||now))/1000);frame.l=now;FP.n++;if(now-FP.t>1000){FP.fps=FP.n;FP.n=0;FP.t=now}const t0=performance.now();
  try{step(dt)}catch(e){if(frame.err!==e.message){frame.err=e.message;console.error(e)}}
  R3.render(W.scene,CAM.cam);FP.ms=lerp(FP.ms,performance.now()-t0,.05);
}
function step(dt){
  const st=G.state,run=st==='play'&&!UI.hold;
  MOB.tick(dt);if(st==='title'){const t=performance.now()/1000*.03,x=Math.sin(t)*430,z=60+Math.cos(t)*330;G.focus={x:x*.4,y:4,z:z*.4};CAM.cam.position.set(x,58,z);CAM.cam.lookAt(-60,6,-40)}
  else if(st==='create'){if(UI.crTick)UI.crTick(dt);updateCam(dt)}
  else if(run){const s=dt*G.slow;tick(s);WASH.step&&WASH.step(s);LIFE.tick(s);UI.update(dt);updateCam(dt)}
  else if(UI.camTick)UI.camTick(dt);
  const w=st==='pause'||UI.hold?0:dt;WX.tick(w);updateSky(w,G.focus,CAM.cam);updatePlaces(w,performance.now()/1000);FX.update(w);AUDIO.update();if(st!=='play')IN.dx=IN.dy=0;
}
function boot(){
  const c=$('gl');R3=new THREE.WebGLRenderer({canvas:c,antialias:true,powerPreference:'high-performance'});R3.shadowMap.type=THREE.PCFSoftShadowMap;W.scene=new THREE.Scene();CAM.cam=new THREE.PerspectiveCamera(60,1,.15,6000);
  const L=$('load'),steps=[['Bribin\' the sheriff',()=>{initMats();initMap();initLights();initRoads()}],['Pourin\' the beach',()=>{buildTerrain();buildSky();buildWater();buildRoads()}],['Hangin\' the bass',()=>{buildPlaces();buildPlaces2()}],['Movin\' in trailers',buildHouses],['Plantin\' pines',()=>{buildTrees();BRK.finish()}],['Fillin\' coolers',()=>{UI.init();UI.buildMap();FX.init();WX.init();LIFE.init();initInput();MOB.init();applyQuality();document.body.append(el('div','','<div id="rot">Turn your phone sideways.<br>This game\'s wider than it is tall, like everybody in it.</div>'))}]];
  const rs=()=>{const w=innerWidth,h=innerHeight;R3.setSize(w,h,false);CAM.cam.aspect=w/h;CAM.cam.updateProjectionMatrix();FX.m&&(FX.m.uniforms.h.value=h*(R3.getPixelRatio())*.9)};addEventListener('resize',rs);
  loadAssets(()=>{let i=0;const nx=()=>{if(i<steps.length){L.textContent=steps[i][0]+'...';setTimeout(()=>{const t=performance.now();steps[i][1]();console.log('boot',steps[i][0],Math.round(performance.now()-t)+'ms');i++;nx()},20)}else{rs();L.remove();UI.title();requestAnimationFrame(frame);window.READY=1}};nx()});
}
boot();
