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
  assert.equal(high.geometry.index.count / 3, 200);
  assert.equal(high.geometry.attributes.position.count, 400);
  assert.equal(high.castShadow, true);
});
