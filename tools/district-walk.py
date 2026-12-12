"""Pack game-only camera frames into a self-contained, offline street index.

python tools/district-walk.py LOW_DIR tour.html [--high HIGH_DIR] [--walls DIR --index JSON]
Use CIRCUIT=1 STILL=1 with tests/district-survey-views.js. Each input
must be a render directory. Never provide a source photograph directory.
"""
import argparse
import base64
import io
import json
from pathlib import Path
import re
from PIL import Image, ImageStat

def frames(path):
    meta=json.loads((path/"summary.json").read_text())
    if meta.get("errors") or not meta.get("shots"):
        raise ValueError("Incomplete capture")
    out={}
    for s in meta["shots"]:
        key=s["name"]
        if not re.fullmatch(r"(?:walk|wall)-\d{3,}", key) or key in out or s.get("insideBuilding") is not False or s.get("triangles",0)<=0:
            raise ValueError(f"Invalid game camera {key}")
        out[key]=s
    return out

def pack(low,high,output,walls=None,index=None):
    views=frames(low)
    detail=frames(high) if high else {}
    if not detail.keys()<=views.keys():
        raise ValueError("Unknown detail cameras")
    if bool(walls)!=bool(index):
        raise ValueError("Supply walls and index together")
    buildings=[]
    extra=frames(walls) if walls else {}
    if index:
        survey=json.loads(index.read_text())
        if survey["stations"]!=len(views) or {s["name"] for s in survey["shots"]}!=extra.keys():
            raise ValueError("Incomplete camera set")
        town=json.loads((Path(__file__).resolve().parents[1]/"content/districts/map.json").read_text())
        labels={b["osm"]:" ".join([b.get("n") or "",*(b.get("shops") or [])]).strip() for b in town["b"]}
        for b in survey["rows"]:
            camera=b["camera"]
            if camera not in views and (camera not in extra or extra[camera]["osm"]!=b["id"]):
                raise ValueError("Mismatched camera for "+str(b["id"]))
            name=" ".join(filter(None,[b.get("address"),labels.get(b["id"])]))
            buildings.append([b["district"],name,str(b["id"]),camera])
    views.update(extra)
    rows=[]
    for key,v in views.items():
        hd=key in detail
        if hd and any(v[k]!=detail[key][k] for k in ("x","z","eye","bearing","pitch","fov","road")):
            raise ValueError(f"Camera mismatch for {key}")
        data=io.BytesIO()
        with Image.open((high if hd else walls if key in extra else low)/(key+".jpg")) as im:
            im.load()
            if ImageStat.Stat(im.convert("L")).stddev[0]<3:
                raise ValueError(f"Blank camera {key}")
            im.save(data,format="WEBP",quality=88 if hd else 81)
        group=("어은동 건물" if v["district"]==0 else "궁동 건물") if key in extra else v["road"]
        rows.append([group,v["x"],v["z"],round(v["bearing"]%360,1),hd,base64.b64encode(data.getvalue()).decode(),key,v["road"]])
    output.write_text(HTML.replace("__DATA__",json.dumps([rows,buildings],ensure_ascii=False).replace("<",r"\u003c")),encoding="utf-8")

