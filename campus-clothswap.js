/* campus-clothswap.js: 👕 은행동 옷 바꿔 입기 장터. 원도심(daeheung-eunhaeng-seonhwa) 300m, 매달 첫째 토요일 13~17시, 달마다 한 번.
   - 내 옷장 옷 여덟 벌 가운데 셋을 골라 내놓는다. 한 벌에 교환권 하나.
   - 손님 다섯이 차례로 온다. 손님마다 바라는 것(느낌, 계절, 치수)이 있다. 탁자의 옷(내가 낸 셋 + 다른 사람이 낸 다섯) 가운데 하나를 권한다.
   - fit(옷, 바람)은 맞는 칸 수(0~3). 둘 이상 맞으면 손님이 가져가고 고맙다며 교환권 하나. 셋 다 맞으면 하나 더. 권한 옷은 탁자에서 빠진다.
   - 친구와 같이 가면 친구가 먼저 한 벌 고른다(탁자에 친구 느낌 옷이 하나는 있게). 친구 취향 느낌(friendStyle)과 맞는 옷을 권하면 우정 +2(why clothswap), 아니면 +1.
   - 끝나면 남은 교환권으로 탁자에 남은 옷을 집에 가져간다(S.got에 기록).
   - fit(item, want)과 friendStyle(id)은 순수 함수.
   이벤트 clothSwap {happy, tokens, friend, first}
   API: KRPG.clothSwap = {open(), start(bring, friend), offer(i), take(i), finish(), cur(), item(t), fit, friendStyle, CLOSET, state}  저장 "kaist.clothswap.v1"  끄기 ?clothswap=0, 시험 ?clothswapany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]clothswap=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.clothswap.v1", ANY = /[?&]clothswapany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const STYLE = [["편한", "comfy"], ["단정한", "neat"], ["운동", "sporty"], ["옛날 느낌", "vintage"]];
  const SEASON = [["여름", "summer"], ["겨울", "winter"], ["사철", "all-season"]];
  const SIZE = ["S", "M", "L"];
  // [이모지, 이름, 느낌, 계절, 치수]
  const CLOSET = [
    ["👕", ["무지 반팔 티", "Plain tee"], 0, 0, 1], ["🧥", ["곰돌이 털 점퍼", "Fleece jacket"], 0, 1, 2],
    ["👔", ["줄무늬 셔츠", "Striped shirt"], 1, 2, 1], ["🧶", ["할머니가 떠 준 조끼", "Grandma's knit vest"], 3, 1, 0],
    ["🩳", ["축구 반바지", "Football shorts"], 2, 0, 2], ["🧢", ["학과 바람막이", "Department windbreaker"], 2, 2, 1],
    ["👖", ["통 넓은 청바지", "Wide jeans"], 3, 2, 2], ["🧣", ["체크 목도리", "Plaid scarf"], 1, 1, 0]
  ];
  const OTHERS = [
    ["🥼", ["코듀로이 재킷", "Corduroy jacket"], 3, 1, 1], ["👗", ["꽃무늬 원피스", "Floral dress"], 3, 0, 0],
    ["🎽", ["러닝 민소매", "Running tank"], 2, 0, 1], ["🧥", ["검정 코트", "Black coat"], 1, 1, 2],
    ["👚", ["리넨 블라우스", "Linen blouse"], 1, 0, 1], ["🩱", ["후드 집업", "Zip hoodie"], 0, 2, 2],
    ["🧤", ["벙어리장갑", "Mittens"], 0, 1, 0], ["👟", ["레트로 트레이닝복", "Retro tracksuit"], 2, 2, 0],
    ["🧥", ["누빔 패딩 조끼", "Quilted vest"], 0, 1, 1], ["👕", ["밴드 티셔츠", "Band tee"], 3, 0, 2]
  ];
  const GUESTS = [
    ["🧓", ["옆 동네 할아버지", "A grandpa from the next block"]], ["👩‍🎓", ["새내기 대학생", "A first-year student"]],
    ["🧑‍🍳", ["빵집 아르바이트생", "A bakery part-timer"]], ["👩‍👧", ["딸과 온 엄마", "A mom with her daughter"]],
    ["🧑‍🎨", ["그림 그리는 청년", "A young painter"]], ["🏃", ["갑천 러닝 동호인", "A Gapcheon runner"]],
    ["🧑‍💼", ["면접 앞둔 취준생", "A job seeker with an interview"]]
  ];
  const FHINT = [["늘 늘어난 옷만 입고 다니던 게 생각난다.", "You recall they always wear something stretchy."], ["발표 날마다 셔츠 깃을 세우던 얼굴이 떠오른다.", "You picture them fixing their collar before every presentation."], ["어디든 운동화 끈을 꽉 묶고 오던 친구다.", "They always show up with sneakers laced tight."], ["헌옷 가게 얘기만 나오면 눈이 반짝이던 친구다.", "Their eyes light up whenever thrift shops come up."]];
  const fit = (it, w) => (it[2] === w[0] ? 1 : 0) + (it[3] === w[1] || it[3] === 2 ? 1 : 0) + (it[4] === w[2] ? 1 : 0);
  const friendStyle = id => mix("cs" + id) % 4;
  let S = { key: null, n: 0, happy: 0, got: [], cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || (cal().weekday === 6 && (cal().date || 9) <= 7);
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 17);
    const key = () => ANY ? "any" + d() : `${cal().year}-${cal().month}`;
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300; };
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function start(bring, friend) {
      if (S.cur || S.key === key() || !near() || !isTime()) return null;
      bring = [...new Set(bring || [])].filter(i => CLOSET[i]).slice(0, 3);
      if (bring.length !== 3) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const seed = "sw" + key(), oth = OTHERS.map((_, i) => i).sort((a, b) => mix(seed + (a * 7919 + a)) - mix(seed + (b * 7919 + b))).slice(0, 5);
      if (friend) { const fs = friendStyle(friend); if (![...bring.map(i => CLOSET[i]), ...oth.map(i => OTHERS[i])].some(it => it[2] === fs)) oth[4] = OTHERS.findIndex((it, i) => it[2] === fs && !oth.includes(i)); }
      const table = [...bring.map(i => ["c", i]), ...oth.map(i => ["o", i])];
      const gs = GUESTS.map((_, i) => i).sort((a, b) => mix(seed + "g" + (a * 7919 + a)) - mix(seed + "g" + (b * 7919 + b))).slice(0, 5);
      // 바람은 탁자에 맞는 옷이 하나쯤은 있게: 탁자 옷 하나를 골라 한 칸만 흔든다
      const wants = gs.map((g, k) => { const t = table[mix(seed + "w" + k) % table.length], it = (t[0] === "c" ? CLOSET : OTHERS)[t[1]], w = [it[2], it[3] === 2 ? mix(seed + "s" + k) % 2 : it[3], it[4]], j = mix(seed + "j" + k) % 3; if (j === 0) w[0] = (w[0] + 1) % 4; else if (j === 2) w[2] = (w[2] + 1) % 3; return w; });
      if (friend) wants.unshift([friendStyle(friend), 2, mix(seed + friend) % 3]);
      S.cur = { bring, table, gs, wants, friend, i: 0, tokens: 3, happy: 0, fhit: false, phase: "offer", log: [] };
      S.key = key(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const itemOf = t => (t[0] === "c" ? CLOSET : OTHERS)[t[1]];
    const guests = c => c.wants.length;
    function offer(i) {
      const c = S.cur; if (!c || c.phase !== "offer" || !c.table[i]) return null;
      const it = itemOf(c.table[i]), w = c.wants[c.i], isF = c.friend && c.i === 0, f = fit(it, w);
      let ok;
      if (isF) { ok = it[2] === w[0]; c.fhit = ok; c.table.splice(i, 1); }
      else { ok = f >= 2; if (ok) { c.happy++; c.tokens += f === 3 ? 2 : 1; c.table.splice(i, 1); } }
      c.log.push({ g: c.i, f, ok }); c.i++;
      if (c.i >= guests(c)) c.phase = "take";
      save(); return { ok, f, tokens: c.tokens, phase: c.phase };
    }
    function take(i) {
      const c = S.cur; if (!c || c.phase !== "take" || !c.table[i] || c.tokens <= 0) return null;
      const t = c.table.splice(i, 1)[0]; c.tokens--; const it = itemOf(t);
      S.got.push({ day: d(), ic: it[0], n: it[1] }); if (S.got.length > 30) S.got.shift(); save();
      return { it, tokens: c.tokens };
    }
    function finish() {
      const c = S.cur; if (!c || c.phase !== "take") return null;
      S.cur = null; S.n++; S.happy += c.happy;
      S.last = { day: d(), happy: c.happy, tokens: c.tokens, friend: c.friend, fhit: c.fhit }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.fhit ? 2 : 1, "clothswap");
      K.clock?.advance?.(150);
      K.rpg?.addXP?.(30 + c.happy * 15, L("옷 바꿔 입기 장터", "Clothing swap"));
      K.life?.add?.("fun", 10);
      K.emit("clothSwap", { happy: c.happy, tokens: c.tokens, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, pick = [], mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "clothswap"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("👕 옷 바꿔 입기 장터", "👕 Clothing swap market")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const desc = it => `${it[0]} ${P(it[1])} (${P(STYLE[it[2]])}, ${P(SEASON[it[3]])}, ${SIZE[it[4]]})`;
    const wantTx = w => L(`${STYLE[w[0]][0]} 느낌, ${SEASON[w[1]][0]}, ${SIZE[w[2]]} 치수`, `${STYLE[w[0]][1]} look, ${SEASON[w[1]][1]}, size ${SIZE[w[2]]}`);
    const line = b => { b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const c = S.cur;
      if (c && c.phase === "offer") {
        const isF = c.friend && c.i === 0, w = c.wants[c.i];
        parts.push(el("p", "sub", L(`교환권 ${c.tokens}장, 손님 ${c.i + 1}/${guests(c)}`, `${c.tokens} tickets, guest ${c.i + 1}/${guests(c)}`)));
        if (isF) parts.push(el("p", null, L(`${nm(c.friend)}도 한 벌 골라 달라고 한다. "나한테 어울리는 걸로!" `, `${nm(c.friend)} wants you to pick one too. "Something that suits me!" `) + P(FHINT[w[0]])));
        else { const g = GUESTS[c.gs[c.i - (c.friend ? 1 : 0)]]; parts.push(el("p", null, `${g[0]} ${P(g[1])}: ` + L(`"${wantTx(w)} 옷 있어요?"`, `"Anything ${wantTx(w)}?"`))); }
        c.table.forEach((t, i) => { const b = line(btn(desc(itemOf(t)), () => { const z = offer(i); note = isF ? (z.ok ? L("\"오, 딱 내 스타일이야.\" 거울 앞에서 한 바퀴 돈다.", "\"Oh, that's so me.\" A twirl in front of the mirror.") : L("\"음, 고마워.\" 조금 애매한 얼굴이다.", "\"Hm, thanks.\" A slightly unsure face.")) : z.ok ? (z.f === 3 ? L("딱 찾던 옷이래요! 교환권 두 장을 내민다.", "Exactly what they wanted! Two tickets for you.") : L("이거면 되겠다며 고맙다고 한다. 교환권 한 장.", "Good enough, they say thanks. One ticket.")) : L("고개를 갸웃하더니 다른 탁자로 간다.", "A puzzled look, and they wander off."); open(); })); b.dataset.offer = i; parts.push(b); });
        return frame(parts);
      }
      if (c && c.phase === "take") {
        parts.push(el("p", "sub", L(`장터가 끝나 간다. 교환권 ${c.tokens}장으로 남은 옷을 가져갈 수 있다.`, `The market is winding down. Use your ${c.tokens} tickets on what's left.`)));
        if (c.tokens > 0) c.table.forEach((t, i) => { const b = line(btn(desc(itemOf(t)), () => { const z = take(i); note = L(`${P(z.it[1])}, 새 주인을 만났다.`, `${P(z.it[1])} found a new owner.`); open(); })); b.dataset.take = i; parts.push(b); });
        const f = btn(L("🛍️ 정리하고 돌아가기", "🛍️ Pack up and head home"), () => { const z = finish(); note = L(`손님 ${z.happy}명이 새 옷을 안고 갔다.`, `${z.happy} guests left with new clothes.`); open(); }); f.dataset.finish = "1"; parts.push(f);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`장터 ${S.n}번, 옷 찾아 준 손님 ${S.happy}명, 데려온 옷 ${S.got.length}벌`, `${S.n} markets, ${S.happy} happy guests, ${S.got.length} items brought home`)));
      if (!isDay()) { parts.push(el("p", null, L("매달 첫째 토요일 13~17시, 은행동에서 안 입는 옷을 바꿔 입는 장터가 열려요.", "On the first Saturday of each month, 13:00-17:00, Eunhaeng-dong hosts a market for swapping clothes you no longer wear."))); return frame(parts); }
      if (S.key === key()) { parts.push(el("p", null, L("이번 달 장터는 다녀왔어요. 옷장이 조금 가벼워졌다.", "You've been this month. The closet feels lighter."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("장터는 13~17시.", "The market runs 13:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("은행동 원도심으로 가요. 옷 셋을 챙겨서.", "Head to old downtown Eunhaeng-dong with three items."))); return frame(parts); }
      parts.push(el("p", null, L(`내놓을 옷 셋을 고르세요 (${pick.length}/3).`, `Choose three items to bring (${pick.length}/3).`)));
      CLOSET.forEach((it, i) => { const on = pick.includes(i), b = line(btn((on ? "✅ " : "") + desc(it), () => { pick = on ? pick.filter(x => x !== i) : pick.length < 3 ? [...pick, i] : pick; open(); })); b.dataset.bring = i; parts.push(b); });
      const fs = friends();
      if (fs.length) { parts.push(el("p", "sub", L("같이 갈 친구 (골라도, 안 골라도 돼요)", "Bring a friend (optional)"))); const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      if (pick.length === 3) { const go = btn(L("👕 장터 들어가기", "👕 Enter the market"), () => { if (start(pick, mate)) { pick = []; mate = null; } open(); }); go.dataset.go = "1"; parts.push(go); }
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔄", color: "#9ad1a0", t: L("옷 바꿔 입기 장터", "Clothing swap"), m: L(`교환권 ${S.cur.tokens}장`, `${S.cur.tokens} tickets`), go: open, urgent: true };
      if (ANY || !isDay() || S.key === key() || h() >= 17) return null;
      return { ic: "🔄", color: "#9ad1a0", t: L("은행동 옷 바꿔 입기 장터", "Eunhaeng-dong clothing swap"), m: L("13~17시, 옷 셋 챙기기", "13:00-17:00, bring three items"), go: open };
    });
    K.clothSwap = { open, start, offer, take, finish, cur, item: itemOf, fit, friendStyle, CLOSET, get state() { return S; } };
  });
})();
