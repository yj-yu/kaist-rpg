/* campus-spectro.js: 💫 중앙분석센터 분광 맞히기. 화요일 15~18시, 중앙분석센터(W8-1) 건물 카드에서 주마다 한 번.
   - 시료 셋(칸만으로 풀리는 것, 나트륨이 숨을 수 있는 것, 다른 원소가 숨은 것)을 불꽃에 넣으면 저분해능 분광기가 10nm 칸으로 밝은 칸만 보여 준다. 588 헬륨과 589 나트륨처럼 가까운 선은 한 칸에 겹친다.
   - 밝은 칸을 눌러 고분해능으로 한 칸씩 자세히 볼 수 있다(시료마다 두 번, 친구와 오면 세 번). 원소를 골라 '이거예요'를 누르면 맞는지 본다. 시료마다 세 번까지.
   - 원소 선은 실제 방출선을 1nm로 반올림한 값(H, He, Na, Hg, Li, Sr, Ne, Ca, K, Cu). 원소 수는 알려 주지 않는다(1~4개 어느 조합이든 후보). make(seed, k)는 저분해능만으론 헷갈려도 두 번 자세히 보면 하나로 좁혀지는 시료를 먼저 찾고, 없으면 칸만으로 하나로 정해지는 시료를 고른다.
   - 첫 답에 맞히면 별. 친구(우정 1단계)와 오면 같이(why spectro, 우정 +2, 셋 다 맞히면 +3).
   - lines(set), bins(set), cands(binsLit, k), make(seed, k), resolvable(z, scans) 순수.
   이벤트 spectro {solved, stars, friend, first}
   API: KRPG.spectro = {open(), start(friend), scan(bin), toggle(el), guess(), cur(), make, lines, bins, cands, EL, state}  저장 "kaist.spectro.v1"  끄기 ?spectro=0, 시험 ?spectroany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]spectro=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.spectro.v1", ANY = /[?&]spectroany=1\b/.test(location.search), CODE = "W8-1", KS = [0, 1, 2];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const EL = {
    H: [["수소", "Hydrogen"], [410, 434, 486, 656]],
    He: [["헬륨", "Helium"], [447, 502, 588, 668, 707]],
    Na: [["나트륨", "Sodium"], [589]],
    Hg: [["수은", "Mercury"], [405, 436, 546, 577, 579]],
    Li: [["리튬", "Lithium"], [460, 610, 671]],
    Sr: [["스트론튬", "Strontium"], [408, 422, 461]],
    Ne: [["네온", "Neon"], [585, 614, 640, 693, 703]],
    Ca: [["칼슘", "Calcium"], [423, 445, 616]],
    K: [["칼륨", "Potassium"], [404, 766]],
    Cu: [["구리", "Copper"], [510, 515, 522]]
  };
  const IDS = Object.keys(EL);
  const lines = set => [...new Set(set.flatMap(e => EL[e][1]))].sort((a, b) => a - b);
  const bins = set => [...new Set(lines(set).map(n => Math.floor(n / 10)))].sort((a, b) => a - b);
  const combos = k => { const out = []; const go = (i, acc) => { if (acc.length === k) { out.push(acc.slice()); return; } for (let j = i; j < IDS.length; j++) { acc.push(IDS[j]); go(j + 1, acc); acc.pop(); } }; go(0, []); return out; };
  const ALL = [1, 2, 3, 4].flatMap(combos);
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  let BY = null;
  // 저분해능 칸이 같은 조합들(원소 1~4개)
  const cands = lit => { if (!BY) { BY = new Map(); ALL.forEach(c => { const k = bins(c).join(","); if (!BY.has(k)) BY.set(k, []); BY.get(k).push(c); }); } return BY.get(lit.join(",")) || []; };
  // 칸 몇 개를 자세히 보면 하나로 좁혀지나
  const inBin = (set, b) => lines(set).filter(n => Math.floor(n / 10) === b);
  function resolvable(set, scans) {
    const lit = bins(set), cs = cands(lit); if (cs.length === 1) return 0;
    for (let n = 1; n <= scans; n++) {
      const pick = (i, acc) => {
        if (acc.length === n) { const left = cs.filter(c => acc.every(b => same(inBin(c, b), inBin(set, b)))); return left.length === 1; }
        for (let j = i; j < lit.length; j++) { acc.push(lit[j]); if (pick(j + 1, acc)) return true; acc.pop(); }
        return false;
      };
      if (pick(0, [])) return n;
    }
    return -1;
  }
  const MEMO = new Map();
  // lvl 0: 칸만으로 풀림(원소 둘), 1: 숨은 원소가 있을 수 있음(셋), 2: 나트륨 말고 다른 원소가 숨음(셋이나 넷)
  function make(seed, lvl) {
    const key = seed + ":" + lvl; if (MEMO.has(key)) return MEMO.get(key);
    let v = mix("sp" + key); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const pool = lvl === 2 ? [...combos(3), ...combos(4)] : combos(lvl === 0 ? 2 : 3);
    const ok = c => {
      const r = resolvable(c, 2);
      if (lvl === 0) return r === 0;
      if (r < 1) return false;
      if (lvl === 1) return true;
      return cands(bins(c)).some(o => o.length !== c.length && !(o.filter(e => !c.includes(e)).concat(c.filter(e => !o.includes(e)))).includes("Na"));
    };
    let z = null;
    for (let t = 0; t < 3000 && !z; t++) { const c = pool[R(pool.length)]; if (ok(c)) z = c; }
    for (let t = 0; t < 300 && !z; t++) { const c = pool[R(pool.length)]; if (resolvable(c, 2) >= 0) z = c; }
    MEMO.set(key, z); return z;
  }
  let S = { week: null, n: 0, solved: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // 파장 → 색(대충)
  const hue = nm => nm < 440 ? 270 : nm < 490 ? 270 - (nm - 440) * 1.8 : nm < 580 ? 180 - (nm - 490) * 1.5 : nm < 645 ? 45 - (nm - 580) * 0.6 : 0;

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const sample = c => { c.ans = make(c.seed, c.r); c.lit = bins(c.ans); c.scanned = {}; c.left = c.friend ? 3 : 2; c.pick = []; c.tries = 0; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { seed: wk(), r: 0, solved: 0, stars: 0, friend }; sample(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function scan(b) {
      const c = S.cur; if (!c || c.left <= 0 || !c.lit.includes(b) || c.scanned[b]) return null;
      c.left--; c.scanned[b] = inBin(c.ans, b); save(); return c.scanned[b];
    }
    function toggle(e) {
      const c = S.cur; if (!c || !EL[e]) return null;
      c.pick = c.pick.includes(e) ? c.pick.filter(x => x !== e) : [...c.pick, e].sort((a, b) => IDS.indexOf(a) - IDS.indexOf(b));
      save(); return c.pick;
    }
    function guess() {
      const c = S.cur; if (!c || !c.pick.length) return null;
      const ans = c.ans.slice().sort((a, b) => IDS.indexOf(a) - IDS.indexOf(b)), ok = same(c.pick, ans);
      c.tries++;
      if (ok || c.tries >= 3) {
        const star = ok && c.tries === 1; if (ok) c.solved++; if (star) c.stars++;
        const res = { ok, star, ans, look: same(bins(c.pick), c.lit) };
        c.r++; K.clock?.advance?.(25);
        if (c.r >= KS.length) { res.end = finish(); return res; }
        sample(c); save(); return res;
      }
      save(); return { ok: false, tries: c.tries, look: same(bins(c.pick), c.lit) };
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.solved += c.solved; S.stars += c.stars;
      S.last = { day: d(), solved: c.solved, stars: c.stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.solved === KS.length ? 3 : 2, "spectro");
      K.rpg?.addXP?.(35 + c.solved * 15 + c.stars * 5, L("분광 맞히기", "Spectrum ID"));
      K.life?.add?.("fun", 1);
      K.emit("spectro", { solved: c.solved, stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "spectro"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("💫 분광 맞히기", "💫 Spectrum ID")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function bar(lit, mine, c) {
      const g = el("div"); g.style.cssText = "display:grid;grid-template-columns:repeat(40,1fr);gap:1px;max-width:340px;margin:6px 0;background:#020617;padding:2px";
      for (let b = 38; b < 78; b++) {
        const on = lit.includes(b), cell = c && on ? btn("", () => { scan(b); open(); }) : el("div");
        cell.style.cssText = `min-width:0;height:${c ? 34 : 14}px;padding:0;border:0;background:${on ? `hsl(${hue(b * 10 + 5)},90%,60%)` : "#0f172a"};outline:${c && c.scanned[b] ? "2px solid #fff" : mine && mine.includes(b) && !on ? "1px dashed #f87171" : "none"}`;
        if (c && on) cell.dataset.bin = b;
        g.append(cell);
      }
      return g;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "sub", L(`시료 ${c.r + 1}/${KS.length}: 원소는 몇 개인지 몰라요. 밝은 칸(380~780nm, 10nm씩)을 누르면 고분해능으로 자세히 봐요. 남은 자세히 보기 ${c.left}번, 답 ${c.tries}/3.`, `Sample ${c.r + 1}/${KS.length}: unknown number of elements. Tap a bright bin (380-780 nm, 10 nm each) for a high-resolution look. Scans left: ${c.left}. Guesses ${c.tries}/3.`)));
        parts.push(bar(c.lit, null, c));
        const sc = Object.entries(c.scanned);
        if (sc.length) parts.push(el("p", "sub", sc.map(([b, ls]) => `${b * 10}~${b * 10 + 9}nm: ${ls.join(", ")}nm`).join(" / ")));
        parts.push(el("p", "sub", L("고른 원소로 보이는 칸(빨간 점선은 시료엔 없는 칸):", "Bins your picks would light (red dashes are bins the sample lacks):")));
        parts.push(bar(bins(c.pick), bins(c.pick), null));
        const row = el("div", "row");
        IDS.forEach(e => { const b = btn((c.pick.includes(e) ? "✅ " : "") + `${e} ${L(EL[e][0][0], EL[e][0][1])} (${EL[e][1].join(", ")})`, () => { toggle(e); open(); }); b.dataset.el = e; row.append(b); });
        parts.push(row);
        if (c.friend && c.r === 0 && !Object.keys(c.scanned).length) parts.push(el("p", "letter", L(`${nm(c.friend)}: "나 여기 분석 실습 해 봤어. 자세히 보기 한 번 더 받아 왔다."`, `${nm(c.friend)}: "I did analysis practice here. I got us one extra scan."`)));
        const go = btn(L("🧪 이거예요", "🧪 That's it"), () => {
          const z = guess(); if (!z) return;
          if (z.ok) note = z.star ? L("연구원: \"정확해요. 첫눈에 맞혔네요.\" 별 하나.", "The researcher: \"Exactly right, first try.\" A star.") : L("연구원: \"맞아요.\"", "The researcher: \"Correct.\"");
          else if (z.ans) note = L(`연구원: "답은 ${z.ans.join(", ")}였어요. 가까운 선은 꼭 자세히 봐야 해요."`, `The researcher: "It was ${z.ans.join(", ")}. Close lines always need a closer look."`);
          else note = z.look ? L(`연구원: "저분해능으론 똑같아 보이죠. 겹친 칸을 자세히 봐요." (${z.tries}/3)`, `The researcher: "Looks the same at low resolution, right? Zoom into the crowded bins." (${z.tries}/3)`) : L(`연구원: "칸부터 안 맞아요." (${z.tries}/3)`, `The researcher: "The bins don't even match." (${z.tries}/3)`);
          if (z.end) note += " " + L(`오늘 ${z.end.solved}개를 맞혔다. 연구원이 분광기 앞에서 사진을 찍어 준다.`, `You identified ${z.end.solved} today. The researcher snaps a photo of you by the spectrometer.`);
          open();
        });
        go.dataset.go = "guess"; if (!c.pick.length) go.disabled = true;
        parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`분석한 날 ${S.n}번, 맞힌 시료 ${S.solved}개, 별 ${S.stars}개`, `${S.n} lab days, ${S.solved} samples identified, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 15~18시, 중앙분석센터에서 불꽃 분광 체험을 열어요.", "Tuesdays 15:00-18:00, the Central Analysis Center runs a flame spectroscopy session."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 했어요. 눈에 아직 노란 나트륨 불꽃이 남았다.", "Done this week. You can still see the yellow sodium flame."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("분광 체험은 15~18시.", "The session runs 15:00-18:00."))); return frame(parts); }
      parts.push(el("p", null, L("연구원: \"불꽃에 넣으면 원소마다 정해진 색의 선이 나와요. 이 분광기는 10nm씩밖에 못 나눠서, 가까운 선은 한 칸에 겹쳐요.\"", "The researcher: \"Each element in a flame gives lines of set colors. This spectrometer only splits light into 10 nm bins, so close lines land in the same bin.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🔥 불꽃 켜기", "🔥 Light the flame"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#spectro-card")?.remove();
      const box = el("div", "fact"); box.id = "spectro-card";
      const b = btn(L("💫 분광 맞히기", "💫 Spectrum ID"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "💫", color: "#c4b5fd", t: L("분광 맞히는 중", "Identifying spectra"), m: L(`시료 ${S.cur.r + 1}/${KS.length}`, `Sample ${S.cur.r + 1}/${KS.length}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "💫", color: "#c4b5fd", t: L("중앙분석센터 분광 맞히기", "Spectrum ID at the Analysis Center"), m: L("화 15~18시, 중앙분석센터(W8-1)", "Tue 15:00-18:00, Central Analysis Center (W8-1)"), go: open, later: h() < 13 };
    });
    K.spectro = { open, start, scan, toggle, guess, cur, make, lines, bins, cands, resolvable, EL, get state() { return S; } };
  });
})();
