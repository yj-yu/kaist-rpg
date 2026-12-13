/* campus-langtest.js: 📝 어학 시험 보러 가기. 휴대폰 앱에서 영어 말하기 시험(지어낸 시험)을 신청한다(응시료 2만 원, 학기마다 한 번).
   - 시험은 신청하고 아흐레 넘은 일요일, 시내 고사장(둔산, 노은, 월평 가운데 하나) 입실 마감 9시 20분. 8시부터 그 동네에 내려 있어야 한다.
   - 늦으면 입실 불가(응시료 날아감). 학생증을 잃어버린 채면(campus-lostcard.js) 신분 확인이 안 돼 못 본다.
   - 점수(레벨 1~8)는 시험 전까지 한 공부로 정해진다: 강의 듣기, 스터디 모임, 다 읽은 책(최대 8번) + 전날 밤 잠(기운).
   - 닷새 뒤 성적 발표 문자. 레벨 6 넘으면 칭호.
   이벤트 langTest {step: "apply"|"enter"|"late"|"noid"|"result", level, hood}
   API: KRPG.langTest = {apply(), arrive(hood), result(), plan(), state}  저장 "kaist.langtest.v1"  끄기 ?langtest=0, 시험 ?langtestany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]langtest=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.langtest.v1", ANY = /[?&]langtestany=1\b/.test(location.search), FEE = 20000;
  const HOODS = ["dunsan-tanbang", "noeun", "wolpyeong-galma"];
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  let S = { cur: null, sem: -1, best: 0, n: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, mins = () => Math.floor(K.clock?.minutes ?? 0) % 1440, wd = () => K.clock?.calendar?.weekday ?? 0, sem = () => Math.floor(d() / 28);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const hhmm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
    const nearHood = id => { const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    function apply() {
      if (S.cur || (!ANY && S.sem === sem())) return null;
      if (K.wallet && !K.wallet.spend(FEE, L("어학 시험 응시료", "Language test fee"))) return { broke: true };
      let t = d() + 9; if (!ANY) { const w0 = wd(); while (((w0 + (t - d())) % 7) !== 0) t++; }
      S.cur = { day: ANY ? d() : t, hood: HOODS[mix("lt" + d()) % HOODS.length], study: 0, applied: d(), step: "wait" }; S.sem = sem(); save();
      K.emit("langTest", { step: "apply", hood: S.cur.hood });
      K.refreshGoals?.(); return S.cur;
    }
    // 공부: 강의, 스터디, 책 (시험 전까지, 최대 8)
    const study = () => { const c = S.cur; if (!c || c.step !== "wait" || d() > c.day) return; c.study = Math.min(8, c.study + 1); save(); };
    K.on("lecture", study); K.on("studyGroup", study); K.on("bookRead", study);
    const level = c => { const e = K.life?.need?.("energy") ?? 60; return Math.max(1, Math.min(8, 2 + Math.floor(c.study * 0.6) + (e >= 50 ? 1 : 0) + (mix("lv" + c.applied) % 2))); };
    function arrive(hood) {
      const c = S.cur; if (!c || c.step !== "wait" || hood !== c.hood) return null;
      if (!ANY && (d() !== c.day || mins() < 480)) return null;
      if (!ANY && mins() > 560) { c.step = "late"; S.cur = null; S.n++; save(); K.emit("langTest", { step: "late", hood }); K.toast?.(L("📝 고사장 문이 닫혔다. 입실 마감 9시 20분… 응시료가 날아갔다.", "📝 The test hall doors are shut. Entry closed at 9:20… there goes the fee.")); K.refreshGoals?.(); return { late: true }; }
      if (K.lostCard?.state?.step === "lost") { S.cur = null; S.n++; save(); K.emit("langTest", { step: "noid", hood }); K.toast?.(L("📝 감독관: \"신분증이 없으면 입실할 수 없어요.\" 학생증을 잃어버린 게 이렇게 돌아올 줄이야.", "📝 Proctor: \"No ID, no entry.\" Losing that student card came back to bite.")); K.refreshGoals?.(); return { noid: true }; }
      c.step = "done"; c.level = level(c); c.res = d() + 5; save();
      K.emit("langTest", { step: "enter", hood });
      K.toast?.(L(`📝 ${pname(hood)} 고사장 입실 완료. 헤드셋을 쓰고 "자기소개를 해 주세요"를 듣는다.`, `📝 Checked in at the ${pname(hood)} test hall. Headset on: "Please introduce yourself."`), true);
      K.rpg?.addXP?.(40, L("어학 시험", "Language test")); K.refreshGoals?.(); return { ok: true };
    }
    function result() {
      const c = S.cur; if (!c || c.step !== "done" || (!ANY && d() < c.res)) return null;
      S.cur = null; S.n++; S.best = Math.max(S.best, c.level); S.last = { level: c.level, day: d() }; save();
      K.emit("langTest", { step: "result", level: c.level });
      K.toast?.(L(`📝 어학 시험 결과: 레벨 ${c.level}${c.level >= 6 ? "! 공부한 보람이 있다." : ". 다음 학기에 다시 도전."}`, `📝 Test result: Level ${c.level}${c.level >= 6 ? "! The studying paid off." : ". Try again next term."}`), true);
      K.refreshGoals?.(); return { level: c.level };
    }
    K.on("busRide", e => { if (S.cur?.step === "wait" && e?.to === S.cur.hood) arrive(e.to); });
    let tick = 0;
    K.onFrame?.(dt => {
      tick += dt || 0; if (tick < 1) return; tick = 0; const c = S.cur; if (!c || ANY) return;
      if (c.step === "wait" && d() === c.day && mins() >= 480 && mins() <= 560 && nearHood(c.hood)) arrive(c.hood);
      if (c.step === "wait" && (d() > c.day || (d() === c.day && mins() > 560))) { S.cur = null; S.n++; save(); K.emit("langTest", { step: "late", hood: c.hood }); K.toast?.(L("📝 어학 시험을 놓쳤다. 응시료가 아깝다.", "📝 Missed the language test. Ouch, that fee.")); K.refreshGoals?.(); }
      if (c.step === "done" && d() >= c.res) result();
    });
    let dialog = null;
    function open(msg) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "langtest"; document.body.append(dialog); }
      const c = S.cur, parts = [el("h2", null, L("📝 어학 시험", "📝 Language test"))];
      if (msg) parts.push(el("p", "say", msg));
      if (!c) {
        parts.push(el("p", null, L("영어 말하기 시험. 응시료 20,000원, 학기마다 한 번. 시험은 신청하고 아흐레 넘은 일요일 아침이에요.", "English speaking test. Fee 20,000 won, once a term. The test is the first Sunday morning at least nine days after you apply.")));
        if (S.best) parts.push(el("p", null, L(`지금까지 가장 좋은 레벨: ${S.best}`, `Best level so far: ${S.best}`)));
        if (ANY || S.sem !== sem()) { const b = btn(L("신청하기 (20,000원)", "Apply (20,000 won)"), () => { const r = apply(); open(r?.broke ? L("지갑이 모자라요.", "Not enough money.") : r ? L("신청 완료! 수험표가 문자로 왔다.", "Applied! The admission ticket arrived by text.") : null); }); b.dataset.apply = "1"; parts.push(b); }
        else parts.push(el("p", null, L("이번 학기엔 이미 봤어요.", "Already taken this term.")));
      } else if (c.step === "wait") {
        parts.push(el("p", null, L(`시험: ${c.day - d() > 0 ? `${c.day - d()}일 뒤 일요일` : "오늘"}, ${pname(c.hood)} 고사장, 8:00부터 입실, 9:20 마감.`, `Test: ${c.day - d() > 0 ? `in ${c.day - d()} day(s), Sunday` : "today"}, ${pname(c.hood)} test hall, check-in 8:00-9:20.`)));
        parts.push(el("p", null, L(`지금까지 공부 ${c.study}/8 (강의, 스터디, 책). 전날 밤엔 푹 자기.`, `Study so far ${c.study}/8 (lectures, study groups, books). Sleep well the night before.`)));
        if (K.lostCard?.state?.step === "lost") parts.push(el("p", "say", L("⚠️ 학생증이 없어요. 신분증 없이는 입실할 수 없어요!", "⚠️ Your student ID is missing. No ID, no entry!")));
      } else parts.push(el("p", null, L(`시험 끝. ${Math.max(0, c.res - d())}일 뒤 결과 발표.`, `Done. Results in ${Math.max(0, c.res - d())} day(s).`)));
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c || c.step !== "wait") return null; const today = d() === c.day;
      return { urgent: today && mins() < 560, later: !today, ic: "📝", color: "#8aa4e0", t: L("어학 시험", "Language test"), m: today ? L(`${pname(c.hood)} 고사장, 9:20 입실 마감 (지금 ${hhmm(mins())})`, `${pname(c.hood)} test hall, entry closes 9:20 (now ${hhmm(mins())})`) : L(`${c.day - d()}일 뒤 일요일, ${pname(c.hood)}`, `Sunday in ${c.day - d()} day(s), ${pname(c.hood)}`), go: () => open() };
    });
    K.langTest = { apply, arrive, result, open, level: () => S.cur && level(S.cur), get state() { return S; } };
  });
})();
