/* campus-familyshop.js: 🏪 친구네 가게 돕기. 친한 친구(인맥 2단계 이상)가 가끔 주말에 부모님 가게 일을 도와 달라고 한다.
   - 열흘쯤에 한 번, 부탁은 다음 주말(토, 일) 10~17시까지. 가게는 친구가 사는 동네(K.homeDinner.home)에 있고 260m 안에서 연다.
   - 가게 종류는 친구마다 정해져 있다: 세탁소, 꽃집, 분식집, 철물점. 손님 셋에게 알맞은 대응을 고른다(보기 셋).
   - 끝나면 친구 +3과 맞힌 수만큼 더, 사장님(친구 부모님)이 주는 용돈 만 원과 가게 덤(가방). 주말을 넘기면 부탁은 조용히 사라진다.
   이벤트 familyShopAsk {id, kind}, familyShop {id, kind, score}
   API: KRPG.familyShop = {open(), ask(id), serve(i), kindOf(id), SHOPS, state}  저장 "kaist.familyshop.v1"  끄기 ?familyshop=0, 시험 ?familyshopany=1(자리, 시각, 날짜 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]familyshop=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.familyshop.v1", ANY = /[?&]familyshopany=1\b/.test(location.search), PAY = 10000;
  // 가게: [아이콘, 이름, 사장님 첫말, 손님들 [말, [맞는 대응, 틀린 둘]]]
  const SHOPS = [
    ["👔", ["세탁소", "Dry cleaner"], ["\"왔어? 번호표는 저기, 접수증은 여기. 모르면 물어보고.\"", "\"You made it? Tags are there, receipts here. Ask if you're unsure.\""], [
      [["\"흰 셔츠에 김칫국물이 튀었어요.\"", "\"I got kimchi broth on my white shirt.\""], [["얼룩 자리에 표시하고 얼룩 빼기로 접수한다", "Mark the stain and log it for stain removal"], ["바로 뜨거운 물에 담근다", "Dunk it in hot water right away"], ["표백제를 듬뿍 붓는다", "Pour on plenty of bleach"]]],
      [["\"니트가 줄어들까 봐 걱정돼요.\"", "\"I'm worried my sweater will shrink.\""], [["드라이로 받고 '눕혀 말리기'라고 적는다", "Take it for dry cleaning and note 'dry flat'"], ["건조기 강으로 돌린다고 한다", "Say it'll go in the dryer on high"], ["집에서 빠시라고 돌려보낸다", "Tell them to wash it at home"]]],
      [["\"내일 아침 면접인데 정장 오늘 될까요?\"", "\"I have an interview tomorrow morning. Can my suit be ready today?\""], [["사장님께 여쭙고 급행 표를 붙인다", "Check with the owner and tag it as rush"], ["무조건 된다고 한다", "Promise it'll definitely be ready"], ["안 된다고 돌려보낸다", "Turn them away"]]],
      [["\"주머니에 뭐 있었던 것 같은데...\"", "\"I think I left something in a pocket...\""], [["맡기기 전에 주머니를 같이 확인한다", "Check the pockets together before taking it"], ["괜찮다며 그냥 받는다", "Say it's fine and take it anyway"], ["나오면 버린다고 한다", "Say anything found will be tossed"]]],
      [["\"이 패딩, 물빨래 돼요?\"", "\"Can this puffer jacket be machine washed?\""], [["안쪽 세탁 표시를 같이 보고 알려 준다", "Check the care label inside together"], ["다 된다고 한다", "Say everything can be washed"], ["모르겠다고 하고 끝낸다", "Say you don't know and leave it there"]]],
      [["\"단추가 하나 떨어졌는데 달아 주시나요?\"", "\"A button fell off. Can you sew it back on?\""], [["접수증에 수선이라고 적고 남은 단추를 같이 맡는다", "Note the repair on the receipt and keep the loose button with it"], ["단추는 버리고 새 걸로 단다고 한다", "Say you'll toss it and use a new one"], ["그건 안 한다고 한다", "Say you don't do that"]]]
    ]],
    ["💐", ["꽃집", "Flower shop"], ["\"앞치마 둘러. 가위는 꼭 꽃 쪽 말고 바깥으로.\"", "\"Put on an apron. Point the scissors away from the flowers.\""], [
      [["\"엄마 생신이에요. 2만 원 정도로요.\"", "\"It's my mom's birthday. Around 20,000 won.\""], [["카네이션 섞은 작은 꽃다발을 권한다", "Suggest a small bouquet with carnations"], ["흰 국화 한 아름을 권한다", "Suggest an armful of white chrysanthemums"], ["5만 원짜리 꽃바구니를 권한다", "Suggest a 50,000-won basket"]]],
      [["\"병문안 가는데 뭐가 좋을까요?\"", "\"I'm visiting someone in the hospital. What's good?\""], [["향이 약한 꽃으로 작은 꽃다발을 권한다", "Suggest a small bouquet of mild-scented flowers"], ["커다란 화분을 권한다", "Suggest a big potted plant"], ["향이 진한 백합 다발을 권한다", "Suggest a bunch of strong-scented lilies"]]],
      [["\"고백하려고요. 너무 떨려요.\"", "\"I'm going to confess. I'm so nervous.\""], [["장미 몇 송이에 짧은 카드를 권한다", "Suggest a few roses with a short card"], ["장미 백 송이를 권한다", "Suggest a hundred roses"], ["선인장을 권한다", "Suggest a cactus"]]],
      [["\"지난번 꽃이 금방 시들었어요.\"", "\"The flowers I bought last time wilted fast.\""], [["줄기를 비스듬히 자르고 물을 매일 갈라고 알려 준다", "Tell them to cut stems at an angle and change the water daily"], ["설탕을 듬뿍 넣으라고 한다", "Tell them to add lots of sugar"], ["햇볕 강한 창가에 두라고 한다", "Tell them to keep it in a sunny window"]]],
      [["\"졸업식 꽃다발인데 겨울이라 얼까 봐요.\"", "\"It's for a graduation, but I'm worried it'll freeze in the cold.\""], [["포장지를 한 겹 더 두르고 신문지로 감싼다", "Add an extra layer of wrap and newspaper"], ["얼음물에 담가 둔다", "Soak it in ice water"], ["난로 옆에 두라고 한다", "Say to keep it by a heater"]]],
      [["(아이가 꽃 한 송이만 사고 싶다며 동전을 내민다)", "(A kid holds out coins, wanting just one flower)"], [["한 송이를 예쁘게 리본으로 묶어 준다", "Tie a single stem with a pretty ribbon"], ["꽃다발만 판다고 한다", "Say you only sell bouquets"], ["시든 꽃을 준다", "Hand over a wilted one"]]]
    ]],
    ["🍢", ["분식집", "Snack bar"], ["\"주문 받고 크게 불러 줘. 나머진 내가 해.\"", "\"Take orders and call them out loud. I'll do the rest.\""], [
      [["\"떡볶이 덜 맵게 하나, 김밥 두 줄이요.\"", "\"One mild tteokbokki and two rolls of gimbap.\""], [["\"덜 매운 떡볶이 하나, 김밥 두 줄이요!\"", "\"One mild tteokbokki, two gimbap!\""], ["\"떡볶이 둘, 김밥 하나요!\"", "\"Two tteokbokki, one gimbap!\""], ["\"매운 떡볶이 하나, 김밥 두 줄이요!\"", "\"One spicy tteokbokki, two gimbap!\""]]],
      [["\"아이랑 왔는데 안 매운 거 있어요?\"", "\"I'm here with my kid. Anything not spicy?\""], [["어묵이랑 계란 김밥을 권한다", "Suggest fish cakes and egg gimbap"], ["라볶이를 권한다", "Suggest ramen tteokbokki"], ["제일 매운 떡볶이를 권한다", "Suggest the spiciest tteokbokki"]]],
      [["\"포장이요. 국물 안 새게 해 주세요.\"", "\"Takeout, please. Don't let the sauce leak.\""], [["뚜껑에 테이프를 두르고 봉지를 두 겹으로 싼다", "Tape the lid and double-bag it"], ["봉지 하나에 그냥 넣는다", "Toss it in one bag"], ["국물을 따로 버린다", "Pour out the sauce"]]],
      [["(점심때 줄이 문밖까지 섰다)", "(At lunch the line goes out the door)"], [["주문부터 적어 받고 번호로 부른다", "Take orders on paper first and call by number"], ["다들 기다리라고 한다", "Tell everyone to wait"], ["아는 얼굴부터 받는다", "Serve people you know first"]]],
      [["\"순대에 내장 섞어 주세요. 간은 빼고요.\"", "\"Sundae with offal, but no liver.\""], [["\"순대 하나, 내장 섞고 간 빼고요!\"", "\"One sundae, offal mixed, no liver!\""], ["\"순대 하나, 간 많이요!\"", "\"One sundae, extra liver!\""], ["\"순대만 하나요!\"", "\"Just sundae!\""]]],
      [["\"카드 돼요? 아, 근데 오천 원밖에 안 사요.\"", "\"Do you take cards? I'm only buying five thousand won worth.\""], [["\"그럼요, 카드 여기 꽂아 주세요.\"", "\"Of course, insert your card here.\""], ["\"만 원 이상만 돼요.\" (가게 규칙도 모르면서)", "\"Only over ten thousand.\" (without knowing the rule)"], ["\"현금만 받아요.\"", "\"Cash only.\""]]]
    ]],
    ["🔧", ["철물점", "Hardware store"], ["\"물건 위치는 선반에 다 붙어 있어. 모르면 손님한테 솔직히 물어봐.\"", "\"Everything's labeled on the shelves. If you don't know, just ask the customer.\""], [
      [["\"방문이 끽끽거려요.\"", "\"My door keeps creaking.\""], [["경첩에 뿌리는 윤활제를 권한다", "Suggest spray lubricant for the hinges"], ["망치를 권한다", "Suggest a hammer"], ["순간접착제를 권한다", "Suggest superglue"]]],
      [["\"콘크리트 벽에 액자 걸려고요.\"", "\"I want to hang a frame on a concrete wall.\""], [["콘크리트 못과 앵커를 권한다", "Suggest concrete nails and anchors"], ["압정을 권한다", "Suggest thumbtacks"], ["투명 테이프를 권한다", "Suggest clear tape"]]],
      [["\"수도꼭지에서 물이 똑똑 새요.\"", "\"My faucet keeps dripping.\""], [["고무 패킹을 갈아 보라고 권한다", "Suggest replacing the rubber washer"], ["수도꼭지를 꽉 더 잠그라고 한다", "Tell them to crank it tighter"], ["양동이를 권한다", "Suggest a bucket"]]],
      [["\"형광등이 자꾸 깜빡여요.\"", "\"My fluorescent light keeps flickering.\""], [["같은 규격 LED 등을 권하고 전원부터 끄라고 한다", "Suggest a matching LED tube and remind them to cut the power first"], ["두드리면 된다고 한다", "Say tapping it will fix it"], ["아무 전구나 끼우라고 한다", "Say any bulb will do"]]],
      [["\"자전거 바람 넣을 거 있어요?\"", "\"Do you have something to pump a bike tire?\""], [["밸브 모양부터 묻고 맞는 펌프를 권한다", "Ask the valve type first, then suggest the right pump"], ["아무 펌프나 준다", "Hand over any pump"], ["자전거 가게로 가라고 한다", "Send them to a bike shop"]]],
      [["\"이사 왔는데 현관 열쇠 하나 더 복사해 주세요.\"", "\"I just moved in. Can I get a copy of my front door key?\""], [["사장님을 불러 열쇠 복사기 앞으로 안내한다", "Call the owner over to the key cutter"], ["직접 복사기를 돌려 본다", "Try running the key cutter yourself"], ["열쇠는 집주인한테 받으라고 한다", "Tell them to ask the landlord"]]]
    ]]
  ];
  let S = { cur: null, last: -99, n: 0, asked: {}, score: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const shuf = (n, seed) => { const o = [...Array(n).keys()], r = mix(seed); for (let i = n - 1; i > 0; i--) { const j = (r >>> (i * 3)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const kindOf = id => mix("shop:" + id) % SHOPS.length;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 6;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const close = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id);
    const home = id => K.homeDinner?.home?.(id) || "noeun";
    const place = id => (K.transit?.places?.() || []).find(p => p.id === home(id));
    const pname = id => K.transit?.nameOf?.(home(id)) || home(id);
    const near = () => { if (ANY) return true; const q = S.cur && place(S.cur.id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const openNow = () => ANY || (S.cur && d() >= S.cur.from && d() <= S.cur.to && h() >= 10 && h() < 17);
    const nextSat = () => { let k = (6 - wd() + 7) % 7; if (k === 0) k = 7; return d() + k; };
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.shop_treat) K.bag.ITEMS.shop_treat = { ic: "🥡", n: ["친구네 가게 덤", "Treat from a friend's family shop"], price: 0, hp: 20, d: ["친구 부모님이 싸 준 덤. HP +20.", "A little something packed by your friend's parents. HP +20."] }; };
    setTimeout(reg, 0);
    function ask(id) {
      if (S.cur || !close().includes(id)) return false;
      const sat = ANY ? d() : nextSat();
      S.cur = { id, kind: kindOf(id), from: sat, to: ANY ? d() : sat + 1, i: 0, ok: 0, picks: shuf(SHOPS[kindOf(id)][3].length, `fs:${id}:${d()}`).slice(0, 3) };
      S.last = d(); S.asked[id] = d(); save();
      K.emit("familyShopAsk", { id, kind: S.cur.kind });
      return true;
    }
    function serve(i) {
      const C = S.cur; if (!C || !near() || !openNow() || C.i >= 3) return null;
      const good = i === 0; if (good) C.ok++;
      C.i++;
      const res = { good };
      if (C.i >= 3) {
        const { id, kind, ok } = C;
        K.bonds?.add?.(id, 3 + ok, "familyShop");
        K.wallet?.earn?.(PAY, L("친구네 가게 용돈", "Pocket money from a friend's family shop"));
        reg(); K.bag?.add?.("shop_treat", 1);
        K.clock?.advance?.(150);
        K.life?.add?.("social", 15); K.life?.add?.("energy", -10);
        K.rpg?.addXP?.(50 + ok * 15, L("친구네 가게", "Friend's family shop"));
        S.n++; S.score += ok; S.cur = null; save();
        K.emit("familyShop", { id, kind, score: ok });
        Object.assign(res, { end: true, id, kind, score: ok });
      } else save();
      return res;
    }
    // 부탁이 오는 때: 하루에 한 번 검사, 열흘쯤 쉬고, 절친 후보 가운데 20일 안에 부탁 안 한 사람
    let checked = -1;
    function tick() {
      const day = d();
      if (S.cur && day > S.cur.to && !ANY) { S.cur = null; save(); }
      if (checked === day) return; checked = day;
      if (S.cur || day - S.last < 9 || mix("fsday:" + day) % 3) return;
      const fs = close().filter(id => day - (S.asked[id] ?? -99) >= 20);
      if (!fs.length) return;
      const id = fs[mix("fsw:" + day) % fs.length];
      if (ask(id)) K.toast?.(L(`📱 ${nm(id)}: "이번 주말에 우리 부모님 ${P(SHOPS[kindOf(id)][1])} 좀 도와줄 수 있어? 점심은 내가 살게!"`, `📱 ${nm(id)}: "Could you help out at my parents' ${P(SHOPS[kindOf(id)][1]).toLowerCase()} this weekend? Lunch is on me!"`));
    }
    setInterval(() => { try { tick(); } catch (e) {} }, 4000);
    (K.goalHooks = K.goalHooks || []).push(() => {
      const C = S.cur; if (!C) return null;
      const q = place(C.id), sh = SHOPS[C.kind];
      const m = d() < C.from ? L(`${Math.max(0, C.from - d())}일 뒤 주말 10~17시, ${pname(C.id)}`, `The weekend in ${Math.max(0, C.from - d())} day(s), 10:00-17:00, ${pname(C.id)}`) : L(`오늘 10~17시, ${pname(C.id)}`, `Today 10:00-17:00, ${pname(C.id)}`);
      return { ic: sh[0], color: "#f6bd60", later: !openNow(), t: L(`${nm(C.id)}네 ${P(sh[1])} 돕기`, `Help at ${nm(C.id)}'s family ${P(sh[1]).toLowerCase()}`), m, x: q?.x, z: q?.z, place: pname(C.id), go: () => open() };
    });
    // 화면
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "familyshop"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const say = t => el("p", "say", t);
    function open(note) {
      const C = S.cur;
      const parts = [el("h2", null, L("🏪 친구네 가게 돕기", "🏪 Helping at a friend's family shop"))];
      if (note) parts.push(note);
      if (!C) { if (!note) parts.push(el("p", null, L(`지금 들어온 부탁이 없어요. 친한 친구가 가끔 주말에 부모님 가게 일을 부탁해요. 지금까지 ${S.n}번 도왔어요.`, `No requests right now. Close friends sometimes ask for help at their parents' shop on weekends. You've helped ${S.n} time(s).`))); return frame(parts); }
      const sh = SHOPS[C.kind], id = C.id;
      if (!openNow()) { parts.push(el("p", null, L(`${nm(id)}네 ${P(sh[1])}: ${Math.max(0, C.from - d())}일 뒤 주말 10~17시, ${pname(id)}.`, `${nm(id)}'s family ${P(sh[1]).toLowerCase()}: the weekend in ${Math.max(0, C.from - d())} day(s), 10:00-17:00, ${pname(id)}.`))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`가게는 ${pname(id)}에 있어요. 버스를 타고 가요.`, `The shop is in ${pname(id)}. Take the bus there.`))); return frame(parts); }
      if (C.i === 0 && !note) parts.push(el("p", null, `${sh[0]} ${L(`${nm(id)}네 ${P(sh[1])}. 친구 어머니가 웃으며 맞는다.`, `${nm(id)}'s family ${P(sh[1]).toLowerCase()}. Your friend's mom greets you with a smile.`)} ${P(sh[2])}`));
      const cust = sh[3][C.picks[C.i]];
      parts.push(el("p", "sub", L(`손님 ${C.i + 1}/3`, `Customer ${C.i + 1}/3`)), el("p", null, P(cust[0])));
      for (const j of shuf(3, `fso:${id}:${C.i}:${d()}`)) {
        const b = btn(P(cust[1][j]), () => { const r = serve(j); if (!r) return; if (r.end) { const p = el("div"); p.id = "familyshop-done"; p.append(say(r.score >= 2 ? L(`친구 어머니: "어머, 우리 애보다 낫네! 다음에도 와."`, `Your friend's mom: "Oh my, you're better at this than my own kid! Come again."`) : L(`친구 어머니: "처음인데 이 정도면 됐지. 고생했어."`, `Your friend's mom: "Not bad for a first time. Thanks for the help."`)), el("p", "sub", L(`${emo(r.id)} ${nm(r.id)}: "진짜 고마워. 점심은 내가 산다고 했지?" 💵 용돈 ${PAY.toLocaleString()}원, 🥡 가게 덤을 받았다.`, `${emo(r.id)} ${nm(r.id)}: "Thanks so much. Lunch is on me, like I said." 💵 ${PAY.toLocaleString()} won pocket money and 🥡 a treat.`))); return open(p); } open(say(r.good ? L("손님이 고개를 끄덕이며 웃는다.", "The customer nods and smiles.") : L("손님이 고개를 갸웃한다. 친구 어머니가 얼른 거든다.", "The customer looks puzzled. Your friend's mom steps in."))); });
        b.dataset.opt = j; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.familyShop = { open, ask, serve, kindOf, SHOPS, get state() { return S; } };
  });
})();
