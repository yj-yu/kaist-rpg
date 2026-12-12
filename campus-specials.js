/* campus-specials.js: KAIST 특수 인물. 관악 RPG의 special-npcs를 KRPG API로 다시 만든 것.
   - 자료 content/special-npcs.json. 모두 지어낸 인물이고 별명만 쓴다.
   - 정해진 건물 앞에 게임 시각(K.clock)에 맞춰서만 나타난다. 150m 안에 들어올 때만 메시를 세운다(인물마다 하나, 지연 생성).
   - E로 대화: 하루 첫 대화마다 친밀도 +1, 단계(0~3)마다 대사가 바뀐다. 부탁: visit(건물을 차례로 E로 들르기), quiz(고르기).
   - 수첩: 놀거리 판의 "특수 인물 수첩". 만난 사람은 자리와 시간, 친밀도, 기념품. 못 만난 사람은 힌트만.
   저장 localStorage "kaist.specials.v1" {met, aff, talked, q:{id:step}, done}
   API: KRPG.specials = { ready, list(), state, spot(id), open(id), book() }  끄기: ?specials=0 */
(function () {
  "use strict";
  if (/[?&]specials=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => (Array.isArray(a) ? L(a[0], a[1] || a[0]) : "");
  const KEY = "kaist.specials.v1", SHOW = 150, TALK = 3.2;
  const VERSION = document.currentScript?.src ? new URL(document.currentScript.src).search : "";
  const rec = v => v !== null && typeof v === "object" && !Array.isArray(v);
  let S = { met: {}, aff: {}, talked: {}, q: {}, done: {}, mile: {}, wk: {} };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null");
    if (rec(s)) for (const k of Object.keys(S)) if (rec(s[k])) S[k] = s[k];
  } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
  const hourNow = () => (K.clock && Number.isFinite(K.clock.hour) ? K.clock.hour : new Date().getHours() + new Date().getMinutes() / 60);
  const dayNow = () => (K.clock && Number.isFinite(K.clock.day) ? "g" + K.clock.day : "d" + new Date().toDateString());
  const inHours = (h, r) => (h >= r[0] && h < r[1]) || (h + 24 >= r[0] && h + 24 < r[1]);
  const hh = v => { v = ((v % 24) + 24) % 24; const m = Math.round((v % 1) * 60); return Math.floor(v) + ":" + String(m).padStart(2, "0"); };
  // 받침에 맞춰 "와/과"
  const wa = w => { const c = w.charCodeAt(w.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? w + "과" : w + "와"; };
  const stage = id => Math.min(S.done[id] ? 3 : 2, (S.aff[id] || 0) >= 9 ? 3 : (S.aff[id] || 0) >= 5 ? 2 : (S.aff[id] || 0) >= 2 ? 1 : 0);

  K.onBuilt(function () {
    const T = window.THREE, R = K.rpg;
    const byCode = new Map();
    for (const B of K.buildings) if (B.b.in && B.b.d && !byCode.has(B.b.d)) byCode.set(B.b.d, B);
    const bname = code => { const B = byCode.get(code); return B ? (I18N.lang === "en" && B.b.en) || B.b.n || code : code; };
    const gy = (x, z) => (K.walkHeightAt ? K.walkHeightAt(x, z) : K.hAt(x, z)) || 0;
    let npcs = [], ready = false;

    // 건물 바깥 빈자리: 중심에서 바깥으로 경계를 찾아 2.5m 더 나간 곳. 인물마다 시작 방향을 다르게.
    function spotFor(B, seed) {
      for (let k = 0; k < 24; k++) {
        const a = seed + k * Math.PI / 12, x = B.c[0] + Math.cos(a) * 80, z = B.c[1] + Math.sin(a) * 80;
        let lo = 0, hi = 1;
        for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (K.buildingAt(B.c[0] + (x - B.c[0]) * m, B.c[1] + (z - B.c[1]) * m)) lo = m; else hi = m; }
        const d = Math.hypot(x - B.c[0], z - B.c[1]) * hi, out = d + 2.5, ux = (x - B.c[0]) / 80, uz = (z - B.c[1]) / 80;
        const px = B.c[0] + ux * out, pz = B.c[1] + uz * out;
        // 보행 판정(pedestrian=true)은 벤치, 파라솔 탁자 같은 단단한 소품까지 본다. 몸 둘레 네 점도 비어 있어야 한다.
        const free = (x, z) => !K.buildingAt(x, z, true) && [[.6, 0], [-.6, 0], [0, .6], [0, -.6]].every(([a, b]) => !K.buildingAt(x + a, z + b, true));
        if (free(px, pz) && !K.buildingAt(px + ux * 1.5, pz + uz * 1.5) && !(K.waterAt && K.waterAt(px, pz))) return [px, pz, Math.atan2(ux, uz)];
      }
      return null;
    }
    let hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 0) % 628 / 100; };

    function label(n) {
      const cv = document.createElement("canvas"); cv.width = 512; cv.height = 128;
      const c = cv.getContext("2d"); c.font = "bold 46px system-ui,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      const text = n.emoji + " " + P(n.name), w = Math.min(500, c.measureText(text).width + 40);
      c.fillStyle = "rgba(20,26,40,.78)"; c.beginPath(); c.roundRect ? c.roundRect(256 - w / 2, 22, w, 84, 30) : c.rect(256 - w / 2, 22, w, 84); c.fill();
      c.fillStyle = "#ffd75e"; c.fillText(text, 256, 66);
      const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
      const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthWrite: false, transparent: true }));
      sp.scale.set(3.2, .8, 1); sp.position.y = 2.35; sp.renderOrder = 4; return sp;
    }
    // makeStudent는 부품 메시가 30개 넘게 나온다. 특수 인물은 서 있기만 하므로 재질별로 한 메시씩 합쳐 그리기 호출을 줄인다.
    // 재질 색을 정점 색에 곱해 넣고 한 메시로 합친다(인물 하나에 그리기 호출 1번). 재질은 모든 특수 인물이 같이 쓴다.
    let shared = null;
    function bake(root) {
      root.updateMatrixWorld(true);
      const parts = [];
      root.traverse(o => {
        if (!o.isMesh || !o.geometry || Array.isArray(o.material)) return;
        const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()); g.applyMatrix4(o.matrixWorld);
        if (!g.attributes.normal) g.computeVertexNormals();
        parts.push({ g, c: o.material.color || new T.Color(1, 1, 1), vc: !!o.material.vertexColors });
      });
      let count = 0; for (const p of parts) count += p.g.attributes.position.count;
      const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), col = new Float32Array(count * 3); let off = 0;
      for (const { g, c, vc } of parts) {
        const P = g.attributes.position, N = g.attributes.normal, C = vc && g.attributes.color;
        for (let i = 0; i < P.count; i++) {
          const o3 = (off + i) * 3;
          pos[o3] = P.getX(i); pos[o3 + 1] = P.getY(i); pos[o3 + 2] = P.getZ(i);
          nor[o3] = N.getX(i); nor[o3 + 1] = N.getY(i); nor[o3 + 2] = N.getZ(i);
          col[o3] = c.r * (C ? C.getX(i) : 1); col[o3 + 1] = c.g * (C ? C.getY(i) : 1); col[o3 + 2] = c.b * (C ? C.getZ(i) : 1);
        }
        off += P.count; g.dispose();
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(pos, 3)); geo.setAttribute("normal", new T.BufferAttribute(nor, 3)); geo.setAttribute("color", new T.BufferAttribute(col, 3));
      shared = shared || new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, metalness: 0 });
      const mesh = new T.Mesh(geo, shared); mesh.castShadow = K.tier !== "low"; return mesh;
    }
    function ensureMesh(n) {
      if (n.mesh) return n.mesh;
      let body;
      if (K.makeStudent) { const st = K.makeStudent(n.jacket || "#555"); try { body = bake(st); } catch (e) { console.warn("special npc bake", e); body = st; } }
      else { body = new T.Mesh(new T.CapsuleGeometry(.3, 1.1, 4, 8), new T.MeshLambertMaterial({ color: n.jacket })); body.position.y = .85; }
      const g = new T.Group();
      g.add(body, label(n)); g.userData.body = body; g.visible = false; K.scene.add(g);
      // 가까이 오면 campus-avatar.js가 새 캐릭터로 입힌다(구운 인형은 멀거나 입힐 자리가 없을 때 대신 보임). 인물마다 늘 같은 모습.
      Object.assign(g.userData, { figure: body, legL: new T.Object3D(), avatarSeed: "special:" + n.id, avatarTop: n.jacket || undefined });
      K.avatar?.track?.(g);
      return (n.mesh = g);
    }

    function load(data) {
      for (const n of (data && data.npcs) || []) {
        if (!n || typeof n.id !== "string" || !Array.isArray(n.haunts) || !Array.isArray(n.lines)) continue;
        n.spots = n.haunts.map((h, i) => { const B = byCode.get(h.b); const s = B && spotFor(B, hash(n.id) + i); return s && { b: h.b, h: h.h, x: s[0], z: s[1], yaw: s[2] }; }).filter(Boolean);
        if (n.spots.length) npcs.push(n);
      }
      ready = true; tick(); K.refreshGoals?.();
    }
    fetch("content/special-npcs.json" + VERSION).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(load).catch(e => console.warn("special npcs", e));

    // 0.5초마다 누가 어디 있는지 정한다
    let near = null, acc = 0; const announced = {};
    function tick() {
      const h = hourNow(), p = K.player.pos; near = null; let best = TALK;
      for (const n of npcs) {
        // 같이 걷는 중(campus-escort.js)이면 자리를 정하지 않고 그 모듈이 옮긴다
        if (n.follow) { n.at = null; continue; }
        const s = n.spots.find(s => inHours(h, s.h));
        n.at = s || null;
        const d = s ? Math.hypot(p.x - s.x, p.z - s.z) : Infinity;
        if (d < SHOW) {
          // 못 만난 인물이 40m 안에 처음 보이면 하루 한 번 알려 준다
          if (d < 40 && !S.met[n.id] && announced[n.id] !== dayNow()) { announced[n.id] = dayNow(); K.toast?.("⭐ " + L("근처에 누군가 서 있다: ", "Someone is standing nearby: ") + n.emoji + " " + P(n.tag)); }
          const m = ensureMesh(n);
          if (!m.visible || m.userData.spot !== s) { m.position.set(s.x, gy(s.x, s.z), s.z); m.rotation.y = s.yaw; m.userData.spot = s; m.visible = true; }
          K.avatar?.track?.(m); // 아바타 모듈이 나중에 준비돼도 입힐 후보에 들어가게
          if (d < best && !K.vehicles?.active) { best = d; near = n; }
        } else if (n.mesh) n.mesh.visible = false;
      }
    }
    K.onFrame(dt => {
      if (!ready) return;
      if ((acc += dt) > .5) { acc = 0; tick(); }
      const p = K.player.pos;
      for (const n of npcs) {
        const m = n.mesh; if (!m || !m.visible || n.follow) continue;
        const d = Math.hypot(p.x - m.position.x, p.z - m.position.z);
        // 다가오면 한 번 손을 흔든다(새 캐릭터를 입었을 때만 보인다). 멀어지면 다음에 또.
        if (d < 7 && !n.waved && !K.vehicles?.active) { n.waved = true; m.userData.avatarWave = performance.now() + 1600; } else if (d > 14) n.waved = false;
        if (d < 12) { const want = Math.atan2(p.x - m.position.x, p.z - m.position.z); let dy = want - m.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); m.rotation.y += dy * Math.min(1, dt * 4); }
      }
    });

    (K.interactors = K.interactors || []).push({
      priority: 2,
      prompt: () => (near && !dialog?.open ? near.emoji + " " + L(wa(P(near.name)) + " 이야기", "Talk to " + P(near.name)) : null),
      interact: () => { if (!near) return false; open(near.id); return true; }
    });

    // 부탁: 건물 방문은 기존 visit 이벤트(E로 건물 카드 열기)로 센다
    function requestStop(n) {
      if (n.quest?.kind !== "visit" || S.done[n.id] || !(n.id in S.q)) return null;
      const step = S.q[n.id], code = n.quest.sites[step], building = byCode.get(code);
      if (!building) return null;
      return {step, building, label: code + " " + bname(code)};
    }
    function progressText(n, stop) {
      const progress = stop.step + "/" + n.quest.sites.length;
      return L("방문 " + progress + " / 다음 목적지 " + stop.label, "Visited " + progress + " / Next stop " + stop.label);
    }
    function visitHint() {
      return document.getElementById("b-act")?.hidden === false
        ? L("목적지 건물 옆에서 화면의 E 버튼을 누르세요.", "Tap the on-screen E beside the destination building.")
        : L("목적지 건물 옆에서 E 키를 누르세요.", "Press E beside the destination building.");
    }
    // Only advance a pin while it still belongs to this request. Players can replace or clear it.
    let guidedRequest = null;
    function setRequestGuide(n, stop) {
      const nav = K.wayfinding;
      if (!nav || !stop) return;
      const pin = nav.destination(stop.building, stop.building.c, stop.label + " / " + P(n.name));
      if (!pin) return;
      nav.pin(pin, {resumeStory: false});
      guidedRequest = {id: n.id, pin};
    }
    function refreshRequestGuide(n) {
      if (guidedRequest?.id !== n.id) return;
      const owned = K.wayfinding?.manual === guidedRequest.pin;
      guidedRequest = null;
      if (!owned) return;
      const stop = requestStop(n);
      if (stop) setRequestGuide(n, stop);
      else K.wayfinding.clear();
    }
    function requestGuideButton(n, dialog) {
      const button = btn("🧭 " + L("부탁 목적지 안내", "Track request stops"), () => {
        setRequestGuide(n, requestStop(n));
        dialog.close();
      });
      button.setAttribute("aria-label", button.textContent + " / " + P(n.name) + " / " + requestStop(n).label);
      return button;
    }
    function complete(n) {
      S.done[n.id] = 1; delete S.q[n.id]; S.aff[n.id] = (S.aff[n.id] || 0) + 3; save();
      R.addXP(n.quest.xp || 80, L("특수 인물 부탁", "Special request") + ": " + P(n.name));
      K.toast?.(n.emoji + " " + P(n.quest.done) + (n.quest.gift ? "\n🎁 " + P(n.quest.gift) : ""), true);
      K.emit("specialQuest", { id: n.id });
      milestones();
      refreshRequestGuide(n);
      render();
    }
    // 이번 주 작은 부탁: 큰 부탁을 끝낸 인물이 게임 7일마다 하나씩(방문, 낚시, 괴담, 사진)
    const weekNo = () => Math.floor((K.clock?.day ?? Math.floor(Date.now() / 864e5)) / 7);
    function weekly(n) {
      const w = weekNo(), cur = S.wk[n.id];
      if (cur && cur.w === w) return cur;
      const kind = ["fish", "legend", "photo", "busk", "lecture"].includes(n.quest?.kind) ? n.quest.kind : "visit";
      const sites = [...new Set([...(n.quest?.sites || []), ...n.haunts.map(h => h.b)])].filter(c => byCode.has(c));
      return { w, kind, site: kind === "visit" && sites.length ? sites[(w + n.id.length) % sites.length] : null, on: 0, done: 0 };
    }
    const weeklyAsk = f => f.kind === "visit" ? L(`이번 주에 ${bname(f.site)}에 들러서 안부 좀 전해 줄래?`, `Could you stop by ${bname(f.site)} this week and say hi for me?`)
      : f.kind === "fish" ? L("연못에서 아무거나 하나만 낚아 와 줄래? 이번 주 조사 몫이야.", "Could you catch just one thing at a pond? It's this week's survey share.")
      : f.kind === "legend" ? L("괴담 하나만 더 살펴봐 줄래? 기록장이 또 비었어.", "Could you check one more legend? The logbook's empty again.")
      : f.kind === "busk" ? L("이번 주에 한 번만 버스킹해 줄래? 관객 없어도 괜찮아.", "Could you busk once this week? No crowd needed.")
      : f.kind === "lecture" ? L("강의 하나만 들어 줘. 출석부가 너무 허전해.", "Attend just one lecture for me. The roster looks lonely.")
      : L("사진 공모전에 괜찮은 거 한 장만 내 줘. 40점은 넘게.", "Submit one decent photo to the contest. Over 40 points.");
    function weeklyDone(n) {
      const f = S.wk[n.id]; if (!f || f.done) return;
      f.done = 1; S.aff[n.id] = (S.aff[n.id] || 0) + 1; save();
      R.addXP(40, L("이번 주 작은 부탁", "Weekly favor") + ": " + P(n.name));
      K.toast?.(n.emoji + " " + L("작은 부탁 끝! 고마워, 다음 주에 또 봐.", "Favor done! Thanks, see you next week."));
      K.emit("specialQuest", { id: n.id, weekly: true }); render();
    }
    const weeklyActive = (n, kind) => { const f = S.wk[n.id]; return f && f.w === weekNo() && f.on && !f.done && f.kind === kind ? f : null; };
    K.on("visit", e => {
      const code = e && e.B && e.B.b.d; if (!code) return;
      for (const n of npcs) { const f = weeklyActive(n, "visit"); if (f && f.site === code) weeklyDone(n); }
      for (const n of npcs) {
        if (n.quest?.kind !== "visit" || !(n.id in S.q) || S.done[n.id]) continue;
        const step = S.q[n.id] | 0, sites = n.quest.sites;
        if (sites[step] !== code) continue;
        S.q[n.id] = step + 1; save();
        if (step + 1 >= sites.length) complete(n);
        else {
          refreshRequestGuide(n);
          K.toast?.(n.emoji + " " + progressText(n, requestStop(n)));
        }
      }
    });

    // 횟수형 부탁: fish(낚기), legend(괴담 살피기), photo(사진 공모전 출품)
    const MIN_PHOTO_SCORE = 40;
    const COUNT = { fish: "fishCatch", legend: "legend", photo: "photoContest", lost: "lostReturn", askway: "askWay", busk: "busk", lecture: "lecture" };
    for (const [kind, ev] of Object.entries(COUNT)) K.on(ev, e => {
      if (kind === "photo" && !(e?.score >= MIN_PHOTO_SCORE)) return; // 주제 건물을 제대로 담은 사진만
      if (kind === "askway" && !e?.ok) return; // 바른 길을 알려 준 것만
      for (const n of npcs) if (weeklyActive(n, kind)) weeklyDone(n);
      for (const n of npcs) {
        if (n.quest?.kind !== kind || !(n.id in S.q) || S.done[n.id]) continue;
        S.q[n.id] = (S.q[n.id] | 0) + 1; save();
        if (S.q[n.id] >= n.quest.count) complete(n);
        else K.toast?.(n.emoji + " " + L(`부탁: ${S.q[n.id]}/${n.quest.count}`, `Request: ${S.q[n.id]}/${n.quest.count}`));
      }
    });

    // 수첩 전부 채우기 보상: 모두 만나기, 모든 부탁 끝내기(한 번씩)
    function milestones() {
      S.mile = rec(S.mile) ? S.mile : {};
      if (!S.mile.met && npcs.length && npcs.every(n => S.met[n.id])) { S.mile.met = 1; save(); R.addXP(200, L("특수 인물 모두 만남", "Met every special person")); K.toast?.("🏅 " + L("칭호: 캠퍼스 마당발 (특수 인물을 모두 만났다)", "Title: Campus Connector (met every special person)"), true); }
      if (!S.mile.done && npcs.length && npcs.every(n => S.done[n.id])) { S.mile.done = 1; save(); R.addXP(300, L("모든 부탁 완료", "Every request done")); K.toast?.("🏅 " + L("칭호: 캠퍼스 해결사 (모든 부탁을 들어줬다)", "Title: Campus Fixer (finished every request)"), true); }
    }
    // 화면
    let dialog = null, current = null, quiz = false;
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    const btn = (text, fn) => { const b = el("button", null, text); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#specials .say{background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.55}#specials .tag{color:#9fb3c8;font-size:13px;margin:0}" +
      "#specials .hearts{color:#ff8fab;letter-spacing:2px}#specials .opts{display:flex;flex-direction:column;gap:6px;margin-top:8px}#specials .opts button{text-align:left}" +
      "#specials ul{list-style:none;padding:0;margin:8px 0 0;max-height:60vh;overflow:auto}#specials li{padding:8px 10px;margin:0 0 6px;border-radius:10px;background:#1d2a3e}#specials li.unmet{opacity:.75;font-style:italic}";
    document.head.append(css);
    function ensureDialog() {
      if (dialog) return dialog;
      dialog = el("dialog", "album"); dialog.id = "specials"; dialog.setAttribute("aria-labelledby", "specials-title");
      dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
      document.body.append(dialog); return dialog;
    }
    const hearts = id => { const s = stage(id); return "♥".repeat(s + 1) + "♡".repeat(3 - s); };
    function photoRequest(n, details, actions) {
      if (n.quest?.kind !== "photo" || S.done[n.id] || !(n.id in S.q)) return;
      const progress = (S.q[n.id] | 0) + "/" + n.quest.count;
      const text = L(`출품 ${progress}장. 놀거리의 사진 공모전에서 ${MIN_PHOTO_SCORE}점 이상 받은 사진이 집계돼요.`,
                     `Submitted ${progress}. Photos scoring at least ${MIN_PHOTO_SCORE} points in the Play menu’s photo contest count.`);
      details.append(el("br"), el("span", "tag", "📸 " + text));
      if (K.photoContest?.open) actions.append(btn(L("사진 공모전 열기", "Open photo contest"), () => {
        dialog.close();
        K.photoContest.open();
      }));
    }
    function render() {
      if (!dialog || !dialog.open || !current) return;
      const n = current, q = n.quest, st = stage(n.id);
      dialog.replaceChildren();
      const h = el("h2", null, n.emoji + " " + P(n.name)); h.id = "specials-title";
      const tag = el("p", "tag"); tag.append(P(n.tag) + "  "); tag.append(el("span", "hearts", hearts(n.id)));
      const say = el("p", "say", P(quiz ? q.ask : n.lines[Math.min(st, n.lines.length - 1)]));
      // 친해지면 다른 특수 인물 얘기를 꺼낸다(못 만난 사람이면 그 사람 힌트). 창을 열 때 한 번 정한다.
      // 내가 한 일을 알아보는 한마디(인물의 부탁 종류에 맞춰). 창을 열 때 한 번 정한다.
      if (!quiz && current.remark === undefined) current.remark = remark(n);
      if (!quiz && current.remark) say.append(el("br"), el("br"), document.createTextNode("💭 " + current.remark));
      if (!quiz && st >= 1 && current.gossip === undefined) { const o = npcs.filter(x => x !== n); const g = Math.random() < .5 && o.length ? o[Math.floor(Math.random() * o.length)] : null; current.gossip = g; }
      const go = !quiz && current.gossip;
      if (go) say.append(el("br"), el("br"), document.createTextNode("💬 " + (S.met[go.id] ? L(`${P(go.name)}? 그 사람 '${P(go.tag)}'라더라. 요즘 잘 지내나?`, `${P(go.name)}? I hear they're '${P(go.tag)}'. Doing alright these days?`) : L("내가 아는 사람 중에 별난 사람이 하나 있는데... ", "I know someone a little unusual... ") + P(go.hint))));
      const row = el("div", "row"), opts = el("div", "opts");
      if (q && !S.done[n.id]) {
        if (quiz) {
          q.options.forEach((o, i) => opts.append(btn(P(o), () => {
            if (q.answer < 0 || i === q.answer) { quiz = false; complete(n); }
            else { say.textContent = P(q.wrong || ["다시 생각해 보자.", "Think again."]); }
          })));
        } else if (n.id in S.q) {
          const stop = requestStop(n);
          photoRequest(n, say, row);
          if (q.kind === "lost") say.append(el("br"), el("br"), document.createTextNode("🧺 " + L(`돌려준 분실물 ${S.q[n.id] | 0}/${q.count}. 건물 둘레에 떨어진 물건을 E로 주워 주인 건물에 가져다주세요.`, `Lost items returned ${S.q[n.id] | 0}/${q.count}. Pick up items near buildings with E and take them to the owner's building.`)));
          if (q.kind === "askway") say.append(el("br"), el("br"), document.createTextNode("❓ " + L(`바르게 안내한 사람 ${S.q[n.id] | 0}/${q.count}. 머리 위에 ❓가 뜬 보행자에게 말을 걸어 보세요.`, `People guided correctly ${S.q[n.id] | 0}/${q.count}. Talk to passersby with a ❓ above their heads.`)));
          if (q.kind === "legend") say.append(el("br"), el("br"), document.createTextNode("👻 " + L(`살핀 괴담 ${S.q[n.id] | 0}/${q.count}. 괴담 도감의 소문을 따라가 보세요.`, `Legends investigated ${S.q[n.id] | 0}/${q.count}. Follow the rumors in the legend log.`)));
          if (q.kind === "busk") say.append(el("br"), el("br"), document.createTextNode("🎸 " + L(`공연 ${S.q[n.id] | 0}/${q.count}. 놀거리의 🎸 버스킹에서 명당을 골라 공연해 보세요.`, `Shows ${S.q[n.id] | 0}/${q.count}. Use 🎸 Busking in Play and perform at a spot.`)));
          if (q.kind === "lecture") say.append(el("br"), el("br"), document.createTextNode("🎓 " + L(`들은 강의 ${S.q[n.id] | 0}/${q.count}. 과목 건물 카드의 🎓 강의 듣기를 눌러 보세요.`, `Lectures ${S.q[n.id] | 0}/${q.count}. Press 🎓 on a course building's card.`)));
          if (q.kind === "fish") say.append(el("br"), el("br"), document.createTextNode("🎣 " + L(`낚은 수 ${S.q[n.id] | 0}/${q.count}. 연못가에서 물 쪽을 보고 E.`, `Caught ${S.q[n.id] | 0}/${q.count}. Face the water at a pond and press E.`)));
          if (stop) say.append(el("br"), el("br"), document.createTextNode("📌 " + progressText(n, stop)), el("br"), document.createTextNode(visitHint()));
          if (stop && K.wayfinding) row.append(requestGuideButton(n, dialog));
          row.append(btn(L("부탁 그만두기", "Drop request"), () => { delete S.q[n.id]; save(); refreshRequestGuide(n); K.refreshGoals?.(); render(); }));
        } else {
          row.append(btn("🙋 " + L("부탁 들어 보기", "Hear the request"), () => {
            if (q.kind === "quiz") { quiz = true; render(); return; }
            say.textContent = P(q.ask); row.replaceChildren(btn("👍 " + L("맡을게요", "I'm on it"), () => { S.q[n.id] = 0; save(); K.refreshGoals?.(); K.toast?.(n.emoji + " " + L("부탁을 맡았다: ", "Request accepted: ") + (q.kind === "fish" ? L(`연못에서 ${q.count}번 낚기`, `catch ${q.count} at a pond`) : q.kind === "legend" ? L(`괴담 ${q.count}개 살피기`, `investigate ${q.count} legends`) : q.kind === "lost" ? L(`분실물 ${q.count}개 돌려주기`, `return ${q.count} lost items`) : q.kind === "askway" ? L(`길 묻는 사람 ${q.count}명 안내하기`, `guide ${q.count} lost visitors`) : q.kind === "photo" ? L(`사진 공모전에 ${q.count}장 출품`, `submit ${q.count} contest photos`) : q.kind === "busk" ? L(`버스킹 ${q.count}번`, `busk ${q.count} times`) : q.kind === "lecture" ? L(`강의 ${q.count}번 듣기`, `attend ${q.count} lectures`) : bname(q.sites[0]) + L("부터", " first"))); render(); }), btn(L("나중에", "Later"), () => render()));
          }));
        }
      } else if (S.done[n.id]) {
        if (q?.gift) say.append(el("br"), el("br"), document.createTextNode("🎁 " + L("받은 기념품: ", "Keepsake: ") + P(q.gift)));
        const f = weekly(n);
        if (f.done) say.append(el("br"), document.createTextNode("✅ " + L("이번 주 작은 부탁은 끝났어요. 다음 주에 또.", "This week's favor is done. Again next week.")));
        else if (f.on) say.append(el("br"), el("br"), document.createTextNode("📌 " + weeklyAsk(f)));
        else row.append(btn("🙋 " + L("이번 주 작은 부탁", "This week's favor"), () => { f.on = 1; S.wk[n.id] = f; save(); K.toast?.(n.emoji + " " + L("작은 부탁을 맡았다", "Favor accepted")); K.refreshGoals?.(); render(); }));
      }
      row.append(btn("⭐ " + L("수첩", "Notebook"), book), btn(L("닫기", "Close"), () => dialog.close()));
      dialog.append(h, tag, say, opts, row);
    }
    function remark(n) {
      const k = n.quest?.kind, f = K.fishing?.state, lg = K.legends?.list?.(), aw = K.askway?.state, lf = K.lostfound?.state, pc = K.photoContest?.state, sg = K.stargaze?.state;
      if (k === "fish" && f) { const best = Math.max(0, ...Object.values(f.dex).map(e => e.best || 0)), kinds = Object.keys(f.dex).length; if (f.dex.goldcarp) return L("황금 잉어를 낚았다며? 연못에 소문이 쫙 났어.", "You caught the golden carp? The whole pond's talking."); if (kinds) return L(`도감 ${kinds}종, 제일 큰 게 ${best}cm라고? 손맛 좀 알겠네.`, `${kinds} kinds logged, biggest ${best}cm? You're getting the feel.`); }
      if (k === "legend" && lg) { const c = lg.filter(x => x.found).length; if (c >= 6) return L(`괴담을 벌써 ${c}개나? 우리 동아리 기록보다 많아.`, `${c} legends already? That's more than our club's log.`); if (c) return L(`괴담 ${c}개 봤구나. 밤에 혼자 다녀도 괜찮았어?`, `You've seen ${c} legends. Were you okay out alone at night?`); }
      if (k === "photo" && pc) { const b = Math.max(0, ...Object.values(pc.best || {}).map(v => v.s || 0)); if (b >= 80) return L(`이번 주 ${b}점짜리 사진 봤어. 전시회 한가운데 걸자.`, `Saw your ${b}-point shot this week. Let's hang it center wall.`); if (b) return L(`이번 주 최고 ${b}점이네. 시간대만 맞추면 더 오를 거야.`, `Best ${b} this week. Nail the hour and it'll climb.`); }
      if (k === "askway" && aw?.total) return L(`지금까지 ${aw.total}명 길 알려 줬다며? ${aw.right}명은 제대로 도착했고.`, `You've guided ${aw.total} people so far? ${aw.right} got there right.`);
      if (k === "lost" && lf?.total) return L(`분실물 ${lf.total}개를 돌려줬다고 들었어. 상자가 고마워해.`, `Heard you returned ${lf.total} lost items. The box is grateful.`);
      if (n.id === "stargazer" && sg) { const c = Object.keys(sg.seen || {}).length; if (c) return L(`별자리 ${c}개를 이었다며? 다음은 겨울 하늘이야.`, `${c} constellations traced? Winter sky is next.`); }
      for (const f of K.remarkHooks || []) { try { const x = f(n.id); if (x) return x; } catch (e) {} }
      const r = K.role; if (r?.id && Math.random() < .4) { const k2 = r.step() || 0; if (k2 >= 5) return L(`요즘 ${k2}걸음째 이야기 쓰고 있다며? 캠퍼스가 네 일기장이네.`, `Heard you're ${k2} steps into your story. Campus is your diary now.`); }
      return null;
    }
    function open(id) {
      const n = npcs.find(x => x.id === id); if (!n) return false;
      current = n; quiz = false; n.gossip = undefined; n.remark = undefined;
      if (!S.met[n.id]) { S.met[n.id] = 1; R.addXP(30, L("특수 인물 첫 만남", "Met a special person")); K.toast?.("⭐ " + L("새 특수 인물: ", "New special person: ") + P(n.name)); }
      milestones();
      const d = dayNow();
      if (S.talked[n.id] !== d) { S.talked[n.id] = d; S.aff[n.id] = (S.aff[n.id] || 0) + 1; if (S.done[n.id]) R.addXP(10, P(n.name)); }
      save(); K.emit("specialTalk", { id: n.id });
      const dlg = ensureDialog(); if (!dlg.open) dlg.showModal(); render(); return true;
    }
    function book() {
      current = null; const dlg = ensureDialog(); if (!dlg.open) dlg.showModal();
      dlg.replaceChildren();
      const met = npcs.filter(n => S.met[n.id]).length;
      const h = el("h2", null, "⭐ " + L("특수 인물 수첩", "Special people")); h.id = "specials-title";
      const fin = npcs.filter(n => S.done[n.id]).length;
      const sub = el("p", "tag", L(`만난 사람 ${met}/${npcs.length}, 들어준 부탁 ${fin}/${npcs.length}. 시간대와 자리가 맞아야 나타나요. 모두 만나면, 모두 도우면 칭호가 있어요.`, `Met ${met}/${npcs.length}, requests done ${fin}/${npcs.length}. They only appear at the right place and time. Titles await if you meet and help them all.`));
      const ul = el("ul");
      // 지금 나와 있는 사람, 맡은 부탁이 있는 사람을 위로
      const rank = n => (n.at ? 0 : 2) + (n.id in S.q && !S.done[n.id] ? 0 : 1);
      for (const n of npcs.slice().sort((a, b) => rank(a) - rank(b))) {
        const li = el("li");
        if (S.met[n.id]) {
          li.append(el("strong", null, n.emoji + " " + P(n.name) + "  "), el("span", "hearts", hearts(n.id)));
          if (n.at) li.append(el("span", "tag", "  🟢 " + L("지금 나와 있음", "Out now")));
          li.append(el("div", "tag", n.spots.map(s => bname(s.b) + " " + hh(s.h[0]) + "~" + hh(s.h[1])).join(", ")));
          const stop = requestStop(n);
          const qs = S.done[n.id] ? "✅ " + P(n.quest?.gift) : stop ? "📌 " + progressText(n, stop) : "";
          if (qs) li.append(el("div", "tag", qs));
          photoRequest(n, li, li);
          if (stop) {
            li.append(el("div", "tag", visitHint()));
            if (K.wayfinding) li.append(requestGuideButton(n, dlg));
          }
          // 지금 있는 자리, 없으면 다음에 나타날 자리로 길 안내
          const h = hourNow(), s = n.at || n.spots.slice().sort((x, y) => ((x.h[0] - h + 24) % 24) - ((y.h[0] - h + 24) % 24))[0];
          const B = s && byCode.get(s.b);
          if (B && K.gwanakUI?.guideToStop) li.append(btn("🧭 " + L(n.at ? "지금 여기 있어요, 안내" : "다음 자리 안내", n.at ? "Here now, guide me" : "Guide to next spot"), () => { K.gwanakUI.guideToStop({ x: s.x, z: s.z, name: P(n.name) + " (" + B.b.n + ")", en: P(n.name) + " (" + (B.b.en || B.b.n) + ")" }); dialog.close(); }));
        } else { li.className = "unmet"; li.append(el("div", null, "❔ " + P(n.hint))); }
        ul.append(li);
      }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dlg.close()));
      dlg.append(h, sub, ul, row);
    }
    if (K.addButton) K.addButton("specials", "⭐", L("특수 인물 수첩", "Special people"), book);
    K.specials = {
      get ready() { return ready; }, state: S, book, open,
      list: () => npcs.map(n => ({ id: n.id, met: !!S.met[n.id], done: !!S.done[n.id], here: !!n.at, step: n.id in S.q ? S.q[n.id] : null })),
      spot: id => { const n = npcs.find(x => x.id === id); return n && n.spots.map(s => ({ b: s.b, h: s.h, x: s.x, z: s.z, yaw: s.yaw })); },
      near: () => near && near.id,
      // 맡은 이번 주 작은 부탁(목표판 표시용)
      favors: () => npcs.map(n => { const f = S.wk[n.id]; if (!f || !f.on || f.done || f.w !== weekNo()) return null; const B = f.site && byCode.get(f.site); return { id: n.id, emoji: n.emoji, name: P(n.name), kind: f.kind, ask: weeklyAsk(f), building: B, x: B?.c[0], z: B?.c[1], label: f.site ? bname(f.site) : "" }; }).filter(Boolean),
      // 맡은 방문 부탁의 다음 목적지(목표판 표시용)
      requests: () => npcs.map(n => { const st = requestStop(n); return st && { id: n.id, emoji: n.emoji, name: P(n.name), step: st.step, total: n.quest.sites.length, label: st.label, building: st.building, x: st.building.c[0], z: st.building.c[1] }; }).filter(Boolean),
      // 지금 나와 있는 인물 자리(미니맵 표시용)
      present: () => npcs.filter(n => n.at).map(n => ({ id: n.id, x: n.at.x, z: n.at.z, emoji: n.emoji, met: !!S.met[n.id] })),
      // 소문: 아직 못 만난 인물 하나의 힌트(보행자 대화에서 쓴다)
      // 엽서 같은 선물로 친밀도 올리기(만난 사람만). 돌려주는 값: 새 단계
      gift: (id, n = 1) => { const x = npcs.find(v => v.id === id); if (!x || !S.met[id]) return null; S.aff[id] = (S.aff[id] || 0) + n; save(); return stage(id); },
      // 한 사람 정보(사건 단서 안내용): 못 만났으면 이름 대신 힌트, 나와 있으면 자리
      info: id => { const n = npcs.find(v => v.id === id); return n && { id, emoji: n.emoji, name: P(n.name), met: !!S.met[id], hint: P(n.hint), at: n.at ? { x: n.at.x, z: n.at.z } : null }; },
      // 같이 걷기: 켜면 인물 모형을 돌려준다(자리 배치와 말 걸기에서 빠짐), 끄면 다음 틱에 제자리로
      follow: (id, on) => { const n = npcs.find(v => v.id === id); if (!n || !S.met[id]) return null; n.follow = !!on; if (on) { if (near === n) near = null; const m = ensureMesh(n); m.userData.spot = null; return m; } tick(); return true; },
      names: () => npcs.filter(n => S.met[n.id]).map(n => ({ id: n.id, emoji: n.emoji, name: P(n.name), stage: stage(n.id) })),
      rumor: () => { const u = npcs.filter(n => !S.met[n.id]); return u.length ? P(u[Math.floor(Math.random() * u.length)].hint) : null; }
    };
  });
})();
