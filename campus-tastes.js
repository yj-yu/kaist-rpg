/* campus-tastes.js: 🍲 대전의 맛 도장. 대전시가 고른 '대전의 맛 3선'(2026년 4월: 대전빵, 칼국수, 두부두루치기)과 옛 '대전 6미'(2000년: 숯골냉면, 구즉도토리묵,
   대청호민물고기매운탕, 삼계탕, 돌솥밥, 설렁탕) 가운데 여덟 가지를 동네마다 하나씩 맛보고 도장을 찍는다(공개 보도 자료 기준, 가게는 지어낸 곳).
   - 그 동네 260m 안, 11~21시, 하루 한 그릇. 값을 내고 배부름이 찬다. 친구(우정 1단계)를 데려가면 그 친구 입맛(매운 것, 순한 것)에 맞을 때 우정 +3, 아니면 +1.
   - 대전빵은 은행동 달빛제과(campus-bakery.js)에서 빵을 사면 찍힌다. 넷이면 칭호, 여덟이면 '대전의 맛 박사'와 도장 수첩.
   이벤트 taste {dish, place, mate, liked, n}
   API: KRPG.tastes = {open(), eat(dish, mate), here(), DISHES, state}  저장 "kaist.tastes.v1"  끄기 ?tastes=0, 시험 ?tasteany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]tastes=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.tastes.v1", ANY = /[?&]tasteany=1\b/.test(location.search);
  // id: [ic, 이름, 동네, 값, 매운가, 한 줄]
  const DISHES = {
    kalguksu: ["🍜", ["칼국수", "Kalguksu noodles"], "station-market", 8000, false, ["멸치 국물에 바지락이 한가득. 대전은 칼국수의 도시라더니.", "Anchovy broth piled with clams. They say Daejeon is a noodle city."]],
    duruchigi: ["🌶️", ["두부두루치기", "Spicy stir-fried tofu"], "daeheung-eunhaeng-seonhwa", 9000, true, ["빨간 양념에 두부를 건져 먹고 남은 양념에 국수를 비빈다.", "Fish tofu out of the red sauce, then toss noodles in what's left."]],
    bread: ["🥐", ["대전빵", "Daejeon bakery bread"], "daeheung-eunhaeng-seonhwa", 0, false, ["은행동 빵집 봉투를 들고 걷는 사람이 반이다.", "Half the people on the street carry a bakery bag."]],
    naengmyeon: ["🥶", ["숯골냉면", "Sutgol cold noodles"], "doryong-sinseong", 10000, false, ["살얼음 낀 육수가 시원하다. 신성동 숯골 이름이 붙은 냉면.", "Icy broth, named after the old Sutgol village in Sinseong-dong."]],
    dotorimuk: ["🟫", ["구즉도토리묵", "Gujeuk acorn jelly"], "gwanpyeong-jeonmin", 9000, false, ["탱글탱글한 묵을 양념장에 찍어 먹는다. 구즉은 관평 옛 동네 이름.", "Wobbly acorn jelly dipped in sauce. Gujeuk is the old name of this area."]],
    maeuntang: ["🐟", ["민물고기매운탕", "Spicy freshwater fish stew"], "daedeok-songchon", 12000, true, ["대청호 쪽 민물고기로 끓인 매운탕. 수제비를 꼭 넣어 달래야 한다.", "Spicy stew of freshwater fish from the Daecheong Lake side. Ask for hand-torn dough."]],
    samgyetang: ["🐔", ["삼계탕", "Ginseng chicken soup"], "yuseong-center", 15000, false, ["온천 동네에서 땀 빼고 먹는 뜨끈한 한 그릇.", "A hot bowl after a sweat in the spa town."]],
    seolleongtang: ["🥣", ["설렁탕", "Ox bone soup"], "dunsan-tanbang", 11000, false, ["뽀얀 국물에 파를 듬뿍. 깍두기 국물은 취향.", "Milky broth with lots of scallions. Radish kimchi juice optional."]]
  };
  const DK = Object.keys(DISHES);
  let S = { got: {}, day: -1, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, got: o.got || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 13;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const spicy = id => mix("spicy" + id) % 2 === 0;
    const pname = id => K.transit?.nameOf?.(id) || id;
    const near = pid => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === pid), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const here = () => DK.filter(k => DISHES[k][3] > 0 && near(DISHES[k][2]));
    const openNow = () => ANY || (h() >= 11 && h() < 21);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.taste_book) K.bag.ITEMS.taste_book = { ic: "📕", n: ["대전의 맛 도장 수첩", "Daejeon taste stamp book"], price: 0, buff: 10, d: ["여덟 가지 맛 도장이 다 찍힌 수첩. 보면 10분 동안 XP +10%", "A stamp book with all eight tastes. +10% XP for 10 min"] }; };
    setTimeout(reg, 0);
    function stamp(dish, mate, liked) {
      const first = !S.got[dish]; S.got[dish] = S.got[dish] || d() + 1; S.n++;
      const cnt = Object.keys(S.got).length, all = cnt >= DK.length && first;
      save(); if (all) { reg(); K.bag?.add?.("taste_book", 1); }
      K.emit("taste", { dish, place: DISHES[dish][2], mate: mate || null, liked: !!liked, n: cnt, first, all });
      if (first) K.toast?.(`${DISHES[dish][0]} ` + L(`대전의 맛 도장 ${cnt}/${DK.length}: ${DISHES[dish][1][0]}`, `Daejeon taste stamp ${cnt}/${DK.length}: ${DISHES[dish][1][1]}`) + (all ? L(" 다 모았다!", " Complete!") : ""), all);
      return { first, cnt, all };
    }
    function eat(dish, mate) {
      const D = DISHES[dish]; if (!D || D[3] <= 0 || S.day === d() || !near(D[2]) || !openNow()) return null;
      if (!ANY && K.wallet && !K.wallet.spend?.(D[3], P(D[1]))) return { broke: true };
      mate = mate && friends().includes(mate) ? mate : null;
      const liked = !!mate && spicy(mate) === D[4];
      if (mate) K.bonds?.add?.(mate, liked ? 3 : 1, "taste");
      S.day = d(); save();
      K.rpg?.addXP?.(20, L("대전의 맛", "Taste of Daejeon")); K.life?.add?.("hunger", 70); if (mate) K.life?.add?.("social", 10); K.clock?.advance?.(40);
      return { ...stamp(dish, mate, liked), dish, mate, liked };
    }
    // 대전빵: 은행동 빵집에서 빵을 사면
    K.on("bakery", e => { if (e?.bought?.length && !S.got.bread) stamp("bread", e.mate, false); });
    let dialog = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "tastes"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🍲 대전의 맛 도장", "🍲 Daejeon taste stamps")), el("p", "sub", L(`${Object.keys(S.got).length}/${DK.length} 찍음. 동네마다 한 그릇, 하루 한 번.`, `${Object.keys(S.got).length}/${DK.length} stamped. One bowl per neighborhood, once a day.`))];
      if (last) parts.push(last);
      const grid = el("div"); grid.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:4px";
      for (const k of DK) { const D = DISHES[k], c = el("div", "fact", `${S.got[k] ? "✅" : "⬜"} ${D[0]} ${P(D[1])}`); c.append(el("div", "sub", pname(D[2]))); c.style.wordBreak = "keep-all"; grid.append(c); }
      parts.push(grid);
      const hs = here();
      if (hs.length && openNow() && S.day !== d()) {
        const fs = friends();
        if (fs.length) {
          parts.push(el("p", "sub", L("같이 먹을 친구(맵거나 순한 입맛이 있어요)", "Bring a friend (everyone likes spicy or mild)")));
          const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
          for (const id of fs.slice(0, 6)) { const b = btn(`${mate === id ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; fb.append(b); }
          parts.push(fb);
        }
        for (const k of hs) { const D = DISHES[k], sp = mate ? K.friendNote?.known?.(mate)?.spicy : null, tip = sp != null && sp === D[4] ? " 💡" : ""; const b = btn(L(`${D[0]} ${D[1][0]} 먹기 (${D[3].toLocaleString()}원)`, `${D[0]} Eat ${D[1][1]} (${D[3].toLocaleString()} won)`) + tip, () => { const r = eat(k, mate); if (r?.broke) return K.toast?.(L("돈이 모자라요.", "Not enough money.")); if (!r) return; mate = null; const box = el("div"); const p = el("p", "say", P(D[5])); p.id = "taste-done"; box.append(p); if (r.mate) box.append(el("p", null, r.liked ? L(`${nm(r.mate)}: "딱 내 입맛이야!"`, `${nm(r.mate)}: "Exactly my taste!"`) : L(`${nm(r.mate)}: "음, 나쁘지 않네."`, `${nm(r.mate)}: "Hm, not bad."`))); open(box); }); b.dataset.dish = k; b.style.marginTop = "6px"; parts.push(b); }
      } else if (S.day === d()) parts.push(el("p", null, L("오늘은 한 그릇 먹었어요. 배불러요.", "You've had a bowl today. You're full.")));
      else parts.push(el("p", null, L("도장 찍을 동네에 가서 11~21시에 열어요. 대전빵은 은행동 빵집에서.", "Go to one of these neighborhoods, 11:00-21:00. For Daejeon bread, buy at the Eunhaeng-dong bakery.")));
      frame(parts);
    }
    K.tastes = { open, eat, here, DISHES, get state() { return S; } };
  });
})();
