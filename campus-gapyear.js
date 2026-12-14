/* campus-gapyear.js: 🤔 친구의 휴학 고민. 해(56일)에 한 번, 우정 2단계 이상 친구가 "할 얘기 있어" 한다(학기 18~24일째).
   - 하루 한 번씩 세 번 이야기한다(12~23시, 목표판). 친구마다 까닭(지침, 돈, 해 보고 싶은 일, 집안일)과 속마음(쉬고 싶다, 남고 싶다)이 정해져 있다.
     1) 먼저 들어 주면 까닭을 털어놓는다. 2) 무엇을 하고 싶은지 물으면 속마음이 또렷해진다. 3) 마지막엔 응원, 남으라고, 쉬라고 가운데 하나.
     속마음을 듣고 응원하거나 속마음과 같은 쪽을 권하면 친구가 마음을 굳힌다(우정 +8). 다른 쪽으로 밀면 따르긴 하지만 마음이 무겁다(+2).
   - 쉬기로 하면 28일 동안 학교를 떠난다(K.abroad.away를 감싸 다른 모듈에서도 빠짐). 7일, 20일째 소식, 돌아오면 인사와 우정 +4.
   이벤트 gapYear {stage: ask|talk|decide|back, id, go, score, step}
   API: KRPG.gapYear = {open(), offer(id), talk(k), away(id), cur(), REASONS, state}  저장 "kaist.gapyear.v1"  끄기 ?gapyear=0, 시험 ?gapyearany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]gapyear=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.gapyear.v1", ANY = /[?&]gapyearany=1\b/.test(location.search), AWAY = 28;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 까닭: [이름, 털어놓는 말, 쉬면 할 일, 남으면 할 일, 소식 둘]
  const REASONS = {
    tired: [["지침", "Burnout"], ["\"요즘 아침에 눈 뜨는 게 무서워. 과제 생각만 하면 숨이 막혀.\"", "\"Lately I dread waking up. Just thinking about assignments makes it hard to breathe.\""], ["\"한 학기 쉬면서 잠도 자고, 왜 이 공부를 시작했는지 다시 생각해 보고 싶어.\"", "\"I want to take a term off, sleep, and remember why I started studying this.\""], ["\"학점을 줄여서 듣고, 상담 센터도 다녀 볼래. 쉬면 더 불안할 것 같아.\"", "\"I'll take fewer credits and try the counseling center. Stopping would make me more anxious.\""], [["\"요즘 매일 아홉 시간씩 자. 사람이 이렇게 잘 수 있구나.\"", "\"I'm sleeping nine hours a night. Who knew people could do that.\""], ["\"전공책 다시 폈는데 이상하게 재밌다.\"", "\"Opened my major textbook again and it's weirdly fun.\""]]],
    money: [["돈", "Money"], ["\"등록금이랑 월세가 너무 빠듯해. 알바를 셋이나 하는데도 모자라.\"", "\"Tuition and rent are crushing me. Three part-time jobs and it's still not enough.\""], ["\"한 학기 제대로 일해서 모아 두고 돌아오고 싶어.\"", "\"I want to work properly for a term, save up, and come back.\""], ["\"장학금 다시 알아보고, 알바를 하나로 줄여 볼래. 같이 졸업하고 싶어.\"", "\"I'll look into scholarships again and cut down to one job. I want to graduate with everyone.\""], [["\"통장에 숫자가 쌓이는 걸 처음 봐.\"", "\"First time I've seen my bank balance actually grow.\""], ["\"일하는 데 사장님이 복학하면 주말에만 오래.\"", "\"My boss says to come in on weekends once I'm back.\""]]],
    dream: [["해 보고 싶은 일", "A dream"], ["\"작은 팀에서 같이 앱 만들자는 연락이 왔어. 근데 학교랑 같이는 못 하겠더라.\"", "\"A small team asked me to build an app with them. I can't do it alongside school.\""], ["\"한 학기만 제대로 해 보고 싶어. 안 되면 그때 돌아오면 되니까.\"", "\"Just one term to really try. If it fails, I come back.\""], ["\"학교 다니면서 주말에만 같이 해 볼래. 졸업장도 포기 못 하겠어.\"", "\"I'll stay in school and join them on weekends. I can't give up the degree either.\""], [["\"첫 버전 나왔어! 버그가 백 개지만.\"", "\"First version's out! A hundred bugs, but still.\""], ["\"사용자가 서른 명 생겼어. 서른 명!\"", "\"We have thirty users. Thirty!\""]]],
    family: [["집안일", "Family"], ["\"집에 일이 좀 생겼어. 엄마 혼자 가게를 보시는데 많이 힘드셔.\"", "\"Something came up at home. Mom's running the shop alone and it's a lot.\""], ["\"한 학기 내려가서 가게 도와드리고 싶어. 지금 아니면 후회할 것 같아.\"", "\"I want to go home for a term and help at the shop. I'd regret it if I didn't.\""], ["\"주말마다 내려가서 돕고, 학교는 계속 다닐래. 엄마도 그걸 원하셔.\"", "\"I'll go down every weekend to help and keep studying. That's what Mom wants too.\""], [["\"가게 손님들이 나 보고 많이 컸대.\"", "\"Regulars at the shop say I've grown up.\""], ["\"엄마가 요즘 웃으셔. 그거면 됐어.\"", "\"Mom smiles these days. That's enough.\""]]]
  };
  const RK = Object.keys(REASONS);
  let S = { next: 20, n: 0, cur: null, away: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const away = id => !!S.away && S.away.id === id && d() < S.away.until;
    const wrap = () => { const A = K.abroad; if (!A || A.__gap) return !!A; const orig = A.away; A.away = id => !!orig?.(id) || away(id); A.__gap = true; return true; };
    if (!wrap()) { K.abroad = K.abroad || { away }; }
    setTimeout(wrap, 0);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id);
    const info = id => ({ r: RK[mix("gr:" + id) % RK.length], go: mix("gw:" + id) % 2 === 0 });
    function offer(id) {
      if (S.cur || S.away || !friends().includes(id)) return null;
      S.cur = { id, step: 0, day: -1, score: 0, heard: false, asked: false, start: d() }; save();
      K.emit("gapYear", { stage: "ask", id });
      K.toast?.(`📱 ${nm(id)}: ` + L("\"혹시 시간 될 때 잠깐 얘기할 수 있어? 고민이 좀 있어서.\"", "\"Got a minute sometime? There's something on my mind.\""), true);
      return S.cur;
    }
    const cur = () => S.cur;
    // 단계별 고르기: [글, 점수, 효과]
    function choices() {
      const c = S.cur; if (!c) return [];
      const I = info(c.id);
      if (c.step === 0) return [["listen", ["\"무슨 일 있어? 천천히 얘기해 봐.\"", "\"What's going on? Take your time.\""]], ["stay", ["\"에이, 휴학하면 동기들이랑 졸업 못 하잖아.\"", "\"Come on, you'd fall behind everyone.\""]], ["cheer", ["\"오 좋다, 나도 쉬고 싶다.\"", "\"Oh nice, I want a break too.\""]]];
      if (c.step === 1) return [["ask", ["\"쉬게 되면 뭐 하고 싶어? 남는다면?\"", "\"If you took time off, what would you do? And if you stayed?\""]], ["fix", ["\"상담 센터나 장학금 같은 건 알아봤어?\"", "\"Have you looked into counseling or scholarships?\""]], ["tough", ["\"다들 힘들어. 조금만 버텨.\"", "\"Everyone's struggling. Just hang in there.\""]]];
      return [["support", ["\"네가 원하는 쪽이면 난 응원해.\"", "\"Whatever you want, I'm behind you.\""]], ["pushStay", ["\"남아. 같이 졸업하자.\"", "\"Stay. Let's graduate together.\""]], ["pushGo", ["\"한 학기 쉬어. 너 지금 너무 지쳤어.\"", "\"Take the term off. You're running on empty.\""]]];
    }
    function talk(k) {
      const c = S.cur; if (!c || c.day === d() || !choices().some(x => x[0] === k)) return null;
      const I = info(c.id);
      let say;
      c.day = d();
      if (c.step === 0) { c.heard = k === "listen"; c.score += c.heard ? 2 : 0; say = c.heard ? P(REASONS[I.r][1]) : L("\"...그렇지. 아냐, 그냥 해 본 말이야.\" (속얘기를 다 하진 않은 것 같다)", "\"...Right. Never mind, just thinking out loud.\" (They didn't say everything.)"); }
      else if (c.step === 1) { c.asked = k === "ask"; c.score += k === "ask" ? 2 : k === "fix" ? 1 : 0; say = c.asked ? P(I.go ? REASONS[I.r][2] : REASONS[I.r][3]) : k === "fix" ? L("\"응, 알아보긴 했는데... 그게 다는 아니라서.\"", "\"Yeah, I looked into it... but that's not the whole thing.\"") : L("\"...그래, 다들 힘들지.\" (말수가 줄었다)", "\"...Yeah, everyone's struggling.\" (They go quiet.)"); }
      else {
        const go = k === "support" ? I.go : k === "pushGo";
        const match = k === "support" ? (c.asked || c.heard) : go === I.go;
        c.score += match ? 3 : 0;
        const good = match && c.score >= 5;
        S.last = { day: d(), id: c.id, go, good, reason: I.r, score: c.score }; S.cur = null; S.n++; S.next = d() + 56;
        if (go) S.away = { id: c.id, from: d(), until: d() + AWAY, sent: 0, reason: I.r };
        save();
        K.bonds?.add?.(c.id, good ? 8 : 2, "gapyear");
        K.rpg?.addXP?.(good ? 40 : 15, L("친구 고민 들어 주기", "Hearing a friend out"));
        K.emit("gapYear", { stage: "decide", id: c.id, go, score: c.score, good });
        return { done: true, go, good, say: go ? (good ? L("\"고마워. 덕분에 마음이 정해졌어. 한 학기 쉬고 올게.\"", "\"Thank you. I've made up my mind. I'll take a term off.\"") : L("\"...그래, 쉬는 게 맞겠지. 아마도.\"", "\"...Yeah, a break is probably right. Probably.\"")) : (good ? L("\"응, 남을래. 말해 놓고 나니까 오히려 가벼워.\"", "\"Yeah, I'll stay. Saying it out loud actually helps.\"") : L("\"...알았어, 남을게. 같이 졸업하자.\" (웃는데 눈이 안 웃는다)", "\"...Okay, I'll stay. Let's graduate together.\" (The smile doesn't reach their eyes.)")) };
      }
      c.step++; save();
      K.emit("gapYear", { stage: "talk", id: c.id, step: c.step });
      return { say };
    }
    K.onFrame(() => {
      const a = S.away;
      if (a) {
        const t = d() - a.from, n = (t >= 7 ? 1 : 0) + (t >= 20 ? 1 : 0);
        while (a.sent < n) { const msg = P(REASONS[a.reason][4][a.sent]); a.sent++; save(); K.toast?.(`📱 ${nm(a.id)}: ${msg}`, true); }
        if (d() >= a.until) { const id = a.id; S.away = null; S.last = { ...(S.last || {}), backDay: d() }; save(); K.bonds?.add?.(id, 4, "gapyear"); K.emit("gapYear", { stage: "back", id }); K.toast?.(`🎒 ${nm(id)}: ` + L("\"나 왔어! 복학 신청 했어. 밥 먹자, 내가 살게.\"", "\"I'm back! Registered for next term. Let's eat, my treat.\""), true); }
        return;
      }
      if (S.cur || (!ANY && (d() < S.next || (d() % 28) < 18 || (d() % 28) > 24 || h() < 12))) return;
      if (ANY) return;
      const fs = friends(); if (!fs.length) { S.next = d() + 7; save(); return; }
      offer(fs[mix("gp" + d()) % fs.length]);
    });

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "gapyear"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🤔 친구의 휴학 고민", "🤔 A friend thinking about a leave")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [];
      if (note) { for (const ln of note.split("\n")) parts.push(el("p", "say", ln)); note = null; }
      const c = S.cur;
      if (!c) {
        if (S.away) parts.push(el("p", null, L(`${jo(nm(S.away.id), "은", "는")} 휴학 중. 돌아오기까지 ${Math.max(0, S.away.until - d())}일.`, `${nm(S.away.id)} is on leave. ${Math.max(0, S.away.until - d())} days until they're back.`)));
        else parts.push(el("p", null, S.last ? L(`${nm(S.last.id)}의 고민을 들어 줬어요.`, `You heard ${nm(S.last.id)} out.`) : L("지금 고민을 털어놓은 친구는 없어요.", "No friend has opened up about anything right now.")));
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${nm(c.id)}, 이야기 ${c.step + 1}/3`, `${nm(c.id)}, talk ${c.step + 1}/3`)));
      if (c.day === d()) { parts.push(el("p", null, L("오늘은 여기까지. 친구도 생각할 시간이 필요해요. 내일 또.", "That's enough for today. They need time to think too. Tomorrow."))); return frame(parts); }
      if (!ANY && (h() < 12 || h() >= 23)) { parts.push(el("p", null, L("이야기는 12~23시에.", "Talks happen 12:00-23:00."))); return frame(parts); }
      parts.push(el("p", "say", c.step === 0 ? `${nm(c.id)}: ` + L("\"나... 휴학할까 고민 중이야.\"", "\"I'm... thinking about taking a leave.\"") : c.step === 1 ? `${nm(c.id)}: ` + L("\"어제 얘기 계속해도 돼?\"", "\"Can we keep talking about yesterday?\"") : `${nm(c.id)}: ` + L("\"이번 주 안에 정해야 해. 너라면 어떻게 할 것 같아?\"", "\"I have to decide this week. What would you do?\"")));
      for (const [k, t] of choices().sort((a, b) => mix(a[0] + c.step + c.id) - mix(b[0] + c.step + c.id))) { const b = btn(P(t), () => { const x = talk(k); if (x) note = `${nm(c.id)}: ${x.say}`; open(); }); b.dataset.talk = k; b.style.cssText += ";display:block;margin:4px 0;white-space:normal;text-align:left"; parts.push(b); }
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c || c.day === d()) return null;
      return { ic: "🤔", color: "#b9a6d9", t: L(`${nm(c.id)}의 고민`, `${nm(c.id)}'s worry`), m: L(`이야기 ${c.step + 1}/3`, `Talk ${c.step + 1}/3`), go: open, urgent: c.step > 0 };
    });
    K.gapYear = { open, offer, talk, away, cur, choices, info, REASONS, get state() { return S; } };
  });
})();
