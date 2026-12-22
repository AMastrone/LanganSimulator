import sys,json,subprocess,os,wave,numpy as np,time,hashlib,shutil
S,PD,M,LJ=sys.argv[1:5];only=set(sys.argv[5].split(',')) if len(sys.argv)>5 and sys.argv[5] else None
sys.path.insert(0,S);from ph import *
# who:(speaker,pitch,drawl)
V=dict(bigbass=(805,.93,1.12),coleman=(800,1,1.1),porker=(615,.92,1.2),marcus=(435,.94,1.08),jose=(760,1.05,1.0),sheriff=(380,.86,1.22),noel=(855,1.06,1.0),scotty=(600,1,1.02),creed=(735,.96,1.1),ryan=(50,1,1.05),elder=(500,.9,1.3),randy=(655,1.05,1.0),hector=(90,1,1.1),dale=(360,1.02,1.12),bubba=(135,.93,1.06),rusty=(730,1,1.05),terry=(385,1.04,1.02),youm=(715,1,1.05),maisie=(475,1.05,1.08),abuela=(510,.97,.98),diane=(535,1.02,1.0),titi=(495,1,1.25),cac=(785,1.1,.95),keeper=(540,.98,1.25),earlene=(885,1,1.02),lila=(765,.97,1.1),marlene=(620,.97,1.08),youf=(325,1,1.05),clerk=(25,1,1.05),m0=(105,.97,1.05),m1=(700,1,1.05),m2=(350,1.02,1.05),f0=(25,1,1.05),f1=(40,1,1.1),buddy1=(640,1,1.1),buddy2=(740,1,1.1),buddy3=(415,1,1.15),buddy4=(125,.9,1.15),buddy5=(705,1.04,1.05))
P=Ph(PD);J={}
for q in json.load(open(LJ,encoding='utf8')):
    if q['w'] not in V:print('novoice',q['w']);continue
    if only and q['w'] not in only:continue
    J.setdefault(q['w'],[]).append(q)
os.makedirs(S+'/vox/w',exist_ok=True);os.makedirs(S+'/vox/o',exist_ok=True)
ES=[('tʃ','tʃ'),('ɣ','ɡ'),('β','b'),('x','h'),('ʎ','j'),('ɲ','nj'),('ʝ','j'),('r','ɾ'),('θ','s'),('a','ɑː'),('e(?!ɪ)','eɪ'),('o(?!ʊ)','oʊ'),('i(?!ː)','iː'),('u(?!ː)','uː')]
def phon(q):
    p=line(P,q['s'],q['es'])
    if q['es']:
        for a,b in ES:p=re.sub(a,b,p)
    return p
def hid(k):return hashlib.md5(k.encode()).hexdigest()[:12]
def job(w):
    s,p,d=V[w];x=''.join(json.dumps({'text':phon(q),'speaker_id':s,'output_file':f"{S}/vox/w/{hid(q['k'])}.wav"},ensure_ascii=False)+'\n' for q in J[w])
    f=open(f'{S}/vox/{w}.jsonl','wb');f.write(x.encode());f.close()
    return subprocess.Popen([PD+'/piper.exe','-m',M,'-c',S+'/vox/c.json','--json-input','-q','--length_scale',str(round(d*p*(1.36 if w[0] in 'mfy' and w[1:] in('0','1','2','oum','ouf') else 1.24),3)),'--noise_scale','.55','--noise_w','.75','--sentence_silence','0'],stdin=open(f'{S}/vox/{w}.jsonl','rb'),stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
t0=time.time();todo=sorted(J,key=lambda w:-len(J[w]));run=[]
while todo or run:
    while todo and len(run)<2:w=todo.pop(0);run.append((w,job(w)))
    time.sleep(.1)
    for r in run[:]:
        if r[1].poll() is not None:
            e=r[1].stderr.read().decode(errors='replace').strip();run.remove(r)
            if e or r[1].returncode:print(r[0],r[1].returncode,e[-300:])
tot=0;n=0;bad=[]
for w in J:
    p=V[w][1]
    for q in J[w]:
        h=hid(q['k']);r=wave.open(f'{S}/vox/w/{h}.wav');y=np.frombuffer(r.readframes(r.getnframes()),np.int16).astype(float)/32768
        if p!=1:y=np.interp(np.arange(0,len(y)-1,p),np.arange(len(y)),y)
        e=np.convolve(np.abs(y),np.ones(400)/400,'same');i=np.where(e>.012)[0]
        if len(i)<2000:bad.append(q['k']);continue
        y=y[max(0,i[0]-600):i[-1]+1600];a=np.abs(y);rms=np.sqrt((y[a>.02]**2).mean());y=np.tanh(y*(.17/rms)*1.0)
        y=np.concatenate([y,np.zeros(1500)]);o=wave.open(f'{S}/vox/o/{h}.wav','w');o.setnchannels(1);o.setsampwidth(2);o.setframerate(22050);o.writeframes((np.clip(y,-1,1)*32000).astype(np.int16).tobytes());o.close();tot+=len(y)/22050;n+=1
print(n,'clips',round(tot/60,1),'min; took',round(time.time()-t0),'s; bad',bad)
