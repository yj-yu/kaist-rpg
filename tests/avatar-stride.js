// 보폭 늘리기(campus-avatar.js stride) 검사: 실제 GLB 걷기, 달리기 동작으로
// 1) 게임 속도에서 발이 더 멀리 움직이고(미끄러짐 감소) 2) 정강이 끝이 발 뼈에서 떨어지지 않고
// 3) 보폭을 끈 다음 프레임은 원래 동작 그대로인지 본다. 브라우저는 쓰지 않는다.
// node tests/run.js tests/avatar-stride.js /tmp/out
const assert = require("node:assert/strict");
module.exports = async () => {
  const fs = require("node:fs"), path = require("node:path"), root = path.join(__dirname, ".."), T = require(path.join(root, "three.min.js"));
  const source = fs.readFileSync(path.join(root, "campus-avatar.js"), "utf8");
  const priorWindow = global.window, priorProgress = global.ProgressEvent;
  global.window = { THREE: T }; global.ProgressEvent ??= class { constructor(type, o) { this.type = type; Object.assign(this, o); } };
  try {
    require(path.join(root, "avatar-gltf-loader.js"));
    const start = source.indexOf(" const qa=new T.Quaternion()"), end = source.indexOf(" // 앉음 정도.", start);
    const line = key => source.split("\n").find(l => l.includes(key));
    assert(start >= 0 && end > start && line(" const tick=(inst,dt)=>") && line(" const gaitRate="), "stride, tick, gaitRate");
    const { tick, gaitRate } = new Function("T", "reshape", "hatHair", "outerShell",
      source.slice(start, end) + "\n" + line(" const tick=(inst,dt)=>") + "\n" + line(" const gaitRate=") + "\nreturn {tick,gaitRate};")(T, () => {}, () => {}, () => {});
    for (const body of ["m", "f"]) {
      const bytes = fs.readFileSync(path.join(root, "avatar-assets", "anims-" + body + ".glb"));
      const base = await new Promise((res, rej) => new T.GLTFLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), "", res, rej));
      for (const [clip, name, v] of [["Walk", "walk", 7.5], ["Run", "run", 14]]) {
        const make = () => {
          const model = base.scene.clone(true), wrapper = new T.Group(), by = {}; wrapper.add(model); model.traverse(o => by[o.name] = o);
          const leg = k => ({ u: by["UpperLeg" + k], l: by["LowerLeg" + k], f: by["Foot" + k] });
          const mixer = new T.AnimationMixer(model), act = mixer.clipAction(base.animations.find(c => c.name === clip)); act.play();
          wrapper.updateMatrixWorld(true);
          // 쉬는 자세에서 정강이 좌표로 본 발목 자리
          const ankle = ["L", "R"].map(k => by["LowerLeg" + k].worldToLocal(by["Foot" + k].getWorldPosition(new T.Vector3())));
          return { wrapper, model, mixer, act, body, by, ankle, clip: name, actions: { [name]: act }, legRig: { hips: by.UpperLegL.parent, L: leg("L"), R: leg("R") } };
        };
        const inst = make(), ref = make(), lim = name === "run" ? [.9, 1.6] : [.85, 1.9];
        const rate = gaitRate(inst, name, v, ...lim);
        assert(inst.strideAmp > 1.3, body + " " + name + " widens the stride at game speed");
        inst.act.setEffectiveTimeScale(rate); ref.act.setEffectiveTimeScale(rate);
        const range = { inst: [1e9, -1e9], ref: [1e9, -1e9] }; let worst = 0, worstRef = 0;
        const fz = (o, k) => o.by["Foot" + k].getWorldPosition(new T.Vector3()).z;
        const gap = (o, i, k) => o.by["LowerLeg" + k].localToWorld(o.ankle[i].clone()).distanceTo(o.by["Foot" + k].getWorldPosition(new T.Vector3()));
        for (let i = 0; i < 120; i++) {
          gaitRate(inst, name, v, ...lim); tick(inst, 1 / 60); ref.mixer.update(1 / 60);
          inst.wrapper.updateMatrixWorld(true); ref.wrapper.updateMatrixWorld(true);
          for (const [k, o, r] of [["L", inst, range.inst], ["R", inst, range.inst], ["L", ref, range.ref], ["R", ref, range.ref]]) { const z = fz(o, k); r[0] = Math.min(r[0], z); r[1] = Math.max(r[1], z); }
          ["L", "R"].forEach((k, j) => { worst = Math.max(worst, gap(inst, j, k)); worstRef = Math.max(worstRef, gap(ref, j, k)); });
        }
        const grow = (range.inst[1] - range.inst[0]) / (range.ref[1] - range.ref[0]);
        assert(grow > 1.25, body + " " + name + " foot travel grows " + grow.toFixed(2));
        assert(worst < worstRef + .015, body + " " + name + " shin stays on the foot: gap " + worst.toFixed(3) + " vs authored " + worstRef.toFixed(3));
        // 보폭을 끄면 다음 프레임은 원래 동작과 같아야 한다(누적 없음)
        tick(inst, 1 / 60); ref.mixer.update(1 / 60);
        for (const b of ["Body", "UpperLegL", "LowerLegL", "UpperLegR", "LowerLegR", "FootL", "FootR"]) {
          const a = inst.by[b], r = ref.by[b];
          assert(a.position.distanceTo(r.position) < 1e-5 && Math.abs(Math.abs(a.quaternion.dot(r.quaternion)) - 1) < 1e-6, body + " " + name + " " + b + " restored");
        }
        console.log(body, name, "rate", rate.toFixed(2), "amp", gaitRate(inst, name, v, ...lim) && inst.strideAmp.toFixed(2), "travel x" + grow.toFixed(2), "gap", worst.toFixed(3), "authored", worstRef.toFixed(3));
      }
    }
  } finally {
    if (priorWindow === undefined) delete global.window; else global.window = priorWindow;
    if (priorProgress === undefined) delete global.ProgressEvent; else global.ProgressEvent = priorProgress;
  }
};
