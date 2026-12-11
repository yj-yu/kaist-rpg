'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const mask = require('../daejeon-city-mask.js');
const campus = require('../campus.json');
const district = require('../content/districts/map.json');

const box = (x1, z1, x2, z2) => [[x1,z1],[x2,z1],[x2,z2],[x1,z2]];
for (const p of box(...campus.bounds)) assert(mask.coversPoint(p), 'campus extraction corner');
for (const p of [[-1500,500],[-460,-1030]]) assert(mask.coversPoint(p), 'separate district coverage');
for (const p of [[-1950,-1100],[1050,0],[0,1001]]) assert(!mask.coversPoint(p), 'outside protected features');
assert(mask.coversPoint(district.b.find(b => b.n === '정심화국제문화회관').c));
assert(!mask.coversPoint([district.grid.bounds[0] + 1, district.grid.bounds[1] + 1]));

const inside = [[0,0],[1,2]], outside = [[1100,-200],[1600,200]];
assert.deepEqual(mask.clipRoad(inside), []);
assert.strictEqual(mask.clipRoad(outside)[0], outside);
assert.deepEqual(mask.clipRoad([[980,0],[1010,0],[1010,3]]), [[[986,0],[1010,0],[1010,3]]]);
assert.deepEqual(mask.clipRoad([[1010,0],[986,0],[986,8],[1010,8]]),
  [[[1010,0],[986,0]],[[986,8],[1010,8]]], 'owned boundary suppresses collinear road');
const tangent = [[1000,-898.6],[986,-884.6],[1000,-870.6]];
assert.strictEqual(mask.clipRoad(tangent)[0], tangent, 'single-point contact retains the original polyline');
const crossing = [[-2500,0],[1500,0]], parts = mask.clipRoad(crossing);
assert.equal(parts.length, 3, 'two districts leave an actual narrow gap immediately west of campus');
const near = (a,b) => assert(Math.abs(a-b) < 1e-6, a + ' != ' + b);
near(parts[0][1][0], -1970.704938); near(parts[1][0][0], -1086.712676);
near(parts[1][1][0], -1056.759907); near(parts[2][0][0], 986);
const reversed = mask.clipRoad(crossing.slice().reverse()).reverse();
parts.forEach((part,i) => part.forEach(([x,z],j) => {
  const q = reversed[i][part.length-1-j]; near(q[0],x); near(q[1],z);
}));

for (const footprint of [box(980,-8,990,8),box(100,-5,200,5),box(-2500,-1400,1900,1800),
                         box(-2500,-2,1500,2),box(...campus.bounds)]) {
  assert(mask.overlapsBuilding(footprint));
  assert(mask.overlapsBuilding(footprint.slice().reverse()));
}
for (const footprint of [box(986,-8,999,8),box(986,995.2,990,1000),box(-1955,-1150,-1950,-1140)]) {
  assert(!mask.overlapsBuilding(footprint));
  assert(!mask.overlapsBuilding(footprint.slice().reverse()));
}
const road = {id:'kr:r:sample',p:crossing,t:'secondary',tags:{width:7}};
const sample = {r:[road],b:[{p:box(980,-2,992,5)}],signs:[{p:[0,0]},{p:[1200,3]}],tx:12};
const masked = mask.filterChunk(sample);
assert.equal(masked.r.length,3);
assert.equal(masked.tx,12);
assert.equal(masked.b.length,0);
assert.equal(masked.signs.length,1);
assert.equal(new Set(masked.r.map(r => r.id)).size,3);
assert(masked.r.every(r => r.sourceId === road.id && r.tags === road.tags && r.t === road.t));
assert.equal(sample.r.length,1);
const untouched = {r:[{...road,p:outside}],b:[],signs:[]};
assert.strictEqual(mask.filterChunk(untouched),untouched);
assert.equal(mask.filterChunk({b:[],r:[{...road,p:[[980,0],[1010,0]]}],signs:[]}).r[0].id, road.id);
// An actual measured city footprint overlaps the outside side of an existing
// district building even though it is wholly beyond the legal-dong polygon.
const liveMask = mask.withLegacyBuildings([...campus.b, ...district.b]);
const exteriorStore = [[-1981.6,-10.5],[-1987.3,9.7],[-2003.4,5.3],[-1997.7,-14.9]];
assert(!mask.overlapsBuilding(exteriorStore));
assert(liveMask.overlapsBuilding(exteriorStore));
const exterior = {p:box(980,0,1010,30), holes:[box(996,10,1008,20)]};
const aroundWall = mask.withLegacyBuildings([exterior]);
assert(aroundWall.overlapsBuilding(box(990,1,994,5)));
assert(!aroundWall.overlapsBuilding(box(997,12,1001,18)), 'courtyard stays open');
assert(!aroundWall.overlapsBuilding(box(996,10,1008,20)), 'courtyard walls may touch');
assert(!aroundWall.coversPoint([995,6]), 'keep sign ownership independent of building walls');
assert.deepEqual(aroundWall.clipRoad([[980,7],[1010,7]]), [[[986,7],[1010,7]]]);
console.log('KAIST + Gung/Eoeun geographic mask and topology fixtures passed');

// Pass the output directory of tools/import_daejeon_chunks.py to audit measured features as well.
if (process.argv[2]) {
  const folder = process.argv[2];
  const manifest = JSON.parse(fs.readFileSync(path.join(folder,'manifest.json')));
  const report = [];
  for (const region of manifest.regions) {
    const tally = {region:region.id,chunks:0,changed:0,buildingsRemoved:0,signsRemoved:0,
      sourceRoadsChanged:0,exteriorFragments:0};
    for (const descriptor of region.chunks) {
      const tile = JSON.parse(fs.readFileSync(path.join(folder,descriptor.file)));
      const result = liveMask.filterChunk(tile);
      tally.chunks++;
      if (result === tile) continue;
      tally.changed++;
      tally.buildingsRemoved += tile.b.length - result.b.length;
      tally.signsRemoved += tile.signs.length - result.signs.length;
      const originals = new Set(tile.r), untouchedRoads = result.r.filter(r => originals.has(r)).length;
      tally.sourceRoadsChanged += tile.r.length - untouchedRoads;
      tally.exteriorFragments += result.r.length - untouchedRoads;
      assert.equal(result.r.length, new Set(result.r.map(r => r.id)).size);
      for (const r of result.r) {
        assert(r.p.length >= 2);
        assert(r.p.every(p => p.length === 2 && p.every(Number.isFinite)));
        for (let i=1;i<r.p.length;i++) {
          const a=r.p[i-1], b=r.p[i];
          if (Math.hypot(a[0]-b[0],a[1]-b[1]) > 1e-5) assert(!mask.coversPoint([(a[0]+b[0])/2,(a[1]+b[1])/2]), r.id);
        }
      }
      assert(result.b.every(b => !liveMask.overlapsBuilding(b.p)));
      assert(result.signs.every(s => !mask.coversPoint(s.p)));
    }
    report.push(tally);
  }
  assert(report.length >= 10 && report.some(r => r.changed) && report.some(r => !r.changed));
  console.table(report);
}
