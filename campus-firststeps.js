/* campus-firststeps.js: 첫걸음 안내. 관악 RPG의 tutorial(짧은 단계형 퀘스트 체인)을 줄여, 이번에 더한 퀘스트, NPC 기능을 차례로 맛보게 한다.
   - 다섯 걸음: 역할 고르기, 지나가는 사람과 이야기, 특수 인물 만나기, 오늘의 챌린지 열어 보기, 보물찾기 첫 쪽지.
   - 걸음은 순서 없이 실제 행동(이벤트)으로 체크한다. 걸음마다 20 XP, 다 하면 100 XP.
   - 내 생활 판의 "첫걸음". 다 끝내거나 "그만 보기"를 누르면 단추를 숨긴다.
   저장 localStorage "kaist.firststeps.v1" {done:{id:1}, finished, hidden}
   API: KRPG.firststeps = { open(), state }  끄기: ?firststeps=0 */
(function () {
  "use strict";
  if (/[?&]firststeps=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.firststeps.v1", XP = 20, END = 100;
  const STEPS = [
    { id: "role", ev: "roleChange", t: ["🎭 내 역할 고르기", "🎭 Pick your role"], how: ["내 생활 판의 '내 역할'에서 고르기", "Open 'My role' in the My life menu"], go: () => K.role?.open() },
    { id: "chat", ev: "pedTalk", t: ["💬 지나가는 사람과 이야기하기", "💬 Chat with a passerby"], how: ["보행자 옆에서 E", "Press E next to a pedestrian"] },
    { id: "special", ev: "specialTalk", t: ["⭐ 특수 인물 만나기", "⭐ Meet a special person"], how: ["미니맵의 ❔ 자리로 가서 E. 수첩에 힌트가 있어요", "Go to a ❔ on the minimap and press E. Hints are in the notebook"], go: () => K.specials?.book() },
    { id: "daily", ev: "firstStepsDaily", t: ["📅 오늘의 챌린지 보기", "📅 Check today's challenges"], how: ["내 생활 판의 '오늘의 챌린지'", "'Daily challenges' in the My life menu"], go: () => K.daily?.open() },
    { id: "hunt", ev: "firstStepsHunt", t: ["🗺️ 보물찾기 첫 쪽지 찾기", "🗺️ Find the first treasure note"], how: ["수수께끼가 가리키는 건물에서 E", "Press E at the building the riddle points to"], go: () => K.cluehunt?.open() }
  ];
  const rec = v => v !== null && typeof v === "object" && !Array.isArray(v);
  let S = { done: {}, finished: false, hidden: false };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (rec(s)) S = { ...S, ...s, done: rec(s.done) ? s.done : {} }; } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };

  K.onBuilt(function () {
    let dialog = null;
    function mark(id) {
      if (S.done[id] || S.finished) return;
      S.done[id] = 1; save();
      const st = STEPS.find(s => s.id === id);
      K.rpg.addXP(XP, L("첫걸음", "First steps"));
      const n = STEPS.filter(s => S.done[s.id]).length;
      if (n >= STEPS.length) {
        S.finished = true; save(); K.rpg.addXP(END, L("첫걸음 완료", "First steps complete"));
        K.toast?.("🎓 " + L("첫걸음을 다 마쳤어요! 이제 캠퍼스를 마음껏 다녀요.", "First steps done! The campus is all yours."), true);
        hideButton();
      } else K.toast?.("✅ " + P(st.t) + L(`  (첫걸음 ${n}/${STEPS.length})`, `  (first steps ${n}/${STEPS.length})`));
      render();
    }
    for (const s of STEPS) K.on(s.ev, () => mark(s.id));
    // 오늘의 챌린지 창, 보물찾기 첫 쪽지는 이벤트가 없어 여기서 감싼다
    setTimeout(() => {
      if (K.daily?.open) { const o = K.daily.open; K.daily.open = (...a) => { K.emit("firstStepsDaily"); return o(...a); }; }
    }, 0);
    K.on("visit", () => { if (K.cluehunt && (K.cluehunt.state.step > 0 || K.cluehunt.state.solved || K.cluehunt.state.done)) K.emit("firstStepsHunt"); });
    // 이미 한 것은 저장에서 바로 채운다(이벤트 없이 조용히)
    if (K.role?.id) S.done.role = S.done.role || 1;
    if (K.specials && Object.keys(K.specials.state.met || {}).length) S.done.special = S.done.special || 1;
    if (K.chatter && K.chatter.state.total) S.done.chat = S.done.chat || 1;
    if (K.cluehunt && (K.cluehunt.state.weeks || K.cluehunt.state.step)) S.done.hunt = S.done.hunt || 1;
    save();

    const el = (tg, c, x) => { const e = document.createElement(tg); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#firststeps ul{list-style:none;padding:0;margin:8px 0}#firststeps li{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;margin:0 0 6px;border-radius:10px;background:#1d2a3e}" +
      "#firststeps li.ok{background:#1f3b2c}#firststeps li small{display:block;color:#9fb3c8;font-size:12px}#firststeps .sub{color:#9fb3c8;font-size:13px;margin:4px 0}";
    document.head.append(css);
    function render() {
      if (!dialog || !dialog.open) return;
      dialog.replaceChildren();
      const n = STEPS.filter(s => S.done[s.id]).length;
      const h = el("h2", null, "👣 " + L("첫걸음", "First steps")); h.id = "firststeps-title";
      const sub = el("p", "sub", L(`${n}/${STEPS.length} 완료. 순서는 상관없어요. 걸음마다 ${XP} XP, 다 하면 ${END} XP.`, `${n}/${STEPS.length} done, any order. ${XP} XP each, ${END} XP for all.`));
      const ul = el("ul");
      for (const s of STEPS) {
        const li = el("li", S.done[s.id] ? "ok" : null), a = el("div");
        a.append(el("strong", null, (S.done[s.id] ? "✅ " : "") + P(s.t)), el("small", null, P(s.how)));
        li.append(a);
        if (!S.done[s.id] && s.go) li.append(btn(L("열기", "Open"), () => { dialog.close(); s.go(); }));
        ul.append(li);
      }
      const row = el("div", "row");
      if (!S.finished) row.append(btn(L("그만 보기", "Hide"), () => { S.hidden = true; save(); hideButton(); dialog.close(); }));
      row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.append(h, sub, ul, row);
    }
    function open() {
      if (!dialog) {
        dialog = el("dialog", "album"); dialog.id = "firststeps"; dialog.setAttribute("aria-labelledby", "firststeps-title");
        dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
        document.body.append(dialog);
      }
      if (!dialog.open) dialog.showModal();
      render();
    }
    function hideButton() { const b = document.getElementById("hx-firststeps"); if (b) b.hidden = true; }
    if (K.addButton && !S.finished && !S.hidden) { K.addButton("firststeps", "👣", L("첫걸음", "First steps"), open); K.dock?.assign?.("firststeps", "me"); }
    if (!S.finished && !S.hidden) setTimeout(() => { if (STEPS.some(s => !S.done[s.id])) K.toast?.("👣 " + L("내 생활 메뉴의 첫걸음에서 새 기능을 하나씩 해 보세요", "Try new features one by one in My life > First steps")); }, 20000);
    K.firststeps = { open, get state() { return S; } };
  });
})();
