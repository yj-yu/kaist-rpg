/* campus-errandnotes.js 쪽지 심부름: 친한 사이(우정 1단계) 특수 인물이 가끔 다른 인물에게 쪽지를 전해 달라고 한다.
   특수 인물과 이야기하면 하루 한 번 40% 확률로 쪽지를 받는다(들고 다닐 수 있는 건 하나). 받는 사람과 이야기하면 전해지고 답장 한 줄.
   둘이 bonds.json에서 아는 사이면 관계 종류(라이벌, 연구실 등)에 맞는 쪽지, 아니면 처음 건네는 쪽지.
   전하면 보낸 사람, 받은 사람 우정 +3, XP 40. 게임 이틀 안에 못 전하면 쪽지가 구겨져 사라진다.
   이벤트 noteDelivered {from, to}
   API: KRPG.noteErrand = {cur(), offer(from), deliver(to), state}  저장 localStorage "kaist.noteErrand.v1" {cur:{from,to,k,d}, day, total} */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]noteerrand=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.noteErrand.v1";
  let S = { cur: null, day: -1, total: 0 };
  try { S = { ...S, ...(JSON.parse(localStorage.getItem(KEY) || "null") || {}) }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const force = /[?&]noteerrand=1\b/.test(location.search);
  // 관계 종류별 [부탁, 쪽지 내용 요약, 답장]
  const T = {
    rival: [["이거 {b}한테 전해 줘. 읽고 표정이 어땠는지도 알려 주고.", "Give this to {b}. And tell me their face when they read it."], ["다음 판은 내가 이긴다는 선전포고", "A declaration that I'll win next time"], ["흥, 이번에도 내가 이길 거라고 전해 줘. 그리고 쪽지는 잘 받았다고도.", "Hmph. Tell them I'll win again. And that I got the note."]],
    lab: [["{b}한테 이거 좀. 실험 노트 몇 쪽 빌려 갔는지 적었어.", "Take this to {b}. I wrote which lab notebook pages they borrowed."], ["빌려 간 실험 노트 목록", "A list of borrowed notebook pages"], ["아, 그거 내일 돌려준다고 전해 줘. 커피도 같이.", "Tell them I'll return it tomorrow. With coffee."]],
    senior: [["{b}한테 고맙다고 쪽지 썼어. 직접 주긴 좀 쑥스럽네.", "I wrote {b} a thank-you note. Too shy to hand it over myself."], ["쑥스러운 감사 쪽지", "A shy thank-you note"], ["이런 걸 다. 다음에 밥 한번 먹자고 전해 줘.", "Oh, you shouldn't have. Tell them lunch is on me."]],
    team: [["{b}한테 다음 회의 시간 정리했어. 단톡은 다 묻혀서.", "Here's the next meeting time for {b}. The group chat buries everything."], ["회의 시간 쪽지", "A meeting-time note"], ["오케이, 그 시간 비워 둘게. 쪽지가 단톡보다 낫네.", "Okay, I'll keep that slot free. Notes beat group chats."]],
    club: [["동아리 공연 순서표야. {b}한테 줘.", "It's the club show lineup. Give it to {b}."], ["공연 순서표", "A show lineup"], ["내 순서가 마지막이네. 긴장되지만 좋아.", "I'm last in the lineup. Nervous, but good."]],
    friend: [["{b}한테 이거 전해 줄래? 별거 아닌데 웃길 거야.", "Can you pass this to {b}? It's nothing, but they'll laugh."], ["낙서 같은 웃긴 그림", "A silly doodle"], ["하하, 이거 냉장고에 붙여 둘래. 고맙다고 전해 줘.", "Haha, I'm sticking this on the fridge. Tell them thanks."]],
    student: [["{b}한테 질문 하나 적었어. 대신 좀 물어봐 줄래?", "I wrote a question for {b}. Could you ask for me?"], ["질문이 빼곡한 쪽지", "A note crammed with questions"], ["좋은 질문이네. 답은 뒷면에 적어 줄게.", "Good question. I'll write the answer on the back."]],
    none: [["{b} 알아? 말 한번 걸어 보고 싶었는데 쪽지로 대신할래.", "Do you know {b}? I've wanted to say hi. A note will do."], ["처음 건네는 인사 쪽지", "A first hello note"], ["나한테? 반갑다고 전해 줘. 다음에 마주치면 인사할게.", "For me? Tell them hi back. I'll say hello next time."]]
  };
  K.onBuilt(() => {
    const info = id => K.specials?.info?.(id), nm = id => info(id)?.name || id, emo = id => info(id)?.emoji || "🙂";
    const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
    const kindOf = (a, b) => { const e = (K.bonds?.edges?.() || []).find(x => (x[0] === a && x[1] === b) || (x[0] === b && x[1] === a)); return e && T[e[2]] ? e[2] : "none"; };
    function offer(from) {
      if (S.cur || (K.bonds?.level?.(from) || 0) < 1) return false;
      const pool = (K.specials?.list?.() || []).filter(x => x.met && x.id !== from).map(x => x.id);
      if (!pool.length) return false;
      // 아는 사이를 먼저 고른다
      const known = pool.filter(id => kindOf(from, id) !== "none"), from2 = known.length && Math.random() < .7 ? known : pool, to = from2[Math.floor(Math.random() * from2.length)];
      const k = kindOf(from, to);
      S.cur = { from, to, k, d: day() }; S.day = day(); save();
      const t = T[k];
      K.toast?.(`✉️ ${emo(from)} ${nm(from)}: ` + L(t[0][0].replace("{b}", jo(nm(to), "이", "")), t[0][1].replace("{b}", nm(to))), true);
      K.refreshGoals?.(); return true;
    }
    function deliver(to) {
      const c = S.cur; if (!c || c.to !== to) return false;
      S.cur = null; S.total++; save();
      K.bonds?.add?.(c.from, 3, "note"); K.bonds?.add?.(c.to, 3, "note");
      K.rpg?.addXP?.(40, L("쪽지 심부름", "Note delivery"));
      const t = T[c.k];
      K.toast?.(`✉️ ${emo(to)} ${nm(to)}: ` + L(t[2][0], t[2][1]) + L(" (우정 +3, +40 XP)", " (Friendship +3, +40 XP)"), true);
      K.emit("noteDelivered", { from: c.from, to: c.to });
      K.refreshGoals?.(); return true;
    }
    K.on("specialTalk", e => {
      const id = e?.id; if (!id) return;
      const c = S.cur;
      if (c && day() - c.d > 2) { S.cur = null; save(); K.toast?.(L("✉️ 들고 다니던 쪽지가 주머니에서 구겨져 버렸어요.", "✉️ The note you were carrying got crumpled in your pocket.")); }
      if (S.cur?.to === id) return void setTimeout(() => deliver(id), 400);
      if (!S.cur && S.day !== day() && (force || Math.random() < .4)) setTimeout(() => offer(id), 900);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null; const at = info(c.to)?.at;
      const T2 = T[c.k][1];
      return { ic: "✉️", color: "#8fb8de", t: L(`쪽지 전하기: ${nm(c.from)} → ${nm(c.to)}`, `Deliver a note: ${nm(c.from)} → ${nm(c.to)}`), m: L(T2[0], T2[1]) + (at ? L(", 지금 나와 있어요", ", out now") : L(", 수첩에서 시간을 봐요", ", check the notebook for hours")), ...(at ? { x: at.x, z: at.z } : {}) };
    });
    K.noteErrand = { cur: () => S.cur, offer, deliver, get state() { return S; } };
  });
})();
