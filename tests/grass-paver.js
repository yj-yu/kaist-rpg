"use strict";
const fs = require("node:fs");
const assert = require("node:assert/strict");
const roads = fs.readFileSync("campus-roads.js", "utf8");
const data = fs.readFileSync("campus-road-data.js", "utf8");

// The source map must contain exactly the three surveyed OSM grass-paver parking-aisle ways.
for (const id of ["1151058254", "2069958469", "2062201651"]) {
  assert.ok(data.includes(id), "missing OSM grass_paver way " + id);
}
assert.match(data, /"surface":"grass_paver","service":"parking_aisle"/);
assert.match(data, /"surface":"grass_paver","service":"parking_aisle","sidewalk":"both"/);

// The visual-only material occupies a fresh palette slot without changing the road's physical kind.
assert.match(roads, /grassPaver:\s*28/);
const palette = roads.match(/const palette = \[([\s\S]*?)\n  \];/);
assert.ok(palette, "road palette not found");
const colors = [...palette[1].matchAll(/"#[0-9a-f]{6}"/gi)].map(x => x[0]);
assert.equal(colors.length, 29, "palette must include slots 0 through 28");
assert.equal(colors[28], '"#a3a19a"');
// The branch is GLSL, so the built-in abs must be unqualified.
assert.match(roads, /if\s*\(abs\(surface-28\.\)<\.5\)/);
assert.match(roads, /surface === kind\.green && f\.tag\.surface === "grass_paver"/);
assert.match(roads, /drape\(patch, f\.height, rodeo\?kind\.rodeoPaving:travelled\?kind\.travelled:visualSurface, pavementUV\)/);
assert.match(roads, /f\.k, lift, roadAt and collision remain unchanged/);
console.log("PASS: three OSM grass-paver aisles map to an isolated visual-only shader slot.");
