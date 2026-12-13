/* campus-balance.js: 🆚 단톡방 밸런스 게임. 하루 한 문제(둘 중 하나), 친한 친구 넷이 먼저 답해 둔다. 휴대폰 🆚 앱(친구 탭), 안 풀었으면 배지.
   - 내가 고르면 친구들 답이 열린다. 나와 같은 쪽 친구는 우정 +1(why "balance"), 다른 쪽 친구는 한마디 반박.
   - 친구 답은 친구와 문제마다 정해져 있다. 같은 문제를 여러 번 풀면 친구 취향을 외울 수 있다.
   - 이레 내리 풀면 XP 40. 다 같은 쪽이면 "단톡방 대통합".
   이벤트 balance {q, pick, same, ids, streak, unanimous}
   API: KRPG.balance = {open(), today(), answer(i), Q, state}  저장 "kaist.balance.v1"  끄기 ?balance=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]balance=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.balance.v1";
  const Q = [
    [["평생 학식만", "Only cafeteria food forever"], ["평생 편의점만", "Only convenience store food forever"]],
    [["1교시 매일", "A 9 a.m. class every day"], ["밤 9시 수업 매일", "A 9 p.m. class every day"]],
    [["조별 과제 혼자 다 하기", "Do the whole team project alone"], ["무임승차 넷과 같이 하기", "Do it with four free riders"]],
    [["여름에 히터 방", "A heater-only room in summer"], ["겨울에 에어컨 방", "An AC-only room in winter"]],
    [["버스 10분 서서 가기", "Stand on the bus for 10 minutes"], ["30분 걸어가기", "Walk for 30 minutes"]],
    [["시험 전날 밤샘", "All-nighter before the exam"], ["시험 날 새벽 4시 기상", "Wake at 4 a.m. on exam day"]],
    [["거위한테 쫓기기", "Get chased by a goose"], ["오리 가족 기다리느라 지각", "Be late waiting for a duck family to cross"]],
    [["민트초코 평생 금지", "Mint chocolate banned forever"], ["민트초코만 평생", "Only mint chocolate forever"]],
    [["빵집 줄 1시간", "Wait an hour in a bakery line"], ["빵 못 먹기", "Skip the bread"]],
    [["룸메 코골이", "Roommate who snores"], ["룸메 새벽 알람 다섯 개", "Roommate with five dawn alarms"]],
    [["교수님께 반말 실수", "Accidentally talk casually to a professor"], ["단톡방에 엄마 문자 보내기", "Send a message meant for mom to the group chat"]],
    [["막차 놓치고 택시", "Miss the last bus and take a taxi"], ["첫차까지 피시방", "Wait at a PC cafe for the first bus"]],
    [["눈 오는 날 수업", "Class on a snowy day"], ["비 오는 날 체육", "PE on a rainy day"]],
    [["전공책 1000쪽", "A 1000-page major textbook"], ["영어 논문 열 편", "Ten English papers"]],
    [["치킨 반반", "Half-and-half chicken"], ["한 가지 맛 한 마리", "One whole chicken, one flavor"]],
    [["졸업 사진 눈 감기", "Eyes closed in the grad photo"], ["학생증 사진 반쯤 웃기", "Half-smile on your student ID"]]
  ];
  const AGREE = [["\"역시 너야. 우리 통했다.\"", "\"Knew it. We're on the same page.\""], ["\"이건 고민할 것도 없지.\"", "\"No-brainer.\""], ["\"하이파이브!\"", "\"High five!\""]];
  const DISAGREE = [["\"말도 안 돼. 이따 밥 먹으면서 설득한다.\"", "\"No way. I'll convince you over dinner.\""], ["\"너를 다시 봤다… 나쁜 뜻으로.\"", "\"I'm seeing you in a new light... not a good one.\""], ["\"이건 단톡방 투표로 가자.\"", "\"Let's take this to a group vote.\""]];
  let S = { day: -1, pick: null, streak: 0, last: -2, n: 0, unan: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:3px"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const qi = () => mix(d() + ":balance") % Q.length;
    const crew = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id).sort((a, b) => mix(d() + ":" + a) - mix(d() + ":" + b)).slice(0, 4);
    const theirs = (id, q) => mix(id + ":bal:" + q) % 2;
    const today = () => ({ q: qi(), opts: Q[qi()], ids: crew(), done: S.day === d(), pick: S.day === d() ? S.pick : null });
    function answer(i) {
      if (S.day === d() || (i !== 0 && i !== 1)) return null;
      const q = qi(), ids = crew();
      const same = ids.filter(id => theirs(id, q) === i), diff = ids.filter(id => theirs(id, q) !== i);
      same.forEach(id => K.bonds?.add?.(id, 1, "balance"));
      S.streak = S.last === d() - 1 ? S.streak + 1 : 1; S.last = d(); S.day = d(); S.pick = i; S.n++;
      const unanimous = ids.length >= 2 && diff.length === 0;
      if (unanimous) S.unan++;
      if (S.streak % 7 === 0) K.rpg?.addXP?.(40, L("밸런스 게임 이레 연속", "Balance game: seven days straight"));
      else K.rpg?.addXP?.(5, L("밸런스 게임", "Balance game"));
      K.life?.add?.("social", 3 + same.length);
      save();
      K.emit("balance", { q, pick: i, same: same.length, ids: same, streak: S.streak, unanimous });
      return { same, diff, unanimous, streak: S.streak };
    }
    let dialog = null;
    function open(res) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "balance"; document.body.append(dialog); }
      const t = today(), parts = [el("h2", null, L("🆚 단톡방 밸런스 게임", "🆚 Group chat: would you rather"))];
      if (!t.ids.length) parts.push(el("p", null, L("단톡방에 아직 친구가 없다. 친구를 사귀면 매일 문제가 올라와요.", "No friends in the chat yet. Make some and a question pops up daily.")));
      else {
        parts.push(el("p", null, L("오늘의 문제: 둘 중 하나만 고른다면?", "Today's question: if you had to pick one?")));
        if (!t.done) {
          t.opts.forEach((o, i) => { const b = btn(`${i ? "🅑" : "🅐"} ${P(o)}`, () => open(answer(i))); b.dataset.pick = i; parts.push(b); });
          parts.push(el("p", "sub", L(`${t.ids.map(nm).join(", ")} 답 완료. 내 답을 기다리는 중…`, `${t.ids.map(nm).join(", ")} have answered. Waiting on you...`)));
        } else {
          parts.push(el("p", null, L(`내 답: ${P(t.opts[t.pick])}`, `My pick: ${P(t.opts[t.pick])}`)));
          let na = mix(d() + ":ra") % 3, nd = mix(d() + ":rd") % 3;
          for (const id of t.ids) {
            const p = theirs(id, t.q), line = el("p", "sub");
            line.textContent = `${p === t.pick ? "🤝" : "⚔️"} ${nm(id)}: ${P(t.opts[p])} ` + P(p === t.pick ? AGREE[na++ % 3] : DISAGREE[nd++ % 3]);
            line.dataset.friend = id; parts.push(line);
          }
          if (res?.unanimous) { const u = el("p", "say", L("🎉 단톡방 대통합! 다 같은 쪽이다.", "🎉 Total agreement! Everyone picked the same.")); u.id = "balance-unan"; parts.push(u); }
        }
        parts.push(el("p", "sub", L(`연속 ${S.streak}일, 푼 문제 ${S.n}개`, `${S.streak}-day streak, ${S.n} answered`)));
      }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.balance = { open: () => open(), today, answer, Q, get state() { return S; } };
  });
})();
