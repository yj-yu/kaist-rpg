/* campus-wintercamp.js: 🏫 노은 지역아동센터 겨울방학 교실 선생님 모으기 봉사. 월요일 14~17시, 주마다 한 번, 노은 300m 안.
   - 아이들이 고른 겨울방학 수업(코딩, 영어, 미술, 체육 등)이 있고, 자원봉사 신청자마다 맡을 수 있는 수업이 몇 개씩 있다.
   - 모든 수업을 열 수 있게 가장 적은 사람만 모신다(집합 덮개, set cover). 판 둘(수업 8과 신청자 7, 수업 10과 신청자 9).
   - "아직 빈 수업을 가장 많이 맡는 사람부터"(greedy)는 한 명 더 모시는 판만 낸다.
   - 신청자를 누르면 모시고 다시 누르면 뺀다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 가장 가까운 최선 쪽으로 신청자 하나를 바꿔 준다(why winterCamp, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 winterCamp {stars, friend, first}
   API: KRPG.winterCamp = {open(), start(friend), tap(k), check(), reset(), hint(), cur(), covered, best, greedy, make, state}
   저장 "kaist.wintercamp.v1"  끄기 ?wintercamp=0, 시험 ?wintercampany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]wintercamp=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.wintercamp.v1", ANY = /[?&]wintercampany=1\b/.test(location.search), PLACE = "noeun";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const bits = x => { let c = 0; while (x) { c += x & 1; x >>>= 1; } return c; };
  const CLS = [["💻", "코딩", "Coding"], ["🔤", "영어", "English"], ["➗", "수학", "Math"], ["🎨", "미술", "Art"], ["⚽", "체육", "PE"], ["🔬", "과학 실험", "Science lab"], ["📖", "독서", "Reading"], ["🎹", "피아노", "Piano"], ["⚫", "바둑", "Baduk"], ["🍳", "요리", "Cooking"], ["🎤", "노래", "Singing"], ["✂️", "만들기", "Crafts"]];
  const WHO = [["옆 단지 대학원생", "Grad student next door"], ["은퇴한 회사원", "Retired office worker"], ["휴학생", "Student on leave"], ["카페 사장님", "Cafe owner"], ["약사", "Pharmacist"], ["쉬는 날 버스 기사님", "Bus driver on a day off"], ["프리랜서 디자이너", "Freelance designer"], ["수능 끝난 고3", "Senior just done with exams"], ["간호사", "Nurse"], ["대학 새내기", "College freshman"], ["도서관 사서", "Librarian"], ["동네 빵집 사장님", "Neighborhood baker"]];

  // P: {cls[] 수업 번호, ppl: [{w 사람 번호, can 수업 비트}]}, sel: 모신 사람 비트
  function covered(P, sel) { let m = 0; P.ppl.forEach((p, i) => { if (sel >> i & 1) m |= p.can; }); return m; }
  const ALL = P => (1 << P.cls.length) - 1;
  function best(P) {
    let bk = 99, sols = [];
    for (let s = 0; s < 1 << P.ppl.length; s++) { const k = bits(s); if (k > bk || covered(P, s) !== ALL(P)) continue; if (k < bk) { bk = k; sols = []; } sols.push(s); }
    return { k: bk, sols };
  }
  function greedy(P) {
    let sel = 0, k = 0;
    while (covered(P, sel) !== ALL(P)) {
      const have = covered(P, sel); let bi = -1, bv = 0;
      P.ppl.forEach((p, i) => { const v = bits(p.can & ~have); if (!(sel >> i & 1) && v > bv) { bv = v; bi = i; } });
      if (bi < 0) return 99; sel |= 1 << bi; k++;
    }
    return k;
  }
  function make(seed) {
    let v = mix("wc" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const pick = (n, k) => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, k); };
    const one = (nc, np) => {
      for (let t = 0; t < 8000; t++) {
        const cls = pick(CLS.length, nc).sort((a, b) => a - b), ws = pick(WHO.length, np);
        const ppl = ws.map(w => { let can = 0; const k = 2 + R(3); while (bits(can) < k) can |= 1 << R(nc); return { w, can }; });
        const P = { cls, ppl }; if (covered(P, (1 << np) - 1) !== ALL(P)) continue;
        const B = best(P); if (B.k < 3 || greedy(P) <= B.k) continue;
        return { ...P, opt: B.k, sol: B.sols[0] };
      }
      return null;
    };
    const p = one(8, 7), q = one(10, 9);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const who = p => L(WHO[p.w][0], WHO[p.w][1]);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, sel: 0, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(k) { const c = S.cur; k = +k; if (!c) return null; const P = c.ps[c.i]; if (!(k >= 0 && k < P.ppl.length)) return null; c.sel ^= 1 << k; save(); return !!(c.sel >> k & 1); }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], left = bits(ALL(P) & ~covered(P, c.sel)), k = bits(c.sel);
      if (left || k > P.opt) { c.miss++; save(); return { left, k, opt: P.opt, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.sel = 0;
      if (c.i < 2) { save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "winterCamp");
      K.rpg?.addXP?.(25 + stars * 12, L("지역아동센터 겨울 교실 봉사", "Kids' center winter class volunteering"));
      K.emit("winterCamp", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.sel = 0; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let t = P.sol, bd = 99; for (const s of best(P).sols) { const dd = bits(s ^ c.sel); if (dd < bd) { bd = dd; t = s; } }
      const diff = t ^ c.sel; if (!diff) return null;
      const pk = (diff & c.sel) || diff, k = 31 - Math.clz32(pk & -pk);
      c.sel ^= 1 << k; c.hinted = c.i; save(); return { k, on: !!(c.sel >> k & 1), name: who(P.ppl[k]) };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "wintercamp"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🏫 겨울방학 교실 선생님 모으기", "🏫 Winter class volunteers")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`센터장님이 시간표를 게시판에 붙이자 아이들이 몰려와 자기 수업을 찾는다. "선생님 누구예요?" 소리가 여기저기서 난다. 별 ${z.end.stars}개, 봉사 2시간.`, `The director pins the timetable up and kids crowd around looking for their classes. "Who's teaching?" comes from every side. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 시간표는 됐어요. 다음 반.", "This timetable works. Next group.");
    const why = z => z.left ? L(`아직 선생님 없는 수업이 ${z.left}개 있어요.`, `${z.left} classes still have no teacher.`) : L(`수업은 다 열리지만 ${z.k}명을 모셨어요. ${z.opt}명이면 돼요.`, `Every class is covered, but with ${z.k} people. ${z.opt} is enough.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], cov = covered(P, c.sel);
        parts.push(el("p", "letter", L(`${c.i + 1}/2반. 신청자를 누르면 모시고, 다시 누르면 빼요. 아이들이 고른 수업이 다 열리게, 모시는 사람은 가장 적게. 모신 사람 ${bits(c.sel)}명, 틀린 점검 ${c.miss}번.`, `Group ${c.i + 1}/2. Tap a volunteer to invite them; tap again to drop them. Cover every class the kids picked with as few people as possible. ${bits(c.sel)} invited, wrong checks: ${c.miss}.`)));
        const cr = el("div"); cr.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:4px 0";
        P.cls.forEach((k, j) => { const on = !!(cov >> j & 1), t = el("span", null, `${CLS[k][0]} ${L(CLS[k][1], CLS[k][2])}`); t.dataset.cls = j; t.style.cssText = `padding:3px 7px;border-radius:10px;font-size:13px;font-weight:700;background:${on ? "#4ade80" : "#334155"};color:${on ? "#052e16" : "#cbd5e1"}`; cr.append(t); });
        parts.push(cr);
        const pl = el("div"); pl.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:5px;max-width:340px;margin:6px auto";
        P.ppl.forEach((p, i) => {
          const on = !!(c.sel >> i & 1), em = P.cls.map((k, j) => p.can >> j & 1 ? CLS[k][0] : "").join("");
          const x = el("button", null, `${on ? "✅" : "▫️"} ${who(p)}\n${em}`); x.type = "button"; x.dataset.who = i;
          x.style.cssText = `white-space:pre-line;padding:6px 4px;font-size:13px;font-weight:700;border-radius:8px;color:#f8fafc;background:${on ? "#166534" : "#1e293b"};border:1px solid ${on ? "#4ade80" : "#475569"}`;
          x.onclick = () => { tap(i); open(); }; pl.append(x);
        });
        parts.push(pl);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const q = check(); if (q?.done) note = doneMsg(q); else if (q) note = why(q); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 빼기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const q = hint(); if (q) note = L(`${nm(c.friend)}: ${q.name} ${q.on ? "모시기" : "빼기"}. "이것저것 다 하는 분부터 모시면 나중에 한 과목 때문에 한 명 더 불러. 맡을 사람이 적은 수업부터 봐."`, `${nm(c.friend)}: ${q.on ? "invite" : "drop"} ${q.name}. "Start with whoever does everything and you end up calling one more person for a single class. Look first at the classes few people can teach."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 14~17시, 노은 지역아동센터가 겨울방학 교실 선생님을 모을 봉사자를 찾아요.", "Mondays 14:00-17:00, the Noeun kids' center needs help lining up volunteer teachers for winter break classes."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 시간표는 다 짰어요. 게시판 앞에 아이들 이름표가 붙어 있다.", "This week's timetable is done. Kids' name tags line the notice board."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("센터 봉사는 14~17시예요.", "Center volunteering runs 14:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("노은 동네로 가요.", "Head to Noeun."))); return frame(parts); }
      parts.push(el("p", null, L("센터장님: \"아이들이 듣고 싶은 수업을 다 적어 냈어. 신청자분들 바쁘시니까 최대로 적게 모시고 싶은데, 이것저것 다 하시는 분부터 모시면 꼭 한 분이 더 필요하더라.\"", "Center director: \"The kids wrote down every class they want. Our volunteers are busy, so I'd like to ask as few as possible. But starting with whoever can teach the most always leaves us one short.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🏫 신청서 묶음 받기", "🏫 Take the sign-up sheets"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🏫", color: "#4ade80", t: L("겨울 교실 선생님 모으는 중", "Lining up winter teachers"), m: L(`${S.cur.i + 1}/2반`, `Group ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🏫", color: "#4ade80", t: L("지역아동센터 겨울 교실 봉사", "Kids' center winter class volunteering"), m: L("월 14~17시, 노은", "Mon 14:00-17:00, Noeun"), go: open, later: h() < 12 };
    });
    K.winterCamp = { open, start, tap, check, reset, hint, cur, covered, best, greedy, make, get state() { return S; } };
  });
})();
