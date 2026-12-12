'use strict';
// Verify the shipping mask against geographic input independently of its clipping
// implementation: horizontal/vertical polygon scanlines, parity and interval union.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const site = require('../tools/site.json');
const mask = require('../daejeon-city-mask.js');
const digest = 'ca8d03b0df83e5d90f78b83090ef0ef03143c1be339cce9c448260005ac1e004';

function projectedRings(input) {
  assert.equal(crypto.createHash('sha256').update(input).digest('hex'), digest, 'pinned emd.geojson checksum');
  const districts = JSON.parse(input).features.filter(f => ['30200122','30200123'].includes(f.properties.EMD_CD));
  assert.equal(districts.length, 2);
  const [lon0,lat0] = site.origin, dx = 111320 * Math.cos(lat0 * Math.PI / 180);
  const [w,s,e,n] = site.bbox;
  return [[[w,n],[e,n],[e,s],[w,s]], ...districts.map(f => f.geometry.coordinates[0].slice(0,-1))].map(ring =>
    ring.map(([lon,lat]) => [Math.round((lon-lon0)*dx*10)/10, Math.round((lat0-lat)*110574*10)/10]));
}

function ownedIntervals(rings, axis, at) {
  const intervals = [];
  for (const ring of rings) {
    const hits = [];
    for (let i=0; i<ring.length; i++) {
      const a = ring[i], b = ring[(i+1)%ring.length];
      if ((a[axis] > at) === (b[axis] > at)) continue;
      const u = (at-a[axis]) / (b[axis]-a[axis]);
      hits.push(a[1-axis] + u*(b[1-axis]-a[1-axis]));
    }
    hits.sort((a,b) => a-b);
    assert.equal(hits.length % 2, 0);
    for (let i=0; i<hits.length; i+=2) intervals.push([hits[i],hits[i+1]]);
  }
  intervals.sort((a,b) => a[0]-b[0]);
  const merged = [];
  for (const [lo,hi] of intervals) {
    const last = merged.at(-1);
    if (last && lo <= last[1]) last[1] = Math.max(last[1],hi);
    else merged.push([lo,hi]);
  }
  return merged;
}

const rings = projectedRings(fs.readFileSync(process.argv[2]));
let scanlines = 0;
for (const axis of [0,1]) {
  // A scanline in every open slab between consecutive source vertices checks tiny slivers too.
  const vertices = [...new Set(rings.flat().map(p => p[axis]))].sort((a,b) => a-b);
  const levels = vertices.slice(1).map((v,i) => (v+vertices[i])/2);
  for (let at=-2200.125; at<=1500; at+=13) levels.push(at);
  for (const at of levels) {
    const intervals = ownedIntervals(rings,axis,at), min=-3000, max=3000;
    const endpoints = [min, ...intervals.flat(), max];
    const line = axis === 0 ? [[at,min],[at,max]] : [[min,at],[max,at]];
    const actual = mask.clipRoad(line).flatMap(part => [part[0][1-axis],part.at(-1)[1-axis]]);
    assert.equal(actual.length, endpoints.length, 'interval count at axis '+axis+', level '+at);
    for (let i=0; i<actual.length; i++) assert(Math.abs(actual[i]-endpoints[i]) < 1e-6,
      'boundary displacement at axis '+axis+', level '+at+': '+actual[i]+' vs '+endpoints[i]);
    scanlines++;
  }
}
console.log(scanlines+' scanlines agree with the pinned legal-dong boundaries and KAIST extraction bbox');
