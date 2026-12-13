/* campus-cooking.js: 🍳 기숙사 공용 주방. 기숙사 건물 카드(게임 7~24시)에서 재료를 사고, 두세 가지를 골라 요리한다.
   - 재료 11가지(지갑으로 산다)와 창가 화분에서 키운 토마토, 바질. 정해진 조합이 맞으면 요리 16가지 중 하나, 아니면 "정체불명 요리".
   - 불 조절: 바늘이 오가는 막대에서 초록 칸에 "불 끄기"를 누르면 ★3, 가까우면 ★2, 멀면 ★1. 바늘 위치는 누른 순간의 시각으로 계산하므로 화면이 느려도 공정하다.
   - 만든 요리는 가방(K.bag)에 들어가 먹으면 체력, 배부름이 찬다. 하루 한 번 친구와 나눠 먹으면 우정 +3(밥 선물 좋아하는 친구 +5, ★3이면 +1),
     친구가 아직 못 찾은 조합의 재료 하나를 귀띔해 준다.
   - 텃밭(campus-farm)에서 거둔 상추, 감자, 고추, 배추, 무, 토마토도 재료가 된다(텃밭 요리 7가지).
   이벤트 cook {dish, q, first, farm}, cookShare {id, dish, q}
   API: KRPG.cooking = {open(), buy(id,n), cook(ings, q), share(id, dish), RECIPES, PANTRY, state}  저장 "kaist.cooking.v1"  끄기 ?cooking=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cooking=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.cooking.v1";
  let S = { pan: {}, found: {}, n: 0, shared: 0, shareDay: -1, hints: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const PANTRY = {
    ramen: ["🍜", ["봉지 라면", "Instant noodles"], 1000], egg: ["🥚", ["달걀", "Egg"], 500], rice: ["🍚", ["즉석밥", "Instant rice"], 1500],
    kimchi: ["🥬", ["김치", "Kimchi"], 1000], tuna: ["🐟", ["참치캔", "Canned tuna"], 2500], cheese: ["🧀", ["슬라이스 치즈", "Cheese slice"], 800],
    scallion: ["🌿", ["대파", "Scallion"], 1000], tteok: ["🍡", ["떡볶이 떡", "Rice cakes"], 2000], spam: ["🥫", ["햄 통조림", "Canned ham"], 3000],
    pasta: ["🍝", ["파스타 면", "Pasta"], 1500], bread: ["🍞", ["식빵", "Sliced bread"], 2000],
    // 사지 못하고 창가 화분(campus-pot)에서 키운 것: 가방에서 꺼내 쓴다
    tomato: ["🍅", ["방울토마토", "Cherry tomato"], 0, "bag", ["tomato", "veg_tomato"]], basil: ["🌱", ["바질", "Basil"], 0, "bag"],
    // 보문산 아래 텃밭(campus-farm)에서 거둔 채소
    lettuce: ["🥬", ["상추", "Lettuce"], 0, "bag", ["veg_lettuce"]], potato: ["🥔", ["감자", "Potato"], 0, "bag", ["veg_potato"]],
    pepper: ["🌶️", ["고추", "Chili pepper"], 0, "bag", ["veg_pepper"]], cabbage: ["🥬", ["배추", "Napa cabbage"], 0, "bag", ["veg_cabbage"]],
    radish: ["🤍", ["무", "Radish"], 0, "bag", ["veg_radish"]]
  };
  const RECIPES = [
    { id: "eggramen", ic: "🍜", ings: ["egg", "ramen"], hp: 70, n: ["달걀 라면", "Egg ramen"], t: ["기숙사의 기본기. 달걀은 풀지 않는 쪽이 이겼다.", "Dorm basics. Team 'don't stir the egg' wins tonight."] },
    { id: "cheeseramen", ic: "🧀", ings: ["cheese", "ramen"], hp: 70, n: ["치즈 라면", "Cheese ramen"], t: ["치즈가 녹는 삼십 초 동안 아무도 말을 안 했다.", "Nobody spoke for the thirty seconds the cheese took to melt."] },
    { id: "kimchirice", ic: "🍳", ings: ["egg", "kimchi", "rice"], hp: 80, n: ["김치볶음밥", "Kimchi fried rice"], t: ["누룽지가 살짝 붙었다. 그게 제일 맛있다.", "A little crispy crust stuck to the pan. Best part."] },
    { id: "tunarice", ic: "🐟", ings: ["rice", "tuna"], hp: 70, n: ["참치 덮밥", "Tuna rice bowl"], t: ["간장 한 바퀴, 참기름 반 바퀴. 시험 기간의 맛.", "One lap of soy sauce, half a lap of sesame oil. Tastes like exam week."] },
    { id: "budae", ic: "🍲", ings: ["kimchi", "ramen", "spam"], hp: 100, buff: 10, n: ["부대찌개", "Army stew"], t: ["냄비 하나에 숟가락이 자꾸 늘어난다.", "One pot, and the number of spoons keeps growing."] },
    { id: "tteokbokki", ic: "🌶️", ings: ["scallion", "tteok"], hp: 60, n: ["떡볶이", "Tteokbokki"], t: ["맵다고 하면서 다들 국물에 밥까지 비볐다.", "Everyone said too spicy, then mixed rice into the sauce."] },
    { id: "rabokki", ic: "🥘", ings: ["ramen", "scallion", "tteok"], hp: 90, n: ["라볶이", "Rabokki"], t: ["라면 사리가 떡보다 먼저 사라졌다.", "The noodles vanished before the rice cakes did."] },
    { id: "spamrice", ic: "🍱", ings: ["egg", "rice", "spam"], hp: 85, n: ["햄 달걀밥", "Ham and egg rice"], t: ["자취 요리 책 첫 장에 나올 법한 맛.", "Tastes like page one of a dorm cookbook."] },
    { id: "omelet", ic: "🥚", ings: ["egg", "scallion"], hp: 50, n: ["대파 달걀말이", "Scallion omelet"], t: ["말다가 한 번 찢어졌지만 썰어 놓으니 티가 안 난다.", "It tore once while rolling, but sliced up nobody can tell."] },
    { id: "kimchistew", ic: "🫕", ings: ["kimchi", "tuna"], hp: 80, buff: 10, n: ["참치 김치찌개", "Tuna kimchi stew"], t: ["복도 끝까지 냄새가 퍼져서 옆방이 문을 두드렸다.", "The smell reached the end of the hall. The neighbor knocked."] },
    { id: "tomatoegg", ic: "🍅", ings: ["egg", "tomato"], hp: 60, n: ["토마토 달걀볶음", "Tomato and egg stir-fry"], t: ["직접 키운 토마토라 그런지 단맛이 다르다.", "Home-grown tomatoes. You can taste the difference."] },
    { id: "basilpasta", ic: "🍝", ings: ["basil", "cheese", "pasta"], hp: 85, buff: 10, n: ["바질 치즈 파스타", "Basil cheese pasta"], t: ["창가 바질 향이 복도까지 퍼졌다. 옆방이 레시피를 물었다.", "The windowsill basil scent fills the hall. The neighbor asks for the recipe."] },
    { id: "tomatopasta", ic: "🥫", ings: ["pasta", "tomato"], hp: 75, n: ["토마토 파스타", "Tomato pasta"], t: ["소스 없이 토마토만 으깼는데 꽤 그럴듯하다.", "No sauce, just crushed tomatoes. Surprisingly legit."] },
    { id: "toast", ic: "🥪", ings: ["bread", "cheese", "egg"], hp: 65, n: ["달걀 치즈 토스트", "Egg and cheese toast"], t: ["아침 수업 전 오 분 만에 완성.", "Done in five minutes before a morning class."] },
    { id: "bruschetta", ic: "🍞", ings: ["basil", "bread", "tomato"], hp: 55, buff: 10, n: ["토마토 바질 토스트", "Tomato basil toast"], t: ["화분 두 개가 접시 하나가 됐다. 사진부터 찍었다.", "Two pots became one plate. Photo first."] },
    { id: "ssambap", ic: "🥬", farm: 1, ings: ["lettuce", "rice", "spam"], hp: 90, buff: 10, n: ["상추 쌈밥", "Lettuce wraps"], t: ["한 입에 넣으려다 볼이 터질 뻔했다. 상추가 아직 아삭하다.", "Tried to fit it in one bite and nearly burst. The lettuce is still crisp."] },
    { id: "gardensalad", ic: "🥗", farm: 1, ings: ["cheese", "lettuce", "tomato"], hp: 55, buff: 10, n: ["텃밭 샐러드", "Garden salad"], t: ["드레싱이 없어서 소금, 후추만 뿌렸는데 다 먹었다.", "No dressing, just salt and pepper. Still cleaned the bowl."] },
    { id: "gamjajeon", ic: "🥔", farm: 1, ings: ["potato", "scallion"], hp: 70, n: ["감자전", "Potato pancake"], t: ["강판에 갈다가 팔이 아팠다. 가장자리가 바삭해서 용서했다.", "Grating hurt your arm. The crispy edges made up for it."] },
    { id: "potatocheese", ic: "🧀", farm: 1, ings: ["cheese", "potato"], hp: 65, n: ["감자 치즈구이", "Cheesy baked potato"], t: ["전자레인지 앞에서 셋이 줄을 섰다.", "Three people lined up at the microwave."] },
    { id: "peppertuna", ic: "🌶️", farm: 1, ings: ["pepper", "rice", "tuna"], hp: 85, buff: 10, n: ["고추 참치 덮밥", "Spicy pepper tuna bowl"], t: ["직접 딴 고추가 생각보다 매웠다. 물을 세 컵 마셨다.", "Your own peppers were hotter than expected. Three glasses of water."] },
    { id: "radishtuna", ic: "🤍", farm: 1, ings: ["radish", "tuna"], hp: 75, n: ["참치 무조림", "Braised radish with tuna"], t: ["무가 국물을 다 먹어서 밥도둑이 됐다.", "The radish soaked up all the broth. Dangerous with rice."] },
    { id: "cabbagejeon", ic: "🥞", farm: 1, ings: ["cabbage", "egg"], hp: 60, n: ["배추전", "Napa cabbage pancake"], t: ["배춧잎 한 장을 통째로 부쳤다. 달큰한 맛에 다들 놀랐다.", "One whole leaf, pan-fried. Everyone was surprised how sweet it was."] },
    { id: "cheesetteok", ic: "🫠", ings: ["cheese", "scallion", "tteok"], hp: 85, n: ["치즈 떡볶이", "Cheesy tteokbokki"], t: ["치즈가 실처럼 늘어나서 젓가락 두 쌍이 엉켰다.", "The cheese stretched so far two pairs of chopsticks got tangled."] }
  ];
  const MYSTERY = { id: "mystery", ic: "❓", hp: 20, n: ["정체불명 요리", "Mystery dish"], t: ["먹을 수는 있다. 아마도.", "It's edible. Probably."] };
  const key = a => a.slice().sort().join("+");
  const byKey = Object.fromEntries(RECIPES.map(r => [key(r.ings), r]));
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    // 요리를 가방 물건으로 등록(먹기는 campus-bag이 맡는다)
    // campus-bag.js가 뒤에 불려 오므로 쓸 때마다, 그리고 onBuilt가 다 끝난 뒤 한 번 등록한다
    const reg = () => { for (const r of [...RECIPES, MYSTERY]) {
      const id = "dish_" + r.id; if (!K.bag?.ITEMS || K.bag.ITEMS[id]) continue;
      K.bag.ITEMS[id] = { ic: r.ic, n: r.n, price: 0, hp: r.hp, buff: r.buff, d: r.buff ? [`체력 ${r.hp}, ${r.buff}분 동안 XP +10% (직접 만든 요리)`, `${r.hp} HP, +10% XP for ${r.buff} min (home-cooked)`] : [`체력 ${r.hp} 회복 (직접 만든 요리)`, `Heals ${r.hp} HP (home-cooked)`] };
    } };
    setTimeout(reg, 0);
    const h = () => K.clock?.hour ?? 12, d = () => K.clock?.day ?? 0;
    const isOpen = () => h() >= 7;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const fromBag = id => PANTRY[id]?.[3] === "bag";
    const bagIds = id => PANTRY[id]?.[4] || [id];
    const have = id => fromBag(id) ? bagIds(id).reduce((a, b) => a + (K.bag?.state?.inv?.[b] || 0), 0) : S.pan[id] || 0;
    function buy(id, n = 1) {
      const p = PANTRY[id]; if (!p || fromBag(id)) return false;
      if (K.wallet && !K.wallet.spend(p[2] * n, L("요리 재료", "Groceries"))) return false;
      S.pan[id] = have(id) + n; save(); return true;
    }
    // ings: 재료 id 2~3개, q: 별(1~3)
    function cook(ings, q) {
      ings = [...new Set(ings || [])]; q = Math.max(1, Math.min(3, q | 0 || 1));
      if (ings.length < 2 || ings.length > 3 || ings.some(i => !PANTRY[i] || have(i) < 1)) return null;
      for (const i of ings) { const box = fromBag(i) ? K.bag.state.inv : S.pan, k = fromBag(i) ? bagIds(i).find(b => box[b] > 0) : i; box[k]--; if (!box[k]) delete box[k]; }
      if (ings.some(fromBag)) try { localStorage.setItem("kaist.bag.v1", JSON.stringify(K.bag.state)); } catch (e) {}
      const r = byKey[key(ings)] || MYSTERY, first = r !== MYSTERY && !S.found[r.id];
      if (r !== MYSTERY) S.found[r.id] = Math.max(S.found[r.id] || 0, q);
      delete S.hints[r.id];
      S.n++; save();
      reg(); K.bag?.add?.("dish_" + r.id, 1);
      K.life?.add?.("fun", 8);
      K.rpg?.addXP?.((r === MYSTERY ? 4 : 8 + q * 2) + (first ? 30 : 0), first ? L("새 요리 발견", "New recipe") : L("요리", "Cooking"));
      K.emit("cook", { dish: r.id, q, first, farm: !!r.farm });
      return { r, q, first };
    }
    function share(id, dish) {
      if (S.shareDay === d() || !friends().includes(id)) return null;
      const r = RECIPES.find(x => x.id === dish) || (dish === "mystery" ? MYSTERY : null), item = "dish_" + (r?.id || "");
      if (!r || !(K.bag?.state?.inv?.[item] > 0)) return null;
      const inv = K.bag.state.inv; inv[item]--; if (!inv[item]) delete inv[item]; try { localStorage.setItem("kaist.bag.v1", JSON.stringify(K.bag.state)); } catch (e) {}
      const liked = (K.bonds?.likes?.(id) || []).includes("meal"), q = r === MYSTERY ? 1 : S.found[r.id] || 1;
      const n = r === MYSTERY ? 1 : (liked ? 5 : 3) + (q >= 3 ? 1 : 0);
      K.bonds?.add?.(id, n, "cook");
      // 귀띔: 아직 못 찾은 조합의 재료 하나
      const left = RECIPES.filter(x => !S.found[x.id] && !S.hints[x.id]); let hint = null;
      if (left.length) { const x = left[(d() + id.length) % left.length]; hint = { id: x.id, ing: x.ings[(d() + S.shared) % x.ings.length], k: x.ings.length }; S.hints[x.id] = hint.ing; }
      S.shareDay = d(); S.shared++; save();
      K.life?.add?.("social", 20); K.life?.add?.("hunger", 25);
      K.rpg?.addXP?.(12, L("요리 나눠 먹기", "Shared a meal"));
      K.emit("cookShare", { id, dish: r.id, q });
      return { n, hint, liked };
    }
    // 화면
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "cooking"; dialog.addEventListener("click", e => { if (e.target === dialog) close(); }); document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), close)); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    let raf = 0;
    function close() { cancelAnimationFrame(raf); raf = 0; dialog?.close(); }
    const ingName = i => `${PANTRY[i][0]} ${P(PANTRY[i][1])}`;
    function hintText(x) { return L(`재료 ${x.k}가지, 그중 하나는 ${ingName(x.ing)}`, `${x.k} ingredients, one of them ${ingName(x.ing)}`); }
    function open() {
      cancelAnimationFrame(raf); reg();
      const parts = [el("h2", null, L("🍳 기숙사 공용 주방", "🍳 Dorm Kitchen"))];
      if (!isOpen()) { parts.push(el("p", null, L("주방은 아침 7시에 열어요. 지금은 다들 자는 중.", "The kitchen opens at 7 a.m. Everyone's asleep."))); return frame(parts); }
      parts.push(el("p", "sub", L(`재료를 두세 가지 골라 불에 올려요. 찾은 요리 ${Object.keys(S.found).length}/${RECIPES.length}`, `Pick two or three ingredients. Recipes found: ${Object.keys(S.found).length}/${RECIPES.length}`)));
      const pick = [], box = el("div"); box.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px";
      for (const [id, p] of Object.entries(PANTRY)) {
        const c = el("div"); c.style.cssText = "display:flex;gap:4px;align-items:center";
        const b = btn(`${p[0]} ${P(p[1])} x${have(id)}`, () => { const k = pick.indexOf(id); if (k >= 0) pick.splice(k, 1); else if (pick.length < 3 && have(id)) pick.push(id); paint(); });
        b.dataset.ing = id; b.disabled = !have(id); b.style.flex = "1"; b.style.textAlign = "left";
        if (fromBag(id)) { if (!have(id)) continue; const tag = el("small", null, PANTRY[id][4] && !PANTRY[id][4].includes(id) ? L("🧺 텃밭", "🧺 garden") : L("🌱 화분", "🌱 pot")); tag.style.opacity = ".8"; c.append(b, tag); box.append(c); continue; }
        const s = btn("+" + (K.wallet?.won?.(p[2]) || p[2]), () => { if (!buy(id)) return K.toast?.(L("지갑이 비었어요...", "Your wallet is empty..."), true); open(); });
        s.dataset.buyIng = id; s.title = L("사기", "Buy");
        c.append(b, s); box.append(c);
      }
      const paint = () => box.querySelectorAll("button[data-ing]").forEach(x => x.style.outline = pick.includes(x.dataset.ing) ? "2px solid #f2cc8f" : "");
      const go = btn(L("🔥 불 올리기", "🔥 Start cooking"), () => { if (pick.length < 2) return K.toast?.(L("재료를 두 가지 이상 골라요.", "Pick at least two ingredients.")); heat(pick.slice()); });
      go.id = "cook-go"; go.style.marginTop = "8px";
      parts.push(box, go);
      // 요리책
      const book = el("details"); book.append(el("summary", null, L("📖 나의 요리책", "📖 My cookbook")));
      const ul = el("ul"); ul.style.cssText = "margin:4px 0;padding-left:18px";
      for (const r of RECIPES) {
        const q = S.found[r.id];
        ul.append(el("li", null, q ? `${r.ic} ${P(r.n)} ${"★".repeat(q)}  (${r.ings.map(i => PANTRY[i][0]).join(" + ")})` : S.hints[r.id] ? `❔ ${L("귀띔", "Hint")}: ${hintText({ k: r.ings.length, ing: S.hints[r.id] })}` : "❔ ???"));
      }
      book.append(ul); parts.push(book);
      // 나눠 먹기
      const dishes = Object.keys(K.bag?.state?.inv || {}).filter(x => x.startsWith("dish_") && K.bag.state.inv[x] > 0);
      if (dishes.length && S.shareDay !== d() && friends().length) {
        const sh = el("div", "fact"); sh.append(el("b", null, L("🍽️ 친구와 나눠 먹기 (하루 한 번)", "🍽️ Share with a friend (once a day)")));
        const sel = el("select"); sel.id = "cook-dish"; for (const x of dishes) { const it = K.bag.ITEMS[x]; const o = el("option", null, `${it.ic} ${P(it.n)} x${K.bag.state.inv[x]}`); o.value = x.slice(5); sel.append(o); }
        const fs = el("div"); fs.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;margin-top:4px";
        for (const id of friends().slice(0, 10)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { const r = share(id, sel.value); if (!r) return; const it = K.bag.ITEMS["dish_" + sel.value]; const msg = [el("h2", null, L("🍽️ 같이 먹었다", "🍽️ Shared a meal")), el("p", null, L(`${nm(id)}에게 ${P(it.n)}를 덜어 줬다. "${r.liked ? "이거 진짜 맛있다. 또 해 줘!" : "오, 생각보다 괜찮은데?"}"`, `You share ${P(it.n)} with ${nm(id)}. "${r.liked ? "This is so good. Make it again!" : "Oh, better than I expected!"}"`)), el("p", "sub", L(`우정 +${r.n}`, `+${r.n} friendship`))]; if (r.hint) msg.push(el("p", null, L(`${nm(id)}의 귀띔: "그거 알아? ${hintText(r.hint)}로 만드는 게 있어."`, `${nm(id)}'s tip: "Did you know? There's one with ${hintText(r.hint)}."`))); frame(msg); }); b.dataset.share = id; fs.append(b); }
        sh.append(sel, fs); parts.push(sh);
      }
      frame(parts);
    }
    // 불 조절: 바늘은 시각으로 정한다(1.8초 왕복)
    function heat(ings) {
      const T0 = performance.now(), PER = 1800, lo = 0.3 + Math.random() * 0.4, w = 0.14;
      const at = t => { const u = ((t - T0) % PER) / PER; return u < .5 ? u * 2 : 2 - u * 2; };
      const bar = el("div"); bar.style.cssText = "position:relative;height:26px;border-radius:13px;background:linear-gradient(90deg,#3b82f6,#f59e0b 60%,#ef4444);margin:12px 0";
      const zone = el("div"); zone.style.cssText = `position:absolute;top:0;bottom:0;left:${lo * 100}%;width:${w * 100}%;background:rgba(34,197,94,.85);border:2px solid #eafff0;box-sizing:border-box`;
      const ndl = el("div"); ndl.id = "cook-needle"; ndl.style.cssText = "position:absolute;top:-4px;bottom:-4px;width:4px;background:#fff;box-shadow:0 0 6px #000";
      bar.append(zone, ndl);
      const tick = () => { ndl.style.left = `calc(${at(performance.now()) * 100}% - 2px)`; raf = requestAnimationFrame(tick); }; tick();
      const stop = btn(L("🧯 지금 불 끄기!", "🧯 Turn off the heat!"), () => {
        cancelAnimationFrame(raf); raf = 0;
        const x = at(performance.now()), c = lo + w / 2, off = Math.abs(x - c);
        const q = off <= w / 2 ? 3 : off <= w * 1.4 ? 2 : 1;
        const r = cook(ings, q); if (!r) return open();
        const msg = r.r === MYSTERY ? L("조합이 이상했다. 냄비 안에서 뭔가 태어났다.", "Odd combo. Something was born in the pot.") : q === 3 ? L("불 조절 완벽!", "Perfect heat!") : q === 2 ? L("조금 아쉽지만 먹을 만하다.", "Not bad at all.") : x > c ? L("살짝 탔다...", "A little burnt...") : L("덜 익었다...", "A bit undercooked...");
        const out = [el("h2", null, `${r.r.ic} ${P(r.r.n)} ${r.r === MYSTERY ? "" : "★".repeat(q)}`), el("p", null, msg), el("p", null, P(r.r.t))];
        if (r.first) out.push(el("p", "sub", L("📖 새 요리를 요리책에 적었다! XP +30", "📖 New recipe in your cookbook! +30 XP")));
        out.push(el("p", "sub", L("가방에 넣어 두었어요. 친구와 나눠 먹을 수도 있어요.", "Saved in your bag. You can share it with a friend.")));
        const again = btn(L("주방으로", "Back to kitchen"), open); again.id = "cook-back"; out.push(again);
        frame(out);
        const res = dialog.querySelector("h2"); if (res) res.id = "cook-result";
      });
      stop.id = "cook-stop";
      frame([el("h2", null, L("🔥 불 조절", "🔥 Heat control")), el("p", null, ings.map(ingName).join(" + ")), el("p", "sub", L("바늘이 초록 칸에 올 때 불을 꺼요.", "Turn off the heat when the needle is in the green.")), bar, stop]);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "dorm" || !isOpen()) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#cook-card")?.remove();
      const box = el("div", "fact"); box.id = "cook-card";
      const b = btn(L("🍳 공용 주방에서 요리하기", "🍳 Cook in the dorm kitchen"), () => { K.closeCard?.(); open(); }); b.id = "cook-open"; b.style.color = ""; box.append(b); row.before(box);
    });
    K.cooking = { open, buy, cook, share, RECIPES, PANTRY, get state() { return S; } };
  });
})();
