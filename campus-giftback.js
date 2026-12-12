/* 친구가 주는 선물: 단짝(우정 2단계) 이상인 특수 인물이 이야기할 때 가끔 가방에 무언가 넣어 준다.
   하루 한 사람 한 번, 25% 확률(절친은 40%). 주는 물건은 그 사람 성격에 맞춰 가방 소모품(바나나우유, 컵라면, 초콜릿, 아메리카노) 중 하나와 한마디.
   내가 그 사람에게 선물한 적이 있으면(bondGift 이벤트) 다음 만남엔 꼭 답례한다.
   이벤트 giftBack {id, item}
   API: KRPG.giftBack = {roll(id, force), state}  저장 localStorage "kaist.giftback.v1" {day:{id:d}, owe:{id:1}, total} */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]giftback=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.giftback.v1";
  let S = { day: {}, owe: {}, total: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { day: o.day || {}, owe: o.owe || {}, total: o.total || 0 }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  // 좋아하는 선물 종류(bonds.json likes)에 맞춰 줄 물건
  const BY = { coffee: "coffee", snack: "choco", meal: "ramen", book: "coffee", flower: "milk", gadget: "milk" };
  const SAY = {
    coffee: ["오다가 하나 더 샀어. 너 생각나서.", "Bought an extra on the way. Thought of you."],
    choco: ["주머니에 초콜릿이 두 개 있더라. 하나는 네 거.", "Found two chocolates in my pocket. One's yours."],
    ramen: ["밤샐 거면 이거라도 먹어. 국물까지.", "If you're pulling an all-nighter, eat this. Drink the soup too."],
    milk: ["바나나우유. 이유는 묻지 마.", "Banana milk. Don't ask why."]
  };
  const THANKS = ["지난번 선물 고마웠어. 이건 답례야.", "Thanks for the last gift. This is my thank-you."];
  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    function roll(id, force) {
      const lv = K.bonds?.level?.(id) || 0; if (lv < 2 || !K.bag?.add) return null;
      if (S.day[id] === day()) return null;
      const owed = !!S.owe[id];
      if (!force && !owed && Math.random() > (lv >= 3 ? .4 : .25)) { S.day[id] = day(); save(); return null; }
      const likes = K.bonds?.likes?.(id) || [], item = BY[likes[0]] || "milk";
      S.day[id] = day(); delete S.owe[id]; S.total++; save();
      K.bag.add(item, 1);
      const nmI = K.bag.ITEMS?.[item]?.n, ic = K.bag.ITEMS?.[item]?.ic || "🎁", say = owed ? THANKS : SAY[item];
      setTimeout(() => K.toast?.(`🎁 ${emo(id)} ${nm(id)}: ` + L(say[0], say[1]) + ` (${ic} ${nmI ? L(nmI[0], nmI[1]) : item} ` + L("가방에", "in bag") + ")", true), 1500);
      K.emit("giftBack", { id, item }); return item;
    }
    K.on("bondGift", e => { if (e?.id) { S.owe[e.id] = 1; save(); } });
    K.on("specialTalk", e => { if (e?.id) roll(e.id, /[?&]giftback=1\b/.test(location.search)); });
    K.giftBack = { roll, get state() { return S; } };
  });
})();
