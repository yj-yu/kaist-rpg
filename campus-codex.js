/* campus-codex.js: 🗂️ 놀거리 도감(휴대폰 앱). 학기 도장판(campus-semester.js)이 세는 놀거리 전부를 평생 기록으로 모은다.
   - 해 본 놀거리는 아이콘과 이름, 몇 번 했는지. 안 해 본 놀거리는 흐리게 이름만 보여서 "이런 것도 있구나" 하고 찾아보게 한다.
   - 처음 해 보는 놀거리마다 짧은 알림. 50, 100, 200가지를 채우면 칭호(campus-titles.js codex*).
   - 처음 켤 때 이번 학기 도장판 기록(S.log)으로 채워 둔다.
   이벤트 codexNew {kind, n}  API: KRPG.codex = {open(), done(), count(), total(), state}  저장 "kaist.codex.v1"  끄기 ?codex=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]codex=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.codex.v1";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  let S = { n: {}, seeded: false };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, n: o.n || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const DEF = () => K.semester?.DEF || {};
    const total = () => Object.keys(DEF()).length;
    const count = () => Object.keys(S.n).filter(k => DEF()[k]).length;
    const hit = kind => {
      const first = !S.n[kind]; S.n[kind] = (S.n[kind] || 0) + 1; save();
      if (first) { const k = DEF()[kind], n = count(); K.emit("codexNew", { kind, n }); if (n > 3) K.toast?.(L(`🗂️ 처음 해 본 놀거리: ${k.ic} ${k.n[0]} (${n}/${total()})`, `🗂️ First time: ${k.ic} ${k.n[1]} (${n}/${total()})`)); }
    };
    setTimeout(() => {
      const D = DEF();
      if (!S.seeded) { for (const k of Object.keys(K.semester?.state?.log || {})) if (D[k] && !S.n[k]) S.n[k] = 1; S.seeded = true; save(); }
      for (const [id, k] of Object.entries(D)) K.on(k.ev, e => { if (k.ok && !k.ok(e)) return; hit(id); });
    }, 0);
    let dialog = null, showAll = false;
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "codex"; document.body.append(dialog); }
      const D = DEF(), ks = Object.keys(D), got = ks.filter(k => S.n[k]), not = ks.filter(k => !S.n[k]);
      const parts = [el("h2", null, L("🗂️ 놀거리 도감", "🗂️ Activity codex")), el("p", null, L(`해 본 놀거리 ${got.length} / ${ks.length}`, `Tried ${got.length} of ${ks.length}`))];
      const bar = el("div"); bar.style.cssText = "height:8px;border-radius:4px;background:#2a3548;overflow:hidden;margin:4px 0 10px"; const f = el("div"); f.style.cssText = `height:100%;width:${ks.length ? got.length / ks.length * 100 : 0}%;background:#f3c04f`; bar.append(f); parts.push(bar);
      const chips = (list, on) => { const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;margin:4px 0 10px"; for (const k of list) { const c = el("span", null, on ? `${D[k].ic} ${P(D[k].n)}${S.n[k] > 1 ? ` x${S.n[k]}` : ""}` : `❔ ${P(D[k].n)}`); c.dataset.kind = k; c.style.cssText = `font-size:12px;padding:2px 7px;border-radius:10px;background:${on ? "#2f4a3a" : "#222a36"};${on ? "" : "opacity:.55"}`; box.append(c); } return box; };
      parts.push(el("b", null, L("해 본 것", "Done")), chips(got.sort((a, b) => S.n[b] - S.n[a]), true));
      parts.push(el("b", null, L(`아직 안 해 본 것 ${not.length}`, `Not yet: ${not.length}`)));
      const sorted = not.sort((a, b) => P(D[a].n).localeCompare(P(D[b].n)));
      parts.push(chips(showAll ? sorted : sorted.slice(0, 40), false));
      if (sorted.length > 40) { const m = btn(showAll ? L("접기", "Show less") : L(`${sorted.length - 40}개 더 보기`, `${sorted.length - 40} more`), () => { showAll = !showAll; open(); }); m.dataset.more = "1"; parts.push(m); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.codex = { open, done: () => Object.keys(S.n), count, total, get state() { return S; } };
  });
})();
