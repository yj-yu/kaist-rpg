/* campus-lakeduck.js: 🦆 호수에 남겨진 흰 오리. 도안 호수공원에 누군가 버리고 간 흰 집오리 두 마리가 날지도 못하고 청둥오리 무리에도 못 끼자, 공원 미화원 경수와 아홉 살 라희(모두 지어낸 인물)와 함께 겨울이 오기 전 새 집을 찾아 주는 시내 이야기 다섯 장.
   - 버스로 도안, 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 흰 오리 둘, 2장 다가오는 겨울, 3장 붙잡기, 4장 갈 곳, 5장 이삿날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 duck_feather(흰 깃털, 버프).
   이벤트 lakeDuck {step, good, done, warm}
   API: KRPG.lakeDuck = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.lakeduck.v1"  끄기 ?lakeduck=0, 시험 ?lakeduckany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lakeduck=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.lakeduck.v1", ANY = /[?&]lakeduckany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["초겨울 아침, 도안 호수공원. 갈색 청둥오리 무리 끝에 새하얀 오리 둘이 떨어져 떠 있다. 날개를 퍼덕여 봐도 몸이 뜨지 않는다. 아홉 살 라희가 식빵을 뜯어 던진다. 빗자루를 든 공원 미화원 경수가 한숨을 쉰다. \"저건 집오리야. 누가 봄에 새끼로 사서 키우다 커지니까 여기다 버린 거지.\"", "An early-winter morning at Doan Lake Park. At the edge of a flock of brown mallards float two snow-white ducks, apart from the rest. They flap but can't lift off. Nine-year-old Rahui tears off bits of bread and tosses them. Gyeongsu, a park cleaner holding a broom, sighs. \"Those are farm ducks. Someone bought them as ducklings in spring, and when they got big, dumped them here.\""],
      [[["경수에게 저 오리들이 언제부터 여기 있었는지 여쭌다", "Ask Gyeongsu how long the ducks have been here"], 1, ["\"여름부터. 청둥오리들이 쪼아서 무리에 못 끼고, 날지도 못하니 늘 저 구석이야.\" 경수가 빗자루를 세운다. \"매일 아침 저 둘부터 세. 둘 다 있으면 안심하고.\"", "\"Since summer. The mallards peck at them, so they can't join the flock, and they can't fly, so they're always in that corner.\" Gyeongsu leans on the broom. \"Every morning I count those two first. If both are there, I can relax.\""]],
       [["라희에게 빵은 오리 배에 안 좋다고 알려 주고 같이 오리를 지켜본다", "Gently tell Rahui that bread is bad for ducks, and watch them together instead"], 1, ["라희가 빵 봉지를 접는다. \"몰랐어요. 좋아하는 줄 알고.\" 둘이 난간에 턱을 괴고 본다. 흰 오리 하나가 다른 하나 곁에 바짝 붙는다. 라희가 속삭인다. \"쟤네 서로밖에 없나 봐요.\"", "Rahui folds the bread bag. \"I didn't know. I thought they liked it.\" The two of you rest your chins on the railing. One white duck sidles close to the other. Rahui whispers, \"I guess they only have each other.\""]],
       [["오리는 원래 물에서 사니 괜찮을 거라고 한다", "Say ducks live on water anyway, so they'll be fine"], 0, ["경수가 고개를 젓는다. \"집오리는 달라. 겨울에 호수 얼면 못 버텨.\" 빗자루 소리가 다시 이어진다.", "Gyeongsu shakes their head. \"Farm ducks are different. Once the lake freezes, they won't make it.\" The sweeping resumes."]]]],
    [["일기 예보: '다음 주 영하 십 도.' 호숫가 가장자리에 살얼음이 낀다. 흰 오리 둘이 얼음 위에서 미끄러진다. 라희가 경수 소매를 잡아당긴다. \"어떡해요?\"", "The forecast: 'Minus ten next week.' Thin ice creeps along the lake edges. The two white ducks slip and slide on it. Rahui tugs Gyeongsu's sleeve. \"What do we do?\""],
      [[["야생동물 구조센터와 동물보호단체에 차례로 전화해 무엇을 해야 하는지 묻는다", "Call the wildlife rescue center, then an animal welfare group, and ask what should be done"], 1, ["구조센터: \"집오리는 야생동물이 아니라 저희가 데려갈 수 없어요. 잡아서 입양처를 찾는 게 맞아요.\" 동물보호단체: \"잡는 법은 알려 드릴게요. 수건, 상자, 그리고 인내심.\" 라희가 공책에 적는다. '인내심.'", "The rescue center: \"Farm ducks aren't wildlife, so we can't take them. You'll need to catch them and find a home.\" The welfare group: \"We'll tell you how to catch them. A towel, a box, and patience.\" Rahui writes it down: 'Patience.'"]],
       ["friend", 1, ["친구가 학교 동물 동아리를 데려온다. 대학생들이 바람 막는 상자 두 개에 짚을 깔아 온다. \"잡으면 일단 여기서 지내요. 학교 동물병원 선생님이 한번 봐 주신대요.\" 라희가 상자에 '흰1, 흰2'라고 쓴다.", "Your friend brings the campus animal club. The students bring two windproof crates lined with straw. \"Once you catch them, they can stay here for now. A vet from the campus clinic will check them over.\" Rahui labels the crates 'White 1' and 'White 2.'"]],
       [["얼면 알아서 피할 데를 찾을 거라고 한다", "Say they'll find shelter on their own when it freezes"], 0, ["사흘 뒤 아침, 경수가 둘을 센다. 하나뿐이다. 다음 날 갈대숲에서 하나가 발견된다. 다행히 살아 있지만 발이 얼었다.", "Three days later, Gyeongsu counts. Only one. The next day, the other turns up in the reeds. Alive, thankfully, but with frostbitten feet."]]]],
    [["토요일 아침, 수건과 상자를 들고 호숫가에 섰다. 그런데 흰 오리들이 사람만 다가가면 물 한가운데로 헤엄쳐 간다. 경수가 이마를 짚는다. \"사람한테 한 번 버림받았으니 그럴 만도 하지.\"", "Saturday morning, towel and crates in hand at the lakeshore. But whenever anyone approaches, the white ducks paddle to the middle of the lake. Gyeongsu rubs their forehead. \"They've been abandoned by people once. Can't blame them.\""],
      [[["경수가 매일 같은 시각, 같은 자리에서 오리 사료 한 줌을 주며 부르게 한다", "Have Gyeongsu go to the same spot at the same time each day with a handful of duck feed and call to them"], 1, ["첫날은 멀리서 본다. 사흘째엔 열 걸음 앞까지 온다. 엿새째, 경수 발치에서 사료를 쪼아 먹는다. 경수가 천천히 수건을 펼친다. 퍼덕임 한 번, 그리고 조용. \"흰1, 잡았다.\" 라희가 숨죽여 박수 친다.", "The first day, they watch from afar. By day three, they come within ten paces. On day six, they peck at the feed right by Gyeongsu's feet. Gyeongsu slowly spreads the towel. One flap, then stillness. \"White 1, got you.\" Rahui claps without a sound."]],
       [["라희네 반 아이들이 호숫가에 넓게 둘러서 아주 천천히 물가 구석으로 몰게 한다", "Have Rahui's classmates spread out along the shore and very slowly guide the ducks into a corner of the bank"], 1, ["아이 열둘이 손을 펼치고 한 걸음씩. 누구도 뛰지 않는다. 흰 오리 둘이 얕은 물가로 밀려온다. 경수가 수건 두 장을 동시에 덮는다. 아이들이 한꺼번에 \"와아!\" 소리친다. 오리가 꽥꽥 따라 운다.", "Twelve kids, arms out, one step at a time. No one runs. The two white ducks drift toward the shallows. Gyeongsu drops two towels at once. The kids all shout \"Yay!\" The ducks quack back."]],
       [["뜰채를 들고 빨리 쫓아가 잡자고 한다", "Suggest grabbing a net and chasing them down fast"], 0, ["오리들이 놀라 물 한가운데로 달아난다. 그날 이후 경수가 다가가기만 해도 멀어진다. 처음부터 다시다.", "The ducks bolt for the middle of the lake. After that, they swim away as soon as Gyeongsu comes near. Back to square one."]]]],
    [["흰 오리 둘이 상자 속에서 몸을 녹인다. 그런데 갈 데가 없다. 경수네 아파트도, 라희네 아파트도 오리를 키울 수 없다. 라희가 묻는다. \"다시 호수로 가면 안 돼요?\"", "The two white ducks warm up in their crates. But there's nowhere for them to go. Neither Gyeongsu's apartment nor Rahui's allows ducks. Rahui asks, \"Can't they just go back to the lake?\""],
      [[["관저 쪽 주말농장 가운데 작은 연못과 울타리가 있는 곳을 수소문한다", "Ask around for a weekend farm near Gwanjeo with a small pond and a fence"], 1, ["세 번째 농장에서 주인이 오리 상자를 들여다본다. \"연못에 미꾸라지밖에 없어서 심심했는데. 겨울엔 창고에 짚 깔아 주면 돼요.\" 라희가 농장 주인 손을 꼭 잡는다.", "At the third farm, the owner peers into the crates. \"Nothing in my pond but loaches. Could use the company. In winter, I'll put straw in the shed.\" Rahui grabs the farm owner's hand."]],
       [["공원 게시판에 입양 공고와 '반려동물을 버리지 마세요' 안내를 함께 붙인다", "Post an adoption notice on the park board, along with a 'Please don't abandon pets' sign"], 1, ["공고 사흘째, 전화가 온다. 관저동에서 텃밭을 하는 노부부다. \"손주들이 오리 보고 싶대서요.\" 경수가 집 마당 사진을 받아 보고 고개를 끄덕인다. 게시판 안내문 옆에 누군가 메모를 붙였다. '봄에 병아리 사지 맙시다.'", "Three days after the notice goes up, a call comes in: an older couple with a vegetable garden in Gwanjeo. \"Our grandkids want to see ducks.\" Gyeongsu looks at photos of the yard and nods. Someone has stuck a note beside the sign: 'Let\'s not buy ducklings in spring.'"]],
       [["공원에 오리집을 지어 계속 두자고 한다", "Suggest building a duck house in the park and keeping them there"], 0, ["공원 관리소가 난색을 표한다. \"그러면 다들 여기다 버려도 된다고 생각해요.\" 오리 상자가 경수네 현관에 한 주 더 머문다.", "The park office balks. \"Then everyone will think it's fine to dump animals here.\" The crates spend another week in Gyeongsu's front hall."]]]],
    [["이삿날. 라희가 상자를 무릎에 안고 경수 차 뒷자리에 앉았다. 새 연못에 도착한다. 상자 문을 연다. 흰 오리 둘이 한참 머뭇거리다 뒤뚱뒤뚱 물로 걸어 들어간다.", "Moving day. Rahui sits in the back seat of Gyeongsu's car with a crate on their lap. They arrive at the new pond and open the crates. The two white ducks hesitate a long while, then waddle into the water."],
      [[["라희에게 오리 둘의 새 이름을 지어 달라고 한다", "Ask Rahui to give the two ducks new names"], 1, ["라희가 오래 고민한다. \"흰1은 '처음', 흰2는 '다음'이요. 처음 버려졌고, 다음엔 안 버려질 거니까요.\" 농장 주인이 웃으며 연못가 팻말에 두 이름을 쓴다. 오리 둘이 나란히 물살을 가른다.", "Rahui thinks for a long time. \"White 1 is 'First' and White 2 is 'Next.' First time they were abandoned, and next time they won't be.\" The farm owner smiles and writes both names on a sign by the pond. The two ducks cut across the water side by side."]],
       [["경수에게 내일 아침 호숫가에서 셀 오리가 없겠다고 말을 건넨다", "Tell Gyeongsu that tomorrow morning there won't be any white ducks to count"], 1, ["경수가 한참 연못을 본다. \"그러게. 허전하겠네.\" 그러다 웃는다. \"주말마다 여기 와서 세면 되지.\" 라희가 손가락을 건다. \"저도요.\"", "Gyeongsu watches the pond a long while. \"True. It'll feel empty.\" Then they smile. \"I'll just come count them here on weekends.\" Rahui hooks a pinky. \"Me too.\""]],
       [["오리들이 물에 들어가는 것만 보고 바로 돌아가자고 한다", "Suggest heading back as soon as the ducks are in the water"], 0, ["차 문을 닫는데 라희가 창밖을 오래 본다. 오리들이 뭍으로 올라와 차 쪽을 바라보고 있다.", "As the car door shuts, Rahui keeps looking out the window. The ducks have climbed back onto the bank and are watching the car."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.duck_feather) K.bag.ITEMS.duck_feather = { ic: "🦆", n: ["흰 오리 깃털", "A white duck feather"], price: 0, buff: 10, d: ["도안 호수공원에서 관저 농장으로 이사한 흰 오리가 떨군 깃털. 들고 있으면 10분 동안 XP +10%.", "A feather shed by one of the white ducks that moved from Doan Lake Park to a Gwanjeo farm. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("lak:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("lakeduck:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🦆 도안 호수공원, 청둥오리 무리 끝에 새하얀 오리 둘이 떨어져 떠 있다.", "🦆 At Doan Lake Park, two snow-white ducks float apart at the edge of a mallard flock."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "lakeduck"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("duck_feather", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("호수에 남겨진 흰 오리", "The white ducks left at the lake"));
      if (good) K.life?.add?.("social", 8);
      K.emit("lakeDuck", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🦆", color: "#e0f2fe", t: L("호수에 남겨진 흰 오리", "The white ducks left at the lake"), m: L(`${S.step + 1}/${N}장, 도안 호수공원, 관저 농장 연못`, `Chapter ${S.step + 1}/${N}, Doan Lake Park, a farm pond in Gwanjeo`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lakeduck"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🦆 호수에 남겨진 흰 오리", "🦆 The white ducks left at the lake"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("도안 호수공원 게시판에 \"반려동물을 버리지 마세요\" 안내와 \"봄에 병아리 사지 맙시다\" 메모가 나란히 붙어 있다.", "On the Doan Lake Park board, a \"Please don't abandon pets\" sign hangs beside a note: \"Let's not buy ducklings in spring.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도안, 관저에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doan or Gwanjeo and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orla:" + S.step + a) - mix("orla:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "lakeduck-done";
            p.append(el("p", null, res.gift ? L("라희가 주머니에서 흰 깃털 하나를 꺼낸다. \"처음이가 떨군 거예요. 다음이 것도 있는데 그건 제가 가질래요.\"", "Rahui pulls a white feather from a pocket. \"First dropped this one. I have one from Next too, but I'm keeping that.\"") : L("경수가 빗자루를 흔든다. \"주말에 농장 가서 같이 세자!\"", "Gyeongsu waves the broom. \"Come count them at the farm this weekend!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.lakeDuck = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
