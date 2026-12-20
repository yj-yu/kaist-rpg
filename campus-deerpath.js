/* campus-deerpath.js: 🦌 고라니가 건너는 길. 신성동 연구단지 숲과 갑천 사이 찻길에서 고라니가 자꾸 치이자, 야근하던 연구원 단비와 열두 살 하온(모두 지어낸 인물)과 함께 지도를 그리고 굴다리로 길을 내는 시내 이야기 다섯 장.
   - 버스로 도룡, 신성(doryong-sinseong)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 비상등, 2장 로드킬 지도, 3장 철망 틈, 4장 행정실 설득, 5장 봄밤 영상. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 deer_map(고라니 길 지도, 버프).
   이벤트 deerPath {step, good, done, warm}
   API: KRPG.deerPath = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.deerpath.v1"  끄기 ?deerpath=0, 시험 ?deerpathany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]deerpath=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.deerpath.v1", ANY = /[?&]deerpathany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["밤 열한 시, 신성동 연구단지 숲길 옆 찻길. 차 한 대가 비상등을 켜고 서 있다. 야근을 마친 연구원 단비가 길가에 쪼그려 앉았다. 앞에 고라니 한 마리가 누워 있다. \"이번 달만 세 번째예요. 숲에서 갑천으로 물 마시러 가는 길인가 봐요.\"", "Eleven p.m., the road beside the woods of the Sinseong research complex. A car stands with its hazards on. Danbi, a researcher heading home late, crouches at the roadside. A water deer lies in front of them. \"Third one this month. I think they cross here from the woods to drink at the Gapcheon.\""],
      [[["단비와 함께 구청 당직실에 연락해 사체 처리를 부탁하고, 뒤차를 위해 삼각대를 세운다", "Call the district office night desk with Danbi to report it, and set up a warning triangle for cars behind"], 1, ["당직실 직원이 위치를 받아 적는다. \"이 길 요즘 자주 들어와요.\" 삼각대 불빛이 깜박인다. 단비가 휴대폰에 시각과 자리를 적는다. \"적어 두면 뭔가 보이지 않을까 해서요.\"", "The night clerk writes down the location. \"We've been getting a lot of calls about this road lately.\" The triangle blinks. Danbi notes the time and spot on their phone. \"Maybe if I write it down, a pattern will show.\""]],
       [["어디서 자주 치이는지 단비에게 묻는다", "Ask Danbi where it happens most"], 1, ["단비가 길을 가리킨다. \"연구소 담장 철망이 끊긴 데서 숲이 끝나요. 거기서 길로 뛰어드는 거죠.\" 손전등을 비추자 철망 아래 땅이 반들반들하다. 매일 밤 누가 지나다닌 자국이다.", "Danbi points down the road. \"The woods end where the research-institute fence has a gap. That's where they jump out.\" In the flashlight beam, the ground under the fence is worn smooth. Something passes here every night."]],
       [["도시에서 고라니는 어쩔 수 없다고 한다", "Say there's nothing to be done about deer in a city"], 0, ["단비가 대답 없이 차로 돌아간다. 비상등이 꺼지고, 찻길은 다시 어둡다.", "Danbi walks back to the car without answering. The hazards go off, and the road goes dark again."]]]],
    [["토요일, 신성동 놀이터. 단비 옆에 열두 살 하온이 지도를 펼쳤다. \"학교 숙제로 동네 동물 지도 그리는데요, 단비 박사님가 고라니 얘기를 해 줬어요.\" 지도엔 아직 빨간 점이 셋뿐이다.", "Saturday, a playground in Sinseong. Next to Danbi, twelve-year-old Haon spreads out a map. \"I'm drawing a neighborhood animal map for school, and Dr. Danbi told me about the deer.\" So far, there are only three red dots."],
      [[["동네 택시 기사님들과 연구소 경비실에 고라니를 본 자리를 알려 달라고 부탁한다", "Ask neighborhood taxi drivers and the institute security desks to report where they've seen deer"], 1, ["택시 단체방에서 사진과 자리가 쏟아진다. 경비실에선 밤 근무 일지를 복사해 준다. 하온 지도에 점이 스물을 넘는다. 거의 다 한 구간에 몰려 있다. 하온이 외친다. \"여기예요! 다 여기!\"", "Photos and locations pour in from the taxi group chat. The security desks copy their night logs. Haon's map passes twenty dots, almost all clustered on one stretch. Haon shouts, \"Here! They're all here!\""]],
       ["friend", 1, ["친구가 학교 생물 동아리를 데려온다. 대학생들이 철망 틈 옆 나무에 무인 카메라 두 대를 단다. 일주일 뒤 영상을 돌려 본다. 밤 두 시, 고라니 셋이 줄지어 철망 틈을 빠져나온다. 하온이 숨을 멈춘다.", "Your friend brings the campus biology club. The students strap two trail cameras to trees by the fence gap. A week later, they review the footage. Two a.m.: three water deer slip through the gap in single file. Haon holds their breath."]],
       [["사체 사진을 인터넷에 올려 사람들을 화나게 하자고 한다", "Suggest posting photos of the dead deer online to get people angry"], 0, ["사진이 퍼지자 댓글은 운전자 욕으로 가득 찬다. 하온이 화면을 끈다. \"이건 지도가 아니잖아요.\"", "The photos spread, and the comments fill up with abuse at drivers. Haon turns the screen off. \"That's not a map.\""]]]],
    [["지도와 영상이 말해 준다. 고라니는 연구소 담장 철망이 끊긴 틈으로 나와 찻길을 건넌다. 그런데 백 걸음 옆엔 갑천으로 이어지는 오래된 수로 굴다리가 있다. 풀이 무성해 입구가 막혔다.", "The map and footage tell the story. The deer come out through the gap in the fence and cross the road. But a hundred paces away is an old drainage underpass leading to the Gapcheon. Its entrance is choked with weeds."],
      [[["철망 틈을 막고, 대신 철망을 굴다리 입구 쪽으로 이어 고라니를 그리로 이끌자고 한다", "Suggest closing the gap, and extending the fence to steer the deer toward the underpass instead"], 1, ["단비가 영상을 다시 본다. \"철망이 깔때기처럼 굴다리로 모아 주면 되겠네요.\" 하온이 지도에 화살표를 그린다. 숲에서 굴다리로, 굴다리에서 갑천으로. 찻길은 건너지 않는다.", "Danbi rewinds the footage. \"If the fence funnels them toward the underpass, that could work.\" Haon draws arrows on the map. Woods to underpass, underpass to the Gapcheon. No road crossing."]],
       [["굴다리 입구 풀을 베고 쓰레기를 치우는 날을 잡는다", "Set a day to cut the weeds and clear trash from the underpass entrance"], 1, ["토요일 아침, 하온네 반 아이들과 단비 연구실 사람들이 낫과 마대를 든다. 굴다리 안에서 타이어 둘, 우산 다섯이 나온다. 입구가 뻥 뚫린다. 반대편 갑천 물빛이 보인다.", "Saturday morning, Haon's classmates and people from Danbi's lab grab sickles and sacks. Out of the underpass come two tires and five umbrellas. The entrance opens wide. You can see the Gapcheon glinting on the other side."]],
       [["숲 둘레에 높은 울타리를 쳐서 아예 못 나오게 하자고 한다", "Suggest putting a tall fence all around the woods so they can't get out at all"], 0, ["단비가 고개를 젓는다. \"그러면 물을 못 마셔요. 숲에 갇혀서 다른 데로 뚫고 나올 거예요.\"", "Danbi shakes their head. \"Then they can't get to water. They'd be trapped and break out somewhere else.\""]]]],
    [["연구소 행정실. 시설 담당자가 지도를 보며 미안한 얼굴을 한다. \"철망 연장은 올해 예산에 없어요. 내년에 올려 볼게요.\" 단비가 한숨을 쉰다. 내년 봄이면 새끼들이 나온다.", "The institute's admin office. The facilities manager looks at the map apologetically. \"Extending the fence isn't in this year's budget. I'll put it in next year's.\" Danbi sighs. Next spring, the fawns will be born."],
      [[["하온의 지도, 택시 기사 기록, 카메라 영상을 한 장 보고서로 묶어 연구소장 회의에 올리게 한다", "Bundle Haon's map, the taxi logs, and the camera footage into a one-page report for the institute directors' meeting"], 1, ["보고서 맨 위에 하온 글씨: '숲에서 갑천까지 고라니 길.' 회의에서 연구소장이 영상을 두 번 돌려 본다. \"이건 우리가 담장으로 만든 문제네요. 예비비로 합시다.\"", "At the top of the report, in Haon's handwriting: 'The Deer Path, Woods to Gapcheon.' At the meeting, the director plays the footage twice. \"This is a problem our fence created. Use the contingency fund.\""]],
       [["이웃 연구소 셋에 같이 비용을 나누자고 편지를 쓴다", "Write to three neighboring institutes asking them to split the cost"], 1, ["답장 셋. '우리 담장 옆도 같은 길이네요.' 네 연구소가 철망 값을 나눈다. 시설 담당자가 놀란다. \"연구소끼리 담장 일로 같이 돈 낸 건 처음이에요.\"", "Three replies: 'The same path runs by our fence too.' The four institutes split the cost of the fencing. The facilities manager is amazed. \"First time institutes have ever chipped in together on a fence.\""]],
       [["내년까지 기다리자고 한다", "Say you'll just wait until next year"], 0, ["그 겨울, 하온 지도에 빨간 점이 넷 더 찍힌다.", "That winter, four more red dots appear on Haon's map."]]]],
    [["봄밤. 철망이 굴다리까지 이어졌다. 단비 연구실에서 하온, 생물 동아리 대학생들, 택시 기사 한 분이 노트북 앞에 모였다. 무인 카메라 영상을 튼다. 새벽 세 시, 풀숲이 흔들린다.", "A spring night. The fence now runs to the underpass. In Danbi's lab, Haon, the biology club students, and one of the taxi drivers gather around a laptop. They play the trail camera footage. Three a.m. The grass rustles."],
      [[["불을 끄고 다 같이 숨죽여 영상을 본다", "Turn off the lights and everyone watches in silence"], 1, ["어미 고라니가 철망을 따라 걷는다. 그 뒤로 작은 새끼 둘. 셋이 굴다리로 들어간다. 몇 초 뒤, 갑천 쪽 카메라에 셋이 나타나 물을 마신다. 하온이 단비 소매를 꽉 쥔다. 아무도 말하지 않는다.", "A mother deer walks along the fence. Two small fawns follow close behind. The three enter the underpass. Seconds later, the Gapcheon-side camera shows them drinking. Haon grips Danbi's sleeve. Nobody speaks."]],
       [["하온 지도에 '한 달 동안 빨간 점 0'이라고 쓰자고 한다", "Suggest writing 'Zero red dots this month' on Haon's map"], 1, ["하온이 지도 맨 아래에 크게 쓴다. '3월, 0.' 택시 기사님이 사진을 찍어 단체방에 올린다. 답장이 줄줄이 달린다. '요즘 그 길 고라니 안 보이더니, 굴다리로 다니는구나.'", "Haon writes at the bottom of the map, big: 'March: 0.' The taxi driver snaps a photo and posts it to the group chat. Replies stream in: 'Haven't seen deer on that road lately. So they use the underpass now.'"]],
       [["영상 잘 찍혔다고 하고 먼저 일어난다", "Say the footage came out nicely and get up to leave"], 0, ["문을 닫을 때 안에서 작은 탄성이 터진다. 무엇을 봤는지는 하온 숙제 발표 날 듣는다.", "As you close the door, a soft gasp goes up inside. You hear what they saw on the day Haon presents their homework."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.deer_map) K.bag.ITEMS.deer_map = { ic: "🦌", n: ["고라니 길 지도", "A deer path map"], price: 0, buff: 10, d: ["신성동 하온이 그린 고라니 길 지도 사본. 들고 있으면 10분 동안 XP +10%.", "A copy of Haon's deer path map of Sinseong. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("dee:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("deerpath:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🦌 밤 신성동 연구단지 숲길 옆, 차 한 대가 비상등을 켜고 서 있다.", "🦌 Late at night beside the Sinseong research woods, a car sits with its hazards blinking."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "deerpath"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("deer_map", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("고라니가 건너는 길", "Where the deer cross"));
      if (good) K.life?.add?.("social", 8);
      K.emit("deerPath", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🦌", color: "#fed7aa", t: L("고라니가 건너는 길", "Where the deer cross"), m: L(`${S.step + 1}/${N}장, 신성동 연구단지 숲길, 갑천 굴다리`, `Chapter ${S.step + 1}/${N}, Sinseong research woods, Gapcheon underpass`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "deerpath"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🦌 고라니가 건너는 길", "🦌 Where the deer cross"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("신성동 연구단지 숲길 철망이 굴다리 입구까지 이어져 있다. 굴다리 앞에 하온네 반이 그린 \"고라니 길\" 표지판이 서 있다.", "The fence along the Sinseong research woods now runs to the underpass entrance. In front of it stands a \"Deer Path\" sign drawn by Haon's class."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도룡, 신성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doryong or Sinseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orde:" + S.step + a) - mix("orde:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "deerpath-done";
            p.append(el("p", null, res.gift ? L("하온이 지도 사본 한 장을 접어 준다. \"빨간 점 0인 달 거예요. 다음 달도 0이면 좋겠어요.\"", "Haon folds up a copy of the map for you. \"It's the zero-dots month. I hope next month is zero too.\"") : L("단비가 연구소 창문에서 손을 흔든다. \"밤길 운전 조심해요!\"", "Danbi waves from the institute window. \"Drive safe at night!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.deerPath = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
