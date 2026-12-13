/* campus-rainyday.js: ☔ 비 오는 날, ⛄ 눈 오는 날 (campus-weather.js의 K.weather를 읽는다)
   - 비 오는 날(하루 한 번): 친구 하나가 "비 오는데 파전?" 하고 연락. 그날 12~22시 대전역 시장(station-market, 260m)에서 전 고르기(파전, 김치전, 감자전).
     친구가 좋아하는 전(이름으로 정해짐)이면 우정 +5, 아니면 +2. 친구 없으면 혼자 칼국수.
   - 눈 오는 날(쌓인 눈 0.3 이상): 오리연못(140,218) 25m 안에서 눈사람 만들기. 팔, 코, 목도리를 고르면 연못가에 눈사람이 선다(정점 색으로 합친 메시 한 개, 눈이 녹으면 사라짐).
     친구를 하나 고르면 같이 만들어 우정 +3. 하루 한 번.
   이벤트 rainyPajeon {id, kind, liked}, snowman {id, parts}
   API: KRPG.rainyDay = {open(), pajeon(kind), snowman(parts, id), state, ask}  저장 "kaist.rainyday.v1"  끄기 ?rainyday=0, 시험 ?rainyany=1(자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]rainyday=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.rainyday.v1", ANY = /[?&]rainyany=1\b/.test(location.search), MARKET = "station-market", POND = [140, 218];
  let S = { rainDay: -1, ask: null, pj: 0, snowDay: -1, sm: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const JEON = { pa: ["🥞", ["해물파전", "Seafood scallion pancake"], 9000], kimchi: ["🌶️", ["김치전", "Kimchi pancake"], 7000], potato: ["🥔", ["감자전", "Potato pancake"], 8000] };
  const JK = Object.keys(JEON);
  const ARMS = { stick: ["🪵", ["나뭇가지 팔", "Twig arms"]], none: ["🙅", ["팔 없음", "No arms"]] };
  const NOSE = { tangerine: ["🍊", ["귤 코", "Tangerine nose"]], pebble: ["🪨", ["돌멩이 코", "Pebble nose"]] };
  const SCARF = { red: ["🧣", ["빨간 목도리", "Red scarf"], 0xc0392b], blue: ["💙", ["파란 목도리", "Blue scarf"], 0x2e6fd8] };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 15;
    const W = () => K.weather || {};
    const raining = () => ANY && /[?&]weather=rain\b/.test(location.search) || W().kind === "rain";
    const snowy = () => (W().snow || 0) >= .3 || (ANY && /[?&]weather=snow\b/.test(location.search));
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const fave = id => JK[mix("jeon" + id) % JK.length];
    const place = id => (K.transit?.places?.() || []).find(p => p.id === id);
    const nearMarket = () => { if (ANY) return true; const q = place(MARKET), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const nearPond = () => { if (ANY) return true; const p = K.player?.pos; return !!(p && Math.hypot(p.x - POND[0], p.z - POND[1]) < 25); };
    // 비 오는 날 연락
    function ask() {
      if (!raining() || S.rainDay === d()) return null;
      const fs = friends(); S.rainDay = d(); S.ask = fs.length ? fs[mix("rain" + d()) % fs.length] : null; save();
      if (S.ask) K.toast?.(`☔ ${emo(S.ask)} ` + L(`${nm(S.ask)}: "비 오는데 전 먹으러 갈래? 대전역 시장에서 기다릴게. 12시부터 10시까지."`, `${nm(S.ask)}: "It's raining, pancakes? I'll be at the station market, noon to 10 p.m."`), true);
      return S.ask;
    }
    function pajeon(kind) {
      if (!JEON[kind] || S.rainDay !== d() || S.pj === d() + 1 || !nearMarket() || (!ANY && (h() < 12 || h() >= 22))) return null;
      if (!ANY && K.wallet && !K.wallet.spend?.(JEON[kind][2], L("시장 전", "Market pancake"))) return { broke: true };
      const id = S.ask, liked = !!id && fave(id) === kind;
      if (id) K.bonds?.add?.(id, liked ? 5 : 2, "rainyDay");
      S.pj = d() + 1; save(); // 하루 한 번(0일을 피하려 +1)
      K.rpg?.addXP?.(id ? 30 : 15, L("비 오는 날 전", "Rainy-day pancakes")); K.life?.add?.("hunger", 50); K.life?.add?.("social", id ? 15 : 0); K.clock?.advance?.(60);
      K.emit("rainyPajeon", { id, kind, liked });
      return { id, kind, liked };
    }
    // 눈사람 메시: 공, 눈, 코, 목도리, 팔을 정점 색 하나의 메시로 합친다(그리기 호출 하나)
    let sm = null;
    function merged(list) {
      const T = window.THREE, pos = [], nor = [], col = [], c = new T.Color();
      for (const [geo, hex, m] of list) {
        const g = geo.toNonIndexed(); g.applyMatrix4(m); g.computeVertexNormals();
        const p = g.attributes.position.array, n = g.attributes.normal.array; c.setHex(hex);
        for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); }
        for (let i = 0; i < p.length / 3; i++) col.push(c.r, c.g, c.b);
        g.dispose(); geo.dispose();
      }
      const out = new T.BufferGeometry();
      out.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); out.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); out.setAttribute("color", new T.Float32BufferAttribute(col, 3));
      return out;
    }
    function buildSnowman(parts) {
      const T = window.THREE; if (!T || !K.scene) return;
      if (sm) { K.scene.remove(sm); sm.geometry.dispose(); sm = null; }
      const M = (x, y, z, rx = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, 0, rz)), new T.Vector3(1, 1, 1));
      const list = [[new T.SphereGeometry(.55, 12, 10), 0xf4f7fb, M(0, .5, 0)], [new T.SphereGeometry(.4, 12, 10), 0xf4f7fb, M(0, 1.25, 0)], [new T.SphereGeometry(.28, 12, 10), 0xf4f7fb, M(0, 1.8, 0)],
        [new T.SphereGeometry(.035, 6, 5), 0x222222, M(-.1, 1.88, .25)], [new T.SphereGeometry(.035, 6, 5), 0x222222, M(.1, 1.88, .25)],
        [new T.SphereGeometry(parts.nose === "tangerine" ? .07 : .05, 8, 6), parts.nose === "tangerine" ? 0xf39c12 : 0x666666, M(0, 1.8, .3)],
        [new T.TorusGeometry(.3, .06, 6, 14), SCARF[parts.scarf]?.[2] ?? 0xc0392b, M(0, 1.55, 0, Math.PI / 2)]];
      if (parts.arms === "stick") for (const s of [-1, 1]) list.push([new T.CylinderGeometry(.025, .025, .7, 5), 0x6b4a2b, M(s * .6, 1.35, 0, 0, s * 1.0)]);
      const mesh = new T.Mesh(merged(list), new T.MeshLambertMaterial({ vertexColors: true }));
      const x = POND[0] - 6, z = POND[1] - 14, y = (K.walkHeightAt?.(x, z) ?? K.hAt?.(x, z) ?? 0);
      mesh.position.set(x, y, z); mesh.rotation.y = .4; mesh.name = "snowman"; K.scene.add(mesh); sm = mesh;
    }
    function snowman(parts, id) {
      if (!snowy() || S.snowDay === d() + 1 || !nearPond()) return null;
      parts = { arms: ARMS[parts?.arms] ? parts.arms : "stick", nose: NOSE[parts?.nose] ? parts.nose : "tangerine", scarf: SCARF[parts?.scarf] ? parts.scarf : "red" };
      if (id && !friends().includes(id)) id = null;
      if (id) K.bonds?.add?.(id, 3, "snowman");
      S.snowDay = d() + 1; S.sm++; S.parts = parts; save();
      buildSnowman(parts);
      K.rpg?.addXP?.(25, L("눈사람", "Snowman")); K.life?.add?.("fun", 20); K.life?.add?.("clean", -5);
      K.emit("snowman", { id: id || null, parts });
      return { id, parts };
    }
    // 눈이 녹으면 눈사람도 사라진다
    let acc = 0;
    K.onFrame?.(dt => {
      acc += dt || .016; if (acc < 2) return; acc = 0;
      if (W().kind === "rain" && S.rainDay !== d()) ask();
      if (sm && (W().snow || 0) <= .02 && !ANY) { K.scene.remove(sm); sm.geometry.dispose(); sm = null; }
      if (!sm && S.parts && S.snowDay === d() + 1 && (W().snow || 0) > .02) buildSnowman(S.parts);
    });
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "rainyday"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      if (snowy() && nearPond() && S.snowDay !== d() + 1) {
        const pick = { arms: "stick", nose: "tangerine", scarf: "red" }; let mate = null;
        const parts = [el("h2", null, L("⛄ 오리연못 눈사람", "⛄ Snowman by the Duck Pond")), el("p", null, L("눈이 뭉치기 딱 좋게 쌓였다. 거위들이 멀찍이 구경한다.", "The snow's perfect for packing. The geese watch from a distance."))];
        const row = (obj, key) => { const r = el("div"); r.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;margin:4px 0"; for (const [k, v] of Object.entries(obj)) { const b = btn(`${v[0]} ${P(v[1])}`, () => { pick[key] = k; r.querySelectorAll("button").forEach(x => x.style.outline = x.dataset.v === k ? "2px solid #f6c453" : ""); }); b.dataset.v = k; b.dataset.part = key; if (pick[key] === k) b.style.outline = "2px solid #f6c453"; r.append(b); } return r; };
        parts.push(row(ARMS, "arms"), row(NOSE, "nose"), row(SCARF, "scarf"));
        const fs = friends();
        if (fs.length) { parts.push(el("p", "sub", L("같이 만들 친구(하나)", "A friend to build with (one)"))); const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px"; for (const id of fs) { const b = btn(`${emo(id)} ${nm(id)}`, () => { mate = mate === id ? null : id; box.querySelectorAll("button").forEach(x => x.style.outline = x.dataset.mate === mate ? "2px solid #f6c453" : ""); }); b.dataset.mate = id; box.append(b); } parts.push(box); }
        const go = btn(L("⛄ 굴리기 시작", "⛄ Start rolling"), () => { const r = snowman(pick, mate); if (!r) return; const h3 = el("h3", null, L("⛄ 눈사람 완성!", "⛄ Snowman done!")); h3.id = "snowman-done"; frame([h3, el("p", null, r.id ? L(`${nm(r.id)}: "얘 이름 지어 주자. 넙죽이 동생 어때?"`, `${nm(r.id)}: "Let's name it. Nupzuki's little sibling?"`) : L("연못가에 눈사람이 섰다. 거위 한 마리가 다가와 코를 쪼아 본다.", "A snowman stands by the pond. A goose wanders over and pecks at the nose.")), el("p", "sub", L("눈이 녹을 때까지 연못가에 서 있어요.", "It'll stand by the pond until the snow melts."))]); }); go.id = "snowman-go"; go.style.marginTop = "8px";
        parts.push(go); return frame(parts);
      }
      const parts = [el("h2", null, L("☔ 비 오는 날 전", "☔ Rainy-Day Pancakes"))];
      if (!raining() || S.rainDay !== d()) { parts.push(el("p", null, L("비 오는 날엔 친구가 전 먹자고 연락해요. 눈이 쌓이면 오리연못에서 눈사람을 만들 수 있어요.", "On rainy days a friend asks you out for pancakes. When snow piles up, you can build a snowman by the duck pond."))); return frame(parts); }
      if (S.pj === d() + 1) { parts.push(el("p", null, L("오늘 전은 먹었어요. 배부르다.", "Already had pancakes today. Stuffed."))); return frame(parts); }
      if (!nearMarket()) { parts.push(el("p", null, L(`${K.transit?.nameOf?.(MARKET) || MARKET} 시장 전집이에요. 버스나 도시철도로 가요.`, `It's the pancake stall at ${K.transit?.nameOf?.(MARKET) || MARKET}. Take a bus or the metro.`))); return frame(parts); }
      if (!ANY && (h() < 12 || h() >= 22)) { parts.push(el("p", null, L("전집은 12시부터 10시까지 해요.", "The stall is open noon to 10 p.m."))); return frame(parts); }
      parts.push(el("p", null, S.ask ? L(`${emo(S.ask)} ${nm(S.ask)}: 우산을 털며 "빗소리 들으면서 먹는 게 맛이지." 뭘 시킬까?`, `${emo(S.ask)} ${nm(S.ask)} shakes off an umbrella. "It tastes better with the rain." What to order?`) : L("혼자 왔다. 전집 사장님이 칼국수를 권한다.", "You came alone. The owner suggests noodles.")));
      const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      for (const [k, v] of Object.entries(JEON)) { const b = btn(`${v[0]} ${P(v[1])} ${v[2].toLocaleString()}${L("원", " won")}`, () => { const r = pajeon(k); if (!r) return; if (r.broke) return K.toast?.(L("돈이 모자라요.", "Not enough money.")); const h3 = el("h3", null, r.liked ? L("🥞 바로 이거지!", "🥞 That's the one!") : L("🥞 잘 먹었다", "🥞 That hit the spot")); h3.id = "pajeon-done"; frame([h3, el("p", null, r.id ? (r.liked ? L(`${nm(r.id)}: "어떻게 알았어, 나 ${P(JEON[k][1])} 제일 좋아해." 빗소리에 맞춰 전이 지글거린다.`, `${nm(r.id)}: "How'd you know? ${P(JEON[k][1])} is my favorite." It sizzles along with the rain.`) : L(`${nm(r.id)}: "맛있다. 다음엔 다른 것도 먹어 보자."`, `${nm(r.id)}: "Tasty. Let's try another kind next time."`)) : L("빗소리 들으며 혼자 먹는 전도 나쁘지 않다.", "Pancakes alone with the sound of rain aren't bad either."))]); }); b.dataset.jeon = k; box.append(b); }
      parts.push(box); frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.ask && S.rainDay === d() && S.pj !== d() + 1 && raining()) return { ic: "☔", color: "#5d7fa3", t: L("비 오는 날 전", "Rainy-day pancakes"), m: L(`${nm(S.ask)}, 대전역 시장`, `${nm(S.ask)}, station market`), go: () => open() };
      if (snowy() && S.snowDay !== d() + 1 && !ANY) return { ic: "⛄", color: "#8fb3d9", t: L("눈사람 만들기", "Build a snowman"), m: L("오리연못", "Duck pond"), x: POND[0], z: POND[1] };
      return null;
    });
    K.rainyDay = { open, ask, pajeon, snowman, fave, get state() { return S; } };
  });
})();
