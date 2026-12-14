/* campus-mainstory.js: 🌟 메인 이야기 "학기를 건너온 편지". 레벨에 따라 여는 열두 장(1부 여섯 장, 2부 "답장" 여섯 장은 레벨 7부터). 캠퍼스와 대전 시내를 오가며 이십 년 전 선배의 편지를 따라간다.
   - 내용 content/mainstory.json(지연 로드). 장마다 필요 레벨(lv), 걸음: talk(특수 인물), visit(건물 code나 kind), go(동네, after 시각, opts 선택), home(KAIST로 버스), ev(이벤트 n번, ok "pass"면 e.pass만).
   - 걸음이 끝날 때마다 장면 창, 목표판 맨 위에 다음 할 일. 장이 끝나면 XP와 지갑 보상, 이벤트 "storyChapter" {id}. 마지막 장 뒤 칭호.
   저장 localStorage "kaist.mainstory.v1" {ch, i, started, cnt, done:{}}
   API: KRPG.mainstory = {open, start(), cur(), load, state}  끄기: ?mainstory=0 */
(function () {
  "use strict";
  if (/[?&]mainstory=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b);
  const KEY = "kaist.mainstory.v1";
  let S = { ch: 0, i: 0, started: false, cnt: 0, done: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, done: s.done || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  let D = null;
  const load = () => D ? Promise.resolve(D) : fetch("content/mainstory.json").then(r => r.json()).then(d => (D = d));

  K.onBuilt(function () {
    load().then(() => K.refreshGoals?.()).catch(() => {});
    const lvNow = () => K.rpg?.levelOf ? K.rpg.levelOf(K.rpg.state.xp) : 1;
    const hour = () => K.clock?.hour ?? new Date().getHours();
    const chap = () => D?.chapters?.[S.ch] || null;
    const step = () => S.started ? chap()?.steps?.[S.i] || null : null;
    const T = (o, k) => L(o[k], o[k + "e"] ?? o[k + "En"] ?? (k === "n" ? o.en : null) ?? o[k]);
    const place = id => (K.transit?.places?.() || []).find(p => p.id === id);
    const npc = id => K.specials?.info?.(id);
    const finished = () => D && S.ch >= D.chapters.length;

    let dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#mainstory .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#mainstory .letter{background:#f7f0dc;color:#3b2f1e;border-radius:6px;padding:14px 16px;margin:10px 0;line-height:1.7;font-family:'Nanum Myeongjo',serif;box-shadow:3px 3px 0 #c9b48a}#mainstory .say{background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#mainstory ol{padding-left:20px;margin:6px 0}#mainstory li{margin:4px 0;font-size:14px}#mainstory li.done{color:#7bd88f}#mainstory li.lock{color:#6b7a8c}#mainstory .opts{display:flex;flex-direction:column;gap:6px;margin-top:8px}#mainstory .opts button{text-align:left}";
    document.head.append(css);
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "mainstory"; dialog.setAttribute("aria-labelledby", "ms-title"); dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); dialog.scrollTop = 0; if (!dialog.open) dialog.showModal();
    }
    const head = c => { const h = el("h2", null, `🌟 ${c ? `${c.ic} ${T(c, "n")}` : L(D?.title || "", D?.titleEn || "")}`); h.id = "ms-title"; return h; };
    async function open() {
      await load().catch(() => null); if (!D) return;
      const parts = [head(null), el("p", "sub", L("메인 이야기. 레벨이 오르면 다음 장이 열려요.", "Main story. New chapters open as you level up."))];
      const ol = el("ol");
      D.chapters.forEach((c, k) => { const li = el("li", k < S.ch ? "done" : k > S.ch || lvNow() < c.lv ? "lock" : null, `${c.ic} ${T(c, "n")}` + (k < S.ch ? " ✅" : lvNow() < c.lv ? L(` (레벨 ${c.lv})`, ` (Lv ${c.lv})`) : "")); ol.append(li); });
      parts.push(ol);
      const c = chap();
      if (finished()) parts.push(el("p", "letter", L("편지는 본관 앞에 묻혀 있다. 언젠가 다음 후배가 찾을 것이다.", "The letters rest by the Main Building. Someday, the next junior will find them.")));
      else if (c && !S.started) {
        if (lvNow() >= c.lv) { parts.push(el("p", "letter", T(c, "intro"))); const b = btn("▶ " + L("이 장 시작", "Begin chapter"), () => start()); b.dataset.ms = "start"; parts.push(b); }
        else parts.push(el("p", "say", L(`다음 장은 레벨 ${c.lv}에 열려요. 다른 놀거리로 XP를 모아 보세요.`, `The next chapter opens at level ${c.lv}. Earn XP with other activities.`)));
      } else if (c) {
        const st = step();
        parts.push(el("p", "letter", T(c, "intro")), el("p", "say", "▶ " + T(st, "g")));
        const t = target(); if (t) parts.push(btn("🧭 " + L("안내", "Guide"), () => { dialog.close(); K.gwanakUI?.guideToStop?.(t); }));
        if (st.k === "go" || st.k === "home") parts.push(btn("🚌 " + L("버스", "Bus"), () => { dialog.close(); K.transit?.open?.(); }));
      }
      frame(parts);
    }
    function start() {
      const c = chap(); if (!c || S.started || lvNow() < c.lv) return false;
      S.started = true; S.i = 0; S.cnt = 0; save(); K.refreshGoals?.();
      K.toast?.(`🌟 ${c.ic} ` + L(`메인 이야기: ${c.n}`, `Main story: ${c.en}`), true);
      open(); return true;
    }
    function scene(fn) { const tryShow = () => { if (document.querySelector("dialog[open]") || K.transit?.riding) return setTimeout(tryShow, 400); fn(); }; setTimeout(tryShow, 300); }
    function advance(note) {
      const c = chap(), st = step(); if (!c || !st) return;
      S.i++; S.cnt = 0;
      const last = S.i >= c.steps.length;
      if (last) { S.done[c.id] = Date.now(); S.ch++; S.started = false; S.i = 0; }
      save(); K.refreshGoals?.();
      const parts = [head(c), ...(note ? [el("p", "letter", note)] : []), el("p", "letter", T(st, "t"))];
      if (last) {
        K.rpg?.addXP?.(c.xp, L("메인 이야기", "Main story")); K.wallet?.earn(c.won, L("메인 이야기", "Main story"));
        K.emit("storyChapter", { id: c.id });
        parts.push(el("p", "say", L(`장 완료! +${c.xp} XP, ${K.wallet?.won(c.won) || ""}`, `Chapter complete! +${c.xp} XP, ${K.wallet?.won(c.won) || ""}`)));
        if (c.id === "c6") parts.push(el("p", "say", "🏅 " + L("칭호 '편지의 끝을 찾은 사람'을 얻었어요.", "Title earned: 'The One Who Found the Last Letter'.")));
        if (c.id === "c18") parts.push(el("p", "say", "🏅 " + L("칭호 '다음 편지를 건넨 사람'을 얻었어요. 4부는 레벨 19부터.", "Title earned: 'The One Who Passed On the Letter'. Act 4 starts at level 19.")));
        if (c.id === "c30") parts.push(el("p", "say", "🏅 " + L("칭호 '도시와 편지를 주고받은 사람'을 얻었어요. 6부는 레벨 31부터.", "Title earned: 'The One Who Wrote Back and Forth with the City'. Act 6 starts at level 31.")));
        if (c.id === "c24") parts.push(el("p", "say", "🏅 " + L("칭호 '도시에 편지를 남긴 사람'을 얻었어요. 5부는 레벨 25부터.", "Title earned: 'The One Who Left a Letter to the City'. Act 5 starts at level 25.")));
        if (c.id === "c12") parts.push(el("p", "say", "🏅 " + L("칭호 '답장을 이어 준 사람'을 얻었어요. 3부는 레벨 13부터.", "Title earned: 'The One Who Carried the Reply'. Act 3 starts at level 13.")));
        const nx = chap(); if (nx) parts.push(el("p", "sub", lvNow() >= nx.lv ? L("다음 장을 바로 시작할 수 있어요.", "The next chapter is ready.") : L(`다음 장은 레벨 ${nx.lv}에.`, `Next chapter at level ${nx.lv}.`)));
        else parts.push(el("p", "say", "🏅 " + L("칭호 '다음 봄에게 편지를 건넨 사람'을 얻었어요. 메인 이야기 끝!", "Title earned: 'The One Who Handed a Letter to Next Spring'. The main story is complete!")));
      } else parts.push(el("p", "sub", L("다음: ", "Next: ") + T(step(), "g")));
      frame(parts);
    }
    function arrive() {
      const c = chap(), st = step(); if (st?.k !== "go") return;
      shown = S.ch + ":" + S.i;
      if (st.after != null && hour() < st.after && hour() >= 5) { frame([head(c), el("p", "say", L(`아직 밝아요. ${st.after}시 뒤에 다시 와요.`, `Still light out. Come back after ${st.after}:00.`))]); return; }
      if (!st.opts) return advance();
      const o = el("div", "opts");
      st.opts.forEach((op, i) => { const b = btn(L(op[0], op[1]), () => advance(L(op[2], op[3]))); b.dataset.opt = i; o.append(b); });
      frame([head(c), el("p", "say", L("편지를 어떻게 읽을까?", "How will you read it?")), o]);
    }
    let shown = null, acc = 0;
    K.onFrame(dt => {
      if ((acc += dt) < 1) return; acc = 0;
      const st = step(); if (st?.k !== "go") return;
      const p = place(st.to), q = K.player?.pos; if (!p || !q) return;
      const key = S.ch + ":" + S.i;
      if (Math.hypot(p.x - q.x, p.z - q.z) < 90) { if (shown !== key && !document.querySelector("dialog[open]") && !K.transit?.riding) arrive(); }
      else if (shown === key) shown = null;
    });
    K.on("busRide", e => { const st = step(); if (!st) return; if (st.k === "go" && e?.to === st.to) scene(arrive); else if (st.k === "home" && e?.to === "kaist") scene(() => advance()); });
    K.on("specialTalk", e => { const st = step(); if (st?.k === "talk" && e?.id === st.npc) scene(() => advance()); });
    K.on("visit", e => { const st = step(), B = e?.B; if (st?.k === "visit" && B && (st.code ? B.b.d === st.code : B.b.k === st.kind)) { K.closeCard?.(); scene(() => advance()); } });
    const evs = new Set();
    load().then(d => { for (const c of d.chapters) for (const s of c.steps) if (s.k === "ev" && !evs.has(s.ev)) { evs.add(s.ev); K.on(s.ev, e => { const st = step(); if (st?.k !== "ev" || st.ev !== s.ev) return; if (st.ok === "pass" && !e?.pass) return; S.cnt++; save(); if (S.cnt >= (st.n || 1)) scene(() => advance()); else K.refreshGoals?.(); }); } }).catch(() => {});
    K.on("levelup", () => { const c = chap(); if (c && !S.started && lvNow() >= c.lv) K.toast?.("🌟 " + L(`메인 이야기 새 장이 열렸어요: ${c.n}`, `A new main story chapter is open: ${c.en}`), true); });
    function target() {
      const st = step(); if (!st) return null;
      if (st.k === "go") { const p = place(st.to); return p && { x: p.x, z: p.z, name: p.label, en: p.en }; }
      if (st.k === "home") { const h = K.transit?.HOME; return h && { x: h.x, z: h.z, name: h.label, en: h.en }; }
      if (st.k === "talk") { const n = npc(st.npc); return n?.at && { x: n.at.x, z: n.at.z, name: n.name, en: n.name }; }
      if (st.k === "visit") { const p = K.player.pos, B = (K.buildings || []).filter(B => B.b.d && (st.code ? B.b.d === st.code : B.b.k === st.kind)).sort((a, b) => Math.hypot(a.c[0] - p.x, a.c[1] - p.z) - Math.hypot(b.c[0] - p.x, b.c[1] - p.z))[0]; return B && { x: B.c[0], z: B.c[1], name: B.b.n, en: B.b.en || B.b.n }; }
      return null;
    }
    // 목표판 맨 위
    (K.goalHooks = K.goalHooks || []).unshift(() => {
      if (!D || finished()) return null;
      const c = chap(); if (!c) return null;
      if (!S.started) return lvNow() >= c.lv ? { main: true, ic: "🌟", color: "#d4a017", t: L(`메인: ${c.n}`, `Main: ${c.en}`), m: L("🌟 창에서 시작하기", "Start it from 🌟"), go: () => open() } : null;
      const st = step(), t = target();
      return { main: true, ic: "🌟", color: "#d4a017", t: L(`메인: ${c.n} ${S.i + 1}/${c.steps.length}`, `Main: ${c.en} ${S.i + 1}/${c.steps.length}`), m: T(st, "g") + (st.k === "ev" && st.n > 1 ? ` (${S.cnt}/${st.n})` : ""), ...(t ? { x: t.x, z: t.z, place: t.name } : {}) };
    });
    if (K.addButton) K.addButton("mainstory", "🌟", L("메인 이야기", "Main story"), () => open());
    try { K.dock?.assign?.("mainstory", "play"); } catch (e) {}
    K.mainstory = { open, start, cur: () => ({ ch: chap(), step: step() }), load, get state() { return S; } };
  });
})();
