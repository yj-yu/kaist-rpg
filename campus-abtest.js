/* campus-abtest.js: 📈 지식서비스공학과 A/B 실험 읽기 알바. 화요일 10~13시, E2-1 건물 카드에서 주마다 한 번.
   - 학교 앱 팀이 화면 두 가지(A, B)를 나눠 보여 주고 누른 비율을 쟀다. 실험 넷의 숫자를 보고 "A가 낫다", "B가 낫다", "아직 모른다(더 모아야)" 가운데 고른다.
   - 판정은 두 비율 차이의 z 값(합친 비율로 구한 표준오차). |z| >= 1.96이면 차이가 있다, 아니면 아직 모른다. judge 순수.
   - 실험 넷에는 "비율 차이는 큰데 사람 수가 적어 모르는 판"과 "차이는 작은데 사람이 많아 확실한 판"이 꼭 하나씩 들어간다(make).
   - 일당 13,000원 + 맞힌 실험마다 2,000원. 친구(우정 1단계)와 오면 한 실험에서 표준오차를 같이 계산해 보여 준다(why abtest, 우정 +2, 다 맞히면 +3).
   이벤트 abTest {right, friend, first}
   API: KRPG.abTest = {open(), start(friend), answer(k), hint(), cur(), judge, zval, make, state}  저장 "kaist.abtest.v1"  끄기 ?abtest=0, 시험 ?abtestany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]abtest=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.abtest.v1", ANY = /[?&]abtestany=1\b/.test(location.search), CODE = "E2-1", N = 4;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const WHAT = [
    [["학식 메뉴 알림 단추 색(파랑과 주황)", "Cafeteria menu alert button color (blue vs orange)"]], [["도서관 좌석 예약 화면 글자 크기", "Library seat booking text size"]],
    [["셔틀 시간표를 첫 화면에 둘까", "Shuttle timetable on the home screen or not"]], [["동아리 홍보 배너 사진과 그림", "Club banner: photo vs illustration"]],
    [["분실물 신고 단계 셋과 하나", "Lost item report: three steps vs one"]], [["시험 기간 응원 문구 넣기", "Exam-week encouragement message or not"]],
    [["택배 도착 알림 문장 바꾸기", "Reworded parcel arrival alert"]], [["기숙사 세탁기 예약 단추 위치", "Dorm laundry booking button position"]]
  ];
  // z = (pB - pA) / sqrt(p(1-p)(1/nA + 1/nB)), p는 합친 비율
  function zval(e) { const pa = e.ca / e.na, pb = e.cb / e.nb, p = (e.ca + e.cb) / (e.na + e.nb), se = Math.sqrt(p * (1 - p) * (1 / e.na + 1 / e.nb)); return se ? (pb - pa) / se : 0; }
  const judge = e => { const z = zval(e); return z >= 1.96 ? "B" : z <= -1.96 ? "A" : "?"; };
  function make(seed) {
    let v = mix("ab" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const pick = kind => {
      for (let t = 0; t < 400; t++) {
        const base = 0.08 + R(30) / 100;
        let n, d;
        if (kind === "bigSmall") { n = 20 + R(40); d = 0.08 + R(8) / 100; }           // 차이 큰데 사람 적음 -> 모름
        else if (kind === "smallBig") { n = 3000 + R(5000); d = 0.02 + R(3) / 100; } // 차이 작은데 사람 많음 -> 확실
        else if (kind === "clear") { n = 300 + R(1200); d = 0.05 + R(6) / 100; }  // 뚜렷한 차이
        else { n = 100 + R(1500); d = (R(13) - 6) / 100; }
        const sgn = R(2) ? 1 : -1, pa = base, pb = Math.min(0.95, Math.max(0.02, base + sgn * d));
        const na = n + R(Math.ceil(n / 5)), nb = n + R(Math.ceil(n / 5)), e = { na, nb, ca: Math.round(na * pa), cb: Math.round(nb * pb) };
        const j = judge(e), z = Math.abs(zval(e));
        if (z > 1.7 && z < 2.25) continue; // 경계 근처는 빼서 헷갈림을 줄임
        if (kind === "bigSmall" && (j !== "?" || Math.abs(e.cb / e.nb - e.ca / e.na) < 0.07)) continue;
        if ((kind === "smallBig" || kind === "clear") && j === "?") continue;
        return e;
      }
      return null;
    };
    const kinds = ["bigSmall", "smallBig", "clear", "any"];
    for (let i = 3; i > 0; i--) { const j = R(i + 1); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
    const ws = []; while (ws.length < N) { const w = R(WHAT.length); if (!ws.includes(w)) ws.push(w); }
    const exps = kinds.map((k, i) => ({ ...pick(k), w: ws[i] }));
    return exps.some(e => e.na == null) ? null : exps;
  }
  let S = { week: null, n: 0, right: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const exps = make(wk()); if (!exps) return null;
      S.cur = { exps, i: 0, right: 0, friend, hint: !!friend, shown: -1 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function hint() { const c = S.cur; if (!c || !c.hint) return null; c.hint = false; c.shown = c.i; save(); return zval(c.exps[c.i]); }
    function answer(k) {
      const c = S.cur; if (!c || !["A", "B", "?"].includes(k)) return null;
      const e = c.exps[c.i], j = judge(e), ok = k === j; if (ok) c.right++;
      c.i++; K.clock?.advance?.(20);
      const res = { ok, j, z: Math.round(zval(e) * 100) / 100 };
      if (c.i >= N) { res.end = finish(); return res; }
      save(); return res;
    }
    function finish() {
      const c = S.cur, pay = 13000 + 2000 * c.right; S.cur = null; S.n++; S.right += c.right; S.earned += pay;
      S.last = { day: d(), right: c.right, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("A/B 실험 읽기 알바", "A/B test reading job"));
      if (c.friend) K.bonds?.add?.(c.friend, c.right === N ? 3 : 2, "abtest");
      K.rpg?.addXP?.(25 + c.right * 10, L("A/B 실험 읽기 알바", "A/B test reading job"));
      K.emit("abTest", { right: c.right, friend: c.friend, first: S.n === 1 });
      return S.last;
    }
    const pct = (c, n) => (Math.round(c / n * 1000) / 10).toFixed(1) + "%";

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "abtest"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("📈 A/B 실험 읽기 알바", "📈 A/B test reading job")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const e = c.exps[c.i];
        parts.push(el("p", "sub", L(`실험 ${c.i + 1}/${N}: ${T(WHAT[e.w][0])}`, `Test ${c.i + 1}/${N}: ${T(WHAT[e.w][0])}`)));
        const tb = el("div"); tb.style.cssText = "font-family:monospace;background:#0f172a;border-radius:6px;padding:6px 10px;margin:4px 0";
        tb.append(el("div", null, L(`A: ${e.na}명 가운데 ${e.ca}명 누름 (${pct(e.ca, e.na)})`, `A: ${e.ca} of ${e.na} tapped (${pct(e.ca, e.na)})`)), el("div", null, L(`B: ${e.nb}명 가운데 ${e.cb}명 누름 (${pct(e.cb, e.nb)})`, `B: ${e.cb} of ${e.nb} tapped (${pct(e.cb, e.nb)})`)));
        parts.push(tb);
        if (c.shown === c.i) { const z = zval(e), p = (e.ca + e.cb) / (e.na + e.nb), se = Math.sqrt(p * (1 - p) * (1 / e.na + 1 / e.nb)); parts.push(el("p", "letter", L(`${nm(c.friend)}: "합친 비율 ${(p * 100).toFixed(1)}%, 표준오차 ${(se * 100).toFixed(2)}%p. 차이를 나누면 z = ${z.toFixed(2)}."`, `${nm(c.friend)}: "Pooled rate ${(p * 100).toFixed(1)}%, standard error ${(se * 100).toFixed(2)} points. Difference over that: z = ${z.toFixed(2)}."`))); }
        parts.push(el("p", "sub", L("팀장: \"그래서 B로 바꿀까요, 말까요?\" (기준: 차이가 표준오차의 1.96배 넘으면 확실)", "Team lead: \"So, switch to B or not?\" (Rule: sure if the difference exceeds 1.96 standard errors)")));
        const r = el("div", "row");
        [["A", ["A가 낫다", "A is better"]], ["B", ["B가 낫다", "B is better"]], ["?", ["아직 모른다, 더 모으자", "Can't tell yet, collect more"]]].forEach(([k, lab]) => { const b = btn(T(lab), () => {
          const z = answer(k); if (!z) return;
          const say = z.j === "?" ? L("차이가 우연일 수 있어요", "the gap could be chance") : L(`${z.j}가 확실히 나아요`, `${z.j} is clearly better`);
          note = (z.ok ? L("맞았다. ", "Right. ") : L("아쉽다. ", "Not quite. ")) + L(`z = ${z.z}, ${say}.`, `z = ${z.z}, ${say}.`);
          if (z.end) note += " " + L(`오늘 ${z.end.right}개를 맞혔다. 일당 ${z.end.pay.toLocaleString()}원.`, `You got ${z.end.right} right. Pay: ₩${z.end.pay.toLocaleString()}.`);
          open();
        }); b.dataset.ans = k; r.append(b); });
        parts.push(r);
        if (c.hint && c.friend) { const b = btn(L(`🧮 같이 계산하기: ${nm(c.friend)}`, `🧮 Work it out with ${nm(c.friend)}`), () => { hint(); open(); }); b.dataset.hint = "1"; parts.push(b); }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 맞힌 실험 ${S.right}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.right} correct, ₩${S.earned.toLocaleString()} earned`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 10~13시, 지식서비스공학과 건물에서 학교 앱 A/B 실험 결과를 읽어 줄 사람을 구해요.", "Tuesdays 10:00-13:00, the Knowledge Service Engineering building needs someone to read campus app A/B test results."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 실험은 다 읽었어요. 이제 광고 문구만 봐도 표본 수가 궁금하다.", "This week's tests are read. Now every ad makes you wonder about sample size."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("알바는 10~13시예요.", "The job runs 10:00-13:00."))); return frame(parts); }
      parts.push(el("p", null, L("팀장: \"비율이 높아 보인다고 다 바꾸면 안 돼요. 사람 수가 적으면 우연일 수 있거든요. 넷만 봐 주세요.\"", "Team lead: \"We can't switch just because a rate looks higher. With few people it might be luck. Just four tests, please.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("📈 결과 받기", "📈 Get the results"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#abtest-card")?.remove();
      const box = el("div", "fact"); box.id = "abtest-card";
      const b = btn(L("📈 A/B 실험 읽기 알바", "📈 A/B test reading job"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "📈", color: "#86efac", t: L("A/B 실험 읽는 중", "Reading A/B tests"), m: L(`실험 ${S.cur.i + 1}/${N}`, `Test ${S.cur.i + 1}/${N}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "📈", color: "#86efac", t: L("A/B 실험 읽기 알바", "A/B test reading job"), m: L("화 10~13시, E2-1", "Tue 10:00-13:00, E2-1"), go: open, later: h() < 8 };
    });
    K.abTest = { open, start, answer, hint, cur, judge, zval, make, get state() { return S; } };
  });
})();
