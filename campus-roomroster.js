/* campus-roomroster.js: 🏡 교직원 숙소(N15) 택배 보관실 호실 명단 정리 알바. 월요일 18~21시, 주마다 한 번, 건물 카드.
   - 101~104호(왼쪽부터) 명단이 젖어 지워졌다. 경비실 메모 몇 줄만 남았다. 메모로 호실마다 누가 사는지, 어떤 택배가 왔는지(둘째 판은 현관 매트 색까지) 맞힌다(논리 표 퍼즐).
   - 판 둘(속성 둘, 셋). 메모로 답이 딱 하나 정해지고, 메모 하나라도 빼면 답이 둘 이상이 되는 판만 낸다. 호실을 바로 알려 주는 메모는 많아야 하나.
   - 칸을 누르면 값이 차례로 바뀐다. 다 채우고 확인한다. 틀리면 틀린 한 번. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 칸 하나를 맞게 채워 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 roomRoster {stars, friend, first, pay}
   API: KRPG.roomRoster = {open(), start(friend), cycle(r, a), check(), reset(), hint(), cur(), holds, count, make, state}
   저장 "kaist.roomroster.v1"  끄기 ?roomroster=0, 시험 ?roomrosterany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]roomroster=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.roomroster.v1", ANY = /[?&]roomrosterany=1\b/.test(location.search), CODE = "N15";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const P4 = (() => { const o = []; const go = (a, r) => { if (!r.length) { o.push(a); return; } r.forEach((x, i) => go([...a, x], [...r.slice(0, i), ...r.slice(i + 1)])); }; go([], [0, 1, 2, 3]); return o; })();
  // 속성: 0 사는 사람, 1 택배, 2 현관 매트. [짧은 표시, 주어 한국어, 주어 영어]
  const ATTR = [
    [["김", "김 선생님 댁", "Teacher Kim's place"], ["이", "이 선생님 댁", "Teacher Lee's place"], ["박", "박 선생님 댁", "Teacher Park's place"], ["최", "최 선생님 댁", "Teacher Choi's place"]],
    [["🍎", "사과 상자가 온 집", "the apple box home"], ["📚", "책 꾸러미가 온 집", "the book parcel home"], ["🪴", "화분이 온 집", "the potted plant home"], ["🎻", "악기가 온 집", "the instrument home"]],
    [["🔴", "빨간 매트 집", "the red mat home"], ["🟢", "초록 매트 집", "the green mat home"], ["🔵", "파란 매트 집", "the blue mat home"], ["🟡", "노란 매트 집", "the yellow mat home"]]
  ];
  const HEAD = [["사는 사람", "Resident"], ["택배", "Parcel"], ["매트", "Mat"]];

  // 풀이 s[a][v] = 속성 a의 값 v가 있는 호실(0~3). 메모: [종류, a, v, b, w] 또는 ["at", a, v, 호실]
  function holds(c, s) {
    const r = (a, v) => s[a][v];
    switch (c[0]) {
      case "same": return r(c[1], c[2]) === r(c[3], c[4]);
      case "diff": return r(c[1], c[2]) !== r(c[3], c[4]);
      case "at": return r(c[1], c[2]) === c[3];
      case "left": return r(c[1], c[2]) + 1 === r(c[3], c[4]);
      case "next": return Math.abs(r(c[1], c[2]) - r(c[3], c[4])) === 1;
      default: return r(c[1], c[2]) < r(c[3], c[4]);
    }
  }
  // 메모를 다 맞추는 풀이 수(lim까지)
  function count(cl, A, lim = 2) {
    let n = 0; const s = [];
    const go = a => {
      if (n >= lim) return; if (a === A) { if (cl.every(c => holds(c, s))) n++; return; }
      for (const p of P4) { s[a] = p; if (cl.every(c => c[1] > a || (c.length === 5 && c[3] > a) || holds(c, s))) go(a + 1); }
      s.length = a;
    };
    go(0); return n;
  }
  function make(seed) {
    let v = mix("rr1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = A => {
      for (let t = 0; t < 300; t++) {
        const sol = []; for (let a = 0; a < A; a++) sol.push(P4[R(24)]);
        const all = [];
        for (let a = 0; a < A; a++) for (let x = 0; x < 4; x++) {
          all.push(["at", a, x, sol[a][x]]);
          for (let b = 0; b < A; b++) for (let w = 0; w < 4; w++) {
            if (a === b && x === w) continue;
            for (const tp of ["same", "diff", "left", "next", "before"]) {
              if ((tp === "same" || tp === "diff") && a === b) continue;
              if ((tp === "same" || tp === "diff" || tp === "next") && (a > b || (a === b && x > w))) continue;
              const c = [tp, a, x, b, w]; if (holds(c, sol)) all.push(c);
            }
          }
        }
        for (let i = all.length - 1; i > 0; i--) { const j = R(i + 1); [all[i], all[j]] = [all[j], all[i]]; }
        all.sort((p, q) => (p[0] === "at") - (q[0] === "at"));
        const cl = []; for (const c of all) { cl.push(c); if (count(cl, A) === 1) break; }
        if (count(cl, A) !== 1) continue;
        for (let i = cl.length - 1; i >= 0; i--) { const c2 = cl.slice(0, i).concat(cl.slice(i + 1)); if (count(c2, A) === 1) cl.splice(i, 1); }
        if (cl.filter(c => c[0] === "at").length > 1) continue;
        // 호실별 표(g[r][a] = 값)로도 둔다
        const grid = [0, 1, 2, 3].map(r => sol.map(p => p.indexOf(r)));
        return { A, cl, sol, grid };
      }
      return null;
    };
    const p = one(2), q = one(3);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 19, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 18 && h() < 21);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const blank = P => [0, 1, 2, 3].map(() => new Array(P.A).fill(-1));
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: blank(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 호실 r, 속성 a 칸을 다음 값으로(빈칸 -> 0 -> 1 -> 2 -> 3 -> 빈칸)
    function cycle(r, a) { const c = S.cur; r = +r; a = +a; if (!c || !(r >= 0 && r < 4) || !(a >= 0 && a < c.ps[c.i].A)) return null; const x = c.g[r][a]; c.g[r][a] = x >= 3 ? -1 : x + 1; save(); return c.g[r][a]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (c.g.some(row => row.some(x => x < 0))) return { blank: true };
      const wrong = c.g.reduce((s, row, r) => s + row.filter((x, a) => x !== P.grid[r][a]).length, 0);
      if (wrong) { c.miss++; save(); return { wrong, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = blank(c.ps[c.i]); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("숙소 택배 명단 알바", "Staff housing parcel roster shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "roomRoster");
      K.rpg?.addXP?.(20 + stars * 12, L("호실 명단 맞히기", "Room roster puzzle"));
      K.emit("roomRoster", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = blank(c.ps[c.i]); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const G = c.ps[c.i].grid;
      let at = null; for (let r = 0; r < 4 && !at; r++) for (let a = 0; a < G[r].length && !at; a++) if (c.g[r][a] >= 0 && c.g[r][a] !== G[r][a]) at = [r, a];
      for (let r = 0; r < 4 && !at; r++) for (let a = 0; a < G[r].length && !at; a++) if (c.g[r][a] < 0) at = [r, a];
      if (!at) return null; c.g[at[0]][at[1]] = G[at[0]][at[1]]; c.hinted = c.i; save(); return { r: at[0], a: at[1], v: G[at[0]][at[1]] };
    }

    let dialog = null, note = null, mate = null;
    const sk = (a, v) => ATTR[a][v][1], se = (a, v) => ATTR[a][v][2];
    const Se = (a, v) => se(a, v)[0].toUpperCase() + se(a, v).slice(1);
    function memo(c) {
      const [t, a, v, b, w] = c;
      switch (t) {
        case "same": return L(`${sk(a, v)}은 ${sk(b, w)}이에요.`, `${Se(a, v)} is ${se(b, w)}.`);
        case "diff": return L(`${sk(a, v)}은 ${sk(b, w)}이 아니에요.`, `${Se(a, v)} is not ${se(b, w)}.`);
        case "at": return L(`${sk(a, v)}은 ${101 + b}호예요.`, `${Se(a, v)} is room ${101 + b}.`);
        case "left": return L(`${sk(a, v)}은 ${sk(b, w)} 바로 왼쪽이에요.`, `${Se(a, v)} is right next to ${se(b, w)}, on its left.`);
        case "next": return L(`${sk(a, v)}과 ${sk(b, w)}은 바로 붙어 있어요.`, `${Se(a, v)} and ${se(b, w)} are next door to each other.`);
        default: return L(`${sk(a, v)}은 ${sk(b, w)}보다 왼쪽 어딘가예요.`, `${Se(a, v)} is somewhere left of ${se(b, w)}.`);
      }
    }
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "roomroster"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🏡 교직원 숙소 택배 명단", "🏡 Staff housing parcel roster")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`경비 아저씨가 명단을 보고 택배를 호실마다 척척 올려 보낸다. "덕분에 오늘은 일찍 들어가겠네." 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The guard checks the roster and sends every parcel up to the right door. "Thanks to you I'll get home early tonight." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("명단이 맞았다. 다음 동 명단은 현관 매트 색까지 적혀 있어요.", "Roster correct. The next building's roster lists doormat colors too.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`명단 ${c.i + 1}/2. 101~104호가 왼쪽부터 한 줄로 있어요. 경비실 메모로 호실마다 칸을 채워요. 칸을 누르면 값이 바뀌어요. 틀린 확인 ${c.miss}번.`, `Roster ${c.i + 1}/2. Rooms 101-104 sit in a row, left to right. Use the guard's notes to fill each room. Tap a cell to change it. Wrong checks: ${c.miss}.`)));
        const ol = el("ol"); ol.style.cssText = "margin:4px 0 6px 18px;padding:0;font-size:14px;line-height:1.5";
        P.cl.forEach(m => ol.append(el("li", null, memo(m)))); parts.push(ol);
        const tb = el("div"); tb.style.cssText = `display:grid;grid-template-columns:56px repeat(${P.A},1fr);gap:4px;margin:6px 0`;
        tb.append(el("div"));
        for (let a = 0; a < P.A; a++) { const hd = el("div", null, L(HEAD[a][0], HEAD[a][1])); hd.style.cssText = "text-align:center;font-size:12px;color:#94a3b8"; tb.append(hd); }
        for (let r = 0; r < 4; r++) {
          const rl = el("div", null, `${101 + r}`); rl.style.cssText = "display:flex;align-items:center;justify-content:center;font-weight:800"; tb.append(rl);
          for (let a = 0; a < P.A; a++) {
            const x = c.g[r][a], b = btn(x < 0 ? "?" : ATTR[a][x][0], () => { cycle(r, a); open(); });
            b.dataset.cell = `${r},${a}`; b.style.cssText += `;height:40px;font-size:18px;padding:0;background:${x < 0 ? "#1e293b" : "#334155"}`; tb.append(b);
          }
        }
        parts.push(tb);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 확인", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 빈칸이 있어요.", "There are still blank cells."); else if (z) note = L(`경비 아저씨가 고개를 갸웃한다. "${z.wrong}칸이 메모랑 안 맞는데?"`, `The guard tilts his head. "${z.wrong} cell(s) don't match the notes."`); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 지우기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${101 + z.r}호 칸 하나는 확실해. "'바로 왼쪽' 메모는 맨 오른쪽 호실엔 못 와. 끝 호실부터 지워 가."`, `${nm(c.friend)}: That one cell in room ${101 + z.r} is certain. "A 'right on the left' note can't be the rightmost room. Rule out the end rooms first."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 18~21시, 교직원 숙소 경비실에서 택배 명단 정리를 도울 학생을 찾아요.", "Mondays 18:00-21:00, the staff housing guard booth needs a student to help sort the parcel roster."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 명단은 정리 끝. 택배가 다 올라갔다.", "This week's roster is done. Every parcel went up."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("명단 정리는 18~21시예요.", "Roster sorting runs 18:00-21:00."))); return frame(parts); }
      parts.push(el("p", null, L("경비 아저씨: \"비 맞아서 호실 명단이 다 번졌어. 내가 적어 둔 메모가 몇 줄 있는데, 이걸로 누가 몇 호인지 맞춰 줄 수 있겠어? 메모끼리 맞춰 보면 하나로 딱 떨어질 거야.\"", "Guard: \"The rain smeared the whole room roster. I've got a few notes of my own. Can you work out who lives where from these? Put them together and there's only one answer.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🏡 메모 받기", "🏡 Take the notes"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#roomroster-card")?.remove();
      const box = el("div", "fact"); box.id = "roomroster-card";
      const b = btn(L("🏡 택배 명단 정리 알바", "🏡 Parcel roster shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🏡", color: "#0d9488", t: L("택배 명단 맞히는 중", "Working out the roster"), m: L(`명단 ${S.cur.i + 1}/2`, `Roster ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 21) return null;
      return { ic: "🏡", color: "#0d9488", t: L("숙소 택배 명단 알바", "Staff housing parcel roster shift"), m: L("월 18~21시, 교직원 숙소(N15)", "Mon 18:00-21:00, N15"), go: open, later: h() < 16 };
    });
    K.roomRoster = { open, start, cycle, check, reset, hint, cur, holds, count, make, get state() { return S; } };
  });
})();
