/* campus-pot.js: 🌱 기숙사 창가 화분. 기숙사 건물 카드에서 씨앗(3,000원)을 사서 심고, 하루 한 번(게임 날) 물을 준다. 한 번에 화분 하나.
   - 씨앗 셋: 해바라기(꽃다발 → 친구 선물, 우정 +10, 꽃 좋아하는 친구 +14), 방울토마토(가방에 토마토 5개), 바질(가방에 바질 3묶음, XP +10% 10분).
   - 여섯 번 물 주면 다 자란다. 이틀 넘게 안 주면 한 단계 시든다(0 아래로는 안 내려감). 기숙사 60m 안이면 목표판 줄에서 바로 물 줄 수 있다.
   이벤트 plantWater {kind, stage}, plantHarvest {kind}, plantGift {id, liked}
   API: KRPG.pot = {open(), plant(kind), water(), harvest(), gift(id), state}  저장 "kaist.pot.v1"  끄기 ?pot=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]pot=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.pot.v1", SEED = 3000, FULL = 6;
  let S = { kind: null, stage: 0, watered: -1, planted: -1, n: 0, bouquet: 0, gifts: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const KINDS = {
    sun: { ic: "🌻", n: ["해바라기", "Sunflower"], st: ["🟫", "🌱", "🌱", "🌿", "🌿", "🪴", "🌻"], d: ["다 자라면 꽃다발이 돼요. 친구에게 선물해요.", "Grows into a bouquet to give a friend."] },
    tomato: { ic: "🍅", n: ["방울토마토", "Cherry tomato"], st: ["🟫", "🌱", "🌱", "🌿", "🌿", "🪴", "🍅"], d: ["다 자라면 토마토 다섯 알을 가방에.", "Harvest five tomatoes into your bag."] },
    basil: { ic: "🌿", n: ["바질", "Basil"], st: ["🟫", "🌱", "🌱", "🌱", "🌿", "🌿", "🌿"], d: ["다 자라면 바질 세 묶음. 향이 좋아 기운이 나요.", "Harvest three bunches. The scent perks you up."] }
  };
  const LINES = [["흙이 촉촉해졌다.", "The soil darkens, damp."], ["새싹이 고개를 들었다.", "A sprout lifts its head."], ["잎이 두 장 더 났다.", "Two more leaves."], ["창가 햇빛 쪽으로 몸을 기울인다.", "It leans toward the window light."], ["줄기가 손가락만큼 굵어졌다.", "The stem is finger-thick now."], ["봉오리가 맺혔다. 거의 다 왔다!", "A bud! Almost there!"], ["다 자랐다!", "Fully grown!"]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const reg = () => {
      if (!K.bag?.ITEMS) return;
      K.bag.ITEMS.tomato ||= { ic: "🍅", n: ["방울토마토", "Cherry tomato"], price: 0, hp: 15, d: ["체력 15 회복 (직접 키운 토마토)", "Heals 15 HP (home-grown)"] };
      K.bag.ITEMS.basil ||= { ic: "🌿", n: ["바질 한 묶음", "Basil bunch"], price: 0, hp: 5, buff: 10, d: ["체력 5, 10분 동안 XP +10% (직접 키운 바질)", "5 HP, +10% XP for 10 min (home-grown)"] };
    };
    setTimeout(reg, 0);
    const d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const dorms = () => (K.buildings || []).filter(b => b?.b?.k === "dorm" && b.c);
    const nearDorm = () => { const p = K.player?.pos; return !!p && dorms().some(b => Math.hypot(b.c[0] - p.x, b.c[1] - p.z) < 60); };
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met).map(s => s.id);
    // 이틀 넘게 안 주면 하루에 한 단계씩 시듦(물 줄 때 계산)
    function wilt() { if (!S.kind || S.stage >= FULL || S.watered < 0) return 0; const gap = d() - S.watered; if (gap <= 2) return 0; const w = Math.min(S.stage, gap - 2); S.stage -= w; S.watered = d() - 2; save(); return w; }
    function plant(kind) {
      if (S.kind || !KINDS[kind]) return null;
      if (K.wallet && !K.wallet.spend(SEED, L("화분 씨앗", "Seeds"))) return { poor: true };
      S.kind = kind; S.stage = 0; S.watered = -1; S.planted = d(); save(); return S;
    }
    function water() {
      if (!S.kind || S.stage >= FULL || S.watered === d()) return null;
      const w = wilt();
      S.stage++; S.watered = d(); save();
      K.life?.add?.("fun", 4);
      K.emit("plantWater", { kind: S.kind, stage: S.stage });
      return { stage: S.stage, wilted: w };
    }
    function harvest() {
      if (!S.kind || S.stage < FULL) return null;
      const kind = S.kind; reg();
      if (kind === "tomato") K.bag?.add?.("tomato", 5); else if (kind === "basil") K.bag?.add?.("basil", 3); else S.bouquet++;
      S.kind = null; S.stage = 0; S.n++; save();
      K.rpg?.addXP?.(30, L("화분 수확", "Harvest"));
      K.emit("plantHarvest", { kind });
      return { kind };
    }
    function gift(id) {
      if (!S.bouquet || !friends().includes(id)) return null;
      const liked = (K.bonds?.likes?.(id) || []).includes("flower"), n = liked ? 14 : 10;
      S.bouquet--; S.gifts++; save();
      K.bonds?.add?.(id, n, "plant");
      K.emit("plantGift", { id, liked });
      return { liked, n };
    }
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "pot"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [el("h2", null, L("🌱 창가 화분", "🌱 Windowsill Pot"))];
      if (S.kind) wilt();
      if (!S.kind) {
        parts.push(el("p", null, L(`씨앗을 골라 심어요. 씨앗 ${K.wallet?.won?.(SEED) || SEED}. 하루 한 번 물을 주면 여섯 날 뒤 다 자라요.`, `Pick a seed (${K.wallet?.won?.(SEED) || SEED}). Water once a day; grown in six days.`)));
        for (const [k, v] of Object.entries(KINDS)) { const b = btn(`${v.ic} ${P(v.n)}: ${P(v.d)}`, () => { const r = plant(k); if (r?.poor) return K.toast?.(L("지갑이 비었어요...", "Your wallet is empty..."), true); open(); }); b.dataset.seed = k; b.style.cssText += ";display:block;width:100%;text-align:left;margin:4px 0"; parts.push(b); }
      } else {
        const v = KINDS[S.kind], big = el("div", null, v.st[S.stage]); big.style.cssText = "font-size:64px;text-align:center;margin:6px 0"; big.id = "pot-stage";
        const bar = el("div"); bar.style.cssText = "height:10px;border-radius:5px;background:#26324a;overflow:hidden"; const fill = el("div"); fill.style.cssText = `height:100%;width:${S.stage / FULL * 100}%;background:#6fcf6f`; bar.append(fill);
        parts.push(el("p", null, `${v.ic} ${P(v.n)}  ${S.stage}/${FULL}`), big, bar, el("p", "sub", P(LINES[S.stage])));
        if (S.stage >= FULL) { const h = btn(L("🧺 수확하기", "🧺 Harvest"), () => { const r = harvest(); if (!r) return; K.toast?.(r.kind === "sun" ? L("🌻 꽃다발이 생겼어요. 친구에게 선물해요!", "🌻 You have a bouquet. Give it to a friend!") : r.kind === "tomato" ? L("🍅 방울토마토 다섯 알을 가방에 넣었어요.", "🍅 Five cherry tomatoes in your bag.") : L("🌿 바질 세 묶음을 가방에 넣었어요.", "🌿 Three basil bunches in your bag."), true); open(); }); h.id = "pot-harvest"; parts.push(h); }
        else if (S.watered === d()) parts.push(el("p", null, L("오늘은 물을 줬어요. 내일 또 와요.", "Watered today. Come back tomorrow.")));
        else { const w = btn(L("💧 물 주기", "💧 Water"), () => { const r = water(); if (!r) return; if (r.wilted) K.toast?.(L(`🥀 며칠 못 와서 ${r.wilted}단계 시들었었어요. 다시 힘내자.`, `🥀 It wilted ${r.wilted} stage(s) while you were away. Back on track.`)); open(); }); w.id = "pot-water"; parts.push(w); }
      }
      if (S.bouquet) {
        parts.push(el("p", null, L(`🌻 꽃다발 ${S.bouquet}개. 누구에게 줄까요?`, `🌻 ${S.bouquet} bouquet(s). Who gets one?`)));
        const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of friends().slice(0, 12)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { const r = gift(id); if (!r) return; K.toast?.(`🌻 ${nm(id)}: ` + (r.liked ? L(`"꽃이다! 직접 키운 거야? 진짜 감동이야." +${r.n}`, `"Flowers! You grew these? I'm so touched." +${r.n}`) : L(`"와, 해바라기! 방에 둘게." +${r.n}`, `"Wow, sunflowers! I'll keep them in my room." +${r.n}`)), true); open(); }); b.dataset.giftTo = id; box.append(b); }
        parts.push(box);
      }
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "dorm") return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#pot-card")?.remove();
      const box = el("div", "fact"); box.id = "pot-card";
      const label = !S.kind ? L("🌱 창가 화분 심기", "🌱 Plant a windowsill pot") : S.stage >= FULL ? L("🧺 화분 수확", "🧺 Harvest the pot") : S.watered === d() ? L(`${KINDS[S.kind].ic} 화분 보기 ${S.stage}/${FULL}`, `${KINDS[S.kind].ic} Check pot ${S.stage}/${FULL}`) : L(`💧 화분에 물 주기 ${S.stage}/${FULL}`, `💧 Water the pot ${S.stage}/${FULL}`);
      const x = btn(label, () => { K.closeCard?.(); open(); }); x.id = "pot-open"; x.style.color = ""; box.append(x); row.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!S.kind || (S.stage < FULL && S.watered === d())) return S.bouquet && !S.kind ? { ic: "🌻", color: "#e7b416", t: L("꽃다발 선물하기", "Give your bouquet"), m: L("화분 창에서 친구 고르기", "Pick a friend in the pot window"), go: () => open() } : null;
      return { ic: KINDS[S.kind].ic, color: "#6fcf6f", t: S.stage >= FULL ? L("화분 수확하기", "Harvest your pot") : L("화분에 물 주기", "Water your pot"), m: L(`${P(KINDS[S.kind].n)} ${S.stage}/${FULL}, 기숙사`, `${P(KINDS[S.kind].n)} ${S.stage}/${FULL}, dorm`), go: () => { if (nearDorm()) open(); else { const p = K.player?.pos, b = dorms().sort((a, c) => Math.hypot(a.c[0] - p.x, a.c[1] - p.z) - Math.hypot(c.c[0] - p.x, c.c[1] - p.z))[0]; if (b) K.gwanakUI?.guideToStop?.({ x: b.c[0], z: b.c[1], name: "기숙사", en: "Dorm" }); } } };
    });
    K.pot = { open, plant, water, harvest, gift, get state() { return S; } };
  });
})();