HTML="""<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>궁동과 어은동 거리 순회</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#101919;color:#f5f2e9;font:16px/1.5 system-ui,sans-serif}
main{max-width:1120px;margin:auto;padding:clamp(14px,3vw,36px)}header,nav,.line{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}h1{font-size:clamp(22px,4vw,34px);margin:0;letter-spacing:-.05em}small,p{color:#a8bbb6}small{font-size:13px}select,button{background:#213332;color:#fff;border:1px solid #465955;border-radius:9px;padding:9px 15px;font:inherit;cursor:pointer}
button:hover,button.active{background:#b5e6c0;color:#132c23}figure{margin:16px 0;border:1px solid #415652;border-radius:14px;overflow:hidden;background:#1a2928}
img{display:block;width:100%;aspect-ratio:16/9;object-fit:contain}figcaption{padding:12px 18px}b{color:#c6ebc9}
input[type=range]{display:block;width:100%;accent-color:#a8e0b1;margin:20px 0}
#dots{display:flex;flex-wrap:wrap;gap:6px;margin-top:16px}#dots button{font:14px system-ui;padding:6px 10px}
#search{width:100%;margin:14px 0 0;padding:12px;border:1px solid #496463;border-radius:9px;background:#172322;color:white;font:inherit}#matches{display:grid;gap:4px;margin-top:5px}#matches button{text-align:left}p{font-size:13px}#counter{font-variant-numeric:tabular-nums}
</style><main><header><div><small>KAIST RPG / 대전 유성구</small><h1>궁동과 어은동 거리 순회</h1></div>
<select id="roads" aria-label="도로 선택"></select></header>
<input type="search" id="search" placeholder="건물 검색  /  주소, 상호, 건물 ID" aria-label="건물 찾기"><div id="matches"></div><figure><img id="photo" alt=""><figcaption class="line"><b id="locationName"></b><small id="meta"></small></figcaption></figure>
<nav><button id="prev">← 이전</button><span id="counter" aria-live="polite"></span><button id="next">다음 →</button></nav>
<input type="range" min="1" id="seek" aria-label="전체 지점 이동"><div id="dots"></div>
<p id="note"></p></main><script>
const [rows,buildings]=__DATA__;
const byId=id=>document.getElementById(id);
const names=[...new Set(rows.map(r=>r[0]))];
const roads=byId('roads'),seek=byId('seek');
for(const road of names)roads.add(new Option(road,road));
seek.max=rows.length;
const index=new Map(rows.map((r,i)=>[r[6],i])),search=byId('search'),matches=byId('matches');
search.hidden=!buildings.length;
search.oninput=()=>{
 const norm=s=>s.toLowerCase().replaceAll(' ','');
 const q=norm(search.value);
 matches.replaceChildren();
 if(!q)return;
 const found=buildings.filter(([d,n,id])=>norm(n+' '+id).includes(q));
 if(!found.length)matches.textContent='일치하는 건물이 없습니다.';
 for(const [d,n,id,key] of found.slice(0,8)){
   const btn=document.createElement('button');
   btn.textContent=(d?'궁동':'어은동')+' / '+(n||id)+' / '+key;
   btn.onclick=()=>{show(index.get(key));matches.replaceChildren();search.value=''};
   matches.append(btn);
 }
};
const walk=rows.filter(r=>r[6].startsWith('walk-'));
byId('note').textContent=new Set(walk.map(r=>r[0])).size+'개 도로의 '+walk.length+'개 지점과 건물 보완 시점 '+(rows.length-walk.length)+'개를 게임에서 촬영했습니다. 건물 검색은 평면 시야를 추정해 연결하므로 선택한 건물이 화면 일부에만 보이거나 가릴 수 있습니다. 눈높이 1.65m, 고화질 '+rows.filter(r=>r[4]).length+'개, 나머지는 저사양 미리보기입니다.';
let pos=0;
function show(i){
 pos=(i+rows.length)%rows.length;
 const [road,x,z,deg,hd,img,key,label]=rows[pos];roads.value=road;seek.value=pos+1;
 byId('photo').alt=road+' 게임 화면 '+(pos+1);
 byId('photo').src='data:image/webp;base64,'+img;
 byId('locationName').textContent=road===label?road:road+' / '+label;
 byId('meta').textContent=(hd?'고화질':'미리보기')+' / 방향 '+deg+'° / X '+x+' m, Z '+z+' m';
 byId('counter').textContent=(pos+1)+' / '+rows.length;
 const dots=byId('dots');dots.replaceChildren();
 rows.forEach((r,j)=>{if(r[0]!==road || (key.startsWith("wall-") && Math.abs(j-pos)>12))return;const b=document.createElement('button');b.textContent=j+1;b.onclick=()=>show(j);if(pos===j)b.className='active';dots.append(b)});
}
roads.onchange=()=>show(rows.findIndex(r=>r[0]===roads.value));
seek.oninput=()=>show(Number(seek.value)-1);
byId('prev').onclick=()=>show(pos-1);byId('next').onclick=()=>show(pos+1);
document.onkeydown=e=>{if(['SELECT','INPUT'].includes(e.target.tagName))return;if(e.key==='ArrowLeft')show(pos-1);if(e.key==='ArrowRight')show(pos+1)};
show(0);
</script></html>"""
if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("low",type=Path)
    parser.add_argument("output",type=Path)
    parser.add_argument("--high",type=Path)
    parser.add_argument("--walls",type=Path)
    parser.add_argument("--index",type=Path)
    args=parser.parse_args()
    pack(args.low,args.high,args.output,args.walls,args.index)
