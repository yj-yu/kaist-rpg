/* campus-hometowndish.js: 🍜 버디의 고향 국수. '국제 교류 버디'(buddy)와 친한 사이(우정 2단계)가 되고 스무이틀이 지나면, 버디가 "고향 얘기 들어 준 답으로 엄마가 해 주던 국수를 해 줄게. 재료 좀 같이 구해 줘"라고 한다. 한 번만.
   - 1단계 장보기: 역전시장(station-market) 9~18시. 고향 재료 셋은 여기 없으니 버디의 설명을 듣고 비슷한 걸 고른다(셋 가운데 하나씩).
   - 2단계 저녁: 장 본 날이나 그 뒤 18~22시 캠퍼스(기숙사 부엌). 맞게 고른 재료 수만큼 "엄마 맛"에 가까워진다.
     버디 우정 +4(둘 이상 +1, 셋이면 +1 더), 레시피 쪽지(가방).
   이벤트 hometownDish {step: ask|shop|dinner, hits}  why "hometowndish"
   API: KRPG.hometownDish = {open(), offer(), shop(picks), dinner(), NEEDS, state}  저장 "kaist.hometowndish.v1"  끄기 ?hometowndish=0, 시험 ?hometowndishany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]hometowndish=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.hometowndish.v1", ANY = /[?&]hometowndishany=1\b/.test(location.search), WHO = "buddy", PLACE = "station-market";
  // 재료: 버디 설명, 고를 것 셋 [이름], 맞는 번호
  const NEEDS = [
    [["\"고향 국수는 쌀로 만들어서 납작하고, 삶으면 반투명해져.\"", "\"Back home the noodles are made of rice, flat, and turn translucent when boiled.\""], [["🍜", ["쌀국수 면", "Rice noodles"]], ["🍝", ["스파게티 면", "Spaghetti"]], ["🥢", ["메밀 소바 면", "Buckwheat soba"]]], 0],
    [["\"국물엔 상큼하게 시큼한 걸 짜 넣어. 노랗지 않고 초록색 열매.\"", "\"You squeeze something sour into the broth. Not yellow, a green fruit.\""], [["🍋", ["레몬", "Lemon"]], ["🟢", ["라임", "Lime"]], ["🍊", ["유자", "Yuzu"]]], 1],
    [["\"마지막에 잎을 한 줌 올려. 향이 아주 세서 싫어하는 사람도 많아.\"", "\"At the end you top it with a handful of leaves. Very strong smell, lots of people hate it.\""], [["🌿", ["고수", "Cilantro"]], ["🥬", ["깻잎", "Perilla leaves"]], ["🧅", ["쪽파", "Scallions"]]], 0]
  ];
  let S = { at: -1, picks: [], shopAt: -1, done: false, hits: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = () => K.specials?.info?.(WHO)?.name || L("국제 교류 버디", "the exchange buddy"), emo = () => K.specials?.info?.(WHO)?.emoji || "🌏";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const pname = () => K.transit?.nameOf?.(PLACE) || L("역전시장", "Station Market");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const active = () => S.at >= 0 && !S.done;
    const shopped = () => S.shopAt >= 0;
    const canShop = () => active() && !shopped() && ready() && near() && (ANY || (h() >= 9 && h() < 18));
    const canEat = () => active() && shopped() && ready() && onCampus() && (ANY || (h() >= 18 && h() < 22));
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && !I.buddy_recipe) I.buddy_recipe = { ic: "📝", n: ["버디의 고향 국수 레시피", "Buddy's hometown noodle recipe"], price: 0, buff: 10, d: ["버디가 두 나라 말로 적은 쪽지. 맨 아래 '대전에서 구하는 법'은 내가 쓴 줄. 들고 있으면 10분 동안 XP +10%.", "A note in two languages from your buddy. The last line, 'how to find it in Daejeon,' is yours. Holding it gives +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"내 고향 얘기 한 시간 들어 줬잖아. 엄마가 해 주던 국수 해 줄게. 역전시장에서 재료 좀 같이 골라 줄래?\"", "\"You listened to me talk about home for an hour. Let me make my mom's noodles for you. Help me pick ingredients at Station Market?\""));
      K.emit("hometownDish", { step: "ask" });
      return true;
    }
    function shop(picks) {
      if (!canShop() || !Array.isArray(picks) || picks.length !== NEEDS.length || picks.some(p => ![0, 1, 2].includes(p))) return null;
      if (K.wallet && !ANY && K.wallet.spend && K.wallet.spend(9000, L("고향 국수 장보기", "Hometown noodle groceries")) === false) return { broke: true };
      S.picks = picks; S.shopAt = d(); save();
      K.emit("hometownDish", { step: "shop" });
      return { ok: true };
    }
    function dinner() {
      if (!canEat()) return null;
      const hits = S.picks.filter((p, i) => p === NEEDS[i][2]).length;
      S.done = true; S.hits = hits; save();
      reg(); K.bag?.add?.("buddy_recipe", 1);
      K.bonds?.add?.(WHO, 4 + (hits >= 2 ? 1 : 0) + (hits === 3 ? 1 : 0), "hometowndish");
      K.rpg?.addXP?.(35 + hits * 10, L("버디의 고향 국수", "Buddy's hometown noodles"));
      K.life?.add?.("hunger", 40); K.life?.add?.("social", 12); K.clock?.advance?.(80);
      K.emit("hometownDish", { step: "dinner", hits });
      return { hits };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 22 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      if (!shopped()) { const q = (K.transit?.places?.() || []).find(p => p.id === PLACE); return { ic: "🛒", color: "#ef6c00", t: L("버디와 고향 국수 장보기", "Shop for buddy's hometown noodles"), m: L(`${pname()}, 9~18시`, `${pname()}, 9:00-18:00`), x: q?.x, z: q?.z, place: pname(), go: canShop() ? () => open() : undefined, later: !canShop() }; }
      return { ic: "🍜", color: "#ef6c00", t: L("버디의 고향 국수 저녁", "Buddy's hometown noodle dinner"), m: L("캠퍼스 18~22시, 기숙사 부엌", "On campus 18:00-22:00, dorm kitchen"), go: canEat() ? () => open() : undefined, later: !canEat() };
    });
    let dialog = null, picks = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "hometowndish"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🍜 버디의 고향 국수", "🍜 Buddy's hometown noodles"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { picks = null; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L(`엄마 맛에 ${S.hits === 3 ? "거의 똑같이" : S.hits === 2 ? "꽤 가깝게" : "조금"} 다가간 국수였어요. 레시피는 가방에.`, `The noodles came ${S.hits === 3 ? "almost exactly" : S.hits === 2 ? "pretty close" : "a little closer"} to mom's taste. The recipe is in your bag.`))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("국제 교류 버디와 더 친해지면 고향 음식을 해 줄지도 몰라요.", "Get closer to your exchange buddy and they might cook you something from home."))); return fin(); }
      if (!shopped()) {
        if (!canShop()) { parts.push(el("p", null, L(`${pname()}에서 9~18시에 만나 장을 봐요.`, `Meet at ${pname()}, 9:00-18:00, to shop.`))); return fin(); }
        picks = picks || [];
        const k = picks.length;
        if (k < NEEDS.length) {
          const N = NEEDS[k];
          parts.push(el("p", "sub", L(`재료 ${k + 1}/${NEEDS.length}`, `Ingredient ${k + 1}/${NEEDS.length}`)), el("p", "say", `${emo()} ${nm()}: ${P(N[0])}`));
          N[1].forEach((c, i) => { const b = btn(`${c[0]} ${P(c[1])}`, () => { picks = [...picks, i]; open(); }); b.dataset.pick = i; parts.push(b); });
          return fin();
        }
        const ps = picks; picks = null; const r = shop(ps); if (!r) return open();
        if (r.broke) { parts.push(el("p", null, L("지갑이 9,000원보다 가벼워요.", "Your wallet is lighter than 9,000 won."))); return fin(); }
        const p = el("div"); p.id = "hometowndish-shop";
        p.append(el("p", "say", `${emo()} ${nm()}: ${L("\"장바구니가 고향 냄새 나. 저녁에 기숙사 부엌으로 와.\"", "\"The basket smells like home. Come to the dorm kitchen this evening.\"")}`), el("p", "sub", L("장본 값 9,000원. 저녁 18~22시에 캠퍼스에서.", "Groceries: 9,000 won. Dinner on campus, 18:00-22:00.")));
        return open(p);
      }
      if (!canEat()) { parts.push(el("p", null, L("저녁 18~22시에 캠퍼스 기숙사 부엌으로 와요.", "Come to the dorm kitchen on campus, 18:00-22:00."))); return fin(); }
      parts.push(el("p", null, L("기숙사 부엌에 낯선 향이 퍼진다. 버디가 그릇 두 개에 국수를 나눠 담는다.", "An unfamiliar smell fills the dorm kitchen. Your buddy splits the noodles into two bowls.")));
      const b = btn(L("🥢 같이 먹기", "🥢 Eat together"), () => {
        const r = dinner(); if (!r) return open();
        const p = el("div"); p.id = "hometowndish-done";
        p.append(el("p", "say", `${emo()} ${nm()}: ${r.hits === 3 ? L("\"...이거 진짜 엄마 맛이야. 어떻게 다 맞게 골랐어? 영상 통화로 엄마한테 보여 줘야겠다.\"", "\"...This really tastes like mom's. How did you pick everything right? I have to show my mom on a video call.\"") : L("\"엄마 맛은 아니지만 대전 맛이 섞였어. 이것도 좋다. 우리 둘이 만든 맛이니까.\"", "\"Not quite mom's, but there's some Daejeon in it. I like this too. It's a taste we made together.\"")}`), el("p", "sub", L("버디가 레시피 쪽지를 건넸어요.", "Your buddy handed you the recipe note.")));
        open(p);
      }); b.id = "hometowndish-eat"; parts.push(b);
      fin();
    }
    K.hometownDish = { open, offer, shop, dinner, NEEDS, get state() { return S; } };
  });
})();
