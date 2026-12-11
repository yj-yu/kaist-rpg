/* campus-wallet.js: 💳 지갑. 알바(campus-gigs.js)로 번 돈과 처음 받는 용돈을 합쳐 쓸 수 있는 돈으로 만든다.
   잔액 = 용돈 30,000원 + 알바 누적(K.gigs.state.total) + 다른 수입(earn) - 쓴 돈(spend). 알바 기록은 그대로 두고 여기서만 뺀다.
   저장 localStorage "kaist.wallet.v1" {spent, extra, log:[[시각, 금액, 사유]]} (최근 20개)
   API: KRPG.wallet = {balance(), spend(n, why) → bool, earn(n, why), won(n), state}  이벤트 "wallet" {n, why} */
(function () {
  "use strict";
  const K = window.KRPG, L = (a, b) => I18N.L(a, b);
  const KEY = "kaist.wallet.v1", ALLOWANCE = 30000;
  let S = { spent: 0, extra: 0, log: [] };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, log: s.log || [] }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const won = n => L(Math.round(n).toLocaleString() + "원", "₩" + Math.round(n).toLocaleString());
  const balance = () => ALLOWANCE + (K.gigs?.state?.total || 0) + S.extra - S.spent;
  const note = (n, why) => { S.log.unshift([Date.now(), n, why || ""]); S.log.length = Math.min(S.log.length, 20); save(); K.emit?.("wallet", { n, why }); };
  K.wallet = {
    balance, won,
    spend(n, why) { n = Math.max(0, Math.round(n)); if (balance() < n) return false; S.spent += n; note(-n, why); return true; },
    earn(n, why) { n = Math.max(0, Math.round(n)); S.extra += n; note(n, why); },
    get state() { return S; }
  };
})();
