/* campus-djbooth.js: 🎙️ 수요일 밤 라디오 진행. 장영신 학생회관 카드에서 수요일 20~23시, 한 주에 한 번 학생 방송국 부스에 앉아 한 시간짜리 방송을 꾸린다.
   - 큐 카드: 노래 여덟(친구 신청곡은 우정 1단계 이상 친구 최대 넷, 곡마다 3~6분), 청취자 사연 넷(각 4~5분, 사연마다 맞는 말투가 있다: 웃음, 위로, 응원), 광고 둘(각 1분, 꼭 넣어야 함), 날씨 소식(2분).
   - 카드를 다 내보내면 한 시간이 넘는다. 무엇을 뺄지 골라 순서대로 내보낸다. 60분을 넘기면 끝 곡이 잘리고, 56분 아래에서 끝내면 빈 공기가 흐른다. 56~60분이면 정시 마무리.
   - 노래 셋을 내리 틀면 청취자가 조금 빠진다. 사연을 맞는 말투로 읽으면 청취자가 는다.
   - 신청곡을 튼 친구는 "들었어!" 문자와 우정 +1(why "djbooth"). 광고를 빼먹으면 후원 가게가 서운해한다.
   - XP 40 + 청취자/5.
   이벤트 djShow {listeners, played, ids, onTime, ads, n}
   API: KRPG.djBooth = {open(), start(), add(id, tone), finish(), cards(), state}  저장 "kaist.djbooth.v1"  끄기 ?djbooth=0, 시험 ?djboothany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]djbooth=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.djbooth.v1", ANY = /[?&]djboothany=1\b/.test(location.search), HALL = "장영신 학생회관";
  const TONES = { laugh: ["😂", ["웃음", "Laugh"]], comfort: ["🫂", ["위로", "Comfort"]], cheer: ["📣", ["응원", "Cheer"]] };
  const STORIES = [
    ["laugh", ["거위한테 쫓겨 1교시를 놓쳤다는 사연", "Chased by a goose, missed first period"]],
    ["comfort", ["처음으로 시험을 망쳐 잠이 안 온다는 사연", "Bombed an exam for the first time, can't sleep"]],
    ["cheer", ["내일 동아리 첫 공연을 앞둔 사연", "First club performance tomorrow"]],
    ["laugh", ["룸메이트가 잠꼬대로 퀴즈 정답을 외쳤다는 사연", "Roommate shouted a quiz answer in their sleep"]],
    ["comfort", ["고향 강아지가 보고 싶다는 사연", "Missing the dog back home"]],
    ["cheer", ["면접을 사흘 앞둔 사연", "Job interview in three days"]],
    ["laugh", ["학식 메뉴를 일주일 내내 맞혔다는 사연", "Guessed the cafeteria menu right all week"]],
    ["comfort", ["친한 친구가 교환학생을 떠났다는 사연", "Best friend just left for exchange"]],
    ["cheer", ["처음 마라톤 10km에 나간다는 사연", "Running a first 10K"]]
  ];
  const SONGS = [["🎸", ["밤 버스 창가", "Night Bus Window"]], ["🎹", ["연못 위의 달", "Moon on the Pond"]], ["🎧", ["E14 계단 블루스", "E14 Stairway Blues"]], ["🎻", ["갑천 노을", "Gapcheon Sunset"]], ["🥁", ["과제 마감 행진곡", "Deadline March"]], ["🎤", ["새벽 두 시 학식", "2 a.m. Cafeteria"]], ["🎺", ["거위 행진", "Goose Parade"]], ["🪕", ["유성 온천 왈츠", "Yuseong Spa Waltz"]], ["🎷", ["막차 재즈", "Last Bus Jazz"]], ["🪘", ["엑스포 다리 리듬", "Expo Bridge Rhythm"]]];
  let S = { week: -1, n: 0, best: 0, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:3px"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wk = () => Math.floor(d() / 7);
    const wd = () => K.clock?.calendar?.weekday ?? (d() % 7);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const can = () => S.week !== wk() && !S.cur && (ANY || (wd() === 3 && h() >= 20 && h() < 23));
    function cards() {
      const c = S.cur; if (!c) return [];
      return c.deck.filter(x => !c.used.includes(x.id));
    }
    function start() {
      if (!can()) return null;
      const seed = wk() + ":dj", deck = [];
      const order = SONGS.map((x, i) => i).sort((a, b) => mix(seed + "s" + a) - mix(seed + "s" + b));
      const who = friends().sort((a, b) => mix(seed + a) - mix(seed + b)).slice(0, 4);
      for (let i = 0; i < 8; i++) deck.push({ id: "song" + i, k: "song", who: who[i] || null, min: 3 + mix(seed + "m" + i) % 4, s: SONGS[order[i]] });
      const st = STORIES.slice().sort((a, b) => mix(seed + a[1][0]) - mix(seed + b[1][0])).slice(0, 4);
      st.forEach((s, i) => deck.push({ id: "story" + i, k: "story", tone: s[0], t: s[1], min: 4 + mix(seed + "t" + i) % 2 }));
      deck.push({ id: "ad0", k: "ad", t: ["학생식당 야식 할인 광고", "Cafeteria late-night discount ad"], min: 1 }, { id: "ad1", k: "ad", t: ["동아리 박람회 광고", "Club fair ad"], min: 1 });
      deck.push({ id: "weather", k: "weather", t: ["내일 날씨와 버스 소식", "Tomorrow's weather and bus news"], min: 2 });
      S.cur = { deck, used: [], min: 0, listeners: 30, run: 0, log: [] };
      S.week = wk(); save();
      return S.cur;
    }
    function add(id, tone) {
      const c = S.cur; if (!c || c.done) return null;
      const x = c.deck.find(y => y.id === id); if (!x || c.used.includes(id)) return null;
      if (x.k === "story" && !TONES[tone]) return null;
      c.used.push(id); c.min += x.min;
      let dl = 0, line;
      if (x.k === "song") { c.run++; dl = c.run >= 3 ? -6 : 4; line = L(`${x.s[0]} "${P(x.s[1])}"${x.who ? `, ${nm(x.who)}의 신청곡` : ""}`, `${x.s[0]} "${P(x.s[1])}"${x.who ? `, requested by ${nm(x.who)}` : ""}`); }
      else {
        c.run = 0;
        if (x.k === "story") { const ok = tone === x.tone; dl = ok ? 10 : -3; line = L(`사연: ${P(x.t)} (${P(TONES[tone][1])}${ok ? ", 문자창이 들끓는다" : ", 반응이 조용하다"})`, `Story: ${P(x.t)} (${P(TONES[tone][1])}${ok ? ", the text line lights up" : ", quiet response"})`); }
        else if (x.k === "ad") { dl = -1; line = L(`광고: ${P(x.t)}`, `Ad: ${P(x.t)}`); }
        else { dl = 3; line = L(`소식: ${P(x.t)}`, `Update: ${P(x.t)}`); }
      }
      c.listeners = Math.max(5, c.listeners + dl); c.log.push(line); save();
      if (c.min >= 60) return Object.assign(finish(), { line });
      return { line, min: c.min };
    }
    function finish() {
      const c = S.cur; if (!c || c.done) return null;
      c.done = true;
      const over = c.min > 60, under = c.min < 56, onTime = !over && !under;
      if (over) c.listeners -= 8; if (under) c.listeners -= (56 - c.min) * 2; if (onTime) c.listeners += 10;
      const ads = c.used.filter(u => u.startsWith("ad")).length;
      c.listeners = Math.max(5, c.listeners);
      const ids = c.deck.filter(x => x.k === "song" && x.who && c.used.includes(x.id)).map(x => x.who);
      S.n++; S.best = Math.max(S.best, c.listeners); save();
      ids.forEach(id => K.bonds?.add?.(id, 1, "djbooth"));
      K.rpg?.addXP?.(40 + Math.round(c.listeners / 5), L("밤 라디오 진행", "Hosting night radio"));
      K.life?.add?.("fun", 20);
      K.emit("djShow", { listeners: c.listeners, played: c.used.length, ids, onTime, ads, n: S.n });
      if (ids.length) setTimeout(() => K.toast?.("💌 " + L(`${nm(ids[0])}: "방금 내 신청곡 들었어! 사연 읽는 목소리 좋더라"`, `${nm(ids[0])}: "Just heard my request! Your radio voice is nice"`)), 1500);
      return { listeners: c.listeners, onTime, over, ads, ids };
    }

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "djbooth"; document.body.append(dialog); dialog.addEventListener("close", () => { if (S.cur?.done) { S.cur = null; save(); } }); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.replaceChildren(el("h2", null, L("🎙️ 수요일 밤 라디오", "🎙️ Wednesday night radio")), ...parts, row);
      if (!dialog.open) dialog.showModal();
    }
    function render(msg) {
      const c = S.cur; if (!c) return open();
      const parts = [];
      if (c.done) {
        const box = el("div"); box.id = "djbooth-done";
        const onTime = c.min >= 56 && c.min <= 60, ads = c.used.filter(u => u.startsWith("ad")).length;
        box.append(el("p", "say", c.min > 60 ? L("마지막 곡이 시보에 잘렸다. 그래도 무사히 끝!", "The last song got cut by the top-of-hour beep. Still, you made it!") : onTime ? L("시보와 함께 딱 맞춰 마무리했다. 부스 밖에서 박수가 들린다.", "You wrapped right on the hour beep. Applause from outside the booth.") : L(`${60 - c.min}분이 남아 빈 공기가 흘렀다. 다음엔 꽉 채우자.`, `${60 - c.min} minutes of dead air at the end. Fill it next time.`)));
        box.append(el("p", null, L(`청취자 ${c.listeners}명`, `${c.listeners} listeners`)));
        if (ads < 2) box.append(el("p", "sub", L("광고를 빼먹었다. 후원 가게 사장님이 다음 주엔 꼭 틀어 달라신다.", "You skipped an ad. The sponsor asks you to run it next week.")));
        return frame([box]);
      }
      parts.push(el("p", "sub", L(`방송 ${c.min}/60분, 청취자 ${c.listeners}명. 56~60분에 끝내면 정시 마무리.`, `On air ${c.min}/60 min, ${c.listeners} listeners. End between 56 and 60 for a clean finish.`)));
      if (msg) parts.push(el("p", "say", msg));
      const list = el("div"); list.id = "djbooth-cards";
      for (const x of cards()) {
        const label = x.k === "song" ? `${x.s[0]} ${P(x.s[1])}${x.who ? ` (${emo(x.who)} ${nm(x.who)})` : ""}` : x.k === "story" ? `✉️ ${P(x.t)}` : x.k === "ad" ? `📢 ${P(x.t)}` : `🌦️ ${P(x.t)}`;
        const row = el("div"); row.append(el("span", null, `${label}, ` + L(`${x.min}분`, `${x.min} min`)));
        if (x.k === "story") Object.entries(TONES).forEach(([t, v]) => { const b = btn(`${v[0]} ${P(v[1])}`, () => { const r = add(x.id, t); render(r?.line); }); b.dataset.card = x.id; b.dataset.tone = t; row.append(b); });
        else { const b = btn(L("▶ 내보내기", "▶ Air"), () => { const r = add(x.id); render(r?.line); }); b.dataset.card = x.id; row.append(b); }
        list.append(row);
      }
      parts.push(list);
      const f = btn(L("🔚 클로징 멘트", "🔚 Closing words"), () => { finish(); render(); }); f.id = "djbooth-end"; parts.push(f);
      frame(parts);
    }
    function open() {
      if (S.cur) return render();
      const parts = [];
      if (S.week === wk()) parts.push(el("p", null, L("이번 주 방송은 끝났어요. 다음 수요일 밤에 또.", "This week's show is done. See you next Wednesday night.")));
      else if (!can()) parts.push(el("p", null, L("학생 방송국 부스는 수요일 20~23시에 열려요.", "The student radio booth opens Wednesdays 20:00-23:00.")));
      else {
        parts.push(el("p", null, L("헤드폰을 썼다. 큐 카드를 순서대로 내보내 한 시간을 채워요.", "Headphones on. Air the cue cards in order to fill the hour.")));
        const b = btn(L("🔴 온에어", "🔴 On air"), () => { if (start()) render(); }); b.id = "djbooth-start"; parts.push(b);
      }
      if (S.n) parts.push(el("p", "sub", L(`지금까지 ${S.n}번 진행, 최고 청취자 ${S.best}명`, `Shows hosted: ${S.n}, best audience: ${S.best}`)));
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.n !== HALL) return;
      if (!ANY && !(wd() === 3 && h() >= 20 && h() < 23)) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#djbooth-card")?.remove();
      const box = el("div", "fact"); box.id = "djbooth-card";
      const b = btn(L("🎙️ 밤 라디오 진행", "🎙️ Host the night radio"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    K.djBooth = { open, start, add, finish, cards, TONES, get state() { return S; } };
  });
})();
