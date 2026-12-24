'use strict';
/* ================= settings + audio ================= */
const SET=Object.assign({master:.8,music:.6,sfx:.8,sens:1,view:1100,quality:2,inv:0},JSON.parse(localStorage.getItem('langan_set')||'{}'));
const saveSet=()=>localStorage.setItem('langan_set',JSON.stringify(SET));
const mtof=m=>440*Math.pow(2,(m-69)/12);
const AUDIO={ctx:null,
  init(){if(this.ctx){this.ctx.resume();return}const C=this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.out=C.createDynamicsCompressor();this.out.connect(C.destination);const g=()=>{const q=C.createGain();q.connect(this.out);return q};this.sfx=g();this.mus=g();this.vol();
    const n=this.noise=C.createBuffer(1,C.sampleRate*2,C.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    // engine: detuned saw + square through a filthy waveshaper = no muffler
    this.eng=C.createGain();this.eng.gain.value=0;const sh=C.createWaveShaper(),cu=new Float32Array(257);for(let i=0;i<257;i++)cu[i]=Math.tanh((i/128-1)*5);sh.curve=cu;
    this.engF=C.createBiquadFilter();this.engF.type='lowpass';this.engF.frequency.value=500;this.o1=C.createOscillator();this.o2=C.createOscillator();this.o1.type='sawtooth';this.o2.type='square';this.lfo=C.createOscillator();const lg=C.createGain();lg.gain.value=.5;const am=C.createGain();am.gain.value=.6;
    this.lfo.connect(lg);lg.connect(am.gain);this.o1.connect(am);this.o2.connect(am);am.connect(sh);sh.connect(this.engF);this.engF.connect(this.eng);this.eng.connect(this.sfx);[this.o1,this.o2,this.lfo].forEach(o=>o.start());
    this.sir=C.createGain();this.sir.gain.value=0;const so=C.createOscillator();so.type='triangle';const sl=C.createOscillator(),sg=C.createGain();sl.frequency.value=.35;sg.gain.value=330;so.frequency.value=850;sl.connect(sg);sg.connect(so.frequency);so.connect(this.sir);this.sir.connect(this.sfx);so.start();sl.start();
    this.sea=C.createGain();this.sea.gain.value=0;const sn=C.createBufferSource();sn.buffer=n;sn.loop=true;const sf=C.createBiquadFilter();sf.type='lowpass';sf.frequency.value=420;sn.connect(sf);sf.connect(this.sea);this.sea.connect(this.sfx);sn.start();const lp=(f,ty)=>{const s=C.createBufferSource(),F=C.createBiquadFilter(),q=C.createGain();s.buffer=n;s.loop=true;F.type=ty;F.frequency.value=f;q.gain.value=0;s.connect(F);F.connect(q);q.connect(this.sfx);s.start();return[q,F]};this.rn=lp(3000,'lowpass');this.ws=lp(1500,'bandpass');
  },
  rainV(k,inn){if(!this.rn)return;const t=this.ctx.currentTime;this.rn[0].gain.setTargetAtTime(k*.32,t,.4);this.rn[1].frequency.setTargetAtTime(inn?700:3400,t,.3)},
  washV(k){this.wv=k},
  vol(){if(!this.ctx)return;this.out.threshold.value=-14;this.sfx.gain.value=SET.sfx*SET.master;this.mus.gain.value=SET.music*SET.master*.8},
  atten(o){if(!o||!CAM.cam)return 1;const c=CAM.cam.position,d=Math.hypot(o.x-c.x,o.z-c.z);return clamp(1-d/170)**2},
  nz(dur,f,q,vol,type='lowpass',f2,when=0){const C=this.ctx,t=C.currentTime+when,s=C.createBufferSource(),F=C.createBiquadFilter(),g=C.createGain();s.buffer=this.noise;F.type=type;F.frequency.setValueAtTime(f,t);if(f2)F.frequency.exponentialRampToValueAtTime(f2,t+dur);F.Q.value=q;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(F);F.connect(g);g.connect(this.sfx);s.start(t,Math.random());s.stop(t+dur)},
  tn(f,f2,dur,vol,type='sine',when=0){const C=this.ctx,t=C.currentTime+when,o=C.createOscillator(),g=C.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(this.sfx);o.start(t);o.stop(t+dur)},
  play(k,o){if(!this.ctx)return;const v=this.atten(o);if(v<.01)return;const n=(...a)=>{a[3]*=v;this.nz(...a)},t=(...a)=>{a[3]*=v;this.tn(...a)};
    switch(k){
      case'pistol':n(.16,3800,.6,.5,'lowpass',500);t(190,60,.09,.4);break;
      case'hush':n(.07,1500,1.4,.2,'bandpass',600);t(320,120,.04,.06);break;
      case'smg':n(.09,4200,.7,.34,'lowpass',900);t(160,70,.05,.25);break;
      case'rifle':n(.2,5200,.5,.5,'lowpass',420);t(140,45,.1,.45);break;
      case'shot':n(.38,3000,.4,.85,'lowpass',240);t(110,35,.2,.7);break;
      case'big':n(.5,4200,.4,.9,'lowpass',180);t(120,30,.25,.8);break;
      case'rocket':n(.9,900,1,.6,'bandpass',2600);break;
      case'boom':n(1.7,1400,.3,1.3,'lowpass',50);t(85,22,1.1,1.2);break;
      case'chop':n(.07,340,1,.5,'lowpass',90);t(62,40,.06,.35);break;
      case'fire':n(1.4,700,.6,.3,'lowpass',300);break;
      case'punch':n(.09,900,1,.6,'lowpass',200);t(130,60,.08,.5);break;
      case'whiff':n(.12,1600,2,.16,'bandpass',700);break;
      case'hit':n(.07,1700,2,.4,'bandpass',500);break;
      case'empty':t(1100,null,.03,.2,'square');break;
      case'reload':n(.05,2600,3,.35,'bandpass');n(.05,3400,3,.35,'bandpass',null,.25);n(.06,2000,3,.4,'bandpass',null,.55);break;
      case'cash':t(1200,null,.09,.2,'triangle');t(1800,null,.25,.2,'triangle',.09);break;
      case'click':t(700,null,.04,.12,'square');break;
      case'step':n(.05,rand(300,500),1,.07);break;
      case'splash':n(.6,1300,.6,.45,'lowpass',250);break;
      case'door':n(.12,420,1,.55);break;
      case'glass':n(.35,5200,2,.4,'highpass');break;
      case'yell':t(rand(300,420),rand(180,260),.25,.12,'sawtooth');break;
      case'horn':[277,349].forEach(f=>t(f,null,.5,.13,'sawtooth'));break;
      case'horn1':[[0,392],[.16,330],[.32,262],[.5,294],[.66,330],[.82,349],[1,392],[1.2,392]].forEach(a=>t(a[1],null,.17,.13,'sawtooth',a[0]));break;
      case'horn2':t(180,320,.6,.2,'sawtooth');t(182,140,.7,.2,'sawtooth',.6);break;
      case'bark':[0,.22].forEach(w=>{t(420,190,.12,.35,'sawtooth',w);n(.1,900,1,.25,'bandpass',500,w)});break;
      case'oink':[0,.18].forEach(w=>{t(160,110,.14,.3,'sawtooth',w);n(.12,600,3,.3,'bandpass',300,w)});break;
      case'ring':for(let i=0;i<8;i++)t(i%2?1100:880,null,.07,.1,'square',i*.08);break;
      case'spirit':[220,277,330,440,554].forEach((f,i)=>t(f,f*1.004,3,.09,'sine',i*.22));break;
      case'nitro':n(1.2,500,1,.6,'bandpass',4000);break;
      case'clang':n(.3,2600,3,.5,'bandpass',900);t(520,410,.35,.16,'triangle');t(1330,1180,.2,.08,'triangle');break;
      case'crack':n(.14,2400,.8,.8,'lowpass',500);n(.25,900,.7,.5,'lowpass',200,.05);break;
      case'potty':n(.2,700,1,.8,'lowpass',200);n(.7,1500,.6,.5,'lowpass',300,.12);break;
      case'corn':n(.12,3200,1,.16,'bandpass',1800);break;
      case'thunder':n(3.4,420,.3,1.5,'lowpass',45);n(.5,2600,.4,.6,'lowpass',300);t(60,24,2.4,.7);break;
      case'growl':t(74,46,1.1,.5,'sawtooth');n(1,260,1.4,.5,'lowpass',90);break;
      case'chomp':n(.08,1800,.8,.9,'lowpass',300);t(190,70,.1,.6);break;
      case'reel':for(let i=0;i<5;i++)n(.02,4200,4,.25,'bandpass',null,i*.05);break;
      case'plop':t(300,760,.12,.3);n(.12,1200,1,.25,'lowpass',400);break;
      case'gull':[0,.24,.5].forEach(w=>t(1250,820,.2,.07,'sawtooth',w));break;
      case'ghost':n(2.6,300,5,.5,'bandpass',1500);n(1.9,2600,9,.16,'bandpass',700,.2);t(233,220,2.8,.12,'sine');t(247,226,2.8,.1,'sine',.05);t(58,41,2.4,.5);break;
      case'static':for(let i=0;i<7;i++)n(rand(.05,.22),rand(1400,5200),1.4,.22,'bandpass',null,i*.17);t(3100,900,.9,.03,'square');break;
      case'wind':n(2.4,230,.7,.75,'lowpass',110);n(2.2,620,2.4,.22,'bandpass',380);break;
      case'siren':for(let i=0;i<2;i++){t(300,610,2.6,.13,'sawtooth',i*5);t(610,300,2.4,.13,'sawtooth',2.6+i*5)}break;
      case'moo':t(150,110,.9,.25,'sawtooth');break;
      case'beep':t(980,null,.12,.2,'square');break;
      case'pass':[[0,55],[0,59],[0,62],[.35,55],[.35,62],[.35,67],[.7,60],[.7,64],[.7,67],[1.05,62],[1.05,67],[1.05,71],[1.4,62],[1.4,67],[1.4,74]].forEach(a=>RADIO.pluck(a[1],this.ctx.currentTime+a[0]*.9,.5,this.sfx));break;
      case'fail':[[0,62],[.3,58],[.6,55],[1,50]].forEach(a=>RADIO.pluck(a[1],this.ctx.currentTime+a[0],.6,this.sfx));break;
    }},
  crash(o,p){if(this.ctx&&(!this._cr||this.ctx.currentTime-this._cr>.12)){this._cr=this.ctx.currentTime;const v=this.atten(o)*clamp(p/20,.15,1);if(v<.01)return;this.nz(.35,1700,.5,.8*v,'lowpass',200);this.tn(90,40,.15,.6*v);if(p>14)this.nz(.4,5000,2,.3*v,'highpass')}},
  update(){if(!this.ctx)return;const t=this.ctx.currentTime,v=G.veh,k=.08;
    if(v&&!v.dead&&G.state==='play'){const r=clamp(Math.abs(v.f)/v.max),small=v.cls!=='truck'&&!v.boat,gear=v.cls==='truck'?((r*4)%1)*.45+r*.55:r,f=(small?46:27)+gear*(small?95:68)+(v.ctrl.t>0?7:0);this.o1.frequency.setTargetAtTime(f,t,k);this.o2.frequency.setTargetAtTime(f*.503,t,k);this.lfo.frequency.setTargetAtTime(f*.25,t,k);this.engF.frequency.setTargetAtTime(260+gear*900+(v.ctrl.t>0?450:0),t,k);this.eng.gain.setTargetAtTime(v.k==='golf'?.03:(v.ctrl.t>0?.17:.1)*(v.cust.pipes?1.25:1),t,k)}
    else this.eng.gain.setTargetAtTime(0,t,.1);
    let s=0;for(const q of VEH)if(q.T.cop&&q.siren&&!q.dead)s=Math.max(s,this.atten(q));this.sir.gain.setTargetAtTime(s*.12*(G.state==='play'?1:0),t,.1);
    if(this.ws){this.ws[0].gain.setTargetAtTime((this.wv||0)*(G.state==='play'?.22:0)*this.atten(W.carwash||{x:0,z:0}),t,.2);this.wv=0}const p=G.focus;if(p){const w=clamp(1-(terrH(p.x,p.z)-.5)/6);this.sea.gain.setTargetAtTime((.02+w*.09)*(G.state==='title'?1.2:1),t,.5)}}
};
/* ================= radio: everything synthesised; public-domain hymns + original honky-tonk ================= */
const pick2=(R,a)=>a[R()*a.length|0];
const RADIO={on:false,st:0,buf:{},
  ks(m){if(this.buf[m])return this.buf[m];const C=AUDIO.ctx,sr=C.sampleRate,N=Math.round(sr/mtof(m)),L=sr*1.8|0,b=C.createBuffer(1,L,sr),d=b.getChannelData(0),r=new Float32Array(N);for(let i=0;i<N;i++)r[i]=Math.random()*2-1;for(let k=0;k<2;k++)for(let i=0;i<N;i++)r[i]=(r[i]+r[(i+1)%N])/2;const dm=m<50?.997:.9955;for(let i=0,p=0;i<L;i++){const q=(p+1)%N;d[i]=r[p]*.9;r[p]=(r[p]*.52+r[q]*.48)*dm;p=q}return this.buf[m]=b},
  pluck(m,t,v,out){const C=AUDIO.ctx,s=C.createBufferSource(),g=C.createGain();if(!out&&!this.bus)return;s.buffer=this.ks(m);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+1.7);s.connect(g);g.connect(out||this.bus);s.start(t);s.stop(t+1.75);if(!out)this.live.push(s)},
  osc(type,f,t,d,v,o={}){const C=AUDIO.ctx,s=C.createOscillator(),g=C.createGain();s.type=type;s.frequency.setValueAtTime(o.from?mtof(o.from):f,t);if(o.from)s.frequency.exponentialRampToValueAtTime(f,t+.13);if(o.vib){const l=C.createOscillator(),lg=C.createGain();l.frequency.value=5.6;lg.gain.value=f*o.vib;l.connect(lg);lg.connect(s.frequency);l.start(t+.1);l.stop(t+d+.12)}g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(o.att||.04));g.gain.setValueAtTime(v,t+Math.max(o.att||.05,d-.08));g.gain.linearRampToValueAtTime(.0001,t+Math.max(d,(o.att||.05)+.02));if(o.lp){const F=C.createBiquadFilter();F.type='lowpass';F.frequency.value=o.lp;s.connect(F);F.connect(g)}else s.connect(g);g.connect(this.bus);s.start(t);s.stop(t+d+.05);this.live.push(s)},
  drum(k,t,v){const C=AUDIO.ctx,g=C.createGain();g.connect(this.bus);if(k==='k'){const o=C.createOscillator();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g);o.start(t);o.stop(t+.22);return}const s=C.createBufferSource(),F=C.createBiquadFilter();s.buffer=AUDIO.noise;F.type=k==='s'?'bandpass':'highpass';F.frequency.value=k==='s'?1900:7500;F.Q.value=.7;const d=k==='s'?.13:k==='t'?.09:.04;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(F);F.connect(g);s.start(t,Math.random());s.stop(t+d+.02)},
  STN:[
    {n:'WHOG 98.6 "The Hawg"',g:'Country',c:'#ffb52e',songs:['c0','c5','c2','c6','c1','c7','c3','c8','c9','c10','c11','c12','c13','c14'],dj:["You're listenin' to W-H-O-G, the Hawg! If it ain't about a truck, we ain't playin' it.","Traffic report: there's a truck. Back to the music.","This hour's brought to you by Big Bass Car Wash. Wash your bass, y'all.","Weather today: hot. Tomorrow: go to church and pray about it.","Langham Construction. We go whole hog. And we ain't takin' questions about the basement.","Lost dog on Cadillac Avenue. Answers to Jessie, or to bacon.","That song goes out to my ex wife, my other ex wife, and her lawyer, my wife."]},
    {n:'WJSS 77.7 "The Rapture"',g:'Gospel',c:'#9fd8ff',songs:['amazing','saints','g1','river','swinglow','g2','nearer','riverside','friend','g3'],dj:["This is Brother Dewayne on the Rapture. If you're speedin', Jesus is ridin' shotgun, and he ain't buckled.","Believers Baptist has a fish fry Saturday. Forgiveness is free. Hush puppies is a dollar.","Somebody stole the collection plate again. The Lord knows, and so does Sheriff Buford.","Repent now, and save fifteen percent on bait at participatin' locations."]},
    {n:"Pickin' & Grinnin' 104",g:'Old-Time Country',c:'#a6e02a',songs:['joe','susanna','valley','o1','creek','clem','camp','o2','range','aura','dval','o3','c1'],dj:["That there was recorded on a real porch by a real cousin.","No electric instruments. No electric nothin'. The storm took the power Tuesday."]},
    {n:'WTRK 101.9 "The Tailpipe"',g:'Truck Country',c:'#ff6a3a',songs:['r1','c4','r2','r3','z1','r4','r5','z2','r6'],dj:["The Tailpipe! If it's too loud, you're in a sedan.","That one's got forty two mentions of a tailgate. We counted. That's the job.","Send us a picture of your truck. Don't send us a picture of nothin' else, Randy.","Coming up: nine songs in a row about dirt. Different dirt."]},
    {n:'RADIO FAMIGLIA 88.2',g:'Country (Imported)',c:'#ff4d63',if:()=>G.flags.mafia&&!(Q.over()&&!SIDE.ok('mafia')),songs:['m1','m2','m3','m4','m5'],dj:["Buonasera. Is Matteo. I have purchased this station. Also the building. Also the man.","This is a song about a truck. In Napoli we have also trucks, but they are sad.","Andrea says no more country music. Andrea is not here.","The Capo requests this one. The Capo requests this one every time."]}],
  SONG:{
    c0:{t:'My Truck Left Me For Another Truck',by:'Wade Tuggle',k:55,bpm:128,ch:[0,0,5,5,0,0,7,7,0,0,5,5,0,7,0,0],sty:'honky',seed:3},
    c1:{t:'Cold Beer, Warm Bait',by:'The Porch Possums',k:57,bpm:148,ch:[0,5,0,7,0,5,7,0],sty:'grass',seed:12},
    c2:{t:'She Got the Trailer (I Got the Hitch)',by:'Lurlene Dupree',k:52,bpm:82,ch:[0,9,5,7,0,9,5,7,5,7,0,9,5,7,0,0],sty:'ballad',seed:21,min9:1},
    c3:{t:'Tailgate Communion',by:'Hoyt & Boyd',k:50,bpm:112,ch:[0,0,5,0,7,5,0,7],sty:'honky',seed:34},
    c4:{t:'Whole Lotta Dirt Road Left In Me',by:'Cletus Vandersloot',k:52,bpm:138,ch:[0,10,5,0,0,10,5,5],sty:'rock',seed:45},
    c5:{t:'Bless Your Heart (And Other Threats)',by:'Lurlene Dupree',k:50,bpm:96,ch:[0,0,5,5,0,0,7,7,0,0,5,5,0,7,0,7],sty:'waltz',m3:1,seed:51,up:1},
    c6:{t:'I Fought The Lawn (And The Lawn Won)',by:'Cletus Vandersloot',k:53,bpm:196,ch:[0,0,0,0,5,5,0,0,7,5,0,7],sty:'train',seed:62,up:1},
    c7:{t:'Two Exes In Texas, One In The Yard',by:'Wade Tuggle',k:55,bpm:132,ch:[0,9,2,7,0,9,2,7,5,5,0,9,2,7,0,0],sty:'swing',seed:77},
    c8:{t:'Dog\'s The Only One That Called Me Back',by:'Dusty Pruitt',k:48,bpm:74,ch:[0,7,9,5,0,7,5,5,9,5,0,7,0,7,5,0],sty:'ballad',seed:83,min9:1,up:1},
    c9:{t:'My Other Truck\'s Also Broke',by:'Hoyt & Boyd',k:57,bpm:120,ch:[0,0,5,5,0,0,7,7,5,5,0,0,5,7,0,0],sty:'honky',seed:94,up:1},
    c10:{t:'Ninety Proof And Ninety Days',by:'Dusty Pruitt',k:52,bpm:178,ch:[0,0,0,0,5,5,0,0,0,0,7,7,5,5,0,7],sty:'train',seed:105},
    c11:{t:'The Bridge Is Out (And So Is She)',by:'Lurlene Dupree',k:53,bpm:104,ch:[0,5,0,7,0,5,7,0,5,0,2,7,0,5,7,0],sty:'waltz',m3:1,seed:116},
    c12:{t:'Cousins By Marriage, Neighbors By Law',by:'The Porch Possums',k:52,bpm:140,ch:[0,0,9,9,2,2,7,7,0,0,9,9,2,7,0,0],sty:'swing',seed:128},
    c13:{t:'Mama Tried, Daddy Lied, Dog Died',by:'Wade Tuggle',k:50,bpm:184,ch:[0,0,5,0,0,0,7,7,0,0,5,0,0,7,0,0],sty:'train',seed:139,up:1},
    c14:{t:'Slow Dance At The Boat Ramp',by:'Sherry Lynn Tubbs',k:55,bpm:88,ch:[0,9,5,7,0,9,5,7,5,7,4,9,5,7,0,0],sty:'waltz',m3:1,seed:141,min9:1},
    r1:{t:'Lifted (By Truck, Not By God)',by:'Bubba Ray Diesel',k:52,bpm:126,ch:[0,0,0,0,5,5,0,0,7,5,0,7],sty:'boogie',seed:205},
    r2:{t:'Diesel In My Bloodstream (Call A Doctor)',by:'Bubba Ray Diesel',k:50,bpm:144,ch:[0,0,10,10,5,5,0,0],sty:'rock',seed:216},
    r3:{t:'Mud On The Ceilin\'',by:'Cletus Vandersloot',k:55,bpm:134,ch:[0,0,0,0,5,5,0,0,7,7,5,5,0,0,7,7],sty:'boogie',seed:227},
    r4:{t:'Tailgate Down, Windows Up, Hazards On',by:'Colt Remington Winchester',k:52,bpm:152,ch:[0,5,10,5,0,5,10,5,3,3,5,5,0,10,5,5],sty:'rock',seed:238},
    r5:{t:'Rollin\' Coal To The Funeral',by:'Bubba Ray Diesel',k:48,bpm:118,ch:[0,0,0,0,5,5,0,0,7,5,0,0],sty:'boogie',min:1,seed:249},
    r6:{t:'Quarter Mile From The Divorce',by:'Sherry Lynn Tubbs',k:53,bpm:160,ch:[0,0,9,9,5,5,7,7],sty:'rock',min9:1,seed:251},
    z1:{t:'Gumbo Don\'t Text Back',by:'Boudreaux & The Crawdaddies',k:55,bpm:172,ch:[0,0,0,7,7,7,7,0,0,0,5,5,0,7,0,0],sty:'zyde',seed:302},
    z2:{t:'Laissez Les Bon Trucks Rouler',by:'Boudreaux & The Crawdaddies',k:57,bpm:184,ch:[0,0,7,7,0,0,7,0,5,5,0,0,7,7,0,0],sty:'zyde',seed:313,up:1},
    g1:{t:'Jesus Took The Wheel (And The Catalytic Converter)',by:'Rev. Otis Mudd & the Tambourines',k:52,bpm:172,sty:'gospelup',ch:[0,0,5,5,0,0,7,7,0,0,5,5,0,7,0,0],seed:401,up:1},
    g2:{t:'He\'s Got My Whole Truck In His Hands',by:'Sister Opal Crump',k:55,bpm:160,sty:'gospelup',ch:[0,0,0,0,7,7,7,7,0,0,0,0,7,7,0,0],seed:412,up:1},
    g3:{t:'Baptized In The Bay (Mind The Sharks)',by:'Believers Baptist Choir',k:53,bpm:90,sty:'gospel',ch:[0,5,0,7,0,5,7,0,5,0,2,7,0,5,7,0],seed:423},
    o1:{t:'Possum In The Pulpit',by:'The Porch Possums',k:55,bpm:210,ch:[0,0,5,5,0,0,7,7,0,0,5,5,0,7,0,0],sty:'grass',seed:501},
    o2:{t:'Granny\'s Got A Ham Radio And A Ham',by:'The Porch Possums',k:52,bpm:192,ch:[0,10,0,0,0,10,7,0,5,5,0,0,10,10,7,0],sty:'grass',seed:512},
    o3:{t:'Lonesome As A Left Boot',by:'Pappy Crumb',k:50,bpm:92,ch:[0,0,5,0,0,0,7,7,0,0,5,0,0,7,0,0],sty:'waltz',m3:1,seed:523},
    susanna:{t:'Oh! Susanna',by:'Trad. (banjo, knee, etc.)',k:55,bpm:188,sty:'grass',pre:1,ch:[0,0,0,7,0,0,7,0,5,5,0,7,0,0,7,0],mel:[[0,.5],[2,.5],[4,1],[7,1],[7,1.5],[9,.5],[7,1],[4,1],[0,1.5],[2,.5],[4,1],[4,1],[2,1],[0,1],[2,3],[0,.5],[2,.5],[4,1],[7,1],[7,1.5],[9,.5],[7,1],[4,1],[0,1.5],[2,.5],[4,1],[4,1],[2,1],[2,1],[0,4],[5,2],[5,2],[9,1],[9,2],[9,1],[7,1],[7,1],[4,1],[0,1],[2,3],[0,.5],[2,.5],[4,1],[7,1],[7,1.5],[9,.5],[7,1],[4,1],[0,1.5],[2,.5],[4,1],[4,1],[2,1],[2,1],[0,3]]},
    camp:{t:'Camptown Races',by:'Trad.',k:57,bpm:204,sty:'grass',pre:0,ch:[0,0,7,7,0,0,7,0,0,0,5,0,0,0,7,0],mel:[[7,1],[7,1],[4,1],[7,1],[9,1],[7,1],[4,2],[4,1],[2,3],[4,1],[2,3],[7,1],[7,1],[4,1],[7,1],[9,1],[7,1],[4,2],[2,1.5],[4,.5],[2,2],[0,4],[0,1.5],[0,.5],[4,1],[7,1],[12,4],[9,1.5],[9,.5],[12,1],[9,1],[7,4],[7,1],[7,1],[4,1],[7,1],[9,1],[7,1],[4,2],[2,1.5],[4,.5],[2,2],[0,4]]},
    clem:{t:'Clementine',by:'Trad. (nine verses, we play all of \'em)',k:55,bpm:126,sty:'waltz',m3:1,pre:1,ch:[0,0,0,7,7,0,7,0],mel:[[0,.5],[0,.5],[0,1],[-5,1],[4,.5],[4,.5],[4,1],[0,1],[0,.5],[4,.5],[7,1.5],[7,.5],[5,.5],[4,.5],[2,2],[2,.5],[4,.5],[5,1],[5,1],[4,.5],[2,.5],[4,1],[0,1],[0,.5],[4,.5],[2,1.5],[-5,.5],[-1,.5],[2,.5],[0,2]]},
    range:{t:'Home On The Range',by:'Trad.',k:53,bpm:112,sty:'waltz',m3:1,pre:1,ch:[0,0,5,5,0,2,7,7,0,0,5,5,0,7,0,0],mel:[[-5,1],[-5,1],[0,1],[2,1],[4,2],[0,.5],[-1,.5],[-3,1],[5,1],[5,1],[5,2],[5,.5],[5,.5],[4,1.5],[2,.5],[0,1],[0,1],[-1,1],[0,1],[2,5],[-5,1],[-5,1],[0,1],[2,1],[4,2],[0,.5],[-1,.5],[-3,1],[5,1],[5,1],[5,2],[5,.5],[5,.5],[4,1.5],[2,.5],[0,1],[-1,1],[0,1],[2,1],[0,5]]},
    aura:{t:'Aura Lee',by:'Trad.',k:52,bpm:92,sty:'ballad',pre:0,ch:[0,2,7,0,0,2,7,0,0,0,5,0,0,2,7,0],mel:[[-5,1],[0,1],[-1,1],[0,1],[2,1],[-3,1],[2,2],[0,1],[-1,1],[-3,1],[-1,1],[0,4],[-5,1],[0,1],[-1,1],[0,1],[2,1],[-3,1],[2,2],[0,1],[-1,1],[-3,1],[-1,1],[0,4],[4,1],[4,1],[4,2],[4,1],[4,1],[4,2],[4,1],[2,1],[0,1],[2,1],[4,4],[4,1],[4,1],[5,1],[4,1],[2,1],[-3,1],[2,2],[0,1],[-1,1],[4,1],[2,1],[0,4]]},
    dval:{t:'Down In The Valley',by:'Trad.',k:52,bpm:118,sty:'waltz',m3:1,pre:0,ch:[0,0,0,0,7,7,7,7,7,7,0,0],mel:[[-5,1],[0,1],[2,1],[4,3],[0,3],[4,1],[2,1],[0,1],[2,6],[-5,1],[-1,1],[2,1],[5,3],[2,3],[5,1],[4,1],[2,1],[0,6]]},
    swinglow:{t:'Swing Low, Sweet Chariot',by:'The Bayou La Batre Jubilee',k:53,bpm:92,sty:'gospel',pre:0,ch:[0,5,0,7,0,5,7,0],mel:[[4,1],[0,2],[4,1],[0,.5],[0,.5],[-3,1],[-5,2],[0,.5],[0,.5],[0,1],[0,.5],[4,.5],[7,1],[7,4],[9,1],[7,2],[4,1],[0,.5],[0,.5],[-3,1],[-5,2],[0,.5],[0,.5],[0,.5],[0,.5],[4,1],[2,1],[0,4]]},
    nearer:{t:'Nearer, My God, To Thee',by:'Sister Opal Crump',k:52,bpm:86,sty:'gospel',pre:0,ch:[0,5,0,7,0,5,7,0,0,0,0,7,0,5,7,0],mel:[[4,2],[2,1],[0,1],[0,1],[-3,1],[-3,2],[-5,2],[0,1],[4,1],[2,4],[4,2],[2,1],[0,1],[0,1],[-3,1],[-3,2],[-5,1],[0,1],[-1,1],[2,1],[0,4],[7,2],[9,1],[7,1],[7,1],[4,1],[7,2],[7,2],[9,1],[7,1],[7,1],[4,1],[2,2],[4,2],[2,1],[0,1],[0,1],[-3,1],[-3,2],[-5,1],[0,1],[-1,1],[2,1],[0,4]]},
    friend:{t:'What A Friend We Have In Jesus',by:'Believers Baptist Choir',k:53,bpm:82,sty:'gospel',pre:0,ch:[0,5,0,7,0,5,7,0],mel:[[7,1.5],[7,.5],[9,.5],[7,.5],[4,.5],[0,.5],[0,2],[-3,2],[-5,1.5],[0,.5],[4,.5],[0,.5],[7,.5],[4,.5],[2,4],[7,1.5],[7,.5],[9,.5],[7,.5],[4,.5],[0,.5],[0,2],[-3,2],[-5,1],[0,1],[4,1],[2,1],[0,4]]},
    m1:{t:'Tarantella del Pickup',by:'I Fratelli Tailgate',k:57,bpm:300,sty:'mando',m3:1,min:1,pre:0,ch:[0,5,5,0,0,7,7,0],mel:[[7,.5],[7,.5],[7,.5],[8,1],[7,.5],[7,1],[5,.5],[5,1.5],[5,.5],[5,.5],[5,.5],[7,1],[5,.5],[5,1],[3,.5],[3,1.5],[3,.5],[3,.5],[3,.5],[5,1],[3,.5],[3,1],[2,.5],[2,1.5],[2,.5],[0,.5],[-1,.5],[2,1],[-1,.5],[0,3]]},
    m2:{t:'Il Mio Camion Mi Ha Lasciato',by:'Carmine & The Dually',k:52,bpm:96,sty:'mando',m3:1,min:1,ch:[0,0,5,5,0,0,7,7,5,5,0,0,7,7,0,0],seed:603},
    m3:{t:'Red River Valley (Napoli Version)',by:'Matteo M., vocals & regret',k:55,bpm:116,sty:'mando',pre:2,ch:[0,0,0,0,0,0,7,7,0,0,5,5,7,7,0,0],mel:[[-5,1],[0,1],[4,2],[4,1],[4,1],[2,1],[4,1],[2,1],[0,7],[-5,1],[0,1],[4,2],[0,1],[4,1],[7,1],[5,1],[4,1],[2,7],[7,1],[5,1],[4,2],[4,1],[2,1],[0,1],[2,1],[4,1],[7,1],[5,6],[-3,1],[-3,1],[-5,2],[-1,1],[0,1],[2,1],[4,1],[2,1],[0,7]]},
    m4:{t:'Ti Amo, Corn Dog',by:'Matteo M.',k:55,bpm:138,sty:'mando',ch:[0,9,2,7,0,9,2,7,5,7,0,9,2,7,0,0],min9:1,seed:614,up:1},
    m5:{t:'Cowboy di Sorrento',by:'Carmine & The Dually',k:50,bpm:82,sty:'mando',min:1,ch:[0,5,7,0,0,5,7,0,5,0,7,0,5,0,7,0],seed:625},
    amazing:{t:'Amazing Grace',by:'Believers Baptist Choir',k:55,bpm:84,m3:1,sty:'gospel',pre:1,ch:[0,0,5,0,0,0,7,7,0,0,5,0,0,7,0,0],mel:[[-5,1],[0,2],[4,.5],[0,.5],[4,2],[2,1],[0,2],[-3,1],[-5,2],[-5,1],[0,2],[4,.5],[0,.5],[4,2],[2,1],[7,5],[4,1],[7,2],[4,.5],[0,.5],[4,2],[2,1],[0,2],[-3,1],[-5,2],[-5,1],[0,2],[4,.5],[0,.5],[4,2],[2,1],[0,5]]},
    saints:{t:'When the Saints Go Marching In',by:'Rev. Otis Mudd & the Tambourines',k:53,bpm:176,sty:'gospelup',pre:3,ch:[0,0,0,0,0,0,7,7,0,0,5,5,0,7,0,0],mel:[[0,1],[4,1],[5,1],[7,5],[0,1],[4,1],[5,1],[7,5],[0,1],[4,1],[5,1],[7,2],[4,2],[0,2],[4,2],[2,5],[4,1],[4,1],[2,1],[0,3],[0,1],[4,2],[7,2],[7,1],[5,4],[4,1],[5,1],[7,2],[4,2],[0,2],[2,2],[0,5]]},
    river:{t:'Shall We Gather at the River',by:'Sister Opal Crump',k:50,bpm:104,sty:'gospel',pre:0,ch:[0,0,7,0,0,0,7,0,5,0,7,0,5,0,7,0],mel:[[4,1.5],[4,.5],[4,1],[4,.5],[5,.5],[7,1.5],[5,.5],[5,2],[2,1.5],[2,.5],[2,1],[2,.5],[4,.5],[5,1.5],[4,.5],[4,2],[4,1.5],[4,.5],[4,1],[4,.5],[5,.5],[7,1.5],[5,.5],[5,2],[2,1],[5,1],[4,1],[2,1],[0,4],[5,1.5],[5,.5],[9,1],[5,1],[4,1.5],[5,.5],[7,2],[2,1.5],[2,.5],[4,1],[2,1],[4,1.5],[5,.5],[7,2],[5,1.5],[5,.5],[9,1],[5,1],[4,1.5],[4,.5],[7,1],[4,1],[2,1],[5,1],[4,1],[2,1],[0,4]]},
    riverside:{t:'Down By the Riverside',by:'The Bayou La Batre Jubilee',k:53,bpm:168,sty:'gospelup',pre:2,ch:[0,0,0,0,7,7,0,0,0,0,0,0,7,7,0,0],mel:[[-5,1],[-3,1],[0,2],[0,2],[-5,1],[-3,1],[0,2],[0,1],[0,1],[4,1],[4,1],[4,1],[2,1],[0,2],[-1,1],[-3,1],[2,2],[2,2],[2,1],[0,1],[-3,2],[0,2],[0,1],[0,1],[0,2],[-5,1],[-3,1],[0,2],[0,2],[-5,1],[-3,1],[0,2],[0,2],[4,1],[4,1],[4,1],[2,1],[0,2],[0,2],[2,2],[2,1],[2,1],[0,1],[-1,1],[-3,1],[-1,1],[0,2]]},
    joe:{t:'Old Joe Clark',by:'Trad. (porch take)',k:57,bpm:190,sty:'grass',pre:0,ch:[0,0,0,10,0,0,10,0,0,0,0,10,0,0,10,0],mel:[[7,1],[9,.5],[10,.5],[9,1],[7,1],[7,.5],[5,.5],[4,1],[4,2],[7,1],[9,.5],[10,.5],[9,1],[7,1],[5,4],[7,1],[9,.5],[10,.5],[9,1],[7,1],[7,.5],[5,.5],[4,1],[4,1],[0,1],[4,1],[5,1],[4,1],[2,1],[0,4],[0,1],[0,.5],[2,.5],[4,1],[0,1],[0,1],[-2,3],[0,1],[0,.5],[2,.5],[4,1],[4,1],[5,4],[7,1],[7,1],[5,1],[4,1],[2,1],[0,1],[-2,1],[2,1],[0,1],[0,3]]},
    valley:{t:'Red River Valley',by:'Trad.',k:55,bpm:122,sty:'honky',pre:2,ch:[0,0,0,0,0,0,7,7,0,0,5,5,7,7,0,0],mel:[[-5,1],[0,1],[4,2],[4,1],[4,1],[2,1],[4,1],[2,1],[0,7],[-5,1],[0,1],[4,2],[0,1],[4,1],[7,1],[5,1],[4,1],[2,7],[7,1],[5,1],[4,2],[4,1],[2,1],[0,1],[2,1],[4,1],[7,1],[5,6],[-3,1],[-3,1],[-5,2],[-1,1],[0,1],[2,1],[4,1],[2,1],[0,7]]},
    creek:{t:'Cripple Creek',by:'Trad.',k:57,bpm:200,sty:'grass',pre:0,ch:[0,5,0,7,0,5,7,0],mel:[[12,1],[12,.5],[9,.5],[12,1],[7,1],[9,1],[9,.5],[7,.5],[9,2],[7,.5],[9,.5],[7,.5],[4,.5],[0,1],[2,1],[4,.5],[2,.5],[0,1],[-1,2],[12,1],[12,.5],[9,.5],[12,1],[7,1],[9,1],[9,.5],[7,.5],[9,2],[4,.5],[2,.5],[0,.5],[2,.5],[4,1],[2,1],[0,4]]}
  },
  start(st){if(!AUDIO.ctx)return;this.stop();this.on=true;if(st!==undefined)this.st=st;if(!this.STN[this.st]||this.STN[this.st].if&&!this.STN[this.st].if())this.st=0;const C=AUDIO.ctx;this.bus=C.createGain();this.bus.gain.value=.55;const F=C.createBiquadFilter();F.type='highpass';F.frequency.value=90;const F2=C.createBiquadFilter();F2.type='lowpass';F2.frequency.value=6200;this.bus.connect(F);F.connect(F2);F2.connect(AUDIO.mus);this.live=[];this.i=Math.floor(Math.random()*9);this.first=1;this.next()},
  stop(){this.on=false;clearTimeout(this.tm);(this.live||[]).forEach(s=>{try{s.stop()}catch(e){}});this.live=[];this._mel=null;if(this.bus){this.bus.disconnect();this.bus=null}},
  cycle(d=1){const n=this.STN.length+1;let c=((this.on?this.st:n-1)+d+n)%n;while(c<n-1&&this.STN[c].if&&!this.STN[c].if())c=(c+d+n)%n;if(c===n-1){this.stop();UI.radio(null);return}this.start(c)},
  next(){if(!this.on)return;const S=this.STN[this.st],s=this.song=this.SONG[S.songs[this.i++%S.songs.length]];UI.radio(S,s);if(!this.first&&Math.random()<.5&&!UI.dlgOpen&&G.state==='play')UI.note('<span style="color:'+S.c+'">📻 '+esc(S.n.split(' ')[0])+':</span> '+esc(pick(S.dj)),6500);this.first=0;this.arr(s);this.bar=0;this._mel=null;this.t=AUDIO.ctx.currentTime+.3;this.sched()},
  arr(s){if(s.mel){s._m=s.mel;return}if(s._m)return;const R=RNG(s.seed),P=s.min?[0,3,5,7,8,12,15,17]:s.sty==='boogie'?[0,3,4,7,10,12,15,16]:[0,2,4,7,9,12,14,16],m=[],phr=[];let i=3;for(let b=0;b<s.ch.length;b++){if(b%4>=2&&b>=4&&R()<.7&&phr[b-4]){phr[b]=phr[b-4];m.push(...phr[b]);continue}let q=s.m3?3:4,l=[];while(q>0){const d=Math.min(q,pick2(R,s.sty==='ballad'||s.sty==='gospel'?[2,1,1,1.5]:s.m3?[1,1,2,.5,.5]:s.sty==='zyde'||s.sty==='grass'?[.5,.5,.5,1,1]:s.sty==='swing'?[1,1.5,.5,.5,2]:[1,1,.5,.5,2]));i=clamp(i+Math.round((R()-.5)*4),0,7);l.push([R()<.16?null:P[i],d]);q-=d}phr[b]=l;m.push(...l)}s._m=m},
  sched(){
    if(!this.on)return;const s=this.song,bt=60/s.bpm,B=s.m3?3:4,per=s.ch.length,loops=s.sty==='ballad'||s.sty==='gospel'?2:3,now=()=>AUDIO.ctx.currentTime;
    if(this.bar===0&&!this._mel){const t=this.t;this._mel=[];for(let L=0;L<loops;L++){const q=t+L*per*B*bt;let beat=0;for(const[n,d]of s._m){if(n!==null)this._mel.push([q+beat*bt,n,d*bt,L]);beat+=d}}this.t+=(s.pre||0)*bt}
    while(this.t<now()+2.4&&this.on){
      const k=s.k+(s.up&&this.bar>=per*(loops-1)?2:0),c=s.ch[this.bar%per],t=this.t,o=c-(c>6?12:0),tri=s.min9&&(c===9||c===4)||s.min&&(c===0||c===5)?[0,3,7]:[0,4,7],Y=s.sty,r=k-12+o,go=s.sty==='gospel',gu=s.sty==='gospelup';
      if(go||gu){tri.concat([12]).forEach(n=>{this.osc('sine',mtof(k+o+n),t,B*bt,.055,{att:.09});this.osc('triangle',mtof(k+12+o+n),t,B*bt,.02,{att:.1,vib:.004})});this.osc('triangle',mtof(r-12),t,B*bt,.13)}
      const own={waltz:1,swing:1,train:1,boogie:1,zyde:1,mando:1}[Y];
      if(own)for(let b=0;b<B;b++){const q=t+b*bt,st=(d,v)=>tri.forEach((n,i)=>this.pluck(k+o+n,q+d+i*.012,v));
        if(Y==='waltz'){if(!b){this.pluck(r+(this.bar%2?-5:0),q,.75);this.drum('k',q,.3)}else{st(0,.26);this.drum('h',q,.08);if(b===1)this.drum('s',q,.08)}}
        else if(Y==='swing'){this.pluck(r+[0,4,7,9][b],q,.7);if(b%2){st(0,.27);this.drum('s',q,.14)}else this.drum('k',q,.3);this.drum('h',q,.06);this.drum('h',q+bt*.67,.05)}
        else if(Y==='train'){this.pluck(r+(b%2?-5:0),q,.72);st(bt/2,.24);this.drum('k',q,.38);[0,.25,.5,.75].forEach(f=>this.drum('s',q+f*bt,f===.5?.17:.05))}
        else if(Y==='boogie'){const R=[0,7,9,7,10,9,7,4],a=q,z=q+bt*.62;[[a,b*2],[z,b*2+1]].forEach(([u,i])=>{const N=mtof(r+R[i%8]);this.osc('sawtooth',N,u,bt*.34,.085,{lp:1100});this.osc('square',N/2,u,bt*.3,.04,{lp:500})});if(b%2)this.drum('s',q,.24);else this.drum('k',q,.5);this.drum('h',q,.07);this.drum('h',z,.06)}
        else if(Y==='zyde'){this.pluck(r+(b%2?-5:0),q,.7);this.drum('k',q,.34);if(b%2)this.drum('s',q,.15);tri.forEach(n=>{this.osc('sawtooth',mtof(k+12+o+n),q+bt/2,bt*.32,.022,{lp:2800,att:.015});this.osc('square',mtof(k+o+n),q+bt/2,bt*.3,.014,{lp:2200,att:.015})});[0,.25,.5,.75].forEach(f=>this.drum('t',q+f*bt,f===.5?.1:.045))}
        else{if(!b)this.pluck(r,q,.75);else{st(0,.24);if(!s.m3&&b===2)this.pluck(r-5,q,.5)}this.drum('t',q,b?.05:.09)}}
      for(let b=0;b<(go||own?0:B);b++){const q=t+b*bt;
        if(b%2===0){if(gu)this.osc('triangle',mtof(r+(b?7:0)-12),q,bt*.8,.2);else this.pluck(r+(b?-5:0),q,.75)}
        else{if(!gu)tri.forEach((n,i)=>this.pluck(k+o+n,q+i*.011,.27));if(s.sty==='honky'||s.sty==='rock')this.drum('s',q,.2);if(gu){this.drum('s',q,.24);this.drum('t',q,.2)}}
        if(s.sty==='honky'||s.sty==='rock'){if(b%2===0)this.drum('k',q,.5);this.drum('h',q,.07);this.drum('h',q+bt/2,.05)}
        if(s.sty==='rock'){this.osc('sawtooth',mtof(r),q,bt*.45,.07,{lp:900});this.osc('sawtooth',mtof(r+7),q,bt*.45,.05,{lp:900})}
        if(s.sty==='ballad'){if(b===0)this.drum('k',q,.35);if(b===2)this.drum('s',q,.12);tri.forEach((n,i)=>this.pluck(k+o+n,q+i*bt/3,.16))}
        if(gu)this.drum('k',q,.25);
        if(s.sty==='grass')[0,.25,.5,.75].forEach((f,i)=>this.pluck(k+12+o+[0,7,12,4,7,0,12,7][(b*4+i)%8],q+f*bt,.15))}
      const lo=this.bar===0?0:t-.02,hi=t+B*bt-.02;
      this._mel.filter(m=>m[0]>=lo&&m[0]<hi).forEach(([q,n,d,l])=>{if(q<now())return;const N=s.k+(s.up&&l===loops-1?2:0)+12+n;
        if(go){this.osc('triangle',mtof(N),q,d,.16,{att:.07,vib:.008});this.osc('sawtooth',mtof(N-12),q,d,.028,{att:.1,vib:.006,lp:1200});if(l)this.osc('triangle',mtof(N+4),q,d,.06,{att:.1,vib:.008})}
        else if(Y==='mando'){const st=60/Math.max(540,s.bpm*2.4),m=Math.max(1,Math.min(26,Math.round(d*.92/st)));for(let i=0;i<m;i++)this.pluck(N+(l===1?12:0),q+i*st,(i?.24:.55)*(m>1?1:1.1));if(l===2)this.osc('triangle',mtof(N),q,d*.95,.06,{vib:.012,att:.08})}
        else if(Y==='waltz'){if(l===1)this.osc('triangle',mtof(N),q,d,.15,{from:N-2,vib:.009});else this.osc('sawtooth',mtof(N),q,d,.06,{lp:2300,vib:.01,att:.07})}
        else if(Y==='swing'){if(l===1)this.osc('square',mtof(N),q,d*.92,.045,{lp:1500,vib:.007,att:.03});else{this.osc('triangle',mtof(N),q,d,.15,{from:N-1,vib:.008});this.osc('triangle',mtof(N-3),q,d,.05,{from:N-4,vib:.008})}}
        else if(Y==='train'){if(l===1)this.osc('triangle',mtof(N),q,d,.16,{from:N-2,vib:.008});else{this.pluck(N-12,q,.95);if(d>1)this.pluck(N-12,q+bt/2,.4)}}
        else if(Y==='boogie'){this.osc('sawtooth',mtof(N),q,d*.85,.07,{lp:2600,vib:.01,from:d>=1?N-1:0});if(l===2)this.osc('square',mtof(N+7),q,d*.8,.025,{lp:2000})}
        else if(Y==='zyde'){this.osc('sawtooth',mtof(N),q,d*.92,.05,{lp:3200,att:.02});this.osc('square',mtof(N)*1.005,q,d*.92,.03,{lp:2600,att:.02});if(l===1)this.osc('sawtooth',mtof(N+12),q,d*.9,.02,{lp:3600,att:.02})}
        else if(gu){this.osc('square',mtof(N),q,d*.9,.06,{lp:1800,vib:.006});this.osc('triangle',mtof(N-12),q,d*.9,.12,{vib:.006})}
        else if(s.sty==='grass'){this.pluck(N,q,.62);if(l===1)this.osc('sawtooth',mtof(N),q,d*.95,.05,{lp:2600,vib:.007,att:.05})}
        else if(s.sty==='rock')this.osc('sawtooth',mtof(N),q,d*.9,.08,{lp:2200,vib:.008});
        else if(l===1)this.osc('sawtooth',mtof(N),q,d,.055,{lp:2400,vib:.009,att:.07});else this.osc('triangle',mtof(N),q,d,.16,{from:N-2,vib:.007})});
      this.t+=B*bt;this.bar++;
      if(this.bar>=per*loops){this.tm=setTimeout(()=>{this.live=[];this.next()},Math.max(0,this.t-now()+.8)*1000);return}
    }
    if(this.live.length>900)this.live.splice(0,500);this.tm=setTimeout(()=>this.sched(),700)}
};
/* ================= particle effects ================= */
const FX={N:1400,i:0,
  init(){const n=this.N,g=new THREE.BufferGeometry();this.p=new Float32Array(n*3);this.c=new Float32Array(n*4);this.s=new Float32Array(n);this.d=Array.from({length:n},()=>({l:0}));this.p.fill(-999);g.setAttribute('position',new THREE.BufferAttribute(this.p,3));g.setAttribute('col',new THREE.BufferAttribute(this.c,4));g.setAttribute('size',new THREE.BufferAttribute(this.s,1));
    this.m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:800}},vertexShader:'attribute vec4 col;attribute float size;varying vec4 c;uniform float h;void main(){c=col;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(420.,size*h/max(.2,-p.z));}',fragmentShader:'varying vec4 c;void main(){vec2 q=gl_PointCoord-.5;float a=smoothstep(.5,.12,length(q));if(a*c.a<.01)discard;gl_FragColor=vec4(c.rgb,a*c.a);\n#include <colorspace_fragment>\n}'});
    this.o=new THREE.Points(g,this.m);this.o.frustumCulled=false;this.o.renderOrder=5;W.scene.add(this.o);
    this.tr=[];const tm=new THREE.LineBasicMaterial({color:0xffe9a0,transparent:true,opacity:.75});for(let i=0;i<30;i++){const q=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3)),tm);q.visible=false;q.frustumCulled=false;W.scene.add(q);this.tr.push(q)}this.ti=0;
    this.fl=new THREE.PointLight(0xffc060,0,14,1.6);W.scene.add(this.fl)},
  put(x,y,z,vx,vy,vz,col,sz,life,g=0,gr=0,a=.8){const k=this.i=(this.i+1)%this.N;tc.set(col);Object.assign(this.d[k],{x,y,z,vx,vy,vz,l:life,L:life,g,gr,sz,a});this.c[k*4]=tc.r;this.c[k*4+1]=tc.g;this.c[k*4+2]=tc.b},
  smoke(x,y,z,c,s=1,a=.4){this.put(x+rand(-.3,.3),y,z+rand(-.3,.3),rand(-.6,.6),rand(.6,1.8),rand(-.6,.6),c,s*.7,rand(.7,1.5),-.3,s*1.4,a)},
  spark(x,y,z,n=5){for(let i=0;i<n;i++)this.put(x,y,z,rand(-5,5),rand(1,6),rand(-5,5),pick(['#ffd27a','#ff9a2a','#fff2c0']),.09,rand(.2,.5),14,0,1)},
  blood(x,y,z,n=9){for(let i=0;i<n;i++)this.put(x,y,z,rand(-2,2),rand(0,3),rand(-2,2),pick(['#8a0f0f','#a81818','#6a0808']),rand(.07,.17),rand(.35,.7),11,0,.95)},
  dust(x,y,z,c='#cdb88a'){for(let i=0;i<4;i++)this.put(x,y,z,rand(-1.4,1.4),rand(.5,2.6),rand(-1.4,1.4),c,.2,rand(.3,.6),5,.6,.7)},
  splash(x,z,s=1){AUDIO.play('splash',{x,z});for(let i=0;i<14*s;i++)this.put(x+rand(-s,s),.1,z+rand(-s,s),rand(-2,2)*s,rand(2,6)*Math.sqrt(s),rand(-2,2)*s,'#e8f8f8',.3*s,rand(.4,.9),12,.6,.7)},
  wake(x,z,k,yaw){for(let i=0;i<2;i++){const s=i?1:-1;this.put(x+rand(-.4,.4),.12,z+rand(-.4,.4),Math.cos(yaw)*s*3*k-Math.sin(yaw)*2,rand(.6,3.2)*k,-Math.sin(yaw)*s*3*k-Math.cos(yaw)*2,'#f2fbfa',.6+k*.7,rand(.7,1.5),5,1.2,.55)}},
  boom(x,y,z,r){for(let i=0;i<46;i++){const a=rand(TAU),e=rand(-.2,1.3),s=rand(2,r*1.6);this.put(x,y,z,Math.cos(a)*Math.cos(e)*s,Math.sin(e)*s+1,Math.sin(a)*Math.cos(e)*s,pick(['#ffdf7a','#ff8c1c','#ff5a14','#ffb03a']),rand(1,2.6),rand(.35,.9),-1,2.5,.95)}for(let i=0;i<26;i++)this.put(x+rand(-1.5,1.5),y+rand(2),z+rand(-1.5,1.5),rand(-2,2),rand(1.5,5),rand(-2,2),pick(['#2a2624','#444','#1a1716']),rand(1.8,3.4),rand(1.4,3.2),-.6,2.4,.6);this.spark(x,y,z,26);this.light(x,y+1,z,60,40)},
  light(x,y,z,i,r){this.fl.position.set(x,y,z);this.fl.intensity=i;this.fl.distance=r},
  muzzle(x,y,z){this.put(x,y,z,0,0,0,'#ffe28a',.55,.05,0,0,1);this.light(x,y,z,9,12)},
  tracer(a,b){const q=this.tr[this.ti=(this.ti+1)%30],p=q.geometry.attributes.position;p.setXYZ(0,a.x,a.y,a.z);p.setXYZ(1,b.x,b.y,b.z);p.needsUpdate=true;q.visible=true;q.life=.05},
  update(dt){const d=this.d;for(let k=0;k<this.N;k++){const q=d[k];if(q.l<=0)continue;q.l-=dt;if(q.l<=0){this.p[k*3+1]=-999;this.c[k*4+3]=0;continue}q.vy-=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vx*=1-dt*1.2;q.vz*=1-dt*1.2;const t=q.l/q.L;this.p[k*3]=q.x;this.p[k*3+1]=q.y;this.p[k*3+2]=q.z;this.s[k]=q.sz+q.gr*(1-t);this.c[k*4+3]=q.a*Math.min(1,t*1.7)}
    const a=this.o.geometry.attributes;a.position.needsUpdate=a.col.needsUpdate=a.size.needsUpdate=true;this.tr.forEach(q=>{if(q.visible&&(q.life-=dt)<0)q.visible=false});this.fl.intensity*=Math.exp(-14*dt)}
};
