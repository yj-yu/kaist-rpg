"""Build the two Yuseong districts from fetch_districts.py inputs (Shapely 2, Pillow, NumPy)."""
import csv
import json
import math
import sys
from collections import Counter, defaultdict
from pathlib import Path
from xml.etree import ElementTree as ET

import numpy as np
from PIL import Image
from shapely.geometry import LineString, Point, Polygon, box, shape
from shapely.ops import nearest_points, polygonize, unary_union
from shapely.strtree import STRtree
from shapely.geometry.polygon import orient as winding

from build_road_data import DATA, KX, LAT, LON, ROOT, compact, properties, road_key, tags

raw = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "data/raw/districts"
out = ROOT / "content/districts"
out.mkdir(exist_ok=True)
def xy(lon, lat):
    return [round((lon-LON)*KX, 1), round((LAT-lat)*110574, 1)]

def ring(coords):
    return [xy(*p) for p in list(coords.coords)[:-1]]

districts = [shape(json.loads((raw/f"{name}-dong.json").read_text())["geometry"])
             for name in ("Eoeun", "Gung")]
extent = unary_union(districts)
campus = unary_union([Polygon(p) for p in DATA["campus"]])
nodes, ways, relations = {}, {}, {}
for path in sorted(raw.glob("*.osm")):
    for el in ET.parse(path).getroot():
        key = el.get("id")
        if el.tag == "node":
            nodes[key] = ((float(el.get("lon")), float(el.get("lat"))), tags(el))
        elif el.tag == "way":
            ways[key] = ([n.get("ref") for n in el.findall("nd")], tags(el))
        elif el.tag == "relation":
            relations[key] = ([(m.get("ref"), m.get("role")) for m in el.findall("member") if m.get("type")=="way"], tags(el))

def polygon_parts(g):
    if g.is_empty:
        return []
    if g.geom_type == "Polygon":
        return [g]
    return [p for part in getattr(g,"geoms",[]) for p in polygon_parts(part)]

# Preserve every campus sample post. Only the newly exposed cells carry new elevations.
x0,z0,x1,z1 = DATA["bounds"]
side=DATA["hm"]["n"]
dx,dz=(x1-x0)/(side-1),(z1-z0)/(side-1)
west,south,east,north=extent.bounds
xmin,zmin=xy(west,north); xmax,zmax=xy(east,south)
left=max(0,math.ceil((x0-xmin+17)/dx)); top=max(0,math.ceil((z0-zmin+17)/dz))
right=max(0,math.ceil((xmax-x1+17)/dx)); bottom=max(0,math.ceil((zmax-z1+17)/dz))
cols,rows=left+side+right,top+side+bottom
bounds=[x0-dx*left,z0-dz*top,x1+dx*right,z1+dz*bottom]
tiles={}
for p in raw.glob("dem-*.png"):
    _,tx,ty=p.stem.split("-")
    a=np.asarray(Image.open(p).convert("RGB"),dtype=float)
    tiles[int(tx),int(ty)]=a[:,:,0]*256+a[:,:,1]+a[:,:,2]/256-32768

