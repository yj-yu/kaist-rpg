/* campus-twentyq.js: ❓ 문자로 스무고개. 평일 밤 21~24시, 친구(우정 1단계 이상)가 "심심한데 스무고개 할래?" 하고 문자를 보낸다(엿새마다).
   - 친구가 대전, 학교 생활에서 볼 수 있는 것 열아홉 가운데 하나를 떠올린다. 예, 아니오로 답하는 질문 열 가지를 골라 물어본다.
   - 언제든 정답을 찍을 수 있다(틀리면 질문 두 개 값). 스무 개를 다 쓰면 진다. 물건마다 답 묶음이 모두 달라서 질문만 잘 고르면 늘 맞힐 수 있다.
   - 질문 넷 이하로 맞히면 +3, 일곱 이하 +2, 그 밖 +1(why "twentyq"). 지면 0.
   이벤트 twentyQ {step: "ask"|"win"|"lose", id, used, thing}
   API: KRPG.twentyQ = {ask(id, thing), q(k), guess(thing), open(), THINGS, QS, state}  저장 "kaist.twentyq.v1"  끄기 ?twentyq=0, 시험 ?twentyqany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]twentyq=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.twentyq.v1", ANY = /[?&]twentyqany=1\b/.test(location.search), MAX = 20;
  const QS = [
    ["alive", ["살아 있어?", "Is it alive?"]], ["animal", ["동물이야?", "Is it an animal?"]], ["edible", ["먹을 수 있어?", "Can you eat it?"]],
    ["big", ["사람보다 커?", "Is it bigger than a person?"]], ["hand", ["한 손에 들 수 있어?", "Can you hold it in one hand?"]], ["elec", ["전기를 써?", "Does it use electricity?"]],
    ["water", ["물이랑 관련 있어?", "Does it have to do with water?"]], ["paid", ["돈 내고 사거나 타?", "Do you pay to buy or ride it?"]], ["campus", ["학교 안에서 흔히 봐?", "Common on campus?"]], ["ride", ["탈 수 있어?", "Can you ride it?"]]
  ];
  // [이름, 답 묶음(QS 순서)]
  const THINGS = {
    goose: [["오리연못 거위", "pond goose"], [1, 1, 0, 0, 0, 0, 1, 0, 1, 0]], cat: [["캠퍼스 고양이", "campus cat"], [1, 1, 0, 0, 0, 0, 0, 0, 1, 0]],
    otter: [["갑천 수달", "Gapcheon otter"], [1, 1, 0, 0, 0, 0, 1, 0, 0, 0]], ginkgo: [["은행나무", "ginkgo tree"], [1, 0, 0, 1, 0, 0, 0, 0, 1, 0]],
    bungeo: [["붕어빵", "fish-shaped bun"], [0, 0, 1, 0, 1, 0, 0, 1, 0, 0]], donkatsu: [["학식 돈가스", "cafeteria pork cutlet"], [0, 0, 1, 0, 0, 0, 0, 1, 1, 0]],
    citybus: [["시내버스", "city bus"], [0, 0, 0, 1, 0, 1, 0, 1, 0, 1]], olev: [["OLEV 셔틀", "OLEV shuttle"], [0, 0, 0, 1, 0, 1, 0, 0, 1, 1]],
    laptop: [["노트북", "laptop"], [0, 0, 0, 0, 1, 1, 0, 1, 1, 0]], umbrella: [["우산", "umbrella"], [0, 0, 0, 0, 1, 0, 1, 1, 1, 0]],
    tashu: [["타슈 자전거", "Tashu bike"], [0, 0, 0, 0, 0, 0, 0, 1, 0, 1]], hanbit: [["한빛탑", "Hanbit Tower"], [0, 0, 0, 1, 0, 1, 0, 0, 0, 0]],
    coffee: [["아이스 아메리카노", "iced americano"], [0, 0, 1, 0, 1, 0, 1, 1, 1, 0]], footbath: [["유성 족욕장", "Yuseong foot bath"], [0, 0, 0, 1, 0, 0, 1, 0, 0, 0]],
    textbook: [["전공책", "textbook"], [0, 0, 0, 0, 1, 0, 0, 1, 1, 0]], studentid: [["학생증", "student ID"], [0, 0, 0, 0, 1, 0, 0, 0, 1, 0]],
    lamp: [["가로등", "streetlight"], [0, 0, 0, 1, 0, 1, 0, 0, 1, 0]], icecream: [["아이스크림", "ice cream"], [0, 0, 1, 0, 1, 0, 0, 1, 1, 0]],
    bomunsan: [["보문산", "Bomunsan"], [0, 0, 0, 1, 0, 0, 0, 0, 0, 0]]
  };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  let S = { cur: null, next: 2, n: 0, won: 0, best: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, mins = () => Math.floor(K.clock?.minutes ?? 0) % 1440, wd = () => K.clock?.calendar?.weekday ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const night = () => mins() >= 1260;
    function ask(id, thing) {
      if (S.cur || !id) return null;
      const ks = Object.keys(THINGS); thing = THINGS[thing] ? thing : ks[mix("tq" + d() + id) % ks.length];
      S.cur = { id, thing, used: 0, log: [], wrong: [], day: d() }; save();
      K.toast?.(`❓ ${emo(id)} ${nm(id)}: ` + L("\"심심한데 스무고개 할래? 나 하나 떠올렸다. 대전이나 학교에서 볼 수 있는 거야.\"", "\"Bored. Twenty questions? I've got one. Something you'd see around Daejeon or campus.\""), true);
      K.emit("twentyQ", { step: "ask", id });
      K.refreshGoals?.(); return S.cur;
    }
    function finish(win) {
      const c = S.cur; S.cur = null; S.n++; S.next = d() + 6;
      const pts = !win ? 0 : c.used <= 4 ? 3 : c.used <= 7 ? 2 : 1;
      if (win) { S.won++; if (S.best == null || c.used < S.best) S.best = c.used; }
      save();
      if (pts) K.bonds?.add?.(c.id, pts, "twentyq");
      K.rpg?.addXP?.(win ? 15 + pts * 10 : 5, L("스무고개", "Twenty questions"));
      K.emit("twentyQ", { step: win ? "win" : "lose", id: c.id, used: c.used, thing: c.thing });
      K.refreshGoals?.(); return { win, pts, used: c.used, thing: c.thing };
    }
    function q(k) {
      const c = S.cur, i = QS.findIndex(x => x[0] === k); if (!c || i < 0 || c.log.some(x => x[0] === k)) return null;
      const yes = !!THINGS[c.thing][1][i]; c.used++; c.log.push([k, yes ? 1 : 0]); save();
      if (c.used >= MAX) return { yes, end: finish(false) };
      return { yes };
    }
    function guess(t) {
      const c = S.cur; if (!c || !THINGS[t] || c.wrong.includes(t)) return null;
      if (t === c.thing) return finish(true);
      c.used += 2; c.wrong.push(t); save();
      if (c.used >= MAX) return finish(false);
      return { wrong: true };
    }

    let dialog = null, last = null;
    const css = el("style");
    css.textContent = "#twentyq .chat{max-height:200px;overflow:auto;display:flex;flex-direction:column;gap:4px;margin:6px 0}#twentyq .me{align-self:flex-end;background:#2f5d8a;border-radius:10px 10px 2px 10px;padding:4px 9px;font-size:13px}#twentyq .fr{align-self:flex-start;background:#3a3f4b;border-radius:10px 10px 10px 2px;padding:4px 9px;font-size:13px}#twentyq .qs button,#twentyq .gs button{font-size:12px;padding:5px 8px}#twentyq .qs,#twentyq .gs{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}#twentyq .gs button.x{opacity:.35;text-decoration:line-through}";
    document.head.append(css);
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "twentyq"; document.body.append(dialog); }
      const c = S.cur, parts = [el("h2", null, L("❓ 스무고개", "❓ Twenty questions"))];
      if (!c) {
        if (last) { parts.push(el("p", "say", last.win ? L(`정답, ${P(THINGS[last.thing][0])}! 질문 ${last.used}개 만에 맞혔다.`, `Correct, the ${P(THINGS[last.thing][0])}! Got it in ${last.used}.`) : L(`졌다. 답은 ${jo(P(THINGS[last.thing][0]), "이었다", "였다")}.`, `Lost. It was the ${P(THINGS[last.thing][0])}.`))); last = null; }
        parts.push(el("p", null, S.n ? L(`지금까지 ${S.n}판 중 ${S.won}판 맞힘${S.best != null ? `, 가장 빨리 ${S.best}개` : ""}`, `Won ${S.won} of ${S.n}${S.best != null ? `, fastest in ${S.best}` : ""}`) : L("평일 밤에 친구가 스무고개를 걸어 와요.", "Friends challenge you on weeknights.")));
      } else {
        parts.push(el("p", null, L(`${jo(nm(c.id), "이", "가")} 떠올린 것 맞히기. 쓴 질문 ${c.used}/${MAX}`, `Guess what ${nm(c.id)} is thinking of. Questions used ${c.used}/${MAX}`)));
        const chat = el("div", "chat");
        c.log.forEach(([k, y]) => { const qq = QS.find(x => x[0] === k); chat.append(el("div", "me", P(qq[1])), el("div", "fr", y ? L("응", "Yes") : L("아니", "No"))); });
        c.wrong.forEach(t => chat.append(el("div", "me", L(`${P(THINGS[t][0])}?`, `The ${P(THINGS[t][0])}?`)), el("div", "fr", L("땡! (질문 두 개 값)", "Nope! (costs two)"))));
        if (c.log.length || c.wrong.length) parts.push(chat);
        parts.push(el("p", "sub", L("물어보기", "Ask")));
        const qs = el("div", "qs");
        QS.forEach(([k, t]) => { if (c.log.some(x => x[0] === k)) return; const b = btn(P(t), () => { const r = q(k); if (r?.end) last = r.end; open(); }); b.dataset.q = k; qs.append(b); });
        parts.push(qs);
        parts.push(el("p", "sub", L("정답 찍기", "Guess")));
        const gs = el("div", "gs");
        Object.keys(THINGS).forEach(t => { const b = btn(P(THINGS[t][0]), () => { const r = guess(t); if (r && r.win != null) last = r; open(); }); b.dataset.g = t; if (c.wrong.includes(t)) { b.className = "x"; b.disabled = true; } gs.append(b); });
        parts.push(gs);
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
      const ch = dialog.querySelector(".chat"); if (ch) ch.scrollTop = ch.scrollHeight;
    }
    const pickFriend = () => (K.specials?.list?.() || []).filter(s => K.specials.state?.met?.[s.id] && (K.bonds?.level?.(s.id) || 0) >= 1 && !K.abroad?.away?.(s.id)).sort((a, b) => mix("tf" + d() + a.id) - mix("tf" + d() + b.id))[0];
    let tick = 0;
    K.onFrame?.(dt => {
      tick += dt || 0; if (tick < 1) return; tick = 0; if (ANY) return;
      const c = S.cur;
      if (!c && d() >= S.next && wd() >= 1 && wd() <= 5 && night()) { const f = pickFriend(); if (f) ask(f.id); }
      // 그날 밤이 지나면(다음 날 아침 6시) 흐지부지
      if (c && (d() > c.day + 1 || (d() === c.day + 1 && mins() >= 360))) { S.cur = null; S.n++; S.next = d() + 6; save(); K.toast?.(`❓ ${nm(c.id)}: ` + L(`"자냐… 답은 ${jo(P(THINGS[c.thing][0]), "이었어", "였어")} ㅋㅋ"`, `"Asleep?… It was the ${P(THINGS[c.thing][0])}, lol"`)); K.refreshGoals?.(); }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null;
      return { ic: "❓", color: "#b48ee0", t: L("스무고개", "Twenty questions"), m: L(`${nm(c.id)}, 질문 ${c.used}/${MAX}`, `${nm(c.id)}, ${c.used}/${MAX} asked`), go: () => open() };
    });
    K.twentyQ = { ask, q, guess, open, THINGS, QS, get state() { return S; } };
  });
})();
