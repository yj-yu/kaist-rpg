/* campus-lightsout.js: 🟡 과학관 체험 부스 불 끄기 퍼즐. 일요일 13~17시, 도룡 신성 동네(과학관)에서 주마다 한 번.
   - 체험 부스 해설 봉사. 4x4 전구판 문제 둘을 아이들 앞에서 풀어 보인다. 전구를 누르면 그 전구와 위아래 양옆 전구가 함께 켜지고 꺼진다.
   - 모두 끄면 끝. 판마다 가장 적게 누르면 별 하나(최대 둘). 같은 전구를 두 번 누르면 안 누른 것과 같다는 게 열쇠.
   - 처음 판으로 되돌리기 있음(누른 수는 처음부터 다시).
   - 친구(우정 1단계)와 오면 판마다 한 번, 가장 적게 푸는 길에 든 전구 하나를 눌러 준다(why lightsOut, 우정 +2, 별 둘이면 +3). 봉사 2시간.
   이벤트 lightsOut {stars, friend, first}
   API: KRPG.lightsOut = {open(), start(friend), press(i), reset(), hint(), cur(), toggle, solve, make, state}  저장 "kaist.lightsout.v1"  끄기 ?lightsout=0, 시험 ?lightsoutany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lightsout=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.lightsout.v1", ANY = /[?&]lightsoutany=1\b/.test(location.search), PLACE = "doryong-sinseong", W = 4, N = 16;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 판은 16비트 수. i를 누르면 바뀌는 비트
  const MASK = Array.from({ length: N }, (_, i) => { const x = i % W, y = Math.floor(i / W); let m = 1 << i; if (x > 0) m |= 1 << (i - 1); if (x < W - 1) m |= 1 << (i + 1); if (y > 0) m |= 1 << (i - W); if (y < W - 1) m |= 1 << (i + W); return m; });
  const toggle = (b, i) => b ^ MASK[i];
  const pop = m => { let k = 0; for (; m; m &= m - 1) k++; return k; };
  // 가장 적게 누르는 길(누를 전구 비트 묶음). 4x4는 풀 수 없는 판도 있다(null)
  function solve(b) {
    let best = null, bn = 99;
    for (let s = 0; s < 1 << N; s++) { const k = pop(s); if (k >= bn) continue; let x = b; for (let i = 0; i < N; i++) if (s >> i & 1) x ^= MASK[i]; if (!x) { best = s; bn = k; } }
    return best == null ? null : { set: best, n: bn };
  }
  function make(seed) {
    let v = mix("lo" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (let k = 0; k < 2; k++) {
      for (let t = 0; t < 50; t++) {
        let b = 0; const presses = 4 + R(3) + k; for (let j = 0; j < presses; j++) b ^= MASK[R(N)];
        if (!b) continue; const s = solve(b); if (!s || s.n < 4 + k) continue;
        out.push({ b, best: s.n }); break;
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
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, b: ps[0].b, presses: 0, stars: 0, friend, hinted: -1 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function press(i) {
      const c = S.cur; if (!c || !(i >= 0 && i < N)) return null;
      c.b = toggle(c.b, i); c.presses++; save();
      if (c.b) return { lit: pop(c.b) };
      const best = c.ps[c.i].best, st = c.presses <= best ? 1 : 0, res = { done: true, presses: c.presses, best, star: st };
      c.stars += st; c.i++;
      if (c.i < 2) { c.b = c.ps[c.i].b; c.presses = 0; save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "lightsOut");
      K.rpg?.addXP?.(25 + stars * 12, L("과학관 체험 부스", "Science museum booth"));
      K.emit("lightsOut", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.b = c.ps[c.i].b; c.presses = 0; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null;
      const s = solve(c.b); if (!s) return null;
      let i = 0; while (!(s.set >> i & 1)) i++;
      c.hinted = c.i; const z = press(i); return { i, z };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lightsout"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🟡 과학관 불 끄기 부스", "🟡 Science museum lights-out booth")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`다 껐어요! ${z.presses}번(가장 적게 ${z.best}). 아이들이 박수를 친다. 별 ${z.end.stars}개, 봉사 2시간.`, `All off! ${z.presses} presses (fewest ${z.best}). The kids clap. ${z.end.stars} stars, 2 volunteer hours.`) : L(`다 껐어요! ${z.presses}번(가장 적게 ${z.best}). 다음 판.`, `All off! ${z.presses} presses (fewest ${z.best}). Next board.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`판 ${c.i + 1}/2. 전구를 누르면 그 전구와 위아래 양옆이 함께 바뀌어요. 모두 끄세요. 누른 수 ${c.presses}.`, `Board ${c.i + 1}/2. A press flips that bulb and its up, down, left and right neighbors. Turn them all off. Presses: ${c.presses}.`)));
        const g = el("div"); g.style.cssText = "display:grid;grid-template-columns:repeat(4,56px);gap:6px;justify-content:center;margin:8px 0";
        for (let i = 0; i < N; i++) { const on = c.b >> i & 1, b = el("button"); b.type = "button"; b.dataset.cell = i; b.textContent = on ? "💡" : ""; b.style.cssText = `width:56px;height:56px;border-radius:10px;font-size:24px;border:2px solid #44403c;background:${on ? "#fde047" : "#292524"};box-shadow:${on ? "0 0 12px #facc15" : "none"}`; b.onclick = () => { const z = press(i); if (z?.done) note = doneMsg(z); open(); }; g.append(b); }
        parts.push(g);
        const r2 = el("div", "row");
        const rs = btn(L("↩️ 처음 판으로", "↩️ Reset board"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = z.z?.done ? doneMsg(z.z) : L(`${jo(nm(c.friend), "이", "가")} 한 칸을 꾹 눌렀어요. "이건 꼭 누르게 돼 있어."`, `${nm(c.friend)} presses one bulb. "This one has to be pressed."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("일요일 13~17시, 도룡동 과학관 체험 부스에서 해설 봉사자를 찾아요.", "Sundays 13:00-17:00, the science museum booth in Doryong needs a volunteer explainer."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 부스는 끝났어요. 아이 하나가 아직 전구판 앞에 있다.", "This week's booth is done. One kid is still at the board."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("체험 부스는 13~17시예요.", "The booth runs 13:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("도룡 신성 동네로 가야 해요. 버스를 타 보세요.", "Head to Doryong-Sinseong. Try the bus."))); return frame(parts); }
      parts.push(el("p", null, L("과학관 선생님: \"아이들은 켜진 전구만 쫓아 눌러요. 그러다 판이 더 밝아지죠. 같은 전구를 두 번 누르면 안 누른 거랑 같아요. 그걸 보여 주세요.\"", "Museum teacher: \"Kids chase the lit bulbs and the board gets brighter. Pressing the same bulb twice is the same as not pressing it. Show them that.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🟡 부스 열기", "🟡 Open the booth"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🟡", color: "#fef08a", t: L("전구판 푸는 중", "Solving the light board"), m: L(`판 ${S.cur.i + 1}/2`, `Board ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🟡", color: "#fef08a", t: L("과학관 체험 부스 봉사", "Science museum booth"), m: L("일 13~17시, 도룡 신성", "Sun 13:00-17:00, Doryong-Sinseong"), go: open, later: h() < 11 };
    });
    K.lightsOut = { open, start, press, reset, hint, cur, toggle, solve, make, get state() { return S; } };
  });
})();
