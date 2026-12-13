/* campus-endline.js: 🎲 종점 여행. 버스 창(transitHooks)에서 이레에 한 번, 친구(우정 1+) 하나와 "아무 버스나 타고 종점까지" 가 본다.
   - 어디로 갈지는 내리기 전엔 모른다(그 주의 동네 하나, 이름과 날짜로 정해짐). 요금은 보통 시내버스처럼 낸다(K.transit.ride).
   - 내리면 그 동네 종점 장면 하나(동네 열둘, 지어낸 장소)와 고를 것 둘. 친구 우정 +3, XP 40, 종점 도장.
   - 도장 다섯이면 칭호. 다른 창이 열려 있으면 닫힌 뒤 장면.
   이벤트 endLine {id, to, n, pick}
   API: KRPG.endLine = {start(id), dest(), scene(pick), SCENES, state}  저장 "kaist.endline.v1"  끄기 ?endline=0, 시험 ?endlineany=1(정류장 없이 바로 장면) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]endline=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.endline.v1", ANY = /[?&]endlineany=1\b/.test(location.search);
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 동네마다 종점 장면: 글, 고를 것 둘 [버튼, 결과]
  const SCENES = {
    "yuseong-center": [["종점 회차지 옆에 김이 모락모락 나는 온천수 수돗가. 동네 어르신들이 손을 씻고 간다.", "Next to the turnaround, a hot-spring water tap steams. Locals stop to wash their hands."], [["손 담가 보기", "Dip your hands in"], ["\"앗 뜨거!\" 둘이 동시에 손을 뺐다.", "\"Ow, hot!\" You both yank your hands back at once."]], [["어르신께 이 물 얘기 묻기", "Ask a local about the water"], ["\"옛날엔 여기서 빨래도 했어.\" 이야기가 길어졌다.", "\"We used to do laundry here.\" The story goes on and on."]]],
    noeun: [["종점 정류장 뒤로 비닐하우스가 줄지어 있다. 한 칸에서 라디오 소리가 난다.", "Greenhouses line up behind the last stop. A radio plays inside one."], [["하우스 구경하기", "Peek into a greenhouse"], ["주인 아주머니가 방울토마토 한 줌을 쥐여 줬다.", "The owner hands you a fistful of cherry tomatoes."]], [["라디오 노래 따라 부르기", "Sing along to the radio"], ["친구가 화음을 넣었다. 생각보다 잘 맞는다.", "Your friend harmonizes. It works better than expected."]]],
    "doryong-sinseong": [["연구소 담장 끝 종점. 벤치에 \"연구원 쉼터\"라고 쓴 손글씨 팻말이 붙어 있다.", "The last stop by a research institute wall. A handwritten sign on the bench says \"Researchers' rest.\""], [["앉아서 쉬어 가기", "Sit and rest"], ["지나가던 연구원이 \"학생이에요? 힘내요\" 하고 갔다.", "A passing researcher says, \"Student? Hang in there.\""]], [["팻말 사진 찍기", "Photograph the sign"], ["친구가 \"우리 미래네\" 해서 둘 다 웃었다.", "Your friend says, \"That's our future,\" and you both laugh."]]],
    "gwanpyeong-jeonmin": [["공장 단지 끝 종점. 점심시간이라 작업복 입은 사람들이 족구를 하고 있다.", "The last stop at the end of a factory park. It's lunch, and workers in coveralls are playing foot volleyball."], [["공 굴러오면 차 주기", "Kick back a stray ball"], ["\"오, 잘 차네! 한 판 할래?\" 진짜 한 판 했다.", "\"Nice kick! Want a game?\" You actually play one."]], [["구경하며 박수 치기", "Watch and clap"], ["점수 날 때마다 둘이 응원단이 됐다.", "You two become the cheering squad for every point."]]],
    "dunsan-tanbang": [["아파트 단지 사이 종점. 놀이터 그네 두 개가 비어 있다.", "The last stop between apartment blocks. Two empty swings in a playground."], [["그네 타기", "Ride the swings"], ["누가 더 높이 가나 내기. 둘 다 졌다(무서워서).", "A contest to swing highest. You both lose (too scary)."]], [["벤치에서 이야기하기", "Talk on the bench"], ["어릴 때 살던 동네 얘기를 처음 들었다.", "You hear about where your friend grew up for the first time."]]],
    "wolpyeong-galma": [["갑천 둑길 아래 종점. 강바람에 갈대가 한쪽으로 누워 있다.", "The last stop below the Gapcheon embankment. Reeds lean in the river wind."], [["둑길 올라가 보기", "Climb up the embankment"], ["강 건너 도심 불빛이 하나둘 켜진다.", "Across the river, downtown lights blink on one by one."]], [["갈대 사이 오솔길 걷기", "Walk the path through the reeds"], ["바스락 소리만 났다. 친구가 \"좋다\" 한마디 했다.", "Only rustling. Your friend says just one word: \"Nice.\""]]],
    "doan-gwanjeo": [["신도시 끝, 아직 공사 중인 땅 앞 종점. 가림막에 동네 아이들 그림이 붙어 있다.", "The last stop at the edge of the new town, by a site still under construction. Kids' drawings cover the fence."], [["그림 하나씩 고르기", "Each pick a favorite drawing"], ["둘 다 같은 그림을 골랐다. 공룡이 버스를 타는 그림.", "You both pick the same one: a dinosaur riding a bus."]], [["공사 끝나면 뭐가 생길지 맞혀 보기", "Guess what they're building"], ["친구는 수영장, 나는 도서관. 내기는 나중에.", "Your friend says pool, you say library. Bet settles later."]]],
    "daeheung-eunhaeng-seonhwa": [["원도심 골목 끝 종점. 오래된 이발소 삼색 등이 빙글빙글 돈다.", "The last stop at the end of an old-town alley. A barbershop pole spins."], [["이발소 창 들여다보기", "Look in the barbershop window"], ["사장님이 손을 흔들었다. 의자가 사십 년 됐단다.", "The barber waves. The chairs are forty years old, apparently."]], [["골목 끝까지 걸어 보기", "Walk to the end of the alley"], ["막다른 길에 고양이 세 마리. 오늘의 행운.", "A dead end with three cats. Today's luck."]]],
    "station-market": [["철길 옆 종점. 기차가 지나갈 때마다 정류장 지붕이 덜덜 떤다.", "The last stop beside the tracks. The shelter roof rattles each time a train passes."], [["기차 칸 세기", "Count the train cars"], ["열여덟 칸! 친구는 열일곱이라고 우겼다.", "Eighteen cars! Your friend insists it was seventeen."]], [["손 흔들기", "Wave at the train"], ["창가 아이가 손을 흔들어 줬다.", "A kid at a window waves back."]]],
    "yongjeon-gayang": [["시외버스 차고지 옆 종점. 쉬고 있는 고속버스들이 줄지어 서 있다.", "The last stop by an intercity bus depot. Express buses rest in rows."], [["버스 행선지 읽어 보기", "Read the destinations"], ["부산, 강릉, 광주... 다음엔 저기 가자고 약속했다.", "Busan, Gangneung, Gwangju... You promise to go next time."]], [["자판기 커피 뽑기", "Get vending machine coffee"], ["기사님들 사이에서 마시는 300원짜리 커피. 달다.", "300-won coffee among resting drivers. Sweet."]]],
    "daedeok-songchon": [["산자락 아래 종점. 등산로 입구에 작은 구멍가게가 있다.", "The last stop at the foot of a hill. A tiny shop at the trailhead."], [["등산로 입구까지만 걷기", "Walk to the trailhead"], ["딱 오 분 걸었는데 공기가 달랐다.", "Just five minutes in, and the air is different."]], [["가게 할머니께 길 묻기", "Ask the shop grandma for directions"], ["길 대신 식혜 두 잔을 얻었다.", "Instead of directions, you get two cups of sikhye."]]],
    "junggu-south": [["보문산 자락 종점. 정류장 의자에 누군가 놓고 간 털모자가 얹혀 있다.", "The last stop on Bomunsan's slope. Someone left a knit hat on the bench."], [["모자를 높은 데 걸어 두기", "Hang the hat up high"], ["주인이 찾기 쉽게. 친구가 쪽지도 붙였다.", "So the owner can find it. Your friend adds a note."]], [["정류장 시간표 사진 찍기", "Photograph the timetable"], ["막차가 9시 40분이다. 늦지 않게 돌아가자.", "Last bus at 9:40. Don't miss it."]]]
  };
  let S = { week: -1, cur: null, got: {}, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, week = () => Math.floor(d() / 7);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const dest = () => { const ids = Object.keys(SCENES), fresh = ids.filter(i => !S.got[i]), pool = fresh.length ? fresh : ids; return pool[mix(week() + ":endline") % pool.length]; };
    const showLater = (tries = 0) => { if (document.querySelector("dialog[open]") && tries < 8) return setTimeout(() => showLater(tries + 1), 1500); open(); };
    async function start(id) {
      if (S.week === week() || S.cur || !friends().includes(id)) return null;
      const to = dest();
      S.cur = { id, to, arrived: false }; save();
      if (ANY) { S.cur.arrived = true; save(); showLater(); return { ok: true, to }; }
      const r = await K.transit?.ride?.(to);
      if (!r?.ok) { S.cur = null; save(); return r || null; }
      return { ok: true, to };
    }
    K.on("busRide", e => {
      const c = S.cur; if (!c || c.arrived || e?.to !== c.to) return;
      c.arrived = true; save(); setTimeout(() => showLater(), 700);
    });
    function scene(pick) {
      const c = S.cur; if (!c?.arrived || ![1, 2].includes(pick)) return null;
      S.got[c.to] = 1; S.n++; S.week = week(); const id = c.id, to = c.to; S.cur = null; save();
      K.bonds?.add?.(id, 3, "endline");
      K.rpg?.addXP?.(40, L("종점 여행", "End-of-the-line trip"));
      K.life?.add?.("fun", 12); K.life?.add?.("social", 10);
      K.emit("endLine", { id, ids: [id], to, n: Object.keys(S.got).length, pick });
      return { id, to, n: Object.keys(S.got).length };
    }
    (K.transitHooks = K.transitHooks || []).push((parts, here, ui) => {
      const box = ui.el("div", "say"); box.id = "endline-row";
      if (S.cur && !S.cur.arrived) { box.append(ui.el("div", null, "🎲 " + L(`종점 여행 중, ${nm(S.cur.id)}`, `On an end-of-the-line trip with ${nm(S.cur.id)}`))); parts.push(box); return; }
      if (S.week === week()) { box.append(ui.el("div", null, "🎲 " + L(`이번 주 종점 여행은 다녀왔어요. 종점 도장 ${Object.keys(S.got).length}/12`, `This week's end-of-the-line trip is done. Stamps ${Object.keys(S.got).length}/12`))); parts.push(box); return; }
      const fs = friends(); if (!fs.length) return;
      box.append(ui.el("div", null, "🎲 " + L("종점 여행: 친구와 아무 버스나 타고 종점까지. 어디서 내릴지는 가 봐야 안다.", "End-of-the-line trip: hop on any bus with a friend and ride to the last stop. You'll see where you end up.")));
      for (const id of fs.slice(0, 6)) { const b = ui.btn(`${emo(id)} ${nm(id)}`, async () => { ui.close(); await start(id); }); b.dataset.endline = id; b.style.margin = "4px 4px 0 0"; box.append(b); }
      parts.push(box);
    });
    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "endline"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🎲 종점 여행", "🎲 End-of-the-line trip"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      const c = S.cur;
      if (!c?.arrived) { parts.push(el("p", null, L(`버스 창에서 친구와 출발해요. 종점 도장 ${Object.keys(S.got).length}/12`, `Start from the bus window with a friend. Stamps ${Object.keys(S.got).length}/12`))); return fin(); }
      const sc = SCENES[c.to];
      parts.push(el("p", "sub", L(`종점: ${pname(c.to)}. ${emo(c.id)} ${nm(c.id)}: "여기가 끝이야?"`, `Last stop: ${pname(c.to)}. ${emo(c.id)} ${nm(c.id)}: "This is the end of the line?"`)));
      parts.push(el("p", "say", P(sc[0])));
      for (const k of [1, 2]) { const b = btn(P(sc[k][0]), () => { const r = scene(k); if (!r) return open(); const p = el("div"); p.id = "endline-done"; p.append(el("p", "say", P(sc[k][1])), el("p", "sub", L(`종점 도장 ${r.n}/12`, `End-of-the-line stamps ${r.n}/12`))); open(p); }); b.dataset.pick = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      fin();
    }
    K.endLine = { start, dest, scene, open, SCENES, get state() { return S; } };
  });
})();
