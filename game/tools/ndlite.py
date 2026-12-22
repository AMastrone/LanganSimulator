import numpy as np
def map_coordinates(a,c,order=1,cval=0):
    v,u=[np.asarray(q,float) for q in c];H,W=a.shape;out=(v<-.5)|(u<-.5)|(v>H-.5)|(u>W-.5)
    v=np.clip(v,0,H-1.001);u=np.clip(u,0,W-1.001);i=v.astype(int);j=u.astype(int);f=v-i;g=u-j
    r=a[i,j]*(1-f)*(1-g)+a[i+1,j]*f*(1-g)+a[i,j+1]*(1-f)*g+a[i+1,j+1]*f*g
    return np.where(out,cval,r)
def gaussian_filter(a,s):
    a=a.astype(float);r=int(s*3+1);k=np.exp(-np.arange(-r,r+1)**2/(2*s*s));k/=k.sum()
    for ax in(0,1):
        p=np.pad(a,[(r,r) if i==ax else (0,0) for i in(0,1)],mode='edge');o=np.zeros_like(a);n=a.shape[ax]
        for i,w in enumerate(k):o+=w*(p[i:i+n] if ax==0 else p[:,i:i+n])
        a=o
    return a
def _d(a,diag=False):
    p=np.pad(a,1);o=a|p[:-2,1:-1]|p[2:,1:-1]|p[1:-1,:-2]|p[1:-1,2:]
    if diag:o=o|p[:-2,:-2]|p[2:,2:]|p[2:,:-2]|p[:-2,2:]
    return o
def binary_dilation(a,iterations=1):
    for _ in range(iterations):a=_d(a)
    return a
def binary_opening(a,iterations=1):
    b=a
    for _ in range(iterations):b=~_d(~b)
    return binary_dilation(b,iterations)&a
def distance_transform_edt(a,n=60):
    d=np.zeros(a.shape);cur=~a
    for i in range(n):
        d+=~cur;cur=_d(cur,i%5<2)
    return d
def label(a):
    H,W=a.shape;l=np.zeros(H*W,int);f=a.ravel();n=0
    for s in np.flatnonzero(f):
        if l[s]:continue
        n+=1;l[s]=n;st=[s]
        while st:
            q=st.pop();x=q%W
            for t,ok in((q-1,x>0),(q+1,x<W-1),(q-W,q>=W),(q+W,q+W<H*W)):
                if ok and f[t] and not l[t]:l[t]=n;st.append(t)
    return l.reshape(H,W),n
def sum(a,l,idx):
    c=np.bincount(l.ravel());return [c[i] for i in idx]
