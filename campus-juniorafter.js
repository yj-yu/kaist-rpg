/* campus-juniorafter.js: 💌 후배 그 뒤. 후배의 날(juniorDay)에 다녀온 지 20일쯤 지나면 그 후배가 근황 문자를 보낸다(9~21시, 한 번).
   - 꼭 맞게 응원했으면(best) 좋은 소식, 아니면 담담한 소식. 놓친 후배는 소식이 없다.
   - 하린은 전공을 정했다는 소식, 은호는 고향 친구를 대전에서 사귀었다는 소식 등. 좋은 소식이면 가방에 후배가 보낸 작은 선물.
   이벤트 juniorAfter {id, best}
   API: KRPG.juniorAfter = {due(), deliver(id), NEWS, state}  저장 "kaist.juniorafter.v1"  끄기 ?juniorafter=0, 시험 ?juniorafterday=n */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]juniorafter=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.juniorafter.v1", WAIT = +((location.search.match(/[?&]juniorafterday=(\d+)/) || [])[1] ?? 20);
  // id: [좋은 소식, 담담한 소식, 선물 가방 id, 선물]
  const NEWS = {
    doyun: [["선배님! 저 학교 대표로 지역 대회 나가요. 그때 피켓 아직 책상에 붙여 놨어요 ㅋㅋ", "Sunbae! I'm repping the school at the regional tournament. Your sign is still taped to my desk lol"], ["선배님 저 요즘 게임 좀 쉬고 공부해요. 그래도 결승 와 주셔서 감사했어요", "Taking a break from games to study. Still, thanks for coming to the final"], "junior_keyring", ["🔑", ["게임 대회 기념 열쇠고리", "Tournament keyring"], ["도윤이 대회 기념품을 하나 더 받아 왔다며 줬다.", "Doyun got an extra tournament souvenir for you."]]],
    seoa: [["선배님!! 다음 공연 주연 됐어요. 대사 외우는 법은 선배님 따라 하기로 했어요", "Sunbae!! I got the lead in the next show. I'm memorizing lines your way"], ["다음 공연은 무대 뒤 소품 맡았어요. 그것도 재밌더라고요", "I'm on props for the next show. Turns out that's fun too"], "junior_ticket", ["🎟️", ["연극 초대권", "Play ticket"], ["서아가 주연 공연 초대권을 보냈다.", "Seoa sent a ticket to the show they're starring in."]]],
    minjae: [["선배 저 새내기 리그 득점왕 했어요! 바나나 효과 아직 유효함", "Sunbae, I won the freshman league golden boot! Banana power still works"], ["선배 저희 팀 4강에서 졌어요. 다음 학기에 다시 해요!", "We lost in the semis. Next semester!"], "junior_medal", ["🏅", ["메달 모양 초콜릿", "Medal chocolate"], ["민재가 \"선배 몫\"이라며 메달 모양 초콜릿을 줬다.", "Minjae handed over a medal-shaped chocolate \"for sunbae.\""]]],
    harin: [["선배님, 저 전공 정했어요. 연구실 이야기 듣고 오히려 확신이 생겼어요. 고마워요", "Sunbae, I picked my major. Hearing the real lab stories made me sure. Thank you"], ["아직 전공은 고민 중이에요. 그래도 연구실 구경은 도움이 됐어요", "Still deciding on a major. The lab visit helped though"], "junior_note", ["📝", ["하린의 감사 쪽지", "Harin's thank-you note"], ["하린이 전공 신청서 사본에 감사 쪽지를 붙여 보냈다.", "Harin sent a copy of the major form with a thank-you note."]]],
    eunho: [["선배님! 기숙사에서 같은 고향 친구를 만났어요. 이제 주말마다 같이 밥 먹어요", "Sunbae! I met someone from my hometown in the dorm. We eat together every weekend now"], ["요즘은 좀 괜찮아요. 그때 같이 밥 먹어 주셔서 감사했어요", "Doing a bit better lately. Thanks for having dinner with me that night"], "junior_snack", ["🍘", ["은호네 고향 과자", "Eunho's hometown snack"], ["은호가 고향에서 온 과자 한 봉지를 나눠 줬다.", "Eunho shared a bag of snacks from home."]]]
  };
  let S = { at: {}, sent: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { at: o.at || {}, sent: o.sent || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const reg = () => { const I = K.bag?.ITEMS; if (!I) return; for (const n of Object.values(NEWS)) if (!I[n[2]]) I[n[2]] = { ic: n[3][0], n: n[3][1], price: 0, buff: 5, d: n[3][2] }; };
  setTimeout(reg, 0);

  K.onBuilt(() => {
    reg(); setTimeout(reg, 0);
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const NAME = id => { const j = K.babyak?.JUNIORS?.find(x => x[0] === id); return j ? P(j[1]) : id; };
    K.on("juniorDay", e => { if (!e?.id || e.missed || !NEWS[e.id] || S.at[e.id]) return; S.at[e.id] = { day: d(), best: !!e.best }; save(); });
    const due = () => Object.keys(S.at).filter(id => S.sent[id] == null && d() - S.at[id].day >= WAIT);
    function deliver(id) {
      const a = S.at[id], n = NEWS[id]; if (!a || !n || S.sent[id] != null) return null;
      S.sent[id] = d(); save();
      K.toast?.(`💌 ${NAME(id)}: "${P(a.best ? n[0] : n[1])}"`, true);
      if (a.best) { reg(); K.bag?.add?.(n[2], 1); setTimeout(() => K.toast?.(`${n[3][0]} ` + P(n[3][2]), true), 2200); }
      K.life?.add?.("fun", a.best ? 8 : 3);
      K.emit("juniorAfter", { id, best: a.best });
      return { best: a.best };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 7) return; tick = 0;
      if (h() < 9 || h() >= 21) return;
      const id = due()[0]; if (id) deliver(id);
    });
    K.juniorAfter = { due, deliver, NEWS, get state() { return S; } };
  });
})();
