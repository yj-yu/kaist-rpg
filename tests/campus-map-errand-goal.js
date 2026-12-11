// Resume an existing cafeteria errand and guide the player from the goal tracker.
const assert = require("node:assert/strict");

module.exports = async ({browser, base}) => {
  for (const touch of [false, true]) {
    const page = await browser.newPage({viewport:{width:touch ? 390 : 960,height:780},hasTouch:touch,isMobile:touch});
    try {
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      await page.addInitScript(() => {
        const raf=requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>fn.name==="frame" ? 0 : raf(fn);
        localStorage.setItem("kaist.worldLetter.v1","1");
        localStorage.setItem("kaist.specials.v1",JSON.stringify({q:{oracle:0},met:{oracle:1}}));
      });
      await page.goto(base+"?gfx=low&play=off&avatar=classic&lang="+(touch ? "en" : "ko"),{waitUntil:"commit"});
      await page.waitForFunction(()=>window.KRPG?.specials?.ready && KRPG.refreshGoals && window.Panels,null,{timeout:120000});
      await page.evaluate(()=>{
        const K=KRPG;
        K.renderer.setSize(80,64,false);
        K.renderer.render=()=>{};
        K.closeCard();
        Panels.get("tracker").open();
      });
      const activate = button => touch ? button.tap() : button.press("Enter");
      const goal=page.locator("#qn-tracker .qr").filter({hasText:/예언가의 부탁|Oracle's request/});
      await activate(goal.getByRole("button",{name:"▶"}));
      assert.deepEqual(errors,[]);
      await activate(page.locator("#gk-guide-start"));
      const result=await page.evaluate(()=>{
        const K=KRPG, target=K.wayfinding.current(), building=K.buildings.find(B=>B.b.in && B.b.d==="N11");
        const entry=K.interiors.entries.find(e=>e.building===building.b);
        return {code:target?.building?.b.d,point:target?.point,door:window.KaistWayfinding.doorPoint(entry)};
      });
      assert.equal(result.code,"N11");
      assert.deepEqual(result.point,result.door);
      const dialog=page.locator("#specials");
      await page.evaluate(()=>KRPG.specials.open("oracle"));
      await activate(dialog.getByRole("button",{name:/부탁 그만두기|Drop request/}));
      assert.equal(await goal.count(),0);
      await activate(dialog.getByRole("button",{name:/부탁 들어 보기|Hear the request/}));
      await activate(dialog.getByRole("button",{name:/맡을게요|I'm on it/}));
      assert.equal(await goal.count(),1);
      assert.deepEqual(errors,[]);
      console.log(touch?"touch":"keyboard",result);
    } finally {await page.close();}
  }
};
