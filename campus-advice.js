/* campus-advice.js: 💭 친구 고민 상담. 친한 친구(우정 2단계 이상) 하나가 사나흘마다 고민을 털어놓는다(목표판 줄, 그날 안).
   - 대답은 셋: 들어 주기(공감), 방법 찾기(조언), 웃겨 주기(유머). 친구마다 바라는 대답이 따로 있다(이름으로 정해지고 안 바뀜).
   - 맞으면 우정 +5와 "이 친구는 ○○을 바란다"를 알게 되고(다음부터 단추에 ⭐), 틀리면 우정 +2와 귀띔. 이틀 뒤 친구가 그 뒤 이야기를 문자처럼 알려 준다.
   이벤트 advice {id, style, ok}
   API: KRPG.advice = {open(), answer(style), ask(id, i), prefers(id), state}  저장 "kaist.advice.v1"  끄기 ?advice=0, 시험 ?advicenow=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]advice=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.advice.v1", NOW = /[?&]advicenow=1\b/.test(location.search);
  let S = { next: 3, cur: null, know: {}, n: 0, ok: 0, after: [] };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const STYLES = { ear: ["👂", ["들어 주기", "Just listen"]], fix: ["🛠️", ["방법 찾기", "Find a fix"]], joke: ["😄", ["웃겨 주기", "Make them laugh"]] };
  // 고민: [털어놓기, {ear, fix, joke} 내 대답, 이틀 뒤 이야기]
  const WORRIES = [
    [["연구실에 들어갈지 회사에 갈지 모르겠어. 다들 정한 것 같은데 나만 제자리야.", "Grad school or a job? Everyone seems decided. I'm stuck."],
      { ear: ["\"정하지 못한 게 이상한 게 아니야. 그만큼 둘 다 진지하게 보는 거지.\"", "\"Not deciding isn't weird. It means you take both seriously.\""], fix: ["\"이번 방학에 인턴 하나, URP 하나 해 보고 몸으로 비교해 보자.\"", "\"Try one internship and one URP this break. Compare with your gut.\""], joke: ["\"둘 다 해. 낮엔 회사, 밤엔 연구실. 잠은 졸업하고.\"", "\"Do both. Office by day, lab by night. Sleep after graduation.\""] },
      ["지난번 얘기하고 마음이 좀 놓였어. 일단 이번 학기는 하고 싶은 수업부터 들을래.", "I felt lighter after we talked. This semester I'll just take the classes I want."]],
    [["시험 망쳤어. 공부를 안 한 것도 아닌데 머리가 하얘졌어.", "I bombed the exam. I studied, but my mind went blank."],
      { ear: ["\"얼마나 준비했는지 내가 봤잖아. 오늘은 그냥 속상해해도 돼.\"", "\"I saw how hard you prepped. You're allowed to be upset today.\""], fix: ["\"다음엔 시험 전날 모의시험을 시간 재고 한 번 풀어 보자. 하얘지는 게 줄어.\"", "\"Next time, do a timed mock exam the day before. Blanking gets rarer.\""], joke: ["\"괜찮아, 시험지도 너를 보고 하얘졌을 거야.\"", "\"Relax, the exam paper probably went blank looking at you too.\""] },
      ["다음 시험은 모의시험 해 보고 들어갔어. 이번엔 안 하얘졌다!", "Did a mock run before the next one. No blanking this time!"]],
    [["고향 생각이 자꾸 나. 엄마 밥이 먹고 싶어.", "I keep thinking about home. I miss my mom's cooking."],
      { ear: ["\"그럴 때 있지. 어떤 반찬이 제일 생각나?\" 한참 반찬 얘기를 했다.", "\"Happens. Which dish do you miss most?\" You talk side dishes for a long time."], fix: ["\"이번 주말 기차표 끊자. 대전역에서 두 시간이면 가잖아.\"", "\"Let's book a train this weekend. It's two hours from Daejeon Station.\""], joke: ["\"기숙사 주방에서 내가 엄마 손맛 흉내 내 볼게. 실패하면 라면.\"", "\"I'll fake your mom's cooking in the dorm kitchen. Plan B is ramen.\""] },
      ["주말에 집에 다녀왔어. 반찬 통 세 개 들고 왔으니 같이 먹자.", "Went home for the weekend. Brought back three side-dish tubs. Let's share."]],
    [["팀플 조원 하나가 연락이 안 돼. 마감은 다가오는데.", "One teammate has gone silent. The deadline's coming."],
      { ear: ["\"혼자 다 떠안은 기분이겠다. 그거 진짜 지치지.\"", "\"Feels like you're carrying it all. That's exhausting.\""], fix: ["\"할 일 목록 쪼개서 이름 붙여 단톡에 올리자. 조교님께도 미리 알려 두고.\"", "\"Split the tasks with names on them, post in the group chat, and give the TA a heads-up.\""], joke: ["\"실종 신고 포스터 만들자. '마지막 목격: 중간고사 전날'\"", "\"Let's make a missing poster. 'Last seen: night before midterms.'\""] },
      ["할 일 나눠서 올렸더니 그 친구가 바로 답했어. 아파서 그랬대.", "Posted the task split and they replied right away. They'd been sick."]],
    [["동아리에서 나만 겉도는 것 같아. 다들 원래 친했나 봐.", "I feel left out at my club. Everyone was already close."],
      { ear: ["\"처음엔 다 그래. 네가 거기 계속 나가는 거, 그거 대단한 거야.\"", "\"Everyone feels that at first. Showing up anyway takes guts.\""], fix: ["\"다음 모임 끝나고 한 명한테만 밥 먹자고 해 봐. 한 명이면 돼.\"", "\"After the next meeting, ask just one person to eat. One is enough.\""], joke: ["\"나랑 2인 동아리 만들자. 회장 너, 부회장 나, 회비 없음.\"", "\"Let's start a two-person club. You're president, I'm VP, no dues.\""] },
      ["한 명한테 밥 먹자고 했는데 걔도 겉도는 기분이었대. 이제 둘이 붙어 다녀.", "I asked one person to eat. They'd felt left out too. Now we're inseparable."]],
    [["알바랑 과제가 겹쳐서 잠을 네 시간밖에 못 자.", "Job plus assignments. I'm sleeping four hours a night."],
      { ear: ["\"그 와중에 다 해내고 있는 거잖아. 오늘은 내가 커피 살게.\"", "\"And you're still getting it all done. Coffee's on me today.\""], fix: ["\"알바 시간표 한 주만 줄여 달라고 해 보자. 시험 기간이라고 하면 들어줘.\"", "\"Ask to cut one week of shifts. Say it's exam season. They'll understand.\""], joke: ["\"네 시간이면 넉넉하네. 나는 그 시간에 꿈을 두 편 꿔.\"", "\"Four hours is plenty. I fit two whole dreams in that.\""] },
      ["사장님이 시험 기간엔 쉬라고 하셨어. 어제 여덟 시간 잤다!", "My boss said take exam week off. Slept eight hours last night!"]],
    [["발표가 너무 무서워. 사람들 앞에만 서면 목소리가 떨려.", "Presentations terrify me. My voice shakes in front of people."],
      { ear: ["\"떨리는 거 듣는 사람은 잘 몰라. 그래도 무서운 건 무서운 거지.\"", "\"Listeners barely notice. But scary is still scary.\""], fix: ["\"내 앞에서 세 번만 연습하자. 첫 문장만 외워 두면 나머지는 따라 나와.\"", "\"Practice three times on me. Memorize the first line and the rest follows.\""], joke: ["\"청중을 다 오리라고 생각해. 오리연못 앞이라고.\"", "\"Picture the audience as ducks. You're at the duck pond.\""] },
      ["오리 생각하면서 발표했어. 웃음 참느라 떨 틈이 없었어.", "I pictured ducks. Too busy not laughing to shake."]],
    [["룸메랑 생활 패턴이 너무 달라. 나는 아침형, 걔는 새벽형.", "My roommate and I live on opposite clocks. I'm a morning person, they're up till dawn."],
      { ear: ["\"서로 나쁜 사람이 아니라서 더 말 꺼내기 어렵지.\"", "\"Harder to bring up because neither of you is a bad person.\""], fix: ["\"불 끄는 시간이랑 알람 소리만 딱 둘 정해 보자. 규칙은 짧을수록 좋아.\"", "\"Agree on just two things: lights-out time and alarm volume. Short rules work.\""], joke: ["\"교대 근무네. 방이 24시간 운영되는 거야.\"", "\"So it's shift work. Your room runs 24 hours.\""] },
      ["규칙 두 개 정했어. 걔가 스탠드를 새로 샀대. 평화가 왔어.", "We set two rules. They bought a desk lamp. Peace has arrived."]],
    [["좋아하는 사람이 생겼는데 말을 못 걸겠어.", "I like someone but can't bring myself to talk to them."],
      { ear: ["\"설레는데 무섭기도 하지. 어떤 사람인데?\" 한참 얘기를 들었다.", "\"Exciting and scary at once. What are they like?\" You listen for a long time."], fix: ["\"같이 듣는 수업 있지? 필기 하나 물어보는 걸로 시작해.\"", "\"You share a class, right? Start by asking about the notes.\""], joke: ["\"내가 거위인 척하고 길 막을게. 네가 구해 주는 걸로.\"", "\"I'll pretend to be a goose and block their path. You come to the rescue.\""] },
      ["필기 물어봤어! 다음 주에 같이 스터디 하기로 했어.", "I asked about the notes! We're studying together next week."]],
    [["다들 잘하는 것 같은데 나만 뒤처지는 기분이야.", "Everyone seems brilliant. I feel like I'm falling behind."],
      { ear: ["\"여기 사람들 다 그 기분이래. 너만 그런 거 아니야.\"", "\"Everyone here feels that. It's not just you.\""], fix: ["\"지난 학기 나랑 비교해 보자. 그때 못 하던 거 지금은 하잖아.\"", "\"Compare with last-semester you. You can do things now you couldn't then.\""], joke: ["\"괜찮아, 뒤에서 보면 다들 뒷모습이 비슷해.\"", "\"It's fine. From behind, everyone's backs look the same.\""] },
      ["지난 학기 노트 봤는데 진짜 많이 늘었더라. 고마워.", "Looked at last semester's notes. I really have improved. Thanks."]],
    [["부모님이 전공 바꾸는 걸 반대하셔.", "My parents are against me switching majors."],
      { ear: ["\"좋아하는 걸 찾은 것도, 부모님 걱정도 다 진짜니까 더 어렵지.\"", "\"Finding what you love and their worry are both real. That's what makes it hard.\""], fix: ["\"그 학과 수업 하나 먼저 들어 보고 성적표 들고 얘기해 보자.\"", "\"Take one class in that department first, then talk with the grade in hand.\""], joke: ["\"부모님 전공을 바꿔 드리자. 농담이야.\"", "\"Let's switch your parents' major instead. Kidding.\""] },
      ["그 과 수업 들어 봤는데 역시 재밌어. 부모님도 성적 보고 좀 누그러지셨어.", "Took a class there. Still love it. My parents softened after seeing the grade."]],
    [["졸업하면 다들 흩어지겠지. 그게 벌써 아쉬워.", "After graduation we'll all scatter. I miss it already."],
      { ear: ["\"아직 있잖아. 지금 이 얘기 하는 것도 추억이 될 거야.\"", "\"We're still here. Even this talk will be a memory.\""], fix: ["\"매년 축제 날은 다 같이 캠퍼스에서 보자. 단톡에 지금 박아 두자.\"", "\"Every festival day, we meet on campus. Let's pin it in the group chat now.\""], joke: ["\"걱정 마, 너 졸업 요건 아직 한참 남았어.\"", "\"Don't worry, you're nowhere near your graduation requirements.\""] },
      ["단톡에 '매년 축제 날 집합' 공지 올렸어. 벌써 다섯 명이 좋아요 눌렀다.", "Posted 'reunion every festival day' in the group chat. Five likes already."]]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const prefers = id => ["ear", "fix", "joke"][hash("adv" + id) % 3];

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const close2 = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id);
    function ask(id, i) {
      if (S.cur && S.cur.day === d()) return null;
      const used = new Set(S.used || []);
      i = i ?? [...WORRIES.keys()].find(k => !used.has(k + ":" + id) && (k + hash(id + d())) % 2 === 0) ?? hash(id + d()) % WORRIES.length;
      S.cur = { id, i, day: d() }; save();
      return S.cur;
    }
    function tick() {
      if (S.cur && S.cur.day < d()) { S.cur = null; save(); }
      if (h() < 9 || h() >= 23) return;
      for (const a of S.after) if (d() >= a.day && !a.told) { a.told = 1; save(); K.toast?.(`💬 ${nm(a.id)}: "${P(WORRIES[a.i][2])}"`, true); }
      S.after = S.after.filter(a => !a.told || d() - a.day < 3);
      if (S.cur || (!NOW && d() < S.next)) return;
      const c = close2(); if (!c.length) return;
      const id = c[hash("ad" + d()) % c.length]; ask(id);
      K.toast?.(`💭 ${L(`${nm(id)}의 표정이 어둡다. 고민이 있는 것 같아요.`, `${nm(id)} looks down. Something's on their mind.`)}`);
    }
    function answer(style) {
      const c = S.cur; if (!c || c.done || !STYLES[style]) return null;
      const want = prefers(c.id), ok = style === want;
      K.bonds?.add?.(c.id, ok ? 5 : 2, "advice");
      if (ok) S.know[c.id] = want;
      K.skills?.gain?.(style === "fix" ? "int" : style === "joke" ? "art" : "cha", 3);
      K.rpg?.addXP?.(ok ? 25 : 12, L("고민 상담", "Heart-to-heart"));
      K.life?.add?.("social", 15);
      c.done = 1; S.n++; if (ok) S.ok++;
      (S.used = S.used || []).push(c.i + ":" + c.id); if (S.used.length > 60) S.used.shift();
      S.after.push({ id: c.id, i: c.i, day: d() + 2 }); S.next = d() + 3 + hash("nx" + d()) % 2; save();
      K.emit("advice", { id: c.id, style, ok });
      return { ok, want, text: WORRIES[c.i][1][style] };
    }
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "advice"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      tick();
      const c = S.cur;
      if (!c || c.done) { const parts = [el("h2", null, L("💭 고민 상담", "💭 Heart-to-Heart")), el("p", null, L("친한 친구가 가끔 고민을 털어놓아요.", "Close friends will open up to you now and then."))]; const ks = Object.entries(S.know); if (ks.length) parts.push(el("p", "sub", L("알게 된 것: ", "What you've learned: ") + ks.map(([id, s]) => `${nm(id)} ${STYLES[s][0]} ${P(STYLES[s][1])}`).join(", "))); return frame(parts); }
      const W = WORRIES[c.i], parts = [el("h2", null, L(`💭 ${nm(c.id)}의 고민`, `💭 ${nm(c.id)}'s Worry`)), el("p", null, `${emo(c.id)} "${P(W[0])}"`)];
      const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:6px";
      for (const [k, s] of Object.entries(STYLES)) {
        const b = btn(`${s[0]} ${P(s[1])}` + (S.know[c.id] === k ? " ⭐" : ""), () => { const r = answer(k); if (!r) return; frame([el("h2", null, L(`💭 ${nm(c.id)}의 고민`, `💭 ${nm(c.id)}'s Worry`)), el("p", null, P(r.text)), el("p", null, r.ok ? L(`${nm(c.id)}의 얼굴이 풀렸다. "역시 너한테 말하길 잘했어."`, `${nm(c.id)} brightens. "Glad I told you."`) : L(`${nm(c.id)}: "고마워." 그래도 다음엔 ${STYLES[r.want][0]} ${STYLES[r.want][1][0]}를 더 바랐던 것 같다.`, `${nm(c.id)} nods. Still, next time they might want you to ${STYLES[r.want][1][1].toLowerCase()}.`)), el("p", "sub", L(`우정 +${r.ok ? 5 : 2}`, `+${r.ok ? 5 : 2} friendship`))]); dialog.querySelector("h2").id = "adv-done"; });
        b.dataset.style = k; b.style.textAlign = "left"; box.append(b);
      }
      parts.push(box); frame(parts);
    }
    let acc = 0;
    K.onFrame(() => { const now = performance.now(); if (now - acc < 4000) return; acc = now; tick(); });
    (K.goalHooks = K.goalHooks || []).push(() => S.cur && !S.cur.done ? { ic: "💭", color: "#9b8cff", t: L(`${nm(S.cur.id)}의 고민`, `${nm(S.cur.id)}'s worry`), m: L("오늘 안에 들어 주기", "Listen before the day ends"), go: () => open() } : null);
    K.advice = { open, answer, ask, prefers, WORRIES, get state() { return S; } };
  });
})();
