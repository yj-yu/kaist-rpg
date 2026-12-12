/* campus-townvisits.js: 🏘️ 대전 이웃이 캠퍼스에 놀러 온다. 마음 ❤️3 이상인 이웃 가운데 한 명이 게임 날짜로 사흘에 한 번꼴,
   10~18시에 정문 정류장(K.transit.HOME) 옆에 와 있다. E로 맞으면 동네 선물과 마음 +1, XP 30(하루 한 번).
   자료 content/townvisits.json(지연 로드). 모형은 가까이(160m) 있을 때 하나만, 동네에서 본 모습 그대로(avatarSeed "town:id").
   저장 localStorage "kaist.townvisits.v1" {met:{day:id}, n}
   이벤트 townVisit {id}  API KRPG.townVisits = {today(), meet(), near(), state}  끄기 ?townvisits=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]townvisits=0/.test(location.search)) return;
  const L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.townvisits.v1";
  let S = { met: {}, n: 0 };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };

  K.onBuilt(() => {
    const T = K.T || window.THREE;
    let D = null, job = null;
    const load = () => job ||= fetch("content/townvisits.json").then(r => r.json()).then(d => (D = d.visits || {})).catch(e => { job = null; console.warn("townvisits", e); });
    const day = () => K.clock?.day ?? 0;
    const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
    const folk = () => K.townfolk?.list?.() || [];
    const friends = () => { const t = K.townfolk?.state; if (!t) return []; return folk().filter(f => (t.heart?.[f.id] || 0) >= 3); };
    // 오늘 오는 사람
    function today() {
      const fr = friends(); if (!fr.length || hash("v" + day()) % 3 !== 0) return null;
      const h = K.clock?.hour; if (h == null || h < 10 || h >= 18) return null;
      return fr[hash("w" + day()) % fr.length];
    }
    // 정류장 옆 찻길이 아닌 자리(한 번 찾아 둔다)
    let SPOT = null;
    const spot = () => {
      if (SPOT) return SPOT; const H = K.transit?.HOME; if (!H) return null;
      const car = t => t && !/footway|path|pedestrian|steps|cycleway/.test(t);
      for (const r of [5, 7, 9, 11]) for (let a = 0; a < 12; a++) {
        const x = H.x + Math.cos(a * Math.PI / 6) * r, z = H.z + Math.sin(a * Math.PI / 6) * r, rd = K.roadAt?.(x, z);
        if (!car(rd?.type) && !K.buildingAt?.(x, z)) return (SPOT = { x, z });
      }
      return (SPOT = { x: H.x + 4, z: H.z - 3 });
    };
    const nm = f => L(f.name, f.en);

    let fig = null, figId = null, near = null, acc = 0;
    function drop() { if (!fig) return; K.scene.remove(fig); fig = null; figId = null; }
    function label(f) {
      const cv = document.createElement("canvas"); cv.width = 512; cv.height = 128;
      const c = cv.getContext("2d"); c.font = "bold 42px system-ui,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      const text = `${f.emoji} ${nm(f)}`, w = Math.min(500, c.measureText(text).width + 40);
      c.fillStyle = "rgba(60,40,20,.8)"; c.beginPath(); c.roundRect ? c.roundRect(256 - w / 2, 22, w, 84, 30) : c.rect(256 - w / 2, 22, w, 84); c.fill();
      c.fillStyle = "#ffe3b0"; c.fillText(text, 256, 66);
      const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
      const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthWrite: false, transparent: true })); sp.scale.set(3.2, .8, 1); sp.position.y = 2.35; return sp;
    }
    function show(f, s) {
      if (figId === f.id || !T) return; drop();
      const g = new T.Group();
      const body = K.makeStudent ? K.makeStudent(f.jacket || "#555") : new T.Mesh(new T.CapsuleGeometry(.3, 1.1, 4, 8), new T.MeshLambertMaterial({ color: f.jacket }));
      if (K.makeStudent) body.userData.avatarSeed = "town:" + f.id; else body.position.y = .85;
      g.add(body, label(f));
      const gy = (K.walkHeightAt ? K.walkHeightAt(s.x, s.z) : K.hAt?.(s.x, s.z)) || 0;
      g.position.set(s.x, gy, s.z); K.scene.add(g); fig = g; figId = f.id;
    }
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 500) return; acc = now;
      const f = today(), s = spot(), p = K.player?.pos;
      if (!f || !s || !p) { drop(); near = null; return; }
      load();
      const d = Math.hypot(p.x - s.x, p.z - s.z);
      if (d < 160) show(f, s); else drop();
      if (fig) fig.rotation.y = Math.atan2(p.x - s.x, p.z - s.z);
      near = d < 3.6 ? f : null;
    });
    let dlg = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const css = document.createElement("style");
    css.textContent = "#townvisit{width:min(440px,94vw);border:0;border-radius:16px;padding:16px;background:#fbf6ec;color:#3b2f1e}#townvisit h3{margin:0 0 8px}" +
      "#townvisit .say{background:#f1e3c6;border-radius:10px;padding:10px 12px;margin:6px 0;line-height:1.5}#townvisit .sub{font-size:13px;color:#7a6a50}" +
      "#townvisit button{font:inherit;color:#3b2f1e!important;padding:6px 12px;border-radius:9px;border:1px solid #c9b48c;background:#fff;cursor:pointer;margin-top:8px}";
    document.head.append(css);
    async function meet() {
      const f = today(); if (!f) return false;
      await load(); const v = D?.[f.id]; if (!v) return false;
      const first = S.met[day()] !== f.id;
      if (first) {
        S.met = { [day()]: f.id }; S.n++; save();
        const t = K.townfolk?.state; if (t?.heart) { t.heart[f.id] = Math.min(5, (t.heart[f.id] || 0) + 1); try { localStorage.setItem("kaist.townfolk.v1", JSON.stringify(t)); } catch (_) {} }
        K.rpg?.addXP?.(30, L("이웃의 캠퍼스 나들이", "Neighbor's campus visit"));
        K.emit("townVisit", { id: f.id });
      }
      if (!dlg) { dlg = el("dialog"); dlg.id = "townvisit"; document.body.append(dlg); }
      dlg.textContent = "";
      const c = el("button", null, L("닫기", "Close")); c.onclick = () => dlg.close();
      dlg.append(el("h3", null, `${f.emoji} ${nm(f)}`), el("div", "say", P(v.say)), el("div", "sub", first ? "🎁 " + P(v.gift) + L(", 마음 +1, +30 XP", ", heart +1, +30 XP") : L("오늘은 벌써 반갑게 맞았어요.", "You already welcomed them today.")), c);
      if (!dlg.open) dlg.showModal(); K.player?.clearInput?.();
      return true;
    }
    (K.interactors = K.interactors || []).push({ priority: 2, prompt: () => near && !document.querySelector("dialog[open]") ? `${near.emoji} ` + L(`E ${nm(near)} 맞이하기`, `E Welcome ${near.en}`) : null, interact: () => { if (!near) return false; meet(); return true; } });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const f = today(); if (!f || S.met[day()] === f.id) return null; const s = spot();
      return { ic: "🏘️", color: "#c08a3e", t: L(`${nm(f)}, 캠퍼스 구경 왔어요`, `${f.en} is visiting campus`), m: L("정문 정류장 옆", "By the main gate bus stop"), ...(s ? { x: s.x, z: s.z, place: L("정문", "Main gate") } : {}) };
    });
    K.townVisits = { today, meet, spot, near: () => near, get state() { return S; } };
  });
})();
