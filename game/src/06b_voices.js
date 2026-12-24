'use strict';
/* ================= recorded voices (assets/voices, made by tools/voices) ================= */
SET.voice=SET.voice??1;
const VOX={buf:{},cur:null,n:0,
  h(s){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)},
  id(w,t){t=t.replace(/^Hmm\. I got .+?\. But/,'Hmm. But');if(w==='you'){const f=G.p.spec.fem,n=G.p.spec.name;w=(f?'youf':'youm')+(t.includes('{name}')&&!f?n==='Joseph'?'J':'T':'')}const k=this.h(w+'|'+t);return VOXD[k]?k:null},
  ok(){return AUDIO.ctx&&AUDIO.ctx.state==='running'&&SET.voice>0&&SET.master>0},
  get(k){if(this.buf[k])return this.buf[k];const p=this.buf[k]=AUDIO.ctx.decodeAudioData(b64(VOXD[k]).buffer);const K=Object.keys(this.buf);if(K.length>40)delete this.buf[K[0]];return p},
  /* returns {dur,stop} ; dur is 0 until the clip is decoded, -1 if there isn't one */
  play(k,o={}){const H={dur:0,off:0,stop(){if(this.off)return;this.off=1;if(this.s)try{this.s.stop()}catch(e){}VOX.duck(0)}};if(!k||!this.ok()){H.dur=-1;return H}
    this.get(k).then(b=>{if(H.off)return;const C=AUDIO.ctx,s=C.createBufferSource(),g=C.createGain();s.buffer=b;const r=s.playbackRate.value=o.rate||1;g.gain.value=(o.vol??1)*SET.voice*SET.master*1.15;let n=s;
      if(o.call){const a=C.createBiquadFilter(),z=C.createBiquadFilter();a.type='highpass';a.frequency.value=420;z.type='lowpass';z.frequency.value=2900;n.connect(a);a.connect(z);n=z;g.gain.value*=1.5}
      if(o.pan!==undefined&&C.createStereoPanner){const p=C.createStereoPanner();p.pan.value=o.pan;n.connect(p);n=p}n.connect(g);g.connect(AUDIO.out);H.s=s;H.dur=b.duration/r;s.onended=()=>{if(!H.off){H.off=1;o.end&&o.end();if(!o.bark)this.duck(0)}};s.start();if(!o.bark)this.duck(1)}).catch(()=>{H.dur=-1});return H},
  duck(on){const A=AUDIO;if(A.mus)A.mus.gain.setTargetAtTime(SET.music*SET.master*.8*(on?.32:1),A.ctx.currentTime,on?.08:.35)},
  rate(w){const c=CAST[w];if(!c||!c.swapped)return 1;const n=c.sn||'x';return[.83,.89,1.12,1.19][(n.length*7+n.charCodeAt(0))%4]},
  line(w,t,call){let k=this.id(w,t),r=this.rate(w);if(!k&&w==='ghost'){k=this.id('titi',t);r=.84}return this.play(k,{call:call&&w!=='you',rate:r})},
  bark(p,t){if(!this.ok()||this.n>1||!p)return;const v=AUDIO.atten(p);if(v<.12)return;let w=p.isPlayer?'you':p.act||[p.tag,(p.tag||'').slice(1)].find(q=>CAST[q]),k=w&&this.id(w,t);if(!k){const f=p.char&&p.char.s&&p.char.s.fem;p.vx=p.vx??Math.random();const G_=f?['f0','f1']:['m0','m1','m2'],i=p.vx*G_.length|0;for(let j=0;j<G_.length&&!k;j++)k=this.id(G_[(i+j)%G_.length],t);if(!k)k=this.id('m0',t)}if(!k)return;
    const c=CAM.cam.position,a=Math.atan2(p.x-c.x,p.z-c.z);this.n++;const H=this.play(k,{bark:1,vol:v*.95,pan:clamp(-Math.sin(angDiff(a,CAM.yaw))*.7,-.8,.8),rate:w&&CAST[w]?this.rate(w):.94+(p.vx??.5)*.13,end:()=>this.n--});if(H.dur<0)this.n--}
};
