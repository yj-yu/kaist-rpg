/* campus-docent.js: 🖼️ 둔산 미술관 꼬마 도슨트. 시내 이야기 하나(네 장). 둔산, 탄방 동네(260m), 화~일 10~18시.
   - 1장: 시립미술관 한 해설사(지어낸 인물)가 '대학생 도슨트의 날'에 설명할 사람을 찾는다. 전시는 지어낸 작가 셋의 그림.
   - 2장 그림 공부: 그림 셋의 설명 카드를 읽는다. 카드를 닫고 퀴즈 셋(보기 셋). 둘 이상 맞히면 통과, 아니면 내일 다시.
   - 3장 관람객 질문: 질문 셋에 대답을 고른다. 모르면 솔직하게 말하는 게 정답인 질문도 있다. 둘 이상이면 통과.
   - 4장 도슨트의 날: 다음 토요일 14~17시. 친구를 넷까지 부른다(+3). 도슨트 이름표(가방).
   이벤트 docentStep {ch}, docentDone {ids}
   API: KRPG.docent = {open(), accept(), study(), quiz(i), qa(i), tour(ids), WORKS, QUIZ, QA, state}  저장 "kaist.docent.v1"  끄기 ?docent=0, 시험 ?docentany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]docent=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.docent.v1", ANY = /[?&]docentany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 그림(지어낸 작가와 작품): [아이콘, 제목, 설명]
  const WORKS = [
    ["🌊", ["「갑천의 아침」", "\"Morning on the Gapcheon\""], ["강 작가가 칠십 년대에 그린 유화. 물안개 속 빨래하는 사람들. 강물 색에 하늘색을 하나도 안 쓰고 초록과 회색만 썼다.", "An oil painting by Kang from the 1970s. People doing laundry in the river mist. The water uses no blue at all, only greens and grays."]],
    ["🚂", ["「마지막 증기기관차」", "\"The Last Steam Train\""], ["목판화. 작가 오 씨가 대전역에서 마지막 증기기관차를 보고 판 것. 같은 판으로 딱 서른 장만 찍었다.", "A woodblock print. The artist Oh carved it after seeing the last steam train at Daejeon Station. Only thirty prints were made from the block."]],
    ["🔭", ["「별을 세는 연구원」", "\"The Researcher Counting Stars\""], ["대덕 연구단지 연구원이던 작가 서 씨의 수채화. 밤새 실험하다 창밖을 본 자기 모습. 별 개수가 정확히 대덕의 연구소 수와 같다고 작가가 말했다.", "A watercolor by Seo, once a researcher at Daedeok. A self-portrait gazing out the window after an all-night experiment. The artist said the stars match the number of institutes in Daedeok."]]
  ];
  // 퀴즈: [질문, 보기(0이 정답)]
  const QUIZ = [
    [["「갑천의 아침」의 강물에 쓰지 않은 색은?", "Which color is missing from the water in \"Morning on the Gapcheon\"?"], [["하늘색", "Blue"], ["초록", "Green"], ["회색", "Gray"]]],
    [["「마지막 증기기관차」는 몇 장 찍었을까?", "How many prints of \"The Last Steam Train\" were made?"], [["서른 장", "Thirty"], ["세 장", "Three"], ["삼백 장", "Three hundred"]]],
    [["「별을 세는 연구원」의 별 개수는 무엇과 같을까?", "What does the number of stars in \"The Researcher Counting Stars\" match?"], [["대덕의 연구소 수", "The number of institutes in Daedeok"], ["작가의 나이", "The artist's age"], ["대전의 구 수", "The number of districts in Daejeon"]]]
  ];
  // 관람객 질문: [누가, 질문, 대답(0이 좋은 대답)]
  const QA = [
    [["👧 어린이", "👧 A child"], ["\"왜 강이 파랗지 않아요?\"", "\"Why isn't the river blue?\""], [["\"아침 안개 낀 강을 자세히 보면 정말 초록빛, 잿빛이래. 작가는 본 대로 그렸대.\"", "\"If you look closely at a misty morning river, it really is green and gray. The artist painted what they saw.\""], ["\"작가가 파란 물감이 없었나 봐.\"", "\"Maybe the artist ran out of blue.\""], ["\"그건 어려운 질문이야.\"", "\"That's a hard question.\""]]],
    [["🧓 어르신", "🧓 An elderly visitor"], ["\"그 작가 오 씨, 우리 동네 살던 사람 같은데 아직 살아 계신가?\"", "\"That artist Oh, I think they lived in my neighborhood. Are they still alive?\""], [["\"그건 제가 확실히 몰라요. 해설사 선생님께 여쭤 보고 알려 드릴게요.\"", "\"I'm honestly not sure. I'll ask the head guide and let you know.\""], ["\"네, 정정하세요!\" (모르면서)", "\"Yes, doing great!\" (without knowing)"], ["\"그런 건 안 중요해요.\"", "\"That's not important.\""]]],
    [["🧑‍💻 직장인", "🧑‍💻 An office worker"], ["\"별 그림이요, 이거 진짜 연구소 수랑 같아요?\"", "\"The star painting, does it really match the number of institutes?\""], [["\"작가가 그렇게 말했대요. 같이 세어 볼까요?\"", "\"That's what the artist said. Want to count them together?\""], ["\"그냥 아무렇게나 찍은 점이에요.\"", "\"They're just random dots.\""], ["\"과학적으로 증명됐어요.\"", "\"It's been scientifically proven.\""]]]
  ];
  let S = { ch: 0, read: 0, qi: 0, ok: 0, failDay: -1, tourDay: -1, ids: [], done: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const shuf = (n, seed) => { const o = [...Array(n).keys()], r = mix(seed); for (let i = n - 1; i > 0; i--) { const j = (r >>> (i * 3)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 6;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const openNow = () => ANY || (wd() !== 1 && h() >= 10 && h() < 18);
    const ready = () => near() && openNow();
    const nextSat = () => { let k = (6 - wd() + 7) % 7; if (k === 0) k = 7; return d() + k; };
    const tourNow = () => ANY || (d() === S.tourDay && h() >= 14 && h() < 17);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.docent_badge) K.bag.ITEMS.docent_badge = { ic: "🪪", n: ["도슨트 이름표", "Docent name badge"], price: 0, buff: 10, d: ["'대학생 도슨트'라고 적힌 이름표. 달면 10분 동안 XP +10%.", "A badge that says 'Student Docent'. Wear it for +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    const step = ch => { S.ch = ch; save(); K.emit("docentStep", { ch }); };
    function accept() { if (S.ch !== 0 || !ready()) return false; step(1); return true; }
    function study() { if (S.ch !== 1 || !ready()) return false; S.read = 1; S.qi = 0; S.ok = 0; save(); return true; }
    function quiz(i) {
      if (S.ch !== 1 || !S.read || !ready() || (!ANY && S.failDay === d()) || i < 0 || i > 2) return null;
      const good = i === 0; if (good) S.ok++;
      S.qi++;
      const res = { good, want: QUIZ[S.qi - 1][1][0] };
      if (S.qi >= QUIZ.length) {
        res.end = true; res.pass = S.ok >= 2; S.qi = 0; S.ok = 0; S.read = 0;
        if (res.pass) { K.rpg?.addXP?.(25, L("그림 공부", "Studying the works")); step(2); } else { S.failDay = d(); save(); }
      } else save();
      return res;
    }
    function qa(i) {
      if (S.ch !== 2 || !ready() || i < 0 || i > 2) return null;
      const good = i === 0; if (good) S.ok++;
      S.qi++;
      const res = { good };
      if (S.qi >= QA.length) {
        res.end = true; res.pass = S.ok >= 2; S.qi = 0; S.ok = 0;
        if (res.pass) { S.tourDay = ANY ? d() : nextSat(); K.rpg?.addXP?.(25, L("관람객 질문", "Visitor questions")); step(3); } else save();
      } else save();
      return res;
    }
    function tour(ids) {
      if (S.ch !== 3 || !near() || !tourNow()) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 4);
      for (const id of ids) K.bonds?.add?.(id, 3, "docent");
      S.ids = ids; S.done = 1; reg(); K.bag?.add?.("docent_badge", 1);
      K.clock?.advance?.(120);
      K.life?.add?.("fun", 15); K.life?.add?.("social", 10 + ids.length * 5);
      K.rpg?.addXP?.(80 + ids.length * 10, L("도슨트의 날", "Docent day"));
      step(4);
      K.emit("docentDone", { ids });
      return { ids };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.done || S.ch === 0) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      const m = [null, L("그림 설명 카드 읽고 퀴즈, 화~일 10~18시", "Read the work cards and take the quiz, Tue-Sun 10:00-18:00"), L("관람객 질문 연습, 화~일 10~18시", "Practice visitor questions, Tue-Sun 10:00-18:00"), L(`도슨트의 날: ${Math.max(0, S.tourDay - d())}일 뒤 토요일 14~17시`, `Docent day: Saturday in ${Math.max(0, S.tourDay - d())} day(s), 14:00-17:00`)][S.ch];
      return q ? { ic: "🖼️", color: "#b5838d", later: S.ch === 3 && !tourNow(), t: L("둔산 미술관 꼬마 도슨트", "Rookie docent at the Dunsan museum"), m, x: q.x, z: q.z, place: pname() } : null;
    });
    // 화면
    let dialog = null, sel = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "docent"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const say = t => el("p", "say", t);
    const col = b => { b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
    function open(last) {
      const parts = [el("h2", null, L("🖼️ 둔산 미술관 꼬마 도슨트", "🖼️ Rookie docent at the Dunsan museum"))];
      if (last) parts.push(last);
      if (S.done) { parts.push(el("p", null, L("미술관 안내판 아래에 '대학생 도슨트 해설, 매달 첫 토요일'이라는 종이가 새로 붙었다.", "A new sign under the museum board: 'Student docent tours, first Saturday of every month.'"))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 시립미술관에서 열어요. 화~일 10~18시.`, `Open this at the city art museum in ${pname()}. Tue-Sun 10:00-18:00.`))); return frame(parts); }
      if (S.ch === 3) {
        if (!tourNow()) { parts.push(el("p", null, L(`도슨트의 날은 ${Math.max(0, S.tourDay - d())}일 뒤 토요일 14~17시예요.`, `Docent day is Saturday in ${Math.max(0, S.tourDay - d())} day(s), 14:00-17:00.`))); return frame(parts); }
        parts.push(el("p", null, L("전시실 입구에 관람객 스무 명이 모였다. 한 해설사님이 마이크를 건넨다. 맨 앞에서 들을 친구를 넷까지 불러요.", "Twenty visitors gather at the gallery entrance. Guide Han hands you the mic. Call up to four friends to stand in front.")));
        const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of friends().slice(0, 8)) { const on = sel.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < 4 ? [...sel, id] : sel; open(); }); b.dataset.mate = id; fb.append(b); }
        parts.push(fb);
        const g = btn(L("🎤 해설 시작", "🎤 Begin the tour"), () => { const r = tour(sel); if (!r) return; sel = []; const p = el("div"); p.id = "docent-done"; p.append(say(L("강물 그림 앞에서 아이가 \"초록이다!\" 하고 외치고, 판화 앞에선 어르신이 \"서른 장 중에 하나네\" 하고 고개를 끄덕인다. 마지막 별 그림 앞에서 다 같이 별을 센다.", "At the river painting a child shouts \"It's green!\", at the print a grandpa nods, \"One of the thirty.\" At the star painting everyone counts stars together."))); for (const id of r.ids) p.append(el("p", "sub", L(`${nm(id)}: "너 말하는 거 듣다가 나도 미술관 회원 가입함."`, `${nm(id)}: "Listening to you, I signed up for a museum membership."`))); p.append(el("p", "sub", L("🪪 도슨트 이름표를 가방에 넣었다.", "🪪 Docent name badge added to your bag."))); open(p); });
        g.dataset.step = "tour"; g.style.marginTop = "6px"; parts.push(g);
        return frame(parts);
      }
      if (!openNow()) { parts.push(el("p", null, L("미술관은 화~일 10~18시에 열어요.", "The museum is open Tue-Sun 10:00-18:00."))); return frame(parts); }
      if (S.ch === 0) {
        parts.push(el("p", null, L("시립미술관 로비. 한 해설사님이 포스터를 붙이다 돌아본다. \"다음 주 '대학생 도슨트의 날'에 설명해 줄 학생이 갑자기 못 온대요. 대전 작가 셋 그림인데... 혹시 해 볼래요?\"", "The city art museum lobby. Guide Han turns from pinning up a poster. \"The student who was going to guide on 'Student Docent Day' next week just dropped out. Three Daejeon artists... want to give it a try?\"")));
        const b = btn(L("🖼️ 해 볼게요", "🖼️ I'll give it a try"), () => { if (accept()) open(say(L("한 해설사님: \"좋아요! 먼저 설명 카드부터 읽어요. 외운 다음 카드 덮고 퀴즈.\"", "Guide Han: \"Great! Read the work cards first. Memorize them, then cards down for a quiz.\""))); }); b.dataset.step = "accept"; parts.push(b);
      } else if (S.ch === 1) {
        if (!ANY && S.failDay === d()) { parts.push(el("p", null, L("머리가 꽉 찼다. 내일 다시 공부해요.", "Your head is full. Study again tomorrow."))); return frame(parts); }
        if (!S.read) {
          for (const w of WORKS) parts.push(el("p", null, `${w[0]} ${P(w[1])}: ${P(w[2])}`));
          const b = btn(L("📕 카드 덮고 퀴즈", "📕 Cards down, start the quiz"), () => { study(); open(); }); b.dataset.step = "study"; parts.push(b);
        } else {
          const Q = QUIZ[S.qi];
          parts.push(el("p", "sub", `${S.qi + 1}/${QUIZ.length}`), el("p", null, P(Q[0])));
          for (const j of shuf(3, `dq:${S.qi}:${d()}`)) { const b = col(btn(P(Q[1][j]), () => { const r = quiz(j); if (!r) return open(); open(say(r.end ? (r.pass ? L("한 해설사님: \"벌써 다 외웠네요! 이제 관람객 질문 연습.\"", "Guide Han: \"You've got it already! Now let's practice visitor questions.\"") : L("한 해설사님: \"내일 한 번 더 읽고 봐요.\"", "Guide Han: \"Read them once more tomorrow.\"")) : r.good ? L("맞았다!", "Correct!") : L(`아쉽다. 답은 ${P(r.want)}.`, `Close. The answer: ${P(r.want)}.`))); })); b.dataset.quiz = j; parts.push(b); }
        }
      } else if (S.ch === 2) {
        const Q = QA[S.qi];
        parts.push(el("p", "sub", L(`관람객 질문 ${S.qi + 1}/${QA.length} (한 해설사님이 관람객 역을 한다)`, `Visitor question ${S.qi + 1}/${QA.length} (Guide Han plays the visitor)`)), el("p", null, `${P(Q[0])}: ${P(Q[1])}`));
        for (const j of shuf(3, `qa:${S.qi}:${d()}`)) { const b = col(btn(P(Q[2][j]), () => { const r = qa(j); if (!r) return; open(say(r.end ? (r.pass ? L("한 해설사님: \"모르는 걸 모른다고 하는 게 제일 어려운데, 잘했어요. 토요일에 봐요.\"", "Guide Han: \"Admitting what you don't know is the hardest part, and you did it. See you Saturday.\"") : L("한 해설사님: \"한 번 더 해 볼까요? 관람객 입장에서 생각해 봐요.\"", "Guide Han: \"Shall we go again? Think like a visitor.\"")) : r.good ? L("한 해설사님이 고개를 끄덕인다.", "Guide Han nods.") : L("한 해설사님: \"음, 관람객이 그 말 믿고 집에 가면 어떡해요?\"", "Guide Han: \"Hmm, what if the visitor goes home believing that?\""))); })); b.dataset.qa = j; parts.push(b); }
      }
      frame(parts);
    }
    K.docent = { open, accept, study, quiz, qa, tour, WORKS, QUIZ, QA, get state() { return S; } };
  });
})();
