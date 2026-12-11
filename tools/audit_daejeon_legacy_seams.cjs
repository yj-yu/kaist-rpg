'use strict';
// Compare the ends produced by clipping real imported roads to the drivable legacy
// centerlines. Distance is planar: it does not establish junction grade or drivability.
const fs = require('node:fs');
const path = require('node:path');
const mask = require('../daejeon-city-mask.js');
const campus = require('../campus.json');
const district = require('../content/districts/map.json');
const vehicleWay = /^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|service)(_link)?$/;

function distanceOnSegment(p, a, b) {
  const dx = b[0]-a[0], dz = b[1]-a[1], length2 = dx*dx + dz*dz;
  const t = length2 ? Math.max(0, Math.min(1, ((p[0]-a[0])*dx + (p[1]-a[1])*dz) / length2)) : 0;
  const x = a[0]+t*dx, z = a[1]+t*dz;
  return {distance:Math.hypot(x-p[0], z-p[1]), x, z};
}

function legacySegments() {
  const segments = [];
  for (const map of [campus, district]) {
    for (const road of map.r) {
      if (!vehicleWay.test(road.t) || road.tu || road.tags?.indoor || road.tags?.area) continue;
      for (let i=1; i<road.p.length; i++) {
        segments.push({a:road.p[i-1], b:road.p[i], type:road.t, name:road.n || null});
      }
    }
  }
  return segments;
}

function audit(directory) {
  const manifest = JSON.parse(fs.readFileSync(path.join(directory,'manifest.json')));
  const segments = legacySegments(), ends = [];
  const near = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]) <= 1e-6;
  for (const region of manifest.regions) for (const chunk of region.chunks) {
    const {r} = JSON.parse(fs.readFileSync(path.join(directory,chunk.file)));
    for (const road of r) {
      const parts = mask.clipRoad(road.p);
      if (parts.length === 1 && parts[0] === road.p) continue;
      for (const part of parts) {
        for (const [p, sourceEnd] of [[part[0],road.p[0]], [part.at(-1),road.p.at(-1)]]) {
          if (near(p, sourceEnd)) continue;
          let nearest = null;
          for (const segment of segments) {
            const candidate = distanceOnSegment(p,segment.a,segment.b);
            if (!nearest || candidate.distance < nearest.distance) nearest = {...candidate,type:segment.type,name:segment.name};
          }
          if (!nearest) throw new Error('No legacy vehicle-way centerlines');
          ends.push({road:road.id,region:region.id,point:p,legacy:nearest});
        }
      }
    }
  }
  ends.sort((a,b) => b.legacy.distance-a.legacy.distance);
  return {
    sourceRevision:manifest.sourceRevision,
    seamEnds:ends.length,
    within2m:ends.filter(e => e.legacy.distance<=2).length,
    within5m:ends.filter(e => e.legacy.distance<=5).length,
    within10m:ends.filter(e => e.legacy.distance<=10).length,
    ends
  };
}
if (require.main === module) {
  if (!process.argv[2]) throw new Error('Pass the directory containing the imported city manifest.json');
  process.stdout.write(JSON.stringify(audit(process.argv[2]),null,2)+'\n');
}
module.exports = {audit};
