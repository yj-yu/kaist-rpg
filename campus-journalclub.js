/* campus-journalclub.js: 🧐 과학 기사 허점 찾기 모임. 월요일 18~20시, 디지털인문사회과학부동(N4) 건물 카드에서 주마다 한 번.
   - 과학 기사, 연구 요약 셋을 읽고 가장 큰 허점을 고른다: 상관을 인과로 착각, 표본이 작거나 치우침, 비교군 없음, 좋은 결과만 골라 냄.
   - 맞히면 별. 답을 고르면 진행자가 더 나은 연구 설계를 한 줄로 알려 준다.
   - 친구(우정 1단계)와 오면 같이 읽다가 한 번 "이건 아닌 것 같아" 하고 틀린 보기 하나를 지워 준다(why journalclub, 우정 +2, 셋 다 맞히면 +3).
   - 연구 요약 열둘(지어낸 내용), 주마다 셋. pick(seed) 순수.
   이벤트 journalClub {right, friend, first}
   API: KRPG.journalClub = {open(), start(friend), answer(k), hint(), cur(), pick, STUDIES, FLAWS, state}  저장 "kaist.journalclub.v1"  끄기 ?journalclub=0, 시험 ?journalclubany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]journalclub=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.journalclub.v1", ANY = /[?&]journalclubany=1\b/.test(location.search), CODE = "N4", N = 3;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const FLAWS = {
    causal: [["상관을 인과로 착각", "Mistaking correlation for causation"], ["무작위로 나눈 두 무리에 하나만 바꿔 주고 견줘야 원인을 말할 수 있어요.", "Randomly split people into two groups and change only one thing before claiming a cause."]],
    sample: [["표본이 작거나 치우침", "Sample too small or biased"], ["더 많은 사람을, 한쪽으로 쏠리지 않게 골고루 뽑아야 해요.", "Recruit more people, drawn evenly rather than from one corner."]],
    control: [["비교군 없음", "No control group"], ["아무것도 안 한(또는 가짜 약을 받은) 무리와 견줘야 해요.", "Compare against a group that got nothing, or a placebo."]],
    cherry: [["좋은 결과만 골라 냄", "Cherry-picking results"], ["미리 정한 기준으로 모든 결과를 다 보고해야 해요.", "Decide the measures in advance and report every result."]]
  };
  const FK = Object.keys(FLAWS);
  const STUDIES = [
    ["causal", ["아침마다 커피를 마시는 학생의 학점이 더 높았다. 연구진은 \"커피가 학점을 올린다\"고 결론 내렸다.", "Students who drink coffee every morning had higher grades. The researchers concluded that coffee raises grades."]],
    ["sample", ["새 기억력 앱을 쓴 학생 셋과 안 쓴 학생 셋을 견줬더니 앱 쪽 점수가 높았다. \"모든 학생에게 효과\"라는 기사가 났다.", "Three students using a new memory app outscored three who didn't. The headline: 'Works for every student.'"]],
    ["control", ["두통약을 먹은 사람 100명 가운데 80명이 두 시간 안에 나았다고 답했다. \"80% 효과\"라고 광고한다.", "Of 100 people who took a headache pill, 80 said they felt better within two hours. The ad says '80% effective.'"]],
    ["cherry", ["젤리 색깔 스무 가지를 하나씩 여드름과 견줬더니 초록 젤리만 관련이 나왔다. 기사 제목: \"초록 젤리, 여드름 부른다\".", "Twenty jelly colors were each tested against acne; only green showed a link. Headline: 'Green jelly causes acne.'"]],
    ["causal", ["아이스크림이 많이 팔린 날 물놀이 사고도 많았다. 한 칼럼은 아이스크림 판매를 줄이자고 했다.", "On days with high ice cream sales there were more swimming accidents. A column proposed cutting ice cream sales."]],
    ["sample", ["로봇 동아리 학생 30명에게 물었더니 90%가 코딩을 좋아했다. \"대학생 대부분이 코딩을 좋아한다\"는 결론.", "Asked 30 robotics club members, 90% liked coding. Conclusion: 'Most college students love coding.'"]],
    ["control", ["새 공부법을 쓴 반의 평균이 한 학기 동안 올랐다. 같은 기간 다른 반 점수는 살펴보지 않았다.", "A class using a new study method improved over a semester. Other classes over the same period weren't checked."]],
    ["cherry", ["열두 달 자료 가운데 효과가 보인 석 달만 골라 발표했다.", "Of twelve months of data, only the three months that showed an effect were presented."]],
    ["causal", ["손을 자주 씻는 사람이 감기에 덜 걸렸다. 그런데 손을 자주 씻는 사람들은 잠도 일찍 자고 운동도 더 했다.", "People who wash their hands often caught fewer colds. But they also slept earlier and exercised more."]],
    ["sample", ["\"불면증으로 고생하세요?\"라는 인터넷 설문에 답한 사람 70%가 잠을 못 잔다고 했다. \"국민 70%가 불면증\".", "70% of people answering an online survey titled 'Suffering from insomnia?' said they sleep badly. Headline: '70% of the nation has insomnia.'"]],
    ["control", ["새 비료를 준 화분 열 개가 모두 잘 자랐다. 비료를 안 준 화분은 따로 두지 않았다.", "Ten pots given a new fertilizer all grew well. No pots were left unfertilized."]],
    ["cherry", ["신약 시험 결과 가운데 부작용 항목은 빼고 효과 항목만 논문에 실었다.", "From a drug trial, only the benefit measures made it into the paper; the side-effect measures were left out."]]
  ];
  function pick(seed) {
    let v = mix("jc" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = []; while (out.length < N) { const i = R(STUDIES.length); if (!out.includes(i)) out.push(i); }
    return out;
  }
  let S = { week: null, n: 0, right: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 19, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 18 && h() < 20);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { seed: wk(), list: pick(wk()), i: 0, right: 0, friend, hint: !!friend, gone: null };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function hint() {
      const c = S.cur; if (!c || !c.hint) return null;
      const truth = STUDIES[c.list[c.i]][0], wrong = FK.filter(k => k !== truth);
      c.gone = wrong[mix(c.seed + c.i) % wrong.length]; c.hint = false; save(); return c.gone;
    }
    function answer(k) {
      const c = S.cur; if (!c || !FLAWS[k] || k === c.gone) return null;
      const truth = STUDIES[c.list[c.i]][0], ok = k === truth; if (ok) c.right++;
      const res = { ok, truth };
      c.i++; c.gone = null; K.clock?.advance?.(20);
      if (c.i >= N) { res.end = finish(); return res; }
      save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.right += c.right;
      S.last = { day: d(), right: c.right, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.right === N ? 3 : 2, "journalclub");
      K.rpg?.addXP?.(25 + c.right * 15, L("허점 찾기 모임", "Science fact-check club"));
      K.emit("journalClub", { right: c.right, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "journalclub"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧐 과학 기사 허점 찾기", "🧐 Science fact-check club")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const st = STUDIES[c.list[c.i]];
        parts.push(el("p", "sub", L(`기사 ${c.i + 1}/${N}. 가장 큰 허점은?`, `Article ${c.i + 1}/${N}. What's the biggest flaw?`)));
        parts.push(el("p", "letter", T(st[1])));
        const row = el("div", "row");
        FK.forEach(k => { if (k === c.gone) return; const b = btn(T(FLAWS[k][0]), () => {
          const z = answer(k); if (!z) return;
          note = (z.ok ? L("진행자: \"정확해요!\" ", "Host: \"Exactly!\" ") : L(`진행자: "아쉬워요, ${T(FLAWS[z.truth][0])}이 더 커요." `, `Host: "Close, but the bigger flaw is: ${T(FLAWS[z.truth][0])}." `)) + T(FLAWS[z.truth][1]);
          if (z.end) note += " " + L(`오늘 ${z.end.right}개를 짚었다. 다 같이 뉴스 제목을 하나씩 고쳐 써 보고 모임을 마쳤다.`, `You caught ${z.end.right} today. Everyone rewrote one headline before wrapping up.`);
          open();
        }); b.dataset.flaw = k; row.append(b); });
        parts.push(row);
        if (c.hint && c.friend) { const b = btn(L(`🤔 같이 읽기: ${nm(c.friend)}`, `🤔 Read it with ${nm(c.friend)}`), () => { const g = hint(); if (g) note = L(`${nm(c.friend)}: "이건 '${T(FLAWS[g][0])}'은 아닌 것 같아."`, `${nm(c.friend)}: "I don't think it's '${T(FLAWS[g][0])}'."`); open(); }); b.dataset.hint = "1"; parts.push(b); }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`모임 ${S.n}번, 짚은 허점 ${S.right}개`, `${S.n} meetings, ${S.right} flaws caught`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 18~20시, 디지털인문사회과학부동에서 과학 기사 허점 찾기 모임이 열려요.", "Mondays 18:00-20:00, the science fact-check club meets in the Digital Humanities and Social Sciences building."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 모임은 다녀왔어요. 이제 기사 제목만 봐도 의심이 든다.", "You went this week. Now every headline makes you suspicious."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("모임은 18~20시예요.", "The club meets 18:00-20:00."))); return frame(parts); }
      parts.push(el("p", null, L("진행자: \"오늘도 기사 셋. 결론이 틀렸다기보다, 그 결론을 말하기엔 뭐가 빠졌는지 찾아봐요.\"", "Host: \"Three articles again. It's less about the conclusion being wrong and more about what's missing to claim it.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("📄 기사 받기", "📄 Get the articles"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#journalclub-card")?.remove();
      const box = el("div", "fact"); box.id = "journalclub-card";
      const b = btn(L("🧐 허점 찾기 모임", "🧐 Fact-check club"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧐", color: "#93c5fd", t: L("허점 찾기 모임 중", "At the fact-check club"), m: L(`기사 ${S.cur.i + 1}/${N}`, `Article ${S.cur.i + 1}/${N}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 20) return null;
      return { ic: "🧐", color: "#93c5fd", t: L("과학 기사 허점 찾기", "Science fact-check club"), m: L("월 18~20시, N4", "Mon 18:00-20:00, N4"), go: open, later: h() < 16 };
    });
    K.journalClub = { open, start, answer, hint, cur, pick, STUDIES, FLAWS, get state() { return S; } };
  });
})();
