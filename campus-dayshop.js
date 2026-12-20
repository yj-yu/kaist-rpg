/* campus-dayshop.js: 🏬 빈 가게 일주일. 은행동 골목에 셔터 내린 지 두 해 된 빈 가게를 고등학생 해솔이네 동아리가 일주일 동안 손수 만든 물건 가게로 여는 걸, 건물주 정애 할머니, 상인회 문겸 회장(모두 지어낸 인물)과 주인공이 돕는 시내 이야기 다섯 장.
   - 버스로 대흥, 은행, 선화(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 내린 셔터, 2장 건물주, 3장 꾸미기, 4장 손님 없는 첫날, 5장 열쇠. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 shop_key(빈 가게 열쇠고리, 버프).
   이벤트 dayShop {step, good, done, warm}
   API: KRPG.dayShop = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.dayshop.v1"  끄기 ?dayshop=0, 시험 ?dayshopany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dayshop=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.dayshop.v1", ANY = /[?&]dayshopany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["은행동 골목, 셔터가 내려간 지 두 해 된 가게 앞. 셔터에 '임대' 종이가 누렇게 바랬다. 고등학교 2학년 해솔이 동아리 친구 둘과 서류철을 들고 서 있다. \"저희 동아리가 만든 걸 일주일만 여기서 팔아 보고 싶어요. 근데 어디서부터 해야 할지.\" 서류철 첫 장엔 '사업 계획서'라고만 써 있다.", "An alley in Eunhaeng-dong, in front of a shop shuttered for two years. The \"For Rent\" sign on the shutter has gone yellow. Haesol, a high school junior, stands with two club friends holding a binder. \"We want to sell what our club makes, here, for just one week. But we don't know where to start.\" The binder's first page says only \"Business Plan.\""],
      [[["동아리가 무엇을 얼마나 만들 수 있는지부터 같이 적어 본다", "Start by listing together what the club can make and how much"], 1, ["손뜨개 컵받침 마흔, 직접 찍은 골목 엽서 백, 재활용 천 가방 스물. 해솔이 숫자를 적다가 고개를 든다. \"이거 생각보다 많네요.\" 사업 계획서 첫 장이 한 줄씩 채워진다.", "Forty crocheted coasters, a hundred alley postcards they shot themselves, twenty bags from recycled fabric. Haesol looks up from the numbers. \"That's more than I thought.\" The first page of the plan fills in line by line."]],
       [["셔터에 붙은 '임대' 종이의 번호로 건물주에게 같이 전화해 본다", "Call the landlord together using the number on the \"For Rent\" sign"], 1, ["신호가 다섯 번 간다. \"여보세요?\" 해솔이 말을 더듬자 당신이 거든다. 건물주 정애 할머니가 한참 듣다가 말한다. \"학생들이 장사를? 내일 열 시에 와 봐. 가게 안이 엉망이야.\"", "Five rings. \"Hello?\" When Haesol stumbles, you help out. The landlord, Grandma Jeongae, listens for a long while. \"Students running a shop? Come by tomorrow at ten. It's a mess inside.\""]],
       [["요즘 빈 가게가 많은 데엔 다 이유가 있다고 말린다", "Talk them out of it: there's a reason so many shops are empty these days"], 0, ["해솔이 서류철을 덮는다. 동아리 친구 하나가 말한다. \"그냥 온라인으로 팔자.\" 셋이 골목을 나간다. 셔터의 '임대' 종이가 바람에 들썩인다.", "Haesol closes the binder. One friend says, \"Let's just sell online.\" The three leave the alley. The \"For Rent\" sign flaps in the wind."]]]],
    [["다음 날 아침, 셔터가 반쯤 올라간다. 먼지, 부서진 진열대, 물 샌 천장 자국. 정애 할머니가 팔짱을 낀다. \"세는 안 받을게. 대신 일주일 뒤에 이것보다 나빠져 있으면 안 돼. 그리고 학생들, 장사가 그렇게 쉬운 거 아니야.\"", "The next morning the shutter goes halfway up. Dust, a broken display stand, water stains on the ceiling. Grandma Jeongae crosses their arms. \"I won't charge rent. But in a week this place can't be worse than it is now. And kids, running a shop isn't that easy.\""],
      [[["청소와 진열대 수리를 첫 이틀 일정으로 잡고, 끝나면 할머니께 먼저 보여 드리겠다고 한다", "Make cleaning and fixing the stand the first two days' plan, and promise to show Grandma first when it's done"], 1, ["이틀 동안 걸레 열두 장, 쓰레기 봉투 여섯. 진열대 다리는 해솔 친구가 각목으로 덧댄다. 정애 할머니가 셔터 아래로 고개를 숙여 들어온다. 한참 둘러보다가 말한다. \"유리는 신문지로 닦아야 안 번져.\" 할머니가 직접 신문지를 꺼낸다.", "Two days, twelve rags, six trash bags. A friend of Haesol's braces the stand's legs with lumber. Grandma Jeongae ducks under the shutter. After a long look around: \"Use newspaper on the glass so it doesn't streak.\" Grandma pulls out newspaper themself."]],
       [["할머니께 이 가게가 예전엔 무슨 가게였는지 물어본다", "Ask Grandma what this shop used to be"], 1, ["\"양복점. 우리 짝이 서른 해를 했지.\" 정애 할머니가 벽의 못 자국을 가리킨다. \"저기 거울이 있었어.\" 해솔이 노트에 적는다. '양복점 자리.' 할머니가 창고에서 오래된 나무 옷걸이 한 묶음을 꺼내 온다. \"쓸 데 있으면 써.\"", "\"A tailor's. My partner ran it for thirty years.\" Grandma Jeongae points to nail holes in the wall. \"There was a mirror there.\" Haesol writes it down: \"Former tailor's.\" Grandma brings a bundle of old wooden hangers from storage. \"Use them if they're any good.\""]],
       [["세 안 받는 김에 바로 물건부터 들여놓자고 한다", "Since it's rent-free, say just move the stock in right away"], 0, ["먼지 위에 컵받침 상자가 놓인다. 다음 날 상자가 물 샌 자리에 젖어 있다. 정애 할머니가 셔터를 내리며 말한다. \"내가 뭐랬어.\"", "Boxes of coasters go down on the dust. Next day the box under the leak is soaked. Grandma Jeongae pulls the shutter down. \"What did I tell you?\""]]]],
    [["꾸미는 날. 텅 빈 가게에 진열대 하나, 나무 옷걸이 한 묶음, 학생 셋. 해솔이 벽을 본다. \"너무 휑해요. 사람들이 지나가다 들어올까요?\"", "Decorating day. One display stand, a bundle of wooden hangers, three students in an empty shop. Haesol looks at the walls. \"It's so bare. Would people actually come in?\""],
      [[["양복점 나무 옷걸이에 천 가방을 걸고, 쇼윈도에 '옛 양복점 자리, 일주일 가게' 글씨를 붙인다", "Hang the fabric bags on the tailor's wooden hangers and put \"Former tailor's, one-week shop\" lettering in the window"], 1, ["지나가던 사람이 쇼윈도 앞에서 멈춘다. \"여기 양복점 맞지? 나 결혼할 때 여기서 맞췄는데.\" 해솔이 문을 열어 준다. 첫 손님이 아직 문 열기 전에 들어온다.", "A passerby stops at the window. \"This was the tailor's, right? I had my wedding suit made here.\" Haesol opens the door. The first customer walks in before the shop is even open."]],
       ["friend", 1, ["친구가 학교 디자인 동아리 둘을 데려온다. 대학생들이 학생들 엽서로 벽 한 면을 골목 지도처럼 채운다. 엽서마다 찍은 자리에 핀을 꽂는다. 해솔이 한 발 물러서서 본다. \"우리 골목이 이렇게 많았나.\" 정애 할머니가 지나가다 가게 안을 오래 들여다본다.", "Your friend brings two people from the campus design club. They fill one wall with the students' postcards laid out like an alley map, pinning each one where it was shot. Haesol steps back to look. \"Our alleys have this much in them?\" Grandma Jeongae stops on the way past and looks in for a long time."]],
       [["골목 사람들 눈에 띄게 큰 스피커로 음악을 튼다", "Play music loud on a big speaker so the alley notices"], 0, ["옆 국숫집 문이 열린다. \"학생들, 손님 말소리가 안 들려!\" 문겸 상인회장이 와서 소리를 줄인다. 해솔 얼굴이 빨개진다.", "The noodle shop next door opens its door. \"Kids, we can't hear our customers!\" Mungyeom, the merchants' association head, comes over and turns it down. Haesol goes red."]]]],
    [["문 연 첫날 오후 세 시. 손님은 아침의 그 한 사람뿐이다. 컵받침 마흔 개가 그대로다. 해솔 동아리 친구 하나가 휴대폰만 본다. 문겸 상인회장이 문을 두드린다. \"학생들, 이 골목은 낮엔 사람이 없어. 저녁에 와.\"", "Three p.m. on opening day. The only customer so far is the one from the morning. All forty coasters are still there. One of Haesol's friends just stares at their phone. Mungyeom knocks on the door. \"Kids, this alley's empty in the daytime. People come in the evening.\""],
      [[["문겸 회장에게 골목 가게들과 같이 쓸 도장판을 만들자고 한다. 세 집 들르면 엽서 한 장", "Propose to Mungyeom a stamp card shared with the alley shops: visit three, get a postcard"], 1, ["국숫집, 철물점, 꽃집이 도장을 받는다. 저녁 일곱 시, 국수 먹고 나온 손님들이 도장판을 들고 온다. 엽서가 스무 장 나간다. 문겸 회장이 도장을 하나 더 판다. \"우리 골목 도장이 생겼네.\"", "The noodle shop, the hardware store, and the florist take stamps. At seven p.m., customers coming out from noodles bring their cards. Twenty postcards go. Mungyeom gets one more stamp carved. \"Our alley has its own stamp now.\""]],
       [["영업시간을 저녁 다섯 시부터 아홉 시로 바꾸고, 낮에는 다음 날 팔 물건을 가게 안에서 만든다", "Switch hours to 5 to 9 p.m. and use daytime to make tomorrow's stock inside the shop"], 1, ["낮엔 쇼윈도 너머로 학생들이 뜨개질하는 게 보인다. 지나가던 할머니 둘이 문을 두드린다. \"그 코 잘못 떴어.\" 둘이 눌러앉아 가르쳐 준다. 저녁엔 그 할머니들이 손님을 데려온다.", "In the daytime, passersby see the students crocheting through the window. Two grandmothers knock. \"You dropped a stitch.\" They sit down and stay to teach. In the evening they bring customers."]],
       [["값을 반으로 내려 빨리 팔아 치우자고 한다", "Suggest halving the prices to sell out fast"], 0, ["반값 종이를 붙여도 골목엔 사람이 없다. 해솔이 말한다. \"컵받침 하나 뜨는 데 한 시간 걸려요.\" 친구 하나가 다음 날부터 안 나온다.", "Even with half-price signs, the alley is empty. Haesol says, \"One coaster takes an hour to make.\" One friend stops coming the next day."]]]],
    [["마지막 날 밤 아홉 시. 컵받침 셋, 엽서 열, 가방 둘이 남았다. 해솔이 장부를 덧셈한다. 재료비 빼고 남은 돈이 봉투 하나. 정애 할머니가 가게 안을 돌아본다. 유리창이 반짝인다. \"처음보다 낫네.\" 문 밖에서 다른 학교 학생 둘이 기웃거린다.", "Nine p.m. on the last night. Three coasters, ten postcards, two bags left. Haesol adds up the ledger: after materials, one envelope of money. Grandma Jeongae looks around the shop. The windows gleam. \"Better than when you started.\" Outside, two students from another school are peering in."],
      [[["정애 할머니께 열쇠를 돌려 드리며, 다음 일주일을 저 학생들에게 맡겨 보자고 부탁한다", "Return the key to Grandma Jeongae and ask if those students could take the next week"], 1, ["할머니가 열쇠를 받아 들고 한참 본다. 그러고는 해솔 손에 다시 쥐여 준다. \"네가 넘겨. 장부 쓰는 법도 가르치고.\" 해솔이 밖으로 나가 두 학생을 부른다. \"저기, 혹시 뭐 만드는 동아리예요?\"", "Grandma takes the key and looks at it a long while. Then presses it back into Haesol's hand. \"You hand it over. And teach them the ledger.\" Haesol goes out and calls to the two students. \"Hey, are you in a club that makes things?\""]],
       [["남은 돈 봉투 일부로 골목 도장판을 다음 해에도 찍을 수 있게 상인회에 맡긴다", "Leave part of the money with the merchants' association so the alley stamp card can run again next year"], 1, ["문겸 회장이 봉투를 받고 상인회 장부에 적는다. '은행동 일주일 가게 도장판, 학생 기부.' 국숫집 주인이 말한다. \"내년에도 와. 국수는 내가 살게.\" 해솔이 처음으로 크게 웃는다.", "Mungyeom takes the envelope and writes in the association ledger: \"Eunhaeng-dong one-week shop stamp card, student donation.\" The noodle shop owner says, \"Come back next year. Noodles are on me.\" Haesol laughs out loud for the first time."]],
       [["끝났으니 남은 물건을 상자에 담고 셔터를 내린다", "It's over: box up what's left and bring down the shutter"], 0, ["셔터가 덜컹 내려간다. 기웃거리던 학생 둘이 돌아선다. 다음 날 아침 셔터엔 새 '임대' 종이가 붙는다.", "The shutter rattles down. The two students who were peering in turn away. Next morning a fresh \"For Rent\" sign goes up on the shutter."]]]]
  ];
  const N = STEPS.length;
  let S = { step: 0, warm: 0, day: -1, ready: false, done: 0, friend: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.shop_key) K.bag.ITEMS.shop_key = { ic: "🏬", n: ["빈 가게 열쇠고리", "A one-week shop keyring"], price: 0, buff: 10, d: ["은행동 옛 양복점 자리 일주일 가게에서 받은 열쇠고리. 나무 옷걸이 조각을 깎아 만들었다. 들고 있으면 10분 동안 XP +10%.", "A keyring from the one-week shop in the old tailor's in Eunhaeng-dong, carved from a wooden hanger. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("day:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("dayshop:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🏬 은행동 골목, 셔터 내린 빈 가게 앞에서 해솔이 \"사업 계획서\" 서류철을 들고 서 있다.", "🏬 In an Eunhaeng-dong alley, Haesol stands outside a shuttered shop holding a binder marked \"Business Plan.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "dayshop"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("shop_key", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("빈 가게 일주일", "The One-Week Shop"));
      if (good) K.life?.add?.("social", 8);
      K.emit("dayShop", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🏬", color: "#fda4af", t: L("빈 가게 일주일", "The One-Week Shop"), m: L(`${S.step + 1}/${N}장, 은행동 골목 옛 양복점 자리`, `Chapter ${S.step + 1}/${N}, The old tailor's spot in an Eunhaeng-dong alley`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "dayshop"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🏬 빈 가게 일주일", "🏬 The One-Week Shop"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("은행동 옛 양복점 쇼윈도에 이번 주 가게 이름이 붙어 있다. 문 옆엔 골목 도장판.", "The window of the old Eunhaeng-dong tailor's shows this week's shop name. By the door, the alley stamp card."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대흥, 은행, 선화에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daeheung, Eunhaeng, or Seonhwa and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orda:" + S.step + a) - mix("orda:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "dayshop-done";
            p.append(el("p", null, res.gift ? L("해솔이 나무 열쇠고리를 내민다. \"할머니 옷걸이 부러진 걸로 깎았어요. 다음 팀 열쇠에도 하나 달아 줬어요.\"", "Haesol holds out a wooden keyring. \"We carved it from one of Grandma's broken hangers. We put one on the next team's key too.\"") : L("정애 할머니가 신문지를 흔든다. \"유리는 신문지야! 다음 팀한테도 말해 줘!\"", "Grandma Jeongae waves a newspaper. \"Newspaper for the glass! Tell the next team too!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.dayShop = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
