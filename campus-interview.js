/* campus-interview.js: 📰 학생 신문 인터뷰. 지어낸 교내 신문 "캠퍼스 위클리"의 기자 나윤이 내 이정표를 보고 인터뷰를 청한다.
   - 이정표 다섯(한 번씩): 평판 2단계, 시내 이야기 셋 끝냄, 단짝 이상 친구 셋, 버스와 지하철 마흔 번, 칭호 열다섯.
   - 문자를 받고 닷새 안, 12~18시에 장영신 학생회관 카드에서 인터뷰. 물음 셋: 소감(겸손, 자랑, 너스레), 누구 덕분인지(친한 친구 셋, 나 자신, 기사님들), 다음 목표.
   - 다음 날 아침 기사가 실린다. 고른 말투로 제목이 바뀌고, 고마움을 전한 친구는 우정 +2(why "interview")와 답 문자.
   - 📰 학보 앱에서 지난 기사를 다시 읽는다.
   이벤트 interview {k, tone, credit, goal}, article {k, tone, n}
   API: KRPG.interview = {open(), ask(k), answer(step, v), publish(), MILES, articles(), state}  저장 "kaist.interview.v1"  끄기 ?interview=0, 시험 ?interviewany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]interview=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.interview.v1", ANY = /[?&]interviewany=1\b/.test(location.search), HALL = "장영신 학생회관";
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  let rides = 0;
  // id, 판정, 기자 물음, 제목 [겸손, 자랑, 너스레]
  const MILES = [
    ["rep", () => (K.reputation?.tier?.() || 0) >= 2, ["요즘 캠퍼스에서 이름이 자주 들려요. 실감하세요?", "Your name keeps coming up around campus. Does it feel real?"],
      [["\"아직 배우는 중\", 조용히 이름 알린 새내기", "\"Still learning\": the quiet freshman everyone knows"], ["\"제가 좀 바빴죠\", 캠퍼스 마당발 등장", "\"I've been busy\": campus's new social star"], ["\"거위가 소문낸 거예요\", 인기의 비결을 묻자", "\"The geese spread rumors\": on the secret to popularity"]]],
    ["stories", () => (K.storyMap?.done?.() || 0) >= 3, ["대전 시내 이웃들 일을 셋이나 도왔다고요?", "You've helped three neighbors downtown?"],
      [["\"제가 더 많이 받았어요\", 시내 이웃을 도운 학생", "\"I got more than I gave\": the student helping downtown"], ["\"대전은 제 손 안에\", 시내 해결사 학생", "\"Daejeon's in my hands\": the downtown fixer"], ["\"버스 잘못 타서 시작됐어요\", 우연한 시내 이야기", "\"It started on the wrong bus\": accidental downtown stories"]]],
    ["friends", () => { const B = K.bonds, ids = (K.specials?.list?.() || []).map(x => x.id); return !!B && ids.filter(id => B.level(id) >= 2).length >= 3; }, ["친한 친구가 많아 보여요. 비결이 있나요?", "You seem to have a lot of close friends. Any secret?"],
      [["\"먼저 연락해 준 친구들 덕분\", 우정 이야기", "\"Thanks to friends who reached out first\": a story of friendship"], ["\"인맥도 실력\", 캠퍼스 인싸의 조언", "\"Connections are a skill\": advice from a campus insider"], ["\"밥 먹자는 말을 진짜로 해요\", 우정의 기술", "\"I actually follow through on 'let's eat'\": the art of friendship"]]],
    ["transit", () => rides >= 40, ["대전 버스와 지하철을 마흔 번 넘게 탔다고 들었어요.", "I hear you've ridden Daejeon buses and the subway over forty times."],
      [["\"창밖 보는 게 좋아서\", 버스 타는 학생", "\"I just like the view\": the student who rides the bus"], ["\"노선도는 제 머릿속에\", 걸어 다니는 노선도", "\"The route map lives in my head\": a walking transit guide"], ["\"내릴 곳 지나친 게 절반\", 대중교통 탐험기", "\"Half of those I missed my stop\": tales of transit"]]],
    ["titles", () => (K.titles?.list?.() || []).filter(t => t.got).length >= 15, ["칭호를 열다섯 개나 모았다고요. 제일 아끼는 건?", "Fifteen titles collected. Which is your favorite?"],
      [["\"하나하나 다 추억\", 칭호 수집가", "\"Each one is a memory\": the title collector"], ["\"다음은 서른 개\", 멈추지 않는 수집가", "\"Thirty is next\": the unstoppable collector"], ["\"절반은 실수로 받았어요\", 칭호 뒷이야기", "\"Half of them were accidents\": behind the titles"]]]
  ];
  const TONES = [["humble", ["겸손하게 답한다", "Answer modestly"]], ["proud", ["자신 있게 자랑한다", "Brag with confidence"]], ["funny", ["너스레를 떤다", "Make a joke of it"]]];
  const GOALS = [["grad", ["무사히 졸업하기", "Graduate in one piece"]], ["city", ["대전 열두 동네 다 알기", "Know all twelve Daejeon neighborhoods"]], ["people", ["지금 친구들이랑 오래 가기", "Keep these friends for a long time"]]];
  let S = { done: {}, pend: null, cur: null, arts: [], rides: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, done: o.done || {}, arts: o.arts || [] }; } catch (e) {}
  rides = S.rides || 0;
  const save = () => { try { S.rides = rides; localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const mile = k => MILES.find(m => m[0] === k);
    const open_ = () => ANY || (h() >= 12 && h() < 18);
    const live = () => !!S.pend && d() <= S.pend.day + 5;
    K.on("busRide", e => { if (e?.mode === "taxi") return; rides++; save(); });
    function ask(k) {
      const m = mile(k); if (!m || S.done[k] != null || S.pend) return null;
      S.pend = { k, day: d() }; S.cur = null; save();
      K.toast?.(L("📰 캠퍼스 위클리 나윤 기자: \"안녕하세요! 짧은 인터뷰 가능할까요? 닷새 안에 낮 12~18시, 장영신 학생회관으로 와 주세요.\"", "📰 Reporter Nayun, Campus Weekly: \"Hi! Could I get a quick interview? Any afternoon (12:00-18:00) in the next five days, at the Student Center.\""), true);
      K.refreshGoals?.(); return S.pend;
    }
    const pals = () => { const B = K.bonds; if (!B) return []; return (K.specials?.list?.() || []).filter(x => x.met && B.level(x.id) >= 1 && !K.abroad?.away?.(x.id)).map(x => x.id).sort((a, b) => B.score(b) - B.score(a)).slice(0, 3); };
    function answer(step, v) {
      if (!live() || !open_()) return null;
      const c = S.cur || (S.cur = { k: S.pend.k, step: 0 });
      if (c.step !== step) return null;
      if (step === 0) { if (!TONES.some(t => t[0] === v)) return null; c.tone = v; }
      else if (step === 1) { if (v !== "me" && v !== "drivers" && !pals().includes(v)) return null; c.credit = v; }
      else if (step === 2) { if (!GOALS.some(g => g[0] === v)) return null; c.goal = v; }
      c.step++; save();
      if (c.step < 3) return { next: c.step };
      S.done[c.k] = d(); S.pend = null; S.cur = null;
      S.arts.push({ k: c.k, tone: c.tone, credit: c.credit, goal: c.goal, day: d() + 1, out: false }); save();
      K.life?.add?.("social", 6);
      K.rpg?.addXP?.(30, L("학보 인터뷰", "Newspaper interview"));
      K.emit("interview", { k: c.k, tone: c.tone, credit: c.credit, goal: c.goal });
      K.refreshGoals?.();
      return { end: c };
    }
    const head = a => P(mile(a.k)[3][TONES.findIndex(t => t[0] === a.tone)]);
    function body(a) {
      const who = a.credit === "me" ? L("\"솔직히 제가 열심히 했어요.\"", "\"Honestly, I worked hard.\"") : a.credit === "drivers" ? L("\"대전 버스 기사님들께 감사드려요. 매번 기다려 주셨거든요.\"", "\"Thanks to Daejeon's bus drivers. They always waited for me.\"") : L(`"${jo(nm(a.credit), "이", "")} 없었으면 못 했어요."`, `"Couldn't have done it without ${nm(a.credit)}."`);
      const goal = P(GOALS.find(g => g[0] === a.goal)[1]);
      return [P(mile(a.k)[2]), who, L(`다음 목표를 묻자 "${goal}"라고 답했다.`, `Asked about what's next: "${goal}."`)];
    }
    function publish() {
      const due = S.arts.filter(a => !a.out && d() >= a.day && (ANY || h() >= 8)); if (!due.length) return 0;
      for (const a of due) {
        a.out = true;
        K.toast?.(L(`📰 캠퍼스 위클리에 기사가 실렸다: ${head(a)}`, `📰 You're in Campus Weekly: ${head(a)}`), true);
        if (a.credit && a.credit !== "me" && a.credit !== "drivers") {
          K.bonds?.add?.(a.credit, 2, "interview");
          setTimeout(() => K.toast?.(L(`💬 ${nm(a.credit)}: "기사 봤어. 내 이름 왜 넣었어… 고맙게."`, `💬 ${nm(a.credit)}: "Saw the article. Why'd you put my name in… thanks."`), true), 1500);
        }
        K.emit("article", { k: a.k, tone: a.tone, n: S.arts.filter(x => x.out).length });
      }
      save(); return due.length;
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 6) return; tick = 0;
      publish();
      if (S.pend && !live()) { S.done[S.pend.k] = -1; S.pend = null; S.cur = null; save(); K.toast?.(L("📰 나윤 기자: \"바쁘셨나 봐요. 기사는 다음 기회에!\"", "📰 Reporter Nayun: \"Looks like you were busy. Next time!\""), true); K.refreshGoals?.(); }
      if (ANY || S.pend) return;
      for (const m of MILES) { if (S.done[m[0]] != null) continue; let ok = false; try { ok = m[1](); } catch (e) {} if (ok) { ask(m[0]); break; } }
    });
    (K.goalHooks = K.goalHooks || []).push(() => live() ? { ic: "📰", color: "#9fb4c8", t: L("학보 인터뷰", "Newspaper interview"), m: L(`장영신 학생회관 12~18시, ${S.pend.day + 5 - d()}일 남음`, `Student Center 12:00-18:00, ${S.pend.day + 5 - d()} days left`), later: !open_() } : null);

    let dialog = null;
    function frame(parts, title) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "interview"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, title || L("📰 캠퍼스 위클리", "📰 Campus Weekly")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opt = (parts, label, v, fn) => { const b = btn(label, fn); b.dataset.v = v; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; parts.push(b); };
    function open(msg, here) {
      const parts = []; if (msg) { const p = el("div"); p.id = "interview-say"; for (const m of [].concat(msg)) p.append(el("p", "say", m)); parts.push(p); }
      if (live() && open_() && (here || ANY)) {
        const c = S.cur || { k: S.pend.k, step: 0 }, m = mile(c.k);
        if (c.step === 0) {
          parts.push(el("p", "say", L("나윤: ", "Nayun: ") + P(m[2])));
          for (const t of TONES) opt(parts, P(t[1]), t[0], () => { answer(0, t[0]); open(null, true); });
        } else if (c.step === 1) {
          parts.push(el("p", "say", L("나윤: \"누구 덕분이라고 생각하세요?\"", "Nayun: \"Who would you thank?\"")));
          for (const id of pals()) opt(parts, nm(id), id, () => { answer(1, id); open(null, true); });
          opt(parts, L("나 자신", "Myself"), "me", () => { answer(1, "me"); open(null, true); });
          opt(parts, L("대전 버스 기사님들", "Daejeon's bus drivers"), "drivers", () => { answer(1, "drivers"); open(null, true); });
        } else {
          parts.push(el("p", "say", L("나윤: \"마지막으로, 다음 목표는요?\"", "Nayun: \"Last one: what's next for you?\"")));
          for (const g of GOALS) opt(parts, P(g[1]), g[0], () => { answer(2, g[0]); open(L("나윤이 녹음기를 끈다. \"내일 아침에 실려요. 감사합니다!\"", "Nayun stops the recorder. \"It runs tomorrow morning. Thank you!\""), true); });
        }
        return frame(parts);
      }
      if (live() && !msg) parts.push(el("p", null, L("인터뷰는 낮 12~18시, 장영신 학생회관 카드에서 해요.", "Interviews run 12:00-18:00, from the Student Center card.")));
      const outs = S.arts.filter(a => a.out);
      if (!outs.length && !msg) parts.push(el("p", null, L("아직 실린 기사가 없어요. 캠퍼스와 대전에서 이름을 알리면 기자가 찾아와요.", "No articles yet. Make a name for yourself and a reporter will come.")));
      for (const a of outs.slice().reverse()) { const box = el("div", "fact"); box.append(el("b", null, head(a))); for (const t of body(a)) box.append(el("p", null, t)); parts.push(box); }
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.n !== HALL || !live()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#interview-card")?.remove();
      const box = el("div", "fact"); box.id = "interview-card";
      const b = btn(L("📰 학보 인터뷰", "📰 Newspaper interview"), () => { K.closeCard?.(); open(null, true); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    K.interview = { open, ask, answer, publish, MILES, articles: () => S.arts.filter(a => a.out).map(a => ({ ...a, head: head(a) })), get state() { return S; } };
  });
})();
