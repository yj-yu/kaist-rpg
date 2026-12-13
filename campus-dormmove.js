/* campus-dormmove.js: 📦 기숙사 호실 옮기기. 해마다 가을 학기(홀수 학기) 첫 사흘, 기숙사 방이 다른 관으로 다시 배정된다.
   - 짐 싸기: 상자 칸(5x4)에 내 물건을 빈틈없이 넣는 퍼즐. 물건 모양은 상자를 딱 채우도록 그때그때 나눠 만든다(늘 풀 수 있다).
     물건을 고르고(다시 누르면 90도 돌림) 상자 칸을 누르면 그 칸이 물건 왼쪽 위가 된다. 넣은 물건을 누르면 다시 뺀다.
   - 다 넣으면 수레 하나로 끝. 못 넣고 "이대로 옮기기"를 고르면 남은 물건은 손에 들고 한 번 더 왔다 갔다(기운 -15).
   - 그다음 새 관 앞(30m)까지 수레를 밀고 걸어가면 끝. 새 이웃이 인사한다.
   이벤트 dormMove {step: "pack"|"done", left, from, to}
   API: KRPG.dormMove = {offer(), make(seed), place(i,r,c), rotate(i), take(i), packDone(), arrive(), open(), state}  저장 "kaist.dormmove.v1"  끄기 ?dormmove=0, 시험 ?dormmoveany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dormmove=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.dormmove.v1", ANY = /[?&]dormmoveany=1\b/.test(location.search), W = 5, H = 4;
  // 칸 수로 물건 이름
  const NAMES = {
    1: [["머그컵", "Mug"], ["스탠드", "Desk lamp"], ["실내화", "Slippers"]],
    2: [["노트북", "Laptop"], ["신발 상자", "Shoebox"], ["전공책 두 권", "Two textbooks"]],
    3: [["책 더미", "Stack of books"], ["모니터", "Monitor"], ["요가 매트", "Yoga mat"]],
    L: [["옷걸이 묶음", "Bundle of hangers"], ["전기 포트와 컵", "Kettle and cups"], ["스피커 한 쌍", "Pair of speakers"]],
    4: [["전기밥솥", "Rice cooker"], ["접은 이불", "Folded duvet"], ["빨래 건조대", "Drying rack"]],
    6: [["겨울 이불", "Winter comforter"]]
  };
  const SHAPES = [
    [[0, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [2, 0]],
    [[0, 0], [0, 1], [1, 0], [1, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 0]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [1, -1], [1, 0]],
    [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]]
  ];
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => { let x = mix(seed) || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; }; };
  // 모양을 왼쪽 위 (0,0) 기준으로
  const norm = cells => { const r0 = Math.min(...cells.map(c => c[0])), c0 = Math.min(...cells.map(c => c[1])); return cells.map(([r, c]) => [r - r0, c - c0]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
  const rot = cells => norm(cells.map(([r, c]) => [c, -r]));
  // 상자를 빈틈없이 나눠 물건 만들기(작은 것만 쏟아지지 않게 1칸은 둘까지)
  function make(seed) {
    const R = rng(seed);
    for (let tries = 0; tries < 200; tries++) {
      const g = Array.from({ length: H }, () => Array(W).fill(-1)), items = []; let ones = 0, ok = true;
      for (let r = 0; r < H && ok; r++) for (let c = 0; c < W && ok; c++) {
        if (g[r][c] >= 0) continue;
        const order = SHAPES.map((s, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
        let put = false;
        for (const si of order) {
          const s = SHAPES[si]; if (s.length === 1 && ones >= 2) continue;
          const cells = s.map(([dr, dc]) => [r + dr, c + dc]);
          if (cells.every(([rr, cc]) => rr >= 0 && rr < H && cc >= 0 && cc < W && g[rr][cc] < 0)) {
            cells.forEach(([rr, cc]) => { g[rr][cc] = items.length; }); items.push(norm(s)); if (s.length === 1) ones++; put = true; break;
          }
        }
        if (!put) ok = false;
      }
      if (ok && items.length >= 6 && items.length <= 9) {
        const used = {};
        const start = {};
        return items.map((cells, i) => { const straight = cells.every(x => x[0] === cells[0][0]) || cells.every(x => x[1] === cells[0][1]); const k = cells.length === 3 && !straight ? "L" : cells.length, pool = NAMES[k] || NAMES[4]; if (start[k] == null) { start[k] = Math.floor(R() * pool.length); used[k] = 0; } const n = pool[(start[k] + used[k]++) % pool.length]; let sh = cells; const turns = Math.floor(R() * 4); for (let t = 0; t < turns; t++) sh = rot(sh); return { n, cells: sh, at: null }; });
      }
    }
    return null;
  }
  const ro = w => { const c = (w || "").charCodeAt((w || "").length - 1), j = c >= 0xac00 && c <= 0xd7a3 ? (c - 0xac00) % 28 : 0; return w + (j && j !== 8 ? "으로" : "로"); };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  let S = { cur: null, sem: -1, n: 0, perfect: 0, room: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, sem = () => Math.floor(d() / 28);
    // 학생이 사는 관만(지원실, 라운지, 기혼자 숙소 빼고). W6에 미르관, 나래관이 같이 있어 이름으로 찾는다
    const dorms = () => (K.buildings || []).filter(b => b?.b?.k === "dorm" && b.c && b.b.d && /관$/.test(b.b.n || "") && !/지원/.test(b.b.n));
    const byCode = n => dorms().find(b => b.b.n === n);
    const bname = B => B ? L(B.b.n || B.b.d, B.b.en || B.b.n || B.b.d) : "";
    const near = (B, r) => { const p = K.player?.pos; return !!(B && p && Math.hypot(B.c[0] - p.x, B.c[1] - p.z) < r); };
    function offer() {
      if (S.cur) return null; const ds = dorms(); if (ds.length < 2) return null;
      const from = byCode(S.room) || ds[mix("room" + sem()) % ds.length];
      const others = ds.filter(b => b !== from), to = others[mix("to" + sem()) % others.length];
      S.cur = { from: from.b.n, to: to.b.n, step: "pack", items: make("dm" + sem() + ":" + S.n), until: d() + 3 }; S.sem = sem(); save();
      K.toast?.(L(`📦 생활관 문자: 이번 학기 호실이 ${ro(bname(to))} 바뀌었어요. 사흘 안에 짐을 옮겨 주세요.`, `📦 Housing office: your room moves to ${bname(to)} this term. Please move within three days.`), true);
      K.refreshGoals?.(); return S.cur;
    }
    const fits = (it, r, c, items) => {
      const taken = new Set(); items.forEach(o => { if (o !== it && o.at) o.cells.forEach(([dr, dc]) => taken.add((o.at[0] + dr) * W + o.at[1] + dc)); });
      return it.cells.every(([dr, dc]) => { const rr = r + dr, cc = c + dc; return rr >= 0 && rr < H && cc >= 0 && cc < W && !taken.has(rr * W + cc); });
    };
    function place(i, r, c) { const it = S.cur?.items?.[i]; if (!it || !fits(it, r, c, S.cur.items)) return false; it.at = [r, c]; save(); return true; }
    function rotate(i) { const it = S.cur?.items?.[i]; if (!it || it.at) return false; it.cells = rot(it.cells); save(); return true; }
    function take(i) { const it = S.cur?.items?.[i]; if (!it || !it.at) return false; it.at = null; save(); return true; }
    function packDone() {
      const c = S.cur; if (!c || c.step !== "pack") return null;
      const left = c.items.filter(it => !it.at).length;
      c.step = "move"; c.left = left; save();
      if (left) K.life?.add?.("energy", -15);
      K.emit("dormMove", { step: "pack", left, from: c.from, to: c.to });
      K.refreshGoals?.(); return { left };
    }
    function arrive() {
      const c = S.cur; if (!c || c.step !== "move") return null;
      if (!ANY && !near(byCode(c.to), 30)) return null;
      S.cur = null; S.n++; S.room = c.to; if (!c.left) S.perfect++; save();
      K.rpg?.addXP?.(c.left ? 40 : 80, L("기숙사 방 옮기기", "Dorm move"));
      K.emit("dormMove", { step: "done", left: c.left, from: c.from, to: c.to });
      K.refreshGoals?.(); return { left: c.left };
    }

    let dialog = null; const ui = { sel: null, msg: "" };
    const css = el("style");
    css.textContent = ".packui .box{display:grid;grid-template-columns:repeat(5,44px);gap:3px;margin:8px 0;padding:6px;background:#7a5a36;border-radius:8px;width:max-content}.packui .cell{width:44px;height:44px;padding:0;border-radius:4px;background:#c9a06a;font-size:10px;line-height:1.1;overflow:hidden}.packui .cell.f{color:#fff!important}"
      + ".packui .items{display:flex;flex-wrap:wrap;gap:6px}.packui .it{display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 7px}.packui .it.sel{outline:2px solid #ffd76a}.packui .mini{display:grid;gap:1px}.packui .mini i{width:12px;height:12px;display:block;border-radius:2px}";
    document.head.append(css);
    const HUES = [12, 48, 95, 160, 200, 250, 290, 330, 20];
    const col = i => `hsl(${HUES[i % HUES.length]} 55% 45%)`;
    // 퍼즐판: 상자 칸과 남은 물건 단추. st = {sel, msg}, redraw() 다시 그리기, keep() 저장
    function board(items, st, redraw, keep) {
      const out = [];
      if (st.msg) { out.push(el("p", "say", st.msg)); st.msg = ""; }
      const grid = Array.from({ length: H }, () => Array(W).fill(-1));
      items.forEach((it, i) => { if (it.at) it.cells.forEach(([dr, dc]) => { grid[it.at[0] + dr][it.at[1] + dc] = i; }); });
      const box = el("div", "box");
      for (let r = 0; r < H; r++) for (let k = 0; k < W; k++) {
        const i = grid[r][k], b = el("button", "cell" + (i >= 0 ? " f" : ""), i >= 0 && items[i].at[0] === r && items[i].at[1] === k ? P(items[i].n) : "");
        b.type = "button"; b.dataset.r = r; b.dataset.c = k; if (i >= 0) b.style.background = col(i);
        b.onclick = () => {
          if (i >= 0) { items[i].at = null; st.sel = i; keep(); return redraw(); }
          if (st.sel == null) { st.msg = L("먼저 아래에서 물건을 골라요.", "Pick an item below first."); return redraw(); }
          if (!fits(items[st.sel], r, k, items)) st.msg = L("거기엔 안 들어가요.", "It doesn't fit there."); else { items[st.sel].at = [r, k]; st.sel = null; keep(); }
          redraw();
        };
        box.append(b);
      }
      out.push(box);
      const its = el("div", "items");
      items.forEach((it, i) => {
        if (it.at) return;
        const b = el("button", "it" + (st.sel === i ? " sel" : "")); b.type = "button"; b.dataset.item = i;
        const mr = Math.max(...it.cells.map(x => x[0])) + 1, mc = Math.max(...it.cells.map(x => x[1])) + 1, mini = el("span", "mini"); mini.style.gridTemplateColumns = `repeat(${mc},12px)`;
        for (let r = 0; r < mr; r++) for (let k = 0; k < mc; k++) { const q = el("i"); q.style.background = it.cells.some(x => x[0] === r && x[1] === k) ? col(i) : "transparent"; mini.append(q); }
        b.append(mini, el("span", null, P(it.n)));
        b.onclick = () => { if (st.sel === i) { it.cells = rot(it.cells); keep(); } st.sel = i; redraw(); };
        its.append(b);
      });
      out.push(its); return out;
    }
    // 다른 모듈(친구 이사)이 빌려 쓰는 퍼즐 창. onDone(left)
    let pdlg = null;
    function packPuzzle({ seed, title, intro, onDone }) {
      const items = make(seed), st = { sel: null, msg: "" };
      if (!pdlg) { pdlg = el("dialog", "album packui"); pdlg.id = "packpuzzle"; document.body.append(pdlg); }
      const draw = () => {
        const parts = [el("h2", null, title || L("📦 짐 싸기", "📦 Packing"))]; if (intro) parts.push(el("p", null, intro));
        parts.push(...board(items, st, draw, () => {}));
        const left = items.filter(it => !it.at).length, rw = el("div", "row");
        const go = btn(left ? L(`이대로 끝내기 (남은 ${left}개)`, `Finish as is (${left} left)`) : L("상자 닫기", "Tape it up"), () => { pdlg.close(); onDone?.(items.filter(it => !it.at).length); }); go.dataset.done = "1"; rw.append(go); parts.push(rw);
        pdlg.replaceChildren(...parts); if (!pdlg.open) pdlg.showModal();
      };
      packPuzzle.last = items; draw(); return { items, dialog: pdlg };
    }
    function view(note) {
      if (!dialog) { dialog = el("dialog", "album packui"); dialog.id = "dormmove"; document.body.append(dialog); }
      const c = S.cur, parts = [el("h2", null, L("📦 기숙사 방 옮기기", "📦 Moving dorm rooms"))];
      if (note) parts.push(el("p", "say", note));
      if (!c) parts.push(el("p", null, S.n ? L(`지금 방: ${bname(byCode(S.room))}. 옮긴 횟수 ${S.n}, 한 수레로 끝낸 날 ${S.perfect}`, `Current room: ${bname(byCode(S.room))}. Moves ${S.n}, one-cart moves ${S.perfect}`) : L("가을 학기 첫 사흘에 호실이 바뀌어요.", "Rooms get reassigned in the first three days of fall term.")));
      else if (c.step === "pack") {
        const from = byCode(c.from);
        if (!ANY && !near(from, 40)) parts.push(el("p", null, L(`먼저 지금 방이 있는 ${bname(from)} 앞으로 가요.`, `First, go to your current dorm, ${bname(from)}.`)));
        else {
          parts.push(el("p", null, L("상자 하나에 짐을 빈틈없이 넣어 봐요. 물건을 고르고(한 번 더 누르면 돌리기) 상자 칸을 누르면 그 칸이 왼쪽 위가 돼요.", "Fit everything into one box. Pick an item (tap again to rotate), then tap a box cell for its top-left corner.")));
          parts.push(...board(c.items, ui, view, save));
          const left = c.items.filter(it => !it.at).length, r2 = el("div", "row");
          const go = btn(left ? L(`이대로 옮기기 (남은 ${left}개는 손으로)`, `Move as is (carry ${left} by hand)`) : L("상자 닫고 수레에 싣기", "Tape it up, onto the cart"), () => { const r = packDone(); if (r) view(r.left ? L("남은 짐은 품에 안고 한 번 더 왔다 갔다 해야겠다.", "The rest goes in your arms. That's an extra trip.") : L("빈틈없이 딱 맞았다! 테이프 쭉.", "A perfect fit! Tape, zip.")); });
          go.dataset.done = "1"; r2.append(go); parts.push(r2);
        }
      } else parts.push(el("p", null, L(`수레를 밀고 ${bname(byCode(c.to))} 앞까지 가요.`, `Push the cart to ${bname(byCode(c.to))}.`)));
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const open = () => view();
    let tick = 0;
    K.onFrame?.(dt => {
      tick += dt || 0; if (tick < 1) return; tick = 0;
      const c = S.cur;
      if (!c && !ANY && sem() % 2 === 1 && S.sem !== sem() && d() % 28 <= 2 && sem() > 0) offer();
      if (c && c.step === "move" && near(byCode(c.to), 30)) { const r = arrive(); if (r) K.toast?.(L(`📦 새 방 도착. 옆방 사람이 문을 열고 "새로 오셨어요? 쓰레기는 목요일에 내놔요" 하고 귤 하나를 준다.`, `📦 New room. The neighbor pokes out: "New here? Trash goes out Thursdays," and hands you a tangerine.`), true); }
      if (c && !ANY && d() > c.until) { S.cur = null; S.room = c.to; save(); K.toast?.(L("📦 기한이 지나 생활관에서 짐을 옮겨 줬다. 상자 하나가 찌그러져 왔다.", "📦 Deadline passed; housing moved your stuff. One box arrived crushed."), true); K.refreshGoals?.(); }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null;
      if (c.step === "pack") { const B = byCode(c.from); return { urgent: d() >= c.until, ic: "📦", color: "#c9a06a", t: L("방 옮기기: 짐 싸기", "Dorm move: pack"), m: bname(B), ...(B && !near(B, 40) ? { x: B.c[0], z: B.c[1], place: bname(B) } : { go: () => open() }) }; }
      const B = byCode(c.to); return { urgent: true, ic: "🛒", color: "#c9a06a", t: L("방 옮기기: 수레 밀기", "Dorm move: push the cart"), m: bname(B), ...(B ? { x: B.c[0], z: B.c[1], place: bname(B) } : {}) };
    });
    K.on("visit", ({ B } = {}) => {
      const c = S.cur; if (!c || c.step !== "pack" || B?.b?.n !== c.from) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#dormmove-card")?.remove();
      const box = el("div", "fact"); box.id = "dormmove-card";
      const b = btn(L("📦 짐 싸기 (방 옮기기)", "📦 Pack up (room move)"), () => { K.closeCard?.(); open(); }); box.append(b); rw.before(box);
    });
    K.packPuzzle = packPuzzle;
    K.dormMove = { offer, make, packPuzzle, place, rotate, take, packDone, arrive, open, fits, get state() { return S; } };
  });
})();
