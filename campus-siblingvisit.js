/* campus-siblingvisit.js: 🧳 동생이 대전에 놀러 온다. 엄마 전화(homeCall)를 두 번 받으면 엄마가 "이번 주 토요일에 지우가 간다"고 알려 준다.
   - 그 주에 동생 지우가 문자 셋으로 요즘 빠진 것을 흘린다(과학, 먹을 것, 만화와 게임, 산책 가운데 하나).
   - 토요일 10~16시 대전역(station-market) 300m 안에서 만난다. 먼저 지우가 좋아하는 것을 맞히고, 아홉 곳 가운데 셋을 골라 하루 코스를 짠다.
   - 좋아하는 것과 맞는 곳 +2, 학교 구경 +1, 맞힘 +1, 대전역에서 나가 갔다 돌아오는 길이 되돌아가면 -1. 돈은 출발할 때 한 번에 낸다.
   - 놓치면 지우가 서운한 문자를 보내고 30일 뒤 다시 기회. 끝나도 60일 뒤 또 온다.
   이벤트 siblingVisit {interest, guess, picks, score, travel, missed}
   API: KRPG.siblingVisit = {open(), announce(), meet(), guess(k), toggle(id), go(), next(), INTERESTS, SPOTS, state}  저장 "kaist.siblingvisit.v1"  끄기 ?siblingvisit=0, 시험 ?siblingany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]siblingvisit=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.siblingvisit.v1", ANY = /[?&]siblingany=1\b/.test(location.search), PLACE = "station-market";
  // 좋아하는 것: id, 이름, 문자 셋
  const INTERESTS = [
    ["science", ["과학", "Science"], [["요즘 학교에서 로켓 동아리 들었어. 물로켓 30미터 날림", "Joined the rocket club at school. Our water rocket flew 30 meters"], ["엑스포에 있는 그 탑, 진짜 올라갈 수 있어?", "That tower at the Expo park, can you actually go up?"], ["과학관에 자기부상열차 있다며. 그거 떠 있는 거 맞지?", "Heard the science museum has a maglev train. It really floats, right?"]]],
    ["food", ["먹을 것", "Food"], [["대전 하면 빵 아니야? 빵 사러 줄 서 보고 싶어", "Daejeon means bread, right? I want to stand in a bread line"], ["거기 가면 아침 굶고 갈 거야", "I'm skipping breakfast before I come"], ["점심은 무조건 맛있는 거. 학식 말고", "Lunch has to be good. Not cafeteria food"]]],
    ["comics", ["만화와 게임", "Comics and games"], [["보던 웹툰 결말 났어. 허무해서 다른 거 찾는 중", "The webtoon I followed just ended. Looking for a new one"], ["만화 카페 가 본 적 있어? 거기 라면도 판다며", "Ever been to a comic cafe? I heard they sell ramen too"], ["리듬 게임 우리 반에서 내가 제일 잘함. 증명할 데 필요", "I'm the best at rhythm games in my class. Need somewhere to prove it"]]],
    ["nature", ["산책과 자연", "Walks and nature"], [["요즘 시험 끝나면 그냥 걷는 게 좋더라", "Lately I just like walking after exams"], ["거기 나무 많은 데 있어? 사진 찍고 싶어", "Any places with lots of trees? I want photos"], ["자전거 타고 강 따라 달리고 싶다", "I want to ride a bike along a river"]]]
  ];
  // id, 아이콘, 이름, 동네, 위치(대전역 0에서 서쪽으로), 돈, 꼬리표, 맞을 때, 안 맞을 때
  const SPOTS = [
    ["market", "🍜", ["중앙시장 칼국수 골목", "Central Market noodle alley"], 0, 7000, ["food"], ["칼국수 한 그릇에 튀김까지 시키고 \"대전 사람들은 매일 이거 먹어?\" 한다.", "Orders noodles plus fritters: \"Do people here eat this every day?\""], ["\"시장은 사람이 너무 많아.\" 그래도 국물은 다 마신다.", "\"Too crowded.\" Still finishes the broth."]],
    ["bread", "🥐", ["은행동 빵집 거리", "Eunhaeng bakery street"], 1, 8000, ["food"], ["\"이 줄 서는 것도 재미네.\" 봉지를 두 손 가득 들고 나온다.", "\"Even the line is fun.\" Comes out with bags in both hands."], ["\"빵은 맛있다. 근데 줄이 너무 길어.\"", "\"Good bread. The line was too long though.\""]],
    ["comic", "📚", ["은행동 만화 카페", "Eunhaeng comic cafe"], 1, 6000, ["comics"], ["두 시간 동안 한마디도 안 한다. 나올 때 \"다음 권 어떡해\" 한다.", "Doesn't say a word for two hours. On the way out: \"What about the next volume?\""], ["\"만화는 좀… 그냥 라면 먹었어.\"", "\"Comics aren't really my thing. I just had the ramen.\""]],
    ["arboretum", "🌳", ["한밭수목원", "Hanbat Arboretum"], 3, 0, ["nature"], ["나무 사이 길에서 사진을 서른 장 찍는다. 그중 한 장은 나랑 같이.", "Takes thirty photos on the tree paths. One of them with me."], ["\"나무네. 응, 나무야.\" 벤치에서 휴대폰만 본다.", "\"Trees. Yep, trees.\" Stares at the phone on a bench."]],
    ["hanbit", "🗼", ["엑스포 한빛탑 전망대", "Hanbit Tower observation deck"], 4, 0, ["science"], ["\"여기가 엑스포 했던 데야?\" 전망대 유리에 이마를 대고 한참 본다.", "\"This is where the Expo was?\" Presses a forehead to the glass for ages."], ["\"높다. 끝.\"", "\"It's high. The end.\""]],
    ["museum", "🔭", ["국립중앙과학관", "National Science Museum"], 4, 2000, ["science"], ["자기부상열차 앞에서 설명판을 소리 내 읽는다. 로켓 동아리 단톡에 사진을 올린다.", "Reads the maglev sign out loud. Posts photos to the rocket club chat."], ["\"초등학생 때 소풍 온 느낌.\"", "\"Feels like an elementary school field trip.\""]],
    ["tashu", "🚲", ["갑천 타슈 한 바퀴", "Gapcheon bike loop"], 4, 1000, ["nature"], ["강바람 맞으며 앞에서 달리다 \"빨리 와!\" 하고 돌아본다.", "Rides ahead in the river wind and turns back yelling \"Hurry up!\""], ["다리가 아프다며 반쯤 가다 돌아온다.", "Says the legs hurt and turns back halfway."]],
    ["campus", "🏫", ["우리 학교 구경과 학식", "My campus and a cafeteria lunch"], 5, 4000, [], ["거위를 보고 비명을 지르고, 연구실 건물 앞에서 \"여기서 밤새는 거야?\" 묻는다.", "Screams at the geese, then asks in front of the lab building, \"Is this where you pull all-nighters?\""], ["학식을 먹으며 \"생각보다 평범한데\" 한다. 그래도 사진은 찍는다.", "Eats cafeteria food: \"More normal than I thought.\" Takes a photo anyway."]],
    ["arcade", "🎮", ["유성 오락실과 족욕장", "Yuseong arcade and foot bath"], 6, 3000, ["comics"], ["리듬 게임에서 뒤에 구경꾼이 생긴다. 끝나고 족욕장에서 발을 담그며 \"완벽한 하루\" 한다.", "Draws a crowd at the rhythm game, then soaks feet at the foot bath: \"Perfect day.\""], ["\"오락실은 시끄러워.\" 족욕만 좋아한다.", "\"Arcades are loud.\" Only likes the foot bath."]]
  ];
  let S = { stage: "none", calls: 0, next: 0, interest: null, day: -1, clue: 0, n: 0, best: 0, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const won = n => n.toLocaleString() + L("원", " won");
  const reg = () => { const I = K.bag?.ITEMS; if (I && !I.mom_banchan) I.mom_banchan = { ic: "🥡", n: ["엄마 반찬통", "Mom's side-dish container"], price: 0, hp: 50, d: ["집에서 싸 온 반찬. 체력 50 회복.", "Side dishes from home. Restores 50 energy."] }; };

  K.onBuilt(() => {
    setTimeout(reg, 0); // 가방이 뒤에 붙으므로 onBuilt가 다 돈 뒤 등록(다시 불러와도 반찬통이 가방에 보이게)
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const wd = () => K.clock?.calendar?.weekday ?? (d() % 7);
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const today = () => S.stage === "told" && d() === S.day && (ANY || (h() >= 10 && h() < 17));
    const pname = () => K.transit?.nameOf?.(PLACE) || L("대전역", "Daejeon Station");
    const spot = id => SPOTS.find(x => x[0] === id);

    function announce() {
      if (S.stage !== "none" || d() < S.next) return null;
      const wait = (6 - wd() + 7) % 7 || 7;
      S.stage = "told"; S.day = d() + wait; S.clue = 0; S.cur = null;
      S.interest = INTERESTS[mix(d() + ":sib:" + S.n) % INTERESTS.length][0]; save();
      K.toast?.(L(`📞 엄마: "참, 지우가 ${wait === 7 ? "다음 주" : "이번 주"} 토요일에 대전 구경 간대. 대전역으로 마중 나가. 네가 데리고 다녀."`, `📞 Mom: "Oh, Jiwoo is coming to see Daejeon on Saturday. Meet them at ${pname()} and show them around."`), true);
      K.refreshGoals?.();
      return { day: S.day, interest: S.interest };
    }
    K.on("homeCall", () => { S.calls++; save(); if (S.calls >= 2 && S.stage === "none" && d() >= S.next) setTimeout(announce, 1500); });

    function meet() {
      if (!today() || !near() || S.cur) return null;
      S.cur = { stage: "guess", guess: null, picks: [], i: 0, lines: [] }; save();
      reg(); K.bag?.add?.("mom_banchan", 1);
      return S.cur;
    }
    function guess(k) {
      const c = S.cur; if (!c || c.stage !== "guess" || !INTERESTS.some(x => x[0] === k)) return null;
      c.guess = k; c.stage = "plan"; save(); return { right: k === S.interest };
    }
    function toggle(id) {
      const c = S.cur; if (!c || c.stage !== "plan" || !spot(id)) return null;
      const i = c.picks.indexOf(id);
      if (i >= 0) c.picks.splice(i, 1); else if (c.picks.length < 3) c.picks.push(id);
      save(); return c.picks.slice();
    }
    const cost = picks => picks.reduce((a, id) => a + spot(id)[4], 0);
    const travel = picks => { let t = 0, at = 0; for (const id of picks) { t += Math.abs(spot(id)[3] - at); at = spot(id)[3]; } return t + at; };
    function go() {
      const c = S.cur; if (!c || c.stage !== "plan" || c.picks.length !== 3) return null;
      const m = cost(c.picks);
      if (m && K.wallet && !K.wallet.spend(m, L("동생과 대전 구경", "Daejeon day with my sibling"))) return { broke: true };
      c.stage = "trip"; c.i = 0; save(); return { cost: m };
    }
    function next() {
      const c = S.cur; if (!c || c.stage !== "trip") return null;
      c.i++; if (c.i < 3) { save(); return { i: c.i }; }
      const tr = travel(c.picks), far = tr > 2 * Math.max(...c.picks.map(id => spot(id)[3]));
      let score = c.picks.reduce((a, id) => a + (spot(id)[5].includes(S.interest) ? 2 : 0) + (id === "campus" ? 1 : 0), 0);
      score += c.guess === S.interest ? 1 : 0; score -= far ? 1 : 0;
      const end = { interest: S.interest, guess: c.guess, picks: c.picks.slice(), score, travel: tr, far };
      S.stage = "none"; S.n++; S.best = Math.max(S.best, score); S.next = d() + 60; S.cur = null; c.stage = "end"; save();
      K.life?.add?.("social", 15); K.life?.add?.("fun", 10 + score * 2);
      K.rpg?.addXP?.(20 + Math.max(0, score) * 5, L("동생과 대전 구경", "Daejeon day with my sibling"));
      K.emit("siblingVisit", { interest: end.interest, guess: end.guess, picks: end.picks, score, travel: tr, missed: false });
      K.refreshGoals?.();
      return { end };
    }

    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 4) return; tick = 0;
      if (S.stage !== "told") return;
      if (S.clue < 3 && d() >= S.day - 5 + 2 * S.clue && h() >= 12 && !(d() === S.day)) {
        const x = INTERESTS.find(y => y[0] === S.interest);
        K.toast?.(L("💬 지우: ", "💬 Jiwoo: ") + P(x[2][S.clue]), true); S.clue++; save();
      }
      if (!ANY && !S.cur && (d() > S.day || (d() === S.day && h() >= 17))) {
        S.stage = "none"; S.next = d() + 30; S.cur = null; save();
        K.toast?.(L("💬 지우: \"대전역에서 한참 기다리다 그냥 혼자 돌아다녔어. 다음엔 꼭 나와.\"", "💬 Jiwoo: \"Waited at the station forever, then wandered around alone. Show up next time.\""), true);
        K.emit("siblingVisit", { interest: S.interest, missed: true });
        K.refreshGoals?.();
      }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.stage !== "told") return null;
      if (today()) return { ic: "🧳", color: "#e0a35a", t: L("동생 마중", "Meet my sibling"), m: near() ? L("대전역에서 지우를 만나자", "Find Jiwoo at the station") : L(`${pname()}으로 가자 (17시 전)`, `Head to ${pname()} (before 17:00)`), go: () => open() };
      return { ic: "🧳", color: "#e0a35a", t: L("동생이 온다", "Sibling visit coming"), m: L(`토요일 10시, ${pname()}. 지우 문자에서 좋아하는 걸 짐작해 두자`, `Saturday 10:00, ${pname()}. Guess what Jiwoo likes from the texts`), later: true };
    });

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "siblingvisit"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧳 동생 지우", "🧳 My sibling Jiwoo")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const say = (parts, t) => parts.push(el("p", "say", t));
    function open(msg) {
      const parts = []; if (msg) { const p = el("div"); p.id = "siblingvisit-say"; for (const m of [].concat(msg)) p.append(el("p", "say", m)); parts.push(p); }
      if (!S.cur && today() && near()) meet();
      const c = S.cur;
      if (!c) {
        if (!msg) parts.push(el("p", null, S.stage === "told" ? L(`토요일 10~17시에 ${pname()}에서 만나요.`, `Meet at ${pname()} on Saturday, 10:00 to 17:00.`) : L("가끔 집에서 동생이 놀러 와요. 엄마 전화를 잘 받아 두세요.", "Sometimes your sibling visits. Keep picking up Mom's calls.")));
        return frame(parts);
      }
      if (c.stage === "guess") {
        if (!msg) say(parts, L("지우가 개찰구에서 손을 흔든다. \"엄마가 이거 꼭 주래.\" 반찬통 하나를 내민다. \"오늘 뭐 할지 정했어? 내가 요즘 뭐 좋아하는지는 알지?\"", "Jiwoo waves from the gate. \"Mom said to give you this.\" Hands over a side-dish container. \"Got a plan? You know what I'm into lately, right?\""));
        const g = el("div"); g.id = "siblingvisit-guess";
        for (const x of INTERESTS.slice().sort((a, b) => mix(d() + a[0]) - mix(d() + b[0]))) {
          const b = btn(L(`"${P(x[1])} 좋아하잖아"`, `"You're into ${P(x[1]).toLowerCase()}"`), () => { const r = guess(x[0]); open(r?.right ? L("\"오, 문자 읽었네?\"", "\"Oh, you actually read my texts?\"") : L("\"음… 그것도 나쁘진 않은데.\" 조금 머쓱한 얼굴이다.", "\"Hmm… that's not bad either.\" A slightly awkward face.")); });
          b.dataset.k = x[0]; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; g.append(b);
        }
        parts.push(g); return frame(parts);
      }
      if (c.stage === "plan") {
        parts.push(el("p", null, L("세 곳을 골라 순서대로 다녀요. 마지막엔 대전역으로 돌아와 기차를 태워 보내요.", "Pick three stops in order. You'll end back at the station for the train home.")));
        const g = el("div"); g.id = "siblingvisit-spots";
        for (const x of SPOTS) {
          const k = c.picks.indexOf(x[0]);
          const b = btn(`${k >= 0 ? (k + 1) + ". " : ""}${x[1]} ${P(x[2])}${x[4] ? " (" + won(x[4]) + ")" : ""}`, () => { toggle(x[0]); open(); });
          b.dataset.id = x[0]; b.style.cssText += ";display:block;margin:3px 0;text-align:left;white-space:normal" + (k >= 0 ? ";outline:2px solid #e0a35a" : ""); g.append(b);
        }
        parts.push(g);
        if (c.picks.length === 3) {
          const tr = travel(c.picks), far = tr > 2 * Math.max(...c.picks.map(id => spot(id)[3]));
          parts.push(el("p", null, L(`모두 ${won(cost(c.picks))}. `, `Total ${won(cost(c.picks))}. `) + (far ? L("왔다 갔다 하는 길이라 좀 지칠 수도.", "Lots of back and forth, might get tiring.") : L("동선은 깔끔하다.", "The route flows nicely."))));
        }
        const goB = btn(L("출발", "Let's go"), () => { const r = go(); open(r?.broke ? L("지갑이 모자란다. 돈 안 드는 곳으로 바꿔 보자.", "Not enough money. Try some free stops.") : null); });
        goB.id = "siblingvisit-go"; goB.disabled = c.picks.length !== 3; parts.push(goB);
        return frame(parts);
      }
      const x = spot(c.picks[c.i]), hit = x[5].includes(S.interest) || (x[0] === "campus" && c.guess === S.interest);
      say(parts, `${x[1]} ${P(x[2])}`); say(parts, P(hit ? x[6] : x[7]));
      const nb = btn(c.i < 2 ? L("다음 곳으로", "Next stop") : L("대전역으로", "Back to the station"), () => {
        const r = next(); if (!r?.end) return open();
        const e = r.end, top = e.score >= 6, ok = e.score >= 3;
        open([
          e.far ? L("돌아오는 버스에서 지우가 꾸벅꾸벅 존다. 동선이 좀 길었다.", "Jiwoo nods off on the bus back. The route was a bit long.") : L("돌아오는 버스에서 오늘 찍은 사진을 같이 넘겨 본다.", "On the bus back, you scroll through today's photos together."),
          top ? L("개찰구 앞에서 지우가 \"방학 때 또 와도 돼?\" 묻는다. 기차가 떠날 때까지 손을 흔든다.", "At the gate Jiwoo asks, \"Can I come again over break?\" Waves until the train pulls away.") : ok ? L("\"재밌었어. 엄마한테 잘 놀았다고 할게.\" 기차에 오른다.", "\"That was fun. I'll tell Mom we had a good time.\" Boards the train.") : L("\"다음엔 내가 짜 올게.\" 웃으며 기차에 오른다. 반은 진심 같다.", "\"Next time I'll plan it.\" Boards the train smiling. Half serious."),
          L(`오늘 점수 ${e.score}`, `Today's score: ${e.score}`)
        ]);
      });
      nb.id = "siblingvisit-next"; parts.push(nb);
      frame(parts);
    }
    K.siblingVisit = { open, announce, meet, guess, toggle, go, next, INTERESTS, SPOTS, get state() { return S; } };
  });
})();
