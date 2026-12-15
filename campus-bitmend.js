/* campus-bitmend.js: 📠 정보전자공학동(E3) 무선 모뎀 수신 부호 고치기 알바. 화요일 10~13시, 주마다 한 번, 건물 카드.
   - 시험 모뎀이 보낸 낱말(비트 줄)이 잡음 때문에 틀려서 온다. 검사 비트 묶음(해밍 부호)마다 켜진 등이 어느 비트가 뒤집혔는지 알려 준다.
   - 판 하나: 해밍(7,4) 낱말 셋, 비트 하나씩 뒤집혀 온다. 판 둘: 전체 검사 비트가 붙은 16비트(SECDED) 낱말 넷. 멀쩡한 것, 하나 뒤집힌 것, 둘 뒤집힌 것이 섞여 온다.
   - 비트를 눌러 뒤집고 "보내기", 둘이 뒤집혀 고칠 수 없으면 "다시 보내 달라". 등은 받은 그대로의 검사 결과라 비트를 뒤집어도 바뀌지 않는다.
   - 낱말마다 틀리면 틀린 한 번. 판에서 한 번까지 틀리면 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 지금 낱말의 답을 알려 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 bitMend {stars, friend, first, pay}
   API: KRPG.bitMend = {open(), start(friend), flip(p), send(), resend(), reset(), hint(), cur(), encode, syndrome, judge, make, state}
   저장 "kaist.bitmend.v1"  끄기 ?bitmend=0, 시험 ?bitmendany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bitmend=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.bitmend.v1", ANY = /[?&]bitmendany=1\b/.test(location.search), CODE = "E3";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const LAMP = ["#ef4444", "#22c55e", "#3b82f6", "#eab308"];

  // r 검사 비트, ext면 0번 자리에 전체 검사 비트. 자리 1..2^r-1, 2의 거듭제곱 자리는 검사 비트
  const size = (r, ext) => (1 << r) - 1 + (ext ? 1 : 0);
  function encode(r, ext, data) {
    const n = (1 << r) - 1, w = new Array(n + 1).fill(0); let k = 0;
    for (let p = 1; p <= n; p++) if (p & (p - 1)) w[p] = data[k++] | 0;
    for (let j = 0; j < r; j++) { let s = 0; for (let p = 1; p <= n; p++) if (p >> j & 1) s ^= w[p]; w[1 << j] = s; }
    if (ext) w[0] = w.reduce((a, b) => a ^ b, 0);
    return ext ? w : w.slice(1);
  }
  // 받은 낱말의 검사 결과: s(뒤집힌 자리 번호), p(전체 검사가 어긋났는지)
  function syndrome(r, ext, w) {
    const n = (1 << r) - 1, at = p => ext ? w[p] : w[p - 1]; let s = 0;
    for (let j = 0; j < r; j++) { let x = 0; for (let p = 1; p <= n; p++) if (p >> j & 1) x ^= at(p); if (x) s |= 1 << j; }
    return { s, p: ext ? w.reduce((a, b) => a ^ b, 0) : null };
  }
  // 받은 낱말에 할 일: {fix: 배열 칸 번호 또는 -1(그대로)} 또는 {resend: true}
  function judge(r, ext, w) {
    const { s, p } = syndrome(r, ext, w);
    if (!ext) return { fix: s ? s - 1 : -1 };
    if (!s && !p) return { fix: -1 };
    if (p) return { fix: s };
    return { resend: true };
  }
  function make(seed) {
    let v = mix("bm1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const word = (r, ext, err) => {
      const n = (1 << r) - 1, k = n - r, data = Array.from({ length: k }, () => R(2)), code = encode(r, ext, data), got = code.slice(), N = got.length, at = [];
      while (at.length < err) { const p = R(N); if (!at.includes(p)) at.push(p); }
      at.forEach(p => { got[p] ^= 1; });
      return { code, got, err, at };
    };
    const kinds = [0, 1, 1, 2], ks = kinds.slice(); for (let i = ks.length - 1; i > 0; i--) { const j = R(i + 1); [ks[i], ks[j]] = [ks[j], ks[i]]; }
    // 둘이 뒤집힌 낱말이 맨 처음에 오지 않게(규칙을 먼저 익히도록)
    if (ks[0] === 2) { const j = ks.findIndex(x => x !== 2); [ks[0], ks[j]] = [ks[j], ks[0]]; }
    return [
      { r: 3, ext: false, ws: [0, 1, 2].map(() => word(3, false, 1)) },
      { r: 4, ext: true, ws: ks.map(e => word(4, true, e)) }
    ];
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const curW = c => c.ps[c.i].ws[c.j];
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk());
      S.cur = { ps, i: 0, j: 0, g: ps[0].ws[0].got.slice(), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function flip(p) { const c = S.cur; p = +p; if (!c || !(p >= 0 && p < c.g.length)) return null; c.g[p] ^= 1; save(); return c.g[p]; }
    function next(c) {
      const P = c.ps[c.i]; c.j++;
      if (c.j < P.ws.length) { c.g = P.ws[c.j].got.slice(); save(); return { ok: true }; }
      const sc = c.miss <= 1 ? 1 : 0; c.stars += sc; c.i++; c.j = 0; c.miss = 0;
      if (c.i < 2) { c.g = c.ps[c.i].ws[0].got.slice(); save(); return { ok: true, board: true, star: sc }; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("모뎀 부호 고치기 알바", "Modem error-fixing shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "bitMend");
      K.rpg?.addXP?.(20 + stars * 12, L("수신 부호 고치기", "Fixing received codes"));
      K.emit("bitMend", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ok: true, board: true, star: sc, end: { stars, pay } };
    }
    function send() {
      const c = S.cur; if (!c) return null; const W = curW(c);
      if (W.err === 2 || c.g.some((x, p) => x !== W.code[p])) { c.miss++; save(); return { wrong: true, two: W.err === 2, miss: c.miss }; }
      return next(c);
    }
    function resend() {
      const c = S.cur; if (!c) return null; const W = curW(c);
      if (W.err !== 2) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      return next(c);
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = curW(c).got.slice(); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], W = curW(c);
      c.hinted = c.i; save(); return judge(P.r, P.ext, W.got);
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bitmend"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("📠 정보전자공학동 모뎀 시험실", "📠 E3 modem test lab")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`마지막 낱말까지 받아 내자 화면에 시험 문장이 깨끗하게 뜬다. 연구원: "잡음 속에서도 다 건졌네요." 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `The last word comes through and the test sentence appears clean on screen. Researcher: "You pulled everything out of the noise." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : z.board ? L("이 모뎀은 끝. 이번엔 전체 검사 비트가 붙은 16비트 모뎀이에요.", "That modem's done. Next is the 16-bit modem with an overall parity bit.") : L("받았어요. 다음 낱말이 들어온다.", "Received. The next word comes in.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], W = curW(c), N = c.g.length, sy = syndrome(P.r, P.ext, W.got), pos = q => P.ext ? q : q + 1;
        parts.push(el("p", "letter", P.ext
          ? L(`모뎀 2/2, 낱말 ${c.j + 1}/${P.ws.length}. 자리 0은 전체 검사 비트예요. 색 등은 그 색 점이 찍힌 비트들의 1 개수가 홀수면 켜져요. 전체 등만 켜지거나 색 등과 함께 켜지면 비트 하나가 뒤집힌 것, 색 등만 켜지고 전체 등이 꺼져 있으면 둘이 뒤집혀 못 고쳐요. 틀린 횟수 ${c.miss}번.`, `Modem 2/2, word ${c.j + 1}/${P.ws.length}. Position 0 is the overall parity bit. A colored lamp lights when the bits with its colored dot hold an odd number of 1s. If the overall lamp is lit, one bit flipped; if only colored lamps are lit, two bits flipped and it can't be fixed. Mistakes: ${c.miss}.`)
          : L(`모뎀 1/2, 낱말 ${c.j + 1}/${P.ws.length}. 비트 하나가 뒤집혀 왔어요. 색 등은 그 색 점이 찍힌 비트들의 1 개수가 홀수면 켜져요. 켜진 등의 점은 다 있고 꺼진 등의 점은 없는 비트를 찾아 뒤집어요. 틀린 횟수 ${c.miss}번.`, `Modem 1/2, word ${c.j + 1}/${P.ws.length}. One bit flipped on the way. A colored lamp lights when the bits with its colored dot hold an odd number of 1s. Find the bit that has every lit lamp's dot and no dark lamp's dot, and flip it. Mistakes: ${c.miss}.`)));
        const lamps = el("div", "row"); lamps.style.cssText = "justify-content:center;gap:10px;margin:6px 0";
        for (let j = 0; j < P.r; j++) { const on = sy.s >> j & 1, t = el("span", null, on ? "●" : "○"); t.dataset.lamp = j; t.style.cssText = `font-size:26px;color:${LAMP[j]};opacity:${on ? 1 : 0.45}`; lamps.append(t); }
        if (P.ext) { const t = el("span", null, sy.p ? L("● 전체", "● all") : L("○ 전체", "○ all")); t.dataset.lamp = "all"; t.style.cssText = `font-size:18px;color:#f8fafc;opacity:${sy.p ? 1 : 0.45};align-self:center`; lamps.append(t); }
        parts.push(lamps);
        const box = el("div"); box.style.cssText = `display:grid;grid-template-columns:repeat(${N > 8 ? 8 : N},36px);gap:3px;margin:6px auto;width:max-content;background:#0f172a;padding:6px;border-radius:10px`;
        for (let q = 0; q < N; q++) {
          const p = pos(q), chg = c.g[q] !== W.got[q], t = btn("", () => { flip(q); open(); }); t.dataset.bit = q;
          const dots = []; for (let j = 0; j < P.r; j++) if (p >> j & 1) dots.push(`<i style="display:inline-block;width:6px;height:6px;border-radius:3px;margin:0 1px;background:${LAMP[j]}"></i>`);
          const chk = p === 0 || !(p & (p - 1));
          t.innerHTML = `<small style="display:block;font-size:9px;opacity:.7">${p}${chk ? "*" : ""}</small><b style="font-size:18px">${c.g[q]}</b><span style="display:block;line-height:6px">${dots.join("")}</span>`;
          t.style.cssText = `width:36px;height:54px;padding:2px 0;border-radius:6px;color:#f8fafc;background:${chg ? "#9333ea" : chk ? "#334155" : "#1e293b"};border:1px solid ${chg ? "#e9d5ff" : "#475569"}`;
          box.append(t);
        }
        parts.push(box);
        parts.push(el("p", "sub", L("*는 검사 비트. 보라색은 내가 뒤집은 비트.", "* marks a parity bit. Purple bits are ones you flipped.")));
        const r2 = el("div", "row");
        const sb = btn(L("📤 보내기", "📤 Send"), () => { const z = send(); note = z?.ok ? doneMsg(z) : z?.two ? L("연구원: \"이건 둘이 뒤집힌 낱말이라 하나 고쳐서 보내면 엉뚱한 글자가 돼요.\"", "Researcher: \"Two bits flipped in this one. Fixing one just makes a wrong letter.\"") : L("연구원이 화면을 보더니 고개를 젓는다. \"글자가 깨졌어요. 등을 다시 봐요.\"", "The researcher checks the screen and shakes their head. \"The letter came out garbled. Look at the lamps again.\""); open(); }); sb.dataset.go = "send"; r2.append(sb);
        if (P.ext) { const rb = btn(L("🔁 다시 보내 달라", "🔁 Ask to resend"), () => { const z = resend(); note = z?.ok ? doneMsg(z) : L("연구원: \"이건 고칠 수 있는 낱말이었어요. 다시 보내면 시간만 들어요.\"", "Researcher: \"That one was fixable. Asking for a resend just wastes time.\""); open(); }); rb.dataset.go = "resend"; r2.append(rb); }
        const rs = btn(L("↩️ 받은 그대로", "↩️ As received"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = z.resend ? L(`${nm(c.friend)}: "전체 등이 꺼졌는데 색 등이 켜졌잖아. 둘이 뒤집힌 거야, 다시 보내 달라고 해."`, `${nm(c.friend)}: "The overall lamp is dark but colored ones are lit. Two flips. Ask for a resend."`) : z.fix < 0 ? L(`${nm(c.friend)}: "등이 하나도 안 켜졌어. 그대로 보내면 돼."`, `${nm(c.friend)}: "No lamps lit. Just send it."`) : L(`${nm(c.friend)}: "켜진 등을 이진수로 읽어 봐. ${pos(z.fix)}번 자리야."`, `${nm(c.friend)}: "Read the lit lamps as a binary number. It's position ${pos(z.fix)}."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 10~13시, 정보전자공학동 모뎀 시험실에서 수신 부호 고칠 알바를 구해요.", "Tuesdays 10:00-13:00, the E3 modem test lab hires help fixing received codes."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 시험은 끝났어요. 모뎀 불빛만 깜박인다.", "This week's tests are done. Only the modem lights blink."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("모뎀 시험은 10~13시예요.", "Modem tests run 10:00-13:00."))); return frame(parts); }
      parts.push(el("p", null, L("연구원: \"새 모뎀을 일부러 잡음 많은 데서 시험해요. 검사 비트 등을 보고 뒤집힌 비트를 고쳐서 넘겨 주세요. 둘이 뒤집힌 건 고치지 말고 다시 보내 달라고 하고요.\"", "Researcher: \"We test the new modem in heavy noise on purpose. Read the parity lamps, fix the flipped bit and pass it on. If two bits flipped, don't fix it; ask for a resend.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("📠 시험 시작", "📠 Start the test"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#bitmend-card")?.remove();
      const box = el("div", "fact"); box.id = "bitmend-card";
      const b = btn(L("📠 모뎀 부호 고치기 알바", "📠 Modem error-fixing shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "📠", color: "#7c3aed", t: L("모뎀 부호 고치는 중", "Fixing modem codes"), m: L(`모뎀 ${S.cur.i + 1}/2`, `Modem ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "📠", color: "#7c3aed", t: L("모뎀 부호 고치기 알바", "Modem error-fixing shift"), m: L("화 10~13시, 정보전자공학동(E3)", "Tue 10:00-13:00, E3"), go: open, later: h() < 8 };
    });
    K.bitMend = { open, start, flip, send, resend, reset, hint, cur, encode, syndrome, judge, make, get state() { return S; } };
  });
})();
