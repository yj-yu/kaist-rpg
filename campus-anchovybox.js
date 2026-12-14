/* campus-anchovybox.js: 🦐 대전역 중앙시장 건어물 가게 저울 알바. 대전역, 중앙시장 동네(station-market) 정류장 300m 안, 금요일 9~12시, 주마다 한 번.
   - 전자저울이 고장 나서 양팔 저울만 남았다. 멸치 상자 가운데 무게가 다른 하나를 정해진 횟수 안에 찾는다.
   - 판 셋: 상자 9개 중 가벼운 하나(두 번), 상자 24개 중 가벼운 하나(세 번), 상자 12개 중 무겁거나 가벼운 하나(세 번, 어느 쪽인지도 맞혀야).
   - 저울은 심술궂다: 지금까지 결과와 맞는 후보가 가장 많이 남는 쪽으로 기운다(adversary). 그래서 운이 아니라 제대로 나눠 달아야 한 상자로 좁혀진다.
     양쪽 상자 수가 다르면 많은 쪽이 당연히 내려가니 알 수 있는 게 없다.
   - 상자를 누르면 왼쪽, 오른쪽, 빼기 차례로 바뀐다. 마지막에 상자(셋째 판은 무거운지 가벼운지도)를 고른다. 후보가 하나만 남았을 때 그 상자를 골라야 정답.
   - 친구(우정 1단계)와 오면 판마다 한 번 더 달 수 있다(그 판은 별 없음, why anchovybox). 일당 15000 + 맞힌 판마다 2000원.
   - weigh(cands, L, R, seed) 순수: 결과와 남는 후보.
   이벤트 anchovyBox {solved, stars, friend, first}
   API: KRPG.anchovyBox = {open(), start(friend), put(i), weigh(), answer(i, d), cur(), weighPure, LV, state}  저장 "kaist.anchovybox.v1"  끄기 ?anchovybox=0, 시험 ?anchovyboxany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]anchovybox=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.anchovybox.v1", ANY = /[?&]anchovyboxany=1\b/.test(location.search), PLACE = "station-market";
  const LV = [[9, 2, false], [24, 3, false], [12, 3, true]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // cands: [[상자, -1 가벼움 / 1 무거움]], L, R: 상자 번호 목록. 결과 "<"(왼쪽이 가벼움), "=", ">"
  function weighPure(cands, Lp, Rp, seed) {
    if (Lp.length !== Rp.length) return { out: Lp.length > Rp.length ? ">" : "<", left: cands, info: false };
    const g = { "<": [], "=": [], ">": [] };
    for (const [i, d] of cands) { const v = (Lp.includes(i) ? d : 0) - (Rp.includes(i) ? d : 0); g[v > 0 ? ">" : v < 0 ? "<" : "="].push([i, d]); }
    const order = ["<", "=", ">"].sort((a, b) => (g[b].length - g[a].length) || ((mix(seed + a) % 7) - (mix(seed + b) % 7)));
    return { out: order[0], left: g[order[0]], info: true };
  }
  let S = { week: null, n: 0, solved: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("대전역, 중앙시장", "Daejeon Station market");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const round = c => { const [n, , both] = LV[c.r]; c.cands = []; for (let i = 0; i < n; i++) { c.cands.push([i, -1]); if (both) c.cands.push([i, 1]); } c.side = Array(n).fill(0); c.log = []; c.used = 0; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { seed: wk(), r: 0, solved: 0, stars: 0, friend }; round(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const limit = c => LV[c.r][1] + (c.friend ? 1 : 0);
    function put(i) { const c = S.cur; if (!c || !(i >= 0 && i < c.side.length)) return null; c.side[i] = (c.side[i] + 1) % 3; save(); return c.side[i]; }
    function weigh() {
      const c = S.cur; if (!c || c.used >= limit(c)) return null;
      const Lp = [], Rp = []; c.side.forEach((s, i) => { if (s === 1) Lp.push(i); else if (s === 2) Rp.push(i); });
      if (!Lp.length && !Rp.length) return null;
      const z = weighPure(c.cands, Lp, Rp, c.seed + ":" + c.r + ":" + c.used);
      c.cands = z.left; c.used++; c.log.push([Lp.length, Rp.length, z.out, z.info]); save();
      return { out: z.out, info: z.info, used: c.used };
    }
    function answer(i, dir) {
      const c = S.cur; if (!c || !(i >= 0 && i < c.side.length)) return null;
      const both = LV[c.r][2], dd = both ? dir : -1;
      const ok = c.cands.length === 1 && c.cands[0][0] === i && c.cands[0][1] === dd;
      const star = ok && c.used <= LV[c.r][1];
      if (ok) c.solved++; if (star) c.stars++;
      const truth = c.cands.find(x => x[0] !== i || x[1] !== dd) || c.cands[0];
      const res = { ok, star, truth, left: c.cands.length };
      c.r++; K.clock?.advance?.(30);
      if (c.r >= LV.length) { res.end = finish(); return res; }
      round(c); save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.solved += c.solved; S.stars += c.stars;
      const pay = 15000 + 2000 * c.solved;
      S.last = { day: d(), solved: c.solved, stars: c.stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("중앙시장 건어물 가게 일당", "Central market dried-fish shop wage"));
      if (c.friend) K.bonds?.add?.(c.friend, c.solved === LV.length ? 3 : 2, "anchovybox");
      K.rpg?.addXP?.(30 + c.solved * 15 + c.stars * 5, L("건어물 가게 저울", "Market balance scale"));
      K.life?.add?.("fun", 1);
      K.emit("anchovyBox", { solved: c.solved, stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "anchovybox"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🦐 건어물 가게 양팔 저울", "🦐 The dried-fish shop's balance scale")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const outTxt = (o, info) => !info ? L("상자 수가 달라서 당연히 많은 쪽이 내려갔다(알 수 있는 것 없음)", "Different box counts, so the fuller pan sank (nothing learned)") : o === "=" ? L("수평", "Balanced") : o === "<" ? L("왼쪽이 올라감(왼쪽이 가벼움)", "Left rises (left is lighter)") : L("오른쪽이 올라감(오른쪽이 가벼움)", "Right rises (right is lighter)");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const [n, w, both] = LV[c.r];
        parts.push(el("p", "sub", L(`판 ${c.r + 1}/${LV.length}: 멸치 상자 ${n}개 중 ${both ? "무겁거나 가벼운" : "가벼운"} 하나. 저울 ${c.used}/${limit(c)}번. 상자를 누르면 왼쪽 → 오른쪽 → 빼기.`, `Round ${c.r + 1}/${LV.length}: one of ${n} anchovy boxes is ${both ? "heavier or lighter" : "lighter"}. Weighings ${c.used}/${limit(c)}. Tap a box: left, right, off.`)));
        c.log.forEach(([a, b, o, info], k) => parts.push(el("p", "letter", L(`${k + 1}번째: 왼쪽 ${a}개, 오른쪽 ${b}개 → ${outTxt(o, info)}`, `#${k + 1}: left ${a}, right ${b} → ${outTxt(o, info)}`))));
        const g = el("div"); g.style.cssText = "display:grid;grid-template-columns:repeat(6,1fr);gap:4px;max-width:330px;margin:6px 0";
        c.side.forEach((s, i) => { const b = btn(`${i + 1}${s === 1 ? "◀" : s === 2 ? "▶" : ""}`, () => { put(i); open(); }); b.dataset.box = i; b.style.cssText = `min-width:0;padding:6px 0;background:${s === 1 ? "#1d4ed8" : s === 2 ? "#b45309" : "#1e293b"};color:#eef2ff`; g.append(b); });
        parts.push(g);
        const L1 = c.side.filter(s => s === 1).length, R1 = c.side.filter(s => s === 2).length;
        parts.push(el("p", "sub", L(`왼쪽 ◀ ${L1}개, 오른쪽 ▶ ${R1}개`, `Left ◀ ${L1}, right ▶ ${R1}`)));
        const row = el("div", "row");
        const wb = btn(L("⚖️ 저울에 올려 보기", "⚖️ Weigh it"), () => { const z = weigh(); if (z) { c.side.fill(0); save(); } open(); }); wb.dataset.go = "weigh"; if (c.used >= limit(c)) wb.disabled = true; row.append(wb);
        parts.push(row);
        if (c.friend && !c.used && c.r === 0) parts.push(el("p", "letter", L(`${nm(c.friend)}: "셋으로 나눠 봐. 두 묶음은 저울에, 하나는 바닥에."`, `${nm(c.friend)}: "Split them in three. Two groups on the scale, one on the floor."`)));
        parts.push(el("p", "sub", L("이 상자다! (번호를 고르면 끝나요)", "This is the one! (picking ends the round)")));
        const ans = el("div"); ans.style.cssText = g.style.cssText;
        for (let i = 0; i < n; i++) {
          if (both) { [[-1, "↓"], [1, "↑"]].forEach(([dd, ar]) => { const b = btn(`${i + 1}${dd < 0 ? L("가", "L") : L("무", "H")}`, () => end(answer(i, dd))); b.dataset.ans = i; b.dataset.dir = dd; b.style.cssText = "min-width:0;padding:4px 0;font-size:12px;color:#eef2ff;background:#4c1d1d"; ans.append(b); }); }
          else { const b = btn(String(i + 1), () => end(answer(i, -1))); b.dataset.ans = i; b.dataset.dir = -1; b.style.cssText = "min-width:0;padding:4px 0;color:#eef2ff;background:#4c1d1d"; ans.append(b); }
        }
        if (both) ans.style.gridTemplateColumns = "repeat(8,1fr)";
        parts.push(ans);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`일한 날 ${S.n}번, 맞힌 판 ${S.solved}, 별 ${S.stars}개`, `${S.n} shifts, ${S.solved} rounds solved, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L(`금요일 9~12시, ${pname()} 중앙시장 건어물 가게에서 일손을 구해요.`, `Fridays 9:00-12:00, a dried-fish shop in the ${pname()} central market needs help.`))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 다녀왔어요. 손에서 멸치 냄새가 안 빠진다.", "You worked this week. Your hands still smell of anchovies."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("가게 일은 9~12시예요.", "Shop work runs 9:00-12:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 정류장 근처 중앙시장으로 가요. 버스나 지하철로 갈 수 있어요.`, `Head to the central market near the ${pname()} stop. A bus or the subway will get you there.`))); return frame(parts); }
      parts.push(el("p", null, L("건어물 가게 사장님: \"전자저울이 나갔어. 덜 담긴 상자 하나가 섞였는데, 이 옛날 저울로 찾아 줘. 저울 쓸 시간은 많지 않아.\"", "The shop owner: \"The digital scale died. One underfilled box got mixed in. Find it with this old balance, and we don't have time for many weighings.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🧤 고무장갑 끼기", "🧤 Put on rubber gloves"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    function end(z) {
      if (!z) return;
      note = z.ok ? (z.star ? L("사장님: \"맞아! 딱 그 상자야.\" 별 하나.", "The owner: \"That's the one!\" A star.") : L("사장님: \"맞아. 한 번 더 달긴 했지만.\"", "The owner: \"Right. Took one extra weighing, though.\"")) : L(`사장님: "아니야, ${z.truth[0] + 1}번이었어." ${z.left > 1 ? "아직 후보가 여럿 남아 있었다." : ""}`, `The owner: "No, it was box ${z.truth[0] + 1}." ${z.left > 1 ? "Several candidates were still possible." : ""}`);
      if (z.end) note += " " + L(`일당 ${z.end.pay.toLocaleString()}원. 사장님이 멸치 한 봉지를 덤으로 챙겨 주신다.`, `Wage ${z.end.pay.toLocaleString()} won. The owner throws in a bag of anchovies.`);
      open();
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🦐", color: "#fda4af", t: L("양팔 저울로 상자 찾기", "Finding the odd box"), m: L(`판 ${S.cur.r + 1}/${LV.length}`, `Round ${S.cur.r + 1}/${LV.length}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🦐", color: "#fda4af", t: L("중앙시장 건어물 가게", "Central market dried-fish shop"), m: L(`금 9~12시, ${pname()}`, `Fri 9:00-12:00, ${pname()}`), go: open, later: h() < 7 };
    });
    K.anchovyBox = { open, start, put, weigh, answer, cur, weighPure, LV, get state() { return S; } };
  });
})();
