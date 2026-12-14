/* campus-cityreplies.js: 📬 메인 이야기 뒤 이야기. 5부 마지막 장(c30)을 끝내면 학술문화관(E9) 반납함에 도시 사람들의 답장이 이레마다 하나씩 온다.
   - 답장 여덟 통(첫차 기사님, 극단 배우, 경비 할아버지, 광장 꼬마, 칼국수집 사장님, 반납함에서 책을 찾은 새내기 등). 다 오면 끝.
   - 새 답장이 오면 알림과 목표판 줄. E9 건물 카드에 가면(visit) 읽는다. 읽으면 XP 60, 매력 경험.
   - 읽은 답장마다 짧은 답장을 고를 수 있다(둘 가운데 하나, 기록만).
   이벤트 cityReply {k, n}
   API: KRPG.cityReplies = {open(), due(), read(k, pick), LETTERS, state}  저장 "kaist.cityreplies.v1"  끄기 ?cityreplies=0, 시험 ?cityrepliesany=1(날 기다림 없이) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cityreplies=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.cityreplies.v1", ANY = /[?&]cityrepliesany=1\b/.test(location.search), GAP = 7;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  // [이모지, 보낸 사람, 편지, 답장 둘]
  const LETTERS = [
    ["🚌", ["첫차 기사님", "The first-bus driver"], ["책 잘 받았어요. 우리 차고지 휴게실에 꽂아 뒀더니 기사들이 돌려 읽어요. 새벽 네 시 반에 편지 읽는 사람들, 상상돼요?", "Got the book. I left it in our depot break room and the drivers pass it around. Can you picture people reading letters at 4:30 a.m.?"], [["\"내일 첫차 타고 손 흔들게요\"", "\"I'll wave from tomorrow's first bus\""], ["\"휴게실에 사탕 한 봉지 보낼게요\"", "\"I'll send a bag of candy for the break room\""]]],
    ["🎭", ["극단 막내 배우", "The theater's youngest actor"], ["그날 대사 까먹은 사람 저예요. 막 뒤 목소리 덕분에 계속 무대에 서요. 다음 연극 대본, 제일 먼저 보여 드릴게요.", "I'm the one who forgot that line. Thanks to the voice in the wings, I'm still on stage. You'll see the next script first."], [["\"이번엔 안 까먹을 거예요\"", "\"You won't forget this time\""], ["\"까먹어도 막 뒤에 있을게요\"", "\"Forget all you like, I'll be in the wings\""]]],
    ["🔦", ["관평 경비 할아버지", "The Gwanpyeong night guard"], ["손주 데리러 가는 밤길에 손전등을 켜요. 손주가 그 빛이 대학생이 고쳐 준 거냐고 물어요. 맞다고 했어요.", "I light the flashlight on night walks to fetch my grandkid. The kid asks if a university student fixed it. I said yes."], [["\"고장 나면 또 가져오세요\"", "\"Bring it back if it breaks again\""], ["\"손주한테 안부 전해 주세요\"", "\"Say hi to your grandkid for me\""]]],
    ["🃏", ["광장 꼬마", "The kid from the plaza"], ["저 학교에서 카드 마술 했어요!! 가운데 가운데 가운데!! 선생님도 놀랐어요. 다음엔 제가 쌤 놀래킬 거예요.", "I did the card trick at school!! Middle middle middle!! Even my teacher was amazed. Next time I'll amaze YOU."], [["\"기다리고 있을게\"", "\"I'll be waiting\""], ["\"새 마술 하나 더 알려 줄게\"", "\"I'll teach you a new one\""]]],
    ["🍜", ["칼국수집 사장님", "The kalguksu shop owner"], ["벽에 남긴 빈칸에 누가 또 편지를 붙였어. 이번엔 우리 집 국물 얘기야. 국물이 편지보다 따뜻하대. 허허.", "Someone pinned a letter in that empty spot. This one's about my broth. Says it's warmer than letters. Ha."], [["\"사실이잖아요\"", "\"Well, it's true\""], ["\"이번 주에 국수 먹으러 갈게요\"", "\"I'll come for noodles this week\""]]],
    ["📚", ["반납함에서 책을 찾은 새내기", "The freshman who found the book"], ["책 맨 끝에 제 편지도 한 장 붙였어요. 아직 대전이 낯선데, 이 책 들고 동네 하나씩 가 보려고요.", "I added my own letter at the end of the book. Daejeon's still strange to me, so I'll take the book and visit one neighborhood at a time."], [["\"첫 동네는 버스 타고 가 봐요\"", "\"Take the bus to your first one\""], ["\"모르는 거 있으면 물어봐요\"", "\"Ask me anything\""]]],
    ["🏛️", ["동네 극단 연출가", "The theater director"], ["편지 이야기를 연극으로 만들기로 했어요. 제목은 '답장하는 도시'. 첫 공연 날 맨 앞자리 비워 둘게요.", "We're turning the letters into a play. Title: 'The City That Writes Back.' Front row's reserved for opening night."], [["\"꽃다발 들고 갈게요\"", "\"I'll bring flowers\""], ["\"이번엔 객석에서 볼게요\"", "\"This time I'll watch from the seats\""]]],
    ["✉️", ["이십 년 전 편지의 주인", "The writer of the letter from twenty years ago"], ["후배에게. 내 편지가 이렇게 멀리 갈 줄 몰랐어. 이 도시가 답장한다는 문장, 나도 이제 믿어. 고마워.", "To my junior. I never imagined my letter would travel this far. That line about the city writing back, I believe it now. Thank you."], [["\"선배 덕분에 시작했어요\"", "\"It all started with you\""], ["\"이제 제가 다음 편지를 쓸게요\"", "\"Now I'll write the next letter\""]]]
  ];
  let S = { start: null, read: {}, picks: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const ended = () => !!K.mainstory?.state?.done?.c30;
    // 지금까지 온 답장 수
    const arrived = () => S.start == null ? 0 : ANY ? LETTERS.length : Math.min(LETTERS.length, 1 + Math.floor((d() - S.start) / GAP));
    const due = () => { const n = arrived(); for (let k = 0; k < n; k++) if (!S.read[k]) return k; return -1; };
    const arm = () => { if (S.start == null && ended()) { S.start = d(); save(); } };
    K.on("storyChapter", e => { if (e?.id === "c30") { arm(); setTimeout(() => K.toast?.("📬 " + L("반납함에 첫 답장이 왔어요. 학술문화관(E9)에 들러 보세요.", "The first reply is in the return box. Stop by the library (E9).")), 4000); } });
    let lastNote = -1, acc = 0;
    K.onFrame(dt => { if ((acc += dt) < 2) return; acc = 0; arm(); const n = arrived(); if (n > 1 && n !== lastNote && due() === n - 1 && lastNote !== -1) K.toast?.("📬 " + L("반납함에 새 답장이 왔어요.", "A new reply is in the return box.")); if (lastNote === -1 || n !== lastNote) lastNote = n; });
    function read(k, pick) {
      if (k == null || k < 0 || k >= arrived() || S.read[k]) return null;
      S.read[k] = d() || 1; if (pick === 0 || pick === 1) S.picks[k] = pick; save();
      K.rpg?.addXP?.(60, L("도시의 답장", "Reply from the city"));
      K.skills?.gain?.("cha", 2);
      const n = Object.keys(S.read).length;
      K.emit("cityReply", { k, n });
      return { k, n };
    }
    let dialog = null;
    function open(k) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "cityreplies"; document.body.append(dialog); }
      const parts = [el("h2", null, L("📬 반납함의 답장", "📬 Replies in the return box"))];
      if (k == null) k = due();
      if (k >= 0) {
        const t = LETTERS[k];
        parts.push(el("p", "sub", `${t[0]} ${P(t[1])}`), el("p", "letter", P(t[2])));
        const r = el("div", "row");
        t[3].forEach((o, i) => { const b = btn(P(o), () => { read(k, i); dialog.close(); setTimeout(() => open(), 50); }); b.dataset.pick = i; r.append(b); });
        parts.push(r);
      } else {
        parts.push(el("p", "sub", L(`받은 답장 ${Object.keys(S.read).length}/${LETTERS.length}`, `${Object.keys(S.read).length}/${LETTERS.length} replies read`)));
        for (const [kk] of Object.entries(S.read)) { const t = LETTERS[kk]; parts.push(el("p", "letter", `${t[0]} ${P(t[1])}: ${P(t[2])}`)); }
        if (arrived() < LETTERS.length && S.start != null) parts.push(el("p", "sub", L("다음 답장은 며칠 뒤에 와요.", "The next reply comes in a few days.")));
      }
      const c = el("div", "row"); c.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(c);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== "E9" || due() < 0) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#cityreply-card")?.remove();
      const box = el("div", "fact"); box.id = "cityreply-card";
      const b = el("button", null, "📬 " + L("반납함에 온 답장 읽기", "Read the reply in the return box")); b.type = "button"; b.dataset.cityreply = "1"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (due() < 0) return null;
      const B = (K.buildings || []).find(B => B.b?.d === "E9");
      return { ic: "📬", color: "#e8c07a", t: L("반납함에 답장이 왔어요", "A reply in the return box"), m: L("학술문화관(E9)", "Library (E9)"), go: () => open(), ...(B ? { x: B.c[0], z: B.c[1], place: B.b?.n } : {}) };
    });
    K.cityReplies = { open, due, read, arrived, LETTERS, get state() { return S; } };
  });
})();
