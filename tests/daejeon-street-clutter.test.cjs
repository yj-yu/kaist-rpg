const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const test = require("node:test");

class Color {
  constructor(hex) {
    this.r = ((hex >> 16) & 255) / 255;
    this.g = ((hex >> 8) & 255) / 255;
    this.b = (hex & 255) / 255;
  }
}
class Attribute {
  constructor(array, itemSize) { this.array = array; this.itemSize = itemSize; this.count = array.length / itemSize; }
}
class BufferGeometry {
  constructor() { this.attributes = {}; this.index = null; }
  setAttribute(name, value) { this.attributes[name] = value; }
  setIndex(value) { this.index = value; }
  computeBoundingSphere() {}
}
class MeshStandardMaterial { constructor(options) { Object.assign(this, options); this.userData = {}; } }
class Mesh { constructor(geometry, material) { this.geometry = geometry; this.material = material; } }

function build(tier) {
  const layers = [];
  const street = {
    hash(_x, _z, key) { return key === 53 ? .52 : .1; },
    streets() {
      const road = { p: [[0, 0]] };
      return {
        list: [{ road, prof: { rank: 1, bridge: false, width: 6, half: 3 }, runs: [{}] }],
        junctions: [],
        onCarriageway(_x, _z, _pad, except) { return !except; },
      };
    },
    along(_street, _offset, _spacing, callback) { callback(20, 20, 1, 0); },
  };
  const window = {
    KaistDaejeonStreet: street,
    KaistDaejeonLayers: layers,
    KaistDaejeonBuildings: { TYPES: {} },
  };
  const context = {
    window,
    location: { search: "" },
    URLSearchParams,
    console,
  };
  vm.runInNewContext(fs.readFileSync("daejeon-street-clutter.js", "utf8"), context);
  assert.equal(layers.length, 1);
  return layers[0].build({
    K: { tier, mobile: false },
    T: {
      Color,
      BufferGeometry,
      Float32BufferAttribute: Attribute,
      Uint16BufferAttribute: Attribute,
      Uint32BufferAttribute: Attribute,
      MeshStandardMaterial,
      Mesh,
    },
    tx: 0, tz: 0, size: 100, data: { r: [{}], s: [] }, detail: true,
    hAt: () => 0,
    buildings: { buildings: [], at: () => null },
    outside: () => true,
  }).mesh;
}

test("high-quality alley cars add local detail without another draw mesh", () => {
  const mid = build("mid"), high = build("high");
  assert.equal(mid.name, "daejeon-clutter");
  assert.equal(high.name, "daejeon-clutter");
  assert.equal(mid.geometry.index.count / 3, 50);
  assert.equal(high.geometry.index.count / 3, 370);
  assert.equal(high.geometry.attributes.position.count, 740);
  assert.equal(high.castShadow, true);
});

function buildRoofLife(tier) {
  const layers = [];
  const street = {
    hash(x, _z, key) {
      if (key === 46) return x < 45 ? .1 : .8;
      return .5;
    },
    streets() { throw new Error("roof fixture has no roads"); },
  };
  const window = {
    KaistDaejeonStreet: street,
    KaistDaejeonLayers: layers,
    KaistDaejeonBuildings: { TYPES: { HOUSE: 1, VILLA: 2, SHOP: 3 } },
  };
  vm.runInNewContext(fs.readFileSync("daejeon-street-clutter.js", "utf8"), {
    window, location: { search: "" }, URLSearchParams, console,
  });
  const rack = {
    ty: 1, c: [30, 30], p: [[25, 26], [35, 26], [35, 34], [25, 34]],
    roof: "flat", roofY: 10, frame: { cx: 30, cz: 30, L: 10, W: 8, ux: 1, uz: 0 },
  };
  const jars = {
    ty: 2, c: [60, 60], p: [[55, 56], [65, 56], [65, 64], [55, 64]],
    roof: "flat", roofY: 12, frame: { cx: 60, cz: 60, L: 10, W: 8, ux: 1, uz: 0 },
  };
  const at = (x, z) => x >= 25 && x <= 35 && z >= 26 && z <= 34 ? rack :
    x >= 55 && x <= 65 && z >= 56 && z <= 64 ? jars : null;
  return layers[0].build({
    K: { tier, mobile: false },
    T: {
      Color, BufferGeometry, Float32BufferAttribute: Attribute,
      Uint16BufferAttribute: Attribute, Uint32BufferAttribute: Attribute,
      MeshStandardMaterial, Mesh,
    },
    tx: 0, tz: 0, size: 100, data: { r: [], s: [] }, detail: true,
    hAt: () => 0, buildings: { buildings: [rack, jars], at }, outside: () => true,
  }).mesh;
}

test("high-quality roof life closes rack feet and jar rims in the existing batch", () => {
  const mid = buildRoofLife("mid"), high = buildRoofLife("high");
  assert.equal(mid.name, "daejeon-clutter");
  assert.equal(high.name, "daejeon-clutter");
  assert.equal(mid.geometry.index.count / 3, 250);
  assert.equal(high.geometry.index.count / 3, 624);
  assert.equal(high.geometry.attributes.position.count, 1248);
  assert.equal(high.castShadow, true);
});

function buildPlanters(tier) {
  const layers = [];
  const street = {
    hash(_x, z, key) {
      if (key === 43) return z < 41 ? .1 : .9;
      if (key === 45) return .1;
      return .5;
    },
    streets() {
      return {
        list: [], junctions: [],
        onCarriageway(_x, z) { return z < 38 ? { prof: { rank: 1 } } : null; },
      };
    },
  };
  const window = {
    KaistDaejeonStreet: street,
    KaistDaejeonLayers: layers,
    KaistDaejeonBuildings: { TYPES: { HOUSE: 1, VILLA: 2, SHOP: 3 } },
  };
  vm.runInNewContext(fs.readFileSync("daejeon-street-clutter.js", "utf8"), {
    window, location: { search: "" }, URLSearchParams, console,
  });
  const home = {
    ty: 1, c: [45, 45], p: [[40, 40], [50, 40], [50, 50], [40, 50]],
    roof: "gable", roofY: 9,
  };
  const at = (x, z) => x >= 40 && x <= 50 && z >= 40 && z <= 50 ? home : null;
  return layers[0].build({
    K: { tier, mobile: false },
    T: {
      Color, BufferGeometry, Float32BufferAttribute: Attribute,
      Uint16BufferAttribute: Attribute, Uint32BufferAttribute: Attribute,
      MeshStandardMaterial, Mesh,
    },
    tx: 0, tz: 0, size: 100, data: { r: [{}], s: [] }, detail: true,
    hAt: () => 0, buildings: { buildings: [home], at }, outside: () => true,
  }).mesh;
}

test("high-quality foam planters expose soil, rims and individual plants in one batch", () => {
  const mid = buildPlanters("mid"), high = buildPlanters("high");
  assert.equal(mid.name, "daejeon-clutter");
  assert.equal(high.name, "daejeon-clutter");
  assert.equal(mid.geometry.index.count / 3, 60);
  assert.equal(high.geometry.index.count / 3, 630);
  assert.equal(high.geometry.attributes.position.count, 1260);
  assert.equal(high.castShadow, true);
});
