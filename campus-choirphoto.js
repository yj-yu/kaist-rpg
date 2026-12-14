/* campus-choirphoto.js: 🎶 도룡동 마을 어린이 합창단 단체 사진 줄 세우기 봉사. 수요일 15~18시, 주마다 한 번.
   - 아이들은 성부 순서대로 왼쪽부터 서 있어서 좌우 순서는 못 바꾼다. 아이마다 단상(뒷줄)이나 바닥(앞줄) 중 하나.
   - 두 줄 다 왼쪽에서 오른쪽으로 키가 커져야 사진이 계단처럼 보인다. 앞줄은 얼굴을 가리니 단상에 최대한 많이.
   - 판 둘(아이 9명, 12명). "넘으면 단상" 같은 눈앞 규칙이나, 가장 긴 오름차순을 먼저 단상에 올리기로는 최고에 못 닿는 판만 낸다.
   - 점검에서 한 번까지 틀리면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 처음 잘못 세운 아이를 고쳐 준다(why choirPhoto, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 choirPhoto {stars, friend, first}
   API: KRPG.choirPhoto = {open(), start(friend), tap(i), check(), reset(), hint(), cur(), verdict, solve, greedy, lisFirst, make, state}
   저장 "kaist.choirphoto.v1"  끄기 ?choirphoto=0, 시험 ?choirphotoany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]choirphoto=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.choirphoto.v1", ANY = /[?&]choirphotoany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const inc = a => a.every((x, i) => !i || a[i - 1] < x);

  function verdict(hs, back) {
    const B = hs.filter((_, i) => back[i]), F = hs.filter((_, i) => !back[i]);
    return { bOk: inc(B), fOk: inc(F), nb: B.length };
  }
  function solve(hs) {
    const n = hs.length; let best = -1, sol = null;
    for (let m = 0; m < 1 << n; m++) { const back = hs.map((_, i) => (m >> i) & 1), v = verdict(hs, back); if (v.bOk && v.fOk && v.nb > best) { best = v.nb; sol = back; } }
    return { best, sol };
  }
  // 눈앞 규칙: 단상 끝보다 크면 단상, 아니면 바닥, 둘 다 안 되면 실패(-1)
  function greedy(hs) { let lb = -1, lf = -1, nb = 0; for (const h of hs) { if (h > lb) { lb = h; nb++; } else if (h > lf) lf = h; else return -1; } return nb; }
  // 가장 긴 오름차순을 단상에 먼저, 나머지는 바닥(바닥이 안 맞으면 -1)
  function lisFirst(hs) {
    const n = hs.length, Ln = Array(n).fill(1), P = Array(n).fill(-1);
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (hs[j] < hs[i] && Ln[j] + 1 > Ln[i]) { Ln[i] = Ln[j] + 1; P[i] = j; }
    let k = Ln.indexOf(Math.max(...Ln)); const back = Array(n).fill(0); while (k >= 0) { back[k] = 1; k = P[k]; }
    const v = verdict(hs, back); return v.fOk ? v.nb : -1;
  }
  function make(seed) {
    let v = mix("pr" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = n => {
      for (let t = 0; t < 2000; t++) {
        const pool = []; while (pool.length < n) { const h = 110 + R(41); if (!pool.includes(h)) pool.push(h); }
        const A = [], B = []; pool.forEach(h => (R(2) ? A : B).push(h)); A.sort((a, b) => a - b); B.sort((a, b) => a - b);
        const hs = []; let i = 0, j = 0; while (i < A.length || j < B.length) { if (j >= B.length || (i < A.length && R(2))) hs.push(A[i++]); else hs.push(B[j++]); }
        const s = solve(hs);
        if (s.best === n || greedy(hs) >= s.best || lisFirst(hs) >= s.best) continue;
        return { hs, best: s.best, sol: s.sol };
      }
      return null;
    };
    const p = one(9), q = one(12);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.back = Array(c.ps[c.i].hs.length).fill(0); };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(i) { const c = S.cur; i = +i; if (!c || !(i >= 0 && i < c.back.length)) return null; c.back[i] = c.back[i] ? 0 : 1; save(); return c.back[i]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], v = verdict(P.hs, c.back);
      if (!v.bOk || !v.fOk || v.nb < P.best) { c.miss++; save(); return { ...v, best: P.best, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "choirPhoto");
      K.rpg?.addXP?.(25 + stars * 12, L("합창단 사진 봉사", "Choir photo volunteering"));
      K.emit("choirPhoto", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      const k = c.back.findIndex((x, i) => x !== P.sol[i]); if (k < 0) return null;
      c.back[k] = P.sol[k]; c.hinted = c.i; save(); return { k, up: !!P.sol[k] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "choirphoto"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🎶 합창단 단체 사진", "🎶 Choir group photo")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`찰칵. 두 줄이 계단처럼 올라가고 얼굴이 하나도 안 가렸어요. 지휘 선생님이 사진을 단체방에 올린다. 별 ${z.end.stars}개, 봉사 2시간.`, `Click. Both rows rise like stairs and no face is hidden. The conductor posts the photo to the group chat. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 반 사진은 찍었어요. 다음 반.", "This group's photo is done. Next group.");
    const why = v => !v.bOk ? L("단상 줄 키가 중간에 작아져요.", "The riser row dips somewhere.") : !v.fOk ? L("바닥 줄 키가 중간에 작아져요.", "The floor row dips somewhere.") : L(`줄은 맞는데 단상에 ${v.nb}명뿐이에요. ${v.best}명까지 올릴 수 있어요.`, `Rows are fine but only ${v.nb} are on the riser. ${v.best} can fit.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.hs.length, v = verdict(P.hs, c.back);
        parts.push(el("p", "letter", L(`반 ${c.i + 1}/2. 아이를 누르면 단상과 바닥을 오가요. 두 줄 다 왼쪽에서 오른쪽으로 키가 커져야 하고, 단상에 최대한 많이(목표 ${P.best}명). 지금 단상 ${v.nb}명. 틀린 점검 ${c.miss}번.`, `Group ${c.i + 1}/2. Tap a kid to move between riser and floor. Both rows must grow taller left to right, with as many on the riser as possible (goal ${P.best}). Riser now: ${v.nb}. Wrong checks: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${n},1fr);gap:3px;max-width:${n * 30}px;margin:6px auto;align-items:end`;
        const lanes = [1, 0].map(lane => {
          const seq = P.hs.map((x, i) => c.back[i] === lane ? x : null), bad = new Set();
          let last = -1, li = -1; seq.forEach((x, i) => { if (x == null) return; if (x <= last) { bad.add(i); bad.add(li); } last = x; li = i; });
          return bad;
        });
        for (const lane of [1, 0]) for (let i = 0; i < n; i++) {
          const x = P.hs[i];
          if (c.back[i] !== lane) { const e = el("div"); e.style.height = "4px"; g.append(e); continue; }
          const b = el("button", null, String(x)); b.type = "button"; b.dataset.kid = i;
          const bad = lanes[lane ? 0 : 1].has(i), ht = 28 + (x - 110) * 1.4;
          b.style.cssText = `height:${ht}px;padding:0;font-size:10px;font-weight:700;border-radius:8px 8px 3px 3px;border:1px solid #0f172a;background:${bad ? "#b91c1c" : lane ? "#7c3aed" : "#0e7490"};color:#fff;writing-mode:vertical-rl`;
          b.onclick = () => { tap(i); open(); };
          g.append(b);
        }
        const cap = el("p", "sub", L("위: 단상(뒷줄), 아래: 바닥(앞줄). 숫자는 키(cm).", "Top: riser (back row), bottom: floor (front row). Numbers are heights in cm."));
        parts.push(g, cap);
        const r2 = el("div", "row");
        const cb = btn(L("📸 찍기", "📸 Shoot"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 바닥으로", "🔄 All to floor"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} 한 아이를 ${z.up ? "단상으로 올렸어요" : "바닥으로 내렸어요"}. "큰 아이를 너무 일찍 올리면 뒤가 막혀."`, `${nm(c.friend)} moves one kid ${z.up ? "up to the riser" : "down to the floor"}. "Put a tall kid up too early and everyone after is stuck."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 15~18시, 도룡동 마을 어린이 합창단이 연습 끝에 찍을 단체 사진 줄을 세워 줄 봉사자를 찾아요.", "Wednesdays 15:00-18:00, the Doryong kids' choir needs a volunteer to line them up for the group photo after practice."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 사진은 벌써 찍었어요. 아이들이 간식 먹으러 뛰어간다.", "This week's photo is taken. The kids run off for snacks."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("합창단 사진은 15~18시예요.", "Choir photos run 15:00-18:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("도룡 신성 동네로 가요.", "Head to Doryong-Sinseong."))); return frame(parts); }
      parts.push(el("p", null, L("지휘 선생님: \"애들은 성부대로 서 있어서 옆 순서는 못 바꿔요. 단상이랑 바닥 두 줄 다 왼쪽부터 키 순서로 올라가게 해 주세요. 앞줄은 얼굴을 가리니까 단상에 최대한 많이요.\"", "Conductor: \"The kids stand by voice part, so their left-right order is fixed. Make both the riser row and the floor row get taller from the left. The front row hides faces, so put as many on the riser as you can.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🎶 아이들 모으기", "🎶 Gather the kids"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🎶", color: "#c4b5fd", t: L("합창단 사진 줄 세우는 중", "Lining up the choir"), m: L(`반 ${S.cur.i + 1}/2`, `Group ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🎶", color: "#c4b5fd", t: L("합창단 단체 사진 봉사", "Choir photo volunteering"), m: L("수 15~18시, 도룡동", "Wed 15:00-18:00, Doryong"), go: open, later: h() < 13 };
    });
    K.choirPhoto = { open, start, tap, check, reset, hint, cur, verdict, solve, greedy, lisFirst, make, get state() { return S; } };
  });
})();
