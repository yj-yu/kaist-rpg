'use strict';
const assert = require('node:assert/strict');
const {compare,legacySegments} = require('../tools/audit_daejeon_legacy_seams.cjs');
const mask = require('../daejeon-city-mask.js');

const network = legacySegments();
// These are two original vertices of KoreaWorld kr:r:69:265:6. The importer's
// width-based residential class alone cannot establish a motor-vehicle connection.
const part = mask.clipRoad([[936.7,23.6],[1112.4,-122.1]])[0];
const result = compare(part[0],part[1],false,network);
assert(result.legacy.distance>25);
assert.equal(result.sameBridge.cycle.name,'갑천 자전거길');
assert(result.sameBridge.cycle.distance<0.5);
assert(result.sameBridge.cycle.angleDegrees<1);

// Two coincident decks must not make a perpendicular crossing appear connected.
const modes = [
  {a:[-5,0], b:[5,0], mode:'vehicle', bridge:true, type:'secondary', name:'upper'},
  {a:[-5,4], b:[5,4], mode:'vehicle', bridge:false, type:'residential', name:'lower'},
  {a:[0,-5], b:[0,5], mode:'cycle', bridge:false, type:'cycleway', name:'cycle'}
];
const ground = compare([0,0],[8,0],false,modes);
assert.equal(ground.legacy.name,'upper');
assert.equal(ground.sameBridge.vehicle.name,'lower');
assert.equal(ground.sameBridge.cycle.angleDegrees,90);
const overpass = compare([0,0],[8,0],true,modes);
assert.equal(overpass.sameBridge.vehicle.name,'upper');
assert.equal(overpass.sameBridge.cycle,null);
console.log('Verified riverside cycling evidence and separation of bridge-state candidates');
