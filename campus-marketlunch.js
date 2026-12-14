/* campus-marketlunch.js: 🥦 노은 농수산물시장 경로당 점심 장보기 봉사. 화요일 9~12시, 노은 동네(정류장 300m)에서 주마다 한 번.
   - 경로당 어르신 열둘의 점심거리를 산다. 밥 하나, 국 하나, 반찬 둘. 가게는 셋인데 시간이 빠듯해 둘만 들를 수 있고, 가게마다 파는 것과 값이 다르다.
   - 경로당 총무님의 부탁 셋(부드러운 음식 셋 이상, 짠 음식은 하나까지, 단백질 둘 이상, 채소 둘 이상 가운데)과 예산. 예산을 넘으면 별 없음, 아니면 지킨 부탁 수만큼 별.
   - 셋 다 지키는 장바구니가 두 가게 안에 반드시 있도록 만든다(make 순수, best 전수). 예산은 그 가장 싼 값의 1.15배.
   - 친구(우정 1단계)와 오면 나눠서 돌아 가게 셋을 다 들를 수 있다(why marketlunch, 우정 +2, 별 셋이면 +3). 봉사 시간 2시간(volunteerhours).
   이벤트 marketLunch {stars, friend, first}
   API: KRPG.marketLunch = {open(), start(friend), stalls(ids), pick(slot, item, stall), pay(), cur(), make, best, check, ITEMS, state}  저장 "kaist.marketlunch.v1"  끄기 ?marketlunch=0, 시험 ?marketlunchany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]marketlunch=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.marketlunch.v1", ANY = /[?&]marketlunchany=1\b/.test(location.search), PLACE = "noeun";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // [id, 자리(rice/soup/side), 이름, 태그, 열두 명분 기본값]
  const ITEMS = [
    ["rice", "rice", ["흰쌀밥", "White rice"], "s", 12000], ["grain", "rice", ["잡곡밥", "Mixed-grain rice"], "v", 14000], ["sprout", "rice", ["콩나물밥", "Bean sprout rice"], "vs", 15000],
    ["seaweed", "soup", ["미역국", "Seaweed soup"], "s", 9000], ["miso", "soup", ["된장국", "Soybean paste soup"], "xv", 8000], ["beefradish", "soup", ["소고기무국", "Beef and radish soup"], "ps", 18000], ["pollock", "soup", ["북엇국", "Dried pollock soup"], "ps", 14000],
    ["eggsteam", "side", ["계란찜", "Steamed egg"], "ps", 7000], ["spinach", "side", ["시금치나물", "Seasoned spinach"], "vs", 6000], ["anchovy", "side", ["멸치볶음", "Stir-fried anchovies"], "xp", 8000], ["tofu", "side", ["두부조림", "Braised tofu"], "psx", 9000],
    ["kkakdugi", "side", ["깍두기", "Radish kimchi"], "xv", 5000], ["zucchini", "side", ["호박전", "Zucchini pancakes"], "vs", 8000], ["mackerel", "side", ["고등어구이", "Grilled mackerel"], "px", 16000], ["japchae", "side", ["잡채", "Glass noodles"], "v", 12000]
  ];
  const IT = Object.fromEntries(ITEMS.map(x => [x[0], x]));
  const TAG = { s: "🥣", x: "🧂", p: "🍗", v: "🥬" };
  const REQ = {
    soft: [["부드러운 음식 셋 이상(이가 약하신 분이 많아요)", "At least three soft dishes (many have weak teeth)"], sel => sel.filter(i => IT[i][3].includes("s")).length >= 3],
    salt: [["짠 음식은 하나까지(혈압 조심)", "At most one salty dish (blood pressure)"], sel => sel.filter(i => IT[i][3].includes("x")).length <= 1],
    prot: [["단백질 음식 둘 이상", "At least two protein dishes"], sel => sel.filter(i => IT[i][3].includes("p")).length >= 2],
    veg: [["채소 음식 둘 이상", "At least two vegetable dishes"], sel => sel.filter(i => IT[i][3].includes("v")).length >= 2]
  };
  const RK = Object.keys(REQ);
  const STALL = [["첫째 골목 반찬가게", "Side-dish shop, first alley"], ["건어물 옆 식자재 가게", "Grocer by the dried-fish stall"], ["안쪽 정육 겸 반찬집", "Butcher and deli, back row"]];
  // sel = [rice, soup, side1, side2] (side1 != side2)
  const check = (sel, reqs) => reqs.filter(r => REQ[r][1](sel));
  // 고른 가게들(ids)로 살 수 있는 가장 싼 값: 물건마다 그 가게들 가운데 최저가
  function priceIn(z, item, ids) { let m = Infinity; for (const s of ids) { const p = z.price[s][item]; if (p != null && p < m) m = p; } return m; }
  function best(z, ids, reqs) {
    const by = slot => ITEMS.filter(x => x[1] === slot && isFinite(priceIn(z, x[0], ids))).map(x => x[0]);
    const R = by("rice"), So = by("soup"), Si = by("side"); let b = null;
    for (const r of R) for (const s of So) for (let i = 0; i < Si.length; i++) for (let j = i + 1; j < Si.length; j++) {
      const sel = [r, s, Si[i], Si[j]]; if (check(sel, reqs).length !== reqs.length) continue;
      const c = sel.reduce((a, x) => a + priceIn(z, x, ids), 0); if (!b || c < b.cost) b = { sel, cost: c };
    }
    return b;
  }
  const PAIRS = [[0, 1], [0, 2], [1, 2]];
  function make(seed) {
    let v = mix("ml" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    for (let t = 0; t < 300; t++) {
      const price = [0, 1, 2].map(() => { const o = {}; ITEMS.forEach(x => { if (R(10) < 6) o[x[0]] = Math.round(x[4] * (80 + R(41)) / 100 / 500) * 500; }); return o; });
      const z = { price };
      const reqs = []; while (reqs.length < 3) { const k = RK[R(RK.length)]; if (!reqs.includes(k)) reqs.push(k); }
      const ok = PAIRS.map(p => best(z, p, reqs)).filter(Boolean);
      if (ok.length < 1 || ok.length === 3) continue; // 가게 고르기가 의미 있게: 셋 다 되면 다시
      const cheap = Math.min(...ok.map(b => b.cost));
      return { price, reqs, budget: Math.ceil(cheap * 1.15 / 1000) * 1000, cheap };
    }
    return null;
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const maxStalls = () => S.cur?.friend ? 3 : 2;
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const z = make(wk()); if (!z) return null;
      S.cur = { ...z, friend, ids: null, sel: { rice: null, soup: null, side: [] } };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function stalls(ids) {
      const c = S.cur; if (!c || c.ids) return null;
      ids = [...new Set(ids)].filter(i => i >= 0 && i < 3); if (!ids.length || ids.length > maxStalls()) return null;
      c.ids = ids.sort(); K.clock?.advance?.(40); save(); return c.ids;
    }
    // 고르기는 끄고 켜기. 반찬은 둘까지.
    function pick(item) {
      const c = S.cur; if (!c || !c.ids || !IT[item] || !isFinite(priceIn(c, item, c.ids))) return null;
      const slot = IT[item][1];
      if (slot === "side") { const a = c.sel.side, k = a.indexOf(item); if (k >= 0) a.splice(k, 1); else if (a.length < 2) a.push(item); else return null; }
      else c.sel[slot] = c.sel[slot] === item ? null : item;
      save(); return c.sel;
    }
    const chosen = c => [c.sel.rice, c.sel.soup, ...c.sel.side].filter(Boolean);
    const cost = c => chosen(c).reduce((a, x) => a + priceIn(c, x, c.ids), 0);
    function pay() {
      const c = S.cur; if (!c || !c.ids || chosen(c).length !== 4) return null;
      const sel = chosen(c), spent = cost(c), met = check(sel, c.reqs), stars = spent > c.budget ? 0 : met.length;
      S.cur = null; S.n++; S.stars += stars;
      S.last = { day: d(), stars, friend: c.friend, spent, budget: c.budget, met, sel }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 3 ? 3 : 2, "marketlunch");
      K.rpg?.addXP?.(25 + stars * 10, L("경로당 점심 장보기", "Senior center lunch shopping"));
      K.emit("marketLunch", { stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null, want = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "marketlunch"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🥦 경로당 점심 장보기", "🥦 Lunch shopping for the senior center")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const won = n => L(`${n.toLocaleString()}원`, `₩${n.toLocaleString()}`);
    const tags = id => [...IT[id][3]].map(t => TAG[t]).join("");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const memo = el("div", "letter"); memo.append(el("div", null, L(`총무님 쪽지: 열두 분 점심, 밥 하나 국 하나 반찬 둘. 예산 ${won(c.budget)}.`, `Note from the center: lunch for twelve, one rice, one soup, two sides. Budget ${won(c.budget)}.`)));
        c.reqs.forEach(r => { const ok = c.ids && chosen(c).length === 4 ? REQ[r][1](chosen(c)) : null; const line = el("div", null, (ok == null ? "• " : ok ? "✅ " : "⬜ ") + T(REQ[r][0])); line.dataset.req = r; memo.append(line); });
        memo.append(el("div", "sub", "🥣 " + L("부드러움", "soft") + "  🧂 " + L("짬", "salty") + "  🍗 " + L("단백질", "protein") + "  🥬 " + L("채소", "veg")));
        parts.push(memo);
        if (!c.ids) {
          parts.push(el("p", "sub", c.friend ? L(`${nm(c.friend)}: "나눠서 돌자. 가게 셋 다 들를 수 있어."`, `${nm(c.friend)}: "Let's split up. We can hit all three shops."`) : L("시간이 빠듯해 가게는 둘만 들를 수 있어요. 입구 안내판에 가게마다 주로 파는 게 적혀 있다.", "Time is tight: only two shops. The entrance board lists what each one mainly sells.")));
          STALL.forEach((s, i) => {
            const items = Object.keys(c.price[i]).map(id => T(IT[id][2])).join(", ");
            const b = btn((want.includes(i) ? "✅ " : "") + T(s), () => { const k = want.indexOf(i); if (k >= 0) want.splice(k, 1); else if (want.length < maxStalls()) want.push(i); open(); }); b.dataset.stall = i;
            parts.push(b, el("p", "sub", items));
          });
          const go = btn(L("🚶 이 가게들로 출발", "🚶 Go to these shops"), () => { if (stalls(want)) want = []; open(); }); go.dataset.go = "walk"; parts.push(go);
          return frame(parts);
        }
        parts.push(el("p", "sub", L(`들른 가게: ${c.ids.map(i => T(STALL[i])).join(", ")}. 지금 ${won(cost(c))}`, `Shops: ${c.ids.map(i => T(STALL[i])).join(", ")}. Total so far ${won(cost(c))}`)));
        [["rice", ["밥", "Rice"]], ["soup", ["국", "Soup"]], ["side", ["반찬(둘)", "Sides (two)"]]].forEach(([slot, lab]) => {
          parts.push(el("p", "sub", T(lab)));
          const r = el("div", "row");
          ITEMS.filter(x => x[1] === slot && isFinite(priceIn(c, x[0], c.ids))).forEach(x => {
            const on = slot === "side" ? c.sel.side.includes(x[0]) : c.sel[slot] === x[0];
            const b = btn(`${on ? "✅ " : ""}${T(x[2])} ${tags(x[0])} ${won(priceIn(c, x[0], c.ids))}`, () => { if (pick(x[0])) open(); }); b.dataset.item = x[0]; r.append(b);
          });
          parts.push(r);
        });
        if (chosen(c).length === 4) {
          const b = btn(L(`💳 ${won(cost(c))} 계산하기`, `💳 Pay ${won(cost(c))}`), () => {
            const z = pay(); if (!z) return;
            note = z.spent > z.budget ? L(`예산을 ${won(z.spent - z.budget)} 넘었다. 총무님: "모자란 건 내가 채울게. 다음엔 영수증부터 같이 보자."`, `Over budget by ${won(z.spent - z.budget)}. The coordinator: "I'll cover the rest. Next time let's check the receipt together."`)
              : z.stars === 3 ? L("어르신들: \"오늘 반찬 딱 좋네. 학생이 골랐어?\" 남은 돈은 다음 주 과일값으로 넣었다.", "The elders: \"Today's food is just right. Did the student pick it?\" The change went into next week's fruit fund.")
              : L(`총무님 부탁 ${z.stars}개를 지켰다. 어르신 한 분이 "그래도 맛있다"며 국을 한 그릇 더 드셨다.`, `You kept ${z.stars} of the requests. One elder said "Still tasty" and had a second bowl of soup.`);
            open();
          }); b.dataset.go = "pay"; parts.push(b);
        }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`장보기 ${S.n}번, 별 ${S.stars}개`, `${S.n} trips, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 9~12시, 노은 농수산물시장에서 경로당 점심거리 장보기 봉사가 있어요.", "Tuesdays 9:00-12:00, volunteers shop at the Noeun produce market for a senior center's lunch."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 장보기는 끝냈어요. 시장 아주머니가 덤으로 준 귤이 주머니에 있다.", "This week's shopping is done. There's a free tangerine from a vendor in your pocket."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("장보기는 9~12시예요. 점심 준비 전에 사 가야 해요.", "Shopping runs 9:00-12:00, before lunch prep."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("노은 동네로 가야 해요. 지하철이나 버스를 타 보세요.", "Head to Noeun. Try the subway or a bus."))); return frame(parts); }
      parts.push(el("p", null, L("경로당 총무님: \"학생, 오늘도 부탁해요. 쪽지에 적은 거 잘 보고, 영수증은 꼭 챙겨 오고요.\"", "Senior center coordinator: \"Thanks again, student. Read the note carefully, and bring the receipt.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🧾 쪽지 받기", "🧾 Take the list"), () => { if (start(mate)) { mate = null; want = []; } open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🥦", color: "#bef264", t: L("경로당 점심 장보는 중", "Shopping for the senior center"), m: L(`예산 ${S.cur.budget.toLocaleString()}원`, `Budget ₩${S.cur.budget.toLocaleString()}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🥦", color: "#bef264", t: L("노은 시장 점심 장보기", "Noeun market lunch shopping"), m: L("화 9~12시, 노은", "Tue 9:00-12:00, Noeun"), go: open, later: h() < 7 };
    });
    K.marketLunch = { open, start, stalls, pick, pay, cur, make, best, check, priceIn, ITEMS, get state() { return S; } };
  });
})();
