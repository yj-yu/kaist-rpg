// Exercise the actual court marking branch without WebGL.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const src = fs.readFileSync("campus-ground.js","utf8");
const start = src.indexOf('      if (info.sport === "tennis") {', src.indexOf("function court("));
const end = src.indexOf("      } else {", start);
assert.ok(start >= 0 && end > start);
const code = src.slice(start,end) + "      }";
const run = new Function("w","l","info","f","line",code);
for (const [w,l] of [[5.485,11.885],[4.5,10]]) {
  const strokes = [];
  run(w,l,{sport:"tennis"},{point:(x,z)=>[x,z]},(a,b,width)=>strokes.push({a,b,width}));
  assert.equal(strokes.length,11);
  const close=(a,b)=>Math.abs(a-b)<1e-8;
  const singles=w*8.23/10.97, service=l*6.4/11.885;
  for(const side of [-1,1]){
    assert.ok(strokes.some(s=>close(s.a[0],-singles)&&close(s.b[0],singles)&&close(s.a[1],side*service)&&close(s.b[1],side*service)&&s.width===.05));
    assert.ok(strokes.some(s=>s.a[0]===0&&s.b[0]===0&&close(s.a[1],side*(l-.1))&&close(s.b[1],side*l)&&s.width===.05));
  }
  assert.ok(strokes.every(s=>[s.a,s.b].every(([x,z])=>Math.abs(x)<=w+1e-8&&Math.abs(z)<=l+1e-8)));
  assert.ok(strokes.some(s=>s.a[0]===0&&s.b[0]===0&&close(s.a[1],-service)&&close(s.b[1],service)));
}
console.log("PASS tennis court service lines and baseline centre marks");
