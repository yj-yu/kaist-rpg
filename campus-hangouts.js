/* campus-hangouts.js: 📅 약속 잡기. 단짝(🤝 인맥 2단계) 이상인 특수 인물과 대전 동네에서 만날 약속을 잡는다.
   - 특수 인물 창의 선물 줄 아래에 📅 줄. 그 인물이 좋아하는 선물 종류로 고른 동네 셋 가운데 하나를 고른다.
   - 약속 시각: 게임 시간 30분 뒤부터 90분 동안(게임 1분 = 실제 10초). 그 사이에 그 동네(정류장 90m 안)에 가면 만남 장면, 우정 +15, XP 60.
     시간을 넘기면 바람맞힌 셈이라 우정 -5. 한 번에 약속 하나, 한 사람과 게임 하루 한 번.
   저장 localStorage "kaist.hangouts.v1" {cur:{id, to, from, until}|null, last:{}, met}
   이벤트 "hangout" {id, to}.  API: KRPG.hangouts = {plan(id, to), cur(), options(id), state}  끄기: ?hangouts=0 */
(function () {
  "use strict";
  if (/[?&]hangouts=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b);
  const KEY = "kaist.hangouts.v1";
  let S = { cur: null, last: {}, met: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, last: s.last || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const BY_LIKE = { coffee: ["dunsan-tanbang", "daeheung-eunhaeng-seonhwa"], snack: ["station-market", "yongjeon-gayang"], meal: ["station-market", "noeun"], book: ["daeheung-eunhaeng-seonhwa", "junggu-south"], flower: ["doan-gwanjeo", "doryong-sinseong"], gadget: ["gwanpyeong-jeonmin", "dunsan-tanbang"] };
  const DO = {
    "yuseong-center": ["족욕장에 나란히 발을 담갔다.", "You soak your feet side by side at the foot bath."], noeun: ["시장 골목에서 떡볶이를 나눠 먹었다.", "You share tteokbokki in the market alley."],
    "doryong-sinseong": ["한빛탑 아래 벤치에서 한참 이야기했다.", "You talk for ages on a bench below Hanbit Tower."], "gwanpyeong-jeonmin": ["테크노밸리 카페에서 서로의 꿈을 털어놓았다.", "In a tech valley café you share your dreams."],
    "dunsan-tanbang": ["수목원 길을 천천히 걸었다.", "You stroll slowly through the arboretum."], "wolpyeong-galma": ["갑천 변을 따라 걸으며 별 얘기를 했다.", "You walk along Gapcheon talking about nothing in particular."],
    "doan-gwanjeo": ["호수공원 오리에게 이름을 붙여 줬다.", "You name the ducks at the lake park."], "daeheung-eunhaeng-seonhwa": ["빵 봉투를 들고 옛 골목을 구경했다.", "Bread bags in hand, you explore the old alleys."],
    "station-market": ["역 앞 칼국수집에서 국물까지 비웠다.", "You finish every drop of kalguksu near the station."], "yongjeon-gayang": ["터미널 앞에서 다음 여행 계획을 세웠다.", "By the terminal you plan your next trip together."],
    "daedeok-songchon": ["동춘당 마루에 앉아 바람을 쐤다.", "You sit on the old wooden floor of Dongchundang in the breeze."], "junggu-south": ["보문산 산책로를 함께 올랐다.", "You hike up the Bomunsan trail together."]
  };
  K.onBuilt(function () {
    const mins = () => K.clock?.minutes ?? Date.now() / 10000;
    const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
    const place = id => (K.transit?.places?.() || []).find(p => p.id === id);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = p => p ? L(p.label, p.en) : "";
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
    const can = id => (K.bonds?.level?.(id) || 0) >= 2;
    function options(id) {
      K.transit?.load?.();
      const lk = (K.bonds?.likes?.(id)) || [];
      const ids = [...new Set([...lk.flatMap(k => BY_LIKE[k] || []), "yuseong-center", "doryong-sinseong", "wolpyeong-galma"])].slice(0, 3);
      return ids.map(place).filter(Boolean);
    }
    function plan(id, to) {
      if (S.cur || !can(id) || S.last[id] === day()) return false;
      const p = place(to); if (!p) return false;
      S.cur = { id, to, from: mins() + 30, until: mins() + 120 }; S.last[id] = day(); save();
      K.toast?.("📅 " + L(`${nm(id)}: "좋아, 30분 뒤 ${pname(p)}에서 봐!"`, `${nm(id)}: "Great, see you at ${p.en} in 30 minutes!"`), true);
      K.refreshGoals?.(); return true;
    }
    function check(arrivedId, quiet) {
      const c = S.cur; if (!c) return;
      const now = mins();
      if (now > c.until) {
        S.cur = null; save(); K.bonds?.add?.(c.id, -5, "stood-up");
        K.toast?.("📅 " + L(`${jo(nm(c.id), "을", "를")} 바람맞혔어요... 우정 -5`, `You stood up ${nm(c.id)}... friendship -5`), true); K.refreshGoals?.(); return;
      }
      if (arrivedId !== c.to) return;
      if (now < c.from) { if (!quiet) K.toast?.("📅 " + L(`조금 일찍 왔어요. ${Math.ceil(c.from - now)}분만 기다려요.`, `A bit early. Wait ${Math.ceil(c.from - now)} more minutes.`)); return; }
      S.cur = null; S.met++; save();
      const d = DO[c.to] || ["즐거운 시간을 보냈다.", "You have a great time."];
      K.bonds?.add?.(c.id, 15, "hangout"); K.rpg?.addXP?.(60, L("약속", "Hangout"));
      K.emit("hangout", { id: c.id, to: c.to });
      K.toast?.(`${K.specials?.info?.(c.id)?.emoji || "📅"} ` + L(`${jo(nm(c.id), "과", "와")} ${d[0]} 우정 +15, +60 XP`, `With ${nm(c.id)}: ${d[1]} Friendship +15, +60 XP`), true);
      K.refreshGoals?.();
    }
    K.on("busRide", e => check(e?.to));
    let acc = 0, inside = null;
    K.onFrame(dt => {
      if (!S.cur || (acc += dt) < 1.5) return; acc = 0;
      const p = place(S.cur.to), q = K.player?.pos; if (!p || !q) return check(null);
      const inn = Math.hypot(p.x - q.x, p.z - q.z) < 90;
      check(inn ? S.cur.to : null, inside === true);
      inside = inn;
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null; const p = place(c.to); const now = mins();
      const m = now < c.from ? L(`${Math.ceil(c.from - now)}분 뒤부터`, `Starts in ${Math.ceil(c.from - now)} min`) : L(`${Math.ceil(c.until - now)}분 안에`, `Within ${Math.ceil(c.until - now)} min`);
      return { ic: "📅", color: "#d46a8c", t: L(`${jo(nm(c.id), "과", "와")} 약속: ${pname(p)}`, `Hangout with ${nm(c.id)}: ${p?.en || ""}`), m: m + L(" (게임 시간, 🚌로 가요)", " (game time, take 🚌)"), ...(p ? { x: p.x, z: p.z, place: pname(p) } : {}) };
    });
    // 특수 인물 창에 약속 줄
    K.on("specialTalk", e => setTimeout(() => row(e?.id), 50));
    function row(id) {
      const dlg = document.getElementById("specials"); if (!dlg?.open || !id) return;
      dlg.querySelector("#hangout-row")?.remove();
      const box = document.createElement("div"); box.id = "hangout-row"; box.className = "fact";
      const t = document.createElement("div");
      if (!can(id)) { t.textContent = L("📅 단짝이 되면 시내에서 만날 약속을 잡을 수 있어요.", "📅 Become close friends to make plans in the city."); box.append(t); }
      else if (S.cur) { t.textContent = S.cur.id === id ? L("📅 약속이 잡혀 있어요. 목표판을 봐요.", "📅 You have plans. Check the goal board.") : L("📅 다른 약속이 있어요.", "📅 You already have other plans."); box.append(t); }
      else if (S.last[id] === day()) { t.textContent = L("📅 오늘은 이미 만났어요.", "📅 You already met today."); box.append(t); }
      else {
        t.textContent = L("📅 같이 놀러 갈까?", "📅 Want to hang out?"); box.append(t);
        for (const p of options(id)) { const b = document.createElement("button"); b.type = "button"; b.style.margin = "4px 4px 0 0"; b.dataset.hang = p.id; b.textContent = pname(p); b.onclick = () => { if (plan(id, p.id)) row(id); }; box.append(b); }
      }
      const g = dlg.querySelector("#bond-gift"), r = dlg.querySelector(".row");
      if (g) g.after(box); else if (r) r.before(box); else dlg.append(box);
    }
    K.hangouts = { plan, cur: () => S.cur, options, check, get state() { return S; } };
  });
})();
