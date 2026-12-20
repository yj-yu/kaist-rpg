/* campus-hearingaid.js: 🦻 덕순 할머니의 보청기. 가양동 경로당에서 대화가 안 들려 웃기만 하다 노래 교실도 그만둔 덕순 할머니(일흔여덟)가 손주 결혼식 축사를 맡게 되자, 보청기 센터 청각사 유진(모두 지어낸 인물)과 주인공이 소리를 다시 찾는 길을 함께 걷는 시내 이야기 다섯 장.
   - 버스로 용전, 가양(yongjeon-gayang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 웃기만 하는 할머니, 2장 서랍 속 보청기, 3장 시끄러운 식당, 4장 노래 교실, 5장 축사. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 toast_card(덕순 할머니 축사 카드, 버프).
   이벤트 hearingAid {step, good, done, warm}
   API: KRPG.hearingAid = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.hearingaid.v1"  끄기 ?hearingaid=0, 시험 ?hearingaidany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]hearingaid=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.hearingaid.v1", ANY = /[?&]hearingaidany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["가양동 경로당. 화투판 둘레에 웃음이 터지는데, 덕순 할머니는 한 박자 늦게 따라 웃는다. 누가 묻는다. \"덕순이, 손주 결혼식 언제라고?\" 할머니가 고개를 끄덕인다. \"응, 응. 날 좋지.\" 대답이 엇나간다. 할머니가 슬쩍 일어나 현관으로 간다.", "The Gayang-dong seniors' center. Laughter bursts around the card table, and Grandma Deoksun laughs a beat late. Someone asks, \"Deoksun, when's the grandkid's wedding?\" Grandma nods. \"Yes, yes. Nice weather.\" The answer misses. Grandma quietly gets up and heads for the door."],
      [[["현관까지 따라가 할머니 얼굴을 마주 보고 천천히 말을 건넨다", "Follow Grandma Deoksun to the door, face them, and speak slowly"], 1, ["할머니가 당신 입을 보며 대답한다. \"요새 다들 웅얼거려. 내 귀가 문제인 줄은 알아.\" 잠시 뒤 덧붙인다. \"손주가 결혼식에서 할미가 한마디 해 달래. 근데 남들 말이 안 들리는데 내가 무슨 말을 해.\"", "Grandma watches your lips as they answer. \"Everyone mumbles these days. I know it's my ears.\" After a moment: \"My grandkid wants me to say a few words at the wedding. But how can I speak when I can't hear anyone?\""]],
       [["경로당 사람들에게 덕순 할머니가 잘 못 들으시니 얼굴 보고 말하자고 부탁한다", "Ask the people at the center to face Grandma Deoksun when they talk, since hearing is hard"], 1, ["화투판 사람들이 서로를 본다. \"그랬어? 우린 덕순이가 삐친 줄 알았지.\" 다음 판부터 다들 할머니 쪽으로 몸을 돌린다. 할머니가 처음으로 제때 웃는다.", "The card players look at each other. \"Really? We thought Deoksun was sulking.\" From the next round, everyone turns toward Grandma. For the first time, Grandma laughs on cue."]],
       [["더 큰 소리로 말하면 된다고 한다", "Say people should just talk louder"], 0, ["누가 귀에 대고 소리친다. \"결혼식 언제냐고!\" 할머니가 움찔하고 얼굴이 빨개진다. \"소리 지르지 마. 내가 애야?\" 현관문이 닫힌다.", "Someone shouts right into Grandma's ear. \"I SAID WHEN'S THE WEDDING!\" Grandma flinches and goes red. \"Don't yell. Am I a child?\" The door closes."]]]],
    [["덕순 할머니 집 서랍. 이 년 전 맞춘 보청기가 상자째 들어 있다. \"끼면 삐 소리 나고 시끄러워서 못 끼겄어. 비싸기만 하고.\" 근처 보청기 센터 청각사 유진이 상자를 열어 본다. \"처음 맞춘 뒤 한 번도 조절을 안 하셨네요.\"", "A drawer in Grandma Deoksun's home. The hearing aids fitted two years ago are still in their box. \"They squeal and everything's too loud. Can't wear them. Expensive for nothing.\" Yujin, an audiologist from the nearby hearing center, opens the box. \"They've never been adjusted since the first fitting.\""],
      [[["유진과 할머니가 실제로 듣고 싶은 소리를 하나씩 적어 조절 목표를 정한다", "With Yujin, list the sounds Grandma actually wants to hear and set adjustment goals"], 1, ["할머니가 손가락을 꼽는다. \"화투판 농담, 손주 목소리, 노래 교실 반주.\" 유진이 소리를 조금씩 올리고 삐 소리를 잡는다. \"한 번에 다 하지 말고, 매주 조금씩요.\" 할머니가 끼고 나서 눈을 크게 뜬다. \"냉장고가 이렇게 시끄러웠어?\"", "Grandma counts on their fingers. \"Jokes at the card table, my grandkid's voice, the singing class piano.\" Yujin raises the levels bit by bit and tames the squeal. \"Not all at once. A little each week.\" Grandma puts them in and their eyes go wide. \"Was the fridge always this loud?\""]],
       [["하루 한 시간부터 끼는 연습표를 만들어 냉장고에 붙인다", "Make a practice chart starting at one hour a day and stick it on the fridge"], 1, ["표에 칸 서른 개. 첫 주 한 시간, 둘째 주 세 시간, 셋째 주 반나절. 할머니가 칸마다 동그라미를 친다. 열흘째 칸 옆에 삐뚤빼뚤 메모. '새소리 들림.'", "Thirty boxes on the chart. Week one: an hour. Week two: three hours. Week three: half a day. Grandma circles each box. Beside day ten, a wobbly note: \"Heard birds.\""]],
       [["안 맞으면 그냥 안 끼셔도 된다고 한다", "Say if they don't fit, Grandma doesn't have to wear them"], 0, ["할머니가 상자를 다시 서랍에 넣는다. \"그래, 늙으면 다 이래.\" 결혼식까지 석 달.", "Grandma puts the box back in the drawer. \"Right. This is just getting old.\" Three months to the wedding."]]]],
    [["한 달 뒤, 할머니와 경로당 사람들이 가양 시장 국밥집에 갔다. 그릇 소리, 텔레비전, 옆 테이블 웃음. 할머니가 보청기를 빼서 주머니에 넣는다. \"여기선 다 섞여서 아무것도 안 들려.\" 다시 웃기만 한다.", "A month later, Grandma and the seniors go to a gukbap place in Gayang market. Clattering bowls, a TV, laughter from the next table. Grandma pulls out the hearing aids and pockets them. \"Everything blends together here. I can't hear a thing.\" Back to just smiling."],
      [[["벽을 등지고 텔레비전에서 먼 자리로 옮기고, 말하는 사람이 할머니를 보고 말하게 한다", "Move to a seat with Grandma's back to the wall, away from the TV, and have speakers face Grandma"], 1, ["구석 자리로 옮긴다. 사장님이 텔레비전 소리를 줄여 준다. 할머니가 보청기를 다시 낀다. 옆 어르신이 할머니를 보고 말한다. \"손주 짝은 뭐 한대?\" 할머니가 바로 대답한다. \"버스 기사야. 듬직해.\"", "You move to a corner. The owner turns down the TV. Grandma puts the hearing aids back in. The elder beside them faces Grandma and asks, \"What does the grandkid's partner-to-be do?\" Grandma answers right away. \"Bus driver. Very steady.\""]],
       ["friend", 1, ["친구가 학교 음향 동아리를 데려와 경로당과 국밥집 소음을 휴대폰 앱으로 잰다. 국밥집 칠십오 데시벨, 구석 자리 육십. 대학생들이 '대화하기 좋은 자리' 표시를 만들어 국밥집 벽에 붙인다. 사장님이 웃는다. \"단골 자리 생겼네.\"", "Your friend brings the campus audio club to measure noise at the center and the gukbap place with a phone app. Seventy-five decibels in the restaurant, sixty in the corner. The students make a \"Good Seat for Conversation\" sign and stick it on the wall. The owner laughs. \"Now there's a regulars' corner.\""]],
       [["시끄러운 데선 원래 다 안 들린다고 넘긴다", "Shrug and say nobody can hear in noisy places"], 0, ["할머니가 국밥만 먹는다. 돌아오는 버스에서 보청기 상자를 만지작거린다. \"역시 서랍이 편해.\"", "Grandma just eats. On the bus home, Grandma fiddles with the hearing aid case. \"The drawer's easier after all.\""]]]],
    [["두 달째. 할머니가 그만뒀던 경로당 노래 교실 앞에서 망설인다. \"반주를 못 따라가서 그만뒀는데. 박자 놓치면 다들 쳐다봐.\" 안에서 '고향의 봄' 반주가 흘러나온다.", "Month two. Grandma hesitates outside the seniors' singing class they quit. \"I stopped because I couldn't follow the piano. Miss a beat and everyone stares.\" Inside, the accompaniment to \"Spring in My Hometown\" drifts out."],
      [[["노래 교실 선생님께 할머니를 피아노 옆 자리에 앉게 부탁한다", "Ask the singing teacher to seat Grandma right next to the piano"], 1, ["선생님이 의자 하나를 피아노 옆으로 옮긴다. 반주가 보청기로 또렷이 들어온다. 할머니가 첫 소절을 제때 부른다. 끝나고 선생님이 말한다. \"덕순 님 목소리가 원래 이렇게 맑았네요.\"", "The teacher moves a chair next to the piano. The accompaniment comes through the hearing aids clearly. Grandma sings the first line on time. Afterward the teacher says, \"Deoksun, your voice was always this clear?\""]],
       [["손주 결혼식 축가 겸 연습으로, 할머니 좋아하는 노래 한 곡을 집에서 같이 따라 불러 본다", "As practice for the wedding, sing one of Grandma's favorite songs together at home"], 1, ["휴대폰으로 반주를 틀고 둘이 부른다. 세 번째에 할머니가 박자를 맞춘다. \"이거 그이 살아 있을 때 둘이 부르던 거야.\" 노래가 끝나고 할머니가 보청기를 만진다. \"이게 있으니 내 목소리도 들리네.\"", "You play the backing track on a phone and sing together. On the third try, Grandma hits the beat. \"We used to sing this together, back when my partner was alive.\" When it ends, Grandma touches the hearing aids. \"With these, I can hear my own voice too.\""]],
       [["노래 교실은 다음에 가자고 한다", "Say maybe the singing class another time"], 0, ["할머니가 고개를 끄덕이고 돌아선다. 문 너머에서 노래가 끝까지 이어진다. 할머니는 끝까지 듣지 않는다.", "Grandma nods and turns away. The song carries on to the end behind the door. Grandma doesn't stay to hear it."]]]],
    [["결혼식 날, 용전동 예식장. 사회자가 말한다. \"할머님 축사가 있겠습니다.\" 덕순 할머니가 마이크 앞에 선다. 하객 이백 명의 웅성거림. 할머니가 보청기를 한 번 만지고, 당신 쪽을 본다.", "Wedding day, a hall in Yongjeon-dong. The emcee says, \"Now a few words from the grandmother.\" Grandma Deoksun steps up to the mic. Two hundred guests murmuring. Grandma touches the hearing aids once and looks your way."],
      [[["축사 첫 줄 '내 손주야, 내 말 들리니'를 큰 글씨 카드로 만들어 드린다", "Give Grandma a big-letter card with the opening line: \"My grandchild, can you hear me?\""], 1, ["할머니가 카드를 들고 읽는다. \"내 손주야, 내 말 들리니. 할미는 이제 네 말 다 들린다.\" 장내가 조용해진다. 손주가 눈물을 닦으며 크게 말한다. \"들려, 할머니!\" 할머니가 웃는다. 이번엔 한 박자도 늦지 않게.", "Grandma holds up the card and reads. \"My grandchild, can you hear me? Grandma can hear everything you say now.\" The hall goes quiet. The grandchild wipes tears and calls out, \"I hear you, Grandma!\" Grandma laughs, not a beat late this time."]],
       [["유진과 경로당 사람들이 맨 앞줄에 앉아 할머니가 보고 말할 얼굴이 되어 준다", "Have Yujin and the seniors sit in the front row so Grandma has familiar faces to speak to"], 1, ["맨 앞줄에 화투판 사람들과 유진. 할머니가 그 얼굴들을 보며 천천히 말한다. 노래 교실에서 배운 박자로. 축사가 끝나자 화투판 어르신이 제일 먼저 박수를 친다. \"덕순이 말 잘하네!\"", "In the front row: the card players and Yujin. Grandma looks at those faces and speaks slowly, with the rhythm learned in singing class. When it ends, the card-table elder is first to clap. \"Deoksun's got a way with words!\""]],
       [["사회자에게 짧게 대신 읽어 달라고 하자고 한다", "Suggest asking the emcee to read it for Grandma, briefly"], 0, ["사회자가 종이를 받아 빠르게 읽는다. 하객들이 박수를 친다. 할머니는 마이크 앞에서 내려와 맨 뒤 자리에 앉는다.", "The emcee takes the paper and reads it quickly. The guests applaud. Grandma steps down from the mic and sits in the very back row."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.toast_card) K.bag.ITEMS.toast_card = { ic: "🦻", n: ["덕순 할머니 축사 카드", "Grandma Deoksun's toast card"], price: 0, buff: 10, d: ["용전동 예식장에서 덕순 할머니가 들고 읽은 큰 글씨 축사 카드 사본. \"내 손주야, 내 말 들리니.\" 들고 있으면 10분 동안 XP +10%.", "A copy of the big-letter toast card Grandma Deoksun read at the Yongjeon-dong wedding hall: \"My grandchild, can you hear me?\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("hea:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("hearingaid:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🦻 가양동 경로당 화투판에서 덕순 할머니가 한 박자 늦게 웃는다.", "🦻 At the Gayang-dong seniors' center card table, Grandma Deoksun laughs a beat late."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "hearingaid"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("toast_card", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("덕순 할머니의 보청기", "Grandma Deoksun's hearing aids"));
      if (good) K.life?.add?.("social", 8);
      K.emit("hearingAid", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🦻", color: "#fbcfe8", t: L("덕순 할머니의 보청기", "Grandma Deoksun's hearing aids"), m: L(`${S.step + 1}/${N}장, 가양동 경로당`, `Chapter ${S.step + 1}/${N}, Gayang-dong seniors' center`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "hearingaid"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🦻 덕순 할머니의 보청기", "🦻 Grandma Deoksun's hearing aids"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("가양동 경로당 노래 교실 피아노 옆자리에서 덕순 할머니가 첫 소절을 제때 부른다.", "From the seat beside the piano at the Gayang singing class, Grandma Deoksun sings the first line right on time."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 용전, 가양에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yongjeon or Gayang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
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
            p.id = "hearingaid-done";
            p.append(el("p", null, res.gift ? L("덕순 할머니가 축사 카드 사본을 건넨다. \"이거 자네 몫이야. 내 말 들리지?\"", "Grandma Deoksun hands you a copy of the toast card. \"This one's yours. You can hear me, right?\"") : L("덕순 할머니가 보청기를 톡 친다. \"노래 교실 화요일이야. 와서 들어!\"", "Grandma Deoksun taps the hearing aids. \"Singing class is Tuesdays. Come listen!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.hearingAid = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