def elevation(x,z):
    lat,lon=LAT-z/110574,LON+x/KX
    u=(lon+180)/360*32768; v=(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*32768
    a=tiles[int(u),int(v)]; fx=(u%1)*256; fy=(v%1)*256
    i,j=min(254,int(fx)),min(254,int(fy)); tx,ty=fx-i,fy-j
    return round(10*((1-ty)*((1-tx)*a[j,i]+tx*a[j,i+1])+ty*((1-tx)*a[j+1,i]+tx*a[j+1,i+1])))
heights=[elevation(bounds[0]+c*dx,bounds[1]+r*dz) for r in range(rows) for c in range(cols)
         if not (top<=r<top+side and left<=c<left+side)]
town={"grid":{"bounds":bounds,"cols":cols,"rows":rows,"left":left,"top":top,"dm":heights},
      "b":[],"r":[],"a":[],"crossings":[],"humps":[],"labels":[],"furniture":[]}

# Use complete rings for multipolygons, including courtyards. Incomplete members are never closed across a block.
seen_members=set()
outlines=[]
for rid,(members,t) in relations.items():
    if t.get("type")!="multipolygon" or "building" not in t: continue
    def joined(role):
        segments=[LineString([nodes[i][0] for i in ways[w][0]]) for w,r in members if w in ways and (r or "outer")==role and len(ways[w][0])>1]
        return unary_union(list(polygonize(segments)))
    p=joined("outer").difference(joined("inner"))
    for i,part in enumerate(polygon_parts(p)):
        outlines.append((f"r{rid}-{i}",t,part))
    if not p.is_empty: seen_members.update(w for w,r in members if r!="inner")

for wid,(ids,t) in ways.items():
    if wid not in seen_members and t.get("building") not in (None,"no") and len(ids)>=4 and ids[0]==ids[-1]:
        outlines.append((int(wid),t,Polygon([nodes[i][0] for i in ids])))

roadkeys={road_key(r["t"],r["p"]) for r in DATA["r"]}
areakeys={(a["t"],frozenset(tuple(p) for p in a["p"])) for a in DATA["a"]}
street_lines=[]; rights_of_way=[]
streams=[]
land_types={"park","grass","forest","wood","scrub","grassland","garden","meadow","parking","recreation_ground","playground","pitch","track","bicycle_parking","residential","commercial","retail"}
street_types={"secondary","primary","tertiary","unclassified","residential","living_street","pedestrian","service"}
for wid,(ids,t) in ways.items():
    if len(ids)<2: continue
    coords=[nodes[i][0] for i in ids]; line=LineString(coords)
    if not extent.intersects(line):continue
    if t.get("waterway")=="stream" and t.get("name")=="반석천":
        segment=LineString([xy(*p) for p in coords]).intersection(box(*bounds))
        if not segment.is_empty:streams.append(segment)

    pts=[xy(*p) for p in coords]
    typ=t.get("highway")
    if typ:
        if not t.get("indoor") and typ in street_types and t.get("area")!="yes" and not t.get("tunnel"):
            centreline=LineString(pts);street_lines.append(centreline)
            tag=properties(t)
            default_width={"primary":14,"secondary":11,"tertiary":7,"residential":5.4,"service":4,"living_street":4.8,"pedestrian":5}
            width=tag.get("width") or (tag.get("lanes",0)*3.12) or default_width.get(typ,5)
            rights_of_way.append(centreline.buffer(width/2+1.1))
        elif typ in ("footway","cycleway","steps","path") and not t.get("indoor"):
            rights_of_way.append(LineString(pts).buffer(1.4))
        key=road_key(typ,pts)
        if key not in roadkeys and t.get("indoor")!="yes":
            clipped=LineString(pts).intersection(box(*bounds))
            parts=[clipped] if clipped.geom_type=="LineString" else [g for g in getattr(clipped,"geoms",[]) if g.geom_type=="LineString"]
            for part in parts:
                if part.length<.4:continue
                town["r"].append({"t":typ,"p":[[round(x,1),round(z,1)] for x,z in part.coords],"n":t.get("name"),"tu":int(t.get("tunnel") in ("yes","building_passage")),"tags":properties(t)})
            roadkeys.add(key)
    elif ids[0]==ids[-1] and "building" not in t:
        use=next((t[k] for k in ("leisure","natural","landuse","amenity") if t.get(k) in land_types),None)
        key=use,frozenset(tuple(p) for p in pts[:-1])
        if use and key not in areakeys:
            town["a"].append({"t":use,"p":pts[:-1],"n":t.get("name"),"tags":{k:t[k] for k in ("sport","parking","surface") if k in t}})
            areakeys.add(key)

# Banseokcheon is mapped as a centreline at this crossing. Its low-water width is approximate.
if streams:
    channel=unary_union(streams).buffer(7,quad_segs=2,cap_style="flat",join_style="round").intersection(box(*bounds))
    for part in polygon_parts(channel):
        town["a"].append({"t":"water","n":"반석천","p":[[round(x,1),round(z,1)] for x,z in list(part.exterior.coords)[:-1]],
                          "tags":{"districtStream":True}})
existing={b["osm"]:b for b in DATA["b"] if b.get("osm")}
pois=[]
for coord,t in nodes.values():
    point=Point(coord)
    if not extent.covers(point):continue
    x,z=xy(*coord)
    if not campus.covers(Point(x,z)):
        fixture=("stop" if t.get("highway")=="bus_stop" or t.get("public_transport")=="platform" and t.get("bus")=="yes" else
                 "bollard" if t.get("barrier")=="bollard" else "bench" if t.get("amenity")=="bench" else None)
        if fixture:town["furniture"].append([fixture,x,z,t.get("name","")])
        if t.get("highway")=="crossing":town["crossings"].append({"x":x,"z":z,**properties(t)})
        if t.get("traffic_calming") in ("bump","hump","table","cushion"):town["humps"].append({"x":x,"z":z,"kind":t["traffic_calming"]})
        if t.get("name") and (t.get("shop") or t.get("amenity") in ("restaurant","cafe","fast_food","pharmacy","bar","bank","clinic","pub")):
            pois.append((Point(x,z),t["name"]))

occupied=[Polygon(b["p"]).buffer(0) for b in DATA["b"]]
records=[]
for osm,t,p in outlines:
    if not p.is_valid:p=p.buffer(0)
    if p.is_empty or not extent.covers(p.representative_point()):continue
    for part in polygon_parts(p):
        ground=Polygon(ring(part.exterior),[ring(h) for h in part.interiors]).buffer(0)
        if ground.geom_type!="Polygon" or ground.area<2:continue
        occupied.append(ground)
        if campus.covers(ground.representative_point()) or existing.get(osm,{}).get("in"):continue
        # A building kept without an OSM ID in the old extract still keeps its save index.
        records.append((osm,t,ground,"osm"))
old_rings={frozenset(tuple(q) for q in b["p"]):i for i,b in enumerate(DATA["b"]) if not b.get("osm") and not b["in"]}
spatial=STRtree(occupied)
by_id=defaultdict(list)
for t,g in json.loads((raw/"extra.json").read_text()):
    if t.get("is_underground"):continue
    by_id[t["id"]].append(shape(g))
for uid,parts in sorted(by_id.items()):
    for i,p in enumerate(polygon_parts(unary_union(parts))):
        if not extent.covers(p.representative_point()):continue
        poly=Polygon(ring(p.exterior),[ring(h) for h in p.interiors]).buffer(0)
        if poly.geom_type!="Polygon" or poly.area<8 or campus.covers(poly.representative_point()):continue
        if any(poly.intersection(occupied[j]).area>min(poly.area,occupied[j].area)*.16 for j in spatial.query(poly)):continue
        records.append((uid+(f"-{i}" if i else ""),{},poly,"overture"))

premises=[]
with (raw/"stores.csv").open(encoding="utf-8-sig") as stream:
    for row in csv.DictReader(stream):
        if row["법정동코드"] not in ("3020012200","3020012300"):continue
        name=row["상호명"].strip()
        if not name:continue
        pt=Point(xy(float(row["경도"]),float(row["위도"])))
        floor=row["층정보"]
        number=int(floor) if floor.isdigit() and 0<int(floor)<40 else 0
        # Business registration also covers home offices. Only customer-facing uses get a street sign.
        display=row["상권업종대분류명"] in ("음식","소매","예술·스포츠","보건의료","수리·개인")
        address=row["도로명주소"].removeprefix("대전광역시 유성구 ")
        premises.append((pt,name,number,display,address,row["건물명"],row["건물관리번호"]))
address_points=STRtree([p[0] for p in premises])
roads=STRtree(street_lines)
shops=STRtree([p for p,_ in pois])

# Where both footprint sources are silent, keep a small, explicitly estimated envelope around
# a documented business building. Shrink it to clear mapped roads, paths and neighbours.
structures=occupied+[poly for _,_,poly,_ in records]
reserved=structures+rights_of_way+[Polygon(a["p"]).buffer(0) for a in DATA["a"]+town["a"]
                                    if a["t"] in ("water","parking","pitch","playground","garden") and len(a["p"])>=3]
blockers=STRtree(reserved)
addresses={}
for pt,_,_,_,_,_,code in premises:
    if code and extent.covers(Point(LON+pt.x/KX,LAT-pt.y/110574)) and not campus.covers(pt):
        addresses.setdefault(code,pt)
seeds=list(addresses.values());seed_tree=STRtree(seeds)
for j,(code,pt) in enumerate(addresses.items()):
    if len(blockers.query(pt.buffer(2),predicate="intersects")):continue
    road=street_lines[roads.nearest(pt)]
    t=road.project(pt);a=road.interpolate(max(0,t-1));b=road.interpolate(min(road.length,t+1))
    angle=math.atan2(b.y-a.y,b.x-a.x);cs,sn=math.cos(angle),math.sin(angle)
    other=seed_tree.query(pt.buffer(26))
    separation=min((pt.distance(seeds[k]) for k in other if k!=j),default=26)
    radius=min(9.5,separation*.47)
    # The envelope fits inside that radius, including corners; adjacent estimates cannot overlap.
    for factor in (1,.8,.6):
        w,h=radius*.75*factor,radius*.65*factor
        if min(w,h)<2.4:break
        poly=Polygon([(round(pt.x+x*cs-z*sn,1),round(pt.y+x*sn+z*cs,1)) for x,z in [(-w,-h),(w,-h),(w,h),(-w,h)]])
        if not len(blockers.query(poly,predicate="intersects")):
            records.append(("addr-"+code,{},poly,"address"));break

# Two observed corner buildings use chamfered frontages. The original address
# envelope at no. 45 missed the intersection; no. 25 was absent altogether.
redbutton = "addr-3020012200104100001011070"
gymred = "addr-3020012200104100013011006"
corners = {
    redbutton: [(-992.4,797.5),(-979.4,797.5),(-977.2,799.7),(-977.3,820.2),(-992.4,820.2)],
    gymred: [(-1004.0,897.5),(-977.5,897.5),(-977.5,904.0),(-979.0,905.4),(-1004.0,905.3)]
}
records = [(uid,t,Polygon(corners[uid]) if uid in corners else poly,source)
           for uid,t,poly,source in records]
if not any(uid == gymred for uid,_,_,_ in records):
    records.append((gymred,{},Polygon(corners[gymred]),"address"))

# Grow only estimated envelopes, one wall at a time. A circumscribed
# circle undersized narrow lots even when the whole frontage was clear.
estimates = {i: poly for i,(uid,_,poly,src) in enumerate(records) if src=="address"}
possible = STRtree([p.buffer(15).envelope for p in estimates.values()])
keys = list(estimates)
for step in range(12):
    for i,poly in estimates.items():
        if records[i][0] in corners:continue
        for edge in range(4):
            pts=list(estimates[i].exterior.coords)[:-1]
            a,c=pts[edge],pts[(edge+1)%4]
            dx,dz=c[0]-a[0],c[1]-a[1];length=math.hypot(dx,dz)
            for k in (edge,(edge+1)%4):
                x,z=pts[k];pts[k]=(round(x+.6*dz/length,1),round(z-.6*dx/length,1))
            candidate=Polygon(pts)
            if len(blockers.query(candidate,predicate="intersects")):continue
            if any(keys[j]!=i and candidate.distance(estimates[keys[j]])<.65 for j in possible.query(candidate)):continue
            estimates[i]=candidate
for i,poly in estimates.items():
    uid,t,_,src=records[i]
    records[i]=(uid,t,poly,src)

def number(t,k):
    try:return float(str(t[k]).removesuffix(" m"))
    except (KeyError,ValueError):return None

def orient(poly):
    # A street-facing wall needs both clear frontage and an outward normal towards the nearest road.
    pts=list(poly.exterior.coords)[:-1];scores=[]
    for i,(ax,az) in enumerate(pts):
        bx,bz=pts[(i+1)%len(pts)];mid=Point((ax+bx)/2,(az+bz)/2);l=math.hypot(bx-ax,bz-az)
        road=street_lines[roads.nearest(mid)];dst=nearest_points(mid,road)[1]
        tx,tz=dst.x-mid.x,dst.y-mid.y;distance=math.hypot(tx,tz)
        alignment=((bz-az)*tx-(bx-ax)*tz)/max(.01,l*distance)
        scores.append(max(0,alignment)*min(16,l)/(3+distance))
    return int(np.argmax(scores))

for uid,t,poly,source in sorted(records,key=lambda r:(r[0]==gymred,str(r[0]))):
    poly=winding(poly,sign=1)
    marker=poly.representative_point()
    district=0 if districts[0].covers(Point(LON+marker.x/KX,LAT-marker.y/110574)) else 1
    local_shops=sorted({pois[j][1] for j in shops.query(poly,predicate="covers")})
    matched=[premises[j] for j in address_points.query(poly,predicate="covers")]
    documented=sorted({q[1] for q in matched if q[2]==1 and q[3]})
    local_shops=sorted(set(documented+local_shops))
    upper=sorted({(q[2],q[1]) for q in matched if q[3] and q[2]>1})
    name=t.get("name","") or next((v for v,_ in Counter(q[5] for q in matched if q[5]).most_common(1)),"")
    typ=t.get("building");levels=number(t,"building:levels");height=number(t,"height")
    if typ=="dormitory" and not levels:style="housing"
    elif typ in ("apartments","dormitory") or (name.isdigit() and district==0):style="tower" if (levels or 12)>=7 else "housing"
    elif typ in ("university","school","college","public","civic","office","hospital","kindergarten","fire_station") or any(q in name for q in ("대학","연구","구청","의회","학관","교육","도서관","박물관")):style="civic"
    elif local_shops or typ in ("commercial","retail","supermarket"):style="shop"
    elif typ in ("shed","roof","garage","garages","warehouse","industrial","guardhouse") or poly.area<36:style="utility"
    else:style="housing"
    floors=int(levels or (max(1,round(height/3.4)) if height else {"tower":15,"civic":4,"shop":3,"housing":3 if poly.area>78 else 2,"utility":1}[style]))
    if not levels and not height and matched:
        floors=max(floors,max(q[2] for q in matched))
    b={"osm":uid,"district":district,"style":style,"p":[list(v) for v in list(poly.exterior.coords)[:-1]],"c":[round(marker.x,1),round(marker.y,1)],"n":name,"fl":floors,
       "h":round(height or floors*(3.1 if style=="tower" else 3.45)+.55,1),"hs":"height" if height else "levels" if levels else "default","in":False,"k":"other","front":orient(poly)}
    key=frozenset(tuple(q) for q in b["p"])
    if source=="address":b["footprintSource"]="address-estimate"
    if key in old_rings:b["legacyIndex"]=old_rings[key]
    if t.get("name:en"):b["en"]=t["name:en"]
    if style=="shop" and upper:b["upper"]=upper
    if matched:b["address"]=Counter(q[4] for q in matched).most_common(1)[0][0]
    if local_shops:b["shops"]=local_shops
    for key,tag in [("col","building:colour"),("rcol","roof:colour"),("mat","building:material"),("roof","roof:shape")]:
        if t.get(tag):b[key]=t[tag]
    entrances = []
    if isinstance(uid,int):
        for node in ways[str(uid)][0][:-1]:
            pos,nt=nodes[node]
            if nt.get("entrance") and nt["entrance"] not in ("no","emergency","exit","staircase"):
                entrances.append((nt.get("entrance")!="main",xy(*pos)))
    if entrances:
        point=Point(sorted(entrances)[0][1]); edges=list(zip(b["p"],b["p"][1:]+b["p"][:1]))
        # An entrance node frequently splits a straight wall. Keep the actual door position.
        b["door"]=list(point.coords[0])
        if style!="shop":b["front"]=min(range(len(edges)),key=lambda i:LineString(edges[i]).distance(point))
    if poly.interiors:b["holes"]=[list(map(list,list(h.coords)[:-1])) for h in poly.interiors]
    if uid==redbutton or uid==gymred:
        # Orient the principal shop windows towards Daehak-ro 151beon-gil.
        b.update(style="shop", fl=5 if uid==redbutton else 7,
                 h=21.8 if uid==redbutton else 25.1, hs="height" if uid==redbutton else "levels",
                 streetModel="rodeo-corner" if uid==redbutton else "gym-red",
                 front=max(range(len(b["p"])),key=lambda i:(b["p"][i][0]+b["p"][(i+1)%len(b["p"])][0])/2))
    elif b.get("address")=="어은로57번길 17" and name=="안녕센터":
        b.update(style="civic",fl=2,h=8.5,hs="levels",front=2,streetModel="annyeong")
    elif b.get("address")=="어은로51번길 50":
        b.update(style="shop",front=2,streetModel="eoeun-corner")
    town["b"].append(b)

# One road name per physical sign location, on the verge at an actual named street junction.
junctions=defaultdict(set)
for ids,t in ways.values():
    if t.get("name") and t.get("highway") in street_types:
        for n in ids:junctions[n].add(t["name"])
signed=set()
for node,names in sorted(junctions.items()):
    if len(names)<2:continue
    coord=nodes[node][0]
    if not extent.covers(Point(coord)):continue
    x,z=xy(*coord)
    if campus.covers(Point(x,z)):continue
    cell=(int(x//75),int(z//75))
    if cell not in signed:
        signed.add(cell);town["labels"].append([x,z,sorted(names)])
(out/"map.json").write_text(compact(town)+"\n")
print(Counter((b["district"],b.get("footprintSource") or ("osm" if isinstance(b["osm"],int) or b["osm"].startswith("r") else "overture")) for b in town["b"]))
print({k:len(v) for k,v in town.items() if isinstance(v,list)}, "grid",cols,rows)
