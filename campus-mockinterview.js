/* campus-mockinterview.js: 💼 친구 모의 면접. 열이틀쯤마다(10~20시) 친한 친구(2단계 이상)가 "다음 주에 면접인데 연습 좀 도와줄래?" 하고 문자.
   - 이틀 안에 친구가 자주 있는 건물(haunts 첫 자리) 앞에서 연다.
   - 질문 여섯 가운데 셋을 골라 묻는다(도움 되는 질문: 자기소개, 실패한 경험, 지원 동기, 같이 일한 경험 / 덜 도움 되는 질문: 연봉, 취미).
   - 친구 대답마다 고칠 점 하나(너무 길다, 예가 없다, 목소리가 작다)가 있다. 맞는 조언을 고르면 자신감 +1.
   - 자신감(0~6)에 따라 사흘 뒤 결과 문자: 붙으면 우정 +6과 답례(가방 선물), 떨어지면 +3과 "다음엔 붙을게".
   이벤트 mockInterview {id, conf}, interviewResult {id, pass}
   API: KRPG.mockInterview = {ask(id), open(), choose(qs), advise(i), cur, state}  저장 "kaist.mockinterview.v1"  끄기 ?mockinterview=0, 시험 ?mockany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]mockinterview=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.mockinterview.v1", ANY = /[?&]mockany=1\b/.test(location.search), NEAR = 30, EVERY = 12;
  // 질문: [글, 도움 되는가]
  const QS = {
    intro: [["1분 자기소개 해 봐", "Give me a one-minute self-intro"], 1],
    fail: [["실패했던 경험이랑 거기서 배운 거", "A time you failed and what you learned"], 1],
    why: [["왜 이 회사에 지원했어?", "Why did you apply here?"], 1],
    team: [["팀으로 일하다 부딪힌 적 있어?", "Ever clash with a teammate?"], 1],
    pay: [["연봉은 얼마 원해?", "What salary do you want?"], 0],
    hobby: [["취미가 뭐야?", "What are your hobbies?"], 0]
  };
  const QK = Object.keys(QS);
  // 고칠 점과 조언
  const FLAWS = {
    long: [["대답이 3분째 이어진다. 듣다가 처음 질문이 뭐였는지 잊었다.", "The answer is going on three minutes. You've forgotten the question."], 0],
    vague: [["\"저는 성실하고 열정적입니다\"만 세 번 나온다.", "\"I'm hardworking and passionate\" comes up three times."], 1],
    quiet: [["내용은 좋은데 목소리가 점점 작아지다가 끝이 안 들린다.", "Good content, but the voice fades until the end is inaudible."], 2]
  };
  const FK = Object.keys(FLAWS);
  const ADVICE = [["결론부터 짧게 말하고 이유를 붙여 봐", "Lead with the point, keep it short, then add why"], ["예를 하나 들어 봐. 진짜 있었던 일로", "Give one real example from your life"], ["끝 문장까지 또박또박, 숨 한 번 쉬고", "Take a breath and land the last sentence clearly"]];
  const THANKS = ["side_dishes", "fourcut", "movie_ticket"];
  let S = { last: -99, cur: null, n: 0, pass: 0, pending: [] };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, pending: o.pending || [] }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 14;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const close2 = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id);
    const bcode = id => K.specials?.info?.(id)?.haunts?.[0]?.b || "E3";
    const bld = code => (K.buildings || []).find(B => B.b?.d === code);
    const bname = code => { const B = bld(code); return B ? (window.I18N?.lang === "en" && B.b.en) || B.b.n || code : code; };
    const near = id => { if (ANY) return true; const B = bld(bcode(id)), p = K.player?.pos; if (!B || !p) return false; return K.distToBuilding ? K.distToBuilding(B, p.x, p.z) < NEAR : Math.hypot(B.c[0] - p.x, B.c[1] - p.z) < NEAR + 20; };
    let R = null;
    function ask(force) {
      if (S.cur) return null;
      const fs = close2(); if (!fs.length) return null;
      const id = force && fs.includes(force) ? force : fs[mix("mock" + d()) % fs.length];
      S.cur = { id, until: d() + 2, b: bcode(id) }; S.last = d(); save();
      K.toast?.(`💼 ${emo(id)} ` + L(`${nm(id)}: "다음 주에 면접인데 연습 좀 도와줄래? 나 ${bname(S.cur.b)} 쪽에 있어."`, `${nm(id)}: "I've got an interview next week. Help me practice? I'm around ${bname(S.cur.b)}."`), true);
      return S.cur;
    }
    function choose(qs) {
      const c = S.cur; if (!c || R || !near(c.id)) return null;
      qs = [...new Set(qs || [])].filter(q => QS[q]).slice(0, 3); if (qs.length !== 3) return null;
      R = { id: c.id, qs, i: 0, conf: qs.filter(q => QS[q][1]).length, flaws: qs.map((q, i) => FK[mix(d() + ":fl:" + c.id + i) % FK.length]) };
      return R;
    }
    function advise(a) {
      if (!R || !ADVICE[a]) return null;
      const right = FLAWS[R.flaws[R.i]][1] === a;
      if (right) R.conf++;
      R.i++;
      if (R.i < R.qs.length) return { right };
      const r = R; R = null;
      S.cur = null; S.n++; S.pending.push({ id: r.id, conf: r.conf, at: d() + 3 }); save();
      K.clock?.advance?.(50);
      K.bonds?.add?.(r.id, 2, "mockInterview");
      K.rpg?.addXP?.(30 + r.conf * 5, L("모의 면접", "Mock interview"));
      K.life?.add?.("social", 10);
      K.emit("mockInterview", { id: r.id, conf: r.conf });
      return { right, end: { id: r.id, conf: r.conf } };
    }
    function settle(p) {
      const pass = mix(p.id + ":pass:" + p.at) % 100 < 25 + p.conf * 12;
      if (pass) {
        S.pass++; K.bonds?.add?.(p.id, 6, "interviewResult");
        const it = THANKS[mix("thx" + p.id) % THANKS.length]; if (K.bag?.ITEMS?.[it]) K.bag.add(it, 1);
        K.toast?.(`🎉 ${emo(p.id)} ` + L(`${nm(p.id)}: "나 붙었어!!! 네가 연습시켜 준 질문 그대로 나왔어. 작은 거 하나 보냈어."`, `${nm(p.id)}: "I GOT IT!!! The exact question we practiced came up. Sent you a little something."`), true);
      } else {
        K.bonds?.add?.(p.id, 3, "interviewResult");
        K.toast?.(`💼 ${emo(p.id)} ` + L(`${nm(p.id)}: "이번엔 떨어졌어. 그래도 연습 덕에 안 떨었어. 다음엔 붙을게."`, `${nm(p.id)}: "Didn't make it this time. But thanks to practice I wasn't nervous. Next time."`), true);
      }
      K.emit("interviewResult", { id: p.id, pass });
      return pass;
    }
    let acc = 0;
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 4000) return; acc = now;
      if (S.pending.length) { const due = S.pending.filter(p => d() >= p.at); if (due.length) { S.pending = S.pending.filter(p => d() < p.at); save(); due.forEach(settle); } }
      if (S.cur && d() > S.cur.until) { const c = S.cur; S.cur = null; save(); K.toast?.(`💼 ${nm(c.id)}: ` + L("\"바빴지? 혼자 거울 보고 연습했어. 괜찮아!\"", "\"You were busy, huh? I practiced in the mirror. All good!\"")); }
      if (S.cur || K.finale?.active || d() - S.last < EVERY) return;
      const x = h(); if (x < 10 || x >= 20) return;
      if (!ANY && Math.random() > 0.05) return;
      ask();
    });
    (K.goalHooks = K.goalHooks || []).push(() => { const c = S.cur; if (!c) return null; const B = bld(c.b); return { ic: "💼", color: "#5b7db8", t: L(`${nm(c.id)} 모의 면접`, `Mock interview for ${nm(c.id)}`), m: L(`${bname(c.b)}, 이틀 안`, `${bname(c.b)}, within two days`), ...(B ? { x: B.c[0], z: B.c[1] } : { go: () => open() }) }; });
    let dialog = null, sel = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "mockinterview"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("💼 모의 면접", "💼 Mock interview"))];
      if (last) parts.push(last);
      const c = S.cur;
      if (R) {
        const q = R.qs[R.i], f = FLAWS[R.flaws[R.i]];
        parts.push(el("p", "sub", L(`질문 ${R.i + 1}/3: ${QS[q][0][0]}`, `Question ${R.i + 1}/3: ${QS[q][0][1]}`)));
        parts.push(el("p", null, `${emo(R.id)} ` + P(f[0])));
        parts.push(el("p", "sub", L("무슨 조언을 할까?", "What's your advice?")));
        ADVICE.forEach((a, i) => { const b = btn(P(a), () => { const r = advise(i); if (!r) return; if (!r.end) return open(el("p", "say", r.right ? L("친구가 고개를 끄덕이며 다시 말해 본다. 훨씬 낫다.", "Your friend nods and tries again. Much better.") : L("친구가 해 보는데 뭔가 어색하다.", "Your friend tries it, but it still feels off."))); const p = el("p", "say", L(`연습 끝. 자신감 ${"●".repeat(r.end.conf)}${"○".repeat(6 - r.end.conf)}. ${nm(r.end.id)}: "고마워, 결과 나오면 바로 말할게!"`, `Practice done. Confidence ${"●".repeat(r.end.conf)}${"○".repeat(6 - r.end.conf)}. ${nm(r.end.id)}: "Thanks, I'll tell you the result right away!"`)); p.id = "mock-done"; open(p); }); b.dataset.adv = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); });
      } else if (!c) parts.push(el("p", null, L(`지금은 면접 연습을 부탁한 친구가 없어요. 지금까지 ${S.n}번 도왔고 ${S.pass}명이 붙었어요.`, `No one needs interview practice right now. You've helped ${S.n} times and ${S.pass} got the job.`)));
      else if (!near(c.id)) parts.push(el("p", null, L(`${nm(c.id)}, ${bname(c.b)} 앞에서 기다리는 중.`, `${nm(c.id)} is waiting near ${bname(c.b)}.`)));
      else {
        parts.push(el("p", null, L(`${emo(c.id)} ${nm(c.id)}: "면접관인 척 질문 셋만 해 줘. 진짜처럼!"`, `${emo(c.id)} ${nm(c.id)}: "Pretend you're the interviewer. Just three questions. Make it real!"`)));
        parts.push(el("p", "sub", L(`물어볼 질문 셋 고르기 (${sel.length}/3)`, `Pick three questions (${sel.length}/3)`)));
        for (const q of QK) { const on = sel.includes(q); const b = btn(`${on ? "✅ " : ""}${P(QS[q][0])}`, () => { sel = on ? sel.filter(x => x !== q) : sel.length < 3 ? [...sel, q] : sel; open(); }); b.dataset.q = q; b.style.cssText += ";display:block;margin:3px 0;text-align:left"; parts.push(b); }
        const g = btn(L("🎤 면접 시작", "🎤 Start the interview"), () => { if (choose(sel)) { sel = []; open(); } }); g.dataset.go = "1"; g.style.marginTop = "6px"; parts.push(g);
      }
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      const c = S.cur; if (!c || B?.b?.d !== c.b) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#mock-card")?.remove();
      const box = el("div", "fact"); box.id = "mock-card";
      const b = btn(L(`💼 ${nm(c.id)} 면접 연습 도와주기`, `💼 Help ${nm(c.id)} practice`), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); row.before(box);
    });
    K.mockInterview = { ask, open, choose, advise, settle, get cur() { return S.cur; }, get state() { return S; }, get run() { return R; } };
  });
})();
