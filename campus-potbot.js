/* campus-potbot.js: 🌼 나들관(W4-2) 둥근 화단 물 주기 로봇 길 짜기 알바(기숙사 자치회). 월요일 9~12시, 주마다 한 번, 건물 카드.
   - 둥근 화단에 화분이 빙 둘러 있고 화분마다 숫자 팻말이 있다. 로봇은 물을 준 화분의 숫자만큼 시계 방향이나 반대 방향으로 건너뛴다.
   - 아무 화분에서 시작해 모든 화분에 꼭 한 번씩 물을 주는 길을 짠다(시계 퍼즐, 원 위 해밀턴 경로).
   - 판 둘(화분 7, 9). "되도록 시계 방향"(greedy)으로는 어느 화분에서 시작해도 막히는 판만 낸다.
   - 시작 화분을 누르고, 갈 수 있는 두 화분 중 하나를 누른다. 막히면 틀린 한 번으로 세고 처음부터. 한 걸음 되돌리기 있음.
   - 한 번까지 틀리면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 다음 화분을 짚어 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 potBot {stars, friend, first, pay}
   API: KRPG.potBot = {open(), start(friend), tap(pot), undo(), reset(), hint(), cur(), paths, greedy, make, state}
   저장 "kaist.potbot.v1"  끄기 ?potbot=0, 시험 ?potbotany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]potbot=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.potbot.v1", ANY = /[?&]potbotany=1\b/.test(location.search), CODE = "W4-2";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  const nexts = (v, i) => { const n = v.length, a = (i + v[i]) % n, b = (i - v[i] + n * 9) % n; return a === b ? [a] : [a, b]; };
  // pre로 시작하는 완성 길들(lim개까지)
  function paths(v, pre = [], lim = 50) {
    const n = v.length, out = [], seen = new Array(n).fill(false); pre.forEach(i => { seen[i] = true; });
    const go = p => { if (out.length >= lim) return; if (p.length === n) { out.push(p.slice()); return; } const nx = p.length ? nexts(v, p[p.length - 1]) : [...Array(n).keys()]; for (const j of nx) { if (seen[j]) continue; seen[j] = true; p.push(j); go(p); p.pop(); seen[j] = false; } };
    go(pre.slice()); return out;
  }
  // 어느 화분에서 시작하든 "시계 방향이 비었으면 시계 방향"으로 끝까지 가는 길이 있나
  function greedy(v) {
    const n = v.length;
    for (let s = 0; s < n; s++) {
      const seen = new Set([s]); let i = s;
      for (;;) { const [a, b] = [(i + v[i]) % n, (i - v[i] + n * 9) % n], j = !seen.has(a) ? a : !seen.has(b) ? b : -1; if (j < 0) break; seen.add(j); i = j; }
      if (seen.size === n) return true;
    }
    return false;
  }
  function make(seed) {
    let v = mix("pb1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      for (let t = 0; t < 4000; t++) {
        const a = []; for (let i = 0; i < n; i++) a.push(1 + R(Math.floor(n / 2)));
        const ps = paths(a, [], 6); if (!ps.length || ps.length > 4 || greedy(a)) continue;
        return { v: a, sol: ps[0] };
      }
      return null;
    };
    const p = one(7), q = one(9);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, p: [], stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function finish() {
      const c = S.cur, st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.p = [];
      if (c.i < 2) { save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("화단 로봇 길 짜기 알바", "Garden robot route shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "potBot");
      K.rpg?.addXP?.(20 + stars * 12, L("화단 로봇 길 짜기", "Garden robot routing"));
      K.emit("potBot", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function tap(j) {
      const c = S.cur; j = +j; if (!c) return null; const P = c.ps[c.i], n = P.v.length; if (!(j >= 0 && j < n) || c.p.includes(j)) return null;
      if (c.p.length && !nexts(P.v, c.p[c.p.length - 1]).includes(j)) return null;
      c.p.push(j); if (c.p.length === n) return finish();
      if (!nexts(P.v, j).some(k => !c.p.includes(k))) { c.miss++; const z = { stuck: true, at: j, miss: c.miss }; c.p = []; save(); return z; }
      save(); return { at: j };
    }
    function undo() { const c = S.cur; if (!c || !c.p.length) return false; c.p.pop(); save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; c.p = []; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i]; let back = false;
      let ps = paths(P.v, c.p, 1); if (!ps.length) { back = true; c.p = []; ps = [P.sol]; }
      const j = ps[0][c.p.length]; c.p.push(j); c.hinted = c.i; save(); return { j, back, first: c.p.length === 1 };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "potbot"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🌼 나들관 화단 물 주기 로봇", "🌼 W4-2 garden watering robot")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`로봇이 마지막 화분에 물을 주고 삑 소리를 낸다. 화단 흙이 고르게 촉촉하다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The robot waters the last pot and beeps. The soil is evenly damp all around. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 화단은 됐어요. 건너편 화단으로.", "This bed is done. On to the one across the way.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.v.length, last = c.p[c.p.length - 1], can = c.p.length ? nexts(P.v, last).filter(k => !c.p.includes(k)) : [...Array(n).keys()];
        parts.push(el("p", "letter", L(`화단 ${c.i + 1}/2. 로봇은 물 준 화분의 숫자만큼 시계 방향이나 반대로 건너뛰어요. 아무 화분에서 시작해 모든 화분에 꼭 한 번씩. 물 준 화분 ${c.p.length}/${n}, 틀린 횟수 ${c.miss}번.`, `Bed ${c.i + 1}/2. After watering a pot, the robot jumps that many pots clockwise or counterclockwise. Start anywhere and water every pot exactly once. Watered ${c.p.length}/${n}, misses: ${c.miss}.`)));
        const W = 300, box = el("div"); box.style.cssText = `position:relative;width:${W}px;height:${W}px;margin:6px auto;border-radius:50%;background:radial-gradient(#3f6212,#1a2e05)`;
        for (let i = 0; i < n; i++) {
          const a = -Math.PI / 2 + i * 2 * Math.PI / n, x = W / 2 + Math.cos(a) * (W / 2 - 34), y = W / 2 + Math.sin(a) * (W / 2 - 34);
          const k = c.p.indexOf(i), ok = can.includes(i), b = el("button", null, k >= 0 ? `${P.v[i]}\n#${k + 1}` : String(P.v[i])); b.type = "button"; b.dataset.pot = i;
          b.style.cssText = `position:absolute;left:${x - 26}px;top:${y - 26}px;width:52px;height:52px;border-radius:50%;padding:0;white-space:pre-line;font-weight:800;font-size:${k >= 0 ? 13 : 20}px;color:#fff;background:${i === last ? "#2563eb" : k >= 0 ? "#0e7490" : "#92400e"};border:3px solid ${ok ? "#fde047" : "#451a03"};opacity:${k >= 0 && i !== last ? .75 : 1}`;
          b.onclick = () => { const z = tap(i); if (z?.stuck) note = L("로봇이 갈 곳이 없어 멈췄어요. 이미 물 준 화분뿐. 처음부터.", "The robot is stuck: both jumps land on watered pots. Start over."); else if (z?.done) note = doneMsg(z); open(); };
          box.append(b);
        }
        const mid = el("div", null, "🤖"); mid.style.cssText = "position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:40px"; box.append(mid);
        parts.push(box);
        const r2 = el("div", "row");
        const ub = btn(L("↩️ 한 걸음 무르기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.back ? "이 길은 막혀. 처음부터. " : ""}${z.first ? "여기서 시작해." : "다음은 여기."} "갈 길이 하나뿐인 화분은 끝에 남겨 둬. 들어갈 길이 하나뿐인 화분이 시작점이야."`, `${nm(c.friend)}: ${z.back ? "This route jams. Start over. " : ""}${z.first ? "Start here." : "Go here next."} "A pot with only one way in should be your start or your finish."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 9~12시, 나들관 자치회가 화단 물 주기 로봇 길을 짤 학생을 찾아요.", "Mondays 9:00-12:00, the W4-2 dorm council needs someone to program the garden watering robot."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 화단은 촉촉해요. 로봇이 충전기에서 졸고 있다.", "The garden is watered this week. The robot dozes on its charger."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("화단 알바는 9~12시예요.", "The garden shift runs 9:00-12:00."))); return frame(parts); }
      parts.push(el("p", null, L("자치회 총무: \"동아리에서 만든 물 주기 로봇인데, 팻말 숫자만큼만 건너뛸 줄 알아. 한 화분에 두 번 주면 뿌리가 썩고 빠뜨리면 말라. 시계 방향으로만 돌리면 꼭 중간에 서 버리더라.\"", "Council treasurer: \"A club built this watering robot, but it only knows how to jump by the number on each sign. Water a pot twice and the roots rot, skip one and it dries out. Running it clockwise always stalls halfway.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🌼 로봇 리모컨 받기", "🌼 Take the robot remote"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#potbot-card")?.remove();
      const box = el("div", "fact"); box.id = "potbot-card";
      const b = btn(L("🌼 화단 로봇 길 짜기 알바", "🌼 Garden robot route shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🌼", color: "#65a30d", t: L("화단 로봇 길 짜는 중", "Routing the garden robot"), m: L(`화단 ${S.cur.i + 1}/2`, `Bed ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🌼", color: "#65a30d", t: L("화단 로봇 길 짜기 알바", "Garden robot route shift"), m: L("월 9~12시, 나들관(W4-2)", "Mon 9:00-12:00, W4-2"), go: open, later: h() < 7 };
    });
    K.potBot = { open, start, tap, undo, reset, hint, cur, paths, greedy, make, get state() { return S; } };
  });
})();
