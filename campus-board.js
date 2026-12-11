/* campus-board.js: 📋 의뢰 게시판. 게임 하루마다 새로 붙는 작은 의뢰 넷(날짜로 정해짐). 버스로 대전 동네를 오가며 돈과 XP를 번다.
   - 종류: 배달(동네 A에서 받아 동네 B나 캠퍼스 건물로), 심부름(동네 기념품을 사서 특수 인물에게), 사진(동네에 정해진 시간에 가기), 마중(동네에서 손님을 만나 캠퍼스 건물로).
   - 한 번에 둘까지 받는다. 날이 바뀌면 받지 않은 의뢰는 바뀌고, 받은 의뢰는 그날 안에 끝내야 한다(넘기면 사라짐).
   - 걸음은 나들이와 같다: go(동네 도착, campus-transit.js busRide 또는 걸어서 90m), visit(건물 카드), talk(특수 인물). 보상은 지갑과 XP, 이벤트 "boardDone" {id, kind}.
   저장 localStorage "kaist.board.v1" {day, taken:[{id, i}], done:{}, total}
   API: KRPG.board = {open, today(), take(id), active(), state}  끄기: ?board=0 */
(function () {
  "use strict";
  if (/[?&]board=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.board.v1", MAX = 2;
  let S = { day: -1, taken: [], done: {}, total: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, taken: s.taken || [], done: s.done || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const ITEMS = [["서류 봉투", "a document envelope", "📨"], ["꽃다발", "a bouquet", "💐"], ["작은 택배 상자", "a small parcel", "📦"], ["반찬 통", "a side-dish container", "🍱"], ["우산", "an umbrella", "☂️"], ["연구 장비 부품", "a lab equipment part", "⚙️"]];
  const GUEST = [["견학 온 고등학생", "a visiting high schooler"], ["학회 손님", "a conference guest"], ["교환학생 부모님", "an exchange student's parents"], ["입학 상담 가족", "a family on a campus tour"]];

  K.onBuilt(function () {
    const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
    const hour = () => K.clock?.hour ?? new Date().getHours();
    const places = () => K.transit?.places?.() || [];
    const pl = id => places().find(p => p.id === id);
    const npcs = () => (K.specials?.list?.() || []).filter(n => K.specials?.state?.met?.[n.id]);
    const name = p => p ? L(p.label, p.en) : "";
    const bname = B => B ? L(B.b.n || B.b.d, B.b.en || B.b.n) : "";
    const byCode = c => (K.buildings || []).find(B => B.b.d === c);
    const ro = w => { const c = (w || "").charCodeAt(w.length - 1) - 0xAC00, j = c >= 0 && c < 11172 ? c % 28 : 0; return w + (j && j !== 8 ? "으로" : "로"); };
    // 동네 목록(content/daejeon/destinations.json)은 도시 자료라 캠퍼스 첫 화면에서는 받지 않는다.
    // 받아 둔 의뢰가 있거나, 정류장 가까이 가거나, 캠퍼스 밖에 나가면 그때 받는다(게시판, 버스 창은 열 때 받는다).
    const preload = () => K.transit?.load?.().then(() => K.refreshGoals?.()).catch(() => {});
    if (S.taken.length) setTimeout(preload, 1500);
    else {
      const wait = setInterval(() => {
        const p = K.player?.pos, b = K.bounds;
        const outside = p && b && (p.x < b[0] || p.z < b[1] || p.x > b[2] || p.z > b[3]);
        if (K.transit?.places?.() || K.transit?.nearStop?.() || outside) { clearInterval(wait); preload(); }
      }, 2000);
    }
    const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    // 오늘의 의뢰 넷
    function today() {
      const ps = places(); if (!ps.length) return [];
      const r = rng(day() * 7919 + 11), pick = a => a[Math.floor(r() * a.length)];
      const campus = (K.buildings || []).filter(B => B.b.in && B.b.d && B.b.n && ["lecture", "lab", "admin", "library", "dorm", "food", "club"].includes(B.b.k) && !/기계실|변전|창고/.test(B.b.n));
      const out = [];
      for (let k = 0; k < 4; k++) {
        const kind = ["deliv", "errand", "photo", "escort"][(k + day()) % 4], id = `${day()}-${k}`;
        const A = pick(ps); let B = pick(ps); if (B.id === A.id) B = ps[(ps.indexOf(A) + 3) % ps.length];
        const it = pick(ITEMS), cb = pick(campus);
        if (kind === "deliv") {
          const toCampus = r() < 0.5;
          out.push({ id, kind, ic: it[2], t: L(`${name(A)}에서 ${it[0]} 받아 ${ro(toCampus ? bname(cb) : name(B))}`, `Carry ${it[1]} from ${A.en} to ${toCampus ? cb.b.en || cb.b.n : B.en}`),
            steps: [{ k: "go", to: A.id, g: L(`${name(A)}에서 물건 받기`, `Pick up at ${A.en}`) }, toCampus ? { k: "visit", code: cb.b.d, g: L(`${bname(cb)} 카드 열어 전달`, `Deliver at ${cb.b.en || cb.b.n}`) } : { k: "go", to: B.id, g: L(`${name(B)}에 전달`, `Deliver to ${B.en}`) }], won: 7000 + Math.floor(r() * 5) * 1000, xp: 50 });
        } else if (kind === "errand") {
          const ns = npcs(); const n = ns.length ? pick(ns) : null; if (!n) { out.push(null); continue; }
          const sv = K.bag?.SOUV?.[A.id];
          out.push({ id, kind, ic: sv ? sv[0] : "🛍️", t: L(`${P(n.name)}의 부탁: ${name(A)} ${sv ? sv[1][0] : "기념품"} 사다 주기`, `${P(n.name)} asks: bring ${sv ? sv[1][1] : "a souvenir"} from ${A.en}`), npc: n.id,
            steps: [{ k: "go", to: A.id, buy: A.id, g: L(`${name(A)}에서 사기`, `Buy it at ${A.en}`) }, { k: "talk", npc: n.id, g: L(`${P(n.name)}에게 건네기`, `Give it to ${P(n.name)}`) }], won: (sv ? sv[2] : 3000) + 4000, xp: 60 });
        } else if (kind === "photo") {
          const h0 = [7, 12, 17, 20][Math.floor(r() * 4)], h1 = h0 + 3;
          out.push({ id, kind, ic: "📷", t: L(`${name(A)} 풍경 사진 (${h0}~${h1}시)`, `Photo of ${A.en} (${h0}:00 to ${h1}:00)`), steps: [{ k: "go", to: A.id, h: [h0, h1], g: L(`${h0}~${h1}시에 ${name(A)} 가기`, `Be at ${A.en} between ${h0}:00 and ${h1}:00`) }], won: 5000, xp: 45 });
        } else {
          const g = pick(GUEST);
          out.push({ id, kind, ic: "🙋", t: L(`${name(A)}에서 ${g[0]} 마중해 ${bname(cb)}까지`, `Meet ${g[1]} at ${A.en} and guide them to ${cb.b.en || cb.b.n}`),
            steps: [{ k: "go", to: A.id, g: L(`${name(A)}에서 손님 만나기`, `Meet the guest at ${A.en}`) }, { k: "visit", code: cb.b.d, g: L(`${bname(cb)}까지 안내`, `Guide them to ${cb.b.en || cb.b.n}`) }], won: 8000, xp: 60 });
        }
      }
      return out;
    }
    const sync = () => { if (S.day !== day()) { S.day = day(); S.taken = []; save(); K.refreshGoals?.(); } };
    const find = id => today().find(q => q && q.id === id);
    const active = () => { sync(); return S.taken.map(t => ({ t, q: find(t.id) })).filter(o => o.q); };
    function take(id) {
      sync(); const q = find(id); if (!q || S.done[id] || S.taken.some(t => t.id === id) || S.taken.length >= MAX) return false;
      S.taken.push({ id, i: 0 }); save(); K.refreshGoals?.();
      K.toast?.(`📋 ${q.ic} ` + L("의뢰를 받았어요: ", "Request accepted: ") + q.t, true); return true;
    }
    function step(o, note) {
      const st = o.q.steps[o.t.i];
      o.t.i++;
      if (o.t.i >= o.q.steps.length) {
        S.taken = S.taken.filter(t => t !== o.t); S.done[o.q.id] = 1; S.total++; save();
        K.wallet?.earn(o.q.won, L("의뢰 보수", "Request reward")); K.rpg?.addXP?.(o.q.xp, L("의뢰", "Request"));
        if (o.q.npc) K.emit("bond", { id: o.q.npc, n: 8, why: "board" });
        K.emit("boardDone", { id: o.q.id, kind: o.q.kind });
        K.toast?.(`📋 ${o.q.ic} ` + L(`의뢰 완료! ${K.wallet?.won(o.q.won) || ""} +${o.q.xp} XP`, `Request complete! ${K.wallet?.won(o.q.won) || ""} +${o.q.xp} XP`), true);
      } else { save(); K.toast?.(`📋 ${o.q.ic} ` + (note || "") + L("다음: ", "Next: ") + o.q.steps[o.t.i].g); }
      K.refreshGoals?.();
    }
    function arriveAt(placeId) {
      for (const o of active()) {
        const st = o.q.steps[o.t.i]; if (st?.k !== "go" || st.to !== placeId) continue;
        if (st.h && !(hour() >= st.h[0] && hour() < st.h[1])) { K.toast?.("📷 " + L(`사진은 ${st.h[0]}~${st.h[1]}시에 찍어야 해요.`, `The photo must be taken between ${st.h[0]}:00 and ${st.h[1]}:00.`)); continue; }
        if (st.buy) { const r = K.bag?.buy?.(st.buy); if (!r) continue; }
        step(o);
      }
    }
    K.on("busRide", e => { if (e?.to && e.to !== "kaist") arriveAt(e.to); });
    let acc = 0; const near = {};
    K.onFrame(dt => {
      if ((acc += dt) < 1.5) return; acc = 0;
      const p = K.player?.pos; if (!p || K.transit?.riding || !S.taken.length) return;
      for (const q of places()) { const inn = Math.hypot(q.x - p.x, q.z - p.z) < 90; if (inn && !near[q.id]) arriveAt(q.id); near[q.id] = inn; }
    });
    K.on("visit", e => { const code = e?.B?.b?.d; if (!code) return; for (const o of active()) { const st = o.q.steps[o.t.i]; if (st?.k === "visit" && st.code === code) step(o); } });
    K.on("specialTalk", e => { for (const o of active()) { const st = o.q.steps[o.t.i]; if (st?.k === "talk" && st.npc === e?.id) step(o); } });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const o = active()[0]; if (!o) return null;
      const st = o.q.steps[o.t.i]; let t = null;
      if (st.k === "go") { const p = pl(st.to); if (p) t = { x: p.x, z: p.z, place: name(p) }; }
      else if (st.k === "visit") { const B = byCode(st.code); if (B) t = { x: B.c[0], z: B.c[1], place: bname(B) }; }
      else if (st.k === "talk") { const n = K.specials?.info?.(st.npc); if (n?.at) t = { x: n.at.x, z: n.at.z, place: n.name }; }
      return { ic: "📋", color: "#3a7ca5", t: `${o.q.ic} ${o.q.t}`, m: st.g + (active().length > 1 ? L(` (의뢰 ${active().length}개)`, ` (${active().length} requests)`) : ""), ...(t || {}) };
    });

    let dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#board .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#board ul{list-style:none;padding:0;margin:6px 0}#board li{padding:9px 11px;margin:0 0 6px;border-radius:10px;background:#f4ead5;color:#3b2f1e;font-size:14px;box-shadow:2px 2px 0 #c9b48a}#board li small{display:block;color:#7a6648;margin-top:3px}#board li.on{outline:2px solid #3a7ca5}#board li.done{opacity:.5}#board li button{margin-top:5px;font-size:13px}";
    document.head.append(css);
    async function open() {
      sync(); await K.transit?.load?.().catch(() => null);
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "board"; dialog.setAttribute("aria-labelledby", "board-title"); dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const h = el("h2", null, "📋 " + L("의뢰 게시판", "Request Board")); h.id = "board-title";
      const parts = [h, el("p", "sub", L(`오늘의 의뢰. 한 번에 ${MAX}개까지, 오늘 안에 끝내요. 지금까지 ${S.total}건 해결. 버스(🚌)로 동네를 오가요.`, `Today's requests. Up to ${MAX} at a time, finish today. ${S.total} completed so far. Use the bus (🚌).`))];
      const ul = el("ul");
      for (const q of today()) {
        if (!q) continue;
        const t = S.taken.find(x => x.id === q.id), li = el("li", S.done[q.id] ? "done" : t ? "on" : null);
        li.append(document.createTextNode(`${q.ic} ${q.t}`), el("small", null, L(`보수 ${K.wallet?.won(q.won) || q.won}, +${q.xp} XP. `, `Reward ${K.wallet?.won(q.won) || q.won}, +${q.xp} XP. `) + q.steps.map((s, i) => (t && i < t.i ? "✅ " : "") + s.g).join(" → ")));
        if (!S.done[q.id] && !t) { const b = btn(L("받기", "Accept"), () => { take(q.id); open(); }); b.disabled = S.taken.length >= MAX; b.dataset.take = q.id; li.append(b); }
        else if (t) li.append(btn("🚌 " + L("버스", "Bus"), () => { dialog.close(); K.transit?.open?.(); }));
        ul.append(li);
      }
      parts.push(ul);
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    if (K.addButton) K.addButton("board", "📋", L("의뢰", "Requests"), () => open());
    try { K.dock?.assign?.("board", "play"); } catch (e) {}
    K.board = { open, today, take, active, get state() { return S; } };
  });
})();
