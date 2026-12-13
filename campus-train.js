/* campus-train.js: 🚆 대전역 기차 당일치기. 대전역(station-market 260m)에서 기차를 타고 다른 도시에 다녀오는 글 여행.
   - 출발은 게임 시각 7~14시, 하루 한 번. 도시 넷(공주, 전주, 부산, 강릉), 표값은 지갑에서(게임 값). 친구 한 명과 같이 갈 수 있다(우정 +4).
   - 도시마다 장면 셋, 장면마다 고르기 셋(능력치 경험). 마지막에 엽서를 모은다. 돌아오면 저녁 8시, 대전역.
   - 다른 도시 지형은 만들지 않는다(글 장면만). 대전 시내 지형과 건물은 다른 담당.
   이벤트 trainTrip {city, mate, first}
   API: KRPG.train = {open(), go(city, mate), pick(i), CITIES, state}  저장 "kaist.train.v1"  끄기 ?train=0  시험 ?trainany=1(시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]train=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.train.v1", STATION = "station-market", any = /[?&]trainany=1\b/.test(location.search);
  let S = { day: -1, cur: null, cards: {}, n: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? 0;
  // id: [아이콘, 이름, 표값, 걸리는 말, 장면 셋[글, 고르기 셋[글, 능력치]], 엽서]
  const CITIES = {
    gongju: ["🏯", ["공주", "Gongju"], 8000, ["완행열차와 버스로 한 시간 남짓", "About an hour by local train and bus"],
      [[["금강 옆 산성길. 성벽 위로 바람이 세다.", "The fortress path by the Geum River. Wind sweeps the walls."], [[["성벽 끝까지 걸어 본다", "Walk the wall to the end"], "str"], [["안내판 역사 이야기를 꼼꼼히 읽는다", "Read every history placard"], "int"], [["강을 배경으로 스케치한다", "Sketch with the river behind"], "art"]]],
       [["밤 줍는 철은 아니지만 알밤 빵 가게 줄이 길다.", "Not chestnut season, but the chestnut bread line is long."], [[["줄 선 사람들과 수다를 떤다", "Chat with people in line"], "cha"], [["가장 많이 팔린 맛을 물어 고른다", "Ask for the best seller"], "int"], [["빵 사진을 예쁘게 찍는다", "Photograph the bread beautifully"], "art"]]],
       [["돌아가는 버스를 놓칠 뻔했다.", "You nearly miss the bus back."], [[["정류장까지 달린다", "Run for it"], "str"], [["다음 차 시간을 미리 찾아 둔 덕에 여유롭다", "You'd looked up the next one, no rush"], "int"], [["기사님께 손을 흔든다", "Wave down the driver"], "cha"]]]],
      ["공주 산성 엽서", "Gongju fortress postcard"]],
    jeonju: ["🏘️", ["전주", "Jeonju"], 15000, ["기차로 한 시간 반", "About ninety minutes by train"],
      [[["한옥 지붕이 끝없이 이어진 골목.", "Lanes of hanok roofs as far as you can see."], [[["골목 끝 전망대까지 오른다", "Climb to the lookout at the end"], "str"], [["처마 곡선을 그려 본다", "Draw the curve of the eaves"], "art"], [["한옥 짓는 법 설명을 듣는다", "Listen to how hanok are built"], "int"]]],
       [["비빔밥 집. 재료가 열다섯 가지다.", "A bibimbap place. Fifteen toppings."], [[["재료 이름을 하나씩 맞혀 본다", "Guess each topping"], "int"], [["옆 테이블 할머니께 비비는 법을 배운다", "Learn mixing from the grandma at the next table"], "cha"], [["색깔 배치를 사진으로 남긴다", "Photograph the colors"], "art"]]],
       [["저녁 기차 시간. 손에 초코파이 상자가 들려 있다.", "Evening train time. A box of choco pies in hand."], [[["친구들 나눠 줄 몫을 센다", "Count enough for your friends"], "cha"], [["상자를 테트리스처럼 가방에 넣는다", "Tetris the box into your bag"], "int"], [["역까지 빠른 걸음", "Speed-walk to the station"], "str"]]]],
      ["전주 한옥마을 엽서", "Jeonju hanok village postcard"]],
    busan: ["🌊", ["부산", "Busan"], 30000, ["고속열차로 한 시간 반", "About ninety minutes by high-speed train"],
      [[["역을 나서자 바다 냄새. 지하철로 해변까지 간다.", "Sea air right outside the station. The subway to the beach."], [[["노선도를 보고 환승 없이 가는 길을 찾는다", "Find a route with no transfers"], "int"], [["옆 사람에게 어느 해변이 좋은지 묻는다", "Ask a local which beach"], "cha"], [["계단으로 뛰어 올라간다", "Run up the stairs"], "str"]]],
       [["모래사장. 파도가 생각보다 크다.", "The beach. Waves bigger than expected."], [[["바지를 걷고 파도에 들어간다", "Roll up your pants and wade in"], "str"], [["모래에 학교 로고를 그린다", "Draw the school logo in the sand"], "art"], [["갈매기에게 과자를 뺏긴다", "Lose your snack to a seagull"], "cha"]]],
       [["시장에서 어묵을 먹으며 돌아갈 표를 확인한다.", "Fish cakes at the market while you check the return ticket."], [[["가게 사장님 사투리 수업을 듣는다", "Get a dialect lesson from the vendor"], "cha"], [["가장 싼 표 시간대를 찾는다", "Find the cheapest return time"], "int"], [["어묵 국물 사진으로 단톡을 도배한다", "Spam the group chat with soup photos"], "art"]]]],
      ["부산 바다 엽서", "Busan beach postcard"]],
    gangneung: ["☕", ["강릉", "Gangneung"], 35000, ["기차 갈아타고 세 시간 가까이", "Nearly three hours with a transfer"],
      [[["창밖으로 산이 계속 지나간다. 기차 안이 조용하다.", "Mountains roll past. The carriage is quiet."], [[["창가에서 풍경을 그린다", "Sketch the view"], "art"], [["밀린 과제 개요를 짠다", "Outline an overdue assignment"], "int"], [["맞은편 여행자와 간식을 나눈다", "Share snacks with the traveler opposite"], "cha"]]],
       [["커피 거리. 바다를 보며 마시는 커피.", "Coffee street. Coffee with an ocean view."], [[["원두 고르는 법을 배운다", "Learn to pick beans"], "int"], [["해안 산책로를 끝까지 걷는다", "Walk the coastal path to the end"], "str"], [["바리스타와 대전 이야기를 한다", "Tell the barista about Daejeon"], "cha"]]],
       [["해 질 녘 막차. 바다가 주황색이다.", "Last train at dusk. The sea is orange."], [[["노을을 오래 본다", "Watch the sunset a long time"], "art"], [["오늘 쓴 돈을 정리한다", "Tally what you spent"], "int"], [["플랫폼까지 뛰어간다", "Run to the platform"], "str"]]]],
      ["강릉 바다 커피 엽서", "Gangneung coffee by the sea postcard"]]
  };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const near = () => { const q = (K.transit?.places?.() || []).find(p => p.id === STATION), me = K.player?.pos; return !!(q && me && Math.hypot(q.x - me.x, q.z - me.z) < 260); };
    const timeOk = () => any || ((K.clock?.hour ?? 10) >= 7 && (K.clock?.hour ?? 10) < 14);
    function go(city, mate) {
      const c = CITIES[city]; if (!c || S.cur || S.day === day() || !timeOk() || !near()) return false;
      if (mate && (K.bonds?.level?.(mate) || 0) < 1) mate = null;
      if (!K.wallet?.spend?.(c[2], L(`${c[1][0]} 기차표`, `Train to ${c[1][1]}`))) return false;
      S.cur = { city, i: 0, mate: mate || null }; S.day = day(); save();
      K.clock?.advance?.(90); return true;
    }
    function pick(i) {
      const c = S.cur; if (!c) return null; const C = CITIES[c.city], o = C[4][c.i]?.[1][i]; if (!o) return null;
      K.skills?.gain?.(o[1], 4); c.i++; save(); K.clock?.advance?.(120);
      if (c.i < 3) return {};
      const first = !S.cards[c.city]; S.cards[c.city] = (S.cards[c.city] || 0) + 1; S.n++; S.last = { city: c.city, mate: c.mate, day: day() }; S.cur = null; save();
      const h = K.clock?.hour ?? 18; if (h < 20) K.clock?.advance?.(Math.round((20 - h) * 60));
      K.rpg?.addXP?.(first ? 150 : 80, L("기차 여행", "Train trip"));
      if (c.mate) K.bonds?.add?.(c.mate, 4, "trainTrip");
      K.emit("trainTrip", { city: c.city, mate: c.mate, first });
      return { end: true, first, city: c.city, mate: c.mate };
    }

    let dialog = null;
    const css = el("style");
    css.textContent = "#train .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#train .say{white-space:pre-line;background:#1b2330;border:1px solid #5a7fa8;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#train .opts{display:flex;flex-direction:column;gap:6px}#train .opts button{text-align:left}#train button{color:#eef2ff!important}#train .big{font-size:40px;text-align:center}#train .pick.on{outline:2px solid #f2cc8f}";
    document.head.append(css);
    function frame(parts, lock) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "train"; dialog.addEventListener("click", e => { if (e.target === dialog && !S.cur) dialog.close(); }); dialog.addEventListener("cancel", e => { if (S.cur) e.preventDefault(); }); document.body.append(dialog); }
      if (!lock) { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function scene() {
      const c = S.cur; if (!c) return; const C = CITIES[c.city], sc = C[4][c.i];
      const parts = [el("h2", null, `${C[0]} ${P(C[1])} ${c.i + 1}/3`)];
      if (c.mate) parts.push(el("p", "sub", L(`${emo(c.mate)} ${nm(c.mate)} 함께`, `With ${nm(c.mate)}`)));
      parts.push(el("div", "say", P(sc[0])));
      const box = el("div", "opts");
      sc[1].forEach((o, i) => { const b = btn(P(o[0]), () => { const r = pick(i); if (!r) return; if (!r.end) return scene(); frame([el("div", "big", "🚆"), el("h2", null, L("대전역 도착, 저녁 8시", "Back at Daejeon Station, 8 p.m.")), el("p", null, L(`📮 ${P(C[5])}${r.first ? "를 엽서첩에 꽂았어요" : " 한 장 더"}`, `📮 ${P(C[5])}${r.first ? " added to your postcard album" : ", one more"}`)), r.mate ? el("div", "say", `${emo(r.mate)} ${nm(r.mate)}: ` + L('"다음 방학엔 더 멀리 가 보자."', '"Next break, let\'s go even farther."')) : el("p", null, L("혼자 떠난 여행도 나쁘지 않았다.", "Traveling alone wasn't bad at all.")), el("p", "sub", L(`XP +${r.first ? 150 : 80}${r.mate ? ", 우정 +4" : ""}`, `+${r.first ? 150 : 80} XP${r.mate ? ", +4 friendship" : ""}`))]); }); b.dataset.opt = i; box.append(b); });
      parts.push(box); frame(parts, true);
    }
    function open() {
      if (S.cur) return scene();
      const parts = [el("h2", null, L("🚆 대전역 기차 여행", "🚆 Day Trips from Daejeon Station")), el("p", "sub", L(`엽서 ${Object.keys(S.cards).length}/4. 출발은 오전 7시~오후 2시, 돌아오면 저녁 8시.`, `Postcards ${Object.keys(S.cards).length}/4. Depart 7 a.m. to 2 p.m., back by 8 p.m.`))];
      if (S.day === day()) { parts.push(el("p", null, L("오늘은 이미 다녀왔어요.", "You already traveled today."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대전역(대전역, 중앙시장)에서 기차를 탈 수 있어요.", "Trains leave from Daejeon Station (station-market)."))); const r = el("div", "row"); r.append(btn(L("🚌 버스, 지하철", "🚌 Bus, subway"), () => { dialog.close(); K.transit?.open?.(); })); parts.push(r); return frame(parts); }
      if (!timeOk()) { parts.push(el("p", null, L("오늘 당일치기 기차는 끝났어요. 내일 아침에 와요.", "No more day-trip trains today. Come back in the morning."))); return frame(parts); }
      const fs = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
      let mate = null;
      if (fs.length) { const box = el("div", "opts"); parts.push(el("p", "sub", L("같이 갈 친구(친구 표는 친구가 내요)", "Bring a friend (they pay their own fare)"))); for (const id of fs.slice(0, 6)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { mate = mate === id ? null : id; box.querySelectorAll(".pick").forEach(x => x.classList.toggle("on", x.dataset.mate === mate)); }); b.className = "pick"; b.dataset.mate = id; box.append(b); } parts.push(box); }
      const box = el("div", "opts");
      for (const [id, C] of Object.entries(CITIES)) { const b = btn(`${C[0]} ${P(C[1])} ${C[2].toLocaleString()}${L("원", " won")}, ${P(C[3])}${S.cards[id] ? " 📮" : ""}`, () => { if (go(id, mate)) scene(); else K.toast?.(L("표값이 모자라요.", "Not enough for the ticket."), true); }); b.dataset.city = id; box.append(b); }
      parts.push(el("p", "sub", L("어디로 갈까요?", "Where to?")), box); frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => S.cur ? { ic: "🚆", color: "#5a7fa8", t: L("기차 여행 중", "On a train trip"), m: P(CITIES[S.cur.city][1]), go: () => open() } : near() && timeOk() && S.day !== day() ? { ic: "🚆", color: "#5a7fa8", t: L("기차 당일치기", "Day trip by train"), m: L("대전역에서 다른 도시로", "From Daejeon Station to another city"), go: () => open() } : null);
    K.train = { open, go, pick, CITIES, get state() { return S; } };
  });
})();
