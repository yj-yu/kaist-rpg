/* campus-citycase.js: 🔍 대전 시내 사건 수첩. 시내 동네 세 곳을 돌며 단서를 모으고 범인(?)을 지목하는 가벼운 추리 이야기.
   - 사건 4개를 차례로 푼다. 사건마다 단서 동네 셋(버스, 지하철로 가서 260m 안이면 목표판 줄로 조사), 용의자 셋.
   - 단서 셋을 다 모으면 지목. 맞히면 XP 150과 다음 사건, 틀리면 한 번 더 기회(두 번째에 맞히면 XP 80).
   - 웃음은 상황 쪽으로: 사라진 것은 마스코트 탈, 빵 레시피, 고양이 방울, 시장 간판 같은 동네 일.
   이벤트 cityCaseClue {case, place}, cityCase {case, first}
   API: KRPG.cityCase = {open(), clue(place), accuse(i), CASES, state}  저장 "kaist.citycase.v1"  끄기 ?citycase=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]citycase=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.citycase.v1";
  let S = { i: 0, got: {}, tries: 0, solved: 0, first: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // [아이콘, 제목, 의뢰, 단서{동네: 글}, 용의자[이름, 한마디], 정답, 풀이]
  const CASES = [
    ["🐻", ["사라진 마스코트 탈", "The Missing Mascot Suit"], ["유성 축제 전날, 마스코트 곰 탈이 사라졌어요. 행사 담당자가 울상이에요.", "The night before the Yuseong festival, the bear mascot suit vanished. The organizer is in despair."],
      { "yuseong-center": ["축제 천막 뒤에 곰털 같은 갈색 털이 몇 가닥. 그 옆에 세탁소 영수증이 떨어져 있다.", "A few brown fur strands behind the festival tent, and a dry-cleaning receipt beside them."],
        "wolpyeong-galma": ["세탁소 사장님: '어제 커다란 털옷 하나 맡겼는데, 맡긴 사람이 탈 머리는 안 가져왔더라고.'", "Dry cleaner: 'Someone dropped off a huge fur suit yesterday, but without the head.'"],
        "noeun": ["노은 시장 상인: '곰 머리 쓰고 돌아다니는 청년을 봤어. 땀을 엄청 흘리던데. 연습한다고.'", "Noeun vendor: 'Saw a young person walking around in a bear head, sweating buckets. Said they were practicing.'"] },
      [[["행사 담당자", "The organizer"], ["\"제가 왜요? 저도 찾고 있다고요!\"", "\"Why would I? I'm looking for it too!\""]], [["새로 뽑힌 탈 알바생", "The new mascot hire"], ["\"저... 그게... 내일 잘하고 싶어서요...\"", "\"Um... I just wanted to do well tomorrow...\""]], [["옆 동네 축제 위원장", "The rival festival chair"], ["\"우리 축제가 더 재밌는 건 사실이지만요.\"", "\"Our festival is more fun, but that's beside the point.\""]]],
      1, ["새 알바생이 탈을 몰래 빌려 밤새 연습하고, 땀 냄새가 나서 몸통은 세탁소에 맡겼다. 담당자는 웃으며 알바생에게 연습실 열쇠를 줬다.", "The new hire borrowed the suit to practice all night, and sent the sweaty body to the cleaners. The organizer laughed and gave them a practice room key."]],
    ["🥐", ["빵 레시피 쪽지 실종", "The Lost Bread Recipe"], ["은행동 빵집 사장님의 30년 된 레시피 쪽지가 사라졌어요.", "The Eunhaeng-dong baker's thirty-year-old recipe card is gone."],
      { "daeheung-eunhaeng-seonhwa": ["빵집 뒷문 앞, 밀가루 발자국이 작다. 어린이 운동화 크기.", "Floury footprints at the back door. Child-sized sneakers."],
        "junggu-south": ["보문산 아래 놀이터 벤치에 밀가루 묻은 스케치북. 빵 그림이 가득하다.", "A flour-dusted sketchbook on a playground bench near Bomunsan, full of bread drawings."],
        "station-market": ["시장 문구점: '어제 꼬마가 코팅해 달라고 낡은 쪽지를 가져왔어요. 할아버지 선물이라고.'", "Market stationery shop: 'A kid brought an old card to laminate yesterday. A gift for grandpa, they said.'"] },
      [[["경쟁 빵집 사장", "The rival baker"], ["\"남의 레시피 훔쳐서 뭐 하게요.\"", "\"What would I do with someone else's recipe?\""]], [["사장님 손주", "The baker's grandkid"], ["\"할아버지 쪽지가 다 해져서...\"", "\"Grandpa's card was falling apart...\""]], [["단골 대학생", "A regular college student"], ["\"저는 맛만 봤어요, 진짜로요.\"", "\"I only taste-tested, honest.\""]]],
      1, ["손주가 해진 쪽지를 코팅해서 생일 선물로 드리려 했다. 사장님은 코팅된 쪽지를 계산대 위에 걸었다.", "The grandkid had the worn card laminated as a birthday gift. The baker hung it above the register."]],
    ["🔔", ["고양이 방울 행방", "Where's the Cat's Bell?"], ["도안 호수공원 동네 고양이 '두부'의 방울 목걸이가 사라졌어요. 동네 사람들이 걱정해요.", "Tofu, the Doan lake park cat, lost its bell collar. The neighborhood is worried."],
      { "doan-gwanjeo": ["호숫가 갈대숲에서 방울 소리가 들렸다가 멈춘다. 근처에 까치 깃털.", "A bell jingles in the reeds by the lake, then stops. A magpie feather nearby."],
        "dunsan-tanbang": ["수목원 관리인: '요즘 까치가 반짝이는 걸 물어 가요. 병뚜껑, 단추, 방울까지.'", "Arboretum keeper: 'Magpies have been taking shiny things lately. Bottle caps, buttons, even bells.'"],
        "gwanpyeong-jeonmin": ["공원 전봇대 위 까치집. 망원경으로 보니 뭔가 반짝인다.", "A magpie nest on a park pole. Through binoculars, something glints."] },
      [[["이웃집 강아지", "The neighbor's dog"], ["\"멍!\" (억울한 눈빛)", "\"Woof!\" (wounded look)"]], [["산책하던 아이", "A kid on a walk"], ["\"두부랑 놀기만 했어요!\"", "\"I only played with Tofu!\""]], [["까치", "A magpie"], ["\"깍깍.\" (딴청)", "\"Kak kak.\" (looks away)"]]],
      2, ["범인은 까치. 관리 사다리차가 둥지에서 방울을 찾아왔다. 두부는 새 목걸이를 받고 하루 종일 자랑하고 다녔다.", "The magpie did it. A maintenance lift retrieved the bell from the nest. Tofu wore a new collar and showed it off all day."]],
    ["🪧", ["뒤바뀐 시장 간판", "The Swapped Market Signs"], ["아침에 보니 시장 국밥집과 꽃집 간판이 서로 바뀌어 있어요.", "This morning the market's soup shop and flower shop signs had swapped places."],
      { "station-market": ["국밥집 사장님: '꽃 사러 온 손님이 국밥을 세 그릇 먹고 갔어. 나쁘진 않았지.'", "Soup shop owner: 'A customer came for flowers and ate three bowls. Not bad, honestly.'"],
        "yongjeon-gayang": ["터미널 근처 간판 가게: '그제 밤에 사다리를 빌려 간 사람들이 있었어. 대학생들 같던데. 영화 찍는다고.'", "Sign shop near the terminal: 'Some folks borrowed a ladder the other night. College kids, I think. Said they were filming.'"],
        "daedeok-songchon": ["동네 게시판에 '시장 이야기 단편 영화 촬영 협조 감사' 종이가 붙어 있다. 날짜는 내일.", "A notice on the board: 'Thanks for helping with our short film about the market.' Dated tomorrow."] },
      [[["영화 동아리 대학생들", "A student film club"], ["\"장면 하나만 찍고 돌려놓으려 했는데...\"", "\"We meant to put them back after one shot...\""]], [["국밥집 사장님", "The soup shop owner"], ["\"내가 왜 꽃집 간판을 달아.\"", "\"Why would I hang a flower sign?\""]], [["꽃집 사장님", "The florist"], ["\"국밥 냄새 나는 꽃집은 싫어요.\"", "\"I don't want a flower shop that smells of soup.\""]]],
      0, ["영화 동아리가 촬영 뒤 간판을 되돌려 놓는 걸 깜빡했다. 사과하러 온 학생들은 두 가게 홍보 영상을 덤으로 찍어 주었다.", "The film club forgot to swap the signs back. They apologized and shot promo videos for both shops."]]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const cur = () => CASES[S.i];
    const places = () => Object.keys(cur()?.[3] || {});
    const nameOf = id => K.transit?.nameOf?.(id) || id;
    const nearPlace = () => { const me = K.player?.pos; if (!me || !cur()) return null; for (const id of places()) { const q = (K.transit?.places?.() || []).find(p => p.id === id); if (q && Math.hypot(q.x - me.x, q.z - me.z) < 260) return id; } return null; };
    const nGot = () => places().filter(id => S.got[id]).length;
    function clue(id) {
      const c = cur(); if (!c || !c[3][id] || S.got[id]) return false;
      S.got[id] = 1; save(); K.rpg?.addXP?.(20, L("단서 발견", "Clue found")); K.skills?.gain?.("int", 2);
      K.emit("cityCaseClue", { case: S.i, place: id }); return true;
    }
    function accuse(i) {
      const c = cur(); if (!c || nGot() < 3) return null;
      if (i !== c[5]) { S.tries++; save(); return { ok: false, last: S.tries >= 2 }; }
      const first = S.tries === 0, xp = first ? 150 : 80;
      S.i++; S.got = {}; S.tries = 0; S.solved++; if (first) S.first++; save();
      K.rpg?.addXP?.(xp, L("시내 사건 해결", "City case solved")); K.skills?.gain?.("int", 6);
      K.emit("cityCase", { case: S.i - 1, first }); return { ok: true, xp, c };
    }

    let dialog = null;
    const css = el("style");
    css.textContent = "#citycase .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#citycase .say{white-space:pre-line;background:#1c1a2b;border:1px solid #6a5fb0;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#citycase .opts{display:flex;flex-direction:column;gap:6px}#citycase .opts button{text-align:left}#citycase button{color:#eef2ff!important}#citycase .big{font-size:40px;text-align:center}";
    document.head.append(css);
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "citycase"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(msg) {
      const c = cur();
      if (!c) return frame([el("h2", null, L("🔍 시내 사건 수첩", "🔍 City Casebook")), el("p", null, L(`사건 ${CASES.length}개를 모두 풀었어요. 한 번에 맞힌 사건 ${S.first}개. 대전 탐정이라 불러도 되겠어요.`, `All ${CASES.length} cases solved, ${S.first} on the first try. Daejeon's own detective.`))]);
      const parts = [el("h2", null, `🔍 ${L("사건", "Case")} ${S.i + 1}/${CASES.length}: ${c[0]} ${P(c[1])}`)];
      if (msg) parts.push(el("p", null, msg));
      parts.push(el("div", "say", P(c[2])));
      const here = nearPlace();
      if (here && !S.got[here]) { clue(here); parts.push(el("p", null, L(`📍 ${nameOf(here)}에서 단서를 찾았어요! XP +20`, `📍 Found a clue in ${nameOf(here)}! +20 XP`))); }
      const box = el("div", "say");
      box.textContent = places().map(id => S.got[id] ? `✅ ${nameOf(id)}: ${P(c[3][id])}` : `❔ ${nameOf(id)}: ${L("아직 못 가 봤어요", "not visited yet")}`).join("\n\n");
      parts.push(el("p", "sub", L(`단서 ${nGot()}/3`, `Clues ${nGot()}/3`)), box);
      if (nGot() < 3) {
        parts.push(el("p", "sub", L("단서가 있는 동네에 버스나 지하철로 가면 목표판에서 조사할 수 있어요.", "Ride to a clue neighborhood, then investigate from the goals panel.")));
        const r = el("div", "row"); r.append(btn(L("🚌 버스, 지하철", "🚌 Bus, subway"), () => { dialog.close(); K.transit?.open?.(); })); parts.push(r);
        return frame(parts);
      }
      parts.push(el("p", null, S.tries ? L("한 번 틀렸어요. 마지막 기회!", "One wrong guess. Last chance!") : L("누가 그랬을까요?", "Who did it?")));
      const opts = el("div", "opts");
      c[4].forEach((s, i) => { const b = btn(`${P(s[0])}: ${P(s[1])}`, () => { const r = accuse(i); if (!r) return; if (!r.ok) { if (r.last) { const ans = c[5]; const r2 = accuse(ans); return frame([el("div", "big", "🫢"), el("h2", null, L("아쉽게 틀렸어요", "Not quite")), el("div", "say", P(c[6])), el("p", "sub", L(`진짜는 ${P(c[4][ans][0])}. 그래도 사건은 마무리됐어요. XP +${r2.xp}`, `It was ${P(c[4][ans][0])}. Case closed anyway. +${r2.xp} XP`))]); } return open(L("그 사람은 아닌 것 같아요. 단서를 다시 읽어 봐요.", "Doesn't seem right. Reread the clues.")); } frame([el("div", "big", "🕵️"), el("h2", null, L("사건 해결!", "Case solved!")), el("div", "say", P(r.c[6])), el("p", "sub", L(`XP +${r.xp}`, `+${r.xp} XP`))]); }); b.dataset.opt = i; opts.append(b); });
      parts.push(opts); frame(parts);
    }
    K.on("busRide", e => { const c = cur(); if (c && e?.to && c[3][e.to] && !S.got[e.to]) setTimeout(() => K.toast?.("🔍 " + L("사건 수첩의 단서가 있는 동네예요. 목표판에서 조사해요.", "A casebook clue is in this neighborhood. Investigate from the goals panel.")), 2200); });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = cur(); if (!c) return null;
      const here = nearPlace();
      if (here && !S.got[here]) return { ic: "🔍", color: "#8b7fd6", t: L("단서 조사", "Investigate"), m: `${P(c[1])}, ${nameOf(here)}`, go: () => open() };
      if (!nGot() && S.i === 0 && (K.rpg?.level?.() ?? 1) < 3) return null;
      return { later: true, ic: "🔍", color: "#8b7fd6", t: L("시내 사건 수첩", "City casebook"), m: nGot() >= 3 ? L(`${P(c[1])}: 범인 지목하기`, `${P(c[1])}: name the culprit`) : L(`${P(c[1])}: 단서 ${nGot()}/3`, `${P(c[1])}: clues ${nGot()}/3`), go: () => open() };
    });
    K.cityCase = { open, clue, accuse, CASES, get state() { return S; } };
  });
})();
