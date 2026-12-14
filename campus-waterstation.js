/* campus-waterstation.js: 🥤 갑천 마라톤 급수대 봉사. 월평 갈마(wolpyeong-galma) 300m, 4월과 10월 둘째 일요일 8~11시.
   - 주자가 여섯 무리로 지나간다(선두, 빠른 무리, 중간 둘, 느린 무리, 걷는 분들). 무리마다 물, 이온 음료, 젖은 스펀지 바라는 수가 다르다.
   - 그날 기온(seed, 예보로 미리 보임)이 높으면 스펀지와 물이 늘고, 쌀쌀하면 스펀지는 거의 안 찾는다.
   - 무리가 오기 전 따르기 세 번(친구와 오면 네 번). 한 번에 한 가지를 6컵. 탁자는 30컵까지(넘치면 버림).
   - 무리가 지나가면 serve(stock, want)로 있는 만큼 집어 간다(순수). 모자라면 놓친 주자, 남은 건 다음 무리로 넘어간다.
   - 진행 요원이 다음 무리를 미리 알려 준다. 끝에 남은 컵은 버린 컵.
   - 받은 주자 비율 90% 이상이면 최고의 급수대. 봉사 시간은 volunteerhours RULES로 3시간. 친구 우정 +1, 90%면 +1 더(why water).
   이벤트 waterStation {rate, waste, friend, first}
   API: KRPG.waterStation = {open(), start(friend), pour(k), pass(), cur(), serve, wave(seed, i), state}  저장 "kaist.waterstation.v1"  끄기 ?waterstation=0, 시험 ?waterstationany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]waterstation=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.waterstation.v1", ANY = /[?&]waterstationany=1\b/.test(location.search), PLACE = "wolpyeong-galma", CUP = 6, CAP = 30;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const KINDS = [["💧", ["물", "Water"]], ["🧃", ["이온 음료", "Sports drink"]], ["🧽", ["스펀지", "Sponge"]]];
  // [이름, 바라는 수 기본(물, 이온, 스펀지)]
  const WAVES = [[["선두 무리", "Lead pack"], [3, 2, 1]], [["빠른 무리", "Fast group"], [7, 5, 3]], [["중간 무리", "Middle pack"], [9, 7, 4]], [["중간 무리 둘째", "Second middle pack"], [9, 7, 4]], [["느린 무리", "Slower runners"], [7, 5, 3]], [["걷는 분들", "Walkers"], [5, 3, 1]]];
  const TEMP = [["쌀쌀함 9도", "Chilly, 9°C"], 0], HOT = [["더움 27도", "Hot, 27°C"], 2], MILD = [["선선함 17도", "Mild, 17°C"], 1];
  const temp = seed => [TEMP, MILD, HOT][mix(seed + "t") % 3];
  // 기온에 따라 바뀐 바람: 더우면 물 +2, 스펀지 x2, 쌀쌀하면 스펀지 0, 이온 -1
  const wave = (seed, i) => { const t = temp(seed)[1], b = WAVES[i][1], j = mix(seed + "w" + (i * 7919 + i)) % 3 - 1; return [Math.max(0, b[0] + (t === 2 ? 2 : 0) + j), Math.max(0, b[1] - (t === 0 ? 1 : 0)), t === 2 ? b[2] * 2 : t === 0 ? 0 : b[2]]; };
  const serve = (stock, want) => { const got = stock.map((s, k) => Math.min(s, want[k])); return { got, left: stock.map((s, k) => s - got[k]), miss: want.map((w, k) => w - got[k]) }; };
  let S = { key: null, n: 0, best: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 9, cal = () => K.clock?.calendar || {};
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || ([4, 10].includes(cal().month) && cal().weekday === 0 && (cal().date || 0) >= 8 && (cal().date || 0) <= 14);
    const isTime = () => ANY || (isDay() && h() >= 8 && h() < 11);
    const key = () => ANY ? "any" + d() : `${cal().year}-${cal().month}`;
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300; };
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function start(friend) {
      if (S.cur || S.key === key() || !near() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { seed: "ws" + key(), friend, i: 0, stock: [0, 0, 0], pours: friend ? 4 : 3, got: 0, want: 0, spill: 0 };
      S.key = key(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pour(k) {
      const c = S.cur; if (!c || c.pours <= 0 || !KINDS[k]) return null;
      const room = CAP - c.stock.reduce((a, b) => a + b, 0), add = Math.min(CUP, room); c.spill += CUP - add; c.stock[k] += add; c.pours--; save();
      return { stock: c.stock.slice(), spilled: CUP - add };
    }
    function pass() {
      const c = S.cur; if (!c) return null;
      const want = wave(c.seed, c.i), r = serve(c.stock, want);
      c.stock = r.left; c.got += r.got.reduce((a, b) => a + b, 0); c.want += want.reduce((a, b) => a + b, 0);
      c.i++; c.pours = c.friend ? 4 : 3; save();
      const out = { want, got: r.got, miss: r.miss };
      if (c.i >= WAVES.length) out.done = end();
      return out;
    }
    function end() {
      const c = S.cur; S.cur = null; S.n++;
      const rate = c.want ? Math.round(c.got / c.want * 100) : 100, waste = c.stock.reduce((a, b) => a + b, 0) + c.spill;
      S.best = Math.max(S.best, rate); S.last = { day: d(), rate, waste, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, rate >= 90 ? 2 : 1, "water");
      K.clock?.advance?.(150);
      K.rpg?.addXP?.(30 + Math.round(rate * 0.8), L("마라톤 급수대", "Marathon water station"));
      K.life?.add?.("social", 8);
      K.emit("waterStation", { rate, waste, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "waterstation"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🥤 갑천 마라톤 급수대", "🥤 Gapcheon marathon water station")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const tri = a => a.map((v, k) => `${KINDS[k][0]}${v}`).join(" ");
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const c = S.cur;
      if (c) {
        const t = temp(c.seed), w = WAVES[c.i];
        parts.push(el("p", "sub", L(`오늘 ${t[0][0]}. 받은 주자 ${c.got}/${c.want}`, `Today: ${t[0][1]}. Served ${c.got}/${c.want}`)));
        parts.push(el("p", null, L(`탁자: ${tri(c.stock)} (${CAP}컵까지), 따르기 ${c.pours}번 남음`, `Table: ${tri(c.stock)} (max ${CAP}), ${c.pours} pours left`)));
        const ww = wave(c.seed, c.i);
        parts.push(el("p", "letter", L(`진행 요원: "곧 ${w[0][0]} 와요! 대충 ${tri(ww)}쯤 찾을 거예요."`, `Marshal: "${w[0][1]} coming up! Expect about ${tri(ww)}."`) + (c.i + 1 < WAVES.length ? L(` 그다음은 ${WAVES[c.i + 1][0][0]}.`, ` Then the ${WAVES[c.i + 1][0][1].toLowerCase()}.`) : "")));
        if (c.friend && c.i === 0) parts.push(el("p", null, L(`${nm(c.friend)}: "내가 이온 음료 통 들고 있을게. 한 번 더 따를 수 있어."`, `${nm(c.friend)}: "I'll hold the sports drink jug. We get an extra pour."`)));
        const r = el("div", "row");
        KINDS.forEach((k, i) => { const b = btn(`${k[0]} ${P(k[1])} +${CUP}`, () => { const z = pour(i); if (z?.spilled) note = L(`탁자가 꽉 차서 ${z.spilled}컵은 버렸다.`, `The table's full; ${z.spilled} cups wasted.`); open(); }); b.dataset.pour = i; if (c.pours <= 0) b.disabled = true; r.append(b); });
        parts.push(r);
        const go = btn(L("🏃 무리 지나감", "🏃 Here they come"), () => { const z = pass(); const m = z.miss.reduce((a, b) => a + b, 0); note = (m ? L(`${m}명이 빈손으로 지나갔다 (${tri(z.miss)}).`, `${m} runners went by empty-handed (${tri(z.miss)}).`) : L("모두 한 컵씩 낚아채 갔다!", "Everyone grabbed a cup!")) + (z.done ? " " + L(`대회 끝. 받은 주자 ${z.done.rate}%, 버린 컵 ${z.done.waste}개.`, `Race over. ${z.done.rate}% served, ${z.done.waste} cups wasted.`) : ""); open(); }); go.dataset.pass = "1"; go.style.cssText += ";display:block;margin-top:6px"; parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`급수대 ${S.n}번, 최고 ${S.best}%`, `${S.n} races, best ${S.best}%`)));
      if (!isDay()) { parts.push(el("p", null, L("4월과 10월 둘째 일요일 아침, 갑천 마라톤 급수대에서 봉사해요.", "On the second Sunday morning of April and October, volunteer at the Gapcheon marathon water station."))); return frame(parts); }
      if (S.key === key()) { parts.push(el("p", null, L("이번 대회 급수대는 끝났어요. 신발이 젖었다.", "You've done this race. Your shoes are soaked."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("급수대는 8~11시.", "The water station runs 8:00-11:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("월평 갑천 길로 가요.", "Head to the Gapcheon path in Wolpyeong."))); return frame(parts); }
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn(nm(id), () => { start(id); open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🥤 혼자 급수대 서기", "🥤 Staff the table solo"), () => { start(null); open(); }); go.dataset.solo = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🚰", color: "#7dd3fc", t: L("마라톤 급수대", "Marathon water station"), m: L(`${S.cur.i + 1}/${WAVES.length}번째 무리`, `Group ${S.cur.i + 1}/${WAVES.length}`), go: open, urgent: true };
      if (ANY || !isDay() || S.key === key() || h() >= 11) return null;
      return { ic: "🚰", color: "#7dd3fc", t: L("갑천 마라톤 급수대", "Gapcheon marathon water station"), m: L("8~11시, 월평", "8:00-11:00, Wolpyeong"), go: open, urgent: true };
    });
    K.waterStation = { open, start, pour, pass, cur, serve, wave, temp, WAVES, get state() { return S; } };
  });
})();
