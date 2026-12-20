/* campus-toadpond.js: 💚 공사장 옆 맹꽁이 웅덩이. 장마철 관평동 아파트 공사장 옆 빈터 웅덩이에서 멸종위기 맹꽁이 울음이 들리는데, 다음 달 그 빈터가 메워질 예정이라는 걸 안 초등 3학년 이결, 생태 해설사 다올, 공사 현장 도건 소장(모두 지어낸 인물)과 주인공이 맹꽁이 새 웅덩이를 만드는 시내 이야기 다섯 장.
   - 버스로 관평, 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 밤 울음, 2장 공사 일정, 3장 새 웅덩이, 4장 옮기는 밤, 5장 이듬해 장마. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 toad_record(맹꽁이 울음 녹음, 버프).
   이벤트 toadPond {step, good, done, warm}
   API: KRPG.toadPond = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.toadpond.v1"  끄기 ?toadpond=0, 시험 ?toadpondany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]toadpond=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.toadpond.v1", ANY = /[?&]toadpondany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["칠월 밤, 관평동 아파트 공사장 펜스 옆 빈터. 빗물 고인 웅덩이에서 '맹, 꽁, 맹, 꽁' 소리가 울린다. 초등 3학년 이결이 손전등을 들고 펜스에 매달려 있다. \"이거 개구리 아니에요. 맹꽁이예요. 책에서 봤어요. 근데 저기 다음 달에 메운대요.\"", "A July night, a vacant lot beside a fenced apartment construction site in Gwanpyeong-dong. From a rain-filled puddle comes \"maeng, kkong, maeng, kkong.\" Igyeol, a third-grader, hangs on the fence with a flashlight. \"That's not a frog. It's a narrow-mouthed toad. I saw it in a book. But they're filling that in next month.\""],
      [[["이결과 휴대폰으로 울음을 녹음하고, 생태 해설사에게 보내 확인을 부탁한다", "Record the calls with Igyeol on a phone and send them to an eco guide to confirm"], 1, ["다음 날 아침, 생태 해설사 다올의 답장. '맞아요, 맹꽁이예요. 멸종위기 2급. 울음 소리로 봐서 스무 마리는 넘겠네요.' 이결이 답장을 몇 번이고 다시 읽는다. \"스무 마리!\"", "Next morning, a reply from eco guide Daol: \"Yes, those are narrow-mouthed toads. Endangered, class II. From the calls, there are over twenty.\" Igyeol rereads it over and over. \"Twenty!\""]],
       [["밤마다 같은 시각에 울음 횟수를 세는 기록표를 만든다", "Make a log to count the calls at the same time every night"], 1, ["밤 아홉 시, 일 분 동안 센다. 첫날 마흔둘, 둘째 날 쉰여섯. 이결이 칸마다 날씨를 적는다. '비 옴: 많이 욺.' 일주일 치 기록표가 한 장 생긴다. 이결이 말한다. \"이거면 어른들도 믿겠죠?\"", "Nine p.m., counting for one minute. Forty-two the first night, fifty-six the second. Igyeol writes the weather in each box: \"Rain: lots of calls.\" A week's log fills a page. Igyeol says, \"Grown-ups will believe this, right?\""]],
       [["그냥 개구리 소리라고 한다", "Say it's just frogs"], 0, ["이결이 손전등을 끈다. \"책에선 맹꽁이랬는데.\" 펜스 너머 울음은 계속된다. 아무도 세지 않는다.", "Igyeol switches off the flashlight. \"The book said narrow-mouthed toad.\" The calls go on beyond the fence. Nobody counts them."]]]],
    [["공사 현장 사무실. 도건 소장이 일정표를 펼친다. \"빈터는 다음 달 둘째 주에 흙을 채워요. 주차장 자리라서.\" 다올 해설사가 녹음을 틀자 소장 얼굴이 굳는다. \"멸종위기면 신고해야 하는데. 그럼 공사가 멈추죠.\"", "The site office. Manager Dogeon spreads out the schedule. \"We fill the lot with soil the second week of next month. It's going to be parking.\" When Daol plays the recording, the manager's face tightens. \"If they're endangered, it has to be reported. Then construction stops.\""],
      [[["신고는 하되, 공사를 멈추는 대신 맹꽁이를 옮길 새 웅덩이를 같이 찾자고 제안한다", "Propose reporting it, but instead of halting work, find a new pond together to move the toads to"], 1, ["소장이 팔짱을 풀고 단지 설계도를 편다. \"아파트 뒤 공원 자리에 빗물 받는 땅이 있긴 해요. 원래 잔디만 깔 데.\" 다올이 손가락으로 짚는다. \"여기면 돼요.\" 이결이 설계도에 연필로 작은 동그라미를 친다.", "The manager uncrosses their arms and opens the complex blueprint. \"There's a rain-catchment spot in the park behind the apartments. It was just going to be lawn.\" Daol points. \"This will work.\" Igyeol draws a small pencil circle on the blueprint."]],
       [["이결의 기록표를 보여 드리며, 맹꽁이가 장마 뒤엔 땅속으로 들어가니 메우기 전 날짜가 중요하다고 설명한다", "Show the log and explain that the toads burrow after monsoon, so timing before the fill matters"], 1, ["다올이 덧붙인다. \"장마 끝나면 땅속에 들어가요. 그 전에 옮겨야 해요.\" 소장이 일정표의 '빈터 메우기'를 두 주 뒤로 민다. \"주차장 공사부터 다른 데 하죠.\" 이결이 기록표를 품에 안는다.", "Daol adds, \"After the monsoon they burrow underground. They have to be moved before then.\" The manager pushes \"fill lot\" back two weeks on the schedule. \"We'll start the parking work elsewhere.\" Igyeol hugs the log."]],
       [["모른 척하면 아무도 모를 거라고 한다", "Say if everyone pretends not to know, nobody will find out"], 0, ["다올이 녹음 파일을 닫는다. \"제가 들었잖아요.\" 소장이 한숨을 쉰다. 그날 오후 구청에 신고가 들어가고, 공사가 통째로 멈춘다. 펜스 앞에서 일하던 사람들이 서성인다.", "Daol closes the recording. \"I heard it, though.\" The manager sighs. That afternoon a report reaches the district office and the whole site stops. The workers stand idle at the fence."]]]],
    [["새 웅덩이 만들기. 아파트 뒤 공원 자리, 삽과 방수포. 다올이 조건을 말한다. \"맹꽁이는 깊은 물을 싫어해요. 무릎보다 얕게, 비 오면 고이고 마르면 마르는, 주변엔 숨을 흙과 풀.\" 이결이 수첩에 받아 적는다.", "Building the new pond. The park spot behind the apartments, shovels and a tarp. Daol lists the conditions: \"They don't like deep water. Shallower than your knee, fills when it rains and dries when it doesn't, with soil and grass around to hide in.\" Igyeol writes it all down."],
      [[["원래 웅덩이 흙을 몇 삽 떠다 새 웅덩이 바닥에 깔자고 한다", "Suggest bringing a few shovelfuls of soil from the original puddle to line the new one"], 1, ["다올이 고개를 끄덕인다. \"그 흙에 알도 있고, 맹꽁이가 아는 냄새도 있어요.\" 이결과 당신이 양동이로 흙을 나른다. 소장이 굴착기 대신 손수레를 빌려준다. 새 웅덩이 바닥이 옛 웅덩이 흙으로 덮인다.", "Daol nods. \"That soil has eggs in it, and a smell they know.\" You and Igyeol haul soil in buckets. Instead of an excavator, the manager lends a wheelbarrow. The new pond's floor gets covered in old-puddle soil."]],
       ["friend", 1, ["친구가 학교 생태 동아리를 데려와 웅덩이 둘레에 풀을 옮겨 심는다. 대학생들이 물 깊이를 자로 재 곳곳에 표시한다. '여기 이십 센티.' 다올이 웃는다. \"딱 맹꽁이 집이네요.\" 이결이 웅덩이 앞에 팻말을 꽂는다. '맹꽁이 새집.'", "Your friend brings the campus ecology club to transplant grass around the pond. The students measure depth with a ruler and mark spots: \"Twenty centimeters here.\" Daol smiles. \"A perfect toad home.\" Igyeol plants a sign by the pond: \"Toads' New Home.\""]],
       [["깊고 넓게 파서 연못처럼 만들자고 한다", "Suggest digging it deep and wide like a pond"], 0, ["다올이 말린다. \"깊으면 물고기가 들어오고, 물고기가 올챙이를 먹어요.\" 반나절 판 구덩이를 다시 메운다. 이결이 삽을 내려놓는다.", "Daol stops it. \"Deep water brings fish, and fish eat tadpoles.\" Half a day's digging gets filled back in. Igyeol puts down the shovel."]]]],
    [["옮기는 밤. 비 오는 밤에만 맹꽁이가 밖으로 나온다. 밤 열 시, 우비를 입은 이결, 다올, 도건 소장, 당신. 손전등 불빛 아래 웅덩이 가장자리에 작고 동그란 맹꽁이들. 이결이 속삭인다. \"어떻게 잡아요? 다칠까 봐 무서워요.\"", "Moving night. The toads only come out on rainy nights. Ten p.m.: Igyeol in a raincoat, Daol, Manager Dogeon, and you. Under the flashlights, small round toads at the puddle's edge. Igyeol whispers, \"How do we catch them? I'm scared of hurting them.\""],
      [[["손을 물에 적셔 차갑게 한 뒤, 맹꽁이를 감싸듯 떠서 젖은 통에 옮긴다", "Wet your hands to cool them, then scoop each toad gently into a damp container"], 1, ["다올이 시범을 보인다. 젖은 두 손이 맹꽁이를 감싼다. 이결이 따라 한다. 손바닥 위 맹꽁이가 볼을 부풀린다. \"따뜻한 손은 맹꽁이한테 뜨거워요.\" 그날 밤 스물셋을 옮긴다. 새 웅덩이에서 '맹' 소리가 처음 난다.", "Daol demonstrates: two wet hands cupping a toad. Igyeol copies. On the palm, the toad puffs its cheeks. \"Warm hands feel hot to a toad.\" Twenty-three move that night. From the new pond comes the first \"maeng.\""]],
       [["옮긴 맹꽁이를 한 마리씩 세어 기록표에 적고, 다올이 구청에 낼 보고서에 붙인다", "Count each toad moved and log it, so Daol can attach it to the district report"], 1, ["이결이 우비 속에서 기록표에 바를 정 자를 긋는다. 스물셋. 다올이 사진과 함께 보고서에 붙인다. 소장이 서명란에 이름을 쓴다. \"공사 현장 보고서에 맹꽁이 세는 칸은 처음이네.\"", "Inside the raincoat, Igyeol tallies on the log. Twenty-three. Daol attaches it to the report with photos. The manager signs. \"First construction report I've seen with a toad-count box.\""]],
       [["빨리 끝내려고 양동이로 한꺼번에 떠 담자고 한다", "Suggest scooping them all at once into a bucket to finish fast"], 0, ["양동이에 흙탕물과 맹꽁이가 뒤섞인다. 다올이 급히 말린다. \"서로 밟혀요!\" 그날 밤은 열 마리만 겨우 옮긴다.", "Muddy water and toads jumble together in the bucket. Daol quickly stops it. \"They'll crush each other!\" Only ten get moved that night."]]]],
    [["이듬해 칠월, 장마 첫 비. 옛 빈터엔 주차장이 들어섰다. 아파트 뒤 공원 새 웅덩이 앞에 이결, 다올, 도건 소장이 서 있다. 해가 지고, 빗소리 사이로 아무 소리도 없다. 이결이 손전등을 꼭 쥔다. 그리고 '맹.'", "July the next year, the first monsoon rain. A parking lot now stands on the old lot. Igyeol, Daol, and Manager Dogeon stand by the new pond in the park behind the apartments. The sun sets, and there's nothing but rain. Igyeol grips the flashlight. Then: \"maeng.\""],
      [[["새 웅덩이 앞에 '맹꽁이 밤 듣기' 날을 만들어 아파트 주민들을 초대한다", "Start a \"Toad Listening Night\" by the new pond and invite the apartment residents"], 1, ["비 오는 금요일 밤, 주민 마흔 명이 우비를 입고 모인다. 다올이 손전등을 끄게 한다. 어둠 속에서 '맹, 꽁' 합창. 아이들이 숨을 죽인다. 이결이 기록표를 들고 센다. \"일 분에 일흔!\"", "A rainy Friday night, forty residents gather in raincoats. Daol has everyone switch off their flashlights. In the dark, a chorus of \"maeng, kkong.\" The kids hold their breath. Igyeol counts with the log. \"Seventy a minute!\""]],
       [["도건 소장에게 다음 공사 현장에서도 공사 전에 밤 소리를 들어 보는 칸을 넣자고 한다", "Suggest to Manager Dogeon adding a \"listen at night before construction\" step at the next site"], 1, ["소장이 회사 점검표에 한 줄을 쓴다. '착공 전 비 오는 밤 한 번, 현장 소리 듣기.' 웃으며 말한다. \"이결이 덕에 회사 규칙이 하나 늘었네.\" 이결이 그 줄을 사진으로 찍는다.", "The manager adds a line to the company checklist: \"Before groundbreaking, listen to the site on one rainy night.\" With a laugh: \"Thanks to Igyeol, the company has one more rule.\" Igyeol takes a photo of that line."]],
       [["울음을 확인했으니 이제 됐다고 돌아간다", "Hear the call, say that's that, and head home"], 0, ["버스 정류장까지 '맹, 꽁'이 따라온다. 이결의 기록표는 그해 칠월 첫 칸에서 멈춘다.", "\"Maeng, kkong\" follows you to the bus stop. That July, Igyeol's log stops after the first box."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.toad_record) K.bag.ITEMS.toad_record = { ic: "💚", n: ["맹꽁이 울음 녹음", "A toad-call recording"], price: 0, buff: 10, d: ["관평동 새 웅덩이에서 녹음한 맹꽁이 합창. 일 분에 일흔 번. 들고 있으면 10분 동안 XP +10%.", "A narrow-mouthed toad chorus recorded at the new pond in Gwanpyeong-dong. Seventy calls a minute. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("toa:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("toadpond:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("💚 관평동 공사장 펜스 옆, 이결이 손전등을 들고 \"맹, 꽁\" 소리를 따라간다.", "💚 By the construction fence in Gwanpyeong-dong, Igyeol follows a \"maeng, kkong\" sound with a flashlight."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "toadpond"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("toad_record", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("공사장 옆 맹꽁이 웅덩이", "The Toad Pond by the Construction Site"));
      if (good) K.life?.add?.("social", 8);
      K.emit("toadPond", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "💚", color: "#86efac", t: L("공사장 옆 맹꽁이 웅덩이", "The Toad Pond by the Construction Site"), m: L(`${S.step + 1}/${N}장, 관평동 아파트 공사장 옆 빈터`, `Chapter ${S.step + 1}/${N}, The vacant lot beside the Gwanpyeong-dong apartment site`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "toadpond"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("💚 공사장 옆 맹꽁이 웅덩이", "💚 The Toad Pond by the Construction Site"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("아파트 뒤 공원 웅덩이 앞에 이결이 꽂은 팻말이 서 있다. \"맹꽁이 새집.\"", "By the pond in the park behind the apartments stands the sign Igyeol planted: \"Toads' New Home.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평, 전민에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong or Jeonmin and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orto:" + S.step + a) - mix("orto:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "toadpond-done";
            p.append(el("p", null, res.gift ? L("이결이 휴대폰을 내민다. \"새 웅덩이 합창 녹음이에요. 일 분에 일흔 번. 학교에서도 틀어 줘요!\"", "Igyeol holds out a phone. \"The new pond chorus. Seventy a minute. Play it at your school too!\"") : L("이결이 기록표를 흔든다. \"비 오는 밤엔 꼭 와요! 같이 세요!\"", "Igyeol waves the log. \"Come on rainy nights! Count with me!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.toadPond = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
