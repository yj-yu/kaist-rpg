/* campus-bakery.js: 🥐 은행동 빵집 원정. 은행동 동네(daeheung-eunhaeng-seonhwa, 260m)의 지어낸 빵집 '달빛제과'에 8~20시 줄을 선다. 하루 한 번.
   - 줄은 주말 40분, 평일 20분(시계가 간다). 줄 서는 동안 이야기 세 번: 같이 온 친구는 좋아하는 이야깃거리가 있어(이름으로 정해짐) 맞히면 우정 +2, 아니면 +1. 혼자면 앞사람이 빵 고르는 요령을 알려 준다.
   - 빵 다섯 가지는 시간이 갈수록 다 팔린다(딸기 시루는 11시, 소금빵은 14시...). 셋까지 골라 가방에 넣고(먹으면 체력), 같이 온 친구에게 하나 나눠 주면 우정 +2.
   이벤트 bakery {mate, wait, bought, cake}
   API: KRPG.bakery = {open(), queue(mate), talk(i), buy(ids), stock(), faveTopic(id), BREADS, state}  저장 "kaist.bakery.v1"  끄기 ?bakery=0, 시험 ?bakeryany=1(동네, 시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bakery=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.bakery.v1", ANY = /[?&]bakeryany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  let S = { day: -1, n: 0, cake: 0, kinds: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // id: [아이콘, 이름, 값, 체력, 다 팔리는 시각]
  const BREADS = {
    cake: ["🍓", ["딸기 시루 케이크", "Strawberry layer cake"], 28000, 80, 11],
    salt: ["🥐", ["소금빵", "Salt butter roll"], 3500, 35, 14],
    croq: ["🥟", ["튀김 고로케", "Fried croquette"], 2500, 40, 16],
    redbean: ["🍞", ["단팥빵", "Red bean bun"], 2000, 30, 19],
    cream: ["🧁", ["크림빵", "Cream bun"], 2500, 30, 20]
  };
  const TOPICS = { study: ["📚 요즘 듣는 수업", "📚 Classes this term"], food: ["🍜 대전 맛집", "🍜 Daejeon eats"], trip: ["🚆 가 보고 싶은 곳", "🚆 Dream trips"], home: ["🏡 고향 이야기", "🏡 Hometown stories"] };
  const TK = Object.keys(TOPICS);
  const hash = s => { let h = 11; for (const ch of String(s)) h = (h * 33 + ch.charCodeAt(0)) >>> 0; return h; };
  const faveTopic = id => TK[hash("bake" + id) % TK.length];
  const TIPS = [
    ["앞사람: \"딸기 시루는 아침에 안 오면 못 사요. 저는 세 번째 도전이에요.\"", "Person ahead: \"Come in the morning for the strawberry cake. This is my third try.\""],
    ["앞사람: \"소금빵은 나오자마자 먹어야 해요. 버스 타고 가면 반은 식어요.\"", "Person ahead: \"Eat the salt rolls right away. Half of them go cold on the bus.\""],
    ["앞사람: \"고로케는 봉투째 들고 다니면서 먹는 게 국룰이죠.\"", "Person ahead: \"Croquettes are meant to be eaten straight from the bag while walking.\""]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 10;
    const wd = () => K.clock?.calendar?.weekday ?? 1;
    const openNow = () => ANY || (h() >= 8 && h() < 20);
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const reg = () => { if (!K.bag?.ITEMS) return; for (const [k, b] of Object.entries(BREADS)) { const id = "bread_" + k; if (!K.bag.ITEMS[id]) K.bag.ITEMS[id] = { ic: b[0], n: b[1], price: 0, hp: b[3], d: [`체력 ${b[3]} 회복 (은행동 달빛제과)`, `Heals ${b[3]} HP (Dalbit Bakery)`] }; } };
    setTimeout(reg, 0);
    const stock = () => Object.keys(BREADS).filter(k => ANY || h() < BREADS[k][4]);
    let Q = null, dialog = null;
    function queue(mate) {
      if (Q || S.day === d() || !near() || !openNow()) return null;
      if (mate && !friends().includes(mate)) mate = null;
      const wait = (wd() === 0 || wd() === 6) ? 40 : 20;
      Q = { mate, wait, i: 0, good: 0, phase: "talk" }; S.day = d(); save();
      return Q;
    }
    function talk(topic) {
      if (!Q || Q.phase !== "talk") return null;
      let r;
      if (Q.mate) { if (!TOPICS[topic]) return null; const ok = faveTopic(Q.mate) === topic; K.bonds?.add?.(Q.mate, ok ? 2 : 1, "bakery"); if (ok) Q.good++; r = { ok }; }
      else r = { tip: TIPS[Q.i % TIPS.length] };
      K.clock?.advance?.(Math.round(Q.wait / 3));
      Q.i++; if (Q.i >= 3) Q.phase = "buy";
      return r;
    }
    function buy(ids) {
      if (!Q || Q.phase !== "buy") return null;
      const av = stock(); ids = [...new Set(ids || [])].filter(k => av.includes(k)).slice(0, 3);
      const cost = ids.reduce((a, k) => a + BREADS[k][2], 0);
      if (ids.length && K.wallet && !K.wallet.spend?.(cost, L("달빛제과 빵", "Dalbit Bakery bread"))) return { poor: true };
      reg(); const q = Q; Q = null;
      const shared = q.mate && ids.length ? ids[ids.length - 1] : null;
      ids.forEach((k, i) => { S.kinds[k] = (S.kinds[k] || 0) + 1; if (!(shared && i === ids.length - 1)) K.bag?.add?.("bread_" + k, 1); });
      const cake = ids.includes("cake"); S.n++; if (cake) S.cake++; save();
      if (shared) K.bonds?.add?.(q.mate, 2, "bakery");
      K.rpg?.addXP?.(15 + (cake ? 10 : 0), L("빵집 원정", "Bakery run"));
      K.life?.add?.("fun", 10);
      K.emit("bakery", { mate: q.mate, wait: q.wait, bought: ids, cake });
      return { ids, cost, cake, shared, mate: q.mate, good: q.good };
    }
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bakery"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🥐 은행동 달빛제과", "🥐 Dalbit Bakery, Eunhaeng-dong"));
    function talkView(last) {
      const parts = [title(), el("p", "sub", L(`줄 ${Q.wait}분, 이야기 ${Q.i + 1}/3`, `${Q.wait} min line, chat ${Q.i + 1}/3`))];
      if (last) parts.push(el("p", "say", last));
      if (Q.mate) {
        parts.push(el("p", null, L(`같이 온 ${emo(Q.mate)} ${nm(Q.mate)}. 줄이 길다. 무슨 이야기를 할까?`, `In line with ${emo(Q.mate)} ${nm(Q.mate)}. What to talk about?`)));
        for (const k of TK) { const b = btn(P(TOPICS[k]), () => { const r = talk(k); if (!r) return; const line = r.ok ? L(`${nm(Q?.mate || "")}: "어, 그 얘기 나 진짜 좋아해!" 눈이 반짝인다.`, `${nm(Q?.mate || "")}: "Oh, I love this topic!" Their eyes light up.`) : L("고개를 끄덕이며 들어 준다. 나쁘지 않다.", "They nod along. Not bad."); next(line); }); b.dataset.topic = k; b.style.cssText += ";display:block;width:100%;text-align:left;margin:4px 0"; parts.push(b); }
      } else {
        parts.push(el("p", null, L("혼자 줄을 섰다. 앞사람이 말을 건다.", "You're in line alone. The person ahead strikes up a chat.")));
        const b = btn(L("👂 들어 보기", "👂 Listen"), () => { const r = talk(); if (r) next(P(r.tip)); }); b.dataset.topic = "listen"; parts.push(b);
      }
      frame(parts);
    }
    function next(line) { if (Q.phase === "buy") buyView(line); else talkView(line); }
    function buyView(line) {
      const parts = [title()]; if (line) parts.push(el("p", "say", line));
      parts.push(el("p", null, L("드디어 차례다! 셋까지 골라요.", "Your turn at last! Pick up to three.")));
      const av = stock(), pick = new Set(), sum = el("p", "sub", "");
      const upd = () => { sum.textContent = L(`고른 것 ${pick.size}/3, ${[...pick].reduce((a, k) => a + BREADS[k][2], 0).toLocaleString()}원`, `${pick.size}/3 picked, ₩${[...pick].reduce((a, k) => a + BREADS[k][2], 0).toLocaleString()}`); };
      for (const [k, b] of Object.entries(BREADS)) {
        const sold = !av.includes(k), x = btn(`${b[0]} ${P(b[1])}  ${b[2].toLocaleString()}${L("원", " won")}` + (sold ? L("  (다 팔림)", "  (sold out)") : ""), () => { if (sold) return; if (pick.has(k)) pick.delete(k); else if (pick.size < 3) pick.add(k); x.style.outline = pick.has(k) ? "2px solid #f2cc8f" : ""; upd(); });
        x.dataset.bread = k; x.disabled = sold; x.style.cssText += ";display:block;width:100%;text-align:left;margin:4px 0" + (sold ? ";opacity:.45" : ""); parts.push(x);
      }
      upd(); parts.push(sum);
      const go = btn(L("💳 계산하기", "💳 Pay"), () => { const r = buy([...pick]); if (!r) return; if (r.poor) return K.toast?.(L("돈이 모자라요.", "Not enough money.")); doneView(r); }); go.id = "bakery-pay"; parts.push(go);
      frame(parts);
    }
    function doneView(r) {
      const parts = [title()], h3 = el("h3", null, r.ids.length ? L("🛍️ 빵 봉투가 묵직하다", "🛍️ A heavy bag of bread") : L("빈손으로 나왔다", "Left empty-handed")); h3.id = "bakery-done"; parts.push(h3);
      if (r.ids.length) parts.push(el("p", null, r.ids.map(k => BREADS[k][0] + " " + P(BREADS[k][1])).join(", ") + L(` (${r.cost.toLocaleString()}원), 가방에 넣었다.`, ` (₩${r.cost.toLocaleString()}), into your bag.`)));
      if (r.cake) parts.push(el("p", null, L("딸기 시루를 손에 넣었다! 상자를 든 손이 조심스러워진다.", "You got the strawberry cake! You carry the box very carefully.")));
      if (r.shared) parts.push(el("p", null, L(`${nm(r.mate)}에게 ${P(BREADS[r.shared][1])} 하나를 건넸다. 둘이 가게 앞에서 바로 한 입씩. 우정 +2`, `You hand ${nm(r.mate)} a ${P(BREADS[r.shared][1])}. You both take a bite right outside. +2 friendship`)));
      frame(parts);
    }
    function open() {
      if (Q) return Q.phase === "buy" ? buyView() : talkView();
      const parts = [title()];
      if (S.day === d()) { parts.push(el("p", null, L("오늘은 이미 다녀왔어요. 빵은 내일 또 구워요.", "You've been today. They bake again tomorrow."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 동네에 있어요. 버스나 도시철도로 가요.`, `It's in ${pname()}. Take a bus or the metro.`))); const t = btn(L("🚌 버스 노선 보기", "🚌 Bus routes"), () => { dialog.close(); K.transit?.open?.(); }); parts.push(t); return frame(parts); }
      if (!openNow()) { parts.push(el("p", null, L("아침 8시부터 저녁 8시까지 열어요. 인기 빵은 일찍 다 팔려요.", "Open 8 a.m. to 8 p.m. Popular breads sell out early."))); return frame(parts); }
      const wait = (wd() === 0 || wd() === 6) ? 40 : 20;
      parts.push(el("p", null, L(`가게 앞 줄이 골목을 돈다. 기다리면 ${wait}분쯤. 지금까지 ${S.n}번 왔어요.`, `The line wraps around the corner. About ${wait} minutes. Visits so far: ${S.n}.`)));
      let mate = null; const fs = friends();
      if (fs.length) { const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px"; for (const id of fs.slice(0, 8)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { mate = mate === id ? null : id; box.querySelectorAll("button").forEach(x => x.style.outline = x.dataset.mate === mate ? "2px solid #f2cc8f" : ""); }); b.dataset.mate = id; box.append(b); } parts.push(el("p", "sub", L("같이 줄 설 친구(안 골라도 돼요)", "Friend to wait with (optional)")), box); }
      const go = btn(L("🚶 줄 서기", "🚶 Join the line"), () => { if (queue(mate)) talkView(); }); go.id = "bakery-go"; go.style.marginTop = "8px"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (Q) return { ic: "🥐", color: "#c9894a", t: L("빵집 줄 서는 중", "In the bakery line"), m: Q.phase === "buy" ? L("차례가 왔다", "It's your turn") : L(`이야기 ${Q.i + 1}/3`, `Chat ${Q.i + 1}/3`), go: () => open() };
      if (ANY || S.day === d() || !openNow() || !near()) return null;
      return { ic: "🥐", color: "#c9894a", t: L("달빛제과 빵집", "Dalbit Bakery"), m: h() < 11 ? L("딸기 시루가 아직 남았다", "Strawberry cake still in stock") : L("오늘 빵 사 갈까", "Grab some bread today"), go: () => open() };
    });
    K.bakery = { open, queue, talk, buy, stock, faveTopic, BREADS, get state() { return S; }, get q() { return Q; } };
  });
})();
