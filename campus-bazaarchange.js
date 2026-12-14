/* campus-bazaarchange.js: 🪙 인터내셔널센터(W2-1) 나눔 바자회 쿠폰 거스름 봉사. 금요일 11~14시, 건물 카드에서 주마다 한 번.
   - 바자회는 위원회가 찍은 4점, 3점, 1점 쿠폰으로만 거스름을 준다. 상자 속 쿠폰 수는 정해져 있다.
   - 손님 다섯이 차례로 온다. 손님마다 거스름을 딱 맞게 쟁반에 올려 건넨다. 쿠폰이 모자라 뒤 손님에게 못 주면 처음부터.
   - 다섯 명에게 건넨 쿠폰 수 합이 가장 적으면(깊이 우선 전수) 별 둘, 하나 더면 별 하나.
   - 판은 "큰 쿠폰부터" 욕심이 가장 적은 수보다 2장 이상 많거나 막히는 것만 낸다(6 = 3+3이 4+1+1보다 적다).
   - 친구(우정 1단계)와 오면 한 번, 지금 손님 거스름을 가장 좋게 맞춰 건네 준다(why bazaarChange, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 bazaarChange {stars, friend, first, used, best}
   API: KRPG.bazaarChange = {open(), start(friend), put(v), undo(), give(), reset(), hint(), cur(), best, greedy, make, state}
   저장 "kaist.bazaarchange.v1"  끄기 ?bazaarchange=0, 시험 ?bazaarchangeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bazaarchange=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.bazaarchange.v1", ANY = /[?&]bazaarchangeany=1\b/.test(location.search), CODE = "W2-1", D = [4, 3, 1], NC = 5;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 한 손님 거스름을 맞추는 방법들 [4점 수, 3점 수, 1점 수]
  function ways(amt, st) {
    const o = [];
    for (let a = 0; a <= st[0] && a * 4 <= amt; a++) for (let b = 0; b <= st[1] && a * 4 + b * 3 <= amt; b++) { const c = amt - a * 4 - b * 3; if (c <= st[2]) o.push([a, b, c]); }
    return o;
  }
  // 남은 손님 모두에게 줄 때 가장 적은 쿠폰 수와 첫 손님 방법. 못 주면 null
  function best(st, amts) {
    if (!amts.length) return { n: 0, first: null };
    let bn = Infinity, bw = null;
    for (const w of ways(amts[0], st)) {
      const r = best([st[0] - w[0], st[1] - w[1], st[2] - w[2]], amts.slice(1)); if (!r) continue;
      const n = w[0] + w[1] + w[2] + r.n; if (n < bn) { bn = n; bw = w; }
    }
    return bw ? { n: bn, first: bw } : null;
  }
  // 큰 쿠폰부터 욕심. 막히면 null
  function greedy(st, amts) {
    st = st.slice(); let n = 0;
    for (const amt of amts) { let r = amt; for (let k = 0; k < 3; k++) { const t = Math.min(st[k], Math.floor(r / D[k])); st[k] -= t; r -= t * D[k]; n += t; } if (r) return null; }
    return n;
  }
  function make(seed) {
    let v = mix("bz" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    for (let t = 0; t < 500; t++) {
      const amts = Array.from({ length: NC }, () => 2 + R(8)), st = [2 + R(4), 2 + R(4), 1 + R(4)];
      const b = best(st, amts); if (!b) continue;
      const g = greedy(st, amts); if (g != null && g < b.n + 2) continue;
      return { st, amts, best: b.n };
    }
    return null;
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 12, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 11 && h() < 14);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => ({ P, st: P.st.slice(), i: 0, tray: [], used: 0 });
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const P = make(wk()); if (!P) return null;
      S.cur = { ...fresh(P), friend, hinted: false };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const sum = a => a.reduce((x, y) => x + y, 0);
    function put(v) {
      const c = S.cur, k = D.indexOf(+v); if (!c || k < 0) return null;
      const inTray = c.tray.filter(x => x === D[k]).length;
      if (inTray >= c.st[k] || sum(c.tray) + D[k] > c.P.amts[c.i]) return null;
      c.tray.push(D[k]); save(); return { tray: c.tray.slice(), sum: sum(c.tray) };
    }
    function undo() { const c = S.cur; if (!c || !c.tray.length) return false; c.tray.pop(); save(); return true; }
    function give() {
      const c = S.cur; if (!c || sum(c.tray) !== c.P.amts[c.i]) return null;
      for (const x of c.tray) c.st[D.indexOf(x)]--;
      c.used += c.tray.length; c.tray = []; c.i++;
      if (c.i < NC) { save(); return { next: c.i, stuck: !best(c.st, c.P.amts.slice(c.i)) }; }
      const bn = c.P.best, stars = c.used <= bn ? 2 : c.used <= bn + 1 ? 1 : 0;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "bazaarChange");
      K.rpg?.addXP?.(25 + stars * 12, L("나눔 바자회", "Charity bazaar"));
      K.emit("bazaarChange", { stars, friend: c.friend, first: S.n === 1, used: c.used, best: bn });
      return { done: true, used: c.used, best: bn, stars };
    }
    function reset() { const c = S.cur; if (!c) return false; Object.assign(c, fresh(c.P)); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted) return null;
      const r = best(c.st, c.P.amts.slice(c.i)); if (!r) return null;
      c.hinted = true; c.tray = [];
      r.first.forEach((n, k) => { for (let j = 0; j < n; j++) c.tray.push(D[k]); });
      return { w: r.first, z: give() };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bazaarchange"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪙 나눔 바자회 거스름", "🪙 Charity bazaar change")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const after = z => !z ? null : z.done ? L(`다섯 명 모두 건넸어요. 쿠폰 ${z.used}장(가장 적게 ${z.best}). 별 ${z.stars}개, 봉사 2시간.`, `All five served. ${z.used} coupons (fewest ${z.best}). ${z.stars} stars, 2 volunteer hours.`) : z.stuck ? L("앗, 남은 쿠폰으로는 뒤 손님 거스름을 맞출 수 없어요. 처음부터 다시 해 보세요.", "Uh oh, the coupons left can't make change for the customers still waiting. Try starting over.") : null;
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const amt = c.P.amts[c.i], s = sum(c.tray);
        parts.push(el("p", "letter", L(`손님 ${c.i + 1}/${NC}. 거스름 ${amt}점. 쟁반 ${s}점. 지금까지 건넨 쿠폰 ${c.used}장.`, `Customer ${c.i + 1}/${NC}. Change due: ${amt} points. Tray: ${s}. Coupons handed out so far: ${c.used}.`)));
        parts.push(el("p", "sub", L(`기다리는 손님 거스름: ${c.P.amts.slice(c.i + 1).join(", ") || "없음"}`, `Still waiting: ${c.P.amts.slice(c.i + 1).join(", ") || "none"}`)));
        const box = el("div", "row");
        D.forEach((v, k) => {
          const left = c.st[k] - c.tray.filter(x => x === v).length;
          const b = btn(L(`${v}점 쿠폰 (${left}장)`, `${v}-pt (${left} left)`), () => { put(v); open(); }); b.dataset.coin = v;
          b.style.cssText += ";white-space:nowrap;background:" + ["#b45309", "#0e7490", "#4d7c0f"][k];
          if (left <= 0) b.disabled = true; box.append(b);
        });
        parts.push(box);
        const tray = el("p", null, L(`쟁반: ${c.tray.join(" + ") || "비었음"}`, `Tray: ${c.tray.join(" + ") || "empty"}`)); tray.style.fontSize = "18px"; parts.push(tray);
        const r2 = el("div", "row");
        const gb = btn(L("🤲 건네기", "🤲 Hand over"), () => { const z = give(); note = after(z); open(); }); gb.dataset.go = "give"; if (s !== amt) gb.disabled = true; r2.append(gb);
        const ub = btn(L("↩️ 하나 빼기", "↩️ Take one back"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Start over"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = after(z.z) || L(`${jo(nm(c.friend), "이", "가")} 쿠폰을 골라 건넸어요. "뒷사람 것까지 남겨 둬야지."`, `${nm(c.friend)} picks the coupons and hands them over. "Gotta save some for the people behind."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 11~14시, 인터내셔널센터 나눔 바자회에서 거스름 봉사자를 찾아요.", "Fridays 11:00-14:00, the charity bazaar at the International Center needs a change volunteer."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 바자회는 끝났어요. 모금함이 꽤 묵직하다.", "This week's bazaar is over. The donation box feels heavy."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("바자회는 11~14시예요.", "The bazaar runs 11:00-14:00."))); return frame(parts); }
      parts.push(el("p", null, L("위원장: \"쿠폰을 4점, 3점, 1점으로만 찍었어. 상자에 든 게 전부야. 큰 것부터 주면 뒤 손님 거스름이 안 맞을 수 있어. 6점은 4+1+1보다 3+3이 한 장 적지.\"", "Organizer: \"We only printed 4, 3 and 1 point coupons, and what's in the box is all we have. Big ones first can leave later customers short. Six is 3+3, one fewer than 4+1+1.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🪙 계산대 맡기", "🪙 Take the counter"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#bazaarchange-card")?.remove();
      const box = el("div", "fact"); box.id = "bazaarchange-card";
      const b = btn(L("🪙 나눔 바자회 계산대", "🪙 Bazaar counter"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪙", color: "#fde68a", t: L("바자회 거스름 주는 중", "Making bazaar change"), m: L(`손님 ${S.cur.i + 1}/${NC}`, `Customer ${S.cur.i + 1}/${NC}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 14) return null;
      return { ic: "🪙", color: "#fde68a", t: L("나눔 바자회 봉사", "Charity bazaar"), m: L("금 11~14시, 인터내셔널센터(W2-1)", "Fri 11:00-14:00, International Center (W2-1)"), go: open, later: h() < 9 };
    });
    K.bazaarChange = { open, start, put, undo, give, reset, hint, cur, best, greedy, make, get state() { return S; } };
  });
})();
