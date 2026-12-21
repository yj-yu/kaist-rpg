/* campus-foodbank.js: 🥫 노은 푸드뱅크 꾸러미 나누기. 수요일 10~13시, 노은 동네(noeun)에서 주마다 한 번. 봉사.
   - 들어온 물품 여덟 개를 네 집에 나눠 담는다. 집마다 식구 수만큼 끼니(물품마다 1~3끼)가 있어야 하고, 못 먹는 것(알레르기, 짠 것, 고기)은 담으면 안 된다.
     그 안에서 집마다 반가운 것(아기 분유, 부드러운 음식, 두부 등)을 맞춰 줄수록 점수가 오른다. 점수는 꾸러미를 보낸 뒤에야 알려 준다.
   - make는 "물품마다 가장 반가워할 집에 주기"가 끼니 수를 못 채우는 판만 낸다. 최고 점수면 별 둘, 2점 안 모자라면 하나.
   - 끼니가 모자라거나 못 먹는 걸 담으면 담당 선생님이 다시 보게 한다(벌점 없음).
   - 친구(우정 1단계)와 오면 한 번, 물품 하나를 가장 좋은 집에 넣어 준다(why foodBank, 우정 +2, 별 둘이면 +3). 봉사 시간 2시간(volunteerhours).
   이벤트 foodBank {stars, friend, first}
   API: KRPG.foodBank = {open(), start(friend), assign(item, house), submit(), hint(), cur(), val, check, best, greedy, make, ITEMS, HOUSES, state}  저장 "kaist.foodbank.v1"  끄기 ?foodbank=0, 시험 ?foodbankany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]foodbank=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  // 조사: 마지막 글자 받침 있으면 a, 없으면 b(한글 아니면 a)
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
  const KEY = "kaist.foodbank.v1", ANY = /[?&]foodbankany=1\b/.test(location.search), PLACE = "noeun";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const ITEMS = {
    rice: { ic: "🍚", n: ["쌀 2kg", "Rice 2kg"], p: 3, t: ["staple"] },
    noodle: { ic: "🍜", n: ["라면 묶음", "Instant noodles"], p: 2, t: ["salty", "staple"] },
    tuna: { ic: "🐟", n: ["참치캔", "Canned tuna"], p: 1, t: ["meat", "protein"] },
    peanut: { ic: "🥜", n: ["땅콩버터", "Peanut butter"], p: 1, t: ["peanut", "protein"] },
    formula: { ic: "🍼", n: ["분유", "Baby formula"], p: 1, t: ["baby"] },
    tofu: { ic: "🧈", n: ["두부", "Tofu"], p: 1, t: ["protein", "soft", "veg"] },
    porridge: { ic: "🥣", n: ["죽 파우치", "Porridge pouches"], p: 1, t: ["soft"] },
    apple: { ic: "🍎", n: ["사과 한 봉지", "Bag of apples"], p: 2, t: ["fruit"] },
    milk: { ic: "🥛", n: ["우유", "Milk"], p: 1, t: ["dairy"] },
    kimchi: { ic: "🥬", n: ["김치", "Kimchi"], p: 2, t: ["salty"] },
    eggs: { ic: "🥚", n: ["계란 한 판", "Tray of eggs"], p: 2, t: ["protein", "meatfree"] },
    spam: { ic: "🥩", n: ["햄 통조림", "Canned ham"], p: 2, t: ["meat", "salty", "protein"] }
  };
  // 집: 식구, 못 먹는 표지, 반가운 표지(+), 설명
  const HOUSES = {
    baby: { ic: "👶", n: ["아기 키우는 집", "Family with a baby"], size: 3, no: [], like: { baby: 3, dairy: 2 }, d: ["돌 안 된 아기가 있어요. 우유도 반가워해요.", "There's a baby under one. They'd welcome milk too."] },
    grandma: { ic: "👵", n: ["혼자 사시는 할머니", "Grandma living alone"], size: 1, no: ["salty"], like: { soft: 3, fruit: 1 }, d: ["이가 약하시고 혈압 때문에 짠 건 못 드세요.", "Weak teeth, and no salty food because of blood pressure."] },
    allergy: { ic: "🧒", n: ["땅콩 알레르기 아이네", "Family with a peanut-allergic kid"], size: 4, no: ["peanut"], like: { protein: 2, staple: 1 }, d: ["아이가 땅콩 알레르기예요. 한창 클 때라 단백질이 반가워요.", "The child is allergic to peanuts. Growing kids, so protein is welcome."] },
    student: { ic: "🎒", n: ["자취하는 대학원생", "Grad student living alone"], size: 1, no: [], like: { staple: 2 }, d: ["뭐든 잘 먹지만 밥이 될 만한 게 제일 좋대요.", "Eats anything, but filling staples are best."] },
    veg: { ic: "🥗", n: ["채식하는 가족", "Vegetarian family"], size: 2, no: ["meat"], like: { veg: 3, fruit: 1 }, d: ["고기, 생선은 안 먹어요. 두부를 특히 좋아해요.", "No meat or fish. They especially like tofu."] },
    elders: { ic: "👴", n: ["어르신 부부", "Elderly couple"], size: 2, no: [], like: { soft: 2, fruit: 2 }, d: ["부드러운 음식과 과일을 좋아하세요.", "They like soft food and fruit."] }
  };
  // 물품 i를 집 h에 줄 때 점수(못 먹으면 null)
  function val(it, ho) { const I = ITEMS[it], H = HOUSES[ho]; if (I.t.some(t => H.no.includes(t))) return null; return 1 + I.t.reduce((a, t) => a + (H.like[t] || 0), 0); }
  // 나눔 a(물품마다 집 번호) 검사: {ok, short: [집 번호], bad: [[물품, 집]], score}
  function check(P, a) {
    const por = P.houses.map(() => 0), bad = []; let score = 0;
    P.items.forEach((it, i) => { const h = a[i]; if (h == null) return; por[h] += ITEMS[it].p; const v = val(it, P.houses[h]); if (v == null) bad.push([i, h]); else score += v; });
    const short = P.houses.map((ho, h) => por[h] < HOUSES[ho].size ? h : -1).filter(h => h >= 0);
    const blank = a.filter(x => x == null).length;
    return { ok: !short.length && !bad.length && !blank, short, bad, blank, score, por };
  }
  function best(P) { const n = P.items.length; let b = { score: -1, a: null }; const a = Array(n).fill(0); const tot = 4 ** n; for (let m = 0; m < tot; m++) { let x = m; for (let i = 0; i < n; i++) { a[i] = x & 3; x >>= 2; } const c = check(P, a); if (c.ok && c.score > b.score) b = { score: c.score, a: a.slice() }; } return b; }
  function greedy(P) { return P.items.map(it => { let bh = 0, bv = -1; P.houses.forEach((ho, h) => { const v = val(it, ho); if (v != null && v > bv) { bv = v; bh = h; } }); return bh; }); }
  function make(seed) {
    let v = mix("fb" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const IK = Object.keys(ITEMS), HK = Object.keys(HOUSES);
    for (let t = 0; t < 300; t++) {
      const hs = []; while (hs.length < 4) { const k = HK[R(HK.length)]; if (!hs.includes(k)) hs.push(k); }
      const its = []; while (its.length < 8) { const k = IK[R(IK.length)]; if (!its.includes(k)) its.push(k); }
      const P = { houses: hs, items: its };
      const need = hs.reduce((a, k) => a + HOUSES[k].size, 0), have = its.reduce((a, k) => a + ITEMS[k].p, 0);
      if (have < need + 1 || have > need + 4) continue;
      if (check(P, greedy(P)).ok) continue;
      const b = best(P); if (b.score < 0) continue;
      P.best = b.score; P.ans = b.a; return P;
    }
    return null;
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const P = make(wk()); if (!P) return null;
      S.cur = { P, a: Array(8).fill(null), friend, hinted: false, lock: Array(8).fill(false) };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function assign(i, hh) { const c = S.cur; if (!c || !(i >= 0 && i < 8) || c.lock[i] || !(hh === null || (hh >= 0 && hh < 4))) return null; c.a[i] = hh; save(); return check(c.P, c.a); }
    function hint() { const c = S.cur; if (!c || !c.friend || c.hinted) return null; const i = c.P.ans.findIndex((x, k) => c.a[k] !== x && !c.lock[k]); if (i < 0) return null; c.a[i] = c.P.ans[i]; c.lock[i] = true; c.hinted = true; save(); return i; }
    function submit() {
      const c = S.cur; if (!c) return null;
      const z = check(c.P, c.a); if (!z.ok) return { ok: false, ...z };
      const st = z.score >= c.P.best ? 2 : z.score >= c.P.best - 2 ? 1 : 0;
      S.cur = null; S.n++; S.stars += st; S.last = { day: d(), stars: st, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, st === 2 ? 3 : 2, "foodBank");
      K.rpg?.addXP?.(25 + st * 12, L("푸드뱅크 꾸러미 나누기", "Food bank packing"));
      K.emit("foodBank", { stars: st, friend: c.friend, first: S.n === 1 });
      return { ok: true, score: z.score, best: c.P.best, stars: st };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "foodbank"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🥫 노은 푸드뱅크 꾸러미 나누기", "🥫 Noeun food bank packing")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.P, z = check(P, c.a);
        parts.push(el("p", "letter", L("집마다 식구 수만큼 끼니를 채우고, 못 먹는 건 빼고, 반가워할 걸 맞춰 담아요. 물품 여덟 개를 모두 나눠야 해요.", "Give each home at least one meal per person, skip what they can't eat, and match what they'd welcome. All eight items must go out.")));
        const hb = el("div", "letter");
        P.houses.forEach((ho, hh) => { const H = HOUSES[ho]; hb.append(el("div", null, `${hh + 1}. ${H.ic} ${T(H.n)}: ${L(`식구 ${H.size}, 끼니 ${z.por[hh]}/${H.size}`, `${H.size} people, meals ${z.por[hh]}/${H.size}`)}. ${T(H.d)}`)); });
        parts.push(hb);
        P.items.forEach((it, i) => {
          const I = ITEMS[it], r = el("div", "row"); r.style.flexWrap = "nowrap"; r.append(el("span", null, `${I.ic} ${T(I.n)} (${L(`${I.p}끼`, `${I.p} meal${I.p > 1 ? "s" : ""}`)})`));
          P.houses.forEach((ho, hh) => { const b = btn((c.a[i] === hh ? "✅" : "") + HOUSES[ho].ic, () => { assign(i, c.a[i] === hh ? null : hh); open(); }); b.dataset.put = i + ":" + hh; b.style.minWidth = "0"; b.style.padding = "4px 7px"; if (c.lock[i]) b.disabled = true; r.append(b); });
          parts.push(r);
        });
        if (c.friend && !c.hinted) { const hbt = btn(L(`🙋 ${nm(c.friend)}에게 하나 부탁`, `🙋 Ask ${nm(c.friend)} for one`), () => { const i = hint(); if (i != null) note = L(`${nm(c.friend)}: "${jo(ITEMS[c.P.items[i]].n[0], "은", "는")} ${HOUSES[c.P.houses[c.P.ans[i]]].n[0]} 쪽이 딱이야."`, `${nm(c.friend)}: "The ${T(ITEMS[c.P.items[i]].n)} is perfect for the ${T(HOUSES[c.P.houses[c.P.ans[i]]].n)}."`); open(); }); hbt.dataset.go = "hint"; parts.push(hbt); }
        const go = btn(L("🚚 꾸러미 보내기", "🚚 Send the boxes"), () => {
          const r = submit(); if (!r) return;
          if (!r.ok) note = r.blank ? L(`아직 안 담은 물품이 ${r.blank}개 있어요.`, `${r.blank} items still unpacked.`) : r.bad.length ? L(`선생님: "${HOUSES[c.P.houses[r.bad[0][1]]].n[0]} 댁은 ${jo(ITEMS[c.P.items[r.bad[0][0]]].n[0], "을", "를")} 못 드세요."`, `Coordinator: "The ${T(HOUSES[c.P.houses[r.bad[0][1]]].n)} can't have the ${T(ITEMS[c.P.items[r.bad[0][0]]].n)}."`) : L(`선생님: "${HOUSES[c.P.houses[r.short[0]]].n[0]} 댁 끼니가 모자라요."`, `Coordinator: "The ${T(HOUSES[c.P.houses[r.short[0]]].n)} is short on meals."`);
          else note = (r.stars === 2 ? L(`선생님: "완벽해요. 다들 반가워하시겠네요." (${r.score}점)`, `Coordinator: "Perfect. Everyone will be glad." (${r.score} pts)`) : L(`선생님: "고마워요. 가장 좋게 나누면 ${r.best}점이었어요." (${r.score}점)`, `Coordinator: "Thank you. The best split was ${r.best} pts." (${r.score} pts)`)) + " " + L(`별 ${r.stars}개, 봉사 2시간.`, `${r.stars} stars, 2 volunteer hours.`);
          open();
        }); go.dataset.go = "send"; parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}번 참여, 별 ${S.stars}개`, `${S.n} times, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 10~13시, 노은 푸드뱅크에서 꾸러미 나누기 봉사를 해요.", "Wednesdays 10:00-13:00, the Noeun food bank needs help packing boxes."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 꾸러미는 다 나갔어요. 빈 상자가 가지런히 접혀 있다.", "This week's boxes are out. Empty cartons sit neatly folded."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("봉사는 10~13시예요.", "Volunteering runs 10:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("노은 동네로 가야 해요. 지하철이나 버스를 타 보세요.", "Head to Noeun. Try the subway or bus."))); return frame(parts); }
      parts.push(el("p", null, L("담당 선생님: \"제일 좋은 걸 한 집에 몰아주면 다른 집 끼니가 비어요. 다 같이 한 주를 버틸 수 있게 나눠 주세요.\"", "Coordinator: \"Give all the best things to one home and another goes hungry. Split it so everyone gets through the week.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🥫 꾸러미 싸기", "🥫 Start packing"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🥫", color: "#fca5a5", t: L("푸드뱅크 꾸러미 싸는 중", "Packing food bank boxes"), m: L(`담은 물품 ${S.cur.a.filter(x => x != null).length}/8`, `${S.cur.a.filter(x => x != null).length}/8 packed`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🥫", color: "#fca5a5", t: L("노은 푸드뱅크 봉사", "Noeun food bank volunteering"), m: L("수 10~13시, 노은", "Wed 10:00-13:00, Noeun"), go: open, later: h() < 8 };
    });
    K.foodBank = { open, start, assign, submit, hint, cur, val, check, best, greedy, make, ITEMS, HOUSES, get state() { return S; } };
  });
})();
