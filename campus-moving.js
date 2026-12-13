/* campus-moving.js: 📦 친구 이사 돕기. 친한 친구(우정 2단계 이상)가 기숙사를 나와 시내 원룸으로 이사한다며 도와 달라고 한다(8~12일마다 한 번).
   - 부탁을 받은 날과 다음 날(게임 8~20시)에 할 수 있다. 1) 기숙사 앞(40m)에서 짐 싸기 2) 버스나 택시로 새 동네(260m)까지 가서 짐 풀기.
   - 장면마다 길 셋에 능력치가 붙는다. 성공 확률 50% + 능력치 단계 x 12%(최대 92%). 성공하면 우정 +2씩, 깨진 물건이 없으면 덤.
   - 끝나면 짜장면을 같이 먹고 우정 +5, 친구가 이사 떡(가방)을 준다. 기한이 지나면 다른 친구들이 대신 도와준다(우정 변화 없음).
   이벤트 movingAsk {id, dest}, moving {id, dest, ok}  (ok = 성공한 장면 수, 0~2)
   API: KRPG.moving = {open(), accept(), pack(i), unpack(i), state}  저장 "kaist.moving.v1"  끄기 ?moving=0, 시험 ?movenow=1(바로 부탁) ?moveluck=1(항상 성공) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]moving=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.moving.v1", NOW = /[?&]movenow=1\b/.test(location.search), LUCK = /[?&]moveluck=1\b/.test(location.search);
  let S = { next: 6, ask: null, cur: null, n: 0, helped: {}, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // 이사 갈 동네와 그 동네 한마디
  const DEST = {
    "yuseong-center": ["온천 동네라 퇴근길에 족욕하고 올 거야.", "It's the hot-spring neighborhood. Foot baths after work."],
    noeun: ["시장이 가까워. 과일이 싸대.", "The market's close. Fruit is cheap, they say."],
    "wolpyeong-galma": ["지하철역 바로 앞이야. 알람을 오 분 늦게 맞춰도 돼.", "Right by the subway. I can set my alarm five minutes later."],
    "dunsan-tanbang": ["창문으로 공원이 보여. 그거 하나 보고 계약했어.", "I can see the park from the window. Signed for that alone."],
    "doan-gwanjeo": ["호수 공원 산책길이 있어. 운동하겠다는 다짐은 아직 박스 안에 있어.", "There's a lake park trail. My resolution to exercise is still in a box."],
    "gwanpyeong-jeonmin": ["인턴 하는 회사까지 걸어서 십 분이야.", "Ten minutes' walk to my internship."],
    "doryong-sinseong": ["연구단지 옆이라 밤에도 조용해. 한빛탑이 창으로 보여.", "Next to the research park, quiet at night. Hanbit Tower from the window."],
    "daeheung-eunhaeng-seonhwa": ["원도심 옥탑이야. 밤마다 거리 공연이 들려.", "A downtown rooftop room. Street music every night."],
    "station-market": ["역전시장 위층이야. 반찬 사러 계단만 내려가면 돼.", "Above the station market. Side dishes are one flight down."],
    "yongjeon-gayang": ["터미널이 가까워서 고향 가기 편해.", "Close to the terminal. Easy trips home."],
    "daedeok-songchon": ["조용한 단지야. 버스는 한 번 갈아타지만.", "A quiet complex. One bus transfer, though."],
    "junggu-south": ["보문산 아래야. 아침마다 새소리에 깨.", "Right under Bomunsan. Birdsong every morning."],
  };
  const PACK = [
    ["str", ["상자 두 개씩 한 번에 들기", "Carry two boxes at a time"], ["팔이 떨렸지만 계단 세 층을 한 번에 끝냈다.", "Arms shaking, but three flights done in one go."], ["두 번째 상자가 미끄러졌다. 머그컵 하나가 깨졌다.", "The second box slipped. One mug didn't make it."]],
    ["int", ["테트리스처럼 차곡차곡 넣기", "Pack it like Tetris"], ["상자 넷이 셋으로 줄었다. 친구가 감탄했다.", "Four boxes became three. Your friend is impressed."], ["다 넣고 보니 노트북 충전기가 맨 밑에 있다.", "Packed, and the laptop charger is at the very bottom."]],
    ["cha", ["복도 친구들 불러 줄 서서 나르기", "Call the hallway crew for a relay line"], ["여섯 명이 줄을 서니 십 분 만에 끝났다.", "Six people in a line. Done in ten minutes."], ["다들 도와주러 왔다가 수다만 떨고 갔다.", "Everyone came to help and mostly chatted."]]
  ];
  const UNPACK = [
    ["art", ["방 배치를 같이 꾸미기", "Design the room layout together"], ["침대를 창가로 옮기니 방이 두 배로 넓어 보인다.", "Bed by the window, and the room looks twice as big."], ["책상을 세 번 옮기고 결국 처음 자리로 돌아왔다.", "You move the desk three times and end up where you started."]],
    ["str", ["조립 가구 맡기", "Take on the flat-pack furniture"], ["나사 하나 안 남기고 책장을 세웠다.", "The bookshelf stands, not a single screw left over."], ["나사가 네 개 남았다. 일단 흔들리진 않는다.", "Four screws left over. It doesn't wobble. Yet."]],
    ["cha", ["옆집에 인사 떡 돌리기", "Hand out welcome rice cakes to neighbors"], ["옆집 할머니가 반찬 통을 들려 보냈다.", "The grandma next door sends back a side-dish container."], ["초인종을 눌렀는데 아무도 없었다. 떡은 우리가 먹었다.", "Nobody's home. You eat the rice cakes yourselves."]]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

  K.onBuilt(() => {
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.movecake) K.bag.ITEMS.movecake = { ic: "🍡", n: ["이사 떡", "Moving-day rice cake"], price: 0, hp: 35, d: ["체력 35 회복 (친구가 준 이사 떡)", "Heals 35 HP (a thank-you from a friend)"] }; };
    setTimeout(reg, 0);
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const open8 = () => h() >= 8 && h() < 20;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const place = id => (K.transit?.places?.() || []).find(p => p.id === id);
    const placeName = id => K.transit?.nameOf?.(id) || id;
    const dorms = () => (K.buildings || []).filter(b => b?.b?.k === "dorm" && b.c);
    const nearDorm = () => { const p = K.player?.pos; return !!p && dorms().some(b => Math.hypot(b.c[0] - p.x, b.c[1] - p.z) < 40); };
    const nearDest = () => { const q = place(S.cur?.dest), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const chance = k => LUCK ? 1 : Math.min(0.92, 0.5 + (K.skills?.statLv?.(k) || 0) * 0.12);
    // 부탁 만들기
    function maybeAsk() {
      // 방 보러 가기(campus-roomhunt.js)로 방을 정한 친구는 사흘 뒤 그 동네로 이사한다며 부른다
      const rh = K.roomHunt?.state?.last, rhOk = rh && S.helped[rh.id] == null && S.ask?.id !== rh.id && d() - rh.day >= 3 && d() - rh.day <= 12 && !K.abroad?.away?.(rh.id);
      if (S.cur || S.ask || (!NOW && !rhOk && d() < S.next)) return;
      if (rhOk) {
        const dest = DEST[rh.hood] ? rh.hood : Object.keys(DEST)[hash(rh.id + d()) % Object.keys(DEST).length];
        S.ask = { id: rh.id, dest, day: d() }; save();
        K.toast?.(`📦 ${L(`${nm(rh.id)}: "같이 본 그 방으로 이사해! 짐 좀 같이 날라 줄래? 짜장면 살게."`, `${nm(rh.id)}: "Moving into the place we picked! Help me carry boxes? Jjajangmyeon's on me."`)}`);
        K.emit("movingAsk", { id: rh.id, dest }); return;
      }
      const cand = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2 && S.helped[s.id] == null).map(s => s.id);
      if (!cand.length) { if (!NOW) S.next = d() + 2; save(); return; }
      const id = cand[hash("mv" + d()) % cand.length], keys = Object.keys(DEST), dest = keys[hash(id + d()) % keys.length];
      S.ask = { id, dest, day: d() }; save();
      K.toast?.(`📦 ${L(`${nm(id)}: "나 이사해! 짐 좀 같이 날라 줄래? 짜장면 살게."`, `${nm(id)}: "I'm moving out! Help me carry boxes? Jjajangmyeon's on me."`)}`);
      K.emit("movingAsk", { id, dest });
    }
    function expire() {
      const a = S.cur || S.ask; if (!a || d() <= a.day + 1) return;
      K.toast?.(`📦 ${L(`${nm(a.id)}의 이사는 다른 친구들이 도와서 끝났대요.`, `${nm(a.id)}'s move got done with help from other friends.`)}`);
      S.ask = null; S.cur = null; S.next = d() + 8 + hash("nx" + d()) % 5; save();
    }
    function accept() { if (!S.ask) return false; S.cur = { ...S.ask, step: 0, ok: 0, broke: 0 }; S.ask = null; save(); return true; }
    function scene(list, i, forced) {
      const o = list[i]; if (!o) return null;
      const ok = forced != null ? !!forced : Math.random() < chance(o[0]);
      K.skills?.gain?.(o[0], ok ? 3 : 1);
      if (ok) { S.cur.ok++; K.bonds?.add?.(S.cur.id, 2, "moving"); }
      return { ok, text: ok ? o[2] : o[3] };
    }
    // forced: 짐 퍼즐(campus-dormmove.js K.packPuzzle)로 싼 결과(다 넣었으면 true)
    function pack(i, forced) {
      if (!S.cur || S.cur.step !== 0 || !open8() || !nearDorm()) return null;
      const r = scene(PACK, i, forced); if (!r) return null;
      if (!r.ok && i === 0) S.cur.broke = 1;
      S.cur.step = 1; save(); K.clock?.advance?.(60); return r;
    }
    function unpack(i) {
      if (!S.cur || S.cur.step !== 1 || !open8() || !nearDest()) return null;
      const r = scene(UNPACK, i); if (!r) return null;
      const c = S.cur; K.clock?.advance?.(120);
      K.bonds?.add?.(c.id, 5 + (c.broke ? 0 : 1), "moving");
      reg(); K.bag?.add?.("movecake", 1);
      K.life?.add?.("hunger", 50); K.life?.add?.("energy", -20); K.life?.add?.("social", 20);
      K.rpg?.addXP?.(40 + c.ok * 10, L("친구 이사 돕기", "Helped a friend move"));
      S.helped[c.id] = d(); (S.homes = S.homes || {})[c.id] = c.dest; S.n++; S.last = { id: c.id, dest: c.dest, ok: c.ok, broke: c.broke, day: d() }; S.cur = null; S.next = d() + 8 + hash("nx" + d()) % 5; save();
      K.emit("moving", { id: c.id, dest: c.dest, ok: S.last.ok });
      return { ...r, end: S.last };
    }
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "moving"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = id => el("h2", null, L(`📦 ${nm(id)}의 이사`, `📦 ${nm(id)}'s Move`));
    function choices(list, fn) {
      const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:6px";
      list.forEach((o, i) => { const st = K.skills?.STATS?.[o[0]]; const b = btn(`${st ? st[0] + " " : ""}${P(o[1])}  (${Math.round(chance(o[0]) * 100)}%)`, () => fn(i)); b.dataset.mv = i; b.style.textAlign = "left"; box.append(b); });
      return box;
    }
    function open() {
      expire();
      if (S.ask) {
        const a = S.ask, parts = [title(a.id), el("p", null, `${emo(a.id)} ` + L(`"기숙사 나와서 ${placeName(a.dest)}에 원룸 구했어! 짐이 생각보다 많아. 오늘이나 내일 낮에 도와줄 수 있어?"`, `"I found a studio in ${placeName(a.dest)}! More stuff than I thought. Can you help today or tomorrow, daytime?"`)), el("p", "sub", P(DEST[a.dest]))];
        const ok = btn(L("📦 좋아, 도와줄게!", "📦 Sure, I'll help!"), () => { accept(); open(); }); ok.id = "mv-accept"; parts.push(ok); return frame(parts);
      }
      const c = S.cur; if (!c) { const parts = [el("h2", null, L("📦 친구 이사 돕기", "📦 Moving Day"))]; parts.push(el("p", null, S.last ? L(`지난번엔 ${nm(S.last.id)}의 이사를 도왔어요. 친구가 또 부탁하면 알려 줄게요.`, `Last time you helped ${nm(S.last.id)} move. You'll hear when someone asks again.`) : L("친한 친구가 이사하면 부탁이 와요.", "Close friends will ask when they move."))); return frame(parts); }
      const parts = [title(c.id)];
      if (!open8()) { parts.push(el("p", null, L("이사는 낮(8~20시)에 해요.", "Moving happens in the daytime (8 to 20)."))); return frame(parts); }
      if (c.step === 0) {
        if (!nearDorm()) { parts.push(el("p", null, L("먼저 기숙사 앞으로 가서 짐을 싸요.", "First, head to the dorm and pack."))); const g = btn(L("🧭 가까운 기숙사로", "🧭 Nearest dorm"), () => { const p = K.player?.pos, b = dorms().sort((a, b2) => Math.hypot(a.c[0] - p.x, a.c[1] - p.z) - Math.hypot(b2.c[0] - p.x, b2.c[1] - p.z))[0]; dialog.close(); if (b) K.gwanakUI?.guideToStop?.({ x: b.c[0], z: b.c[1], name: "기숙사", en: "Dorm" }); }); parts.push(g); return frame(parts); }
        parts.push(el("p", null, L("방 안에 상자가 일곱 개, 이불 보따리가 두 개. 친구가 \"생각보다 많지?\" 하고 웃는다.", "Seven boxes and two bundles of bedding. \"More than you expected, right?\" your friend laughs.")));
        const packed = r => { if (!r) return; const out = [title(c.id), el("p", null, (r.ok ? "✅ " : "💦 ") + P(r.text)), el("p", null, L(`짐을 용달 트럭에 실었다. 이제 ${placeName(c.dest)}(으)로 가서 짐을 풀어요. 버스나 택시를 타요.`, `Loaded onto the truck. Now head to ${placeName(c.dest)} to unpack. Take a bus or taxi.`))]; const t = btn(L("🚌 버스 노선 보기", "🚌 Bus routes"), () => { dialog.close(); K.transit?.open?.(); }); t.id = "mv-bus"; out.push(t); frame(out); };
        parts.push(choices(PACK, i => {
          // 테트리스처럼 넣기는 진짜 짐 퍼즐로(퍼즐 모듈이 꺼져 있으면 능력치로)
          if (i === 1 && K.packPuzzle) { dialog.close(); K.packPuzzle({ seed: "mv" + c.id + c.day, title: L(`📦 ${nm(c.id)}의 짐 싸기`, `📦 Packing for ${nm(c.id)}`), intro: L("상자 하나에 빈틈없이 넣으면 성공. 물건을 고르고(한 번 더 누르면 돌리기) 상자 칸을 눌러요.", "Fill one box with no gaps to succeed. Pick an item (tap again to rotate), then tap a box cell."), onDone: left => packed(pack(1, left === 0)) }); return; }
          packed(pack(i));
        }));
        return frame(parts);
      }
      if (!nearDest()) { parts.push(el("p", null, L(`${placeName(c.dest)}(으)로 가요. 친구가 트럭과 먼저 가 있어요.`, `Go to ${placeName(c.dest)}. Your friend went ahead with the truck.`))); const t = btn(L("🚌 버스 노선 보기", "🚌 Bus routes"), () => { dialog.close(); K.transit?.open?.(); }); parts.push(t); return frame(parts); }
      parts.push(el("p", null, `${emo(c.id)} ` + L(`"왔어? 여기가 내 방이야!" ${P(DEST[c.dest])}`, `"You made it? This is my place!" ${P(DEST[c.dest])}`)));
      parts.push(choices(UNPACK, i => { const r = unpack(i); if (!r) return; const e = r.end; frame([title(e.id), el("p", null, (r.ok ? "✅ " : "💦 ") + P(r.text)), el("p", null, L(`상자 위에 신문지를 깔고 짜장면을 먹었다. ${nm(e.id)}: "너 없었으면 오늘 못 끝냈어. 이거 이사 떡, 가져가."`, `Newspaper on a box, jjajangmyeon for two. ${nm(e.id)}: "Couldn't have finished without you. Take some moving-day rice cake."`)), el("p", "sub", L(`우정 +${5 + (e.broke ? 0 : 1)}${e.ok ? `, 잘 해낸 장면 ${e.ok}개(우정 +${e.ok * 2})` : ""}, 🍡 이사 떡`, `+${5 + (e.broke ? 0 : 1)} friendship${e.ok ? `, ${e.ok} great scenes (+${e.ok * 2})` : ""}, 🍡 rice cake`))]); dialog.querySelector("h2").id = "mv-done"; }));
      frame(parts);
    }
    let acc = 0;
    K.onFrame(() => { const now = performance.now(); if (now - acc < 3000) return; acc = now; maybeAsk(); expire(); });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.ask) return { ic: "📦", color: "#c08a4a", t: L(`${nm(S.ask.id)}의 이사 부탁`, `${nm(S.ask.id)} asks for moving help`), m: L("답하기", "Answer"), go: () => open() };
      const c = S.cur; if (!c) return null;
      if (c.step === 0) return { ic: "📦", color: "#c08a4a", t: L("이사 돕기: 짐 싸기", "Moving: pack up"), m: L("기숙사 앞, 낮 8~20시", "At the dorm, 8 to 20"), go: () => open() };
      const q = place(c.dest);
      return { ic: "📦", color: "#c08a4a", t: L("이사 돕기: 짐 풀기", "Moving: unpack"), m: placeName(c.dest), ...(q && !nearDest() ? { x: q.x, z: q.z, place: placeName(c.dest) } : { go: () => open() }) };
    });
    K.moving = { open, accept, pack, unpack, get state() { return S; } };
  });
})();
