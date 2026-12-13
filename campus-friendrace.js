/* campus-friendrace.js: ⚖️ 두 친구의 동아리 회장 선거. 우정 2단계 친구 둘이 같은 동아리 회장에 나란히 나간다(25일째 이후, 한 번).
   - 알린 날부터 사흘 동안 하루 한 번 고른다: 한쪽 선거 운동 돕기, 다른 쪽 돕기, 둘 사이에서 말 전해 주기(중재).
   - 나흘째 18~21시 장영신 학생회관 근처에서 투표. 도운 횟수와 투표가 표에 더해지고, 나머지는 동아리 사람들 표(날마다 정해짐).
   - 끝나고: 한쪽만 도왔으면 그 친구 +2, 다른 친구 -1(일주일 뒤 "그땐 서운했어" 문자와 함께 +1로 화해).
     중재를 두 번 넘게 했으면 둘 다 +1, "공정한 친구" 기록. 이긴 친구는 부회장 자리를 진 친구에게 내민다.
   이벤트 friendRace {step: "start"|"help"|"vote"|"mend", a, b, winner, helped, mediate}
   API: KRPG.friendRace = {open(), start(a, b), help(who), vote(who), state}  저장 "kaist.friendrace.v1"  끄기 ?friendrace=0, 시험 ?friendraceany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]friendrace=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.friendrace.v1", ANY = /[?&]friendraceany=1\b/.test(location.search);
  const PLEDGE = [["동아리방 냉장고 채우기", "Keep the club fridge stocked"], ["시험 기간 모임 쉬기", "No meetings during exams"], ["가을 MT를 대청호로", "Fall retreat at Daecheong Lake"], ["새내기 짝꿍 제도", "A buddy for every freshman"], ["회비 반으로", "Halve the dues"], ["학기마다 공연 한 번", "One show every semester"]];
  let S = { step: "none", a: null, b: null, day: -1, picks: [], lastPick: -1, voted: null, winner: null, mendDay: -1, done: 0, seen: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:3px"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const cands = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id);
    const pledge = id => PLEDGE[mix(id + ":pledge") % PLEDGE.length];
    const hall = () => (K.buildings || []).find(x => x.b?.n === "장영신 학생회관")?.c || null;
    const nearHall = () => { if (ANY) return true; const c = hall(), p = K.player?.pos; return !!(c && p && Math.hypot(c[0] - p.x, c[1] - p.z) < 70); };
    const voteDay = () => S.day + 3;
    const voteNow = () => S.step === "run" && (ANY ? S.picks.length >= 3 || d() >= voteDay() : d() === voteDay() && h() >= 18 && h() < 21);
    function start(a, b) {
      if (S.step !== "none" || S.done) return null;
      const c = cands(); if (!a || !b) { const s = c.sort((x, y) => mix(x + ":race") - mix(y + ":race")); a = s[0]; b = s[1]; }
      if (!a || !b || a === b || !c.includes(a) || !c.includes(b)) return null;
      S.step = "run"; S.a = a; S.b = b; S.day = d(); S.picks = []; S.lastPick = -1; save();
      K.emit("friendRace", { step: "start", a, b });
      K.toast?.("⚖️ " + L(`단톡방: ${nm(a)}, ${nm(b)} 둘 다 동아리 회장에 나간대! 둘 다 너한테 "도와줄 거지?" 하고 개인 톡이 왔다.`, `Group chat: ${nm(a)} and ${nm(b)} are both running for club president! Each of them DMs you: "You'll help me, right?"`), true);
      K.refreshGoals?.();
      return { a, b, vote: voteDay() };
    }
    function help(who) {
      if (S.step !== "run" || (d() >= voteDay() && !ANY) || (S.lastPick === d() && !ANY) || S.picks.length >= 3) return null;
      if (!["a", "b", "mid"].includes(who)) return null;
      S.picks.push(who); S.lastPick = d(); save();
      K.clock?.advance?.(60);
      K.rpg?.addXP?.(15, L("친구 선거 운동", "Friend's campaign"));
      K.emit("friendRace", { step: "help", a: S.a, b: S.b, helped: who });
      return { who, n: S.picks.length };
    }
    function vote(who) {
      if (!voteNow() || !nearHall() || !["a", "b", "none"].includes(who)) return null;
      const ca = S.picks.filter(x => x === "a").length, cb = S.picks.filter(x => x === "b").length, mid = S.picks.filter(x => x === "mid").length;
      const base = mix(`${S.a}:${S.b}:${S.day}`) % 9 - 4;
      const score = base + ca * 3 - cb * 3 + (who === "a" ? 2 : who === "b" ? -2 : 0);
      const winner = score > 0 ? S.a : score < 0 ? S.b : (mix(S.a + S.b) % 2 ? S.a : S.b), loser = winner === S.a ? S.b : S.a;
      S.voted = who; S.winner = winner; S.step = "after"; S.voteDay = d();
      const one = ca && !cb ? S.a : cb && !ca ? S.b : null;
      if (mid >= 2 || !one) { K.bonds?.add?.(S.a, 1, "friendrace"); K.bonds?.add?.(S.b, 1, "friendrace"); S.done = 1; S.step = "done"; }
      else { K.bonds?.add?.(one, 2, "friendrace"); const other = one === S.a ? S.b : S.a; K.bonds?.add?.(other, -1, "friendrace"); S.mendDay = d() + 7; }
      save();
      K.clock?.advance?.(60);
      K.rpg?.addXP?.(50, L("두 친구의 선거", "Two friends' election"));
      K.emit("friendRace", { step: "vote", a: S.a, b: S.b, winner, helped: one ? (one === S.a ? "a" : "b") : "mid", mediate: mid });
      K.refreshGoals?.();
      return { winner, loser, one, mid };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 5) return; tick = 0;
      if (S.step === "none" && !S.done && d() >= 25 && h() >= 10 && h() < 22 && cands().length >= 2 && mix(d() + ":frace") % 5 === 0 && !document.querySelector("dialog[open]")) start();
      if (S.step === "run" && !ANY && (d() > voteDay() || (d() === voteDay() && h() >= 21))) {
        S.step = "done"; S.done = 1; save();
        K.toast?.("⚖️ " + L(`투표를 놓쳤다. ${nm(S.a)}, ${nm(S.b)} 둘 다 "어디 갔었어?" 하고 묻는다.`, `You missed the vote. Both ${nm(S.a)} and ${nm(S.b)} ask, "Where were you?"`), true);
      }
      if (S.step === "after" && d() >= S.mendDay) {
        const other = S.picks.includes("a") ? S.b : S.a;
        S.step = "done"; S.done = 1; save();
        K.bonds?.add?.(other, 1, "friendrace");
        K.emit("friendRace", { step: "mend", a: S.a, b: S.b, winner: S.winner });
        K.toast?.("💌 " + L(`${nm(other)}: "솔직히 그땐 좀 서운했어. 근데 너라서 그럴 수 있다고 생각해. 밥 먹자."`, `${nm(other)}: "Honestly, I was a bit hurt back then. But it's you, so I get it. Let's grab a meal."`), true);
      }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.step !== "run") return null;
      const voting = d() >= voteDay();
      return { ic: "⚖️", color: "#7a9e7e", t: L("두 친구의 회장 선거", "Two friends, one election"), m: voting ? L("오늘 18~21시 장영신 학생회관 투표", "Vote today 18:00-21:00, Chang Young-shin Student Center") : L(`오늘 할 일 고르기 (${S.picks.length}/3), 투표 D-${voteDay() - d()}`, `Pick today's move (${S.picks.length}/3), vote in ${voteDay() - d()} days`), go: () => open(), later: !voting && S.lastPick === d() };
    });

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "friendrace"; document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.replaceChildren(el("h2", null, L("⚖️ 두 친구의 회장 선거", "⚖️ Two friends, one election")), ...parts, row);
      if (!dialog.open) dialog.showModal();
    }
    const HELP = {
      a: () => L(`${nm(S.a)}의 포스터를 붙이며 같이 외쳤다: "${L(...pledge(S.a))}!"`, `You put up ${nm(S.a)}'s posters and chanted "${L(...pledge(S.a))}" together.`),
      b: () => L(`${nm(S.b)}의 공약 영상을 같이 찍었다: "${L(...pledge(S.b))}!"`, `You filmed ${nm(S.b)}'s pledge video: "${L(...pledge(S.b))}".`),
      mid: () => L(`둘 사이에서 말을 전했다. "${nm(S.a)}도 네 공약 괜찮대." 둘 다 조금 누그러졌다.`, `You passed messages between them: "${nm(S.a)} says your pledge is good too." Both soften a little.`)
    };
    function open(msg) {
      const parts = [];
      if (msg) { const m = el("p", "say", msg); m.id = "friendrace-say"; parts.push(m); }
      if (S.step === "none") parts.push(el("p", null, L("아직 조용하다. 친한 친구가 많아지면 별일이 다 생긴다.", "All quiet. With enough close friends, anything can happen.")));
      else if (S.step === "run") {
        parts.push(el("p", null, L(`${nm(S.a)}의 공약: ${L(...pledge(S.a))}. ${nm(S.b)}의 공약: ${L(...pledge(S.b))}.`, `${nm(S.a)}'s pledge: ${L(...pledge(S.a))}. ${nm(S.b)}'s pledge: ${L(...pledge(S.b))}.`)));
        if (voteNow()) {
          if (!nearHall()) parts.push(el("p", null, L("투표는 장영신 학생회관에서.", "Voting is at the Chang Young-shin Student Center.")));
          else {
            parts.push(el("p", null, L("투표함 앞. 누구 이름에 도장을 찍을까?", "At the ballot box. Whose name gets your stamp?")));
            [["a", nm(S.a)], ["b", nm(S.b)], ["none", L("기권", "Abstain")]].forEach(([k, t]) => { const b = btn("🗳️ " + t, () => { const r = vote(k); if (!r) return open(); open(L(`개표 결과 ${nm(r.winner)} 당선! `, `Result: ${nm(r.winner)} wins! `) + L(`${nm(r.winner)}의 첫마디: "부회장 해 줄래?" 그 말이 ${nm(r.loser)} 쪽을 향했다.`, `${nm(r.winner)}'s first words: "Will you be my vice president?", turning to ${nm(r.loser)}.`) + (r.one ? "" : " " + L("둘 다 너한테 고맙다고 했다.", "Both of them thanked you."))); }); b.dataset.vote = k; parts.push(b); });
          }
        } else if (S.lastPick === d() && !ANY) parts.push(el("p", null, L("오늘은 할 만큼 했다. 내일 또.", "Enough for today. More tomorrow.")));
        else if (S.picks.length < 3) {
          parts.push(el("p", null, L("오늘은 뭘 할까?", "What will you do today?")));
          [["a", L(`📣 돕기: ${nm(S.a)}`, `📣 Help ${nm(S.a)}`)], ["b", L(`📣 돕기: ${nm(S.b)}`, `📣 Help ${nm(S.b)}`)], ["mid", L("🕊️ 둘 사이 말 전하기", "🕊️ Carry messages between them")]].forEach(([k, t]) => { const b = btn(t, () => { const r = help(k); open(r ? HELP[k]() : null); }); b.dataset.help = k; parts.push(b); });
        }
        parts.push(el("p", "sub", L(`고른 것 ${S.picks.length}/3, 투표 D-${Math.max(0, voteDay() - d())}`, `${S.picks.length}/3 picks, vote in ${Math.max(0, voteDay() - d())} days`)));
      } else parts.push(el("p", null, S.winner ? L(`새 동아리 회장: ${nm(S.winner)}. 둘은 요즘 회장, 부회장으로 붙어 다닌다.`, `New club president: ${nm(S.winner)}. These days the president and vice president are inseparable.`) : L("선거는 지나갔다.", "The election is over.")));
      frame(parts);
    }
    K.friendRace = { open, start, help, vote, get state() { return S; } };
  });
})();
