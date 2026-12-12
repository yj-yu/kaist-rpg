// node tools/rodeo-board.cjs ./captures /path/to/rodeo.html
// Embed reduced game renders only. Reference files stay local to the browser.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process");
const [dir,output]=process.argv.slice(2);
const {shots,errors,gfx}=JSON.parse(fs.readFileSync(path.join(dir,"summary.json"),"utf8"));
assert(!errors.length && shots.length && gfx==="high");
for(const s of shots){
  assert(/^rodeo-\d+$/.test(s.name)&&!s.insideBuilding&&s.url.startsWith("https://map.naver.com/"));
  s.image=execFileSync("convert",[path.join(dir,s.name+".jpg"),"-resize","640x360","-quality","80","webp:-"]).toString("base64");
}
const data=JSON.stringify(shots).replaceAll("<","\\u003c");
fs.writeFileSync(output,`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>궁동 로데오거리 | 시점 비교</title>
<style>
*{box-sizing:border-box}body{margin:auto;max-width:1160px;background:#10191f;color:#f1f3ef;font:15px/1.6 system-ui;padding:24px}header,nav,.bar{display:flex;align-items:center;gap:12px;flex-wrap:wrap}h1{font-size:clamp(22px,4vw,34px);margin:0 auto 0 0}small,#status{color:#aad3c9}button,a,label{cursor:pointer;background:#20323c;border:1px solid #38535f;border-radius:8px;color:inherit;font:inherit;text-decoration:none;padding:7px 14px}button:hover,a:hover,label:hover{background:#354b56}#deck{position:relative;aspect-ratio:16/9;margin:18px 0;background:#192329}#deck img{position:absolute;width:100%;height:100%;object-fit:contain}#rail{display:flex;gap:8px;overflow-x:auto;padding:12px 0}#rail button{padding:3px;flex:none;font-size:12px}#rail img{width:110px;display:block;border-radius:4px}#rail .active{border-color:#7de5c5;color:#7de5c5}#label{margin-right:auto;font-size:18px;font-weight:650}#split{flex:auto;accent-color:#7de5c5}#detail{color:#bdcdd5}#divider{position:absolute;height:100%;width:2px;background:white}nav{margin-top:12px}#link{color:#9af1ce}footer{color:#a8b8bd;font-size:12px;margin-top:30px}footer a{padding:0;border:0;background:none;text-decoration:underline}
</style>
<header><h1>궁동 로데오거리 <small>200 m</small></h1><small id="count"></small></header>
<div id="rail"></div>
<nav><span id="label"></span><a id="link" target="_blank" rel="noopener noreferrer">거리뷰 열기 ↗</a><button id="prev" aria-label="이전 시점">←</button><button id="next" aria-label="다음 시점">→</button></nav>
<div id="deck"><img id="render" alt="게임 화면"><img hidden id="photo" alt="로컬 실사진"><div hidden id="divider"></div></div>
<div class="bar"><label>실사진 선택<input type="file" id="choose" accept="image/*" hidden></label><span id="status">게임 화면</span><input aria-label="좌우 비교" type="range" id="split" disabled value="50"></div>
<p id="detail"></p>
<p>지점별로 거리뷰를 열거나 같은 구도의 16:9 사진을 선택하세요. 사진을 선택하면 왼쪽에는 실사진, 오른쪽에는 게임이 표시됩니다. 선택한 파일은 이 창에서만 사용됩니다.</p>
<footer>시점은 지도 기록에서 복원했습니다. 눈높이 2.5m는 추정값이며 시간과 날씨는 미확인입니다. 마지막 20.2m에는 촬영 지점이 없습니다. 반대 방향 두 시점은 추가 확인용입니다. 게임 원본은 960×540이며 여기서는 640×360으로 표시합니다. <a target="_blank" href="https://github.com/yj-yu/kaist-rpg/blob/codex/gung-eoeun-streets/content/districts/photos/README.md">사진 출처와 이용 조건</a></footer>
<script>
const shots=${data},get=id=>document.getElementById(id);
let index=0;
get("count").textContent=shots.length+"개 화면 / 파노라마 "+new Set(shots.map(s=>s.pano)).size+"개";
const items=shots.map((s,i)=>{
  const el=document.createElement("button"),img=new Image();
  img.src="data:image/webp;base64,"+s.image;img.alt="";
  el.append(img,s.name.slice(-2)+"  "+s.stationM+" m");el.onclick=()=>show(i);
  get("rail").append(el);return el;
});
function show(i){
  index=(i+shots.length)%shots.length;
  const s=shots[index];
  items.forEach((el,j)=>el.classList.toggle("active",j===index));
  items[index].scrollIntoView({block:"nearest",inline:"center"});
  get("render").src=items[index].firstChild.src;
  get("link").href=s.url;
  get("label").textContent=s.name+" / "+s.road+" / "+({road:"도로",facade:"외벽",reverse:"반대 방향"}[s.kind]);
  get("detail").textContent=[s.date,s.lat+"° N",s.lon+"° E","방향 "+s.bearing+"°","상하 "+s.pitch+"°","수평 화각 "+s.horizontalFov+"°"].join("  /  ");
  get("choose").value=""; get("photo").hidden=get("divider").hidden=get("split").disabled=true;
  get("status").textContent="게임 화면";
}
get("split").oninput=()=>{
  const v=get("split").value;
  get("photo").style.clipPath="inset(0 "+(100-v)+"% 0 0)";
  get("divider").style.left=v+"%";
};
get("choose").onchange=async()=>{
  const file=get("choose").files[0],i=index;if(!file)return;
  const url=URL.createObjectURL(file),img=new Image();
  try{
    img.src=url;await img.decode();if(i!==index)return;
    if(Math.abs(img.width/img.height*9/16-1)>.005)throw Error("16:9 사진이 필요합니다.");
    get("photo").src=url;await get("photo").decode();if(i!==index)return;
    get("photo").hidden=get("divider").hidden=get("split").disabled=false;
    get("status").textContent="실사진 / 게임";get("split").oninput();
  }catch(e){get("status").textContent=e.message;}finally{URL.revokeObjectURL(url);}
};
get("prev").onclick=()=>show(index-1);get("next").onclick=()=>show(index+1);
show(0);
</script></html>`);
