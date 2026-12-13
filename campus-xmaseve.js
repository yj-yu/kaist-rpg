/* campus-xmaseve.js: 🎄 크리스마스이브 원도심 나들이. 12월 24일 17~23시 대흥, 은행 원도심(260m)에서 친구 둘까지와 걷는다. 해마다 한 번.
   - 따뜻한 음료 가게: 셋 가운데 하나를 사람 수만큼(한 잔 3천 원). 친구마다 좋아하는 음료가 정해져 있다.
   - 거리 공연 신청곡: 신나는 캐럴, 조용한 캐럴, 가사 바꿔 부르는 캐럴. 친구마다 좋아하는 쪽이 있고, 맞히면 취향 노트(carol)에 남는다.
   - 마지막에 큰 트리에 소원 쪽지를 건다(셋 가운데 하나, 내년 해돋이 다짐과 따로).
   - 같이 간 친구마다 우정 +3, 음료와 노래가 맞을 때마다 +1. XP 40. why "xmaseve".
   이벤트 xmasEve {ids, hits, wish, year}
   API: KRPG.xmasEve = {open(), run(ids, drink, carol, wish), favDrink(id), favCarol(id), DRINKS, CAROLS, WISHES, state}  저장 "kaist.xmaseve.v1"  끄기 ?xmaseve=0, 시험 ?xmasany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]xmaseve=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.xmaseve.v1", ANY = /[?&]xmasany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa", CUP = 3000;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const DRINKS = { yuja: ["🍋", ["유자차", "Yuja tea"]], choco: ["🍫", ["핫초코", "Hot chocolate"]], wine: ["🍷", ["무알코올 뱅쇼", "Alcohol-free mulled grape juice"]] };
  const CAROLS = { merry: ["🔔", ["신나는 캐럴", "An upbeat carol"], ["다 같이 박수 치며 따라 불렀다.", "Everyone clapped and sang along."]], calm: ["🕯️", ["조용한 캐럴", "A quiet carol"], ["입김이 하얗게 나는 동안 다들 조용히 들었다.", "Everyone listened quietly, breath fogging in the cold."]], funny: ["🎅", ["가사 바꿔 부르는 캐럴", "A carol with swapped lyrics"], ["'과제는 언제 끝나나' 하는 가사에 길 가던 사람들까지 웃었다.", "A line about endless homework made even passersby laugh."]] };
  const WISHES = [["🤝", ["내년에도 우리 같이", "Together again next year"]], ["📚", ["다음 학기 무사히", "A smooth next semester"]], ["🏠", ["가족 모두 건강", "Health for my family"]]];
  let S = { year: -1, n: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
  const favDrink = id => Object.keys(DRINKS)[mix(id + ":xd") % 3];
  const favCarol = id => Object.keys(CAROLS)[mix(id + ":xc") % 3];

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 12;
    const yr = () => cal().year ?? 2026;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const eve = () => ANY || (cal().month === 12 && cal().date === 24);
    const openNow = () => ANY || (eve() && h() >= 17 && h() < 23);
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const doneYear = () => S.year === yr();
    function run(ids, drink, carol, wish) {
      if (doneYear() || !openNow() || !near() || !DRINKS[drink] || !CAROLS[carol] || !WISHES[wish]) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 2);
      const cost = CUP * (1 + ids.length);
      if (K.wallet && !ANY && !K.wallet.spend?.(cost, L("크리스마스이브 음료", "Christmas Eve drinks"))) return { broke: true };
      const hits = {};
      for (const id of ids) {
        const d = favDrink(id) === drink, c = favCarol(id) === carol; hits[id] = (d ? 1 : 0) + (c ? 1 : 0);
        K.bonds?.add?.(id, 3 + hits[id], "xmaseve");
        if (c) K.friendNote?.learn?.(id, "carol", carol);
      }
      S.year = yr(); S.n++; S.last = { ids, drink, carol, wish }; save();
      K.rpg?.addXP?.(40, L("크리스마스이브", "Christmas Eve"));
      K.life?.add?.("fun", 15); if (ids.length) K.life?.add?.("social", 15); K.clock?.advance?.(120);
      K.emit("xmasEve", { ids, hits, wish, year: S.year });
      return { ids, hits, cost };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (doneYear() || !eve() || h() >= 23) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      return { ic: "🎄", color: "#e63946", t: L("크리스마스이브 원도심", "Christmas Eve downtown"), m: L(`${pname()}, 오늘 17~23시`, `${pname()}, today 17:00-23:00`), x: q?.x, z: q?.z, place: pname(), go: near() && openNow() ? () => open() : undefined };
    });
    let dialog = null, st = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "xmaseve"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🎄 크리스마스이브 원도심", "🎄 Christmas Eve downtown"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { st = null; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (doneYear()) { parts.push(el("p", null, L("올해 이브는 벌써 보냈어요. 트리에 건 쪽지가 아직 흔들린다.", "You've already spent this year's Eve here. Your wish card still sways on the tree."))); return fin(); }
      if (!openNow() || !near()) { parts.push(el("p", null, L(`12월 24일 저녁 17~23시, ${pname()} 거리에 큰 트리와 불빛이 켜져요.`, `On December 24, 17:00-23:00, a big tree and lights glow in the streets of ${pname()}.`))); return fin(); }
      if (!st) {
        const fs = friends(), sel = new Set();
        parts.push(el("p", null, L("불빛 터널 아래로 사람들이 천천히 걷는다. 같이 걸을 친구를 둘까지 골라요.", "People stroll slowly under the tunnel of lights. Pick up to two friends to walk with.")));
        fs.slice(0, 8).forEach(id => { const b = btn(`⬜ ${emo(id)} ${nm(id)}`, () => { if (sel.has(id)) sel.delete(id); else if (sel.size < 2) sel.add(id); b.textContent = `${sel.has(id) ? "☑️" : "⬜"} ${emo(id)} ${nm(id)}`; }); b.dataset.mate = id; parts.push(b); });
        const go = btn(L("✨ 걷기 시작", "✨ Start walking"), () => { st = { ids: [...sel] }; open(); }); go.id = "xmaseve-go"; parts.push(go);
        return fin();
      }
      const kn = id => K.friendNote?.known?.(id)?.carol;
      if (!st.drink) {
        parts.push(el("p", null, L(`손이 시려 따뜻한 걸 사기로 했다. ${1 + st.ids.length}잔, 한 잔에 ${CUP.toLocaleString()}원.`, `Cold hands, so something warm. ${1 + st.ids.length} cups at ${CUP.toLocaleString()} won each.`)));
        for (const k of Object.keys(DRINKS)) { const b = btn(`${DRINKS[k][0]} ${P(DRINKS[k][1])}`, () => { st.drink = k; open(); }); b.dataset.drink = k; parts.push(b); }
        return fin();
      }
      if (!st.carol) {
        parts.push(el("p", null, L("트리 앞 거리 공연에서 신청곡을 받는다. 뭘 부탁할까?", "The street performer by the tree takes requests. What should you ask for?")));
        const tip = st.ids.filter(kn).map(id => `${emo(id)} ${P(CAROLS[kn(id)][1])}`);
        if (tip.length) parts.push(el("p", "sub", L(`📒 취향 노트: ${tip.join(", ")}`, `📒 Notes: ${tip.join(", ")}`)));
        for (const k of Object.keys(CAROLS)) { const b = btn(`${CAROLS[k][0]} ${P(CAROLS[k][1])}`, () => { st.carol = k; open(); }); b.dataset.carol = k; parts.push(b); }
        return fin();
      }
      parts.push(el("p", "say", `${CAROLS[st.carol][0]} ${P(CAROLS[st.carol][2])}`), el("p", null, L("큰 트리에 소원 쪽지를 하나 건다.", "You hang a wish card on the big tree.")));
      WISHES.forEach((w, i) => { const b = btn(`${w[0]} ${P(w[1])}`, () => {
        const s = st; st = null; const r = run(s.ids, s.drink, s.carol, i);
        if (!r) return open();
        if (r.broke) { const p = el("p", null, L("지갑이 비었다. 음료 값이 모자라 오늘은 구경만 했다.", "Your wallet's empty. Not enough for drinks, so you only looked around.")); return open(p); }
        const p = el("div"); p.id = "xmaseve-done";
        for (const id of r.ids) {
          const n = r.hits[id];
          p.append(el("p", "say", `${emo(id)} ${nm(id)}: ${n === 2 ? L("\"음료도 노래도 딱 내 취향이야. 올해 이브 최고.\"", "\"The drink and the song were both just my taste. Best Eve ever.\"") : n === 1 ? L("\"따뜻하다. 같이 나오길 잘했어.\"", "\"So warm. Glad we came out together.\"") : L("\"뭐든 같이 있으니까 좋다.\"", "\"Anything's nice when we're together.\"")}`));
        }
        if (!r.ids.length) p.append(el("p", "say", L("혼자 걸어도 불빛은 예뻤다. 내년엔 누구랑 올까.", "The lights were pretty even alone. Who will you come with next year?")));
        p.append(el("p", "sub", `${w[0]} ${L("쪽지", "Card")}: ${P(w[1])}`));
        open(p);
      }); b.dataset.wish = i; parts.push(b); });
      fin();
    }
    K.xmasEve = { open, run, favDrink, favCarol, DRINKS, CAROLS, WISHES, get state() { return S; } };
  });
})();
