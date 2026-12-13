/* campus-townfolk.js: 🏘️ 대전 동네 이웃 열둘
   버스가 내려 주는 동네마다 이웃 한 명이 길가에 서 있다. 처음 만나면 캠퍼스에서 할 부탁을 하나 하고,
   부탁을 마치고 다시 찾아가면 보상과 함께 마음(❤️, 최대 5)이 오른다. 그 뒤로는 하루 한 번 수다로 마음을 더 쌓는다.
   자료 content/townfolk.json {folk:[{id(동네 id), name, en, emoji, jacket, hi, ask, need:{ev,k?,n?}, done, chat}]}
   저장 localStorage "kaist.townfolk.v1" {st:{id:0|2|3}, prog:{}, heart:{}, chat:{id:day}}
   이벤트 townfolk {id, step:"meet"|"done"|"chat", heart}
   API KRPG.townfolk = {open, talk(id), spot(id), near(), state}  끄기 ?townfolk=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]townfolk=0/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.townfolk.v1";
  let S = { st: {}, prog: {}, heart: {}, chat: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const T = K.T || window.THREE;
    let F = [], SP = {}, ready = false;
    const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
    const nm = f => L(f.name, f.en);
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
    const byId = id => F.find(f => f.id === id);
    const need = f => f.need?.n || 1;
    const placeName = id => { const p = (K.transit?.places?.() || []).find(p => p.id === id); return p ? L(p.label, p.en) : K.transit?.nameOf?.(id) || id; };

    // 길가 자리: 동네 하차 지점에서 길 방향의 옆으로 5.5m
    // 이웃 목록은 바로, 동네 자리(content/daejeon/destinations.json)는 시내 타일이 처음 열릴 때 받는다
    // (캠퍼스만 다닐 때 도시 자료를 요청하지 않는다, tests/daejeon-city-entry.js).
    fetch("content/townfolk.json").then(r => r.json()).then(a => { F = a.folk || []; ready = true; K.refreshGoals?.(); }).catch(e => console.warn("townfolk", e));
    let spotsJob = null;
    const loadSpots = () => spotsJob ||= fetch("content/daejeon/destinations.json").then(r => r.json()).then(b => {
      for (const p of b.places || []) {
        const q = p.route?.points || [[p.x, p.z], [p.x + 1, p.z]];
        let dx = q[1][0] - q[0][0], dz = q[1][1] - q[0][1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
        SP[p.id] = { x: p.x - dz * 5.5 + dx * 3, z: p.z + dx * 5.5 + dz * 3, yaw: Math.atan2(dz, -dx) };
      }
      K.refreshGoals?.();
    }).catch(e => { spotsJob = null; console.warn("townfolk", e); });

    // 부탁 진행: 받은 부탁의 이벤트를 센다
    const evs = ["visit", "fishCatch", "labGame", "gig", "lecture", "legend", "rallyDone", "chosung", "regularMeal", "busRide", "photoContest", "boardDone"];
    for (const ev of evs) K.on(ev, e => {
      let hit = false;
      for (const f of F) {
        if (S.st[f.id] !== 2 || f.need?.ev !== ev) continue;
        if (f.need.k && e?.B?.b?.k !== f.need.k) continue;
        if ((S.prog[f.id] || 0) >= need(f)) continue;
        S.prog[f.id] = (S.prog[f.id] || 0) + 1; hit = true;
        if (S.prog[f.id] >= need(f)) K.toast?.(`${f.emoji} ` + L(`${nm(f)} 부탁 완료! ${placeName(f.id)}에 가서 알려요.`, `${f.en}'s request done! Go tell them in ${placeName(f.id)}.`), true);
      }
      if (hit) { save(); K.refreshGoals?.(); }
    });

    // 사람 모형: 가까운 한 명만 만든다
    let fig = null, figId = null;
    function label(f) {
      const cv = document.createElement("canvas"); cv.width = 512; cv.height = 128;
      const c = cv.getContext("2d"); c.font = "bold 44px system-ui,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      const text = f.emoji + " " + nm(f), w = Math.min(500, c.measureText(text).width + 40);
      c.fillStyle = "rgba(20,40,30,.8)"; c.beginPath(); c.roundRect ? c.roundRect(256 - w / 2, 22, w, 84, 30) : c.rect(256 - w / 2, 22, w, 84); c.fill();
      c.fillStyle = "#b8f0c8"; c.fillText(text, 256, 66);
      const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
      const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthWrite: false, transparent: true }));
      sp.scale.set(3.2, .8, 1); sp.position.y = 2.35; sp.renderOrder = 4; return sp;
    }
    function drop() {
      if (!fig) return; K.scene.remove(fig);
      fig.traverse(o => { o.geometry?.dispose?.(); if (o.isSprite) { o.material.map?.dispose?.(); o.material.dispose(); } });
      fig = null; figId = null;
    }
    function show(f) {
      if (figId === f.id) return; drop();
      const s = SP[f.id]; if (!s || !T) return;
      const g = new T.Group();
      const body = K.makeStudent ? K.makeStudent(f.jacket || "#555") : new T.Mesh(new T.CapsuleGeometry(.3, 1.1, 4, 8), new T.MeshLambertMaterial({ color: f.jacket }));
      if (!K.makeStudent) body.position.y = .85;
      else body.userData.avatarSeed = "town:" + f.id; // 같은 이웃은 늘 같은 모습
      g.add(body, label(f));
      const gy = (K.walkHeightAt ? K.walkHeightAt(s.x, s.z) : K.hAt?.(s.x, s.z)) || 0;
      g.position.set(s.x, gy, s.z); g.rotation.y = s.yaw; K.scene.add(g); fig = g; figId = f.id;
    }
    let near = null, acc = 0, faceYaw = null, waved = null;
    K.onFrame(dt => {
      // 몸 돌리기는 매 프레임 부드럽게(0.4초마다 홱 돌면 새 캐릭터가 제자리걸음으로 휙휙 돈다)
      if (fig && faceYaw != null) { let dy = faceYaw - fig.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); fig.rotation.y += dy * Math.min(1, dt * 4); }
      if (!ready || (acc += dt) < .4) return; acc = 0;
      if (!spotsJob && K.daejeon?.active?.size) loadSpots();
      const p = K.player?.pos; if (!p) return;
      let best = null, bd = 160;
      for (const f of F) { const s = SP[f.id]; if (!s) continue; const d = Math.hypot(p.x - s.x, p.z - s.z); if (d < bd) { bd = d; best = f; } }
      if (best) show(best); else drop();
      near = best && bd < 3.6 ? best : null;
      if (fig && best) {
        const s = SP[best.id]; faceYaw = bd < 12 ? Math.atan2(p.x - s.x, p.z - s.z) : s.yaw;
        // 다가오면 한 번 손을 흔든다(새 캐릭터를 입었을 때 보인다)
        if (bd < 7 && waved !== best.id && !K.vehicles?.active) { waved = best.id; const b = fig.children[0]; if (b) b.userData.avatarWave = performance.now() + 1600; } else if (bd > 14 && waved === best.id) waved = null;
      } else faceYaw = null;
    });
    (K.interactors = K.interactors || []).push({
      priority: 2,
      prompt: () => (near && !dialog?.open ? `${near.emoji} ` + L(`${jo(nm(near), "과", "와")} 이야기`, `Talk to ${near.en}`) : null),
      interact: () => { if (!near || dialog?.open) return false; talk(near.id); return true; }
    });

    // 대화
    let dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#townfolk .say{background:#f4ead5;color:#3b2f1e;border-radius:10px;padding:10px 12px;margin:6px 0;font-size:15px;line-height:1.5}#townfolk .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#townfolk ul{list-style:none;padding:0;margin:6px 0}#townfolk li{padding:8px 10px;margin:0 0 5px;border-radius:9px;background:#eef3ea;color:#24331f;font-size:14px}#townfolk li small{display:block;color:#5d6e57}";
    document.head.append(css);
    function shell(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "townfolk"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.replaceChildren(...parts, r); if (!dialog.open) dialog.showModal();
      K.player?.clearInput?.();
    }
    const hearts = id => "❤️".repeat(S.heart[id] || 0) + "🤍".repeat(5 - (S.heart[id] || 0));
    const up = (id, n) => { S.heart[id] = Math.min(5, (S.heart[id] || 0) + n); };
    function talk(id) {
      const f = byId(id); if (!f) return false;
      const st = S.st[id] || 0, head = el("h2", null, `${f.emoji} ${nm(f)}`), parts = [head];
      let sub = "";
      if (st === 0) {
        S.st[id] = 2; S.prog[id] = 0; up(id, 1); save();
        K.rpg?.addXP?.(20, L("동네 이웃", "Neighbor"));
        K.emit("townfolk", { id, step: "meet", heart: S.heart[id] });
        parts.push(el("p", "say", P(f.hi)), el("p", "say", P(f.ask)));
        sub = L("부탁을 받았어요. 목표판에 적어 둘게요. +20 XP", "Request accepted. It's on your goal board. +20 XP");
      } else if (st === 2 && (S.prog[id] || 0) < need(f)) {
        parts.push(el("p", "say", P(f.ask)));
        sub = L(`아직이에요 (${S.prog[id] || 0}/${need(f)}).`, `Not yet (${S.prog[id] || 0}/${need(f)}).`);
      } else if (st === 2) {
        S.st[id] = 3; up(id, 2); S.chat[id] = day(); save();
        K.rpg?.addXP?.(80, L("동네 이웃 부탁", "Neighbor request"));
        K.emit("townfolk", { id, step: "done", heart: S.heart[id] });
        parts.push(el("p", "say", P(f.done)));
        sub = L("부탁 해결! 마음 +2, +80 XP", "Request done! Heart +2, +80 XP");
      } else {
        const c = f.chat[(day() + id.length) % f.chat.length];
        parts.push(el("p", "say", P(c)));
        if (S.chat[id] !== day() && (S.heart[id] || 0) < 5) {
          S.chat[id] = day(); up(id, 1); save(); K.rpg?.addXP?.(10, L("수다", "Chat"));
          K.emit("townfolk", { id, step: "chat", heart: S.heart[id] });
          sub = L("마음 +1, +10 XP", "Heart +1, +10 XP");
        } else sub = L("오늘은 충분히 이야기했어요.", "You've chatted enough today.");
      }
      parts.push(el("p", "sub", `${hearts(id)}  ${sub}`));
      shell(parts); K.refreshGoals?.(); return true;
    }
    function open() {
      const parts = [el("h2", null, "🏘️ " + L("대전 동네 이웃", "Daejeon Neighbors")), el("p", "sub", L("버스(🚌)로 동네에 내리면 길가에서 이웃을 만나요. 부탁을 들어주면 마음이 쌓여요.", "Get off the bus (🚌) in a neighborhood to meet a neighbor by the road. Help them to build hearts."))];
      const ul = el("ul");
      for (const f of F) {
        const st = S.st[f.id] || 0, li = el("li");
        const what = st === 0 ? L("아직 못 만남", "Not met") : st === 2 ? L(`부탁 중 ${S.prog[f.id] || 0}/${need(f)}`, `Request ${S.prog[f.id] || 0}/${need(f)}`) : L("부탁 해결", "Helped");
        li.append(document.createTextNode(st ? `${f.emoji} ${nm(f)}` : "❔ " + L("누군가", "Someone")), el("small", null, `${placeName(f.id)}, ${what} ${st ? hearts(f.id) : ""}`));
        ul.append(li);
      }
      parts.push(ul); shell(parts);
    }
    const NEED = { visit: ["캠퍼스 도서관 들르기", "Visit a campus library"], fishCatch: ["연못에서 물고기 낚기", "Catch a fish at a pond"], labGame: ["연구실 놀이 한 판", "Play a lab game"], gig: ["캠퍼스 알바 한 번", "Do a campus gig"], lecture: ["강의 하나 듣기", "Attend a lecture"], legend: ["캠퍼스 괴담 하나 찾기", "Find a campus legend"], rallyDone: ["스탬프 랠리 완주", "Finish a stamp rally"], chosung: ["초성 퀴즈 풀기", "Solve an initials quiz"], regularMeal: ["친구와 밥 먹기", "Eat with a friend"], busRide: ["시내버스 타기", "Ride city buses"], photoContest: ["사진 공모전에 내기", "Enter the photo contest"], boardDone: ["의뢰 게시판 일 해결", "Finish a board request"] };
    (K.goalHooks = K.goalHooks || []).push(() => {
      const f = F.find(f => S.st[f.id] === 2 && (S.prog[f.id] || 0) >= need(f)) || F.find(f => S.st[f.id] === 2);
      if (!f) return null;
      const doneNow = (S.prog[f.id] || 0) >= need(f), s = SP[f.id];
      return { ic: "🏘️", color: "#2e7d6b", t: L(`${nm(f)}의 부탁`, `${f.en}'s request`), m: doneNow ? L(`${placeName(f.id)}에 가서 알리기 (🚌)`, `Go tell them in ${placeName(f.id)} (🚌)`) : P(NEED[f.need.ev] || f.ask) + ` (${S.prog[f.id] || 0}/${need(f)})`, ...(doneNow && s ? { x: s.x, z: s.z, place: placeName(f.id) } : {}) };
    });
    K.townfolk = { open, talk, heartUp: (id, n) => { up(id, n); save(); }, spot: id => SP[id], near: () => near, list: () => F, get state() { return S; } };
  });
})();
