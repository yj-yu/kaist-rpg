const assert = require("node:assert/strict");
module.exports = async ({browser,base,out}) => {
  const page = await browser.newPage({viewport:{width:412,height:790},isMobile:true,hasTouch:true});
  const gameAssets=[];
  page.on("request",r=>{
    if(/three\.min\.js|daejeon-dem\.bin|\/chunks\//.test(r.url())) gameAssets.push(r.url());
  });
  try {
    await page.addInitScript(()=>{
      localStorage.setItem("kaist.worldLetter.v1","1");
      // This test covers navigation. The separate walking test renders the full scene.
      const raf=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=cb=>cb.name==="frame" ? 0 : raf(cb);
    });
    await page.goto(new URL("daejeon.html?gfx=low&lang=en",base).href);
    const links = page.locator("#places li a");
    await links.first().waitFor();
    const places=await links.evaluateAll(items => items.map(a=>({name:a.textContent,href:a.href})));
    assert(places.length>0 && places.every(p=>p.name && new URL(p.href).searchParams.get("lang")==="en"));
    assert.equal(new Set(places.map(p=>p.name)).size,places.length);
    assert.equal(gameAssets.length,0,"the selector loaded world geometry");
    assert.equal(await page.locator("#title").innerText(),"Explore Daejeon");
    await page.screenshot({path:require("path").join(out,"daejeon-district-menu.png")});
    // During a staged rollout the original station may be the only start.
    const target=places.find(p=>new URL(p.href).searchParams.get("city")==="dunsan-tanbang") || places[0];
    const choice=links.filter({hasText:target.name});
    await choice.tap();
    await page.waitForFunction(()=>window.__g?.player.inCity,null,{timeout:150000});
    const game=await page.evaluate(()=>{
      const K=__g,p=K.player.pos;
      return {position:p.toArray(),ready:K.cityWalk.readyAt(p.x,p.z),failed:K.cityWalk.stream.stats.failed,
        district:document.querySelector("#city-district strong").textContent,
        defaultEngine:!!K.daejeon};
    });
    assert.equal(game.district,target.name);
    assert.equal(game.ready,true);assert.equal(game.failed,0);
    assert.equal(game.defaultEngine,false,"two city engines active in the same scene");
    // On a fresh save the game opens its controls card on the first visit.
    const closeHelp = page.locator("#card:not([hidden]) #c-close");
    if(await closeHelp.isVisible()) await closeHelp.tap();
    const returnLink=page.getByRole("link",{name:"Explore another district"});
    await returnLink.tap();await links.first().waitFor();
    assert.equal(await links.count(),places.length);
    console.log("Directory → district → directory",JSON.stringify({count:places.length,target:target.name,game}));
  } finally { await page.close(); }
};
