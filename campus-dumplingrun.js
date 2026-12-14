/* campus-dumplingrun.js: 🥟 세종관(E8) 기말 야식 나눔 알바. 화요일 20~23시, 주마다 한 번, 건물 카드.
   - 생활관 자치회가 만두를 나눈다. 층마다 나눠 주는 데 걸리는 시간(분)과 기다리는 학생 수가 다르다.
   - 한 사람이 층을 하나씩 돈다. 층마다 "학생 수 x 그 층이 끝나는 시각"을 더한 배고픈 시간 합을 가장 적게(스미스 규칙: 시간/사람 오름차순).
   - "빨리 끝나는 층부터"(SPT)와 "사람 많은 층부터" 둘 다 손해인 판만 낸다.
   - 판 둘(층 다섯, 층 일곱). 층을 차례로 누르면 순서, 순서에 있는 층을 누르면 빠진다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 순서를 맞는 데까지 남기고 다음 층 하나를 붙여 준다(why dumplingRun, 우정 +2, 별 둘 +3).
   이벤트 dumplingRun {stars, friend, first, pay}
   API: KRPG.dumplingRun = {open(), start(friend), tap(i), check(), reset(), hint(), cur(), cost, best, spt, heavy, make, state}
   저장 "kaist.dumplingrun.v1"  끄기 ?dumplingrun=0, 시험 ?dumplingrunany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dumplingrun=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.dumplingrun.v1", ANY = /[?&]dumplingrunany=1\b/.test(location.search), CODE = "E8";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 층 fs: [{t 분, w 명}], 순서 ord: 배고픈 시간 합
  function cost(fs, ord) { let clock = 0, s = 0; for (const i of ord) { clock += fs[i].t; s += fs[i].w * clock; } return s; }
  const byKey = (fs, key) => fs.map((_, i) => i).sort((a, b) => key(a) - key(b) || a - b);
  const order = fs => byKey(fs, i => fs[i].t / fs[i].w);
  const best = fs => cost(fs, order(fs));
  const spt = fs => cost(fs, byKey(fs, i => fs[i].t));
  const heavy = fs => cost(fs, byKey(fs, i => -fs[i].w));
  function make(seed) {
    let v = mix("dr" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = cnt => {
      for (let t = 0; t < 4000; t++) {
        const fl = new Set(); while (fl.size < cnt) fl.add(2 + R(9));
        const fs = [...fl].sort((a, b) => a - b).map(f => ({ f, t: 2 + R(9), w: 1 + R(7) }));
        const b = best(fs); if (spt(fs) <= b || heavy(fs) <= b) continue;
        if (spt(fs) - b < 4 || heavy(fs) - b < 4) continue;
        return { fs, best: b };
      }
      return null;
    };
    const p = one(5), q = one(7);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 21, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 20 && h() < 23);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.ord = []; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(i) {
      const c = S.cur; i = +i; if (!c || !(i >= 0 && i < c.ps[c.i].fs.length)) return null;
      const k = c.ord.indexOf(i); if (k >= 0) { c.ord.splice(k, 1); save(); return "off"; }
      c.ord.push(i); save(); return "on";
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], left = P.fs.length - c.ord.length, k = cost(P.fs, c.ord);
      if (left > 0 || k > P.best) { c.miss++; save(); return { left, k, best: P.best, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("기숙사 야식 나눔 알바", "Dorm late-night snack shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "dumplingRun");
      K.rpg?.addXP?.(20 + stars * 12, L("기숙사 야식 나눔", "Dorm snack run"));
      K.emit("dumplingRun", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    // 맞는 앞부분: 비율이 오르는 순서이고, 앞부분 최대 비율이 남은 층 최소 비율 이하
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const fs = c.ps[c.i].fs, r = i => fs[i].t / fs[i].w;
      let k = 0;
      for (; k < c.ord.length; k++) {
        const pre = c.ord.slice(0, k + 1), rest = fs.map((_, i) => i).filter(i => !pre.includes(i));
        if (k && r(pre[k]) < r(pre[k - 1])) break;
        if (rest.length && r(pre[k]) > Math.min(...rest.map(r))) break;
      }
      const cut = c.ord.length - k; c.ord = c.ord.slice(0, k);
      const rest = fs.map((_, i) => i).filter(i => !c.ord.includes(i)); if (!rest.length) { c.hinted = c.i; save(); return { cut }; }
      const nx = rest.reduce((a, b) => r(b) < r(a) ? b : a); c.ord.push(nx); c.hinted = c.i; save(); return { cut, add: nx };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "dumplingrun"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🥟 기말 야식 나눔", "🥟 Finals snack run")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`마지막 층까지 만두가 돌았어요. 자치회장이 "단톡방에 불평이 하나도 없네" 한다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `Dumplings reached the last floor. The council head says, "Not a single complaint in the group chat." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 동은 다 돌았어요. 다음 동.", "This wing is done. Next wing.");
    const why = z => z.left ? L(`아직 ${z.left}개 층이 순서에 없어요.`, `${z.left} floors aren't in the order yet.`) : L(`배고픈 시간 합이 ${z.k}명분이에요. ${z.best}까지 줄일 수 있어요.`, `Total hungry-minutes: ${z.k}. It can go down to ${z.best}.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`동 ${c.i + 1}/2. 층을 차례로 누르면 도는 순서가 돼요. 순서에 있는 층을 누르면 빠져요. 층마다 학생 수 x 그 층이 끝나는 시각을 더한 배고픈 시간 합을 가장 적게. 지금 ${cost(P.fs, c.ord)}, 틀린 점검 ${c.miss}번.`, `Wing ${c.i + 1}/2. Tap floors in the order you'll visit. Tap one in the order to remove it. Minimize the sum of students x the minute their floor is served. Now ${cost(P.fs, c.ord)}, wrong checks: ${c.miss}.`)));
        const list = el("div"); list.style.cssText = "display:flex;flex-direction:column;gap:4px;margin:6px 0";
        let clock = 0; const fin = {}; c.ord.forEach(i => { clock += P.fs[i].t; fin[i] = clock; });
        P.fs.forEach((f, i) => {
          const k = c.ord.indexOf(i), b = btn(`${k >= 0 ? `#${k + 1} ` : ""}${f.f}${L("층", "F")}  ⏱${f.t}${L("분", "m")}  🙋${f.w}${L("명", "")}${k >= 0 ? `  → ${fin[i]}${L("분에 끝", "m")}` : ""}`, () => { tap(i); open(); });
          b.dataset.floor = i; b.style.cssText = `text-align:left;padding:8px;border-radius:8px;white-space:nowrap;color:#eef2ff;border:2px solid ${k >= 0 ? "#fbbf24" : "#334155"};background:${k >= 0 ? "#78350f" : "#1e293b"}`;
          list.append(b);
        });
        parts.push(list);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 빼기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${z.cut ? `뒤쪽 ${z.cut}개 층을 빼고 ` : ""}다음 층을 붙였어요. "빨리 끝나는 것도, 사람 많은 것도 아니야. 한 사람당 몇 분 드는지를 봐."`, `${nm(c.friend)} ${z.cut ? `drops the last ${z.cut} floor(s) and ` : ""}adds the next floor. "Not the quickest, not the biggest. Look at minutes per person."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 20~23시, 세종관 생활관 자치회가 기말 야식 만두를 층마다 나눠 줄 학생을 찾아요.", "Tuesdays 20:00-23:00, the Sejong Hall dorm council needs someone to hand out finals-week dumplings floor by floor."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 만두는 다 나눴어요. 복도에 만두 냄새가 남았다.", "This week's dumplings are handed out. The hallway still smells of them."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("야식 나눔은 20~23시예요.", "The snack run is 20:00-23:00."))); return frame(parts); }
      parts.push(el("p", null, L("자치회장: \"만두는 한 사람이 층마다 들고 돌아. 기다리는 사람 수 곱하기 기다린 분을 다 더한 게 단톡방 불평 수랑 똑같더라. 빨리 끝나는 층부터 해도, 사람 많은 층부터 해도 꼭 불평이 나와.\"", "Council head: \"One person carries the dumplings floor to floor. Total people times minutes waited matches the number of complaints in the group chat, every time. Quickest floors first or biggest floors first, someone always complains.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🥟 만두 상자 받기", "🥟 Take the dumpling boxes"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#dumplingrun-card")?.remove();
      const box = el("div", "fact"); box.id = "dumplingrun-card";
      const b = btn(L("🥟 기말 야식 나눔 알바", "🥟 Finals snack run shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🥟", color: "#fbbf24", t: L("만두 나누는 중", "Handing out dumplings"), m: L(`동 ${S.cur.i + 1}/2`, `Wing ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 23) return null;
      return { ic: "🥟", color: "#fbbf24", t: L("기말 야식 나눔 알바", "Finals snack run shift"), m: L("화 20~23시, 세종관(E8)", "Tue 20:00-23:00, Sejong Hall (E8)"), go: open, later: h() < 18 };
    });
    K.dumplingRun = { open, start, tap, check, reset, hint, cur, cost, best, order, spt, heavy, make, get state() { return S; } };
  });
})();
