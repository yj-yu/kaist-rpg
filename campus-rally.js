/* campus-rally.js: 스탬프 랠리 코스. 관악 RPG tour.js의 스탬프 랠리와 구간 기록(고스트)을 KAIST 건물로 작게 다시 만들었다.
   - 코스 다섯(새내기, 학식 순례, 연구동, 기숙사 북쪽 길, 행사장). 코스를 고르면 시계가 돌고, 건물 카드가 열릴 때(visit 이벤트) 그 건물 도장이 찍힌다. 순서는 자유.
   - 다 찍으면 코스 XP(처음만 전부, 다시 돌면 기록 경신 때 20 XP), 걸린 시간이 최고 기록이면 갱신. 진행 중엔 🎯 목표판에 가장 가까운 남은 도장.
   저장 localStorage "kaist.rally.v1" {cur:{id,t0,got:{}}, best:{id:초}, done:{id:횟수}}
   API: KRPG.rally = {open, start(id), stamp(code), cancel(), COURSES, state}  끄기: ?rally=0 */
(function () {
  "use strict";
  if (/[?&]rally=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.rally.v1";
  const COURSES = [
    { id: "fresh", ic: "🐣", n: ["새내기 코스", "Freshman Course"], d: ["처음 온 사람이 꼭 알아야 할 다섯 곳.", "Five places every newcomer should know."], b: ["E14", "E9", "E11", "N13", "N11"], xp: 120 },
    { id: "food", ic: "🍚", n: ["학식 순례", "Cafeteria Pilgrimage"], d: ["캠퍼스 식당 네 곳을 한 바퀴. 배는 한 번만 채우세요.", "A loop of four campus cafeterias. Eat only once."], b: ["N11", "N12", "W2", "E5"], xp: 110 },
    { id: "lab", ic: "🔬", n: ["연구동 산책", "Research Building Walk"], d: ["밤새 불이 켜진 건물들을 낮에 둘러봐요.", "Visit the buildings that glow all night, by daylight."], b: ["E3", "N1", "E6", "W1", "N7"], xp: 130 },
    { id: "dorm", ic: "🛏️", n: ["기숙사 북쪽 길", "North Dorm Row"], d: ["북쪽 기숙사 다섯 곳. 이름을 이어 읽으면 좋은 말 모음이에요.", "Five north dorms. Read their names together and it sounds like a list of good wishes."], b: ["N14", "N16", "N17", "N18", "N21"], xp: 110 },
    { id: "event", ic: "🎪", n: ["행사장 코스", "Event Venue Course"], d: ["축제와 행사가 열리는 곳들.", "Where festivals and events happen."], b: ["W9", "E15", "N3", "N13-1"], xp: 110 }
  ];
  let S = { cur: null, best: {}, done: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, best: s.best || {}, done: s.done || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const fmt = sec => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

  K.onBuilt(function () {
    const byCode = new Map(); for (const B of K.buildings || []) if (B.b.d && !byCode.has(B.b.d)) byCode.set(B.b.d, B);
    const usable = COURSES.filter(c => c.b.every(x => byCode.has(x)));
    const bname = code => { const B = byCode.get(code); return B ? (I18N.lang === "en" && B.b.en ? B.b.en : B.b.n) || code : code; };
    const course = () => S.cur && usable.find(c => c.id === S.cur.id);
    const elapsed = () => S.cur ? (Date.now() - S.cur.t0) / 1000 : 0;
    function start(id) {
      const c = usable.find(x => x.id === id); if (!c) return false;
      S.cur = { id, t0: Date.now(), got: {} }; save(); K.refreshGoals?.();
      K.emit("rallyStart", { id });
      K.toast?.(`${c.ic} ` + L(`${P(c.n)} 출발! 건물 ${c.b.length}곳 카드를 열면 도장이 찍혀요.`, `${P(c.n)} started! Open the card of each of the ${c.b.length} buildings to stamp it.`));
      return true;
    }
    function cancel() { S.cur = null; save(); K.refreshGoals?.(); }
    function stamp(code) {
      const c = course(); if (!c || !c.b.includes(code) || S.cur.got[code]) return null;
      S.cur.got[code] = Math.round(elapsed()); save();
      const n = Object.keys(S.cur.got).length;
      K.emit("rallyStamp", { id: c.id, code });
      if (n < c.b.length) { K.toast?.(`${c.ic} ` + L(`도장 ${n}/${c.b.length}: ${bname(code)}`, `Stamp ${n}/${c.b.length}: ${bname(code)}`)); K.refreshGoals?.(); return { n }; }
      const sec = Math.round(elapsed()), prev = S.best[c.id], first = !S.done[c.id], record = !prev || sec < prev;
      S.done[c.id] = (S.done[c.id] || 0) + 1; if (record) S.best[c.id] = sec; S.cur = null; save();
      const xp = first ? c.xp : record ? 20 : 0; if (xp) K.rpg?.addXP?.(xp, L("스탬프 랠리", "Stamp rally"));
      K.emit("rallyDone", { id: c.id, sec, record, first });
      K.toast?.(`${c.ic} ` + L(`${P(c.n)} 완주! ${fmt(sec)}${record && prev ? " (기록 경신)" : ""}`, `${P(c.n)} complete! ${fmt(sec)}${record && prev ? " (new record)" : ""}`) + (xp ? ` +${xp} XP` : ""), true);
      K.refreshGoals?.(); return { done: true, sec, record, xp };
    }
    K.on("visit", e => { const code = e?.B?.b?.d; if (code) stamp(code); });
    // 목표판: 가장 가까운 남은 도장
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = course(); if (!c) return null;
      const p = K.player?.pos, left = c.b.filter(x => !S.cur.got[x]).map(x => byCode.get(x)).filter(Boolean);
      if (!left.length || !p) return null;
      left.sort((a, b) => Math.hypot(a.c[0] - p.x, a.c[1] - p.z) - Math.hypot(b.c[0] - p.x, b.c[1] - p.z));
      const B = left[0];
      return { ic: c.ic, color: "#3d9a8a", t: `${P(c.n)} ${c.b.length - left.length}/${c.b.length}`, m: L(`다음 도장: ${bname(B.b.d)}`, `Next stamp: ${bname(B.b.d)}`), x: B.c[0], z: B.c[1], place: bname(B.b.d) };
    });
    // 창
    let dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#rally .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#rally ul{list-style:none;padding:0;margin:6px 0}#rally li{padding:9px 11px;margin:0 0 6px;border-radius:10px;background:#1d2a3e;font-size:14px}#rally li .t{display:flex;justify-content:space-between;gap:8px;align-items:center}#rally li small{display:block;color:#9fb3c8;margin-top:3px;line-height:1.45}#rally .stamps{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}#rally .stamps span{font-size:12px;padding:3px 8px;border-radius:12px;background:#0f1724;color:#9fb3c8}#rally .stamps span.on{background:#c0392b;color:#fff;font-weight:700}#rally li.cur{outline:2px solid #3d9a8a}";
    document.head.append(css);
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "rally"; dialog.setAttribute("aria-labelledby", "rally-title"); dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const h = el("h2", null, "🏁 " + L("스탬프 랠리", "Stamp Rally")); h.id = "rally-title";
      const parts = [h, el("p", "sub", L("코스를 고르고 건물 카드를 열면 도장이 찍혀요. 순서는 자유, 시간은 잽니다. 한 번에 한 코스만.", "Pick a course and open each building's card to stamp it. Any order, timed. One course at a time."))];
      const ul = el("ul");
      for (const c of usable) {
        const on = S.cur?.id === c.id, li = el("li", on ? "cur" : ""), t = el("div", "t");
        t.append(el("b", null, `${c.ic} ${P(c.n)}`));
        t.append(on ? btn(L("그만두기", "Quit"), () => { cancel(); open(); }) : btn(S.cur ? L("이 코스로 바꾸기", "Switch to this") : L("출발", "Start"), () => { start(c.id); dialog.close(); }));
        li.append(t, el("small", null, P(c.d) + " " + (S.best[c.id] ? L(`최고 ${fmt(S.best[c.id])}, 완주 ${S.done[c.id]}번.`, `Best ${fmt(S.best[c.id])}, finished ${S.done[c.id]}x.`) : L(`첫 완주 ${c.xp} XP.`, `First finish ${c.xp} XP.`)) + (on ? L(` 지금 ${fmt(elapsed())}`, ` Now ${fmt(elapsed())}`) : "")));
        const st = el("div", "stamps"); for (const x of c.b) st.append(el("span", on && S.cur.got[x] ? "on" : "", (on && S.cur.got[x] ? "✔ " : "") + bname(x))); li.append(st);
        ul.append(li);
      }
      parts.push(ul);
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); dialog.scrollTop = 0;
    }
    if (K.addButton) K.addButton("rally", "🏁", L("스탬프 랠리", "Stamp rally"), () => open());
    try { K.dock?.assign?.("rally", "play"); } catch (e) {}
    K.rally = { open: () => open(), start, stamp, cancel, COURSES: usable.map(c => c.id), get state() { return S; } };
  });
})();
