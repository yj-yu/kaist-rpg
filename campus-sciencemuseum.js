/* campus-sciencemuseum.js: 🔭 도룡 과학관 탐구 도장. 도룡, 신성 동네(doryong-sinseong) 정류장 400m 안, 10~17시, 월요일 휴관, 하루 한 번.
   - 전시 여섯(진자, 나침반, 헬륨 목소리, 달 모양, 공룡, 프리즘) 가운데 그날 열린 넷을 돈다. 전시마다 손으로 해 보는 물음 하나, 답 셋.
   - 맞히면 그 전시 도장. 틀리면 설명을 읽고 다음에 다시. 달 모양 전시(천체투영관)는 14시대엔 늘 열린다.
   - 여섯 도장을 다 모으면 탐구왕 배지(가방). 친구(우정 1단계 이상)와 가서 셋 이상 맞히면 우정 +1(why "museum").
   - 맞힐 때마다 XP 10, 다 모으면 XP 30 더.
   이벤트 museum {hits, n, stamps, mate, all}
   API: KRPG.scienceMuseum = {open(), go(mate), answer(id, i), today(), EXHIBITS, state}  저장 "kaist.sciencemuseum.v1"  끄기 ?sciencemuseum=0, 시험 ?sciencemuseumany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sciencemuseum=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.sciencemuseum.v1", ANY = /[?&]sciencemuseumany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // id, 아이콘, 이름, 물음, 답 셋, 맞는 번호, 설명
  const EXHIBITS = [
    ["pendulum", "⏱️", ["커다란 진자", "Giant pendulum"], ["추를 두 배 무거운 것으로 바꾸면 한 번 왔다 갔다 하는 시간은?", "Swap in a bob twice as heavy. What happens to the swing period?"],
      [["두 배로 길어진다", "It doubles"], ["거의 그대로다", "It stays about the same"], ["절반이 된다", "It halves"]], 1,
      ["진자의 주기는 줄 길이에 따라 정해지고 추 무게와는 거의 상관없다.", "A pendulum's period depends on the string length, not the bob's weight."]],
    ["compass", "🧭", ["지구 자석", "Earth magnet"], ["나침반 N극이 가리키는 북쪽 끝에 있는 지구 자석의 극은?", "Near the geographic north where a compass N points, which magnetic pole sits there?"],
      [["N극", "North pole"], ["S극", "South pole"], ["극이 없다", "No pole"]], 1,
      ["다른 극끼리 끌어당기니, 나침반 N극을 끄는 북쪽 끝은 자석으로 치면 S극이다.", "Opposite poles attract, so the north end that pulls the compass N is magnetically a south pole."]],
    ["helium", "🎈", ["헬륨 목소리", "Helium voice"], ["헬륨을 마시면 목소리가 높게 들리는 까닭은?", "Why does helium make a voice sound higher?"],
      [["성대가 더 빨리 떨려서", "The vocal cords vibrate faster"], ["헬륨 속에서 소리가 더 빨리 전해져 울림이 바뀌어서", "Sound travels faster in helium, shifting the resonance"], ["헬륨이 가벼워 목이 늘어나서", "Light helium stretches the throat"]], 1,
      ["성대 떨림은 그대로다. 소리가 빨리 전해지는 헬륨 때문에 입과 목 안의 울림이 높은 쪽으로 옮겨 간다.", "The cords vibrate the same. Faster sound in helium shifts the mouth and throat resonance upward."]],
    ["moon", "🌗", ["천체투영관 달", "Planetarium moon"], ["보름달에서 일주일쯤 지나면 달은 어떤 모양일까?", "About a week after a full moon, what does the moon look like?"],
      [["초승달", "Waxing crescent"], ["하현달", "Last quarter"], ["다시 보름달", "Full again"]], 1,
      ["보름에서 약 7일 뒤가 하현달, 다시 7일쯤 지나 그믐이 된다.", "About seven days after full comes the last quarter, then the new moon a week later."]],
    ["dino", "🦖", ["공룡 뼈", "Dinosaur skeleton"], ["공룡(새를 빼고)이 사라진 건 대략 언제일까?", "Roughly when did the non-bird dinosaurs die out?"],
      [["1만 년 전", "10,000 years ago"], ["6600만 년 전", "66 million years ago"], ["10억 년 전", "1 billion years ago"]], 1,
      ["약 6600만 년 전 소행성 충돌 무렵 사라졌다. 사람이 나타난 건 그보다 훨씬 뒤다.", "They vanished around an asteroid impact about 66 million years ago, long before humans."]],
    ["prism", "🌈", ["프리즘 방", "Prism room"], ["프리즘으로 햇빛을 나누면 가장 많이 꺾이는 색은?", "Split sunlight with a prism. Which color bends the most?"],
      [["빨강", "Red"], ["초록", "Green"], ["보라", "Violet"]], 2,
      ["파장이 짧은 보라가 유리 속에서 가장 많이 꺾이고, 빨강이 가장 적게 꺾인다.", "Short-wavelength violet bends most in glass, red the least."]]
  ];
  let S = { day: -1, n: 0, stamps: {}, cur: null, badge: false };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const wd = () => K.clock?.calendar?.weekday ?? (d() % 7);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const pname = () => K.transit?.nameOf?.(PLACE) || L("도룡", "Doryong");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 400); };
    const openNow = () => ANY || (wd() !== 1 && h() >= 10 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function today() {
      const ids = EXHIBITS.map(e => e[0]).sort((a, b) => mix(d() + a) - mix(d() + b)).slice(0, 4);
      if (h() >= 14 && h() < 15 && !ids.includes("moon")) ids[3] = "moon";
      return ids;
    }
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.badge && !I.museum_badge) I.museum_badge = { ic: "🔭", n: ["과학관 탐구왕 배지", "Science museum explorer badge"], price: 0, buff: 15, d: ["전시 여섯 도장을 다 모은 배지. 15분 동안 XP +10%.", "Badge for all six exhibit stamps. +10% XP for 15 min."] }; };
    setTimeout(reg, 0);
    function go(mate) {
      if (S.day === d() || S.cur || !near() || !openNow()) return null;
      if (mate && !friends().includes(mate)) mate = null;
      S.day = d(); S.cur = { mate: mate || null, ids: today(), done: {}, hits: 0 }; save();
      return S.cur;
    }
    function answer(id, i) {
      const c = S.cur, e = EXHIBITS.find(x => x[0] === id); if (!c || !e || !c.ids.includes(id) || id in c.done) return null;
      const ok = i === e[5]; c.done[id] = ok ? 1 : 0;
      let fresh = false;
      if (ok) { c.hits++; if (S.stamps[id] == null) { S.stamps[id] = d(); fresh = true; } K.rpg?.addXP?.(10, L("과학관 전시", "Museum exhibit")); }
      save();
      if (Object.keys(c.done).length >= c.ids.length) finish();
      return { ok, fresh, why: P(e[6]) };
    }
    function finish() {
      const c = S.cur; if (!c) return null;
      S.cur = null; S.n++;
      const n = Object.keys(S.stamps).length, all = n >= EXHIBITS.length && !S.badge;
      if (all) { S.badge = true; reg(); K.bag?.add?.("museum_badge", 1); K.rpg?.addXP?.(30, L("과학관 도장 완성", "All museum stamps")); }
      save();
      K.clock?.advance?.(90);
      K.life?.add?.("fun", 15);
      if (c.mate && c.hits >= 3) K.bonds?.add?.(c.mate, 1, "museum");
      K.emit("museum", { hits: c.hits, n: S.n, stamps: n, mate: c.mate, all });
      last = { hits: c.hits, n, mate: c.mate, all };
      return last;
    }
    let last = null;

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sciencemuseum"; document.body.append(dialog); }
      const row = el("div", "row"); const cb = el("button", null, L("닫기", "Close")); cb.type = "button"; cb.style.color = "#eef2ff"; cb.onclick = () => dialog.close(); row.append(cb);
      dialog.replaceChildren(el("h2", null, L("🔭 도룡 과학관", "🔭 Doryong science museum")), ...parts, row);
      if (!dialog.open) dialog.showModal();
    }
    const stampLine = () => el("p", "sub", L("도장: ", "Stamps: ") + EXHIBITS.map(e => (S.stamps[e[0]] != null ? e[1] : "▫️")).join(" ") + ` (${Object.keys(S.stamps).length}/6)`);
    function render(msg) {
      const c = S.cur;
      if (!c) {
        const box = el("div"); box.id = "sciencemuseum-done";
        box.append(el("p", "say", last ? L(`오늘 ${last.hits}곳을 맞혔다.`, `You got ${last.hits} right today.`) : ""));
        if (last?.mate && last.hits >= 3) box.append(el("p", null, L(`${emo(last.mate)} ${nm(last.mate)}: "너랑 오니까 설명이 귀에 쏙쏙 들어오네." (우정 +1)`, `${emo(last.mate)} ${nm(last.mate)}: "Coming with you made the exhibits actually click." (bond +1)`)));
        if (last?.all) box.append(el("p", null, L("🔭 여섯 도장 완성! 안내 데스크에서 탐구왕 배지를 받았다.", "🔭 All six stamps! The front desk hands you an explorer badge.")));
        box.append(stampLine());
        return frame([box]);
      }
      const parts = [];
      if (msg) parts.push(msg);
      for (const id of c.ids) {
        const e = EXHIBITS.find(x => x[0] === id), box = el("div"); box.style.cssText = "border-top:1px solid #334;padding-top:6px;margin-top:6px";
        box.append(el("p", null, `${e[1]} ${P(e[2])}${S.stamps[id] != null ? " ✅" : ""}`));
        if (id in c.done) { box.append(el("p", "sub", c.done[id] ? L("맞혔다.", "Got it.") : L("다음에 다시.", "Try again another day."))); }
        else {
          box.append(el("p", "say", P(e[3])));
          const order = [0, 1, 2].sort((a, b) => mix(d() + id + a) - mix(d() + id + b));
          order.forEach(i => { const b = btn(P(e[4][i]), () => { const r = answer(id, i); if (!r) return render(); const m = el("p", "say", (r.ok ? L("⭕ 맞아요! ", "⭕ Correct! ") : L("❌ 아쉬워요. ", "❌ Not quite. ")) + r.why); m.id = "sciencemuseum-last"; render(m); }); b.dataset.ex = id; b.dataset.i = i; box.append(b); });
        }
        parts.push(box);
      }
      parts.push(stampLine());
      frame(parts);
    }
    function open() {
      if (S.cur) return render();
      const parts = [];
      if (S.day === d()) parts.push(el("p", null, L("오늘은 이미 둘러봤어요.", "You already toured it today.")));
      else if (!near()) parts.push(el("p", null, L(`${pname()} 쪽에 있어요. 10~17시, 월요일 휴관.`, `It's near ${pname()}. 10:00-17:00, closed Mondays.`)));
      else if (!openNow()) parts.push(el("p", null, L("10~17시에 열고 월요일은 쉬어요.", "Open 10:00-17:00, closed Mondays.")));
      else {
        parts.push(el("p", null, L("오늘 열린 전시 넷을 돌며 해 보고 맞혀 봐요. 누구랑 갈까요?", "Try the four exhibits open today. Who's coming?")));
        friends().sort((a, b) => (K.bonds?.score?.(b) || 0) - (K.bonds?.score?.(a) || 0)).slice(0, 4).forEach(id => { const b = btn(`${emo(id)} ${nm(id)}`, () => { if (go(id)) render(); }); b.dataset.mate = id; parts.push(b); });
        const b = btn(L("🙂 혼자 간다", "🙂 Go alone"), () => { if (go(null)) render(); }); b.dataset.mate = ""; parts.push(b);
      }
      parts.push(stampLine());
      frame(parts);
    }
    K.scienceMuseum = { open, go, answer, today, EXHIBITS, get state() { return S; } };
  });
})();
