/* campus-allowance.js: 🏠 집에서 온 용돈과 택배. 게임 14일마다 용돈 15,000원이 지갑에 들어오고 집에서 짧은 문자가 온다.
   - 가끔(세 번에 한 번) 택배도 같이 온다: 가방에 바나나우유, 컵라면, 초콜릿 몇 개. 기숙사 배달 선반 앞에 가면 받는 느낌으로 알림만.
   - 처음 켤 때는 지금 날짜부터 센다(지난 기간을 몰아서 주지 않는다). 한 번에 최대 한 번만 들어온다.
   이벤트 allowance {won, box}
   API: KRPG.allowance = {check(force), state}  저장 "kaist.allowance.v1" {last, n}  끄기 ?allowance=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]allowance=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.allowance.v1", EVERY = 14, WON = 15000;
  let S = { last: null, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const MSG = [
    ["밥은 잘 챙겨 먹지? 용돈 조금 보냈어. 아껴 쓰고.", "Eating properly? Sent a little money. Spend it wisely."],
    ["시험 기간이라며. 커피 너무 많이 마시지 마라.", "Heard it's exam season. Don't overdo the coffee."],
    ["날씨 바뀌니까 이불 두꺼운 걸로 바꿔.", "The weather's turning. Switch to a thicker blanket."],
    ["집 고양이가 네 방 앞에서 기다린다. 방학엔 와.", "The cat keeps waiting outside your room. Come home over break."],
    ["택배 보냈어. 라면만 먹지 말고 우유도 먹어.", "Sent a package. Don't live on ramen, drink some milk too."],
    ["친구들이랑 잘 지내? 가끔 사진도 보내 줘.", "Getting along with friends? Send a photo sometimes."]
  ];
  const BOX = [["milk", 2], ["ramen", 2], ["choco", 3]];
  K.onBuilt(() => {
    function check(force) {
      const d = day();
      if (S.last == null) { S.last = d; save(); if (!force) return null; }
      if (!force && d - S.last < EVERY) return null;
      S.last = d; S.n++; const box = S.n % 3 === 0 || !!force; save();
      K.wallet?.earn?.(WON, L("집에서 온 용돈", "Allowance from home"));
      if (box && K.bag?.add) for (const [id, n] of BOX) K.bag.add(id, n);
      const m = MSG[(S.n + d) % MSG.length];
      K.toast?.("🏠 " + L(`집: "${m[0]}" (용돈 ${WON.toLocaleString()}원${box ? ", 택배 왔어요" : ""})`, `Home: "${m[1]}" (₩${WON.toLocaleString()} allowance${box ? ", plus a package" : ""})`), true);
      K.emit("allowance", { won: WON, box });
      return { won: WON, box };
    }
    let acc = 0; K.onFrame?.(dt => { acc += dt || 0; if (acc < 6) return; acc = 0; check(); });
    K.allowance = { check, get state() { return S; } };
  });
})();
