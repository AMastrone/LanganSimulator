import sys,json,subprocess,os,wave,numpy as np,time,hashlib,shutil
S,PD,M,LJ=sys.argv[1:5];only=set(sys.argv[5].split(',')) if len(sys.argv)>5 and sys.argv[5] else None
sys.path.insert(0,S);from ph import *
# who:(speaker,pitch,drawl)
V=dict(bigbass=(805,.93,1.12),coleman=(800,1,1.1),porker=(615,.92,1.2),marcus=(435,.94,1.08),jose=(760,1.05,1.0),sheriff=(380,.86,1.22),noel=(855,1.06,1.0),scotty=(600,1,1.02),creed=(735,.96,1.1),ryan=(50,1,1.05),elder=(500,.9,1.3),randy=(655,1.05,1.0),hector=(90,1,1.1),dale=(360,1.02,1.12),bubba=(135,.93,1.06),rusty=(730,1,1.05),terry=(385,1.04,1.02),youm=(715,1,1.05),maisie=(475,1.05,1.08),abuela=(510,.97,.98),diane=(535,1.02,1.0),titi=(495,1,1.25),cac=(785,1.1,.95),keeper=(540,.98,1.25),earlene=(885,1,1.02),lila=(765,.97,1.1),marlene=(620,.97,1.08),youf=(325,1,1.05),clerk=(25,1,1.05),m0=(105,.97,1.05),m1=(700,1,1.05),m2=(350,1.02,1.05),f0=(25,1,1.05),f1=(40,1,1.1),buddy1=(640,1,1.1),buddy2=(740,1,1.1),buddy3=(415,1,1.15),buddy4=(125,.9,1.15),buddy5=(705,1.04,1.05))
V.update(johnny=(300,1,1.04),gary=(520,.84,1.26),crew=(700,1,1.05),ghost=(495,.93,1.5));V['garyx']=V['gary']
# italian voice: who:(pitch,length). english lines get read with italian mouth shapes
IT=dict(capo=(.86,1.16),andrea=(.98,1.06),matteo=(1.1,.98),m0=(.93,1.0),m1=(1.03,1.0),m2=(1.13,1.0));ITM=S+'/tts_it/it_IT-riccardo-x_low.onnx'
_c=json.load(open(ITM+'.json',encoding='utf8'));_c['phoneme_type']='text';json.dump(_c,open(S+'/vox/cit.json','w',encoding='utf8'),ensure_ascii=False)
def isit(q):return bool(q.get('it')) or q['w'] in('capo','andrea','matteo')
IE=[('tʃ','tʃ'),('dʒ','dʒ'),('aɪɚ','aier'),('aɪ','ai'),('aʊ','au'),('ɔɪ','oi'),('eɪ','ˈei'),('oʊ','o'),('θ','t'),('ð','d'),('ŋ(?=[kɡ])','ŋ'),('ŋ','nɡ'),('[ɪᵻ]','i'),('iː','iː'),('ʊ','u'),('æ','a'),('ʌ','a'),('ɐ','a'),('ɑː','aː'),('ɑ','a'),('ɔː','ɔː'),('ɜː','ɛr'),('ɚ','er'),('ə','e'),('ɹ','r'),('ɾ','t'),('(?<![a-zʃ])h','')]
def phit(q):
    o='';t=re.sub(r'[*"“”()\[\]]','',q['s']).replace('...',', ')
    en=q['w'] in('andrea','matteo','m0','m1','m2') and q.get('it')!=1 and not q['es']
    for m in re.finditer(r'([^.,!?;:]+)([.,!?;:]*)',t):
        a=m.group(1).strip();e=m.group(2)
        if not re.search(r'\w',a):continue
        p=P.ipa(a,'en-us' if en else 'it')
        if en:
            for x,y in IE:p=re.sub(x,y,p)
            p=re.sub('ˈˈ','ˈ',p);p=re.sub(r'([bdfɡklmnprstvz])(?= |$)',r'\1ə',p) if q['w']=='matteo' and len(a)%3==0 else p
        o+=p+(e[:1] if e[:1] in '.,!?;:' else '')+' '
    o=o.strip();return o if o[-1:] in PUNC else o+'.'
