/* campus-ellicall.js: 🌍 엘리와 영상 통화. 언어 교환(campus-langex.js)의 엘리가 핀란드로 돌아간 뒤, 열흘쯤마다 "이번에 영상 통화 할래?" 하고 문자를 보낸다.
   - 엘리는 자기 나라 시각으로 편한 때를 말한다(아침 수업 전, 점심, 저녁 먹고, 사우나 다녀와서). 핀란드는 한국보다 겨울에 7시간, 여름(4~10월)에 6시간 늦다.
   - 통화 창에서 한국 시각 여섯 가운데 하나를 고르면, 그 시각이 되었을 때 전화가 온다(목표판). 엘리 쪽 시각이 맞으면 반갑게 받고 배운 핀란드어 낱말 하나를 다시 묻는다.
   - 엘리 쪽이 한밤이거나 수업 중이면 못 받는다(다음 날 "미안, 자고 있었어" 문자). 잘 통하면 엘리 친밀 +2(낱말까지 맞히면 +3).
   이벤트 elliCall {ok, slot, fin, word}
   API: KRPG.elliCall = {offer(), slots(), pick(kstHour), ring(), answer(i), fin(kstHour, month), quiz(), cur(), WANTS, state}  저장 "kaist.ellicall.v1"  끄기 ?ellicall=0, 시험 ?elliany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]ellicall=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.ellicall.v1", ANY = /[?&]elliany=1\b/.test(location.search), GAP = 10;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  // 엘리가 편한 때(핀란드 시각 [시작, 끝))
  const WANTS = [
    [[7, 9], ["아침 수업 가기 전", "before my morning class"]],
    [[12, 14], ["점심", "at lunch"]],
    [[18, 20], ["저녁 먹고 난 뒤", "after dinner"]],
    [[20, 22], ["사우나 다녀온 뒤", "after the sauna"]]
  ];
  let S = { cur: null, next: 0, n: 0, ok: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // 한국 시각 → 핀란드 시각(여름 4~10월 -6, 겨울 -7)
  const lag = month => (month >= 4 && month <= 10 ? 6 : 7);
  const fin = (kst, month) => (kst - lag(month) + 24) % 24;

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, mon = () => K.clock?.calendar?.month ?? 3;
    const away = () => ANY || !!K.langEx?.state?.done;
    // 엘리에게 배운 낱말(campus-langex.js MEETS 끝 칸 [핀란드어, 뜻, 영어])로 퀴즈: 정답 하나와 다른 낱말 뜻 둘
    const WORDS = () => (K.langEx?.MEETS || []).map(m => m[m.length - 1]).filter(w => Array.isArray(w) && w.length >= 3);
    function quiz(c) {
      const all = WORDS(); if (all.length < 3) return null;
      const learned = all.filter(w => (K.langEx?.state?.words || []).includes(w[0])), pool = learned.length ? learned : all;
      const w = pool[c.q % pool.length], others = all.filter(x => x !== w).sort((a, b) => mix(c.day + a[0]) - mix(c.day + b[0])).slice(0, 2);
      return [w[0], [w, ...others].map(x => [x[1], x[2]])];
    }
    function offer() {
      if (!away() || S.cur) return null;
      const w = mix("elli:" + d()) % WANTS.length;
      S.cur = { w, day: d(), slot: null, q: mix("elliq:" + d()), rang: false }; S.next = d() + GAP; save();
      K.toast?.(L(`🌍 엘리: "이번에 영상 통화 할래? 나는 핀란드 시간으로 ${P(WANTS[w][1])} 시간이 편해!"`, `🌍 Elli: "Video call soon? I'm free ${P(WANTS[w][1])}, Finnish time!"`), true);
      K.refreshGoals?.(); return S.cur;
    }
    // 고를 한국 시각 여섯: 맞는 것 하나 이상, 나머지는 섞음
    function slots() {
      const c = S.cur; if (!c) return [];
      const [a] = WANTS[c.w][0], good = (a + lag(mon())) % 24;
      const pool = [good, (good + 6) % 24, (good + 12) % 24, (good + 3) % 24, (good + 9) % 24, (good + 16) % 24];
      return pool.sort((x, y) => mix(c.day + ":" + x) - mix(c.day + ":" + y));
    }
    const fits = (kst, c) => { const f = fin(kst, mon()), [a, b] = WANTS[c.w][0]; return f >= a && f < b; };
    function pick(kst) {
      const c = S.cur; if (!c || c.slot != null || !slots().includes(kst)) return null;
      c.slot = kst; c.at = d() + (h() >= kst + 1 ? 1 : 0); save(); K.refreshGoals?.(); return { slot: kst, at: c.at };
    }
    function ring() {
      const c = S.cur; if (!c || c.slot == null || c.rang) return;
      c.rang = true; save();
      if (fits(c.slot, c)) { K.toast?.(L("🌍 엘리한테서 영상 통화가 왔어요!", "🌍 Elli is video calling!"), true); pending = true; }
      else {
        const f = fin(c.slot, mon());
        S.cur = null; S.n++; S.last = { ok: false, day: d() }; save();
        K.emit("elliCall", { ok: false, slot: c.slot, fin: f });
        setTimeout(() => K.toast?.(f < 7 || f >= 23 ? L(`🌍 엘리: "미안, 그때 핀란드는 ${f ? "새벽 " + f : "밤 12"}시라 자고 있었어 😴"`, `🌍 Elli: "Sorry, it was ${f || 12} a.m. here, I was asleep 😴"`) : L(`🌍 엘리: "미안, 그때 핀란드는 ${f}시라 바빴어. 다음엔 꼭!"`, `🌍 Elli: "Sorry, it was ${f}:00 here and I was busy. Next time for sure!"`)), 1500);
        K.refreshGoals?.();
      }
    }
    function answer(i) {
      const c = S.cur; if (!c || !c.rang || !(i >= 0 && i < 3)) return null;
      const word = quiz(c)?.[0], right = i === 0;
      S.cur = null; S.n++; S.ok++; S.last = { ok: true, day: d(), word }; save();
      const ls = K.langEx?.state; if (ls) { ls.close = (ls.close || 0) + (right ? 3 : 2); try { localStorage.setItem("kaist.langex.v1", JSON.stringify(ls)); } catch (e) {} }
      K.emit("elliCall", { ok: true, slot: c.slot, fin: fin(c.slot, mon()), word: right });
      K.refreshGoals?.(); return { right };
    }
    let dialog = null, pending = false;
    function show(msg) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "ellicall"; document.body.append(dialog); }
      const c = S.cur, parts = [el("h2", null, L("🌍 엘리와 영상 통화", "🌍 Video call with Elli"))];
      if (msg) for (const m of [].concat(msg)) parts.push(el("p", "say", m));
      const hh = Math.floor(K.clock?.minutes ?? 0) % 1440, kh = Math.floor(hh / 60), km = String(hh % 60).padStart(2, "0");
      if (c && c.rang) {
        const Q = quiz(c) || ["kiitos", [["고마워", "thanks"], ["안녕", "hi"], ["친구", "friend"]]];
        parts.push(el("p", null, L("화면 너머로 엘리가 손을 흔든다. 창밖으로 호수가 보인다.", "Elli waves through the screen. A lake outside the window.")));
        parts.push(el("p", "say", L(`엘리: "내가 가르쳐 준 말 기억해? '${Q[0]}'는 무슨 뜻이었지?"`, `Elli: "Remember what I taught you? What does '${Q[0]}' mean?"`)));
        const order = [0, 1, 2].sort((a, b) => mix(c.day + Q[0] + a) - mix(c.day + Q[0] + b));
        for (const i of order) { const b = btn(P(Q[1][i]), () => { const r = answer(i); show(r?.right ? L(`엘리: "맞아! 한국 가면 또 언어 교환하자."`, `Elli: "Right! Let's do language exchange again when I visit."`) : L(`엘리: "아깝다! 정답은 '${P(Q[1][0])}'. 다음 통화 때 또 물어볼 거야."`, `Elli: "So close! It's '${P(Q[1][0])}'. I'll quiz you again next call."`)); }); b.dataset.ans = i; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b); }
      } else if (c && c.slot == null) {
        parts.push(el("p", null, L(`엘리가 편한 때: 핀란드 시간 ${P(WANTS[c.w][1])} (${WANTS[c.w][0][0]}~${WANTS[c.w][0][1]}시)`, `Elli is free ${P(WANTS[c.w][1])}, Finnish time (${WANTS[c.w][0][0]}:00-${WANTS[c.w][0][1]}:00)`)));
        parts.push(el("p", null, L(`지금 한국 ${kh}:${km}, 핀란드는 한국보다 ${lag(mon())}시간 늦어요.`, `It's ${kh}:${km} in Korea now. Finland is ${lag(mon())} hours behind.`)));
        parts.push(el("p", null, L("한국 시각으로 언제 통화할까?", "When should you call, Korea time?")));
        const r = el("div", "row"); for (const s of slots()) { const b = btn(`${s}:00`, () => { const p = pick(s); show(L(`${p.at > d() ? "내일" : "오늘"} ${s}시에 통화하기로 했어요.`, `Call set for ${s}:00 ${p.at > d() ? "tomorrow" : "today"}.`)); }); b.dataset.slot = s; r.append(b); } parts.push(r);
      } else if (c) parts.push(el("p", null, L(`${c.slot}시에 엘리가 전화할 거예요.`, `Elli will call at ${c.slot}:00.`)));
      else parts.push(el("p", null, L("엘리가 연락하면 여기서 통화 시각을 정해요.", "When Elli texts, set the call time here.")));
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    let tick = 0;
    K.onFrame?.(dt => {
      tick += dt || 0; if (tick < 1) return; tick = 0;
      const c = S.cur;
      if (c && c.slot != null && !c.rang && (d() > c.at || (d() === c.at && h() >= c.slot))) ring();
      if (c && !c.rang && !ANY && d() > c.day + 3) { S.cur = null; save(); K.refreshGoals?.(); }
      if (!c && !ANY && away() && d() >= S.next && h() >= 9 && h() < 22) offer();
      if (pending && !document.querySelector("dialog[open]:not(#ellicall)")) { pending = false; show(); }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null;
      return { urgent: c.rang, later: c.slot != null && !c.rang, ic: "🌍", color: "#6aa6d8", t: L("엘리와 영상 통화", "Video call with Elli"), m: c.rang ? L("전화 왔어요!", "Calling now!") : c.slot == null ? L("통화 시각 정하기(핀란드 시차)", "Pick a call time (Finland time difference)") : L(`${c.slot}시에 통화`, `Call at ${c.slot}:00`), go: () => show() };
    });
    K.elliCall = { offer, slots, pick, answer, fin, ring, open: () => show(), cur: () => S.cur, WANTS, quiz: () => S.cur && quiz(S.cur), get state() { return S; } };
  });
})();
