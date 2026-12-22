# country phonemizer: espeak-ng IPA -> heavy Southern IPA
import ctypes,re,os
class Ph:
    def __init__(s,pdir):
        os.add_dll_directory(pdir);s.d=ctypes.CDLL(os.path.join(pdir,'espeak-ng.dll'));s.d.espeak_TextToPhonemes.restype=ctypes.c_char_p
        r=s.d.espeak_Initialize(2,0,pdir.encode(),0);assert r>0,r
    def ipa(s,t,v='en-us'):
        assert s.d.espeak_SetVoiceByName(v.encode())==0;o=[];b=ctypes.create_string_buffer(t.encode()+b'\0');p=ctypes.c_void_p(ctypes.addressof(b))
        while p.value:
            q=s.d.espeak_TextToPhonemes(ctypes.byref(p),1,2);o.append((q or b'').decode())
        return re.sub(r'\([a-z-]+\)','',' '.join(x for x in o if x)).strip()
PUNC='.,!?;:'
RE_W=[ # respell whole words before espeak; the screen text never changes
("can't","caint"),("cannot","caint"),("isn't","iddunt"),("wasn't","wuddunt"),("doesn't","duddunt"),("business","bidness"),("something","sumthin"),("nothing","nuthin"),("your","yer"),("you're","yer"),("yours","yers"),("for","fer"),("get","git"),("gets","gits"),("just","jist"),("wash","worsh"),("washed","worshed"),("washing","worshin"),("washin'","worshin"),("yellow","yeller"),("window","winnder"),("windows","winnders"),("fellow","feller"),("fellas","fellers"),("tomorrow","tuh-morra"),("creek","crick"),("because","cuz"),("'cause","cuz"),("such","sitch"),("shut","shet"),("poor","pore"),("sure","shore"),("figure","figger"),("probably","prolly"),("idea","idee"),("video","video"),("hundred","hunnerd"),("children","chirren"),("help","hep"),("helped","hepped"),("old","ole"),("cold","cole"),("told","tole"),("of","uh"),("to","tuh"),("dog","dawg"),("dogs","dawgs"),("god","gawd"),("oil","ole"),("boil","bole"),("boiled","boled"),("spoiled","spoled"),("are","ar"),("our","ar"),("hour","ar"),("hours","ars"),("mississippi","missippy"),("alabama","alabammer"),("pecan","puh-con"),("insurance","in-shurnts"),("police","poe-leece"),("guitar","git-tar"),("cement","see-ment"),("cac","cack"),("ok","oh kay"),("okay","oh kay"),("mr","mister"),("jr","junior"),("dr","doctor"),("jose","hozay"),("titi","teetee"),("dauphin","dolphin")]
RW=dict(RE_W)
def words(t):
    def f(m):
        w=m.group(0);k=w.lower();return RW.get(k,k)
    t=t.replace('\u2019',"'").replace('\u2014',', ').replace('...',', ').replace('$','')
    return re.sub(r"[A-Za-z][A-Za-z']*|'[A-Za-z]+",f,t)
C='bdfɡghklmnŋpɹsʃtθðvwzʒɾʔ'
def south(p,k=1.0):
    R=lambda a,b:re.sub(a,b,p)
    p=p.replace('ɐ','ɐ').replace('ᵻ','ɪ')
    p=R('aɪ(ə|ɚ|ɹ)','ɑːɹ') if 0 else re.sub('aɪɚ|aɪəɹ','ɑːɹ',p)
    p=p.replace('aɪ','aː')                                 # ride -> rahd
    p=re.sub('aʊ','æːʊ',p)                                 # house -> hayuhs
    p=re.sub('ɔɪl','oːl',p);p=re.sub('ɔɪ','ɔːə',p)
    p=re.sub('([ˈˌ]?)θɪŋ',r'\1θeɪŋ',p)                      # thing -> thang
    p=re.sub('ɛ(?=[nm])','ɪ',p)                             # pen -> pin
    p=re.sub(r'ˈeɪ',r'ˈæɪː',p)                              # day -> dah-ee
    p=re.sub(r'(ˈ)([^ ˈˌaeiouæɑɔɛɪʊʌəɚɜːɐ]*)eɪ',r'\1\2æɪː',p)
    p=re.sub(r'(ˈ[^ ˈˌaeiouæɑɔɛɪʊʌəɚɜːɐ]*)ɪ(?=[nmdlt]( |$))',r'\1iːə',p)   # him -> hee-um
    p=re.sub(r'(ˈ[^ ˈˌaeiouæɑɔɛɪʊʌəɚɜːɐ]*)ɛ(?=[dlɡst]( |$|[tsdz]))',r'\1eɪə',p) # bed -> bay-ud
    p=re.sub(r'(ˈ[^ ˈˌaeiouæɑɔɛɪʊʌəɚɜːɐ]*)æ(?=[nmdsfkɡtb])',r'\1æːɪ',p)       # man -> ma-yun
    p=re.sub(r'(ˈ[^ ˈˌaeiouæɑɔɛɪʊʌəɚɜːɐ]*)ɔː?(?=[ɡsfklnt])',r'\1ɔːʊ',p)       # dog -> dawg
    p=re.sub(r'(ˈ[^ ˈˌaeiouæɑɔɛɪʊʌəɚɜːɐ]*)oʊ',r'\1oːʊ',p)
    p=re.sub('ɪŋ(?= |$)','ɪn',p)
    p=re.sub(r'\bwʌt','hwʌt',p)
    return re.sub('ː+','ː',p)
def fix(p):
    for a,b in (('waːndɚ','wˈɪndɚ'),('ɪnðə','ɪn ðə')):p=p.replace(a,b).replace(a.replace('w','wˈ'),b)
    return p
def line(ph,t,es=False):
    out='';t=re.sub(r'[*"“”()\[\]]','',t)
    if not es:t=words(t)
    else:t=t.replace('¡','').replace('¿','').replace('...',', ')
    for m in re.finditer(r'([^.,!?;:]+)([.,!?;:]*)',t):
        a=m.group(1).strip();e=m.group(2)
        if not re.search(r'\w',a):continue
        p=ph.ipa(a,'es-419' if es else 'en-us');p=p if es else fix(south(p))
        out+=p+(('?' if '?' in e else '!' if '!' in e else '.' if '.' in e else e[:1]) or '')+' '
    out=out.strip()
    return out if out[-1:] in PUNC else out+'.'
