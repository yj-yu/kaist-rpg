/* campus-banquet.js: 🗒️ 교수회관 연회장 행사 큐시트 짜기. 금요일 16~20시, 교수회관(N6) 건물 카드에서 주마다 한 번.
   - 그 주 행사(학과 시상식, 동문의 밤 같은) 순서 일곱 개를 짠다. 첫 순서 인사말은 고정.
   - 순서마다 길이(분), 쓰는 팀(🎛️ 음향, 💡 조명, 🪜 무대), 객석 열기(1 차분, 2 보통, 3 신남)가 있다.
     같은 팀을 쓰는 순서는 바로 잇지 못한다(준비 시간). 만찬은 행사 시작 40~60분 사이에 시작해야 한다.
   - 점수 = 이웃한 순서끼리 열기 차이 합 + 마지막 순서 열기 x 2. 가장 높으면 별 둘, 하나 모자라면 별 하나. 규칙을 어기면 다시(벌점 없음).
   - make는 "열기 낮은 것부터 차근차근"과 "다음엔 지금과 가장 다른 것" 둘 다 손해이거나 규칙에 걸리는 판만 낸다.
   - 친구(우정 1단계)와 오면 한 번, 순서 하나를 제자리에 놓고 고정해 준다(why banquetOrder, 우정 +2, 별 둘이면 +3). 수고비 15,000원 + 별마다 2,000원.
   이벤트 banquetOrder {stars, score, friend, first}
   API: KRPG.banquetOrder = {open(), start(friend), move(i, dir), submit(), hint(), cur(), check, score, best, naive, greedy, make, state}  저장 "kaist.banquet.v1"  끄기 ?banquet=0, 시험 ?banquetany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]banquet=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.banquet.v1", ANY = /[?&]banquetany=1\b/.test(location.search), CODE = "N6", N = 7;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const TEAM = ["🎛️", "💡", "🪜"];
  const EVENTS = [["학과 시상식", "Department awards night"], ["동문의 밤", "Alumni night"], ["연구실 연합 송년 모임", "Joint lab year-end party"], ["새내기 환영 만찬", "Freshman welcome dinner"]];
  // 인사말(0)과 만찬(1)은 늘 들어간다
  const POOL = [
    { n: ["인사말", "Welcome"], e: 1 }, { n: ["만찬", "Dinner"], e: 1, meal: true },
    { n: ["현악 사중주", "String quartet"], e: 2 }, { n: ["아카펠라 동아리", "A cappella club"], e: 3 }, { n: ["수상자 소감", "Winners' speeches"], e: 1 },
    { n: ["연구 하이라이트 영상", "Research highlight video"], e: 2 }, { n: ["경품 추첨", "Prize draw"], e: 3 }, { n: ["졸업생 영상 편지", "Alumni video letters"], e: 1 },
    { n: ["댄스 동아리", "Dance club"], e: 3 }, { n: ["사진 슬라이드", "Photo slideshow"], e: 2 }, { n: ["밴드 공연", "Band set"], e: 3 }, { n: ["시 낭독", "Poetry reading"], e: 1 }
  ];
  const clash = (a, b) => a.t.some(x => b.t.includes(x));
  // ord: 항목 번호 순서. 어긴 규칙 목록
  function check(P, ord) {
    const bad = [];
    if (ord[0] !== 0) bad.push({ k: "first" });
    for (let i = 0; i + 1 < ord.length; i++) if (clash(P.it[ord[i]], P.it[ord[i + 1]])) bad.push({ k: "team", i });
    let t = 0; for (const j of ord) { if (P.it[j].meal && (t < 40 || t > 60)) bad.push({ k: "meal", t }); t += P.it[j].len; }
    return bad;
  }
  const score = (P, ord) => ord.reduce((s, j, i) => s + (i ? Math.abs(P.it[j].e - P.it[ord[i - 1]].e) : 0), 0) + 2 * P.it[ord[ord.length - 1]].e;
  function perms(a) { if (a.length <= 1) return [a]; const out = []; a.forEach((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).forEach(p => out.push([x, ...p]))); return out; }
  function best(P) { let b = -1, sols = []; for (const p of perms([...Array(N).keys()].slice(1))) { const o = [0, ...p]; if (check(P, o).length) continue; const s = score(P, o); if (s > b) { b = s; sols = []; } if (s === b) sols.push(o); } return { score: b, sols }; }
  // 차근차근: 열기 낮은 것부터(같으면 번호순)
  const naive = P => [0, ...[...Array(N).keys()].slice(1).sort((x, y) => P.it[x].e - P.it[y].e || x - y)];
  // 다음엔 규칙에 맞는 것 가운데 지금과 가장 다른 것
  function greedy(P) {
    const o = [0], left = new Set([...Array(N).keys()].slice(1));
    while (left.size) {
      const cand = [...left].filter(j => !check(P, [...o, j]).some(b => b.k === "team") && !(P.it[j].meal && check(P, [...o, j]).some(b => b.k === "meal")));
      const pool = cand.length ? cand : [...left];
      pool.sort((x, y) => Math.abs(P.it[y].e - P.it[o[o.length - 1]].e) - Math.abs(P.it[x].e - P.it[o[o.length - 1]].e) || x - y);
      o.push(pool[0]); left.delete(pool[0]);
    }
    return o;
  }
  const worse = (P, o, b) => check(P, o).length > 0 || score(P, o) < b;
  function make(seed) {
    let v = mix("cs" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    for (let t = 0; t < 500; t++) {
      const ids = [0, 1], rest = [...Array(POOL.length).keys()].slice(2);
      while (ids.length < N) { const k = rest.splice(R(rest.length), 1)[0]; ids.push(k); }
      // 화면 번호는 섞어서(인사말만 맨 위)
      const tail = ids.slice(1); for (let i = tail.length - 1; i > 0; i--) { const j = R(i + 1); [tail[i], tail[j]] = [tail[j], tail[i]]; }
      const it = [0, ...tail].map(k => { const p = POOL[k], tm = [R(3)]; if (R(3) === 0) { const x = R(3); if (x !== tm[0]) tm.push(x); } return { p: k, e: p.e, meal: !!p.meal, len: p.meal ? 40 : 5 + R(4) * 5, t: p.meal ? [] : tm.sort() }; });
      const P = { it, ev: R(EVENTS.length) }, B = best(P);
      if (B.score < 0 || B.sols.length > 2) continue;
      if (!worse(P, naive(P), B.score) || !worse(P, greedy(P), B.score)) continue;
      P.best = B.score; P.ans = B.sols[0]; return P;
    }
    return null;
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 17, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 16 && h() < 20);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const P = make(wk()); if (!P) return null;
      S.cur = { P, ord: [...Array(N).keys()], lock: [], friend, hinted: false };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function move(i, dir) {
      const c = S.cur, j = i + dir; if (!c || i < 1 || j < 1 || j >= N || c.lock.includes(i) || c.lock.includes(j)) return false;
      [c.ord[i], c.ord[j]] = [c.ord[j], c.ord[i]]; save(); return true;
    }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted) return null;
      const sol = best(c.P).sols.find(s => c.lock.every(i => s[i] === c.ord[i])) || c.P.ans;
      const i = sol.findIndex((x, k) => k > 0 && c.ord[k] !== x); if (i < 0) return null;
      const from = c.ord.indexOf(sol[i]); [c.ord[i], c.ord[from]] = [c.ord[from], c.ord[i]];
      c.lock.push(i); c.hinted = true; save(); return i;
    }
    function submit() {
      const c = S.cur; if (!c) return null;
      const bad = check(c.P, c.ord); if (bad.length) return { ok: false, bad };
      const sc = score(c.P, c.ord), st = sc >= c.P.best ? 2 : sc >= c.P.best - 1 ? 1 : 0, pay = 15000 + 2000 * st;
      S.cur = null; S.n++; S.stars += st; S.earned += pay; S.last = { day: d(), stars: st, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("행사 큐시트", "Event cue sheet"));
      if (c.friend) K.bonds?.add?.(c.friend, st === 2 ? 3 : 2, "banquetOrder");
      K.rpg?.addXP?.(25 + st * 12, L("행사 큐시트", "Event cue sheet"));
      K.emit("banquetOrder", { stars: st, score: sc, friend: c.friend, first: S.n === 1 });
      return { ok: true, score: sc, best: c.P.best, stars: st, pay };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "banquet"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🗒️ 연회장 큐시트", "🗒️ Banquet cue sheet")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const HEAT = ["", "🙂", "😃", "🤩"];
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.P, bad = check(P, c.ord);
        parts.push(el("p", "letter", L(`${T(EVENTS[P.ev])}. 같은 팀(🎛️ 음향, 💡 조명, 🪜 무대)을 쓰는 순서는 바로 잇지 못해요. 만찬은 40~60분 사이에 시작. 점수는 이웃한 열기 차이 합 + 마지막 열기 x 2.`, `${T(EVENTS[P.ev])}. Items sharing a crew (🎛️ sound, 💡 light, 🪜 stage) can't run back to back. Dinner starts between minute 40 and 60. Score = sum of mood jumps + final mood x 2.`)));
        let t = 0;
        c.ord.forEach((j, i) => {
          const x = P.it[j], r = el("div", "row"); r.style.flexWrap = "nowrap"; r.style.alignItems = "center";
          const warn = bad.some(b => (b.k === "team" && (b.i === i || b.i === i - 1)) || (b.k === "meal" && x.meal));
          const s = el("span", null, `${String(t).padStart(2, "0")}′ ${T(POOL[x.p].n)} ${x.len}${L("분", "m")} ${x.t.map(k => TEAM[k]).join("")} ${HEAT[x.e]}${c.lock.includes(i) ? " 🔒" : ""}${warn ? " ⚠️" : ""}`); s.style.flex = "1"; r.append(s);
          if (i > 0) [[-1, "▲"], [1, "▼"]].forEach(([dir, ch]) => { const b = btn(ch, () => { move(i, dir); open(); }); b.dataset.mv = i + ":" + dir; b.style.minWidth = "0"; b.style.padding = "4px 8px"; if (i + dir < 1 || i + dir >= N || c.lock.includes(i) || c.lock.includes(i + dir)) b.disabled = true; r.append(b); });
          parts.push(r); t += x.len;
        });
        parts.push(el("div", "sub", bad.length ? L(`⚠️ 걸린 규칙 ${bad.length}개`, `⚠️ ${bad.length} rule(s) broken`) : L(`규칙 통과. 지금 점수 ${score(P, c.ord)}`, `Rules OK. Score now ${score(P, c.ord)}`)));
        const r2 = el("div", "row");
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const i = hint(); note = i != null ? L(`${nm(c.friend)}: "${i + 1}번째 순서는 이걸로, ${T(POOL[c.P.it[c.ord[i]].p].n)}. 고정!"`, `${nm(c.friend)}: "Slot ${i + 1} has to be ${T(POOL[c.P.it[c.ord[i]].p].n)}. Locking it!"`) : L(`${nm(c.friend)}: "이대로 좋은데?"`, `${nm(c.friend)}: "Looks good as is."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        const go = btn(L("✅ 큐시트 넘기기", "✅ Hand in"), () => {
          const r = submit(); if (!r) return;
          if (!r.ok) note = L(`행사 팀장: "${r.bad[0].k === "meal" ? "만찬이 식어요. 40~60분 사이로" : "팀이 준비할 틈이 없어요"}."`, `Event lead: "${r.bad[0].k === "meal" ? "Dinner will go cold. Between 40 and 60" : "The crew has no time to reset"}."`);
          else note = (r.stars === 2 ? L(`행사 팀장: "객석이 한 번도 안 식었어요!" (점수 ${r.score})`, `Event lead: "The room never cooled once!" (score ${r.score})`) : L(`행사 팀장: "무사히 끝났어요. 잘 짜면 ${r.best}점까지 가요." (점수 ${r.score})`, `Event lead: "It went fine. A sharper order gets ${r.best}." (score ${r.score})`)) + " " + L(`별 ${r.stars}개, 수고비 ${r.pay.toLocaleString()}원.`, `${r.stars} stars, pay ₩${r.pay.toLocaleString()}.`);
          open();
        }); go.dataset.go = "done"; r2.append(go); parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ₩${S.earned.toLocaleString()} earned`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 16~20시, 교수회관 연회장에서 그 주 행사 순서를 짤 학생을 찾아요.", "Fridays 16:00-20:00, the Faculty Club banquet hall needs a student to plan the week's event order."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 큐시트는 넘겼어요. 연회장에서 박수 소리가 새어 나온다.", "This week's cue sheet is in. Applause leaks out of the banquet hall."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("큐시트는 16~20시에 받아요.", "Cue sheets are taken 16:00-20:00."))); return frame(parts); }
      parts.push(el("p", null, L("행사 팀장: \"조용한 것부터 차근차근 올리면 중간에 다들 졸아요. 오르락내리락해야 끝까지 가요.\"", "Event lead: \"Build up slowly from the quiet bits and everyone dozes mid-way. Ups and downs keep them to the end.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🗒️ 큐시트 받기", "🗒️ Get the cue sheet"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#banquet-card")?.remove();
      const box = el("div", "fact"); box.id = "banquet-card";
      const b = btn(L("🗒️ 연회장 큐시트", "🗒️ Banquet cue sheet"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🗒️", color: "#fecaca", t: L("큐시트 짜는 중", "Writing a cue sheet"), m: L("교수회관", "Faculty Club"), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 20) return null;
      return { ic: "🗒️", color: "#fecaca", t: L("연회장 큐시트", "Banquet cue sheet"), m: L("금 16~20시, N6", "Fri 16:00-20:00, N6"), go: open, later: h() < 14 };
    });
    K.banquetOrder = { open, start, move, submit, hint, cur, check, score, best, naive, greedy, make, get state() { return S; } };
  });
})();
