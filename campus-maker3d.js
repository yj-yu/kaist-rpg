/* campus-maker3d.js: ⚙️ 관평 메이커 스페이스 3D 프린터 당번. 관평, 전민 동네(gwanpyeong-jeonmin) 정류장 300m 안, 토요일 13~17시, 주마다 한 번.
   - 출력 주문 셋. 부품 단면(칸 그림)을 네 방향 가운데 하나로 눕히고 채움 비율(15, 30, 60%)을 고른다.
   - 공중에 뜬 칸 아래엔 받침이 생기고(칸마다 재료, 시간), 높을수록 층이 많아 오래 걸린다. 비용 = 높이×4 + 칸×채움 배수(1, 1.5, 2.5) + 받침×2.
   - 힘 방향(화살표)이 쌓는 방향(위아래)과 같으면 층 사이가 약해 강도가 반으로 준다. 강도 = 채움 강도(1, 2, 3) × (같으면 0.5). 주문의 강도 이상이어야 한다.
   - best(job)는 열두 가지를 다 따져 조건을 지키는 가장 싼 비용. 같으면 별 셋, 10% 안이면 둘, 25% 안이면 하나, 강도 모자라면 0(부러짐).
   - 친구(우정 1단계)와 오면 첫 주문은 친구 것(why maker3d, 우정 +2, 별 일곱 넘으면 +3). 수고비 12000 + 별 하나에 1000원.
   - rotN, support, cost, best, jobs(seed) 순수.
   이벤트 maker3d {stars, friend, first}
   API: KRPG.maker3d = {open(), start(friend), turn(), fill(i), print(), cur(), rotN, support, cost, best, SHAPES, state}  저장 "kaist.maker3d.v1"  끄기 ?maker3d=0, 시험 ?maker3dany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]maker3d=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.maker3d.v1", ANY = /[?&]maker3dany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin", N = 3;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 단면, 힘 방향(원래 놓인 모양 기준 x 옆 y 위아래), 이름
  const SHAPES = {
    hook: [["#...", "#...", "#..#", "####"], "y", ["벽걸이 고리", "Wall hook"]],
    bracket: [["#...", "#...", "#...", "####"], "x", ["선반 받침", "Shelf bracket"]],
    arch: [["#####", "#...#", "#...#"], "y", ["케이블 다리", "Cable bridge"]],
    tee: [["#####", "..#..", "..#.."], "y", ["T자 손잡이", "T-handle"]],
    stand: [["##..", ".#..", "..#.", "...#", "####"], "x", ["휴대폰 거치대", "Phone stand"]],
    clip: [["###", "#..", "#..", "###"], "x", ["책상 집게", "Desk clip"]]
  };
  const FILL = [[15, 1, 1], [30, 1.5, 2], [60, 2.5, 3]];
  const rot = g => { const H = g.length, W = g[0].length, out = []; for (let x = 0; x < W; x++) { let r = ""; for (let y = H - 1; y >= 0; y--) r += g[y][x]; out.push(r); } return out; };
  const rotN = (g, n) => { for (let i = 0; i < n % 4; i++) g = rot(g); return g; };
  function support(g) {
    const H = g.length, W = g[0].length, cells = [];
    for (let x = 0; x < W; x++) for (let y = H - 1; y >= 0; y--) {
      if (g[y][x] === "#") continue;
      for (let k = y - 1; k >= 0; k--) if (g[k][x] === "#") { cells.push(y * W + x); break; }
    }
    return cells;
  }
  const filled = g => g.join("").split("").filter(c => c === "#").length;
  // 힘 방향이 돌린 뒤 위아래(y)와 같은가
  const aligned = (axis, r) => (r % 2 === 0 ? axis : axis === "x" ? "y" : "x") === "y";
  function cost(job, r, f) {
    const sh = SHAPES[job.shape], g = rotN(sh[0], r), sup = support(g).length;
    const c = g.length * 4 + filled(g) * FILL[f][1] + sup * 2;
    const strong = FILL[f][2] * (aligned(sh[1], r) ? 0.5 : 1);
    return { c: Math.round(c * 10) / 10, strong, ok: strong >= job.need, sup, h: g.length };
  }
  function best(job) {
    let top = null;
    for (let r = 0; r < 4; r++) for (let f = 0; f < 3; f++) { const z = cost(job, r, f); if (z.ok && (!top || z.c < top.c)) top = { ...z, r, f }; }
    return top;
  }
  const WHO = [["과학 숙제하는 초등학생", "A kid with a science project"], ["옆 스타트업 개발자", "A developer from the startup next door"], ["동네 철물점 사장님", "The local hardware store owner"], ["작은도서관 사서", "The little library's librarian"], ["로봇 동아리 고등학생", "A high school robotics club member"]];
  function jobs(seed) {
    let v = mix("mk" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const keys = Object.keys(SHAPES), out = [];
    while (out.length < N) { const s = keys[R(keys.length)]; if (out.some(j => j.shape === s)) continue; out.push({ shape: s, need: [1, 1.5, 2][R(3)], who: R(WHO.length) }); }
    return out;
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("관평, 전민", "Gwanpyeong-Jeonmin");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { seed: wk(), jobs: jobs(wk()), i: 0, r: 0, f: 0, stars: 0, friend };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function turn() { const c = S.cur; if (!c) return null; c.r = (c.r + 1) % 4; save(); return c.r; }
    function fill(i) { const c = S.cur; if (!c || !FILL[i]) return null; c.f = i; save(); return c.f; }
    function print() {
      const c = S.cur; if (!c) return null;
      const job = c.jobs[c.i], z = cost(job, c.r, c.f), b = best(job);
      const st = !z.ok ? 0 : z.c <= b.c ? 3 : z.c <= b.c * 1.1 ? 2 : z.c <= b.c * 1.25 ? 1 : 0;
      c.stars += st; const res = { stars: st, c: z.c, best: b.c, ok: z.ok, strong: z.strong, need: job.need };
      c.i++; c.r = 0; c.f = 0; K.clock?.advance?.(40);
      if (c.i >= N) { res.end = finish(); return res; }
      save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.stars += c.stars;
      const pay = 12000 + 1000 * c.stars;
      S.last = { day: d(), stars: c.stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("메이커 스페이스 출력 당번", "Makerspace print shift"));
      if (c.friend) K.bonds?.add?.(c.friend, c.stars >= 7 ? 3 : 2, "maker3d");
      K.rpg?.addXP?.(30 + c.stars * 5, L("3D 프린터 당번", "3D printer shift"));
      K.life?.add?.("fun", 1);
      K.emit("maker3d", { stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "maker3d"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("⚙️ 메이커 스페이스 3D 프린터", "⚙️ Makerspace 3D printer")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function grid(job, r) {
      const g = rotN(SHAPES[job.shape][0], r), sup = new Set(support(g)), W = g[0].length;
      const box = el("div"); box.style.cssText = `display:grid;grid-template-columns:repeat(${W},22px);gap:2px;margin:8px 0;padding:4px;background:#0f172a;width:max-content;border-bottom:4px solid #64748b`;
      g.forEach((row, y) => [...row].forEach((ch, x) => { const cell = el("div"); cell.style.cssText = `width:22px;height:22px;border-radius:3px;background:${ch === "#" ? "#38bdf8" : sup.has(y * W + x) ? "repeating-linear-gradient(45deg,#475569 0 3px,#1e293b 3px 6px)" : "transparent"}`; box.append(cell); }));
      return box;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const job = c.jobs[c.i], sh = SHAPES[job.shape], z = cost(job, c.r, c.f);
        const who = c.friend && c.i === 0 ? nm(c.friend) : T(WHO[job.who]);
        parts.push(el("p", "sub", L(`주문 ${c.i + 1}/${N}: ${who}, ${T(sh[2])}. 필요한 강도 ${job.need}.`, `Order ${c.i + 1}/${N}: ${who}, ${T(sh[2])}. Strength needed: ${job.need}.`)));
        const axis = (c.r % 2 === 0 ? sh[1] : sh[1] === "x" ? "y" : "x");
        parts.push(el("p", "sub", L(`힘 방향 ${axis === "y" ? "↕ 위아래(층과 같은 방향이라 약함)" : "↔ 옆"}. 아래 회색 줄이 출력판, 빗금은 받침.`, `Load ${axis === "y" ? "↕ vertical (along the layers, weaker)" : "↔ sideways"}. The gray line is the bed; hatching is support.`)));
        parts.push(grid(job, c.r));
        parts.push(el("p", "sub", L(`높이 ${z.h}층, 받침 ${z.sup}칸, 비용 ${z.c}, 강도 ${z.strong}${z.ok ? "" : " (모자람!)"}`, `Height ${z.h}, support ${z.sup} cells, cost ${z.c}, strength ${z.strong}${z.ok ? "" : " (too weak!)"}`)));
        const row = el("div", "row");
        const t = btn(L("🔄 돌려 눕히기", "🔄 Rotate"), () => { turn(); open(); }); t.dataset.turn = "1"; row.append(t);
        FILL.forEach((f, i) => { const b = btn((c.f === i ? "✅ " : "") + L(`채움 ${f[0]}%`, `Infill ${f[0]}%`), () => { fill(i); open(); }); b.dataset.fill = i; row.append(b); });
        parts.push(row);
        if (c.friend && c.i === 0 && c.r === 0 && c.f === 0) parts.push(el("p", "letter", L(`${nm(c.friend)}: "받침 많이 붙으면 떼다가 표면 다 상해. 그래도 부러지는 것보단 낫지만."`, `${nm(c.friend)}: "Lots of supports ruin the surface when you peel them off. Still better than it snapping, though."`)));
        const go = btn(L("▶️ 출력 시작", "▶️ Start print"), () => {
          const z2 = print(); if (!z2) return;
          note = !z2.ok ? L(`뚝! 시험 삼아 당겨 보니 층 사이가 갈라졌다(강도 ${z2.strong} < ${z2.need}).`, `Snap! A test pull split the layers (strength ${z2.strong} < ${z2.need}).`) : z2.stars === 3 ? L(`깔끔하게 뽑혔다. 비용 ${z2.c}, 가장 알뜰한 설정!`, `A clean print. Cost ${z2.c}, the leanest setup!`) : L(`잘 뽑혔다. 비용 ${z2.c}(가장 알뜰하면 ${z2.best}).`, `Printed fine. Cost ${z2.c} (leanest: ${z2.best}).`);
          note += " " + "⭐".repeat(z2.stars);
          if (z2.end) note += " " + L(`수고비 ${z2.end.pay.toLocaleString()}원. 매니저가 다음 주 당번표에 이름을 적는다.`, `Fee ${z2.end.pay.toLocaleString()} won. The manager pencils you in for next week.`);
          open();
        });
        go.dataset.go = "print"; parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`당번 선 날 ${S.n}번, 별 ${S.stars}개`, `${S.n} shifts, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L(`토요일 13~17시, ${pname()} 메이커 스페이스에서 3D 프린터 당번을 구해요.`, `Saturdays 13:00-17:00, the ${pname()} makerspace needs a 3D printer attendant.`))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 당번은 끝났어요. 옷에서 녹은 플라스틱 냄새가 난다.", "This week's shift is done. Your clothes smell like warm plastic."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("당번은 13~17시예요.", "The shift runs 13:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 정류장 근처 메이커 스페이스로 가요. 버스로 갈 수 있어요.`, `Head to the makerspace near the ${pname()} stop. A bus will get you there.`))); return frame(parts); }
      parts.push(el("p", null, L("매니저: \"어떻게 눕히느냐가 반이에요. 받침은 아끼고, 힘 받는 쪽은 층이랑 엇갈리게.\"", "The manager: \"How you lay it down is half the job. Save on supports, and keep the load across the layers.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🧑‍🔧 당번 서기", "🧑‍🔧 Start the shift"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "⚙️", color: "#38bdf8", t: L("3D 프린터 당번 중", "On 3D printer duty"), m: L(`주문 ${S.cur.i + 1}/${N}`, `Order ${S.cur.i + 1}/${N}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "⚙️", color: "#38bdf8", t: L("관평 메이커 스페이스 당번", "Gwanpyeong makerspace shift"), m: L(`토 13~17시, ${pname()}`, `Sat 13:00-17:00, ${pname()}`), go: open, later: h() < 11 };
    });
    K.maker3d = { open, start, turn, fill, print, cur, rotN, support, cost, best, SHAPES, get state() { return S; } };
  });
})();
