/* campus-gigs.js: 💼 캠퍼스 알바. 관악 RPG gigs.js(반복 알바와 미니게임)를 KAIST에 맞게 작게 다시 썼다. 돈 체계가 없으니 번 돈은 기록(통장)으로만 쌓고 보상은 XP.
   - 🍱 학식 배식(식당 건물, 11~14시, 17~19시 반): 주문 순서 기억.  📚 서가 정리(도서관): 청구기호 작은 것부터.
   - ✏️ 과외(기숙사, 14~22시 반): 문제 셋.  📦 캠퍼스 배달(학생회관에서 받아 건물로, 8~23시): 목적지 건물 카드가 열리면 도착, 시간 안이면 덤, 탈것이면 1.5배.
   - 알바마다 하루 횟수 제한(배달 5, 나머지 2). 그 건물 카드에 단추가 붙고, 💼(놀거리)로 목록을 연다. 배달 중이면 목표판에 목적지.
   저장 localStorage "kaist.gigs.v1" {day, n:{}, total, cnt, best:{}, deliv}
   이벤트 "gig" {id, tier, pay}.  API: KRPG.gigs = {open, start(id), pay(id, tier, opt), takeDelivery(), delivery(), GIGS, state}  끄기: ?gigs=0 */
(function () {
  "use strict";
  if (/[?&]gigs=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.gigs.v1";
  const GIGS = {
    serve: { ic: "🍱", n: ["학식 배식", "Cafeteria Shift"], k: "food", max: 2, pay: [8000, 11000, 14000], hours: [[11, 14], [17, 19.5]],
      d: ["줄 선 손님들의 주문 순서를 기억해 식판에 담아요.", "Remember the order of the queue and fill the trays."] },
    shelf: { ic: "📚", n: ["서가 정리", "Shelving Books"], k: "library", max: 2, pay: [7000, 10000, 13000], hours: [[9, 22]],
      d: ["반납 카트의 책을 청구기호가 작은 것부터 꽂아요.", "Shelve returned books from the smallest call number up."] },
    tutor: { ic: "✏️", n: ["과외", "Tutoring"], k: "dorm", max: 2, pay: [15000, 21000, 27000], hours: [[14, 22.5]],
      d: ["기숙사 스터디룸에서 고등학생과 문제 셋을 풀어요.", "Solve three problems with a high schooler in the dorm study room."] },
    deliv: { ic: "📦", n: ["캠퍼스 배달", "Campus Delivery"], code: "W2", max: 5, hours: [[8, 23]],
      d: ["학생회관 택배실에서 상자를 받아 건물로 날라요. 멀수록 많이 받아요.", "Pick up a parcel at the Student Union and carry it to a building. Farther pays more."] }
  };
  const ORDER = ["serve", "shelf", "tutor", "deliv"];
  let S = { day: -1, n: {}, total: 0, cnt: 0, best: {}, deliv: null };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, n: s.n || {}, best: s.best || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const won = n => L(Math.round(n).toLocaleString() + "원", "₩" + Math.round(n).toLocaleString());
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  K.onBuilt(function () {
    const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
    const hour = () => K.clock?.hour ?? new Date().getHours();
    const sync = () => { const d = day(); if (S.day !== d) { S.day = d; S.n = {}; save(); } };
    const bname = B => B ? L(B.b.n || B.b.d, B.b.en || B.b.n || B.b.d) : "";
    const byCode = code => (K.buildings || []).find(B => B.b.d === code);
    const openNow = g => g.hours.some(([a, b]) => hour() >= a && hour() < b);
    const hoursText = g => g.hours.map(([a, b]) => `${Math.floor(a)}:${a % 1 ? "30" : "00"}~${Math.floor(b)}:${b % 1 ? "30" : "00"}`).join(", ");
    const fits = (g, B) => !!B && (g.code ? B.b.d === g.code : B.b.k === g.k);
    // 지금 서 있는 곳(건물 8m 안) 건물들, 가까운 순
    function nearList() {
      const p = K.player?.pos; if (!p) return [];
      return (K.buildingsNear ? K.buildingsNear(p.x, p.z, 60) : K.buildings || []).map(B => [B, K.distToBuilding(B, p.x, p.z)]).filter(o => o[1] < 8).sort((a, b) => a[1] - b[1]).map(o => o[0]);
    }
    const here = () => { const l = nearList(); return l.find(B => B.b.d) || l[0] || null; };
    const fitsHere = g => nearList().some(B => fits(g, B));
    const left = id => GIGS[id].max - (S.n[id] | 0);

    let dialog = null, game = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#gigs .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#gigs .say{background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.55}#gigs ul{list-style:none;padding:0;margin:6px 0}#gigs li{padding:9px 11px;margin:0 0 6px;border-radius:10px;background:#1d2a3e;font-size:14px}#gigs li .t{display:flex;justify-content:space-between;gap:8px;align-items:center}#gigs li small{display:block;color:#9fb3c8;margin-top:3px;line-height:1.45}"
      + "#gigs .opts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#gigs .opts.col{flex-direction:column}#gigs .opts.col button{text-align:left}#gigs .big{font-size:30px;letter-spacing:6px;text-align:center;margin:10px 0;min-height:40px}#gigs .opts button.used{opacity:.35}";
    document.head.append(css);
    function frame(parts, keep) {
      if (!dialog) {
        dialog = el("dialog", "album"); dialog.id = "gigs"; dialog.setAttribute("aria-labelledby", "gigs-title");
        dialog.addEventListener("click", e => { if (e.target === dialog && !game) dialog.close(); });
        dialog.addEventListener("close", () => { game = null; });
        document.body.append(dialog);
      }
      if (!keep) { const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row); }
      dialog.replaceChildren(...parts); dialog.scrollTop = 0; if (!dialog.open) dialog.showModal();
    }
    const title = () => { const h = el("h2", null, "💼 " + L("캠퍼스 알바", "Campus Jobs")); h.id = "gigs-title"; return h; };

    function open(msg) {
      sync();
      const parts = [title(), el("p", "sub", L(`지금까지 ${S.cnt}번 일해서 통장에 ${won(S.total)}. 알바마다 하루 횟수가 정해져 있어요.`, `${S.cnt} shifts so far, ${won(S.total)} in the bank. Each job has a daily limit.`))];
      if (msg) parts.push(el("p", "say", msg));
      const dv = delivery();
      if (dv) parts.push(el("p", "say", "📦 " + L(`배달 중: ${dv.name}까지, 남은 시간 ${Math.max(0, Math.ceil(dv.leftSec))}초. 건물에 닿아 카드가 열리면 끝나요.`, `Delivering to ${dv.name}, ${Math.max(0, Math.ceil(dv.leftSec))}s left. It completes when that building's card opens.`)));
      const ul = el("ul");
      for (const id of ORDER) {
        const g = GIGS[id], li = el("li"), t = el("div", "t"), ok = fitsHere(g), lf = left(id), on = openNow(g);
        t.append(el("span", null, `${g.ic} ${P(g.n)}`), el("span", "sub", L(`오늘 남은 ${lf}/${g.max}`, `Left today ${lf}/${g.max}`)));
        const where = g.code ? bname(byCode(g.code)) : L({ food: "식당 건물", library: "도서관", dorm: "기숙사" }[g.k], { food: "a cafeteria building", library: "the library", dorm: "a dorm" }[g.k]);
        li.append(t, el("small", null, P(g.d) + " " + L(`${where}, ${hoursText(g)}.`, `At ${where}, ${hoursText(g)}.`)));
        if (S.best[id]) li.append(el("small", null, L(`최고 ${["", "보통", "잘함", "완벽"][S.best[id]]}`, `Best: ${["", "okay", "good", "perfect"][S.best[id]]}`)));
        const o = el("div", "opts");
        if (id === "deliv" && dv) o.append(btn("🧭 " + L("목적지 안내", "Guide to drop-off"), () => { dialog.close(); K.gwanakUI?.guideToStop?.({ x: dv.x, z: dv.z, name: dv.name, en: dv.en }); }));
        else if (ok && lf > 0 && on) { const b = btn("▶ " + L("일 시작", "Start"), () => start(id)); b.dataset.gig = id; o.append(b); }
        else if (!ok) {
          const tgt = g.code ? byCode(g.code) : nearestOf(g);
          if (tgt) o.append(btn("📍 " + bname(tgt), () => { dialog.close(); K.gwanakUI?.guideToStop?.({ x: tgt.c[0], z: tgt.c[1], name: bname(tgt), en: tgt.b.en || tgt.b.n }); }));
        } else o.append(el("span", "sub", lf <= 0 ? L("오늘 몫은 다 했어요.", "Done for today.") : L("지금은 근무 시간이 아니에요.", "Not working hours now.")));
        li.append(o); ul.append(li);
      }
      parts.push(ul); frame(parts);
    }
    function nearestOf(g) {
      const p = K.player?.pos; if (!p) return null; let best = null, bd = 1e9;
      for (const B of K.buildings || []) if (fits(g, B) && B.b.d) { const d = Math.hypot(B.c[0] - p.x, B.c[1] - p.z); if (d < bd) { bd = d; best = B; } }
      return best;
    }

    // 정산: tier 1~3
    function pay(id, tier, opt = {}) {
      sync(); const g = GIGS[id]; if (!g) return null;
      tier = Math.max(1, Math.min(3, tier | 0));
      let amt = opt.amount != null ? opt.amount : g.pay[tier - 1];
      if (id === "serve" && (hour() >= 12 && hour() < 13)) amt = Math.round(amt * 1.2 / 100) * 100;
      const gb = K.bag?.bonus?.("gig") || 0; if (gb) amt = Math.round(amt * (1 + gb) / 100) * 100;
      S.n[id] = (S.n[id] | 0) + 1; S.cnt++; S.total += amt; S.best[id] = Math.max(S.best[id] | 0, tier); save();
      const xp = Math.max(8, Math.round(amt / 500));
      K.rpg?.addXP?.(xp, L("알바", "Part-time job"));
      K.emit("gig", { id, tier, pay: amt });
      return { amt, xp, tier };
    }
    function done(id, tier, line, opt) {
      const r = pay(id, tier, opt); game = null; if (!r) return;
      const praise = [null, L("그럭저럭 끝냈어요.", "You got through it."), L("손이 빨라요!", "Quick hands!"), L("완벽해요. 다음에도 부탁해요!", "Perfect. Please come back!")][r.tier];
      open(`${GIGS[id].ic} ${line ? line + " " : ""}${praise} ${won(r.amt)}, +${r.xp} XP`);
    }

    function start(id) {
      sync(); const g = GIGS[id]; if (!g) return false;
      if (left(id) <= 0) { open(L("오늘 몫은 다 했어요. 내일 또 와요.", "That's all for today. Come back tomorrow.")); return false; }
      if (!openNow(g)) { open(L("지금은 근무 시간이 아니에요.", "It's not working hours.")); return false; }
      if (!fitsHere(g)) { open(L("그 일을 하는 건물 앞으로 가야 해요.", "Go to the building for that job first.")); return false; }
      if (id === "deliv") return takeDelivery();
      ({ serve: memory, shelf: shelve, tutor: quiz })[id]();
      return true;
    }

    // 🍱 기억 놀이: 다섯 주문을 보고 순서대로
    function memory() {
      const pool = ["🍚", "🍲", "🥗", "🍗", "🥟", "🍜"], seq = Array.from({ length: 5 }, () => pool[rnd(pool.length)]);
      game = { id: "serve", seq, got: [] };
      const show = el("p", "big", seq.join(" "));
      frame([title(), el("p", "sub", L("주문 순서를 외우세요. 곧 가려져요.", "Memorize the orders. They'll be hidden soon.")), show], true);
      setTimeout(() => {
        if (!game || game.id !== "serve") return;
        const mine = el("p", "big", "_ _ _ _ _"), o = el("div", "opts");
        const pick = f => {
          game.got.push(f); mine.textContent = game.got.join(" ") + " _".repeat(5 - game.got.length);
          if (game.got.length >= 5) { const ok = game.got.filter((x, i) => x === seq[i]).length; done("serve", ok >= 5 ? 3 : ok >= 3 ? 2 : 1, L(`주문 ${ok}/5 맞음.`, `${ok}/5 orders right.`)); }
        };
        pool.forEach(f => { const b = btn(f, () => pick(f)); b.dataset.food = f; o.append(b); });
        frame([title(), el("p", "sub", L("손님 순서대로 담으세요.", "Serve in queue order.")), mine, o], true);
      }, game.wait = /[?&]gigfast\b/.test(location.search) ? 50 : 2800);
    }
    // 📚 청구기호 순서
    function shelve() {
      const nums = new Set(); while (nums.size < 6) nums.add((rnd(900) + 100) + "." + rnd(10));
      const list = [...nums], sorted = list.slice().sort((a, b) => parseFloat(a) - parseFloat(b));
      game = { id: "shelf", sorted, i: 0, miss: 0 };
      const o = el("div", "opts"), msg = el("p", "sub", L("작은 번호부터 눌러 꽂으세요.", "Tap from the smallest number up."));
      shuffle(list).forEach(n => {
        const b = btn("📕 " + n, () => {
          if (!game || b.classList.contains("used")) return;
          if (n === game.sorted[game.i]) { b.classList.add("used"); game.i++; if (game.i >= 6) done("shelf", game.miss === 0 ? 3 : game.miss <= 2 ? 2 : 1, L(`틀린 것 ${game.miss}번.`, `${game.miss} mistakes.`)); }
          else { game.miss++; msg.textContent = L(`앗, 더 작은 번호가 있어요. (틀림 ${game.miss})`, `Oops, there's a smaller one. (miss ${game.miss})`); }
        });
        b.dataset.call = n; o.append(b);
      });
      frame([title(), msg, o], true);
    }
    // ✏️ 과외 문제 셋
    function makeQ() {
      const t = rnd(3);
      if (t === 0) { const a = rnd(8) + 12, b = rnd(8) + 11, r = a * b; return { q: L(`${a} × ${b} = ?`, `${a} × ${b} = ?`), a: r, w: [r + 10, r - a, r + b] }; }
      if (t === 1) { const n = rnd(4) + 2, c = rnd(5) + 2; return { q: L(`${c}x^${n}을 미분하면 x^${n - 1} 앞의 수는?`, `Differentiate ${c}x^${n}. Coefficient of x^${n - 1}?`), a: c * n, w: [c, n, c * n + c] }; }
      const v = rnd(6) + 2, s = (rnd(5) + 2) * 10; return { q: L(`초속 ${v}m로 ${s}초 가면 몇 m?`, `At ${v} m/s for ${s} s, how many meters?`), a: v * s, w: [v + s, v * s + 10, v * s / 2] };
    }
    function quiz() {
      game = { id: "tutor", k: 0, ok: 0 }; ask();
    }
    function ask() {
      if (!game || game.id !== "tutor") return;
      if (game.k >= 3) { done("tutor", Math.max(1, game.ok), L(`${game.ok}/3 맞음.`, `${game.ok}/3 right.`)); return; }
      const q = makeQ(), ch = shuffle([q.a, ...[...new Set(q.w.filter(x => x !== q.a))].slice(0, 3)]);
      const o = el("div", "opts col");
      ch.forEach(c => { const b = btn(String(c), () => { if (c === q.a) game.ok++; game.k++; ask(); }); b.dataset.ans = c === q.a ? "1" : "0"; o.append(b); });
      frame([title(), el("p", "sub", L(`문제 ${game.k + 1}/3`, `Problem ${game.k + 1}/3`)), el("p", "say", q.q), o], true);
    }

    // 📦 배달
    function takeDelivery() {
      sync(); if (S.deliv) { open(L("이미 들고 있는 상자가 있어요.", "You're already carrying a parcel.")); return false; }
      const src = byCode("W2") || here(); if (!src) return false;
      const cand = (K.buildings || []).filter(B => B.b.d && B.b.n && B !== src).map(B => ({ B, d: Math.hypot(B.c[0] - src.c[0], B.c[1] - src.c[1]) })).filter(o => o.d > 120 && o.d < 450);
      if (!cand.length) return false;
      const { B, d } = cand[rnd(cand.length)], lim = Math.round(d / 3 + 60);
      S.deliv = { code: B.b.d, x: B.c[0], z: B.c[1], dist: Math.round(d), until: Date.now() + lim * 1000, lim }; save();
      K.toast?.("📦 " + L(`${bname(B)}까지 배달! ${lim}초 안에 가면 덤이 있어요.`, `Deliver to ${bname(B)}! Bonus if you make it within ${lim}s.`), true);
      K.refreshGoals?.();
      if (dialog?.open) dialog.close();
      K.gwanakUI?.guideToStop?.({ x: B.c[0], z: B.c[1], name: bname(B), en: B.b.en || B.b.n });
      return true;
    }
    function delivery() {
      const dv = S.deliv; if (!dv) return null; const B = byCode(dv.code);
      return { ...dv, name: bname(B), en: B?.b?.en || B?.b?.n, leftSec: (dv.until - Date.now()) / 1000 };
    }
    function arrive(code) {
      const dv = S.deliv; if (!dv || code !== dv.code) return;
      S.deliv = null; save();
      const late = Date.now() > dv.until, car = !!K.vehicles?.active;
      let amt = 3000 + dv.dist * 7; if (car) amt *= 1.5; if (!late) amt += 1500; else amt /= 2;
      amt = Math.round(amt / 100) * 100;
      const tier = late ? 1 : Date.now() < dv.until - dv.lim * 500 ? 3 : 2;
      const r = pay("deliv", tier, { amount: amt });
      K.toast?.("📦 " + L(`배달 완료${late ? " (조금 늦음)" : ""}! ${won(r.amt)}, +${r.xp} XP`, `Delivered${late ? " (a bit late)" : ""}! ${won(r.amt)}, +${r.xp} XP`), true);
      K.refreshGoals?.();
    }
    K.on("visit", ({ B } = {}) => {
      const code = B?.b?.d; if (!code) return;
      arrive(code); sync();
      const card = document.getElementById("card"), row = card?.querySelector(".row");
      if (!row || card.hidden) return;
      card.querySelector("#gig-card")?.remove();
      const ids = ORDER.filter(id => fits(GIGS[id], B) && left(id) > 0 && openNow(GIGS[id]) && !(id === "deliv" && S.deliv));
      if (!ids.length) return;
      const box = el("div", "fact"); box.id = "gig-card";
      const hd = el("strong", null, L("💼 여기서 할 수 있는 알바", "💼 Jobs here")); hd.style.display = "block"; box.append(hd);
      for (const id of ids) { const b = btn(`${GIGS[id].ic} ${P(GIGS[id].n)}`, () => { K.closeCard?.(); open(); start(id); }); b.dataset.gig = id; b.style.margin = "4px 4px 0 0"; box.append(b); }
      row.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const dv = delivery(); if (!dv) return null;
      const s = Math.ceil(dv.leftSec);
      return { ic: "📦", color: "#b5833a", t: L(`배달: ${dv.name}`, `Delivery: ${dv.name}`), m: s > 0 ? L(`남은 시간 ${s}초`, `${s}s left`) : L("늦었지만 아직 받아 줘요", "Late, but they'll still take it"), x: dv.x, z: dv.z, place: dv.name };
    });

    if (K.addButton) K.addButton("gigs", "💼", L("알바", "Jobs"), () => open());
    try { K.dock?.assign?.("gigs", "play"); } catch (e) {}
    K.gigs = { open, start, pay, takeDelivery, delivery, arrive, GIGS, here, get state() { return S; }, get game() { return game; } };
  });
})();
