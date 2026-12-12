/* campus-weekend.js: 🌤️ 주말엔 시내에서 마주치는 특수 인물
   게임 달력(K.clock.calendar)이 토, 일요일이면 만난 적 있는 특수 인물 중 넷이 대전 동네(content/weekend.json)에 나와 있다.
   누가 나오는지는 날짜로 정해진다. 하차 지점 길가(동네 이웃 반대편)에 서 있고 E로 말을 걸면 그날 한 번 우정 +8, XP +20.
   가까운 동네 160m 안에서만 모형을 만든다(최대 셋).
   이벤트 weekendMeet {id, place}  API KRPG.weekend = {today(), talk(id), spot(id), state}  끄기 ?weekend=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]weekend=0/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.weekend.v1";
  let S = { met: {}, n: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, met: s.met || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const T = K.T || window.THREE;
    let SP = {}, PL = {}, ready = false;
    // 인물 목록은 바로, 동네 자리(content/daejeon/destinations.json)는 시내 타일이 처음 열릴 때 받는다
    // (캠퍼스만 다닐 때 도시 자료를 요청하지 않는다, tests/daejeon-city-entry.js).
    // 인물 자리 목록은 아는 인물이 생기면 처음 받는다
    let job = null;
    const load = () => job ||= fetch("content/weekend.json").then(r => r.json()).then(w => { SP = w.spots || {}; ready = true; K.refreshGoals?.(); }).catch(e => { job = null; console.warn("weekend", e); });
    let placesJob = null;
    const loadPlaces = () => placesJob ||= fetch("content/daejeon/destinations.json").then(r => r.json()).then(d => {
      for (const p of d.places || []) {
        const q = p.route?.points || [[p.x, p.z], [p.x + 1, p.z]];
        let dx = q[1][0] - q[0][0], dz = q[1][1] - q[0][1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
        PL[p.id] = { x: p.x, z: p.z, dx, dz };
      }
    }).catch(e => { placesJob = null; console.warn("weekend", e); });
    const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
    const isWeekend = () => { const c = K.clock?.calendar; const w = c ? c.weekday : new Date().getDay(); return w === 0 || w === 6; };
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
    const nm = id => K.specials?.info?.(id)?.name || id;
    const placeName = id => { const p = (K.transit?.places?.() || []).find(p => p.id === id); return p ? L(p.label, p.en) : K.transit?.nameOf?.(id) || id; };
    function today() {
      if (!ready || !isWeekend()) return [];
      const met = (K.specials?.list?.() || []).filter(n => n.met && SP[n.id]).map(n => n.id);
      const d = day();
      // 날짜를 앞에 두고 FNV로 섞어야 주마다 얼굴이 바뀐다(뒤에만 붙이면 순서가 거의 그대로)
      const mix = x => { let v = 2166136261; for (const c of x) v = Math.imul(v ^ c.charCodeAt(0), 16777619); return v >>> 0; };
      return met.map(id => ({ id, h: mix(d + ":" + id) })).sort((a, b) => a.h - b.h).slice(0, 4).map(o => o.id);
    }
    function spot(id) {
      const s = SP[id]; if (!s) return null; const p = PL[s[0]]; if (!p) return null;
      const same = today().filter(x => SP[x]?.[0] === s[0]), k = Math.max(0, same.indexOf(id));
      // 동네 이웃은 +옆 5.5m에 있으니 반대쪽 -옆 5m, 길 따라 2.5m씩 띄운다
      return { x: p.x + p.dz * 5 - p.dx * (3 + k * 2.5), z: p.z - p.dx * 5 - p.dz * (3 + k * 2.5), place: s[0] };
    }
    // 모형
    const figs = new Map();
    function label(id) {
      const info = K.specials?.info?.(id) || {}, cv = document.createElement("canvas"); cv.width = 512; cv.height = 128;
      const c = cv.getContext("2d"); c.font = "bold 44px system-ui,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      const text = `${info.emoji || "⭐"} ${info.name || id}`, w = Math.min(500, c.measureText(text).width + 40);
      c.fillStyle = "rgba(20,26,40,.78)"; c.beginPath(); c.roundRect ? c.roundRect(256 - w / 2, 22, w, 84, 30) : c.rect(256 - w / 2, 22, w, 84); c.fill();
      c.fillStyle = "#ffd75e"; c.fillText(text, 256, 66);
      const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
      const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthWrite: false, transparent: true })); sp.scale.set(3.2, .8, 1); sp.position.y = 2.35; return sp;
    }
    function show(ids) {
      for (const [id, g] of figs) if (!ids.includes(id)) { K.scene.remove(g); g.traverse(o => { if (o.isSprite) { o.material.map?.dispose?.(); o.material.dispose(); } }); figs.delete(id); }
      for (const id of ids) {
        if (figs.has(id) || !T) continue; const s = spot(id); if (!s) continue;
        const g = new T.Group(), body = K.makeStudent ? K.makeStudent(colorOf(id) || "#555") : new T.Mesh(new T.CapsuleGeometry(.3, 1.1, 4, 8), new T.MeshLambertMaterial({ color: "#555" }));
        if (!K.makeStudent) body.position.y = .85;
        g.add(body, label(id)); g.position.set(s.x, (K.walkHeightAt ? K.walkHeightAt(s.x, s.z) : K.hAt?.(s.x, s.z)) || 0, s.z); K.scene.add(g); figs.set(id, g);
      }
    }
    let colors = null;
    fetch("content/special-npcs.json").then(r => r.json()).then(d => { colors = Object.fromEntries((d.npcs || []).map(n => [n.id, n.jacket])); }).catch(() => {});
    const colorOf = id => colors?.[id];
    let near = null, acc = 0;
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 500) return; acc = now;
      if (!job && (K.specials?.list?.() || []).some(n => n.met)) load();
      if (!placesJob && K.daejeon?.active?.size) loadPlaces();
      const p = K.player?.pos; if (!p) return;
      const ids = today(), close = [];
      near = null; let bd = 3.6;
      for (const id of ids) { const s = spot(id); if (!s) continue; const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < 160) close.push(id); if (d < bd) { bd = d; near = id; } }
      show(close.slice(0, 3));
      for (const id of close) { const g = figs.get(id); if (g) g.rotation.y = Math.atan2(p.x - g.position.x, p.z - g.position.z); }
    });
    function talk(id) {
      const s = SP[id]; if (!s) return false;
      const key = id + ":" + day(), first = !S.met[key];
      K.toast?.(`${K.specials?.info?.(id)?.emoji || "⭐"} ` + L(`${nm(id)}: "${s[1]}"`, `${nm(id)}: "${s[2]}"`), true);
      if (first) {
        S.met[key] = 1; S.n++;
        for (const k of Object.keys(S.met)) if (+k.split(":")[1] < day() - 14) delete S.met[k];
        save();
        K.bonds?.add?.(id, 8, "weekend"); K.rpg?.addXP?.(20, L("주말 만남", "Weekend meetup"));
        K.life?.add?.("social", 15); K.life?.note?.("🌤️", `주말에 ${placeName(s[0])}에서 ${jo(nm(id), "을", "를")} 만났다.`, `Ran into ${nm(id)} in ${placeName(s[0])} on the weekend.`);
        K.emit("weekendMeet", { id, place: s[0] });
        setTimeout(() => K.toast?.("🌤️ " + L("시내에서 만나니 더 반가워요. 우정 +8, +20 XP", "Nicer to meet in town. Friendship +8, +20 XP")), 900);
      }
      K.refreshGoals?.(); return first;
    }
    (K.interactors = K.interactors || []).push({
      priority: 2.1,
      prompt: () => (near && !document.querySelector("dialog[open]") ? `${K.specials?.info?.(near)?.emoji || "⭐"} ` + L(`${nm(near)}에게 말 걸기`, `Talk to ${nm(near)}`) : null),
      interact: () => (near ? (talk(near), true) : false)
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const ids = today().filter(id => !S.met[id + ":" + day()]); if (!ids.length) return null;
      const id = ids[0], s = spot(id);
      return { ic: "🌤️", color: "#4a9fd8", t: L(`주말: ${jo(nm(id), "이", "가")} ${placeName(SP[id][0])}에`, `Weekend: ${nm(id)} is in ${placeName(SP[id][0])}`), m: L(`시내에 나온 사람 ${ids.length}명. 🚌로 만나러 가요`, `${ids.length} people out in town. Take the 🚌`), ...(s ? { x: s.x, z: s.z, place: placeName(SP[id][0]) } : {}) };
    });
    K.weekend = { load, today, talk, spot, place: id => SP[id]?.[0] || null, near: () => near, get state() { return S; } };
  });
})();
