/* campus-ladder.js: 🍗 야식 사다리 타기. 기숙사 건물 카드에서 밤(게임 21~02시)에 친구 둘~넷과 사다리를 타서 야식값 낼 사람을 정한다.
   - 사다리는 세로줄(사람 수)과 가로 다리 무작위. 아래 칸 하나가 "야식값", 나머지는 "공짜". 내가 걸리면 18,000원(지갑), 친구가 걸리면 친구가 낸다.
   - 누가 걸리든 다 같이 먹는다: 같이 한 친구 우정 +2, 배부름 +40. 밤마다 한 번.
   이벤트 ladder {ids, loser}  (loser가 "me"면 내가 냄)
   API: KRPG.ladder = {open(), play(ids, seed), state}  저장 "kaist.ladder.v1"  끄기 ?ladder=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]ladder=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.ladder.v1", BILL = 18000;
  let S = { night: -1, n: 0, paid: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const FOOD = [["🍗 치킨", "🍗 Fried chicken"], ["🍕 피자", "🍕 Pizza"], ["🥟 만두와 떡볶이", "🥟 Dumplings and tteokbokki"], ["🍜 짜장면", "🍜 Jjajangmyeon"]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
  const NS = "http://www.w3.org/2000/svg";

  K.onBuilt(() => {
    const nm = id => id === "me" ? L("나", "Me") : K.specials?.info?.(id)?.name || id, emo = id => id === "me" ? "🙋" : K.specials?.info?.(id)?.emoji || "🙂";
    const h = () => K.clock?.hour ?? 22, d = () => K.clock?.day ?? 0;
    const isNight = () => h() >= 21 || h() < 2;
    const nightId = () => h() < 2 ? d() - 1 : d();
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    // 사다리: cols 줄, rows 칸, 가로 다리 rungs[r] = 왼쪽 줄 번호들(겹치지 않게)
    function build(cols, rnd) {
      const rows = 8, rungs = [];
      for (let r = 0; r < rows; r++) { const row = []; for (let c = 0; c < cols - 1; c++) if (!row.includes(c - 1) && rnd() < 0.45) row.push(c); rungs.push(row); }
      return { rows, rungs };
    }
    function walk(lad, start) {
      let c = start; const path = [[c, -1]];
      lad.rungs.forEach((row, r) => { path.push([c, r]); if (row.includes(c)) c++; else if (row.includes(c - 1)) c--; path.push([c, r]); });
      path.push([c, lad.rows]); return { end: c, path };
    }
    function play(ids, seed) {
      ids = (ids || []).filter(id => friends().includes(id)).slice(0, 4);
      if (!isNight() || S.night === nightId() || ids.length < 2) return null;
      let x = seed ?? Math.floor(Math.random() * 1e9); const rnd = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648);
      const people = ["me", ...ids], lad = build(people.length, rnd), bad = Math.floor(rnd() * people.length);
      const walks = people.map((p, i) => walk(lad, i)), loserIdx = walks.findIndex(w => w.end === bad), loser = people[loserIdx];
      const food = FOOD[Math.floor(rnd() * FOOD.length)];
      if (loser === "me" && !K.wallet?.spend?.(BILL, L("야식값", "Late-night food"))) return { poor: true };
      S.night = nightId(); S.n++; if (loser === "me") S.paid++; S.last = { ids, loser, day: d() }; save();
      for (const id of ids) K.bonds?.add?.(id, 2, "ladder");
      K.life?.add?.("hunger", 40); K.life?.add?.("social", 15);
      K.rpg?.addXP?.(20, L("야식 사다리", "Late-night ladder"));
      K.emit("ladder", { ids, loser });
      return { people, lad, bad, walks, loserIdx, loser, food };
    }
    function draw(r) {
      const n = r.people.length, W = 60 * n, H = 230, x = c => 30 + c * 60, y = row => 30 + (row + 1) * (170 / (r.lad.rows + 1));
      const svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("width", "100%"); svg.style.maxWidth = W * 1.4 + "px";
      const line = (x1, y1, x2, y2, col, w) => { const l = document.createElementNS(NS, "line"); Object.entries({ x1, y1, x2, y2, stroke: col, "stroke-width": w, "stroke-linecap": "round" }).forEach(([k, v]) => l.setAttribute(k, v)); svg.append(l); };
      for (let c = 0; c < n; c++) line(x(c), 20, x(c), 210, "#556", 3);
      r.lad.rungs.forEach((row, rr) => row.forEach(c => line(x(c), y(rr), x(c + 1), y(rr), "#556", 3)));
      const w = r.walks[r.loserIdx].path, pts = w.map(([c, rr]) => `${x(c)},${rr < 0 ? 20 : rr >= r.lad.rows ? 210 : y(rr)}`).join(" ");
      const pl = document.createElementNS(NS, "polyline"); pl.setAttribute("points", pts); pl.setAttribute("fill", "none"); pl.setAttribute("stroke", "#ff8a5b"); pl.setAttribute("stroke-width", "5"); pl.setAttribute("stroke-linejoin", "round");
      const len = 2000; pl.style.strokeDasharray = len; pl.style.strokeDashoffset = len; pl.style.transition = "stroke-dashoffset 2.2s ease"; svg.append(pl);
      requestAnimationFrame(() => requestAnimationFrame(() => { pl.style.strokeDashoffset = 0; }));
      const txt = (t, xx, yy, col) => { const e = document.createElementNS(NS, "text"); e.setAttribute("x", xx); e.setAttribute("y", yy); e.setAttribute("text-anchor", "middle"); e.setAttribute("font-size", "14"); e.setAttribute("fill", col); e.textContent = t; svg.append(e); };
      r.people.forEach((p, i) => txt(emo(p), x(i), 14, "#fff"));
      for (let c = 0; c < n; c++) txt(c === r.bad ? "💸" : "🆓", x(c), 226, "#fff");
      return svg;
    }
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "ladder"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const r = el("div", "row"), c = btn(L("닫기", "Close"), () => dialog.close()); c.style.color = "#eef2ff"; r.append(c); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [el("h2", null, L("🍗 야식 사다리", "🍗 Late-Night Ladder"))];
      if (!isNight()) { parts.push(el("p", null, L("밤 9시부터 새벽 2시 사이에 열려요.", "Opens 9 p.m. to 2 a.m."))); return frame(parts); }
      if (S.night === nightId()) { parts.push(el("p", null, L("오늘 밤 야식은 이미 먹었어요. 배부르다.", "Already had tonight's feast. So full."))); return frame(parts); }
      const fs = friends(); if (fs.length < 2) { parts.push(el("p", null, L("우정 1단계 이상 친구가 둘은 있어야 해요.", "You need at least two friends at friendship level 1."))); return frame(parts); }
      parts.push(el("p", null, L(`누가 야식값(${BILL.toLocaleString()}원)을 낼까? 친구 둘~넷을 불러요.`, `Who pays for food (₩${BILL.toLocaleString()})? Invite two to four friends.`)));
      const ids = [], box = el("div", "opts"); box.style.cssText = "display:flex;flex-direction:column;gap:6px";
      for (const id of fs.slice(0, 8)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { const k = ids.indexOf(id); if (k >= 0) ids.splice(k, 1); else if (ids.length < 4) ids.push(id); box.querySelectorAll("button").forEach(x => x.style.outline = ids.includes(x.dataset.mate) ? "2px solid #f2cc8f" : ""); }); b.dataset.mate = id; b.style.cssText = "text-align:left;color:#eef2ff"; box.append(b); }
      const go = btn(L("사다리 타기!", "Climb the ladder!"), () => { const r = play(ids); if (!r) return K.toast?.(L("친구를 둘 이상 골라요.", "Pick at least two friends.")); if (r.poor) return K.toast?.(L("지갑이 비었어요...", "Your wallet is empty..."), true); const verdict = r.loser === "me" ? L(`💸 내가 걸렸다! ${r.food[0]} ${BILL.toLocaleString()}원 결제.`, `💸 It's me! Paying ₩${BILL.toLocaleString()} for ${r.food[1]}.`) : L(`💸 ${nm(r.loser)} 당첨! ${r.food[0]} 잘 먹을게.`, `💸 ${nm(r.loser)} pays! Thanks for the ${r.food[1]}.`); const v = el("p", null, verdict); v.style.opacity = 0; v.style.transition = "opacity .4s 2.2s"; frame([el("h2", null, L("🍗 야식 사다리", "🍗 Late-Night Ladder")), draw(r), v, el("p", "sub", L("같이 한 친구 우정 +2, 배부름 +40, XP +20", "+2 friendship each, +40 fullness, +20 XP"))]); requestAnimationFrame(() => requestAnimationFrame(() => { v.style.opacity = 1; })); });
      go.id = "ladder-go"; go.style.cssText = "color:#eef2ff;margin-top:8px";
      parts.push(box, go); frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "dorm" || !isNight() || S.night === nightId()) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#ladder-card")?.remove();
      const box = el("div", "fact"); box.id = "ladder-card";
      const b = btn(L("🍗 야식 사다리 타기", "🍗 Late-night ladder"), () => { K.closeCard?.(); open(); }); b.id = "ladder-open"; box.append(b); row.before(box);
    });
    K.ladder = { open, play, get state() { return S; } };
  });
})();
