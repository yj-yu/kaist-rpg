/* campus-windowplant.js: 🪴 창가 화분. 기숙사 카드 단추로 나눔 선반에서 화분 하나를 데려와 물 주며 키운다.
   - 셋 중 하나: 스킨답서스(이틀에 한 번), 바질(날마다), 선인장(이레에 한 번). 마른 날 수(dry)가 물 주기보다 길면 목마름, 두 배를 넘기면 시듦.
   - 알맞은 때(dry가 물 주기의 반 이상) 물을 주면 자람 +1. 시든 뒤에 주면 살아나지만 자람 -1. 선인장에 너무 자주 주면 과습(세 번이면 자람 -1).
   - 자람 3, 7, 12, 18에서 단계(새싹, 잎 넷, 무성, 새 줄기). 3단계부터 친구에게 꺾꽂이 나눔(친구마다 한 번, 정 +1 why "plant"). 바질은 3단계부터 하루 한 번 잎 따기(가방 basil_leaf).
   - 목마르거나 시들면 목표판 줄.
   이벤트 windowPlant {act: adopt|water|stage|share|harvest, kind, stage, friend, revived}
   API: KRPG.windowPlant = {open(), adopt(kind), water(), share(id), harvest(), status(), stage(), KINDS, state}  저장 "kaist.windowplant.v1"  끄기 ?windowplant=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]windowplant=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.windowplant.v1";
  // [이모지, 이름, 물 주기(일), 한 줄]
  const KINDS = {
    pothos: ["🌿", ["스킨답서스", "Pothos"], 2, ["덩굴이 창틀을 타고 내려온다. 무던한 편.", "Vines trail down the window frame. Easygoing."]],
    basil: ["🌱", ["바질", "Basil"], 1, ["목이 금방 마른다. 대신 잎을 따 먹을 수 있다.", "Gets thirsty fast, but you can pick the leaves."]],
    cactus: ["🌵", ["선인장", "Cactus"], 7, ["물을 자주 주면 오히려 싫어한다.", "Water it too often and it sulks."]]
  };
  const STAGES = [0, 3, 7, 12, 18];
  const SN = [["흙만 보임", "Just soil"], ["새싹", "Sprout"], ["잎 넷", "Four leaves"], ["무성함", "Lush"], ["새 줄기", "New stem"]];
  let S = { kind: null, water: 0, grow: 0, over: 0, shared: {}, pick: -1, waterDay: -1, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, shared: o.shared || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.basil_leaf) K.bag.ITEMS.basil_leaf = { ic: "🌿", n: ["창가 바질 잎", "Windowsill basil"], price: 0, hp: 8, d: ["기숙사 창가에서 직접 키운 바질 잎. 라면에 올려도 좋다.", "Basil grown on your dorm windowsill. Nice on ramen. +8 energy."] }; };
    setTimeout(reg, 0);
    const every = () => KINDS[S.kind]?.[2] || 2;
    const dry = () => d() - S.water;
    const status = () => !S.kind ? null : dry() > every() * 2 ? "wilt" : dry() > every() ? "thirsty" : "ok";
    const stage = () => { let s = 0; for (let i = 1; i < STAGES.length; i++) if (S.grow >= STAGES[i]) s = i; return s; };
    function adopt(kind) {
      if (S.kind || !KINDS[kind]) return null;
      S.kind = kind; S.water = d(); S.grow = 0; S.over = 0; save();
      K.rpg?.addXP?.(10, L("창가 화분", "Windowsill plant"));
      K.emit("windowPlant", { act: "adopt", kind, stage: 0 });
      return { kind };
    }
    function water() {
      if (!S.kind || S.waterDay === d()) return null;
      const st = status(), dr = dry(), s0 = stage(); let revived = false, over = false;
      if (st === "wilt") { S.grow = Math.max(0, S.grow - 1); revived = true; }
      else if (dr * 2 >= every()) S.grow++;
      else if (every() >= 3) { S.over++; over = true; if (S.over >= 3) { S.over = 0; S.grow = Math.max(0, S.grow - 1); } }
      S.water = d(); S.waterDay = d(); S.n++; save();
      const s1 = stage();
      K.life?.add?.("fun", 3);
      K.emit("windowPlant", { act: "water", kind: S.kind, stage: s1, revived });
      if (s1 > s0) {
        K.rpg?.addXP?.(15 * s1, L("화분이 자랐다", "Your plant grew"));
        K.emit("windowPlant", { act: "stage", kind: S.kind, stage: s1 });
        K.toast?.(`${KINDS[S.kind][0]} ` + L(`화분이 자랐어요: ${P(SN[s1])}`, `Your plant grew: ${P(SN[s1])}`));
      }
      K.refreshGoals?.();
      return { revived, over, grow: S.grow, stage: s1, up: s1 > s0 };
    }
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
    function share(id) {
      if (!S.kind || stage() < 3 || S.shared[id] != null || !friends().some(s => s.id === id)) return null;
      S.shared[id] = d(); save();
      K.bonds?.add?.(id, 1, "plant");
      K.rpg?.addXP?.(20, L("꺾꽂이 나눔", "Sharing a cutting"));
      K.emit("windowPlant", { act: "share", kind: S.kind, stage: stage(), friend: id });
      return { id };
    }
    function harvest() {
      if (S.kind !== "basil" || stage() < 3 || S.pick === d() || status() === "wilt") return null;
      S.pick = d(); save(); reg(); K.bag?.add?.("basil_leaf", 1);
      K.emit("windowPlant", { act: "harvest", kind: S.kind, stage: stage() });
      return { ok: true };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const st = status(); if (!st || st === "ok" || S.waterDay === d()) return null;
      return { ic: "🪴", color: st === "wilt" ? "#c0703a" : "#6aa84f", t: st === "wilt" ? L("화분이 시들었어요", "Your plant is wilting") : L("화분이 목말라요", "Your plant is thirsty"), m: L(`${P(KINDS[S.kind][1])}, 마른 지 ${dry()}일`, `${P(KINDS[S.kind][1])}, dry for ${dry()} days`), go: () => open() };
    });
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "dorm") return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#windowplant-card")?.remove();
      const box = el("div", "fact"); box.id = "windowplant-card";
      const st = status();
      const b = el("button", null, !S.kind ? L("🪴 나눔 선반의 화분", "🪴 Plants on the share shelf") : `${KINDS[S.kind][0]} ` + L("창가 화분", "Windowsill plant") + (st === "ok" ? "" : st === "wilt" ? L(" (시듦)", " (wilting)") : L(" (목마름)", " (thirsty)")));
      b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); rw.before(box);
    });

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "windowplant"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪴 창가 화분", "🪴 Windowsill plant")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open(msg) {
      const parts = []; if (msg) { const p = el("p", "say", msg); p.id = "windowplant-say"; parts.push(p); }
      if (!S.kind) {
        parts.push(el("p", null, L("기숙사 휴게실 나눔 선반에 졸업한 선배들이 두고 간 화분이 셋 있다. \"데려가 주세요\" 쪽지가 붙어 있다.", "On the lounge share shelf sit three plants left by graduates, with a note: \"Please take me home.\"")));
        for (const [k, v] of Object.entries(KINDS)) {
          const b = btn(`${v[0]} ${P(v[1])}: ${P(v[3])}`, () => { adopt(k); open(L(`${P(v[1])} 화분을 창가에 올려 두었다.`, `You set the ${P(v[1]).toLowerCase()} on your windowsill.`)); });
          b.dataset.kind = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
        }
        return frame(parts);
      }
      const v = KINDS[S.kind], st = status(), sg = stage();
      parts.push(el("p", null, `${v[0]} ${P(v[1])}: ${P(SN[sg])} (${S.grow}/${STAGES[Math.min(sg + 1, 4)]})`));
      parts.push(el("p", "sub", st === "ok" ? L(`흙이 촉촉하다. 마른 지 ${dry()}일, 물 주기 ${v[2]}일.`, `Soil is moist. Dry for ${dry()} days, water every ${v[2]}.`) : st === "thirsty" ? L(`잎이 축 처졌다. 마른 지 ${dry()}일.`, `The leaves droop. Dry for ${dry()} days.`) : L(`잎 끝이 누렇다. 마른 지 ${dry()}일, 얼른 물을!`, `Leaf tips are yellow. Dry for ${dry()} days. Water it now!`)));
      const w = btn(S.waterDay === d() ? L("💧 오늘은 물을 줬다", "💧 Already watered today") : L("💧 물 주기", "💧 Water"), () => {
        const r = water(); if (!r) return open();
        open(r.revived ? L("물을 듬뿍 줬다. 몇 시간 뒤 잎이 조금씩 고개를 든다. 다음엔 늦지 말자.", "You soak it. Hours later the leaves slowly lift. Don't be late next time.") : r.over ? L("흙이 아직 젖어 있었다. 선인장이 시큰둥해 보인다.", "The soil was still wet. The cactus looks unimpressed.") : r.up ? L(`새 잎이 났다! ${P(SN[r.stage])}`, `A new leaf! ${P(SN[r.stage])}`) : L("물이 흙으로 스며든다. 잎이 반짝인다.", "The water sinks into the soil. The leaves shine."));
      });
      w.id = "windowplant-water"; w.disabled = S.waterDay === d(); parts.push(w);
      if (S.kind === "basil" && sg >= 3) { const h = btn(L("✂️ 잎 몇 장 따기", "✂️ Pick a few leaves"), () => { const r = harvest(); open(r ? L("향이 방에 퍼진다. 가방에 넣었다.", "The scent fills the room. Into your bag.") : L("오늘은 이미 땄거나 잎이 힘이 없다.", "Already picked today, or the leaves are too weak.")); }); h.id = "windowplant-pick"; parts.push(h); }
      if (sg >= 3) {
        const fs = friends().filter(s => S.shared[s.id] == null).slice(0, 4);
        if (fs.length) parts.push(el("p", "sub", L("줄기를 잘라 물컵에 꽂아 친구에게 나눠 줄 수 있다.", "You can snip a stem into a cup of water for a friend.")));
        for (const s of fs) { const b = btn(L(`🌱 꺾꽂이 나눠 주기: ${nm(s.id)}`, `🌱 Give a cutting: ${nm(s.id)}`), () => { share(s.id); open(L(`${nm(s.id)}: "우리 방에서 뿌리 내리면 사진 보낼게."`, `${nm(s.id)}: "I'll send a photo when it roots in my room."`)); }); b.dataset.share = s.id; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b); }
      } else parts.push(el("p", "sub", L("무성해지면 꺾꽂이로 친구에게 나눠 줄 수 있다.", "Once it's lush, you can share cuttings with friends.")));
      frame(parts);
    }
    K.windowPlant = { open, adopt, water, share, harvest, status, stage, KINDS, get state() { return S; } };
  });
})();
