/* campus-arboretum.js: 🌷 한밭수목원 꽃 사진 도감. 둔산 탄방 동네(400m)에서 9~18시, 하루 두 장까지.
   - 철마다 피는 식물 열둘(매화, 산수유, 벚꽃, 튤립, 장미, 수국, 연꽃, 해바라기, 코스모스, 단풍, 국화, 온실 동백). 그달에 피는 것만 찍을 수 있다.
   - 찍기: 설명을 보고 구도(가까이 접사, 멀리 풍경, 아래에서 올려다보기)를 고른다. 맞으면 별 둘, 아침(9~11시)이나 저녁(16~18시) 빛이면 별 하나 더.
   - 별 둘 이상이면 도감에 올라가고 사진이 가방에 들어간다(선물 가능, 직접 찍은 물건). 친구를 사진에 넣으면 우정 +2.
   - 열둘을 다 모으면 수목원 도감 완성.
   이벤트 arboretum {plant, stars, mate, first, n, all}
   API: KRPG.arboretum = {open(), blooming(), shoot(plant, comp, mate), PLANTS, state}  저장 "kaist.arboretum.v1"  끄기 ?arboretum=0, 시험 ?arboany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]arboretum=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.arboretum.v1", ANY = /[?&]arboany=1\b/.test(location.search), PLACE = "dunsan-tanbang", PER_DAY = 2;
  const COMP = { close: ["🔍", ["가까이 접사", "Close-up macro"]], wide: ["🏞️", ["멀리 풍경", "Wide landscape"]], up: ["⬆️", ["아래에서 올려다보기", "Looking up from below"]] };
  // id: [아이콘, 이름, 피는 달, 맞는 구도, 설명]
  const PLANTS = {
    plum: ["🌸", ["매화", "Plum blossom"], [2, 3], "up", ["높은 가지 끝에 하얀 꽃이 하늘을 배경으로 피었다.", "White blossoms at the tips of high branches against the sky."]],
    cornel: ["💛", ["산수유", "Cornelian cherry"], [3], "close", ["좁쌀만 한 노란 꽃이 다닥다닥 모여 있다.", "Tiny yellow flowers packed together like grains."]],
    cherry: ["🌸", ["벚꽃", "Cherry blossom"], [4], "wide", ["산책길 따라 끝없이 분홍 터널이 이어진다.", "A pink tunnel stretching endlessly along the path."]],
    tulip: ["🌷", ["튤립", "Tulip"], [4, 5], "wide", ["색색 튤립이 줄지어 언덕을 덮었다.", "Rows of colorful tulips blanket the slope."]],
    rose: ["🌹", ["장미", "Rose"], [5, 6], "close", ["꽃잎 겹겹이 이슬이 맺혔다.", "Dew beads on layer after layer of petals."]],
    hydrangea: ["💠", ["수국", "Hydrangea"], [6, 7], "close", ["작은 꽃잎 하나하나 색이 조금씩 다르다.", "Each tiny petal is a slightly different shade."]],
    lotus: ["🪷", ["연꽃", "Lotus"], [7, 8], "wide", ["연못 가득 넓은 잎 사이로 꽃대가 솟았다.", "Stems rise between broad leaves filling the pond."]],
    sunflower: ["🌻", ["해바라기", "Sunflower"], [8], "up", ["키가 사람보다 큰 꽃이 해를 보고 서 있다.", "Flowers taller than you, facing the sun."]],
    cosmos: ["🌼", ["코스모스", "Cosmos"], [9, 10], "wide", ["바람 따라 들판 전체가 흔들린다.", "The whole field sways with the wind."]],
    maple: ["🍁", ["단풍", "Autumn maple"], [10, 11], "up", ["머리 위 가지마다 붉은 잎이 햇빛을 통과시킨다.", "Red leaves overhead let the sunlight through."]],
    mum: ["🏵️", ["국화", "Chrysanthemum"], [10, 11], "close", ["작은 꽃잎이 소용돌이처럼 말려 있다.", "Small petals curled like a whirlpool."]],
    camellia: ["🌺", ["온실 동백", "Greenhouse camellia"], [12, 1, 2], "close", ["온실 안, 반들반들한 잎 사이에 붉은 꽃 한 송이.", "In the greenhouse, one red bloom among glossy leaves."]]
  };
  const PK = Object.keys(PLANTS);
  let S = { day: -1, today: 0, got: {}, n: 0, best: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, got: o.got || {}, best: o.best || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 10;
    const month = () => K.clock?.calendar?.month ?? 4;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 400); };
    const openNow = () => ANY || (h() >= 9 && h() < 18);
    const goodLight = () => { const x = h(); return (x >= 9 && x < 11) || (x >= 16 && x < 18); };
    const blooming = () => ANY ? PK : PK.filter(k => PLANTS[k][2].includes(month()));
    const left = () => S.day === d() ? PER_DAY - S.today : PER_DAY;
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.walkphoto_arbo) K.bag.ITEMS.walkphoto_arbo = { ic: "🖼️", n: ["수목원 꽃 사진", "Arboretum flower photo"], price: 0, buff: 10, d: ["한밭수목원에서 직접 찍은 꽃 사진. 보면 10분 동안 XP +10%. 친구에게 주면 좋아한다.", "A flower photo you took at Hanbat Arboretum. +10% XP for 10 min. Friends love it."] }; };
    setTimeout(reg, 0);
    function shoot(plant, comp, mate) {
      const Pl = PLANTS[plant];
      if (!Pl || !COMP[comp] || left() <= 0 || !near() || !openNow() || !blooming().includes(plant)) return null;
      if (mate && !friends().includes(mate)) mate = null;
      if (S.day !== d()) { S.day = d(); S.today = 0; }
      S.today++;
      const stars = (comp === Pl[3] ? 2 : 0) + (goodLight() ? 1 : 0);
      const first = stars >= 2 && !S.got[plant];
      if (stars >= 2) { S.got[plant] = S.got[plant] || d() + 1; reg(); K.bag?.add?.("walkphoto_arbo", 1); }
      S.best[plant] = Math.max(S.best[plant] || 0, stars); S.n++;
      const cnt = Object.keys(S.got).length, all = first && cnt >= PK.length;
      save();
      K.clock?.advance?.(20);
      K.rpg?.addXP?.(stars >= 2 ? 25 + stars * 5 : 10, L("수목원 사진", "Arboretum photo"));
      K.life?.add?.("fun", 10);
      if (mate) { K.bonds?.add?.(mate, 2, "arboretum"); K.life?.add?.("social", 8); }
      if (all) K.toast?.(L("🌷 수목원 도감 열두 칸을 다 채웠어요! 사계절을 다 찍었어요.", "🌷 All twelve arboretum entries! You've photographed every season."), true);
      const ev = { plant, stars, mate: mate || null, first, n: cnt, all };
      K.emit("arboretum", ev);
      return ev;
    }
    let dialog = null, sel = { plant: null, mate: null };
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "arboretum"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🌷 한밭수목원 꽃 사진 도감", "🌷 Hanbat Arboretum flower log"))];
      if (last) parts.push(last);
      const grid = el("div"); grid.style.cssText = "display:grid;grid-template-columns:repeat(4,1fr);gap:3px;font-size:13px";
      for (const k of PK) { const c = el("div", "fact", `${S.got[k] ? PLANTS[k][0] : "⬜"} ${S.got[k] ? P(PLANTS[k][1]) : "?"}`); c.style.padding = "4px"; grid.append(c); }
      parts.push(el("p", "sub", L(`도감 ${Object.keys(S.got).length}/${PK.length}`, `Log ${Object.keys(S.got).length}/${PK.length}`)), grid);
      if (!near()) parts.push(el("p", null, L(`${pname()} 쪽 한밭수목원에서 열어요. 9~18시.`, `Open this at Hanbat Arboretum near ${pname()}. 9:00-18:00.`)));
      else if (!openNow()) parts.push(el("p", null, L("수목원은 9~18시에 열어요.", "The arboretum is open 9:00-18:00.")));
      else if (left() <= 0) parts.push(el("p", null, L("오늘은 두 장 다 찍었어요. 메모리 카드를 정리하는 중.", "You've taken both shots today. Sorting the memory card.")));
      else {
        const bl = blooming();
        parts.push(el("p", "sub", (goodLight() ? L("☀️ 지금 빛이 부드러워요.", "☀️ The light is soft right now.") : L("🔆 한낮이라 빛이 세요.", "🔆 Harsh midday light.")) + L(` 오늘 ${left()}장 남음.`, ` ${left()} shot(s) left today.`)));
        if (!bl.length) parts.push(el("p", null, L("이달엔 필 꽃이 없어요.", "Nothing is blooming this month.")));
        const fs = friends();
        if (fs.length) {
          const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
          for (const id of fs.slice(0, 6)) { const b = btn(`${sel.mate === id ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel.mate = sel.mate === id ? null : id; open(); }); b.dataset.mate = id; fb.append(b); }
          parts.push(el("p", "sub", L("사진에 같이 담을 친구", "A friend in the shot")), fb);
        }
        for (const k of bl) { const Pl = PLANTS[k]; const b = btn(`${sel.plant === k ? "✅ " : ""}${Pl[0]} ${P(Pl[1])}${S.got[k] ? " ✔" : ""}`, () => { sel.plant = k; open(); }); b.dataset.plant = k; b.style.cssText += ";margin:3px 4px 0 0"; parts.push(b); }
        if (sel.plant && bl.includes(sel.plant)) {
          parts.push(el("p", null, P(PLANTS[sel.plant][4])));
          for (const [c, C] of Object.entries(COMP)) { const b = btn(`${C[0]} ${P(C[1])}`, () => { const r = shoot(sel.plant, c, sel.mate); if (!r) return; sel = { plant: null, mate: null }; const p = el("p", "say", `${"★".repeat(r.stars)}${"☆".repeat(3 - r.stars)} ` + (r.stars >= 2 ? L(`${P(PLANTS[r.plant][1])} 사진이 잘 나왔다!`, `Great shot of the ${P(PLANTS[r.plant][1]).toLowerCase()}!`) : L("음, 구도가 아쉽다. 설명을 다시 보자.", "Hmm, the framing is off. Read the description again."))); p.id = "arbo-done"; open(p); }); b.dataset.comp = c; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b); }
        }
      }
      frame(parts);
    }
    K.arboretum = { open, blooming, shoot, PLANTS, get state() { return S; } };
  });
})();
