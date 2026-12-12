/* campus-transitpoints.js: 🎟️ 대중교통 마일리지. 버스, 지하철을 타면 10점, 타슈는 15점. 버스 창(transitHooks)에서 점수로 물건을 바꾼다.
   - 100점 아메리카노, 150점 컵라면 두 개, 250점 학생 교통카드(없을 때만), 400점 기사님께 감사 편지(XP 150).
   - 택시는 점수가 없다. 게임 속 점수일 뿐 실제 교통 카드사와는 상관없다.
   이벤트 transitPoints {n, total}, transitRedeem {id}
   API: KRPG.transitPoints = {points(), redeem(id), state, REWARDS}  저장 "kaist.tpoints.v1" {pts, total, got:{}}  끄기 ?tpoints=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]tpoints=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.tpoints.v1";
  let S = { pts: 0, total: 0, got: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, got: o.got || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const GAIN = { bus: 10, subway: 10, bike: 15 };
  const REWARDS = [
    { id: "coffee", cost: 100, ic: "☕", n: ["아메리카노", "Americano"], give: K => K.bag?.add?.("coffee", 1) },
    { id: "ramen", cost: 150, ic: "🍜", n: ["컵라면 두 개", "Two cup ramens"], give: K => K.bag?.add?.("ramen", 2) },
    { id: "tcard", cost: 250, ic: "💳", n: ["학생 교통카드", "Student transit card"], once: true, ok: K => !K.bag?.state?.inv?.tcard && K.bag?.state?.eq?.card !== "tcard", give: K => K.bag?.add?.("tcard", 1) },
    { id: "xp", cost: 400, ic: "✉️", n: ["기사님께 감사 편지 쓰기(XP 150)", "Write the drivers a thank-you note (150 XP)"], give: K => K.rpg?.addXP?.(150, L("기사님께 감사 편지", "Thank-you note to drivers")) }
  ];
  K.onBuilt(() => {
    K.on("busRide", e => {
      const n = GAIN[e?.mode]; if (!n) return;
      S.pts += n; S.total += n; save(); K.emit("transitPoints", { n, total: S.total });
    });
    function redeem(id) {
      const r = REWARDS.find(x => x.id === id); if (!r || S.pts < r.cost) return false;
      if (r.ok && !r.ok(K)) return false;
      S.pts -= r.cost; S.got[id] = (S.got[id] || 0) + 1; save();
      r.give(K); K.toast?.(`🎟️ ${r.ic} ` + L(`마일리지로 ${r.n[0]}!`, `Redeemed: ${r.n[1]}!`));
      K.emit("transitRedeem", { id }); return true;
    }
    (K.transitHooks = K.transitHooks || []).push((parts, here, ui) => {
      const box = ui.el("div", "say"); box.id = "tpoints-row";
      box.append(ui.el("div", null, "🎟️ " + L(`대중교통 마일리지 ${S.pts}점 (버스, 지하철 10점, 타슈 15점)`, `Transit mileage: ${S.pts} pts (bus, metro 10, Tashu 15)`)));
      const wrap = ui.el("div"); wrap.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;margin-top:6px";
      for (const r of REWARDS) {
        if (r.ok && !r.ok(K) && r.once) continue;
        const b = ui.btn(`${r.ic} ${P(r.n)} ${r.cost}`, () => { if (redeem(r.id)) { ui.close(); K.transit?.open?.(); } });
        b.dataset.reward = r.id; b.disabled = S.pts < r.cost; wrap.append(b);
      }
      box.append(wrap); parts.push(box);
    });
    K.transitPoints = { points: () => S.pts, redeem, get state() { return S; }, REWARDS };
  });
})();
