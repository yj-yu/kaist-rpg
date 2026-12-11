# usage: python3 targets.py <name> <lat> <lon>  -> osm/<name>-targets.json (OSM 건물 정면 + 도로 표본)
import sys,json,math,subprocess,os,xml.etree.ElementTree as ET
name,lat0,lon0=sys.argv[1],float(sys.argv[2]),float(sys.argv[3])
kx=111320*math.cos(math.radians(36.37)); ky=110574
dl=0.0055; dlo=0.0068
f=f'osm/{name}.osm'; os.makedirs('osm',exist_ok=True)
if not os.path.exists(f):
    subprocess.run(['curl','-sS','-m','150','-o',f,f'https://api.openstreetmap.org/api/0.6/map?bbox={lon0-dlo},{lat0-dl},{lon0+dlo},{lat0+dl}'],check=True)
r=ET.parse(f).getroot()
nodes={n.get('id'):(float(n.get('lat')),float(n.get('lon'))) for n in r.iter('node')}
B=[];W=[]
for w in r.iter('way'):
    t={x.get('k'):x.get('v') for x in w.iter('tag')}
    pts=[nodes[n.get('ref')] for n in w.iter('nd') if n.get('ref') in nodes]
    if 'building' in t and len(pts)>=3:
        lat=sum(p[0] for p in pts)/len(pts); lon=sum(p[1] for p in pts)/len(pts); a=0
        for i in range(len(pts)):
            x1,y1=pts[i][1]*kx,pts[i][0]*ky; x2,y2=pts[(i+1)%len(pts)][1]*kx,pts[(i+1)%len(pts)][0]*ky; a+=x1*y2-x2*y1
        B.append(dict(kind='building',name=t.get('name'),osm='w'+w.get('id'),lat=round(lat,6),lon=round(lon,6),area=round(abs(a)/2),levels=t.get('building:levels')))
    h=t.get('highway')
    if h in ('trunk','primary','secondary','tertiary','residential','living_street','pedestrian','unclassified'): W.append((h,t.get('name'),pts,w.get('id')))
rank={'trunk':0,'primary':0,'secondary':1,'tertiary':2,'pedestrian':3,'living_street':3,'residential':4,'unclassified':4}
dense=[]
for h,n,pts,i in W:
    for a,b in zip(pts,pts[1:]):
        L=math.hypot((b[1]-a[1])*kx,(b[0]-a[0])*ky); k=max(1,int(L/10))
        for j in range(k): dense.append((a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k,rank[h]))
T=[b for b in B if (b['name'] and b['area']>=400) or b['area']>=1500]
T=sorted(T,key=lambda b:-b['area'])[:70]
for o in T:
    R=math.sqrt(o['area'])/2;best=None
    for la,lo,rk in dense:
        d=math.hypot((lo-o['lon'])*kx,(la-o['lat'])*ky)
        if d<R+15 or d>R+130: continue
        s=rk*25+d
        if best is None or s<best[0]: best=(s,la,lo)
    if best: o['view']=[round(best[1],6),round(best[2],6)]
S=[];seen=[]
for h in ['trunk','primary','secondary','tertiary','pedestrian','living_street','residential']:
    sp={'trunk':200,'primary':200,'secondary':170,'tertiary':150}.get(h,140)
    for hh,n,pts,i in W:
        if hh!=h: continue
        for a,b in zip(pts,pts[1:]):
            dx=(b[1]-a[1])*kx;dy=(b[0]-a[0])*ky;L=math.hypot(dx,dy)
            if L<1: continue
            for j in range(int(L//sp)+1):
                la=a[0]+(b[0]-a[0])*min(1,j*sp/L); lo=a[1]+(b[1]-a[1])*min(1,j*sp/L)
                x,y=lo*kx,la*ky
                if any(math.hypot(x-sx,y-sy)<sp*0.7 for sx,sy in seen): continue
                seen.append((x,y)); S.append(dict(kind='street',road=n,highway=h,way='w'+i,lat=round(la,6),lon=round(lo,6),bearing=round((math.degrees(math.atan2(dx,dy))+360)%360,1)))
S=S[:90]
for s in S: s['tid']=f"{name}-s-{s['lat']}_{s['lon']}"
json.dump(T+S,open(f'osm/{name}-targets.json','w'),ensure_ascii=False)
print(name,len(T),len(S))
