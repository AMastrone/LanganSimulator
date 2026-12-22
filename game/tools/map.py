import sys,json,math,base64
import numpy as np
from PIL import Image,ImageFilter,ImageDraw
import ndlite as nd
Image.MAX_IMAGE_PIXELS=None
U=sys.argv[1];OUT=sys.argv[2]
E=json.load(open(U+'/east.json'));X0,Y0=E['x0']*256,E['y0']*256
K=.9;CX,CY=2176,2400;WK=.3
def merc(lo,la,z=16): return (lo+180)/360*2**z*256,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*2**z*256
def px2w(px,py):
    x=(px-CX)*K if px>=0 else -CX*K+px*K*WK
    return x,(py-CY)*K
def w2px(x,z):
    x=np.asarray(x,float);px=np.where(x>=-CX*K,x/K+CX,(x+CX*K)/(K*WK));return px,np.asarray(z,float)/K+CY
def ll2w(lo,la):
    a,b=merc(lo,la);return px2w(a-X0,b-Y0)
XMIN,XMAX,ZMIN,ZMAX=-4560,1956,-2160,1440
def samp(img,box,px,py,order=1,cval=0):
    # box = lon/lat bbox of img, sampled at z16 rel px
    a=merc(box[0],box[3]);b=merc(box[2],box[1]);h,w=img.shape[:2]
    u=(px+X0-a[0])/(b[0]-a[0])*w-.5;v=(py+Y0-a[1])/(b[1]-a[1])*h-.5
    if img.ndim==2:return nd.map_coordinates(img,[v,u],order=order,cval=cval)
    return np.stack([nd.map_coordinates(img[...,c],[v,u],order=order,cval=cval) for c in range(img.shape[2])],-1)
def gridpx(step):
    xs=np.arange(XMIN,XMAX+.1,step);zs=np.arange(ZMIN,ZMAX+.1,step)
    gx,gz=np.meshgrid(xs,zs);px,py=w2px(gx,gz);return xs,zs,gx,gz,px,py
EB=(-88.152,30.222,-88.064,30.295);WB=(-88.35,30.222,-88.15,30.27)
de=np.array(Image.open(U+'/dem_e.tif')).astype(float);dw=np.array(Image.open(U+'/dem_w.tif')).astype(float)
dw=np.where(np.abs(dw)>60,-2,dw);de=np.where(np.abs(de)>60,-2,de)
nir=np.array(Image.open(U+'/n2.jpg')).astype(float)
AL=json.load(open(U+'/all.json'));rall=np.array(Image.open(U+'/all.png'));rea=np.array(Image.open(U+'/east.png'))
def aerial(px,py):
    e=np.stack([nd.map_coordinates(rea[...,c],[np.clip(py,0,rea.shape[0]-1),np.clip(px,0,rea.shape[1]-1)],order=1) for c in range(3)],-1).astype(float)
    ax=(px+X0)/2-AL['x0']*256;ay=(py+Y0)/2-AL['y0']*256
    w=np.stack([nd.map_coordinates(rall[...,c],[np.clip(ay,0,rall.shape[0]-1),np.clip(ax,0,rall.shape[1]-1)],order=1) for c in range(3)],-1).astype(float)
    return np.where((px>=0)[...,None],e,w)
# roads
roads=[]
for l in(31,32):
    for f in json.load(open(f'{U}/road{l}.json'))['features']:
        g=f['geometry'];n=f['properties'].get('name') or ''
        for c in ([g['coordinates']] if g['type']=='LineString' else g['coordinates']):
            p=[ll2w(a[0],a[1]) for a in c]
            if max(q[1] for q in p)<ZMIN: continue
            roads.append([1 if l==31 else 0,n,p])
STEP=6
xs,zs,gx,gz,px,py=gridpx(STEP);H,W=gx.shape;print('grid',W,H)
east=px>=0
dem=np.where(east,samp(de,EB,px,py,cval=-3),samp(dw,WB,px,py,cval=-3))
rgb=aerial(px,py);lum=rgb.mean(-1)
nr=samp(nir,EB,px,py);ndvi=(nr[...,0]-nr[...,2])/(nr.sum(-1)+1)
veg=(nr[...,0]>nr[...,1])&(nr[...,0]>70)&east
sand=(lum>170)
land=(dem>.45)|((sand|veg)&(dem>-2.2)&east)
land&=~((lum<85)&(dem<.8)&~veg&east)
land=nd.binary_opening(land,iterations=1)|(dem>1.0)
lab,n=nd.label(land);sz=nd.sum(land,lab,range(1,n+1));land=np.isin(lab,[i+1 for i in range(n) if sz[i]>25])
# keep open ocean open around NE seam noise: drop anything far north except sandbar near the bridge
land&=~((gz<-1560)|((gx>1300)&(gz<-1000)))
def rast(rs,wid):
    im=Image.new('L',(W,H));d=ImageDraw.Draw(im)
    for r in rs:d.line([((a-XMIN)/STEP,(b-ZMIN)/STEP) for a,b in r[2]],fill=255,width=wid)
    return np.array(im)>0
lz=[min(q[1] for q in r[2]) for r in roads]
BR=ll2w(-88.1163,30.2664)[1]; print('bridge land z',BR)
nb=[]
for r in roads:
    p=r[2]
    if r[0]==1 and min(q[1] for q in p)<BR:
        r.append('bridge')
    else: nb.append(r)
