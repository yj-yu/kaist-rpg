/* campus-hackathon.js: 💻 주말 캠퍼스 해커톤. 토요일(게임 9~13시) 전산학부(N1) 카드에서 친구 둘과 팀을 짜고 24시간 해커톤에 나간다.
   - 주제는 주마다 셋 중 하나를 고른다(6개 가운데 날짜로 뽑음). 다섯 고비(아이디어, 설계, 새벽 위기, 마무리, 발표)마다 세 가지 길 중 하나.
     길마다 능력치(지력, 체력, 매력, 감성)가 붙고, 성공 확률 = 45% + 그 능력치 단계 x 10% + 팀원 우정 단계 x 3%(최대 92%).
   - 고비를 넘을 때마다 게임 시계가 흐른다(13시 → 18시 → 새벽 1시 → 6시 → 10시). 점수 12 이상 대상, 9 이상 최우수, 6 이상 우수, 그 밖은 참가상.
   - 상금(대상 10만, 최우수 5만, 우수 2만), 팀원 우정 +4, 대상이면 팀원 우정 +2 더. 주마다 한 번.
   이벤트 hackStep {i, ok, k}, hackathon {theme, score, rank, mates}  (rank 1~4, 4는 참가상)
   API: KRPG.hackathon = {open(), start(ids, theme), step(choice), state}  저장 "kaist.hackathon.v1"  끄기 ?hackathon=0, 시험 ?hackluck=1(항상 성공) ?hackany=1(요일, 시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]hackathon=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.hackathon.v1", LUCK = /[?&]hackluck=1\b/.test(location.search), ANY = /[?&]hackany=1\b/.test(location.search);
  let S = { week: -1, cur: null, n: 0, best: 0, prize: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const THEMES = [
    ["laundry", "🧺", ["기숙사 세탁기 빈자리 알림", "Dorm washer availability alerts"]],
    ["menu", "🍱", ["학식 메뉴 추천", "Cafeteria menu recommender"]],
    ["lost", "🔎", ["분실물 짝 찾기", "Lost and found matcher"]],
    ["shuttle", "🚌", ["셔틀 도착 예측", "Shuttle arrival predictor"]],
    ["pond", "🦆", ["오리연못 물 상태 지도", "Duck pond water map"]],
    ["study", "📚", ["빈 스터디룸 찾기", "Empty study room finder"]]
  ];
  // 고비: [시각(끝나면 이 시각으로), 장면, 길 셋 [능력치, 글, 성공 글, 실패 글, 성공 점수]]
  const STAGES = [
    { h: 13, ic: "💡", n: ["아이디어 회의", "Brainstorm"], t: ["화이트보드 앞. 팀원 하나가 \"일단 다 적어 보자\"고 한다.", "At the whiteboard. A teammate says, \"Let's write everything down first.\""],
      ch: [["int", ["사용자 불편부터 조사하자", "Start from real user pain"], ["설문 열 개 만에 진짜 문제가 보였다.", "Ten survey answers in, the real problem shows."], ["조사만 하다 점심이 지나갔다.", "Lunch passes while you're still researching."], 3],
           ["art", ["화면 그림부터 그려 보자", "Sketch the screens first"], ["낙서 같던 그림이 다들 마음에 쏙 든다.", "The doodles win everyone over."], ["그림이 예쁜데 무슨 앱인지 아무도 모른다.", "Pretty sketches. Nobody knows what the app does."], 3],
           ["cha", ["옆 팀에 물어보고 다니자", "Go ask the other teams"], ["다른 팀 얘기에서 빈틈을 찾았다.", "You spot a gap in what the others are building."], ["다들 비밀이라며 웃기만 한다.", "Everyone just smiles and says it's secret."], 2]] },
    { h: 18, ic: "🧩", n: ["설계와 역할 나누기", "Design and roles"], t: ["저녁 피자가 오기 전까지 뼈대를 세워야 한다.", "The skeleton has to stand before dinner pizza arrives."],
      ch: [["int", ["데이터 구조부터 단단하게", "Solid data model first"], ["나중에 고칠 일이 확 줄었다.", "Saves a ton of rework later."], ["표 설계만 세 번 갈아엎었다.", "You redesign the tables three times."], 3],
           ["cha", ["역할을 확실히 나누자", "Split the roles clearly"], ["각자 맡은 일이 분명해서 손이 빨라졌다.", "Clear roles, fast hands."], ["역할 회의가 길어졌다. 피자가 식었다.", "The role meeting runs long. The pizza goes cold."], 2],
           ["str", ["일단 다 같이 코드부터", "Everyone just start coding"], ["기세로 밀어붙였다. 의외로 굴러간다.", "Pure momentum. It somehow runs."], ["같은 파일을 셋이 동시에 고쳤다.", "Three people edited the same file at once."], 2]] },
    { h: 1, ic: "🌙", n: ["새벽 한 시의 위기", "The 1 a.m. crisis"], t: ["데모 직전 기능이 갑자기 안 된다. 어제까지 됐던 것이다.", "The core feature suddenly breaks. It worked yesterday."],
      ch: [["int", ["로그를 한 줄씩 따라가자", "Trace the logs line by line"], ["오타 하나였다. 셋이 동시에 소리 질렀다.", "One typo. All three of you shout at once."], ["로그가 너무 길어 눈이 감긴다.", "The logs are too long. Your eyes close."], 3],
           ["str", ["커피 들이켜고 밤새 버티자", "Coffee and pull an all-nighter"], ["새벽 네 시에 버그가 항복했다.", "At 4 a.m. the bug surrenders."], ["의자에서 깜빡 잠들었다.", "You doze off in your chair."], 3],
           ["cha", ["해커톤 운영진에게 도움 청하기", "Ask the organizers for help"], ["운영진이 한눈에 찾아 줬다. 고맙다는 말을 다섯 번 했다.", "An organizer spots it instantly. You say thanks five times."], ["운영진도 다른 팀 불 끄느라 바쁘다.", "The organizers are busy putting out other fires."], 2]] },
    { h: 6, ic: "🌅", n: ["마무리", "Polish"], t: ["해가 뜬다. 남은 시간은 네 시간.", "Sunrise. Four hours left."],
      ch: [["art", ["화면을 다듬고 아이콘 그리기", "Polish the UI and draw an icon"], ["첫인상이 확 좋아졌다.", "The first impression jumps."], ["색을 고르다 한 시간이 갔다.", "An hour gone choosing colors."], 3],
           ["int", ["예외 처리와 시험 돌리기", "Edge cases and tests"], ["데모 중에 터질 곳을 미리 막았다.", "You plug the holes before the demo can find them."], ["시험이 새 버그를 세 개 찾아냈다.", "The tests find three new bugs."], 2],
           ["str", ["기능 하나 더 넣기", "Squeeze in one more feature"], ["무리했는데 해냈다. 팀원이 박수 쳤다.", "Risky, but it works. Your team applauds."], ["반쯤 만든 기능을 결국 껐다.", "You switch the half-built feature back off."], 3]] },
    { h: 10, ic: "🎤", n: ["발표", "Demo day"], t: ["심사위원 앞에 섰다. 삼 분이다.", "In front of the judges. Three minutes."],
      ch: [["cha", ["이야기로 풀어 발표하기", "Tell it as a story"], ["심사위원이 고개를 끄덕이며 웃었다.", "The judges nod and smile."], ["긴장해서 첫 문장을 두 번 말했다.", "Nerves. You say the first line twice."], 3],
           ["int", ["숫자와 구조로 설득하기", "Persuade with numbers and design"], ["질문 시간에 모든 질문에 막힘없이 답했다.", "You answer every question without a pause."], ["질문 하나에 말문이 막혔다.", "One question leaves you stuck."], 3],
           ["art", ["바로 써 보게 하는 실연", "Hand them a live demo"], ["심사위원이 직접 눌러 보고 감탄했다.", "A judge tries it and gasps."], ["와이파이가 하필 지금 끊겼다.", "The Wi-Fi drops right now, of all times."], 3]] }
  ];
  const RANK = [null, ["🏆 대상", "🏆 Grand prize", 100000], ["🥈 최우수상", "🥈 Excellence award", 50000], ["🥉 우수상", "🥉 Merit award", 20000], ["🎗️ 참가상", "🎗️ Participation", 0]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0, wd = () => K.clock?.calendar?.weekday ?? 6;
    const week = () => Math.floor((d() + 1) / 7);
    const isReg = () => ANY || (wd() === 6 && h() >= 9 && h() < 13);
    const lv = () => K.rpg?.level?.() ?? 1;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const themes = () => { const w = week(), a = []; for (let i = 0; a.length < 3; i++) { const t = THEMES[(w * 5 + i * 2 + Math.floor(i / 3)) % THEMES.length]; if (!a.includes(t)) a.push(t); } return a; };
    const hall = () => { const B = (K.buildings || []).find(b => b?.b?.d === "N1"); return B?.c ? { x: B.c[0], z: B.c[1] } : null; };
    const near = () => { const p = K.player?.pos, q = hall(); return ANY || !q || !p || Math.hypot(p.x - q.x, p.z - q.z) < 70; };
    const statLv = k => (K.skills?.statLv?.(k) || 0) + (K.statBonus?.(k) ? 1 : 0);
    const chance = k => LUCK ? 1 : Math.min(0.92, 0.45 + statLv(k) * 0.1 + (S.cur?.mates || []).reduce((a, id) => a + (K.bonds?.level?.(id) || 0) * 0.03, 0));
    const toHour = H => { const now = h(), m = Math.ceil(((H - now) * 60 % 1440 + 1440) % 1440); if (m > 0) K.clock?.advance?.(m); };
    function start(ids, theme) {
      ids = (ids || []).filter(id => friends().includes(id)).slice(0, 2);
      if (S.cur || S.week === week() || ids.length < 2 || !isReg() || lv() < 3) return null;
      const t = themes().find(x => x[0] === theme) || themes()[0];
      S.cur = { theme: t[0], mates: ids, i: 0, score: 0, log: [] }; S.week = week(); save();
      return S.cur;
    }
    function step(c) {
      const cur = S.cur; if (!cur) return null;
      const st = STAGES[cur.i], o = st?.ch[c]; if (!o) return null;
      const ok = Math.random() < chance(o[0]), pts = ok ? o[4] : (o[4] >= 3 ? 1 : 0);
      cur.score += pts; cur.log.push([cur.i, c, ok ? 1 : 0]); cur.i++;
      K.skills?.gain?.(o[0], ok ? 3 : 1);
      toHour(st.h);
      K.emit("hackStep", { i: cur.i - 1, ok, k: o[0] });
      let end = null;
      if (cur.i >= STAGES.length) end = finish();
      save();
      return { ok, pts, text: ok ? o[2] : o[3], end };
    }
    function finish() {
      const cur = S.cur, sc = cur.score, rank = sc >= 12 ? 1 : sc >= 9 ? 2 : sc >= 6 ? 3 : 4, R = RANK[rank];
      if (R[2]) K.wallet?.earn?.(R[2], L("해커톤 상금", "Hackathon prize"));
      for (const id of cur.mates) K.bonds?.add?.(id, rank === 1 ? 6 : 4, "hackathon");
      K.rpg?.addXP?.([0, 80, 55, 40, 25][rank], L("해커톤", "Hackathon"));
      K.life?.add?.("energy", -40); K.life?.add?.("fun", 30); K.life?.add?.("social", 25);
      S.n++; S.best = S.best ? Math.min(S.best, rank) : rank; S.prize += R[2]; S.last = { theme: cur.theme, score: sc, rank, mates: cur.mates, day: d() }; S.cur = null; save();
      K.emit("hackathon", { theme: S.last.theme, score: sc, rank, mates: S.last.mates });
      if (K.rival && rank <= 2) { S.last.rival = rank === 1; save(); K.emit("rivalDuel", { kind: "hack", win: rank === 1 }); }
      return S.last;
    }
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "hackathon"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("💻 주말 캠퍼스 해커톤", "💻 Weekend Campus Hackathon"));
    function stageView(prev) {
      const cur = S.cur, st = STAGES[cur.i], th = THEMES.find(t => t[0] === cur.theme);
      const parts = [title(), el("p", "sub", `${th[1]} ${P(th[2])}  |  ${L("팀", "Team")}: ${cur.mates.map(id => emo(id) + " " + nm(id)).join(", ")}  |  ${L("점수", "Score")} ${cur.score}`)];
      if (prev) { const p = el("p", null, (prev.ok ? "✅ " : "💦 ") + P(prev.text) + (prev.pts ? ` (+${prev.pts})` : "")); parts.push(p); }
      parts.push(el("h3", null, `${st.ic} ${cur.i + 1}/${STAGES.length} ${P(st.n)}`), el("p", null, P(st.t)));
      const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:6px";
      st.ch.forEach((o, i) => { const S2 = K.skills?.STATS?.[o[0]]; const b = btn(`${S2 ? S2[0] + " " : ""}${P(o[1])}  (${Math.round(chance(o[0]) * 100)}%)`, () => { const r = step(i); if (!r) return; if (r.end) endView(r); else stageView(r); }); b.dataset.hack = i; b.style.textAlign = "left"; box.append(b); });
      parts.push(box); frame(parts);
    }
    function endView(r) {
      const e = r.end, R = RANK[e.rank];
      const parts = [title(), el("p", null, (r.ok ? "✅ " : "💦 ") + P(r.text)), el("h3", null, `${L(R[0], R[1])}  (${L("점수", "Score")} ${e.score})`)];
      parts.push(el("p", null, e.rank === 1 ? L("시상대 위에서 팀원들과 서로 머리를 헝클었다. 피자 상자에 사인을 받았다.", "On stage you all mess up each other's hair. Someone signs the pizza box.") : e.rank <= 3 ? L("이름이 불렸다! 셋이 동시에 일어나다 의자를 넘어뜨렸다.", "Your team is called! All three stand at once and knock over a chair.") : L("상은 못 받았지만 다들 \"다음엔 진짜 된다\"고 했다. 오는 길에 국밥을 먹었다.", "No award, but everyone says \"next time for real.\" Gukbap on the way home.")));
      if (R[2]) parts.push(el("p", "sub", L(`상금 ${R[2].toLocaleString()}원`, `Prize ₩${R[2].toLocaleString()}`)));
      if (e.rival != null) parts.push(el("p", null, e.rival ? L("😼 한결 팀은 최우수상. 한결: \"대상은 다음에 내가 가져간다.\"", "😼 Hangyeol's team takes the excellence award. \"The grand prize is mine next time.\"") : L("😼 한결 팀이 대상을 받았다. 한결이 시상대에서 너를 보고 씩 웃었다.", "😼 Hangyeol's team wins the grand prize. From the stage, they grin at you.")));
      parts.push(el("p", "sub", L(`팀원 우정 +${e.rank === 1 ? 6 : 4}, 밤을 새서 지쳤다.`, `+${e.rank === 1 ? 6 : 4} friendship each. Exhausted from the all-nighter.`)));
      const res = parts[2]; res.id = "hack-result"; frame(parts);
    }
    function open() {
      if (S.cur && STAGES[S.cur.i]) return stageView();
      const parts = [title()];
      if (lv() < 3) { parts.push(el("p", null, L("레벨 3부터 나갈 수 있어요.", "Unlocks at level 3."))); return frame(parts); }
      if (S.week === week()) { parts.push(el("p", null, S.last ? L(`이번 주 해커톤 끝! 결과: ${RANK[S.last.rank][0]}. 다음 주 토요일에 또 열려요.`, `This week's hackathon is done: ${RANK[S.last.rank][1]}. Next Saturday again.`) : L("이번 주는 이미 나갔어요.", "Already entered this week."))); return frame(parts); }
      if (!isReg()) { parts.push(el("p", null, L("토요일 아침 9시~낮 1시(게임 시각)에 전산학부(N1)에서 접수해요. 24시간 동안 셋이 하나를 만들어요.", "Sign up Saturdays 9 a.m. to 1 p.m. (game time) at N1. Three people, one product, 24 hours."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("전산학부(N1)로 가요.", "Head to N1."))); const r = el("div", "row"); r.append(btn(L("🧭 길 안내", "🧭 Guide me"), () => { dialog.close(); const q = hall(); if (q) K.gwanakUI?.guideToStop?.({ x: q.x, z: q.z, name: "전산학부 (N1)", en: "School of Computing (N1)" }); })); parts.push(r); return frame(parts); }
      const fs = friends(); if (fs.length < 2) { parts.push(el("p", null, L("팀을 짤 친구(우정 1단계 이상)가 둘은 있어야 해요.", "You need two friends at friendship level 1 or higher."))); return frame(parts); }
      parts.push(el("p", null, L("주제 하나와 팀원 둘을 골라요. 밤을 새요. 내일 아침 10시에 발표.", "Pick a theme and two teammates. You'll stay up all night. Demo at 10 a.m. tomorrow.")));
      let theme = themes()[0][0]; const tb = el("div"); tb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      const paintT = () => tb.querySelectorAll("button").forEach(x => x.style.outline = x.dataset.theme === theme ? "2px solid #f2cc8f" : "");
      for (const t of themes()) { const b = btn(`${t[1]} ${P(t[2])}`, () => { theme = t[0]; paintT(); }); b.dataset.theme = t[0]; tb.append(b); } paintT();
      const ids = [], box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;margin-top:6px";
      for (const id of fs.slice(0, 10)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { const k = ids.indexOf(id); if (k >= 0) ids.splice(k, 1); else if (ids.length < 2) ids.push(id); box.querySelectorAll("button").forEach(x => x.style.outline = ids.includes(x.dataset.mate) ? "2px solid #f2cc8f" : ""); }); b.dataset.mate = id; box.append(b); }
      const go = btn(L("🚀 접수하고 시작!", "🚀 Sign up and start!"), () => { if (!start(ids, theme)) return K.toast?.(L("팀원 둘을 골라요.", "Pick two teammates.")); stageView(); });
      go.id = "hack-go"; go.style.marginTop = "8px";
      if (K.specials?.state?.met?.hacker) parts.push(el("p", "sub", L(`${nm("hacker")}: "진짜 상품은 공짜 피자야. 상은 덤이고."`, `${nm("hacker")}: "The real prize is free pizza. The award is a bonus."`)));
      parts.push(tb, box, go); frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== "N1" || (!S.cur && (!isReg() || S.week === week() || lv() < 3))) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#hack-card")?.remove();
      const box = el("div", "fact"); box.id = "hack-card";
      const b = btn(S.cur ? L("💻 해커톤 이어 하기", "💻 Back to the hackathon") : L("💻 주말 해커톤 접수", "💻 Sign up for the hackathon"), () => { K.closeCard?.(); open(); }); b.id = "hack-open"; b.style.color = ""; box.append(b); row.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => S.cur && STAGES[S.cur.i] ? { ic: "💻", color: "#4f8cff", t: L("해커톤 진행 중", "Hackathon in progress"), m: L(`${S.cur.i + 1}/${STAGES.length} ${P(STAGES[S.cur.i].n)}`, `${S.cur.i + 1}/${STAGES.length} ${P(STAGES[S.cur.i].n)}`), go: () => open() } : (isReg() && !ANY && S.week !== week() && lv() >= 3) ? { ic: "💻", color: "#4f8cff", t: L("주말 해커톤 접수", "Weekend hackathon sign-up"), m: L("전산학부(N1) 토요일 9~13시", "N1, Saturday 9 to 13"), go: () => open() } : null);
    K.hackathon = { open, start, step, STAGES, THEMES, get state() { return S; } };
  });
})();
