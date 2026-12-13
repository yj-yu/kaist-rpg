/* campus-hometutor.js: ✏️ 시내 과외. 과외 중개 문자로 중학생 한 명을 맡는다(이름은 지어냄). 월, 수 저녁 7시에 그 아이 집 동네까지 버스나 지하철로 간다.
   - 18:30~19:15 도착이면 제때, 19:45까지는 지각(믿음 -1), 그 뒤는 바람맞힘(믿음 -2, 그날 수업료 없음).
   - 수업마다 숙제 오답 하나(진짜 풀이 줄)를 보고 원인을 짚는다: 계산 실수, 개념 구멍, 문제 잘못 읽기. 맞히면 실력 +2, 아니면 +1. 제때 오면 믿음 +1.
   - 여덟 번 하면 사흘 뒤 중간고사 결과 문자(점수 = 40 + 실력 3배 + 믿음 2배, 100점까지). 90점 넘으면 칭호. 보름 뒤 새 학생 문자.
   - 회당 25,000원(wallet.earn).
   이벤트 homeTutor {step: "accept"|"lesson"|"miss"|"exam", kid, hood, ok, late, kind, score}
   API: KRPG.homeTutor = {offer(), accept(), arrive(hood), lesson(key), exam(), open(), WRONG, WAYS, state}  저장 "kaist.hometutor.v1"  끄기 ?hometutor=0, 시험 ?hometutorany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]hometutor=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.hometutor.v1", ANY = /[?&]hometutorany=1\b/.test(location.search), PAY = 25000, N = 8;
  const HOODS = ["noeun", "doan-gwanjeo", "dunsan-tanbang", "wolpyeong-galma", "gwanpyeong-jeonmin", "daedeok-songchon"];
  const KIDS = [["도윤", "Doyun"], ["서아", "Seoa"], ["하린", "Harin"], ["지후", "Jihu"]];
  // 숙제 오답 하나를 보고 원인을 짚는다: 계산 실수, 개념, 문제 잘못 읽기
  const WRONG = {
    calc: [["5x - 7 = 18 → 5x = 25 → x = 6"], ["3(x - 2) = 12 → 3x - 6 = 12 → 3x = 18 → x = 5"], ["x/4 + 2 = 5 → x/4 = 3 → x = 3 × 4 = 16"]],
    concept: [["2(x + 3) = 14 → 2x + 3 = 14 → x = 5.5"], ["-(x - 4) = 3 → -x - 4 = 3 → x = -7"], ["3x = 2x + 5 → 3x + 2x = 5 → x = 1"]],
    read: [["x + 4 = 10일 때 2x의 값은? → 답: 6", "If x + 4 = 10, find 2x. → Answer: 6"], ["가로가 세로보다 3 긴 직사각형, 둘레 26. 가로는? → 답: 5", "A rectangle 3 longer than it is wide, perimeter 26. Find the length. → Answer: 5"], ["연속한 세 자연수의 합이 24. 가장 큰 수는? → 답: 7", "Three consecutive numbers add to 24. Find the largest. → Answer: 7"]]
  };
  const WAYS = {
    calc: ["계산 실수: 풀이마다 검산하는 습관", "Arithmetic slip: check every step"],
    concept: ["개념 구멍: 그 개념부터 다시", "Concept gap: reteach the idea"],
    read: ["문제를 잘못 읽음: 묻는 것에 밑줄", "Misread: underline what's asked"],
    more: ["그냥 비슷한 문제를 더 풀리기", "Just assign more of the same"]
  };
  const OK = {
    calc: ["풀이는 맞는데 마지막 나눗셈이 틀렸다. 검산 한 줄을 붙이게 하니 다음 다섯 문제가 다 맞았다.", "The method was right, the last division wasn't. With a check line added, the next five are all correct."],
    concept: ["괄호 풀기, 이항을 그림으로 다시 짚었다. \"아, 그래서 부호가 바뀌는 거예요?\"", "Redrew brackets and moving terms. \"Oh, that's why the sign flips?\""],
    read: ["푼 건 맞는데 묻는 게 달랐다. 밑줄 긋기를 하자 \"아 진짜 억울해\" 하며 웃는다.", "Solved it fine, answered the wrong question. With underlining: \"Ugh, so unfair,\" said with a laugh."]
  };
  const MEH = ["열 문제를 더 풀었지만 같은 데서 또 틀린다. 원인을 다시 봐야겠다.", "Ten more problems, same mistake again. Time to look for the real cause."];
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  let S = { cur: null, offer: null, next: 3, n: 0, best: 0, lessons: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, mins = () => Math.floor(K.clock?.minutes ?? 0) % 1440, wd = () => K.clock?.calendar?.weekday ?? 0;
    const pname = id => K.transit?.nameOf?.(id) || id;
    const kidName = k => L(KIDS[k][0], KIDS[k][1]);
    const subj = () => L("수학", "math");
    const nearHood = id => { const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const lessonDay = () => ANY || wd() === 1 || wd() === 3;
    const itemOf = c => { const ks = Object.keys(WRONG), k = ks[mix("ht:" + c.kid + ":" + d() + ":" + c.done) % ks.length]; return { k, i: mix("hi" + d() + c.done) % WRONG[k].length }; };

    function offer() {
      if (S.cur || S.offer) return null;
      const k = S.n % KIDS.length;
      S.offer = { kid: k, hood: HOODS[mix("hth" + S.n + ":" + d()) % HOODS.length], day: d() }; save();
      K.toast?.(L(`✏️ 과외 중개 문자: 중2 ${kidName(k)} ${subj(k)}, 월수 저녁 7시, ${pname(S.offer.hood)}. 회당 25,000원. 할래요?`, `✏️ Tutoring agency: 8th grader ${kidName(k)}, ${subj(k)}, Mon and Wed 7 p.m. in ${pname(S.offer.hood)}. 25,000 won a session. Interested?`), true);
      K.refreshGoals?.(); return S.offer;
    }
    function accept(yes = true) {
      const o = S.offer; if (!o) return null; S.offer = null;
      if (!yes) { S.next = d() + 20; save(); K.refreshGoals?.(); return { no: true }; }
      S.cur = { kid: o.kid, hood: o.hood, skill: 0, trust: 0, done: 0, seen: -1, res: null }; save();
      K.emit("homeTutor", { step: "accept", kid: o.kid, hood: o.hood });
      K.refreshGoals?.(); return S.cur;
    }
    // 도착: 제때, 지각 판정 뒤 수업 창
    let pending = null;
    function arrive(hood) {
      const c = S.cur; if (!c || c.res != null || hood !== c.hood || c.seen === d() || !lessonDay()) return null;
      const m = mins(); if (!ANY && (m < 1110 || m > 1185)) return null;
      c.seen = d(); c.late = !ANY && m > 1155; if (c.late) c.trust -= 1; save();
      pending = itemOf(c); tryOpen(); return { late: c.late, kind: pending.k };
    }
    function lesson(key) {
      const c = S.cur; if (!c || !pending) return null;
      const kind = pending.k; pending = null; const ok = kind === key;
      c.skill += ok ? 2 : 1; if (!c.late) c.trust += 1;
      c.done++; S.lessons++; save();
      K.wallet?.earn?.(PAY, L("시내 과외", "Tutoring"));
      K.emit("homeTutor", { step: "lesson", kid: c.kid, hood: c.hood, ok, late: !!c.late, kind });
      K.rpg?.addXP?.(ok ? 30 : 15, L("과외", "Tutoring"));
      if (c.done >= N) { c.res = d() + (ANY ? 0 : 3); save(); }
      K.refreshGoals?.(); return { ok, text: ok ? L(OK[key][0], OK[key][1]) : L(MEH[0], MEH[1]) };
    }
    function exam() {
      const c = S.cur; if (!c || c.res == null || (!ANY && d() < c.res)) return null;
      const score = Math.max(30, Math.min(100, 40 + c.skill * 3 + c.trust * 2));
      S.cur = null; S.n++; S.best = Math.max(S.best, score); S.last = { kid: c.kid, score, day: d() }; S.next = d() + 15; save();
      K.emit("homeTutor", { step: "exam", kid: c.kid, score });
      const nm = kidName(c.kid);
      K.toast?.(score >= 90 ? L(`✏️ ${nm} 어머니 문자: "중간고사 ${score}점이래요! 애가 쌤 아니었으면 포기했을 거래요." 사진 속 시험지에 하트가 그려져 있다.`, `✏️ Text from ${nm}'s mom: "${score} on the midterm! The kid says they'd have given up without you." The photo of the test has a heart drawn on it.`)
        : score >= 70 ? L(`✏️ ${nm} 어머니 문자: "중간고사 ${score}점 받았어요. 지난번보다 많이 올랐어요, 고맙습니다."`, `✏️ Text from ${nm}'s mom: "${score} on the midterm. Way up from last time, thank you."`)
        : L(`✏️ ${nm} 어머니 문자: "중간고사 ${score}점이에요. 다음엔 더 잘하겠죠." 아이가 스티커 하나를 보냈다: '쌤 괜찮아요'.`, `✏️ Text from ${nm}'s mom: "${score} on the midterm. Next time will be better." The kid sends a sticker: 'It's okay, teacher.'`), true);
      K.refreshGoals?.(); return { score };
    }
    function miss() {
      const c = S.cur; if (!c) return; c.seen = d(); c.trust -= 2; save();
      K.emit("homeTutor", { step: "miss", kid: c.kid, hood: c.hood });
      K.toast?.(L(`✏️ ${kidName(c.kid)}: "쌤 오늘 안 와요? 저 기다렸는데…" 바람을 맞혔다.`, `✏️ ${kidName(c.kid)}: "Aren't you coming today? I was waiting…" You stood them up.`), true);
      K.refreshGoals?.();
    }
    K.on("busRide", e => { if (S.cur && e?.to === S.cur.hood) arrive(e.to); });

    let dialog = null;
    const otherOpen = () => !!document.querySelector("dialog[open]:not(#hometutor)");
    function tryOpen() { if (pending && !otherOpen()) openLesson(); }
    function openLesson(after) {
      const c = S.cur; if (!c) return;
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "hometutor"; document.body.append(dialog); }
      const nm = kidName(c.kid), parts = [el("h2", null, L(`✏️ ${nm}의 ${subj(c.kid)} 과외 (${Math.min(N, c.done + (after ? 0 : 1))}/${N})`, `✏️ Tutoring ${nm} in ${subj(c.kid)} (${Math.min(N, c.done + (after ? 0 : 1))}/${N})`))];
      if (after) { parts.push(el("p", "say", after)); if (c.res != null) parts.push(el("p", null, L("여덟 번 수업 끝! 중간고사 결과는 며칠 뒤 문자로 온다.", "All eight sessions done! Midterm results come by text in a few days."))); }
      else {
        const it = WRONG[pending.k][pending.i];
        if (c.late) parts.push(el("p", null, L(`늦었다. ${jo(nm, "이는", "는")} 문 앞에서 기다리다 들어갔다고 한다.`, `You're late. ${nm} waited by the door for a while.`)));
        parts.push(el("p", null, L("숙제 검사. 빨간 줄이 그어진 한 문제:", "Homework check. One problem marked in red:")));
        const pre = el("p", "say", L(it[0], it[1] || it[0])); pre.style.fontFamily = "monospace"; parts.push(pre);
        parts.push(el("p", null, L("왜 틀렸을까?", "Why did it go wrong?")));
        const pick = Object.keys(WAYS).sort((a, b) => mix("o" + d() + a) - mix("o" + d() + b));
        const row = el("div", "row");
        pick.forEach(k => { const b = btn(L(WAYS[k][0], WAYS[k][1]), () => { const r = lesson(k); if (r) openLesson(r.text); }); b.dataset.way = k; row.append(b); });
        parts.push(row);
      }
      if (after) { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(msg) {
      if (pending) return openLesson();
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "hometutor"; document.body.append(dialog); }
      const c = S.cur, o = S.offer, parts = [el("h2", null, L("✏️ 시내 과외", "✏️ Home tutoring"))];
      if (msg) parts.push(el("p", "say", msg));
      if (o) {
        parts.push(el("p", null, L(`중2 ${kidName(o.kid)}, ${subj(o.kid)}. 월, 수 저녁 7시 ${pname(o.hood)}. 여덟 번, 회당 25,000원.`, `8th grader ${kidName(o.kid)}, ${subj(o.kid)}. Mon and Wed 7 p.m. in ${pname(o.hood)}. Eight sessions, 25,000 won each.`)));
        const r = el("div", "row");
        const a = btn(L("맡을게요", "I'll take it"), () => { accept(true); open(L("좋아요! 첫 수업은 다음 월요일이나 수요일 저녁 7시.", "Great! First session is the next Monday or Wednesday at 7 p.m.")); }); a.dataset.accept = "1";
        r.append(a, btn(L("이번엔 사양", "Not this time"), () => { accept(false); dialog.close(); })); parts.push(r);
      } else if (c) {
        parts.push(el("p", null, L(`${kidName(c.kid)}, ${pname(c.hood)}. 수업 ${c.done}/${N}. 월, 수 18:30~19:15 도착이면 제때.`, `${kidName(c.kid)}, ${pname(c.hood)}. Sessions ${c.done}/${N}. Mon and Wed, arrive 18:30-19:15 to be on time.`)));
        if (c.res != null) parts.push(el("p", null, L("수업은 다 끝났다. 중간고사 결과를 기다리는 중.", "Sessions are over. Waiting on the midterm.")));
      } else parts.push(el("p", null, S.last ? L(`지난 학생 중간고사 ${S.last.score}점. 다음 과외 문자를 기다리는 중.`, `Last student's midterm: ${S.last.score}. Waiting for the next agency text.`) : L("아직 맡은 학생이 없어요.", "No student yet.")));
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }

    let tick = 0;
    K.onFrame?.(dt => {
      tick += dt || 0; if (tick < 1) return; tick = 0;
      if (pending) { tryOpen(); return; }
      if (ANY) return;
      const c = S.cur, m = mins(), w = wd();
      if (!c && !S.offer && d() >= S.next && w >= 1 && w <= 5 && m >= 720 && m < 1200) offer();
      if (c && c.res == null && lessonDay() && c.seen !== d()) {
        if (m >= 1110 && m <= 1185 && nearHood(c.hood)) arrive(c.hood);
        else if (m > 1185) miss();
      }
      if (c && c.res != null && d() >= c.res) exam();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.offer) return { ic: "✏️", color: "#e0b870", t: L("과외 제안", "Tutoring offer"), m: L(`${kidName(S.offer.kid)}, ${pname(S.offer.hood)} 월수 7시`, `${kidName(S.offer.kid)}, ${pname(S.offer.hood)}, Mon/Wed 7 p.m.`), later: true, go: () => open() };
      const c = S.cur; if (!c || c.res != null) return null;
      const today = lessonDay() && c.seen !== d() && mins() <= 1185;
      if (!today) return { later: true, ic: "✏️", color: "#e0b870", t: L("과외", "Tutoring"), m: L(`${kidName(c.kid)}, 월수 7시 ${pname(c.hood)} (${c.done}/${N})`, `${kidName(c.kid)}, Mon/Wed 7 p.m. ${pname(c.hood)} (${c.done}/${N})`), go: () => open() };
      return { urgent: mins() >= 1020, ic: "✏️", color: "#e0b870", t: L("오늘 과외", "Tutoring today"), m: L(`${pname(c.hood)}, 19:15까지 (${c.done}/${N})`, `${pname(c.hood)} by 19:15 (${c.done}/${N})`), go: () => open() };
    });
    K.homeTutor = { offer, accept, arrive, lesson, exam, open, WRONG, WAYS, KIDS, pending: () => pending, get state() { return S; } };
  });
})();
