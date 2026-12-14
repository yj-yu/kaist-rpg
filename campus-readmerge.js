/* campus-readmerge.js: 🔗 양분순빌딩(E16-1) 유전체 조각 잇기 실습 조교 알바. 월요일 14~17시, 주마다 한 번, 건물 카드.
   - 시퀀서가 읽은 짧은 DNA 조각(리드) 여럿. 순서를 정하면 이웃끼리 가장 많이 겹치게 붙여 한 줄로 잇는다.
   - 모든 조각을 담는 가장 짧은 줄(최단 공통 상위 문자열)을 만드는 순서를 찾는다. 판 둘(조각 5개, 6개).
   - "지금 가장 많이 겹치는 두 조각부터 붙이기"(greedy)가 최단보다 길어지는 판만 낸다.
   - 조각을 누르면 줄 끝에 붙고, 되돌리기로 마지막 조각을 뗀다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 최단 순서와 갈라지는 자리부터 조각 하나를 바로 놓아 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 readMerge {stars, friend, first, pay}
   API: KRPG.readMerge = {open(), start(friend), tap(k), undo(), check(), reset(), hint(), cur(), ov, join, best, greedy, make, state}
   저장 "kaist.readmerge.v1"  끄기 ?readmerge=0, 시험 ?readmergeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]readmerge=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.readmerge.v1", ANY = /[?&]readmergeany=1\b/.test(location.search), CODE = "E16-1";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // a 끝과 b 앞이 겹치는 가장 긴 길이(둘 다 통째는 아님)
  const ov = (a, b) => { for (let k = Math.min(a.length, b.length) - 1; k > 0; k--) if (a.endsWith(b.slice(0, k))) return k; return 0; };
  const join = (R, ord) => ord.reduce((s, k, i) => i ? s + R[k].slice(ov(R[ord[i - 1]], R[k])) : R[k], "");
  function best(R) {
    const n = R.length, sols = []; let bk = Infinity;
    const go = (ord, used, len) => {
      if (len > bk) return;
      if (ord.length === n) { if (len < bk) { bk = len; sols.length = 0; } sols.push(ord.slice()); return; }
      for (let k = 0; k < n; k++) { if (used >> k & 1) continue; const add = ord.length ? R[k].length - ov(R[ord[ord.length - 1]], R[k]) : R[k].length; ord.push(k); go(ord, used | 1 << k, len + add); ord.pop(); }
    };
    go([], 0, 0); return { k: bk, sols };
  }
  // 가장 많이 겹치는 두 줄부터 붙이기(같으면 앞 번호)
  function greedy(R) {
    let S = R.slice();
    while (S.length > 1) {
      let bi = 0, bj = 1, bo = -1;
      for (let i = 0; i < S.length; i++) for (let j = 0; j < S.length; j++) { if (i === j) continue; const o = ov(S[i], S[j]); if (o > bo) { bo = o; bi = i; bj = j; } }
      const m = S[bi] + S[bj].slice(bo); S = S.filter((_, q) => q !== bi && q !== bj); S.push(m);
    }
    return S[0].length;
  }
  function make(seed) {
    let v = mix("rm" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = n => {
      for (let t = 0; t < 6000; t++) {
        const rs = Array.from({ length: n }, () => Array.from({ length: 4 + R(3) }, () => "ACGT"[R(4)]).join(""));
        if (rs.some((a, i) => rs.some((b, j) => i !== j && b.includes(a)))) continue;
        let edges = 0; for (const a of rs) for (const b of rs) if (a !== b && ov(a, b) >= 2) edges++;
        if (edges < n) continue;
        const B = best(rs); if (greedy(rs) - B.k < 2) continue;
        return { r: rs, best: B.k, sol: B.sols[0] };
      }
      return null;
    };
    const p = one(5), q = one(6);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, ord: [], stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(k) { const c = S.cur; k = +k; if (!c || !(k >= 0 && k < c.ps[c.i].r.length) || c.ord.includes(k)) return null; c.ord.push(k); save(); return c.ord.length; }
    function undo() { const c = S.cur; if (!c || !c.ord.length) return null; const k = c.ord.pop(); save(); return k; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], left = P.r.length - c.ord.length, len = left ? 0 : join(P.r, c.ord).length;
      if (left || len > P.best) { c.miss++; save(); return { left, len, best: P.best, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.ord = [];
      if (c.i < 2) { save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("유전체 실습 조교 알바", "Genomics lab TA shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "readMerge");
      K.rpg?.addXP?.(20 + stars * 12, L("유전체 실습", "Genomics lab"));
      K.emit("readMerge", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.ord = []; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let bs = P.sol, bl = -1; for (const s of best(P.r).sols) { let q = 0; while (q < c.ord.length && s[q] === c.ord[q]) q++; if (q > bl) { bl = q; bs = s; } }
      if (bl >= P.r.length) return null;
      c.ord = bs.slice(0, bl + 1); c.hinted = c.i; save(); return { k: bs[bl], at: bl };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "readmerge"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔗 유전체 실습: 조각 잇기", "🔗 Genomics lab: joining reads")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const RN = "①②③④⑤⑥";
    const doneMsg = z => z.end ? L(`이어 붙인 서열이 참고 유전체와 딱 맞는다. 담당 조교가 "모범 답안 확정"이라며 엄지를 든다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The assembled sequence matches the reference exactly. The head TA gives a thumbs up: "Model answer locked." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 판은 맞아요. 다음 판.", "This set is right. Next one.");
    const why = z => z.left ? L(`아직 안 붙인 조각이 ${z.left}개예요.`, `${z.left} reads not placed yet.`) : L(`이은 줄이 ${z.len}글자예요. ${z.best}글자까지 줄일 수 있어요.`, `The joined line is ${z.len} letters. It can be ${z.best}.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], line = join(P.r, c.ord);
        parts.push(el("p", "letter", L(`판 ${c.i + 1}/2. 조각을 누르면 줄 끝에 붙어요. 앞 조각 끝과 겹치는 만큼은 겹쳐 놓여요. 모든 조각을 담는 가장 짧은 줄을 만드세요. 지금 ${line.length}글자, 틀린 점검 ${c.miss}번.`, `Set ${c.i + 1}/2. Tap a read to add it to the end. It overlaps the previous read as much as it can. Make the shortest line holding every read. Now ${line.length} letters, wrong checks: ${c.miss}.`)));
        // 이은 줄과 조각마다 놓인 자리
        const box = el("div"); box.style.cssText = "font-family:monospace;font-size:15px;line-height:20px;background:#0b1220;border-radius:6px;padding:6px;overflow-x:auto;white-space:pre;color:#e2e8f0";
        const lineEl = el("div", null, line || " "); lineEl.dataset.line = "1"; lineEl.style.cssText = "font-weight:900;color:#fde047"; box.append(lineEl);
        let pos = 0; c.ord.forEach((k, i) => { if (i) pos += P.r[c.ord[i - 1]].length - ov(P.r[c.ord[i - 1]], P.r[k]); box.append(el("div", null, " ".repeat(pos) + P.r[k] + " " + RN[k])); });
        parts.push(box);
        const g = el("div", "row");
        P.r.forEach((s, k) => {
          const used = c.ord.includes(k), b = btn(`${RN[k]} ${s}`, () => { tap(k); open(); }); b.dataset.read = k;
          b.style.cssText = `font-family:monospace;font-weight:800;color:#0f172a;background:${used ? "#94a3b8" : "#bbf7d0"};opacity:${used ? 0.55 : 1}`; g.append(b);
        });
        parts.push(g);
        const r2 = el("div", "row");
        const ub = btn(L("↩️ 되돌리기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 떼기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${z.at + 1}번째 자리에 ${RN[z.k]} 조각을 놓았어요. "제일 많이 겹치는 둘부터 붙이면, 남은 조각이 끼어들 자리가 없어져."`, `${nm(c.friend)} puts read ${RN[z.k]} in slot ${z.at + 1}. "Glue the biggest overlap first and the other reads lose their place to fit in."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 14~17시, 양분순빌딩 유전체 실습에서 조각 잇기 정답지를 만들 조교를 찾아요.", "Mondays 14:00-17:00, the genomics lab in the Yang Bun Soon Building needs a TA to make read-assembly answer keys."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 정답지는 다 만들었어요. 시퀀서가 다음 조각을 읽는 중.", "This week's answer keys are done. The sequencer is reading the next batch."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("유전체 실습 조교는 14~17시예요.", "The genomics lab runs 14:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L("담당 조교: \"시퀀서는 DNA를 짧게 끊어 읽어. 조각을 겹쳐 이어서 원래 서열을 되살려야 해. 학생들은 제일 많이 겹치는 둘부터 붙이는데, 그러면 꼭 몇 글자가 남더라. 가장 짧게 잇는 순서로 정답지를 만들어 줘.\"", "Head TA: \"The sequencer reads DNA in short pieces. We overlap them to rebuild the original. Students glue the biggest overlap first and always end up a few letters long. Make the answer key with the shortest join.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🔗 조각 받기", "🔗 Take the reads"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#readmerge-card")?.remove();
      const box = el("div", "fact"); box.id = "readmerge-card";
      const b = btn(L("🔗 유전체 실습 조교 알바", "🔗 Genomics lab TA shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔗", color: "#bbf7d0", t: L("DNA 조각 잇는 중", "Joining DNA reads"), m: L(`판 ${S.cur.i + 1}/2`, `Set ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🔗", color: "#bbf7d0", t: L("유전체 실습 조교 알바", "Genomics lab TA shift"), m: L("월 14~17시, 양분순빌딩(E16-1)", "Mon 14:00-17:00, E16-1"), go: open, later: h() < 12 };
    });
    K.readMerge = { open, start, tap, undo, check, reset, hint, cur, ov, join, best, greedy, make, get state() { return S; } };
  });
})();
