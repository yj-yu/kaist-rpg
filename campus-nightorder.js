/* campus-nightorder.js: 🍗 기숙사 야식 같이 시키기. 밤 20~24시 기숙사 카드에서 단톡방 친구 셋과 야식을 같이 시킨다. 하루 한 번.
   - 오늘 단톡방에 있는 친구 셋(우정 1단계 이상, 날마다 바뀜)이 저마다 당기는 것 둘을 말한다. 메뉴 다섯 중 하나를 고르면 값은 넷이 나눈다(지갑).
   - 게임 30분 뒤 "도착" 알림. 시킨 기숙사 출입구 쪽 선반(건물 둘레 12m)으로 가서 받으면 다 같이 먹는다.
   - 친구마다 우정 +1, 그 친구가 당기던 메뉴면 +1 더. 배고픔 +50, 친구 +20, XP 20. 자정 넘도록 안 받으면 식어서 혼자 데워 먹음(우정 없음).
   이벤트 nightOrder {step: order|eat|cold, menu, liked, n}
   API: KRPG.nightOrder = {open(), order(menu), crew(), MENU, state}  저장 "kaist.nightorder.v1"  끄기 ?nightorder=0, 시험 ?nightorderany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]nightorder=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const KEY = "kaist.nightorder.v1", ANY = /[?&]nightorderany=1\b/.test(location.search);
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const MENU = [["🍗", ["치킨", "Fried chicken"], 22000], ["🍕", ["피자", "Pizza"], 24000], ["🌶️", ["떡볶이", "Tteokbokki"], 16000], ["🐷", ["족발", "Jokbal"], 32000], ["🍲", ["마라탕", "Malatang"], 20000]];
  let S = { day: -1, cur: null, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, mins = () => Math.floor(K.clock?.minutes ?? 0);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const crew = () => {
      const ls = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id)
        .sort((a, b) => mix(d() + ":" + a) - mix(d() + ":" + b));
      return ls.slice(0, 3);
    };
    const wants = id => { const a = mix(id + ":" + d()) % MENU.length, b = (a + 1 + mix(d() + "/" + id) % (MENU.length - 1)) % MENU.length; return [a, b]; };
    const open1 = () => ANY || h() >= 20;
    const bld = code => (K.buildings || []).find(B => B.b?.d === code);
    const nearDorm = r => { const p = K.player?.pos; if (!p) return null; let best = null, bd = 1e9; for (const B of K.buildings || []) { if (B.b?.k !== "dorm" || !B.box) continue; const b = B.box, dd = Math.hypot(Math.max(b[0] - p.x, 0, p.x - b[2]), Math.max(b[1] - p.z, 0, p.z - b[3])); if (dd < bd) { bd = dd; best = B; } } return bd < r ? best : null; };
    function order(menu, code) {
      if (S.day === d() || !open1() || !MENU[menu]) return null;
      const c = crew(); if (!c.length) return { alone: true };
      const share = Math.ceil(MENU[menu][2] / (c.length + 1) / 100) * 100;
      if (!ANY && K.wallet?.spend && K.wallet.spend(share, L("야식 나눠 내기", "Late-night order split")) === false) return { broke: true };
      const B = code ? bld(code) : nearDorm(60);
      S.day = d(); S.cur = { menu, crew: c, at: mins() + 30, code: B?.b?.d || null, told: 0 }; save();
      K.emit("nightOrder", { step: "order", menu, n: c.length });
      return { share, crew: c };
    }
    function eat() {
      const C = S.cur; if (!C) return null;
      let liked = 0;
      for (const id of C.crew) { const l = wants(id).includes(C.menu); if (l) liked++; K.bonds?.add?.(id, 1 + (l ? 1 : 0), "nightorder"); }
      K.life?.add?.("hunger", 50); K.life?.add?.("social", 20);
      K.rpg?.addXP?.(20, L("기숙사 야식", "Dorm late-night snack"));
      S.cur = null; S.n++; save();
      K.toast?.(`${MENU[C.menu][0]} ` + (liked === C.crew.length ? L("다들 먹고 싶던 거라 말없이 먹기만 했다. 최고의 야식.", "It's what everyone wanted. Nobody talks, everyone eats. Best snack ever.") : L("뭘 시키든 같이 먹으니 맛있다. 다음엔 네가 고르라는 말이 나왔다.", "Whatever you order tastes good together. Someone says you pick next time.")), true);
      K.emit("nightOrder", { step: "eat", menu: C.menu, liked, n: C.crew.length });
      return { liked };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < (ANY ? .3 : 1)) return; tick = 0;
      const C = S.cur; if (!C) return;
      const arrived = ANY ? true : mins() >= C.at;
      if (!ANY && (d() > S.day || (h() < 6 && d() === S.day + 1))) { S.cur = null; save(); K.toast?.("🥶 " + L("야식이 식어 버렸다. 혼자 전자레인지에 데워 먹었다.", "The food went cold. You reheated it alone in the microwave.")); K.life?.add?.("hunger", 30); K.emit("nightOrder", { step: "cold", menu: C.menu }); return; }
      if (arrived && !C.told) { C.told = 1; save(); K.toast?.(`🛵 ${MENU[C.menu][0]} ` + L("야식 도착! 기숙사 출입구 선반으로 받으러 가요.", "Your order's here! Pick it up at the dorm entrance shelf."), true); }
      if (arrived) { const B = C.code ? bld(C.code) : null, p = K.player?.pos; let ok = false; if (B?.box && p) { const b = B.box; ok = Math.hypot(Math.max(b[0] - p.x, 0, p.x - b[2]), Math.max(b[1] - p.z, 0, p.z - b[3])) < 12; } else ok = !!nearDorm(12); if (ok) eat(); }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const C = S.cur; if (!C) return null; const B = C.code ? bld(C.code) : null;
      return { ic: "🛵", color: "#ff7043", t: L(`${MENU[C.menu][0]} 야식 받으러 가기`, `Pick up the ${P(MENU[C.menu][1]).toLowerCase()}`), m: L(`${B ? B.b.n : "기숙사"} 출입구 선반`, `${B ? (B.b.en || B.b.d) : "Dorm"} entrance shelf`), x: B?.c?.[0], z: B?.c?.[1], later: !ANY && mins() < C.at };
    });
    let dialog = null;
    function open(msg, code) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "nightorder"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🍗 야식 같이 시키기", "🍗 Order late-night food together"))];
      if (msg) parts.push(msg);
      else if (S.day === d()) parts.push(el("p", null, S.cur ? L("주문 들어갔어요. 도착하면 출입구 선반으로!", "Order placed. Head to the entrance shelf when it arrives!") : L("오늘 야식은 이미 먹었어요.", "You already had a late-night snack today.")));
      else if (!open1()) parts.push(el("p", null, L("야식 단톡방은 밤 8시부터 시끄러워져요.", "The late-night group chat gets busy after 8 p.m.")));
      else {
        const c = crew();
        if (!c.length) parts.push(el("p", null, L("같이 시킬 만큼 친한 사람이 아직 없어요.", "No one close enough to order with yet.")));
        else {
          parts.push(el("p", "sub", L("오늘 단톡방:", "Tonight's group chat:")));
          for (const id of c) { const w = wants(id); parts.push(el("p", "say", `${emo(id)} ${nm(id)}: ` + L(`"${jo(P(MENU[w[0]][1]), "이나", "나")} ${P(MENU[w[1]][1])} 당긴다"`, `"Craving ${P(MENU[w[0]][1]).toLowerCase()} or ${P(MENU[w[1]][1]).toLowerCase()}"`))); }
          parts.push(el("p", "sub", L(`넷이 나눠 내요.`, `Split four ways.`)));
          MENU.forEach((m, i) => { const share = Math.ceil(m[2] / (c.length + 1) / 100) * 100; const b = btn(`${m[0]} ${P(m[1])}, ${L(`한 사람 ${share.toLocaleString()}원`, `₩${share.toLocaleString()} each`)}`, () => { const r = order(i, code); open(el("p", null, !r ? L("지금은 못 시켜요.", "Can't order right now.") : r.broke ? L("지갑이 비었어요.", "Your wallet is empty.") : L(`${m[0]} 주문 완료. 30분 뒤 도착해요.`, `${m[0]} ordered. Arrives in 30 minutes.`))); }); b.dataset.menu = i; parts.push(b); });
        }
      }
      const row = el("div", "row"), cl = el("button", null, L("닫기", "Close")); cl.type = "button"; cl.style.color = "#eef2ff"; cl.onclick = () => dialog.close(); row.append(cl); parts.push(row);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "dorm" || !open1() || S.day === d()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#nightorder-card")?.remove();
      const box = el("div", "fact"); box.id = "nightorder-card";
      const b = el("button", null, L("🍗 야식 같이 시키기", "🍗 Order late-night food together")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(null, B.b.d); }; box.append(b); rw.before(box);
    });
    K.nightOrder = { open, order, crew, wants, MENU, get state() { return S; } };
  });
})();
