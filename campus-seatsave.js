/* campus-seatsave.js: 🪑 시험 전날 아침 도서관(E9 학술문화관) 자리 맡아 주기. 학기 11, 24일째(0부터 센 날 % 28) 7~9시, E9 150m.
   - 전날 21시 넘어 친구 둘이나 셋(우정 1단계 이상)이 "내 자리도!" 문자를 보낸다. 친구마다 바라는 게 하나 있다(콘센트, 창가, 조용한 구석).
   - 열람실은 4줄 x 6칸. 왼쪽, 오른쪽 벽 칸은 콘센트, 맨 앞줄은 창가, 맨 뒤 오른쪽 두 칸씩은 구석(조용), 맨 뒤 왼쪽 두 칸은 출입문 옆(시끄러워서 구석 바라는 친구는 싫어함).
   - 7시부터 6분마다 한 자리씩 다른 사람이 앉는다(날마다 순서가 다름). 일찍 갈수록 고를 자리가 많다.
   - 내 자리 먼저, 그다음 친구 차례대로 고른다. 바라는 것 맞으면 2점, 내 자리와 붙어 있으면(좌우, 앞뒤) 1점.
   - layout()과 attrs(i), taken(seed, n)은 순수 함수.
   이벤트 seatSave {score, met, near, mates, first}
   API: KRPG.seatSave = {open(), asks(), pick(i), cur(), layout, attrs, taken, state}  저장 "kaist.seatsave.v1"  끄기 ?seatsave=0, 시험 ?seatsaveany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]seatsave=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.seatsave.v1", ANY = /[?&]seatsaveany=1\b/.test(location.search), R = 4, C = 6;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const NEEDS = { outlet: ["🔌", ["콘센트", "an outlet"], ["\"노트북 배터리가 한 시간도 안 가. 콘센트 꼭!\"", "\"My laptop battery dies in an hour. Outlet, please!\""]], window: ["🪟", ["창가", "a window seat"], ["\"창가 아니면 답답해서 집중이 안 돼.\"", "\"If I'm not by a window I feel boxed in.\""]], quiet: ["🤫", ["조용한 구석", "a quiet corner"], ["\"사람 지나다니는 데 말고, 구석진 데로!\"", "\"Not where people walk by. Somewhere tucked away!\""]] };
  // 순수: 자리 성질
  function attrs(i) { const r = Math.floor(i / C), c = i % C; return { outlet: c === 0 || c === C - 1, window: r === 0, quiet: r === R - 1 && c >= C - 2, door: r === R - 1 && c <= 1 }; }
  const layout = () => Array.from({ length: R * C }, (_, i) => attrs(i));
  const taken = (seed, n) => Array.from({ length: R * C }, (_, i) => i).sort((a, b) => mix(a * 7919 + seed + a) - mix(b * 7919 + seed + b)).slice(0, Math.max(0, Math.min(R * C - 6, n)));
  const adj = (a, b) => { const ra = Math.floor(a / C), ca = a % C, rb = Math.floor(b / C), cb = b % C; return Math.abs(ra - rb) + Math.abs(ca - cb) === 1; };
  const meets = (i, need) => { const a = attrs(i); return need === "quiet" ? a.quiet : !!a[need]; };
  let S = { n: 0, best: 0, ask: null, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, mins = () => Math.floor((K.clock?.minutes ?? 480) % 1440), h = () => K.clock?.hour ?? 8;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isSave = () => ANY || ((d() % 28 === 11 || d() % 28 === 24) && h() >= 7 && h() < 9);
    const near = () => { if (ANY) return true; const p = K.player?.pos, B = (K.buildings || []).find(B => B.b?.d === "E9"); return !!p && !!B && Math.hypot(B.c[0] - p.x, B.c[1] - p.z) < 150; };
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function makeAsk(day) {
      const fs = friends().sort((a, b) => mix("ss" + day + a) - mix("ss" + day + b)).slice(0, 3); if (fs.length < 1) return null;
      const ks = Object.keys(NEEDS);
      return { day, list: fs.map(id => ({ id, need: ks[mix("sn" + day + id) % ks.length] })) };
    }
    const asks = () => { const ok = ANY ? S.ask : (S.ask && S.ask.day === d()); return ok ? S.ask.list : null; };
    K.onFrame?.(() => {
      const t = d() % 28;
      if ((t === 10 || t === 23) && h() >= 21 && (!S.ask || S.ask.day !== d() + 1)) {
        const a = makeAsk(d() + 1); if (!a) return; S.ask = a; save();
        K.toast?.("🪑 " + L(`${a.list.map(x => nm(x.id)).join(", ")}: "내일 시험 전날이잖아. 도서관 자리 좀 맡아 줘!"`, `${a.list.map(x => nm(x.id)).join(", ")}: "Big exam the day after tomorrow. Save me a library seat!"`));
      }
    });
    function begin() {
      if (S.cur || !near() || !isSave() || S.last?.day === d()) return null;
      if (ANY && !S.ask) S.ask = makeAsk(d());
      const list = asks(); if (!list) return null;
      const seed = "ts" + d(), gone = taken(seed, ANY ? 6 : Math.floor((mins() - 420) / 6));
      S.cur = { seed, gone, who: ["me", ...list.map(x => x.id)], need: Object.fromEntries(list.map(x => [x.id, x.need])), seat: {} }; S.ask = null; save();
      return S.cur;
    }
    const cur = () => S.cur;
    function pick(i) {
      const c = S.cur || begin(); if (!c || i < 0 || i >= R * C || c.gone.includes(i) || Object.values(c.seat).includes(i)) return null;
      const who = c.who.find(w => c.seat[w] == null); c.seat[who] = i; save();
      if (c.who.every(w => c.seat[w] != null)) return end();
      return { who };
    }
    function end() {
      const c = S.cur; S.cur = null; S.n++;
      const mates = c.who.filter(w => w !== "me"); let met = 0, nr = 0;
      for (const id of mates) { const ok = meets(c.seat[id], c.need[id]), a = adj(c.seat[id], c.seat.me); if (ok) met++; if (a) nr++; K.bonds?.add?.(id, 1 + (ok ? 1 : 0), "seatsave"); }
      const score = met * 2 + nr; S.best = Math.max(S.best, score);
      S.last = { day: d(), score, met, near: nr, mates, seat: c.seat, need: c.need }; save();
      K.rpg?.addXP?.(20 + score * 8, L("도서관 자리 맡기", "Saving library seats"));
      K.emit("seatSave", { score, met, near: nr, mates, first: S.n === 1 });
      return { done: true, score, met, near: nr };
    }

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "seatsave"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪑 시험 전날 도서관 자리", "🪑 Library seats before the exam")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function grid(c) {
      const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${C},1fr);gap:4px;margin:6px 0`;
      for (let i = 0; i < R * C; i++) {
        const a = attrs(i), owner = Object.keys(c.seat).find(w => c.seat[w] === i), gone = c.gone.includes(i);
        const tag = (a.window ? "🪟" : "") + (a.outlet ? "🔌" : "") + (a.quiet ? "🤫" : "") + (a.door ? "🚪" : "");
        const b = btn(gone ? "👤" : owner ? (owner === "me" ? "🙋" : "📚") : tag || "⬜", () => { const z = pick(i); if (!z) return; if (z.done) note = L(`다 맡았다. 바라는 자리 ${z.met}명, 옆자리 ${z.near}명, ${z.score}점.`, `All saved. ${z.met} got what they wanted, ${z.near} sit next to you. ${z.score} points.`); open(); });
        b.dataset.seat = i; b.disabled = gone || !!owner; b.style.cssText += ";padding:6px 0;min-width:0"; g.append(b);
      }
      return g;
    }
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      let c = S.cur;
      if (!c && near() && isSave() && (asks() || ANY)) c = begin();
      if (c) {
        const next = c.who.find(w => c.seat[w] == null);
        for (const id of c.who.slice(1)) parts.push(el("p", "letter", `${NEEDS[c.need[id]][0]} ${nm(id)}: ${P(NEEDS[c.need[id]][2])}`));
        parts.push(el("p", null, next === "me" ? L("먼저 내 자리를 골라요.", "Pick your own seat first.") : L(`${nm(next)}의 자리를 골라요.`, `Pick a seat for ${nm(next)}.`)));
        parts.push(el("p", "sub", L("🪟 창가 🔌 콘센트 🤫 구석 🚪 출입문 옆 👤 이미 앉음", "🪟 window 🔌 outlet 🤫 corner 🚪 by the door 👤 taken")));
        parts.push(grid(c));
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`자리 맡아 준 날 ${S.n}번, 최고 ${S.best}점`, `${S.n} mornings of seat-saving, best ${S.best}`)));
      if (S.last) parts.push(el("p", null, L(`지난번: 바라는 자리 ${S.last.met}명, 옆자리 ${S.last.near}명`, `Last time: ${S.last.met} got their wish, ${S.last.near} sat next to you`)));
      const a = asks();
      parts.push(el("p", null, a ? L("학술문화관(E9) 열람실에 7~9시 사이에 가요. 일찍 갈수록 빈자리가 많아요.", "Get to the Library (E9) reading room between 7:00 and 9:00. The earlier, the more empty seats.") : L("시험 전날 아침, 친구들이 도서관 자리를 부탁하곤 해요.", "On the morning before exams, friends often ask you to save library seats.")));
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "💺", color: "#9db4d8", t: L("도서관 자리 맡는 중", "Saving seats"), m: L("열람실", "Reading room"), go: open, urgent: true };
      const a = asks(); if (!a || ANY) return null;
      return { ic: "💺", color: "#9db4d8", t: L(`도서관 자리 ${a.length + 1}개 맡기`, `Save ${a.length + 1} library seats`), m: L("학술문화관 7~9시, 일찍 갈수록 좋아요", "Library 7:00-9:00, earlier is better"), go: open, urgent: h() >= 7 };
    });
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== "E9" || !(S.cur || (isSave() && asks()))) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#seatsave-card")?.remove();
      const box = el("div", "fact"); box.id = "seatsave-card";
      const b = el("button", null, L("🪑 친구들 자리 맡기", "🪑 Save seats for friends")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); rw.before(box);
    });
    K.seatSave = { open, asks, pick, cur, layout, attrs, taken, get state() { return S; } };
  });
})();