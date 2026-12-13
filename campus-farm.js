/* campus-farm.js: 🥬 보문산 아래 주말 텃밭. 중구 남쪽 동네(junggu-south, 300m)에서 7~19시.
   - 한 번 20,000원에 한 칸을 빌린다. 철에 맞는 작물(상추, 감자, 방울토마토, 고추, 배추, 무)을 심고, 하루 한 번 들러 돌본다(물 주기나 잡초 뽑기).
   - 다 자랄 때까지 닷새에 한 번꼴로 돌보면 한 바구니(셋), 덜 돌보면 둘이나 하나. 다 자란 뒤 이틀 넘게 두면 하나 줄어든다.
   - 거둔 채소는 가방에 들어간다(먹거나 친구에게 선물, 직접 기른 물건). 친구가 같이 거두면 +3.
   - 옆 칸 정 할머니(지어낸 인물)가 철마다 한마디 알려 준다. 텃밭 배추나 무가 가방에 있을 때 노은 김장 품앗이를 마치면 하나를 쓰고 김치 한 통을 더 받는다.
   이벤트 farm {act: rent|plant|care|harvest, crop, yield, mate}
   API: KRPG.farm = {open(), rent(), plant(crop), care(kind), harvest(mate), ready(), CROPS, state}  저장 "kaist.farm.v1"  끄기 ?farm=0, 시험 ?farmany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]farm=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.farm.v1", ANY = /[?&]farmany=1\b/.test(location.search), PLACE = "junggu-south", RENT = 20000;
  // id: [아이콘, 이름, 심는 달, 자라는 날, 할머니 한마디]
  const CROPS = {
    lettuce: ["🥬", ["상추", "Lettuce"], [3, 4, 5, 9], 7, ["상추는 겉잎부터 따. 속은 두면 또 나와.", "Pick lettuce from the outer leaves. Leave the heart and it keeps coming."]],
    potato: ["🥔", ["감자", "Potato"], [3, 4], 21, ["감자는 꽃 피고 잎이 누렇게 되면 캐는 거야.", "Dig potatoes once they've flowered and the leaves yellow."]],
    tomato: ["🍅", ["방울토마토", "Cherry tomato"], [4, 5, 6], 14, ["곁순 따 줘야 열매가 커. 손으로 똑 따.", "Pinch off the side shoots so the fruit grows big."]],
    pepper: ["🌶️", ["고추", "Chili pepper"], [5, 6], 14, ["고추는 지지대 꼭 세워. 바람 불면 쓰러져.", "Stake your peppers. They'll topple in the wind."]],
    cabbage: ["🥬", ["배추", "Napa cabbage"], [8, 9], 21, ["배추는 김장 때 맞춰 심는 거야. 벌레 잘 봐.", "Plant napa cabbage to be ready for kimchi season. Watch for bugs."]],
    radish: ["🤍", ["무", "Radish"], [8, 9], 14, ["무는 흙이 부드러워야 쭉 뻗어.", "Radishes grow straight only in soft soil."]]
  };
  const CK = Object.keys(CROPS);
  let S = { rented: false, crop: null, at: -1, cares: 0, careDay: -1, harvests: 0, total: 0, got: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, got: o.got || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 10;
    const month = () => K.clock?.calendar?.month ?? 4;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const openNow = () => ANY || (h() >= 7 && h() < 19);
    const plantable = () => CK.filter(k => ANY || CROPS[k][2].includes(month()));
    const grownAt = () => S.crop ? S.at + CROPS[S.crop][3] : Infinity;
    const ready = () => !!S.crop && d() >= grownAt();
    const need = () => S.crop ? Math.max(1, Math.ceil(CROPS[S.crop][3] / 5)) : 1;
    const reg = () => {
      if (!K.bag?.ITEMS) return;
      for (const [k, c] of Object.entries(CROPS)) K.bag.ITEMS["veg_" + k] ||= { ic: c[0], n: [`텃밭 ${c[1][0]}`, `Garden ${c[1][1].toLowerCase()}`], price: 0, hp: 20, d: ["보문산 아래 텃밭에서 직접 기른 채소. 체력 20 회복. 친구에게 주면 좋아하고, 기숙사 주방에서 요리 재료로 쓸 수 있다.", "Grown in your own plot below Bomunsan. Heals 20 HP. Friends love it, and the dorm kitchen can cook with it."] };
    };
    setTimeout(reg, 0);
    function rent() {
      if (S.rented || !near() || !openNow()) return false;
      if (!ANY && K.wallet && !K.wallet.spend?.(RENT, L("텃밭 한 칸", "Garden plot"))) return false;
      S.rented = true; save(); K.emit("farm", { act: "rent" }); return true;
    }
    function plant(crop) {
      if (!S.rented || S.crop || !CROPS[crop] || !plantable().includes(crop) || !near() || !openNow()) return false;
      S.crop = crop; S.at = d(); S.cares = 0; S.careDay = d(); save();
      K.clock?.advance?.(30); K.life?.add?.("energy", -8);
      K.emit("farm", { act: "plant", crop }); return true;
    }
    function care(kind) {
      if (!S.crop || ready() || S.careDay === d() || !near() || !openNow() || !["water", "weed"].includes(kind)) return false;
      S.cares++; S.careDay = d(); save();
      K.clock?.advance?.(20); K.life?.add?.("fun", 5); K.life?.add?.("clean", -5);
      K.rpg?.addXP?.(10, L("텃밭 돌보기", "Garden care"));
      K.emit("farm", { act: "care", crop: S.crop, kind }); return true;
    }
    function harvest(mate) {
      if (!ready() || !near() || !openNow()) return null;
      const crop = S.crop, ratio = S.cares / need(), late = d() - grownAt() > 2;
      let y = ratio >= 1 ? 3 : ratio >= 0.5 ? 2 : 1; if (late) y = Math.max(1, y - 1);
      if (mate && !friends().includes(mate)) mate = null;
      reg(); K.bag?.add?.("veg_" + crop, y);
      S.crop = null; S.harvests++; S.total += y; S.got[crop] = (S.got[crop] || 0) + y; save();
      K.clock?.advance?.(30);
      K.rpg?.addXP?.(20 + y * 15, L("텃밭 수확", "Garden harvest"));
      K.life?.add?.("fun", 15);
      if (mate) { K.bonds?.add?.(mate, 3, "farm"); K.life?.add?.("social", 10); }
      const ev = { act: "harvest", crop, yield: y, mate: mate || null };
      K.emit("farm", ev);
      return ev;
    }
    // 김장 품앗이에 텃밭 배추나 무를 가져가면 한 통 더
    K.on("kimjang", () => {
      const inv = K.bag?.state?.inv; if (!inv) return;
      const v = ["veg_cabbage", "veg_radish"].find(k => inv[k] > 0); if (!v) return;
      inv[v]--; if (!inv[v]) delete inv[v];
      try { localStorage.setItem("kaist.bag.v1", JSON.stringify(K.bag.state)); } catch (e) {}
      K.bag?.add?.("kimchi_jar", 1); K.rpg?.addXP?.(20, L("텃밭 채소로 김장", "Kimchi from your garden"));
      K.toast?.(L(`🥬 박 할머니: "학생이 직접 기른 ${v === "veg_cabbage" ? "배추" : "무"}로 담갔네! 한 통 더 가져가."`, `🥬 Grandma Park: "Made with ${v === "veg_cabbage" ? "cabbage" : "radish"} you grew yourself! Take an extra jar."`), true);
      K.emit("farmKimchi", { veg: v });
    });
    // 다 자라면 알림 한 번
    let acc = 0, told = -1;
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 5000) return; acc = now;
      if (ready() && told !== S.at) { told = S.at; K.toast?.(L(`🥬 정 할머니: "학생, ${CROPS[S.crop][1][0]} 다 됐어! 얼른 와서 거둬 가."`, `🥬 Grandma Jeong: "Your ${CROPS[S.crop][1][1].toLowerCase()} is ready! Come pick it."`)); }
    });
    let dialog = null, pick = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "farm"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🥬 보문산 아래 주말 텃밭", "🥬 Weekend garden below Bomunsan"))];
      if (last) parts.push(last);
      parts.push(el("p", "sub", L(`지금까지 ${S.harvests}번 수확, 채소 ${S.total}개`, `${S.harvests} harvests, ${S.total} vegetables so far`)));
      if (!near()) parts.push(el("p", null, L(`${pname()} 쪽 텃밭에서 열어요. 7~19시.`, `Open this at the garden near ${pname()}. 7:00-19:00.`)));
      else if (!openNow()) parts.push(el("p", null, L("텃밭은 7~19시에 열어요.", "The garden is open 7:00-19:00.")));
      else if (!S.rented) {
        parts.push(el("p", null, L(`정 할머니: "학생도 한 칸 해 볼래? 한 번 ${RENT.toLocaleString()}원이면 계속 써."`, `Grandma Jeong: "Want a plot, student? ${RENT.toLocaleString()} won once and it's yours."`)));
        const b = btn(L("🧤 한 칸 빌리기", "🧤 Rent a plot"), () => { if (rent()) open(); else K.toast?.(L("돈이 모자라요.", "Not enough money.")); }); b.dataset.act = "rent"; parts.push(b);
      } else if (!S.crop) {
        const pl = plantable();
        parts.push(el("p", null, pl.length ? L("이달에 심을 수 있는 것:", "You can plant this month:") : L("정 할머니: \"지금은 땅 쉬게 두는 철이야. 날 풀리면 와.\"", "Grandma Jeong: \"The soil rests this time of year. Come back when it warms up.\"")));
        for (const k of pl) { const c = CROPS[k]; const b = btn(`${c[0]} ${P(c[1])} (${L(`${c[3]}일`, `${c[3]} days`)})`, () => { if (plant(k)) open(el("p", "say", L(`정 할머니: "${c[4][0]}"`, `Grandma Jeong: "${c[4][1]}"`))); }); b.dataset.crop = k; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b); }
      } else if (ready()) {
        const c = CROPS[S.crop];
        parts.push(el("p", null, L(`${c[0]} ${c[1][0]} 다 자랐다! 돌본 횟수 ${S.cares}/${need()}.`, `${c[0]} The ${c[1][1].toLowerCase()} is ready! Cared ${S.cares}/${need()} times.`)));
        const fs = friends();
        if (fs.length) {
          const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
          for (const id of fs.slice(0, 6)) { const b = btn(`${pick === id ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { pick = pick === id ? null : id; open(); }); b.dataset.mate = id; fb.append(b); }
          parts.push(el("p", "sub", L("같이 거둘 친구", "Harvest with a friend")), fb);
        }
        const b = btn(L("🧺 거두기", "🧺 Harvest"), () => { const r = harvest(pick); if (!r) return; pick = null; const p = el("p", "say", L(`${CROPS[r.crop][1][0]} ${r.yield}개를 거뒀다!`, `Harvested ${r.yield} ${CROPS[r.crop][1][1].toLowerCase()}!`) + (r.mate ? " " + L(`${nm(r.mate)}: "내가 키운 것도 아닌데 왜 뿌듯하지?"`, `${nm(r.mate)}: "I didn't even grow these, so why am I proud?"`) : "")); p.id = "farm-done"; p.append(el("br"), el("small", null, L("🍳 기숙사 공용 주방에서 요리 재료로도 쓸 수 있어요.", "🍳 You can also cook with it in the dorm kitchen."))); open(p); });
        b.dataset.act = "harvest"; b.style.marginTop = "6px"; parts.push(b);
      } else {
        const c = CROPS[S.crop], left = grownAt() - d();
        parts.push(el("p", null, L(`${c[0]} ${c[1][0]} 자라는 중, ${left}일 남음. 돌본 횟수 ${S.cares}/${need()}.`, `${c[0]} ${c[1][1]} growing, ${left} day(s) left. Cared ${S.cares}/${need()} times.`)));
        if (S.careDay === d()) parts.push(el("p", null, L("오늘은 돌봤어요. 내일 또 와요.", "Done for today. Come back tomorrow.")));
        else {
          const w = btn(L("💧 물 주기", "💧 Water"), () => { if (care("water")) open(el("p", "say", L("흙이 촉촉해졌다.", "The soil is moist now."))); }); w.dataset.act = "water";
          const g = btn(L("🌿 잡초 뽑기", "🌿 Pull weeds"), () => { if (care("weed")) open(el("p", "say", L("잡초 한 줌. 허리가 뻐근하다.", "A handful of weeds. Your back aches."))); }); g.dataset.act = "weed";
          parts.push(w, g);
        }
      }
      frame(parts);
    }
    K.farm = { open, rent, plant, care, harvest, ready, CROPS, get state() { return S; } };
  });
})();
