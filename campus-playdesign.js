/* campus-playdesign.js: 📏 아이들이 그린 놀이터. 관평동 아파트 사이 서른 해 된 놀이터를 새로 짓는다는 구청 공고에 '설계안 셋 중 고르기'만 붙자, 구청 공원과 선영 주무관과 휠체어를 타는 열 살 민결(모두 지어낸 인물), 동네 아이들, 그늘 벤치 어르신들 사이에서 주인공이 놀이터를 같이 그리는 시내 이야기 다섯 장.
   - 버스로 관평, 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 고르기 투표, 2장 아이들 그림, 3장 그늘 벤치, 4장 예산, 5장 여는 날. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 play_tile(민결의 놀이터 타일, 버프).
   이벤트 playDesign {step, good, done, warm}
   API: KRPG.playDesign = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.playdesign.v1"  끄기 ?playdesign=0, 시험 ?playdesignany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]playdesign=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.playdesign.v1", ANY = /[?&]playdesignany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관평동 아파트 사이 놀이터. 칠이 벗겨진 미끄럼틀에 노란 공고가 붙었다. '놀이터 새로 짓기: 설계안 A, B, C 중 하나에 스티커를 붙여 주세요.' 구청 공원과 선영 주무관이 스티커판을 세운다. \"주민 의견을 받는 건데, 사흘째 스티커가 일곱 개예요.\" 휠체어를 탄 아이 하나가 놀이터 입구 턱 앞에서 멈춰 판을 올려다본다.", "A playground between apartment blocks in Gwanpyeong-dong. A yellow notice is taped to the peeling slide: \"New playground: put a sticker on Design A, B, or C.\" Seonyeong from the district parks department sets up the sticker board. \"It's meant to gather residents' opinions, but three days in, there are seven stickers.\" A kid in a wheelchair stops at the curb by the entrance and looks up at the board."],
      [[["놀이터에서 노는 아이들에게 도화지를 나눠 주고 '갖고 싶은 놀이터'를 그려 달라고 한다", "Hand out drawing paper to the kids playing there and ask them to draw the playground they want"], 1, ["벤치 위에 크레파스가 흩어진다. 그림 스물세 장이 모인다. 휠체어를 탄 민결이 마지막으로 내민다. 높은 책상 위에 모래가 담겨 있다. \"나는 모래를 손으로 만지고 싶어. 바닥 말고.\" 선영 주무관이 그림을 한참 본다.", "Crayons scatter across the benches. Twenty-three drawings come in. Mingyeol, the kid in the wheelchair, hands theirs in last: sand on top of a tall table. \"I want to touch sand with my hands. Not down on the ground.\" Seonyeong studies the drawing for a long time."]],
       [["하루 동안 놀이터에서 누가 언제 노는지 시간마다 세어 본다", "Spend a day counting who plays at the playground and when"], 1, ["아침엔 유모차 셋, 오후 네 시엔 아이 열여덟, 저녁엔 벤치 어르신 여섯. 입구 턱 때문에 돌아간 휠체어 하나, 유모차 둘. 선영 주무관이 표를 받아 든다. \"설계안 셋 다 입구 턱이 그대로네요.\"", "Morning: three strollers. Four in the afternoon: eighteen kids. Evening: six elders on the benches. One wheelchair and two strollers turned back at the entrance curb. Seonyeong takes the tally. \"All three designs keep that curb.\""]],
       [["제일 화려한 C안에 스티커를 붙이고 간다", "Stick a sticker on the flashiest one, Design C, and leave"], 0, ["스티커가 여덟 개가 된다. 민결이 입구 턱 앞에서 휠체어를 돌려 집으로 간다.", "The count rises to eight. Mingyeol turns the wheelchair around at the curb and heads home."]]]],
    [["구청 회의실. 아이들 그림 스물세 장이 벽에 붙었다. 열다섯 장에 '하늘까지 닿는 미끄럼틀'. 선영 주무관이 손가락으로 센다. \"다수결이면 미끄럼틀이죠.\" 민결 그림은 맨 끝에 한 장.", "A district office meeting room. Twenty-three drawings on the wall. Fifteen show \"a slide that touches the sky.\" Seonyeong counts on their fingers. \"Majority rule says slide.\" Mingyeol's drawing hangs alone at the end."],
      [[["민결과 함께 휠체어로 놀이터를 입구부터 한 바퀴 돌아보자고 한다", "Suggest going around the playground from the entrance with Mingyeol in the wheelchair"], 1, ["선영 주무관이 빌린 휠체어에 앉는다. 입구 턱에서 바퀴가 걸리고, 모래 바닥에서 바퀴가 빠진다. 십 분 만에 주무관이 일어선다. \"미끄럼틀은 민결이가 탈 수 있는 길로 이어야겠네요.\" 민결이 웃는다.", "Seonyeong sits in a borrowed wheelchair. The wheels catch on the curb and sink in the sand. Ten minutes later, Seonyeong stands up. \"The slide needs a path Mingyeol can take too.\" Mingyeol grins."]],
       [["그림 스물세 장에 자주 나오는 낱말을 세어 본다", "Count which words show up most across the twenty-three drawings"], 1, ["'높이' 열다섯, '물' 아홉, '숨는 곳' 여덟, '모래' 여섯. 민결 그림의 모래 책상은 다른 다섯 장에도 작게 있었다. 선영 주무관이 화이트보드에 적는다. '높이, 물, 숨기, 모두 닿는 모래.'", "\"High\" fifteen, \"water\" nine, \"hiding spot\" eight, \"sand\" six. The sand table from Mingyeol's drawing turns up small in five others too. Seonyeong writes on the whiteboard: \"Height, water, hiding, sand everyone can reach.\""]],
       [["다수결대로 미끄럼틀만 크게 하자고 한다", "Say go with the majority and just make the slide big"], 0, ["선영 주무관이 고개를 끄덕이며 민결 그림을 떼어 서류철에 넣는다. 서류철이 탁 닫힌다.", "Seonyeong nods, takes down Mingyeol's drawing, and slips it into a folder. The folder snaps shut."]]]],
    [["설명회 날 경로당 어르신들이 먼저 와 있다. \"놀이터 넓히면 우리 그늘 벤치는 어디 가? 애들 소리에 낮잠도 못 자.\" 어르신 하나가 서른 해 된 등나무 벤치를 가리킨다. 아이 엄마들 쪽이 웅성거린다.", "On briefing day, the seniors arrive first. \"If you widen the playground, where does our shady bench go? We can't nap with the kids shrieking.\" One elder points to a thirty-year-old wisteria bench. A murmur rises from the parents' side."],
      [[["등나무 벤치를 놀이터 가장자리에 그대로 두고, 손주 지켜보는 자리로 만들자고 한다", "Propose keeping the wisteria bench at the playground's edge, as a spot to watch the grandkids"], 1, ["어르신이 팔짱을 푼다. \"손주 보는 자리라. 그건 괜찮네.\" 선영 주무관이 설계도 가장자리에 등나무를 그려 넣는다. 아이 하나가 소리친다. \"할머니, 거기서 나 미끄럼틀 타는 거 봐!\"", "The elder uncrosses their arms. \"A spot to watch the grandkids. That I can do.\" Seonyeong sketches the wisteria into the edge of the plan. A kid shouts, \"Grandma, watch me on the slide from there!\""]],
       ["friend", 1, ["친구가 학교 건축 동아리를 데려와 종이 모형을 만든다. 등나무 벤치, 비탈길, 모래 책상, 높은 미끄럼틀. 어르신들이 안경을 쓰고 모형 앞에 모인다. \"벤치가 여기 있네. 그럼 됐어.\"", "Your friend brings the campus architecture club, and they build a paper model: wisteria bench, ramp, sand table, tall slide. The seniors put on glasses and gather around it. \"The bench is right here. Then that's fine.\""]],
       [["어르신들은 놀이터를 안 쓰니 신경 쓰지 말자고 한다", "Say the seniors don't use the playground, so never mind them"], 0, ["어르신들이 설명회장을 나간다. 다음 날 구청에 민원 열두 건이 들어온다. 선영 주무관 책상에 서류가 쌓인다.", "The seniors walk out of the briefing. The next day, twelve complaints reach the district office. Paperwork piles up on Seonyeong's desk."]]]],
    [["선영 주무관 전화. \"예산이 모자라요. 높은 미끄럼틀, 물놀이, 모래 책상 셋 중 하나를 빼야 해요.\" 수화기 너머 한숨. \"제가 고르면 누군가는 서운하겠죠.\"", "A call from Seonyeong. \"We're short on budget. One of the three has to go: the tall slide, water play, or the sand table.\" A sigh down the line. \"Whatever I pick, someone will be let down.\""],
      [[["아이들을 놀이터에 모아 셋을 설명하고 직접 고르게 한다", "Gather the kids at the playground, explain the three, and let them choose"], 1, ["아이들이 한참 떠든다. 미끄럼틀파 대장이 손을 든다. \"모래 책상은 민결이 혼자 못 노는 거잖아. 그건 남겨.\" 투표 결과, 물놀이가 빠진다. 민결이 눈을 동그랗게 뜬다.", "The kids argue for a long time. The leader of the slide crew raises a hand. \"Without the sand table, Mingyeol can't play at all. Keep that.\" The vote drops water play. Mingyeol's eyes go round."]],
       [["물놀이는 빼는 대신 여름 한 달만 이동식 물놀이를 빌려 오자고 한다", "Drop water play, but borrow a portable splash pad for one month in summer"], 1, ["선영 주무관이 다른 구 공원과에 전화를 돌린다. \"팔월 한 달 빌려준대요.\" 미끄럼틀도, 모래 책상도 남는다. 아이들 쪽에서 환호가 터진다.", "Seonyeong calls around to other districts' parks departments. \"They'll lend us one for August.\" The slide and the sand table both stay. Cheers erupt from the kids."]],
       [["주무관님이 알아서 정하시라고 한다", "Tell Seonyeong to decide on their own"], 0, ["일주일 뒤 공고문. '모래 책상 제외.' 민결이 공고문 앞에서 휠체어 바퀴를 꽉 쥔다.", "A week later, a notice: \"Sand table removed.\" Mingyeol grips the wheelchair rims hard in front of it."]]]],
    [["봄, 새 놀이터 여는 날. 입구 턱이 사라지고 비탈길이 미끄럼틀 꼭대기까지 이어진다. 가장자리엔 등나무 벤치, 가운데엔 휠체어 높이 모래 책상. 선영 주무관이 가위를 든다. \"테이프는 누가 자를까요?\"", "Spring, opening day. The curb is gone and a ramp runs all the way to the top of the slide. The wisteria bench sits at the edge, a wheelchair-height sand table in the middle. Seonyeong holds up scissors. \"Who wants to cut the ribbon?\""],
      [[["민결과 등나무 벤치 어르신이 같이 자르게 한다", "Have Mingyeol and the elder from the wisteria bench cut it together"], 1, ["가위 하나에 손 둘. 테이프가 끊기자 아이들이 비탈길로 몰려간다. 민결이 처음으로 미끄럼틀 꼭대기에 선다. 등나무 벤치에서 어르신이 손을 흔든다. \"거기서 보니 어떠냐!\"", "Two hands on one pair of scissors. The ribbon parts and kids flood up the ramp. Mingyeol stands at the top of a slide for the first time. From the wisteria bench, the elder waves. \"How's the view up there?\""]],
       [["놀이터 입구 바닥에 아이들 그림 스물세 장을 타일로 구워 깔자고 한다", "Suggest firing the twenty-three drawings into tiles and laying them at the entrance"], 1, ["입구 바닥에 그림 타일이 깔린다. 하늘까지 닿는 미끄럼틀 열다섯, 모래 책상 하나. 민결이 바퀴로 자기 타일 위를 지나간다. 선영 주무관이 사진을 찍어 구청 소식지에 올린다. '아이들이 그린 놀이터.'", "Drawing tiles go down at the entrance: fifteen sky-high slides, one sand table. Mingyeol rolls over their own tile. Seonyeong snaps a photo for the district newsletter: \"The playground kids drew.\""]],
       [["사진만 찍고 먼저 간다", "Just take a photo and leave first"], 0, ["버스 창밖으로 놀이터가 멀어진다. 사진 속엔 테이프와 가위만 있다. 누가 잘랐는지는 모른다.", "The playground shrinks in the bus window. The photo shows only the ribbon and scissors. You don't know who cut it."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.play_tile) K.bag.ITEMS.play_tile = { ic: "📏", n: ["민결의 놀이터 타일", "Mingyeol's playground tile"], price: 0, buff: 10, d: ["관평동 새 놀이터 입구에 깔린 그림 타일 가운데 모래 책상 한 장의 작은 사본. 들고 있으면 10분 동안 XP +10%.", "A small copy of the sand-table tile among the drawings laid at the new Gwanpyeong playground entrance. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("pla:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("playdesign:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("📏 관평동 놀이터 미끄럼틀에 노란 공고가 붙었다.", "📏 A yellow notice goes up on the slide at a Gwanpyeong playground."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "playdesign"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("play_tile", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("아이들이 그린 놀이터", "The playground kids drew"));
      if (good) K.life?.add?.("social", 8);
      K.emit("playDesign", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "📏", color: "#86efac", t: L("아이들이 그린 놀이터", "The playground kids drew"), m: L(`${S.step + 1}/${N}장, 관평동 아파트 놀이터`, `Chapter ${S.step + 1}/${N}, Gwanpyeong apartment playground`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "playdesign"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("📏 아이들이 그린 놀이터", "📏 The playground kids drew"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관평동 놀이터 입구 바닥 그림 타일 위로 아이들이 비탈길을 달려 올라간다.", "Kids race up the ramp over the drawing tiles at the Gwanpyeong playground entrance."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평, 전민에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong or Jeonmin and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orpl:" + S.step + a) - mix("orpl:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "playdesign-done";
            p.append(el("p", null, res.gift ? L("민결이 작은 타일 하나를 내민다. \"선영 주무관님이 하나 더 구워 줬어. 이건 네 거.\"", "Mingyeol holds out a small tile. \"Seonyeong had an extra one fired. This one's yours.\"") : L("선영 주무관이 손을 흔든다. \"다음 놀이터 지을 때도 부를게요!\"", "Seonyeong waves. \"I'll call you for the next playground too!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.playDesign = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
