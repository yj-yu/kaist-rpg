/* campus-sweetpotato.js: 🍠 겨울 군고구마 노점. 12~2월 토, 일 17~21시, 유성 온천 거리(yuseong-center) 300m, 주마다 한 번.
   - 은퇴한 노점 할아버지(지어낸 인물)가 주말마다 드럼통을 빌려준다. 생고구마를 사서(개당 500원) 굽고 팔아요(따끈한 것 1,500원).
   - 저녁을 20분씩 열두 칸으로 나눈다. 칸마다 드럼통에 0, 4, 8개를 넣는다. 넣은 건 다음 칸에 다 구워진다.
   - 손님은 칸마다 온다(오늘 기온과 시간대, 퇴근길 18~19시와 늦은 저녁 20시 반에 몰림). 따끈한 것부터 사고, 식은 건 반값에 반만 산다.
   - 따끈한 것은 한 칸 지나면 식고, 식은 건 한 칸 더 지나면 못 판다(내가 먹음). 남은 생고구마는 반값에 할아버지가 사 준다.
   - 친구와 오면 친구가 호객해서 손님이 20% 늘어난다. 우정 +1, 이만 원 넘게 남기면 +1 더(why sweetpotato).
   - demand(seed, i, friend)와 step(st, put, n) 순수 함수.
   이벤트 sweetPotato {sold, profit, friend, first}
   API: KRPG.sweetPotato = {open(), start(friend, buy), put(k), cur(), demand, step, BUYS, state}  저장 "kaist.sweetpotato.v1"  끄기 ?sweetpotato=0, 시험 ?sweetpotatoany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sweetpotato=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.sweetpotato.v1", ANY = /[?&]sweetpotatoany=1\b/.test(location.search), PLACE = "yuseong-center";
  const COST = 500, HOT = 1000, WARM = 500, SLOTS = 12, DRUM = 8, BUYS = [30, 50, 70];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 시간대 무게: 17:00부터 20분 칸 열둘
  const CURVE = [0.5, 0.7, 0.9, 1.3, 1.5, 1.3, 1.0, 0.8, 0.9, 1.2, 1.0, 0.6];
  const tempOf = seed => -8 + mix(seed + "t") % 13; // -8~4도
  function demand(seed, i, friend) {
    const t = tempOf(seed), base = 1.5 + (4 - t) * 0.3;
    const jitter = (mix(seed + "d" + (i * 7919 + i)) % 3) - 1;
    return Math.max(0, Math.round(base * CURVE[i] * (friend ? 1.2 : 1)) + jitter);
  }
  // st = {raw, drum, hot, warm, sold, cash, lost}. put: 이번 칸에 넣을 개수, n: 이번 칸 손님
  function step(st, put, n) {
    const s = { ...st };
    const ready = s.drum; s.drum = Math.min(put, s.raw, DRUM); s.raw -= s.drum;
    s.hot += ready;
    const a = Math.min(n, s.hot); s.hot -= a; s.sold += a; s.cash += a * HOT;
    const left = n - a, b = Math.min(Math.floor(left / 2), s.warm); s.warm -= b; s.sold += b; s.cash += b * WARM;
    s.lost += s.warm; s.warm = s.hot; s.hot = 0;
    return s;
  }
  let S = { key: null, n: 0, best: 0, total: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 18, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || ([12, 1, 2].includes(cal().month) && (cal().weekday === 6 || cal().weekday === 0));
    const isTime = () => ANY || (isDay() && h() >= 17 && h() < 21);
    const key = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300; };
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.roasted_potato) K.bag.ITEMS.roasted_potato = { ic: "🍠", n: ["군고구마", "Roasted sweet potato"], price: 0, hp: 12, d: ["노점 드럼통에서 갓 나온 군고구마. 먹으면 기운이 난다.", "Fresh from the street drum. Eat it for a boost."] }; };
    setTimeout(reg, 0);
    const band = n => n <= 2 ? L("한산", "quiet") : n <= 5 ? L("보통", "steady") : n <= 8 ? L("붐빔", "busy") : L("줄 섬", "a line");
    function start(friend, buy) {
      if (S.cur || S.key === key() || !near() || !isTime() || !BUYS.includes(buy)) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const cost = buy * COST;
      if (K.wallet && !K.wallet.spend(cost, L("군고구마 생고구마", "Raw sweet potatoes"))) return { broke: true };
      S.cur = { seed: "sp" + key(), i: 0, friend, buy, st: { raw: buy, drum: 0, hot: 0, warm: 0, sold: 0, cash: 0, lost: 0 }, log: [] };
      S.key = key(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function put(k) {
      const c = S.cur; if (!c || ![0, 4, 8].includes(k)) return null;
      const n = demand(c.seed, c.i, !!c.friend);
      const before = c.st; c.st = step(c.st, k, n); c.log.push([k, n, c.st.sold - before.sold]); c.i++;
      K.clock?.advance?.(20);
      if (c.i >= SLOTS) return { n, done: end() };
      save(); return { n, sold: c.st.sold - before.sold };
    }
    function end() {
      const c = S.cur, st = c.st; S.cur = null; S.n++;
      // 드럼통에 남은 것과 따끈한 것, 식은 것은 가방으로(최대 3), 생고구마는 반값에 되팔기
      const take = Math.min(3, st.drum + st.hot + st.warm), back = Math.floor(st.raw * COST / 2);
      const earn = st.cash + back, profit = earn - c.buy * COST;
      if (earn > 0) K.wallet?.earn?.(earn, L("군고구마 노점", "Sweet potato stall"));
      if (take) { reg(); K.bag?.add?.("roasted_potato", take); }
      if (profit > S.best) S.best = profit; S.total += st.sold;
      S.last = { day: d(), sold: st.sold, profit, friend: c.friend, lost: st.lost, take }; save();
      if (c.friend) K.bonds?.add?.(c.friend, profit >= 20000 ? 2 : 1, "sweetpotato");
      K.rpg?.addXP?.(35 + Math.min(60, Math.floor(st.sold * 1.5)), L("군고구마 노점", "Sweet potato stall"));
      K.life?.add?.("fun", 8);
      K.emit("sweetPotato", { sold: st.sold, profit, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sweetpotato"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🍠 유성 군고구마 노점", "🍠 Yuseong sweet potato stall")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const won = n => K.wallet?.won?.(n) || L(`${n}원`, `₩${n}`);
    const clock = i => { const m = 17 * 60 + i * 20; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`; };
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const c = S.cur;
      if (c) {
        const st = c.st, nx = demand(c.seed, c.i, !!c.friend);
        parts.push(el("p", "sub", L(`${clock(c.i)}, ${c.i + 1}/${SLOTS}칸. 오늘 ${tempOf(c.seed)}도. 판 것 ${st.sold}개, ${won(st.cash)}`, `${clock(c.i)}, slot ${c.i + 1}/${SLOTS}. ${tempOf(c.seed)}°C today. Sold ${st.sold}, ${won(st.cash)}`)));
        parts.push(el("p", null, L(`생고구마 ${st.raw}개, 드럼통 안 ${st.drum}개(다음 칸에 익음), 식은 것 ${st.warm}개. 이번 칸 손님: ${band(nx)}` + (c.i < SLOTS - 1 ? `, 다음 칸: ${band(demand(c.seed, c.i + 1, !!c.friend))}` : ""), `Raw ${st.raw}, in the drum ${st.drum} (ready next slot), cooling ${st.warm}. Customers this slot: ${band(nx)}` + (c.i < SLOTS - 1 ? `, next slot: ${band(demand(c.seed, c.i + 1, !!c.friend))}` : ""))));
        if (c.friend && c.i === 0) parts.push(el("p", "letter", L(`${nm(c.friend)}: "내가 목청은 좋잖아. 군고구마 왔어요오!"`, `${nm(c.friend)}: "I've got the lungs for this. Hot sweet potatoes heeere!"`)));
        [0, 4, 8].forEach(k => { const b = btn(k ? L(`🔥 ${k}개 넣기`, `🔥 Put in ${k}`) : L("⏳ 이번엔 안 넣기", "⏳ Skip this round"), () => { const z = put(k); if (!z) return; note = z.done ? L(`장사 끝! ${z.done.sold}개 팔고 ${z.done.profit >= 0 ? "남은 돈" : "모자란 돈"} ${won(Math.abs(z.done.profit))}. 할아버지가 드럼통 불을 끄며 웃는다.`, `Closing time! Sold ${z.done.sold}, ${z.done.profit >= 0 ? "profit" : "loss"} ${won(Math.abs(z.done.profit))}. Grandpa smiles while putting out the drum.`) : L(`손님 ${z.n}명, ${z.sold}개 팔았다.`, `${z.n} customers, sold ${z.sold}.`); open(); }); b.dataset.put = k; if (k > st.raw) b.disabled = true; parts.push(b); });
        parts.push(el("p", "sub", L("넣은 건 다음 칸에 익어요. 따끈한 건 한 칸 지나면 식고, 식은 건 반값에 반만 팔려요.", "What you put in is ready next slot. Hot ones cool after a slot; cooled ones sell at half price to half the crowd.")));
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`장사 ${S.n}번, 판 군고구마 ${S.total}개, 최고 ${won(Math.max(0, S.best))}`, `${S.n} nights, ${S.total} sold, best ${won(Math.max(0, S.best))}`)));
      if (!isDay()) { parts.push(el("p", null, L("12~2월 주말 17~21시, 유성 온천 거리에서 할아버지 드럼통을 빌려 군고구마를 팔아요.", "Weekends from December to February, 17:00-21:00, borrow grandpa's drum and sell sweet potatoes on the Yuseong spa street."))); return frame(parts); }
      if (S.key === key()) { parts.push(el("p", null, L("이번 주 장사는 끝. 손끝에 아직 숯 냄새가 남아 있다.", "This week's stall is done. Your fingers still smell of charcoal."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("노점은 17~21시.", "The stall runs 17:00-21:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("유성 온천 거리로 가요. 족욕장 옆이 할아버지 자리예요.", "Head to the Yuseong spa street. Grandpa's spot is by the foot bath."))); return frame(parts); }
      const seed = "sp" + key();
      parts.push(el("p", null, L(`오늘 ${tempOf(seed)}도. 할아버지: "추울수록 잘 팔려. 퇴근길이랑 늦은 저녁에 몰리고. 얼마나 사 갈 텨?" (생고구마 개당 ${COST}원, 따끈한 것 ${HOT}원)`, `${tempOf(seed)}°C today. Grandpa: "The colder, the better it sells. Rush hour and late evening get busy. How many you buying?" (Raw ${COST} each, hot ones ${HOT})`)));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      BUYS.forEach(n => { const b = btn(L(`🍠 ${n}개 사서 시작(${won(n * COST)})`, `🍠 Buy ${n} and start (${won(n * COST)})`), () => { const z = start(mate, n); if (z?.broke) note = L("지갑이 모자라요.", "Not enough money."); else if (z) mate = null; open(); }); b.dataset.buy = n; parts.push(b); });
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🍠", color: "#c9783e", t: L("군고구마 노점", "Sweet potato stall"), m: clock(S.cur.i), go: open, urgent: true };
      if (ANY || !isDay() || S.key === key() || h() >= 21) return null;
      return { ic: "🍠", color: "#c9783e", t: L("유성 군고구마 노점", "Yuseong sweet potato stall"), m: L("17~21시", "17:00-21:00"), go: open };
    });
    K.sweetPotato = { open, start, put, cur, demand, step, BUYS, tempOf, get state() { return S; } };
  });
})();
