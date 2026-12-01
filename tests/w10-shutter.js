// W10's Mapillary-observed shutter trim is visual only, independent of collision.
const assert = require("node:assert/strict");
const fs = require("node:fs"), vm = require("node:vm"), path = require("node:path");
const window = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../realism-west.js"), "utf8"), {window});
const p = window.KAIST_REALISM.west.W10;
for (const width of [20, 40, 60]) {
  const boxes = [];
  p.detail({width, height:7.8, floors:2, box:(...a)=>boxes.push(a), sign:()=>{}, groundAt:()=>0});
  const trim = boxes.filter(b=>b[6]==="#dce0d9");
  const shadows = boxes.filter(b=>b[6]==="#4e5759");
  assert.equal(trim.length, 3, "two jambs and one head only on the taller shutter");
  assert.equal(shadows.length, 1);
  const frames = boxes.filter(b=>b[6]==="#b9bfbc");
  const panes = boxes.filter(b=>b[6]==="#546b72");
  const sills = boxes.filter(b=>b[6]==="#cdd0c9");
  const bayCount = Math.max(3, Math.round(width/3.15));
  assert.equal(frames.length,bayCount);
  assert.equal(panes.length,bayCount);
  assert.equal(sills.length,bayCount);
  frames.forEach((b,i)=>{
    assert.equal(b[0],panes[i][0]);
    assert.ok(b[3]>panes[i][3] && b[4]>panes[i][4]);
    assert.ok(b[2]>panes[i][2] && sills[i][1]<panes[i][1]);
  });
  const [left,right,head] = trim, [shadow] = shadows;
  assert.ok(Math.abs((left[0]+right[0])/2 - head[0]) < 1e-9);
  assert.ok(head[1] > shadow[1] && head[3] > shadow[3]);
  assert.ok(boxes.every(b=>b.slice(0,6).every(Number.isFinite)));
  assert.ok(trim.every(b=>b[2]-b[5]/2>=-.33), "trim stays close to the wall");
}
console.log("PASS W10 shutter surround and upper windows at three facade widths");
