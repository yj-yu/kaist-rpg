/* campus-hedgehome.js: 🦔 고슴도치 집. 갈마동 오래된 빌라 1층에 혼자 사는 일흔여섯 태곤 할아버지(지어낸 인물)는 짝꿍이 떠난 뒤 십 년 동안 아무것도 버리지 못했다. 신문, 빈 병, 고장 난 선풍기가 현관까지 찼다. 2층 하예가 냄새 민원을 넣자 동 행정복지센터 부 주무관이 찾아오고, 할아버지는 가시를 세운다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 월평, 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 닫힌 현관, 2장 첫 상자, 3장 나르는 날, 4장 청소 업체 날짜, 5장 남길 선반. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 keepbox(남길 상자, 버프).
   이벤트 hedgeHome {step, good, done, warm}
   API: KRPG.hedgeHome = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.hedgehome.v1"  끄기 ?hedgehome=0, 시험 ?hedgehomeany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]hedgehome=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.hedgehome.v1", ANY = /[?&]hedgehomeany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["갈마동 빌라 1층 현관 앞. 문이 한 뼘만 열린다. 그 틈으로 묶은 신문 더미가 보인다. 태곤 할아버지가 말한다. \"또 민원이지? 내 집에 내 물건 있는 게 죄야?\" 계단 위에서 2층 하예가 내려다본다. 옆에 선 부 주무관이 서류철을 든다. \"어르신, 이번 달 안에 정리 안 되면...\" 문이 닫힌다.", "In front of a first-floor door in an old Galma-dong villa. The door opens a hand's width. Through the gap, bundled stacks of newspaper. Grandpa Taegon says, \"Another complaint? Is it a crime to keep my things in my own home?\" From the stairs above, Haye from the second floor looks down. Beside you, Officer Bu from the community center raises a folder. \"Grandpa, if this isn't cleared by the end of the month...\" The door shuts."],
      [[["부 주무관과 하예에게 오늘은 물러나자고 하고, 다음 날 혼자 가서 정리 이야기 없이 안부만 묻는다", "Ask Officer Bu and Haye to step back for today, then go alone the next day and just ask how Grandpa is, with no talk of cleaning"], 1, ["다음 날. 문이 한 뼘 열린다. \"치우라는 소리 하러 왔지?\" \"아니요. 그냥 왔어요.\" 할아버지가 한참 본다. 문이 두 뼘 열린다. 현관 신발장 위에 고장 난 라디오. 할아버지가 말한다. \"그거 우리 짝꿍이 쓰던 거야. 고치면 돼.\" 처음으로 버리지 못하는 이유 하나를 들었다.", "The next day. The door opens a hand's width. \"Here to tell me to clean up?\" \"No. Just came by.\" Grandpa looks at you a long while. The door opens two hands' width. On the shoe cabinet, a broken radio. Grandpa says, \"My partner used that. It just needs fixing.\" For the first time, you hear one reason Grandpa can't let go."]],
       [["하예에게 민원 대신 할아버지에게 쪽지를 써 보자고 한다. 무엇이 힘든지만, 짧게", "Suggest Haye write Grandpa a note instead of filing complaints, just saying briefly what's hard"], 1, ["하예가 쓴다. '할아버지, 2층 하예예요. 여름에 계단에 냄새가 올라와서 창문을 못 열어요. 같이 방법 찾고 싶어요.' 문틈에 끼운다. 이틀 뒤 하예 문 앞에 답이 있다. 신문 귀퉁이에 연필로. '냄새는 부엌일 거다. 미안하다.' 하예가 그 신문 조각을 버리지 않는다.", "Haye writes: \"Grandpa, it's Haye from the second floor. In summer the smell comes up the stairs and I can't open my windows. I'd like to figure this out together.\" The note goes in the door gap. Two days later there's a reply at Haye's door, penciled on the corner of a newspaper: \"The smell must be the kitchen. Sorry.\" Haye doesn't throw that scrap away."]],
       [["문이 열릴 때 발을 넣어 막고, 이대로면 강제로 치우게 된다고 분명히 말한다", "Put your foot in the door when it opens and say plainly that, at this rate, it'll be cleared by force"], 0, ["할아버지가 문을 민다. 발이 아프다. \"해 봐! 다 가져가 봐!\" 소리가 계단에 울린다. 그날 밤 현관 안쪽에서 무언가 끄는 소리가 오래 난다. 다음 날 보니 문 앞에 상자가 하나 더 쌓였다. 막아 둔 거다.", "Grandpa shoves the door. Your foot hurts. \"Go on! Take it all!\" The shout echoes up the stairs. That night, something gets dragged around inside the entrance for a long time. The next day there's one more box piled behind the door. A barricade."]]]],
    [["할아버지 부엌. 싱크대 위로 빈 병이 탑을 쌓았다. 부 주무관이 들려준 말이 떠오른다. 이런 집은 한꺼번에 다 치우면 몇 달 안에 다시 찬다고. 할아버지가 병 하나를 집는다. \"이것도 다 쓸 데가 있어.\"", "Grandpa's kitchen. Empty bottles stacked into a tower over the sink. You remember what Officer Bu said: homes like this, if you clear everything at once, fill right back up within months. Grandpa picks up a bottle. \"There's a use for every one of these.\""],
      [[["상자 세 개를 놓는다. 남길 것, 보낼 것, 아직 모르겠는 것. 고르는 건 할아버지가 한다", "Set out three boxes: keep, let go, and not sure yet. Grandpa does the choosing"], 1, ["첫날 '보낼 것' 상자엔 병 일곱 개. '모르겠는 것' 상자가 제일 무겁다. 할아버지가 말한다. \"모르겠는 건 버리는 거 아니지?\" \"아니요. 다음 주에 다시 봐요.\" 할아버지 손이 조금 빨라진다. 싱크대 한 칸이 보인다. 십 년 만에.", "On day one, the let-go box holds seven bottles. The not-sure box is the heaviest. Grandpa asks, \"Not sure doesn't mean thrown out, right?\" \"Right. We'll look again next week.\" Grandpa's hands speed up a little. One section of the sink is visible. For the first time in ten years."]],
       [["버리기 전에 병마다 쓸 데를 할아버지에게 물어보고, 쓸 데가 정해진 것만 남긴다", "Before anything goes, ask Grandpa what each bottle is for, and keep only the ones with a set use"], 1, ["\"이건 참기름 담을 거.\" 한 병. \"이건 꽃 꽂을 거.\" 한 병. 열 병째에서 할아버지가 웃는다. \"참기름을 열 병이나 짤 일은 없겠다.\" 쓸 데가 정해진 두 병만 창틀에 올라간다. 나머지는 할아버지 손으로 재활용 자루에 넣는다.", "\"This one's for sesame oil.\" One bottle. \"This one's for flowers.\" Another. At the tenth, Grandpa laughs. \"Guess I won't be pressing ten bottles of sesame oil.\" Only two bottles with a real use go up on the windowsill. Grandpa puts the rest in the recycling sack personally."]],
       [["할아버지가 외출한 사이 빨리 해치우려고 병을 다 내다 놓는다", "While Grandpa is out, quickly haul all the bottles outside to get it over with"], 0, ["할아버지가 돌아와 빈 싱크대를 본다. 말이 없다. 그리고 재활용장에 가서 병을 하나씩 다시 들고 온다. 밤 열한 시까지. 다음 날 문은 한 뼘도 안 열린다.", "Grandpa comes back and sees the empty sink. Says nothing. Then goes down to the recycling area and carries the bottles back, one by one, until 11 p.m. The next day the door doesn't open even a hand's width."]]]],
    [["나르는 날. '보낼 것' 상자가 거실에 스무 개. 빌라엔 엘리베이터가 없고 골목은 좁다. 할아버지가 상자마다 손을 얹는다. 들어서 나갈 때마다 할아버지가 문간까지 따라 나온다.", "Moving day. Twenty let-go boxes in the living room. No elevator, and the alley is narrow. Grandpa rests a hand on every box. Each time one goes out, Grandpa follows it to the doorway."],
      [[["상자 하나 나갈 때마다 할아버지에게 그 안에 든 것 이야기 하나를 듣고 나간다", "Before each box goes out, hear one story from Grandpa about something inside"], 1, ["신문 상자. \"이거 우리 동네 처음 지하철 놓인 날 거야.\" 그날 신문 한 장만 꺼내 남길 상자로 옮긴다. 나머지는 나간다. 상자 스무 개, 이야기 스무 개. 할아버지가 말한다. \"말로 하니까 들고 있을 필요가 없네.\"", "A newspaper box. \"This is from the day the subway first came to our neighborhood.\" Just that one page moves to the keep box. The rest go. Twenty boxes, twenty stories. Grandpa says, \"Once I've said it out loud, I don't need to hold onto it.\""]],
       ["friend", 1, ["친구가 골목 끝에 손수레를 받쳐 둔다. 당신이 문간에서 건네고 친구가 싣는다. 2층에서 하예도 내려와 계단 쪽을 맡는다. 할아버지가 처음으로 하예에게 말을 건다. \"냄새, 그동안 미안했다.\" 하예가 말한다. \"이제 창문 열면 할아버지 집 라디오 들리겠네요.\" 마지막 상자에서 셋이 박수를 친다.", "Your friend parks a hand cart at the end of the alley. You pass boxes from the doorway; your friend loads them. Haye comes down from the second floor and takes the stairs. For the first time, Grandpa speaks to Haye directly. \"Sorry about the smell all this time.\" Haye says, \"Now when I open my window, I'll hear your radio.\" At the last box, the three of you clap."]],
       [["시간이 오래 걸리니 할아버지에게 오늘은 경로당에 가 계시라고 한다", "It's taking forever, so suggest Grandpa spend the day at the senior center"], 0, ["할아버지가 간다. 상자는 금방 나간다. 저녁에 돌아온 할아버지가 빈 거실 가운데 선다. \"내 집이 아닌 것 같다.\" 그 주 동안 골목에서 주운 우산 일곱 개가 거실에 들어온다.", "Grandpa goes. The boxes go out fast. Back in the evening, Grandpa stands in the middle of the empty living room. \"Doesn't feel like my home.\" That week, seven umbrellas picked up in the alley come into the living room."]]]],
    [["부 주무관이 다시 온다. \"구청에서 청소 업체를 보내 이틀 만에 끝내 드릴 수 있어요. 무료예요. 날짜만 잡으면 돼요.\" 할아버지가 '모르겠는 것' 상자 쪽을 본다. 아직 열한 개.", "Officer Bu comes back. \"The district can send a cleaning crew and finish in two days. Free of charge. We just need a date.\" Grandpa looks at the not-sure boxes. Eleven left."],
      [[["업체는 부엌, 화장실 같은 위생 부분만 맡기고, 물건 고르기는 지금처럼 할아버지가 하자고 부 주무관과 나눈다", "Split it with Officer Bu: the crew handles only hygiene, the kitchen and bathroom, and Grandpa keeps doing the sorting as now"], 1, ["부 주무관이 서류에 줄을 긋고 다시 쓴다. '위생 정리만. 물품 분류는 본인.' 업체가 하루 만에 부엌 곰팡이와 화장실 배관을 끝낸다. 할아버지가 반짝이는 싱크대를 만져 본다. \"이건 좋네.\" 그리고 '모르겠는 것' 상자를 하나 연다.", "Officer Bu strikes a line through the form and rewrites it: \"Hygiene only. Sorting by resident.\" The crew finishes the kitchen mold and the bathroom pipes in a day. Grandpa touches the gleaming sink. \"Now that's nice.\" Then opens a not-sure box."]],
       [["부 주무관에게 정리 말고 다른 지원도 있는지 물어본다. 혼자 사시는 할아버지가 정말 필요한 것", "Ask Officer Bu what other support exists, beyond cleaning: what a grandpa living alone really needs"], 1, ["부 주무관이 목록을 편다. 주 한 번 안부 전화, 반찬 배달, 마음 건강 상담. 할아버지가 상담에서 멈춘다. \"내가 미쳤다는 거야?\" 부 주무관이 말한다. \"아니요. 십 년 동안 혼자 버티셨다는 거예요.\" 할아버지가 상담 칸에 이름을 쓴다. 천천히.", "Officer Bu spreads out a list: a weekly check-in call, side-dish delivery, mental health counseling. Grandpa stops at counseling. \"You're saying I'm crazy?\" Officer Bu says, \"No. I'm saying you held on alone for ten years.\" Grandpa writes their name in the counseling box. Slowly."]],
       [["무료로 이틀이면 끝나니 바로 다음 주로 날짜를 잡자고 한다", "It's free and done in two days, so book the crew for next week"], 0, ["업체가 온다. 이틀 뒤 집이 텅 빈다. '모르겠는 것' 상자 열한 개도 같이 나갔다. 할아버지가 부 주무관에게 묻는다. \"그 상자들은?\" 아무도 대답하지 못한다. 할아버지가 이불을 머리까지 덮는다.", "The crew comes. Two days later the home is bare. The eleven not-sure boxes went too. Grandpa asks Officer Bu, \"Those boxes?\" Nobody can answer. Grandpa pulls the blanket up over their head."]]]],
    [["마지막 '모르겠는 것' 상자. 맨 밑에 공책 한 권. 짝꿍의 가계부다. 마지막 장에 연필로 '태곤 씨 약 사기, 라디오 고치기.' 할아버지가 오래 앉아 있다. \"이걸 찾으려고 다 못 버린 건가 보다.\"", "The last not-sure box. At the bottom, a notebook: the partner's household account book. On the last page, in pencil: \"Buy Taegon's medicine. Fix the radio.\" Grandpa sits for a long time. \"Maybe I couldn't throw anything out because I was looking for this.\""],
      [[["거실에 선반 하나만 정해서, 남길 것은 그 선반에 다 올라갈 만큼만 두자고 한다. 고르는 건 할아버지", "Pick one shelf in the living room and agree that the keepers are whatever fits on it. Grandpa chooses"], 1, ["선반에 올라간 것. 가계부. 신문 한 장. 참기름 병, 꽃병. 그리고 고장 난 라디오. 할아버지가 말한다. \"라디오는 고쳐야지. 그게 짝꿍이 시킨 마지막 일이야.\" 선반이 꽉 찬다. 거실 바닥은 넓다.", "Up on the shelf: the account book. One newspaper page. The sesame oil bottle and the flower vase. And the broken radio. Grandpa says, \"The radio needs fixing. That's the last thing my partner asked me to do.\" The shelf is full. The living-room floor is wide open."]],
       [["라디오를 같이 들고 동네 수리점에 가서 고쳐 오고, 2층 하예도 부른다", "Carry the radio together to the neighborhood repair shop to get it fixed, and invite Haye from upstairs"], 1, ["수리점 사장님이 뒷판을 연다. 콘덴서 하나. 삼십 분. 할아버지 집 거실에 셋이 앉는다. 다이얼을 돌린다. 지지직 소리 뒤로 옛 노래. 할아버지가 따라 부른다. 하예가 말한다. \"제 방까지 다 들려요.\" 할아버지가 소리를 줄이지 않는다. 하예도 줄여 달라고 하지 않는다.", "The repair shop owner opens the back panel. One capacitor. Thirty minutes. The three of you sit in Grandpa's living room. The dial turns. Through the static, an old song. Grandpa sings along. Haye says, \"I can hear it all the way up in my room.\" Grandpa doesn't turn it down. Haye doesn't ask."]],
       [["추억은 사진으로 남기면 되니 공책도 라디오도 사진만 찍고 보내자고 한다", "Memories can live in photos, so suggest photographing the notebook and radio and letting them go"], 0, ["할아버지가 공책을 가슴에 안는다. \"사진은 냄새가 안 나.\" 그날 밤 할아버지는 '보낼 것' 상자에서 신문 묶음을 다시 꺼낸다. 다음 주 거실 구석에 상자 두 개가 다시 생겼다.", "Grandpa clutches the notebook to their chest. \"Photos don't smell like anything.\" That night Grandpa takes a bundle of newspapers back out of a let-go box. The next week, two boxes appear again in the corner of the living room."]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.keepbox) K.bag.ITEMS.keepbox = { ic: "🦔", n: ["남길 상자", "The keep box"], price: 0, buff: 10, d: ["태곤 할아버지가 건넨 빈 상자 하나. '진짜 남길 것만.' 들고 있으면 10분 동안 XP +10%.", "An empty box from Grandpa Taegon: \"Only what you truly keep.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("hed:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("hedgehome:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🦔 갈마동 빌라 1층, 문이 한 뼘만 열린다. 틈으로 신문 더미가 보인다. \"또 민원이지? 내 집에 내 물건 있는 게 죄야?\"", "🦔 A first-floor door in a Galma-dong villa opens a hand's width. Through the gap, stacks of newspaper. \"Another complaint? Is it a crime to keep my things in my own home?\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "hedgehome"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("keepbox", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("고슴도치 집", "The Hedgehog House"));
      if (good) K.life?.add?.("social", 8);
      K.emit("hedgeHome", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🦔", color: "#fde68a", t: L("고슴도치 집", "The Hedgehog House"), m: L(`${S.step + 1}/${N}장, 갈마동 오래된 빌라 1층`, `Chapter ${S.step + 1}/${N}, A first-floor unit in an old Galma-dong villa`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "hedgehome"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🦔 고슴도치 집", "🦔 The Hedgehog House"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갈마동 빌라 1층 창문이 열려 있다. 안에서 옛 노래가 흘러나오고, 2층 창문도 같이 열려 있다.", "The first-floor window of the Galma-dong villa is open. An old song drifts out, and the second-floor window is open too."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 월평, 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Wolpyeong or Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orhe:" + S.step + a) - mix("orhe:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "hedgehome-done";
            p.append(el("p", null, res.gift ? L("태곤 할아버지가 빈 상자 하나를 건넨다. \"진짜 남길 것만 넣어. 다 안 차도 돼.\"", "Grandpa Taegon hands over an empty box. \"Only what you truly keep. It doesn't have to fill up.\"") : L("태곤 할아버지가 라디오 소리를 조금 키운다. \"치우라는 말 대신 물어봐 줘서 고맙다.\"", "Grandpa Taegon turns the radio up a little. \"Thanks for asking instead of telling me to clean.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.hedgeHome = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
