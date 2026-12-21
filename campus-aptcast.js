/* campus-aptcast.js: 🫗 서른 개 화분의 여름. 갈마동 오래된 아파트에 혼자 사는 정순 할머니가 무릎 수술로 삼 주 입원하게 되자, 베란다 화분 서른 개를 걱정한다. 중학생 승재, 관리사무소 막례 소장(모두 지어낸 인물)과 주인공이 이웃 물 당번을 꾸려 화분을 지키는 시내 이야기 다섯 장. (모듈 이름 aptcast는 처음 쓰던 이름 그대로 둠)
   - 버스로 월평, 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 베란다 정글, 2장 열쇠, 3장 물 당번표, 4장 노란 잎, 5장 돌아온 날. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 cast_script(꺾꽂이 화분, 버프).
   이벤트 aptCast {step, good, done, warm}
   API: KRPG.aptCast = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.aptcast.v1"  끄기 ?aptcast=0, 시험 ?aptcastany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]aptcast=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.aptcast.v1", ANY = /[?&]aptcastany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["갈마동 오래된 아파트 3층 베란다. 화분이 서른 개. 고무나무, 제라늄, 다육 열둘, 고추 모종. 정순 할머니가 물뿌리개를 들고 한숨 쉰다. \"내일 무릎 수술이야. 삼 주 입원. 얘들은 어쩌나. 이십 년 키운 것도 있는데.\"", "A third-floor balcony in an old Galma-dong apartment. Thirty pots: a rubber tree, geraniums, twelve succulents, pepper seedlings. Grandma Jeongsun holds a watering can and sighs. \"Knee surgery tomorrow. Three weeks in the hospital. What about these? Some I've raised for twenty years.\""],
      [[["할머니께 화분마다 물 주는 버릇을 하나씩 불러 달라고 해서 받아 적는다", "Ask Grandma to go through each pot's watering habits, and write them down"], 1, ["\"고무나무는 흙 겉이 마르면. 다육이는 열흘에 한 번, 절대 많이 주지 마. 제라늄은 잎에 물 닿으면 싫어해.\" 공책 두 장이 찬다. 할머니가 웃는다. \"내가 이걸 다 외우고 있었네.\"", "\"Rubber tree when the topsoil's dry. Succulents once every ten days, never too much. Geraniums hate water on their leaves.\" Two notebook pages fill up. Grandma laughs. \"I had all this memorized.\""]],
       [["같은 동 이웃 몇 집에 물 당번을 나눠 맡아 줄 수 있는지 물어보자고 한다", "Suggest asking a few neighbors in the building if they'd share watering shifts"], 1, ["302호는 출장이 잦아 안 되고, 501호 대학원생은 된다고 한다. 2층 승재가 손을 든다. \"저 방학이에요. 매일 돼요.\" 할머니가 놀란다. \"우리 동에 이렇게 사람이 많았나.\"", "302 travels too much, but the grad student in 501 says yes. Seungjae from the second floor raises a hand. \"I'm on break. I can do every day.\" Grandma is surprised. \"Were there always this many people in our building?\""]],
       [["삼 주면 길으니 아까운 것만 남기고 나머진 나눠 주자고 한다", "Say three weeks is long, so keep only the precious ones and give the rest away"], 0, ["할머니가 화분을 하나씩 내려다본다. \"다 아까워.\" 결국 아무것도 정하지 못하고 입원한다. 이 주 뒤 베란다 화분 절반이 말라 있다.", "Grandma looks down at each pot. \"They're all precious.\" Nothing gets decided before the hospital. Two weeks later, half the balcony is dried out."]]]],
    [["문제는 열쇠다. 할머니가 망설인다. \"남한테 열쇠 주는 건 좀...\" 혼자 산 지 십오 년. 집 안을 남이 드나드는 게 낯설다. 승재가 눈치를 본다.", "The problem is the key. Grandma hesitates. \"Giving someone my key...\" Fifteen years living alone. Strangers coming in and out feels odd. Seungjae watches Grandma's face."],
      [[["막례 소장께 부탁해 화분을 관리사무소 옆 쉼터 선반으로 옮겨 두자고 한다", "Suggest asking Manager Mangnye to let the pots move to the shelves by the management office lounge"], 1, ["막례 소장이 쉼터 창가를 비워 준다. \"햇빛은 여기가 더 좋아요.\" 승재와 501호가 화분 서른 개를 엘리베이터로 나른다. 할머니 집 열쇠는 할머니 주머니에 그대로. 할머니가 안심한다.", "Manager Mangnye clears the lounge windowsill. \"The sun's better here anyway.\" Seungjae and the 501 grad student carry thirty pots down in the elevator. Grandma's key stays in Grandma's pocket. Grandma relaxes."]],
       [["할머니가 믿는 한 집에만 열쇠를 맡기고, 들어간 날짜와 시간을 현관 공책에 적게 하자고 한다", "Suggest leaving the key with just one household Grandma trusts, logging every visit in a notebook by the door"], 1, ["할머니가 승재네를 고른다. 현관 신발장 위에 공책 하나. '7월 3일 오후 5시, 승재, 물 줌, 창문 닫음.' 할머니가 병원에서 사진으로 공책을 받아 본다. \"창문까지 닫았네. 잘했다.\"", "Grandma picks Seungjae's family. A notebook on the shoe cabinet: \"July 3, 5 p.m., Seungjae, watered, closed window.\" Grandma gets photos of the notebook in the hospital. \"Even closed the window. Good job.\""]],
       [["열쇠를 현관 매트 밑에 두고 당번 모두에게 알려 두자고 한다", "Suggest leaving the key under the doormat and telling everyone on the rota"], 0, ["사흘째, 열쇠가 매트 밑에 없다. 누가 가져갔는지 모른다. 할머니가 병원에서 전화로 열쇠공을 부른다. 화분 이야기는 거기서 멈춘다.", "Day three, the key isn't under the mat. No one knows who took it. From the hospital, Grandma calls a locksmith. That's the end of the plant plan."]]]],
    [["화분 서른 개, 물 주는 법은 서른 가지. 당번은 셋. 첫 주말, 501호가 승재에게 묻는다. \"이건 열흘에 한 번이라던 거 맞지? 어제 줬나?\" 아무도 모른다.", "Thirty pots, thirty ways to water. Three people on the rota. On the first weekend, 501 asks Seungjae, \"This is the once-every-ten-days one, right? Did someone water it yesterday?\" Nobody knows."],
      [[["승재가 화분마다 이름표를 달고, 물 준 날 스티커를 붙이는 칸을 만들게 한다", "Have Seungjae tag every pot, with a box for a sticker on each watering day"], 1, ["화분마다 작은 판. '고무나무: 흙 마르면. 다육3: 열흘. 제라늄: 잎 말고 흙.' 아래 칸에 스티커. 파랑은 물, 노랑은 살펴만 봄. 일주일 뒤 스티커가 줄줄이. 501호가 웃는다. \"이제 안 헷갈리네요.\"", "A small tag for each pot: \"Rubber tree: when dry. Succulent 3: every ten days. Geranium: soil not leaves.\" Stickers in the box below: blue for watered, yellow for checked only. A week later the stickers line up. 501 laughs. \"No more confusion.\""]],
       ["friend", 1, ["친구가 학교 식물 동아리 둘을 데려온다. 둘은 흙 손가락 검사를 알려 준다. 손가락 한 마디 넣어 보고 마르면 물. 다육이 화분엔 나무젓가락을 꽂아 두고, 젓가락이 젖어 나오면 안 준다. 승재가 젓가락을 서른 개 꽂는다.", "Your friend brings two people from the campus plant club. They teach the finger test: one knuckle into the soil, water only if dry. For the succulents, a wooden chopstick goes in; if it comes out damp, no water. Seungjae plants thirty chopsticks."]],
       [["헷갈리면 그냥 매일 다 조금씩 주면 된다고 한다", "Say if in doubt, just give everything a little every day"], 0, ["열흘 뒤 다육이 넷이 물러 터진다. 뿌리가 썩었다. 501호가 사진을 찍어 할머니에게 보낸다. 답장이 없다. 다음 날 할머니 문자. '괜찮아. 내가 미리 말했어야지.'", "Ten days later four succulents turn to mush. The roots rotted. 501 sends a photo to Grandma. No reply. The next day Grandma texts: \"It's alright. I should have told you sooner.\""]]]],
    [["장마. 쉼터 창가 고무나무 잎이 노랗게 변한다. 고추 모종엔 하얀 가루. 승재가 당황한다. \"우리가 뭘 잘못했나 봐요.\" 할머니 퇴원까지 아직 열흘.", "Monsoon season. The rubber tree's leaves turn yellow by the lounge window. White powder on the pepper seedlings. Seungjae panics. \"We must've done something wrong.\" Ten days until Grandma comes home."],
      [[["병원에 있는 할머니와 영상 통화로 잎을 보여 드리고 여쭤보자고 한다", "Suggest a video call to Grandma in the hospital to show the leaves and ask"], 1, ["할머니가 화면 가까이 얼굴을 댄다. \"아이고, 그건 해가 모자라서 그래. 창가 쪽으로 돌려 줘. 고추는 우유 탄 물을 뿌려.\" 승재가 받아 적는다. 통화 끝에 할머니가 말한다. \"얘들 덕분에 너희 얼굴도 보네.\"", "Grandma leans close to the screen. \"Oh, that's too little sun. Turn it toward the window. For the peppers, spray water with a bit of milk in it.\" Seungjae writes it down. As the call ends, Grandma says, \"Thanks to these plants, I get to see your faces too.\""]],
       [["시든 다육이와 하얀 가루 모종을 따로 떼어 놓아 다른 화분에 옮지 않게 하자고 한다", "Suggest separating the wilting succulents and the powdery seedlings so nothing spreads"], 1, ["막례 소장이 빈 상자를 하나 내준다. '아픈 화분'이라고 승재가 적는다. 다른 화분은 멀쩡하다. 사흘 뒤 고추 모종 하나가 새 잎을 낸다. 승재가 사진을 할머니께 보낸다. 답장은 하트 다섯 개.", "Manager Mangnye offers an empty crate. Seungjae labels it \"Sick pots.\" The rest stay healthy. Three days later a pepper seedling puts out a new leaf. Seungjae sends Grandma a photo. The reply: five hearts."]],
       [["시든 건 어차피 못 살리니 할머니 오시기 전에 버리자고 한다", "Say the wilting ones are goners, so throw them out before Grandma's back"], 0, ["승재가 머뭇거리다 화분 셋을 버린다. 그중 하나가 이십 년 된 제라늄이었다. 할머니가 돌아와 빈자리를 본다. 아무 말 하지 않는다.", "Seungjae hesitates, then throws out three pots. One was the twenty-year-old geranium. Grandma comes home and sees the empty spot. Says nothing."]]]],
    [["퇴원 날. 정순 할머니가 지팡이를 짚고 쉼터에 들어선다. 화분 스물여덟이 창가에 서 있다. 그런데 쉼터 사람들이 아쉬워한다. 경비원이 말한다. \"여기 화분 있어서 좋았는데.\" 501호도 고개를 끄덕인다.", "Discharge day. Grandma Jeongsun walks into the lounge with a cane. Twenty-eight pots stand by the window. But the lounge regulars are sad to see them go. The guard says, \"It was nice having plants here.\" 501 nods too."],
      [[["할머니가 물 당번들에게 꺾꽂이 화분을 하나씩 나눠 주고, 몇 개는 쉼터에 남기게 한다", "Have Grandma give each waterer a cutting in a pot, and leave a few in the lounge"], 1, ["할머니가 고무나무 가지를 잘라 작은 화분 다섯에 꽂는다. 승재, 501호, 막례 소장, 경비원, 그리고 주인공. 쉼터 창가엔 제라늄 둘이 남는다. 이름표엔 할머니 글씨. '물은 흙에, 잎 말고.'", "Grandma cuts rubber tree branches into five small pots: for Seungjae, 501, Manager Mangnye, the guard, and you. Two geraniums stay on the lounge windowsill, tagged in Grandma's handwriting: \"Water the soil, not the leaves.\""]],
       [["쉼터 선반을 이웃 누구나 집 비울 때 화분을 맡기는 선반으로 이어 가자고 한다", "Suggest keeping the lounge shelf as a place where any neighbor can leave plants while away"], 1, ["선반 위에 판. '화분 맡김 선반. 이름표와 물 주는 법 적어 두세요. 당번표는 옆에.' 첫 손님은 출장 가는 302호의 몬스테라. 승재가 당번표 맨 위에 이름을 적는다. 정순 할머니가 그 아래에 적는다.", "A sign above the shelf: \"Plant-sitting shelf. Leave a tag and watering notes. Rota alongside.\" First guest: a monstera from 302, off on a business trip. Seungjae writes their name at the top of the rota. Grandma Jeongsun writes theirs below."]],
       [["화분은 다 할머니 집으로 돌려놓고 쉼터 선반은 치우자고 한다", "Say move all the pots back to Grandma's and clear the lounge shelf"], 0, ["화분 스물여덟이 3층 베란다로 돌아간다. 쉼터 창가가 텅 빈다. 승재는 이제 할머니 집에 갈 일이 없다. 할머니는 다시 혼자 물을 준다.", "Twenty-eight pots go back to the third-floor balcony. The lounge windowsill is bare. Seungjae has no reason to visit anymore. Grandma waters alone again."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.cast_script) K.bag.ITEMS.cast_script = { ic: "🫗", n: ["꺾꽂이 화분", "A potted cutting"], price: 0, buff: 10, d: ["정순 할머니가 이십 년 키운 고무나무에서 잘라 준 작은 꺾꽂이 화분. 이름표에 \"물은 흙에\". 들고 있으면 10분 동안 XP +10%.", "A small potted cutting from Grandma Jeongsun's twenty-year-old rubber tree, tagged \"Water the soil.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("apt:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("aptcast:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🫗 갈마동 아파트 3층 베란다, 정순 할머니가 화분 서른 개 앞에서 물뿌리개를 들고 한숨 쉰다.", "🫗 On a third-floor balcony in a Galma-dong apartment, Grandma Jeongsun sighs, watering can in hand, before thirty pots."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "aptcast"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("cast_script", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("서른 개 화분의 여름", "The Summer of Thirty Pots"));
      if (good) K.life?.add?.("social", 8);
      K.emit("aptCast", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🫗", color: "#86efac", t: L("서른 개 화분의 여름", "The Summer of Thirty Pots"), m: L(`${S.step + 1}/${N}장, 갈마동 오래된 아파트`, `Chapter ${S.step + 1}/${N}, An old apartment complex in Galma-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "aptcast"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🫗 서른 개 화분의 여름", "🫗 The Summer of Thirty Pots"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갈마동 아파트 관리사무소 쉼터 창가에 \"화분 맡김 선반\". 당번표 맨 위엔 승재 이름.", "A \"plant-sitting shelf\" by the lounge window of the Galma-dong apartment office. Seungjae's name tops the rota."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 월평, 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Wolpyeong or Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orap:" + S.step + a) - mix("orap:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "aptcast-done";
            p.append(el("p", null, res.gift ? L("정순 할머니가 꺾꽂이 화분을 건넨다. \"이십 년 된 고무나무 새끼야. 물은 흙 마르면.\"", "Grandma Jeongsun hands you a potted cutting. \"A baby of my twenty-year-old rubber tree. Water when the soil's dry.\"") : L("승재가 스티커 판을 보여 준다. \"오늘 파란 스티커 다섯 개 붙였어요.\"", "Seungjae shows the sticker board. \"Five blue stickers today.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.aptCast = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
