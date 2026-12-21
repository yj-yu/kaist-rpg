/* campus-lastfarewell.js: 🤍 봉수 할아버지의 배웅. 가양동 원룸에서 혼자 살던 봉수 할아버지(지어낸 인물)가 세상을 떠나고, 찾아오는 가족이 없어 구청이 공영 장례를 치르게 된다. 세탁소 사장님, 편의점 알바생, 동네 사람들과 주인공이 "아무도 안 올" 장례에 배웅하러 가는 시내 이야기 다섯 장.
   - 버스로 용전 가양(yongjeon-gayang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 현관 안내문, 2장 동네가 기억하는 사람, 3장 사진 한 장, 4장 배웅하는 날, 5장 이웃 배웅 명단. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 farewell_ribbon(하얀 배웅 리본, 버프).
   이벤트 lastFarewell {step, good, done, warm}
   API: KRPG.lastFarewell = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.lastfarewell.v1"  끄기 ?lastfarewell=0, 시험 ?lastfarewellany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lastfarewell=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.lastfarewell.v1", ANY = /[?&]lastfarewellany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["가양동 원룸 건물 현관에 종이 한 장. '이 건물 2층에 사시던 분이 돌아가셨습니다. 연고자가 없어 구에서 공영 장례를 치릅니다. 목요일 오전 열 시.' 그 옆 버스 정류장 의자는 봉수 할아버지가 매일 아침 앉아 버스를 세던 자리다. 세탁소 사장님이 안내문 앞에서 혀를 찬다. \"아무도 안 가겠지.\"", "A sheet of paper at the entrance of a Gayang-dong studio building: \"A resident of the second floor has passed away. With no next of kin, the district will hold a public funeral. Thursday, 10 a.m.\" Beside it, the bus stop bench where Grandpa Bongsu sat every morning counting buses. The dry cleaner stops in front of the notice and clicks their tongue. \"Nobody'll go, I bet.\""],
      [[["구청 담당 직원에게 전화해, 이웃도 장례에 갈 수 있는지 묻는다", "Call the district office and ask whether neighbors can attend the funeral"], 1, ["담당 직원 목소리가 밝아진다. \"그럼요. 오시면 정말 좋죠. 보통은 저 혼자예요.\" 직원이 장소와 시간을 문자로 보내 준다. 세탁소 사장님이 그 문자를 들여다본다. \"직원 혼자라고? 그럼 나도 가야지.\"", "The caseworker's voice brightens. \"Of course. It'd mean a lot. Usually it's just me.\" They text you the place and time. The dry cleaner peers at the text. \"Just the caseworker, alone? Then I'm going.\""]],
       [["동네 가게들을 돌며 봉수 할아버지를 아는 사람이 있는지 물어보자고 한다", "Suggest going around the local shops to ask who knew Grandpa Bongsu"], 1, ["편의점 알바생이 말한다. \"매일 아침 일곱 시에 흰 우유 하나. 계산할 때마다 '수고해' 하셨어요.\" 세탁소 사장님이 덧붙인다. \"와이셔츠 한 장을 이십 년 맡기셨지. 꼭 금요일에.\" 모르는 줄 알았던 사람을 다들 조금씩 알고 있다.", "The convenience store worker says, \"One carton of white milk every morning at seven. At the till, Grandpa Bongsu always said, 'Thanks for your hard work.'\" The dry cleaner adds, \"Brought me the same dress shirt for twenty years. Always on Fridays.\" Everyone who thought they didn't know Grandpa Bongsu knew a little."]],
       [["가족도 아닌데 우리가 나설 일은 아니라고 한다", "Say it's not our place since we're not family"], 0, ["세탁소 사장님이 고개를 끄덕이고 안내문 앞을 떠난다. 목요일 오전, 화장장 작은 방에는 구청 직원 한 사람만 서 있다. 정류장 의자 위에 흰 우유 한 팩이 누구의 것인지 모르게 놓여 있다.", "The dry cleaner nods and walks off. Thursday morning, in a small room at the crematorium, only the caseworker stands. On the bus stop bench, a carton of white milk sits, left by no one knows who."]]]],
    [["정류장 의자에 동네 사람 다섯이 모인다. 세탁소 사장님, 편의점 알바생, 폐지 줍는 할머니, 버스 기사 하나, 그리고 주인공. 다들 봉수 할아버지를 조금씩 안다. 근데 이름 말고는 아무것도 모른다. \"고향이 어디셨지?\" 아무도 대답을 못 한다.", "Five neighbors gather at the bus stop bench: the dry cleaner, the convenience store worker, a grandma who collects scrap paper, a bus driver, and you. Each knew Grandpa Bongsu a little. But nobody knows anything beyond the name. \"Where was Grandpa Bongsu from?\" No one can answer."],
      [[["각자 아는 장면을 한 줄씩 종이에 적어 모아 보자고 한다", "Suggest each person write one scene they remember on paper, and collect them"], 1, ["종이가 다섯 장 모인다. '흰 우유, 수고해.' '금요일 와이셔츠.' '폐지 수레 밀어 주던 손.' '맨 앞자리, 내릴 때 꼭 고맙다고.' '정류장에서 버스 번호 세던 아침.' 한데 놓고 보니 한 사람이 보인다. 버스 기사가 코를 훌쩍인다.", "Five slips: \"White milk, 'thanks for your hard work.'\" \"Friday shirt.\" \"The hands that pushed my scrap cart.\" \"Front seat, always said thank you getting off.\" \"Mornings counting bus numbers at the stop.\" Laid side by side, they show a person. The bus driver sniffles."]],
       [["구청 직원에게 할아버지 방에서 나온 물건 중 이웃이 알아볼 만한 게 있는지 여쭤본다", "Ask the caseworker if anything from Grandpa Bongsu's room might be something neighbors would recognize"], 1, ["직원이 사진 한 장을 보낸다. 창틀 위 작은 수첩. 버스 번호와 시각이 빼곡하다. '102번 7:14, 기사님 웃음.' 버스 기사가 화면을 들여다본다. \"이거 나야. 내가 웃었다고 적어 놨네.\"", "The caseworker sends a photo: a small notebook on the windowsill, packed with bus numbers and times. \"Bus 102, 7:14, driver smiled.\" The bus driver stares at the screen. \"That's me. Wrote down that I smiled.\""]],
       [["주민센터에 신상 기록을 떼어 달라고 해서 가족을 찾아보자고 한다", "Suggest asking the community center for Grandpa Bongsu's records to track down family"], 0, ["주민센터 창구가 고개를 젓는다. \"남의 개인정보는 못 드려요.\" 다섯은 정류장에 앉아 휴대폰만 본다. 이야기는 아무것도 모인 게 없다.", "The community center clerk shakes their head. \"We can't give out someone else's personal records.\" The five of you sit at the stop staring at your phones. No stories got gathered."]]]],
    [["장례 이틀 전. 구청 직원이 말한다. \"영정 사진이 없어요. 신분증 사진은 너무 오래돼서요.\" 빈 액자를 두면 그날 자리가 너무 쓸쓸할 거라고, 세탁소 사장님이 말한다.", "Two days before the funeral, the caseworker says, \"There's no portrait. The ID photo is decades old.\" An empty frame would make the room too lonely, the dry cleaner says."],
      [[["동네 사람들 휴대폰 사진을 다 뒤져서 할아버지가 찍힌 장면을 찾아보자고 한다", "Suggest searching everyone's phone photos for a shot of Grandpa Bongsu"], 1, ["버스 기사의 휴대폰에서 찾는다. 작년 봄 정류장 벚꽃을 찍은 사진, 구석 의자에 봉수 할아버지가 흰 우유를 들고 웃고 있다. 확대하니 흐릿하다. 그래도 웃는 얼굴이다. 세탁소 사장님이 말한다. \"이거면 됐어. 이게 봉수 할아버지야.\" 다들 그 말에 고개를 끄덕인다.", "It turns up on the bus driver's phone: last spring, a photo of cherry blossoms at the stop, and in the corner, Grandpa Bongsu on the bench, smiling with a carton of milk. Zoomed in it's blurry, but it's a smile. The dry cleaner says, \"This is enough. This is Grandpa Bongsu.\" Everyone nods."]],
       ["friend", 1, ["친구가 흐릿한 사진을 보며 연필로 초상을 그린다. 이틀 밤. 수첩에 적힌 버스 번호 '102'를 그림 아래 작게 넣는다. 그림을 본 편의점 알바생이 말한다. \"눈이 똑같아요. '수고해' 할 때 그 눈.\"", "Your friend works from the blurry photo and draws a pencil portrait, two nights straight, with \"102\" from the notebook written small at the bottom. The convenience store worker looks and says, \"The eyes are exactly right. The same eyes as at the till, saying 'thanks for your hard work.'\""]],
       [["사진이 없으면 그냥 이름만 써 두면 된다고 한다", "Say if there's no photo, just put the name up"], 0, ["흰 종이에 이름 석 자. 장례 날 그 종이 앞에서 다들 어디를 봐야 할지 모른다. 폐지 줍는 할머니가 혼잣말한다. \"얼굴이라도 봤으면.\"", "Three syllables of a name on white paper. On the day, nobody knows where to look. The grandma who collects scrap mutters, \"If only we could see that face.\""]]]],
    [["목요일 오전 열 시, 화장장 작은 방. 구청 직원, 세탁소 사장님, 편의점 알바생, 폐지 줍는 할머니, 버스 기사, 주인공, 그리고 정류장에서 소식을 들은 이웃 몇. 열한 명이다. 직원이 놀라서 의자를 더 가져온다. 순서지엔 '조사: 없음'이라고 적혀 있다.", "Thursday, 10 a.m., a small room at the crematorium: the caseworker, the dry cleaner, the convenience store worker, the scrap-collecting grandma, the bus driver, you, and a few neighbors who heard at the bus stop. Eleven people. The caseworker, astonished, brings more chairs. The program reads, \"Eulogy: none.\""],
      [[["다섯이 모은 종이 쪽지를 한 사람씩 한 줄씩 소리 내어 읽자고 한다", "Suggest each person read one line aloud from the slips you collected"], 1, ["\"흰 우유, 수고해.\" \"금요일 와이셔츠.\" \"폐지 수레 밀어 주던 손.\" \"내릴 때 꼭 고맙다고.\" 마지막은 주인공이다. \"정류장에서 버스 번호 세던 아침.\" 한 줄씩 다섯 줄. 구청 직원이 순서지의 '없음'에 줄을 긋는다.", "\"White milk, thanks for your hard work.\" \"Friday shirt.\" \"The hands that pushed my scrap cart.\" \"Always said thank you getting off.\" You read last: \"Mornings counting buses at the stop.\" Five lines, one each. The caseworker draws a line through \"none\" on the program."]],
       [["버스 기사가 수첩의 '102번 7:14, 기사님 웃음' 줄을 읽게 한다", "Have the bus driver read the notebook line, \"Bus 102, 7:14, driver smiled\""], 1, ["버스 기사가 수첩 사진을 보며 읽는다. \"백이 번, 일곱 시 십사 분, 기사님 웃음.\" 목이 멘다. \"내일부터 일곱 시 십사 분에 그 정류장 지날 때, 한 번 웃고 지나가겠습니다.\" 방 안이 조용히 웃는다.", "The bus driver reads from the photo: \"Bus 102, 7:14, driver smiled.\" Their voice catches. \"From tomorrow, every time I pass that stop at 7:14, I'll smile once going by.\" The room laughs softly."]],
       [["모르는 사이였으니 조용히 묵념만 하고 나오자고 한다", "Say since we didn't really know Grandpa Bongsu, just bow silently and leave"], 0, ["일 분 묵념. 열한 명이 고개를 숙였다가 하나둘 나간다. 순서지의 '조사: 없음'은 그대로다. 버스 기사가 주머니 속 수첩 사진을 꺼냈다가 다시 넣는다.", "One minute of silence. Eleven heads bow, then people trickle out. \"Eulogy: none\" stays on the program. The bus driver takes out the notebook photo, then puts it back."]]]],
    [["한 달 뒤, 정류장 의자. 구청 직원이 찾아온다. \"그날 이후로 저희 구에서 이웃이 오는 공영 장례가 처음 생겼어요. 다른 동에서도 물어봐요. 어떻게 했냐고.\" 의자 위엔 누가 놓았는지 흰 우유 한 팩.", "A month later, the bus stop bench. The caseworker comes by. \"Since that day, our district has had its first public funerals that neighbors attend. Other neighborhoods are asking how you did it.\" On the bench, a carton of white milk, left by someone."],
      [[["정류장 게시판에 '이웃 배웅 명단'을 붙여, 다음에 연락 받고 갈 사람 이름을 적게 하자고 한다", "Suggest posting a \"neighbor farewell list\" on the stop's board, where people sign up to be called next time"], 1, ["첫날 이름이 일곱. 일주일 뒤 열아홉. 맨 위에 세탁소 사장님 글씨. '금요일 빼고 다 됨.' 구청 직원이 명단을 사진으로 찍는다. \"이거 다른 동에도 보여 줘도 돼요?\"", "Seven names the first day. Nineteen a week later. At the top, the dry cleaner's handwriting: \"Any day but Fridays.\" The caseworker photographs the list. \"Can I show this to other neighborhoods?\""]],
       [["정류장 의자에 작은 판을 달자고 한다. '봉수 할아버지가 매일 아침 버스를 세던 자리'", "Suggest a small plaque on the bench: \"Where Grandpa Bongsu counted buses every morning\""], 1, ["판이 달린 다음 날 아침, 처음 보는 아이 하나가 의자에 앉아 버스 번호를 센다. \"백이, 오, 백이.\" 일곱 시 십사 분, 102번 버스 기사가 창 너머로 웃고 지나간다.", "The morning after the plaque goes up, a kid you've never seen sits on the bench counting bus numbers. \"102, 5, 102.\" At 7:14 the driver of bus 102 smiles through the window going by."]],
       [["이제 다 끝났으니 정류장 의자의 흰 우유는 치우자고 한다", "Say it's over now, so clear away the milk on the bench"], 0, ["우유 팩을 치운다. 다음 날 또 한 팩이 놓인다. 다시 치운다. 그다음 날부터는 아무것도 놓이지 않는다. 정류장 의자는 그냥 의자가 된다.", "You clear the carton away. The next day another appears. You clear it again. After that, nothing is left. The bench becomes just a bench."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.farewell_ribbon) K.bag.ITEMS.farewell_ribbon = { ic: "🤍", n: ["하얀 배웅 리본", "White farewell ribbon"], price: 0, buff: 10, d: ["봉수 할아버지 배웅 날 열한 명이 가슴에 단 하얀 리본. 들고 있으면 10분 동안 XP +10%.", "The white ribbon eleven neighbors wore the day they saw Grandpa Bongsu off. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("las:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("lastfarewell:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🤍 가양동 원룸 현관에 안내문 한 장. 연고자 없이 떠난 봉수 할아버지의 공영 장례가 목요일에 열린다.", "🤍 A notice at a Gayang-dong studio building: a public funeral on Thursday for Grandpa Bongsu, who passed with no next of kin."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "lastfarewell"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("farewell_ribbon", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("봉수 할아버지의 배웅", "Seeing Grandpa Bongsu Off"));
      if (good) K.life?.add?.("social", 8);
      K.emit("lastFarewell", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🤍", color: "#e0f2fe", t: L("봉수 할아버지의 배웅", "Seeing Grandpa Bongsu Off"), m: L(`${S.step + 1}/${N}장, 가양동 버스 정류장`, `Chapter ${S.step + 1}/${N}, A Gayang-dong bus stop`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lastfarewell"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🤍 봉수 할아버지의 배웅", "🤍 Seeing Grandpa Bongsu Off"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("가양동 정류장 의자에 작은 판. \"봉수 할아버지가 매일 아침 버스를 세던 자리.\" 게시판엔 이웃 배웅 명단이 붙어 있다.", "A small plaque on the Gayang-dong bus stop bench: \"Where Grandpa Bongsu counted buses every morning.\" The neighbor farewell list hangs on the board."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 용전 가양에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yongjeon-Gayang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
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
            p.id = "lastfarewell-done";
            p.append(el("p", null, res.gift ? L("구청 직원이 하얀 리본 하나를 건넨다. \"그날 단 거예요. 간직하세요. 다음에 또 같이 가요.\"", "The caseworker hands you a white ribbon. \"The one you wore that day. Keep it. Let's go together next time too.\"") : L("세탁소 사장님이 흰 우유 한 팩을 건넨다. \"봉수 할아버지 거. 일곱 시에 마셔.\"", "The dry cleaner hands you a carton of white milk. \"For Grandpa Bongsu. Drink it at seven.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.lastFarewell = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
