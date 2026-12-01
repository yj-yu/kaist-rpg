// Rebuild the single-draw traffic models from the moving fleet's neutral poses.
// npm install --prefix /tmp/fleet-tools meshoptimizer@1.0.1
// NODE_PATH=/tmp/fleet-tools/node_modules node tools/build-fleet-distance.mjs
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { MeshoptSimplifier } = await import(pathToFileURL(require.resolve("meshoptimizer")));
await MeshoptSimplifier.ready;
globalThis.window = globalThis;
globalThis.THREE = require("../three.min.js");
for (const name of ["specs", "roadster", "details", "police-model", "models"]) require("../fleet-" + name + ".js");

// Collapse the closed vehicle into one vertex stream, applying each wheel, glass
// pane and door's rest transform before simplifying it as a single body.
function neutralGeometry(id) {
  const model = FleetModels.create(id), positions = [], normals = [], colors = [];
  const v = new THREE.Vector3(), rotation = new THREE.Matrix3();
  model.updateMatrixWorld();
  model.traverseVisible(part => {
    if (!part.isMesh || !part.geometry.attributes.color) return;
    const geometry = part.geometry, {position,normal,color} = geometry.attributes;
    rotation.getNormalMatrix(part.matrixWorld);
    const count = geometry.index?.count ?? position.count;
    for (let j = 0; j < count; j++) {
      const i = geometry.index ? geometry.index.getX(j) : j;
      v.fromBufferAttribute(position,i).applyMatrix4(part.matrixWorld);
      positions.push(v.x,v.y,v.z);
      v.fromBufferAttribute(normal,i).applyNormalMatrix(rotation);
      normals.push(v.x,v.y,v.z);
      colors.push(color.getX(i),color.getY(i),color.getZ(i));
    }
  });
  return {
    position:new THREE.Float32BufferAttribute(positions,3),
    normal:new THREE.Float32BufferAttribute(normals,3),
    color:new THREE.Float32BufferAttribute(colors,3)
  };
}

const result = {};
for (const id of Object.keys(FleetSpecs)) {
  const { position, normal, color } = neutralGeometry(id);
  // Weld matching painted vertices to expose panel seams to the simplifier.
  const painted = new Map(), indices = new Uint32Array(position.count);
  for (let i = 0; i < position.count; i++) {
    const key = [...position.array.subarray(i*3, i*3+3), ...color.array.subarray(i*3, i*3+3)].join(",");
    if (!painted.has(key)) painted.set(key, i);
    indices[i] = painted.get(key);
  }
  const [reduced] = MeshoptSimplifier.simplifyWithAttributes(indices, position.array, 3,
    color.array, 3, [.13,.13,.13], null, Math.min(540*3, indices.length), .08, ["Permissive","Prune"]);
  const remap = new Map(), vertices = [], faces = Buffer.alloc(reduced.length*2);
  reduced.forEach((original, i) => {
    if (!remap.has(original)) {
      remap.set(original, vertices.length);
      const vertex = Buffer.alloc(12);
      for (let axis = 0; axis < 3; axis++) {
        vertex.writeInt16LE(Math.round(4096*position.array[original*3+axis]), axis*2);
        vertex.writeInt8(Math.round(127*normal.array[original*3+axis]), 6+axis);
        vertex.writeUInt8(Math.min(255, Math.round(255*color.array[original*3+axis])), 9+axis);
      }
      vertices.push(vertex);
    }
    faces.writeUInt16LE(remap.get(original), i*2);
  });
  result[id] = {vertices:Buffer.concat(vertices).toString("base64"), indices:faces.toString("base64")};
  console.log(id, indices.length/3, "→", reduced.length/3, "triangles");
}
writeFileSync(new URL("../content/vehicles/distance.json", import.meta.url), JSON.stringify(result)+"\n");
