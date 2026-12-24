import sys,json
from PIL import Image,ImageOps
import numpy as np
R='References/';O='game/assets/'
P=lambda n:Image.open(R+'People/'+n+'.png').convert('RGB')
F=dict(bigbass=('Big Bass',(350,217),(422,212),(387,286)),porker=('Porker and Jessie',(328,296),(368,292),(354,326)),abuela=('Abuela',(376,267),(479,255),(435,368)),
jose=('Jose Langham',(421,235),(509,224),(475,311)),titi=('TiTi',(238,313),(350,299),(318,417)),coleman=('Coleman and Maisy',(430,330),(485,334),(458,391)),
maisie=('Coleman and Maisy',(720,432),(775,442),(740,494)),marcus=('Marcus and Diane',(300,252),(388,255),(335,323)),diane=('Marcus and Diane',(496,486),(578,486),(537,544)),
noel=('Noel',(577,201),(648,209),(604,272)),scotty=('Scotty',(364,173),(441,167),(413,240)),creed=('Creed and Lila',(321,173),(381,178),(353,224)),lila=('Creed and Lila',(637,372),(701,376),(667,435)),ryan=('Ryan',(257,205),(333,196),(307,260)),
johnny=('Johnny',(310,147),(390,131),(362,204)),gary=('Gary',(240,301),(333,296),(293,378)),andrea=('Masterelli Mafia',(921,250),(952,262),(925,286)),
# side-on in the art, so the 3D head is drawn and only the portrait is used
capo=('Masterelli Mafia',(745,243),(775,243),(762,262)),matteo=('Masterelli Mafia',(362,230),(392,234),(372,256)))
MIN=dict(andrea=52,capo=58,matteo=56)
atlas=Image.new('RGB',(1024,1280));por=Image.new('RGB',(1280,1600));names=[]
T=np.array([[92,108,1],[164,108,1],[128,176,1]],float)
for i,(k,(n,a,b,m)) in enumerate(F.items()):
    im=P(n);c=np.linalg.solve(T,np.array([a,b,m],float));f=im.transform((256,256),Image.AFFINE,(c[0,0],c[1,0],c[2,0],c[0,1],c[1,1],c[2,1]),Image.BICUBIC)
    atlas.paste(f,((i%4)*256,(i//4)*256));names.append(k)
    e=((a[0]+b[0])/2,(a[1]+b[1])/2);s=max(abs(m[1]-e[1])*2.6,90) if k not in MIN else MIN[k];cx,cy=(e[0]+m[0])/2,(e[1]+m[1])/2
    por.paste(im.crop((int(cx-s),int(cy-s),int(cx+s),int(cy+s))).resize((320,320),Image.LANCZOS),((i%4)*320,(i//4)*320))
atlas.save(O+'faces.jpg',quality=90);por.save(O+'portraits.jpg',quality=86);json.dump(names,open(O+'facenames.json','w'))
for i,n in enumerate(['Big Bass','Marcus and Diane','Porker and Jessie','Abuela','Coleman and Maisy','Jose Langham','TiTi','Noel','Scotty','Creed and Lila','Ryan']):P(n).resize((720,900),Image.LANCZOS).save(f'{O}poster{i}.jpg',quality=80)
for i,n in ((11,'Johnny'),(12,'Gary')):P(n).resize((720,900),Image.LANCZOS).save(f'{O}poster{i}.jpg',quality=80)
P('Masterelli Mafia').crop((290,0,1110,1024)).resize((720,900),Image.LANCZOS).save(O+'poster13.jpg',quality=80)
q=1.4025
def quad(im,tl,tr,br,bl,sz):
    v=[c*q for p in(tl,bl,br,tr) for c in p];return im.transform(sz,Image.QUAD,v,Image.BICUBIC)
B=Image.open(R+'Locations/Big Bass Carwash Concept Image.png').convert('RGB');L=Image.open(R+'Locations/Langham Construction Concept Image.png').convert('RGB')
B.crop((20,0,1100,506)).resize((1024,480),Image.LANCZOS).save(O+'bb_logo.jpg',quality=88)
quad(B,(66,756),(738,781),(746,944),(60,921),(1024,256)).save(O+'bb_board.jpg',quality=88)
L.crop((170,0,960,424)).resize((1024,550),Image.LANCZOS).save(O+'lc_logo.jpg',quality=88)
quad(L,(46,747),(754,747),(757,912),(44,918),(1024,256)).save(O+'lc_board.jpg',quality=88)
quad(P('Coleman and Maisy'),(352,97),(650,77),(653,236),(352,252),(512,280)).save(O+'ir_sign.jpg',quality=88)
s=Image.new('RGB',(1500,1500));y=0
for f,z in(('faces',(500,500)),('portraits',(500,500)),('bb_logo',(500,234)),('bb_board',(500,125)),('lc_logo',(500,268)),('lc_board',(500,125)),('ir_sign',(300,164))):
    im=Image.open(O+f+'.jpg').resize(z)
    s.paste(im,(0,0) if f=='faces' else (500,0) if f=='portraits' else (1000,y));y+=z[1] if f not in('faces','portraits') else 0
s.crop((0,0,1500,920)).save(sys.argv[1])
