/* campus-steppingstone.js: 🦶 유성천 징검다리. 장마에 유성천 징검다리 돌 셋이 쓸려 가 초등학생들이 일 킬로미터를 돌아 학교에 가게 되자, 6학년 지율, 구청 하천 담당 윤호 주무관, 돌을 다루던 석공 만복 할아버지(모두 지어낸 인물)와 함께 돌을 다시 놓는 시내 이야기 다섯 장.
   - 버스로 유성(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 빈 돌 자리, 2장 허가, 3장 어떤 돌, 4장 불어난 물, 5장 첫 등굣길. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 stride_stone(보폭 조약돌, 버프).
   이벤트 steppingStone {step, good, done, warm}
   API: KRPG.steppingStone = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.steppingstone.v1"  끄기 ?steppingstone=0, 시험 ?steppingstoneany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]steppingstone=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.steppingstone.v1", ANY = /[?&]steppingstoneany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["팔월 장마 뒤 유성천. 둔치 산책길에서 학교로 건너가던 징검다리 열두 개 가운데 가운데 셋이 사라졌다. 돌 자리엔 흙탕물만 흐른다. 6학년 지율이 책가방을 멘 채 물가에 서 있다. \"이제 다리까지 돌아가면 이십 분 걸려요. 동생들은 지각해요.\"", "Yuseong Stream after the August monsoon. Of the twelve stepping stones that crossed from the riverside path to the school, the middle three are gone. Only muddy water runs where they stood. Jiyul, a sixth-grader, stands at the edge with a backpack on. \"Now we have to go around by the bridge. Twenty minutes. The little ones will be late.\""],
      [[["지율과 아이들 등굣길을 돌아가는 길로 걸어 보며 시간과 위험한 곳을 적는다", "Walk the detour with Jiyul and note the time and the risky spots"], 1, ["다리까지 돌아가는 길은 이십이 분. 중간에 인도가 끊긴 곳이 하나, 큰 트럭이 다니는 골목이 하나. 지율이 수첩에 빨간 엑스를 친다. \"징검다리는 삼 분이었는데.\" 수첩 한 장이 증거가 된다.", "The detour to the bridge takes twenty-two minutes. One stretch with no sidewalk, one alley with big trucks. Jiyul marks red X's in a notebook. \"The stepping stones took three minutes.\" One notebook page becomes evidence."]],
       [["구청에 빈 돌 자리를 신고하고, 그동안 아이들이 건너지 않도록 임시 안내판을 세운다", "Report the missing stones to the district office, and put up a temporary sign so kids don't try to cross"], 1, ["골판지에 크게 쓴다. '돌 세 개 없음. 건너지 마세요. 다리로.' 이튿날 아침, 저학년 하나가 안내판 앞에서 멈추고 돌아간다. 오후에 구청 하천 담당 윤호 주무관이 둔치로 나온다.", "In big letters on cardboard: \"Three stones missing. Don't cross. Use the bridge.\" Next morning, a younger kid stops at the sign and turns back. That afternoon, Yunho from the district stream department comes down to the bank."]],
       [["돌 사이를 뛰어 건너면 된다고 한다", "Say the kids can just jump the gap"], 0, ["지율이 물을 본다. 무릎까지 오는 흙탕물. \"제 동생은 일 학년이에요.\" 그날 오후, 아이 하나가 운동화를 적시고 운다.", "Jiyul looks at the water, knee-deep and muddy. \"My little sibling is in first grade.\" That afternoon a kid soaks their sneakers and cries."]]]],
    [["윤호 주무관이 난처한 얼굴을 한다. \"하천에 돌을 놓으려면 허가가 필요해요. 물 흐름이 바뀌면 둑이 다칠 수도 있고요. 예산은 내년이고.\" 지율이 입을 다문다. 개학은 다음 주다.", "Yunho looks uneasy. \"You need a permit to place stones in the stream. Change the flow and the embankment could be damaged. And the budget is next year's.\" Jiyul goes quiet. School starts next week."],
      [[["지율 수첩과 학부모 서명을 모아 정식 민원을 넣고, 주민이 돌 값을 보태겠다고 한다", "File a formal request with Jiyul's notebook and parents' signatures, offering that residents will chip in for the stones"], 1, ["서명 이백십 명. 윤호 주무관이 수첩을 보다 '인도 끊김' 엑스에서 멈춘다. \"이건 안전 문제네요. 긴급 보수로 올려 볼게요. 돌 값은 안 받아도 돼요.\" 지율이 서명지를 꼭 쥔다.", "Two hundred and ten signatures. Yunho reads the notebook and stops at the \"no sidewalk\" X. \"This is a safety issue. I'll file it as emergency repair. No need for residents to pay.\" Jiyul clutches the signature sheets."]],
       [["둔치 주민들 사진을 모아 지난 장마 때 물이 어디까지 찼는지 보여 준다", "Gather residents' photos showing how high the water rose in past monsoons"], 1, ["사진 서른 장. 돌 자리마다 물 높이가 다르다. 윤호 주무관이 사진을 나란히 놓는다. \"가운데가 제일 세네요. 그래서 거기 셋만 갔구나.\" 주무관이 허가서 빈칸에 '돌 크기: 더 크게'라고 적는다.", "Thirty photos. The water level differs at each stone's spot. Yunho lays them side by side. \"The middle runs strongest. That's why only those three went.\" On the permit form, Yunho writes: \"Stone size: larger.\""]],
       [["밤에 몰래 돌을 굴려다 놓자고 한다", "Suggest secretly rolling stones in at night"], 0, ["윤호 주무관 얼굴이 굳는다. \"그러다 둑이 패면 다리 전체를 다시 해야 해요.\" 서류철이 덮인다.", "Yunho's face hardens. \"If the bank erodes, the whole crossing has to be redone.\" The file closes."]]]],
    [["허가가 났다. 그런데 어떤 돌을 놓을까. 둔치 옆 골목에서 돌을 다루던 석공 만복 할아버지(여든)가 지팡이로 물가를 짚는다. \"예쁜 돌 갖다 놓으면 또 떠내려가. 넓적하고, 무겁고, 물 거슬러 비스듬히.\"", "The permit comes through. But what stones? Manbok, eighty, a stonemason from the alley beside the bank, taps the waterline with a cane. \"Bring pretty stones and they'll wash away again. Flat, heavy, angled into the current.\""],
      [[["돌 사이 간격을 1학년 보폭에 맞추려고 아이들 걸음을 재 본다", "Measure the kids' steps so the gaps match a first-grader's stride"], 1, ["둔치 모래에 아이들이 한 줄로 걷는다. 1학년 보폭 사십오 센티미터, 6학년 육십. 만복 할아버지가 웃는다. \"작은 걸음에 맞춰야지. 큰 애들은 알아서 건너.\" 돌 간격이 사십 센티로 정해진다.", "The kids walk in a line across the sand. First-grader stride: forty-five centimeters. Sixth-grader: sixty. Manbok laughs. \"Go by the small steps. The big ones will manage.\" The gap is set at forty centimeters."]],
       ["friend", 1, ["친구가 학교 토목 동아리를 데려와 물살 세기를 잰다. 대학생들이 막대와 공으로 유속을 재고 돌 놓을 각도를 그린다. 만복 할아버지가 그림을 보더니 끄덕인다. \"내가 눈으로 하던 걸 숫자로 하네.\"", "Your friend brings the campus civil engineering club to measure the current. The students clock the flow with a stick and a ball and sketch the stone angles. Manbok looks over the drawing and nods. \"Doing with numbers what I did by eye.\""]],
       [["색이 예쁜 조경석으로 하자고 한다", "Suggest using pretty landscaping stones"], 0, ["만복 할아버지가 혀를 찬다. \"그건 정원 돌이야. 물에선 첫 비에 간다.\" 지율이 고른 사진을 슬쩍 넘긴다.", "Manbok clicks their tongue. \"That's garden stone. In water it's gone with the first rain.\" Jiyul quietly swipes past the photos they'd picked."]]]],
    [["설치 날 새벽, 밤사이 비가 와서 유성천이 한 뼘 불었다. 굴착기가 둑에 서 있고, 기사님이 시계를 본다. \"오늘 못 하면 다음 주예요. 개학은 모레고.\" 지율이 물을 본다.", "Installation day, dawn. Rain overnight raised Yuseong Stream by a hand's width. An excavator waits on the bank, the operator checking the time. \"If not today, it's next week. School starts the day after tomorrow.\" Jiyul watches the water."],
      [[["오후 수위가 내려갈 때까지 기다렸다가, 물이 무릎 아래일 때만 작업하자고 한다", "Wait until the water drops in the afternoon, and only work when it's below the knee"], 1, ["오후 두 시, 물이 발목까지 내려간다. 만복 할아버지가 손짓하고, 돌 셋이 차례로 내려앉는다. 윤호 주무관이 수평계를 댄다. 해 지기 전에 끝난다. 기사님이 웃는다. \"기다린 게 낫네.\"", "At two in the afternoon, the water drops to ankle height. Manbok signals, and three stones settle into place one by one. Yunho checks them with a level. Finished before sunset. The operator laughs. \"Waiting was the better call.\""]],
       [["작업하는 사람 모두 구명조끼와 안전줄을 매고, 아이들은 둑 위에서만 보게 한다", "Have every worker wear a life vest and safety line, and keep the kids watching from the top of the bank"], 1, ["윤호 주무관이 구청 창고에서 구명조끼 여섯 벌을 가져온다. 둑 위엔 지율과 아이들이 줄지어 앉는다. 돌 하나가 내려앉을 때마다 박수. 지율이 말한다. \"우리 돌이다.\"", "Yunho brings six life vests from the district storehouse. Jiyul and the kids sit in a row on top of the bank. Every stone that settles gets applause. Jiyul says, \"Those are our stones.\""]],
       [["시간 없으니 그냥 강행하자고 한다", "Say there's no time, so just push ahead"], 0, ["두 번째 돌이 물살에 밀려 비뚤게 앉는다. 만복 할아버지가 고개를 젓는다. \"저건 또 간다.\" 작업은 다음 주로 밀린다.", "The second stone gets pushed by the current and settles crooked. Manbok shakes their head. \"That one will go again.\" The work slips to next week."]]]],
    [["개학 날 아침 여덟 시. 새 돌 세 개가 옛 돌 아홉 개 사이에 자리 잡았다. 지율이 1학년 동생 손을 잡고 첫 돌 앞에 선다. 만복 할아버지와 윤호 주무관이 둑 위에서 본다. \"하나, 둘.\"", "First day of school, 8 a.m. Three new stones sit among the nine old ones. Jiyul stands at the first stone holding their first-grade sibling's hand. Manbok and Yunho watch from the bank. \"One, two.\""],
      [[["해마다 장마 전 '징검다리 점검 날'을 정해 아이들과 돌을 살피자고 한다", "Propose an annual pre-monsoon \"stepping stone check day\" to inspect the stones with the kids"], 1, ["윤호 주무관이 업무 달력 유월에 적는다. '유성천 징검다리 점검, 지율이네 학교와.' 만복 할아버지가 덧붙인다. \"내가 살아 있으면 지팡이 들고 나올게.\" 아이들이 돌을 하나씩 밟으며 숫자를 센다. 열둘.", "Yunho writes in the work calendar under June: \"Yuseong Stream stepping stone check, with Jiyul's school.\" Manbok adds, \"If I'm still kicking, I'll come with my cane.\" The kids step stone by stone, counting. Twelve."]],
       [["새 돌 셋 옆면에 작게 '40'을 새겨 아이 보폭을 남기자고 한다", "Suggest carving a small \"40\" on the side of each new stone to mark the kids' stride"], 1, ["만복 할아버지가 정과 망치를 든다. 돌 옆면에 작은 '40'. \"사십 센티, 1학년 걸음.\" 지율 동생이 숫자를 손가락으로 만지고 깡충 건넌다. 삼 분 만에 학교 앞이다.", "Manbok picks up chisel and hammer. A small \"40\" on the side of each stone. \"Forty centimeters, a first-grader's step.\" Jiyul's sibling touches the number and hops across. Three minutes to the school gate."]],
       [["사진만 찍고 돌아간다", "Just take a photo and leave"], 0, ["사진 속 징검다리는 반듯하다. 그 돌을 누가 어떻게 놓았는지는 사진에 없다. 내년 장마는 또 내년에 온다.", "The stepping stones in the photo look neat. Who laid them and how isn't in the picture. Next year's monsoon will come next year."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.stride_stone) K.bag.ITEMS.stride_stone = { ic: "🦶", n: ["보폭 조약돌", "A stride pebble"], price: 0, buff: 10, d: ["유성천 징검다리를 다시 놓던 날 만복 할아버지가 \"40\"을 새겨 준 작은 조약돌. 들고 있으면 10분 동안 XP +10%.", "A small pebble Manbok carved with \"40\" on the day the Yuseong Stream stepping stones were relaid. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("ste:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("steppingstone:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🦶 유성천 징검다리 가운데 돌 셋이 장마에 쓸려 갔다.", "🦶 The middle three stepping stones on Yuseong Stream washed away in the monsoon."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "steppingstone"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("stride_stone", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("유성천 징검다리", "The Yuseong Stream stepping stones"));
      if (good) K.life?.add?.("social", 8);
      K.emit("steppingStone", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🦶", color: "#d9f99d", t: L("유성천 징검다리", "The Yuseong Stream stepping stones"), m: L(`${S.step + 1}/${N}장, 유성천 둔치`, `Chapter ${S.step + 1}/${N}, Yuseong Stream bank`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "steppingstone"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🦶 유성천 징검다리", "🦶 The Yuseong Stream stepping stones"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("유성천 징검다리 새 돌 옆면에 작은 \"40\"이 새겨져 있다. 아이들이 깡충깡충 건넌다.", "A small \"40\" is carved on the side of the new Yuseong Stream stepping stones. Kids hop across."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yuseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orst:" + S.step + a) - mix("orst:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "steppingstone-done";
            p.append(el("p", null, res.gift ? L("만복 할아버지가 조약돌 하나에 \"40\"을 새겨 건넨다. \"자네 걸음은 더 크겠지만, 기념이야.\"", "Manbok carves \"40\" on a pebble and hands it over. \"Your stride is bigger, but it's a keepsake.\"") : L("지율이 둑 위에서 손을 흔든다. \"장마 전에 점검하러 와요!\"", "Jiyul waves from the bank. \"Come help check before the monsoon!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.steppingStone = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
