/* campus-lostdog.js: 🐕 콩이를 찾아서. 레벨 2부터 노은 동네(260m)에 가면 농산물 시장 나물 가게 사장님이 잃어버린 강아지 콩이 전단을 붙이고 있다.
   대전 동네를 버스, 도시철도로 옮겨 다니며 동네 이웃(campus-townfolk와 같은 사람들)에게 목격담을 듣는다:
   노은 → 갈마동 칼국수집 사장님 → 학원가 문구점 사장님 → 도안 호수공원 산책 반장 → 콩이와 만남.
   - 목격 장면마다 능력치 길 셋(성공 55% + 단계 x 10%). 성공하면 다음 동네가 하나로 딱 나오고, 실패하면 후보 둘이 나온다(틀린 쪽에 가면 헛걸음, 거기서 바른 곳을 듣는다).
   - 마지막 호수공원에서 콩이를 부르는 장면: 실패하면 콩이가 달아나 한 시간(게임) 뒤 다시. 찾으면 XP 120, 사장님의 나물 반찬(가방), 칭호.
   이벤트 lostDogStep {step, ok}, lostDogFound {tries}
   API: KRPG.lostDog = {open(), scene(i), state}  저장 "kaist.lostdog.v1"  끄기 ?lostdog=0, 시험 ?dogluck=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lostdog=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.lostdog.v1", LUCK = /[?&]dogluck=1\b/.test(location.search);
  // step: 0 아직, -1 전단 봄, 1~3 목격담, 4 호수공원, 5 끝
  let S = { step: 0, at: null, cands: null, tries: 0, wait: -1, done: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const ROUTE = ["noeun", "wolpyeong-galma", "dunsan-tanbang", "doan-gwanjeo", "doan-gwanjeo"];
  const DECOY = { "wolpyeong-galma": "yuseong-center", "dunsan-tanbang": "daeheung-eunhaeng-seonhwa", "doan-gwanjeo": "gwanpyeong-jeonmin" };
  const WHO = {
    "wolpyeong-galma": ["🍜", ["갈마동 칼국수집 사장님", "Galma noodle shop owner"], ["\"갈색 작은 개? 아침에 가게 앞에서 멸치 국물 냄새 맡고 한참 앉아 있었어.\"", "\"Small brown dog? Sat outside my shop this morning sniffing the anchovy broth.\""]],
    "dunsan-tanbang": ["✏️", ["학원가 문구점 사장님", "Academy street stationery owner"], ["\"학원 끝난 애들이 귀엽다고 소시지를 줬다더라. 그러고는 공원 쪽으로...\"", "\"Kids out of cram school fed it sausages. Then it headed toward the park...\""]],
    "doan-gwanjeo": ["🚶", ["도안 호수공원 산책 반장", "Doan lake park walking captain"], ["\"오늘 산책길에 낯선 갈색 강아지가 오리 쫓아다니던데? 저기 호숫가!\"", "\"A strange brown pup was chasing ducks on my walk today. Over by the lake!\""]]
  };
  const SCENE = [
    ["cha", ["가게 손님들에게 사진 보여 주며 묻기", "Show the photo to customers and ask"], ["손님 하나가 \"아, 그 개!\" 하고 방향을 딱 짚어 줬다.", "One customer says \"Oh, that dog!\" and points the exact way."], ["다들 고개를 갸웃한다. 갈색 개가 한둘이 아니라나.", "Everyone tilts their head. Plenty of brown dogs around, apparently."]],
    ["int", ["가게 앞 방범 카메라 화면 부탁하기", "Ask to check the shop's security camera"], ["화면 구석에 콩이가 지나가는 게 찍혔다. 방향도 보인다.", "Kong-i crosses the corner of the frame. You can see which way."], ["화면이 흐려서 개인지 비닐봉지인지 모르겠다.", "Too blurry to tell a dog from a plastic bag."]],
    ["str", ["골목을 한 바퀴 뛰며 \"콩아!\" 부르기", "Run the alleys calling \"Kong-i!\""], ["골목 끝 아이들이 \"그 강아지 저쪽 갔어요!\" 하고 외쳤다.", "Kids at the end of the alley shout, \"It went that way!\""], ["숨만 찼다. 고양이 한 마리가 대답했다.", "Just out of breath. A cat answers instead."]]
  ];
  const FINAL = [
    ["art", ["간식 봉지를 바스락바스락", "Rustle a treat bag"], ["콩이 귀가 쫑긋. 꼬리를 흔들며 곧장 달려왔다.", "Kong-i's ears perk up. Tail wagging, it runs straight to you."], ["오리들이 먼저 몰려왔다. 콩이는 놀라서 덤불로 숨었다.", "The ducks arrive first. Kong-i bolts into the bushes."]],
    ["cha", ["쪼그려 앉아 이름을 부드럽게 부르기", "Crouch and call its name softly"], ["콩이가 조심조심 다가와 손등 냄새를 맡더니 품에 안겼다.", "Kong-i creeps closer, sniffs your hand, and leaps into your arms."], ["콩이가 고개만 갸웃하고 산책로 저편으로 가 버렸다.", "Kong-i tilts its head and trots off down the path."]],
    ["str", ["재빨리 달려가 안기", "Dash over and scoop it up"], ["한 번에 안았다! 콩이가 얼굴을 핥았다.", "Got it in one go! Kong-i licks your face."], ["콩이가 놀이인 줄 알고 더 빨리 달아났다.", "Kong-i thinks it's a game and runs faster."]]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.namul) K.bag.ITEMS.namul = { ic: "🥬", n: ["사장님의 나물 반찬", "The vendor's seasoned greens"], price: 0, hp: 40, buff: 15, d: ["체력 40, 15분 동안 XP +10% (콩이 엄마 손맛)", "40 HP, +10% XP for 15 min (Kong-i's mom's cooking)"] }; };
    setTimeout(reg, 0);
    const d = () => K.clock?.day ?? 0, mins = () => d() * 1440 + Math.floor((K.clock?.hour ?? 12) * 60);
    const lv = () => K.rpg?.level?.() ?? 1;
    const place = id => (K.transit?.places?.() || []).find(p => p.id === id);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const near = id => { const q = place(id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const chance = k => LUCK ? 1 : Math.min(0.92, 0.55 + (K.skills?.statLv?.(k) || 0) * 0.1);
    const target = () => S.step >= 1 && S.step <= 4 ? ROUTE[S.step] : null;
    function scene(i) {
      const st = S.step, id = target(); if (!id || !near(id)) return null;
      if (st === 4) {
        if (S.wait > mins()) return null;
        const o = FINAL[i]; if (!o) return null;
        const ok = Math.random() < chance(o[0]); S.tries++;
        K.skills?.gain?.(o[0], ok ? 3 : 1);
        if (!ok) { S.wait = mins() + 60; save(); K.emit("lostDogStep", { step: 4, ok }); return { ok, text: o[3] }; }
        S.step = 5; S.done = d(); save(); reg();
        K.bag?.add?.("namul", 2);
        K.rpg?.addXP?.(120, L("콩이를 찾았다", "Found Kong-i"));
        K.life?.add?.("fun", 25); K.life?.add?.("social", 15);
        K.emit("lostDogStep", { step: 4, ok }); K.emit("lostDogFound", { tries: S.tries });
        return { ok, text: o[2], end: true };
      }
      const o = SCENE[i]; if (!o) return null;
      const ok = Math.random() < chance(o[0]);
      K.skills?.gain?.(o[0], ok ? 3 : 1);
      K.rpg?.addXP?.(20, L("콩이 찾기", "Searching for Kong-i"));
      S.step++; const nx = ROUTE[S.step];
      S.cands = ok || nx === id || !DECOY[nx] ? [nx] : (S.step % 2 ? [nx, DECOY[nx]] : [DECOY[nx], nx]); save();
      K.emit("lostDogStep", { step: st, ok });
      return { ok, text: ok ? o[2] : o[3], cands: S.cands };
    }
    // 헛걸음: 후보 가운데 틀린 동네에 가면 바른 곳을 알려 준다
    let acc = 0;
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 3000) return; acc = now;
      if (S.step === 0 && lv() >= 2 && near("noeun")) { S.step = -1; save(); K.toast?.(L("🐕 시장 앞 전봇대에 전단이 붙어 있다. '강아지 콩이를 찾습니다.' 나물 가게 사장님이 울먹이며 전단을 붙이고 있다. 목표판에서 말 걸어 봐요.", "🐕 A flyer on a pole by the market: 'Lost dog: Kong-i.' The vendor, teary, is putting up more. Check your goals panel."), true); }
      if (S.cands?.length === 2) for (const c of S.cands) if (c !== target() && near(c)) { S.cands = [target()]; save(); K.toast?.(L(`🐕 ${pname(c)}에서는 아무도 못 봤대요. 그럼 ${pname(target())} 쪽이다!`, `🐕 Nobody saw it in ${pname(c)}. Must be ${pname(target())}!`), true); }
    });
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lostdog"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🐕 콩이를 찾아서", "🐕 Finding Kong-i"));
    const candText = c => c.length === 1 ? L(`다음: ${pname(c[0])}`, `Next: ${pname(c[0])}`) : L(`${pname(c[0])} 아니면 ${pname(c[1])}... 어느 쪽일까?`, `${pname(c[0])} or ${pname(c[1])}... which one?`);
    function choices(list, fn) {
      const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:6px";
      list.forEach((o, i) => { const s2 = K.skills?.STATS?.[o[0]]; const b = btn(`${s2 ? s2[0] + " " : ""}${P(o[1])}  (${Math.round(chance(o[0]) * 100)}%)`, () => fn(i)); b.dataset.dog = i; b.style.textAlign = "left"; box.append(b); });
      return box;
    }
    function open() {
      const parts = [title()];
      if (S.step === -1) {
        parts.push(el("p", null, L("🥬 사장님: \"우리 콩이가 어제 장 보러 나왔다가 줄이 풀렸어. 갈색에 귀 한쪽이 접혔어. 학생, 버스 타고 다니잖아. 혹시 보면...\"", "🥬 The vendor: \"Kong-i slipped the leash at the market yesterday. Brown, one ear folded. You ride the buses, right? If you see...\"")));
        const b = btn(L("🐕 제가 찾아볼게요!", "🐕 I'll find Kong-i!"), () => { S.step = 1; S.cands = [ROUTE[1]]; save(); open(); }); b.id = "dog-accept"; parts.push(b); return frame(parts);
      }
      if (S.step === 5) { parts.push(el("p", null, L("콩이는 사장님 품으로 돌아갔어요. 노은 시장에 가면 콩이가 꼬리를 흔들어요.", "Kong-i is back home. Visit the Noeun market and it wags its tail at you."))); return frame(parts); }
      const id = target();
      if (!id) { parts.push(el("p", null, L("레벨 2가 되면 노은 시장에 가 봐요. 누군가 도움이 필요해요.", "At level 2, visit the Noeun market. Someone needs help."))); return frame(parts); }
      if (!near(id)) { parts.push(el("p", null, candText(S.cands || [id]))); const t = btn(L("🚌 버스, 도시철도 노선 보기", "🚌 Bus and metro routes"), () => { dialog.close(); K.transit?.open?.(); }); parts.push(t); return frame(parts); }
      if (S.step === 4) {
        if (S.wait > mins()) { parts.push(el("p", null, L("콩이가 덤불 속에 숨었다. 조금 있다가 다시 불러 보자(게임 한 시간).", "Kong-i is hiding in the bushes. Try again in a bit (one game hour)."))); return frame(parts); }
        const w = WHO[id]; parts.push(el("p", null, `${w[0]} ${P(w[1])}: ${P(w[2])}`), el("p", null, L("호숫가 산책로, 갈색 강아지 한 마리가 오리를 쳐다보고 있다. 귀 한쪽이 접혔다. 콩이다!", "On the lakeside path, a brown pup watches the ducks. One ear folded. It's Kong-i!")));
        parts.push(choices(FINAL, i => { const r = scene(i); if (!r) return; const out = [title(), el("p", null, (r.ok ? "✅ " : "💦 ") + P(r.text))]; if (r.end) { out.push(el("h3", null, L("🐕 콩이를 찾았다!", "🐕 Found Kong-i!")), el("p", null, L("사장님이 버스를 타고 한달음에 왔다. 콩이를 꼭 안고 한참 말이 없더니, 반찬 통 두 개를 쥐여 줬다. \"학생, 이거 먹고 공부 잘해.\"", "The vendor rushes over by bus, holds Kong-i tight for a long while, then presses two side-dish tubs into your hands. \"Eat well and study hard.\"")), el("p", "sub", L("XP +120, 🥬 사장님의 나물 반찬 2", "+120 XP, 🥬 the vendor's greens x2"))); } else out.push(el("p", "sub", L("게임 한 시간 뒤 다시 불러 봐요.", "Try again in one game hour."))); frame(out); if (r.end) dialog.querySelector("h3").id = "dog-done"; }));
        return frame(parts);
      }
      const w = WHO[id]; parts.push(el("p", null, `${w[0]} ${P(w[1])}: ` + L("\"무슨 일이야? 강아지?\"", "\"What's up? A dog?\"")));
      parts.push(choices(SCENE, i => { const r = scene(i); if (!r) return; frame([title(), el("p", null, (r.ok ? "✅ " : "💦 ") + P(r.text)), el("p", null, `${w[0]} ${P(w[2])}`), el("p", "sub", candText(r.cands))]); }));
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const g = { ic: "🐕", color: "#b07a3c", t: L("콩이를 찾아서", "Finding Kong-i") };
      if (S.step === -1) return { ...g, m: L("노은 시장 사장님에게 말 걸기", "Talk to the Noeun market vendor"), go: () => open() };
      const id = target(); if (!id) return null;
      if (near(id)) return { ...g, m: S.step === 4 ? L("호숫가에서 콩이 부르기", "Call Kong-i by the lake") : L(`${pname(id)}에서 목격담 듣기`, `Ask around in ${pname(id)}`), go: () => open() };
      const c = S.cands || [id], q = place(c[0]);
      return { ...g, m: c.length === 1 ? pname(c[0]) : L(`${pname(c[0])}? ${pname(c[1])}?`, `${pname(c[0])}? ${pname(c[1])}?`), ...(c.length === 1 && q ? { x: q.x, z: q.z, place: pname(c[0]) } : { go: () => open() }) };
    });
    K.lostDog = { open, scene, get state() { return S; } };
  });
})();
