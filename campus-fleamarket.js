/* campus-fleamarket.js: 🧺 호수공원 일요 플리마켓. 일요일(게임 11~17시) 도안, 관저 동네(260m)에서 좌판(자릿세 5,000원)을 연다. 주마다 한 번.
   - 팔 물건은 가방에서 넷까지: 먹을거리(직접 만든 요리, 가게 간식)와 물건(같은 기념품이 둘 이상이면 남는 것).
   - 값은 한 번에 정한다: 싸게(0.8배, 잘 팔림), 보통, 비싸게(1.3배, 덜 팔림). 손님 다섯이 차례로 온다. 손님마다 먹을거리나 물건 가운데 좋아하는 쪽이 있다.
     물건 하나를 골라 권하면 팔릴 확률 = 값(85, 65, 40%) + 매력 단계 x 8% + 좋아하는 쪽이면 15% + 도우미 친구 5%.
   - 직접 만든 요리는 체력 x 80원, 다른 것은 가게 값의 80%가 기준. 도우미 친구(우정 1+)는 우정 +2.
   이벤트 fleaMarket {sold, earned, mate}
   API: KRPG.flea = {open(), setup(items, tier, mate), offer(item), close(), state}  저장 "kaist.flea.v1"  끄기 ?flea=0, 시험 ?fleaany=1 ?flealuck=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]flea=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.flea.v1", ANY = /[?&]fleaany=1\b/.test(location.search), LUCK = /[?&]flealuck=1\b/.test(location.search);
  const PLACE = "doan-gwanjeo", FEE = 5000;
  let S = { week: -1, cur: null, n: 0, earned: 0, sold: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const TIERS = { low: [0.8, 0.85, ["싸게", "Cheap"]], mid: [1, 0.65, ["보통", "Fair"]], high: [1.3, 0.4, ["비싸게", "Pricey"]] };
  const GUESTS = [
    ["👨‍👩‍👧", ["유모차 끄는 가족", "A family with a stroller"], "food", ["\"애들 간식 될 만한 거 있어요?\"", "\"Anything the kids could snack on?\""]],
    ["👵", ["산책 나온 할머니", "A grandma out for a walk"], "goods", ["\"이건 뭐 하는 물건이에요? 손주 주려고.\"", "\"What's this for? It's for my grandkid.\""]],
    ["🧑‍💼", ["운동복 입은 직장인", "An office worker in running gear"], "food", ["\"뛰고 나니 배고프네요. 뭐 맛있는 거?\"", "\"Starving after my run. Anything tasty?\""]],
    ["🧳", ["여행 온 관광객", "A visiting tourist"], "goods", ["\"대전에서만 살 수 있는 거 있어요?\"", "\"Anything you can only get in Daejeon?\""]],
    ["🧑‍🎓", ["옆 대학 학생", "A student from another university"], "food", ["\"직접 만든 거예요? 학생이 만든 거면 믿고 사죠.\"", "\"Homemade? If a student made it, I'm in.\""]],
    ["👧", ["용돈 쥔 아이", "A kid clutching pocket money"], "goods", ["\"이거 얼마예요? 천 원밖에 없는데...\"", "\"How much is this? I only have a thousand won...\""]],
    ["🐕", ["강아지 산책시키는 대학원생", "A grad student walking a dog"], "food", ["\"강아지 말고 제가 먹을 거요.\"", "\"For me, not the dog.\""]]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 0;
    const week = () => Math.floor(d() / 7);
    const isOn = () => ANY || (wd() === 0 && h() >= 11 && h() < 17);
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    const placeName = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const bag = () => K.bag?.state;
    const saveBag = () => { try { localStorage.setItem("kaist.bag.v1", JSON.stringify(bag())); } catch (e) {} };
    // 팔 수 있는 것: {key, ic, n, cat, base, left}
    function stock() {
      const B = bag(), out = []; if (!B) return out;
      for (const [id, n] of Object.entries(B.inv || {})) {
        const it = K.bag.ITEMS[id]; if (!it || it.slot || !(n > 0)) continue;
        const base = id.startsWith("dish_") ? (it.hp || 20) * 80 : Math.round((it.price || 1000) * 0.8 / 100) * 100;
        out.push({ key: "i:" + id, ic: it.ic, n: it.n, cat: it.hp || it.buff ? "food" : "goods", base: Math.max(500, base), left: n });
      }
      for (const [id, n] of Object.entries(B.souv || {})) {
        const sv = K.bag.SOUV?.[id]; if (!sv || n < 2) continue;
        out.push({ key: "s:" + id, ic: sv[0], n: sv[1], cat: "goods", base: Math.round(sv[2] * 0.8 / 100) * 100, left: n - 1 });
      }
      return out;
    }
    function take(key) {
      const B = bag(), [k, id] = key.split(":"), box = k === "i" ? B.inv : B.souv;
      if (!box?.[id] || (k === "s" && box[id] < 2)) return false;
      box[id]--; if (!box[id]) delete box[id]; saveBag(); return true;
    }
    function setup(keys, tier, mate) {
      if (S.cur || S.week === week() || !isOn() || !near() || !TIERS[tier]) return null;
      const all = stock(), items = (keys || []).map(k => all.find(x => x.key === k)).filter(Boolean).slice(0, 4);
      if (!items.length) return null;
      if (K.wallet && !K.wallet.spend(FEE, L("플리마켓 자릿세", "Flea market stall fee"))) return { poor: true };
      if (mate && !friends().includes(mate)) mate = null;
      const g0 = hash("fl" + d()) % GUESTS.length;
      S.cur = { items: items.map(x => ({ key: x.key, ic: x.ic, n: x.n, cat: x.cat, price: Math.round(x.base * TIERS[tier][0] / 100) * 100, left: Math.min(x.left, 3) })), tier, mate, wave: 0, guests: [0, 1, 2, 3, 4].map(i => (g0 + i * 3) % GUESTS.length), sold: 0, earned: 0, log: [] };
      S.week = week(); save(); return S.cur;
    }
    function offer(key) {
      const c = S.cur; if (!c || c.wave >= c.guests.length) return null;
      const it = c.items.find(x => x.key === key && x.left > 0); if (!it) return null;
      const g = GUESTS[c.guests[c.wave]], chance = LUCK ? 1 : Math.min(0.95, TIERS[c.tier][1] + (K.skills?.statLv?.("cha") || 0) * 0.08 + (g[2] === it.cat ? 0.15 : 0) + (c.mate ? 0.05 : 0));
      const ok = Math.random() < chance && take(key);
      if (ok) { it.left--; c.sold++; c.earned += it.price; K.wallet?.earn?.(it.price, L("플리마켓 판매", "Flea market sale")); }
      c.log.push([c.wave, key, ok ? 1 : 0]); c.wave++;
      K.skills?.gain?.("cha", ok ? 2 : 1);
      save();
      const end = c.wave >= c.guests.length || !c.items.some(x => x.left > 0) ? finish() : null;
      return { ok, guest: g, item: it, end };
    }
    function pass() { const c = S.cur; if (!c) return null; c.log.push([c.wave, null, 0]); c.wave++; save(); return c.wave >= c.guests.length ? finish() : null; }
    function finish() {
      const c = S.cur; if (!c) return null;
      if (c.mate) K.bonds?.add?.(c.mate, 2, "flea");
      K.rpg?.addXP?.(20 + c.sold * 8, L("플리마켓", "Flea market"));
      K.life?.add?.("social", 20); K.life?.add?.("fun", 15);
      S.n++; S.sold += c.sold; S.earned += c.earned; S.last = { sold: c.sold, earned: c.earned, mate: c.mate, day: d() }; S.cur = null; save();
      K.emit("fleaMarket", { sold: S.last.sold, earned: S.last.earned, mate: S.last.mate });
      return S.last;
    }
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "flea"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🧺 호수공원 일요 플리마켓", "🧺 Lake Park Sunday Flea Market"));
    const won = n => K.wallet?.won?.(n) || n + "";
    function endView(e, prev) {
      const parts = [title()]; if (prev) parts.push(prev);
      parts.push(el("h3", null, L(`장사 끝! ${e.sold}개 팔고 ${won(e.earned)} 벌었어요`, `Closing up! Sold ${e.sold}, earned ${won(e.earned)}`)));
      parts.push(el("p", "sub", L(`자릿세 ${won(FEE)}를 빼면 ${won(e.earned - FEE)}.` + (e.mate ? ` ${nm(e.mate)} 우정 +2.` : ""), `Minus the ${won(FEE)} fee: ${won(e.earned - FEE)}.` + (e.mate ? ` ${nm(e.mate)} +2 friendship.` : ""))));
      frame(parts); dialog.querySelector("h3").id = "flea-done";
    }
    function waveView(prev) {
      const c = S.cur; if (!c) return open();
      const g = GUESTS[c.guests[c.wave]], parts = [title(), el("p", "sub", L(`손님 ${c.wave + 1}/${c.guests.length}  |  판 것 ${c.sold}개, ${won(c.earned)}`, `Customer ${c.wave + 1}/${c.guests.length}  |  sold ${c.sold}, ${won(c.earned)}`))];
      if (prev) parts.push(prev);
      parts.push(el("p", null, `${g[0]} ${P(g[1])}: ${P(g[3])}`));
      const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:6px";
      for (const it of c.items) {
        const b = btn(`${it.ic} ${P(it.n)}  ${won(it.price)}  x${it.left}`, () => { const r = offer(it.key); if (!r) return; const p = el("p", null, r.ok ? L(`✅ ${P(r.item.n)} 팔렸다! "잘 쓸게요."`, `✅ Sold the ${P(r.item.n)}! "Thank you!"`) : L(`💦 "음... 다음에 올게요." 손님이 지나갔다.`, `💦 "Hmm... maybe next time." They walk on.`)); if (r.end) endView(r.end, p); else waveView(p); });
        b.dataset.item = it.key; b.disabled = it.left <= 0; b.style.textAlign = "left"; box.append(b);
      }
      const skip = btn(L("그냥 인사만 하기", "Just say hello"), () => { const e = pass(); if (e) endView(e); else waveView(); }); skip.dataset.item = "pass"; box.append(skip);
      parts.push(box); frame(parts);
    }
    function open() {
      if (S.cur) return waveView();
      const parts = [title()];
      if (S.week === week()) { parts.push(el("p", null, S.last ? L(`이번 주 장사 끝: ${S.last.sold}개, ${won(S.last.earned)}. 다음 주 일요일에 또 열려요.`, `Done this week: ${S.last.sold} sold, ${won(S.last.earned)}. Back next Sunday.`) : L("이번 주는 이미 열었어요.", "Already set up this week."))); return frame(parts); }
      if (!isOn()) { parts.push(el("p", null, L(`일요일 11~17시(게임 시각) ${placeName()} 호수공원에서 열려요. 자릿세 ${won(FEE)}. 직접 만든 요리나 남는 기념품을 팔아요.`, `Sundays 11:00-17:00 (game time) at the lake park in ${placeName()}. Stall fee ${won(FEE)}. Sell home-cooked dishes and spare souvenirs.`))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${placeName()}(으)로 가요. 버스로 갈 수 있어요.`, `Head to ${placeName()} by bus.`))); const t = btn(L("🚌 버스 노선 보기", "🚌 Bus routes"), () => { dialog.close(); K.transit?.open?.(); }); parts.push(t); return frame(parts); }
      const all = stock();
      if (!all.length) { parts.push(el("p", null, L("가방에 팔 게 없어요. 기숙사 주방에서 요리를 만들어 오거나, 같은 기념품을 하나 더 사 와요.", "Nothing to sell. Cook something in the dorm kitchen or bring a spare souvenir."))); return frame(parts); }
      parts.push(el("p", null, L(`좌판에 올릴 물건을 넷까지 고르고 값을 정해요. 자릿세 ${won(FEE)}.`, `Pick up to four items and set your prices. Stall fee ${won(FEE)}.`)));
      const pick = [], box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:4px";
      const paint = () => box.querySelectorAll("button").forEach(x => x.style.outline = pick.includes(x.dataset.stock) ? "2px solid #f2cc8f" : "");
      for (const x of all) { const b = btn(`${x.ic} ${P(x.n)} x${x.left}  ${L(x.cat === "food" ? "먹을거리" : "물건", x.cat === "food" ? "food" : "goods")}  ${L("기준", "base")} ${won(x.base)}`, () => { const k = pick.indexOf(x.key); if (k >= 0) pick.splice(k, 1); else if (pick.length < 4) pick.push(x.key); paint(); }); b.dataset.stock = x.key; b.style.textAlign = "left"; box.append(b); }
      let tier = "mid"; const tb = el("div"); tb.style.cssText = "display:flex;gap:4px;margin-top:6px";
      const paintT = () => tb.querySelectorAll("button").forEach(x => x.style.outline = x.dataset.tier === tier ? "2px solid #f2cc8f" : "");
      for (const [k, t] of Object.entries(TIERS)) { const b = btn(`${P(t[2])} x${t[0]}`, () => { tier = k; paintT(); }); b.dataset.tier = k; tb.append(b); } paintT();
      let mate = null; const mb = el("div"); mb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;margin-top:6px";
      for (const id of friends().slice(0, 8)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { mate = mate === id ? null : id; mb.querySelectorAll("button").forEach(x => x.style.outline = x.dataset.mate === mate ? "2px solid #f2cc8f" : ""); }); b.dataset.mate = id; mb.append(b); }
      const go = btn(L("🧺 좌판 열기", "🧺 Open the stall"), () => { const r = setup(pick, tier, mate); if (!r) return K.toast?.(L("팔 물건을 하나 이상 골라요.", "Pick at least one item.")); if (r.poor) return K.toast?.(L("자릿세가 모자라요...", "Not enough for the stall fee..."), true); waveView(); });
      go.id = "flea-go"; go.style.marginTop = "8px";
      parts.push(box, el("p", "sub", L("값", "Price")), tb);
      if (friends().length) parts.push(el("p", "sub", L("도와줄 친구(골라도 되고 안 골라도 돼요)", "A friend to help (optional)")), mb);
      parts.push(go); frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧺", color: "#5aa469", t: L("플리마켓 장사 중", "Flea market stall open"), m: L(`손님 ${S.cur.wave + 1}/${S.cur.guests.length}`, `Customer ${S.cur.wave + 1}/${S.cur.guests.length}`), go: () => open() };
      if (ANY || !isOn() || S.week === week() || !stock().length) return null;
      const q = place();
      return { ic: "🧺", color: "#5aa469", t: L("호수공원 일요 플리마켓", "Lake park flea market"), m: L(`${placeName()}, 11~17시`, `${placeName()}, 11:00-17:00`), ...(q && !near() ? { x: q.x, z: q.z, place: placeName() } : { go: () => open() }) };
    });
    K.flea = { open, setup, offer, pass, stock, get state() { return S; } };
  });
})();
