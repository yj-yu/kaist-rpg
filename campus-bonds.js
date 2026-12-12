/* campus-bonds.js: 🤝 인맥. 특수 인물 25명과 나 사이의 우정 점수, 그리고 인물끼리의 관계망(content/bonds.json, 친구, 라이벌, 선후배 등 30줄).
   - 우정 점수 = 특수 인물 친밀도(K.specials.state.aff) x4 + 여기서 쌓은 점수(선물, 나들이 "bond" 이벤트, 함께 장면, 소개).
     단계: 아는 사이 0, 친한 사이 15, 단짝 40, 절친 70. 단계가 오르면 XP와 토스트, 이벤트 "bondLevel" {id, lv}.
   - 선물: 특수 인물 창에 🎁 줄이 붙는다. 하루 한 사람에 한 번, 지갑에서 산다. 좋아하는 것이면 +12, 아니면 +5.
   - 관계망: 친한 사이가 되면 그 사람의 관계가 보인다. 아는 사람이 안 만난 사람을 소개해 줄 수 있고(만나면 +10), 두 사람 모두와 친한 사이면 셋이 함께하는 장면(라이벌이면 편들기).
   저장 localStorage "kaist.bonds.v1" {pts:{}, lv:{}, gift:{}, intro:{}, scene:{}}
   API: KRPG.bonds = {open, score(id), level(id), give(id, kind), scene(i), edges(), known(i), load, state}  끄기: ?bonds=0 */
