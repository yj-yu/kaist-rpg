/* campus-haramtour.js: 🐣 하람의 첫 안내. '새내기 하람'(freshman)과 친한 사이(우정 2단계)가 되고 마흔 날이 지나면, 하람이 견학 온 고등학생들 캠퍼스 안내를 맡았다며 떨린다고 한다. 한 번만.
   - 연습: 하람이 물어볼 만한 질문 넷에 같이 답을 맞춰 본다(셋 가운데 하나). 연습하면 우정 +3.
   - 안내 날(알린 날부터 나흘 뒤) 10~13시 캠퍼스에 있으면 안내하는 하람을 지켜본다. 연습에서 맞힌 만큼 하람이 잘 해낸다. 우정 +5, 다 맞혔으면 +2 더.
   - 친구 스토리의 "나중에 저도 누군가한테 그렇게 할게요"를 잇는다. why "haramtour".
   이벤트 haramTour {step: ask|practice|tour, score}
   API: KRPG.haramTour = {open(), offer(), practice(picks), tour(), quiz(), QS, state}  저장 "kaist.haramtour.v1"  끄기 ?haramtour=0, 시험 ?haramany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]haramtour=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.haramtour.v1", ANY = /[?&]haramany=1\b/.test(location.search), WHO = "freshman";
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const B = { lib: ["학술문화관", "Academic Cultural Complex"], food: ["학생식당", "Student Cafeteria"], hall: ["대강당", "Auditorium"], main: ["본관", "Main Building"], stage: ["노천극장", "Open-air Theater"], dorm: ["아름관", "Areum Hall"], staff: ["교직원회관", "Faculty Club"] };
  // 질문, 정답, 틀린 것 둘
  const QS = [
    [["책 빌리고 밤새 공부하는 큰 도서관은 어디예요?", "Where's the big library for borrowing books and studying all night?"], "lib", ["main", "dorm"]],
    [["점심은 어디서 먹어요?", "Where do we eat lunch?"], "food", ["stage", "lib"]],
    [["입학식이랑 졸업식은 어디서 해요?", "Where are the entrance and graduation ceremonies?"], "hall", ["food", "dorm"]],
    [["행정 일 보러 가는 곳은요?", "Where do you go for admin stuff?"], "main", ["hall", "stage"]],
    [["봄 축제 공연은 어디서 봐요?", "Where do we watch the spring festival shows?"], "stage", ["main", "lib"]],
    [["기숙사 이름 하나만 알려 주세요!", "Tell me the name of one dorm!"], "dorm", ["staff", "hall"]]
  ];
  let S = { at: -1, practiced: false, score: 0, done: false };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = () => K.specials?.info?.(WHO)?.name || L("새내기 하람", "Haram the freshman"), emo = () => K.specials?.info?.(WHO)?.emoji || "🐣";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const tourDay = () => S.at + 4;
    const quiz = () => QS.map((_, i) => i).sort((a, b) => mix(S.at + ":hq" + a) - mix(S.at + ":hq" + b)).slice(0, 4);
    const active = () => S.at >= 0 && !S.done;
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save(); K.emit("haramTour", { step: "ask", score: 0 });
      return true;
    }
    function practice(picks) {
      if (!active() || S.practiced || d() > tourDay() || !Array.isArray(picks) || picks.length !== 4) return null;
      const q = quiz(), hits = q.map((i, k) => picks[k] === QS[i][1]);
      S.practiced = true; S.score = hits.filter(Boolean).length; save();
      K.bonds?.add?.(WHO, 3, "haramtour");
      K.emit("haramTour", { step: "practice", score: S.score });
      return { score: S.score, hits, q };
    }
    function tour() {
      if (!active() || d() !== tourDay() && !ANY) return null;
      if (!(ANY || (h() >= 10 && h() < 13)) || !onCampus()) return null;
      S.done = true; save();
      K.bonds?.add?.(WHO, 5 + (S.score === 4 ? 2 : 0), "haramtour");
      K.rpg?.addXP?.(50, L("하람의 첫 안내", "Haram's first tour"));
      K.emit("haramTour", { step: "tour", score: S.score });
      return { score: S.score };
    }
    // 서운함 없이 끝: 안내 날이 지나면 하람이 결과를 문자로
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at < 0) {
        if (!ready() || (!ANY && (d() < 40 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
        if (offer()) open();
        return;
      }
      if (active() && !ANY && d() > tourDay()) { S.done = true; save(); K.toast?.(`${emo()} ${nm()}: ${L("\"어제 안내 잘 끝났어요! 선배 없어서 떨렸지만 알려 준 대로 했어요.\"", "\"Yesterday's tour went fine! I was nervous without you, but I did it the way you showed me.\"")}`); }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      if (d() === tourDay() || ANY && S.practiced) return { ic: "🐣", color: "#ffb703", t: L("하람의 첫 안내", "Haram's first tour"), m: L("오늘 10~13시, 캠퍼스에서 지켜보기", "Today 10:00-13:00, watch on campus"), go: () => open() };
      if (!S.practiced) return { ic: "🐣", color: "#ffb703", t: L("하람과 안내 연습", "Tour practice with Haram"), m: L(`안내 날까지 ${tourDay() - d()}일`, `${tourDay() - d()} days until the tour`), go: () => open(), later: true };
      return null;
    });
    let dialog = null, picks = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "haramtour"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🐣 하람의 첫 안내", "🐣 Haram's first tour"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { picks = null; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.at < 0) { parts.push(el("p", null, L("하람과 더 친해지면 부탁이 올지도 몰라요.", "Get closer to Haram and a request might come."))); return fin(); }
      if (S.done) { parts.push(el("p", null, L(`${emo()} ${nm()}: "다음 봄엔 제가 새내기들 길 알려 줄 거예요. 선배한테 배운 대로."`, `${emo()} ${nm()}: "Next spring I'll show the freshmen around. The way you taught me."`))); return fin(); }
      if (!S.practiced && d() <= tourDay()) {
        if (!picks) {
          parts.push(el("p", "say", L(`${emo()} ${nm()}: "선배! 저 견학 온 고등학생들 캠퍼스 안내를 맡았어요. 제가요! 떨려서 그런데 질문 연습 좀 같이 해 줄래요?"`, `${emo()} ${nm()}: "I've been asked to show visiting high schoolers around campus. Me! I'm so nervous. Can you practice the questions with me?"`)));
          const b = btn(L("👍 같이 연습하자", "👍 Let's practice"), () => { picks = []; open(); }); b.id = "haramtour-start"; parts.push(b);
          return fin();
        }
        const q = quiz(), i = q[picks.length], Q = QS[i];
        parts.push(el("p", "sub", L(`연습 ${picks.length + 1}/4`, `Practice ${picks.length + 1}/4`)), el("p", "say", `🧑‍🎓 ${P(Q[0])}`));
        const opts = [Q[1], ...Q[2]], sh = mix(S.at + ":ho" + picks.length) % 3;
        for (let j = 0; j < 3; j++) { const k = opts[(j + sh) % 3]; const b = btn(`🏫 ${P(B[k])}`, () => {
          picks = [...picks, k]; if (picks.length < 4) return open();
          const r = practice(picks); picks = null; if (!r) return open();
          const p = el("div");
          r.q.forEach((qi, n) => p.append(el("p", r.hits[n] ? "say" : "sub", `${r.hits[n] ? "✔" : "✖"} ${P(QS[qi][0])} ${P(B[QS[qi][1]])}`)));
          p.append(el("p", "say", `${emo()} ${nm()}: ${r.score === 4 ? L("\"다 외웠어요! 이제 덜 떨려요.\"", "\"Got them all! I'm less nervous now.\"") : L("\"헷갈린 건 손바닥에 적어 갈게요.\"", "\"I'll write the tricky ones on my palm.\"")}`), el("p", "sub", L(`안내 날은 ${tourDay() - d()}일 뒤 10~13시예요.`, `The tour is in ${tourDay() - d()} days, 10:00-13:00.`)));
          open(p);
        }); b.dataset.ans = k; parts.push(b); }
        return fin();
      }
      if ((d() === tourDay() || ANY) && (ANY || (h() >= 10 && h() < 13)) && onCampus()) {
        parts.push(el("p", null, L("본관 앞, 노란 깃발을 든 하람 뒤로 교복 입은 학생들이 줄지어 걷는다.", "In front of the main building, uniformed students file along behind Haram and a yellow flag.")));
        const b = btn(L("👀 멀리서 지켜보기", "👀 Watch from a distance"), () => {
          const r = tour(); if (!r) return open();
          const p = el("div"); p.id = "haramtour-done";
          p.append(el("p", "say", r.score === 4 ? L("질문마다 하람이 막힘없이 답한다. 고등학생 하나가 \"저도 여기 오고 싶어요\" 한다. 하람이 이쪽을 보고 몰래 엄지를 든다.", "Haram answers every question without a hitch. One student says, \"I want to come here too.\" Haram glances your way and sneaks a thumbs-up.") : r.score >= 2 ? L("한 번 말이 꼬였지만 하람이 웃으며 넘긴다. 끝나고 학생들이 박수를 친다.", "Haram trips over one answer but laughs it off. The students clap at the end.") : L("하람이 길을 헷갈려 멈칫한다. 눈이 마주쳐 손가락으로 방향을 알려 줬다. 하람이 무사히 마친다.", "Haram freezes at a wrong turn. Your eyes meet and you point the way. Haram finishes safely.")));
          p.append(el("p", "say", `${emo()} ${nm()}: ${L("\"선배가 저한테 해 준 거, 오늘 제가 처음으로 누군가한테 했어요.\"", "\"What you did for me, today I did it for someone else for the first time.\"")}`));
          open(p);
        }); b.id = "haramtour-watch"; parts.push(b);
        return fin();
      }
      parts.push(el("p", null, L(`안내 날은 ${Math.max(0, tourDay() - d())}일 뒤, 10~13시 캠퍼스예요.`, `The tour is in ${Math.max(0, tourDay() - d())} days, 10:00-13:00 on campus.`)));
      fin();
    }
    K.haramTour = { open, offer, practice, tour, quiz, QS, get state() { return S; } };
  });
})();
