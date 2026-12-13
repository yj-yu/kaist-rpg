/* campus-abroad.js: ✈️ 교환학생 가는 친구. 예순 날이 지나면 친한 친구(우정 2단계) 하나가 다음 학기 교환학생에 붙었다고 알린다. 한 번만.
   - 닷새 뒤 출발. 그 전에 작별 선물 셋 가운데 하나(친구마다 좋아하는 것 있음, 5천 원).
   - 출발 날 6~11시 유성(공항버스 타는 곳, 260m)에서 배웅. 못 가면 아쉽다는 문자만(벌 없음).
   - 떠나 있는 스무여드레 동안 이레마다 엽서가 온다(셋). 답장 셋 가운데 하나를 골라 보내면 +1, 친구가 좋아할 답이면 +2.
   - 돌아오는 날부터 사흘 안 15~21시 유성에서 마중하면 그 나라 기념품과 우정 +5. 떠나 있는 동안은 '뜸한 친구'(missyou) 연락이 오지 않는다.
   다른 모듈은 친구를 고를 때 away(id)인 친구를 뺀다(HANDOFF). why "abroad". 이벤트 abroadStep {id, step: ann|gift|bye|card|back, country, n}
   API: KRPG.abroad = {open(), offer(id), gift(k), bye(), reply(i), back(), away(id), stage(), COUNTRIES, GIFTS, state}  저장 "kaist.abroad.v1"  끄기 ?abroad=0, 시험 ?abroadany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]abroad=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.abroad.v1", ANY = /[?&]abroadany=1\b/.test(location.search), PLACE = "yuseong-center", AWAY = 28, GIFT_COST = 5000;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 나라: 이름, 기념품, 엽서 셋
  const COUNTRIES = {
    nl: ["🇳🇱", ["네덜란드", "the Netherlands"], ["🧇 스트룹와플 한 통", "🧇 A tin of stroopwafels"], [
      ["자전거가 사람보다 많아. 첫날 자전거 길에서 길 잃었는데 타슈 탈 때 생각났어.", "There are more bikes than people. I got lost on a bike lane on day one and thought of riding Tashu with you."],
      ["운하 옆 기숙사야. 창문 밖에 오리가 지나가는데 우리 학교 거위가 더 당당하다.", "My dorm is by a canal. Ducks paddle past my window, but our campus geese carry themselves better."],
      ["여기 사람들 키가 커서 도서관 책상이 내 턱까지 와. 그래도 공부는 한다!", "Everyone's so tall the library desks reach my chin. Still studying, though!"]]],
    ca: ["🇨🇦", ["캐나다", "Canada"], ["🍁 메이플 시럽 작은 병", "🍁 A small bottle of maple syrup"], [
      ["벌써 눈이 무릎까지 와. 대전 눈은 귀여운 편이었네.", "The snow's already up to my knees. Daejeon snow was the cute kind."],
      ["수업 끝나고 다 같이 아이스하키 보러 갔어. 규칙은 아직도 모르겠어.", "After class we all went to watch ice hockey. I still don't get the rules."],
      ["버스가 정류장에서 진짜 오래 기다려 줘. 대전 버스 기사님들 생각났어.", "Buses here wait at stops for ages. Made me think of the Daejeon bus drivers."]]],
    jp: ["🇯🇵", ["일본", "Japan"], ["🍵 녹차 과자 상자", "🍵 A box of green tea sweets"], [
      ["기숙사 앞 편의점 도시락이 맛있어서 매일 가. 점원분이 이제 내 얼굴 알아.", "The convenience store bento by my dorm is so good I go daily. The clerk knows my face now."],
      ["지하철 노선도가 거미줄이야. 대전 1호선이 얼마나 다정했는지 알겠어.", "The subway map is a spiderweb. Now I see how kind Daejeon's single line was."],
      ["동아리 축제에서 한국 떡볶이 팔았는데 한 시간 만에 다 나갔어!", "We sold Korean tteokbokki at the club festival and ran out in an hour!"]]],
    es: ["🇪🇸", ["스페인", "Spain"], ["🫒 올리브 비누 세트", "🫒 An olive soap set"], [
      ["여기선 저녁을 밤 아홉 시에 먹어. 배꼽시계가 아직 대전 시간이야.", "Dinner here is at 9 p.m. My stomach clock is still on Daejeon time."],
      ["광장에서 기타 치는 사람들 보다가 수업 늦을 뻔했어.", "I almost missed class watching people play guitar in the square."],
      ["햇빛이 너무 세서 선크림을 두 번 샀어. 그래도 하늘은 진짜 파래.", "The sun is so strong I've bought sunscreen twice. The sky is so blue, though."]]]
  };
  const GIFTS = { album: ["📸", ["우리 사진 앨범", "An album of our photos"]], ramen: ["🍜", ["컵라면 한 상자", "A box of cup noodles"]], charm: ["🔑", ["대전 꿈돌이 열쇠고리", "A Daejeon mascot keychain"]] };
  const REPLIES = [["😄", ["사진 더 보내 줘! 나도 대전 소식 보낼게", "Send more photos! I'll send Daejeon news too"]], ["🥲", ["너 없으니까 학식 같이 먹을 사람이 없다", "Without you I have no one to eat at the cafeteria with"]], ["💪", ["재밌게 지내다 와. 여기 걱정은 하지 말고", "Have fun out there. Don't worry about things here"]]];
  let S = { id: null, country: null, ann: -1, dep: -1, gift: null, seen: false, cards: 0, back: false, done: false };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  const favGift = id => Object.keys(GIFTS)[mix(id + ":ag") % 3];
  const favReply = id => mix(id + ":ar") % 3;

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const C = () => COUNTRIES[S.country];
    // 지금 단계: none, before(출발 전), bye(출발 날), away, back(돌아와 마중 기다림), over
    const stage = () => {
      if (!S.id) return "none";
      if (S.done) return "over";
      const x = d();
      if (x < S.dep) return "before";
      if (x === S.dep && !S.seen) return "bye";
      if (x < S.dep + AWAY) return "away";
      if (x <= S.dep + AWAY + 2) return "back";
      return "over";
    };
    const away = id => !!S.id && S.id === id && !S.done && d() >= S.dep && d() < S.dep + AWAY;
    const cardDue = () => S.id && !S.done ? Math.min(3, Math.max(0, Math.floor((d() - S.dep) / 7))) : 0;
    const step = (st, n) => K.emit("abroadStep", { id: S.id, step: st, country: S.country, n });
    const taken = () => [K.popupCafe?.state?.id, K.friendRun?.state?.id, K.citySong?.state?.id, K.bucket?.state?.started >= 0 && !K.bucket.state.done ? "grad7" : null].filter(Boolean);
    function offer(id) {
      if (S.id) return false;
      const ok = (K.specials?.list?.() || []).filter(s => s.met && (K.bonds?.level?.(s.id) || 0) >= 2 && !taken().includes(s.id)).map(s => s.id);
      if (!id) id = ok[mix(d() + ":abroad") % Math.max(1, ok.length)];
      if (!id || !ok.includes(id)) return false;
      const ks = Object.keys(COUNTRIES);
      S.id = id; S.country = ks[mix(id + ":ac") % ks.length]; S.ann = d(); S.dep = d() + 5; save();
      step("ann");
      return true;
    }
    function gift(k) {
      if (stage() !== "before" || S.gift || !GIFTS[k]) return null;
      if (K.wallet && !ANY && !K.wallet.spend?.(GIFT_COST, L("작별 선물", "Farewell gift"))) return { broke: true };
      S.gift = k; save();
      const fav = favGift(S.id) === k;
      K.bonds?.add?.(S.id, fav ? 3 : 2, "abroad");
      step("gift");
      return { fav };
    }
    function bye() {
      if (stage() !== "bye" || !(ANY || (h() >= 6 && h() < 11)) || !near()) return null;
      S.seen = true; save();
      K.bonds?.add?.(S.id, 4, "abroad");
      K.rpg?.addXP?.(30, L("공항버스 배웅", "Airport bus send-off"));
      step("bye");
      return { gift: S.gift };
    }
    function reply(i) {
      if (!REPLIES[i] || S.cards >= cardDue()) return null;
      S.cards++; save();
      const fav = favReply(S.id) === i;
      K.bonds?.add?.(S.id, fav ? 2 : 1, "abroad");
      step("card", S.cards);
      return { fav, n: S.cards };
    }
    function back() {
      if (stage() !== "back" || !(ANY || (h() >= 15 && h() < 21)) || !near()) return null;
      S.back = true; S.done = true; save();
      K.bonds?.add?.(S.id, 5, "abroad");
      K.rpg?.addXP?.(40, L("교환학생 마중", "Welcome-back pickup"));
      K.life?.add?.("social", 15);
      step("back");
      return { souvenir: C()[2] };
    }
    // 소식: 출발 날을 놓치면 아쉬움 문자, 엽서 도착 알림
    let tick = 0, toldMiss = false, toldCard = -1;
    K.onFrame(dt => {
      tick += dt; if (tick < 2) return; tick = 0;
      if (!S.id) {
        if (S.done || (!ANY && (d() < 60 || h() < 9 || h() >= 21))) return;
        if (document.querySelector("dialog[open]")) return;
        if (offer()) open();
        return;
      }
      if (!S.seen && d() > S.dep && !toldMiss && !S.done) { toldMiss = true; K.toast?.(`✈️ ${emo(S.id)} ${nm(S.id)}: ${L("공항버스 탔어. 얼굴 못 보고 가서 아쉽다. 엽서 보낼게!", "On the airport bus. Sad I didn't get to see you. I'll send postcards!")}`); }
      const due = cardDue();
      if (stage() === "away" && due > S.cards && toldCard !== due) { toldCard = due; K.toast?.(`💌 ${C()[0]} ${L(`${nm(S.id)}에게서 엽서가 왔어요.`, `A postcard from ${nm(S.id)}.`)}`); }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const s = stage(); if (s === "none" || s === "over") return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), who = `${emo(S.id)} ${nm(S.id)}`;
      if (s === "before") return S.gift ? null : { ic: "🎁", color: "#4cc9f0", t: L(`${who}, 작별 선물`, `Farewell gift for ${who}`), m: L(`${P(C()[1])} 출발까지 ${S.dep - d()}일`, `${S.dep - d()} days until ${P(C()[1])}`), go: () => open() };
      if (s === "bye") return { ic: "✈️", color: "#4cc9f0", t: L(`${who} 배웅`, `See off ${who}`), m: L(`오늘 6~11시 ${pname()} 공항버스 타는 곳`, `Today 6:00-11:00, airport bus stop in ${pname()}`), x: q?.x, z: q?.z, place: pname(), go: near() ? () => open() : undefined };
      if (s === "away") return cardDue() > S.cards ? { ic: "💌", color: "#4cc9f0", t: L(`${who}의 엽서`, `Postcard from ${who}`), m: L("답장 쓰기", "Write back"), go: () => open() } : null;
      if (s === "back") return { ic: "🛬", color: "#4cc9f0", t: L(`${who} 마중`, `Welcome back ${who}`), m: L(`15~21시 ${pname()}, ${S.dep + AWAY + 2 - d() + 1}일 안`, `15:00-21:00 in ${pname()}, within ${S.dep + AWAY + 2 - d() + 1} days`), x: q?.x, z: q?.z, place: pname(), go: near() ? () => open() : undefined };
      return null;
    });
    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "abroad"; document.body.append(dialog); }
      const parts = [el("h2", null, L("✈️ 교환학생 가는 친구", "✈️ A friend goes abroad"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => dialog.close(); r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      const s = stage();
      if (s === "none") { parts.push(el("p", null, L("아직 아무도 멀리 떠나지 않아요.", "Nobody is heading abroad yet."))); return fin(); }
      const who = `${emo(S.id)} ${nm(S.id)}`, c = C();
      if (s === "over") { parts.push(el("p", null, S.back ? L(`${who}, ${P(c[1])}에서 돌아와 다시 학식을 같이 먹는다.`, `${who} is back from ${P(c[1])}, eating cafeteria lunch with you again.`) : L(`${who}, 돌아왔다고 문자가 왔다. 곧 보자고.`, `${who} texted that they're back. See you soon.`))); return fin(); }
      if (s === "before") {
        parts.push(el("p", "say", `${who}: ${L(`"나 다음 학기 ${c[0]} ${P(c[1])} 교환학생 붙었어! ${S.dep - d()}일 뒤에 출발해."`, `"I got into an exchange semester in ${c[0]} ${P(c[1])}! I leave in ${S.dep - d()} days."`)}`));
        if (S.gift) { parts.push(el("p", "sub", L(`작별 선물 ${GIFTS[S.gift][0]} ${jo(P(GIFTS[S.gift][1]), "을", "를")} 건넸다. 출발 날 아침 ${pname()}에서 배웅해요.`, `You gave ${GIFTS[S.gift][0]} ${P(GIFTS[S.gift][1]).toLowerCase()}. See them off in ${pname()} on the morning they leave.`))); return fin(); }
        parts.push(el("p", null, L(`작별 선물을 하나 고를까요? (${GIFT_COST.toLocaleString()}원)`, `Pick a farewell gift? (${GIFT_COST.toLocaleString()} won)`)));
        for (const k of Object.keys(GIFTS)) { const b = btn(`${GIFTS[k][0]} ${P(GIFTS[k][1])}`, () => {
          const r = gift(k); if (!r) return open();
          if (r.broke) return open(el("p", null, L("지갑이 비었다. 선물은 다음에.", "Your wallet's empty. The gift will have to wait.")));
          open(el("p", "say", `${who}: ${r.fav ? L("\"헉, 이거 딱 갖고 싶었던 거야. 가서 매일 볼게.\"", "\"Oh wow, exactly what I wanted. I'll look at it every day there.\"") : L("\"고마워! 짐 쌀 때 제일 위에 넣을게.\"", "\"Thanks! It's going on top when I pack.\"")}`));
        }); b.dataset.gift = k; parts.push(b); }
        return fin();
      }
      if (s === "bye") {
        if (!(ANY || (h() >= 6 && h() < 11)) || !near()) { parts.push(el("p", null, L(`오늘 아침 6~11시, ${pname()} 공항버스 타는 곳에서 ${jo(who, "을", "를")} 배웅해요.`, `This morning 6:00-11:00, see ${who} off at the airport bus stop in ${pname()}.`))); return fin(); }
        parts.push(el("p", null, L(`큰 캐리어 두 개 옆에 ${jo(who, "이", "가")} 서 있다. 공항버스가 들어온다.`, `${who} stands beside two big suitcases. The airport bus pulls in.`)));
        const b = btn(L("👋 손 흔들어 배웅하기", "👋 Wave goodbye"), () => {
          const r = bye(); if (!r) return open();
          open(el("p", "say", `${who}: ${r.gift ? L(`"네가 준 ${P(GIFTS[r.gift][1])}, 가방에 잘 넣었어. 갔다 올게!"`, `"Your ${P(GIFTS[r.gift][1]).toLowerCase()} is safe in my bag. See you soon!"`) : L("\"와 줘서 고마워. 갔다 올게!\"", "\"Thanks for coming. See you soon!\"")}`));
        }); b.id = "abroad-bye"; parts.push(b);
        return fin();
      }
      if (s === "away") {
        const due = cardDue();
        if (due <= S.cards) { parts.push(el("p", null, L(`${jo(who, "은", "는")} 지금 ${c[0]} ${P(c[1])}에 있어요. 다음 엽서를 기다려요.`, `${who} is in ${c[0]} ${P(c[1])} now. Wait for the next postcard.`))); return fin(); }
        parts.push(el("p", "sub", L(`엽서 ${S.cards + 1}/3`, `Postcard ${S.cards + 1}/3`)), el("p", "say", `${c[0]} ${P(c[3][S.cards])}`), el("p", null, L("답장에 뭐라고 쓸까?", "What do you write back?")));
        REPLIES.forEach((r, i) => { const b = btn(`${r[0]} ${P(r[1])}`, () => {
          const x = reply(i); if (!x) return open();
          open(el("p", "sub", x.fav ? L("답장을 보냈다. 며칠 뒤 '이거 읽고 엄청 웃었어'라는 문자가 왔다.", "You sent it. A few days later: 'I laughed so hard reading this.'") : L("답장을 보냈다. 하트 하나가 돌아왔다.", "You sent it. A heart came back.")));
        }); b.dataset.reply = i; parts.push(b); });
        return fin();
      }
      if (s === "back") {
        if (!(ANY || (h() >= 15 && h() < 21)) || !near()) { parts.push(el("p", null, L(`${jo(who, "이", "가")} 돌아와요! 15~21시 ${pname()}에서 마중해요.`, `${who} is coming back! Meet them in ${pname()}, 15:00-21:00.`))); return fin(); }
        parts.push(el("p", null, L(`공항버스에서 ${jo(who, "이", "가")} 내린다. 조금 탔고, 조금 어른스러워 보인다.`, `${who} steps off the airport bus, a little tanned and a little more grown-up.`)));
        const b = btn(L("🤗 반갑게 맞기", "🤗 Welcome them back"), () => {
          const r = back(); if (!r) return open();
          const p = el("div"); p.id = "abroad-done";
          p.append(el("p", "say", `${who}: ${L(`"보고 싶었어! 이거 ${P(c[1])}에서 사 왔어." ${P(r.souvenir)}`, `"Missed you! I brought this from ${P(c[1])}." ${P(r.souvenir)}`)}`));
          if (S.cards) p.append(el("p", "sub", L(`"엽서 답장 ${S.cards}통, 다 모아 뒀어."`, `"I kept all ${S.cards} of your replies."`)));
          open(p);
        }); b.id = "abroad-back"; parts.push(b);
        return fin();
      }
      fin();
    }
    K.abroad = { open, offer, gift, bye, reply, back, away, stage, COUNTRIES, GIFTS, REPLIES, get state() { return S; } };
  });
})();
