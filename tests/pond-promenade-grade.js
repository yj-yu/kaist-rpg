// Node-only geometry regression for the terrain-following pond balustrade.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const source = fs.readFileSync(path.join(__dirname, "../campus-water.js"), "utf8");
const marker = "window.KaistCampusWater = { survey, draw };";
assert.ok(source.includes(marker));
const sandbox = { window: {} };
vm.runInNewContext(source.replace(marker, "window.KaistCampusWater = { survey, draw, promenadeSpans };"), sandbox);
const spans = sandbox.window.KaistCampusWater.promenadeSpans;
const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-9, a+" != "+b);
for (const [a,b] of [[[0,0],[5,0]], [[3,2],[-2,8]], [[0,0],[0,-4]], [[5,0],[0,0]]]) {
  for (const height of [()=>0.5, (x,z)=>0.6+0.12*x-0.08*z, (x,z)=>0.6+0.03*x*x+0.02*z*z]) {
    const pieces = spans(a,b,height);
    assert.ok(pieces.length > 0);
    near(pieces[0].x0,a[0]); near(pieces[0].z0,a[1]);
    near(pieces.at(-1).x1,b[0]); near(pieces.at(-1).z1,b[1]);
    for (let i=0;i<pieces.length;i++) {
      const p=pieces[i];
      const step=Math.hypot(p.x1-p.x0,p.z1-p.z0);
      assert.ok(step <= 1.9+1e-9);
      near(p.y0,height(p.x0,p.z0)); near(p.y1,height(p.x1,p.z1));
      // The local X axis of a YXZ box must land on the two post centers.
      const hx=Math.cos(p.yaw)*Math.cos(p.pitch)*p.length/2;
      const hy=Math.sin(p.pitch)*p.length/2;
      const hz=-Math.sin(p.yaw)*Math.cos(p.pitch)*p.length/2;
      near(p.x-hx,p.x0); near(p.z-hz,p.z0); near(p.ground-hy,p.y0);
      near(p.x+hx,p.x1); near(p.z+hz,p.z1); near(p.ground+hy,p.y1);
      if(i) {
        near(p.x0,pieces[i-1].x1); near(p.z0,pieces[i-1].z1); near(p.y0,pieces[i-1].y1);
      }
    }
  }
}
assert.equal(spans([0,0],[0.01,0],()=>0.5).length,0);
console.log("PASS pond promenade: 12 direction/grade cases and short-edge rejection");
