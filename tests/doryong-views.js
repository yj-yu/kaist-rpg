// 도룡, 엑스포 건물 모델을 네이버 거리뷰 촬영 지점과 같은 위치, 방위에서 찍는다(fov 62는 거리뷰 수평 90도에 맞춘 값).
// node tests/run.js tests/doryong-views.js /tmp/doryong-shots [views.json]
// views.json: [{name, lat, lon, heading, pitch?, eye?, fov?, back?}] heading은 북쪽 0, 동쪽 90.
const fs = require("fs");
const DEFAULT = [
  {name: "dr-hanbit-s_0", lat: 36.375307, lon: 127.388612, heading: 0, pitch: 18, fov: 62},
  {name: "dr-dcc-s_0", lat: 36.374272, lon: 127.391912, heading: 0, pitch: 12, fov: 62},
  {name: "dr-dcc2-w_90", lat: 36.375217, lon: 127.388610, heading: 90, pitch: 10, fov: 62},
  {name: "dr-shinsegae-far-sw_40", lat: 36.373788, lon: 127.379722, heading: 40, pitch: 22, fov: 62},
  {name: "dr-shinsegae-n_180", lat: 36.376329, lon: 127.382981, heading: 180, pitch: 25, fov: 62},
  {name: "dr-hanbit-e_260", lat: 36.376337, lon: 127.389270, heading: 260, pitch: 22, fov: 62}
];
const project = (lat, lon) => [(lon - 127.361) * 111320 * Math.cos(36.37 * Math.PI / 180), (36.37 - lat) * 110574];

module.exports = async ({browser, base, out}) => {
  const file = process.argv[4];
  const views = file ? JSON.parse(fs.readFileSync(file, "utf8")) : DEFAULT;
  const page = await browser.newPage({viewport: {width: 1280, height: 800}});
  const [x0, z0] = project(views[0].lat, views[0].lon);
  await page.addInitScript(position => {
    localStorage.setItem("kaist.worldLetter.v1", "1");
    localStorage.setItem("kaist.pos", JSON.stringify({...position, t: Date.now()}));
  }, {x: x0, z: z0, yaw: 0});
  await page.route("https://api.open-meteo.com/**", r => r.fulfill({json: {current: {weather_code: 0, temperature_2m: 12}}}));
  page.on("pageerror", e => console.log("pageerror", e.message));
  await page.goto(`${base}?gfx=high&lang=ko&play=off&server=off`, {waitUntil: "commit"});
  await page.waitForFunction(() => window.__g?.player && window.__g.daejeon, null, {timeout: 120000});
  if (await page.locator("#c-close").isVisible().catch(() => false)) await page.locator("#c-close").click();
  await page.evaluate(() => {
    const K = window.__g;
    K.__view = null;
    K.onFrame(() => {
      const v = K.__view;
      if (!v) return;
      K.camera.fov = v.fov; K.camera.updateProjectionMatrix();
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
      const K = window.__g, y = K.hAt(x, z) + (v.eye ?? 2.5);
      K.__view = {x, y, z, tx: x + dx * 100 * Math.cos(pitch), ty: y + 100 * Math.sin(pitch), tz: z + dz * 100 * Math.cos(pitch),
        fov: v.fov ?? 70, px: x + dx * (v.back ?? 60), pz: z + dz * (v.back ?? 60)};
      K.daejeon?.update?.(x, z);
    }, {x, z, dx, dz, pitch, v});
    await page.waitForFunction(({x, z}) => {
      const K = window.__g;
      return K.daejeon?.ready ? K.daejeon.ready(x, z) : true;
    }, {x, z}, {timeout: 90000}).catch(() => console.log("tiles not ready", v.name));
    await page.waitForTimeout(2500);
    await page.screenshot({path: `${out}/${v.name}.png`});
    console.log("shot", v.name);
  }
};
