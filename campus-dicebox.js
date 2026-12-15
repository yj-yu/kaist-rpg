/* campus-dicebox.js: ⚅ 중구 남쪽 경로당 숫자판 닫기 놀이 진행 봉사. 금요일 14~17시, 주마다 한 번, 중구 남쪽 동네 300m 안.
   - 어르신들이 미리 굴려 적어 둔 주사위 두 개 합(2~12)이 차례로 있다. 합마다 열린 숫자판 몇 개를 골라 합이 같게 닫고, 끝까지 다 닫으면 성공(Shut the Box, 정해진 굴림).
   - 판 둘(숫자 1~9, 1~10). 숫자를 합 2~12 묶음으로 나눠 섞은 굴림이고, 숫자를 가장 적게 닫는 쪽(같으면 큰 숫자)만 고르는 쉬운 길로는 못 닫는 판만.
   - 숫자를 눌러 고르고 닫기. 지금 합을 열린 숫자로 못 만들면 막힘: 틀림 하나, 판은 처음으로. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 끝까지 닫을 수 있는 고르기로 지금 합을 닫아 준다(막힌 길이면 처음으로 돌린 뒤). 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 diceBox {stars, friend, first}
   API: KRPG.diceBox = {open(), start(friend), tap(v), shut(), reset(), hint(), cur(), ways, solve, greedy, make, state}
   저장 "kaist.dicebox.v1"  끄기 ?dicebox=0, 시험 ?diceboxany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dicebox=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.dicebox.v1", ANY = /[?&]diceboxany=1\b/.test(location.search), PLACE = "junggu-south";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 숫자판 1~n, 주사위 두 개 합(2~12)이 차례로 정해져 있다. 합마다 열린 숫자 몇 개를 골라 합이 같게 닫는다. 끝까지 다 닫아야 함(Shut the Box, 정해진 굴림)
  const bits = m => { const r = []; for (let i = 0; m >> i; i++) if ((m >> i) & 1) r.push(i + 1); return r; };
  // 열린 숫자(비트)로 합 r을 만드는 모든 고르기
  function ways(open, r) { const out = []; for (let s = open; s; s = (s - 1) & open) { let t = 0; for (let i = 0; s >> i; i++) if ((s >> i) & 1) t += i + 1; if (t === r) out.push(s); } return out; }
  // 끝까지 다 닫는 다음 고르기(없으면 null). 실패한 (열림, 차례)를 기억
  function solve(open, rolls, k) {
    const bad = new Set();
    const rec = (o, j) => { if (j === rolls.length) return o === 0; const key = o * 32 + j; if (bad.has(key)) return false; for (const s of ways(o, rolls[j])) if (rec(o & ~s, j + 1)) return true; bad.add(key); return false; };
    for (const s of ways(open, rolls[k])) if (rec(open & ~s, k + 1)) return s;
    return null;
  }
  // 쉬운 길: 숫자 수가 가장 적은 고르기, 같으면 큰 숫자가 든 쪽. 끝까지 닫으면 true
  function greedy(n, rolls) {
    let o = (1 << n) - 1;
    for (const r of rolls) {
      const ws = ways(o, r); if (!ws.length) return false;
      ws.sort((a, b) => bits(a).length - bits(b).length || Math.max(...bits(b)) - Math.max(...bits(a)));
      o &= ~ws[0];
    }
    return o === 0;
  }
  // 판 둘(1~9, 1~10). 숫자를 합 2~12 묶음으로 나눠 섞은 굴림. 쉬운 길로는 못 닫는 판만
  function make(seed) {
    let x = mix("dicebox" + seed) || 1; const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    const out = [];
    for (const n of [9, 10]) {
      let P = null;
      for (let t = 0; t < 3000 && !P; t++) {
        const left = [...Array(n).keys()].map(i => i + 1); for (let i = left.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [left[i], left[j]] = [left[j], left[i]]; }
        const rolls = []; let cur = 0, ok = true;
        for (const v of left) { if (cur + v > 12) { if (cur < 2) { ok = false; break; } rolls.push(cur); cur = 0; } cur += v; if (cur >= 2 && rnd() < 0.45) { rolls.push(cur); cur = 0; } }
        if (!ok) continue; if (cur) { if (cur < 2) continue; rolls.push(cur); }
        if (rolls.length < (n === 9 ? 6 : 7)) continue;
        if (greedy(n, rolls)) continue;
        P = { n, rolls };
      }
      if (!P) return null; out.push(P);
    }
    return out;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const full = P => (1 << P.n) - 1;
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, open: full(ps[0]), k: 0, sel: 0, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(v) { const c = S.cur; v = +v; if (!c) return null; const P = c.ps[c.i]; if (!(v >= 1 && v <= P.n) || !((c.open >> (v - 1)) & 1)) return null; c.sel ^= 1 << (v - 1); save(); return !!((c.sel >> (v - 1)) & 1); }
    function finish(c) {
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.open = full(c.ps[c.i]); c.k = 0; c.sel = 0; save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "diceBox");
      K.rpg?.addXP?.(25 + stars * 12, L("경로당 숫자판 놀이 봉사", "Senior center number box volunteering"));
      K.emit("diceBox", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    // 고른 숫자 합이 지금 굴림과 같으면 닫고 다음 굴림. 다음 굴림을 못 만들면 막힘
    function shut() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], r = P.rolls[c.k];
      if (!c.sel) return { blank: true };
      const sum = bits(c.sel).reduce((a, b) => a + b, 0);
      if (sum !== r) return { off: true, sum, r };
      c.open &= ~c.sel; c.sel = 0; c.k++; save();
      if (c.k === P.rolls.length) return c.open ? { left: true } : finish(c);
      if (!ways(c.open, P.rolls[c.k]).length) { c.miss++; const left = bits(c.open), roll = P.rolls[c.k]; c.open = full(P); c.k = 0; save(); return { stuck: true, roll, left, miss: c.miss }; }
      return { shut: true };
    }
    function reset() { const c = S.cur; if (!c) return false; c.open = full(c.ps[c.i]); c.k = 0; c.sel = 0; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let s = solve(c.open, P.rolls, c.k), back = false;
      if (s == null) { c.open = full(P); c.k = 0; back = true; s = solve(c.open, P.rolls, 0); }
      if (s == null) return null;
      c.hinted = c.i; c.sel = s; const z = shut(); return { back, pick: bits(s), ...z };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "dicebox"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("⚅ 경로당 숫자판 닫기", "⚅ Senior center number box")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], W = 340, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg"), Hh = 170;
      sv.setAttribute("viewBox", `0 0 ${W} ${Hh}`); sv.setAttribute("width", W); sv.setAttribute("height", Hh); sv.style.cssText = "display:block;margin:6px auto;background:#14532d;border-radius:12px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      // 굴림 기록표
      const rw = (W - 20) / P.rolls.length;
      P.rolls.forEach((r, j) => { const x = 10 + j * rw, now = j === c.k; add("rect", { x: x + 2, y: 10, width: rw - 4, height: 36, rx: 6, fill: j < c.k ? "#365314" : now ? "#fde047" : "#f8fafc", stroke: now ? "#ca8a04" : "#14532d", "stroke-width": 2 }); add("text", { x: x + rw / 2, y: 35, "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: j < c.k ? "#a3e635" : "#1c1917" }).textContent = r; });
      // 숫자판
      const tw = (W - 20) / P.n;
      for (let v = 1; v <= P.n; v++) {
        const x = 10 + (v - 1) * tw, op = (c.open >> (v - 1)) & 1, on = (c.sel >> (v - 1)) & 1, g = add("g", { "data-tile": v, style: op ? "cursor:pointer" : "" });
        g.addEventListener("click", () => { tap(v); open(); });
        add("rect", { x: x + 2, y: op ? 70 : 120, width: tw - 4, height: op ? 80 : 30, rx: 5, fill: !op ? "#713f12" : on ? "#fb923c" : "#fef3c7", stroke: "#78350f", "stroke-width": 2 }, g);
        add("text", { x: x + tw / 2, y: op ? 118 : 141, "text-anchor": "middle", "font-size": op ? 22 : 13, "font-weight": 700, fill: op ? "#422006" : "#fde68a", "pointer-events": "none" }, g).textContent = v;
      }
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 숫자판까지 탁 닫히자 어르신들이 박수를 친다. 회장님: "기록표 보고 순서까지 짜다니, 우리보다 낫네!" 별 ${z.end.stars}개, 봉사 2시간.`, `The last number flips shut and the elders applaud. Chair: "Planning ahead from the score sheet, you beat us all!" ${z.end.stars} stars, 2 volunteer hours.`) : L("다 닫았다. 다음 기록표로.", "All shut. On to the next score sheet.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], sum = bits(c.sel).reduce((a, b) => a + b, 0);
        parts.push(el("p", "letter", L(`판 ${c.i + 1}/2. 위 기록표의 노란 칸이 지금 주사위 합(${P.rolls[c.k]})이에요. 열린 숫자를 골라 합을 맞추고 닫아요. 기록표가 끝날 때 숫자가 다 닫혀야 해요. 지금 합을 못 만들면 처음부터(틀림). 고른 합 ${sum}, 틀림 ${c.miss}번.`, `Box ${c.i + 1}/2. The yellow cell on the score sheet is the current dice total (${P.rolls[c.k]}). Pick open numbers that add up to it and shut them. Every number must be shut by the end of the sheet. If you can't make the current total, it starts over (a mistake). Picked: ${sum}. Mistakes: ${c.miss}.`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const sb = btn(L("✅ 숫자판 덮기", "✅ Flip them down"), () => { const z = shut(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("숫자를 먼저 골라요.", "Pick some numbers first."); else if (z?.off) note = L(`고른 합(${z.sum})이 주사위 합(${z.r})과 달라요.`, `Your pick adds to ${z.sum}, not ${z.r}.`); else if (z?.stuck) note = L(`남은 숫자(${z.left.join(", ")})로는 다음 합을 못 만든다. 처음부터. 회장님: "작은 숫자는 아껴 둬요. 나중에 맞출 때 요긴해."`, `The numbers left (${z.left.join(", ")}) can't make the next total. Starting over. Chair: "Save the small numbers. They come in handy later."`); open(); }); sb.dataset.go = "shut"; r2.append(sb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = (z.done ? doneMsg(z) + " " : "") + L(`${nm(c.friend)}: ${z.back ? "이건 막힐 길이라 처음으로 돌리고, " : ""}이번 합은 내가 닫았어(${z.pick.join(", ")}). "뒤에 큰 합이 남았으면 큰 숫자는 그때까지 아껴."`, `${nm(c.friend)}: ${z.back ? "That path was doomed, so I reset it and " : "I "}shut this total (${z.pick.join(", ")}). "If big totals are coming, keep the big numbers for them."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 14~17시, 중구 남쪽 경로당에서 숫자판 닫기 놀이를 진행할 봉사자를 찾아요.", "Fridays 14:00-17:00, a senior center in south Jung-gu needs a volunteer to run the number box game."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 놀이는 끝났어요. 어르신들이 다음 주 기록표를 미리 굴리고 있다.", "This week's game is over. The elders are already rolling next week's sheet."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("경로당 놀이는 14~17시예요.", "The game runs 14:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("중구 남쪽 경로당 쪽으로 가요.", "Head to the senior center in south Jung-gu."))); return frame(parts); }
      parts.push(el("p", null, L("경로당 회장님: \"주사위는 우리가 미리 굴려서 적어 놨어. 합마다 숫자판을 닫아서 끝에 하나도 안 남기는 게 놀이야. 시범 좀 보여 줘.\"", "Senior center chair: \"We rolled the dice ahead and wrote down the totals. For each one you shut numbers that add up to it, and the goal is to leave none open. Show us how it's done.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("⚅ 기록표 받기", "⚅ Take the score sheet"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "⚅", color: "#15803d", t: L("숫자판 닫기 진행 중", "Running the number box"), m: L(`판 ${S.cur.i + 1}/2`, `Box ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "⚅", color: "#15803d", t: L("경로당 숫자판 놀이 봉사", "Senior center number box volunteering"), m: L("금 14~17시, 중구 남쪽 경로당", "Fri 14:00-17:00, south Jung-gu center"), go: open, later: h() < 12 };
    });
    K.diceBox = { open, start, tap, shut, reset, hint, cur, ways, solve, greedy, make, get state() { return S; } };
  });
})();
