/* campus-ferrycross.js: 🚣 대청호 나루 체험장 나룻배 건너기 봉사. 일요일 13~17시, 용전 가양 동네(대청호 가는 버스)에서 주마다 한 번.
   - 체험장 동물과 짐을 나룻배로 맞은편에 옮긴다. 배에는 노 젓는 나 말고 정해진 수만 탄다. 내가 없는 쪽 기슭에 사이 나쁜 둘이 같이 남으면 안 된다.
   - 판 둘. 가장 적은 건너기(너비 우선)보다 2번 안이면 판마다 별 하나(최대 둘). 한 번 무르기, 처음부터 있음.
   - 판은 가장 짧은 길이 7번 이상이고, 무언가를 다시 데려와야 풀리는 것만 낸다(돌아올 때 빈 배로만 오면 못 푼다).
   - 친구(우정 1단계)와 오면 판마다 한 번 다음 건너기를 대신 해 준다(why ferryCross, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 ferryCross {stars, friend, first}
   API: KRPG.ferryCross = {open(), start(friend), toggle(k), row(), undo(), reset(), hint(), cur(), safe, solve, make, state}
   저장 "kaist.ferrycross.v1"  끄기 ?ferrycross=0, 시험 ?ferrycrossany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]ferrycross=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.ferrycross.v1", ANY = /[?&]ferrycrossany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  const ITEMS = [["🐕", "강아지", "puppy"], ["🐈", "고양이", "cat"], ["🐟", "붕어 어항", "fish tank"], ["🐓", "닭", "hen"], ["🌽", "옥수수", "corn"], ["🐇", "토끼", "rabbit"], ["🥬", "배추", "cabbage"]];
  // 사이 나쁜 짝(앞이 뒤를 해친다)
  const FOES = [[0, 1], [1, 2], [3, 4], [0, 3], [5, 6], [0, 5], [1, 3]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const pop = m => { let c = 0; for (; m; m &= m - 1) c++; return c; };
  // P = {items:[ITEMS 번호], foes:[[i,j] 판 안 번호], cap}. 상태 = (far 비트, me 0 이쪽 1 저쪽)
  const bad = (P, side) => P.foes.some(([a, b]) => (side >> a & 1) && (side >> b & 1));
  function safe(P, far, me) { const all = (1 << P.items.length) - 1, near = all & ~far; return !bad(P, me ? near : far); }
  function moves(P, far, me) {
    const here = me ? far : ((1 << P.items.length) - 1) & ~far, out = [];
    for (let s = here; ; s = (s - 1) & here) { if (pop(s) <= P.cap) { const nf = me ? far & ~s : far | s; if (safe(P, nf, 1 - me)) out.push(s); } if (!s) break; }
    return out;
  }
  // 가장 적은 건너기 길(배에 태울 묶음 목록). 빈 배로만 돌아오게 막으려면 emptyBack
  function solve(P, far = 0, me = 0, emptyBack = false) {
    const ALL = (1 << P.items.length) - 1, k0 = far * 2 + me, prev = new Map([[k0, null]]), q = [[far, me]];
    for (let h = 0; h < q.length; h++) {
      const [f, m] = q[h]; if (f === ALL && m === 1) { const p = []; let k = f * 2 + m; while (prev.get(k)) { const [pk, s] = prev.get(k); p.unshift(s); k = pk; } return p; }
      for (const s of moves(P, f, m)) {
        if (emptyBack && m === 1 && s) continue;
        const nf = m ? f & ~s : f | s, nm = 1 - m, k = nf * 2 + nm; if (prev.has(k)) continue; prev.set(k, [f * 2 + m, s]); q.push([nf, nm]);
      }
    }
    return null;
  }
  function make(seed) {
    let v = mix("fc" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (let k = 0; k < 2; k++) {
      for (let t = 0; t < 400; t++) {
        const n = 3 + k + R(2), pool = ITEMS.map((_, i) => i), items = []; while (items.length < n) items.push(pool.splice(R(pool.length), 1)[0]);
        items.sort((a, b) => a - b);
        const foes = FOES.filter(([a, b]) => items.includes(a) && items.includes(b)).filter(() => R(10) < 8).map(([a, b]) => [items.indexOf(a), items.indexOf(b)]);
        if (foes.length < 2) continue;
        const P = { items, foes, cap: n >= 5 ? 2 : 1 };
        const p = solve(P); if (!p || p.length < 7 || solve(P, 0, 0, true)) continue;
        if (out.some(o => o.items.join() === items.join())) continue;
        out.push({ ...P, best: p.length }); break;
      }
    }
    return out.length === 2 ? out : null;
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.far = 0; c.me = 0; c.boat = 0; c.trips = 0; c.hist = []; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function toggle(k) {
      const c = S.cur; k = +k; if (!c) return null; const P = c.ps[c.i]; if (!(k >= 0 && k < P.items.length)) return null;
      const onMySide = c.me ? (c.far >> k & 1) : !(c.far >> k & 1); if (!onMySide) return null;
      if (c.boat >> k & 1) { c.boat &= ~(1 << k); save(); return { off: k }; }
      if (pop(c.boat) >= P.cap) return { full: true };
      c.boat |= 1 << k; save(); return { on: k };
    }
    function row() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], nf = c.me ? c.far & ~c.boat : c.far | c.boat, nm = 1 - c.me;
      if (!safe(P, nf, nm)) { const side = nm ? ((1 << P.items.length) - 1) & ~nf : nf; const f = P.foes.find(([a, b]) => (side >> a & 1) && (side >> b & 1)); return { unsafe: f }; }
      c.hist.push([c.far, c.me, c.trips]); c.far = nf; c.me = nm; c.boat = 0; c.trips++; save();
      if (!(c.far === (1 << P.items.length) - 1 && c.me === 1)) return { trips: c.trips };
      const st = c.trips <= P.best + 2 ? 1 : 0, res = { done: true, trips: c.trips, best: P.best, star: st };
      c.stars += st; c.i++;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "ferryCross");
      K.rpg?.addXP?.(25 + stars * 12, L("나루 체험 봉사", "Ferry volunteering"));
      K.emit("ferryCross", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function undo() { const c = S.cur; if (!c || !c.hist.length) return false; [c.far, c.me, c.trips] = c.hist.pop(); c.trips = Math.max(0, c.trips); c.boat = 0; save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null;
      const p = solve(c.ps[c.i], c.far, c.me); if (!p || !p.length) return null;
      c.hinted = c.i; c.boat = p[0]; return { s: p[0], z: row() };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "ferrycross"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚣 대청호 나룻배 건너기", "🚣 Daecheong Lake ferry")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const iname = (P, k) => L(ITEMS[P.items[k]][1], ITEMS[P.items[k]][2]);
    const doneMsg = z => z.end ? L(`다 건넜어요. ${z.trips}번(가장 적게 ${z.best}). 체험장 아이들이 손을 흔든다. 별 ${z.end.stars}개, 봉사 2시간.`, `Everyone's across. ${z.trips} trips (fewest ${z.best}). The kids at the site wave. ${z.end.stars} stars, 2 volunteer hours.`) : L(`다 건넜어요. ${z.trips}번(가장 적게 ${z.best}). 다음 무리.`, `Everyone's across. ${z.trips} trips (fewest ${z.best}). Next group.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        const rules = P.foes.map(([a, b]) => `${ITEMS[P.items[a]][0]}✕${ITEMS[P.items[b]][0]}`).join("  ");
        parts.push(el("p", "letter", L(`무리 ${c.i + 1}/2. 배엔 나 말고 ${P.cap}마리(개)까지. 내가 없는 쪽에 사이 나쁜 둘이 남으면 안 돼요: ${rules}. 건넌 횟수 ${c.trips}.`, `Group ${c.i + 1}/2. Besides me, the boat holds ${P.cap}. Never leave a bad pair on the bank I'm not on: ${rules}. Trips: ${c.trips}.`)));
        const box = el("div"); box.style.cssText = "display:grid;grid-template-columns:1fr 70px 1fr;gap:6px;margin:8px 0;align-items:stretch";
        const bank = (farSide) => {
          const b = el("div"); b.style.cssText = `min-height:120px;border-radius:10px;padding:6px;display:flex;flex-wrap:wrap;gap:4px;align-content:flex-start;background:${farSide ? "#365314" : "#3f6212"}`;
          b.append(el("div", "sub", farSide ? L("맞은편", "Far bank") : L("이쪽", "Near bank")));
          P.items.forEach((_, k) => {
            const there = !!(c.far >> k & 1); if (there !== farSide || (c.boat >> k & 1)) return;
            const mine = farSide === !!c.me, t = btn(ITEMS[P.items[k]][0], () => { const z = toggle(k); if (z?.full) note = L("배가 꽉 찼어요.", "The boat is full."); open(); });
            t.dataset.item = k; t.style.cssText += `;font-size:26px;width:46px;height:46px;opacity:${mine ? 1 : 0.55}`; if (!mine) t.disabled = true; b.append(t);
          });
          if (farSide === !!c.me) { const me = el("span", null, "🧍"); me.style.fontSize = "26px"; b.append(me); }
          return b;
        };
        const water = el("div"); water.style.cssText = "border-radius:10px;background:#0c4a6e;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px";
        const boat = el("div", null, "🚣"); boat.style.fontSize = "28px"; water.append(boat);
        P.items.forEach((_, k) => { if (!(c.boat >> k & 1)) return; const t = btn(ITEMS[P.items[k]][0], () => { toggle(k); open(); }); t.dataset.item = k; t.style.cssText += ";font-size:22px;width:40px;height:40px"; water.append(t); });
        box.append(bank(false), water, bank(true));
        parts.push(box);
        const r2 = el("div", "row");
        const rb = btn(c.me ? L("⬅️ 이쪽으로 건너기", "⬅️ Row back") : L("➡️ 맞은편으로 건너기", "➡️ Row across"), () => { const z = row(); if (z?.unsafe) { const [a, b] = z.unsafe; note = L(`안 돼요! ${jo(iname(P, a), "이", "가")} ${jo(iname(P, b), "이랑", "랑")} 단둘이 남아요.`, `No! The ${iname(P, a)} would be left alone with the ${iname(P, b)}.`); } else if (z?.done) note = doneMsg(z); open(); });
        rb.dataset.go = "row"; r2.append(rb);
        const ub = btn(L("↩️ 한 번 무르기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Start over"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = z.z?.done ? doneMsg(z.z) : L(`${jo(nm(c.friend), "이", "가")} 노를 받아 한 번 건넜어요. "가끔은 데려간 걸 다시 데려와야 해."`, `${nm(c.friend)} takes the oars for one trip. "Sometimes you have to bring one back."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("일요일 13~17시, 대청호 나루 체험장에서 나룻배 봉사자를 찾아요. 용전 가양 쪽에서 버스를 타면 가까워요.", "Sundays 13:00-17:00, the Daecheong Lake ferry experience needs a volunteer rower. Catch the bus from Yongjeon-Gayang."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 나룻배는 끝났어요. 노가 뱃전에 걸려 있다.", "This week's ferry is done. The oars rest on the gunwale."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("나루 체험은 13~17시예요.", "The ferry runs 13:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("용전 가양 동네로 가서 대청호 가는 버스를 타요.", "Head to Yongjeon-Gayang and take the lake bus."))); return frame(parts); }
      parts.push(el("p", null, L("체험장 관리인: \"옛날 나룻배 이야기 알지? 사이 나쁜 녀석들을 나 없이 두면 큰일 나. 배는 작아. 가끔은 건너간 녀석을 다시 데려와야 풀려.\"", "Site keeper: \"You know the old ferry riddle? Leave the bad pairs alone without you and trouble starts. The boat's small. Sometimes you have to bring one back.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🚣 노 잡기", "🚣 Take the oars"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🚣", color: "#7dd3fc", t: L("나룻배 건너는 중", "Rowing the ferry"), m: L(`무리 ${S.cur.i + 1}/2`, `Group ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🚣", color: "#7dd3fc", t: L("대청호 나루 체험 봉사", "Lake ferry volunteering"), m: L("일 13~17시, 용전 가양에서 버스", "Sun 13:00-17:00, bus from Yongjeon-Gayang"), go: open, later: h() < 11 };
    });
    K.ferryCross = { open, start, toggle, row, undo, reset, hint, cur, safe, solve, make, get state() { return S; } };
  });
})();
