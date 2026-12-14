/* campus-liargame.js: 🤥 기숙사 휴게실 라이어 게임. 금, 토 21~24시, 기숙사 건물 카드에서 주마다 한 번.
   - 넷이 둘러앉는다(친구 우정 1단계 이상 셋까지, 모자라면 옆방 학생들). 한 사람(라이어)만 제시어를 모르고 주제만 안다.
   - 세 판. 두 판은 내가 시민: 셋의 힌트를 듣고, 내 힌트를 고르고(제시어를 그대로 말하면 라이어가 알아챈다, 너무 흐리면 내가 의심받는다), 라이어를 지목한다.
   - 한 판은 내가 라이어: 셋의 힌트를 듣고 내 힌트를 고른다(셋 중 하나만 제시어에 맞는다). 맞는 힌트를 고르면 안 들키고, 아니면 제시어를 맞혀야 이긴다.
   - 라이어 힌트는 주제 두루뭉술한 말이거나 같은 주제 다른 낱말의 힌트(그래서 제시어엔 안 맞는다). 시민 힌트는 늘 제시어에 맞는다.
   - 친구는 끝날 때 우정 +2(why liargame), 셋 다 이기면 +3.
   - deal(seed, players) 순수: 판마다 주제, 제시어, 라이어, 힌트, 내 힌트 고르기.
   이벤트 liarGame {wins, friends, first}
   API: KRPG.liarGame = {open(), start(), say(i), vote(i), guess(w), cur(), deal, CATS, state}  저장 "kaist.liargame.v1"  끄기 ?liargame=0, 시험 ?liargameany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]liargame=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.liargame.v1", ANY = /[?&]liargameany=1\b/.test(location.search), ROUNDS = 3;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 주제: [이름, 두루뭉술한 말, 낱말들 [이름, 힌트 넷]]
  const CATS = [
    [["음식", "Food"], [["자주 먹어", "I eat it often"], ["값도 괜찮아", "Not too pricey"], ["친구랑 먹으면 더 맛있어", "Better with friends"]], [
      [["떡볶이", "Tteokbokki"], [["매콤해", "Spicy"], ["쫄깃해", "Chewy"], ["분식집", "Snack bar"], ["빨개", "It's red"]]],
      [["칼국수", "Kalguksu"], [["면이야", "Noodles"], ["뜨끈한 국물", "Hot broth"], ["반죽을 밀어", "Rolled dough"], ["바지락", "Clams"]]],
      [["김밥", "Gimbap"], [["소풍", "Picnics"], ["둘둘 말아", "Rolled up"], ["김", "Seaweed"], ["단무지", "Pickled radish"]]],
      [["치킨", "Fried chicken"], [["바삭해", "Crispy"], ["배달", "Delivery"], ["닭다리", "Drumsticks"], ["양념 반 후라이드 반", "Half and half"]]],
      [["빙수", "Bingsu"], [["여름", "Summer"], ["팥", "Red beans"], ["얼음 갈아", "Shaved ice"], ["숟가락 여러 개", "Many spoons"]]],
      [["두부두루치기", "Dubu duruchigi"], [["대전 거", "A Daejeon thing"], ["두부", "Tofu"], ["칼칼해", "Fiery"], ["사리 추가", "Add noodles"]]]
    ]],
    [["장소", "Places"], [["가 봤어", "I've been there"], ["사람 많을 때 있어", "Can get crowded"], ["낮에 가기 좋아", "Nice in the daytime"]], [
      [["도서관", "Library"], [["조용해", "Quiet"], ["책", "Books"], ["시험 기간", "Exam season"], ["대출", "Borrowing"]]],
      [["찜질방", "Jjimjilbang"], [["땀", "Sweat"], ["식혜", "Sikhye"], ["양머리 수건", "Towel hat"], ["뜨거운 방", "Hot room"]]],
      [["버스 정류장", "Bus stop"], [["기다림", "Waiting"], ["노선도", "Route map"], ["도착 알림판", "Arrival board"], ["교통카드", "Transit card"]]],
      [["노래방", "Karaoke room"], [["마이크", "Mic"], ["점수", "Scores"], ["탬버린", "Tambourine"], ["한 곡만 더", "One more song"]]],
      [["수영장", "Swimming pool"], [["물", "Water"], ["수경", "Goggles"], ["레인", "Lanes"], ["소독약 냄새", "Chlorine smell"]]],
      [["기차역", "Train station"], [["플랫폼", "Platform"], ["출발 시각", "Departure time"], ["캐리어", "Suitcases"], ["승차권", "Tickets"]]]
    ]],
    [["동물", "Animals"], [["귀여워", "Cute"], ["본 적 있어", "I've seen one"], ["사진 찍고 싶어", "I'd take a photo"]], [
      [["거위", "Goose"], [["꽥꽥", "Honks"], ["연못", "Pond"], ["캠퍼스 주인", "Owns the campus"], ["쫓아와", "Chases you"]]],
      [["고양이", "Cat"], [["야옹", "Meows"], ["간식 튜브", "Treat tubes"], ["꾹꾹이", "Kneading"], ["상자 좋아해", "Loves boxes"]]],
      [["수달", "Otter"], [["갑천", "Gapcheon"], ["헤엄", "Swims"], ["물고기", "Fish"], ["손잡고 자", "Holds hands asleep"]]],
      [["판다", "Panda"], [["대나무", "Bamboo"], ["흑백", "Black and white"], ["동물원", "Zoo"], ["뒹굴뒹굴", "Rolls around"]]],
      [["펭귄", "Penguin"], [["뒤뚱뒤뚱", "Waddles"], ["남극", "Antarctica"], ["얼음 위", "On the ice"], ["턱시도", "Tuxedo"]]],
      [["다람쥐", "Squirrel"], [["도토리", "Acorns"], ["볼 빵빵", "Puffy cheeks"], ["나무 타", "Climbs trees"], ["줄무늬", "Stripes"]]]
    ]]
  ];
  const FILL = [["옆방 학생", "Student next door"], ["층장", "Floor rep"], ["룸메 친구", "Roommate's friend"]];
  // players: 다른 세 사람 id(친구 id 또는 "npc0"...). 판마다 {cat, word, liar(0~2, 내가 라이어면 -1), hints[3], mine:[3 선택지 {h, kind}]}
  function deal(seed) {
    let v = mix("lg" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const meLiar = R(ROUNDS);
    const out = [];
    for (let r = 0; r < ROUNDS; r++) {
      const ci = (r + R(3)) % 3, cat = CATS[ci], wi = R(6), word = cat[2][wi], hs = word[1].map((h, i) => i);
      const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      shuffle(hs);
      const other = () => { let o = R(5); if (o >= wi) o++; return o; };
      if (r === meLiar) {
        const hints = [0, 1, 2].map(k => ({ h: word[1][hs[k]], fit: true }));
        const o = cat[2][other()];
        const mine = shuffle([{ h: word[1][hs[3]], kind: "fit" }, { h: o[1][R(4)], kind: "wrong" }, { h: cat[1][R(3)], kind: "vague" }]);
        out.push({ ci, wi, liar: -1, hints, mine });
      } else {
        const liar = R(3), bluffOther = R(2), o = cat[2][other()];
        const hints = [0, 1, 2].map(k => k === liar ? { h: bluffOther ? o[1][R(4)] : cat[1][R(3)], fit: false } : { h: word[1][hs[k]], fit: true });
        const used = new Set([0, 1, 2].filter(k => k !== liar).map(k => hs[k]));
        const spare = hs.find(i => !used.has(i));
        const mine = shuffle([{ h: word[1][spare], kind: "fit" }, { h: word[0], kind: "give" }, { h: cat[1][R(3)], kind: "vague" }]);
        out.push({ ci, wi, liar, hints, mine });
      }
    }
    return out;
  }
  let S = { week: null, n: 0, wins: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 22, d = () => K.clock?.day ?? 0;
    const nm = id => /^npc\d$/.test(id) ? T(FILL[+id[3]]) : (K.specials?.info?.(id)?.name || id);
    const isDay = () => ANY || [5, 6].includes(cal().weekday);
    const isTime = () => ANY || (isDay() && h() >= 21);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start() {
      if (S.cur || S.week === wk() || !isTime()) return null;
      const fs = friends().sort((a, b) => (K.bonds?.score?.(b) || 0) - (K.bonds?.score?.(a) || 0)).slice(0, 3);
      const players = [...fs, "npc0", "npc1", "npc2"].slice(0, 3);
      S.cur = { seed: wk(), r: 0, wins: 0, players, rounds: deal(wk()), said: null, res: [] };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const round = () => S.cur?.rounds?.[S.cur.r];
    function say(i) {
      const c = S.cur, rd = round(); if (!c || !rd || c.said != null || !rd.mine[i]) return null;
      c.said = i; save(); return rd.mine[i].kind;
    }
    function vote(i) {
      const c = S.cur, rd = round(); if (!c || !rd || rd.liar < 0 || c.said == null || !(i >= 0 && i < 3)) return null;
      const kind = rd.mine[c.said].kind, caught = i === rd.liar;
      const win = caught && kind === "fit";
      return end({ win, caught, kind, liar: rd.liar });
    }
    function guess(w) {
      const c = S.cur, rd = round(); if (!c || !rd || rd.liar >= 0 || c.said == null || !(w >= 0 && w < 6)) return null;
      const kind = rd.mine[c.said].kind, right = w === rd.wi;
      return end({ win: kind === "fit" || right, right, kind, word: rd.wi });
    }
    function end(res) {
      const c = S.cur; if (res.win) c.wins++; c.res.push(res.win ? 1 : 0); c.r++; c.said = null;
      K.clock?.advance?.(20);
      if (c.r >= ROUNDS) { res.end = finish(); return res; }
      save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.wins += c.wins;
      const fr = c.players.filter(p => !/^npc\d$/.test(p));
      S.last = { day: d(), wins: c.wins, friends: fr }; save();
      fr.forEach(id => K.bonds?.add?.(id, c.wins === ROUNDS ? 3 : 2, "liargame"));
      K.rpg?.addXP?.(25 + c.wins * 12, L("라이어 게임", "Liar game"));
      K.life?.add?.("fun", 3);
      K.emit("liarGame", { wins: c.wins, friends: fr, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "liargame"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🤥 휴게실 라이어 게임", "🤥 Lounge liar game")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const rd = round(), cat = CATS[rd.ci], word = cat[2][rd.wi], me = rd.liar < 0;
        parts.push(el("p", "sub", L(`${c.r + 1}/${ROUNDS}판. 주제: ${cat[0][0]}. `, `Round ${c.r + 1}/${ROUNDS}. Topic: ${cat[0][1]}. `) + (me ? L("이번엔 내가 라이어! 제시어를 몰라요.", "This time I'm the liar! I don't know the word.") : L(`내 제시어: ${word[0][0]}`, `My word: ${word[0][1]}`))));
        rd.hints.forEach((x, i) => parts.push(el("p", "letter", `${nm(c.players[i])}: "${T(x.h)}"`)));
        if (c.said == null) {
          parts.push(el("p", "sub", me ? L("내 차례. 들키지 않을 힌트를 골라요. 셋 중 하나만 제시어에 맞아요.", "My turn. Pick a hint that won't give me away. Only one of the three fits the word.") : L("내 차례. 라이어가 알아채지 못하게, 그래도 시민인 건 티 나게.", "My turn. Don't hand the liar the word, but show you're not the liar.")));
          const row = el("div", "row");
          rd.mine.forEach((m, i) => { const b = btn(`"${T(m.h)}"`, () => { say(i); open(); }); b.dataset.say = i; row.append(b); });
          parts.push(row);
          return frame(parts);
        }
        parts.push(el("p", "letter", L(`나: "${T(rd.mine[c.said].h)}"`, `Me: "${T(rd.mine[c.said].h)}"`)));
        const done = z => {
          if (me) note = z.kind === "fit" ? L("아무도 날 의심하지 않았다. 라이어 승!", "Nobody suspected me. The liar wins!") : z.right ? L(`들켰지만 제시어 '${cat[2][z.word][0][0]}'를 맞혔다. 라이어 승!`, `Caught, but I guessed the word, '${cat[2][z.word][0][1]}'. The liar wins!`) : L(`들켰고 제시어는 '${cat[2][z.word][0][0]}'였다.`, `Caught, and the word was '${cat[2][z.word][0][1]}'.`);
          else note = z.kind === "give" ? L(`라이어 ${nm(c.players[z.liar])}: "아 그거구나!" 제시어를 너무 대놓고 말해 버렸다.`, `The liar, ${nm(c.players[z.liar])}: "Oh, that's it!" I gave the word away.`) : z.kind === "vague" ? L("내 힌트가 흐려서 표가 나한테 몰렸다.", "My hint was too vague and the votes swung to me.") : z.caught ? L(`라이어는 ${nm(c.players[z.liar])}! 잡았다.`, `The liar was ${nm(c.players[z.liar])}! Got them.`) : L(`라이어는 ${nm(c.players[z.liar])}였다. 엉뚱한 사람을 찍었다.`, `The liar was ${nm(c.players[z.liar])}. I pointed at the wrong person.`);
          if (z.end) note += " " + L(`오늘 ${z.end.wins}판 이겼다. 다들 웃다가 컵라면을 하나씩 뜯었다.`, `I won ${z.end.wins} tonight. We laughed until everyone tore open a cup of ramen.`);
          open();
        };
        if (me) {
          parts.push(el("p", "sub", L("제시어가 뭐였을까요?", "What was the word?")));
          const row = el("div", "row");
          cat[2].forEach((w, i) => { const b = btn(T(w[0]), () => done(guess(i))); b.dataset.word = i; row.append(b); });
          parts.push(row);
        } else {
          parts.push(el("p", "sub", L("라이어를 지목해요.", "Point at the liar.")));
          const row = el("div", "row");
          c.players.forEach((p, i) => { const b = btn("👉 " + nm(p), () => done(vote(i))); b.dataset.vote = i; row.append(b); });
          parts.push(row);
        }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`라이어 게임 ${S.n}번, 이긴 판 ${S.wins}`, `${S.n} game nights, ${S.wins} rounds won`)));
      if (!isDay()) { parts.push(el("p", null, L("금, 토 밤 21시부터 기숙사 휴게실에서 라이어 게임판이 벌어져요.", "Fri and Sat from 21:00, there's a liar game in the dorm lounge."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 했어요. 아직도 '꽥꽥' 힌트가 머리에 맴돈다.", "Done this week. That 'honks' hint is still stuck in your head."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("휴게실 게임은 21시부터예요.", "The lounge game starts at 21:00."))); return frame(parts); }
      const fs = friends();
      parts.push(el("p", null, fs.length ? L(`${nm(fs[0])}: "라이어 게임 한 판? 너 표정 관리 못 하는 거 다 알아."`, `${nm(fs[0])}: "Liar game? We all know you can't keep a straight face."`) : L("옆방 학생: \"사람 하나 모자라요. 같이 하실래요?\"", "Student next door: \"We're one short. Want to join?\"")));
      const go = btn(L("🛋️ 둘러앉기", "🛋️ Sit in the circle"), () => { start(); open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "dorm" || !isTime() || S.week === wk()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#liargame-card")?.remove();
      const box = el("div", "fact"); box.id = "liargame-card";
      const b = btn(L("🤥 휴게실 라이어 게임", "🤥 Lounge liar game"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🤥", color: "#fca5a5", t: L("라이어 게임 중", "Playing liar game"), m: L(`${S.cur.r + 1}/${ROUNDS}판`, `Round ${S.cur.r + 1}/${ROUNDS}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() < 19) return null;
      return { ic: "🤥", color: "#fca5a5", t: L("휴게실 라이어 게임", "Lounge liar game"), m: L("금토 21시~, 기숙사", "Fri/Sat from 21:00, dorm"), go: open, later: h() < 21 };
    });
    K.liarGame = { open, start, say, vote, guess, cur, deal, CATS, get state() { return S; } };
  });
})();
