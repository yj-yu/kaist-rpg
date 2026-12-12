// 둔산 건물 모델을 거리뷰와 같은 시점에서 찍는다.
// node tests/run.js tests/dunsan-views.js /tmp/dunsan-shots [views.json]
// views.json: [{name, lat, lon, heading, pitch?, eye?, fov?, back?}] heading은 북쪽 0, 동쪽 90, fov는 수평 시야각.
const fs = require("fs");
const DEFAULT = [
  {name: "cityhall-plaza-s", lat: 36.349067, lon: 127.385330, heading: 350, pitch: 12, fov: 70},
  {name: "cityhall-air-sw", lat: 36.3475, lon: 127.3825, heading: 40, pitch: -8, eye: 70, fov: 60},
  {name: "govcomplex-air-s", lat: 36.3572, lon: 127.3850, heading: 0, pitch: -6, eye: 80, fov: 60},
  {name: "kamco-hanbat-w", lat: 36.35845, lon: 127.3858, heading: 90, pitch: 14, fov: 70},
  {name: "kamco-air-sw", lat: 36.3566, lon: 127.3848, heading: 45, pitch: -6, eye: 70, fov: 60}
];
const project = (lat, lon) => [(lon - 127.361) * 111320 * Math.cos(36.37 * Math.PI / 180), (36.37 - lat) * 110574];

module.exports = async ({browser, base, out}) => {
  const file = process.argv[4];
  const views = file ? JSON.parse(fs.readFileSync(file, "utf8")) : DEFAULT;
  const page = await browser.newPage({viewport: {width: 1280, height: 720}});
  const [x0, z0] = project(views[0].lat, views[0].lon);
  await page.addInitScript(position => {
    localStorage.setItem("kaist.worldLetter.v1", "1");
    localStorage.setItem("kaist.pos", JSON.stringify({...position, t: Date.now()}));
  }, {x: x0, z: z0, yaw: 0});
  await page.route("https://api.open-meteo.com/**", r => r.fulfill({json: {current: {weather_code: 0, temperature_2m: 12}}}));
  page.on("pageerror", e => console.log("pageerror", e.message));
  page.on("console", m => { if (/error|warn/i.test(m.type())) console.log("console", m.type(), m.text().slice(0, 300)); });
  await page.goto(`${base}?gfx=high&lang=ko&play=off&server=off${process.env.MONTH ? "&month=" + process.env.MONTH : ""}`, {waitUntil: "commit"});
  await page.waitForFunction(() => window.__g?.player && window.__g.daejeon, null, {timeout: 120000});
  if (await page.locator("#c-close").isVisible().catch(() => false)) await page.locator("#c-close").click();
  await page.evaluate(() => {
    const K = window.__g;
    K.__view = null;
    K.onFrame(() => {
      const v = K.__view;
      if (!v) return;
      // fov는 거리뷰처럼 수평 시야각.
      K.camera.fov = 2 * Math.atan(Math.tan(v.fov * Math.PI / 360) / K.camera.aspect) * 180 / Math.PI; K.camera.updateProjectionMatrix();
      K.camera.position.set(v.x, v.y, v.z);
      K.camera.lookAt(v.tx, v.ty, v.tz);
      // Keep the streamed tiles around the camera, not the parked player.
      K.player.pos.set(v.px, K.hAt(v.px, v.pz), v.pz);
    });
    document.querySelectorAll("#hud,#mini,#quest,.hud,#dock").forEach(e => e.style.visibility = "hidden");
  });
  for (const v of views) {
    const [x, z] = project(v.lat, v.lon), h = v.heading * Math.PI / 180, pitch = (v.pitch || 0) * Math.PI / 180;
    const dx = Math.sin(h), dz = -Math.cos(h);
    await page.evaluate(({x, z, dx, dz, pitch, v}) => {
      const K = window.__g;
      // 지형 자료(DEM)에 건물 높이가 섞인 골목은 둔덕이 생기므로 주변에서 가장 낮은 땅을 눈높이 기준으로 쓴다.
      let ground = K.hAt(x, z);
      for (let r = 4; r <= 12; r += 4) for (let a = 0; a < 8; a++) ground = Math.min(ground, K.hAt(x + r * Math.cos(a * .785), z + r * Math.sin(a * .785)));
      // surface: 도로나 다리 위에서 찍을 때는 그 노면 높이를 쓴다.
      if (v.surface) ground = K.roadAt(x, z)?.surfaceY ?? K.hAt(x, z);
      const y = ground + (v.eye ?? 2.5);
      K.__view = {x, y, z, tx: x + dx * 100 * Math.cos(pitch), ty: y + 100 * Math.sin(pitch), tz: z + dz * 100 * Math.cos(pitch),
        fov: v.fov ?? 70, px: x + dx * (v.back ?? 60), pz: z + dz * (v.back ?? 60)};
      K.daejeon?.update?.(x, z);
    }, {x, z, dx, dz, pitch, v});
    // 카메라 둘레 타일이 다 지어질 때까지 기다린다(먼저 찍으면 빈 땅이 길 끊김처럼 보인다).
    await page.evaluate(({x, z}) => window.__g.daejeon?.prepare?.(x, z), {x, z});
    await page.waitForFunction(() => {
      const K = window.__g, a = K.daejeon?.active;
      if (!a) return true;
      const n = a.size, now = performance.now();
      if (K.__tiles !== n) { K.__tiles = n; K.__tilesAt = now; }
      return now - K.__tilesAt > 4000;
    }, null, {timeout: 120000, polling: 500}).catch(() => console.log("tiles not ready", v.name));
    // 타일과 지형이 다 온 뒤 땅높이를 다시 잰다(먼저 잰 값은 아직 안 온 지형일 수 있다).
    const ground = await page.evaluate(({x, z, pitch, v}) => {
      const K = window.__g, view = K.__view;
      let g = K.hAt(x, z);
      for (let r = 4; r <= 32; r += 4) for (let a = 0; a < 8; a++) g = Math.min(g, K.hAt(x + r * Math.cos(a * .785), z + r * Math.sin(a * .785)));
      if (v.surface) g = K.roadAt(x, z)?.surfaceY ?? K.hAt(x, z);
      view.y = g + (v.eye ?? 2.5); view.ty = view.y + 100 * Math.sin(pitch);
      return g;
    }, {x, z, pitch, v});
    await page.waitForTimeout(2500);
    console.log("ground", v.name, ground.toFixed(1));
    await page.screenshot({path: `${out}/${v.name}.png`});
    console.log("shot", v.name);
  }
};
