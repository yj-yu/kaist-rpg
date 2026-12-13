/* campus-doublebook.js: 📆 약속 겹침. 아흐레쯤마다 친구 둘(우정 1단계 이상)이 같은 날 저녁에 따로 놀자고 연락한다.
   - 고르기: 한 사람과 가기(그 친구 +6, 다른 친구 -2), 셋이 같이 놀자고 하기, 둘 다 다음으로 미루기(변화 없음, 기운 회복).
   - 셋이 놀면 둘 사이(content/bonds.json edges)에 따라 다르다. 친구, 같은 연구실 같은 사이면 신나서 둘 다 +6.
     티격태격하는 사이(rival)면 화제 하나를 골라 이어 줘야 한다: 둘 다 좋아하는 선물 종류(K.bonds.likes)를 고르면 +5씩, 아니면 +1씩.
     서로 모르는 사이면 내가 소개하는 셈, +4씩. 다음부터 둘이 아는 사이로 친다.
   - 약속은 그날 19~22시, 고른 동네 300m 안에 가면 장면. 시간을 넘기면 바람맞힌 셈(-4).
   이벤트 doubleBook {a, b, pick: a|b|both|none, mood: good|bridge|awkward|intro|null}
   API: KRPG.doubleBook = {ask(a?, b?), choose(pick), bridge(kind), meet(), state, cur}  저장 "kaist.doublebook.v1"  끄기 ?doublebook=0, 시험 ?dbany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]doublebook=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.doublebook.v1", ANY = /[?&]dbany=1\b/.test(location.search), EVERY = 9;
  let S = { next: 4, cur: null, n: 0, both: 0, intro: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, intro: o.intro || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const pairKey = (a, b) => [a, b].sort().join("+");
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 19;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const spot = id => K.hangouts?.options?.(id)?.[0]?.id || ["yuseong-center", "doryong-sinseong", "wolpyeong-galma"][mix("db" + id) % 3];
    const pname = id => K.transit?.nameOf?.(id) || id;
    const near = pid => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === pid), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    // 둘 사이: edges에서 찾고, 없으면 내가 소개한 적 있는지
    const tie = (a, b) => { const e = (K.bonds?.edges?.() || []).find(x => (x[0] === a && x[1] === b) || (x[0] === b && x[1] === a)); if (e) return e[2] === "rival" ? "rival" : "close"; return S.intro[pairKey(a, b)] ? "close" : "stranger"; };
    const shared = (a, b) => { const la = K.bonds?.likes?.(a) || [], lb = K.bonds?.likes?.(b) || []; return la.filter(k => lb.includes(k)); };
    function ask(a, b) {
      if (S.cur) return null;
      const fs = friends(); if (fs.length < 2) return null;
      if (!a || !b || a === b || !fs.includes(a) || !fs.includes(b)) { const i = mix("dba" + d()) % fs.length; a = fs[i]; b = fs[(i + 1 + mix("dbb" + d()) % (fs.length - 1)) % fs.length]; }
      S.cur = { a, b, day: d(), pa: spot(a), pb: spot(b), pick: null, mood: null, place: null };
      if (S.cur.pb === S.cur.pa) S.cur.pb = ["doan-gwanjeo", "daeheung-eunhaeng-seonhwa", "station-market"][mix("dbp" + b) % 3];
      S.next = d() + EVERY; save();
      K.toast?.(`📆 ${emo(a)}${emo(b)} ` + L(`${nm(a)}, ${nm(b)} 둘 다 오늘 저녁에 놀자고 연락이 왔다. 목표판에서 골라요.`, `Both ${nm(a)} and ${nm(b)} want to hang out tonight. Choose from the goals panel.`), true);
      return S.cur;
    }
    function choose(pick) {
      const c = S.cur; if (!c || c.pick) return null;
      if (!["a", "b", "both", "none"].includes(pick)) return null;
      c.pick = pick;
      if (pick === "none") { const r = { ...c }; S.cur = null; save(); K.life?.add?.("energy", 15); K.toast?.("📆 " + L("둘 다에게 \"오늘은 쉴래, 다음에 꼭!\" 답장을 보냈다.", "You texted both: \"Resting tonight, next time for sure!\"")); K.emit("doubleBook", { a: c.a, b: c.b, pick, mood: null }); return r; }
      if (pick === "a" || pick === "b") { const other = pick === "a" ? c.b : c.a; K.bonds?.add?.(other, -2, "doubleBook"); c.place = pick === "a" ? c.pa : c.pb; }
      else { c.mood = { close: "good", rival: "bridge", stranger: "intro" }[tie(c.a, c.b)]; c.place = c.pa; }
      save(); return c;
    }
    // 티격태격하는 둘을 이어 줄 화제(선물 종류 하나)
    function bridge(kind) {
      const c = S.cur; if (!c || c.mood !== "bridge" || c.bridged) return null;
      c.bridged = shared(c.a, c.b).includes(kind) ? "ok" : "meh"; save(); return c.bridged;
    }
    const ready = () => { const c = S.cur; return !!c && !!c.pick && c.pick !== "none" && (ANY || (d() === c.day && h() >= 19 && h() < 22)) && near(c.place); };
    function meet() {
      const c = S.cur; if (!ready() || (c.mood === "bridge" && !c.bridged)) return null;
      const ids = c.pick === "both" ? [c.a, c.b] : [c.pick === "a" ? c.a : c.b];
      let add = 6, mood = c.mood;
      if (c.pick === "both") { if (mood === "bridge") { add = c.bridged === "ok" ? 5 : 1; mood = c.bridged === "ok" ? "bridge" : "awkward"; } else if (mood === "intro") { add = 4; S.intro[pairKey(c.a, c.b)] = 1; } S.both++; }
      for (const id of ids) K.bonds?.add?.(id, add, "doubleBook");
      S.cur = null; S.n++; save();
      K.rpg?.addXP?.(40 + (c.pick === "both" ? 20 : 0), L("저녁 약속", "Evening plans")); K.life?.add?.("social", 20); K.life?.add?.("fun", 10); K.clock?.advance?.(90);
      K.emit("doubleBook", { a: c.a, b: c.b, pick: c.pick, mood: c.pick === "both" ? mood : null });
      return { ids, add, mood: c.pick === "both" ? mood : null, place: c.place };
    }
    // 하루 한 번: 지난 약속은 바람맞힌 셈, 새 겹침
    let lastDay = -1, lastMin = -1;
    K.onFrame?.(() => {
      const t = d();
      if (t !== lastDay) {
        lastDay = t;
        if (S.cur && t > S.cur.day) { const c = S.cur; S.cur = null; save(); if (c.pick && c.pick !== "none") { const ids = c.pick === "both" ? [c.a, c.b] : [c.pick === "a" ? c.a : c.b]; for (const id of ids) K.bonds?.add?.(id, -4, "doubleBook"); K.toast?.("📆 " + L(`어제 약속에 안 갔다. ${ids.map(nm).join(", ")}: "기다렸는데…"`, `You skipped last night's plans. ${ids.map(nm).join(", ")}: "We waited..."`)); } }
        if (!S.cur && t >= S.next && !ANY && h() < 18) ask();
      }
      const m = Math.floor(h() * 4); if (m === lastMin) return; lastMin = m;
      if (ready() && !document.querySelector("dialog[open]") && !(S.cur.mood === "bridge" && !S.cur.bridged)) open();
    });
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "doublebook"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("📆 약속이 겹쳤다", "📆 Double-booked"));
    const col = () => { const b = el("div"); b.style.cssText = "display:flex;flex-direction:column;gap:6px"; return b; };
    function chooseView() {
      const c = S.cur, parts = [title(), el("p", null, `${emo(c.a)} ${nm(c.a)}: ` + L(`"오늘 저녁 ${pname(c.pa)} 갈래?"`, `"${pname(c.pa)} tonight?"`)), el("p", null, `${emo(c.b)} ${nm(c.b)}: ` + L(`"저녁에 ${pname(c.pb)}에서 보자!"`, `"Meet me in ${pname(c.pb)} tonight!"`))], box = col();
      const add = (k, x) => { const b = btn(x, () => { if (choose(k)) open(); }); b.dataset.pick = k; box.append(b); };
      add("a", `${emo(c.a)} ` + L(`${nm(c.a)} 쪽으로`, `Go with ${nm(c.a)}`));
      add("b", `${emo(c.b)} ` + L(`${nm(c.b)} 쪽으로`, `Go with ${nm(c.b)}`));
      add("both", "🙌 " + L(`"셋이 같이 놀자!" 장소: ${pname(c.pa)}`, `"Let's all hang out!" Place: ${pname(c.pa)}`));
      add("none", "🛋️ " + L("둘 다 다음으로 미루기", "Rain check for both"));
      parts.push(el("p", "sub", L("한쪽만 고르면 다른 친구는 조금 서운해해요. 셋이 놀면 둘 사이에 따라 달라져요.", "Pick one and the other is a little hurt. A threesome depends on how those two get along.")), box);
      frame(parts);
    }
    function bridgeView() {
      const c = S.cur, parts = [title(), el("p", null, L(`${nm(c.a)}, ${nm(c.b)}: 만나자마자 서로 눈을 피한다. 공기가 싸하다. 무슨 이야기로 풀까?`, `${nm(c.a)} and ${nm(c.b)} avoid each other's eyes. The air is chilly. What topic breaks the ice?`))], box = col();
      for (const [k, g] of Object.entries(K.bonds?.GIFTS || {})) { const b = btn(`${g[0]} ` + L(`${g[1][0]} 이야기`, `Talk about ${g[1][1].toLowerCase()}`), () => { if (bridge(k)) open(); }); b.dataset.topic = k; box.append(b); }
      parts.push(el("p", "sub", L("둘 다 좋아하는 것(인맥 창의 '좋아하는 선물')을 고르면 풀려요.", "Pick something both like (see 'Likes' in the Friends app).")), box);
      frame(parts);
    }
    function endView(r) {
      const h3 = el("h3", null, { good: L("🎉 셋이 더 신났다", "🎉 Three's even better"), bridge: L("🤝 둘이 웃기 시작했다", "🤝 They started laughing together"), awkward: L("😬 조금 어색했지만", "😬 A bit awkward, but"), intro: L("🤝 새 친구를 이어 줬다", "🤝 You connected two people") }[r.mood] || L("🌙 저녁 약속", "🌙 Evening out")); h3.id = "db-done";
      const parts = [title(), h3, el("p", null, L(`${pname(r.place)}에서 ${r.ids.map(id => emo(id) + " " + nm(id)).join(", ")}, 늦게까지 수다를 떨었다.`, `In ${pname(r.place)} with ${r.ids.map(id => emo(id) + " " + nm(id)).join(" and ")}, chatting until late.`))];
      if (r.mood === "intro") parts.push(el("p", "say", L("헤어질 때 둘이 연락처를 주고받는다.", "As you part, the two swap numbers.")));
      parts.push(el("p", "sub", L(`우정 +${r.add}`, `Friendship +${r.add}`)));
      frame(parts);
    }
    function open() {
      const c = S.cur;
      if (!c) return frame([title(), el("p", null, L("지금 겹친 약속이 없어요.", "No double booking right now."))]);
      if (!c.pick) return chooseView();
      if (c.mood === "bridge" && !c.bridged && (ANY || near(c.place))) return bridgeView();
      if (ready()) { const r = meet(); if (r) return endView(r); }
      frame([title(), el("p", null, L(`오늘 19~22시, ${pname(c.place)}에서 만나요.`, `Tonight 19:00-22:00 in ${pname(c.place)}.`))]);
    }
    (K.goalHooks = K.goalHooks || []).push(() => { const c = S.cur; if (!c) return null; return { urgent: !!c.pick && h() >= 17 && h() < 22, ic: "📆", color: "#16a085", t: c.pick ? L("저녁 약속", "Evening plans") : L("약속이 겹쳤다", "Double-booked"), m: c.pick ? L(`19~22시, ${pname(c.place)}`, `19:00-22:00, ${pname(c.place)}`) : L(`${nm(c.a)}, ${nm(c.b)}`, `${nm(c.a)}, ${nm(c.b)}`), go: () => open() }; });
    K.doubleBook = { open, ask, choose, bridge, meet, tie, shared, get state() { return S; }, get cur() { return S.cur; } };
  });
})();
