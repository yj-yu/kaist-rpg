/* campus-pcrprimer.js: 🧫 PCR 프라이머 고르기. 목요일 9~12시, 바이오및뇌공학과(E16) 건물 카드에서 주마다 한 번.
   - DNA 한 토막을 PCR로 늘리려면 앞(정방향), 뒤(역방향) 프라이머 한 쌍이 필요하다. 후보 다섯씩 가운데 하나씩 고른다.
     규칙(실험실 어림 규칙): GC 비율 40~60%, 녹는 온도 Tm = 2 x (A+T) + 4 x (G+C) 가 52~62°C, 3쪽 끝 글자는 G나 C,
     두 프라이머 Tm 차이 4°C 이하, 두 프라이머 3쪽 끝 네 글자가 서로 짝지어 붙으면(프라이머 이합체) 안 된다.
   - 판 둘. 바른 쌍은 판마다 하나뿐이고, 혼자서는 규칙에 맞는 후보가 둘 이상 있어 짝 규칙까지 봐야 한다.
   - 첫 번에 맞히면 별 둘, 두 번째면 하나(판 둘, 별 넷까지). 틀리면 무엇이 문제였는지 알려 준다.
   - 친구(우정 1단계)와 오면 한 번, 그 판 후보들의 Tm을 계산해 준다(why pcrPrimer, 우정 +2, 별 넷이면 +3).
   이벤트 pcrPrimer {stars, friend, first}
   API: KRPG.pcrPrimer = {open(), start(friend), pick(side, k), submit(), hint(), cur(), gc, tm, solo, pairOk, why, make, state}  저장 "kaist.pcrprimer.v1"  끄기 ?pcrprimer=0, 시험 ?pcrprimerany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]pcrprimer=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.pcrprimer.v1", ANY = /[?&]pcrprimerany=1\b/.test(location.search), CODE = "E16";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const CP = { A: "T", T: "A", G: "C", C: "G" };
  const gc = s => [...s].filter(c => c === "G" || c === "C").length;
  const tm = s => 2 * (s.length - gc(s)) + 4 * gc(s);
  // 혼자 규칙: 문제 목록(빈 배열이면 통과)
  function solo(s) {
    const w = [], p = gc(s) / s.length;
    if (p < 0.4 || p > 0.6) w.push("gc");
    if (tm(s) < 52 || tm(s) > 62) w.push("tm");
    if (!/[GC]$/.test(s)) w.push("clamp");
    return w;
  }
  // 이합체: f 3쪽 끝 넷과 r 3쪽 끝 넷이 거꾸로 짝지어지면 붙음
  const dimer = (f, r) => { const a = f.slice(-4), b = r.slice(-4); return [...a].every((c, i) => CP[c] === b[3 - i]); };
  function pairOk(f, r) { return !solo(f).length && !solo(r).length && Math.abs(tm(f) - tm(r)) <= 4 && !dimer(f, r); }
  function why(f, r) { const w = [...solo(f).map(x => "f" + x), ...solo(r).map(x => "r" + x)]; if (!w.length) { if (Math.abs(tm(f) - tm(r)) > 4) w.push("diff"); if (dimer(f, r)) w.push("dimer"); } return w; }
  function make(seed) {
    let v = mix("pcr" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const rnd = n => Array.from({ length: n }, () => "ATGC"[R(4)]).join("");
    const out = [];
    for (let t = 0; t < 4000 && out.length < 2; t++) {
      const F = [], Rv = [];
      for (let k = 0; k < 5; k++) { F.push(rnd(18 + R(5))); Rv.push(rnd(18 + R(5))); }
      const fOk = F.filter(s => !solo(s).length).length, rOk = Rv.filter(s => !solo(s).length).length;
      if (fOk < 2 || rOk < 2) continue;
      const pairs = []; F.forEach((f, i) => Rv.forEach((r, j) => { if (pairOk(f, r)) pairs.push([i, j]); }));
      if (pairs.length !== 1) continue;
      // 혼자서는 맞는 다른 쌍이 짝 규칙(차이, 이합체)으로만 떨어지는지
      let near = 0; F.forEach(f => Rv.forEach(r => { if (!solo(f).length && !solo(r).length && !pairOk(f, r)) near++; }));
      if (near < 2) continue;
      out.push({ F, R: Rv, ans: pairs[0], size: 180 + R(12) * 25 });
    }
    return out.length === 2 ? out : null;
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, f: null, r: null, tries: 0, stars: 0, friend, hinted: false, showTm: false };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const P = () => S.cur.ps[S.cur.i];
    function pick(side, k) { const c = S.cur; if (!c || (side !== "f" && side !== "r") || !(k >= 0 && k < 5)) return null; c[side] = k; save(); return k; }
    function hint() { const c = S.cur; if (!c || !c.friend || c.hinted) return null; c.hinted = true; c.showTm = true; save(); return true; }
    function submit() {
      const c = S.cur; if (!c || c.f == null || c.r == null) return null;
      const p = P(), f = p.F[c.f], r = p.R[c.r], ok = pairOk(f, r); c.tries++;
      if (!ok && c.tries < 2) { save(); return { ok: false, why: why(f, r), again: true }; }
      const st = ok ? (c.tries === 1 ? 2 : 1) : 0, size = p.size; c.stars += st; c.i++; c.f = null; c.r = null; c.tries = 0; c.showTm = false; K.clock?.advance?.(50);
      const res = { ok, why: ok ? [] : why(f, r), stars: st, size };
      if (c.i >= c.ps.length) { res.end = finish(); return res; }
      save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.stars += c.stars;
      S.last = { day: d(), stars: c.stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.stars === 4 ? 3 : 2, "pcrPrimer");
      K.rpg?.addXP?.(25 + c.stars * 8, L("PCR 프라이머 고르기", "PCR primer picking"));
      K.emit("pcrPrimer", { stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    const WHY = { fgc: ["정방향 GC 비율이 40~60%를 벗어나요", "forward GC content is outside 40-60%"], rgc: ["역방향 GC 비율이 40~60%를 벗어나요", "reverse GC content is outside 40-60%"], ftm: ["정방향 Tm이 52~62°C 밖이에요", "forward Tm is outside 52-62°C"], rtm: ["역방향 Tm이 52~62°C 밖이에요", "reverse Tm is outside 52-62°C"], fclamp: ["정방향 3쪽 끝이 G나 C가 아니에요", "forward 3' end isn't G or C"], rclamp: ["역방향 3쪽 끝이 G나 C가 아니에요", "reverse 3' end isn't G or C"], diff: ["두 Tm 차이가 4°C를 넘어요", "the two Tms differ by more than 4°C"], dimer: ["3쪽 끝끼리 짝지어 붙어요(이합체)", "the 3' ends pair up (primer dimer)"] };
    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "pcrprimer"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧫 PCR 프라이머 고르기", "🧫 PCR primer picking")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const mono = t => { const s = el("span", null, t); s.style.cssText = "font-family:ui-monospace,monospace;font-size:11px;letter-spacing:0.5px;word-break:break-all"; return s; };
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const p = P();
        parts.push(el("p", "sub", L(`판 ${c.i + 1}/2, 늘릴 토막 ${p.size}bp. 제출 ${2 - c.tries}번 남음. 별 ${c.stars}개`, `Round ${c.i + 1}/2, ${p.size}bp target. ${2 - c.tries} submissions left. ${c.stars} stars`)));
        parts.push(el("p", "letter", L("GC 40~60%, Tm = 2 x (A+T) + 4 x (G+C) 가 52~62°C, 3쪽 끝(오른쪽 끝)은 G나 C. 둘의 Tm 차이 4°C 이하, 끝 네 글자끼리 A-T, G-C로 짝지어 붙으면 안 돼요.", "GC 40-60%, Tm = 2 x (A+T) + 4 x (G+C) in 52-62°C, 3' end (right end) G or C. Tms within 4°C, and the last four letters must not pair up A-T, G-C.")));
        [["f", p.F, L("정방향(5'→3')", "Forward (5'→3')")], ["r", p.R, L("역방향(5'→3')", "Reverse (5'→3')")]].forEach(([side, list, title]) => {
          parts.push(el("div", "sub", title));
          list.forEach((s, k) => {
            const r = el("div", "row"); r.style.flexWrap = "nowrap";
            const b = btn((c[side] === k ? "✅ " : "") + (k + 1), () => { pick(side, k); open(); }); b.dataset.pick = side + ":" + k; b.style.minWidth = "0"; b.style.padding = "4px 8px"; r.append(b);
            const info = el("div"); info.append(mono(s)); info.append(el("div", "sub", L(`${s.length}nt, G+C ${gc(s)}개`, `${s.length}nt, G+C ${gc(s)}`) + (c.showTm ? `, Tm ${tm(s)}°C` : ""))); r.append(info);
            parts.push(r);
          });
        });
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 Tm 계산 부탁`, `🙋 Ask ${nm(c.friend)} to work out the Tms`), () => { if (hint()) note = L(`${nm(c.friend)}: "다 셌어. 옆에 적어 놨어."`, `${nm(c.friend)}: "Counted them all. Wrote them next to each."`); open(); }); hb.dataset.go = "hint"; parts.push(hb); }
        if (c.f != null && c.r != null) {
          const go = btn(L("🧪 이 쌍으로 PCR", "🧪 Run PCR with this pair"), () => {
            const z = submit(); if (!z) return;
            if (z.again) note = L(`띠가 안 나왔다. 박사과정 선배: "${z.why.map(w => WHY[w][0]).join(", ")}."`, `No band. PhD student: "${z.why.map(w => WHY[w][1]).join(", ")}."`);
            else note = z.ok ? L(`젤에 ${z.size}bp 띠가 또렷하다! 별 ${z.stars}개.`, `A sharp ${z.size}bp band on the gel! ${z.stars} star${z.stars > 1 ? "s" : ""}.`) : L(`이번에도 띠가 없다. ${z.why.map(w => WHY[w][0]).join(", ")}.`, `No band again. ${z.why.map(w => WHY[w][1]).join(", ")}.`);
            if (z.end) note += " " + L(`실험 끝. 별 ${z.end.stars}개.`, `Experiment done. ${z.end.stars} stars.`);
            open();
          }); go.dataset.go = "submit"; parts.push(go);
        }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 9~12시, 바이오및뇌공학과 실험실에서 PCR 프라이머 고르기를 도와요.", "Thursdays 9:00-12:00, help pick PCR primers in the bio and brain engineering lab."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 실험은 끝났어요. 기계가 조용히 온도를 오르내린다.", "This week's runs are done. The cycler quietly heats and cools."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("실험은 9~12시예요.", "The lab runs 9:00-12:00."))); return frame(parts); }
      parts.push(el("p", null, L("박사과정 선배: \"프라이머는 열쇠 같은 거예요. 너무 헐거워도, 너무 빡빡해도, 서로 엉겨 붙어도 안 열려요.\"", "PhD student: \"Primers are like keys. Too loose, too tight, or stuck to each other, and the lock won't open.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🧫 실험 시작", "🧫 Start"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#pcrprimer-card")?.remove();
      const box = el("div", "fact"); box.id = "pcrprimer-card";
      const b = btn(L("🧫 PCR 프라이머 고르기", "🧫 PCR primer picking"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧫", color: "#f9a8d4", t: L("PCR 프라이머 고르는 중", "Picking PCR primers"), m: L(`판 ${S.cur.i + 1}/2`, `Round ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🧫", color: "#f9a8d4", t: L("PCR 프라이머 고르기", "PCR primer picking"), m: L("목 9~12시, E16", "Thu 9:00-12:00, E16"), go: open, later: h() < 7 };
    });
    K.pcrPrimer = { open, start, pick, submit, hint, cur, gc, tm, solo, pairOk, why, dimer, make, get state() { return S; } };
  });
})();
