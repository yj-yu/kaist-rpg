/* campus-picnic.js: 🧺 친구와 도시락 소풍. 도룡, 신성 동네(doryong-sinseong) 정류장 300m 안 엑스포 시민광장 잔디, 10~17시, 비나 눈 오는 날은 쉼. 하루 한 번.
   - 친구(우정 1단계 이상)를 고르면 친구가 귀띔한다: 좋아하는 것 둘, 못 먹는 것 하나(친구마다 정해짐).
   - 도시락 칸은 여섯. 반찬 열 가지 가운데 칸 크기(1 또는 2)를 맞춰 담는다. 재료값은 담은 것마다.
   - 점수: 좋아하는 것 +2, 못 먹는 것 -3, 밥, 반찬, 과일, 마실 것 갈래마다 +1. 자리: 더우면(22도 넘게) 그늘, 추우면(12도 밑) 햇볕이 +1.
   - 점수 5 넘으면 우정 +2, 아니면 +1(why "picnic"). 최고 점수 기록.
   이벤트 picnic {mate, score, best, n, spot}
   API: KRPG.picnic = {open(), hint(id), pack(id, items, spot), FOODS, state}  저장 "kaist.picnic.v1"  끄기 ?picnic=0, 시험 ?picnicany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]picnic=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.picnic.v1", ANY = /[?&]picnicany=1\b/.test(location.search), PLACE = "doryong-sinseong", SLOTS = 6;
  // id, 아이콘, 이름, 갈래, 칸, 값, 맵기
  const FOODS = [
    ["gimbap", "🍙", ["참치 김밥", "Tuna gimbap"], "rice", 2, 3500],
    ["fried", "🍚", ["볶음밥", "Fried rice"], "rice", 2, 3000],
    ["tteok", "🌶️", ["떡볶이", "Tteokbokki"], "side", 2, 3000, 1],
    ["egg", "🥚", ["계란말이", "Rolled omelet"], "side", 1, 1500],
    ["sausage", "🌭", ["문어 소시지", "Octopus sausages"], "side", 1, 1500],
    ["chicken", "🍗", ["닭강정", "Sweet crispy chicken"], "side", 2, 4000, 1],
    ["apple", "🍎", ["사과 토끼", "Apple bunnies"], "fruit", 1, 1500],
    ["grape", "🍇", ["포도", "Grapes"], "fruit", 1, 2000],
    ["sikhye", "🥤", ["식혜", "Sikhye"], "drink", 1, 1500],
    ["coffee", "☕", ["보온병 커피", "Thermos coffee"], "drink", 1, 1000]
  ];
  const SPOTS = [["shade", "🌳", ["나무 그늘", "Tree shade"]], ["sun", "☀️", ["햇볕 드는 잔디", "Sunny lawn"]]];
  let S = { day: -1, n: 0, best: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:3px"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("도룡", "Doryong");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const wet = () => !ANY && /rain|snow/.test(K.weather?.kind || "");
    const openNow = () => ANY || (h() >= 10 && h() < 17);
    const temp = () => (typeof K.weather?.temp === "number" ? K.weather.temp : 16);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const food = id => FOODS.find(f => f[0] === id);
    // 친구 입맛: 좋아하는 것 둘, 못 먹는 것 하나(매운 것 못 먹는 친구도)
    function hint(id) {
      const order = FOODS.map(f => f[0]).sort((a, b) => mix(id + ":pl:" + a) - mix(id + ":pl:" + b));
      const like = order.slice(0, 2), hate = order.find(x => !like.includes(x) && (mix(id + ":spicy") % 2 ? food(x)[6] : true)) || order[2];
      return { like, hate };
    }
    function pack(id, items, spot) {
      if (S.day === d() || !near() || !openNow() || wet() || !friends().includes(id) || !SPOTS.some(s => s[0] === spot)) return null;
      const list = (items || []).map(food).filter(Boolean);
      if (!list.length || new Set(items).size !== items.length || list.reduce((a, f) => a + f[4], 0) > SLOTS) return null;
      const cost = list.reduce((a, f) => a + f[5], 0);
      if (K.wallet && !K.wallet.spend(cost, L("도시락 재료", "Lunchbox groceries"))) return { broke: true };
      const t = hint(id); let score = 0;
      for (const f of list) { if (t.like.includes(f[0])) score += 2; if (f[0] === t.hate) score -= 3; }
      score += new Set(list.map(f => f[3])).size;
      const tt = temp(), spotOk = (tt > 22 && spot === "shade") || (tt < 12 && spot === "sun") || (tt >= 12 && tt <= 22);
      if (spotOk) score += 1;
      S.day = d(); S.n++; S.best = Math.max(S.best, score); S.last = { mate: id, day: d(), score }; save();
      K.bonds?.add?.(id, score > 5 ? 2 : 1, "picnic");
      K.clock?.advance?.(120);
      K.life?.add?.("hunger", 60); K.life?.add?.("social", 15); K.life?.add?.("fun", 10);
      K.rpg?.addXP?.(25 + score * 4, L("도시락 소풍", "Lunchbox picnic"));
      const liked = list.filter(f => t.like.includes(f[0])).map(f => f[0]), hated = list.some(f => f[0] === t.hate);
      K.emit("picnic", { mate: id, score, best: S.best, n: S.n, spot });
      return { score, cost, liked, hated, spotOk };
    }

    let dialog = null, mate = null, box = [], spot = "shade";
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "picnic"; document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.replaceChildren(el("h2", null, L("🧺 도시락 소풍", "🧺 Lunchbox picnic")), ...parts, row);
      if (!dialog.open) dialog.showModal();
    }
    const used = () => box.reduce((a, id) => a + food(id)[4], 0);
    function open(msg) {
      const parts = [];
      if (msg) { const m = el("p", "say", msg); m.id = "picnic-say"; parts.push(m); }
      if (!near()) parts.push(el("p", null, L(`${pname()} 엑스포 시민광장 잔디에서 펼쳐요. 10~17시.`, `Spread out on the Expo Citizens' Plaza lawn near ${pname()}. 10:00-17:00.`)));
      else if (wet()) parts.push(el("p", null, L("오늘은 잔디가 젖었다. 맑은 날 다시.", "The lawn is soaked today. Another sunny day.")));
      else if (!openNow()) parts.push(el("p", null, L("소풍은 10~17시가 좋아요.", "Picnics are best 10:00-17:00.")));
      else if (S.day === d()) parts.push(el("p", null, L("오늘 소풍은 다녀왔어요. 돗자리에 아직 잔디가 붙어 있다.", "You've had today's picnic. There's still grass on the mat.")));
      else if (!mate) {
        const fs = friends();
        parts.push(el("p", null, fs.length ? L("누구랑 갈까?", "Who's coming?") : L("같이 갈 친구가 아직 없어요.", "No friend to go with yet.")));
        fs.slice(0, 8).forEach(id => { const b = btn(L(`🧺 같이 가기: ${nm(id)}`, `🧺 Go with ${nm(id)}`), () => { mate = id; box = []; open(); }); b.dataset.mate = id; parts.push(b); });
      } else {
        const t = hint(mate), tf = food(t.hate);
        parts.push(el("p", null, L(`${nm(mate)}의 문자: "나 ${t.like.map(x => P(food(x)[2])).join(", ")} 좋아해! 근데 ${P(tf[2])}, 그건 ${tf[6] ? "매워서 " : ""}좀…"`, `${nm(mate)} texts: "I love ${t.like.map(x => P(food(x)[2])).join(" and ")}! But ${P(tf[2])}${tf[6] ? " is too spicy for me" : ", not so much"}..."`)));
        parts.push(el("p", "sub", L(`도시락 ${used()}/${SLOTS}칸, 오늘 ${Math.round(temp())}°`, `Lunchbox ${used()}/${SLOTS} slots, ${Math.round(temp())}° today`)));
        FOODS.forEach(f => { const on = box.includes(f[0]); const b = btn(`${on ? "✅ " : ""}${f[1]} ${P(f[2])} (${f[4]}${L("칸", " slot")}, ${f[5]}${L("원", " won")})`, () => { if (on) box = box.filter(x => x !== f[0]); else if (used() + f[4] <= SLOTS) box.push(f[0]); open(); }); b.dataset.food = f[0]; parts.push(b); });
        const sr = el("div"); sr.append(el("span", "sub", L("자리: ", "Spot: ")));
        SPOTS.forEach(s => { const b = btn((spot === s[0] ? "● " : "") + s[1] + " " + P(s[2]), () => { spot = s[0]; open(); }); b.dataset.spot = s[0]; sr.append(b); }); parts.push(sr);
        const go = btn(L("🧺 돗자리 펴기", "🧺 Spread the mat"), () => {
          const r = pack(mate, box, spot); if (r?.broke) return open(L("지갑이 모자라다.", "Not enough money."));
          if (!r) return open();
          const who = nm(mate); mate = null; box = [];
          open((r.liked.length ? L(`${who}: "어, ${r.liked.map(x => P(food(x)[2])).join(", ")}! 기억했구나."`, `${who}: "Oh, ${r.liked.map(x => P(food(x)[2])).join(" and ")}! You remembered."`) : L(`${who}: "고마워, 잘 먹을게."`, `${who}: "Thanks, this looks good."`)) + (r.hated ? " " + L("못 먹는 반찬은 조용히 내 쪽으로 밀려왔다.", "The dish they can't eat quietly slides over to your side.") : "") + " " + (r.spotOk ? L("자리도 딱 좋았다.", "The spot was just right.") : L("자리가 좀 덥거나 추웠다.", "The spot was a bit too hot or cold.")) + L(` (점수 ${r.score})`, ` (score ${r.score})`));
        });
        go.id = "picnic-go"; go.disabled = !box.length; parts.push(go);
      }
      parts.push(el("p", "sub", L(`소풍 ${S.n}번, 최고 ${S.best}점`, `${S.n} picnics, best ${S.best}`)));
      frame(parts);
    }
    K.picnic = { open, hint, pack, FOODS, get state() { return S; } };
  });
})();
