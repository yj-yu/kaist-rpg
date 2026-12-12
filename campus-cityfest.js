/* campus-cityfest.js: 🎪 동네 주말 축제. 게임 한 주마다 대전 동네 하나가 주말(게임 토, 일) 11~20시에 작은 축제를 연다(지어낸 행사).
   - 그 동네 하차 지점 90m 안에서 E로 축제 즐기기: 세 가지 체험 중 하나 고르기, XP 60, 동네 도장. 축제마다 한 번.
   - 열두 동네가 차례로 돌아간다. 📅 일정과 목표판(주말이면)에 뜬다. 동네 좌표는 시내에 나갔을 때 받은 자료(K.transit.places)만 쓴다.
   저장 localStorage "kaist.cityfest.v1" {got:{weekKey:1}, stamps:{placeId:1}}
   이벤트 cityFest {id, pick}  API KRPG.cityFest = {now(k), active(), join(pick), state, FESTS}  끄기 ?cityfest=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]cityfest=0/.test(location.search)) return;
  const L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.cityfest.v1";
  let S = { got: {}, stamps: {} };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
  // [동네 id, 아이콘, 이름, 체험 셋]
  const FESTS = [
    ["yuseong-center", "♨️", ["온천 거리 발 담그기 축제", "Hot Spring Street Foot-Soak Fest"], [["족욕 릴레이", "Foot-soak relay"], ["온천 계란 굴리기", "Hot-spring egg roll"], ["수증기 사진 찍기", "Steam photo booth"]]],
    ["noeun", "🥬", ["노은 장터 한마당", "Noeun Market Fair"], [["채소 무게 맞히기", "Guess the veggie weight"], ["덤 받기 흥정 대회", "Haggling contest"], ["시장 노래자랑 구경", "Market sing-along"]]],
    ["doryong-sinseong", "🔬", ["연구단지 열린 실험실", "Research Park Open Lab"], [["액체 질소 아이스크림", "Liquid-nitrogen ice cream"], ["로봇 팔 조종", "Drive a robot arm"], ["별 보는 망원경 줄", "Telescope line"]]],
    ["gwanpyeong-jeonmin", "⚙️", ["공단 기계 장터", "Industrial Park Machine Fair"], [["나사 빨리 조이기", "Speed screw-tightening"], ["드론 띄우기", "Fly a drone"], ["공장 식당 시식", "Factory canteen tasting"]]],
    ["dunsan-tanbang", "✏️", ["둔산 문구 벼룩시장", "Dunsan Stationery Flea Market"], [["형광펜 그림 대회", "Highlighter drawing contest"], ["옛날 공책 고르기", "Pick a vintage notebook"], ["손편지 쓰기", "Write a letter by hand"]]],
    ["wolpyeong-galma", "🍜", ["갈마 칼국수 골목 잔치", "Galma Noodle Alley Feast"], [["반죽 밀기 체험", "Roll some dough"], ["국물 맛 맞히기", "Name that broth"], ["면 길게 뽑기", "Longest noodle pull"]]],
    ["doan-gwanjeo", "🌙", ["도안 호수 밤 산책", "Doan Lake Night Walk"], [["등불 들고 한 바퀴", "Lantern lap"], ["호수 소원 쪽지", "Lake wish note"], ["버스킹 듣기", "Listen to buskers"]]],
    ["daeheung-eunhaeng-seonhwa", "📚", ["원도심 책 골목 축제", "Old Town Book Alley Fest"], [["헌책 보물찾기", "Used-book treasure hunt"], ["낭독회 듣기", "Reading session"], ["책갈피 만들기", "Make a bookmark"]]],
    ["station-market", "🍡", ["중앙시장 떡 잔치", "Central Market Rice Cake Party"], [["떡메치기", "Pound rice cakes"], ["떡 이름 맞히기", "Name that rice cake"], ["기차역 엽서 보내기", "Mail a station postcard"]]],
    ["yongjeon-gayang", "🎫", ["터미널 여행 장터", "Terminal Travel Fair"], [["옛 버스표 모으기", "Collect old bus tickets"], ["여행 짐 싸기 대회", "Speed packing contest"], ["지역 특산물 시식", "Local specialty tasting"]]],
    ["daedeok-songchon", "🏯", ["동춘당 옛이야기 마당", "Dongchundang Storytelling Yard"], [["전통 놀이 투호", "Pitch-pot game"], ["옛이야기 듣기", "Old tales"], ["붓글씨 이름 쓰기", "Brush your name"]]],
    ["junggu-south", "⛰️", ["보문산 숲길 걷기 대회", "Bomunsan Forest Walk"], [["숲 해설 듣기", "Forest guide talk"], ["도토리 줍기", "Acorn gathering"], ["전망대 사진", "Summit photo"]]]
  ];
  const LINES = [["사람들이 웃고, 냄새가 좋고, 시간이 빨리 갔다.", "People laughing, good smells, and time flew."], ["동네 사람들이 '학생 또 와!' 하고 손을 흔든다.", "Locals wave: 'Come again, student!'"], ["작은 기념 도장을 손등에 받았다.", "You got a little festival stamp on your hand."]];

  K.onBuilt(() => {
    const day = () => K.clock?.day ?? 0, wk = () => Math.floor(day() / 7);
    const fest = (w = wk()) => FESTS[((w % FESTS.length) + FESTS.length) % FESTS.length];
    const isOn = c => c && (c.weekday === 0 || c.weekday === 6);
    // 지금(또는 k일 뒤) 축제가 열리는가
    function now(k = 0) {
      const c = K.clock?.calendar; if (!c) return null;
      const d = new Date(c.year, c.month - 1, c.date + k), cal = { weekday: d.getDay() };
      return isOn(cal) ? fest(Math.floor((day() + k) / 7)) : null;
    }
    const open = () => { const f = now(), h = K.clock?.hour; return f && h >= 11 && h < 20 ? f : null; };
    const place = id => (K.transit?.places?.() || []).find(p => p.id === id);
    const placeName = id => { const p = place(id); return p ? L(p.label, p.en) : K.transit?.nameOf?.(id) || id; };
    const key = () => wk() + ":" + fest()[0];
    let near = null, acc = 0;
    K.onFrame(() => {
      const t = performance.now(); if (t - acc < 700) return; acc = t;
      near = null; const f = open(), p = K.player?.pos; if (!f || !p || !K.daejeon?.active?.size) return;
      const q = place(f[0]); if (q && Math.hypot(q.x - p.x, q.z - p.z) < 90) near = f;
    });
    function join(pick = 0) {
      const f = open(); if (!f || S.got[key()]) return false;
      S.got[key()] = 1; const first = !S.stamps[f[0]]; S.stamps[f[0]] = 1; save();
      K.rpg?.addXP?.(first ? 80 : 60, L("동네 축제", "Neighborhood festival"));
      K.emit("cityFest", { id: f[0], pick });
      show(f, pick, first); K.refreshGoals?.(); return true;
    }
    let dlg = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const css = document.createElement("style");
    css.textContent = "#cityfest{width:min(440px,94vw);border:0;border-radius:16px;padding:16px;background:#fff7ea;color:#3d2a10}#cityfest h3{margin:0 0 8px}" +
      "#cityfest .say{background:#ffe8c4;border-radius:10px;padding:10px 12px;margin:6px 0;line-height:1.5}#cityfest .sub{font-size:13px;color:#8a6a3a}" +
      "#cityfest button{display:block;width:100%;text-align:left;font:inherit;color:#3d2a10!important;padding:8px 10px;border-radius:10px;border:1px solid #e0b87a;background:#fff;cursor:pointer;margin:5px 0}";
    document.head.append(css);
    function frame(parts) {
      if (!dlg) { dlg = el("dialog"); dlg.id = "cityfest"; document.body.append(dlg); }
      dlg.textContent = ""; dlg.append(...parts);
      const c = el("button", null, L("닫기", "Close")); c.onclick = () => dlg.close(); dlg.append(c);
      if (!dlg.open) dlg.showModal(); K.player?.clearInput?.();
    }
    function choose() {
      const f = open(); if (!f) return false;
      if (S.got[key()]) { frame([el("h3", null, `${f[1]} ${P(f[2])}`), el("div", "sub", L("이번 축제는 벌써 즐겼어요. 다음 주엔 다른 동네!", "You've enjoyed this one. Next week, another neighborhood!"))]); return true; }
      const box = el("div"); f[3].forEach((o, i) => { const b = el("button", null, P(o)); b.dataset.fest = i; b.onclick = () => join(i); box.append(b); });
      frame([el("h3", null, `${f[1]} ${P(f[2])}`), el("div", "sub", L("무엇부터 해 볼까?", "What first?")), box]); return true;
    }
    function show(f, pick, first) {
      frame([el("h3", null, `${f[1]} ${P(f[2])}`), el("div", "say", P(f[3][pick]) + ". " + P(LINES[(day() + pick) % LINES.length])), el("div", "sub", (first ? L("새 동네 축제 도장! ", "New festival stamp! ") : "") + `+${first ? 80 : 60} XP, ` + L(`축제 도장 ${Object.keys(S.stamps).length}/12`, `stamps ${Object.keys(S.stamps).length}/12`))]);
    }
    (K.interactors = K.interactors || []).push({ priority: 1.5, prompt: () => near && !document.querySelector("dialog[open]") ? `${near[1]} ` + L(`E ${P(near[2])}`, `E ${P(near[2])}`) : null, interact: () => near ? choose() : false });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const f = now(); if (!f || S.got[key()]) return null;
      const q = place(f[0]);
      return { ic: f[1], color: "#e8a33d", t: L(`주말 축제: ${P(f[2])}`, `Weekend fest: ${P(f[2])}`), m: L(`🚌 ${placeName(f[0])}, 11~20시`, `🚌 ${placeName(f[0])}, 11:00-20:00`), ...(q ? { x: q.x, z: q.z, place: placeName(f[0]) } : {}) };
    });
    K.cityFest = { now, active: open, join, choose, near: () => near, FESTS, get state() { return S; } };
  });
})();
