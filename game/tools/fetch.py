import sys,math,io,json,urllib.request,urllib.parse,time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
out=sys.argv[1]
def get(u,t=25):
    for k in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=t).read()
        except Exception as e: err=e; time.sleep(.5)
    print('fail',u[-60:],err); return None
def tx(lon,z): return (lon+180)/360*2**z
def ty(lat,z): r=math.radians(lat); return (1-math.asinh(math.tan(r))/math.pi)/2*2**z
def mosaic(name,z,w,s,e,n):
    x0,x1,y0,y1=int(tx(w,z)),int(tx(e,z)),int(ty(n,z)),int(ty(s,z))
    im=Image.new('RGB',((x1-x0+1)*256,(y1-y0+1)*256)); jobs=[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]
    tot=0
    def f(j): return j,get(f'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{j[1]}/{j[0]}')
    with ThreadPoolExecutor(16) as p:
        for (x,y),b in p.map(f,jobs):
            if b: tot+=len(b); im.paste(Image.open(io.BytesIO(b)).convert('RGB'),((x-x0)*256,(y-y0)*256))
    im.save(f'{out}/{name}.png'); json.dump(dict(z=z,x0=x0,y0=y0,w=im.width,h=im.height),open(f'{out}/{name}.json','w')); print(name,im.size,tot//1024,'KB')
def roads(l):
    q=urllib.parse.urlencode(dict(where='1=1',geometry='-88.36,30.215,-88.06,30.34',geometryType='esriGeometryEnvelope',inSR=4326,outSR=4326,spatialRel='esriSpatialRelIntersects',outFields='*',returnGeometry='true',f='geojson'))
    b=get(f'https://carto.nationalmap.gov/arcgis/rest/services/transportation/MapServer/{l}/query?{q}',50)
    if b: open(f'{out}/road{l}.json','wb').write(b); d=json.loads(b); print(l,len(d.get('features',[])),len(b)//1024,'KB',str(d.get('error',''))[:200])
with ThreadPoolExecutor(8) as p: list(p.map(roads,[29,30,31,32,33,35,37]))
mosaic('all',15,-88.36,30.215,-88.06,30.335)
mosaic('east',16,-88.152,30.222,-88.064,30.295)
