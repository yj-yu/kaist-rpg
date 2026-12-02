// node tests/run.js tests/goose-peace-treaty.js
const assert = require("node:assert/strict");
const campus = require("../campus.json");
const lore = require("../content/lore.json").lore;

module.exports = async ({ browser, base }) => {
  // Only the three degree requirements plus an already-certified E14 are needed.
  // Leave other campus sites uncertified: the treaty must not require map completion.
  const captures = ["W2", "E11", "E9", "E14"];
  for (const [i, kind] of ["food", "lecture", "library", "admin"].entries())
    assert.ok(campus.b.some(b => b.in && b.d === captures[i] && b.k === kind), "missing real degree fixture");
  // Isolate treaty XP from prior certification lore and ambient place discoveries.
  // The final treaty lore itself must remain unearned and be unlocked through the UI.
  const previousLore = Object.fromEntries(lore.filter(x => x.id !== "t_quackist_peace").map(x => [x.id,1]));
  assert.ok(captures.includes("E14"));
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce",
    storageState: { cookies: [], origins: [{ origin: new URL(base).origin, localStorage: [
      { name: "kaist.quackist.v1", value: JSON.stringify(captures) },
      { name: "kaist.rpg.v1", value: JSON.stringify({ xp: 3000 }) },
      { name: "kaist.lore.v1", value: JSON.stringify({got:previousLore}) },
      { name: "kaist.worldLetter.v1", value: "1" }
    ] }] }
  });
  try {
    const page = await context.newPage();
    const status = () => page.evaluate(() => ({
      degree: window.__g.waterbirds.gooseStatus().degree,
      signed: window.__g.waterbirds.gooseStatus().peace,
      flag: localStorage.getItem("kaist.quackist.peace.v1"),
      treatyLore: !!window.__g.lore.state.got.t_quackist_peace,
      xp: window.__g.rpg.state.xp,
      captures: JSON.parse(localStorage.getItem("kaist.quackist.v1"))
    }));
    const hud = page.locator("#overview [role=status]");
    async function assembleAtMainBuilding() {
      await page.waitForFunction(() => window.__g?.waterbirds && window.__g.lore?.list.some(x => x.id === "t_quackist_peace"), null, { timeout: 120000 });
      await page.evaluate(() => { window.__g.closeCard?.(); window.__g.renderer.setSize(64,48,false); });
      await page.evaluate(() => {
        const K = window.__g;
        const birds = K.waterbirds.flock.filter(b => ["goose", "grey"].includes(b.kind) && b.mode === "patrol");
        const leader = birds.find(b => birds.filter(other => other.position.distanceToSquared(b.position) < 64).length >= 3);
        if (!leader) throw Error("No patrol group");
        K.player.pos.copy(leader.position);
      });
      await page.getByRole("button", { name: "거위 (G)", exact: true }).tap();
      await page.getByRole("button", { name: "주먹", exact: true }).tap();
      await page.getByRole("button", { name: "건너뛰기", exact: true }).tap();
      // Stage the recruited group outside E14; only the on-screen action can sign.
      await page.evaluate(() => {
        const K = window.__g, birds = K.waterbirds;
        const escorts = birds.flock.filter(b => b.mode === "escort");
        if (!birds.possessed || escorts.length < 2) throw Error("Missing treaty delegation");
        const hall = K.buildings.find(B => B.b.d === "E14");
        for (const [bx, bz] of hall.p) {
          for (const [dx, dz] of [[3,0], [-3,0], [0,3], [0,-3]]) {
            const x = bx + dx, z = bz + dz;
            if (K.player.blocked(x,z) || K.distToBuilding(hall,x,z) < 1 ||
                K.buildingsNear(x,z,12).some(B => B !== hall && K.distToBuilding(B,x,z) <= 8)) continue;
            K.player.pos.set(x,K.walkHeightAt(x,z),z);
            for (const bird of [birds.possessed, ...escorts]) bird.position.copy(K.player.pos);
            return;
          }
        }
        throw Error("No walkable approach to E14");
      });
    }

    await page.goto(base + "?gfx=low&lang=ko", { waitUntil: "commit" });
    await assembleAtMainBuilding();
    assert.deepEqual(await status(), { degree: true, signed: false, flag: null, treatyLore: false, xp: 3000, captures });
    await page.locator("#b-act").tap();
    await hud.filter({ hasText: "평화 협정 완료" }).waitFor();
    const completed = { degree: true, signed: true, flag: "1", treatyLore: true, xp: 3095, captures };
    await page.waitForFunction(() => !!window.__g.lore.state.got.t_quackist_peace);
    assert.deepEqual(await status(), completed);

    await page.reload({ waitUntil: "commit", timeout: 120000 });
    await assembleAtMainBuilding();
    await hud.filter({ hasText: "평화 협정 완료" }).waitFor();
    assert.deepEqual(await status(), completed);
    await page.locator("#b-act").tap();
    await page.getByText("이미 꽥꽥 인증을 받은 건물입니다.", { exact: true }).waitFor();
    assert.deepEqual(await status(), completed);
    console.log("E14 treaty:", captures.length, "captures; XP 3000 -> 3095 -> 3095 (80 treaty + 15 lore)");
  } finally {
    await context.close();
  }
};
