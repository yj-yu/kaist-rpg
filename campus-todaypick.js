/* campus-todaypick.js: 🎯 오늘 뭐 하지. 휴대폰 앱 하나. 지금 열린 시내 놀거리(campus-cityhub.js 목록)와 내 상태(배고픔, 기운, 재미, 사람, 지갑)를 보고 셋을 골라 준다.
   - 점수: 가까우면 +2, 사람 욕구가 낮으면 친구와 하는 것 +2, 재미가 낮으면 놀거리 +1, 돈이 15,000원 아래면 알바 +3, 배고프면 먹거리 +3. 같은 점수는 날마다 섞는다.
   - 기운이 아주 낮으면 맨 위에 "기숙사에서 자기"를, 배가 아주 고프면 "학생식당"을 먼저 띄운다(안내만).
   - 휴대폰에 🎯 앱. 새 놀거리를 만들면 cityhub ACTS에 넣기만 하면 여기에도 나온다.
   API: KRPG.todayPick = {open(), picks()}  끄기 ?todaypick=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]todaypick=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : String(a);
  const SOCIAL = new Set(["jangtae", "skypark", "rootpark", "karaoke", "dice", "booth", "fountain", "zerofest", "homedinner", "kimjang", "sundayfc", "seasonwalk", "flea", "uam", "storytime", "undermall", "heritage", "bowling", "camping", "zooday", "climbing", "sciencemuseum", "teahouse", "bathhouse", "badminton", "picnic", "billiards", "comiccafe", "citytour"]);
  const JOB = new Set(["bakeryJob", "intern", "robo", "nightstore", "dogwalk"]);
  const FOOD = new Set(["picnic", "hotpot", "gukbap", "bakery", "homedinner", "kimjang", "taste"]), PAID = new Set(["sejong", "taste", "gukbap", "movie", "pottery", "football", "skating", "bowling", "camping", "zooday", "climbing", "teahouse", "bathhouse", "clawgame", "badminton", "billiards", "comiccafe", "citytour", "picnic"]), LIMITED = new Set(["scifest", "zerofest", "homedinner", "breadfest"]);
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.whiteSpace = "nowrap"; b.style.flex = "0 0 auto"; return b; };

  K.onBuilt(() => {
    const need = k => K.life?.need?.(k) ?? 70;
    const money = () => K.wallet?.balance?.() ?? 50000;
    function picks() {
      const out = [], d = K.clock?.day ?? 0;
      if (need("energy") < 20) out.push({ id: "sleep", ic: "🛏️", n: ["기숙사에서 한숨 자기", "Get some sleep at the dorm"], why: ["기운이 바닥이에요", "You're running on empty"], go: null });
      if (need("hunger") < 25) out.push({ id: "eat", ic: "🍚", n: ["학생식당에서 밥 먹기", "Eat at a campus cafeteria"], why: ["배가 많이 고파요", "You're starving"], go: null });
      const acts = (K.cityHub?.list?.() || []).filter(a => a.open && !a.done && a.go);
      const scored = acts.map(a => {
        let s = 1, why = null;
        if (a.near) { s += 2; why = ["바로 근처예요", "It's right nearby"]; }
        if (need("social") < 50 && SOCIAL.has(a.id)) { s += 2; why = ["사람이 그리울 때", "For when you miss people"]; }
        if (need("fun") < 50 && !JOB.has(a.id)) { s += 1; why = why || ["기분 전환", "A change of pace"]; }
        if (money() < 15000 && JOB.has(a.id)) { s += 3; why = ["지갑이 가벼워요", "Your wallet is light"]; }
        if (need("hunger") < 40 && FOOD.has(a.id)) { s += 3; why = ["배고플 때 딱", "Perfect when hungry"]; }
        if (LIMITED.has(a.id)) { s += 3; why = ["지금만 할 수 있어요", "Only for a limited time"]; }
        if (money() < 15000 && PAID.has(a.id)) s -= 4;
        return { ...a, s, why: why || ["지금 열려 있어요", "Open right now"], r: mix(d + ":" + a.id) };
      }).sort((x, y) => y.s - x.s || x.r - y.r);
      for (const a of scored) { if (out.length >= 3) break; out.push(a); }
      return out;
    }
    let dialog = null;
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "todaypick"; document.body.append(dialog); }
      const ps = picks(), parts = [el("h2", null, L("🎯 오늘 뭐 하지", "🎯 What to do today")), el("p", "sub", L(`지금 ${Math.floor(K.clock?.hour ?? 12)}시, 지갑 ${money().toLocaleString()}원`, `It's ${Math.floor(K.clock?.hour ?? 12)}:00, wallet ${money().toLocaleString()} won`))];
      if (!ps.length) parts.push(el("p", null, L("지금 열린 시내 놀거리가 없어요. 캠퍼스를 걸어 보거나 📅 일정을 봐요.", "Nothing in the city is open right now. Walk around campus or check the 📅 planner.")));
      for (const p of ps) {
        const box = el("div", "fact"); box.dataset.pick = p.id; box.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px";
        const t = el("div"); t.style.wordBreak = "keep-all";
        t.append(el("strong", null, `${p.ic} ${P(p.n)}`), el("div", "sub", (p.place ? (K.transit?.nameOf?.(p.place) || p.place) + ", " : "") + P(p.why)));
        box.append(t);
        if (p.go) box.append(p.near ? btn(L("열기", "Open"), () => { dialog.close(); p.go(); }) : btn(L("🚌 버스", "🚌 Bus"), () => { dialog.close(); K.transit?.open?.(); }));
        parts.push(box);
      }
      const r = el("div", "row"); r.append(btn(L("🚏 시내 놀거리 전부", "🚏 All city fun"), () => { dialog.close(); K.cityHub?.open?.(); }), btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.todayPick = { open, picks };
  });
})();
