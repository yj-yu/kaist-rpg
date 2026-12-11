// Accept the Film Camera Senior's errand through a real interaction and submit a qualifying view.
const assert = require("node:assert/strict");

module.exports = async ({browser, base}) => {
  const languages = process.env.PHOTO_REQUEST_LANG ? [process.env.PHOTO_REQUEST_LANG] : ["ko", "en"];
  for (const lang of languages) {
    assert.ok(["ko","en"].includes(lang));
    const touch = lang === "en";
    const page = await browser.newPage({viewport:{width:touch ? 390 : 960,height:760},hasTouch:touch,isMobile:touch});
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const press = locator => touch ? locator.tap() : locator.press("Enter");
    const dialog = page.locator("#specials");
    const button = name => dialog.getByRole("button",{name});
    async function talk() {
      await page.evaluate(() => {
        const K = KRPG, spot = K.specials.spot("photog")[0];
        K.closeCard();
        K.clock.setTime(17,0);
        K.player.pos.set(spot.x,K.walkHeightAt(spot.x,spot.z),spot.z);
      });
      await page.waitForFunction(() => KRPG.specials.near() === "photog" && /카메라 선배|Film Camera Senior/.test(document.getElementById("hint").textContent));
      if (touch) await page.locator("#b-act").tap();
      else await page.keyboard.press("e");
      await dialog.waitFor({state:"visible"});
    }
    try {
      await page.addInitScript(() => {
        if (!/^https?:$/.test(location.protocol)) return;
        localStorage.setItem("kaist.worldLetter.v1","1");
        function reduceDraw() {
          if (!window.KRPG?.renderer) return requestAnimationFrame(reduceDraw);
          KRPG.renderer.setSize(80,64,false);
          KRPG.renderer.render = () => {};
        }
        requestAnimationFrame(reduceDraw);
      });
      await page.goto(base+"?gfx=low&play=off&lang="+lang,{waitUntil:"commit"});
      await page.waitForFunction(() => window.KRPG?.specials?.ready && KRPG.photoContest,null,{timeout:120000});
      await talk();
      await press(button(/부탁 들어 보기|Hear the request/));
      await press(button(/맡을게요|I'm on it/));
      const notebook = button(/수첩|Notebook/);
      const row = dialog.locator("li").filter({hasText:/필름 카메라 선배|Film Camera Senior/});
      const openContest = /사진 공모전 열기|Open photo contest/;
      assert.match(await dialog.innerText(),touch ? /40 points/ : /40점/);
      assert.equal(await button(openContest).count(),1);
      await press(notebook);
      assert.match(await row.innerText(),/0\/2/);
      await press(row.getByRole("button",{name:openContest}));
      const contest = page.locator("#photocontest");
      await contest.waitFor({state:"visible"});
      assert.equal(await dialog.isVisible(),false);
      const theme = await page.evaluate(() => {
        const K = KRPG, t = K.photoContest.themes()[0], B = K.buildings.find(b=>b.b.d===t.b);
        K.clock.setTime(Math.floor(t.h[0]),Math.round(60*(t.h[0]%1))+10);
        K.player.pos.set(B.c[0],K.walkHeightAt(B.c[0],B.c[1]+65),B.c[1]+65);
        K.player.cam.yaw = 0;
        return t.id;
      });
      await page.waitForFunction(id => KRPG.photoContest.score(id)?.total >= 40,theme);
      await press(contest.getByRole("button",{name:/지금 화면 출품|Submit this view/}).first());
      await page.waitForFunction(() => KRPG.specials.state.q.photog===1);
      await talk();
      await press(notebook);
      assert.match(await row.innerText(),/1\/2/);
      assert.match(await row.innerText(),touch ? /40 points/ : /40점/);
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("kaist.specials.v1")).q.photog),1);
      assert.deepEqual(errors,[]);
      console.log(lang+" photo request: accepted, opened from notebook, submitted, 1/2 saved");
    } finally { await page.close(); }
  }
};
