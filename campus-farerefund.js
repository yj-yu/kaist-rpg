/* campus-farerefund.js: 🎫 청년 교통비 환급. 한 달에 시내버스와 지하철을 열다섯 번 넘게 타면 다음 달 첫날 그달 낸 요금의 30%를 돌려받는다(셈은 60번까지).
   - 탄 횟수는 busRide(버스, 지하철만), 요금은 wallet 이벤트에서 "버스:", "지하철:"로 시작하는 지출을 더하고 "버스 요금 환불"은 뺀다.
   - 달 마지막 이레 동안 열다섯 번이 안 됐으면 목표판에 "몇 번 더 타면 환급" 줄.
   - 지난 달 기록 여섯은 '나의 기록'처럼 창에서 본다(목표판 줄 눌러 열기).
   이벤트 fareRefund {month, rides, fare, back}
   API: KRPG.fareRefund = {open(), settle(), cur(), state}  저장 "kaist.farerefund.v1"  끄기 ?farerefund=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]farerefund=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.farerefund.v1", NEED = 15, CAP = 60, RATE = 0.3;
  let S = { mk: null, rides: 0, fare: 0, past: [] };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, past: o.past || [] }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const won = n => (K.wallet?.won ? K.wallet.won(n) : n + "");

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || { year: 2026, month: 3, date: 2 };
    const mkey = () => `${cal().year}-${cal().month}`;
    const dim = () => { const c = cal(); return new Date(c.year, c.month, 0).getDate(); };
    if (S.mk == null) { S.mk = mkey(); save(); }
    function settle() {
      if (S.mk === mkey()) return null;
      const rides = Math.min(S.rides, CAP), ok = S.rides >= NEED;
      const per = S.rides ? S.fare / S.rides : 0, back = ok ? Math.round(per * rides * RATE / 10) * 10 : 0;
      const rec = { month: S.mk, rides: S.rides, fare: S.fare, back };
      S.past.unshift(rec); S.past.length = Math.min(S.past.length, 6);
      S.mk = mkey(); S.rides = 0; S.fare = 0; save();
      if (back > 0) {
        K.wallet?.earn?.(back, L("청년 교통비 환급", "Youth transit refund"));
        K.toast?.(L(`🎫 지난달 대중교통 ${rec.rides}번. 교통비 ${won(back)}을 돌려받았다.`, `🎫 ${rec.rides} transit rides last month. ${won(back)} refunded.`), true);
      }
      K.emit("fareRefund", rec); K.refreshGoals?.();
      return rec;
    }
    K.on("busRide", e => { if (!e || (e.mode !== "bus" && e.mode !== "subway")) return; settle(); S.rides++; save(); });
    K.on("wallet", e => {
      const w = String(e?.why || ""), n = +e?.n || 0;
      if (n < 0 && /^(버스|지하철|Bus|Metro)\s*:/.test(w)) { S.fare += -n; save(); }
      else if (n > 0 && /버스 요금 환불|Bus fare refund/.test(w)) { S.fare = Math.max(0, S.fare - n); save(); }
    });
    let tick = 0;
    K.onFrame(dt => { tick += dt; if (tick < 8) return; tick = 0; settle(); });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const left = dim() - cal().date; if (left > 6 || S.rides >= NEED || S.rides === 0) return null;
      return { ic: "🎫", color: "#6fb1d6", t: L("교통비 환급", "Transit refund"), m: L(`이번 달 ${S.rides}/${NEED}번, ${NEED - S.rides}번 더 타면 30% 환급 (${left + 1}일 남음)`, `${S.rides}/${NEED} rides this month. ${NEED - S.rides} more for a 30% refund (${left + 1} days left)`), go: () => open(), later: true };
    });
    let dialog = null;
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "farerefund"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🎫 청년 교통비 환급", "🎫 Youth transit refund")),
        el("p", null, L(`한 달에 버스와 지하철을 ${NEED}번 넘게 타면 다음 달 첫날 낸 요금의 30%를 돌려받아요(${CAP}번까지).`, `Ride buses and the subway ${NEED}+ times a month and get 30% of fares back on the 1st (up to ${CAP} rides).`)),
        el("p", "say", L(`이번 달: ${S.rides}번, 요금 ${won(S.fare)}`, `This month: ${S.rides} rides, ${won(S.fare)} in fares`))];
      for (const r of S.past) parts.push(el("p", null, L(`${r.month}: ${r.rides}번, ${won(r.fare)}${r.back ? `, 환급 ${won(r.back)}` : ", 환급 없음"}`, `${r.month}: ${r.rides} rides, ${won(r.fare)}${r.back ? `, refunded ${won(r.back)}` : ", no refund"}`)));
      const r = el("div", "row"); const b = el("button", null, L("닫기", "Close")); b.type = "button"; b.onclick = () => dialog.close(); r.append(b); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.fareRefund = { open, settle, cur: () => ({ month: S.mk, rides: S.rides, fare: S.fare }), get state() { return S; } };
  });
})();
