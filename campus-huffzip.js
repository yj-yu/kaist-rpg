/* campus-huffzip.js: 🗜️ 새늘동(E3-4) 코딩 동아리 압축 챌린지. 목요일 19~22시, 건물 카드에서 주마다 한 번.
   - 짧은 문장의 글자 빈도가 주어진다. 묶음 둘을 골라 하나로 합치기를 되풀이해 나무 하나를 만든다. 합칠 때마다 두 묶음 빈도 합만큼 비트가 든다.
   - 다 합친 뒤 총 비트(= 글자마다 빈도 x 깊이)가 가장 적으면 문장마다 별 하나(문장 둘, 최대 둘). 같은 길이 부호(3비트씩)보다 얼마나 줄었는지 보여 준다.
   - 문장은 같은 길이 부호가 손해이고, 큰 것끼리 먼저 묶으면 손해가 나는 빈도만 낸다.
   - 한 번 되돌리기와 처음부터 있음. 친구(우정 1단계)와 오면 한 번, 지금 묶을 둘을 골라 준다(why huffZip, 우정 +2, 별 둘 +3). 상금 별마다 5000.
   이벤트 huffZip {stars, friend, first, prize}
   API: KRPG.huffZip = {open(), start(friend), merge(a, b), undo(), reset(), hint(), cur(), opt, costOf, make, state}
   저장 "kaist.huffzip.v1"  끄기 ?huffzip=0, 시험 ?huffzipany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]huffzip=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.huffzip.v1", ANY = /[?&]huffzipany=1\b/.test(location.search), CODE = "E3-4";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 가장 적은 총 비트(작은 둘부터 합치기)
  function opt(fs) { const a = fs.slice(); let t = 0; while (a.length > 1) { a.sort((x, y) => x - y); const s = a.shift() + a.shift(); t += s; a.push(s); } return t; }
  // 큰 둘부터 합치는 길
  function big(fs) { const a = fs.slice(); let t = 0; while (a.length > 1) { a.sort((x, y) => y - x); const s = a.shift() + a.shift(); t += s; a.push(s); } return t; }
  const flat = fs => fs.reduce((x, y) => x + y, 0) * Math.ceil(Math.log2(fs.length));
  const costOf = groups => groups.reduce((t, g) => t + g.cost, 0);
  const SYMS = ["ㄱ", "ㅏ", "ㅣ", "ㄴ", "ㅡ", "ㅇ", "ㄹ", "ㅗ"];
  function make(seed) {
    let v = mix("hz" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (let k = 0; k < 2; k++) {
      for (let t = 0; t < 300; t++) {
        const n = 6 + k + R(2), fs = Array.from({ length: n }, () => 1 + R(k ? 14 : 10));
        const o = opt(fs); if (big(fs) - o < 4 || flat(fs) - o < 4) continue;
        if (out.some(p => p.fs.join() === fs.join())) continue;
        out.push({ fs, best: o, flat: flat(fs) }); break;
      }
    }
    return out.length === 2 ? out : null;
  }
  let S = { week: null, n: 0, stars: 0, prize: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 20, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 19 && h() < 22);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    // 묶음 {w 빈도, s 글자들, cost 이 묶음 안에서 든 비트}
    const fresh = c => { c.g = c.ps[c.i].fs.map((w, j) => ({ w, s: SYMS[j], cost: 0 })); c.hist = []; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: false }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function merge(a, b) {
      const c = S.cur; a = +a; b = +b; if (!c || a === b || !c.g[a] || !c.g[b]) return null;
      c.hist.push(c.g.map(x => ({ ...x })));
      const A = c.g[a], B = c.g[b], m = { w: A.w + B.w, s: A.s + B.s, cost: A.cost + B.cost + A.w + B.w };
      c.g = c.g.filter((_, j) => j !== a && j !== b); c.g.push(m); save();
      if (c.g.length > 1) return { left: c.g.length };
      const P = c.ps[c.i], st = m.cost <= P.best ? 1 : 0, res = { done: true, bits: m.cost, best: P.best, flat: P.flat, star: st };
      c.stars += st; c.i++;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, prize = 5000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.prize += prize; S.last = { day: d(), stars, friend: c.friend }; save();
      if (prize) K.wallet?.earn?.(prize, L("동아리 압축 챌린지 상금", "Club compression prize"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "huffZip");
      K.rpg?.addXP?.(25 + stars * 12, L("압축 챌린지", "Compression challenge"));
      K.emit("huffZip", { stars, friend: c.friend, first: S.n === 1, prize });
      return { ...res, end: { stars, prize } };
    }
    function undo() { const c = S.cur; if (!c || !c.hist.length) return false; c.g = c.hist.pop(); save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted || c.g.length < 2) return null;
      const ord = c.g.map((x, j) => [x.w, j]).sort((x, y) => x[0] - y[0]);
      c.hinted = true; return { a: ord[0][1], b: ord[1][1], z: merge(ord[0][1], ord[1][1]) };
    }

    let dialog = null, note = null, mate = null, sel = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "huffzip"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🗜️ 동아리 압축 챌린지", "🗜️ Club compression challenge")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => { const a = L(`${z.bits}비트(가장 적게 ${z.best}, 같은 길이 부호면 ${z.flat}).`, `${z.bits} bits (fewest ${z.best}, fixed-length ${z.flat}).`); return z.end ? a + L(` 회장이 화이트보드에 이름을 적는다. 별 ${z.end.stars}개${z.end.prize ? `, 상금 ${z.end.prize.toLocaleString()}원` : ""}.`, ` The club president writes your name on the whiteboard. ${z.end.stars} stars${z.end.prize ? `, ${z.end.prize.toLocaleString()} won prize` : ""}.`) : a + L(" 다음 문장.", " Next sentence."); };
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        if (sel != null && !c.g[sel]) sel = null;
        parts.push(el("p", "letter", L(`문장 ${c.i + 1}/2. 묶음 둘을 차례로 눌러 합치세요. 합칠 때마다 두 빈도 합만큼 비트가 들어요. 지금까지 ${costOf(c.g)}비트.`, `Sentence ${c.i + 1}/2. Tap two groups to merge them. Each merge costs the sum of their counts in bits. So far: ${costOf(c.g)} bits.`)));
        const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:8px 0";
        c.g.forEach((x, j) => {
          const b = btn(`${x.s}  ${x.w}`, () => { if (sel == null) sel = j; else if (sel === j) sel = null; else { const z = merge(sel, j); sel = null; if (z?.done) note = doneMsg(z); } open(); });
          b.dataset.g = j; b.style.cssText += `;min-width:64px;font-size:17px;white-space:nowrap;background:${sel === j ? "#7c3aed" : x.s.length > 1 ? "#1e3a8a" : "#334155"};border:2px solid ${sel === j ? "#c4b5fd" : "transparent"}`;
          box.append(b);
        });
        parts.push(box);
        const r2 = el("div", "row");
        const ub = btn(L("↩️ 한 번 되돌리기", "↩️ Undo"), () => { undo(); sel = null; open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Start over"), () => { reset(); sel = null; open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); sel = null; if (z) note = z.z?.done ? doneMsg(z.z) : L(`${jo(nm(c.friend), "이", "가")} 두 묶음을 합쳤어요. "드문 것일수록 깊이 묻어도 돼."`, `${nm(c.friend)} merges two groups. "The rarer it is, the deeper you can bury it."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 상금 ${S.prize.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.prize.toLocaleString()} won in prizes`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 19~22시, 새늘동 코딩 동아리 방에서 압축 챌린지가 열려요.", "Thursdays 19:00-22:00, the coding club in E3-4 runs a compression challenge."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 챌린지는 끝났어요. 화이트보드에 이름이 남아 있다.", "This week's challenge is over. The names are still on the whiteboard."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("챌린지는 19~22시예요.", "The challenge runs 19:00-22:00."))); return frame(parts); }
      parts.push(el("p", null, L("동아리 회장: \"글자마다 3비트씩 쓰면 편하긴 한데 아깝지. 자주 나오는 글자는 짧게, 드문 글자는 길게. 묶음 둘씩 합쳐서 나무 하나를 만들어 봐. 큰 것끼리 먼저 묶으면 손해야.\"", "Club president: \"Three bits per letter is easy but wasteful. Common letters short, rare ones long. Merge groups two at a time into one tree. Merging the big ones first costs you.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🗜️ 도전하기", "🗜️ Take the challenge"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#huffzip-card")?.remove();
      const box = el("div", "fact"); box.id = "huffzip-card";
      const b = btn(L("🗜️ 코딩 동아리 압축 챌린지", "🗜️ Coding club challenge"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🗜️", color: "#c4b5fd", t: L("압축 나무 만드는 중", "Building the code tree"), m: L(`문장 ${S.cur.i + 1}/2`, `Sentence ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 22) return null;
      return { ic: "🗜️", color: "#c4b5fd", t: L("동아리 압축 챌린지", "Compression challenge"), m: L("목 19~22시, 새늘동(E3-4)", "Thu 19:00-22:00, E3-4"), go: open, later: h() < 17 };
    });
    K.huffZip = { open, start, merge, undo, reset, hint, cur, opt, costOf, make, get state() { return S; } };
  });
})();
