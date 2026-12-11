/* campus-bingo.js: 주간 캠퍼스 빙고. 낚시, 괴담, 사진, 별보기, 말 걸기 같은 놀거리를 3x3 판에 모아 한 주 동안 채운다.
   - 게임 7일마다 판이 바뀐다(칸 14가지 가운데 9개, 가운데는 "새 건물 하나 들르기").
   - 칸은 KRPG 이벤트로 저절로 찍힌다. 줄(가로, 세로, 대각) 하나마다 30 XP, 판 전체 150 XP와 칭호.
   저장 localStorage "kaist.bingo.v1" {week, cells:[id], got:{id:1}, lines:{n:1}, full}
   API: KRPG.bingo = {open, cells(), mark(id), weeklyProgress(), state}  끄기: ?bingo=0 */
(function () {
  "use strict";
  if (/[?&]bingo=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.bingo.v1", LINE_XP = 30, FULL_XP = 150;
  // ok(e): 이 이벤트로 칸이 찍히는지
  const CELLS = [
    { id: "fish", ev: "fishCatch", i: "🎣", t: ["연못에서 하나 낚기", "Catch something at a pond"] },
    { id: "fishnew", ev: "fishCatch", ok: e => e?.first, i: "🐟", t: ["낚시 도감 새 칸 채우기", "Log a new catch"] },
    { id: "legend", ev: "legend", i: "👻", t: ["캠퍼스 괴담 살피기", "Investigate a legend"] },
    { id: "photo", ev: "photoContest", ok: e => e?.score >= 50, i: "📸", t: ["사진 공모전 50점 넘기기", "Score 50+ in the photo contest"] },
    { id: "stars", ev: "stargaze", i: "🔭", t: ["별자리 하나 잇기", "Trace a constellation"] },
    { id: "chat", ev: "pedTalk", i: "💬", t: ["지나가는 사람과 이야기", "Chat with a passerby"] },
    { id: "special", ev: "specialTalk", i: "⭐", t: ["특수 인물과 이야기", "Talk to a special person"] },
    { id: "favor", ev: "specialQuest", i: "🤝", t: ["특수 인물 부탁 끝내기", "Finish a special request"] },
    { id: "role", ev: "roleStory", i: "🎭", t: ["역할 이야기 한 걸음", "A step in your role story"] },
    { id: "clue", ev: "cluehunt", i: "🗺️", t: ["보물찾기 암호 풀기", "Crack a treasure clue"] },
    { id: "festival", ev: "festivalPlay", i: "🎪", t: ["축제 놀이 한 판", "Play a festival game"] },
    { id: "skip", ev: "skipstone", ok: e => (e?.n || 0) >= 2, i: "🪨", t: ["물수제비 두 번 튀기기", "Skip a stone twice"] },
    { id: "daily", ev: "dailyComplete", i: "📅", t: ["오늘의 KAIST 다 하기", "Finish today's KAIST"] },
    { id: "lost", ev: "lostReturn", i: "🧺", t: ["분실물 하나 돌려주기", "Return a lost item"] },
    { id: "askway", ev: "askWay", ok: e => e?.ok, i: "❓", t: ["길 묻는 사람에게 바른 길 알려 주기", "Give someone the right directions"] },
    { id: "quirk", ev: "quirk", i: "🙃", t: ["딴짓 도감 한 칸 채우기", "Log a quirk"] },
    { id: "mystery", ev: "mysteryClue", i: "🔎", t: ["캠퍼스 사건 단서 얻기", "Get a campus case clue"] },
    { id: "gig", ev: "gig", i: "💼", t: ["알바 한 번", "Work a job shift"] },
    { id: "busk", ev: "busk", i: "🎸", t: ["버스킹 한 번", "Busk once"] },
    { id: "worldev", ev: "worldEvent", i: "⏰", t: ["월드 이벤트 참여", "Join a world event"] },
    { id: "lecture", ev: "lecture", i: "🎓", t: ["강의 하나 듣기", "Attend a lecture"] },
    { id: "level", ev: "levelup", i: "⬆️", t: ["레벨 올리기", "Level up"] }
  ];
  const CENTER = { id: "visit", ev: "visit", ok: e => e?.first, i: "🏛️", t: ["처음 가는 건물 들르기", "Visit a building for the first time"] };
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const fresh = () => ({ week: -1, cells: [], got: {}, lines: {}, full: 0 });
  let S = fresh();
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && Array.isArray(s.cells) && s.got && s.lines) S = { ...fresh(), ...s }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const weekNo = () => Math.floor((K.clock?.day ?? Math.floor(Date.now() / 864e5)) / 7);
  const byId = id => id === CENTER.id ? CENTER : CELLS.find(c => c.id === id);

  K.onBuilt(function () {
    function roll() {
      const w = weekNo(); if (S.week === w && S.cells.length === 9) return;
      const list = CELLS.slice(), pick = []; let x = (w * 2246822519 + 3) >>> 0;
      while (pick.length < 8) { x = (x * 1664525 + 1013904223) >>> 0; pick.push(list.splice(x % list.length, 1)[0].id); }
      pick.splice(4, 0, CENTER.id);
      S = { ...fresh(), week: w, cells: pick }; save();
    }
    roll();
    function weeklyProgress() {
      if (S.week !== weekNo()) return { marked: 0, lines: 0 };
      return { marked: S.cells.filter(id => S.got[id]).length, lines: Object.keys(S.lines).length };
    }
    function mark(id) {
      roll(); const k = S.cells.indexOf(id); if (k < 0 || S.got[id]) return false;
      S.got[id] = 1;
      const c = byId(id); K.toast?.("🎯 " + L("빙고 칸: ", "Bingo square: ") + c.i + " " + P(c.t));
      LINES.forEach((ln, n) => {
        if (S.lines[n] || !ln.every(i => S.got[S.cells[i]])) return;
        S.lines[n] = 1; K.rpg?.addXP?.(LINE_XP, L("캠퍼스 빙고 한 줄", "Campus bingo line"));
        K.toast?.("🎉 " + L("빙고! 한 줄 완성", "Bingo! Line complete"), true); K.emit("bingoLine", { n });
      });
      if (!S.full && S.cells.every(i => S.got[i])) {
        S.full = 1; K.rpg?.addXP?.(FULL_XP, L("캠퍼스 빙고 판 전체", "Full campus bingo card"));
        K.toast?.("🏅 " + L("칭호: 이번 주 캠퍼스 만능인 (빙고 판 전체)", "Title: Campus All-Rounder of the Week (full card)"), true);
      }
      save(); if (dialog?.open) open(); return true;
    }
    for (const c of [...CELLS, CENTER]) K.on(c.ev, e => { try { if (!c.ok || c.ok(e)) mark(c.id); } catch (err) { console.error(err); } });

    // 화면
    let dialog = null;
    const el = (tg, c, x) => { const e = document.createElement(tg); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const css = document.createElement("style");
    css.textContent = "#bingo .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#bingo .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:10px 0}" +
      "#bingo .grid div{aspect-ratio:1.25;border-radius:10px;background:#1d2a3e;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:6px;font-size:13px;line-height:1.3}" +
      "#bingo .grid .i{font-size:24px;margin-bottom:4px}#bingo .grid span{overflow-wrap:anywhere}@media(max-width:480px){#bingo .grid div{font-size:11.5px;padding:4px}#bingo .grid .i{font-size:20px}}#bingo .grid .on{background:#2f6d4f;box-shadow:inset 0 0 0 2px #7fe0a8}";
    document.head.append(css);
    function open() {
      roll();
      if (!dialog) {
        dialog = el("dialog", "album"); dialog.id = "bingo"; dialog.setAttribute("aria-labelledby", "bingo-title");
        dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
        document.body.append(dialog);
      }
      const h = el("h2", null, "🎯 " + L("이번 주 캠퍼스 빙고", "This week's campus bingo")); h.id = "bingo-title";
      const { marked, lines } = weeklyProgress();
      const grid = el("div", "grid");
      for (const id of S.cells) { const c = byId(id), d = el("div", S.got[id] ? "on" : ""); d.append(el("span", "i", S.got[id] ? "✅" : c.i), el("span", null, P(c.t))); grid.append(d); }
      const row = el("div", "row"); const b = el("button", null, L("닫기", "Close")); b.type = "button"; b.onclick = () => dialog.close(); row.append(b);
      dialog.replaceChildren(h, el("p", "sub", L(`${marked}/9칸, 빙고 ${lines}줄. 줄마다 ${LINE_XP} XP, 판 전체 ${FULL_XP} XP. 주가 바뀌면 새 판.`, `${marked}/9 squares, ${lines} lines. ${LINE_XP} XP per line, ${FULL_XP} XP for the full card. New card each week.`)), grid, row);
      if (!dialog.open) dialog.showModal();
    }
    if (K.addButton) K.addButton("bingo", "🎯", L("캠퍼스 빙고", "Campus bingo"), open);
    try { K.dock?.assign?.("bingo", "play"); } catch (e) {}
    K.bingo = { open, mark, weeklyProgress, cells: () => (roll(), S.cells.slice()), get state() { return S; } };
  });
})();
