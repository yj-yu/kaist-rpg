/* campus-hotpot.js: 🍲 기숙사 전골 모임. 역전시장(대전역 동네, 260m, 매일 9~19시)에서 재료를 사서 기숙사로 돌아와 친구들과 끓여 먹는다.
   1) 장보기: 재료 여섯(버섯, 두부, 어묵, 만두, 떡, 배추) 가운데 넷까지, 15,000원 안에서. 꾸러미는 사흘 동안 간다.
   2) 모임: 기숙사 건물 가까이에서 18~23시, 친구(우정 1+) 셋까지 부른다. 친구마다 좋아하는 재료 하나, 싫어하는 재료 하나가 이름으로 정해져 있다.
      친구마다 +2, 좋아하는 재료가 들었으면 +2, 싫어하는 재료가 들었으면 -1. 모임이 끝나면 친구 취향 노트 "전골" 칸에 좋아하는 재료가 적힌다.
   - 취향 노트에서 이미 아는 친구는 장 볼 때 이름 옆에 좋아하는 재료가 보인다. 이레에 한 번.
   이벤트 hotpotShop {items, cost}, hotpot {ids, items, liked, disliked, n}
   API: KRPG.hotpot = {open(), shop(items), party(ids), fav(id), hate(id), ING, state}  저장 "kaist.hotpot.v1"  끄기 ?hotpot=0, 시험 ?potany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]hotpot=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.hotpot.v1", ANY = /[?&]potany=1\b/.test(location.search), PLACE = "station-market", BUDGET = 15000;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 재료: 아이콘, 이름, 값
  const ING = {
    mushroom: ["🍄", ["버섯", "Mushrooms"], 3000],
    tofu: ["🧈", ["두부", "Tofu"], 2000],
    fishcake: ["🍢", ["어묵", "Fish cake"], 3000],
    dumpling: ["🥟", ["만두", "Dumplings"], 5000],
    ricecake: ["🍡", ["떡", "Rice cakes"], 3000],
    cabbage: ["🥬", ["배추", "Napa cabbage"], 2000]
  };
  const IK = Object.keys(ING);
  let S = { kit: null, kitDay: -99, week: -1, n: 0, best: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 19, week = () => Math.floor(d() / 7);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const fav = id => IK[mix(id + ":potfav") % 6];
    const hate = id => { const f = IK.indexOf(fav(id)); return IK[(f + 1 + mix(id + ":pothate") % 5) % 6]; };
    const atMarket = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const atDorm = () => { if (ANY) return true; const p = K.player?.pos; if (!p) return false; return (K.buildingsNear?.(p.x, p.z, 60) || []).some(B => B.b?.k === "dorm" && K.distToBuilding(B, p.x, p.z) < 25); };
    const marketOpen = () => ANY || (h() >= 9 && h() < 19);
    const partyOpen = () => ANY || (h() >= 18 && h() < 23);
    const hasKit = () => !!S.kit && d() - S.kitDay <= 3;
    const done = () => S.week === week();
    const cost = items => items.reduce((a, k) => a + (ING[k]?.[2] || 0), 0);
    function shop(items) {
      if (done() || hasKit() || !marketOpen() || !atMarket() || !Array.isArray(items)) return null;
      items = [...new Set(items)].filter(k => ING[k]);
      if (!items.length || items.length > 4) return null;
      const c = cost(items); if (c > BUDGET || (K.wallet && K.wallet.balance() < c)) return null;
      K.wallet?.spend?.(c, L("역전시장 전골 재료", "Hotpot groceries at the station market"));
      S.kit = items; S.kitDay = d(); save();
      K.emit("hotpotShop", { items, cost: c });
      return { items, cost: c };
    }
    function party(ids) {
      if (done() || !hasKit() || !partyOpen() || !atDorm() || !Array.isArray(ids)) return null;
      const fs = friends(); ids = [...new Set(ids)].filter(id => fs.includes(id)).slice(0, 3);
      if (!ids.length) return null;
      const items = S.kit, liked = [], disliked = [];
      for (const id of ids) {
        let b = 2;
        if (items.includes(fav(id))) { b += 2; liked.push(id); }
        if (items.includes(hate(id))) { b -= 1; disliked.push(id); }
        K.bonds?.add?.(id, b, "hotpot");
      }
      S.kit = null; S.kitDay = -99; S.week = week(); S.n++; S.best = Math.max(S.best, liked.length); save();
      K.life?.add?.("hunger", 40); K.life?.add?.("social", 20); K.life?.add?.("fun", 10); K.clock?.advance?.(90);
      K.rpg?.addXP?.(20 + liked.length * 10, L("전골 모임", "Hotpot night"));
      for (const id of ids) K.friendNote?.learn?.(id, "pot", fav(id));
      K.emit("hotpot", { ids, items, liked, disliked, n: S.n });
      return { ids, items, liked, disliked };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (done() || !friends().length) return null;
      if (hasKit()) return partyOpen() ? { ic: "🍲", color: "#e76f51", t: L("기숙사 전골 모임", "Dorm hotpot night"), m: L("재료 꾸러미가 있어요. 기숙사에서 18~23시", "You have the groceries. At a dorm, 18:00-23:00"), later: false } : null;
      if (!marketOpen() || mix(d() + ":potg") % 3 !== 0) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      return { ic: "🥬", color: "#e76f51", t: L("역전시장에서 전골 장보기", "Shop for hotpot at the station market"), m: L(`${pname()}, 9~19시. 친구들 좋아하는 재료를 떠올려 보자`, `${pname()}, 9:00-19:00. Think about what your friends like`), x: q?.x, z: q?.z, place: pname(), later: true };
    });
    let dialog = null, pick = [], guests = [];
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "hotpot"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🍲 기숙사 전골 모임", "🍲 Dorm hotpot night"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.n) parts.push(el("p", "sub", L(`전골 모임 ${S.n}번`, `Hotpot nights: ${S.n}`)));
      if (done()) { parts.push(el("p", null, L("이번 주 전골은 먹었다. 냄비는 씻어서 말려 두었다.", "You've had hotpot this week. The pot is washed and drying."))); return fin(); }
      const fs = friends();
      if (!fs.length) { parts.push(el("p", null, L("같이 먹을 친구가 생기면 열어 보자.", "Come back once you have friends to share it with."))); return fin(); }
      const kn = id => K.friendNote?.known?.(id)?.pot;
      if (!hasKit()) {
        if (!marketOpen() || !atMarket()) { parts.push(el("p", null, L(`먼저 ${pname()} 역전시장(9~19시)에서 재료를 사 오세요. 꾸러미는 사흘 동안 괜찮아요.`, `First buy groceries at the station market in ${pname()} (9:00-19:00). They keep for three days.`))); return fin(); }
        parts.push(el("p", null, L(`넷까지, ${BASE()}원 안에서 골라요. 고른 것 ${cost(pick).toLocaleString()}원.`, `Pick up to four within ${BASE()} won. Selected: ${cost(pick).toLocaleString()} won.`)));
        const hint = fs.map(id => kn(id) ? `${emo(id)} ${nm(id)} ${ING[kn(id)][0]}` : null).filter(Boolean);
        if (hint.length) parts.push(el("p", "sub", L(`📒 취향 노트: ${hint.join(", ")}`, `📒 Taste notes: ${hint.join(", ")}`)));
        for (const k of IK) { const on = pick.includes(k); const b = btn(`${on ? "☑️" : "⬜"} ${ING[k][0]} ${P(ING[k][1])} ${ING[k][2].toLocaleString()}${L("원", " won")}`, () => {
          pick = on ? pick.filter(x => x !== k) : (pick.length < 4 && cost([...pick, k]) <= BUDGET ? [...pick, k] : pick); open(); });
          b.dataset.ing = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
        const go = btn(L("🛒 계산하기", "🛒 Check out"), () => { const r = shop(pick); if (!r) return open(); pick = []; open(el("p", "say", L("검은 봉지 두 개가 묵직하다. 이제 기숙사로!", "Two heavy plastic bags. Back to the dorm!"))); });
        go.id = "hotpot-buy"; if (!pick.length) go.disabled = true; parts.push(go);
        return fin();
      }
      parts.push(el("p", null, L(`꾸러미: ${S.kit.map(k => ING[k][0] + " " + P(ING[k][1])).join(", ")}`, `Groceries: ${S.kit.map(k => ING[k][0] + " " + P(ING[k][1])).join(", ")}`)));
      if (!partyOpen() || !atDorm()) { parts.push(el("p", null, L("기숙사 건물 가까이에서 저녁 18~23시에 친구들을 불러요.", "Invite friends from near a dorm building, 18:00-23:00."))); return fin(); }
      parts.push(el("p", "sub", L(`누구를 부를까? 셋까지 (${guests.length}/3)`, `Who should come? Up to three (${guests.length}/3)`)));
      for (const id of fs) { const on = guests.includes(id); const b = btn(`${on ? "☑️" : "⬜"} ${emo(id)} ${nm(id)}${kn(id) ? " " + ING[kn(id)][0] : ""}`, () => {
        guests = on ? guests.filter(x => x !== id) : (guests.length < 3 ? [...guests, id] : guests); open(); });
        b.dataset.guest = id; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      const go = btn(L("🔥 불 켜기", "🔥 Light the burner"), () => {
        const r = party(guests); if (!r) return open(); guests = [];
        const p = el("div"); p.id = "hotpot-done";
        p.append(el("p", "say", L("냄비가 보글보글 끓기 시작한다. 젓가락이 동시에 들어간다.", "The pot starts to bubble. Everyone's chopsticks dive in at once.")));
        for (const id of r.ids) {
          const lk = r.liked.includes(id), dk = r.disliked.includes(id), f = ING[fav(id)], x = ING[hate(id)];
          p.append(el("p", lk ? "say" : "sub", lk ? L(`${emo(id)} ${nm(id)}: "${P(f[1])} 넣었네! 내가 이거 좋아하는 거 알았어?"`, `${emo(id)} ${nm(id)}: "You put in ${P(f[1]).toLowerCase()}! Did you know I love that?"`)
            : dk ? L(`${emo(id)} ${nm(id)}, ${P(x[1])}만 살살 골라내며 웃는다.`, `${emo(id)} ${nm(id)} quietly picks out the ${P(x[1]).toLowerCase()}, laughing.`)
            : L(`${emo(id)} ${nm(id)}: "맛있다. 다음엔 ${P(f[1])}도 넣어 보자."`, `${emo(id)} ${nm(id)}: "Tasty. Let's add ${P(f[1]).toLowerCase()} next time."`)));
        }
        open(p);
      });
      go.id = "hotpot-go"; if (!guests.length) go.disabled = true; parts.push(go);
      fin();
    }
    const BASE = () => BUDGET.toLocaleString();
    K.hotpot = { open, shop, party, fav, hate, ING, get state() { return S; } };
  });
})();
