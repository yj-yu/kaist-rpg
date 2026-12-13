// 미세먼지: 나쁜 날 아침 알림, 마스크 없으면 기분 기운 깎임(하루 한 번), 있으면 하나 씀, 편의점 창 단추, 비 오면 좋음
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.dust.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&dustgrade=3&busfriend=0&busbuddy=0&lostcard=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.dust && KRPG.bag && KRPG.life, null, { timeout: 90000 });
  let ev = []; await page.exposeFunction("duEv", e => { ev.push(e); });
  const a = await page.evaluate(() => {
    KRPG.on("dust", e => window.duEv(e));
    const f0 = KRPG.life.need("fun"); KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "bus" }); KRPG.emit("busRide", { from: "noeun", to: "yuseong-center", mode: "bus" });
    return { f0, f1: KRPG.life.need("fun"), goal: KRPG.goalHooks.map(f => { try { return f(); } catch (e) { return null; } }).filter(Boolean).some(g => /미세먼지/.test(g.t)) };
  });
  if (!(a.f1 < a.f0) || !a.goal) throw Error("bad day " + JSON.stringify(a));
  // 편의점 창 흉내로 마스크 사기, 다음 날 마스크 씀
  const b = await page.evaluate(async () => {
    let dl = document.getElementById("shop"); if (!dl) { dl = document.createElement("dialog"); dl.id = "shop"; const r = document.createElement("div"); r.className = "row"; dl.append(r); document.body.append(dl); }
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); dl.showModal(); KRPG.emit("shopVisit", { kind: "convenience" }); await new Promise(r => setTimeout(r, 400));
    document.querySelector("#dust-row button").click(); dl.close();
    const m0 = KRPG.bag.state.inv.mask; KRPG.clock.advance(1440); const f0 = KRPG.life.need("fun");
    KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "subway" });
    return { m0, m1: KRPG.bag.state.inv.mask, f0, f1: KRPG.life.need("fun") };
  });
  await page.waitForTimeout(300);
  if (b.m0 !== 1 || b.m1 !== 0 || b.f1 < b.f0 || ev.length !== 2 || ev[0].mask || !ev[1].mask) throw Error("mask " + JSON.stringify({ b, ev }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
