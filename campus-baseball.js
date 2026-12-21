/* campus-baseball.js: ⚾ 야구 직관. 경기가 있는 날 시내 대흥, 은행동 쪽(야구장 근처)에 내리면 야구장에 갈 수 있다.
   - 경기: 화~토 18~22시, 일 14~18시(게임 시각, 월요일은 쉼). 하루 한 경기. 표 9,000원(지갑, 게임 값).
   - 우정 1단계 이상 친구 한 명과 같이 갈 수 있다. 세 장면(초반, 중반, 9회 말)마다 응원 방법을 고르면 응원 점수가 쌓이고,
     응원 점수가 높을수록 홈팀이 이길 확률이 조금 오른다(50%+장면당 최대 8%). 이기든 지든 XP와 친구 우정.
   - 팀 이름과 선수는 지어낸 것(홈팀, 원정팀).
   이벤트 baseball {win, mate, cheer}
   API: KRPG.baseball = {open(), gameOn(), start(mate), cheer(i), state}  저장 "kaist.baseball.v1"  끄기 ?baseball=0  시험 ?baseballwin=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]baseball=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.baseball.v1", PLACE = "daeheung-eunhaeng-seonhwa", TICKET = 9000;
  let S = { day: -1, cur: null, games: 0, wins: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const SCENES = [
    [["1회 초. 원정팀 첫 타자가 초구를 담장 앞까지 날렸다. 관중석이 술렁인다.", "Top of the 1st. The visitors' leadoff hitter drives the first pitch to the warning track. The crowd stirs."],
      [[["응원가를 크게 따라 부른다", "Sing the fight song loudly"], "cha", 3], [["치킨을 사 와서 다들 기운 내게 한다", "Fetch chicken so everyone perks up"], "str", 2], [["투수의 구종을 기록지에 적는다", "Chart the pitcher's pitch types"], "int", 2]]],
    [["5회 말. 홈팀 주자가 2루에. 옆자리 관중이 막대 풍선을 건네준다.", "Bottom of the 5th. A home runner on second. The fan next to you hands you thundersticks."],
      [[["막대 풍선으로 박자를 맞춘다", "Keep the beat with the thundersticks"], "cha", 3], [["전광판 응원 문구를 따라 직접 쓴 플래카드를 든다", "Hold up a handmade sign"], "art", 3], [["파도타기를 시작해 본다", "Try to start a wave"], "str", 2]]],
    [["9회 말, 2사 만루. 한 점 차. 경기장 전체가 일어섰다.", "Bottom of the 9th, two outs, bases loaded, down by one. The whole stadium is on its feet."],
      [[["목이 쉬도록 이름을 부른다", "Shout the batter's name until you're hoarse"], "cha", 3], [["눈을 감고 두 손을 모은다", "Close your eyes and clasp your hands"], "art", 2], [["'이번엔 직구다'라고 친구에게 속삭인다", "Whisper 'fastball' to your friend"], "int", 3]]]
  ];
  const jong = w => { const c = (w || "").trim().slice(-1).charCodeAt(0) - 0xac00; return c >= 0 && c <= 11171 ? c % 28 : -1; };
  const wa = w => w + (jong(w) > 0 ? "과" : jong(w) === 0 ? "와" : "와(과)");
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const lv = k => K.skills?.statLv?.(k) || 0;
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    function gameOn() {
      const h = K.clock?.hour ?? 12, w = K.clock?.calendar?.weekday ?? (day() + 1) % 7; // 0=일, 1=월
      if (w === 1) return false;
      return w === 0 ? h >= 14 && h < 18 : h >= 18 && h < 22;
    }
    const near = () => { const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    function start(mate) {
      if (S.cur || S.day === day() || !gameOn()) return false;
      if (!K.wallet?.spend?.(TICKET, L("야구장 표", "Ballpark ticket"))) return false;
      if (mate && (K.bonds?.level?.(mate) || 0) < 1) mate = null;
      S.cur = { i: 0, cheer: 0, mate: mate || null }; S.day = day(); save(); return true;
    }
    function cheer(i) {
      const c = S.cur; if (!c) return null; const sc = SCENES[c.i], o = sc?.[1][i]; if (!o) return null;
      const pts = o[2] + Math.min(2, lv(o[1])); c.cheer += pts; c.i++; save();
      K.skills?.gain?.(o[1], 2);
      if (c.i < SCENES.length) return { pts };
      const force = /[?&]baseballwin=1\b/.test(location.search);
      const win = force || Math.random() < Math.min(0.85, 0.5 + c.cheer * 0.02);
      const mate = c.mate; S.cur = null; S.games++; if (win) S.wins++; save();
      K.rpg?.addXP?.(win ? 80 : 40, win ? L("야구 직관 승리", "Ballpark win") : L("야구 직관", "Ballpark visit"));
      if (mate) K.bonds?.add?.(mate, win ? 5 : 3, "baseball");
      K.emit("baseball", { win, mate, cheer: c.cheer });
      return { pts, end: { win, mate, cheer: c.cheer } };
    }

    let dialog = null;
    const css = el("style");
    css.textContent = "#baseball .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#baseball .say{white-space:pre-line;background:#0f2a1c;border:1px solid #2f6b45;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#baseball .opts{display:flex;flex-direction:column;gap:6px}#baseball .opts button{text-align:left}#baseball button{color:#eef2ff!important}#baseball .big{font-size:40px;text-align:center}#baseball .pick.on{outline:2px solid #f2cc8f}";
    document.head.append(css);
    function frame(parts, lock) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "baseball"; dialog.addEventListener("click", e => { if (e.target === dialog && !S.cur) dialog.close(); }); dialog.addEventListener("cancel", e => { if (S.cur) e.preventDefault(); }); document.body.append(dialog); }
      if (!lock) { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function scene(msg) {
      const c = S.cur; if (!c) return; const sc = SCENES[c.i];
      const parts = [el("h2", null, L(`⚾ 야구장 ${c.i + 1}/3`, `⚾ Ballpark ${c.i + 1}/3`)), el("p", "sub", L(`응원 점수 ${c.cheer}${c.mate ? `, ${emo(c.mate)} ${wa(nm(c.mate))} 함께` : ""}`, `Cheer ${c.cheer}${c.mate ? `, with ${nm(c.mate)}` : ""}`))];
      if (msg) parts.push(el("p", null, msg));
      parts.push(el("div", "say", P(sc[0])));
      const box = el("div", "opts");
      sc[1].forEach((o, i) => { const b = btn(P(o[0]), () => { const r = cheer(i); if (!r) return; if (!r.end) return scene(L(`응원 +${r.pts}!`, `Cheer +${r.pts}!`)); const e = r.end; frame([el("div", "big", e.win ? "🎉" : "🌧️"), el("h2", null, e.win ? L("끝내기 안타! 홈팀 승리!", "Walk-off hit! Home team wins!") : L("아쉬운 뜬공. 원정팀 승리.", "A lazy fly out. Visitors win.")), el("div", "say", e.mate ? `${emo(e.mate)} ${nm(e.mate)}: ` + (e.win ? L('"봤어? 봤지? 우리 응원 덕이야!"', '"Did you see that? That was our cheering!"') : L('"졌지만 치킨은 맛있었다. 다음 경기 또 오자."', '"We lost, but the chicken was good. Let\'s come again."')) : (e.win ? L("모르는 사람들과 하이파이브를 열 번 했다.", "You high-fived ten strangers.") : L("지하철역까지 걷는 길에 다들 내일 경기 이야기를 한다.", "On the walk to the station everyone talks about tomorrow's game."))), el("p", "sub", L(`XP +${e.win ? 80 : 40}${e.mate ? `, 우정 +${e.win ? 5 : 3}` : ""}`, `+${e.win ? 80 : 40} XP${e.mate ? `, +${e.win ? 5 : 3} friendship` : ""}`))]); }); b.dataset.opt = i; box.append(b); });
      parts.push(box); frame(parts, true);
    }
    function open() {
      if (S.cur) return scene();
      const parts = [el("h2", null, L("⚾ 대전 야구장", "⚾ Daejeon Ballpark"))];
      if (!gameOn()) { parts.push(el("p", null, L("지금은 경기가 없어요. 화~토 저녁 6시~10시, 일요일 오후 2시~6시(게임 시각)에 열려요.", "No game right now. Games run Tue to Sat 6 to 10 p.m., Sun 2 to 6 p.m. (game time)."))); return frame(parts); }
      if (S.day === day()) { parts.push(el("p", null, L("오늘 경기는 이미 봤어요. 내일 또 와요.", "You already caught today's game. Come back tomorrow."))); return frame(parts); }
      parts.push(el("p", null, L(`오늘 경기 표 ${TICKET.toLocaleString()}원. 응원 방법에 따라 분위기가 바뀌어요.`, `Today's ticket: ₩${TICKET.toLocaleString()}. How you cheer changes the mood.`)));
      const fs = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
      let mate = null;
      if (fs.length) { const box = el("div", "opts"); parts.push(el("p", "sub", L("같이 갈 친구(골라도, 안 골라도 돼요)", "Bring a friend (optional)"))); for (const id of fs.slice(0, 6)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { mate = mate === id ? null : id; box.querySelectorAll(".pick").forEach(x => x.classList.toggle("on", x.dataset.mate === mate)); }); b.className = "pick"; b.dataset.mate = id; box.append(b); } parts.push(box); }
      const r = el("div", "row"), go = btn(L("표 사고 입장", "Buy a ticket and go in"), () => { if (start(mate)) scene(); else open(); }); go.id = "bb-go"; r.append(go); parts.push(r);
      frame(parts);
    }
    K.on("busRide", e => { if (e?.to === PLACE && gameOn() && S.day !== day()) setTimeout(() => K.toast?.("⚾ " + L("야구장 조명이 보여요. 오늘 경기 중! 목표판에서 입장해요.", "Ballpark lights ahead. There's a game on! Enter from the goals panel."), true), 1500); });
    (K.goalHooks = K.goalHooks || []).push(() => (near() && gameOn() && S.day !== day()) || S.cur ? { ic: "⚾", color: "#5fa36a", t: L("야구 직관", "Catch a ball game"), m: L(`지금 경기 중, 표 ${TICKET.toLocaleString()}원`, `Game on now, ₩${TICKET.toLocaleString()}`), go: () => open() } : null);
    K.baseball = { open, gameOn, start, cheer, get state() { return S; } };
  });
})();
