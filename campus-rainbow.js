/* campus-rainbow.js: 🌈 비 갠 뒤 무지개. campus-weather.js가 "weather" {kind, prev}를 낼 때 비에서 맑음, 흐림으로 바뀌고 7~18시면 무지개가 선다.
   - 해(world.js 햇빛, 서남서) 반대쪽 동북동 하늘, 플레이어에서 700m 앞에 반원 메시 하나(띠 일곱 정점 색, 반투명, 안개 무시). 게임 시각 40분 동안 떴다 사라진다.
     무지개가 떠 있는 동안만 그리기 호출 하나가 늘고, 사라지면 메시와 재질을 버린다.
   - 목표판 "무지개 떴다": 사진을 찍어 친구 하나에게 보내면 우정 +2(하루 한 번), 아니면 앨범에만.
   이벤트 rainbow {id}  API: KRPG.rainbow = {show(), hide(), snap(id?), active(), state}  저장 "kaist.rainbow.v1"  끄기 ?rainbow=0, 시험 ?rainbow=now */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]rainbow=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.rainbow.v1", NOW = /[?&]rainbow=now\b/.test(location.search), LIFE = 40;
  let S = { n: 0, snaps: 0, sentDay: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const BANDS = [0x8b00ff, 0x4b0082, 0x0050ff, 0x00b050, 0xffe000, 0xff8000, 0xff0000]; // 안쪽 보라부터 바깥 빨강
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const mins = () => (K.clock?.day ?? 0) * 1440 + (K.clock?.hour ?? 12) * 60;
    const d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    let mesh = null, born = 0, snapped = false;
    function build() {
      const T = window.THREE; if (!T || !K.scene) return null;
      const R0 = 300, W = 36, seg = 64, pos = [], col = [], idx = [], c = new T.Color();
      for (let b = 0; b <= BANDS.length; b++) {
        const r = R0 + (W * b) / BANDS.length; c.setHex(BANDS[Math.min(b, BANDS.length - 1)]);
        for (let i = 0; i <= seg; i++) { const a = Math.PI * i / seg; pos.push(Math.cos(a) * r, Math.sin(a) * r, 0); col.push(c.r, c.g, c.b); }
      }
      for (let b = 0; b < BANDS.length; b++) for (let i = 0; i < seg; i++) { const p = b * (seg + 1) + i, q = p + seg + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
      const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, fog: false, side: T.DoubleSide }));
      m.name = "rainbow"; m.renderOrder = -1; m.frustumCulled = false; return m;
    }
    function place() {
      const p = K.player?.pos || K.camera?.position; if (!p || !mesh) return;
      const dx = 180, dz = -120, k = Math.hypot(dx, dz), D = 700; // 햇빛(-180, , 120)의 반대쪽
      mesh.position.set(p.x + dx / k * D, (K.hAt?.(p.x, p.z) ?? 0) - 30, p.z + dz / k * D);
      mesh.lookAt(p.x, mesh.position.y, p.z);
    }
    function show() {
      if (mesh) return true;
      mesh = build(); if (!mesh) return false;
      place(); K.scene.add(mesh); born = mins(); snapped = false; S.n++; save();
      K.toast?.("🌈 " + L("비 그친 하늘에 무지개가 떴다! 동쪽 하늘을 봐요.", "A rainbow after the rain! Look to the eastern sky."), true);
      return true;
    }
    function hide() { if (!mesh) return; K.scene?.remove(mesh); mesh.geometry.dispose(); mesh.material.dispose(); mesh = null; }
    const active = () => !!mesh;
    K.on("weather", e => { const h = K.clock?.hour ?? 12; if (e?.prev === "rain" && (e.kind === "clear" || e.kind === "cloudy") && h >= 7 && h < 18) show(); });
    K.onFrame?.(() => {
      if (!mesh) return;
      const age = mins() - born; if (age > LIFE || age < 0) return hide();
      const f = age < 5 ? age / 5 : age > LIFE - 10 ? (LIFE - age) / 10 : 1;
      mesh.material.opacity = 0.32 * Math.max(0, Math.min(1, f));
    });
    function snap(id) {
      if (!mesh || snapped) return null;
      snapped = true; S.snaps++;
      let sent = null;
      if (id && friends().includes(id)) { sent = id; if (S.sentDay !== d()) { K.bonds?.add?.(id, 2, "rainbow"); S.sentDay = d(); } }
      save(); K.rpg?.addXP?.(15, L("무지개 사진", "Rainbow photo")); K.life?.add?.("fun", 6);
      K.emit("rainbow", { id: sent });
      if (sent) K.toast?.(`🌈 ${emo(sent)} ` + L(`${nm(sent)}: "헐 나도 봤어! 소원 빌었어?"`, `${nm(sent)}: "I saw it too! Did you make a wish?"`));
      return { sent };
    }
    let dialog = null;
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "rainbow"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🌈 무지개", "🌈 Rainbow"))];
      if (!mesh || snapped) parts.push(el("p", null, snapped ? L("사진은 찍었어요. 무지개가 천천히 옅어진다.", "Photo taken. The rainbow slowly fades.") : L("지금은 무지개가 없어요. 비 그친 낮에 동쪽 하늘을 봐요.", "No rainbow right now. Look east on a day the rain stops.")));
      else {
        parts.push(el("p", null, L("휴대폰을 들었다. 누구한테 보낼까?", "You raise your phone. Send it to someone?")));
        const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of friends().slice(0, 8)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { snap(id); open(); }); b.dataset.to = id; box.append(b); }
        const k = btn(L("📔 앨범에만", "📔 Just my album"), () => { snap(null); open(); }); k.id = "rainbow-keep"; box.append(k);
        parts.push(box);
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    (K.goalHooks = K.goalHooks || []).push(() => mesh && !snapped ? { ic: "🌈", color: "#e67e22", t: L("무지개 떴다!", "Rainbow!"), m: L("사진 찍기", "Take a photo"), go: () => open() } : null);
    K.rainbow = { show, hide, snap, open, active, get mesh() { return mesh; }, get state() { return S; } };
    if (NOW) setTimeout(show, 500);
  });
})();
