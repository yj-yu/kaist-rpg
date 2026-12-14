/* campus-officehours.js: 🚪 교수님 면담 시간. 화, 목 15~17시, 이번 학기 전공 강의동(40m)에서 담당 교수님(이름 없는 인물) 면담. 한 주에 한 번.
   - 질문 셋 가운데 하나를 고른다: 콕 집은 질문(어느 단계가 왜 막히는지), 궁금한 질문(실제로 어떻게 쓰이는지), 막연한 질문이나 강의 계획서에 있는 질문.
   - 콕 집은 질문: 다음 시험 집중력 +8, 지력. 궁금한 질문: +4, 교수님 기억 +1, 지력. 막연한 질문: +2. 계획서 질문: 0(교수님 한숨).
   - 쌓은 집중력은 그 학기 다음 중간, 기말 시험 시작 때 더해진다(최대 +20, K.examFocusHooks). 교수님 기억이 3이 되면 학부연구생 이야기를 꺼내신다(한 번). 그 뒤 학부연구생을 시작하면 추천 덕에 첫 성과 +3(한 번).
   이벤트 officeHours {kind, bank, rapport}
   API: KRPG.officeHours = {open(), ask(k), hall(), take(kind), Q, state}  저장 "kaist.officehours.v1"  끄기 ?officehours=0, 시험 ?officeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]officehours=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.officehours.v1", ANY = /[?&]officeany=1\b/.test(location.search), SEM = 28, CAP = 20;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 질문: [글, 종류]
  const Q = {
    specific: [
      ["\"2주 차 증명에서 귀납 가정을 어디에 쓰는지 헷갈려요.\"", "\"I'm confused where the inductive hypothesis gets used in the week 2 proof.\""],
      ["\"과제 3번에서 경계 조건을 왜 0으로 두는지 모르겠어요.\"", "\"I don't get why the boundary condition is set to zero in problem 3.\""],
      ["\"예제 근삿값이 실제 값과 이만큼 달라도 되는 건가요?\"", "\"Is it okay that the example's approximation is this far from the real value?\""],
      ["\"이 식에서 부호가 바뀌는 단계를 따라가다 놓쳤어요.\"", "\"I lose track at the step where the sign flips in this equation.\""]
    ],
    curious: [
      ["\"이 방법이 실제 연구실에선 어떻게 쓰이나요?\"", "\"How is this method actually used in a lab?\""],
      ["\"교과서 말고 더 읽어 볼 만한 자료가 있을까요?\"", "\"Is there anything worth reading beyond the textbook?\""],
      ["\"이 개념을 처음 생각해 낸 사람은 뭘 풀려고 했던 거예요?\"", "\"What problem was the person who came up with this trying to solve?\""]
    ],
    vague: [
      ["\"그냥… 다 모르겠어요.\"", "\"I just… don't get any of it.\""],
      ["\"공부를 어떻게 해야 할지 모르겠어요.\"", "\"I don't know how I should study.\""]
    ],
    syllabus: [
      ["\"시험 범위가 어디까지예요?\"", "\"What does the exam cover?\""],
      ["\"출석 점수는 몇 퍼센트예요?\"", "\"What percent is attendance?\""]
    ]
  };
  const GAIN = { specific: 8, curious: 4, vague: 2, syllabus: 0 };
  const SAY = {
    specific: ["교수님이 화이트보드에 그림을 그리며 그 한 단계를 천천히 풀어 주셨다. 머릿속에 불이 켜졌다.", "The professor sketches on the whiteboard and walks through that one step slowly. A light goes on in your head."],
    curious: ["교수님 눈이 반짝였다. 자기 연구 얘기를 한참 하시고는 논문 하나를 출력해 주셨다.", "The professor's eyes light up. A long story about their own research, then a printed paper for you."],
    vague: ["\"어느 부분에서 막히는지 먼저 찾아 와요. 그래도 와 줘서 반가워요.\"", "\"Find exactly where you get stuck first. Still, glad you came.\""],
    syllabus: ["교수님이 조용히 강의 계획서를 가리키셨다. 얼굴이 화끈거린다.", "The professor silently points at the syllabus. Your face burns."]
  };
  let S = { week: -1, sem: -1, bank: 0, rapport: 0, told: 0, n: 0, good: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 3;
    const week = () => Math.floor(d() / 7), sem = () => Math.floor(d() / SEM);
    const halls = () => (K.buildings || []).filter(b => b?.b?.k === "lecture" && b.c && b.b.d);
    const hall = () => { const ls = halls(); return ls.length ? ls[mix("oh:" + sem()) % ls.length] : null; };
    const bname = B => B ? L(B.b.n, B.b.en || B.b.n) : "";
    const near = () => { if (ANY) return true; const B = hall(), p = K.player?.pos; return !!(B && p && Math.hypot(B.c[0] - p.x, B.c[1] - p.z) < 40); };
    const openNow = () => ANY || ((wd() === 2 || wd() === 4) && h() >= 15 && h() < 17);
    const roll = () => { if (S.sem !== sem()) { S.sem = sem(); S.bank = 0; save(); } };
    // 오늘 보이는 질문 셋(섞어서): 콕 집은 것 하나, 궁금한 것 하나, 막연하거나 계획서 것 하나
    function choices() {
      const w = week(), pick = (k, salt) => [k, mix(salt + w) % Q[k].length];
      const third = mix("ohx" + w) % 2 ? "vague" : "syllabus";
      return [pick("specific", "ohs"), pick("curious", "ohc"), pick(third, "oht")].sort((a, b) => mix("oho" + w + a[0]) - mix("oho" + w + b[0]));
    }
    function ask(kind) {
      roll();
      if (S.week === week() || !near() || !openNow() || !GAIN.hasOwnProperty(kind) || !choices().some(c => c[0] === kind)) return null;
      S.week = week(); S.n++; S.bank = Math.min(CAP, S.bank + GAIN[kind]);
      if (kind === "curious") S.rapport++;
      if (kind === "specific" || kind === "curious") { S.good++; K.skills?.gain?.("int", 1); }
      S.last = { day: d(), kind }; save();
      K.rpg?.addXP?.(kind === "syllabus" ? 5 : 20, L("교수님 면담", "Office hours"));
      let urp = false;
      if (S.rapport >= 3 && !S.told) { S.told = 1; save(); urp = true; setTimeout(() => K.toast?.(L("🚪 교수님: \"학부연구생 해 볼 생각 있어요? 연구실 공고 한번 봐요. 추천은 내가 해 줄게요.\"", "🚪 Professor: \"Ever thought about undergrad research? Look at the lab openings. I'll recommend you.\""), true), 1500); }
      K.emit("officeHours", { kind, bank: S.bank, rapport: S.rapport });
      return { kind, bank: S.bank, urp };
    }
    function take(kind) { roll(); if (kind === "mock" || !S.bank) return 0; const b = S.bank; S.bank = 0; save(); return b; }
    (K.examFocusHooks = K.examFocusHooks || []).push(take);

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "officehours"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚪 교수님 면담 시간", "🚪 Office hours")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      roll();
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      parts.push(el("p", "sub", L(`다음 시험에 더할 집중력 +${S.bank} (최대 ${CAP}), 교수님 기억 ${S.rapport}`, `Focus saved for the next exam: +${S.bank} (max ${CAP}), professor remembers you: ${S.rapport}`)));
      if (S.week === week()) { parts.push(el("p", null, L("이번 주 면담은 다녀왔어요.", "You've been to office hours this week."))); return frame(parts); }
      if (!near() || !openNow()) { parts.push(el("p", null, L(`화, 목 15~17시, ${bname(hall())} 연구실 앞에서 교수님 면담을 할 수 있어요. 무엇을 물어볼지가 중요해요.`, `Tue and Thu 15:00-17:00, office hours outside the professor's office in ${bname(hall())}. What you ask matters.`))); return frame(parts); }
      parts.push(el("p", null, L("문을 두드리자 \"들어와요\" 소리가 났다. 무엇을 물어볼까?", "You knock. \"Come in.\" What will you ask?")));
      for (const [k, i] of choices()) { const b = btn(P(Q[k][i]), () => { const r = ask(k); if (r) note = P(SAY[k]); open(); }); b.dataset.q = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; parts.push(b); }
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      const H = hall(); if (!H || !B || B.b?.d !== H.b.d || !openNow() || S.week === week()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#oh-card")?.remove();
      const box = el("div", "fact"); box.id = "oh-card";
      const b = btn(L("🚪 교수님 면담", "🚪 Office hours"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.week === week() || !openNow() || ANY) return null;
      const B = hall(); if (!B) return null;
      return { ic: "🚪", color: "#b5c7e8", t: L("교수님 면담 시간", "Office hours"), m: L(`${bname(B)}, 17시까지`, `${bname(B)}, until 17:00`), x: B.c[0], z: B.c[1], go: near() ? open : undefined, later: true };
    });
    // 교수님 추천: 학부연구생을 시작하면 첫 성과 +3(한 번)
    K.on("urpJoin", () => {
      if (!S.told || S.rec) return; const c = K.urp?.state?.cur; if (!c) return;
      c.pts += 3; S.rec = 1; save(); try { localStorage.setItem("kaist.urp.v1", JSON.stringify(K.urp.state)); } catch (e) {}
      setTimeout(() => K.toast?.(L("✉️ 교수님 추천 메일이 먼저 와 있었다. 사수가 반갑게 맞아 준다. (연구 성과 +3)", "✉️ The professor's recommendation email got there first. Your mentor greets you warmly. (Research +3)"), true), 1200);
    });
    K.officeHours = { open, ask, hall, take, choices, Q, get state() { return S; } };
  });
})();
