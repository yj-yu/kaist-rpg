/* campus-mineral.js: 💎 신소재공학과 광물 감정. 목요일 10~13시, 신소재공학과(W1-1) 건물 카드에서 주마다 한 번.
   - 이름표 떨어진 광물 시료 셋을 감정한다. 광택(금속, 유리, 진주)은 그냥 보인다. 시험 도구: 손톱(2.5), 구리 동전(3.5), 쇠못(4.5)으로 긁어 보기,
     시료로 유리 긁기(5.5보다 단단한가), 강철 줄(6.5), 조흔판 색, 묽은 염산 거품, 자석. 도구 H로 긁으면 시료 경도가 H보다 작을 때 긁힌다.
   - 광물 열셋은 실제 성질(모스 굳기, 조흔색, 광택, 염산 반응, 자성). 시료마다 시험 다섯 번까지, 감정은 한 번.
   - 별: 그 광택 무리에서 최악의 경우에도 가장 적게 쓰는 시험 수(best, 결정 나무 DP) 안에 맞히면. 친구(우정 1단계)와 오면 시료마다 공짜 시험 하나(why mineral).
   - test(id, kind), best(mask) 순수. 광물 비트마스크로 후보를 줄인다.
   이벤트 mineral {solved, stars, friend, first}
   API: KRPG.mineral = {open(), start(friend), run(kind), name(id), cur(), test, best, MIN, TESTS, state}  저장 "kaist.mineral.v1"  끄기 ?mineral=0, 시험 ?mineralany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]mineral=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.mineral.v1", ANY = /[?&]mineralany=1\b/.test(location.search), CODE = "W1-1", N = 3, MAXT = 5;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // [id, 이름, 굳기, 조흔색, 광택 m 금속 g 유리 p 진주, 염산, 자석]
  const MIN = [
    ["talc", ["활석", "Talc"], 1, "white", "p", 0, 0],
    ["graphite", ["흑연", "Graphite"], 1.5, "black", "m", 0, 0],
    ["gypsum", ["석고", "Gypsum"], 2, "white", "g", 0, 0],
    ["galena", ["방연석", "Galena"], 2.5, "gray", "m", 0, 0],
    ["halite", ["암염", "Halite"], 2.5, "white", "g", 0, 0],
    ["calcite", ["방해석", "Calcite"], 3, "white", "g", 1, 0],
    ["fluorite", ["형석", "Fluorite"], 4, "white", "g", 0, 0],
    ["apatite", ["인회석", "Apatite"], 5, "white", "g", 0, 0],
    ["hematite", ["적철석", "Hematite"], 6, "redbrown", "m", 0, 0],
    ["magnetite", ["자철석", "Magnetite"], 6, "black", "m", 0, 1],
    ["orthoclase", ["정장석", "Orthoclase"], 6, "white", "g", 0, 0],
    ["pyrite", ["황철석", "Pyrite"], 6.5, "greenblack", "m", 0, 0],
    ["quartz", ["석영", "Quartz"], 7, "white", "g", 0, 0]
  ];
  const IX = Object.fromEntries(MIN.map((m, i) => [m[0], i]));
  const TESTS = {
    nail: ["💅", ["손톱으로 긁기", "Fingernail scratch"], m => m[2] < 2.5 ? "yes" : "no"],
    coin: ["🪙", ["구리 동전으로 긁기", "Copper coin scratch"], m => m[2] < 3.5 ? "yes" : "no"],
    iron: ["🔩", ["쇠못으로 긁기", "Iron nail scratch"], m => m[2] < 4.5 ? "yes" : "no"],
    glass: ["🪟", ["시료로 유리 긁기", "Scratch glass with it"], m => m[2] > 5.5 ? "yes" : "no"],
    steel: ["🗜️", ["강철 줄로 긁기", "Steel file scratch"], m => m[2] < 6.5 ? "yes" : "no"],
    streak: ["⬜", ["조흔판에 문지르기", "Streak plate"], m => m[3]],
    acid: ["🧪", ["묽은 염산 한 방울", "Drop of dilute acid"], m => m[5] ? "yes" : "no"],
    magnet: ["🧲", ["자석 대 보기", "Try a magnet"], m => m[6] ? "yes" : "no"]
  };
  const OUT = {
    yes: { nail: ["긁힌다", "It scratches"], coin: ["긁힌다", "It scratches"], iron: ["긁힌다", "It scratches"], glass: ["유리에 자국이 난다", "The glass gets marked"], steel: ["긁힌다", "It scratches"], acid: ["보글보글 거품", "It fizzes"], magnet: ["착 붙는다", "It sticks"] },
    no: { nail: ["안 긁힌다", "No scratch"], coin: ["안 긁힌다", "No scratch"], iron: ["안 긁힌다", "No scratch"], glass: ["유리가 멀쩡하다", "The glass is fine"], steel: ["안 긁힌다", "No scratch"], acid: ["아무 일 없다", "Nothing happens"], magnet: ["안 붙는다", "Doesn't stick"] },
    white: ["흰색 줄", "white streak"], black: ["검은 줄", "black streak"], gray: ["회색 줄", "gray streak"], redbrown: ["붉은 갈색 줄", "red-brown streak"], greenblack: ["녹흑색 줄", "greenish-black streak"]
  };
  const LUS = { m: ["금속 광택", "metallic luster"], g: ["유리 광택", "glassy luster"], p: ["진주 광택", "pearly luster"] };
  const test = (id, kind) => TESTS[kind][2](MIN[IX[id]]);
  const ALL = (1 << MIN.length) - 1;
  const lusMask = l => MIN.reduce((a, m, i) => m[4] === l ? a | (1 << i) : a, 0);
  const MEMO = new Map();
  // 최악의 경우 가장 적은 시험 수
  function best(mask) {
    if (MEMO.has(mask)) return MEMO.get(mask);
    const ids = MIN.map((m, i) => i).filter(i => mask & (1 << i));
    if (ids.length <= 1) { MEMO.set(mask, 0); return 0; }
    let top = 99;
    for (const k of Object.keys(TESTS)) {
      const parts = new Map(); ids.forEach(i => { const o = TESTS[k][2](MIN[i]); parts.set(o, (parts.get(o) || 0) | (1 << i)); });
      if (parts.size < 2) continue;
      let worst = 0; for (const m of parts.values()) worst = Math.max(worst, best(m));
      top = Math.min(top, 1 + worst);
    }
    MEMO.set(mask, top); return top;
  }
  function deal(seed) {
    let v = mix("mn" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = []; while (out.length < N) { const m = MIN[R(MIN.length)][0]; if (!out.includes(m)) out.push(m); }
    return out;
  }
  let S = { week: null, n: 0, solved: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const sample = c => { c.log = []; c.used = 0; c.free = !!c.friend; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { seed: wk(), samples: deal(wk()), r: 0, solved: 0, stars: 0, friend }; sample(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function run(kind) {
      const c = S.cur; if (!c || !TESTS[kind] || c.log.some(x => x[0] === kind)) return null;
      if (c.free) c.free = false; else { if (c.used >= MAXT) return null; c.used++; }
      const o = test(c.samples[c.r], kind); c.log.push([kind, o]); save(); return o;
    }
    function name(id) {
      const c = S.cur; if (!c || IX[id] == null) return null;
      const ans = c.samples[c.r], ok = id === ans, par = best(lusMask(MIN[IX[ans]][4]));
      const star = ok && c.used <= par;
      if (ok) c.solved++; if (star) c.stars++;
      const res = { ok, star, ans, used: c.used, par };
      c.r++; K.clock?.advance?.(25);
      if (c.r >= N) { res.end = finish(); return res; }
      sample(c); save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.solved += c.solved; S.stars += c.stars;
      S.last = { day: d(), solved: c.solved, stars: c.stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.solved === N ? 3 : 2, "mineral");
      K.rpg?.addXP?.(30 + c.solved * 15 + c.stars * 5, L("광물 감정", "Mineral ID"));
      K.life?.add?.("fun", 1);
      K.emit("mineral", { solved: c.solved, stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "mineral"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("💎 광물 감정", "💎 Mineral ID")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const outTxt = (k, o) => T(OUT[o]?.[k] || OUT[o]);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const m = MIN[IX[c.samples[c.r]]];
        parts.push(el("p", "sub", L(`시료 ${c.r + 1}/${N}: ${T(LUS[m[4]])}. 시험 ${c.used}/${MAXT}번` + (c.free ? ", 공짜 시험 하나 남음" : ""), `Sample ${c.r + 1}/${N}: ${T(LUS[m[4]])}. Tests ${c.used}/${MAXT}` + (c.free ? ", one free test left" : ""))));
        c.log.forEach(([k, o]) => parts.push(el("p", "letter", `${TESTS[k][0]} ${T(TESTS[k][1])}: ${outTxt(k, o)}`)));
        const row = el("div", "row");
        Object.entries(TESTS).forEach(([k, t]) => { if (c.log.some(x => x[0] === k)) return; const b = btn(`${t[0]} ${T(t[1])}`, () => { run(k); open(); }); b.dataset.test = k; if (!c.free && c.used >= MAXT) b.disabled = true; row.append(b); });
        parts.push(row);
        parts.push(el("p", "sub", L("감정 결과(한 번만):", "Your call (one try):")));
        const row2 = el("div", "row");
        MIN.forEach(x => { const b = btn(`${T(x[1])} (${x[2]}, ${T(OUT[x[3]])}, ${T(LUS[x[4]])}${x[5] ? L(", 염산 거품", ", fizzes in acid") : ""}${x[6] ? L(", 자석에 붙음", ", magnetic") : ""})`, () => {
          const z = name(x[0]); if (!z) return;
          note = z.ok ? (z.star ? L(`"정답, 깔끔하게 ${z.used}번 만에." 별 하나.`, `"Correct, in a tidy ${z.used} tests." A star.`) : L(`"맞아요. 시험을 조금 아낄 수도 있었어요(가장 적게 ${z.par}번)."`, `"Correct. You could have saved a test or two (best is ${z.par})."`)) : L(`"아쉽네요, ${T(MIN[IX[z.ans]][1])}였어요."`, `"Close, but it was ${T(MIN[IX[z.ans]][1])}."`);
          if (z.end) note += " " + L(`오늘 ${z.end.solved}개를 맞혔다. 조교가 작은 석영 조각을 기념으로 준다.`, `You identified ${z.end.solved} today. The TA hands you a small quartz chip as a keepsake.`);
          open();
        }); b.dataset.min = x[0]; row2.append(b); });
        parts.push(row2);
        if (c.friend && c.r === 0 && !c.log.length) parts.push(el("p", "letter", L(`${nm(c.friend)}: "조흔판부터 문질러 봐. 금속 광택이면 그걸로 거의 끝나."`, `${nm(c.friend)}: "Start with the streak plate. With a metallic one, that nearly settles it."`)));
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`감정한 날 ${S.n}번, 맞힌 시료 ${S.solved}개, 별 ${S.stars}개`, `${S.n} sessions, ${S.solved} samples identified, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 10~13시, 신소재공학과 열린 실험실에서 광물 감정을 해요.", "Thursdays 10:00-13:00, the Materials Science open lab does mineral ID."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 했어요. 손톱 밑에 활석 가루가 남았다.", "Done this week. There's still talc powder under your nails."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("광물 감정은 10~13시.", "Mineral ID runs 10:00-13:00."))); return frame(parts); }
      parts.push(el("p", null, L("조교: \"표본 상자를 엎어서 이름표가 다 떨어졌어요. 긁고, 문지르고, 떨어뜨려 보고 맞혀 주세요. 시험은 시료마다 다섯 번까지.\"", "The TA: \"I dropped the specimen box and all the labels fell off. Scratch, streak and test them to tell what they are. Five tests per sample.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🧤 실험 장갑 끼기", "🧤 Put on lab gloves"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#mineral-card")?.remove();
      const box = el("div", "fact"); box.id = "mineral-card";
      const b = btn(L("💎 광물 감정", "💎 Mineral ID"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "💎", color: "#a5f3fc", t: L("광물 감정 중", "Identifying minerals"), m: L(`시료 ${S.cur.r + 1}/${N}`, `Sample ${S.cur.r + 1}/${N}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "💎", color: "#a5f3fc", t: L("신소재공학과 광물 감정", "Mineral ID at Materials Science"), m: L("목 10~13시, 신소재공학과(W1-1)", "Thu 10:00-13:00, Materials Science (W1-1)"), go: open, later: h() < 8 };
    });
    K.mineral = { open, start, run, name, cur, test, best, lusMask, MIN, TESTS, get state() { return S; } };
  });
})();
