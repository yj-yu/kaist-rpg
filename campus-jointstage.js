/* campus-jointstage.js: 🫂 태울관(N13) 동아리 연합 합동 무대 팀 짜기 알바. 금요일 17~20시, 주마다 한 번, 건물 카드.
   - 동아리 사이 선은 "함께 무대에 서 본 적 있음". 합동 무대 팀은 고른 동아리끼리 모두 서로 선으로 이어져 있어야 한다(클리크).
   - 그런 팀 가운데 가장 큰 팀을 찾는다. 판 둘(동아리 9개, 11개).
   - "선이 가장 많은 동아리부터, 지금 팀 모두와 이어진 것 가운데 선 많은 것부터"(greedy)로는 최대보다 작아지는 판만 낸다.
   - 동아리를 누르면 넣거나 뺀다. 팀 안에서 안 이어진 쌍은 빨간 점선. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 가장 가까운 최대 팀 쪽으로 동아리 하나를 넣거나 빼 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 jointStage {stars, friend, first, pay}
   API: KRPG.jointStage = {open(), start(friend), tap(i), check(), reset(), hint(), cur(), isClique, best, greedy, verdict, make, state}
   저장 "kaist.jointstage.v1"  끄기 ?jointstage=0, 시험 ?jointstageany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]jointstage=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.jointstage.v1", ANY = /[?&]jointstageany=1\b/.test(location.search), CODE = "N13";
  const CLUB = [["밴드", "Band"], ["댄스", "Dance"], ["합창", "Choir"], ["국악", "Gugak"], ["마술", "Magic"], ["연극", "Drama"], ["힙합", "Hip-hop"], ["아카펠라", "A cappella"], ["관현악", "Orchestra"], ["재즈", "Jazz"], ["풍물", "Pungmul"]];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const bits = x => { let c = 0; while (x) { c += x & 1; x >>>= 1; } return c; };

  // P: {n, adj[] 이웃 비트}. sel: 고른 동아리 비트
  const isClique = (P, sel) => { for (let i = 0; i < P.n; i++) if (sel >> i & 1 && (sel & ~(1 << i) & ~P.adj[i])) return false; return true; };
  function best(P) {
    let bk = 0, sols = [];
    for (let s = 1; s < 1 << P.n; s++) { const k = bits(s); if (k < bk || !isClique(P, s)) continue; if (k > bk) { bk = k; sols = []; } sols.push(s); }
    return { k: bk, sols };
  }
  function greedy(P) {
    const deg = P.adj.map(bits); let sel = 0;
    while (true) {
      let bj = -1; for (let j = 0; j < P.n; j++) { if (sel >> j & 1 || (sel & ~P.adj[j])) continue; if (bj < 0 || deg[j] > deg[bj]) bj = j; }
      if (bj < 0) return bits(sel); sel |= 1 << bj;
    }
  }
  function verdict(P, sel) {
    for (let a = 0; a < P.n; a++) for (let b = a + 1; b < P.n; b++) if (sel >> a & 1 && sel >> b & 1 && !(P.adj[a] >> b & 1)) return { ok: false, gap: [a, b] };
    const k = bits(sel), o = best(P).k; if (k < o) return { ok: false, small: k, opt: o };
    return { ok: true };
  }
  function make(seed) {
    let v = mix("js" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = (n, p) => {
      for (let t = 0; t < 4000; t++) {
        const adj = Array(n).fill(0); for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (R(100) < p) { adj[a] |= 1 << b; adj[b] |= 1 << a; }
        const P = { n, adj }, B = best(P); if (B.k < 4 || greedy(P) >= B.k) continue;
        return { ...P, opt: B.k, sol: B.sols[0] };
      }
      return null;
    };
    const p = one(9, 50), q = one(11, 50);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 18, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 17 && h() < 20);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, sel: 0, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(i) { const c = S.cur; i = +i; if (!c || !(i >= 0 && i < c.ps[c.i].n)) return null; c.sel ^= 1 << i; save(); return !!(c.sel >> i & 1); }
    function check() {
      const c = S.cur; if (!c) return null; const v = verdict(c.ps[c.i], c.sel);
      if (!v.ok) { c.miss++; save(); return { ...v, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.sel = 0;
      if (c.i < 2) { save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("동아리 합동 무대 알바", "Joint club stage shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "jointStage");
      K.rpg?.addXP?.(20 + stars * 12, L("합동 무대 팀 짜기", "Joint stage teams"));
      K.emit("jointStage", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.sel = 0; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let t = P.sol, bd = 99; for (const s of best(P).sols) { const dd = bits(s ^ c.sel); if (dd < bd) { bd = dd; t = s; } }
      const diff = t ^ c.sel; if (!diff) return null;
      const pick = (c.sel & diff) || diff, k = 31 - Math.clz32(pick & -pick);
      c.sel ^= 1 << k; c.hinted = c.i; save(); return { k, on: !!(c.sel >> k & 1) };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "jointstage"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🫂 동아리 합동 무대", "🫂 Joint club stage")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const cn = i => L(CLUB[i][0], CLUB[i][1]);
    const doneMsg = z => z.end ? L(`동아리연합회장이 팀 명단을 게시판에 붙인다. "역대 가장 큰 합동 무대네." 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The club union head pins the roster to the board. "Biggest joint stage ever." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 공연 팀은 정했어요. 다음 공연.", "This show's team is set. Next show.");
    const why = z => z.gap ? L(`${cn(z.gap[0])}, ${cn(z.gap[1])} 동아리는 같이 무대에 서 본 적이 없어요.`, `${cn(z.gap[0])} and ${cn(z.gap[1])} have never shared a stage.`) : L(`팀이 ${z.small}개예요. ${z.opt}개까지 모을 수 있어요.`, `The team has ${z.small}. You can gather ${z.opt}.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], W = 320, Rr = 120, cx = W / 2, cy = W / 2;
        const pos = Array.from({ length: P.n }, (_, i) => [cx + Rr * Math.sin((2 * Math.PI * i) / P.n), cy - Rr * Math.cos((2 * Math.PI * i) / P.n)]);
        parts.push(el("p", "letter", L(`공연 ${c.i + 1}/2. 선은 함께 무대에 서 본 사이. 고른 동아리끼리 모두 선으로 이어져야 한 팀이 돼요. 가장 큰 팀을 찾으세요. 빨간 점선은 팀 안에서 안 이어진 쌍. 지금 ${bits(c.sel)}개, 틀린 점검 ${c.miss}번.`, `Show ${c.i + 1}/2. Lines mean two clubs have shared a stage. Every pair in the team must be linked. Find the biggest team. Red dashes are unlinked pairs in your team. Now ${bits(c.sel)}, wrong checks: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = `position:relative;width:${W}px;height:${W}px;margin:6px auto`;
        let svg = `<svg width="${W}" height="${W}" style="position:absolute;left:0;top:0">`;
        for (let a = 0; a < P.n; a++) for (let b = a + 1; b < P.n; b++) {
          const ia = c.sel >> a & 1, ib = c.sel >> b & 1, e = P.adj[a] >> b & 1;
          if (e) svg += `<line x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}" stroke="${ia && ib ? "#4ade80" : "#475569"}" stroke-width="${ia && ib ? 3 : 1.5}"/>`;
          else if (ia && ib) svg += `<line x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="5 4"/>`;
        }
        box.innerHTML = svg + "</svg>";
        for (let i = 0; i < P.n; i++) {
          const on = !!(c.sel >> i & 1), b = el("button", null, cn(i)); b.type = "button"; b.dataset.club = i;
          b.style.cssText = `position:absolute;left:${pos[i][0] - 30}px;top:${pos[i][1] - 17}px;width:60px;height:34px;padding:0;font-size:12px;font-weight:800;border-radius:17px;color:#0f172a;background:${on ? "#4ade80" : "#e2e8f0"};border:${on ? "2px solid #14532d" : "1px solid #64748b"}`;
          b.onclick = () => { tap(i); open(); }; box.append(b);
        }
        parts.push(box);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 빼기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${jo(cn(z.k), "을", "를")} ${z.on ? "넣었어요" : "뺐어요"}. "인맥 넓은 동아리부터 넣으면 그 친구들끼리는 서로 모를 때가 많아. 서로서로 아는 작은 무리를 키워 봐."`, `${nm(c.friend)} ${z.on ? "adds" : "drops"} ${cn(z.k)}. "Start with the best-connected club and its friends often don't know each other. Grow a small group where everyone knows everyone."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 17~20시, 태울관 동아리연합회가 합동 무대 팀을 짜 줄 학생을 찾아요.", "Fridays 17:00-20:00, the club union in Taeul Hall needs a student to build joint stage teams."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 합동 무대 팀은 다 짰어요. 연습실에서 리허설 소리가 새어 나온다.", "This week's joint teams are set. Rehearsal sounds leak from the practice rooms."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("합동 무대 알바는 17~20시예요.", "The joint stage shift runs 17:00-20:00."))); return frame(parts); }
      parts.push(el("p", null, L("동아리연합회장: \"합동 무대는 서로 한 번이라도 같이 서 본 동아리끼리만 모으기로 했어. 처음 맞추는 사이는 사고가 나거든. 그 조건으로 가장 큰 팀을 만들어 줘.\"", "Club union head: \"Joint stages only bring together clubs that have all performed with each other before. First-time pairings cause accidents. Build the biggest team under that rule.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🫂 동아리 관계도 받기", "🫂 Take the club map"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#jointstage-card")?.remove();
      const box = el("div", "fact"); box.id = "jointstage-card";
      const b = btn(L("🫂 동아리 합동 무대 알바", "🫂 Joint club stage shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🫂", color: "#4ade80", t: L("합동 무대 팀 짜는 중", "Building joint stage teams"), m: L(`공연 ${S.cur.i + 1}/2`, `Show ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 20) return null;
      return { ic: "🫂", color: "#4ade80", t: L("동아리 합동 무대 알바", "Joint club stage shift"), m: L("금 17~20시, 태울관(N13)", "Fri 17:00-20:00, N13"), go: open, later: h() < 15 };
    });
    K.jointStage = { open, start, tap, check, reset, hint, cur, isClique, best, greedy, verdict, make, get state() { return S; } };
  });
})();
