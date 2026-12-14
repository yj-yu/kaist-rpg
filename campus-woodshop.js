/* campus-woodshop.js: 🪚 도안 목공 공방. 도안 관저(doan-gwanjeo) 300m, 토요일 13~17시, 주마다 한 번.
   - 주마다 만들 것이 바뀐다(책꽂이, 스툴, 화분대, 도마 받침). 120cm 판재 두 장에서 조각을 모두 잘라 내야 한다.
   - 조각마다 톱날 두께 1cm가 더 든다. 조각을 판 A, B에 나눠 놓고 '두 번 재고 한 번 자르기'.
   - 넘치는 판이 있으면 "모자라요" 한 번(다시 나누기). 세 번 넘치면 공방 사장님이 나눔표를 보여 준다.
   - 나눔은 늘 풀린다: make(seed, n)이 숨은 정답 나눔에서 조각을 만든다.
   - 친구와 오면 친구가 줄자로 가장 긴 조각이 갈 판을 알려 준다. 우정 +1, 한 번에 맞히면 +1 더(why woodshop).
   - 마치면 기름 색을 골라 가방에 wood_<만든 것>(버프).
   - make(seed, n) -> {lens, ans}, fit(lens, assign) -> {ok, used:[a,b]} 순수 함수.
   이벤트 woodshop {proj, tries, perfect, friend, first}
   API: KRPG.woodshop = {open(), start(friend), put(i, b), cut(), finish(oil), cur(), make, fit, PROJ, state}  저장 "kaist.woodshop.v1"  끄기 ?woodshop=0, 시험 ?woodshopany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]woodshop=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.woodshop.v1", ANY = /[?&]woodshopany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  const BOARD = 120, KERF = 1;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // [id, 이모지, 이름, 조각 수]
  const PROJ = [
    ["shelf", "📚", ["작은 책꽂이", "Small bookshelf"], 6],
    ["stool", "🪑", ["낮은 스툴", "Low stool"], 6],
    ["plant", "🪴", ["화분대", "Plant stand"], 5],
    ["tray", "🍽️", ["도마 받침", "Board tray"], 5]
  ];
  const OILS = [["🟫", ["호두 기름", "Walnut oil"]], ["🟨", ["밀랍", "Beeswax"]], ["⬜", ["투명 마감", "Clear finish"]]];
  // 숨은 나눔 ans[i] (0 또는 1)에서 판마다 조각 길이를 만들어 합이 BOARD 안에 들게 한다. 남는 길이 0~5cm라 대충 나누면 넘친다.
  function make(seed, n) {
    const ans = [], lens = [];
    for (let i = 0; i < n; i++) ans.push(i < Math.ceil(n / 2) ? 0 : 1);
    for (let b = 0; b < 2; b++) {
      const idx = ans.map((x, i) => x === b ? i : -1).filter(i => i >= 0), k = idx.length;
      const room = BOARD - (mix(seed + "s" + b) % 6) - k * KERF;
      let w = idx.map((_, j) => 10 + mix(seed + "w" + (b * 7919 + j * 31 + j)) % 20);
      const sw = w.reduce((a, x) => a + x, 0);
      let got = w.map(x => Math.max(12, Math.floor(x * room / sw)));
      let over = got.reduce((a, x) => a + x, 0) - room;
      for (let j = 0; over > 0; j = (j + 1) % k) if (got[j] > 12) { got[j]--; over--; }
      idx.forEach((i, j) => { lens[i] = got[j]; });
    }
    // 겉으로는 섞어 보여 준다
    const ord = lens.map((_, i) => i).sort((a, b) => mix(seed + "o" + (a * 7919 + a)) - mix(seed + "o" + (b * 7919 + b)));
    return { lens: ord.map(i => lens[i]), ans: ord.map(i => ans[i]) };
  }
  function fit(lens, assign) {
    const used = [0, 0];
    lens.forEach((l, i) => { if (assign[i] === 0 || assign[i] === 1) used[assign[i]] += l + KERF; });
    return { ok: assign.length === lens.length && assign.every(x => x === 0 || x === 1) && used[0] <= BOARD && used[1] <= BOARD, used };
  }
  let S = { key: null, n: 0, perfect: 0, made: {}, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 17);
    const week = () => Math.floor(d() / 7);
    const key = () => ANY ? "any" + d() : "w" + week();
    const projNow = () => PROJ[(ANY ? d() : week()) % PROJ.length];
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300; };
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const reg = () => {
      if (!K.bag?.ITEMS) return;
      for (const p of PROJ) if (!K.bag.ITEMS["wood_" + p[0]]) K.bag.ITEMS["wood_" + p[0]] = { ic: p[1], n: [p[2][0] + "(직접 만듦)", p[2][1] + " (handmade)"], price: 0, buff: 10, d: ["도안 목공 공방에서 두 번 재고 한 번 잘라 만든 것. 들고 있으면 10분 동안 XP +10%.", "Made at the Doan woodshop: measure twice, cut once. Hold it for +10% XP for 10 minutes."] };
    };
    setTimeout(reg, 0);

    function start(friend) {
      if (S.cur || S.key === key() || !near() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const pj = projNow(), m = make("ws" + key(), pj[3]);
      S.cur = { p: pj[0], lens: m.lens, ans: m.ans, assign: m.lens.map(() => -1), tries: 0, shown: false, cut: false, friend };
      if (friend) { const big = m.lens.indexOf(Math.max(...m.lens)); S.cur.tip = [big, m.ans[big]]; }
      S.key = key(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function put(i, b) {
      const c = S.cur; if (!c || c.cut || !(i >= 0 && i < c.lens.length) || (b !== 0 && b !== 1 && b !== -1)) return null;
      c.assign[i] = b; save(); return fit(c.lens, c.assign);
    }
    function cut() {
      const c = S.cur; if (!c || c.cut || c.assign.some(x => x !== 0 && x !== 1)) return null;
      const r = fit(c.lens, c.assign);
      if (r.ok) { c.cut = true; K.clock?.advance?.(60); save(); return { ok: true, used: r.used }; }
      c.tries++; K.clock?.advance?.(10);
      if (c.tries >= 3) { c.shown = true; c.assign = c.ans.slice(); }
      save(); return { ok: false, used: r.used, shown: c.shown };
    }
    function finish(oil) {
      const c = S.cur; if (!c || !c.cut || !OILS[oil]) return null;
      S.cur = null; S.n++;
      const perfect = c.tries === 0 && !c.shown; if (perfect) S.perfect++;
      S.made[c.p] = (S.made[c.p] || 0) + 1;
      S.last = { day: d(), p: c.p, tries: c.tries, perfect, friend: c.friend, oil }; save();
      reg(); K.bag?.add?.("wood_" + c.p, 1);
      if (c.friend) K.bonds?.add?.(c.friend, perfect ? 2 : 1, "woodshop");
      K.rpg?.addXP?.(40 + (perfect ? 30 : c.shown ? 0 : 15), L("목공 공방", "Woodshop"));
      K.life?.add?.("fun", 8);
      K.emit("woodshop", { proj: c.p, tries: c.tries, perfect, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "woodshop"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪚 도안 목공 공방", "🪚 Doan woodshop")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const pjOf = id => PROJ.find(p => p[0] === id);
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const c = S.cur;
      if (c) {
        const pj = pjOf(c.p), f = fit(c.lens, c.assign);
        parts.push(el("p", "sub", L(`${pj[1]} ${P(pj[2])}: 120cm 판 두 장, 조각마다 톱날 1cm`, `${pj[1]} ${P(pj[2])}: two 120cm boards, 1cm saw kerf per piece`)));
        if (c.cut) {
          parts.push(el("p", null, L("슥슥 잘라 맞추니 모양이 나온다. 마감은 무엇으로 할까?", "Cut and fitted, it takes shape. How should you finish it?")));
          OILS.forEach((o, k) => { const b = btn(o[0] + " " + P(o[1]), () => { const z = finish(k); note = z.perfect ? L("한 번에 딱 맞았다. 사장님이 판 끝을 쓰다듬는다. \"자투리가 거의 없네.\"", "A perfect fit on the first try. The owner runs a hand along the edge. \"Hardly any scrap.\"") : L("완성! 가방에 넣었다. 톱밥 냄새가 따라온다.", "Done! Into the bag it goes. The smell of sawdust follows you."); open(); }); b.dataset.oil = k; parts.push(b); });
          return frame(parts);
        }
        if (c.tip && !c.shown) parts.push(el("p", "letter", L(`${nm(c.friend)}: "줄자로 재 봤는데, 제일 긴 ${c.lens[c.tip[0]]}cm는 판 ${"AB"[c.tip[1]]}에 넣어야 맞겠다."`, `${nm(c.friend)}: "I measured it. The longest piece, ${c.lens[c.tip[0]]}cm, has to go on board ${"AB"[c.tip[1]]}."`)));
        if (c.shown) parts.push(el("p", "letter", L("사장님이 연필로 나눔표를 그려 준다. \"이렇게 하면 들어가. 다음엔 긴 것부터 놔 봐.\"", "The owner pencils a cutting plan for you. \"This fits. Next time, place the long ones first.\"")));
        parts.push(el("p", null, L(`판 A ${f.used[0]}/${BOARD}cm, 판 B ${f.used[1]}/${BOARD}cm`, `Board A ${f.used[0]}/${BOARD}cm, board B ${f.used[1]}/${BOARD}cm`)));
        c.lens.forEach((len, i) => {
          const r = el("div", "row"); r.append(el("span", null, L(`${i + 1}번 조각 ${len}cm`, `Piece ${i + 1}: ${len}cm`)));
          [0, 1].forEach(b => { const x = btn((c.assign[i] === b ? "✅ " : "") + "AB"[b], () => { put(i, c.assign[i] === b ? -1 : b); open(); }); x.dataset.put = i + ":" + b; r.append(x); });
          parts.push(r);
        });
        if (c.tries) parts.push(el("p", "sub", L(`다시 나눈 횟수 ${c.tries}/3`, `Re-plans ${c.tries}/3`)));
        const go = btn(L("📏 두 번 재고 자르기", "📏 Measure twice, cut"), () => { const z = cut(); if (z && !z.ok) note = z.shown ? L("또 넘쳤다. 사장님이 웃으며 연필을 든다.", "Over again. The owner chuckles and picks up a pencil.") : L(`재 보니 판 ${z.used[0] > BOARD ? "A" : "B"}가 모자라요. 다시 나눠 봐요.`, `Measuring again, board ${z.used[0] > BOARD ? "A" : "B"} comes up short. Re-plan it.`); open(); });
        go.dataset.cut = "1"; go.disabled = c.assign.some(x => x !== 0 && x !== 1); parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`공방 ${S.n}번, 한 번에 맞힌 날 ${S.perfect}번`, `${S.n} sessions, ${S.perfect} first-try fits`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 13~17시, 도안동 목공 공방에서 판재 두 장으로 작은 가구를 만들어요.", "Saturdays 13:00-17:00, make small furniture from two boards at the Doan woodshop."))); return frame(parts); }
      if (S.key === key()) { parts.push(el("p", null, L("이번 주 공방은 다녀왔어요. 소매에 톱밥이 아직 붙어 있다.", "You've been this week. There's still sawdust on your sleeve."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("공방은 13~17시.", "The woodshop is open 13:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("도안동으로 가요. 버스로 도안 관저에 내리면 가까워요.", "Head to Doan. Take the bus to Doan-Gwanjeo."))); return frame(parts); }
      const pj = projNow();
      parts.push(el("p", null, L(`이번 주는 ${pj[1]} ${P(pj[2])}. 조각을 판 A, B에 나눠 놓고 자르세요. 판마다 120cm, 조각마다 톱날 1cm가 더 들어요. 친구와 오면 줄자를 들어 줘요.`, `This week: ${pj[1]} ${P(pj[2])}. Split the pieces between boards A and B, then cut. Each board is 120cm, and every piece costs 1cm of kerf. A friend can hold the tape measure.`)));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🪚 공방 시작", "🪚 Start"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪚", color: "#b07a45", t: L("목공 공방", "Woodshop"), m: P(pjOf(S.cur.p)[2]), go: open, urgent: true };
      if (ANY || !isDay() || S.key === key() || h() >= 17) return null;
      return { ic: "🪚", color: "#b07a45", t: L("도안 목공 공방", "Doan woodshop"), m: L("13~17시", "13:00-17:00"), go: open };
    });
    K.woodshop = { open, start, put, cut, finish, cur, make, fit, PROJ, get state() { return S; } };
  });
})();
