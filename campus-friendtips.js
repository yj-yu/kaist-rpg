/* campus-friendtips.js: 💡 친구 창의 "이 친구랑 해 보면 좋은 것". 특수 인물과 이야기할 때(specialTalk) 창에 한 줄 묶음을 더한다.
   - 취향 노트(campus-friendnote)에서 알아낸 칸을 활동 힌트로 바꿔 보여 준다: 전골 재료, 목도리 실 색, 영화 장르와 팝콘, 매운맛, 좋아하는 선물.
   - 아직 모르는 칸이 있으면 "같이 놀면 알게 돼요" 한 줄. 친구 꿈 이야기가 진행 중이면 그 단계도 한 줄.
   - 힌트는 최대 셋. 아무것도 모르면 짧은 안내만.
   API: KRPG.friendTips = {tips(id)}  끄기 ?friendtips=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]friendtips=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  K.onBuilt(() => {
    function tips(id) {
      const kn = K.friendNote?.known?.(id) || {}, out = [];
      const ING = K.hotpot?.ING, COL = K.knit?.COLORS, G = K.bonds?.GIFTS;
      if (kn.pot && ING?.[kn.pot]) out.push(["🍲", L(`전골엔 ${ING[kn.pot][0]} ${jo(ING[kn.pot][1][0], "을", "를")} 꼭 넣기`, `Put ${P(ING[kn.pot][1]).toLowerCase()} ${ING[kn.pot][0]} in the hotpot`)]);
      if (kn.glaze && COL?.[kn.glaze]) out.push(["🧶", L(`목도리 실은 ${COL[kn.glaze][0]} ${P(COL[kn.glaze][1])}`, `Knit their scarf in ${P(COL[kn.glaze][1]).toLowerCase()} ${COL[kn.glaze][0]}`)]);
      if (kn.gift && G?.[kn.gift]) out.push(["🎁", L(`선물은 ${G[kn.gift][0]} ${P(G[kn.gift][1])}`, `Gift idea: ${G[kn.gift][0]} ${P(G[kn.gift][1])}`)]);
      if (kn.fday && K.friendDay?.WAYS?.[kn.fday]) { const W = K.friendDay.WAYS[kn.fday]; out.push(["🎉", L(`기념일엔 ${W[0]} ${P(W[1])}`, `On anniversaries: ${W[0]} ${P(W[1]).toLowerCase()}`)]); }
      if (kn.genre) out.push(["🎬", L("영화관에 같이 가면 좋아하는 장르를 이미 알아요", "You already know their movie genre for the cinema")]);
      if (kn.spicy != null) out.push(["🌶️", kn.spicy ? L("맛 도장은 매운 집으로", "Pick the spicy spots for the taste stamps") : L("맛 도장은 순한 집으로", "Pick the mild spots for the taste stamps")]);
      const tips = out.slice(0, 3);
      const all = K.friendNote?.KEYS ? Object.keys(K.friendNote.KEYS).length : 0, got = Object.keys(kn).length;
      if (all && got < all) tips.push(["📒", L(`아직 모르는 취향 ${all - got}칸. 같이 놀면 알게 돼요.`, `${all - got} tastes still unknown. Hang out to find out.`)]);
      const dreams = [[K.popupCafe?.state, "☕", ["팝업 카페", "Pop-up cafe"]], [K.friendRun?.state, "🏅", ["10km 도전", "10K challenge"]], [K.citySong?.state, "🎧", ["도시 노래", "City song"]]];
      for (const [st, ic, n] of dreams) if (st?.id === id && !st.done) tips.push([ic, L(`같이 하는 중: ${n[0]}. 목표판을 봐요.`, `In progress together: ${n[1]}. Check the goal board.`)]);
      return tips;
    }
    function row(id) {
      const dlg = document.getElementById("specials"); if (!dlg?.open || !id) return;
      dlg.querySelector("#friendtips-row")?.remove();
      const met = (K.specials?.list?.() || []).find(s => s.id === id)?.met; if (!met) return;
      const t = tips(id); if (!t.length) return;
      const box = document.createElement("div"); box.id = "friendtips-row"; box.className = "fact";
      const h = document.createElement("div"); h.textContent = L("💡 이 친구랑 해 보면 좋은 것", "💡 Things to try with this friend"); box.append(h);
      for (const [ic, s] of t) { const p = document.createElement("div"); p.className = "tag"; p.textContent = `${ic} ${s}`; box.append(p); }
      const hr = dlg.querySelector("#hangout-row"), g = dlg.querySelector("#bond-gift"), r = dlg.querySelector(".row");
      if (hr) hr.after(box); else if (g) g.after(box); else if (r) r.before(box); else dlg.append(box);
    }
    K.on("specialTalk", e => setTimeout(() => row(e?.id), 80));
    K.friendTips = { tips };
  });
})();
