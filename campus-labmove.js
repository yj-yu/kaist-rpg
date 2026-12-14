/* campus-labmove.js: 🧲 유레카관(N27) 연구실 이사 장비 배치 알바. 월요일 9~12시, 주마다 한 번, 건물 카드.
   - 새 실험실 긴 복도에 자리가 한 줄로 있다. 장비 사이마다 하루에 시료를 나르는 횟수가 정해져 있다.
   - "나르는 횟수 x 두 장비 사이 칸 수"를 다 더한 걸음 수가 가장 적게 놓는다(일렬 최소 배치, 모든 순서를 다 따져 구함).
   - "목록 순서대로"와 "많이 오가는 장비를 가운데부터 번갈아"(greedy) 둘 다 손해인 판만 낸다.
   - 판 둘(장비 여섯, 일곱). 장비를 누르고 자리를 누르면 놓이고, 이미 있으면 서로 바뀐다. 놓인 장비를 다시 누르면 빠진다.
   - 점검에서 한 번까지 틀리면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 가장 가까운 정답에 어긋난 장비를 빼고 하나를 제자리에 놓는다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 labMove {stars, friend, first, pay}
   API: KRPG.labMove = {open(), start(friend), sel(j), put(s), check(), reset(), hint(), cur(), cost, best, listed, center, make, state}
   저장 "kaist.labmove.v1"  끄기 ?labmove=0, 시험 ?labmoveany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]labmove=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.labmove.v1", ANY = /[?&]labmoveany=1\b/.test(location.search), CODE = "N27";
  const GEAR = [["원심분리기", "Centrifuge"], ["현미경", "Microscope"], ["배양기", "Incubator"], ["냉동고", "Freezer"], ["저울", "Balance"], ["흄후드", "Fume hood"], ["분광기", "Spectrometer"]];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // w: n x n 대칭 나르는 횟수, pos[j] = 장비 j의 자리
  function cost(w, pos) { let s = 0; for (let a = 0; a < w.length; a++) for (let b = a + 1; b < w.length; b++) s += w[a][b] * Math.abs(pos[a] - pos[b]); return s; }
  const perms = n => { const out = [], p = [...Array(n).keys()], go = k => { if (k === n) { out.push(p.slice()); return; } for (let i = k; i < n; i++) { [p[k], p[i]] = [p[i], p[k]]; go(k + 1); [p[k], p[i]] = [p[i], p[k]]; } }; go(0); return out; };
  // 가장 적은 걸음과 그 배치 전부(pos 배열들)
  function best(w) { let b = Infinity, all = []; for (const p of perms(w.length)) { const c = cost(w, p); if (c < b) { b = c; all = [p]; } else if (c === b) all.push(p); } return { k: b, all }; }
  const listed = w => cost(w, w.map((_, j) => j));
  // 오가는 합이 큰 장비부터 가운데, 왼쪽, 오른쪽 번갈아
  function center(w) {
    const n = w.length, tot = j => w[j].reduce((a, x) => a + x, 0), ord = [...Array(n).keys()].sort((a, b) => tot(b) - tot(a) || a - b);
    const mid = (n - 1) >> 1, slots = [mid]; for (let k = 1; slots.length < n; k++) { if (mid - k >= 0) slots.push(mid - k); if (mid + k < n) slots.push(mid + k); }
    const pos = []; ord.forEach((j, x) => { pos[j] = slots[x]; }); return cost(w, pos);
  }
  function make(seed) {
    let v = mix("lm" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = n => {
      for (let t = 0; t < 2000; t++) {
        const w = Array.from({ length: n }, () => Array(n).fill(0));
        for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (R(100) < 45) w[a][b] = w[b][a] = 1 + R(5);
        if (w.some(r => r.every(x => !x))) continue;
        const B = best(w); if (B.all.length > 4) continue;
        if (listed(w) - B.k < 4 || center(w) - B.k < 3) continue;
        return { n, w, best: B.k, sol: B.all[0] };
      }
      return null;
    };
    const p = one(6), q = one(7);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.pos = {}; c.pick = -1; };
    const gn = j => L(GEAR[j][0], GEAR[j][1]);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function sel(j) {
      const c = S.cur; j = +j; if (!c || !(j >= 0 && j < c.ps[c.i].n)) return null;
      if (j in c.pos && c.pick === j) { delete c.pos[j]; c.pick = -1; save(); return "off"; }
      c.pick = c.pick === j ? -1 : j; save(); return "pick";
    }
    // 자리에 놓기: 다른 장비가 있으면 서로 바꿈(고른 장비가 놓여 있지 않았으면 그 장비는 빠짐)
    function put(s) {
      const c = S.cur; s = +s; if (!c || c.pick < 0 || !(s >= 0 && s < c.ps[c.i].n)) return null;
      const j = c.pick, other = Object.keys(c.pos).map(Number).find(x => c.pos[x] === s && x !== j);
      if (other != null) { if (j in c.pos) c.pos[other] = c.pos[j]; else delete c.pos[other]; }
      c.pos[j] = s; c.pick = -1; save(); return "put";
    }
    const posArr = c => c.ps[c.i].w.map((_, j) => c.pos[j]);
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], left = P.n - Object.keys(c.pos).length;
      const k = left ? null : cost(P.w, posArr(c));
      if (left || k > P.best) { c.miss++; save(); return { left, k, best: P.best, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("연구실 장비 배치 알바", "Lab layout shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "labMove");
      K.rpg?.addXP?.(20 + stars * 12, L("연구실 장비 배치", "Lab layout"));
      K.emit("labMove", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      const all = best(P.w).all, agree = p => Object.keys(c.pos).filter(j => c.pos[j] === p[j]).length;
      const ref = all.reduce((a, b) => agree(b) > agree(a) ? b : a);
      let off = 0; Object.keys(c.pos).map(Number).forEach(j => { if (c.pos[j] !== ref[j]) { delete c.pos[j]; off++; } });
      const j = ref.map((_, x) => x).find(x => !(x in c.pos)); c.hinted = c.i; c.pick = -1;
      if (j != null) c.pos[j] = ref[j];
      save(); return { off, j };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "labmove"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧲 연구실 장비 배치", "🧲 Lab equipment layout")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`이사가 끝났어요. 연구원들이 "시료 들고 뛰는 일이 확 줄었다" 한다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The move is done. The researchers say, "Way less running around with samples." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 방은 다 놓았어요. 다음 방.", "This room is set. Next room.");
    const why = z => z.left ? L(`아직 장비 ${z.left}개가 자리가 없어요.`, `${z.left} pieces of equipment have no spot yet.`) : L(`하루 걸음이 ${z.k}칸이에요. ${z.best}칸까지 줄일 수 있어요.`, `${z.k} steps a day. It can go down to ${z.best}.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], left = P.n - Object.keys(c.pos).length, now = left ? "-" : cost(P.w, posArr(c));
        parts.push(el("p", "letter", L(`방 ${c.i + 1}/2. 장비를 누르고 자리를 누르면 놓여요(있던 장비와 바뀜). 놓인 장비를 두 번 누르면 빠져요. 나르는 횟수 x 칸 수를 다 더한 하루 걸음을 가장 적게. 지금 ${now}, 틀린 점검 ${c.miss}번.`, `Room ${c.i + 1}/2. Tap equipment, then a spot (swaps if occupied). Tap a placed item twice to remove it. Minimize daily steps: trips x distance, summed. Now ${now}, wrong checks: ${c.miss}.`)));
        const pairs = []; for (let a = 0; a < P.n; a++) for (let b = a + 1; b < P.n; b++) if (P.w[a][b]) pairs.push(`${gn(a)}-${gn(b)} ${P.w[a][b]}`);
        parts.push(el("p", "sub", L("하루 나르는 횟수: ", "Daily trips: ") + pairs.join(", ")));
        const chip = j => { const b = el("button", null, gn(j)); b.type = "button"; b.dataset.gear = j; b.style.cssText = `margin:2px;padding:4px 6px;border-radius:6px;font-size:12px;white-space:nowrap;color:#0f172a;background:#a5f3fc;border:3px solid ${c.pick === j ? "#fde047" : "transparent"}`; b.onclick = e => { e.stopPropagation(); sel(j); open(); }; return b; };
        const tray = el("div"); tray.style.cssText = "display:flex;flex-wrap:wrap;justify-content:center;min-height:34px;margin:4px 0;padding:4px;border:1px dashed #475569;border-radius:8px";
        for (let j = 0; j < P.n; j++) if (!(j in c.pos)) tray.append(chip(j));
        if (!left) tray.append(el("span", "sub", L("다 놓았어요", "All placed")));
        parts.push(tray);
        const row = el("div"); row.style.cssText = `display:grid;grid-template-columns:repeat(${P.n},1fr);gap:3px;margin:6px 0`;
        for (let s = 0; s < P.n; s++) {
          const slot = el("div"); slot.dataset.slot = s; slot.style.cssText = `min-height:64px;padding:2px;border-radius:6px;background:#1e293b;border:2px solid ${c.pick >= 0 ? "#fde047" : "#334155"};display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer`;
          slot.onclick = () => { put(s); open(); };
          slot.append(el("span", "sub", String(s + 1)));
          const j = Object.keys(c.pos).map(Number).find(x => c.pos[x] === s); if (j != null) { const ch = chip(j); ch.style.fontSize = "10px"; ch.style.whiteSpace = "normal"; ch.style.padding = "2px"; slot.append(ch); }
          row.append(slot);
        }
        parts.push(row);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 빼기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${z.off ? `장비 ${z.off}개를 빼고 ` : ""}${z.j != null ? `${jo(gn(z.j), "을", "를")} 제자리에 놓았어요` : "자리를 살펴봤어요"}. "바쁜 장비를 무조건 가운데 두지 마. 서로 많이 오가는 짝을 붙여 놔."`, `${nm(c.friend)} ${z.off ? `removes ${z.off} item(s) and ` : ""}${z.j != null ? `puts the ${gn(z.j)} in place` : "checks the layout"}. "Don't just put the busiest gear in the middle. Keep heavy pairs side by side."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 9~12시, 유레카관 연구실 이사 때 장비 자리를 정해 줄 학생을 찾아요.", "Mondays 09:00-12:00, a lab moving into Eureka Hall needs a student to plan where the equipment goes."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 이사는 끝났어요. 새 장비 냄새가 난다.", "This week's move is done. It smells like new equipment."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("장비 배치는 9~12시예요.", "Equipment layout runs 09:00-12:00."))); return frame(parts); }
      parts.push(el("p", null, L("연구원: \"복도가 길어서 장비 자리에 따라 하루 걸음이 확 달라져. 바쁜 장비를 가운데 몰아 두면 될 줄 알았는데 오히려 더 걷더라. 서로 오가는 횟수 표를 줄게.\"", "Researcher: \"The corridor is long, so placement changes how much we walk. I thought putting the busiest gear in the middle would do it, but we walked more. Here's the table of trips between each pair.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🧲 배치도 받기", "🧲 Take the floor plan"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#labmove-card")?.remove();
      const box = el("div", "fact"); box.id = "labmove-card";
      const b = btn(L("🧲 연구실 장비 배치 알바", "🧲 Lab layout shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧲", color: "#a5f3fc", t: L("장비 자리 잡는 중", "Placing equipment"), m: L(`방 ${S.cur.i + 1}/2`, `Room ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🧲", color: "#a5f3fc", t: L("연구실 장비 배치 알바", "Lab layout shift"), m: L("월 9~12시, 유레카관(N27)", "Mon 09:00-12:00, Eureka Hall (N27)"), go: open, later: h() < 7 };
    });
    K.labMove = { open, start, sel, put, check, reset, hint, cur, cost, best, listed, center, make, get state() { return S; } };
  });
})();
