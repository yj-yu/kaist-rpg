/* campus-chiptest.js: 🔲 반도체동 칩 검사 알바. 목요일 14~18시, E3-5 건물 카드에서 주마다 한 번.
   - 시제품 칩 셋. 칩마다 논리 게이트 서너 개 가운데 선 하나가 0이나 1에 붙어 버렸다(stuck-at 고장). 입력 네 개(a, b, c, d)를 골라 넣고 출력만 잰다.
   - 잴 수 있는 횟수는 칩마다 다섯 번(친구와 오면 여섯 번). 정상이라면 나올 값과 잰 값을 견주어 어느 선이 무엇에 붙었는지 고른다.
   - 출력으로 구별되지 않는 고장끼리는 같은 답으로 친다(classes). 네 번 안에 반드시 가려낼 수 있는 칩만(한 번은 여유) 낸다(make 순수, minimax).
   - 일당 14,000원 + 맞힌 칩마다 2,000원. 친구(우정 1단계)와 오면 우정 +2, 셋 다 맞히면 +3(why chiptest).
   이벤트 chipTest {right, friend, first}
   API: KRPG.chipTest = {open(), start(friend), test(bits), answer(net, v), cur(), sim, classes, make, NETS, state}  저장 "kaist.chiptest.v1"  끄기 ?chiptest=0, 시험 ?chiptestany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]chiptest=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.chiptest.v1", ANY = /[?&]chiptestany=1\b/.test(location.search), CODE = "E3-5", TESTS = 5, N = 3;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const OPS = { AND: (x, y) => x & y, OR: (x, y) => x | y, NAND: (x, y) => 1 - (x & y), NOR: (x, y) => 1 - (x | y), XOR: (x, y) => x ^ y };
  const OPK = Object.keys(OPS), INS = ["a", "b", "c", "d"];
  // 칩 모양 셋: 게이트마다 [이름, 입력1, 입력2]
  const LAYOUTS = [
    [["G1", "a", "b"], ["G2", "c", "d"], ["G3", "G1", "G2"]],
    [["G1", "a", "b"], ["G2", "G1", "c"], ["G3", "G2", "d"]],
    [["G1", "a", "b"], ["G2", "c", "d"], ["G3", "G1", "c"], ["G4", "G3", "G2"]]
  ];
  const nets = chip => [...INS, ...chip.map(g => g[0])];
  // bits: 0~15, a가 가장 높은 자리. fault: [net, v] 또는 null
  function sim(chip, bits, fault) {
    const v = {}; INS.forEach((n, i) => { v[n] = (bits >> (3 - i)) & 1; if (fault && fault[0] === n) v[n] = fault[1]; });
    for (const [g, x, y, op] of chip) { v[g] = OPS[op](v[x], v[y]); if (fault && fault[0] === g) v[g] = fault[1]; }
    return v[chip[chip.length - 1][0]];
  }
  const table = (chip, f) => { let s = ""; for (let b = 0; b < 16; b++) s += sim(chip, b, f); return s; };
  // 출력 표가 같은 고장끼리 묶기. 정상과 같은 고장은 뺀다.
  function classes(chip) {
    const good = table(chip, null), m = {};
    for (const n of nets(chip)) for (const v of [0, 1]) { const t = table(chip, [n, v]); if (t === good) continue; (m[t] = m[t] || []).push(n + v); }
    return m;
  }
  // 남은 표들(set)을 depth 번 안에 하나로 가를 수 있나
  function solvable(set, depth) {
    if (set.length <= 1) return true; if (!depth) return false;
    for (let b = 0; b < 16; b++) { const z = set.filter(t => t[b] === "0"), o = set.filter(t => t[b] === "1"); if (!z.length || !o.length) continue; if (solvable(z, depth - 1) && solvable(o, depth - 1)) return true; }
    return false;
  }
  function make(seed, li) {
    let v = mix("chip" + seed + li); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    for (let t = 0; t < 300; t++) {
      const chip = LAYOUTS[li].map(g => [...g, OPK[R(OPK.length)]]);
      const cl = classes(chip), keys = Object.keys(cl);
      if (keys.length < 5 || !solvable(keys, TESTS - 1)) continue;
      const k = keys[R(keys.length)], f = cl[k][R(cl[k].length)];
      return { chip, fault: [f.slice(0, -1), +f.slice(-1)] };
    }
    return null;
  }
  let S = { week: null, n: 0, right: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const cap = () => TESTS + (S.cur?.friend ? 1 : 0);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const seed = wk(), chips = [0, 1, 2].map(i => make(seed, i));
      if (chips.some(c => !c)) return null;
      S.cur = { seed, chips, i: 0, log: [], right: 0, friend, sel: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function test(bits) {
      const c = S.cur; if (!c || c.log.length >= cap() || !(bits >= 0 && bits < 16)) return null;
      const z = c.chips[c.i], row = { bits, want: sim(z.chip, bits, null), got: sim(z.chip, bits, z.fault) };
      c.log.push(row); K.clock?.advance?.(10); save(); return row;
    }
    function answer(net, val) {
      const c = S.cur; if (!c) return null;
      const z = c.chips[c.i]; if (!nets(z.chip).includes(net) || (val !== 0 && val !== 1)) return null;
      const ok = table(z.chip, [net, val]) === table(z.chip, z.fault); if (ok) c.right++;
      const res = { ok, fault: z.fault };
      c.i++; c.log = []; c.sel = 0;
      if (c.i >= N) { res.end = finish(); return res; }
      save(); return res;
    }
    function finish() {
      const c = S.cur, pay = 14000 + 2000 * c.right; S.cur = null; S.n++; S.right += c.right; S.earned += pay;
      S.last = { day: d(), right: c.right, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("칩 검사 알바", "Chip testing job"));
      if (c.friend) K.bonds?.add?.(c.friend, c.right === N ? 3 : 2, "chiptest");
      K.rpg?.addXP?.(25 + c.right * 15, L("칩 검사 알바", "Chip testing job"));
      K.emit("chipTest", { right: c.right, friend: c.friend, first: S.n === 1 });
      return S.last;
    }
    const netName = n => n[0] === "G" ? L(`${n} 출력`, `${n} output`) : L(`${n} 입력`, `input ${n}`);
    const bitsStr = b => INS.map((n, i) => n + "=" + ((b >> (3 - i)) & 1)).join(" ");

    let dialog = null, note = null, mate = null, pickNet = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "chiptest"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔲 칩 검사 알바", "🔲 Chip testing job")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const z = c.chips[c.i];
        parts.push(el("p", "sub", L(`칩 ${c.i + 1}/${N}, 측정 ${c.log.length}/${cap()}`, `Chip ${c.i + 1}/${N}, tests ${c.log.length}/${cap()}`)));
        const sch = el("div"); sch.style.cssText = "font-family:monospace;background:#0f172a;border-radius:6px;padding:6px 10px;margin:4px 0";
        z.chip.forEach(([g, x, y, op]) => sch.append(el("div", null, `${g} = ${x} ${op} ${y}`)));
        sch.append(el("div", null, L(`출력 = ${z.chip[z.chip.length - 1][0]}`, `out = ${z.chip[z.chip.length - 1][0]}`)));
        parts.push(sch);
        if (c.log.length) {
          const tb = el("div"); tb.style.cssText = "font-family:monospace;margin:4px 0";
          c.log.forEach(r => { const row = el("div", null, `${bitsStr(r.bits)}  ${L("정상", "expect")} ${r.want}  ${L("측정", "got")} ${r.got}`); row.dataset.got = r.got; if (r.want !== r.got) row.style.color = "#fca5a5"; tb.append(row); });
          parts.push(tb);
        } else parts.push(el("p", null, L("선 하나가 0이나 1에 붙어 버렸어요. 입력 스위치를 맞추고 출력을 재 보세요. 정상과 다른 값이 나오면 빨갛게 표시돼요.", "One wire is stuck at 0 or 1. Set the input switches and measure the output. Results that differ from a healthy chip show in red.")));
        if (c.log.length < cap()) {
          const r = el("div", "row");
          INS.forEach((n, i) => { const on = (c.sel >> (3 - i)) & 1, b = btn(`${n}=${on}`, () => { c.sel ^= 1 << (3 - i); save(); open(); }); b.dataset.in = n; r.append(b); });
          const m = btn(L("📏 출력 재기", "📏 Measure"), () => { const row = test(c.sel); if (row) open(); }); m.dataset.go = "test"; r.append(m);
          parts.push(r);
        }
        if (c.friend && c.log.length === TESTS && c.log.length < cap()) parts.push(el("p", "letter", L(`${nm(c.friend)}: "탐침 하나 더 빌려 왔어. 한 번 더 재 봐."`, `${nm(c.friend)}: "I borrowed another probe. Measure once more."`)));
        parts.push(el("p", "sub", pickNet ? L(`${netName(pickNet)}이 무엇에 붙었을까?`, `${netName(pickNet)} is stuck at...`) : L("어느 선이 고장 났을까?", "Which wire is faulty?")));
        const ar = el("div", "row");
        if (!pickNet) nets(z.chip).forEach(n => { const b = btn(netName(n), () => { pickNet = n; open(); }); b.dataset.net = n; ar.append(b); });
        else {
          [0, 1].forEach(v => { const b = btn(L(`${v}에 붙음`, `stuck at ${v}`), () => {
            const res = answer(pickNet, v); pickNet = null; if (!res) return;
            const f = res.fault;
            note = res.ok ? L(`맞았다. 엔지니어: "${netName(f[0])}이 ${f[1]}에 붙었네요. 불량 보고서에 그대로 적을게요."`, `Correct. Engineer: "${netName(f[0])} stuck at ${f[1]}. That goes straight into the defect report."`)
              : L(`엔지니어: "아쉽네요. 현미경으로 보니 ${netName(f[0])}이 ${f[1]}에 붙어 있었어요."`, `Engineer: "Close. Under the microscope, ${netName(f[0])} was stuck at ${f[1]}."`);
            if (res.end) note += " " + L(`오늘 칩 ${res.end.right}개를 짚었다. 일당 ${res.end.pay.toLocaleString()}원.`, `You diagnosed ${res.end.right} chips. Pay: ₩${res.end.pay.toLocaleString()}.`);
            open();
          }); b.dataset.sa = v; ar.append(b); });
          const back = btn(L("다른 선", "Other wire"), () => { pickNet = null; open(); }); back.dataset.back = "1"; ar.append(back);
        }
        parts.push(ar);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 맞힌 칩 ${S.right}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.right} chips solved, ₩${S.earned.toLocaleString()} earned`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 14~18시, 반도체동 검사실에서 시제품 칩 고장 찾기 알바를 구해요.", "Thursdays 14:00-18:00, the semiconductor building's test lab hires help to diagnose prototype chips."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 칩은 다 봤어요. 꿈에 게이트가 나올 것 같다.", "You've done this week's chips. Gates might show up in your dreams."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("검사실은 14~18시에 열어요.", "The test lab is open 14:00-18:00."))); return frame(parts); }
      parts.push(el("p", null, L("엔지니어: \"이번 시제품 셋, 출력이 가끔 이상해요. 칩마다 다섯 번만 재 보고 어느 선이 붙었는지 짚어 주세요. 탐침이 귀해서요.\"", "Engineer: \"These three prototypes act up sometimes. Measure each just five times and tell me which wire is stuck. Probes are scarce.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🔲 칩 받기", "🔲 Take the chips"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#chiptest-card")?.remove();
      const box = el("div", "fact"); box.id = "chiptest-card";
      const b = btn(L("🔲 칩 검사 알바", "🔲 Chip testing job"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔲", color: "#a5b4fc", t: L("칩 검사 중", "Testing chips"), m: L(`칩 ${S.cur.i + 1}/${N}`, `Chip ${S.cur.i + 1}/${N}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🔲", color: "#a5b4fc", t: L("반도체동 칩 검사 알바", "Chip testing job"), m: L("목 14~18시, E3-5", "Thu 14:00-18:00, E3-5"), go: open, later: h() < 12 };
    });
    K.chipTest = { open, start, test, answer, cur, sim, classes, make, solvable, table, NETS: nets, get state() { return S; } };
  });
})();
