/* campus-undermall.js: 🧭 지하상가 길 안내. 은행동, 선화 동네(260m) 지하상가 입구에서 10~21시, 하루 한 번.
   - 길 잃은 사람(지어낸 인물 넷 중 하루 하나)이 가게 이름으로 만날 곳을 말한다. 먼저 입구 안내도에서 가게마다 몇 번 출구인지 본다.
   - 안내도를 닫으면 갈림길이 나온다. 표지판마다 출구 번호 범위가 적혀 있다. 맞는 쪽을 골라 출구까지(갈림길 셋 안팎).
   - 틀린 길로 들면 되돌아오고 시간이 5분 든다. 한 번도 안 틀리면 완벽. 고마움의 표시(작은 간식)와 XP.
   이벤트 underMall {who, wrong, perfect, n}
   API: KRPG.underMall = {open(), start(), board(), turn(i), CLIENTS, SHOPS, state}  저장 "kaist.undermall.v1"  끄기 ?undermall=0, 시험 ?undermallany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]undermall=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.undermall.v1", ANY = /[?&]undermallany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa", EXITS = 12;
  // 길 잃은 사람: [얼굴, 이름, 첫말, 고마움]
  const CLIENTS = [
    ["👵", ["장바구니 든 할머니", "A grandma with a shopping cart"], ["\"손녀랑 {shop} 앞에서 만나기로 했는데, 여기가 다 똑같이 생겨서...\"", "\"I'm meeting my granddaughter at {shop}, but everything down here looks the same...\""], ["\"아이고, 우리 손녀 저기 있네! 이거 하나 받아요.\"", "\"Oh, there's my granddaughter! Here, take this.\""]],
    ["🧳", ["캐리어 끄는 여행자", "A traveler with a suitcase"], ["\"기차 시간 전에 {shop} 들렀다 가려고요. 출구를 못 찾겠어요.\"", "\"I want to stop by {shop} before my train. I can't find the exit.\""], ["\"덕분에 기차 안 놓치겠어요! 이거 대전 기념으로 드릴게요.\"", "\"Now I won't miss my train! Take this, a little Daejeon souvenir.\""]],
    ["🧒", ["엄마를 잃은 아이", "A kid who lost their mom"], ["\"엄마가... {shop} 앞에서 기다리랬는데...\"", "\"Mom said... to wait in front of {shop}...\""], ["\"엄마!\" 아이 엄마가 몇 번이고 고개를 숙인다. 아이가 사탕을 쥐여 준다.", "\"Mom!\" The mother bows again and again. The kid presses a candy into your hand."]],
    ["🧑‍💼", ["면접 가는 사람", "Someone heading to an interview"], ["\"면접 장소가 {shop} 쪽 출구로 나가면 바로래요. 10분 남았어요!\"", "\"The interview is right outside the exit by {shop}. I have ten minutes!\""], ["\"늦지 않았어요! 붙으면 꼭 한턱낼게요. 일단 이거라도.\"", "\"Made it! If I pass, I owe you a meal. Take this for now.\""]]
  ];
  const SHOPS = [["🌷 꽃집", "🌷 Flower shop"], ["👟 신발 가게", "👟 Shoe store"], ["🧦 양말 가게", "🧦 Sock stand"], ["📱 휴대폰 수리점", "📱 Phone repair"], ["🍡 떡집", "🍡 Rice-cake shop"], ["👓 안경점", "👓 Optician"], ["🎀 머리핀 가게", "🎀 Hairpin stall"], ["☕ 작은 카페", "☕ Tiny café"]];
  let S = { day: -1, n: 0, perfect: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const openNow = () => ANY || (h() >= 10 && h() < 21);
    const doneToday = () => S.day === d();
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.mall_snack) K.bag.ITEMS.mall_snack = { ic: "🍬", n: ["고마움의 간식", "Thank-you snack"], price: 0, hp: 10, d: ["길을 찾아 준 사람이 쥐여 준 간식. HP +10.", "A snack from someone you helped find their way. HP +10."] }; };
    setTimeout(reg, 0);
    // 오늘의 판: 의뢰인, 안내도(가게 넷과 출구 번호), 목표, 갈림길 표지
    let R = null;
    function make() {
      const r = mix("mall:" + d()), ci = r % CLIENTS.length;
      const shops = [], used = new Set();
      for (let i = 0; shops.length < 4; i++) { const k = mix(`ms:${d()}:${i}`) % SHOPS.length; if (!used.has(k)) { used.add(k); shops.push(k); } }
      const exits = [], ue = new Set();
      for (let i = 0; exits.length < 4; i++) { const e = 1 + mix(`me:${d()}:${i}`) % EXITS; if (!ue.has(e)) { ue.add(e); exits.push(e); } }
      const ti = (r >>> 5) % 4;
      return { day: d(), ci, shops, exits, ti, target: exits[ti], lo: 1, hi: EXITS, wrong: 0, step: 0, seen: false, done: false, opts: null };
    }
    // 지금 범위를 둘이나 셋으로 나눈 표지판
    function split() {
      const n = R.hi - R.lo + 1, k = n >= 6 ? 3 : 2, out = [];
      let a = R.lo;
      for (let i = 0; i < k; i++) { const sz = Math.floor(n / k) + (i < n % k ? 1 : 0); out.push([a, a + sz - 1]); a += sz; }
      const s = mix(`mo:${d()}:${R.step}`) % out.length;
      R.opts = out.slice(s).concat(out.slice(0, s));
    }
    function start() {
      if (doneToday() || !near() || !openNow()) return null;
      R = make(); return R;
    }
    function board() { if (!R || R.done) return null; R.seen = true; split(); return R.opts; }
    function turn(i) {
      if (!R || R.done || !R.seen || !R.opts?.[i]) return null;
      const [a, b] = R.opts[i], good = R.target >= a && R.target <= b;
      if (!good) { R.wrong++; K.clock?.advance?.(5); return { good: false, range: [a, b] }; }
      R.lo = a; R.hi = b; R.step++;
      if (a === b) return finish();
      split(); return { good: true, range: [a, b] };
    }
    function finish() {
      R.done = true;
      const perfect = R.wrong === 0;
      S.day = d(); S.n++; if (perfect) S.perfect++; S.last = { ci: R.ci, wrong: R.wrong }; save();
      reg(); K.bag?.add?.("mall_snack", 1);
      K.clock?.advance?.(15);
      K.life?.add?.("social", 8); K.life?.add?.("fun", 5);
      K.rpg?.addXP?.(perfect ? 45 : Math.max(20, 40 - R.wrong * 5), L("지하상가 길 안내", "Underground mall guide"));
      K.emit("underMall", { who: R.ci, wrong: R.wrong, perfect, n: S.n });
      return { good: true, end: true, perfect, wrong: R.wrong };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (doneToday() || !openNow() || !near()) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      return q ? { ic: "🧭", color: "#90be6d", t: L("지하상가에서 길 잃은 사람", "Someone lost in the underground mall"), m: L("입구 안내도부터 보고 출구까지 데려다주기", "Check the entrance map, then lead them to the exit"), x: q.x, z: q.z, place: pname(), go: () => open() } : null;
    });
    // 화면
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "undermall"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const say = t => el("p", "say", t);
    const shopName = i => P(SHOPS[R.shops[i]]);
    function open(last) {
      const parts = [el("h2", null, L("🧭 지하상가 길 안내", "🧭 Underground mall guide"))];
      if (last) parts.push(last);
      if (R && R.day !== d() && !R.done) R = null;
      if (!R || (R.done && !last)) {
        if (doneToday()) { parts.push(el("p", null, L(`오늘은 이미 길을 안내했어요. 지금까지 ${S.n}명, 한 번도 안 헤맨 날 ${S.perfect}번.`, `You've already helped someone today. ${S.n} people so far, ${S.perfect} without a wrong turn.`))); return frame(parts); }
        if (!near()) { parts.push(el("p", null, L(`${pname()} 쪽 지하상가 입구에서 열어요. 10~21시.`, `Open this at the underground mall entrance near ${pname()}. 10:00-21:00.`))); return frame(parts); }
        if (!openNow()) { parts.push(el("p", null, L("지하상가는 10~21시에 열어요.", "The underground mall is open 10:00-21:00."))); return frame(parts); }
        if (!start()) return frame(parts);
      }
      if (R.done) return frame(parts);
      const c = CLIENTS[R.ci];
      if (!R.seen) {
        parts.push(el("p", null, `${c[0]} ${P(c[1])}: ${P(c[2]).replace("{shop}", shopName(R.ti))}`));
        parts.push(el("p", "sub", L("입구 안내도. 잘 봐 두세요, 안으로 들어가면 다시 못 봐요.", "The entrance map. Memorize it, you won't see it once you're inside.")));
        const ul = el("div"); ul.id = "undermall-board"; ul.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:6px 0";
        for (let i = 0; i < 4; i++) ul.append(el("div", null, `${shopName(i)} → ${L(`${R.exits[i]}번 출구`, `Exit ${R.exits[i]}`)}`));
        parts.push(ul);
        const b = btn(L("🚶 안으로 들어가기", "🚶 Head inside"), () => { board(); open(); }); b.dataset.step = "go"; parts.push(b);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`갈림길 ${R.step + 1}. ${c[0]} 뒤를 따라온다. 어느 쪽으로?`, `Junction ${R.step + 1}. ${c[0]} follows behind you. Which way?`)));
      const arrows = ["⬅️", "⬆️", "➡️"];
      R.opts.forEach(([a, b], i) => { const t = a === b ? L(`${a}번 출구`, `Exit ${a}`) : L(`${a}~${b}번 출구`, `Exits ${a}-${b}`); const x = btn(`${arrows[R.opts.length === 2 ? i * 2 : i]} ${t}`, () => { const r = turn(i); if (!r) return; if (r.end) { const p = el("div"); p.id = "undermall-done"; p.append(say(P(c[3])), el("p", "sub", r.perfect ? L("🧭 한 번도 안 헤맸다! 🍬 간식을 받았다.", "🧭 Not a single wrong turn! 🍬 Got a snack.") : L(`🧭 ${r.wrong}번 되돌아왔지만 도착했다. 🍬 간식을 받았다.`, `🧭 Backtracked ${r.wrong} time(s), but you made it. 🍬 Got a snack.`))); return open(p); } open(say(r.good ? L("표지판이 맞다. 조금 더 가면 또 갈림길.", "Right sign. Another junction ahead.") : L("막다른 옷 가게 골목이다. 되돌아왔다.", "A dead-end aisle of clothes shops. You head back."))); }); x.dataset.turn = i; x.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(x); });
      parts.push(el("p", "sub", L("💭 어디서 만나기로 했더라? 안내도에서 본 번호를 떠올려 봐요.", "💭 Where were they meeting again? Recall the number from the map.")));
      frame(parts);
    }
    K.underMall = { open, start, board, turn, CLIENTS, SHOPS, get round() { return R; }, get state() { return S; } };
  });
})();
