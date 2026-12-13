/* campus-nightstore.js: 🏪 동네 편의점 밤 알바. 월평 갈마 동네(260m) 24시 편의점(지어낸 가게)에서 22~24시에 시작, 하루 한 번.
   - 손님 다섯(여덟 가운데 날마다 섞음)을 차례로 받는다. 손님마다 고를 것 셋, 가장 알맞은 것 하나.
     거스름돈, 교복 차림 손님의 맥주(신분증 확인), 택시 기사님 길 안내, 온수기 고장, 소란 피우는 손님, 택배 접수, 폐기 정리, 길 잃은 여행객.
   - 기본 30,000원에 맞힌 손님마다 2,000원. 기운 -30, 세 시간 흐름. 다섯 번 하면 칭호.
   이벤트 nightStore {score, pay, n}
   API: KRPG.nightStore = {open(), serve(picks), today(), state}  저장 "kaist.nightstore.v1"  끄기 ?nightstore=0, 시험 ?storeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]nightstore=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.nightstore.v1", ANY = /[?&]storeany=1\b/.test(location.search), PLACE = "wolpyeong-galma", BASE = 30000, PER = 2000;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 손님: 아이콘, 상황, 고를 것 셋(0이 정답), 맞을 때, 틀릴 때
  const GUESTS = [
    ["💵", ["만 원짜리를 내고 6,300원어치를 샀다. 거스름돈은?", "They pay with a 10,000 won bill for 6,300 won of goods. Change?"], [["3,700원", "3,700 won"], ["4,700원", "4,700 won"], ["3,300원", "3,300 won"]], ["\"감사합니다.\" 동전 소리가 경쾌하다.", "\"Thanks.\" The coins jingle cheerfully."], ["손님이 손바닥을 다시 내민다. 계산기를 두 번 두드렸다.", "The customer holds out their palm again. You tap the calculator twice."]],
    ["🍺", ["교복 차림 손님이 맥주 두 캔을 올려놓는다.", "A customer in a school uniform sets down two cans of beer."], [["신분증 보여 달라고 하기", "Ask for ID"], ["그냥 계산하기", "Just ring it up"], ["한 캔만 팔기", "Sell just one"]], ["\"...다음에 올게요.\" 손님이 캔을 제자리에 둔다. 잘했다.", "\"...I'll come back later.\" They put the cans back. Good call."], ["사장님이 CCTV를 보고 전화했다. 다음부터 꼭 신분증.", "The owner saw the CCTV and called. ID every time from now on."]],
    ["🚕", ["택시 기사님이 캔커피를 사며 묻는다. \"갑천 쪽 다리로 가려면 어디로 빠져요?\"", "A taxi driver buying canned coffee asks, \"Which way to the Gapcheon bridge?\""], [["지도 앱을 같이 보며 알려 드리기", "Check the map app together and explain"], ["\"모르겠어요\"", "\"No idea\""], ["대충 손가락으로 가리키기", "Vaguely point"]], ["\"학생 덕에 한 바퀴 안 돌겠네.\" 기사님이 엄지를 든다.", "\"Thanks to you I won't go in circles.\" Thumbs up."], ["기사님이 고개를 갸웃하며 나간다.", "The driver leaves, tilting their head."]],
    ["🍜", ["컵라면 손님이 온수기에서 미지근한 물만 나온다고 한다.", "A cup-noodle customer says the hot water dispenser is lukewarm."], [["창고 전기포트로 물 끓여 드리기", "Boil water in the back-room kettle"], ["환불해 드리기", "Offer a refund"], ["\"그냥 드세요\"", "\"Just eat it\""]], ["김이 펄펄 나는 컵라면. 손님이 창가 자리에서 행복하게 먹는다.", "Steaming noodles. The customer eats happily by the window."], ["손님이 아쉬운 얼굴로 나간다.", "The customer leaves looking disappointed."]],
    ["😤", ["거나하게 취한 손님이 계산대 앞에서 큰 소리를 낸다.", "A very drunk customer is shouting at the counter."], [["차분하게 말하고, 계속되면 112에 신고하겠다고 알리기", "Stay calm and say you'll call 112 if it continues"], ["같이 소리 지르기", "Shout back"], ["못 본 척하기", "Pretend not to notice"]], ["손님이 머쓱해하며 물 한 병만 사서 나간다.", "Sheepish, they buy a bottle of water and leave."], ["소란이 길어졌다. 다른 손님들이 그냥 나갔다.", "It dragged on. Other customers walked out."]],
    ["📦", ["택배를 보내려는 손님이 상자를 올려놓는다.", "A customer sets down a box to ship."], [["무게 재고 운송장 같이 쓰기", "Weigh it and fill out the label together"], ["\"내일 오세요\"", "\"Come back tomorrow\""], ["무게 안 재고 받기", "Take it without weighing"]], ["\"편의점에서 다 되네.\" 손님이 영수증을 챙긴다.", "\"You can do everything at a convenience store.\" They pocket the receipt."], ["다음 날 택배 기사님이 무게 때문에 다시 가져왔다.", "The courier brought it back next day because of the weight."]],
    ["🍱", ["새벽 2시, 폐기 시간이다. 진열대 도시락을 정리한다.", "2 a.m., disposal time. You sort the lunchbox shelf."], [["유통기한 지난 것만 골라 빼기", "Pull only the expired ones"], ["다 빼기", "Pull everything"], ["그냥 두기", "Leave them"]], ["딱 맞게 정리했다. 사장님 메모: \"폐기 하나는 먹어도 돼요.\"", "Sorted perfectly. Owner's note: \"You can eat one of the expired ones.\""], ["아침 근무자가 진열대를 보고 한숨을 쉬었다.", "The morning worker sighed at the shelf."]],
    ["🧳", ["캐리어를 끄는 여행객이 휴대폰 배터리가 다 됐다며 숙소 가는 길을 묻는다.", "A traveler with a suitcase says their phone died and asks the way to their lodging."], [["충전기 빌려주고 길도 적어 드리기", "Lend a charger and write down directions"], ["보조배터리 팔기만 하기", "Just sell a power bank"], ["\"저도 여기 처음이에요\"", "\"I'm new here too\""]], ["여행객이 메모지를 사진처럼 소중히 접는다.", "The traveler folds the note like a treasure."], ["여행객이 문 앞에서 한참 두리번거린다.", "The traveler stands at the door looking around for a long time."]]
  ];
  let S = { day: -1, n: 0, best: 0, earned: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 22;
    const openNow = () => ANY || (h() >= 22 && h() < 24);
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const today = () => GUESTS.map((_, i) => i).sort((a, b) => mix(d() + ":ns:" + a) - mix(d() + ":ns:" + b)).slice(0, 5);
    function serve(picks) {
      if (S.day === d() || !openNow() || !near() || !Array.isArray(picks) || picks.length !== 5) return null;
      const hits = picks.map(p => p === 0), score = hits.filter(Boolean).length, pay = BASE + score * PER;
      S.day = d(); S.n++; S.earned += pay; if (score > S.best) S.best = score; save();
      K.wallet?.earn?.(pay, L("편의점 밤 알바", "Convenience store night shift"));
      K.life?.add?.("energy", -30); K.clock?.advance?.(180);
      K.rpg?.addXP?.(30 + score * 8, L("편의점 밤 알바", "Convenience store night shift"));
      K.emit("nightStore", { score, pay, n: S.n });
      return { score, pay, hits };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.day === d() || !openNow() || (K.wallet?.balance?.() ?? 0) > 20000) return null; // 지갑이 가벼울 때만 띄움
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      return { ic: "🏪", color: "#90be6d", t: L("편의점 밤 알바 구함", "Convenience store night shift open"), m: L(`${pname()} 24시 편의점, 22~24시 시작`, `24-hour store in ${pname()}, start 22:00-24:00`), x: q?.x, z: q?.z, place: pname(), later: true };
    });

    let dialog = null, picks = [];
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "nightstore"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🏪 24시 편의점 밤 알바", "🏪 24-hour store night shift"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.n) parts.push(el("p", "sub", L(`근무 ${S.n}번, 번 돈 ${S.earned.toLocaleString()}원`, `Shifts: ${S.n}, earned ${S.earned.toLocaleString()} won`)));
      if (S.day === d()) { parts.push(el("p", null, L("오늘 근무는 끝났어요.", "Today's shift is done."))); return fin(); }
      if (!openNow() || !near()) { parts.push(el("p", null, L(`${pname()} 24시 편의점에서 22~24시에 열어요. 세 시간 근무.`, `Open this at the 24-hour store in ${pname()}, 22:00-24:00. A three-hour shift.`))); return fin(); }
      const g = GUESTS[today()[picks.length]];
      if (!picks.length) parts.push(el("p", null, L(`기본 ${BASE.toLocaleString()}원, 손님을 잘 받으면 한 명에 ${PER.toLocaleString()}원 더.`, `Base ${BASE.toLocaleString()} won, plus ${PER.toLocaleString()} won per customer handled well.`)));
      parts.push(el("p", "sub", L(`손님 ${picks.length + 1}/5`, `Customer ${picks.length + 1}/5`)), el("p", "say", `${g[0]} ${P(g[1])}`));
      const sh = mix(d() + ":nso:" + picks.length) % 3;
      for (let j = 0; j < 3; j++) { const k = (j + sh) % 3; const b = btn(P(g[2][k]), () => {
        picks = [...picks, k]; if (picks.length < 5) return open();
        const ids = today(), ps = picks; picks = [];
        const r = serve(ps); if (!r) return open();
        const p = el("div"); p.id = "nightstore-done";
        ids.forEach((gi, i) => p.append(el("p", r.hits[i] ? "say" : "sub", `${GUESTS[gi][0]} ${P(GUESTS[gi][r.hits[i] ? 3 : 4])}`)));
        p.append(el("p", "sub", L(`근무 끝, 교대. 오늘 ${r.pay.toLocaleString()}원.`, `Shift over, handing off. Earned ${r.pay.toLocaleString()} won.`)));
        open(p);
      }); b.dataset.pick = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      fin();
    }
    K.nightStore = { open, serve, today, get state() { return S; } };
  });
})();
