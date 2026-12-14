/* campus-mathkids.js: ➗ 관평 전민 동네 지역아동센터 수학 놀이 봉사. 수요일 16~19시, 주마다 한 번.
   - 숫자 카드 넷으로 목표 수를 만든다. 카드 둘과 셈(+, -, x, ÷)을 고르면 두 카드가 셈한 결과 카드 하나로 바뀐다. 카드가 하나 남았을 때 목표면 성공.
   - 아이들 수업이라 빼기는 큰 수에서 작은 수만, 나누기는 나누어떨어질 때만. 한 판 다시 하기, 넘기기 있음.
   - 문제 셋. 더하기, 빼기만으로는 안 되고 곱하기나 나누기를 꼭 써야 하는 것만 낸다(깊이 우선 전수).
   - 셋 다 풀면 별 둘, 둘이면 별 하나. 친구(우정 1단계)와 오면 한 번 풀이의 첫 셈을 대신 해 준다(why mathKids, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 mathKids {stars, friend, first, solved}
   API: KRPG.mathKids = {open(), start(friend), calc(a, b, op), redo(), pass(), hint(), cur(), solve, make, state}
   저장 "kaist.mathkids.v1"  끄기 ?mathkids=0, 시험 ?mathkidsany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]mathkids=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.mathkids.v1", ANY = /[?&]mathkidsany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin", OPS = ["+", "-", "x", "÷"];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 셈 하나. 아이들 규칙에 안 맞으면 null
  function op(x, y, o) {
    if (o === "+") return x + y;
    if (o === "-") return x >= y ? x - y : null;
    if (o === "x") return x * y;
    if (o === "÷") return y && x % y === 0 ? x / y : null;
    return null;
  }
  // 풀이(셈 목록 [i, j, op], i, j는 그때 카드 자리). ops로 쓸 셈을 고를 수 있음. 없으면 null
  function solve(cards, T, ops = OPS) {
    if (cards.length === 1) return cards[0] === T ? [] : null;
    for (let i = 0; i < cards.length; i++) for (let j = 0; j < cards.length; j++) {
      if (i === j) continue;
      for (const o of ops) {
        if ((o === "+" || o === "x") && j < i) continue;
        const r = op(cards[i], cards[j], o); if (r == null) continue;
        const rest = cards.filter((_, k) => k !== i && k !== j); rest.push(r);
        const p = solve(rest, T, ops); if (p) return [[i, j, o], ...p];
      }
    }
    return null;
  }
  function make(seed) {
    let v = mix("mk" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (let k = 0; k < 3; k++) {
      for (let t = 0; t < 400; t++) {
        const cards = Array.from({ length: 4 }, () => 1 + R(9)), T = 10 + R(21);
        if (out.some(p => p.T === T)) continue;
        if (!solve(cards, T) || solve(cards, T, ["+", "-"])) continue;
        out.push({ cards, T }); break;
      }
    }
    return out.length === 3 ? out : null;
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 17, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 16 && h() < 19);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.cards = c.ps[c.i].cards.slice(); c.steps = []; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, solved: 0, friend, hinted: false }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function next(c, ok) {
      if (ok) c.solved++; c.i++;
      if (c.i < 3) { fresh(c); save(); return { ok, next: c.i }; }
      const stars = c.solved === 3 ? 2 : c.solved === 2 ? 1 : 0;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "mathKids");
      K.rpg?.addXP?.(25 + stars * 12, L("수학 놀이 봉사", "Math play volunteering"));
      K.emit("mathKids", { stars, friend: c.friend, first: S.n === 1, solved: c.solved });
      return { ok, end: { stars, solved: c.solved } };
    }
    function calc(a, b, o) {
      const c = S.cur; a = +a; b = +b; if (!c || a === b || c.cards[a] == null || c.cards[b] == null || !OPS.includes(o)) return null;
      const r = op(c.cards[a], c.cards[b], o); if (r == null) return { bad: true };
      c.steps.push(`${c.cards[a]} ${o} ${c.cards[b]} = ${r}`);
      c.cards = c.cards.filter((_, k) => k !== a && k !== b); c.cards.push(r); save();
      if (c.cards.length > 1) return { r };
      return { r, ...next(c, r === c.ps[c.i].T) };
    }
    function redo() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function pass() { const c = S.cur; if (!c) return null; return next(c, false); }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted) return null;
      const p = solve(c.cards, c.ps[c.i].T); if (!p || !p.length) return null;
      c.hinted = true; const [a, b, o] = p[0]; return { a: c.cards[a], b: c.cards[b], o, z: calc(a, b, o) };
    }

    let dialog = null, note = null, mate = null, sel = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "mathkids"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("➗ 아동센터 수학 놀이", "➗ Kids' math play")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const after = z => !z ? null : z.bad ? L("아이들 규칙엔 안 맞아요. 빼기는 큰 수에서, 나누기는 나누어떨어질 때만.", "Not allowed in kids' rules. Subtract from the bigger number, divide only when it divides evenly.") : z.end ? L(`문제 ${z.end.solved}/3개를 풀었어요. 아이들이 하이파이브를 하자고 손을 든다. 별 ${z.end.stars}개, 봉사 2시간.`, `Solved ${z.end.solved}/3. The kids raise their hands for high fives. ${z.end.stars} stars, 2 volunteer hours.`) : z.next != null ? (z.ok ? L("딱 맞았어요! 아이들이 박수를 친다. 다음 문제.", "Exactly! The kids clap. Next one.") : L("이번 건 넘어가요. 다음 문제.", "Let's skip this one. Next.")) : null;
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        sel = sel.filter(k => c.cards[k] != null);
        parts.push(el("p", "letter", L(`문제 ${c.i + 1}/3. 카드로 목표 수 ${c.ps[c.i].T} 만들기. 카드 둘을 누르고 셈을 고르세요. 푼 문제 ${c.solved}.`, `Problem ${c.i + 1}/3. Make ${c.ps[c.i].T} with the cards. Tap two cards, then pick an operation. Solved: ${c.solved}.`)));
        const tgt = el("p", null, `🎯 ${c.ps[c.i].T}`); tgt.style.cssText = "font-size:30px;font-weight:800;text-align:center;margin:4px 0;color:#fbbf24"; parts.push(tgt);
        const row = el("div"); row.style.cssText = "display:flex;gap:8px;justify-content:center;margin:6px 0";
        c.cards.forEach((x, k) => {
          const b = btn(String(x), () => { if (sel.includes(k)) sel = sel.filter(y => y !== k); else if (sel.length < 2) sel.push(k); open(); }); b.dataset.card = k;
          b.style.cssText += `;width:62px;height:76px;font-size:28px;font-weight:800;border-radius:10px;color:#1e293b;background:${sel[0] === k ? "#fde047" : sel[1] === k ? "#fdba74" : "#f8fafc"}`;
          row.append(b);
        });
        parts.push(row);
        const ops = el("div", "row"); ops.style.justifyContent = "center";
        OPS.forEach(o => { const b = btn(o, () => { if (sel.length === 2) { const z = calc(sel[0], sel[1], o); sel = []; note = after(z); } open(); }); b.dataset.op = o; b.style.cssText += ";font-size:22px;width:54px"; if (sel.length !== 2) b.disabled = true; ops.append(b); });
        parts.push(ops);
        if (c.steps.length) parts.push(el("p", "sub", c.steps.join("  →  ")));
        const r2 = el("div", "row");
        const rb = btn(L("🔄 다시 하기", "🔄 Redo"), () => { redo(); sel = []; open(); }); rb.dataset.go = "redo"; r2.append(rb);
        const pb = btn(L("⏭️ 넘기기", "⏭️ Skip"), () => { note = after(pass()); sel = []; open(); }); pb.dataset.go = "pass"; r2.append(pb);
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); sel = []; if (z) note = after(z.z) || L(`${jo(nm(c.friend), "이", "가")} ${z.a} ${z.o} ${z.b}부터 해 보자고 했어요. "더하기만으론 안 돼."`, `${nm(c.friend)} suggests starting with ${z.a} ${z.o} ${z.b}. "Adding alone won't get there."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 16~19시, 관평동 지역아동센터에서 수학 놀이를 같이 할 봉사자를 찾아요.", "Wednesdays 16:00-19:00, the Gwanpyeong community kids' center needs a volunteer for math play."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 수학 놀이는 끝났어요. 아이들이 카드를 정리하고 있다.", "This week's math play is over. The kids are putting away the cards."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("수학 놀이는 16~19시예요.", "Math play runs 16:00-19:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("관평 전민 동네로 가야 해요. 버스를 타 보세요.", "Head to Gwanpyeong-Jeonmin. Try the bus."))); return frame(parts); }
      parts.push(el("p", null, L("센터 선생님: \"카드 넷으로 목표 수 만들기예요. 아이들은 다 더해 보고 안 되면 포기해요. 곱하기, 나누기를 어디에 써야 하는지 보여 주세요.\"", "Center teacher: \"Make the target with four cards. The kids add everything, and when that fails they give up. Show them where multiplying and dividing come in.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("➗ 수업 들어가기", "➗ Join the class"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "➗", color: "#fbbf24", t: L("수학 놀이 중", "Math play"), m: L(`문제 ${S.cur.i + 1}/3`, `Problem ${S.cur.i + 1}/3`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 19) return null;
      return { ic: "➗", color: "#fbbf24", t: L("아동센터 수학 놀이 봉사", "Kids' math play"), m: L("수 16~19시, 관평 전민", "Wed 16:00-19:00, Gwanpyeong-Jeonmin"), go: open, later: h() < 14 };
    });
    K.mathKids = { open, start, calc, redo, pass, hint, cur, solve, make, get state() { return S; } };
  });
})();
