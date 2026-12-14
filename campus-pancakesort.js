/* campus-pancakesort.js: 🔃 팬케이크 정렬의 밤. 월요일 18~21시, IT융합 빌딩(N1) 건물 카드에서 주마다 한 번. 전산 알고리즘 동아리 모임.
   - 크기가 다른 팬케이크 더미를 뒤집개 하나로 정렬한다. 위에서 k장을 한꺼번에 뒤집는 것만 할 수 있다. 맨 위가 가장 작고 맨 아래가 가장 크게.
   - 세 판(5장, 6장, 7장). 판마다 가장 적은 뒤집기 수(BFS로 구한 값)가 기준. 기준과 같으면 별 셋, 하나 더면 둘, 그 밖엔 하나.
   - 친구(우정 1단계)와 오면 친구가 판마다 한 번 "다음 한 수"를 알려 줄 수 있다(가장 짧은 길의 첫 수). 우정 +2, 별 9개면 +3(why pancakesort).
   - flip(a, k), best(a) -> 최소 뒤집기 수, hint(a) -> 첫 수 k, stack(seed, n) 순수 함수. 정렬된 더미는 나오지 않는다.
   이벤트 pancakeSort {stars, flips, par, friend, first}
   API: KRPG.pancakeSort = {open(), start(friend), flipTop(k), useHint(), cur(), flip, best, hint, stack, state}  저장 "kaist.pancakesort.v1"  끄기 ?pancakesort=0, 시험 ?pancakesortany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]pancakesort=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.pancakesort.v1", ANY = /[?&]pancakesortany=1\b/.test(location.search), SIZES = [5, 6, 7];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // a[0]이 맨 위
  const flip = (a, k) => a.slice(0, k).reverse().concat(a.slice(k));
  const sorted = a => a.every((x, i) => i === 0 || a[i - 1] < x);
  const memo = new Map();
  // 목표(정렬)에서 거꾸로 BFS: 뒤집기는 자기 역이라 거리 표 하나로 모든 판을 잰다
  function table(n) {
    if (memo.has(n)) return memo.get(n);
    const goal = [...Array(n).keys()].map(x => x + 1), dist = new Map([[goal.join(","), 0]]), q = [goal];
    while (q.length) { const a = q.shift(), da = dist.get(a.join(",")); for (let k = 2; k <= n; k++) { const b = flip(a, k), key = b.join(","); if (!dist.has(key)) { dist.set(key, da + 1); q.push(b); } } }
    memo.set(n, dist); return dist;
  }
  const best = a => table(a.length).get(a.join(","));
  function hint(a) { const d = best(a); for (let k = 2; k <= a.length; k++) if (best(flip(a, k)) === d - 1) return k; return null; }
  function stack(seed, n) {
    for (let s = 0; s < 50; s++) {
      const a = [...Array(n).keys()].map(x => x + 1).sort((x, y) => mix(seed + ":" + s + ":" + x) - mix(seed + ":" + s + ":" + y));
      if (!sorted(a) && best(a) >= n - 2) return a;
    }
    return [2, 1, ...[...Array(n - 2).keys()].map(x => x + 3)];
  }
  let S = { week: null, n: 0, stars: 0, perfect: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 19, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 18 && h() < 21);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    function round(c) { const a = stack("pk" + wk() + ":" + c.r, SIZES[c.r]); c.a = a; c.par = best(a); c.flips = 0; c.hinted = false; }
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { r: 0, friend, res: [] }; round(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function flipTop(k) {
      const c = S.cur; if (!c || !(k >= 2 && k <= c.a.length)) return null;
      c.a = flip(c.a, k); c.flips++; K.clock?.advance?.(1);
      if (sorted(c.a)) {
        const st = c.flips <= c.par ? 3 : c.flips === c.par + 1 ? 2 : 1;
        c.res.push({ n: c.a.length, flips: c.flips, par: c.par, stars: st });
        if (c.r + 1 >= SIZES.length) return { sorted: true, stars: st, done: end() };
        c.r++; round(c); save(); return { sorted: true, stars: st };
      }
      save(); return { a: c.a.slice() };
    }
    function useHint() { const c = S.cur; if (!c || !c.friend || c.hinted) return null; c.hinted = true; save(); return hint(c.a); }
    function end() {
      const c = S.cur; S.cur = null;
      const stars = c.res.reduce((a, r) => a + r.stars, 0), flips = c.res.reduce((a, r) => a + r.flips, 0), par = c.res.reduce((a, r) => a + r.par, 0);
      S.n++; S.stars += stars; if (stars === 9) S.perfect++;
      S.last = { day: d(), stars, flips, par, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 9 ? 3 : 2, "pancakesort");
      K.rpg?.addXP?.(30 + stars * 8, L("팬케이크 정렬", "Pancake sorting"));
      K.life?.add?.("fun", 3);
      K.emit("pancakeSort", { stars, flips, par, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "pancakesort"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔃 팬케이크 정렬의 밤", "🔃 Pancake sorting night")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const W = [0, 18, 28, 38, 48, 58, 68, 78];
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "sub", L(`${c.r + 1}/${SIZES.length}판, ${c.a.length}장. 뒤집은 수 ${c.flips}, 가장 적은 수 ${c.par}. 팬케이크를 누르면 거기부터 위를 다 뒤집어요.`, `Round ${c.r + 1}/${SIZES.length}, ${c.a.length} pancakes. Flips ${c.flips}, best possible ${c.par}. Tap a pancake to flip it and everything above.`)));
        const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:3px;margin:8px 0";
        c.a.forEach((x, i) => { const b = btn(String(x), () => { if (i < 1) { note = L("맨 위 한 장만 뒤집어도 그대로예요.", "Flipping just the top one changes nothing."); return open(); } const z = flipTop(i + 1); if (z?.sorted) note = z.done ? L(`다 정렬했다! 별 ${z.done.stars}/9.`, `All sorted! ${z.done.stars}/9 stars.`) : L(`정렬 완료, 별 ${z.stars}. 다음 판!`, `Sorted, ${z.stars} stars. Next round!`); open(); }); b.dataset.i = i; b.style.cssText += `;width:${W[x]}%;min-width:44px;background:#c08a3e;color:#2b1a05;padding:4px 0`; box.append(b); });
        parts.push(box);
        if (c.friend && !c.hinted) { const hb = btn(L(`🤫 ${nm(c.friend)}에게 다음 한 수 묻기`, `🤫 Ask ${nm(c.friend)} for the next move`), () => { const k = useHint(); if (k) note = L(`${nm(c.friend)}: "위에서 ${k}장."`, `${nm(c.friend)}: "Top ${k}."`); open(); }); hb.dataset.hint = "1"; parts.push(hb); }
        if (c.res.length) parts.push(el("p", "sub", c.res.map((r, i) => L(`${i + 1}판 ${r.flips}번(최소 ${r.par}) ${"⭐".repeat(r.stars)}`, `R${i + 1}: ${r.flips} (best ${r.par}) ${"⭐".repeat(r.stars)}`)).join("  ")));
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`나간 날 ${S.n}번, 모은 별 ${S.stars}개, 만점 ${S.perfect}번`, `${S.n} nights, ${S.stars} stars, ${S.perfect} perfect`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 18~21시, IT융합 빌딩에서 알고리즘 동아리가 팬케이크 정렬의 밤을 열어요.", "Mondays 18:00-21:00, the algorithms club hosts pancake sorting night in the IT Convergence building."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 했어요. 꿈에 팬케이크가 뒤집힐 것 같다.", "Done this week. You might dream of flipping pancakes."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("모임은 18~21시.", "The meetup runs 18:00-21:00."))); return frame(parts); }
      parts.push(el("p", null, L("동아리장: \"뒤집개는 하나, 위에서 몇 장을 한꺼번에 뒤집는 것만 돼. 가장 적게 뒤집는 사람이 오늘 팬케이크 먹는다. 진짜 팬케이크.\"", "Club lead: \"One spatula. You can only flip the top few at once. Fewest flips gets the real pancakes tonight.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🔃 뒤집개 잡기", "🔃 Grab the spatula"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== "N1" || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#pancakesort-card")?.remove();
      const box = el("div", "fact"); box.id = "pancakesort-card";
      const b = btn(L("🔃 팬케이크 정렬의 밤", "🔃 Pancake sorting night"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔃", color: "#c08a3e", t: L("팬케이크 정렬 중", "Sorting pancakes"), m: L(`${S.cur.r + 1}/${SIZES.length}판`, `Round ${S.cur.r + 1}/${SIZES.length}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 21) return null;
      return { ic: "🔃", color: "#c08a3e", t: L("팬케이크 정렬의 밤", "Pancake sorting night"), m: L("월 18~21시, IT융합 빌딩(N1)", "Mon 18:00-21:00, IT Convergence (N1)"), go: open, later: h() < 16 };
    });
    K.pancakeSort = { open, start, flipTop, useHint, cur, flip, best, hint, stack, get state() { return S; } };
  });
})();
