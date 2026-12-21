/* campus-cartlane.js: 🥵 수레 길. 갈마동 대단지 아파트가 '지상 택배 차량 진입 금지'를 붙였다. 아이들이 다니는 길이라서다. 택배 기사 하담(지어낸 인물)은 한여름에 정문 앞에 차를 세우고 손수레로 이백 상자를 나른다. 입주자 대표 석 회장님은 아이 안전을 말하고, 하담은 무릎을 말한다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 월평, 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 정문 앞, 2장 입주자 회의, 3장 시험 주간, 4장 킥보드, 5장 주민 투표. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 coolbox(얼음물 상자, 버프).
   이벤트 cartLane {step, good, done, warm}
   API: KRPG.cartLane = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.cartlane.v1"  끄기 ?cartlane=0, 시험 ?cartlaneany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cartlane=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.cartlane.v1", ANY = /[?&]cartlaneany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["한낮 서른네 도, 갈마동 아파트 정문. 택배 차가 길가에 비상등을 켜고 서 있다. 하담이 손수레에 상자를 쌓는다. 열두 층 높이처럼 보인다. 정문 기둥에 공지. '아이들 안전을 위해 지상 택배 차량 진입을 금지합니다. 입주자 대표 회의.' 하담이 땀을 닦는다. \"백구 동까지 가면 왕복 이십 분이에요. 오늘 이백 개예요.\"", "Midday, thirty-four degrees, at the gate of a Galma-dong apartment complex. A delivery truck idles by the curb, hazards on. Hadam stacks boxes on a hand cart, a tower that looks twelve stories tall. A notice on the gate pillar: 'For children's safety, delivery vehicles are prohibited above ground. Residents' Council.' Hadam wipes sweat. \"Building 109 and back is twenty minutes. Two hundred boxes today.\""],
      [[["공지 쪽 이야기도 들어 보자고 한다. 석 회장님에게 왜 이 공지가 나왔는지 묻기", "Suggest hearing the notice's side too: ask Chair Seok why it was put up"], 1, ["석 회장님이 놀이터 옆 길을 가리킨다. \"작년에 저기서 후진하던 차에 아이가 치일 뻔했어요. 그 뒤로 엄마 아빠들이 무서워해요. 기사님들 미워서 그런 게 아니에요.\" 하담이 그 길을 본다. 고개를 끄덕인다. \"저도 저기는 무서워요.\"", "Chair Seok points to the path beside the playground. \"Last year a reversing truck nearly hit a child there. Parents have been scared ever since. It's not that we dislike the drivers.\" Hadam looks at the path and nods. \"That spot scares me too.\""]],
       [["하담과 같이 수레 한 번을 끌어 보자고 한다. 숫자 말고 몸으로 알게", "Suggest pulling one cart run with Hadam. To know it with the body, not just the numbers"], 1, ["백구 동까지 수레를 민다. 경사로에서 바퀴가 멈춘다. 둘이 같이 민다. 돌아오니 셔츠가 다 젖었다. 하담이 웃는다. \"이걸 열 번 해요. 지금은 한 번이에요.\" 주인공 무릎이 시큰하다.", "You push the cart to Building 109. The wheels stall on a ramp; you push together. By the time you're back, your shirt is soaked. Hadam laughs. \"I do that ten times. That was one.\" Your knees ache."]],
       [["단지 단톡방에 공지가 너무하다고 올려서 여론으로 바꾸자고 한다", "Suggest posting in the complex group chat that the notice is too much, and changing it with public opinion"], 0, ["글이 올라간다. 댓글 쉰 개. '아이 다치면 책임질 거예요?' '기사님 불쌍해요.' '외부인이 왜 참견?' 싸움이 번진다. 다음 날 정문 공지 밑에 한 줄이 더 붙는다. '위반 시 출입 제한.'", "The post goes up. Fifty comments. 'Will you take responsibility if a kid gets hurt?' 'Poor drivers.' 'Why is an outsider butting in?' The fight spreads. The next day, a line is added under the gate notice: 'Violators will be barred from entry.'"]]]],
    [["입주자 대표 회의, 관리 사무소 회의실. 석 회장님, 동 대표 여섯, 하담과 다른 택배 기사 둘. 공기가 차갑다. 한 동 대표가 말한다. \"정문에 무인 보관함 놓으면 되잖아요.\" 하담이 대답한다. \"그럼 할머니들 무거운 쌀은요?\"", "The residents' council meeting, in the management office. Chair Seok, six building reps, Hadam and two other drivers. The air is cold. One rep says, \"Just put unmanned lockers at the gate.\" Hadam answers, \"And the grandmas' heavy rice sacks?\""],
      [[["안전과 배송 둘 다 되는 길을 같이 찾자고 한다. 예를 들어 아이들 등하교 없는 시간에만 시속 십 킬로미터로 들어오기", "Suggest finding a way that works for both safety and delivery. For example, trucks enter only during hours with no school commute, at ten kilometers an hour"], 1, ["화이트보드에 시간표가 생긴다. '등교 8~9시, 하교 13~16시 진입 금지. 그 밖엔 시속 10, 놀이터 길 제외.' 석 회장님이 팔짱을 푼다. \"이건 해 볼 만하네요.\" 하담이 말한다. \"놀이터 길은 저희도 수레로 갈게요.\"", "A schedule appears on the whiteboard: 'No entry 8 to 9 and 13 to 16 for school hours. Otherwise 10 km/h, playground path excluded.' Chair Seok uncrosses their arms. \"This might work.\" Hadam says, \"We'll take the playground path by cart too.\""]],
       [["회의 전에 위험한 지점을 다 같이 걸어서 지도에 표시하자고 한다. 주민과 기사가 같이", "Suggest walking the complex together before deciding, residents and drivers, and marking dangerous spots on a map"], 1, ["단지 지도에 빨간 점 다섯. 놀이터 앞, 어린이집 입구, 굽은 경사로, 후진 자리 둘. 하담이 덧붙인다. \"여기 반사경 하나만 있어도 후진 안 해요.\" 석 회장님이 적는다. '반사경 두 개 구매.'", "Five red dots on the complex map: the playground, the daycare entrance, a curved ramp, two reversing spots. Hadam adds, \"With one convex mirror here, we'd never need to reverse.\" Chair Seok writes: 'Buy two convex mirrors.'"]],
       [["이건 기사 생존권 문제라며 법적으로 대응하겠다고 세게 나가자고 한다", "Say this is about the drivers' right to make a living, and come out hard with legal threats"], 0, ["회의실이 얼어붙는다. 동 대표 하나가 일어난다. \"협박하러 오셨어요?\" 회의가 끝난다. 결정은 '현행 유지'. 하담이 복도에서 한숨을 쉰다. \"말 꺼낼 기회도 없어졌네요.\"", "The room freezes. One rep stands up. \"Did you come here to threaten us?\" The meeting ends. Decision: 'Keep as is.' Hadam sighs in the hallway. \"Now there's no chance to even bring it up.\""]]]],
    [["시험 주간 첫날. 택배 차가 시속 십으로 단지를 돈다. 놀이터 길 앞에서 멈추고, 하담이 수레로 갈아탄다. 그런데 몇몇 주민이 창문을 열고 본다. 누가 휴대폰으로 찍는다. 하담이 긴장한다.", "First day of the trial week. A delivery truck rolls through the complex at 10 km/h. It stops before the playground path, and Hadam switches to the cart. But some residents open windows to watch. Someone films on a phone. Hadam tenses up."],
      [[["시험 주간 동안 주민 자원봉사자가 놀이터 길 앞에서 안내를 맡게 하자고 한다. 석 회장님과 같이", "Suggest resident volunteers stand guide at the playground path during the trial week, together with Chair Seok"], 1, ["노란 조끼 셋. 석 회장님이 깃발을 든다. 차가 서면 깃발을 내린다. 아이들이 지나가면 깃발을 든다. 사흘째, 아이 하나가 하담에게 손을 흔든다. \"택배 기사님 안녕!\" 하담이 웃는다. \"하담이야. 안녕.\"", "Three yellow vests. Chair Seok holds a flag. When the truck stops, the flag goes down. When kids pass, it goes up. On day three a kid waves at Hadam. \"Hi, delivery driver!\" Hadam laughs. \"I'm Hadam. Hi.\""]],
       ["friend", 1, ["친구가 말한다. \"우리 디자인 동아리가 단지 아이들이랑 '천천히 차' 표지판을 그려 보면 어때? 기사님 얼굴도 넣고.\" 놀이터에서 아이들이 크레파스를 든다. 거북이가 택배 상자를 메고 있다. 이름표엔 '하담'. 표지판이 길 세 곳에 선다. 찍던 휴대폰들이 표지판을 찍기 시작한다.", "Your friend says, \"What if our design club drew 'slow truck' signs with the kids in the complex? With the drivers' faces in them too.\" On the playground, kids pick up crayons. A turtle carrying a delivery box. Its name tag says 'Hadam'. The signs go up at three spots. The phones that were filming start photographing the signs instead."]],
       [["찍히는 게 싫으면 시험 주간 동안 그냥 수레로만 다니자고 한다. 괜히 말 나오게 하지 말고", "Say if being filmed is uncomfortable, just use the cart only during the trial week. Don't give anyone something to talk about"], 0, ["하담이 다시 수레를 민다. 이백 상자, 열 번. 시험 주간이 끝나자 동 대표 하나가 말한다. \"차가 안 들어왔으니 필요 없는 거였네요.\" 하담 무릎에 파스가 두 장 붙는다.", "Hadam goes back to pushing the cart. Two hundred boxes, ten runs. When the trial week ends, a building rep says, \"No trucks came in, so it wasn't needed after all.\" Two pain patches go on Hadam's knee."]]]],
    [["시험 주간 닷새째 오후. 하담 차가 시속 십으로 가는데, 놀이터 옆 굽은 길에서 킥보드 탄 아이가 튀어나온다. 하담이 바로 선다. 아이가 넘어진다. 무릎에 생채기. 엄마가 달려온다. 창문들이 열린다.", "Day five of the trial, afternoon. Hadam's truck rolls at 10 km/h when a kid on a kick scooter shoots out from the curve by the playground. Hadam stops at once. The kid falls. A scraped knee. A parent runs over. Windows fly open."],
      [[["아이부터 살피고, 그다음 블랙박스 영상을 석 회장님과 같이 보면서 사실대로 단톡방에 알리자고 한다", "Suggest checking on the kid first, then watching the dashcam footage with Chair Seok and sharing the facts in the group chat as they are"], 1, ["영상. 시속 구. 킥보드가 굽은 길 뒤에서 나온다. 차는 일 초 안에 선다. 석 회장님이 단톡방에 올린다. '사실 그대로 알립니다. 서행이라서 멈췄습니다. 굽은 길에 반사경을 더 달겠습니다.' 아이 엄마가 댓글을 단다. '빨리 서 주셔서 고마워요.'", "The footage: 9 km/h. The scooter comes out from behind the curve. The truck stops within a second. Chair Seok posts to the chat: 'Sharing the facts as they are. The truck stopped because it was going slowly. We'll add more mirrors on the curve.' The kid's parent comments: 'Thank you for stopping so fast.'"]],
       [["하담이 직접 아이와 엄마에게 사과하고, 아이에게 굽은 길에서 멈추는 법을 같이 알려 주자고 한다", "Suggest Hadam apologize directly to the kid and the parent, and show the kid how to stop at the curve together"], 1, ["하담이 무릎을 꿇고 반창고를 붙인다. \"놀랐지? 나도 놀랐어.\" 그리고 굽은 길 끝에 분필로 선을 긋는다. \"여기선 킥보드 멈추고 고개 쭉.\" 아이가 따라 한다. 다음 날, 그 선 앞에서 아이들이 줄줄이 고개를 내민다.", "Hadam kneels and puts on a bandage. \"Scared? Me too.\" Then draws a chalk line at the end of the curve. \"Stop your scooter here and stick your head out.\" The kid copies it. The next day, kids line up at that line, poking their heads out one by one."]],
       [["시끄러워지기 전에 시험 주간을 그냥 취소하자고 한다. 차가 있었으니 어쨌든 위험한 거라고", "Say cancel the trial before it blows up. A truck was there, so it's dangerous regardless"], 0, ["시험 주간이 취소된다. 단톡방엔 '거봐라'가 줄줄이 달린다. 영상은 아무도 보지 않는다. 일주일 뒤, 같은 굽은 길에서 킥보드가 자전거와 부딪힌다. 차는 없었다.", "The trial is canceled. 'Told you so' piles up in the chat. Nobody watches the footage. A week later, at the same curve, a scooter collides with a bicycle. There was no truck."]]]],
    [["한 달 뒤 주민 투표. 안건: '시간대 서행 진입 정식 도입.' 투표함 옆에서 석 회장님이 주인공에게 말한다. \"반반이에요. 마지막으로 하나 더 할 수 있는 게 있을까요.\"", "A month later, a resident vote. Agenda: 'Officially adopt time-limited slow entry.' By the ballot box, Chair Seok tells the player, \"It's split down the middle. Is there anything else we could do?\""],
      [[["투표 결과와 상관없이, 정문에 기사님들 쉼터 겸 얼음물 상자를 놓자고 한다. 주민이 돌아가며 채우고", "Suggest that, whatever the vote, they set up a drivers' rest spot with a cooler of ice water at the gate, refilled by residents in turns"], 1, ["정문 옆에 파란 아이스박스와 접이식 의자 둘. 쪽지. '기사님들 드세요. 102동 채움.' 투표 결과, 찬성 쉰여덟. 하담이 얼음물을 마시며 말한다. \"투표보다 이게 더 시원해요.\"", "A blue cooler and two folding chairs by the gate. A note: 'For the drivers. Stocked by Building 102.' Vote result: 58 percent in favor. Hadam drinks ice water and says, \"This cools me down more than the vote did.\""]],
       [["시험 주간 기록을 한 장으로 정리해서 투표함 옆에 붙이자고 한다. 서행 속도, 멈춘 시간, 반사경, 분필 선까지", "Suggest summarizing the trial week on one page and posting it by the ballot box: speeds, stopping time, mirrors, chalk lines and all"], 1, ["한 장짜리 기록. '평균 시속 8.6. 킥보드 1건, 1초 안에 정지. 반사경 3개 설치. 분필 선 앞 멈춤 아이 하루 평균 14명.' 사람들이 읽고 투표한다. 찬성 예순하나. 석 회장님이 하담과 악수한다. 처음으로.", "A one-page record: 'Average 8.6 km/h. One scooter incident, stopped within one second. Three mirrors installed. On average 14 kids a day stop at the chalk line.' People read it and vote. 61 percent in favor. Chair Seok shakes Hadam's hand. For the first time."]],
       [["찬성 쪽 표를 모으게 기사님 사정을 감성적으로 호소하는 영상을 단톡방에 돌리자고 한다", "Suggest circulating an emotional video about the drivers' hardships in the chat to win votes"], 0, ["영상이 돈다. 슬픈 음악, 땀 흘리는 수레. 반대 쪽에서 아이 넘어진 사진을 돌린다. 투표는 사십구 대 오십일로 부결된다. 하담은 다음 달 이 단지 담당에서 빠진다.", "The video circulates: sad music, a sweaty cart. The other side circulates a photo of the kid who fell. The vote fails, 49 to 51. The next month, Hadam is taken off this complex's route."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.coolbox) K.bag.ITEMS.coolbox = { ic: "🥵", n: ["얼음물 상자", "The ice water cooler"], price: 0, buff: 10, d: ["갈마동 아파트 정문에 주민이 돌아가며 채우는 얼음물 상자의 작은 짝. 들고 있으면 10분 동안 XP +10%.", "A small twin of the ice water cooler residents take turns stocking at the Galma-dong apartment gate. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("car:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("cartlane:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🥵 한낮 서른네 도, 갈마동 아파트 정문. 택배 기사 하담이 '차량 진입 금지' 공지 앞에서 손수레에 상자를 쌓고 있다.", "🥵 Midday, thirty-four degrees, at a Galma-dong apartment gate. Delivery driver Hadam stacks boxes on a hand cart in front of a \"no vehicles\" notice."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "cartlane"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("coolbox", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("수레 길", "The Cart Lane"));
      if (good) K.life?.add?.("social", 8);
      K.emit("cartLane", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🥵", color: "#fecaca", t: L("수레 길", "The Cart Lane"), m: L(`${S.step + 1}/${N}장, 갈마동 대단지 아파트 정문`, `Chapter ${S.step + 1}/${N}, The gate of a large Galma-dong apartment complex`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "cartlane"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🥵 수레 길", "🥵 The Cart Lane"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갈마동 아파트 놀이터 옆 굽은 길 끝에 분필 선과 거북이 표지판. '킥보드 멈추고 고개 쭉. 택배 차는 천천히.'", "At the end of the curve by the Galma-dong playground: a chalk line and a turtle sign. \"Stop your scooter, stick your head out. Delivery trucks go slow.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 월평, 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Wolpyeong or Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orca:" + S.step + a) - mix("orca:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "cartlane-done";
            p.append(el("p", null, res.gift ? L("하담이 작은 아이스박스를 건넨다. \"정문 거랑 똑같은 거예요. 당신도 땀 많이 흘렸잖아요.\"", "Hadam hands over a small cooler. \"Same as the one at the gate. You sweated plenty too.\"") : L("하담이 수레 손잡이를 툭 친다. \"그날 같이 밀어 준 한 번, 아직 무릎이 기억해요.\"", "Hadam taps the cart handle. \"That one run you pushed with me, my knees still remember it.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.cartLane = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
