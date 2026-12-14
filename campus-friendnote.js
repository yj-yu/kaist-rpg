/* campus-friendnote.js: 📒 친구 취향 노트(휴대폰 앱). 같이 놀면서 알게 된 친구 취향이 친구마다 한 장씩 쌓인다.
   - 매운맛(대전의 맛 도장에서 같이 먹으면 알게 됨), 영화 장르, 팝콘 맛, 영화 뒤 수다 주제, 좋아하는 유약 색(그릇 선물), 좋아하는 선물(인연 선물),
     사는 동네(동네 마주침), 새해 소원(해돋이를 같이 보면), 잔치에서 좋아하는 것(동네 잔치에 같이 가면), 일기 주제, 모닥불 이야기(캠핑), 전골 재료(전골 모임), 기념일 축하(우정 기념일), 높은 곳(장태산).
   - 알게 된 칸만 보이고 나머지는 "?"로 남는다. 처음 알게 될 때마다 짧은 알림과 XP 5.
   - 다 채운 친구가 생기면 이벤트 friendNoteFull.
   이벤트 friendNote {id, key}, friendNoteFull {id}
   API: KRPG.friendNote = {open(id), learn(id, key, val), known(id), KEYS, state}  저장 "kaist.friendnote.v1"  끄기 ?friendnote=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]friendnote=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.friendnote.v1";
  const KEYS = {
    spicy: ["🌶️", ["매운맛", "Spice"]],
    genre: ["🎬", ["영화 장르", "Movie genre"]],
    snack: ["🍿", ["팝콘", "Popcorn"]],
    talk: ["💬", ["영화 뒤 수다", "Post-movie talk"]],
    glaze: ["🏺", ["좋아하는 색", "Favorite color"]],
    gift: ["🎁", ["좋아하는 선물", "Favorite gift"]],
    home: ["🏘️", ["사는 동네", "Neighborhood"]],
    wish: ["🌅", ["새해 소원", "New Year wish"]],
    fun: ["🏮", ["잔치에서 좋아하는 것", "Party favorite"]],
    diary: ["📔", ["일기 주제", "Diary topic"]],
    fire: ["🔥", ["모닥불 이야기", "Campfire talk"]],
    pot: ["🍲", ["전골 재료", "Hotpot pick"]],
    fday: ["🎉", ["기념일 축하", "Anniversary style"]],
    carol: ["🎄", ["좋아하는 캐럴", "Favorite carol"]],
    bungeo: ["🐟", ["붕어빵 맛", "Bun filling"]],
    zoo: ["🦒", ["놀이공원 취향", "Theme park pick"]],
    height: ["🌲", ["높은 곳", "Heights"]],
    scent: ["🕯️", ["좋아하는 향", "Favorite scent"]]
  };
  const KK = Object.keys(KEYS);
  let S = { f: {}, full: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { f: o.f || {}, full: o.full || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const VAL = {
      spicy: v => v ? L("매운 거 좋아함", "Loves spicy") : L("순한 맛 파", "Prefers mild"),
      genre: v => P(MOVIE_G[v] || [v, v]),
      snack: v => P(SNACK[v] || [v, v]),
      talk: v => P(TALK[v] || [v, v]),
      glaze: v => P(GLAZE[v] || [v, v]),
      home: v => K.transit?.nameOf?.(v) || v,
      wish: v => P([["💪 건강", "💪 Health"], ["📚 시험 잘 보기", "📚 Acing exams"], ["🍀 행복", "🍀 Happiness"]][v] || [String(v), String(v)]),
      fun: v => P({ yut: ["🎲 윷놀이", "🎲 Yut nori"], song: ["🎤 노래자랑", "🎤 Singing contest"], talk: ["🪑 평상 수다", "🪑 Bench chats"] }[v] || [v, v]),
      bungeo: v => { const F = K.bungeo?.FILLS?.[v]; return F ? `${F[0]} ${P(F[1])}` : String(v); },
      carol: v => { const C = K.xmasEve?.CAROLS?.[v]; return C ? `${C[0]} ${P(C[1])}` : String(v); },
      fday: v => { const W = K.friendDay?.WAYS?.[v]; return W ? `${W[0]} ${P(W[1])}` : String(v); },
      scent: v => { const N = K.candle?.NOTES?.[v]; return N ? `${N[0]} ${P(N[1])}` : String(v); },
      height: v => +v ? L("높은 곳 무서워함", "Scared of heights") : L("높을수록 신남", "The higher the better"),
      zoo: v => { const Z = K.zooDay?.KINDS?.[v]; return Z ? P(Z) : String(v); },
      pot: v => { const I = K.hotpot?.ING?.[v]; return I ? `${I[0]} ${P(I[1])}` : String(v); },
      fire: v => { const T = K.camping?.TOPICS?.[v]; return T ? P(T[0]) : String(v); },
      diary: v => { const T = K.diary?.TOPICS?.[v]; return T ? `${T[0]} ${P(T[1])}` : String(v); },
      gift: v => { const G = K.bonds?.GIFTS?.[v]; return G ? `${G[0]} ${P(G[1])}` : v; }
    };
    const MOVIE_G = { action: ["💥 액션", "💥 Action"], romance: ["💌 로맨스", "💌 Romance"], horror: ["👻 공포", "👻 Horror"], anim: ["🐥 애니메이션", "🐥 Animation"], docu: ["🎥 다큐멘터리", "🎥 Documentary"] };
    const SNACK = { sweet: ["🍯 달콤", "🍯 Sweet"], salty: ["🧂 짭짤", "🧂 Salty"], half: ["🍿 반반", "🍿 Half and half"] };
    const TALK = { scene: ["명장면 얘기", "Best scenes"], ending: ["결말 해석", "Unpacking endings"], next: ["다음 영화 약속", "Planning the next one"] };
    const GLAZE = { celadon: ["🟢 청자색", "🟢 Celadon"], white: ["⚪ 백자색", "⚪ Porcelain white"], brown: ["🟤 갈색", "🟤 Earth brown"], navy: ["🔵 남색", "🔵 Navy"] };
    const known = id => S.f[id] || {};
    function learn(id, key, val) {
      if (!id || !KEYS[key] || val == null) return false;
      const f = S.f[id] = S.f[id] || {};
      if (f[key] === val) return false;
      const first = f[key] == null;
      f[key] = val; save();
      if (first) {
        K.rpg?.addXP?.(5, L("친구 취향", "Friend's taste"));
        K.toast?.(`📒 ${emo(id)} ${nm(id)}: ${KEYS[key][0]} ${VAL[key](val)}`);
        K.emit("friendNote", { id, key });
        if (!S.full[id] && KK.every(k => f[k] != null)) { S.full[id] = 1; save(); K.emit("friendNoteFull", { id }); K.toast?.(L(`📒 ${nm(id)} 취향 노트를 다 채웠어요!`, `📒 You've filled ${nm(id)}'s taste page!`), true); }
      }
      return true;
    }
    // 같이 한 일에서 배우기
    K.on("campTrip", e => { for (const id of e?.likes || []) learn(id, "fire", e.topic); });
    K.on("candle", e => { if (e?.step === "give" && e.score >= 6 && K.candle) { const w = K.candle.friendLike(e.id); learn(e.id, "scent", w.indexOf(Math.max(...w))); } });
    K.on("diaryWrite", e => { if (e?.fav) learn(e.id, "diary", e.topic); });
    K.on("newYearSun", e => { for (const id of e?.ids || []) if (K.newYear?.favWish) learn(id, "wish", K.newYear.favWish(id)); });
    K.on("hoodParty", e => { for (const id of e?.ids || []) if (K.hoodParty?.favFun) learn(id, "fun", K.hoodParty.favFun(id)); });
    K.on("taste", e => { if (!e?.mate || !K.tastes) return; const D = K.tastes.DISHES[e.dish]; if (!D || D[3] <= 0) return; learn(e.mate, "spicy", e.liked ? !!D[4] : !D[4]); });
    K.on("movie", e => {
      if (!e?.mate) return;
      if (e.liked) learn(e.mate, "genre", e.genre);
      if (e.snackOk) learn(e.mate, "snack", e.snack);
      if (e.good && e.talk) learn(e.mate, "talk", e.talk);
    });
    K.on("bagGift", e => { const m = /^pottery_(\w+)$/.exec(e?.item || ""); if (!m || !K.pottery) return; const g = K.pottery.state.glazeOf?.[m[1]]; if (g && K.pottery.favGlaze(e.id) === g) learn(e.id, "glaze", g); });
    K.on("bondGift", e => { if (e?.liked) learn(e.id, "gift", e.kind); });
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "friendnote"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(id) {
      const parts = [el("h2", null, L("📒 친구 취향 노트", "📒 Friend taste notes"))];
      const met = (K.specials?.list?.() || []).filter(s => s.met).map(s => s.id);
      if (id) {
        const f = known(id);
        parts.push(el("p", "sub", `${emo(id)} ${nm(id)}`));
        for (const k of KK) { const c = el("div", "fact", `${KEYS[k][0]} ${P(KEYS[k][1])}: ${f[k] != null ? VAL[k](f[k]) : "?"}`); c.dataset.key = k; parts.push(c); }
        parts.push(el("p", "sub", L("같이 맛집, 영화, 선물을 하다 보면 알게 돼요. 아는 취향은 고를 때 💡로 보여요.", "You'll learn more eating out, seeing movies and giving gifts together. Known tastes show as 💡 when you choose.")));
        const back = btn(L("← 목록", "← List"), () => open()); parts.push(back);
      } else {
        if (!met.length) parts.push(el("p", null, L("아직 아는 친구가 없어요.", "You don't know anyone yet.")));
        for (const m of met) { const n = KK.filter(k => known(m)[k] != null).length; const b = btn(`${emo(m)} ${nm(m)}  ${n}/${KK.length}${S.full[m] ? " ⭐" : ""}`, () => open(m)); b.dataset.friend = m; b.style.cssText += ";display:block;margin:3px 0;text-align:left"; parts.push(b); }
      }
      frame(parts);
    }
    K.friendNote = { open, learn, known, KEYS, get state() { return S; } };
  });
})();
