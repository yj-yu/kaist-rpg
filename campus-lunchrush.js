/* campus-lunchrush.js: 🧾 중구 김밥집 점심 러시 알바. 중구 남쪽 동네(junggu-south) 정류장 300m 안, 월, 목 11~14시, 하루 한 번.
   - 김밥집엔 두 자리가 있다: 사장님이 김밥을 마는 자리(1번), 내가 썰고 포장하는 자리(2번). 주문은 1번을 거쳐 2번으로 간다.
   - 주문서 순서를 정하면 그대로 흘려 보고 마지막 포장이 끝나는 시각(분)을 잰다. 가장 빠른 순서는 존슨 규칙(말기가 짧은 주문은 앞에서 말기 짧은 순, 나머지는 뒤에서 포장 긴 순).
   - 점심 물결 셋(주문 다섯, 여섯, 일곱). 가장 빠름과 같으면 별 셋, 2분 안이면 둘, 5분 안이면 하나.
   - 친구(우정 1단계)와 오면 친구가 계산대를 맡고 한마디 거든다(why lunchrush, 우정 +2, 별 일곱 넘으면 +3).
   - 일당 16000 + 별 하나에 1000원. 사장님이 김밥 한 줄(가방 gimbap)을 싸 준다.
   - make(seed, n), span(jobs, order), johnson(jobs) 순수.
   이벤트 lunchRush {stars, friend, first}
   API: KRPG.lunchRush = {open(), start(friend), tap(i), undo(), serve(), cur(), make, span, johnson, state}  저장 "kaist.lunchrush.v1"  끄기 ?lunchrush=0, 시험 ?lunchrushany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lunchrush=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.lunchrush.v1", ANY = /[?&]lunchrushany=1\b/.test(location.search), PLACE = "junggu-south", WAVES = [5, 6, 7];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 메뉴: [이름, 한 줄 말기 분, 한 줄 썰고 포장 분]
  const MENU = [
    [["야채김밥", "Veggie gimbap"], 2, 1],
    [["참치김밥", "Tuna gimbap"], 3, 1],
    [["치즈김밥", "Cheese gimbap"], 2, 2],
    [["꼬마김밥 한 접시", "Mini gimbap plate"], 4, 3],
    [["누드김밥", "Inside-out gimbap"], 3, 3],
    [["김밥 도시락", "Gimbap lunchbox"], 2, 4]
  ];
  const WHO = [["공사장 일꾼들", "Construction crew"], ["학원 선생님", "Tutor"], ["택시 기사님", "Taxi driver"], ["동네 약국", "Neighborhood pharmacy"], ["소풍 가는 유치원", "Kindergarten outing"], ["시장 상인회", "Market merchants"], ["대학생 둘", "Two college students"], ["경찰 지구대", "Police substation"]];
  function make(seed, n) {
    let v = mix("lr" + seed + ":" + n); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const jobs = [];
    for (let i = 0; i < n; i++) { const m = R(MENU.length), q = 1 + R(3); jobs.push({ m, q, a: MENU[m][1] * q, b: MENU[m][2] * q + R(2), who: R(WHO.length) }); }
    return jobs;
  }
  function span(jobs, order) {
    let t1 = 0, t2 = 0; const bars = [];
    for (const i of order) { const j = jobs[i]; const s1 = t1; t1 += j.a; const s2 = Math.max(t1, t2); t2 = s2 + j.b; bars.push([i, s1, t1, s2, t2]); }
    return { t: t2, bars };
  }
  function johnson(jobs) {
    const idx = jobs.map((j, i) => i);
    const A = idx.filter(i => jobs[i].a <= jobs[i].b).sort((x, y) => jobs[x].a - jobs[y].a);
    const B = idx.filter(i => jobs[i].a > jobs[i].b).sort((x, y) => jobs[y].b - jobs[x].b);
    const order = [...A, ...B]; return { order, t: span(jobs, order).t };
  }
  let S = { day: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 12, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("중구 남쪽", "South Jung-gu");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || [1, 4].includes(cal().weekday);
    const isTime = () => ANY || (isDay() && h() >= 11 && h() < 14);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const today = () => ANY ? "any" + d() + ":" + S.n : "d" + d();
    const wave = c => { c.jobs = make(c.seed, WAVES[c.r]); c.order = []; };
    function start(friend) {
      if (S.cur || S.day === today() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { seed: today(), r: 0, stars: 0, friend }; wave(S.cur);
      S.day = today(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(i) { const c = S.cur; if (!c || !(i >= 0 && i < c.jobs.length) || c.order.includes(i)) return null; c.order.push(i); save(); return c.order; }
    function undo() { const c = S.cur; if (!c || !c.order.length) return null; c.order.pop(); save(); return c.order; }
    function serve() {
      const c = S.cur; if (!c || c.order.length !== c.jobs.length) return null;
      const got = span(c.jobs, c.order), best = johnson(c.jobs), gap = got.t - best.t;
      const st = gap <= 0 ? 3 : gap <= 2 ? 2 : gap <= 5 ? 1 : 0; c.stars += st;
      const res = { t: got.t, best: best.t, stars: st, bars: got.bars };
      c.last = res; c.r++; K.clock?.advance?.(Math.round(got.t));
      if (c.r >= WAVES.length) { res.end = finish(); return res; }
      wave(c); save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.stars += c.stars;
      const pay = 16000 + 1000 * c.stars;
      S.last = { day: d(), stars: c.stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("중구 김밥집 점심 알바", "Jung-gu gimbap shop lunch shift"));
      K.bag?.add?.("gimbap", 1);
      if (c.friend) K.bonds?.add?.(c.friend, c.stars >= 7 ? 3 : 2, "lunchrush");
      K.rpg?.addXP?.(30 + c.stars * 5, L("김밥집 점심 러시", "Gimbap lunch rush"));
      K.life?.add?.("fun", 1);
      K.emit("lunchRush", { stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null, gantt = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lunchrush"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧾 김밥집 점심 러시", "🧾 Gimbap lunch rush")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const jobTxt = j => `${T(WHO[j.who])}: ${T(MENU[j.m][0])} ×${j.q} (${L("말기", "roll")} ${j.a}${L("분", "m")}, ${L("포장", "pack")} ${j.b}${L("분", "m")})`;
    function chart(jobs, bars, total) {
      const g = el("div"); g.style.cssText = "max-width:330px;margin:6px 0;font-size:11px";
      const lane = (k, lab) => { const row = el("div"); row.style.cssText = "position:relative;height:16px;background:#0f172a;margin:2px 0"; bars.forEach(([i, s1, e1, s2, e2]) => { const s = k ? s2 : s1, e = k ? e2 : e1, b = el("div", null, String(bars.findIndex(x => x[0] === i) + 1)); b.style.cssText = `position:absolute;left:${s / total * 100}%;width:${(e - s) / total * 100}%;top:0;bottom:0;background:hsl(${i * 57 % 360},60%,45%);border-right:1px solid #020617;text-align:center;color:#fff;overflow:hidden`; row.append(b); }); g.append(el("div", "sub", lab), row); };
      lane(0, L("1번 사장님(말기)", "Station 1, owner (rolling)")); lane(1, L("2번 나(썰고 포장)", "Station 2, me (slice and pack)"));
      return g;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (gantt) { parts.push(gantt); gantt = null; }
      if (c) {
        parts.push(el("p", "sub", L(`점심 물결 ${c.r + 1}/${WAVES.length}. 주문서를 처리할 순서대로 눌러요. 사장님이 말면 내가 썰고 포장해요. 마지막 포장이 빨리 끝날수록 좋아요.`, `Lunch wave ${c.r + 1}/${WAVES.length}. Tap the tickets in the order to make them. The owner rolls, then I slice and pack. The earlier the last pack is done, the better.`)));
        c.jobs.forEach((j, i) => { const k = c.order.indexOf(i), b = btn((k >= 0 ? `${k + 1}. ` : "▫️ ") + jobTxt(j), () => { tap(i); open(); }); b.dataset.o = i; if (k >= 0) b.disabled = true; parts.push(b); });
        if (c.order.length) parts.push(chart(c.jobs, span(c.jobs, c.order).bars, Math.max(1, span(c.jobs, c.order).t)));
        if (c.friend && !c.order.length) parts.push(el("p", "letter", L(`${nm(c.friend)}(계산대에서): "말기 금방 끝나는 걸 먼저 넣어야 네가 안 놀지. 포장 오래 걸리는 건 너무 뒤로 미루지 말고."`, `${nm(c.friend)} (at the register): "Start with the quick rolls so you're not idle. And don't leave the long packs for the very end."`)));
        const row = el("div", "row");
        const u = btn(L("↩️ 하나 빼기", "↩️ Undo one"), () => { undo(); open(); }); u.dataset.undo = "1"; row.append(u);
        const go = btn(L("🍙 이 순서로!", "🍙 Go in this order!"), () => {
          const z = serve(); if (!z) return;
          note = (z.stars === 3 ? L(`${z.t}분! 사장님: "어머, 손발이 척척 맞네."`, `${z.t} min! Owner: "Look at us, perfectly in sync."`) : z.stars ? L(`${z.t}분. 사장님: "괜찮아, 점심은 원래 정신없어."`, `${z.t} min. Owner: "It's fine, lunch is always chaos."`) : L(`${z.t}분. 손님들이 시계를 본다.`, `${z.t} min. Customers glance at the clock.`)) + " " + "⭐".repeat(z.stars) + (z.stars < 3 ? " " + L(`(가장 빠르면 ${z.best}분)`, `(best possible: ${z.best} min)`) : "");
          if (z.end) note += " " + L(`일당 ${z.end.pay.toLocaleString()}원. 사장님이 김밥 한 줄을 은박지에 싸 주신다.`, `Wage ${z.end.pay.toLocaleString()} won. The owner wraps a roll of gimbap in foil for you.`);
          open();
        });
        go.dataset.go = "serve"; if (c.order.length !== c.jobs.length) go.disabled = true; row.append(go);
        parts.push(row);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`일한 날 ${S.n}번, 별 ${S.stars}개`, `${S.n} shifts, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L(`월, 목 11~14시에 ${pname()} 시장 골목 김밥집에서 점심 일손을 구해요.`, `The gimbap shop in a ${pname()} market alley needs lunch help Mon and Thu, 11:00-14:00.`))); return frame(parts); }
      if (S.day === today()) { parts.push(el("p", null, L("오늘 점심은 끝났어요. 앞치마에 참기름 냄새가 밴다.", "Lunch is over. Your apron smells of sesame oil."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("점심 러시는 11~14시예요.", "The lunch rush runs 11:00-14:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 정류장 근처 시장 골목 김밥집으로 가요. 버스로 갈 수 있어요.`, `Head to the gimbap shop near the ${pname()} stop. A bus will get you there.`))); return frame(parts); }
      parts.push(el("p", null, L("김밥집 사장님: \"내가 말면 네가 썰어. 주문서 순서만 잘 짜면 줄이 금방 줄어.\"", "The shop owner: \"I roll, you slice. Get the ticket order right and the line melts away.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🧑‍🍳 앞치마 두르기", "🧑‍🍳 Put on an apron"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧾", color: "#fde047", t: L("김밥집 점심 러시", "Gimbap lunch rush"), m: L(`물결 ${S.cur.r + 1}/${WAVES.length}`, `Wave ${S.cur.r + 1}/${WAVES.length}`), go: open, urgent: true };
      if (ANY || !isDay() || S.day === today() || h() >= 14) return null;
      return { ic: "🧾", color: "#fde047", t: L("중구 김밥집 점심 알바", "Jung-gu gimbap lunch shift"), m: L(`월목 11~14시, ${pname()}`, `Mon/Thu 11:00-14:00, ${pname()}`), go: open, later: h() < 9 };
    });
    K.lunchRush = { open, start, tap, undo, serve, cur, make, span, johnson, get state() { return S; } };
  });
})();
