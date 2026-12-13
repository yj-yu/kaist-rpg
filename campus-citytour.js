/* campus-citytour.js: 🚌 주말 대전 시티투어. 토, 일 9~11시 사이 대전역(station-market) 300m 안에서 탄다. 한 번 5000원, 주말 하루 한 번.
   - 여섯 곳 가운데 고르며 내린다. 하루 시간은 360분, 곳마다 머무는 시간이 있고 옮겨 갈 때마다 30분. 시간이 모자라는 곳은 못 고른다.
   - 내린 곳마다 해설사가 물음 하나(셋 중 하나). 맞히면 XP. 곳마다 도장, 여섯 다 모으면 칭호.
   - 친구(우정 1단계 이상)와 타면 버스 안에서 이어폰 한쪽 나눠 끼고 우정 +1(why "citytour", 하루 한 번).
   이벤트 cityTour {stops, right, mate, stamps, n}
   API: KRPG.cityTour = {open(), board(mate), stop(id), answer(i), end(), STOPS, state}  저장 "kaist.citytour.v1"  끄기 ?citytour=0, 시험 ?citytourany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]citytour=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.citytour.v1", ANY = /[?&]citytourany=1\b/.test(location.search), PLACE = "station-market", FEE = 5000, BUDGET = 360, HOP = 30;
  // id, 아이콘, 이름, 머무는 분, 해설사 물음, 보기 셋, 답 번호, 한 줄
  const STOPS = [
    ["hanbit", "🗼", ["엑스포과학공원 한빛탑", "Hanbit Tower, Expo Science Park"], 60, ["한빛탑 높이는 1993년 대전 엑스포를 기념해 정했어요. 몇 미터일까요?", "Hanbit Tower's height commemorates the 1993 Daejeon Expo. How tall is it?"], [["63m", "63 m"], ["93m", "93 m"], ["193m", "193 m"]], 1, ["전망대에서 갑천이 은빛 띠처럼 보인다.", "From the deck, the Gapcheon looks like a silver ribbon."]],
    ["arboretum", "🌳", ["한밭수목원", "Hanbat Arboretum"], 60, ["한밭수목원은 무엇을 사이에 두고 동원과 서원으로 나뉠까요?", "Hanbat Arboretum is split into East and West gardens by what?"], [["엑스포 시민광장", "Expo Citizens' Plaza"], ["대전역", "Daejeon Station"], ["계룡산", "Gyeryongsan"]], 0, ["도심 한가운데 숲이 이렇게 넓다니.", "A forest this big, right in the middle of the city."]],
    ["jangtae", "🌲", ["장태산 자연휴양림", "Jangtaesan Recreational Forest"], 90, ["장태산 숲길을 하늘 높이 채우는 키 큰 나무는?", "Which tall trees fill the sky over Jangtaesan's trails?"], [["메타세쿼이아", "Metasequoia"], ["소나무", "Pine"], ["은행나무", "Ginkgo"]], 0, ["출렁다리 위에서 나무 꼭대기와 눈높이가 맞는다.", "On the swaying bridge you're eye level with the treetops."]],
    ["daecheong", "🌊", ["대청호", "Daecheong Lake"], 90, ["대청호는 무엇을 막아 생긴 호수일까요?", "Daecheong Lake formed when what was dammed?"], [["갑천", "Gapcheon"], ["금강", "Geumgang River"], ["유등천", "Yudeungcheon"]], 1, ["물가 길을 걷다 보니 도시가 아주 멀게 느껴진다.", "Walking the shore path, the city feels far away."]],
    ["gyejok", "🦶", ["계족산 황톳길", "Gyejoksan red clay trail"], 90, ["계족산 황톳길은 어떻게 걷는 게 제맛일까요?", "What's the proper way to walk the Gyejoksan clay trail?"], [["등산화 신고", "In hiking boots"], ["맨발로", "Barefoot"], ["자전거로", "By bike"]], 1, ["발바닥이 시원하고 말랑하다. 다 걷고 발 씻는 곳에 줄이 길다.", "Cool, soft clay underfoot. There's a line at the foot-wash station."]],
    ["science", "🔭", ["국립중앙과학관", "National Science Museum"], 60, ["국립중앙과학관이 있는 대덕연구단지는 무엇으로 유명할까요?", "The Daedeok research complex around the museum is famous for what?"], [["연구소가 모여 있는 곳", "Clustered research institutes"], ["온천", "Hot springs"], ["항구", "A port"]], 0, ["자기부상열차 모형 앞에서 아이들이 줄을 섰다.", "Kids are lined up at the maglev train model."]]
  ];
  let S = { day: -1, n: 0, stamps: {}, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:3px"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const wd = () => K.clock?.calendar?.weekday ?? (d() % 7);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("대전역", "Daejeon Station");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const openNow = () => ANY || ((wd() === 0 || wd() === 6) && h() >= 9 && h() < 11);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const left = c => BUDGET - c.used;
    const canStop = (c, s) => !c.q && !c.went.includes(s[0]) && left(c) >= s[3] + HOP;
    function board(mate) {
      if (S.day === d() || S.cur || !near() || !openNow()) return null;
      if (mate && !friends().includes(mate)) mate = null;
      if (K.wallet && !K.wallet.spend(FEE, L("대전 시티투어", "Daejeon City Tour"))) return null;
      S.day = d(); S.cur = { mate: mate || null, used: 0, went: [], right: 0, q: null };
      if (mate) K.bonds?.add?.(mate, 1, "citytour");
      save(); return S.cur;
    }
    function stop(id) {
      const c = S.cur, s = STOPS.find(x => x[0] === id); if (!c || !s || !canStop(c, s)) return null;
      c.used += s[3] + HOP; c.went.push(id); c.q = id;
      const fresh = !S.stamps[id]; S.stamps[id] = 1; save();
      K.clock?.advance?.(s[3] + HOP);
      return { fresh, left: left(c) };
    }
    function answer(i) {
      const c = S.cur; if (!c || !c.q) return null;
      const s = STOPS.find(x => x[0] === c.q), ok = i === s[6];
      if (ok) { c.right++; K.rpg?.addXP?.(15, L("시티투어 해설 퀴즈", "City tour quiz")); }
      c.q = null; save();
      return { ok, right: s[5][s[6]] };
    }
    function end() {
      const c = S.cur; if (!c || c.q) return null;
      S.cur = null; S.n++; save();
      K.clock?.advance?.(HOP);
      K.rpg?.addXP?.(20 + c.went.length * 10, L("대전 시티투어", "Daejeon City Tour"));
      K.life?.add?.("fun", 10 + c.went.length * 6); K.life?.add?.("energy", -20);
      const stamps = Object.keys(S.stamps).length;
      K.emit("cityTour", { stops: c.went.length, right: c.right, mate: c.mate, stamps, n: S.n });
      return { stops: c.went.length, right: c.right, stamps };
    }

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "citytour"; document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.replaceChildren(el("h2", null, L("🚌 주말 대전 시티투어", "🚌 Weekend Daejeon City Tour")), ...parts, row);
      if (!dialog.open) dialog.showModal();
    }
    const stampLine = () => el("p", "sub", L("도장: ", "Stamps: ") + STOPS.map(s => (S.stamps[s[0]] ? s[1] : "▫️")).join(" ") + ` (${Object.keys(S.stamps).length}/${STOPS.length})`);
    function open(msg) {
      const c = S.cur, parts = [];
      if (msg) { const m = el("p", "say", msg); m.id = "citytour-say"; parts.push(m); }
      if (c && c.q) {
        const s = STOPS.find(x => x[0] === c.q);
        parts.push(el("p", null, `${s[1]} ${P(s[2])}. ${P(s[7])}`));
        parts.push(el("p", null, L("해설사: ", "Guide: ") + P(s[4])));
        const order = [0, 1, 2].sort((a, b) => mix(`${d()}:${s[0]}:${a}`) - mix(`${d()}:${s[0]}:${b}`));
        order.forEach(i => { const b = btn(P(s[5][i]), () => { const r = answer(i); open(r.ok ? L("딩동댕! 해설사가 엄지를 든다.", "Correct! The guide gives a thumbs up.") : L(`아쉽다. 답은 ${P(r.right)}.`, `Not quite. The answer: ${P(r.right)}.`)); }); b.dataset.ans = i; parts.push(b); });
      } else if (c) {
        parts.push(el("p", null, L(`남은 시간 ${left(c)}분. 다음은 어디서 내릴까? (옮겨 갈 때마다 30분)`, `${left(c)} min left. Where next? (30 min per hop)`) + (c.mate ? L(` 옆자리 ${nm(c.mate)}, 이어폰 한쪽을 나눠 꼈다.`, ` ${nm(c.mate)} shares one earbud with you.`) : "")));
        STOPS.forEach(s => { const b = btn(`${s[1]} ${P(s[2])} (${s[3]}${L("분", " min")})`, () => { if (stop(s[0])) open(); }); b.dataset.stop = s[0]; b.disabled = !canStop(c, s); parts.push(b); });
        const e = btn(L("🚉 대전역으로 돌아가기", "🚉 Head back to Daejeon Station"), () => { const r = end(); open(L(`오늘 ${r.stops}곳, 해설 퀴즈 ${r.right}개 맞힘. 버스에서 내리니 다리가 뻐근하다.`, `${r.stops} stops today, ${r.right} quiz answers right. Your legs ache as you step off.`)); });
        e.id = "citytour-end"; parts.push(e);
      } else {
        if (!near()) parts.push(el("p", null, L(`${pname()} 앞에서 출발해요. 토, 일 9~11시.`, `Departs from ${pname()}. Sat and Sun, 09:00-11:00.`)));
        else if (!openNow()) parts.push(el("p", null, L("시티투어 버스는 주말 오전 9~11시에 출발해요.", "The tour bus departs weekend mornings, 09:00-11:00.")));
        else if (S.day === d()) parts.push(el("p", null, L("오늘 시티투어는 다녀왔어요.", "You've done today's tour.")));
        else {
          parts.push(el("p", null, L(`2층 버스가 대전역 앞에 서 있다. 한 번 ${FEE}원, 내리고 싶은 곳에서 내리면 된다.`, `A double-decker waits outside the station. ₩${FEE}, hop off wherever you like.`)));
          const g = btn(L("🎫 혼자 타기", "🎫 Ride alone"), () => { if (board(null)) open(); }); g.dataset.mate = ""; parts.push(g);
          friends().forEach(id => { const b = btn(L(`🎫 같이 타기: ${nm(id)}`, `🎫 Ride with ${nm(id)}`), () => { if (board(id)) open(); }); b.dataset.mate = id; parts.push(b); });
        }
      }
      parts.push(stampLine());
      frame(parts);
    }
    K.cityTour = { open, board, stop, answer, end, STOPS, get state() { return S; } };
  });
})();
