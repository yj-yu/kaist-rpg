/* campus-election.js: 🗳️ 학생회 선거. 학기(게임 28일)마다 한 번, 레벨 4부터 출마할 수 있다.
   - 출마는 학기 1~12일째(목표판 줄). 공약 셋을 고르고(능력치마다 하나), 선거일(학기 21일째)까지 표를 모은다.
   - 표: 보행자와 말하기 +1(하루 10표까지), 특수 인물과 말하기 +3(우정 2단계 이상 +5, 사람마다 하루 한 번), 서로 다른 건물 카드 열기 +2(포스터, 하루 5곳까지),
     토론회(학기 17~19일째, 목표판 줄) 대답 셋 중 공약과 맞는 것이면 +15.
   - 선거일에 목표판 줄로 개표. 상대 후보 표는 45 + 학기 x10. 라이벌 한결을 만났으면 한결이 상대 후보.
   - 이기면 학생회장 칭호와 XP 300, 지면 XP 80과 다음 학기 기회.
   이벤트 electionRun {sem}, electionDebate {ok}, election {win, votes, foe}
   API: KRPG.election = {open(), run(pledges), debate(i), count(), state, PLEDGES}  저장 "kaist.election.v1"  끄기 ?election=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]election=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.election.v1";
  let S = { cur: null, runs: 0, wins: 0, lastSem: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? 0, sem = () => Math.floor(day() / 28), sd = () => day() % 28;
  const PLEDGES = [
    ["📚", ["시험 기간 열람실 24시간", "24-hour reading rooms in exam season"], "int"],
    ["🧮", ["족보 대신 공개 기출 문제집", "Public past-exam archives for everyone"], "int"],
    ["🏃", ["토요 학과 리그 종목 늘리기", "More events in the Saturday league"], "str"],
    ["🚲", ["타슈 정류소 캠퍼스 안에 더", "More Tashu docks on campus"], "str"],
    ["🎤", ["축제 공연 무대 두 배", "Double the festival stages"], "cha"],
    ["🤝", ["새내기 짝꿍 선배 제도", "A senior buddy for every freshman"], "cha"],
    ["🎨", ["회색 벽에 학생 벽화", "Student murals on gray walls"], "art"],
    ["🪿", ["거위 보호 구역 표지판", "Goose sanctuary signs"], "art"]
  ];
  const DEBATE = [["상대 후보: \"공약이 좋긴 한데, 돈은 어디서 나와요?\"", "Opponent: \"Nice pledges, but where does the money come from?\""],
    [[["학생회 예산표를 펴서 항목별로 설명한다", "Open the budget and explain line by line"], "int"], [["학생들 목소리를 직접 모은 설문을 보여 준다", "Show a survey of students' own voices"], "cha"], [["직접 발로 뛰어 아끼겠다고 한다", "Promise to save by doing the legwork yourself"], "str"]]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const rivalMet = () => (K.rival?.state?.w || 0) + (K.rival?.state?.l || 0) > 0;
    const foeName = () => rivalMet() ? L("윤한결", "Yun Hangyeol") : L("기호 2번 후보", "Candidate No. 2");
    const canRun = () => !S.cur && S.lastSem !== sem() && sd() < 12 && (K.rpg?.level?.() ?? 1) >= 4;
    const live = () => S.cur && S.cur.sem === sem();
    function run(pledges) {
      pledges = [...new Set(pledges || [])].filter(i => PLEDGES[i]).slice(0, 3);
      if (!canRun() || pledges.length !== 3) return false;
      S.cur = { sem: sem(), pledges, votes: 0, ped: {}, sp: {}, bld: {}, debated: false }; S.lastSem = sem(); S.runs++; save();
      K.rpg?.addXP?.(40, L("학생회 출마", "Ran for council")); K.emit("electionRun", { sem: sem() }); return true;
    }
    const addV = n => { S.cur.votes += n; save(); };
    K.on("pedTalk", () => { if (!live() || sd() >= 20) return; const d = day(), c = S.cur; c.ped[d] = (c.ped[d] || 0) + 1; if (c.ped[d] <= 10) addV(1); });
    K.on("specialTalk", e => { if (!live() || sd() >= 20 || !e?.id) return; const k = day() + ":" + e.id; if (S.cur.sp[k]) return; S.cur.sp[k] = 1; addV((K.bonds?.level?.(e.id) || 0) >= 2 ? 5 : 3); });
    K.on("visit", ({ B } = {}) => { const id = B?.b?.d; if (!live() || sd() >= 20 || !id) return; const c = S.cur, d = day(); if (c.bld[id]) return; const today = Object.values(c.bld).filter(x => x === d).length; if (today >= 5) return; c.bld[id] = d; addV(2); });
    const debateOn = () => live() && !S.cur.debated && sd() >= 16 && sd() <= 18;
    function debate(i) {
      if (!debateOn()) return null; const o = DEBATE[1][i]; if (!o) return null;
      const ok = S.cur.pledges.some(p => PLEDGES[p][2] === o[1]);
      S.cur.debated = true; if (ok) addV(15); else save();
      K.skills?.gain?.(o[1], 4); K.emit("electionDebate", { ok }); return { ok };
    }
    const countOn = () => live() && sd() >= 20;
    function count() {
      if (!countOn()) return null;
      const c = S.cur, foe = 45 + sem() * 10, win = c.votes > foe;
      S.cur = null; if (win) S.wins++; save();
      K.rpg?.addXP?.(win ? 300 : 80, win ? L("학생회장 당선", "Elected council president") : L("학생회 선거", "Council election"));
      K.emit("election", { win, votes: c.votes, foe }); return { win, votes: c.votes, foe };
    }
    // 학기가 넘어가도록 개표 안 하면 그냥 끝
    K.on("sleep", () => { if (S.cur && S.cur.sem !== sem()) { S.cur = null; save(); } });

    let dialog = null;
    const css = el("style");
    css.textContent = "#election .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#election .say{white-space:pre-line;background:#2a1a1f;border:1px solid #b5525f;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#election .opts{display:flex;flex-direction:column;gap:6px}#election .opts button{text-align:left}#election button{color:#eef2ff!important}#election .big{font-size:40px;text-align:center}#election .pick.on{outline:2px solid #f2cc8f}";
    document.head.append(css);
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "election"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [el("h2", null, L("🗳️ 학생회 선거", "🗳️ Student Council Election")), el("p", "sub", L(`출마 ${S.runs}번, 당선 ${S.wins}번`, `Ran ${S.runs} times, won ${S.wins}`))];
      if (live()) {
        const c = S.cur;
        parts.push(el("p", null, L("공약: ", "Pledges: ") + c.pledges.map(i => `${PLEDGES[i][0]} ${P(PLEDGES[i][1])}`).join(", ")));
        parts.push(el("p", null, L(`지금 모은 표 ${c.votes}. 상대 ${foeName()} 예상 ${45 + sem() * 10}표 안팎.`, `Votes so far: ${c.votes}. ${foeName()} expects about ${45 + sem() * 10}.`)));
        if (countOn()) { const r = count(); return frame([el("div", "big", r.win ? "🎉" : "🗳️"), el("h2", null, r.win ? L("당선!", "Elected!") : L("낙선", "Not this time")), el("p", null, L(`${r.votes} 대 ${r.foe}`, `${r.votes} to ${r.foe}`)), el("div", "say", r.win ? (rivalMet() ? L('😼 한결: "...축하해. 공약 지키는지 내가 지켜볼 거야."', '😼 Hangyeol: "...Congrats. I\'ll be watching those pledges."') : L("선거 운동을 도운 친구들이 학생회관 앞에서 환호한다.", "Friends who helped campaign cheer outside the student center.")) : L("포스터를 떼며 다음 학기를 생각한다. 표를 준 사람들 얼굴이 떠오른다.", "Taking down posters, you think about next term, and the faces of everyone who voted for you.")), el("p", "sub", L(`XP +${r.win ? 300 : 80}`, `+${r.win ? 300 : 80} XP`))]); }
        if (debateOn()) {
          parts.push(el("h3", null, L("🎙️ 후보 토론회", "🎙️ Candidates' debate")), el("div", "say", P(DEBATE[0])));
          const box = el("div", "opts");
          DEBATE[1].forEach((o, i) => { const b = btn(P(o[0]), () => { const r = debate(i); if (!r) return; frame([el("h2", null, L("🎙️ 토론회", "🎙️ Debate")), el("p", null, r.ok ? L("공약과 딱 맞는 대답이었다. 객석에서 박수가 나왔다. 표 +15", "Right in line with your pledges. Applause from the floor. +15 votes") : L("말은 좋았지만 공약과는 조금 엇나갔다.", "Well said, but a bit off from your pledges."))]); }); b.dataset.opt = i; box.append(b); });
          parts.push(box); return frame(parts);
        }
        parts.push(el("p", "sub", L(`표 모으기: 보행자와 말하기 +1(하루 10), 특수 인물 +3(친한 사이 +5), 새 건물 카드 +2(하루 5곳). 토론회 학기 17~19일, 개표 21일째.`, `Get votes: chat with passersby +1 (10/day), characters +3 (+5 if close), new building cards +2 (5/day). Debate days 17-19, count on day 21.`)));
        return frame(parts);
      }
      if (!canRun()) { parts.push(el("p", null, (K.rpg?.level?.() ?? 1) < 4 ? L("레벨 4부터 출마할 수 있어요.", "You can run from level 4.") : S.lastSem === sem() ? L("이번 학기 선거는 끝났어요.", "This term's election is over.") : L("출마 신청은 학기 첫 12일 동안만 받아요.", "Registration is open only the first 12 days of a term."))); return frame(parts); }
      parts.push(el("p", null, L("공약 셋을 골라 출마해요.", "Pick three pledges and run.")));
      const pick = [], box = el("div", "opts");
      PLEDGES.forEach((p, i) => { const b = btn(`${p[0]} ${P(p[1])}`, () => { const k = pick.indexOf(i); if (k >= 0) pick.splice(k, 1); else if (pick.length < 3) pick.push(i); box.querySelectorAll(".pick").forEach(x => x.classList.toggle("on", pick.includes(+x.dataset.pl))); }); b.className = "pick"; b.dataset.pl = i; box.append(b); });
      const r = el("div", "row"), go = btn(L("출마 등록", "Register"), () => { if (run(pick)) { K.toast?.("🗳️ " + L("출마 등록! 선거일까지 표를 모아요.", "Registered! Gather votes until election day."), true); open(); } else K.toast?.(L("공약 셋을 골라요.", "Pick three pledges.")); }); go.id = "el-go"; r.append(go);
      parts.push(box, r); frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (live()) return { ic: "🗳️", color: "#b5525f", t: L("학생회 선거", "Council election"), m: countOn() ? L("개표! 결과 보기", "Count the votes!") : debateOn() ? L("토론회 열림", "Debate is on") : L(`표 ${S.cur.votes}, 선거일 학기 21일째`, `${S.cur.votes} votes, election on day 21`), go: () => open() };
      return canRun() ? { ic: "🗳️", color: "#b5525f", t: L("학생회 선거 출마", "Run for student council"), m: L("학기 첫 12일 동안 등록", "Register in the first 12 days"), go: () => open() } : null;
    });
    K.election = { open, run, debate, count, PLEDGES, get state() { return S; } };
  });
})();
