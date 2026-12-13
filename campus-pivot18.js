/* campus-pivot18.js: 💡 열여덟 번째 피벗. '열일곱 번째 피벗'(pivot)과 친한 사이(우정 2단계)가 되고 스물다섯 날이 지나면, 선배가 "열여덟 번째는 너랑 같이"라던 약속대로 아이디어를 같이 짜자고 한다. 한 번만.
   - 1단계 아이디어: 누구의(셋 중 하나), 어떤 불편을(셋 중 하나), 어떻게(셋 중 하나) 풀지 고르면 이름이 붙는다. 선배 우정 +2, 가방에 둘 이름이 나란히 찍힌 명함.
   - 2단계 발표: 아이디어 낸 날 뒤 첫 금요일 14~18시, 동문창업관 학생 창업 발표회. 놓치면 다음 금요일로 밀린다.
     심사위원 질문 셋에 답한다(솔직하고 구체적인 답이 점수). 2점 이상이면 작은 지원금 50,000원과 우정 +5, 아니면 탈락이지만 우정 +3과 "열아홉 번째도 너랑".
   - 친구 스토리의 "열여덟 번째는 너랑 같이 하고 싶어"를 잇는다.
   이벤트 pivot18 {step: ask|idea|pitch, idea:[ko,en], score, pass}  why "pivot18"
   API: KRPG.pivot18 = {open(), offer(), idea(who,what,how), pitch(answers), demoDay(), opts(), state}  저장 "kaist.pivot18.v1"  끄기 ?pivot18=0, 시험 ?pivot18any=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]pivot18=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.pivot18.v1", ANY = /[?&]pivot18any=1\b/.test(location.search), WHO = "pivot", SPOT = "동문창업관", GRANT = 50000;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 고를 거리: [아이콘, 한국어, 영어, 이름 조각 ko, en]
  const WHOS = [
    ["🐣", "길 잃는 새내기", "lost freshmen", "새내기", "Freshman"],
    ["👵", "버스 노선이 헷갈리는 동네 어르신", "neighbors confused by bus routes", "동네", "Neighborhood"],
    ["✈️", "막 온 교환학생", "newly arrived exchange students", "첫 달", "First Month"],
    ["🧪", "밤샘 연구실 사람들", "people pulling all-nighters in labs", "밤샘", "All-Nighter"],
    ["🐕", "산책 친구가 필요한 강아지 주인", "dog owners who need walking buddies", "산책", "Walkies"]
  ];
  const WHATS = [
    ["🚌", "환승 시간 맞추기", "making transfers on time", "환승", "Transfer"],
    ["🍱", "혼밥이 쓸쓸한 저녁", "lonely solo dinners", "한 끼", "Shared Meal"],
    ["🗑️", "어디에 뭘 버릴지 모름", "not knowing what goes in which bin", "분리", "Sort"],
    ["🧺", "남는 반찬과 재료", "leftover side dishes and ingredients", "나눔", "Share"],
    ["📚", "시험 전날 같이 공부할 사람", "finding someone to study with before exams", "벼락치기", "Cram"]
  ];
  const HOWS = [
    ["📱", "작은 앱", "a tiny app", "앱", "App"],
    ["🛒", "손수레 가게", "a handcart stall", "수레", "Cart"],
    ["📋", "게시판 한 장과 스티커", "one bulletin board and stickers", "게시판", "Board"],
    ["🤝", "동아리처럼 모임", "a club-style meetup", "모임", "Club"]
  ];
  // 심사 질문: 질문, 대답 셋 [말, 점수]
  const QS = [
    [["\"이걸 누가 돈 내고 써요?\"", "\"Who pays for this?\""], [[["\"아직 몰라요. 그래서 열 명한테 먼저 물어봤고, 셋이 낸다고 했어요.\"", "\"We don't know yet. So we asked ten people first, and three said they'd pay.\""], 1], [["\"모두가요!\"", "\"Everyone!\""], 0], [["\"광고 붙이면 되지 않을까요?\"", "\"Couldn't we just add ads?\""], 0]]],
    [["\"비슷한 거 이미 있지 않나요?\"", "\"Doesn't something like this already exist?\""], [[["\"없어요, 저희가 처음이에요.\"", "\"No, we're the first.\""], 0], [["\"있어요. 써 보니 우리 동네엔 안 맞아서 시작했어요.\"", "\"It does. We tried it, it didn't fit our neighborhood, so we started this.\""], 1], [["\"선배가 열일곱 번 바꿔 봐서 압니다.\"", "\"My senior pivoted seventeen times, so we know.\""], 0]]],
    [["\"둘이 싸우면 어떻게 해요?\"", "\"What happens when you two fight?\""], [[["\"안 싸워요.\"", "\"We won't.\""], 0], [["\"이미 한 번 싸웠어요. 국밥 먹고 풀었어요.\"", "\"We already fought once. Made up over gukbap.\""], 1], [["\"제가 이깁니다.\"", "\"I win.\""], 0]]]
  ];
  let S = { at: -1, ideaAt: -1, idea: null, score: -1, done: false };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 5;
    const nm = () => K.specials?.info?.(WHO)?.name || L("열일곱 번째 피벗", "Pivot Number Seventeen"), emo = () => K.specials?.info?.(WHO)?.emoji || "💡";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    // 아이디어 낸 날 뒤 첫 금요일, 지나갔으면 다음 금요일
    const demoDay = () => {
      if (S.ideaAt < 0) return -1;
      const w0 = (wd() - (d() - S.ideaAt) % 7 + 7) % 7; let k = (5 - w0 + 7) % 7; if (k === 0) k = 7;
      let x = S.ideaAt + k; while (x < d() || (x === d() && h() >= 18)) x += 7; return x;
    };
    const spot = () => (K.buildings || []).find(x => x.b?.n === SPOT)?.c || null;
    const nearSpot = () => { if (ANY) return true; const c = spot(), p = K.player?.pos; return !!(c && p && Math.hypot(c[0] - p.x, c[1] - p.z) < 70); };
    const active = () => S.at >= 0 && !S.done;
    const live = () => active() && !!S.idea && (ANY || (d() === demoDay() && h() >= 14 && h() < 18));
    // 오늘 고를 수 있는 것: 누구 셋, 무엇 셋, 어떻게 셋
    const opts = () => {
      const pick = (A, tag, n) => A.map((_, i) => i).sort((a, b) => mix(S.at + ":" + tag + a) - mix(S.at + ":" + tag + b)).slice(0, n);
      return { who: pick(WHOS, "w", 3), what: pick(WHATS, "t", 3), how: pick(HOWS, "h", 3) };
    };
    const ideaName = (w, t, hw) => [`${WHOS[w][3]} ${WHATS[t][3]} ${HOWS[hw][3]}`, `${WHOS[w][4]} ${WHATS[t][4]} ${HOWS[hw][4]}`];
    const ideaLabel = () => S.idea ? L(S.idea.name[0], S.idea.name[1]) : "";
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.idea && !I.pivot18_card) I.pivot18_card = { ic: "📇", n: ["열여덟 번째 명함", "The eighteenth business card"], price: 0, buff: 10, d: [`'${S.idea.name[0]}'. 선배 이름 옆에 내 이름이 나란히 찍혔다. 들고 있으면 10분 동안 XP +10%.`, `"${S.idea.name[1]}." My name printed next to my senior's. Holding it gives +10% XP for 10 min.`] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"열여덟 번째 아이템, 약속대로 너랑 같이 짜고 싶어. 시간 될 때 불러 줘.\"", "\"The eighteenth idea, I want to build it with you like I promised. Call me when you're free.\""));
      K.emit("pivot18", { step: "ask" });
      return true;
    }
    function idea(w, t, hw) {
      const o = opts();
      if (!active() || S.idea || !o.who.includes(w) || !o.what.includes(t) || !o.how.includes(hw)) return null;
      S.idea = { w, t, hw, name: ideaName(w, t, hw) }; S.ideaAt = d(); save();
      reg(); K.bag?.add?.("pivot18_card", 1);
      K.bonds?.add?.(WHO, 2, "pivot18");
      K.rpg?.addXP?.(30, L("열여덟 번째 아이디어", "The eighteenth idea"));
      K.emit("pivot18", { step: "idea", idea: S.idea.name });
      return { name: S.idea.name, demo: demoDay() };
    }
    function pitch(answers) {
      if (!live() || !nearSpot() || !Array.isArray(answers) || answers.length !== 3 || answers.some((a, i) => !QS[i][1][a])) return null;
      const score = answers.reduce((s, a, i) => s + QS[i][1][a][1], 0), pass = score >= 2;
      S.score = score; S.done = true; save();
      K.bonds?.add?.(WHO, pass ? 5 : 3, "pivot18");
      if (pass) K.wallet?.earn?.(GRANT, L("학생 창업 지원금", "Student startup grant"));
      K.rpg?.addXP?.(40 + score * 15, L("창업 발표", "Startup pitch"));
      K.clock?.advance?.(90); K.life?.add?.("energy", -10);
      K.emit("pivot18", { step: "pitch", idea: S.idea.name, score, pass });
      return { score, pass };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 25 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      if (!S.idea) return { ic: "💡", color: "#f59e0b", t: L("열여덟 번째 아이디어 짜기", "Build the eighteenth idea"), m: L(`${jo(nm(), "과", "와")} 누구의 어떤 불편을 풀지`, `Whose problem to solve, with ${nm()}`), go: () => open() };
      const left = demoDay() - d(), c = spot();
      return { ic: "💡", color: "#f59e0b", t: L(`'${ideaLabel()}' 발표`, `Pitch "${ideaLabel()}"`), m: left > 0 ? L(`${left}일 뒤 금요일 14~18시, ${SPOT}`, `Friday in ${left} days, 14:00-18:00, Alumni Startup Hall`) : L(`오늘 14~18시, ${SPOT}`, `Today 14:00-18:00, Alumni Startup Hall`), x: c?.[0], z: c?.[1], go: live() && nearSpot() ? () => open() : undefined, later: left > 0 };
    });
    let dialog = null, sel = null, ans = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "pivot18"; document.body.append(dialog); }
      const parts = [el("h2", null, L("💡 열여덟 번째 피벗", "💡 The eighteenth pivot"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { sel = null; ans = null; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, S.score >= 2 ? L(`'${ideaLabel()}', 작은 지원금을 받아 첫 달을 버티는 중.`, `"${ideaLabel()}" got a small grant and is surviving its first month.`) : L(`'${ideaLabel()}', 이번엔 떨어졌지만, 선배 수첩엔 벌써 열아홉 번째 칸이 있어요.`, `"${ideaLabel()}" didn't make it, but your senior's notebook already has a nineteenth page.`))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("피벗 선배와 더 친해지면 같이 할 일이 생길지도 몰라요.", "Get closer to the pivot senior and there may be something to build together."))); return fin(); }
      if (!S.idea) {
        const o = opts(); sel = sel || {};
        parts.push(el("p", "say", `${emo()} ${nm()}: ${L("\"열일곱 번은 혼자 정했잖아. 이번엔 네가 골라. 누구의, 무슨 불편을, 어떻게.\"", "\"I picked the last seventeen alone. This time you choose. Whose problem, what problem, and how.\"")}`));
        const step = !("w" in sel) ? ["w", WHOS, o.who, L("누구를 위해?", "For whom?")] : !("t" in sel) ? ["t", WHATS, o.what, L("어떤 불편?", "What problem?")] : ["hw", HOWS, o.how, L("어떻게?", "How?")];
        parts.push(el("p", "sub", step[3]));
        for (const i of step[2]) { const b = btn(`${step[1][i][0]} ${L(step[1][i][1], step[1][i][2])}`, () => {
          sel[step[0]] = i;
          if (!("hw" in sel)) return open();
          const s = sel; sel = null; const r = idea(s.w, s.t, s.hw); if (!r) return open();
          const p = el("div"); p.id = "pivot18-idea";
          p.append(el("p", "say", `${emo()} ${nm()}: ${L(`"'${r.name[0]}'. 좋다, 이번 건 이상하게 안 바꾸고 싶어. 금요일 발표회에 같이 나가자. 명함도 벌써 뽑았어."`, `"\\"${r.name[1]}.\\" Good. Weirdly, I don't want to pivot this one. Let's pitch it at Friday's demo. I already printed cards."`)}`), el("p", "sub", L(`발표는 ${r.demo - d()}일 뒤 금요일 14~18시, ${SPOT}. 명함이 가방에 들어갔어요.`, `The pitch is Friday in ${r.demo - d()} days, 14:00-18:00, Alumni Startup Hall. The card is in your bag.`)));
          open(p);
        }); b.dataset[step[0]] = i; parts.push(b); }
        return fin();
      }
      if (!live() || !nearSpot()) { parts.push(el("p", null, L(`'${ideaLabel()}' 발표는 ${demoDay() - d()}일 뒤 금요일 14~18시, ${SPOT}에서.`, `The "${ideaLabel()}" pitch is Friday in ${demoDay() - d()} days, 14:00-18:00, at the Alumni Startup Hall.`))); return fin(); }
      if (!ans) {
        parts.push(el("p", null, L("발표회장 맨 뒤에서 선배가 떨리는 손으로 슬라이드를 넘긴다. 질문은 네가 받기로 했다.", "In the back of the hall your senior flips slides with shaking hands. You agreed to take the questions.")));
        const b = btn(L("🎤 무대로", "🎤 To the stage"), () => { ans = []; open(); }); b.id = "pivot18-go"; parts.push(b);
        return fin();
      }
      const k = ans.length;
      if (k < 3) {
        parts.push(el("p", "sub", L(`심사 질문 ${k + 1}/3`, `Judge question ${k + 1}/3`)), el("p", "say", `🧑‍⚖️ ${P(QS[k][0])}`));
        const order = [0, 1, 2].sort((a, b) => mix(S.ideaAt + ":pq" + k + a) - mix(S.ideaAt + ":pq" + k + b));
        for (const i of order) { const b = btn(P(QS[k][1][i][0]), () => { ans = [...ans, i]; open(); }); b.dataset.a = i; parts.push(b); }
        return fin();
      }
      const a = ans; ans = null; const r = pitch(a); if (!r) return open();
      const p = el("div"); p.id = "pivot18-done";
      p.append(el("p", null, r.pass ? L(`심사 점수 ${r.score}/3. 작은 지원금 50,000원을 받았다.`, `Judge score ${r.score}/3. A small grant of 50,000 won.`) : L(`심사 점수 ${r.score}/3. 이번엔 떨어졌다.`, `Judge score ${r.score}/3. Not this time.`)),
        el("p", "say", `${emo()} ${nm()}: ${r.pass ? L("\"열여덟 번 만에 처음으로 박수 받았어. 혼자였으면 또 바꿨을 거야.\"", "\"Eighteen tries, and the first applause. Alone, I'd have pivoted again.\"") : L("\"떨어졌는데 이상하게 하나도 안 아쉬워. 열아홉 번째도 너랑 하자.\"", "\"We lost, and weirdly I don't mind. Let's do the nineteenth together too.\"")}`));
      open(p);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.n !== SPOT || !active() || !S.idea) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#pivot18-card")?.remove();
      const box = el("div", "fact"); box.id = "pivot18-card";
      const b = el("button", null, live() ? L("💡 창업 발표회 들어가기", "💡 Enter the startup pitch") : L("💡 발표 날짜 보기", "💡 When is our pitch?")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); row.before(box);
    });
    K.pivot18 = { open, offer, idea, pitch, demoDay, opts, get state() { return S; } };
  });
})();
