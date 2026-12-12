/* campus-cityask.js: 🧳 시내에서 길 묻는 여행자. 버스, 지하철, 타슈로 대전 동네에 내리면 가끔(3번에 1번쯤) 여행자가 명소 가는 길을 묻는다.
   - 명소마다 가까운 동네가 정답(한빛탑은 도룡, 신성, 유성온천은 유성 도심 등). 세 동네 중 하나를 고른다.
   - 맞히면 XP 20과 '대전 길잡이' 기록, 틀려도 여행자는 고맙다고 한다(지도를 같이 본다). 목표판 줄로 알리고 창을 저절로 띄우지 않는다.
   이벤트 cityAsk {id, ok}
   API: KRPG.cityAsk = {spawn(force), answer(i), cur(), state, SPOTS}  저장 "kaist.cityask.v1" {n, ok}  끄기 ?cityask=0  시험 ?cityask=1(늘 나옴) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cityask=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.cityask.v1";
  let S = { n: 0, ok: 0 }, cur = null;
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // [명소, 정답 동네]
  const SPOTS = [
    [["한빛탑", "Hanbit Tower"], "doryong-sinseong"], [["국립중앙과학관", "the National Science Museum"], "doryong-sinseong"],
    [["유성 오일장", "the Yuseong five-day market"], "yuseong-center"], [["대전 월드컵경기장", "Daejeon World Cup Stadium"], "noeun"],
    [["한밭수목원", "Hanbat Arboretum"], "dunsan-tanbang"], [["정부대전청사", "the Government Complex Daejeon"], "dunsan-tanbang"],
    [["소제동 골목", "the Soje-dong alleys"], "station-market"], [["옛 충남도청 건물", "the old provincial government building"], "daeheung-eunhaeng-seonhwa"],
    [["으능정이 거리", "Euneungjeongi Street"], "daeheung-eunhaeng-seonhwa"], [["동춘당", "Dongchundang"], "daedeok-songchon"],
    [["보문산", "Bomunsan"], "junggu-south"], [["대덕테크노밸리", "Daedeok Techno Valley"], "gwanpyeong-jeonmin"],
    [["갑천 호수공원", "Gapcheon Lake Park"], "doan-gwanjeo"]
  ];
  const WHO = [["배낭 멘 여행자", "A backpacker"], ["지도 든 가족", "A family with a map"], ["캐리어 끄는 학생", "A student with a suitcase"], ["사진기 든 어르신", "An older traveler with a camera"]];
  const jong = w => { const c = (w || "").trim().slice(-1).charCodeAt(0) - 0xac00; return c >= 0 && c <= 11171 ? c % 28 : -1; };
  const iga = w => w + (jong(w) > 0 ? "이" : "가"), eun = w => w + (jong(w) > 0 ? "은" : "는");
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const nameOf = id => K.transit?.nameOf?.(id) || id;
    const ids = () => (K.transit?.places?.() || []).map(p => p.id);
    function spawn(force) {
      const all = ids(); if (all.length < 3) return null;
      const s = SPOTS[Math.floor(Math.random() * SPOTS.length)], right = s[1];
      const wrong = all.filter(i => i !== right).sort(() => Math.random() - .5).slice(0, 2);
      const opts = [right, ...wrong].sort(() => Math.random() - .5);
      cur = { s, right, opts, who: WHO[Math.floor(Math.random() * WHO.length)] }; K.refreshGoals?.();
      if (!force) K.toast?.("🧳 " + L(`${iga(cur.who[0])} 길을 묻고 싶어 해요. 목표판에서 도와줘요.`, `${cur.who[1]} wants directions. Help from the goals panel.`));
      return cur;
    }
    function answer(i) {
      if (!cur) return null; const pick = cur.opts[i]; if (!pick) return null;
      const ok = pick === cur.right, id = cur.right; S.n++; if (ok) S.ok++; save();
      if (ok) K.rpg?.addXP?.(20, L("시내 길 안내", "City directions"));
      K.emit("cityAsk", { id, ok }); const was = cur; cur = null; K.refreshGoals?.();
      return { ok, right: id, was };
    }
    K.on("busRide", e => {
      if (!e?.to || e.to === "kaist" || e.mode === "taxi" || cur) return;
      if (/[?&]cityask=1\b/.test(location.search) || Math.random() < 0.34) setTimeout(() => spawn(), 2500);
    });

    let dialog = null;
    const css = el("style");
    css.textContent = "#cityask .say{white-space:pre-line;background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#cityask .opts{display:flex;flex-direction:column;gap:6px}#cityask .opts button{text-align:left}#cityask button{color:#eef2ff!important}#cityask .ok{color:#7bd88f;font-weight:700}#cityask .no{color:#f08a7a;font-weight:700}#cityask .sub{color:#9fb3c8;font-size:13px}";
    document.head.append(css);
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "cityask"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      if (!cur) return;
      const parts = [el("h2", null, L("🧳 길 묻는 여행자", "🧳 A lost traveler")), el("div", "say", `${P(cur.who)}: ` + L(`"실례합니다, ${cur.s[0][0]}에 가려면 어느 쪽 동네로 가야 해요?"`, `"Excuse me, which neighborhood do I head to for ${cur.s[0][1]}?"`))];
      const box = el("div", "opts");
      cur.opts.forEach((id, i) => { const b = btn("🚏 " + nameOf(id), () => { const r = answer(i); if (!r) return; frame([el("h2", null, L("🧳 길 안내", "🧳 Directions")), el("p", r.ok ? "ok" : "no", r.ok ? L("맞아요! 여행자가 고개를 크게 끄덕였다. XP +20", "Right! The traveler nods gratefully. +20 XP") : L(`음, ${eun(r.was.s[0][0])} ${nameOf(r.right)} 쪽이에요. 같이 지도를 보고 찾았다.`, `Hmm, ${r.was.s[0][1]} is over in ${nameOf(r.right)}. You found it together on the map.`)), el("p", "sub", L(`대전 길잡이 기록 ${S.ok}/${S.n}`, `Daejeon guide record ${S.ok}/${S.n}`))]); }); b.dataset.opt = i; box.append(b); });
      parts.push(box); frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => cur ? { ic: "🧳", color: "#e9c46a", t: L("길 묻는 여행자", "A lost traveler"), m: L(`${cur.s[0][0]} 가는 길을 물어요`, `Asking the way to ${cur.s[0][1]}`), go: () => open() } : null);
    K.cityAsk = { spawn, answer, open, cur: () => cur, get state() { return S; }, SPOTS };
  });
})();
