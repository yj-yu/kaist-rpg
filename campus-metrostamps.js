/* campus-metrostamps.js: 🚇 1호선 역 도장. 도시철도를 타면(busRide mode subway) 탄 역부터 내린 역까지 지나간 역마다 도장이 찍힌다.
   - 1호선 22역(K.subway.LINE) 가운데 게임에서 타고 내릴 수 있는 역(노은~대전역) 사이 17역이 대상. 양 끝 다섯 역은 노선도에만 흐리게.
   - 버스 창(transitHooks, 역 있는 동네)에 "지나간 역 N/17" 단추, 누르면 노선도에 찍힌 역이 보인다. 절반이면 XP 40, 다 찍으면 XP 120과 칭호, 스크랩북.
   이벤트 metroStamp {n, total, new}
   API: KRPG.metroStamps = {state, add(fromId, toId), open()}  저장 "kaist.metrostamps.v1" {seen:{역 번호:1}}  끄기 ?metrostamps=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]metrostamps=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.metrostamps.v1";
  let S = { seen: {}, half: 0, full: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  K.onBuilt(() => {
    const LINE = () => K.subway?.LINE || [];
    const idx = id => LINE().findIndex(s => s[2] === id);
    const span = () => { const ix = LINE().map((s, i) => s[2] ? i : -1).filter(i => i >= 0); return ix.length ? [Math.min(...ix), Math.max(...ix)] : [0, -1]; };
    const reach = i => { const [a, b] = span(); return i >= a && i <= b; };
    const count = () => Object.keys(S.seen).filter(i => reach(+i)).length, TOTAL = () => { const [a, b] = span(); return b - a + 1; };
    function add(from, to) {
      const a = idx(from), b = idx(to); if (a < 0 || b < 0 || a === b) return 0;
      let fresh = 0;
      for (let i = Math.min(a, b); i <= Math.max(a, b); i++) if (!S.seen[i]) { S.seen[i] = 1; fresh++; }
      const n = count(), total = TOTAL();
      if (fresh) {
        save();
        K.toast?.("🚇 " + L(`역 도장 ${fresh}개 새로 찍힘 (${n}/${total})`, `${fresh} new station stamps (${n}/${total})`));
        if (n >= Math.ceil(total / 2) && !S.half) { S.half = 1; save(); K.rpg?.addXP?.(40, L("1호선 역 도장 절반", "Half the Line 1 stamps")); }
        if (n >= total && !S.full) { S.full = 1; save(); K.rpg?.addXP?.(120, L("1호선 역 도장 완성", "All Line 1 stamps")); K.toast?.("🚇 " + L(`노은에서 대전역까지 1호선 ${total}역 도장을 다 모았어요!`, `You've stamped all ${total} Line 1 stations from Noeun to Daejeon Station!`), true); }
        K.emit("metroStamp", { n, total, new: fresh });
      }
      return fresh;
    }
    K.on("busRide", e => { if (e?.mode === "subway") add(e.from, e.to); });
    let dialog = null;
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "metrostamps"; document.body.append(dialog); }
      const ls = LINE(), parts = [el("h2", null, L(`🚇 1호선 역 도장 ${count()}/${TOTAL()}`, `🚇 Line 1 station stamps ${count()}/${TOTAL()}`))];
      const ul = el("div"); ul.style.cssText = `display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(${Math.ceil(ls.length / 2)},auto);grid-auto-flow:column;gap:4px 12px;margin:8px 0`;
      ls.forEach((s, i) => { const r = el("div", null, `${S.seen[i] ? "🔴" : reach(i) ? "⚪" : "·"} ${L(s[0], s[1])}${s[2] ? " 🚏" : ""}`); r.dataset.st = i; if (!S.seen[i]) r.style.opacity = reach(i) ? ".6" : ".3"; ul.append(r); });
      parts.push(ul, el("p", "sub", L("🚏 표시 역 동네에서 타고 내릴 수 있어요. 지나가는 역에도 도장이 찍혀요. 흐린 양 끝 역은 이 게임에선 아직 못 가요.", "You can board and alight at 🚏 stations. Stations you pass through get stamped too. The faded end stations aren't reachable in this game yet.")));
      const row = el("div", "row"), c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => dialog.close(); row.append(c); parts.push(row);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    (K.transitHooks = K.transitHooks || []).push((parts, here, ui) => {
      if (!here || !K.subway?.served?.(here.id)) return;
      const b = ui.btn(L(`🚇 지나간 역 ${count()}/${TOTAL()}`, `🚇 Stations passed ${count()}/${TOTAL()}`), () => { ui.close(); open(); }); b.id = "metrostamps-open";
      parts.push(b);
    });
    K.metroStamps = { add, open, get state() { return S; } };
  });
})();
