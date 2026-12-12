/* campus-legends.js: KAIST 캠퍼스 괴담 도감. 관악 RPG의 legends.js(도시전설 팩)를 KRPG API로 줄여 다시 만든 것.
   - 자료 content/legends.json: 괴담 18개. 정해진 건물 둘레(40m)에 정해진 게임 시각(달)에 가면 "👻 기척"이 생기고 E로 살핀다.
   - 괴담마다 갈래가 둘. 처음 찾으면 40 XP, 다른 갈래를 마저 보면 15 XP. 다 찾으면 칭호.
   - 도감(👻 버튼): 찾은 것은 이야기를, 못 찾은 것은 소문(힌트)만 보여 준다. 보행자와 뉴스가 쓸 소문 KRPG.legends.rumor().
   저장 localStorage "kaist.legends.v1" {seen:{id:[갈래 번호]}, mile}
   API: KRPG.legends = {ready, open, book, active(), list(), place(id), rumor(), state}  끄기: ?legends=0 */
(function () {
  "use strict";
  if (/[?&]legends=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.legends.v1", NEAR = 40, VERSION = document.currentScript?.src ? new URL(document.currentScript.src).search : "";
  let S = { seen: {}, mile: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && typeof s === "object" && s.seen && typeof s.seen === "object") S = { seen: s.seen, mile: s.mile | 0 }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const hourNow = () => (K.clock && Number.isFinite(K.clock.hour) ? K.clock.hour : new Date().getHours() + new Date().getMinutes() / 60);
  const inHours = (h, r) => (h >= r[0] && h < r[1]) || (h + 24 >= r[0] && h + 24 < r[1]);
  const month = () => K.clock?.month || K.nature?.month || new Date().getMonth() + 1;

  K.onBuilt(function () {
    let all = [], ready = false, here = null, told = "";
    // 오늘 이미 살핀 기척은 E를 가로채지 않는다(그 건물 카드를 열 수 있게)
    const checked = new Set(), dayKey = id => id + ":" + (K.clock?.day ?? new Date().toDateString());
    const byCode = new Map();
    for (const B of K.buildings || []) if (B.b.d && !byCode.has(B.b.d)) byCode.set(B.b.d, B);
    const bname = B => [B.b.d, (I18N.lang === "en" && B.b.en) || B.b.n].filter(Boolean).join(" ");
    fetch("content/legends.json" + VERSION).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(d => {
      all = (d.legends || []).map(x => ({ ...x, B: byCode.get(x.b) })).filter(x => x.B);
      ready = true;
    }).catch(e => console.warn("legends", e));
    const live = x => inHours(hourNow(), x.h) && (!x.mo || x.mo.includes(month()));
    const active = () => all.filter(live);

    // 가까운 기척 찾기(0.5초마다)
    let wait = 0;
    K.onFrame(dt => {
      wait -= dt || .016; if (wait > 0 || !ready) return; wait = .5;
      const p = K.player?.pos; if (!p || K.inside) { here = null; return; }
      here = null;
      for (const x of all) {
        if (!live(x) || checked.has(dayKey(x.id))) continue;
        const dx = x.B.c[0] - p.x, dz = x.B.c[1] - p.z;
        if (dx * dx + dz * dz < NEAR * NEAR) { here = x; break; }
      }
      const key = here ? here.id + ":" + (K.clock?.day ?? "") : "";
      if (here && key !== told) { told = key; K.toast?.("👻 " + L("어디선가 이상한 기척이 느껴진다...", "You sense something strange nearby...")); }
    });

    // 화면
    let dialog = null;
    const el = (tg, c, x) => { const e = document.createElement(tg); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#legends .say{background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#legends .sub{color:#9fb3c8;font-size:13px;margin:4px 0}" +
      "#legends .opts{display:flex;flex-direction:column;gap:6px;margin:8px 0}#legends .opts button{text-align:left}#legends ul{list-style:none;padding:0;margin:8px 0;max-height:60vh;overflow:auto}" +
      "#legends li{padding:8px 10px;margin:0 0 6px;border-radius:10px;background:#1d2a3e;font-size:14px;line-height:1.5}#legends li.no{opacity:.7;font-style:italic}";
    document.head.append(css);
    const ensure = () => {
      if (dialog) return dialog;
      dialog = el("dialog", "album"); dialog.id = "legends"; dialog.setAttribute("aria-labelledby", "legends-title");
      dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
      document.body.append(dialog); return dialog;
    };
    const head = t => { const h = el("h2", null, t); h.id = "legends-title"; return h; };
    const found = () => all.filter(x => S.seen[x.id]?.length).length;

    function open(id) {
      const x = all.find(v => v.id === id); if (!x) return false;
      checked.add(dayKey(x.id)); here = null;
      const d = ensure();
      d.replaceChildren(head(x.ic + " " + P(x.n)), el("p", "sub", bname(x.B)), el("p", "say", P(x.text)));
      const opts = el("div", "opts");
      x.opts.forEach(([pick, out], i) => opts.append(btn(P(pick), () => choose(x, i, out))));
      const row = el("div", "row"); row.append(btn("👻 " + L("괴담 도감", "Legend log"), book), btn(L("닫기", "Close"), () => d.close()));
      d.append(opts, row); if (!d.open) d.showModal();
      return true;
    }
    function choose(x, i, out) {
      const seen = S.seen[x.id] || (S.seen[x.id] = []), first = !seen.length, again = !seen.includes(i);
      if (again) seen.push(i);
      const xp = first ? 40 : again ? 15 : 0; save();
      if (xp) K.rpg?.addXP?.(xp, L("캠퍼스 괴담", "Campus legend"));
      const d = ensure();
      d.replaceChildren(head(x.ic + " " + P(x.n)), el("p", "say", P(out)), el("p", "sub", (first ? L("괴담 도감에 새로 적었다.", "New entry in the legend log.") : again ? L("다른 결말을 보았다.", "You saw another ending.") : L("이미 본 결말이다.", "You've seen this ending.")) + (xp ? " +" + xp + " XP" : "")));
      const row = el("div", "row"); row.append(btn("👻 " + L("괴담 도감", "Legend log"), book), btn(L("닫기", "Close"), () => d.close()));
      d.append(row);
      K.emit("legend", { id: x.id, first, ending: i });
      if (!S.mile && all.length && all.every(v => S.seen[v.id]?.length)) { S.mile = 1; save(); K.rpg?.addXP?.(250, L("괴담 모두 찾음", "Found every legend")); K.toast?.("🏅 " + L("칭호: 캠퍼스 괴담 수집가", "Title: Campus Legend Collector"), true); }
    }
    function book() {
      const d = ensure();
      d.replaceChildren(head("👻 " + L("캠퍼스 괴담 도감", "Campus legend log")), el("p", "sub", L(`찾은 괴담 ${found()}/${all.length}. 소문 속 장소에 맞는 시각에 가 보세요.`, `Legends found ${found()}/${all.length}. Visit the rumored place at the right hour.`)));
      const ul = el("ul");
      for (const x of all) {
        const seen = S.seen[x.id] || [], li = el("li", seen.length ? "" : "no");
        li.textContent = seen.length ? `${x.ic} ${P(x.n)} (${seen.length}/${x.opts.length}) / ${bname(x.B)}` : "❔ " + P(x.hint);
        ul.append(li);
      }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => d.close()));
      d.append(ul, row); if (!d.open) d.showModal();
    }

    (K.interactors = K.interactors || []).push({
      priority: -1, // 넓은 범위라 소품, 인물보다 뒤
      prompt: () => (here && !dialog?.open ? "👻 " + L("이상한 기척 살피기", "Investigate the strange presence") : null),
      interact: () => (here && !dialog?.open ? open(here.id) : false)
    });
    if (K.addButton) K.addButton("legends", "👻", L("괴담 도감", "Legend log"), book);
    K.legends = {
      get ready() { return ready; }, open, book, state: S,
      active: () => active().map(x => x.id),
      list: () => all.map(x => ({ id: x.id, b: x.b, h: x.h, found: !!S.seen[x.id]?.length })),
      place: id => { const x = all.find(v => v.id === id); return x && { x: x.B.c[0], z: x.B.c[1], b: x.b }; },
      get here() { return here && here.id; },
      rumor: () => { const u = all.filter(x => !S.seen[x.id]?.length); return u.length ? P(u[Math.floor(Math.random() * u.length)].hint) : null; }
    };
  });
})();