(function () {
  "use strict";
  if (/[?&]bonds=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.bonds.v1";
  let S = { pts: {}, lv: {}, gift: {}, intro: {}, scene: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) for (const k of Object.keys(S)) S[k] = s[k] || {}; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  let D = null;
  const load = () => D ? Promise.resolve(D) : fetch("content/bonds.json").then(r => r.json()).then(d => (D = d));
  const LV = [[0, ["아는 사이", "Acquaintance"], "🙂"], [15, ["친한 사이", "Friend"], "😊"], [40, ["단짝", "Close friend"], "😄"], [70, ["절친", "Best friend"], "💛"]];
  const GIFTS = { coffee: ["☕", ["캔커피", "Canned coffee"], 3000], snack: ["🍪", ["과자 꾸러미", "Snack pack"], 2000], meal: ["🍱", ["도시락", "Lunch box"], 6000], book: ["📕", ["작은 책", "Paperback"], 8000], flower: ["💐", ["꽃 한 다발", "Flowers"], 5000], gadget: ["🔋", ["보조 배터리", "Power bank"], 7000] };
  const SCENE = {
    friend: [["{a}와 {b}가 같이 밥 먹자고 불렀다. 둘이 옛날 얘기로 웃는 사이 너도 어느새 끼어 있다.", "{a} and {b} invite you to lunch. Somewhere between their old stories, you become part of the group."]],
    lab: [["{a}와 {b}의 연구실 회식에 초대받았다. 실험 얘기 금지라는 규칙은 오 분 만에 깨졌다.", "You're invited to {a} and {b}'s lab dinner. The 'no research talk' rule lasts five minutes."]],
    senior: [["{a}가 {b}를 데리고 와서 말한다. \"얘 좀 잘 챙겨 줘.\" 이제 너도 이 줄에 들어왔다.", "{a} brings {b} along: \"Look after this one.\" Now you're part of the chain."]],
    team: [["{a}와 {b}의 팀 회의에 일일 팀원으로 앉았다. 네 아이디어 하나가 화이트보드에 남았다.", "You sit in on {a} and {b}'s team meeting. One of your ideas stays on the whiteboard."]],
    club: [["{a}와 {b}의 동아리 방에서 밤늦게까지 사진을 골랐다. 삼각대는 여전히 하나다.", "You stay late in {a} and {b}'s club room picking photos. Still one tripod."]],
    student: [["{b}가 {a}에게 질문하는 자리에 같이 앉았다. 듣다 보니 너도 하나 배웠다.", "You join while {a} answers {b}'s questions. You learn something too."]],
    rival: [["{a}와 {b}가 또 맞붙었다. 둘 다 너를 쳐다본다. 누구 편을 들까?", "{a} and {b} are at it again. Both look at you. Whose side are you on?"]]
  };

  K.onBuilt(function () {
    load().catch(() => {});
    const sp = () => K.specials;
    const info = id => sp()?.info?.(id);
    const score = id => ((sp()?.state?.aff || {})[id] || 0) * 4 + (S.pts[id] || 0);
    const level = id => { const s = score(id); let k = 0; LV.forEach((l, i) => { if (s >= l[0]) k = i; }); return k; };
    const met = id => !!sp()?.state?.met?.[id];
    const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
    const nm = id => info(id)?.name || id;
    const jo = (w, a, b) => { w = w || ""; const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
    const wa = w => jo(w, "과", "와"), ga = w => jo(w, "이", "가"), neun = w => jo(w, "은", "는"), reul = w => jo(w, "을", "를");
    const edges = () => (D?.edges || []);
    const known = i => { const e = edges()[i]; return !!e && (level(e[0]) >= 1 || level(e[1]) >= 1); };
    function check(id, silent) {
      const lv = level(id), was = S.lv[id] || 0;
      if (lv <= was) return;
      S.lv[id] = lv; save();
      if (silent) return;
      const xp = [0, 30, 60, 100][lv];
      K.rpg?.addXP?.(xp, L("우정", "Friendship"));
      K.toast?.(`${LV[lv][2]} ` + L(`${wa(nm(id))} ${["", "친한 사이가", "단짝이", "절친이"][lv]} 됐어요! +${xp} XP`, `You and ${nm(id)} are now ${P(LV[lv][1]).toLowerCase()}s! +${xp} XP`), true);
      K.emit("bondLevel", { id, lv });
    }
    function add(id, n, why) {
      if (!id || !n) return; S.pts[id] = Math.max(0, (S.pts[id] || 0) + n); save(); check(id);
      K.emit("bondPts", { id, n, why });
    }
    // 처음 켤 때 지금 단계를 조용히 맞춘다
    setTimeout(() => { for (const id of Object.keys(sp()?.state?.met || {})) check(id, true); }, 2000);
    K.on("bond", e => add(e?.id, e?.n || 0, e?.why));
    K.on("specialTalk", e => {
      const id = e?.id; if (!id) return;
      if (S.intro[id] === 1) { S.intro[id] = 2; save(); add(id, 10, "intro"); K.toast?.("🤝 " + L(`소개받은 덕에 ${wa(nm(id))} 금방 친해졌어요. +10`, `Thanks to the introduction, you hit it off with ${nm(id)}. +10`), true); }
      else check(id);
      setTimeout(() => giftRow(id), 0);
    });

    // 특수 인물 창에 선물 줄
    let lastId = null;
    function giftRow(id) {
      lastId = id;
      const dlg = document.getElementById("specials"); if (!dlg?.open) return;
      dlg.querySelector("#bond-gift")?.remove();
      const box = document.createElement("div"); box.id = "bond-gift"; box.className = "fact";
      const lv = level(id), s = score(id), next = LV[lv + 1];
      const head = document.createElement("div");
      head.textContent = `${LV[lv][2]} ${P(LV[lv][1])} (${s}${next ? "/" + next[0] : ""})`;
      box.append(head);
      if (S.gift[id] === day()) { const t = document.createElement("small"); t.textContent = L("오늘은 선물을 줬어요.", "You've already given a gift today."); box.append(t); }
      else for (const [k, g] of Object.entries(GIFTS)) {
        const b = document.createElement("button"); b.type = "button"; b.dataset.gift = k; b.style.margin = "4px 4px 0 0";
        b.textContent = `🎁 ${g[0]} ${P(g[1])} ${K.wallet ? K.wallet.won(g[2]) : ""}`;
        b.onclick = () => { const r = give(id, k); if (r) giftRow(id); };
        box.append(b);
      }
      const row = dlg.querySelector(".row"); row ? row.before(box) : dlg.append(box);
    }
    const mo = new MutationObserver(() => { const dlg = document.getElementById("specials"); if (dlg?.open && lastId && !dlg.querySelector("#bond-gift") && dlg.querySelector(".row")) giftRow(lastId); });
    setTimeout(() => { const dlg = document.getElementById("specials"); if (dlg) mo.observe(dlg, { childList: true }); }, 3000);
    K.on("specialTalk", () => { const dlg = document.getElementById("specials"); if (dlg) mo.observe(dlg, { childList: true }); });

    function give(id, kind) {
      const g = GIFTS[kind]; if (!g || !met(id)) return null;
      if (S.gift[id] === day()) return null;
      if (K.wallet && !K.wallet.spend(g[2], L(`선물: ${g[1][0]}`, `Gift: ${g[1][1]}`))) { K.toast?.("💳 " + L("잔액이 모자라요. 알바로 벌어 와요.", "Not enough money. Try a campus job."), true); return null; }
      const liked = (D?.likes?.[id] || []).includes(kind), n = (liked ? 12 : 5) + (K.bag?.bonus?.("bond") || 0);
      S.gift[id] = day(); save();
      K.toast?.(`${g[0]} ` + (liked ? L(`"와, 이거 진짜 좋아해!" +${n}`, `"Oh, I love these!" +${n}`) : L(`"고마워, 잘 쓸게." +${n}`, `"Thanks, I'll use it." +${n}`)), true);
      add(id, n, "gift"); K.emit("bondGift", { id, kind, liked });
      return { liked, n };
    }

    // 셋이 함께 장면
    function sceneReady(i) { const e = edges()[i]; return !!e && !S.scene[i] && level(e[0]) >= 1 && level(e[1]) >= 1; }
    function scene(i, side) {
      const e = edges()[i]; if (!e || !sceneReady(i)) return null;
      const [a, b, kind] = e, tpl = (SCENE[kind] || SCENE.friend)[0], txt = L(tpl[0], tpl[1]).replace(/\{a\}와/g, wa(nm(a))).replace(/\{a\}가/g, ga(nm(a))).replace(/\{a\}에게/g, nm(a) + "에게").replace(/\{b\}가/g, ga(nm(b))).replace(/\{b\}를/g, reul(nm(b))).replace(/\{b\}의/g, nm(b) + "의").replace(/\{a\}/g, nm(a)).replace(/\{b\}/g, nm(b));
      if (kind === "rival" && side == null) { render([el("h2", null, "⚔️ " + L("라이벌 사이에서", "Between rivals")), el("p", "say", txt), opts([[`${info(a)?.emoji || ""} ${nm(a)} ` + L("편", "side"), () => scene(i, 0)], [`${info(b)?.emoji || ""} ${nm(b)} ` + L("편", "side"), () => scene(i, 1)], ["🤝 " + L("둘 다 맞다고 하기", "Say they're both right"), () => scene(i, 2)]])]); return "pick"; }
      S.scene[i] = 1; save();
      let note;
      if (kind === "rival") {
        if (side === 2) { add(a, 4, "scene"); add(b, 4, "scene"); note = L("둘 다 어이없다는 듯 웃었다. 싸움은 다음 주로 미뤄졌다.", "They both laugh in disbelief. The fight is postponed to next week."); }
        else { const w = side ? b : a, l = side ? a : b; add(w, 12, "scene"); S.pts[l] = Math.max(0, (S.pts[l] || 0) - 4); save(); note = L(`${ga(nm(w))} 어깨를 으쓱한다. ${neun(nm(l))} "두고 보자"며 웃는다.`, `${nm(w)} looks smug. ${nm(l)} laughs: "Just you wait."`); }
      } else { add(a, 8, "scene"); add(b, 8, "scene"); }
      K.rpg?.addXP?.(40, L("함께한 시간", "Time together"));
      K.emit("bondScene", { i, kind });
      render([el("h2", null, `${D.kinds[kind]?.[2] || "🤝"} ` + L("셋이 함께", "The three of you")), el("p", "say", txt), ...(note ? [el("p", "say", note)] : []), el("p", "sub", "+40 XP")]);
      return true;
    }
    function introduce(i, toId) {
      const e = edges()[i]; if (!e || met(toId) || S.intro[toId]) return false;
      S.intro[toId] = 1; save();
      const via = e[0] === toId ? e[1] : e[0], at = info(toId)?.at;
      K.toast?.("🤝 " + L(`${ga(nm(via))} ${reul(nm(toId))} 소개해 줬어요. 만나면 금방 친해질 거예요.`, `${nm(via)} introduced you to ${nm(toId)}. You'll hit it off quickly.`), true);
      if (at) { dialog?.close(); K.gwanakUI?.guideToStop?.({ x: at.x, z: at.z, name: nm(toId), en: nm(toId) }); }
      return true;
    }

    // 인맥 창
    let dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const opts = list => { const o = el("div", "opts"); for (const [t, f] of list) o.append(btn(t, f)); return o; };
    const css = document.createElement("style");
    css.textContent = "#bonds .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#bonds .say{background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#bonds ul{list-style:none;padding:0;margin:6px 0}#bonds li{padding:9px 11px;margin:0 0 6px;border-radius:10px;background:#1d2a3e;font-size:14px}#bonds li .t{display:flex;justify-content:space-between;gap:8px;align-items:center}#bonds li small{display:block;color:#9fb3c8;margin-top:3px;line-height:1.45}#bonds .bar{height:6px;border-radius:3px;background:#33415c;margin-top:5px;overflow:hidden}#bonds .bar i{display:block;height:100%;background:#f6c453}#bonds .opts{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#bonds li button{font-size:13px;padding:4px 9px}";
    document.head.append(css);
    function render(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bonds"; dialog.setAttribute("aria-labelledby", "bonds-title"); dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("인맥 지도", "Network"), () => open()), btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); dialog.scrollTop = 0; if (!dialog.open) dialog.showModal();
    }
    async function open() {
      await load().catch(() => null);
      const list = (sp()?.list?.() || []).map(n => n.id || n).filter(met);
      const h = el("h2", null, "🤝 " + L("인맥 지도", "Campus Network")); h.id = "bonds-title";
      const cnt = k => list.filter(id => level(id) >= k).length, kn = edges().filter((_, i) => known(i)).length;
      const parts = [h, el("p", "sub", L(`만난 사람 ${list.length}, 친한 사이 ${cnt(1)}, 단짝 ${cnt(2)}, 절친 ${cnt(3)}. 알게 된 관계 ${kn}/${edges().length}. 특수 인물 창에서 선물을 줄 수 있어요.`, `Met ${list.length}, friends ${cnt(1)}, close ${cnt(2)}, best ${cnt(3)}. Relations known ${kn}/${edges().length}. Give gifts from a special person's window.`))];
      const ready = edges().map((e, i) => i).filter(sceneReady);
      if (ready.length) {
        const o = el("div", "opts");
        for (const i of ready.slice(0, 4)) { const [a, b, k] = edges()[i], bt = btn(`${D.kinds[k]?.[2] || "🤝"} ${nm(a)} + ${nm(b)}`, () => scene(i)); bt.dataset.scene = i; o.append(bt); }
        parts.push(el("p", "say", L("✨ 함께할 수 있는 장면이 있어요.", "✨ Scenes are ready.")), o);
      }
      const ul = el("ul");
      list.sort((a, b) => score(b) - score(a));
      for (const id of list) {
        const n = info(id), lv = level(id), s = score(id), next = LV[lv + 1], li = el("li"), t = el("div", "t");
        t.append(el("span", null, `${n?.emoji || ""} ${nm(id)}`), el("span", "sub", `${LV[lv][2]} ${P(LV[lv][1])} ${s}${next ? "/" + next[0] : ""}`));
        const bar = el("div", "bar"), fill = el("i"); fill.style.width = Math.min(100, next ? (s - LV[lv][0]) / (next[0] - LV[lv][0]) * 100 : 100) + "%"; bar.append(fill);
        li.append(t, bar);
        const likes = D?.likes?.[id]; if (lv >= 1 && likes) li.append(el("small", null, L("좋아하는 선물: ", "Likes: ") + likes.map(k => GIFTS[k][0] + " " + P(GIFTS[k][1])).join(", ")));
        const advK = K.advice?.state?.know?.[id]; if (advK) li.append(el("small", null, L("고민엔: ", "When worried: ") + ({ ear: L("👂 들어 주기", "👂 just listen"), fix: L("🛠️ 방법 찾기", "🛠️ find a fix"), joke: L("😄 웃겨 주기", "😄 make them laugh") })[advK]));
        const o = el("div", "opts");
        edges().forEach((e, i) => {
          if (e[0] !== id && e[1] !== id || !known(i)) return;
          const other = e[0] === id ? e[1] : e[0], kd = D.kinds[e[2]];
          li.append(el("small", null, `${kd?.[2] || ""} ${P(kd || ["", ""])}: ${nm(other)}. ${L(e[3], e[4])}`));
          if (!met(other) && !S.intro[other] && lv >= 1) { const b = btn("🤝 " + L(`${nm(other)} 소개받기`, `Get introduced to ${nm(other)}`), () => introduce(i, other)); b.dataset.intro = other; o.append(b); }
        });
        if (n?.at) o.append(btn("📍 " + L("찾아가기", "Find"), () => { dialog.close(); K.gwanakUI?.guideToStop?.({ x: n.at.x, z: n.at.z, name: nm(id), en: nm(id) }); }));
        li.append(o); ul.append(li);
      }
      if (!list.length) parts.push(el("p", "say", L("아직 만난 특수 인물이 없어요. 캠퍼스를 돌아다니며 ⭐ 표시를 찾아보세요.", "You haven't met any special people yet. Look for ⭐ around campus.")));
      parts.push(ul); render(parts);
    }
    if (K.addButton) K.addButton("bonds", "🤝", L("인맥", "Network"), () => open());
    try { K.dock?.assign?.("bonds", "me"); } catch (e) {}
    K.bonds = { open, score, level, give, likes: id => D?.likes?.[id] || [], scene, sceneReady, introduce, edges, known, load, add, LV, GIFTS, get state() { return S; } };
  });
})();
