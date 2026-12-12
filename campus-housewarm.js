/* campus-housewarm.js: 🏠 친구 집들이. 이사를 도와준 친구(campus-moving)가 사나흘 뒤 새집 집들이에 부른다.
   - 초대받은 날 저녁(게임 18~22시) 그 동네(260m)에 가면 시작. 선물 하나를 고른다: 가방의 직접 만든 요리(campus-cooking), 휴지 묶음, 세제, 작은 화분.
   - 그 친구와 이어진 친구(K.bonds.edges) 가운데 만난 사람 둘이 손님으로 온다. 놀이 장면 하나(능력치 길 셋, 성공 50% + 단계 x 12%).
   - 집주인 우정 +5 + 선물 덤(요리 +3, 화분 +3, 세제 +2, 휴지 +1), 놀이 성공하면 손님 우정 +3, 아니면 +1. 초대 날을 놓치면 아쉬운 문자만 온다.
   이벤트 housewarm {id, gift, guests, ok}
   API: KRPG.housewarm = {open(), invite(id, dest, day), gift(kind), play(i), state}  저장 "kaist.housewarm.v1"  끄기 ?housewarm=0, 시험 ?hwluck=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]housewarm=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.housewarm.v1", LUCK = /[?&]hwluck=1\b/.test(location.search);
  let S = { pend: null, cur: null, n: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const GIFTS = {
    tissue: ["🧻", ["휴지 묶음", "Toilet paper pack"], 6000, 1, ["\"역시 집들이는 휴지지. 술술 풀리라고!\"", "\"Classic! So everything rolls smoothly.\""]],
    soap: ["🧴", ["세제", "Laundry detergent"], 8000, 2, ["\"거품처럼 일 잘 풀리라는 거지? 딱 필요했어.\"", "\"For things to go as smooth as suds? Exactly what I needed.\""]],
    plant: ["🪴", ["작은 화분", "Small potted plant"], 10000, 3, ["\"창가에 두면 되겠다. 이름 지어 줘야지.\"", "\"Perfect for the windowsill. It needs a name.\""]],
    dish: ["🍲", ["직접 만든 요리", "A home-cooked dish"], 0, 3, ["\"이거 네가 만든 거야? 냄비째 다 먹을 거야.\"", "\"You made this? I'm eating it straight from the pot.\""]]
  };
  const GAME = [
    ["cha", ["건배사 맡기", "Give the toast"], ["\"새집에서 새 학기 대박!\" 다들 잔을 부딪쳤다.", "\"New place, new semester, big wins!\" Glasses clink."], ["건배사가 길어져 음료가 미지근해졌다.", "The toast runs long. Drinks go warm."]],
    ["art", ["집 구경하며 인테리어 칭찬", "Tour the place and praise the decor"], ["작은 소품 하나까지 알아봐서 집주인이 감동했다.", "You notice every little detail. The host is touched."], ["\"저 그림 멋지다\" 했는데 달력이었다.", "\"Nice painting,\" you say. It's a calendar."]],
    ["int", ["보드게임 규칙 설명하기", "Explain the board game rules"], ["한 번에 다 알아들었다. 세 판이나 했다.", "Everyone gets it in one go. Three rounds played."], ["설명 듣다 한 명이 잠들었다.", "Someone falls asleep during the rules."]]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 19;
    const evening = () => h() >= 18 && h() < 22;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const place = id => (K.transit?.places?.() || []).find(p => p.id === id);
    const placeName = id => K.transit?.nameOf?.(id) || id;
    const near = () => { const a = S.pend, q = a && place(a.dest), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const chance = k => LUCK ? 1 : Math.min(0.92, 0.5 + (K.skills?.statLv?.(k) || 0) * 0.12);
    const dishes = () => Object.keys(K.bag?.state?.inv || {}).filter(x => x.startsWith("dish_") && x !== "dish_mystery" && K.bag.state.inv[x] > 0);
    function guests(host) {
      const met = new Set((K.specials?.list?.() || []).filter(s => s.met && s.id !== host).map(s => s.id));
      const linked = (K.bonds?.edges?.() || []).filter(e => e[0] === host || e[1] === host).map(e => e[0] === host ? e[1] : e[0]).filter(x => met.has(x));
      const rest = [...met].filter(x => !linked.includes(x)).sort((a, b) => (K.bonds?.score?.(b) || 0) - (K.bonds?.score?.(a) || 0));
      return [...new Set([...linked, ...rest])].slice(0, 2);
    }
    function invite(id, dest, day) { S.pend = { id, dest, day: day ?? d() }; S.cur = null; save(); return S.pend; }
    K.on("moving", e => { if (e?.id && e.dest) invite(e.id, e.dest, d() + 3 + hash("hw" + e.id + d()) % 2); });
    let told = -1;
    function tick() {
      const a = S.pend; if (!a) return;
      if (d() > a.day) { K.toast?.(`🏠 ${L(`${nm(a.id)}: "어제 집들이 못 와서 아쉬웠어. 다음에 밥 한번 해 줄게!"`, `${nm(a.id)}: "Missed you at the housewarming. I'll cook for you some other time!"`)}`); S.pend = null; S.cur = null; save(); return; }
      if (d() === a.day && h() >= 8 && told !== d()) { told = d(); K.toast?.(`🏠 ${L(`${nm(a.id)}: "오늘 저녁 6시부터 ${placeName(a.dest)} 우리 집에서 집들이 해! 꼭 와."`, `${nm(a.id)}: "Housewarming at my place in ${placeName(a.dest)} tonight from 6! Come!"`)}`); }
    }
    function gift(kind) {
      const a = S.pend; if (!a || S.cur || d() !== a.day || !evening() || !near()) return null;
      const g = GIFTS[kind]; if (!g) return null;
      let dish = null;
      if (kind === "dish") { dish = dishes()[0]; if (!dish) return null; const inv = K.bag.state.inv; inv[dish]--; if (!inv[dish]) delete inv[dish]; try { localStorage.setItem("kaist.bag.v1", JSON.stringify(K.bag.state)); } catch (e) {} }
      else if (K.wallet && !K.wallet.spend(g[2], L("집들이 선물", "Housewarming gift"))) return { poor: true };
      S.cur = { gift: kind, dish, guests: guests(a.id) }; save();
      return S.cur;
    }
    function play(i) {
      const a = S.pend, c = S.cur, o = GAME[i]; if (!a || !c || !o) return null;
      const ok = Math.random() < chance(o[0]);
      K.skills?.gain?.(o[0], ok ? 3 : 1);
      const host = 5 + GIFTS[c.gift][3];
      K.bonds?.add?.(a.id, host, "housewarm");
      for (const g of c.guests) K.bonds?.add?.(g, ok ? 3 : 1, "housewarm");
      K.life?.add?.("social", 30); K.life?.add?.("fun", 20); K.life?.add?.("hunger", 40);
      K.rpg?.addXP?.(35 + (ok ? 10 : 0), L("친구 집들이", "Housewarming"));
      K.clock?.advance?.(150);
      S.n++; S.last = { id: a.id, gift: c.gift, guests: c.guests, ok, day: d(), host }; S.pend = null; S.cur = null; save();
      K.emit("housewarm", { id: S.last.id, gift: S.last.gift, guests: S.last.guests, ok });
      return { ok, text: ok ? o[2] : o[3], end: S.last };
    }
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "housewarm"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      tick();
      const a = S.pend;
      if (!a) return frame([el("h2", null, L("🏠 집들이", "🏠 Housewarming")), el("p", null, S.last ? L(`지난번엔 ${nm(S.last.id)}의 집들이에 다녀왔어요.`, `Last time you went to ${nm(S.last.id)}'s housewarming.`) : L("이사를 도와준 친구가 나중에 집들이에 불러요.", "Friends you help move will invite you over later."))]);
      const parts = [el("h2", null, L(`🏠 ${nm(a.id)}의 집들이`, `🏠 ${nm(a.id)}'s Housewarming`))];
      if (d() !== a.day || !evening()) { parts.push(el("p", null, d() < a.day ? L(`${a.day - d()}일 뒤 저녁 6~10시, ${placeName(a.dest)}.`, `In ${a.day - d()} day(s), 6 to 10 p.m., ${placeName(a.dest)}.`) : L(`오늘 저녁 6~10시, ${placeName(a.dest)}.`, `Tonight 6 to 10 p.m., ${placeName(a.dest)}.`))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${placeName(a.dest)}(으)로 가요. 버스나 택시를 타요.`, `Head to ${placeName(a.dest)} by bus or taxi.`))); const t = btn(L("🚌 버스 노선 보기", "🚌 Bus routes"), () => { dialog.close(); K.transit?.open?.(); }); parts.push(t); return frame(parts); }
      if (!S.cur) {
        parts.push(el("p", null, `${emo(a.id)} ` + L(`"왔어? 들어와! 아직 상자 두 개는 못 풀었어."`, `"You're here? Come in! Two boxes still unpacked."`)), el("p", "sub", L("선물을 하나 골라요.", "Pick a gift.")));
        const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:6px";
        for (const [k, g] of Object.entries(GIFTS)) {
          if (k === "dish" && !dishes().length) continue;
          const label = k === "dish" ? `${K.bag.ITEMS[dishes()[0]]?.ic || g[0]} ${P(K.bag.ITEMS[dishes()[0]]?.n || g[1])} (${L("직접 만든 요리", "home-cooked")})` : `${g[0]} ${P(g[1])} ${K.wallet?.won?.(g[2]) || g[2]}`;
          const b = btn(label, () => { const r = gift(k); if (!r) return; if (r.poor) return K.toast?.(L("지갑이 비었어요...", "Your wallet is empty..."), true); open(); }); b.dataset.gift = k; b.style.textAlign = "left"; box.append(b);
        }
        parts.push(box); return frame(parts);
      }
      const c = S.cur, g = GIFTS[c.gift];
      parts.push(el("p", null, `${g[0]} ${P(g[4])}`));
      parts.push(el("p", null, c.guests.length ? L(`${c.guests.map(nm).join(", ")}도 왔다. 바닥에 둘러앉았다.`, `${c.guests.map(nm).join(", ")} came too. Everyone sits on the floor.`) : L("둘이서 바닥에 앉아 배달 음식을 펼쳤다.", "Just the two of you, takeout spread on the floor.")));
      const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:6px";
      GAME.forEach((o, i) => { const st = K.skills?.STATS?.[o[0]]; const b = btn(`${st ? st[0] + " " : ""}${P(o[1])}  (${Math.round(chance(o[0]) * 100)}%)`, () => { const r = play(i); if (!r) return; const e = r.end; frame([el("h2", null, L(`🏠 ${nm(e.id)}의 집들이`, `🏠 ${nm(e.id)}'s Housewarming`)), el("p", null, (r.ok ? "✅ " : "💦 ") + P(r.text)), el("p", null, L("돌아오는 길, 문자가 왔다. \"와 줘서 고마워. 이제 진짜 우리 집 같아.\"", "On the way back, a text: \"Thanks for coming. Now it really feels like home.\"")), el("p", "sub", L(`${nm(e.id)} 우정 +${e.host}` + (e.guests.length ? `, 손님 우정 +${r.ok ? 3 : 1}` : ""), `${nm(e.id)} +${e.host} friendship` + (e.guests.length ? `, guests +${r.ok ? 3 : 1}` : "")))]); dialog.querySelector("h2").id = "hw-done"; }); b.dataset.hw = i; b.style.textAlign = "left"; box.append(b); });
      parts.push(box); frame(parts);
    }
    let acc = 0;
    K.onFrame(() => { const now = performance.now(); if (now - acc < 4000) return; acc = now; tick(); });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const a = S.pend; if (!a || d() !== a.day || h() < 8) return null;
      const q = place(a.dest);
      return { ic: "🏠", color: "#d9825b", t: L(`${nm(a.id)}의 집들이`, `${nm(a.id)}'s housewarming`), m: L(`${placeName(a.dest)}, 저녁 6~10시`, `${placeName(a.dest)}, 6 to 10 p.m.`), ...(q && !near() ? { x: q.x, z: q.z, place: placeName(a.dest) } : { go: () => open() }) };
    });
    K.housewarm = { open, invite, gift, play, GIFTS, get state() { return S; } };
  });
})();
