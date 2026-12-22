"""Builds src/mapdata.js from provinces.txt + coast.py. Pure numpy; ffmpeg only compresses the relief image."""
import numpy as np, math, heapq, json, base64, subprocess, sys, os, tempfile, zlib, struct
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import coast
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
W,H=2300,1690
rng=np.random.default_rng(1936)
# ---------- projection: Lambert conformal conic ----------
d2r=math.pi/180; f1,f2,f0,l0=38*d2r,60*d2r,48*d2r,20*d2r
T=lambda f:np.tan(math.pi/4+f/2)
n=math.log(math.cos(f1)/math.cos(f2))/math.log(T(f2)/T(f1)); F=math.cos(f1)*T(f1)**n/n; r0=F/T(f0)**n
K=2020; CX,CY=1190,905
def proj(lon,lat):
    lon=np.asarray(lon,float);lat=np.asarray(lat,float)
    r=F/T(lat*d2r)**n; th=n*(lon*d2r-l0)
    return CX+K*r*np.sin(th), CY-K*(r0-r*np.cos(th))
UX,UY,US=36,640,8.6
def usproj(lon,lat): return UX+(np.asarray(lon,float)+97)*US*.98, UY+(49-np.asarray(lat,float))*US*1.28
# ---------- noise ----------
def noise(w,h,cell,seed):
    r=np.random.default_rng(seed); gw,gh=int(w/cell)+3,int(h/cell)+3; g=r.random((gh,gw)).astype(np.float32)
    x=np.arange(w)/cell; y=np.arange(h)/cell; xi=x.astype(int); yi=y.astype(int); s=lambda t:t*t*(3-2*t)
    fx=s(x-xi).astype(np.float32)[None,:]; fy=s(y-yi).astype(np.float32)[:,None]
    a=g[yi][:,xi];b=g[yi][:,xi+1];c=g[yi+1][:,xi];d=g[yi+1][:,xi+1]
    return (a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy
def fbm(w,h,cell,oct,seed,gain=.5):
    t=0;a=1;s=0
    for o in range(oct): t=t+a*noise(w,h,max(cell/2**o,1.01),seed+o); s+=a; a*=gain
    return t/s
# ---------- raster of polygons ----------
def dens(p,pr,closed=True):
    out=[]; m=len(p)
    for i in range(m if closed else m-1):
        a=p[i];b=p[(i+1)%m]; k=max(1,int(max(abs(a[0]-b[0]),abs(a[1]-b[1]))/.4))
        for j in range(k): out.append((a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k))
    if not closed: out.append(p[-1])
    o=np.array(out); x,y=pr(o[:,0],o[:,1]); return np.stack([x,y],1)
def fill(mask,P,val):
    q=np.roll(P,-1,0); y0=np.minimum(P[:,1],q[:,1]); y1=np.maximum(P[:,1],q[:,1])
    for yy in range(max(0,int(y0.min())),min(H,int(y1.max())+2)):
        yc=yy+.5; k=(y0<=yc)&(y1>yc)
        if not k.any(): continue
        a=P[k];b=q[k]; xs=np.sort(a[:,0]+(yc-a[:,1])/(b[:,1]-a[:,1])*(b[:,0]-a[:,0]))
        for i in range(0,len(xs)-1,2):
            l,r=int(np.clip(math.ceil(xs[i]-.5),0,W)),int(np.clip(math.ceil(xs[i+1]-.5),0,W)); mask[yy,l:r]=val
base=np.zeros((H,W),bool)
for p in coast.LAND: fill(base,dens(p,proj),True)
for p in coast.WATER: fill(base,dens(p,proj),False)
usm=np.zeros((H,W),bool); fill(usm,dens(coast.US,usproj),True)
base|=usm
# roughen the coast by sampling through a warp
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
wx=(fbm(W,H,34,4,10,.6)-.5)*17; wy=(fbm(W,H,34,4,20,.6)-.5)*17
land=base[np.clip(yy+wy,0,H-1).astype(int),np.clip(xx+wx,0,W-1).astype(int)]
Y,X=np.mgrid[0:H,0:W]
for p,wd in coast.STRAITS:
    q=dens(p,proj,False); lo=q.min(0)-20; hi=q.max(0)+20
    xs=slice(int(lo[0]),int(hi[0]));ys=slice(int(lo[1]),int(hi[1]))
    dd=np.min([np.hypot(X[ys,xs]-a[0],Y[ys,xs]-a[1]) for a in q],0); land[ys,xs]&=~(dd<wd/2)
usland=land&(X<330)&(Y>600)&(Y<960)
# ---------- connected components on runs ----------
def comps(L):
    """label image -> component id image, count"""
    h,w=L.shape; ch=np.ones((h,w),bool); ch[:,1:]=L[:,1:]!=L[:,:-1]
    rid=(np.cumsum(ch.ravel())-1).reshape(h,w); nr=rid[-1,-1]+1; par=np.arange(nr)
    same=L[1:]==L[:-1]; a=rid[:-1][same];b=rid[1:][same]; e=np.unique(a.astype(np.int64)*nr+b)
    par=par.tolist()
    def find(i):
        while par[i]!=i: par[i]=par[par[i]]; i=par[i]
        return i
    for v in e.tolist():
        i,j=find(v//nr),find(v%nr)
        if i!=j: par[max(i,j)]=min(i,j)
    root=np.array([find(i) for i in range(nr)]); u,inv=np.unique(root,return_inverse=True)
    return inv[rid],len(u)
# ---------- provinces ----------
prov=[];tag=None;caps={};infra=2
for ln in open(HERE+'/provinces.txt',encoding='utf8'):
    ln=ln.strip()
    if not ln or ln[0]=='#': continue
    if ln[0]=='@': tag,cap,infra=ln[1:].split(); caps[tag]=cap; infra=int(infra); continue
    t=ln.split(); p=dict(n=t[0].replace('_',' '),lon=float(t[1]),lat=float(t[2]),o=tag,t=t[3],v=int(t[4]),i=infra)
    for k in t[5:]:
        if k[:2]=='X:': p.setdefault('cl',[]).append(k[2:])
        elif k=='P': p['p']=1
        elif k[0] in 'cmdiF': p[k[0]]=int(k[1:])
        else: p.setdefault('r',{})[k[0]]=int(k[1:])
    p['x'],p['y']=[float(v) for v in (usproj if tag=='USA' else proj)(p['lon'],p['lat'])]
    prov.append(p)
N=len(prov); print('provinces',N,'countries',len(caps))
cid,nc=comps(land.astype(np.int8))
lab=np.full((H,W),-1,np.int32)
sx=np.array([p['x'] for p in prov],np.float32); sy=np.array([p['y'] for p in prov],np.float32)
isus=np.array([p['o']=='USA' for p in prov])
def snap(i):
    x,y=int(sx[i]),int(sy[i]); x=min(max(x,0),W-1);y=min(max(y,0),H-1)
    m=usland if isus[i] else (land&~usland)
    if m[y,x]: return x,y
    for r in (6,14,30,60):
        a=m[max(0,y-r):y+r+1,max(0,x-r):x+r+1]
        if a.any():
            q=np.argwhere(a); q=q+[max(0,y-r),max(0,x-r)]; k=np.argmin(((q-[y,x])**2).sum(1)); return int(q[k][1]),int(q[k][0])
    print('!! seed off land',prov[i]['n'],x,y); return x,y
sc=np.zeros(N,int)
for i in range(N): x,y=snap(i); sx[i],sy[i]=x,y; sc[i]=cid[y,x]
bx=(fbm(W,H,46,4,30,.55)-.5)*46; by=(fbm(W,H,46,4,40,.55)-.5)*46
sizes=np.bincount(cid.ravel(),minlength=nc)
islandcid=[c for c in np.unique(cid[land])]
order=np.argsort(cid.ravel(),kind='stable'); starts=np.concatenate([[0],np.cumsum(sizes)])
for c in islandcid:
    if sizes[c]<60: land.ravel()[order[starts[c]:starts[c+1]]]=False; continue
    ids=np.where(sc==c)[0]; px=order[starts[c]:starts[c+1]]
    if len(ids)==0: ids=np.where(~isus)[0] if not usland.ravel()[px[0]] else np.where(isus)[0]
    py,pxx=px//W,px%W; qx=(pxx+bx.ravel()[px]).astype(np.float32); qy=(py+by.ravel()[px]).astype(np.float32)
    if len(ids)<4: qx=(pxx+bx.ravel()[px]*.4).astype(np.float32); qy=(py+by.ravel()[px]*.4).astype(np.float32)
    # seeds warp with the field so each keeps its own cell
    wsx=sx[ids]+bx[sy[ids].astype(int),sx[ids].astype(int)]*(1 if len(ids)>=4 else .4); wsy=sy[ids]+by[sy[ids].astype(int),sx[ids].astype(int)]*(1 if len(ids)>=4 else .4)
    # coarse buckets: only test the 24 nearest seeds of each 40px tile
    tile=(py//40)*1000+pxx//40; so=np.argsort(tile,kind='stable'); u,st=np.unique(tile[so],return_index=True); st=np.append(st,len(so))
    res=np.empty(len(px),np.int32)
    for k in range(len(u)):
        s=so[st[k]:st[k+1]]; mx,my=qx[s].mean(),qy[s].mean()
        dd=(wsx-mx)**2+(wsy-my)**2; near=np.argpartition(dd,min(23,len(dd)-1))[:24]
        res[s]=ids[near[np.argmin((qx[s][:,None]-wsx[near])**2+(qy[s][:,None]-wsy[near])**2,1)]]
    lab.ravel()[px]=res
# keep the piece holding the seed (or big islands); hand scraps to neighbours
def grow(lab,holes,allowed):
    it=0
    while holes.any() and it<400:
        it+=1; ch=False
        for ax,s in ((0,1),(0,-1),(1,1),(1,-1)):
            n_=np.roll(lab,s,ax); ok=holes&(n_>=0)&allowed; 
            if ok.any(): lab[ok]=n_[ok]; holes&=~ok; ch=True
        if not ch: break
cc,k=comps(lab); csz=np.bincount(cc.ravel(),minlength=k); first=np.full(k,-1); flat=lab.ravel(); first[cc.ravel()]=flat
keep=np.zeros(k,bool)
for i in range(N):
    m=np.where(first==i)[0]
    if len(m)==0: print('!! empty',prov[i]['n']); continue
    keep[m[np.argmax(csz[m])]]=True
# a component entirely surrounded by water stays with its owner
lc,_=comps(land.astype(np.int8)); 
for q in np.where((first>=0)&~keep)[0]:
    w=np.argmax(cc.ravel()==q) if csz[q]>200 else -1
    if w>=0 and np.bincount(lc.ravel())[lc.ravel()[w]]==csz[q]: keep[q]=True
bad=land&~keep[cc]; lab[bad]=-1; grow(lab,bad.copy(),land); land&=lab>=0; lab[~land]=-1
# ---------- sea zones ----------
SEAS=[("North Atlantic",-19,55),("Mid-Atlantic",-17,43),("Western Approaches",-9.5,49.5),("Bay of Biscay",-4.5,45.5),("Gulf of Cádiz",-10.5,35.5),("Irish Sea",-5,53.8),("English Channel",-.5,50.2),
("North Sea",3.5,55.5),("Norwegian Sea",4,65.5),("Iceland Gap",-10,61.5),("Skagerrak",11.4,57.2),("Barents Sea",32,71.5),("White Sea",37.5,65.3),("Western Baltic",13.2,54.9),("Central Baltic",19.5,57),
("Gulf of Finland",25.5,59.85),("Gulf of Bothnia",19.8,62),("Alboran Sea",-2.5,36.1),("Western Mediterranean",5,39.8),("Tyrrhenian Sea",12,39.8),("Adriatic Sea",16,42.7),("Ionian Sea",18.5,37.2),("Gulf of Sidra",18,32.2),
("Aegean Sea",25,38.6),("Eastern Mediterranean",30,33.7),("Black Sea",34,43.3),("Sea of Azov",36.8,46.2),("Sea of Marmara",28.2,40.7),("Caspian Sea",51,42.3),("Red Sea",35.5,26.3),("Persian Gulf",51,28),("US East Coast",None,None)]
water=~land; C=6; hh,ww=H//C,W//C
fr=water[:hh*C,:ww*C].reshape(hh,C,ww,C).mean((1,3)); cw=fr>.45
cl=np.full((hh,ww),-1,np.int32); dist=np.full((hh,ww),1e9); pq=[]; seap=[]
for i,(nm,lo,la) in enumerate(SEAS):
    x,y=(285,860) if lo is None else [float(v) for v in proj(lo,la)]
    a,b=int(np.clip(y//C,0,hh-1)),int(np.clip(x//C,0,ww-1))
    if not cw[a,b]:
        q=np.argwhere(cw); a,b=q[np.argmin(((q-[a,b])**2).sum(1))]
    seap.append([b*C+3,a*C+3]); dist[a,b]=0; heapq.heappush(pq,(0,int(a),int(b),i))
while pq:
    d,a,b,i=heapq.heappop(pq)
    if cl[a,b]>=0: continue
    cl[a,b]=i
    for da,db,c in ((1,0,1),(-1,0,1),(0,1,1),(0,-1,1),(1,1,1.414),(1,-1,1.414),(-1,1,1.414),(-1,-1,1.414)):
        e,f=a+da,b+db
        if 0<=e<hh and 0<=f<ww and cw[e,f] and cl[e,f]<0 and d+c<dist[e,f]: dist[e,f]=d+c; heapq.heappush(pq,(d+c,e,f,i))
sea=np.full((H,W),-1,np.int32); sea[:hh*C,:ww*C]=np.kron(cl,np.ones((C,C),np.int32)); sea[land]=-1
holes=water&(sea<0); grow(sea,holes.copy(),water)
S0=1000
L=np.where(land,lab,np.where(sea>=0,S0+sea,999))   # 999 = lake
# lakes: unreached water touching no sea zone
# ---------- anchors ----------
half=L[::2,::2]; surv=np.zeros(half.shape,np.int16); cur=np.ones(half.shape,bool)
for it in range(70):
    e=cur.copy()
    if it==0:
        for ax in (0,1):
            for s in (1,-1): e&=np.roll(half,s,ax)==half
        e[0]=e[-1]=False; e[:,0]=e[:,-1]=False
    else:
        for ax in (0,1):
            for s in (1,-1): e&=np.roll(cur,s,ax)
    surv+=e; cur=e
    if not e.any(): break
def anchors(sel):
    m=np.isin(half,sel); ys,xs=np.nonzero(m); l=half[ys,xs]; o=np.argsort(l,kind='stable'); ys,xs,l=ys[o],xs[o],l[o]
    u,st=np.unique(l,return_index=True); st=np.append(st,len(l)); r={}
    for i,v in enumerate(u):
        a,b=ys[st[i]:st[i+1]],xs[st[i]:st[i+1]]; s=surv[a,b]; score=np.minimum(s,30)-.12*np.hypot(a-a.mean(),b-b.mean()); k=np.argmax(score); r[int(v)]=(int(b[k])*2,int(a[k])*2,int(len(a)*4),int(s[k])*2)
    return r
an=anchors(np.arange(N))
for i,p in enumerate(prov): p['ax'],p['ay'],p['area'],p['rad']=an[i]
sa=anchors(np.arange(S0,S0+len(SEAS)))
# ---------- arcs ----------
G=np.full((H+2,W+2),-1,np.int32); G[1:-1,1:-1]=L
from collections import defaultdict
nb=defaultdict(list)
ys,xs=np.nonzero(G[:,1:]!=G[:,:-1])   # vertical edges at corner x+1
for y,x in zip(ys.tolist(),xs.tolist()): a=(x+1,y);b=(x+1,y+1); nb[a].append(b); nb[b].append(a)
ys,xs=np.nonzero(G[1:]!=G[:-1])
for y,x in zip(ys.tolist(),xs.tolist()): a=(x,y+1);b=(x+1,y+1); nb[a].append(b); nb[b].append(a)
def sides(a,b):
    (x0,y0),(x1,y1)=a,b
    if x0==x1: y=min(y0,y1); l,r=int(G[y,x0-1]),int(G[y,x0]); return (r,l) if y1>y0 else (l,r)
    x=min(x0,x1); u,d=int(G[y0-1,x]),int(G[y0,x]); return (u,d) if x1>x0 else (d,u)
nodes={k for k,v in nb.items() if len(v)!=2}; used=set(); arcs=[]
def walk(a,b):
    path=[a,b]; used.add((a,b)); used.add((b,a))
    while b not in nodes and b!=path[0]:
        q=nb[b]; c=q[0] if q[0]!=path[-2] else q[1]; used.add((b,c));used.add((c,b)); path.append(c); b=c
    return path
for a in list(nodes):
    for b in nb[a]:
        if (a,b) not in used: arcs.append(walk(a,b))
for a in list(nb):
    if a not in nodes:
        for b in nb[a]:
            if (a,b) not in used: arcs.append(walk(a,b))
def dp(P,tol):
    keep=np.zeros(len(P),bool); keep[0]=keep[-1]=True; st=[(0,len(P)-1)]
    while st:
        a,b=st.pop()
        if b<=a+1: continue
        d=P[b]-P[a]; q=P[a+1:b]-P[a]; L_=np.hypot(*d)
        e=np.abs(d[0]*q[:,1]-d[1]*q[:,0])/L_ if L_>1e-6 else np.hypot(q[:,0],q[:,1])
        k=int(np.argmax(e))
        if e[k]>tol: k+=a+1; keep[k]=True; st+=[(a,k),(k,b)]
    return P[keep]
out=[];Q=2
for path in arcs:
    l,r=sides(path[0],path[1]); P=np.array(path,float)-1; loop=path[0]==path[-1]
    ss=l>=S0 and r>=S0; win=(9 if ss else 2); it=(4 if ss else 2)
    if len(P)>5 and not(l==-1 or r==-1):
        for _ in range(it):
            R=P.copy(); m=len(P); c=np.zeros_like(P); w=np.zeros(m)
            for s in range(-win,win+1):
                if loop: c+=P[(np.arange(m)+s)%(m-1)]; w+=1
                else:
                    j=np.arange(m); ok=(j+s>=0)&(j+s<m)&(np.minimum(j,m-1-j)>=abs(s)); c[ok]+=P[j[ok]+s]; w[ok]+=1
            P=c/w[:,None]
            if loop: P[-1]=P[0]
            else: P[0],P[-1]=R[0],R[-1]
    P=dp(P,1.6 if ss else .55 if (l>=S0-1 or r>=S0-1) else .7)
    if loop and len(P)<4: continue
    out.append((l,r,np.round(P*Q).astype(int)))
print('arcs',len(out),'verts',sum(len(a[2]) for a in out))
# ---------- adjacency ----------
blen=defaultdict(float)
for l,r,P in out: blen[(min(l,r),max(l,r))]+=np.hypot(*np.diff(P,axis=0).T).sum()/Q
adj=[set() for _ in range(N)]; seas=[set() for _ in range(N)]; sadj=[set() for _ in SEAS]
for (a,b),v in blen.items():
    if a<0: continue
    if b<N and a<N and v>=5: adj[a].add(b);adj[b].add(a)
    elif a<N and b>=S0 and v>=6: seas[a].add(b-S0)
    elif a>=S0 and b>=S0 and v>=3: sadj[a-S0].add(b-S0);sadj[b-S0].add(a-S0)
ix={p['n']:i for i,p in enumerate(prov)}; sn={s[0]:i for i,s in enumerate(SEAS)}
cross=[("İstanbul","Bursa"),("Çanakkale","Edirne"),("Catania","Reggio"),("København","Odense"),("Odense","Esbjerg"),("Simferopol","Krasnodar"),("Sinai","Suez"),("Lárisa","Athína"),("Kalámai","Athína")]
strait=[]
for a,b in cross:
    a,b=ix[a],ix[b]
    if b not in adj[a]: adj[a].add(b);adj[b].add(a);strait.append([a,b])
for a,b in (("Aegean Sea","Sea of Marmara"),("Sea of Marmara","Black Sea"),("Black Sea","Sea of Azov"),("Eastern Mediterranean","Red Sea"),("Skagerrak","Western Baltic"),("Gulf of Cádiz","Alboran Sea"),("US East Coast","North Atlantic"),("US East Coast","Mid-Atlantic"),("Tyrrhenian Sea","Ionian Sea"),("Barents Sea","White Sea")):
    sadj[sn[a]].add(sn[b]);sadj[sn[b]].add(sn[a])
for i,p in enumerate(prov):
    if p.get('p') and not seas[i]:
        d=[math.hypot(p['ax']-s[0],p['ay']-s[1]) for s in seap]; print('port without sea',p['n']); del p['p']
    if not adj[i] and not seas[i]: print('isolated',p['n'])
# reachability by land for a sanity report
seen=set();st=[ix['Berlin']]
while st:
    a=st.pop()
    if a in seen: continue
    seen.add(a); st+=adj[a]
print('not land-linked to Berlin:',[p['n'] for i,p in enumerate(prov) if i not in seen and p['o']!='USA'])
# ---------- relief image ----------
RW=1500; RH=round(RW*H/W); sc_=RW/W
RANGES=[(1.0,26,"6.5,44.2 7,45.6 8.5,46.4 10.5,46.8 12.5,47.1 14.5,47"),(.75,18,"-1.5,43 0.5,42.7 2.4,42.5"),(.75,24,"18.5,49.3 20.5,49.2 23,48.8 25,47.8 25.8,46.6 25.4,45.5 23.5,45.4 22.3,45"),
(.9,34,"6.5,59.5 8,61.5 10.5,62.5 13.5,65 16.5,67.5 19,68.7 23,69.5"),(1.0,24,"39.5,44 42,43.3 44.5,42.8 47,41.8"),(.6,14,"8.8,44.5 11,44.1 13,42.8 14,41.8 15.7,40.4 16.3,39"),(.7,24,"14.5,45.7 16.5,44.3 18.5,43.3 20,42.3"),
(.65,14,"22.8,43.3 25,42.7 27,42.8"),(.7,18,"20.8,41.3 21.2,40 21.8,38.8 22.3,37.6"),(.55,16,"23.4,41.8 24.5,41.6"),(.85,30,"-8.5,30.8 -6,32 -4,33.2 -1,34 3,35 6,35.6 8.5,36"),(.8,26,"29.5,37 32,36.9 34.5,37.4 37,38 40,38.6 43,38.8"),(.75,20,"33,41 36,40.7 39,40.6 42,41"),
(1.0,40,"44.5,37.5 46.5,35 49,32.8 52,30.5 55,28.5"),(.9,20,"48.5,37.3 51,36 53.5,36.1 57,37"),(.6,26,"58.5,52 58,55 59,58 59.5,61 61,65 64,68"),(.6,14,"-8,42.8 -5.5,43 -3.5,43"),(.7,14,"-5,36.9 -3.2,37.2 -1.8,37.9"),(.5,14,"-6.5,40.3 -4.5,40.7 -3,41.2"),(.45,18,"-2.5,41.8 -1.2,40.5"),
(.5,22,"2.5,44.5 3,45.5 3.8,45.8"),(.42,14,"13.2,50.4 15.5,50.8 17,50.2"),(.4,14,"12.5,49.4 13.8,48.8"),(.6,18,"-5.5,56.8 -4.2,57.2 -3.5,57"),(.35,12,"-2.3,53.6 -2.4,54.8"),(.4,12,"-3.7,51.9 -3.9,52.9"),(.4,10,"7.1,47.9 7.3,48.7"),(.42,10,"8.1,47.8 8.4,48.7"),
(.55,12,"35.8,33.3 36.2,34.5"),(.55,24,"35.5,28.5 37.5,26.5"),(.4,9,"33.8,44.6 35.2,44.9"),(.55,10,"9,41.8 9.1,42.6"),(.45,12,"9.2,39.8 9.2,40.7"),(.5,24,"44,40.5 46,39.6"),(.6,26,"52,33 56,31 58,30"),(.5,8,"14,37.8 15,37.9"),(.5,7,"24,35.3 25.5,35.1"),(.35,30,"5,24 9,25"),(.45,18,"-19.5,64.6 -16,64.8"),(.45,18,"33,28.6 34,28.5"),(.4,20,"-9,53.4 -9.6,52"),(.3,24,"44,48 46,51")]
def arr(cell,o,s,g=.5): return fbm(RW,RH,cell,o,s,g)
ry,rx=np.mgrid[0:RH,0:RW].astype(np.float32)
hgt=np.zeros((RH,RW),np.float32); wob=(arr(40,3,70)-.5)*30; wob2=(arr(40,3,75)-.5)*30
def rng_line(q,h,wd):
    global hgt
    q=q*sc_; lo=np.maximum(q.min(0)-wd*3,0).astype(int); hi=(q.max(0)+wd*3).astype(int); s=(slice(lo[1],min(hi[1],RH)),slice(lo[0],min(hi[0],RW)))
    if s[0].start>=s[0].stop or s[1].start>=s[1].stop: return
    x=rx[s]+wob[s];y=ry[s]+wob2[s]; d=np.full(x.shape,1e9,np.float32)
    for a,b in zip(q[:-1],q[1:]):
        v=b-a; t=np.clip(((x-a[0])*v[0]+(y-a[1])*v[1])/(v@v+1e-6),0,1); d=np.minimum(d,np.hypot(x-a[0]-t*v[0],y-a[1]-t*v[1]))
    hgt[s]=np.maximum(hgt[s],h*np.exp(-(d/(wd*sc_*1.15))**2))
for h,wd,s in RANGES: rng_line(dens(coast.pts(s),proj,False),h,wd)
rng_line(dens(coast.pts("-84.5,34.5 -80,38.5 -76,41.5 -71.5,44.5"),usproj,False),.5,14)
rid=0;a=1;t=0
for o,c in enumerate((26,13,6.5,3.4)): rid=rid+a*(1-np.abs(noise(RW,RH,c,90+o)*2-1)); t+=a; a*=.55
rid/=t
terr=np.array([{'p':0,'f':1,'h':2,'m':3,'u':0,'d':4,'s':5}[p['t']] for p in prov]+[0])
yi=np.clip((ry/sc_).astype(int),0,H-1); xi=np.clip((rx/sc_).astype(int),0,W-1); rl=lab[yi,xi]; rt=terr[rl]; rland=land[yi,xi]
def blur(a,r):
    for ax in (0,1):
        p=np.pad(a,[(r+1,r) if i==ax else (0,0) for i in (0,1)],'edge'); c=np.cumsum(p,ax,dtype=np.float64)
        a=((c[2*r+1:]-c[:-2*r-1]) if ax==0 else (c[:,2*r+1:]-c[:,:-2*r-1]))/(2*r+1)
    return a.astype(np.float32)
hill=blur(blur((rt==2).astype(np.float32)*.16+(rt==3)*.3,9),9)
E=(np.maximum(hgt,hill))*(.35+.95*rid**1.6)+.05*arr(9,3,60)
dune=arr(14,3,64); E+=blur((rt==4).astype(np.float32),8)*np.abs(np.sin((rx*.35+ry*.16)+dune*14))*.02
gx=np.gradient(E,axis=1);gy=np.gradient(E,axis=0); sh=np.clip(.5+(-(gx+gy))*3.4*-1*-1,0,1)
sh=np.clip(.5+(gx*1+gy*1)*3.2+(E-.12)*.10,0.04,.98)
lm=rland.astype(np.float32); depth=1-(blur(lm,4)*.45+blur(lm,14)*.3+blur(blur(lm,34),20)*.5)
fm=blur(((rt==1)|(rt==5)).astype(np.float32),6)*(arr(5,2,66)>.5)*.75+blur(((rt==1)).astype(np.float32),10)*.25
img=np.stack([sh,np.clip(depth,0,1),np.clip(fm,0,1)],2); img=(img*255).astype(np.uint8)
tmp=tempfile.mkdtemp(); raw=tmp+'/r.rgb'; open(raw,'wb').write(img.tobytes())
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{RW}x{RH}','-i',raw,'-c:v','mjpeg','-q:v','4','-pix_fmt','yuvj444p',tmp+'/r.jpg'],check=True)
jpg=open(tmp+'/r.jpg','rb').read(); print('relief',len(jpg)//1024,'KB')
# ---------- emit ----------
provarcs=[[] for _ in range(N)]; lakes=[]; lines=[]
for k,(l,r,P) in enumerate(out):
    if l<N and l>=0: provarcs[l].append(k+1)
    if 0<=r<N: provarcs[r].append(-(k+1))
def code(P):
    d=np.concatenate([P[:1],np.diff(P,axis=0)]).ravel(); return d.tolist()
flat=[]; meta=[]
for l,r,P in out: meta+=[l,r,len(P)]; flat+=code(P)
b64=lambda a,t:base64.b64encode(np.array(a,t).tobytes()).decode()
PO=[]
for i,p in enumerate(prov):
    PO.append([p['n'],p['o'],p['t'],p['v'],p['ax'],p['ay'],p['rad'],p['area'],p['i'],p.get('c',0),p.get('m',0),p.get('d',0),p.get('F',0),p.get('p',0),p.get('r',0),p.get('cl',0),sorted(adj[i]),sorted(seas[i]),provarcs[i],int(sx[i]),int(sy[i])])
data=dict(W=W,H=H,Q=Q,S0=S0,prov=PO,seas=[[s[0],*sa.get(S0+i,(seap[i][0],seap[i][1],0,0))[:2],sorted(sadj[i])] for i,s in enumerate(SEAS)],caps={t:ix[c] for t,c in caps.items()},strait=strait,meta=b64(meta,'<i2'),arcs=b64(flat,'<i2'),us=[UX-22,UY-14,304,292],relief='data:image/jpeg;base64,'+base64.b64encode(jpg).decode())
s='// Generated by tools/build_map.py - do not edit by hand.\nconst MAP='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n'
open(ROOT+'/src/mapdata.js','w',encoding='utf8').write(s); print('mapdata',len(s)//1024,'KB')
# ---------- quick preview ----------
cols=np.random.default_rng(3).integers(70,230,(60,3)); tg=list(caps); oc=np.array([cols[tg.index(p['o'])] for p in prov]+[[40,70,100]])
pv=oc[lab].astype(float); pv[~land]=np.array([38,62,84])+ (sea[~land][:,None]%4)*5
e=np.zeros((H,W),bool); e[1:]|=L[1:]!=L[:-1]; e[:,1:]|=L[:,1:]!=L[:,:-1]; pv[e]*=.55
pv=pv.clip(0,255).astype(np.uint8); open(tmp+'/p.rgb','wb').write(pv.tobytes())
if len(sys.argv)>1: subprocess.run(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-i',tmp+'/p.rgb','-vf','scale=1700:-1',sys.argv[1]],check=True); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',tmp+'/r.jpg',sys.argv[1].replace('.png','_r.png')],check=True)
