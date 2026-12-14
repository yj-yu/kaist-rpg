/* campus-urpconf.js: 🪧 URP 포스터를 들고 학술대회 학부생 세션에 서기. URP 포스터 발표(urpPoster) 10일 뒤 사수가 알려 준다.
   - 도룡 컨벤션센터(doryong-sinseong 300m), 평일 13~17시, 알림 뒤 7일 안. 연구실마다 한 번.
   - 포스터 앞에 다섯 사람이 차례로 온다: 아이와 아빠, 다른 학교 대학원생, 회사 연구원, 심사 교수, 학교 신문 기자.
     사람마다 반기는 대답이 다르다(아이는 쉬운 비유, 대학원생은 솔직한 한계와 다음 계획, 회사는 숫자, 교수는 놀랐던 결과 이야기, 기자는 한 문장).
     대답 셋 가운데 가장 맞는 것 2점, 그럭저럭 1점, 어긋나면 0점. 회사 연구원에게 잘 답하면 명함, 8점 이상에 교수 질문을 잘 받으면 학부생 발표상.
   이벤트 urpConf {lab, score, award, card, first}
   API: KRPG.urpConf = {open(), start(), answer(k), cur(), VIS, state}  저장 "kaist.urpconf.v1"  끄기 ?urpconf=0, 시험 ?urpconfany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]urpconf=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.urpconf.v1", ANY = /[?&]urpconfany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 연구실마다 쉬운 비유와 숫자, 놀란 결과
  const LAB = {
    sat: { like: ["\"우주에서 오는 아주 작은 속삭임을, 시끄러운 교실에서 알아듣는 방법을 찾는 거예요.\"", "\"It's like learning to hear a tiny whisper from space in a noisy classroom.\""],
      num: ["\"잡음을 30% 줄였고, 지상국 안테나를 바꾸지 않아도 돼서 비용이 거의 안 들어요.\"", "\"We cut noise by 30%, and you don't need new ground antennas, so it costs almost nothing.\""],
      one: ["\"작은 위성 목소리를 더 또렷하게 듣는 법을 찾았어요.\"", "\"We found a way to hear small satellites more clearly.\""],
      jargon: ["\"신호 대 잡음비 기반 적응형 필터링과 다변량 회귀 분석을 통해서...\"", "\"Through adaptive filtering on the signal-to-noise ratio and multivariate regression...\""],
      wow: ["\"비 오는 날 신호가 오히려 깨끗했어요. 처음엔 장비 고장인 줄 알고 사흘을 다시 쟀어요.\"", "\"The signal was cleaner on rainy days. I thought the gear was broken and re-measured for three days.\""] },
    wind: { like: ["\"자전거 탈 때 바람이 헬멧 뒤에서 소용돌이치거든요. 그 소용돌이를 작게 만드는 모양을 찾았어요.\"", "\"Wind swirls behind your helmet when you ride. We looked for a shape that makes that swirl smaller.\""],
      num: ["\"뒤쪽 모양만 바꿔서 공기 저항이 8% 줄었고, 무게는 그대로예요.\"", "\"Changing only the back cut drag by 8% with no added weight.\""],
      one: ["\"헬멧 뒤쪽 모양만 바꿔도 바람을 덜 맞아요.\"", "\"Just reshaping the back of a helmet lets you cut through the wind.\""],
      jargon: ["\"후류 박리점 제어를 통한 항력 계수 저감과 레이놀즈 수 의존성 분석을...\"", "\"By controlling wake separation to reduce the drag coefficient, and analyzing Reynolds-number dependence...\""],
      wow: ["\"구멍을 더 뚫으면 시원하고 빠를 줄 알았는데, 세 개를 넘으면 오히려 느려졌어요.\"", "\"We thought more vents meant cooler and faster. Past three, it got slower.\""] },
    base: { like: ["\"오래된 저울로 다시 재 보는 거예요. 옛날 저울이 틀렸는지, 우리가 틀렸는지.\"", "\"We re-weigh things on an old scale. Was the old scale wrong, or are we?\""],
      num: ["\"옛 장비 값과 새 장비 값 차이가 2% 안이라서, 실습용으로 다시 쓸 수 있어요. 한 대에 수백만 원 아껴요.\"", "\"Old and new readings agree within 2%, so the old gear can go back into teaching labs. That saves millions of won per unit.\""],
      one: ["\"버려질 뻔한 옛 장비가 아직 정확하다는 걸 보였어요.\"", "\"We showed that old equipment nearly thrown out is still accurate.\""],
      jargon: ["\"교정 곡선의 계통 오차를 불확도 전파로 분해해서...\"", "\"By decomposing systematic calibration-curve error through uncertainty propagation...\""],
      wow: ["\"20년 전 실험 노트에 적힌 값이 우리 값과 소수점 셋째 자리까지 같았어요. 노트 쓴 분 글씨가 엄청 반듯했고요.\"", "\"A value in a 20-year-old lab notebook matched ours to three decimals. Whoever wrote it had beautifully neat handwriting.\""] }
  };
  // 다섯 사람: [누구, 질문, 대답 셋 [종류, 점수]]. 종류는 like/num/wow 또는 일반 대답
  const GEN = {
    honest: ["\"맞아요, 아직 적어요. 그래서 다음 학기에 열 배로 늘려 다시 재 볼 계획이에요.\"", "\"You're right, it's small. Next term we plan to re-run it at ten times the size.\""],
    defend: ["\"충분합니다. 저희 실험실에선 늘 이렇게 해요.\"", "\"It's enough. That's how our lab always does it.\""],
    oversell: ["\"네, 이걸로 업계 판도가 바뀔 거예요.\"", "\"Yes, this will change the whole industry.\""],
    vague: ["\"음, 언젠가는 쓸 수 있지 않을까요?\"", "\"Hmm, maybe someday?\""],
    read: ["(포스터 첫 줄부터 소리 내어 읽는다)", "(Reads the poster aloud from the first line)"],
    ramble: ["\"그게요, 처음에 사수님이 주제를 주셨을 때부터 이야기하자면...\"", "\"Well, if I start from when my mentor first gave me the topic...\""]
  };
  const VIS = [
    { id: "kid", ic: "🧒", n: ["아이와 아빠", "A kid and their dad"], q: ["\"이거 왜 해요?\"", "\"Why are you doing this?\""], a: [["like", 2], ["one", 1], ["jargon", 0]] },
    { id: "rival", ic: "🎓", n: ["다른 학교 대학원생", "A grad student from another school"], q: ["\"표본이 너무 적지 않아요? 믿을 만해요?\"", "\"Isn't your sample too small? Can we trust this?\""], a: [["honest", 2], ["oversell", 0], ["defend", 0]] },
    { id: "industry", ic: "🏭", n: ["회사 연구원", "A company researcher"], q: ["\"현장에서 바로 쓸 수 있어요? 얼마나 좋아져요?\"", "\"Can we use this in the field? How much better is it?\""], a: [["num", 2], ["vague", 0], ["oversell", 1]] },
    { id: "judge", ic: "🧑‍🏫", n: ["심사 교수", "A judging professor"], q: ["\"하면서 가장 놀랐던 결과는 뭐였어요?\"", "\"What result surprised you the most?\""], a: [["wow", 2], ["read", 0], ["honest", 1]] },
    { id: "press", ic: "📰", n: ["학교 신문 기자", "A campus paper reporter"], q: ["\"한 문장으로 말하면요?\"", "\"Can you say it in one sentence?\""], a: [["one", 2], ["ramble", 0], ["like", 1]] }
  ];
  const text = (lab, kind) => LAB[lab]?.[kind] || GEN[kind];
  let S = { pend: null, done: {}, n: 0, awards: 0, cards: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, done: o.done || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 14, wd = () => K.clock?.calendar?.weekday ?? 2;
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300; };
    const isTime = () => ANY || (wd() >= 1 && wd() <= 5 && h() >= 13 && h() < 17);
    const open_ = () => !!S.pend && (ANY || d() >= S.pend.day);
    const labName = lab => P(K.urp?.LABS?.[lab]?.n || ["연구실", "Lab"]);
    const mentor = lab => K.urp?.LABS?.[lab]?.mentor;
    const nm = id => K.specials?.info?.(id)?.name || L("사수", "your mentor");
    K.on("urpPoster", e => { if (!e?.lab || S.done[e.lab] != null || S.pend) return; S.pend = { lab: e.lab, day: d() + 10, told: false }; save(); });
    K.onFrame?.(() => {
      const p = S.pend; if (!p || S.cur) return;
      if (!p.told && d() >= p.day) { p.told = true; save(); K.toast?.("🪧 " + L(`${nm(mentor(p.lab))}: "학술대회 학부생 세션에 네 포스터 자리 받았어. 이번 주 평일 오후 도룡 컨벤션센터!"`, `${nm(mentor(p.lab))}: "Your poster got a spot in the undergrad session. Weekday afternoon this week at the Doryong convention center!"`)); }
      if (!ANY && d() > p.day + 7) { S.pend = null; save(); }
    });
    function start() {
      if (S.cur || !open_() || !near() || !isTime()) return null;
      const lab = S.pend.lab;
      S.cur = { lab, i: 0, pts: [], order: VIS.map((_, k) => [0, 1, 2].map(j => [mix("uc" + d() + k + ":" + j), j]).sort((a, b) => a[0] - b[0]).map(x => x[1])) };
      S.pend = null; save(); return S.cur;
    }
    const cur = () => S.cur;
    // k: 그 사람 대답 목록 a의 번호(원래 번호)
    function answer(k) {
      const c = S.cur; if (!c || c.i >= VIS.length) return null;
      const v = VIS[c.i], a = v.a[k]; if (!a) return null;
      c.pts.push(a[1]); c.i++; save();
      if (c.i >= VIS.length) return end();
      return { pts: a[1] };
    }
    function end() {
      const c = S.cur; S.cur = null; S.n++;
      const score = c.pts.reduce((x, y) => x + y, 0), card = c.pts[2] === 2, award = score >= 8 && c.pts[3] === 2, first = S.n === 1;
      if (card) S.cards++; if (award) S.awards++;
      S.done[c.lab] = score; S.last = { day: d(), lab: c.lab, score, card, award, pts: c.pts }; save();
      K.clock?.advance?.(120);
      K.rpg?.addXP?.(40 + score * 12 + (award ? 100 : 0), L("학술대회 포스터", "Conference poster"));
      const m = mentor(c.lab); if (m && K.specials?.state?.met?.[m]) K.bonds?.add?.(m, award ? 5 : 3, "urpconf");
      K.emit("urpConf", { lab: c.lab, score, award, card, first });
      return { done: true, score, award, card };
    }

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "urpconf"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪧 학술대회 포스터 세션", "🪧 Conference poster session")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const RE = [["고개를 갸웃하고 지나간다.", "They tilt their head and move on."], ["\"아, 네.\" 하고 다음 포스터로 간다.", "\"Ah, okay,\" and they head to the next poster."], ["눈이 반짝인다. \"오, 재밌네요!\"", "Their eyes light up. \"Oh, that's interesting!\""]];
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const c = S.cur;
      if (c) {
        const v = VIS[c.i];
        parts.push(el("p", "sub", `${labName(c.lab)}, ${L(`방문객 ${c.i + 1}/5`, `Visitor ${c.i + 1}/5`)}`));
        parts.push(el("p", null, `${v.ic} ${P(v.n)}: ${P(v.q)}`));
        for (const j of c.order[c.i]) { const kind = v.a[j][0], b = btn(P(text(c.lab, kind)), () => { const z = answer(j); if (!z) return; note = `${v.ic} ` + P(RE[v.a[j][1]]) + (z.done ? " " + L(`세션 끝. ${z.score}/10점.`, `Session over. ${z.score}/10.`) + (z.card ? L(" 회사 연구원 명함을 받았다.", " You got the company researcher's card.") : "") + (z.award ? L(" 저녁에 학부생 발표상 발표, 네 이름이 불렸다!", " At the evening ceremony, your name is called for the undergrad presentation award!") : "") : ""); open(); }); b.dataset.ans = j; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b); }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`학술대회 ${S.n}번, 발표상 ${S.awards}, 명함 ${S.cards}`, `${S.n} conferences, ${S.awards} awards, ${S.cards} business cards`)));
      if (!S.pend) { parts.push(el("p", null, L("URP 포스터 발표를 마치면 사수가 학술대회 학부생 세션 자리를 알려 줘요.", "Finish a URP poster and your mentor will find you a spot in a conference undergrad session."))); return frame(parts); }
      if (!open_()) { parts.push(el("p", null, L(`${labName(S.pend.lab)} 포스터, ${S.pend.day - d()}일 뒤 학술대회에 나가요.`, `${labName(S.pend.lab)} poster goes to the conference in ${S.pend.day - d()} days.`))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("도룡 컨벤션센터에서 평일 13~17시, 일주일 안에.", "Doryong convention center, weekdays 13:00-17:00, within the week."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("학부생 세션은 평일 13~17시.", "The undergrad session runs weekdays 13:00-17:00."))); return frame(parts); }
      const go = btn(L("🪧 포스터 앞에 서기", "🪧 Stand by your poster"), () => { start(); open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪧", color: "#b5c99a", t: L("포스터 세션 중", "At the poster session"), m: L("이어서", "Continue"), go: open, urgent: true };
      if (!open_() || ANY) return null;
      return { ic: "🪧", color: "#b5c99a", t: L("학술대회 포스터 세션", "Conference poster session"), m: L(`도룡, 평일 13~17시, ${Math.max(0, S.pend.day + 7 - d())}일 남음`, `Doryong, weekdays 13-17, ${Math.max(0, S.pend.day + 7 - d())} days left`), go: open, urgent: S.pend.day + 7 - d() <= 2 };
    });
    K.urpConf = { open, start, answer, cur, VIS, get state() { return S; } };
  });
})();