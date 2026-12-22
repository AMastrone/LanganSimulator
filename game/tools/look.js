/* dev-only helpers for inspecting the page */
window.look=(c,t,f=50)=>{const st=G.state;setTimeout(()=>0);CAM.cam.position.set(...c);CAM.cam.fov=f;CAM.cam.updateProjectionMatrix();CAM.cam.lookAt(...t);updateSky(0,G.focus,CAM.cam);CAM.cam.updateMatrixWorld();R3.render(W.scene,CAM.cam)};
window.near=(o,dx,dy,dz,h=1,f=45)=>{const s=Math.sin(o.yaw||0),c=Math.cos(o.yaw||0);look([o.x+dx*c+dz*s,(o.y||0)+dy,o.z-dx*s+dz*c],[o.x,(o.y||0)+h,o.z],f)};
window.rl=async()=>{await Promise.all([...document.querySelectorAll('script[src],link[href]')].map(s=>fetch(s.src||s.href,{cache:'reload'})));(typeof T_!=='undefined'?T_.real.st:setTimeout)(()=>location.reload(),50)};
window.inj=async()=>{for(const f of['tools/test.js','tools/look.js'])if(!(f.includes('test')&&window.T_FLAG))await new Promise(r=>{const s=document.createElement('script');s.src=f+'?'+Date.now();s.onload=r;document.head.append(s)});window.T_FLAG=1};
