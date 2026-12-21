/* campus-haramkeeper.js: 🗝️ 메인 이야기 6부 뒤 이야기. 마지막 장(c36)에서 반납함 열쇠를 받은 하람이 아흐레마다 '열쇠 일지'를 문자로 보낸다.
   - 일지 여섯(첫 답장 쓰기, 책 2권이 찬 날, 버스로 답장 배달, 실수, 다음 지기 찾기, 첫 봄 편지). 다 오면 끝.
   - 새 일지가 오면 알림과 목표판 줄. 열어서 읽고 답장 둘 가운데 하나를 고른다. 하람(freshman)과 우정 +2(why haramkeeper), XP 50.
   - 마지막 일지에 답하면 가방 spare_key(반납함 보조 열쇠, 버프).
   이벤트 haramNote {k, n, done}
   API: KRPG.haramKeeper = {open(), due(), reply(k, pick), NOTES, state}  저장 "kaist.haramkeeper.v1"  끄기 ?haramkeeper=0, 시험 ?haramkeeperany=1(날 기다림 없이) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]haramkeeper=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.haramkeeper.v1", ANY = /[?&]haramkeeperany=1\b/.test(location.search), GAP = 9, NPC = "freshman";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  // [이모지, 일지, 답장 둘: [내 말, 하람 반응]]
  const NOTES = [
    ["✏️", ["열쇠 일지 1. 칼국수집 벽 새내기한테 첫 답장을 썼어요. 세 번 고쳐 썼는데 결국 '어서 와요' 한 줄이 제일 나았어요.", "Key log 1. I wrote my first reply to the freshman on the kalguksu wall. Rewrote it three times, and in the end 'Welcome' was the best line."],
      [[["한 줄이 제일 어려운 거야", "One line is the hardest kind"], ["\"그쵸?! 선배도 그랬어요?\" 하람이 웃는 이모티콘을 셋 보낸다.", "\"Right?! Was it like that for you too?\" Haram sends three laughing emoji."]],
       [["세 번 고친 것도 책 뒤에 붙여 둬", "Stick the three drafts in the back too"], ["\"부끄러운데... 그래도 붙일게요. 다음 사람이 덜 떨게.\"", "\"Embarrassing... but I will. So the next person is less nervous.\""]]]],
    ["📚", ["열쇠 일지 2. 2권이 다 찼어요! 반납함 지기 선배가 3권 공책을 사 줬어요. 표지에 뭐라고 쓸지 모르겠어요.", "Key log 2. Volume 2 is full! The old keeper bought a notebook for Volume 3. I don't know what to write on the cover."],
      [[["'답장하는 도시, 3권'", "'The City That Writes Back, Vol. 3'"], ["\"너무 멋있다. 그대로 쓸게요.\" 사진이 온다. 글씨가 조금 삐뚤다.", "\"So cool. I'm writing that exactly.\" A photo arrives. The letters lean a little."]],
       [["표지는 비워 두고 첫 사람이 쓰게", "Leave it blank for the first writer"], ["\"아, 그게 더 좋다. 첫 장 쓰는 사람한테 표지도 맡길게요.\"", "\"Oh, that's better. Whoever writes first gets the cover too.\""]]]],
    ["🚌", ["열쇠 일지 3. 처음으로 혼자 버스 타고 답장 배달했어요. 송촌 방앗간 할아버지요. 갈아타는 데서 한 번 잘못 내렸어요.", "Key log 3. My first solo reply delivery by bus. To the grandpa at the Songchon mill. I got off at the wrong transfer once."],
      [[["잘못 내린 정류장도 동네 구경이야", "A wrong stop is still a tour"], ["\"맞아요, 거기서 붕어빵 샀어요.\" 붕어빵 사진이 온다.", "\"True, I bought fish-shaped buns there.\" A photo of bungeoppang arrives."]],
       [["다음엔 내가 갈아타는 곳 알려 줄게", "Next time I'll show you the transfer"], ["\"진짜요? 그럼 다음 배달은 같이 가요!\"", "\"Really? Then let's do the next delivery together!\""]]]],
    ["😣", ["열쇠 일지 4. 실수했어요. 답장 하나를 엉뚱한 사람한테 줬어요. 둔산 구두 부스 사장님 건데 미술관 해설사님한테... 다시 받아 왔어요.", "Key log 4. I messed up. I gave a reply to the wrong person. It was for the Dunsan shoe booth owner, but I gave it to the museum docent... I got it back."],
      [[["나도 처음엔 편지 거꾸로 붙였어", "I pinned my first letter upside down"], ["\"하하하 진짜요? 그럼 저 괜찮은 거죠?\" 한결 가벼워진 말투다.", "\"Hahaha really? So I'm okay?\" The tone is much lighter."]],
       [["해설사님도 편지 읽고 좋아하셨겠다", "Bet the docent enjoyed reading it"], ["\"사실 웃으면서 자기도 답장 쓴대요. 실수 덕에 한 통 늘었어요.\"", "\"Actually they laughed and said they'd write one too. My mistake earned us a letter.\""]]]],
    ["🔍", ["열쇠 일지 5. 반납함에 매주 오는 새내기가 있어요. 늘 2권만 읽고 가요. 나중에 열쇠 맡겨도 될까요?", "Key log 5. There's a freshman who comes to the return box every week. Always reads Volume 2 and leaves. Could I hand them the keys someday?"],
      [[["너한테 그랬던 것처럼 먼저 말 걸어 봐", "Talk to them first, like someone did for you"], ["\"선배가 저한테 했던 것처럼요. 다음 주에 말 걸어 볼게요.\"", "\"Like you did for me. I'll say hi next week.\""]],
       [["그 친구가 답장을 쓰면 그때", "When they write a reply, then"], ["\"아, 답장이 열쇠네요. 기다려 볼게요.\"", "\"Oh, the reply is the key. I'll wait.\""]]]],
    ["🌸", ["열쇠 일지 6. 다음 봄 편지를 썼어요. 내년 새내기한테요. 마지막 줄은 선배 문장 빌렸어요. '이 도시는 답장을 해요.' 보조 열쇠 하나 선배 거예요.", "Key log 6. I wrote the letter for next spring, to next year's freshmen. I borrowed your line for the last one: 'This city writes back.' One spare key is yours."],
      [[["열쇠는 너 졸업할 때 돌려줄게", "I'll give the key back when you graduate"], ["\"그럼 꼭 졸업식에 와야 해요. 약속!\"", "\"Then you have to come to my graduation. Promise!\""]],
       [["그 문장, 이제 네 거야", "That line is yours now"], ["\"...선배, 저 지금 도서관에서 울 뻔했어요.\"", "\"...I almost cried in the library just now.\""]]]]
  ];
  let S = { start: null, read: {}, picks: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const ended = () => !!K.mainstory?.state?.done?.c36;
    const arrived = () => S.start == null ? 0 : ANY ? NOTES.length : Math.min(NOTES.length, 1 + Math.floor((d() - S.start) / GAP));
    const due = () => { const n = arrived(); for (let k = 0; k < n; k++) if (!S.read[k]) return k; return -1; };
    const arm = () => { if (S.start == null && ended()) { S.start = d() + 2; save(); } };
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.spare_key) K.bag.ITEMS.spare_key = { ic: "🗝️", n: ["반납함 보조 열쇠", "Spare return-box key"], price: 0, buff: 10, d: ["하람이 맡긴 반납함 보조 열쇠. 들고 있으면 10분 동안 XP +10%.", "The spare return-box key Haram gave you. Hold it for +10% XP for 10 minutes."] }; };
    setTimeout(reg, 0);
    K.on("storyChapter", e => { if (e?.id === "c36") arm(); });
    let lastNote = -1, acc = 0;
    K.onFrame(dt => {
      if ((acc += dt) < 2) return; acc = 0; arm();
      const k = due(); if (k >= 0 && k !== lastNote) { lastNote = k; if (S.start != null && d() >= S.start) K.toast?.("🗝️ " + L("하람에게서 열쇠 일지가 왔어요.", "A key log arrived from Haram.")); }
    });
    function reply(k, pick) {
      if (k == null || k < 0 || k >= arrived() || S.read[k] || (S.start != null && d() < S.start && !ANY) || !NOTES[k][2][pick]) return null;
      S.read[k] = d() + 1; S.picks[k] = pick; save();
      K.bonds?.add?.(NPC, 2, "haramkeeper");
      K.rpg?.addXP?.(50, L("하람의 열쇠 일지", "Haram's key log"));
      const n = Object.keys(S.read).length, done = n >= NOTES.length;
      if (done) { reg(); K.bag?.add?.("spare_key", 1); }
      K.emit("haramNote", { k, n, done });
      return { k, n, done, said: NOTES[k][2][pick][1] };
    }
    let dialog = null, msg = null;
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "haramkeeper"; document.body.append(dialog); }
      const parts = [];
      if (msg) { parts.push(el("p", "say", msg)); msg = null; }
      const k = due();
      parts.push(el("p", "sub", L(`받은 일지 ${Object.keys(S.read).length}/${NOTES.length}`, `Logs read ${Object.keys(S.read).length}/${NOTES.length}`)));
      if (k >= 0 && !(S.start != null && d() < S.start && !ANY)) {
        const nt = NOTES[k];
        parts.push(el("p", "letter", `${nt[0]} ${P(nt[1])}`));
        nt[2].forEach((r, i) => { const b = btn("💬 " + P(r[0]), () => { const z = reply(k, i); if (z) msg = P(NOTES[k][2][i][1]) + (z.done ? " " + L("가방에 반납함 보조 열쇠가 들어왔다.", "A spare return-box key is now in your bag.") : ""); open(); }); b.dataset.reply = i; parts.push(b); });
      } else parts.push(el("p", null, S.start == null ? L("메인 이야기 6부를 끝내면 하람이 반납함 지기가 돼요.", "Finish act 6 of the main story and Haram becomes the book drop keeper.") : Object.keys(S.read).length >= NOTES.length ? L("하람의 열쇠 일지는 여기까지. 반납함은 이제 하람이 지켜요.", "That's the last of Haram's key logs. The return box is in Haram's hands now.") : L("다음 일지를 기다려요.", "Waiting for the next log.")));
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🗝️ 하람의 열쇠 일지", "🗝️ Haram's key log")), ...parts); if (!dialog.open) dialog.showModal();
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const k = due(); if (k < 0 || (S.start != null && d() < S.start && !ANY)) return null;
      return { ic: "🔐", color: "#c9a26b", t: L("하람의 열쇠 일지", "Haram's key log"), m: L(`${k + 1}/${NOTES.length}번째 일지`, `Log ${k + 1}/${NOTES.length}`), go: open };
    });
    K.haramKeeper = { open, due, reply, NOTES, get state() { return S; } };
  });
})();
