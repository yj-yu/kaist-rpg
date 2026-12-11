'use strict';
// Compare the ends produced by clipping real imported roads to the drivable legacy
// centerlines. Distance is planar: it does not establish junction grade or drivability.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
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
  const context = vm.createContext({window:{}});
  for (const source of ['campus-road-data.js','district-road-survey.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname,'..',source),'utf8'),context);
  }
  const {KaistRoadData, KaistDistrictRoadSurvey} = context.window;
  const segments = [];
  for (const map of [campus, district]) {
    for (const road of map.r) {
      const mode = vehicleWay.test(road.t) ? 'vehicle' : road.t === 'cycleway' ? 'cycle' :
        ['footway','pedestrian','path','track','steps'].includes(road.t) ? 'foot' : null;
      const tags = KaistRoadData.forRoad(road);
      if (!mode || road.tu || tags.indoor || tags.area) continue;
      const points = road.p.map(p => {
        const offset = KaistDistrictRoadSurvey.adjustments[p];
        return offset ? [p[0]+offset[0],p[1]+offset[1]] : p;
      });
      for (let i=1; i<points.length; i++) {
        segments.push({a:points[i-1], b:points[i], type:road.t, name:road.n || null, mode, bridge:!!tags.bridge});
      }
    }
  }
  return segments;
}

// A two-dimensional intersection with a road on another deck cannot establish a
// transfer. Record the closest same-bridge-state candidate in each mapped mode.
function compare(point, adjacent, bridge, segments) {
  let legacy = null;
  const sameBridge = {vehicle:null,cycle:null,foot:null};
  for (const segment of segments) {
    const {a,b,type,name,mode} = segment;
    const hit = distanceOnSegment(point,a,b);
    if (mode === 'vehicle' && (!legacy || hit.distance < legacy.distance)) legacy = {...hit,type,name};
    if (segment.bridge !== bridge || (sameBridge[mode] && sameBridge[mode].distance <= hit.distance)) continue;
    const dx = adjacent[0]-point[0], dz = adjacent[1]-point[1], ux = b[0]-a[0], uz = b[1]-a[1];
    const product = Math.hypot(dx,dz)*Math.hypot(ux,uz);
    if (!product) continue;
    const cosine = Math.min(1,Math.abs(dx*ux+dz*uz)/product);
    sameBridge[mode] = {...hit,type,name,angleDegrees:Math.acos(cosine)*180/Math.PI};
  }
  if (!legacy) throw new Error('No legacy vehicle-way centerlines');
  return {legacy,sameBridge};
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
        for (const [p, next, sourceEnd] of [[part[0],part[1],road.p[0]], [part.at(-1),part.at(-2),road.p.at(-1)]]) {
          if (near(p, sourceEnd)) continue;
          // RFLAG_BRIDGE is bit 0 in KoreaWorld src/chunk-decode.js.
          const bridge = Boolean(road.sourceFlags & 1);
          ends.push({road:road.id,region:region.id,point:p,type:road.t,bridge,
            ...compare(p,next,bridge,segments)});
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
    sameBridgeVehicleWithin5m:ends.filter(e => e.sameBridge.vehicle?.distance<=5).length,
    sameBridgeAnyModeWithin5m:ends.filter(e => Object.values(e.sameBridge).some(c => c?.distance<=5)).length,
    gapOver10mAlongNamedCycleway:ends.filter(e => e.legacy.distance>10 && e.sameBridge.cycle?.name &&
      e.sameBridge.cycle.distance<=3 && e.sameBridge.cycle.angleDegrees<=20).length,
    ends
  };
}
if (require.main === module) {
  if (!process.argv[2]) throw new Error('Pass the directory containing the imported city manifest.json');
  process.stdout.write(JSON.stringify(audit(process.argv[2]),null,2)+'\n');
}
module.exports = {audit,legacySegments,compare};
