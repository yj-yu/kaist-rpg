/* campus-juniorday.js: 🎟️ 후배의 날. 밥약(babyak)으로 끝까지 친해진 후배는 나흘 뒤 자기 무대에 선배를 부른다.
   - 도윤: E3 학과 게임 대회 결승, 서아: 대강당 연극 첫 무대, 민재: N3 새내기 풋살, 하린: 연구실 구경(진로 고민), 은호: 기숙사 저녁(향수병).
   - 그날 시간 안에 그 건물 카드를 열면 단추가 생긴다. 고를 것 셋 가운데 후배에게 꼭 맞는 하나가 있다. 은호는 가방에 엄마 반찬통이 있으면 나눠 먹을 수 있다.
   - 시간을 놓치면 후배가 괜찮다는 문자를 보내고 그걸로 끝.
   이벤트 juniorDay {id, pick, best, missed}
   API: KRPG.juniorDay = {open(id), invite(id), choose(id, k), EVENTS, live(id), state}  저장 "kaist.juniorday.v1"  끄기 ?juniorday=0, 시험 ?juniordayany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]juniorday=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.juniorday.v1", ANY = /[?&]juniordayany=1\b/.test(location.search);
  // id, 건물 판정, 시작, 끝, 제목, 초대 문자, 장면, 고를 것 [k, 말, 결과, best]
  const EVENTS = {
    doyun: [B => B?.b?.d === "E3", 18, 21, ["🎮 도윤의 게임 대회 결승", "🎮 Doyun's tournament final"], ["선배님!! 저 결승 갔어요. 저녁 6시 E3예요. 와 주시면 진짜 힘날 것 같아요", "Sunbae!! I made the final. Evening at 6, E3. It'd mean a lot if you came"],
      ["강의실 불을 끄고 화면 두 개를 띄웠다. 도윤이 손을 풀며 관중석을 훑는다.", "They've dimmed the lecture hall and put up two screens. Doyun flexes their fingers and scans the seats."],
      [["sign", ["종이에 이름 크게 써서 흔든다", "Wave a sign with their name in big letters"], ["도윤이 피켓을 보고 웃음이 터진다. 긴장이 풀린 손이 빨라진다. 2대 1 역전승.", "Doyun spots the sign and bursts out laughing. Relaxed hands, faster plays. Comes back to win 2-1."], true],
       ["coach", ["옆에서 작전을 훈수 둔다", "Coach from the sidelines"], ["도윤이 고개를 끄덕이긴 하는데 리듬이 흐트러진다. 아깝게 준우승.", "Doyun nods along but loses rhythm. A close second place."], false],
       ["quiet", ["조용히 뒤에서 지켜본다", "Watch quietly from the back"], ["끝나고 도윤이 \"오셨어요?\" 하며 뛰어온다. 준우승 상장을 보여 준다.", "Afterward Doyun runs over: \"You came?\" Shows off the runner-up certificate."], false]]],
    seoa: [B => B?.b?.n === "대강당", 19, 21, ["🎭 서아의 연극 첫 무대", "🎭 Seoa's first play"], ["선배님 저 첫 무대 서요! 대사는 한 줄이지만요 😅 저녁 7시 대강당이에요", "Sunbae, my first time on stage! Just one line though 😅 7 PM, the auditorium"],
      ["객석 불이 꺼진다. 2막 중간에 서아가 등장해 한 줄을 또박또박 말하고 퇴장한다.", "The house lights dim. Midway through Act 2, Seoa walks on, delivers one clear line, and exits."],
      [["line", ["끝나고 그 한 줄을 그대로 따라 해 준다", "Afterward, repeat that one line back to them"], ["서아가 \"그걸 외우셨어요?\" 하며 눈시울이 붉어진다. 다음 공연은 대사 다섯 줄이란다.", "\"You memorized it?\" Seoa tears up a little. Next show they get five lines."], true],
       ["flower", ["꽃 한 송이를 건넨다", "Hand over a single flower"], ["\"감사합니다!\" 꽃을 들고 동기들 사이로 사진을 찍으러 간다.", "\"Thank you!\" Off they go with the flower to take photos with the cast."], false],
       ["phone", ["중간중간 휴대폰을 확인한다", "Check your phone now and then"], ["서아가 \"재밌으셨어요?\" 묻는데 대답이 늦다. 조금 서운한 얼굴이다.", "\"Did you enjoy it?\" Your answer comes a beat late. Seoa looks a little hurt."], false]]],
    minjae: [B => B?.b?.d === "N3", 18, 21, ["⚽ 민재의 새내기 풋살", "⚽ Minjae's freshman futsal"], ["선배 저 새내기 풋살 리그 첫 경기요! 저녁 6시 N3 체육관이요. 배고플 때 와서 응원해 주세요 ㅋㅋ", "Sunbae, my first freshman futsal game! 6 PM, N3 gym. Come cheer, ideally when I'm hungry lol"],
      ["체육관 바닥에 공 튀는 소리가 울린다. 민재가 몸을 풀다 손을 크게 흔든다.", "The ball echoes off the gym floor. Minjae waves big mid-warmup."],
      [["snack", ["물과 바나나를 챙겨 간다", "Bring water and bananas"], ["하프타임에 바나나 두 개를 삼킨 민재가 후반에 두 골을 넣는다. \"선배 바나나 효과!\"", "At halftime Minjae inhales two bananas and scores twice in the second half. \"Sunbae banana power!\""], true],
       ["push", ["\"오늘 골 못 넣으면 밥 없다\" 외친다", "Yell \"No goal, no dinner!\""], ["민재가 웃긴 하는데 슛마다 힘이 들어가 다 뜬다. 무승부.", "Minjae laughs, but every shot sails high from trying too hard. A draw."], false],
       ["photo", ["경기 사진을 찍어 준다", "Take photos of the game"], ["사진 속 민재가 공중에 떠 있다. 프로필 사진이 바로 바뀐다.", "One shot catches Minjae mid-air. It's their profile pic within minutes."], false]]],
    harin: [B => B?.b?.k === "lab", 15, 18, ["🔬 하린의 연구실 구경", "🔬 Harin's lab visit"], ["선배님, 혹시 연구실 구경 시켜 주실 수 있어요? 전공 정하기 전에 진짜 분위기를 보고 싶어서요. 오후 3시쯤 어떠세요?", "Sunbae, could you show me a lab? I want to see what it's really like before choosing a major. Around 3 PM?"],
      ["하린이 연구실 문 앞에서 숨을 고른다. 칠판엔 지우다 만 수식이, 책상엔 식은 커피가 있다.", "Harin takes a breath at the lab door. Half-erased equations on the board, cold coffee on the desk."],
      [["honest", ["실패한 실험 이야기도 솔직하게 해 준다", "Be honest, failed experiments included"], ["하린이 수첩에 받아 적는다. \"이런 얘기를 듣고 싶었어요. 그래도 해 보고 싶네요.\"", "Harin takes notes. \"This is what I wanted to hear. I still want to try it.\""], true],
       ["shiny", ["좋은 장비와 성과만 보여 준다", "Show only the fancy gear and wins"], ["\"멋있어요!\" 하는데 질문이 점점 줄어든다.", "\"So cool!\" But the questions slowly dry up."], false],
       ["any", ["\"전공은 아무거나 해도 괜찮아\" 한다", "Say \"Any major is fine, really\""], ["하린이 고개를 끄덕이지만 고민은 그대로인 얼굴이다.", "Harin nods, still clearly stuck."], false]]],
    eunho: [B => B?.b?.k === "dorm", 18, 21, ["🍲 은호와 기숙사 저녁", "🍲 Dorm dinner with Eunho"], ["선배님… 오늘 저녁 같이 드실 수 있어요? 기숙사 휴게실에서요. 그냥 누구랑 밥 먹고 싶어서요", "Sunbae… could we have dinner tonight? In the dorm lounge. I just want to eat with someone"],
      ["휴게실 전자레인지 앞에서 은호가 컵라면 두 개를 들고 서 있다. 창밖은 벌써 깜깜하다.", "Eunho stands by the lounge microwave holding two cup noodles. It's already dark out."],
      [["banchan", ["엄마 반찬통을 열어 같이 먹는다", "Open Mom's side-dish container and share"], ["은호가 멸치볶음을 한 입 먹고 말이 없다. 한참 뒤에 \"저희 엄마 맛이랑 비슷해요\" 한다.", "Eunho takes a bite of the anchovies and goes quiet. After a while: \"Tastes like my mom's.\""], true],
       ["listen", ["고향 음식 이야기를 물어본다", "Ask about food from home"], ["은호가 고향 시장 국밥 이야기를 하다 웃는다. 방학 때 같이 가자고 한다.", "Eunho laughs while describing the market soup back home. Invites you to go over break."], true],
       ["fine", ["\"다들 그래, 금방 익숙해져\" 한다", "Say \"Everyone feels that way, you'll get used to it\""], ["\"그렇겠죠.\" 은호가 라면만 젓는다.", "\"I guess.\" Eunho just stirs the noodles."], false]]]
  };
  const NAME = id => { const j = K.babyak?.JUNIORS?.find(x => x[0] === id); return j ? P(j[1]) : id; };
  let S = { plan: {}, done: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { plan: o.plan || {}, done: o.done || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const live = id => { const p = S.plan[id], E = EVENTS[id]; return !!(p != null && E && !S.done[id] && (ANY || (d() === p && h() >= E[1] && h() < E[2]))); };
    function invite(id) {
      const E = EVENTS[id]; if (!E || S.plan[id] != null || S.done[id]) return null;
      S.plan[id] = d() + 4; save();
      const cal = K.clock?.calendar, dd = cal ? new Date(cal.year, cal.month - 1, cal.date + 4) : null;
      const when = dd ? L(`${dd.getMonth() + 1}월 ${dd.getDate()}일`, `${dd.getMonth() + 1}/${dd.getDate()}`) : "";
      K.toast?.(`💬 ${NAME(id)} (${when}): "${P(E[4])}"`, true);
      K.refreshGoals?.(); return S.plan[id];
    }
    K.on("babyak", e => { if (e?.lv >= 3) setTimeout(() => invite(e.id), 2000); });
    function choose(id, k) {
      if (!live(id)) return null;
      const E = EVENTS[id], c = E[6].find(x => x[0] === k); if (!c) return null;
      if (k === "banchan") { if (!(K.bag?.state?.inv?.mom_banchan > 0)) return null; K.bag.state.inv.mom_banchan--; try { localStorage.setItem("kaist.bag.v1", JSON.stringify(K.bag.state)); } catch (e) {} }
      S.done[id] = { pick: k, best: c[3] }; save();
      K.life?.add?.("social", 12); K.life?.add?.("fun", c[3] ? 10 : 4);
      K.rpg?.addXP?.(c[3] ? 40 : 20, L("후배의 날", "A junior's big day"));
      K.emit("juniorDay", { id, pick: k, best: c[3], missed: false });
      K.refreshGoals?.(); return { best: c[3], line: c[2] };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 5) return; tick = 0;
      if (ANY) return;
      for (const id in S.plan) {
        const E = EVENTS[id]; if (S.done[id] || !E) continue;
        if (d() > S.plan[id] || (d() === S.plan[id] && h() >= E[2])) {
          S.done[id] = { missed: true }; save();
          K.toast?.(L(`💬 ${NAME(id)}: "선배님 바쁘셨죠? 괜찮아요! 다음에 밥 한 번 더 사 주세요 ㅎㅎ"`, `💬 ${NAME(id)}: "You must've been busy, sunbae. It's okay! Just buy me another meal sometime"`), true);
          K.emit("juniorDay", { id, missed: true }); K.refreshGoals?.();
        }
      }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const id = Object.keys(S.plan).find(x => !S.done[x] && EVENTS[x] && S.plan[x] >= d()); if (!id) return null;
      const E = EVENTS[id], today = S.plan[id] === d();
      return { ic: "🎟️", color: "#c98fd8", t: P(E[3]).replace(/^\S+ /, ""), m: today ? L(`오늘 ${E[1]}~${E[2]}시, 그 건물 카드에서`, `Today ${E[1]}:00-${E[2]}:00, from that building's card`) : L(`${S.plan[id] - d()}일 뒤 ${E[1]}시`, `In ${S.plan[id] - d()} days, ${E[1]}:00`), later: !today };
    });

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "juniorday"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🎟️ 후배의 날", "🎟️ A junior's big day")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open(id, msg) {
      const parts = []; if (msg) { const p = el("div"); p.id = "juniorday-say"; for (const m of [].concat(msg)) p.append(el("p", "say", m)); parts.push(p); }
      const E = EVENTS[id];
      if (!E || !live(id)) { if (!msg) parts.push(el("p", null, L("밥약으로 아주 친해진 후배는 자기 무대에 선배를 불러요.", "Freshmen you get really close with over meals will invite you to their big moments."))); return frame(parts); }
      parts.push(el("h3", null, P(E[3]))); parts.push(el("p", null, P(E[5])));
      for (const c of E[6]) {
        if (c[0] === "banchan" && !(K.bag?.state?.inv?.mom_banchan > 0)) continue;
        const b = btn(P(c[1]), () => { const r = choose(id, c[0]); if (r) open(id, P(r.line)); }); b.dataset.k = c[0];
        b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; parts.push(b);
      }
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#juniorday-card")?.remove();
      const id = Object.keys(EVENTS).find(x => live(x) && EVENTS[x][0](B)); if (!id) return;
      const box = el("div", "fact"); box.id = "juniorday-card";
      const b = btn(P(EVENTS[id][3]), () => { K.closeCard?.(); open(id); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    K.juniorDay = { open, invite, choose, EVENTS, live, get state() { return S; } };
  });
})();
