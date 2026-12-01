// node --test tests/dorm-respawn.test.cjs
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), vm = require("node:vm"), path = require("node:path");
const root = path.join(__dirname, ".."), campus = JSON.parse(fs.readFileSync(path.join(root, "campus.json")));
function inside([x, z], polygon) {
  let hit = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i], b = polygon[j];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
}
function setup(saved = null, lang = "ko", deny = false) {
  const hooks = [], listeners = {}, storage = new Map([["kaist.character.v1", saved]]);
  const dialog = { open: false, setAttribute() {}, addEventListener(k, fn) { listeners[k] = fn; },
    showModal() { this.open = true; }, close() { this.open = false; } };
  const K = { buildings: campus.b.map(b => ({ b, p: b.p })), onBuilt: fn => hooks.push(fn),
    player: { blocked: (x, z) => deny || campus.b.some(b => inside([x, z], b.p)) },
    buildingAt: (x, z) => campus.b.find(b => inside([x, z], b.p)),
    vehicles: { occupiedAt: () => false }, roadAt: () => null };
  vm.runInNewContext(fs.readFileSync(path.join(root, "dorm-respawn.js"), "utf8"), {
    window: { KRPG: K }, I18N: { L: (ko, en) => lang === "ko" ? ko : en },
    localStorage: { getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v) },
    document: { createElement: () => dialog, body: { appendChild() {} } }
  });
  hooks.forEach(fn => fn());
  const choose = gender => listeners.click({ target: { closest: () => ({ dataset: { gender } }) } });
  return { K, dialog, listeners, storage, choose };
}
test("first launch requires a choice, saves it, and restores it", () => {
  const s = setup(); assert.equal(s.dialog.open, true);
  let prevented = false;
  s.listeners.cancel({ preventDefault() { prevented = true; } }); assert.ok(prevented);
  s.choose("female"); assert.equal(s.dialog.open, false);
  assert.equal(s.K.dormRespawn.gender, "female");
  const restored = setup(s.storage.get("kaist.character.v1"));
  assert.equal(restored.dialog.open, false); assert.equal(restored.K.dormRespawn.gender, "female");
  restored.K.dormRespawn.open(); restored.choose("male");
  assert.equal(restored.K.dormRespawn.gender, "male");
});
test("real campus footprints yield safe points by the correct dorms", () => {
  for (const gender of ["male", "female"]) {
    const { K } = setup(JSON.stringify({ gender })), seen = new Set();
    for (let i = 0; i < 100; i++) {
      const point = K.dormRespawn.point(); assert.ok(point);
      assert.ok(!K.player.blocked(...point)); assert.ok(!K.buildingAt(...point));
      const hall = K.buildings.filter(B => (gender === "male" ? ["N16", "N14"] : ["N19"]).includes(B.b.d))
        .find(B => B.p.some((a, j) => {
          const b = B.p[(j + 1) % B.p.length];
          return Math.hypot(point[0] - (a[0] + b[0]) / 2, point[1] - (a[1] + b[1]) / 2) <= 8.01;
        }));
      assert.ok(hall); seen.add(hall.b.d);
    }
    assert.equal(seen.size, gender === "male" ? 2 : 1);
  }
});
test("corrupt storage, English text, occupied roads, and unavailable destinations", () => {
  assert.ok(setup("broken").dialog.open); assert.ok(setup('{"gender":"other"}').dialog.open);
  const s = setup('{"gender":"female"}', "en");
  assert.match(s.dialog.innerHTML, /Areum Hall/);
  s.K.roadAt = () => ({ type: "residential" }); assert.equal(s.K.dormRespawn.point(), undefined);
  s.K.roadAt = () => ({ type: "footway" }); assert.ok(s.K.dormRespawn.point());
  s.K.vehicles.occupiedAt = () => true; assert.equal(s.K.dormRespawn.point(), undefined);
  assert.equal(setup('{"gender":"male"}', "ko", true).K.dormRespawn.point(), undefined);
});
