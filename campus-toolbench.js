/* campus-toolbench.js: 🧰 실습동(N9) 공구실 알바. 화요일 13~17시, 주마다 한 번, 건물 카드.
   - 작업대엔 공구를 정해진 수(3, 4)만 올려 둘 수 있다. 오늘 작업 순서표는 미리 나와 있다.
   - 필요한 공구가 작업대에 없으면 복도 끝 공구함에 다녀와야 한다(한 번). 작업대가 꽉 차 있으면 하나를 돌려놓을 공구를 고른다.
   - 순서표 둘. 다녀온 횟수가 가장 적은 값(나중에 가장 늦게 쓸 공구를 돌려놓기)과 같으면 판마다 별 하나.
     가장 오래 안 쓴 것 돌려놓기, 먼저 꺼낸 것 돌려놓기 둘 다 손해인 판만 낸다.
   - 한 번 무르기, 처음부터. 친구(우정 1단계)와 오면 판마다 한 번 대신 골라 준다(why toolBench, 우정 +2, 별 둘 +3).
   이벤트 toolBench {stars, friend, first, pay}
   API: KRPG.toolBench = {open(), start(friend), pick(slot), undo(), reset(), hint(), cur(), need(), opt, lru, fifo, make, state}
   저장 "kaist.toolbench.v1"  끄기 ?toolbench=0, 시험 ?toolbenchany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]toolbench=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.toolbench.v1", ANY = /[?&]toolbenchany=1\b/.test(location.search), CODE = "N9";
  const TOOLS = [["🔨", "망치", "hammer"], ["🪛", "드라이버", "screwdriver"], ["🔧", "스패너", "wrench"], ["🪚", "톱", "saw"], ["📏", "자", "ruler"], ["🖌️", "붓", "brush"], ["🧲", "자석", "magnet"]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // P = {k, seq:[공구 번호]}. 다녀온 횟수 세기: 돌려놓을 자리를 고르는 규칙 pickFn(bench, pos, meta)
  function run(P, pickFn) {
    const bench = [], meta = new Map(); let trips = 0;
    P.seq.forEach((t, pos) => {
      if (bench.includes(t)) { meta.set(t, { ...meta.get(t), used: pos }); return; }
      trips++;
      if (bench.length < P.k) bench.push(t); else bench[pickFn(bench, pos, meta)] = t;
      meta.set(t, { in: pos, used: pos });
    });
    return trips;
  }
  const nextUse = (P, t, pos) => { for (let j = pos + 1; j < P.seq.length; j++) if (P.seq[j] === t) return j; return Infinity; };
  const far = (P, bench, pos) => { let bi = 0, bv = -1; bench.forEach((t, i) => { const n = nextUse(P, t, pos); if (n > bv) { bv = n; bi = i; } }); return bi; };
  const opt = P => run(P, (b, pos) => far(P, b, pos));
  const lru = P => run(P, (b, pos, m) => { let bi = 0; b.forEach((t, i) => { if (m.get(t).used < m.get(b[bi]).used) bi = i; }); return bi; });
  const fifo = P => run(P, (b, pos, m) => { let bi = 0; b.forEach((t, i) => { if (m.get(t).in < m.get(b[bi]).in) bi = i; }); return bi; });
  function make(seed) {
    let v = mix("tb" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (const k of [3, 4]) {
      for (let t = 0; t < 600; t++) {
        const n = k + 2, len = 10 + 2 * k, pool = TOOLS.map((_, i) => i), tools = [];
        while (tools.length < n) tools.push(pool.splice(R(pool.length), 1)[0]);
        const seq = [];
        while (seq.length < len) { const x = seq.length > 2 && R(10) < 4 ? seq[seq.length - 2 - R(2)] : tools[R(n)]; if (x !== seq[seq.length - 1]) seq.push(x); }
        const P = { k, seq }, o = opt(P);
        if (new Set(seq).size !== n || lru(P) - o < 2 || fifo(P) - o < 1 || o - n < 2) continue;
        out.push({ ...P, best: o }); break;
      }
    }
    return out.length === 2 ? out : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const tname = t => L(TOOLS[t][1], TOOLS[t][2]);
    // 고를 일이 생길 때까지 작업을 넘긴다
    function advance(c) {
      const P = c.ps[c.i];
      while (c.pos < P.seq.length) {
        const t = P.seq[c.pos];
        if (c.bench.includes(t)) { c.pos++; continue; }
        if (c.bench.length < P.k) { c.bench.push(t); c.trips++; c.pos++; continue; }
        return;
      }
    }
    const fresh = c => { c.pos = 0; c.bench = []; c.trips = 0; c.hist = []; advance(c); };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const need = () => { const c = S.cur; if (!c) return null; const P = c.ps[c.i]; return c.pos < P.seq.length ? P.seq[c.pos] : null; };
    function pick(slot) {
      const c = S.cur; slot = +slot; if (!c) return null; const P = c.ps[c.i];
      if (!(slot >= 0 && slot < c.bench.length) || c.pos >= P.seq.length) return null;
      const out = c.bench[slot];
      c.hist.push([c.pos, c.bench.slice(), c.trips]);
      c.bench[slot] = P.seq[c.pos]; c.trips++; c.pos++; advance(c);
      if (c.pos < P.seq.length) { save(); return { out, trips: c.trips }; }
      const st = c.trips <= P.best ? 1 : 0, res = { out, done: true, trips: c.trips, best: P.best, star: st };
      c.stars += st; c.i++;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 13000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("실습동 공구실 알바", "Machine shop tool desk"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "toolBench");
      K.rpg?.addXP?.(20 + stars * 12, L("공구실 알바", "Tool desk shift"));
      K.emit("toolBench", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function undo() { const c = S.cur; if (!c || !c.hist.length) return false; [c.pos, c.bench, c.trips] = c.hist.pop(); save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i || need() == null) return null;
      const s = far(c.ps[c.i], c.bench, c.pos); c.hinted = c.i; return { s, z: pick(s) };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "toolbench"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧰 실습동 공구실 알바", "🧰 Machine shop tool desk")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`작업 끝. 공구함에 ${z.trips}번 다녀왔어요(가장 적게 ${z.best}). 실습 조교님이 작업 일지에 사인한다. 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `All jobs done. ${z.trips} trips to the cabinet (fewest ${z.best}). The shop TA signs the log. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L(`작업 끝. 공구함에 ${z.trips}번 다녀왔어요(가장 적게 ${z.best}). 다음 순서표.`, `Jobs done. ${z.trips} trips (fewest ${z.best}). Next job sheet.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], t = need();
        parts.push(el("p", "letter", L(`순서표 ${c.i + 1}/2. 작업대 ${P.k}칸. 공구함 다녀온 횟수 ${c.trips}.`, `Sheet ${c.i + 1}/2. Bench holds ${P.k}. Cabinet trips: ${c.trips}.`)));
        const seq = el("div"); seq.style.cssText = "display:flex;flex-wrap:wrap;gap:3px;margin:6px 0";
        P.seq.forEach((x, j) => { const s = el("span", null, TOOLS[x][0]); s.style.cssText = `font-size:20px;padding:2px 3px;border-radius:6px;${j < c.pos ? "opacity:.35" : ""}${j === c.pos ? ";outline:2px solid #fbbf24;background:#78350f" : ""}`; seq.append(s); });
        parts.push(seq);
        parts.push(el("p", null, L(`작업 ${c.pos + 1}에 ${TOOLS[t][0]} ${jo(tname(t), "이", "가")} 필요한데 작업대가 꽉 찼어요. 공구함에 돌려놓을 공구를 눌러요.`, `Job ${c.pos + 1} needs the ${TOOLS[t][0]} ${tname(t)}, but the bench is full. Tap a tool to take back to the cabinet.`)));
        const bench = el("div"); bench.style.cssText = "display:flex;gap:8px;justify-content:center;margin:8px 0;padding:10px;border-radius:10px;background:#57534e";
        c.bench.forEach((x, i) => { const b = btn(TOOLS[x][0], () => { const z = pick(i); if (z?.done) note = doneMsg(z); open(); }); b.dataset.slot = i; b.title = tname(x); b.style.cssText += ";font-size:28px;width:54px;height:54px"; bench.append(b); });
        parts.push(bench);
        const r2 = el("div", "row");
        const ub = btn(L("↩️ 한 번 무르기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Start over"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = z.z?.done ? doneMsg(z.z) : L(`${jo(nm(c.friend), "이", "가")} 순서표를 훑더니 ${TOOLS[z.z.out][0]} ${jo(tname(z.z.out), "을", "를")} 들고 갔어요. "이건 한참 뒤에나 쓰잖아."`, `${nm(c.friend)} scans the sheet and takes the ${tname(z.z.out)} back. "We won't need this one for ages."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 13~17시, 실습동(N9) 공구실에서 작업대 담당 알바를 찾아요.", "Tuesdays 13:00-17:00, the machine shop (N9) needs someone on the tool desk."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 공구실 일은 끝났어요. 공구함 자물쇠가 잠겨 있다.", "This week's shift is done. The cabinet is locked."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("공구실은 13~17시에 열어요.", "The tool desk opens 13:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L("실습 조교님: \"작업대가 좁아서 공구를 몇 개밖에 못 올려. 공구함은 복도 끝이라 한 번 다녀오는 게 일이야. 오늘 작업 순서표는 미리 나와 있으니까, 꽉 찼을 때 뭘 돌려놓을지 잘 골라서 덜 걸어 봐.\"", "Shop TA: \"The bench only fits a few tools, and the cabinet's at the end of the hall. Today's job sheet is already out, so when the bench is full, choose what goes back wisely and walk less.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🧰 순서표 받기", "🧰 Take the job sheet"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#toolbench-card")?.remove();
      const box = el("div", "fact"); box.id = "toolbench-card";
      const b = btn(L("🧰 공구실 알바", "🧰 Tool desk shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪛", color: "#fcd34d", t: L("공구실 작업대 맡는 중", "Running the tool bench"), m: L(`순서표 ${S.cur.i + 1}/2`, `Sheet ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🪛", color: "#fcd34d", t: L("실습동 공구실 알바", "Machine shop tool desk"), m: L("화 13~17시, 실습동(N9)", "Tue 13:00-17:00, N9"), go: open, later: h() < 11 };
    });
    K.toolBench = { open, start, pick, undo, reset, hint, cur, need, opt, lru, fifo, make, get state() { return S; } };
  });
})();
