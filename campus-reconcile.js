/* 라이벌의 화해: 다툼 중재(campus-spats.js)에서 같은 두 사람의 다툼을 공평하게 두 번 풀어 주면 둘이 화해한다.
   화해하면 인맥 관계(K.bonds.edges)에서 둘 사이가 라이벌이 아니라 친구로 바뀌고(모임, 쪽지 심부름 문구도 따라 바뀜), 둘 다 우정 +5, XP 80.
   이벤트 reconcile {a, b}
   API: KRPG.reconcile = {done(a,b), state}  저장 localStorage "kaist.reconcile.v1" {fair:{"a|b":n}, done:{"a|b":1}} */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]reconcile=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.reconcile.v1", NEED = 2;
  let S = { fair: {}, done: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { fair: o.fair || {}, done: o.done || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const key = (a, b) => [a, b].sort().join("|");
  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id;
    const wa = w => { const c = (w || "").charCodeAt((w || "").length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? "과" : "와"); };
    K.on("spatResolved", e => {
      if (!e?.a || !e?.b || e.how !== 0) return;
      const k = key(e.a, e.b); if (S.done[k]) return;
      S.fair[k] = (S.fair[k] || 0) + 1; save();
      if (S.fair[k] < NEED) return;
      S.done[k] = 1; save();
      K.bonds?.add?.(e.a, 5, "reconcile"); K.bonds?.add?.(e.b, 5, "reconcile");
      K.rpg?.addXP?.(80, L("라이벌의 화해", "Rivals reconciled"));
      setTimeout(() => K.toast?.("🕊️ " + L(`${wa(nm(e.a))} ${nm(e.b)}, 이제 라이벌이 아니라 친구래요. 둘 다 '네가 공평해서'라고 해요. +80 XP`, `${nm(e.a)} and ${nm(e.b)} aren't rivals anymore. Both say it's because you were fair. +80 XP`), true), 1500);
      K.emit("reconcile", { a: e.a, b: e.b });
    });
    // 인맥 관계를 감싸 화해한 쌍은 친구로 보이게(원본 자료는 그대로)
    const wrap = () => {
      const B = K.bonds; if (!B?.edges || B.edges.__rc) return;
      const orig = B.edges;
      B.edges = () => orig().map(e => S.done[key(e[0], e[1])] && e[2] === "rival" ? [e[0], e[1], "friend", L(`예전엔 라이벌이었다. 지금은 서로 '그때 내가 이겼지'라며 웃는 친구.`, "Former rivals. Now friends who laugh, each insisting they won back then."), "Former rivals. Now friends who laugh, each insisting they won back then."] : e);
      B.edges.__rc = 1;
    };
    wrap(); setTimeout(wrap, 2000);
    K.reconcile = { done: (a, b) => !!S.done[key(a, b)], get state() { return S; } };
  });
})();
