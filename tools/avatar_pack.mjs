// 캐릭터 부품 만들기. Quaternius Ultimate Modular Men/Women(CC0)은 남, 녀 체형마다 같은 뼈대(62관절)를 쓰고
// 옷 한 벌이 머리(머리카락 포함), 상의, 하의, 신발 네 부품으로 나뉜다. 이것을
//   avatar-assets/anims-m.glb, anims-f.glb : 체형별 뼈대 + 게임에 쓰는 동작(한 번만 내려받음)
//   avatar-assets/parts/<체형>-<옷>-<부품>.glb : 부품 하나(동작 없음, 수십 KB)
// 로 나누고 manifest.json의 parts 목록을 다시 쓴다. 게임은 부품 넷을 골라 같은 뼈대에 붙인다.
// 새 옷: OUTFITS에 한 줄 더하고 다시 돌린다(같은 뼈대 GLB면 다른 출처도 됨, 라이선스는 manifest에 기록).
// 실행: npm i --prefix /tmp/gt @gltf-transform/core@4 @gltf-transform/functions@4 @gltf-transform/extensions@4
//       NODE_PATH=/tmp/gt/node_modules node tools/avatar_pack.mjs
// 원본은 저장소에 넣지 않는다(옷 하나 1.6MB). 없으면 고정된 리비전에서 내려받아 /tmp/avsrc에 둔다.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(path.join(process.env.NODE_PATH || ".", "x.js"));
const { NodeIO } = require("@gltf-transform/core");
const { KHRONOS_EXTENSIONS } = require("@gltf-transform/extensions");
const { prune, dedup, quantize } = require("@gltf-transform/functions");

const REPO = "LuanDucate/Ducz.CharacterCreator", REV = "fcd215b58eec5c9ed97d0ba5f696d0e7dc085e08";
const OUTFITS = [ // [체형, 원본 이름, 한국어, 영어]
  ["m", "Casual_Hoodie", "후드티", "Hoodie"], ["m", "Casual_2", "캐주얼", "Casual"], ["m", "Suit", "정장", "Suit"],
  ["m", "Worker", "작업복", "Workwear"], ["m", "Beach", "해변", "Beach"], ["m", "Punk", "펑크", "Punk"],
  ["m", "Adventurer", "탐험가", "Adventurer"], ["m", "Farmer", "농부", "Farmer"], ["m", "Spacesuit", "우주복", "Spacesuit"],
  ["m", "King", "왕", "King"], ["m", "Swat", "특공복", "Tactical"],
  ["f", "Casual", "캐주얼", "Casual"], ["f", "Formal", "원피스", "Formal"], ["f", "Suit", "정장", "Suit"],
  ["f", "Worker", "작업복", "Workwear"], ["f", "Punk", "펑크", "Punk"], ["f", "Adventurer", "탐험가", "Adventurer"],
  ["f", "SciFi", "SF", "Sci-fi"], ["f", "Medieval", "중세", "Medieval"], ["f", "Witch", "마녀", "Witch"], ["f", "Soldier", "군복", "Fatigues"],
];
const SLOT = { Head: "head", Body: "top", Legs: "legs", Pants: "legs", Feet: "feet" };
const KEEP = ["Idle", "Walk", "Run", "Interact", "Death", "Punch_Left", "Punch_Right", "HitRecieve", "Wave"];
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const out = path.join(root, "avatar-assets"), srcDir = "/tmp/avsrc";
const io = new NodeIO().registerExtensions(KHRONOS_EXTENSIONS);
const drop = a => { for (const c of a.listChannels()) c.dispose(); for (const s of a.listSamplers()) s.dispose(); a.dispose(); };
const sweep = doc => { for (const a of doc.getRoot().listAccessors()) if (a.listParents().length <= 1) a.dispose(); };
const pack = b => b === "m" ? "Male" : "Female";
function source(body, name) {
  const file = path.join(srcDir, `${pack(body)}_${name}.glb`);
  if (!fs.existsSync(file)) {
    fs.mkdirSync(srcDir, { recursive: true });
    execFileSync("curl", ["-sfL", "-o", file, `https://raw.githubusercontent.com/${REPO}/${REV}/public/models/${pack(body)}/${name}.glb`]);
  }
  return file;
}
const slug = s => s.toLowerCase().replace(/_/g, "");
fs.rmSync(path.join(out, "parts"), { recursive: true, force: true });
fs.mkdirSync(path.join(out, "parts"), { recursive: true });
const manifest = JSON.parse(fs.readFileSync(path.join(out, "manifest.json"), "utf8"));
const sizes = {};

// 1) 체형별 뼈대 + 동작
for (const [body, name] of [["m", "Casual_Hoodie"], ["f", "Casual"]]) {
  const doc = await io.read(source(body, name)), r = doc.getRoot();
  for (const a of r.listAnimations()) if (!KEEP.includes(a.getName())) drop(a);
  for (const n of r.listNodes()) { if (n.getMesh()) { n.setMesh(null); n.setSkin(null); } }
  for (const m of r.listMeshes()) m.dispose();
  for (const s of r.listSkins()) s.dispose();
  sweep(doc); await doc.transform(prune({ keepLeaves: true }), dedup());
  const file = `anims-${body}.glb`; await io.write(path.join(out, file), doc); sizes[file] = fs.statSync(path.join(out, file)).size;
}
// 2) 부품
const parts = [];
for (const [body, name, ko, en] of OUTFITS) {
  const probe = await io.read(source(body, name));
  const nodes = probe.getRoot().listNodes().filter(n => n.getMesh() && /_(Head|Body|Legs|Pants|Feet)$/.test(n.getName()));
  for (const node of nodes) {
    const slot = SLOT[/_(\w+)$/.exec(node.getName())[1]], keepName = node.getName();
    const doc = await io.read(source(body, name)), r = doc.getRoot();
    for (const a of r.listAnimations()) drop(a);
    for (const n of r.listNodes()) if (n.getMesh() && n.getName() !== keepName) { const m = n.getMesh(); n.setMesh(null); n.setSkin(null); m.dispose(); }
    sweep(doc);
    await doc.transform(prune({ keepLeaves: true }), dedup(), quantize({ quantizePosition: 14, quantizeNormal: 10 }));
    const id = `${body}-${slug(name)}-${slot}`, file = `parts/${id}.glb`;
    await io.write(path.join(out, file), doc); sizes[file] = fs.statSync(path.join(out, file)).size;
    parts.push({ id, body, slot, outfit: slug(name), file, label: [ko, en], source: `public/models/${pack(body)}/${name}.glb` });
  }
}
// 순서는 멀티 전송 번호라 바꾸지 않는다: 기존 목록 순서를 지키고 새 부품만 뒤에 붙인다
const old = (manifest.parts || []).map(p => p.id), order = id => { const i = old.indexOf(id); return i < 0 ? 1e6 + parts.findIndex(p => p.id === id) : i; };
parts.sort((a, b) => order(a.id) - order(b.id));
Object.assign(manifest, { version: 3, source: REPO, revision: REV, bodies: { m: { anims: "anims-m.glb", label: ["남성", "Male"] }, f: { anims: "anims-f.glb", label: ["여성", "Female"] } }, parts });
delete manifest.characters; delete manifest.anims;
fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
let total = 0; for (const [f, s] of Object.entries(sizes)) { total += s; console.log(f, s); }
console.log("parts", parts.length, "total", total);