land|=nd.binary_dilation(rast(nb,3))
dist=nd.distance_transform_edt(land)*STEP;dw_=nd.distance_transform_edt(~land)*STEP
top=np.clip(nd.gaussian_filter(np.clip(dem,.6,14),1.0),.6,14)
hl=.25+np.minimum(top*.95+.5,(dist)*.13)
hw=-np.minimum(.4+dw_*.075,13)
h=np.where(land,hl,hw);h=nd.gaussian_filter(h,.7)
rd=nd.binary_dilation(rast(nb,1),iterations=1);w=nd.gaussian_filter(rd.astype(float),1.2);w=np.clip(w*1.6,0,1)
hs=np.maximum(nd.gaussian_filter(h,2.5),1.25);h=h*(1-w)+hs*w
# flat pads for hand-built locations: x,z,half-width,half-depth,height
PADS=json.load(open(__file__.replace('map.py','pads.json')))
for n,(X,Z,A,B,Y) in PADS.items():
    dx=np.maximum(np.abs(gx-X)-A,0);dz=np.maximum(np.abs(gz-Z)-B,0);d=np.hypot(dx,dz);k=np.clip(1-d/16,0,1);k=k*k*(3-2*k);h=h*(1-k)+Y*k
q=np.clip((h+20)*1000,0,65535).astype('<u2')
tree=np.where(east,np.clip((ndvi-.06)*6,0,1)*(nr[...,0]>75),0)*land*(dist>10);tree=nd.gaussian_filter(tree,.6)
green=np.where(east,np.clip(tree,0,1),0)
for n,(X,Z,A,B,Y) in PADS.items():
    if n!='trail':green=np.where((np.abs(gx-X)<A+3)&(np.abs(gz-Z)<B+3),0,green)
# clip bridge polyline & export
out=[]
for r in roads:
    p=[q for q in r[2]]
    if len(r)>3: p=[q for q in p if q[1]>=ZMIN-300]
    if len(p)>1: out.append(dict(m=r[0],n=r[1],b=1 if len(r)>3 else 0,p=[round(v,1) for a in p for v in a]))
json.dump(dict(W=W,H=H,step=STEP,x0=XMIN,z0=ZMIN,pads=PADS,h=base64.b64encode(q.tobytes()).decode(),t=base64.b64encode((green*255).astype('u1').tobytes()).decode(),roads=out),open(OUT+'/map.json','w'),separators=(',',':'))
# textures
def tex(x0,x1,z0,z1,w,hh,name):
    gx,gz=np.meshgrid(np.linspace(x0,x1,w),np.linspace(z0,z1,hh));px,py=w2px(gx,gz)
    a=aerial(px,py)
    im=Image.fromarray(np.clip(a,0,255).astype('u1'))
    med=np.array(im.filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.MedianFilter(9))).astype(float)
    a=a*.25+med*.75
    m=a.mean(-1,keepdims=True);a=m+(a-m)*1.55;a=a*[1.16,1.13,.98]+[10,10,0]
    s=[(gz-ZMIN)/STEP,(gx-XMIN)/STEP];hh_=nd.map_coordinates(h,s,order=1)[...,None]
    a=np.where(a.mean(-1,keepdims=True)<60,a*.6+np.array([66,84,38])*.45,a)
    t=np.clip(-hh_/9,0,1);sea=np.array([196,190,140])*(1-t)+np.array([20,92,104])*t
    k=np.clip((hh_+.05)/.7,0,1);wet=np.array([222,206,164])
    a=np.where(hh_>.0,a*k+wet*(1-k),sea)
    Image.fromarray(np.clip(a,0,255).astype('u1')).save(f'{OUT}/{name}.jpg',quality=82)
tex(-CX*K,XMAX,ZMIN,ZMAX,4096,4096,'ground_e');tex(XMIN,-CX*K,-300,1440,2048,1280,'ground_w')
v=np.zeros((H,W,3));v[...,1]=np.clip(h*18+60,0,255);v[...,0]=np.where(h>0,120,0);v[...,2]=np.where(h>0,40,160);v[green>.4]*=.6
im=Image.fromarray(v.astype('u1')).resize((W*2,H*2));d=ImageDraw.Draw(im)
for r in out:d.line([((r['p'][i]-XMIN)/STEP*2,(r['p'][i+1]-ZMIN)/STEP*2) for i in range(0,len(r['p']),2)],fill=(255,255,255) if r['m'] else (255,255,0))
P=dict(fort=(-88.0754,30.2480),aquarium=(-88.0785,30.2505),ship=(-88.1108,30.2560),bridge_foot=(-88.1163,30.2664),lem_bien=(-88.1108,30.2533))
for k,(a,b) in P.items():
    x,z=ll2w(a,b);print(k,round(x),round(z));d.text(((x-XMIN)/STEP*2,(z-ZMIN)/STEP*2),k,fill=(255,0,255))
for x in range(-4500,1956,250):d.line([((x-XMIN)/3,0),((x-XMIN)/3,H*2)],fill=(255,0,0) if x%1000==0 else (70,0,0))
for z in range(-2000,1440,250):d.line([(0,(z-ZMIN)/3),(W*2,(z-ZMIN)/3)],fill=(255,0,0) if z%1000==0 else (70,0,0))
im.save(U+'/chk.png');im.crop((860,300,2172,1201)).save(U+'/chk_e.png')
