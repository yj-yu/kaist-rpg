/* campus-outings.js: 🗺️ 나들이 이야기. 특수 인물의 부탁으로 시내버스(campus-transit.js)를 타고 대전 동네에 다녀오는 이야기 퀘스트.
   - 내용은 content/outings.json(지연 로드). 이야기마다 걸음: go(동네 도착, 선택지 opts나 살 것 cost), home(KAIST로 돌아오기), talk(특수 인물과 대화), visit(건물 카드, code나 kind).
   - 만난 적 있는 인물의 이야기만 열린다. 한 번에 하나. 걸음이 끝나면 장면 창이 뜨고(다른 창이 닫힌 뒤), 목표판에 다음 할 일이 뜬다.
   - 끝나면 XP, 지갑 용돈(won), 그 인물과의 사이(이벤트 "bond" {id, n})가 오른다. 이벤트 "outingStep" {id, k}, "outingDone" {id}.
   저장 localStorage "kaist.outings.v1" {cur:{id, i}|null, done:{}, picks:{}}
   API: KRPG.outings = {open, start(id), step(), list(), load, state}  끄기: ?outings=0 */
(function () {
  "use strict";
  if (/[?&]outings=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b);
  const KEY = "kaist.outings.v1";
  let S = { cur: null, done: {}, picks: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, done: s.done || {}, picks: s.picks || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  let D = null;
  const load = () => D ? Promise.resolve(D) : fetch("content/outings.json").then(r => r.json()).then(d => (D = d));

  K.onBuilt(function () {
    load().then(() => K.refreshGoals?.()).catch(() => {});
    const story = id => (D || []).find(s => s.id === id);
    const cur = () => S.cur && story(S.cur.id);
    const step = () => { const s = cur(); return s ? s.steps[S.cur.i] : null; };
    const npc = id => K.specials?.info?.(id);
    const place = id => (K.transit?.places?.() || []).find(p => p.id === id);
    const hour = () => K.clock?.hour ?? new Date().getHours();
    const wa = w => { const c = (w || "").charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? "과" : "와"); };
    const T = (o, k) => L(o[k], o[k + "e"] ?? o[k + "En"] ?? (k === "n" ? o.en : null) ?? o[k]);

    let dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#outings .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#outings .say{background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#outings ul{list-style:none;padding:0;margin:6px 0}#outings li{padding:9px 11px;margin:0 0 6px;border-radius:10px;background:#1d2a3e;font-size:14px}#outings li .t{display:flex;justify-content:space-between;gap:8px;align-items:center}#outings li small{display:block;color:#9fb3c8;margin-top:3px;line-height:1.45}#outings .opts{display:flex;flex-direction:column;gap:6px;margin-top:8px}#outings .opts button{text-align:left}#outings .steps{font-size:13px;color:#9fb3c8;margin:4px 0}";
    document.head.append(css);
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "outings"; dialog.setAttribute("aria-labelledby", "out-title"); dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      dialog.replaceChildren(...parts); dialog.scrollTop = 0; if (!dialog.open) dialog.showModal();
    }
    const closeRow = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); return r; };
    const stepsLine = s => s.steps.map((st, i) => i < S.cur.i ? "✅" : i === S.cur.i ? "▶" : "○").join(" ");

    async function open(msg) {
      await load().catch(() => null);
      const h = el("h2", null, "🗺️ " + L("나들이 이야기", "Outings")); h.id = "out-title";
      const parts = [h, el("p", "sub", L(`특수 인물의 부탁으로 버스를 타고 대전 동네에 다녀와요. 끝낸 이야기 ${Object.keys(S.done).length}/${(D || []).length}.`, `Ride the bus into Daejeon on a special person's request. Finished ${Object.keys(S.done).length}/${(D || []).length}.`))];
      if (msg) parts.push(el("p", "say", msg));
      const s = cur();
      if (s) {
        const st = step();
        parts.push(el("p", "say", `${s.ic} ${T(s, "n")}: ${T(st, "g")}`), el("p", "steps", stepsLine(s)));
        const r = el("div", "row");
        const go = target();
        if (go) r.append(btn("🧭 " + L("안내", "Guide"), () => { dialog.close(); K.gwanakUI?.guideToStop?.(go); }));
        if (st.k === "go" || st.k === "home") r.append(btn("🚌 " + L("버스", "Bus"), () => { dialog.close(); K.transit?.open?.(); }));
        r.append(btn(L("그만두기", "Give up"), () => { S.cur = null; save(); K.refreshGoals?.(); open(); }));
        parts.push(r);
      }
      const ul = el("ul");
      for (const x of D || []) {
        const n = npc(x.npc), li = el("li"), t = el("div", "t");
        t.append(el("span", null, `${x.ic} ${T(x, "n")}${S.done[x.id] ? " ✅" : ""}`), el("span", "sub", n ? `${n.emoji} ${n.name}` : ""));
        li.append(t);
        if (!n?.met) li.append(el("small", null, L("이 인물을 먼저 만나 보세요.", "Meet this person first.") + (n?.hint ? " " + n.hint : "")));
        else {
          li.append(el("small", null, L(x.intro, x.introEn)));
          if (!S.cur && !S.done[x.id]) { const b = btn("▶ " + L("부탁 들어주기", "Take it on"), () => start(x.id)); b.dataset.out = x.id; li.append(b); }
          else if (S.done[x.id] && !S.cur) { const b = btn("↻ " + L("다시 하기", "Replay"), () => start(x.id)); b.dataset.out = x.id; li.append(b); }
        }
        ul.append(li);
      }
      parts.push(ul, closeRow()); frame(parts);
    }
    function start(id) {
      const s = story(id); if (!s || S.cur) return false;
      S.cur = { id, i: 0 }; shown = null; save();
      K.toast?.(`${s.ic} ` + L(`나들이 시작: ${s.n}`, `Outing started: ${s.en}`), true);
      K.refreshGoals?.(); open(); return true;
    }
    // 장면: 다른 창이 다 닫히면 띄운다
    let pendingScene = null;
    function scene(fn) {
      const progress = S.cur, i = progress?.i;
      if (!progress || (pendingScene?.progress === progress && pendingScene.i === i)) return;
      const job = { progress, i };
      pendingScene = job;
      const tryShow = () => {
        if (pendingScene !== job) return;
        if (S.cur !== progress || progress.i !== i) { pendingScene = null; return; }
        if (document.querySelector("dialog[open]") || K.transit?.riding) return setTimeout(tryShow, 400);
        pendingScene = null;
        fn();
      };
      setTimeout(tryShow, 300);
    }
    function advance(note) {
      const s = cur(); if (!s) return;
      const st = step();
      K.emit("outingStep", { id: s.id, k: st.k });
      S.cur.i++;
      if (S.cur.i >= s.steps.length) return finish(s, note);
      save(); K.refreshGoals?.();
      const nx = step();
      frame([el("h2", null, `${s.ic} ${T(s, "n")}`), ...(note ? [el("p", "say", note)] : []), el("p", "say", T(st, "t")), el("p", "steps", stepsLine(s)), el("p", "sub", L("다음: ", "Next: ") + T(nx, "g")), closeRow()]);
    }
    function finish(s, note) {
      const first = !S.done[s.id]; S.done[s.id] = (S.done[s.id] || 0) + 1; const last = s.steps[s.steps.length - 1]; S.cur = null; save();
      const xp = first ? s.xp : Math.round(s.xp / 4), won = first ? s.won : 0;
      K.rpg?.addXP?.(xp, L("나들이", "Outing")); if (won) K.wallet?.earn(won, L(`${s.n} 사례`, `${s.en} thanks`));
      K.emit("bond", { id: s.npc, n: first ? 20 : 5, why: "outing" });
      K.emit("outingDone", { id: s.id, first });
      K.refreshGoals?.();
      frame([el("h2", null, `${s.ic} ${T(s, "n")} ✅`), ...(note ? [el("p", "say", note)] : []), el("p", "say", T(last, "t")), el("p", "sub", L(`+${xp} XP${won ? `, 사례 ${K.wallet?.won(won)}` : ""}, ${wa(npc(s.npc)?.name || "")} 한층 가까워졌어요.`, `+${xp} XP${won ? `, ${K.wallet?.won(won)} thanks` : ""}. You and ${npc(s.npc)?.name || ""} grew closer.`)), closeRow()]);
    }
    // 동네 도착 장면: 선택지나 살 것
    let shown = null;
    function arrive() {
      const s = cur(), st = step(); if (!s || st?.k !== "go") return;
      shown = S.cur.id + ":" + S.cur.i;
      if (st.after != null && hour() < st.after && hour() >= 5) {
        frame([el("h2", null, `${s.ic} ${T(s, "n")}`), el("p", "say", L(`아직 밝아요. ${st.after}시 뒤에 다시 와요. (시계 + 단추로 시간을 돌릴 수 있어요)`, `Still light out. Come back after ${st.after}:00. (Use the clock + button to skip time)`)), closeRow()]);
        return;
      }
      const parts = [el("h2", null, `${s.ic} ${T(s, "n")}`), el("p", "say", T(st, "t"))];
      const o = el("div", "opts");
      const pay = () => { if (!st.cost) return true; if (K.wallet?.spend(st.cost, L(st.item, st.itemEn))) return true; K.toast?.("💳 " + L(`잔액이 모자라요 (${K.wallet?.won(st.cost)}). 캠퍼스 알바로 벌어 와요.`, `Not enough money (${K.wallet?.won(st.cost)}). Earn some with campus jobs.`), true); return false; };
      if (st.opts) st.opts.forEach((op, i) => { const b = btn(L(op[0], op[1]) + (st.cost ? ` (${K.wallet?.won(st.cost)})` : ""), () => { if (!pay()) return; S.picks[s.id + ":" + S.cur.i] = i; advance(L(op[2], op[3])); }); b.dataset.opt = i; o.append(b); });
      else { const b = btn(st.cost ? "💳 " + L(`${st.item} 사기 (${K.wallet?.won(st.cost)})`, `Buy ${st.itemEn} (${K.wallet?.won(st.cost)})`) : "👍 " + L("둘러보기", "Look around"), () => { if (pay()) advance(); }); b.dataset.opt = 0; o.append(b); }
      parts.push(o, closeRow()); frame(parts);
    }
    function target() {
      const st = step(); if (!st) return null;
      if (st.k === "go") { const p = place(st.to); return p && { x: p.x, z: p.z, name: p.label, en: p.en }; }
      if (st.k === "home") { const h = K.transit?.HOME; return h && { x: h.x, z: h.z, name: h.label, en: h.en }; }
      if (st.k === "talk") { const n = npc(st.npc); return n?.at && { x: n.at.x, z: n.at.z, name: n.name, en: n.name }; }
      if (st.k === "visit") { const p = K.player.pos, B = (K.buildings || []).filter(B => B.b.d && (st.code ? B.b.d === st.code : B.b.k === st.kind)).sort((a, b) => Math.hypot(a.c[0] - p.x, a.c[1] - p.z) - Math.hypot(b.c[0] - p.x, b.c[1] - p.z))[0]; return B && { x: B.c[0], z: B.c[1], name: B.b.n, en: B.b.en || B.b.n }; }
      return null;
    }
    // 진행 이벤트
    K.on("busRide", e => {
      const st = step(); if (!st) return;
      if (st.k === "go" && e?.to === st.to) scene(arrive);
      else if (st.k === "home" && e?.to === "kaist") scene(() => advance());
    });
    K.on("specialTalk", e => { const st = step(); if (st?.k === "talk" && e?.id === st.npc) scene(() => advance()); });
    K.on("visit", e => { const st = step(), B = e?.B; if (st?.k === "visit" && B && (st.code ? B.b.d === st.code : B.b.k === st.kind)) { K.closeCard?.(); scene(() => advance()); } });
    // 걸어서 도착해도 된다
    let chk = 0;
    K.onFrame(dt => {
      if ((chk += dt) < 1) return; chk = 0;
      const st = step(); if (st?.k !== "go") return;
      const p = place(st.to), q = K.player?.pos; if (!p || !q) return;
      const key = S.cur.id + ":" + S.cur.i;
      if (Math.hypot(p.x - q.x, p.z - q.z) < 90) { if (shown !== key && !(pendingScene?.progress === S.cur && pendingScene.i === S.cur.i) && !document.querySelector("dialog[open]") && !K.transit?.riding) arrive(); }
      else if (shown === key) shown = null;
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const s = cur(), st = step(); if (!s || !st) return null;
      const t = target();
      return { ic: s.ic, color: "#7b5ea7", t: `${T(s, "n")} ${S.cur.i + 1}/${s.steps.length}`, m: T(st, "g"), ...(t ? { x: t.x, z: t.z, place: t.name } : {}) };
    });
    if (K.addButton) K.addButton("outings", "🗺️", L("나들이", "Outings"), () => open());
    try { K.dock?.assign?.("outings", "play"); } catch (e) {}
    K.outings = { open, start, step, arrive, list: () => D || [], load, get state() { return S; } };
  });
})();
