// Layout-only browser regression: actual KAIST styles, no WebGL or network server.
const assert=require("node:assert/strict");
module.exports=async({browser,base})=>{
 for(const [width,height,touch] of [[568,320,true],[667,375,true],[844,390,true],[932,430,true],[390,844,true],[1280,800,false]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch});
  try{
   const styles=["ui.css","gwanak-hud.css","gwanak-quest-tracker.css","gwanak-kaist-theme.css"].map(p=>'<link rel="stylesheet" href="'+base+p+'">').join("");
   await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1">'+styles+
    '<div id="hud" style="--gk-map-bottom:175px"><div id="gk-mini-panel" style="height:157px"></div><section id="qn-tracker" class="panel pn"><div class="qh"><b>Goals</b></div><div>'+Array.from({length:20},(_,i)=>'<p>Goal '+i+'</p>').join("")+'</div></section><button id="b-punch">Punch</button><button id="b-act">E</button></div>');
   const rects=()=>page.evaluate(()=>{
    const r=id=>document.getElementById(id).getBoundingClientRect(),a=r("qn-tracker"),p=r("b-punch"),m=r("gk-mini-panel"),t=document.getElementById("qn-tracker");
    const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
    return {top:a.top,punch:overlap(a,p),map:overlap(a,m),scroll:t.scrollHeight>t.clientHeight};
   });
   const v=await rects(),short=touch&&width>=540&&height<=440;
   if(short){
    assert.equal(v.punch,false,width+" punch must remain accessible");assert.equal(v.map,false);assert.equal(v.scroll,true);assert.equal(v.top,10);
    await page.locator("#qn-tracker").evaluate(e=>{e.classList.add("pn-moved");e.style.top="24px";e.style.right="30px";});
    assert.equal((await rects()).top,24,"custom position must remain");
    await page.locator("#qn-tracker").evaluate(e=>{e.classList.remove("pn-moved");e.style.removeProperty("top");e.style.removeProperty("right");});
    await page.locator("#gk-mini-panel").evaluate(e=>e.classList.add("pn-moved"));
    assert.equal((await rects()).top,175,"custom minimap keeps default tracker calculation");
   }else assert.equal(v.top,175,"portrait and desktop unchanged");
   console.log("PASS HUD layout",width,height);
  }finally{await page.close();}
 }
};
