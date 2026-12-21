/* campus-kayak.js: 🛶 갑천 카약. 6~9월 주말 10~17시, 도안(300m) 갑천 둔치 카약 체험장(체험료 10,000원)에서 물길을 따라 내려간다. 하루 한 번.
   - 물길은 다섯 줄, 서른 칸. 배는 저절로 한 칸씩 떠내려가고, 그 사이 ◀ ▶ 노 젓기로 한 줄 옮긴다(한 박자에 한 번).
     물살 표시(⇠ ⇢)가 있는 칸에선 배가 그쪽으로 한 줄 더 밀린다. 바위(🪨)에 닿으면 물을 뒤집어쓴다.
   - 물길은 그날 정해지고(course(seed) 순수), 늘 바위 없이 지나갈 길이 하나는 있다(안전한 줄은 칸마다 한 줄씩만 움직인다).
   - 친구(우정 1단계 이상)와 2인승을 타면 홀수 칸 물살을 친구 노가 잡아 준다. 우정 +3(한 번도 안 부딪치면) 또는 +2(why "kayak").
   이벤트 kayak {hits, mate, rows}
   API: KRPG.kayak = {open(), start(mate), steer(dir), tick(), course(seed), run(course, moves, mate), state}  저장 "kaist.kayak.v1"  끄기 ?kayak=0, 시험 ?kayakany=1 ?kayakspeed=ms(0이면 저절로 안 감) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]kayak=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.kayak.v1", ANY = /[?&]kayakany=1\b/.test(location.search), PLACE = "doan-gwanjeo", FEE = 10000, ROWS = 30, W = 5;
  const SPEED = +((location.search.match(/[?&]kayakspeed=(\d+)/) || [])[1] ?? 900);
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const clamp = x => Math.max(0, Math.min(W - 1, x));
  const stepPos = (pos, row, i, move, mate) => clamp(clamp(pos + move) + (mate && i % 2 ? 0 : row.push));
  // 물길(순수): 칸마다 {rocks:[줄], push:-1|0|1}. 안전한 줄 safe는 칸마다 한 줄씩만 움직이고, 그 줄엔 바위가 없다.
  function course(seed) {
    const rows = []; let safe = 2;
    for (let i = 0; i < ROWS; i++) {
      const r = mix(seed + ":" + i);
      const push = i > 3 && r % 7 < 2 ? (r % 2 ? 1 : -1) : 0;
      // 다음 안전한 줄은 이 칸에서 실제로 닿을 수 있는 줄 가운데서 고른다(물살 포함)
      if (i > 2) { const can = [...new Set([-1, 0, 1].map(m => stepPos(safe, { push }, i, m, false)))].filter(x => Math.abs(x - safe) <= 1); safe = can[(r >>> 3) % can.length]; }
      const rocks = [];
      if (i > 1) for (let x = 0; x < W; x++) if (x !== safe && mix(seed + ":" + i + ":" + x) % 100 < 28 + Math.min(20, i)) rocks.push(x);
      rows.push({ rocks, push, safe });
    }
    return rows;
  }
  // 한 칸 진행(순수): 노 젓기 move(-1,0,1) 뒤 물살, 친구가 있으면 홀수 칸 물살은 잡아 준다
  function run(rows, moves, mate) {
    let pos = 2, hits = 0;
    rows.forEach((row, i) => { pos = stepPos(pos, row, i, moves[i] || 0, mate); if (row.rocks.includes(pos)) hits++; });
    return { pos, hits };
  }
  let S = { day: -1, cur: null, n: 0, clean: 0, best: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, cur: null }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...S, cur: null })); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const season = () => { const m = K.clock?.calendar?.month; return m >= 6 && m <= 9; };
    const weekend = () => [0, 6].includes(K.clock?.calendar?.weekday);
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const openNow = () => ANY || (season() && weekend() && h() >= 10 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const nm = id => K.specials?.info?.(id)?.name || id;
    let timer = null;
    function start(mate) {
      if (S.cur || S.day === d() || !near() || !openNow()) return null;
      if (mate && !friends().includes(mate)) return null;
      if (K.wallet && !K.wallet.spend(FEE, L("갑천 카약 체험", "Gapcheon kayak"))) return { broke: true };
      S.day = d(); S.cur = { rows: course("kayak:" + d()), i: 0, pos: 2, hits: 0, move: 0, mate: mate || null, splash: false }; save();
      if (SPEED > 0) { clearInterval(timer); timer = setInterval(() => { if (!S.cur) { clearInterval(timer); timer = null; return; } tick(); }, SPEED); }
      return S.cur;
    }
    function steer(dir) { const c = S.cur; if (!c || ![-1, 0, 1].includes(dir)) return null; c.move = dir; return c; }
    function tick() {
      const c = S.cur; if (!c) return null;
      const row = c.rows[c.i]; c.pos = stepPos(c.pos, row, c.i, c.move, !!c.mate); c.move = 0;
      c.splash = row.rocks.includes(c.pos); if (c.splash) c.hits++;
      c.i++;
      if (c.i >= ROWS) return finish();
      draw(); return c;
    }
    function finish() {
      const c = S.cur; S.cur = null; clearInterval(timer); timer = null;
      S.n++; if (!c.hits) S.clean++; S.best = S.best == null ? c.hits : Math.min(S.best, c.hits);
      S.last = { day: d(), hits: c.hits, mate: c.mate }; save();
      if (c.mate) K.bonds?.add?.(c.mate, c.hits ? 2 : 3, "kayak");
      K.rpg?.addXP?.(30 + Math.max(0, 6 - c.hits) * 8, L("갑천 카약", "Gapcheon kayak"));
      K.life?.add?.("fun", 12); K.life?.add?.("energy", -10);
      K.emit("kayak", { hits: c.hits, mate: c.mate, rows: ROWS });
      endView(c); return { done: true, hits: c.hits, mate: c.mate };
    }

    let dialog = null, grid = null, info = null, mate = null;
    function shell() {
      if (!dialog) {
        dialog = el("dialog", "album"); dialog.id = "kayak"; document.body.append(dialog);
        dialog.addEventListener("keydown", e => { if (e.key === "ArrowLeft") steer(-1); if (e.key === "ArrowRight") steer(1); });
      }
      return dialog;
    }
    function frame(parts) {
      shell(); const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🛶 갑천 카약", "🛶 Gapcheon kayak")), ...parts); if (!dialog.open) dialog.showModal();
    }
    // 판은 한 번 만들고 칸 글자만 바꾼다(다시 만들면 누름이 사라진다)
    function board() {
      const parts = [];
      info = el("p", "sub"); parts.push(info);
      grid = el("div"); grid.style.cssText = "display:grid;grid-template-columns:repeat(5,1fr);gap:3px;font-size:22px;text-align:center;margin:6px 0";
      for (let k = 0; k < 6 * W; k++) { const c = el("div", null, ""); c.style.cssText = "background:#24506e;border-radius:6px;padding:4px 0;min-height:30px"; grid.append(c); }
      parts.push(grid);
      const row = el("div", "row");
      const lb = btn(L("◀ 왼쪽 노", "◀ Paddle left"), () => steer(-1)); lb.dataset.steer = "-1";
      const rb = btn(L("오른쪽 노 ▶", "Paddle right ▶"), () => steer(1)); rb.dataset.steer = "1";
      lb.style.flex = rb.style.flex = "1"; lb.style.padding = rb.style.padding = "14px 0"; row.append(lb, rb); parts.push(row);
      frame(parts); draw();
    }
    function draw() {
      const c = S.cur; if (!c || !grid) return;
      info.textContent = L(`${c.i}/${ROWS}칸, 부딪힘 ${c.hits}`, `${c.i}/${ROWS}, bumps ${c.hits}`) + (c.splash ? L("  💦 철퍼덕!", "  💦 Splash!") : "") + (c.mate ? L(`  (${jo(nm(c.mate), "과", "와")} 2인승)`, `  (tandem with ${nm(c.mate)})`) : "");
      const cells = grid.children;
      for (let r = 0; r < 6; r++) for (let x = 0; x < W; x++) {
        const i = c.i + r, row = c.rows[i], cell = cells[r * W + x];
        let t = "";
        if (!row) t = r === 0 ? "" : "🏁";
        else if (row.rocks.includes(x)) t = "🪨";
        else if (row.push && x === (row.push > 0 ? W - 1 : 0)) t = row.push > 0 ? "⇢" : "⇠";
        if (r === 0 && x === c.pos) t = c.splash ? "💦" : "🛶";
        cell.textContent = t;
        cell.style.background = r === 0 ? "#2f6b8f" : "#24506e";
      }
    }
    function endView(c) {
      const parts = [el("p", "say", !c.hits ? L("물 한 방울 안 튀기고 내려왔다! 체험장 강사님이 엄지를 들어 준다.", "Not a single splash the whole way down! The instructor gives you a thumbs-up.") : c.hits <= 2 ? L(`바위에 ${c.hits}번 부딪혔지만 무사히 도착. 바짓단만 젖었다.`, `Bumped rocks ${c.hits} time(s) but made it. Just wet cuffs.`) : L(`바위에 ${c.hits}번. 흠뻑 젖었다. 햇볕에 말리며 둔치에 누웠다.`, `${c.hits} bumps. Soaked through. You dry off lying on the riverbank.`))];
      if (c.mate) parts.push(el("p", "sub", L(`${jo(nm(c.mate), "이", "가")} 노를 물에 탁 치며 물을 튀겼다. 결국 둘 다 젖었다.`, `${nm(c.mate)} slaps the water with a paddle. Now you're both wet.`)));
      grid = null; frame(parts);
    }
    function open() {
      if (S.cur) return board();
      const parts = [];
      if (S.day === d()) { parts.push(el("p", null, S.last ? L(`오늘은 카약을 탔어요. 부딪힘 ${S.last.hits}.`, `You kayaked today. Bumps: ${S.last.hits}.`) : "")); return frame(parts); }
      if (!near() || !openNow()) { parts.push(el("p", null, L("6~9월 주말 10~17시, 도안 갑천 둔치 카약 체험장에서 물길을 따라 내려가요(10,000원). 바위를 피해 노를 저어요.", "June to September, weekends 10:00-17:00: paddle down the Gapcheon from the Doan riverbank kayak rental (₩10,000). Steer around the rocks."))); return frame(parts); }
      parts.push(el("p", null, L("구명조끼를 입고 노를 받았다. 물살 표시(⇠ ⇢)가 있는 칸에선 배가 밀려요.", "Life vest on, paddle in hand. Rows marked ⇠ ⇢ push the boat sideways.")));
      const fs = friends();
      if (fs.length) { parts.push(el("p", null, L("2인승 같이 탈 친구:", "Tandem partner:"))); const row = el("div", "row"); for (const id of fs.slice(0, 6)) { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; row.append(b); } parts.push(row); }
      const go = btn(L("🛶 출발 (10,000원)", "🛶 Launch (₩10,000)"), () => { const r = start(mate); mate = null; if (r?.broke) return frame([el("p", null, L("지갑이 모자라요.", "Not enough money."))]); open(); });
      go.dataset.start = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🛶", color: "#4fb0c6", t: L("카약 타는 중", "Kayaking"), m: L("노 젓기 창 열기", "Open the paddling view"), go: open, urgent: true };
      if (ANY || !openNow() || S.day === d()) return null;
      return { ic: "🛶", color: "#4fb0c6", t: L("갑천 카약", "Gapcheon kayak"), m: L("도안 갑천 둔치, 17시까지", "Doan riverbank, until 17:00"), place: PLACE, later: true };
    });
    K.kayak = { open, start, steer, tick, course, run, season, get state() { return S; } };
  });
})();
