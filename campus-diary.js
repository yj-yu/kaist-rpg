/* campus-diary.js: 📔 교환일기. 친한 친구(인맥 2단계 이상) 한 명과 공책 한 권을 주고받는다. 📱 휴대폰 앱이나 목표판에서 연다.
   - 내 차례: 주제 여섯 가운데 하나로 한 쪽 쓰기. 친구마다 좋아하는 주제(+3)와 꺼리는 주제(+0, 답장이 짧다)가 숨어 있고, 나머지는 +1.
   - 공책은 이틀 뒤 돌아온다. 친구 답장 끝에 묻는 말이 있으면, 다음 쪽을 그 주제로 쓸 때 +2 더.
   - 다섯 번 오가면 공책이 다 찬다: 기념품(가방), 취향 노트에 '일기 주제' 칸. 그 뒤 다른 친구와 새 공책.
   이벤트 diaryWrite {id, topic, fav, touchy, follow, n}, diaryDone {id}
   API: KRPG.diary = {open(), start(id), write(topic), fav(id), touchy(id), TOPICS, state}  저장 "kaist.diary.v1"  끄기 ?diary=0, 시험 ?diaryfast=1(공책 바로 돌아옴) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]diary=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.diary.v1", FAST = /[?&]diaryfast=1\b/.test(location.search), PAGES = 5;
  // 주제: [아이콘, 이름, 내가 쓴 글, 좋아할 때 답장, 보통 답장, 꺼릴 때 답장, 되묻는 말]
  const TOPICS = [
    ["🍜", ["오늘 먹은 것", "What I ate today"], ["학식 메뉴가 또 바뀌었다. 그래도 제일 맛있는 건 밤 열한 시 컵라면.", "The cafeteria menu changed again. Still, the best meal is an 11 p.m. cup of ramen."],
      ["나도 컵라면 파야! 다음엔 내가 아는 숨은 조합 알려 줄게. 치즈 한 장이 핵심이야.", "Team cup ramen! Next time I'll show you my secret combo. A slice of cheese is the key."], ["컵라면 좋지. 나는 요즘 아침을 자꾸 거른다.", "Cup ramen's nice. I keep skipping breakfast lately."], ["음식 얘기는... 요즘 입맛이 없어서 잘 모르겠다.", "Food... I haven't had much appetite lately."],
      ["너는 대전에서 제일 좋아하는 가게 어디야?", "What's your favorite place to eat in Daejeon?"]],
    ["📚", ["공부 고민", "Study worries"], ["과제 마감이 겹쳤다. 나만 이렇게 허우적대나 싶다.", "My deadlines piled up. I wonder if I'm the only one drowning."],
      ["너만 그런 거 아니야. 나도 지난주에 밤새고 제출 버튼 누르다 손 떨렸어. 우리 같이 도서관 가자.", "You're not the only one. Last week I pulled an all-nighter and my hand shook on the submit button. Let's go to the library together."], ["힘내. 나도 마감 하나 남았다.", "Hang in there. I've got one deadline left too."], ["공부 얘기는 공책에선 좀 쉬고 싶다, 미안.", "I'd like a break from study talk in here, sorry."],
      ["요즘 제일 재미있는 수업은 뭐야?", "Which class is the most fun for you right now?"]],
    ["🏠", ["고향 생각", "Missing home"], ["집에서 김치가 왔다. 상자 열자마자 엄마 목소리가 들리는 것 같았다.", "Kimchi came from home. When I opened the box I could almost hear my mom."],
      ["그 기분 알아. 나는 고향 버스 터미널 냄새가 제일 그리워. 이상하지?", "I know that feeling. What I miss most is the smell of my hometown bus terminal. Weird, right?"], ["좋겠다. 나도 다음 달엔 집에 가 보려고.", "Nice. I'm thinking of going home next month."], ["집 얘기는 좀 복잡해. 다음에 얘기할게.", "Home's a bit complicated. Maybe some other time."],
      ["방학엔 고향 가? 아니면 대전에 있어?", "Going home for break, or staying in Daejeon?"]],
    ["🎧", ["요즘 듣는 노래", "Songs on repeat"], ["갑천 따라 걸으면서 같은 노래만 열 번 들었다.", "Walked along the Gapcheon listening to the same song ten times."],
      ["플레이리스트 공유하자! 다음 쪽에 내 최애 다섯 곡 적어 둘게.", "Let's swap playlists! I'll write my top five on the next page."], ["무슨 노래인지 궁금하다. 다음에 들려줘.", "Now I'm curious what song it was. Play it for me sometime."], ["난 노래는 잘 안 들어서... 그냥 조용한 게 좋아.", "I don't really listen to music... I like quiet."],
      ["노래방 가면 꼭 부르는 곡 있어?", "Is there a song you always sing at karaoke?"]],
    ["🌱", ["앞으로 하고 싶은 것", "What I want to do someday"], ["언젠가 내가 만든 걸 누가 매일 쓰면 좋겠다.", "Someday I'd love for someone to use something I made every day."],
      ["멋지다. 사실 나도 몰래 꿈이 하나 있어. 다음 쪽에 처음으로 적어 볼게.", "That's great. Actually, I have a secret dream too. I'll write it down for the first time on the next page."], ["너라면 할 것 같아.", "If anyone can, it's you."], ["미래 얘기 나오면 좀 막막해져. 그래도 응원해.", "Talking about the future makes me a little anxious. Still, I'm rooting for you."],
      ["졸업하면 어디서 살고 싶어?", "Where do you want to live after graduating?"]],
    ["😂", ["오늘 웃겼던 일", "Something funny today"], ["거위가 내 가방을 끝까지 따라왔다. 과자는 없었는데.", "A goose followed my bag all the way. I didn't even have snacks."],
      ["ㅋㅋㅋ 그 거위 나도 알아! 걔 나한테도 그랬어. 우리 둘 다 찍혔나 봐.", "Haha, I know that goose! It did the same to me. We're both marked."], ["거위 조심해. 진짜로.", "Watch out for the geese. Seriously."], ["난 거위 무서워서 그 얘기 읽기만 해도 오싹하다.", "Geese scare me. Just reading that gave me chills."],
      ["요즘 제일 크게 웃은 거 뭐야?", "What's the hardest you've laughed lately?"]]
  ];
  let S = { id: null, n: 0, back: -1, ask: -1, last: null, done: {}, notes: [] };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const fav = id => mix("diary:" + id) % TOPICS.length;
  const touchy = id => (fav(id) + 1 + mix("diaryx:" + id) % (TOPICS.length - 1)) % TOPICS.length;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const close = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id);
    const myTurn = () => !!S.id && d() >= S.back;
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.exchange_diary) K.bag.ITEMS.exchange_diary = { ic: "📔", n: ["다 찬 교환일기", "Finished exchange diary"], price: 0, buff: 10, d: ["친구와 다섯 번 주고받은 공책. 넘겨 보면 10분 동안 XP +10%.", "A notebook passed back and forth five times with a friend. Flip through it for +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    function start(id) {
      if (S.id || !close().includes(id)) return false;
      S.id = id; S.n = 0; S.back = d(); S.ask = -1; S.last = null; S.notes = []; save(); return true;
    }
    function write(t) {
      if (!myTurn() || !TOPICS[t]) return null;
      const id = S.id, f = fav(id) === t, x = !f && touchy(id) === t, follow = S.ask === t;
      const pts = (f ? 3 : x ? 0 : 1) + (follow ? 2 : 0);
      if (pts) K.bonds?.add?.(id, pts, "diary");
      S.n++; S.notes.push(t);
      S.last = { t, f, x, follow, pts };
      // 좋아하는 주제였으면 꺼리지 않는 다른 주제를 되묻고, 보통 주제였으면 자기가 좋아하는 주제를 되묻는다. 꺼리는 주제면 묻지 않는다.
      if (x) S.ask = -1;
      else if (f) { let a = (t + 1 + mix(`ask:${id}:${S.n}`) % (TOPICS.length - 1)) % TOPICS.length; if (a === touchy(id)) a = (a + 1) % TOPICS.length; if (a === t) a = (a + 1) % TOPICS.length; S.ask = a; }
      else S.ask = fav(id);
      K.life?.add?.("social", 6);
      K.rpg?.addXP?.(15 + pts * 5, L("교환일기", "Exchange diary"));
      const ev = { id, topic: t, fav: f, touchy: x, follow, n: S.n };
      if (S.n >= PAGES) {
        S.done[id] = (S.done[id] || 0) + 1; reg(); K.bag?.add?.("exchange_diary", 1);
        K.friendNote?.learn?.(id, "diary", fav(id));
        K.rpg?.addXP?.(60, L("다 찬 교환일기", "Finished exchange diary"));
        S.id = null; S.back = -1; save();
        K.emit("diaryWrite", ev); K.emit("diaryDone", { id });
        return { ...S.last, end: true, id };
      }
      S.back = FAST ? d() : d() + 2; save();
      K.emit("diaryWrite", ev);
      return { ...S.last, id };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!S.id || !myTurn() || !S.n) return null;
      return { ic: "📔", color: "#cdb4db", t: L(`${nm(S.id)}의 교환일기가 돌아왔다`, `${nm(S.id)} passed the diary back`), m: L(`답장 읽고 다음 쪽 쓰기 (${S.n}/${PAGES})`, `Read the reply and write the next page (${S.n}/${PAGES})`), go: () => open() };
    });
    // 화면
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "diary"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const say = t => el("p", "say", t);
    function reply(id, last) {
      const T = TOPICS[last.t];
      return `${emo(id)} ${nm(id)}: ${P(last.f ? T[3] : last.x ? T[5] : T[4])}`;
    }
    function open(note) {
      const parts = [el("h2", null, L("📔 교환일기", "📔 Exchange diary"))];
      if (note) parts.push(note);
      if (!S.id) {
        const fs = close();
        const doneN = Object.values(S.done).reduce((a, b) => a + b, 0);
        if (doneN) parts.push(el("p", "sub", L(`다 채운 공책 ${doneN}권`, `${doneN} notebook(s) filled`)));
        if (!fs.length) { parts.push(el("p", null, L("공책을 주고받을 만큼 친한 친구가 아직 없어요. 인맥 2단계 친구가 생기면 시작할 수 있어요.", "No friend close enough to share a notebook yet. Reach bond level 2 with someone first."))); return frame(parts); }
        parts.push(el("p", null, L("문구점에서 산 줄 공책 한 권. 누구와 주고받을까요?", "A lined notebook from the stationery shop. Who will you share it with?")));
        const row = el("div"); row.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of fs.slice(0, 10)) { const b = btn(`${emo(id)} ${nm(id)}${S.done[id] ? " 📔" : ""}`, () => { if (start(id)) open(say(L(`${nm(id)}: "교환일기? 초등학교 때 이후 처음이다. 좋아, 네가 먼저 써."`, `${nm(id)}: "An exchange diary? First time since grade school. Sure, you write first."`))); }); b.dataset.friend = id; row.append(b); }
        parts.push(row);
        return frame(parts);
      }
      const id = S.id;
      if (!myTurn()) { parts.push(el("p", null, L(`공책은 ${nm(id)}에게 가 있다. ${Math.max(0, S.back - d())}일 뒤에 돌아와요.`, `The notebook is with ${nm(id)}. It comes back in ${Math.max(0, S.back - d())} day(s).`))); return frame(parts); }
      parts.push(el("p", "sub", L(`${emo(id)} ${nm(id)}, ${S.n + 1}/${PAGES}쪽`, `${emo(id)} ${nm(id)}, page ${S.n + 1}/${PAGES}`)));
      if (S.last) {
        const r = el("p", null, reply(id, S.last)); r.id = "diary-reply"; parts.push(r);
        if (S.ask >= 0) parts.push(el("p", "sub", `💭 ${P(TOPICS[S.ask][6])}`));
      }
      parts.push(el("p", "sub", L("무엇에 대해 쓸까?", "What will you write about?")));
      for (let t = 0; t < TOPICS.length; t++) {
        const T = TOPICS[t];
        const b = btn(`${T[0]} ${P(T[1])}`, () => { const r = write(t); if (!r) return; const p = el("div"); p.append(el("p", "sub", `✍️ ${P(T[2])}`)); if (r.end) { p.append(say(reply(r.id, r)), el("p", "sub", L(`📔 공책이 다 찼다. ${nm(r.id)}: "이거 네가 가져. 나중에 다시 읽으면 웃길 거야." 취향 노트에 일기 주제를 적었다.`, `📔 The notebook is full. ${nm(r.id)}: "You keep it. It'll be funny to reread someday." Their favorite diary topic is now in your taste notes.`))); p.id = "diary-done"; } else p.append(el("p", "sub", L(`공책을 ${nm(r.id)}에게 건넸다. 답장은 ${FAST ? "곧" : "이틀 뒤"}.`, `You hand the notebook to ${nm(r.id)}. Reply in ${FAST ? "a moment" : "two days"}.`))); open(p); });
        b.dataset.topic = t; b.style.cssText += ";display:block;margin:4px 0;text-align:left";
        parts.push(b);
      }
      frame(parts);
    }
    K.diary = { open, start, write, fav, touchy, TOPICS, get state() { return S; } };
  });
})();
