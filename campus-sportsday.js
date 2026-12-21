/* campus-sportsday.js: 🏅 토요 학과 리그. 토요일(게임 시각 10~17시) 대운동장에서 다른 학과 팀과 한 경기.
   - 우정 1단계 이상 친구를 두 명까지 팀원으로 데려간다(한 명당 종목 점수 +2). 상대 팀 주장은 라이벌 한결을 만났으면 한결.
   - 한 경기는 여섯 종목 중 세 종목(날짜 해시). 종목마다 작전 셋 중 하나를 고르면 내 점수 = 기본 + 능력치 수준 + 팀원 + 운(0~3),
     상대 점수 = 7 + 운(0~4) + 주차(최대 +3). 세 종목 중 두 번 이기면 경기 승리.
   - 승리 XP 100, 패배 40. 팀원 우정 +3(이기면 +4). 누적 4승이면 우승 트로피(XP 200).
   이벤트 sportsDay {win, wins, mates, events}, sportsTrophy
   API: KRPG.sportsDay = {open(), on(), start(mates), play(i), state}  저장 "kaist.sportsday.v1"  끄기 ?sportsday=0  시험 ?sportsluck=1(운 최대, 상대 운 0) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sportsday=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.sportsday.v1", FIELD = { x: 668, z: 48 }, R = 110, TROPHY = 4;
  let S = { day: -1, cur: null, games: 0, wins: 0, trophy: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const luck = /[?&]sportsluck=1\b/.test(location.search);
  const TEAMS = [["기계공학과 팀", "Mechanical Eng."], ["화학과 팀", "Chemistry"], ["산업디자인학과 팀", "Industrial Design"], ["물리학과 팀", "Physics"], ["생명과학과 팀", "Biology"], ["전산학부 팀", "Computing"]];
  // [아이콘, 이름, 장면, 작전[글, 능력치, 기본]]
  const EVENTS = [
    ["🏃", ["400m 계주", "400m relay"], ["바통 터치 구간이 승부처다.", "The baton handoff decides it."],
      [[["첫 주자로 나가 격차를 벌린다", "Run first and open a gap"], "str", 3], [["바통 넘기는 신호를 미리 맞춘다", "Rehearse the handoff call"], "int", 3], [["마지막 주자에게 크게 소리 질러 준다", "Scream the anchor home"], "cha", 2]]],
    ["🪢", ["줄다리기", "Tug of war"], ["상대 팀 맨 뒤에 덩치 큰 사람이 줄을 허리에 감았다.", "Their anchor has the rope wrapped around their waist."],
      [[["낮게 앉아 버틴다", "Sit low and hold"], "str", 3], [["구령을 붙여 한 박자에 당긴다", "Call a rhythm and pull on the beat"], "cha", 3], [["상대가 숨 쉴 때를 노린다", "Pull when they breathe in"], "int", 2]]],
    ["🤾", ["피구", "Dodgeball"], ["우리 편이 둘 남았다. 공은 상대 에이스 손에.", "Two of you left. Their ace has the ball."],
      [[["정면으로 받아 낸다", "Catch it head on"], "str", 3], [["던지는 버릇을 보고 반대로 피한다", "Read the throw and dodge the other way"], "int", 3], [["'저기 봐!' 하고 손가락질한다", "Point and yell 'look over there!'"], "cha", 2]]],
    ["📣", ["응원전", "Cheer battle"], ["심사위원석 앞, 응원 3분.", "Three minutes of cheering in front of the judges."],
      [[["직접 만든 학과 깃발을 흔든다", "Wave a flag you made"], "art", 3], [["관중까지 따라 부르게 만든다", "Get the crowd to sing along"], "cha", 3], [["인간 피라미드 맨 아래를 맡는다", "Be the base of the human pyramid"], "str", 2]]],
    ["👣", ["2인 3각", "Three-legged race"], ["발목을 묶자마자 둘이 반대로 출발했다.", "Ankles tied, and you both start the wrong way."],
      [[["'하나, 둘' 박자를 크게 센다", "Count 'one, two' out loud"], "cha", 3], [["보폭을 줄여 천천히 맞춘다", "Shorten your stride to sync up"], "int", 2], [["짝을 거의 들고 달린다", "Basically carry your partner"], "str", 3]]],
    ["❓", ["퀴즈 이어달리기", "Quiz relay"], ["반환점마다 문제 하나. 답을 맞혀야 돌아올 수 있다.", "A question at each turn. Answer to come back."],
      [[["문제를 보자마자 외친다", "Shout the answer on sight"], "int", 3], [["모르는 건 팀원에게 넘긴다", "Pass the ones you don't know"], "cha", 2], [["답 쓰는 판에 그림으로 푼다", "Solve it with a sketch on the board"], "art", 3]]]
  ];
  const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
  const rnd = n => luck ? n : Math.floor(Math.random() * (n + 1));

  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const lv = k => K.skills?.statLv?.(k) || 0;
    const isOn = () => { const w = K.clock?.calendar?.weekday ?? (day() + 1) % 7, h = K.clock?.hour ?? 12; return w === 6 && h >= 10 && h < 17; };
    const near = () => { const p = K.player?.pos; return !!(p && Math.hypot(p.x - FIELD.x, p.z - FIELD.z) < R); };
    const pickEvents = () => EVENTS.map((e, i) => i).sort((a, b) => hash("sd" + day() + a) - hash("sd" + day() + b)).slice(0, 3);
    const foe = () => TEAMS[hash("team" + day()) % TEAMS.length];
    const rivalCap = () => (K.rival?.state?.w || 0) + (K.rival?.state?.l || 0) > 0;
    function start(mates) {
      if (S.cur || S.day === day() || !isOn() || !near()) return false;
      mates = (mates || []).filter(id => (K.bonds?.level?.(id) || 0) >= 1).slice(0, 2);
      S.cur = { ev: pickEvents(), i: 0, me: 0, them: 0, mates, log: [] }; S.day = day(); save(); return true;
    }
    function play(i) {
      const c = S.cur; if (!c) return null; const ev = EVENTS[c.ev[c.i]], o = ev?.[3][i]; if (!o) return null;
      const mine = o[2] + Math.min(4, lv(o[1])) + c.mates.length * 2 + rnd(3);
      const theirs = 7 + (luck ? 0 : rnd(4)) + Math.min(3, Math.floor(S.games / 2));
      const won = mine > theirs; if (won) c.me++; else c.them++;
      c.log.push([c.ev[c.i], mine, theirs, won]); c.i++; save();
      K.skills?.gain?.(o[1], 3);
      if (c.i < 3 && c.me < 2 && c.them < 2) return { won, mine, theirs };
      const win = c.me >= 2, mates = c.mates;
      S.cur = null; S.games++; if (win) S.wins++; S.last = { mates, win, day: day() }; save();
      const xp = win ? 100 : 40;
      K.rpg?.addXP?.(xp, win ? L("학과 리그 승리", "League win") : L("학과 리그", "League match"));
      for (const m of mates) K.bonds?.add?.(m, win ? 4 : 3, "sportsDay");
      K.emit("sportsDay", { win, wins: S.wins, mates, events: c.ev });
      let trophy = false;
      if (!S.trophy && S.wins >= TROPHY) { S.trophy = 1; save(); trophy = true; K.rpg?.addXP?.(200, L("학과 리그 우승", "League champions")); K.emit("sportsTrophy", {}); }
      return { won, mine, theirs, end: { win, mates, xp, trophy, log: c.log } };
    }

    let dialog = null;
    const css = el("style");
    css.textContent = "#sportsday .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#sportsday .say{white-space:pre-line;background:#142236;border:1px solid #3a6aa0;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#sportsday .opts{display:flex;flex-direction:column;gap:6px}#sportsday .opts button{text-align:left}#sportsday button{color:#eef2ff!important}#sportsday .big{font-size:40px;text-align:center}#sportsday .pick.on{outline:2px solid #f2cc8f}#sportsday .score{font-size:22px;text-align:center;margin:6px 0}";
    document.head.append(css);
    function frame(parts, lock) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sportsday"; dialog.addEventListener("click", e => { if (e.target === dialog && !S.cur) dialog.close(); }); dialog.addEventListener("cancel", e => { if (S.cur) e.preventDefault(); }); document.body.append(dialog); }
      if (!lock) { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const capLine = () => rivalCap() ? L('😼 상대 주장 한결: "오늘은 운동장에서 붙자. 봐주는 거 없다."', '😼 Opposing captain Hangyeol: "Today we settle it on the field. No mercy."') : L(`상대 주장: "${P(foe())}입니다. 잘 부탁해요!"`, `Opposing captain: "We're ${P(foe())}. Good luck!"`);
    function scene(msg) {
      const c = S.cur; if (!c) return; const ev = EVENTS[c.ev[c.i]];
      const parts = [el("h2", null, L(`🏅 학과 리그 ${c.i + 1}종목`, `🏅 League event ${c.i + 1}`)), el("div", "score", `${L("우리", "Us")} ${c.me} : ${c.them} ${rivalCap() ? L("한결 팀", "Hangyeol's team") : P(foe())}`)];
      if (c.mates.length) parts.push(el("p", "sub", L("팀원: ", "Team: ") + c.mates.map(id => `${emo(id)} ${nm(id)}`).join(", ")));
      if (msg) parts.push(el("p", null, msg));
      if (c.i === 0) parts.push(el("div", "say", capLine()));
      parts.push(el("div", "say", `${ev[0]} ${P(ev[1])}\n${P(ev[2])}`));
      const box = el("div", "opts");
      ev[3].forEach((o, i) => { const b = btn(P(o[0]), () => { const r = play(i); if (!r) return; const m = (r.won ? L("이겼다!", "Won it!") : L("아깝게 졌다.", "Lost it, barely.")) + ` (${r.mine} : ${r.theirs})`; if (!r.end) return scene(m); done(r.end, m); }); b.dataset.opt = i; box.append(b); });
      parts.push(box); frame(parts, true);
    }
    function done(e, m) {
      const parts = [el("div", "big", e.win ? "🏆" : "🥈"), el("h2", null, e.win ? L("경기 승리!", "Match won!") : L("경기 패배", "Match lost")), el("p", null, m)];
      parts.push(el("div", "say", e.log.map(([k, a, b, w]) => `${EVENTS[k][0]} ${P(EVENTS[k][1])} ${a} : ${b} ${w ? "✅" : "❌"}`).join("\n")));
      if (rivalCap()) parts.push(el("div", "say", e.win ? L('😼 한결: "...다음 주에 다시 해. 그땐 내가 이긴다."', '😼 Hangyeol: "...Rematch next week. I\'ll win then."') : L('😼 한결: "운동장에선 내가 한 수 위네. 그래도 잘했어."', '😼 Hangyeol: "I\'ve got the edge on the field. Still, nice game."')));
      if (e.mates[0]) parts.push(el("div", "say", `${emo(e.mates[0])} ${nm(e.mates[0])}: ` + (e.win ? L('"우리 팀 최고! 끝나고 뭐 먹으러 가자."', '"Best team ever! Let\'s go eat after this."') : L('"다리가 후들거려. 그래도 재밌었다."', '"My legs are jelly. Still fun though."'))));
      parts.push(el("p", "sub", L(`XP +${e.xp}, 시즌 ${S.wins}승 ${S.games - S.wins}패${e.mates.length ? `, 팀원 우정 +${e.win ? 4 : 3}` : ""}`, `+${e.xp} XP, season ${S.wins}W ${S.games - S.wins}L${e.mates.length ? `, teammates +${e.win ? 4 : 3} friendship` : ""}`)));
      if (e.trophy) parts.push(el("p", null, L(`🏆 누적 ${TROPHY}승! 학과 리그 우승 트로피를 받았어요. XP +200`, `🏆 ${TROPHY} wins! You lift the league trophy. +200 XP`)));
      frame(parts);
    }
    function open() {
      if (S.cur) return scene();
      const parts = [el("h2", null, L("🏅 토요 학과 리그", "🏅 Saturday Department League")), el("p", "sub", L(`시즌 ${S.wins}승 ${S.games - S.wins}패${S.trophy ? ", 🏆 우승" : `, 우승까지 ${Math.max(0, TROPHY - S.wins)}승`}`, `Season ${S.wins}W ${S.games - S.wins}L${S.trophy ? ", 🏆 champions" : `, ${Math.max(0, TROPHY - S.wins)} wins to the trophy`}`))];
      if (!isOn()) { parts.push(el("p", null, L("경기는 토요일 오전 10시~오후 5시(게임 시각), 대운동장에서 열려요.", "Matches run Saturdays 10 a.m. to 5 p.m. (game time) at the main field."))); return frame(parts); }
      if (S.day === day()) { parts.push(el("p", null, L("오늘 경기는 끝났어요. 다음 토요일에 봐요.", "Today's match is done. See you next Saturday."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대운동장으로 가면 경기에 나갈 수 있어요.", "Head to the main field to play."))); const r = el("div", "row"); r.append(btn(L("🧭 길 안내", "🧭 Guide me"), () => { dialog.close(); K.gwanakUI?.guideToStop?.({ x: FIELD.x, z: FIELD.z, name: "동측 운동장 (E17)", en: "East Field (E17)" }); })); parts.push(r); return frame(parts); }
      parts.push(el("p", null, L(`오늘 상대: ${P(foe())}. 종목: `, `Today: vs ${P(foe())}. Events: `) + pickEvents().map(k => EVENTS[k][0] + " " + P(EVENTS[k][1])).join(", ")));
      const fs = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id), mates = [];
      if (fs.length) { const box = el("div", "opts"); parts.push(el("p", "sub", L("팀원(두 명까지)", "Teammates (up to two)"))); for (const id of fs.slice(0, 8)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { const k = mates.indexOf(id); if (k >= 0) mates.splice(k, 1); else if (mates.length < 2) mates.push(id); box.querySelectorAll(".pick").forEach(x => x.classList.toggle("on", mates.includes(x.dataset.mate))); }); b.className = "pick"; b.dataset.mate = id; box.append(b); } parts.push(box); }
      const r = el("div", "row"), go = btn(L("경기 시작", "Kick off"), () => { if (start(mates)) scene(); else open(); }); go.id = "sd-go"; r.append(go); parts.push(r);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => (isOn() && S.day !== day()) || S.cur ? { ic: "🏅", color: "#3a7bd5", t: L("토요 학과 리그", "Saturday league"), m: near() || S.cur ? L("대운동장, 지금 경기 시작!", "Main field, kick off now!") : L("대운동장에서 경기 중", "Match on at the main field"), go: () => open(), x: FIELD.x, z: FIELD.z } : null);
    K.sportsDay = { open, on: isOn, start, play, FIELD, get state() { return S; } };
  });
})();