P=Ph(PD);J={}
for q in json.load(open(LJ,encoding='utf8')):
    if isit(q):q['i']=1;J.setdefault('i_'+q['w'],[]).append(q) if not only or 'it' in only else None;continue
    if q['w'] not in V:print('novoice',q['w']);continue
    if only and q['w'] not in only:continue
    J.setdefault(q['w'],[]).append(q)
if os.path.exists(S+'/vox/done.json'):
    DN=json.load(open(S+'/vox/done.json'));J={w:[q for q in L if DN.get(q['k'])!=q['s']] for w,L in J.items()};J={w:L for w,L in J.items() if L}
os.makedirs(S+'/vox/w',exist_ok=True);os.makedirs(S+'/vox/o',exist_ok=True)
ES=[('tʃ','tʃ'),('ɣ','ɡ'),('β','b'),('x','h'),('ʎ','j'),('ɲ','nj'),('ʝ','j'),('r','ɾ'),('θ','s'),('a','ɑː'),('e(?!ɪ)','eɪ'),('o(?!ʊ)','oʊ'),('i(?!ː)','iː'),('u(?!ː)','uː')]
def phon(q):
    p=line(P,q['s'],q['es'])
    if q['es']:
        for a,b in ES:p=re.sub(a,b,p)
    return p
def hid(k):return hashlib.md5(k.encode()).hexdigest()[:12]
def job(w):
    if w[:2]=='i_':
        x=''.join(json.dumps({'text':phit(q),'output_file':f"{S}/vox/w/{hid(q['k'])}.wav"},ensure_ascii=False)+'\n' for q in J[w]);f=open(f'{S}/vox/{w}.jsonl','wb');f.write(x.encode());f.close();p,d=IT[w[2:]]
        return subprocess.Popen([PD+'/piper.exe','-m',ITM,'-c',S+'/vox/cit.json','--json-input','-q','--length_scale',str(round(d*p,3)),'--noise_scale','.6','--noise_w','.8','--sentence_silence','0'],stdin=open(f'{S}/vox/{w}.jsonl','rb'),stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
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
    p=IT[w[2:]][0]*16000/22050 if w[:2]=='i_' else V[w][1]
    for q in J[w]:
        h=hid(q['k']);r=wave.open(f'{S}/vox/w/{h}.wav');y=np.frombuffer(r.readframes(r.getnframes()),np.int16).astype(float)/32768
        if p!=1:y=np.interp(np.arange(0,len(y)-1,p),np.arange(len(y)),y)
        e=np.convolve(np.abs(y),np.ones(400)/400,'same');i=np.where(e>.012)[0]
        if len(i)<2000:bad.append(q['k']);continue
        y=y[max(0,i[0]-600):i[-1]+1600];a=np.abs(y);rms=np.sqrt((y[a>.02]**2).mean());y=np.tanh(y*(.17/rms)*1.0)
        y=np.concatenate([y,np.zeros(1500)]);o=wave.open(f'{S}/vox/o/{h}.wav','w');o.setnchannels(1);o.setsampwidth(2);o.setframerate(22050);o.writeframes((np.clip(y,-1,1)*32000).astype(np.int16).tobytes());o.close();tot+=len(y)/22050;n+=1
print(n,'clips',round(tot/60,1),'min; took',round(time.time()-t0),'s; bad',bad)
DN=json.load(open(S+'/vox/done.json')) if os.path.exists(S+'/vox/done.json') else {}
for L in J.values():
    for q in L:DN[q['k']]=q['s']
json.dump(DN,open(S+'/vox/done.json','w'))
