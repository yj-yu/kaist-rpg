/* campus-truthcard.js: 😇 희망관(W4-4) 층 모임 진실 카드 게임 진행 알바(기숙사 자치회). 목요일 20~23시, 주마다 한 번, 건물 카드.
   - 참가자마다 진실 카드나 거짓 카드를 몰래 뽑는다. 진실 카드는 늘 참말만, 거짓 카드는 늘 거짓말만 한다. 한 사람씩 한 마디씩 한다.
   - 진행자인 나는 말만 듣고 누가 어떤 카드인지 맞혀 발표한다(참말쟁이, 거짓말쟁이 논리 퍼즐).
   - 판 둘(넷, 다섯). 답이 하나뿐이고, 거의 모든 말이 있어야만 답이 정해지는 판만 낸다.
   - 사람마다 진실, 거짓을 눌러 고르고 발표한다. 틀리면 틀린 한 번. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 한 사람의 카드를 귀띔해 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 truthCard {stars, friend, first, pay}
   API: KRPG.truthCard = {open(), start(friend), mark(i, v), check(), reset(), hint(), cur(), ev, sols, make, state}
   저장 "kaist.truthcard.v1"  끄기 ?truthcard=0, 시험 ?truthcardany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]truthcard=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.truthcard.v1", ANY = /[?&]truthcardany=1\b/.test(location.search), CODE = "W4-4";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const bat = w => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0; };
  const eun = w => w + (bat(w) ? "은" : "는"), rang = w => w + (bat(w) ? "이랑" : "랑");
  const NAMES = [["민지", "Minji"], ["준호", "Junho"], ["서연", "Seoyeon"], ["도현", "Dohyun"], ["하은", "Haeun"]];

  // 말 s: [0,x] x는 진실 카드, [1,x] x는 거짓 카드, [2,x,y] 둘은 같은 카드, [3,x,y] 다른 카드, [4,k] 진실 카드는 k명, [5,x] 나와 x 중 적어도 하나는 거짓 카드
  function ev(s, a, me) {
    switch (s[0]) { case 0: return a[s[1]]; case 1: return !a[s[1]]; case 2: return a[s[1]] === a[s[2]]; case 3: return a[s[1]] !== a[s[2]]; case 4: return a.filter(Boolean).length === s[1]; default: return !a[me] || !a[s[1]]; }
  }
  // 모든 말과 맞는 카드 배정(비트 마스크) 목록. skip번 말은 빼고 본다
  function sols(st, skip = -1) {
    const n = st.length, o = [];
    for (let m = 0; m < 1 << n; m++) { const a = []; for (let i = 0; i < n; i++) a.push(!!(m >> i & 1)); if (st.every((s, i) => i === skip || a[i] === ev(s, a, i))) o.push(m); }
    return o;
  }
  function make(seed) {
    let v = mix("tc1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      for (let t = 0; t < 5000; t++) {
        const a = []; for (let i = 0; i < n; i++) a.push(!!R(2));
        if (a.every(Boolean)) continue;
        const st = [];
        for (let i = 0; i < n; i++) for (let g = 0; g < 50; g++) {
          const k = R(6), o = () => { let x; do x = R(n); while (x === i); return x; };
          let s; if (k < 2) s = [k, o()]; else if (k < 4) { const x = o(); let y; do y = o(); while (y === x); s = [k, x, y]; } else if (k === 4) s = [4, R(n + 1)]; else s = [5, o()];
          if (ev(s, a, i) === a[i]) { st.push(s); break; }
        }
        if (st.length < n || sols(st).length !== 1) continue;
        let need = 0; for (let i = 0; i < n; i++) if (sols(st, i).length > 1) need++;
        if (need >= n - 1) return { n, st, ans: a };
      }
      return null;
    };
    const p = one(4), q = one(5);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 21, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 20 && h() < 23);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const blank = P => new Array(P.n).fill(null);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: blank(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function mark(i, val) { const c = S.cur; i = +i; if (!c || !(i >= 0 && i < c.g.length)) return null; c.g[i] = val == null ? null : !!val; save(); return c.g; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (c.g.some(x => x == null)) return { blank: true };
      const wrong = c.g.filter((x, k) => x !== P.ans[k]).length;
      if (wrong) { c.miss++; save(); return { wrong, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = blank(c.ps[c.i]); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("층 모임 게임 진행 알바", "Floor game night host"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "truthCard");
      K.rpg?.addXP?.(20 + stars * 12, L("진실 카드 게임 진행", "Hosting the truth card game"));
      K.emit("truthCard", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = blank(c.ps[c.i]); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const A = c.ps[c.i].ans;
      let k = c.g.findIndex((x, j) => x != null && x !== A[j]); if (k < 0) k = c.g.findIndex(x => x == null); if (k < 0) return null;
      c.g[k] = A[k]; c.hinted = c.i; save(); return { k, v: A[k] };
    }

    let dialog = null, note = null, mate = null;
    const who = i => L(NAMES[i][0], NAMES[i][1]);
    const card = t => t ? L("진실 카드", "a truth card") : L("거짓 카드", "a lie card");
    function say(s) {
      switch (s[0]) {
        case 0: return L(`"${eun(NAMES[s[1]][0])} 진실 카드야."`, `"${NAMES[s[1]][1]} has a truth card."`);
        case 1: return L(`"${eun(NAMES[s[1]][0])} 거짓 카드야."`, `"${NAMES[s[1]][1]} has a lie card."`);
        case 2: return L(`"${rang(NAMES[s[1]][0])} ${eun(NAMES[s[2]][0])} 같은 카드야."`, `"${NAMES[s[1]][1]} and ${NAMES[s[2]][1]} have the same card."`);
        case 3: return L(`"${rang(NAMES[s[1]][0])} ${eun(NAMES[s[2]][0])} 다른 카드야."`, `"${NAMES[s[1]][1]} and ${NAMES[s[2]][1]} have different cards."`);
        case 4: return s[1] ? L(`"우리 중에 진실 카드는 딱 ${s[1]}명이야."`, `"Exactly ${s[1]} of us have truth cards."`) : L("\"우리 중에 진실 카드는 아무도 없어.\"", "\"None of us has a truth card.\"");
        default: return L(`"나랑 ${NAMES[s[1]][0]} 중 적어도 한 명은 거짓 카드야."`, `"At least one of me and ${NAMES[s[1]][1]} has a lie card."`);
      }
    }
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "truthcard"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("😇 희망관 진실 카드 게임", "😇 W4-4 truth card game")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`발표가 끝나자 다들 카드를 뒤집는다. 다 맞았다. "진행자 다음 주도 해 줘!" 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `When I finish, everyone flips their cards. All correct. "Host again next week!" ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("카드를 뒤집자 박수가 터진다. 다음 판은 다섯 명.", "Cards flip and the room claps. Next round has five players.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`판 ${c.i + 1}/2. 진실 카드는 늘 참말, 거짓 카드는 늘 거짓말만 해요. 말을 듣고 사람마다 카드를 골라 발표해요. 틀린 발표 ${c.miss}번.`, `Round ${c.i + 1}/2. Truth cards always tell the truth; lie cards always lie. Listen, pick each player's card, and announce. Wrong announcements: ${c.miss}.`)));
        P.st.forEach((s, i) => {
          const row = el("div"); row.style.cssText = "display:flex;align-items:center;gap:6px;margin:6px 0;padding:6px 8px;border-radius:10px;background:#1e293b";
          const tx = el("div", null, `${who(i)}: ${say(s)}`); tx.style.cssText = "flex:1;font-size:14px;line-height:1.4";
          row.append(tx);
          [[true, "😇"], [false, "😈"]].forEach(([t, ic]) => {
            const b = btn(ic, () => { mark(i, c.g[i] === t ? null : t); open(); }); b.dataset.who = i; b.dataset.v = t ? 1 : 0;
            b.style.cssText += `;width:40px;height:40px;padding:0;font-size:20px;background:${c.g[i] === t ? (t ? "#15803d" : "#b91c1c") : "#334155"};border:2px solid ${c.g[i] === t ? "#fff" : "#475569"}`;
            row.append(b);
          });
          parts.push(row);
        });
        parts.push(el("p", "sub", L("😇 진실 카드, 😈 거짓 카드. 한 번 더 누르면 지워요.", "😇 truth card, 😈 lie card. Tap again to clear.")));
        const r2 = el("div", "row");
        const cb = btn(L("📣 발표", "📣 Announce"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 안 고른 사람이 있어요.", "You haven't picked for everyone yet."); else if (z) note = L(`카드를 뒤집자 ${z.wrong}명이 틀렸다. 다들 웃는다. 카드를 다시 섞기 전에 한 번 더.`, `Cards flip: ${z.wrong} wrong. Everyone laughs. One more try before reshuffling.`); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 지우기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}(귓속말): "${eun(NAMES[z.k][0])} ${card(z.v)}야. 한 명을 진실이라고 놓고 말들이 서로 안 부딪히는지 끝까지 따라가 봐."`, `${nm(c.friend)} whispers: "${NAMES[z.k][1]} has ${card(z.v)}. Assume one person is truthful and follow every statement to see if anything clashes."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 20~23시, 희망관 자치회가 층 모임 게임 진행자를 찾아요.", "Thursdays 20:00-23:00, the W4-4 dorm council needs a host for floor game night."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 층 모임은 끝. 휴게실에 카드만 흩어져 있다.", "This week's floor night is over. Only cards are left scattered in the lounge."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("층 모임은 20~23시예요.", "Floor night runs 20:00-23:00."))); return frame(parts); }
      parts.push(el("p", null, L("자치회 층장: \"새로 들어온 친구들 서로 알게 하려고 진실 카드 게임을 해. 진행자는 말만 듣고 누가 거짓 카드인지 맞혀야 하는데, 다들 너무 잘 숨겨서 아무도 못 맞혀.\"", "Floor rep: \"We play the truth card game so new residents get to know each other. The host has to tell who holds a lie card just from what they say, but everyone hides it so well that no one gets it right.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("😇 진행 맡기", "😇 Host the game"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const cd = document.getElementById("card"), rw = cd?.querySelector(".row"); if (!rw || cd.hidden) return;
      cd.querySelector("#truthcard-card")?.remove();
      const box = el("div", "fact"); box.id = "truthcard-card";
      const b = btn(L("😇 층 모임 게임 진행 알바", "😇 Floor game night host"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "😇", color: "#7c3aed", t: L("진실 카드 게임 진행 중", "Hosting the truth card game"), m: L(`판 ${S.cur.i + 1}/2`, `Round ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 23) return null;
      return { ic: "😇", color: "#7c3aed", t: L("층 모임 게임 진행 알바", "Floor game night host"), m: L("목 20~23시, 희망관(W4-4)", "Thu 20:00-23:00, W4-4"), go: open, later: h() < 18 };
    });
    K.truthCard = { open, start, mark, check, reset, hint, cur, ev, sols, make, get state() { return S; } };
  });
})();
