/* campus-twighut.js: 🪹 숲 유치원 나뭇가지 집. 보문산 아래 숲 유치원 일곱 살 반 아이들이 떨어진 나뭇가지로 집을 짓겠다고 나서자, 숲 선생님 솔미, 산림 관리 해찬 주임, 일곱 살 도담(모두 지어낸 인물)과 주인공이 숲을 다치게 하지 않는 집 짓기를 돕는 시내 이야기 다섯 장.
   - 버스로 중구 남쪽(junggu-south)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 꺾인 가지, 2장 떨어진 가지만, 3장 뼈대, 4장 비 온 다음 날, 5장 철 바뀌는 날. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 twig_knot(나뭇가지 매듭, 버프).
   이벤트 twigHut {step, good, done, warm}
   API: KRPG.twigHut = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.twighut.v1"  끄기 ?twighut=0, 시험 ?twighutany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]twighut=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.twighut.v1", ANY = /[?&]twighutany=1\b/.test(location.search), PLACE = "junggu-south";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["보문산 아래 숲 유치원, 오전 열 시. 일곱 살 반 아이들이 참나무 밑에 모였다. 도담이 막 꺾은 생가지를 들고 있다. 잎이 아직 파랗다. \"우리 집 지을 거예요! 다람쥐 집처럼!\" 숲 선생님 솔미가 가지를 보고 잠깐 말을 고른다.", "Ten a.m. at the forest kindergarten below Bomunsan. The seven-year-olds gather under an oak. Dodam holds a freshly snapped green branch, leaves still bright. \"We're building a house! Like a squirrel house!\" Forest teacher Solmi looks at the branch and picks their words."],
      [[["도담에게 꺾인 가지 자리를 같이 보러 가자고 한다. 나무에 생긴 상처를 손으로 만져 보게", "Suggest going with Dodam to see where the branch was snapped, so they can touch the wound on the tree"], 1, ["나무 껍질이 하얗게 찢겨 있다. 도담이 손가락으로 만진다. \"나무가 아파요?\" 솔미 선생님이 고개를 끄덕인다. \"조금. 그런데 바닥을 봐.\" 참나무 밑에 바람에 떨어진 마른 가지가 수북하다. 도담 눈이 커진다.", "The bark is torn white. Dodam touches it. \"Does the tree hurt?\" Teacher Solmi nods. \"A little. But look at the ground.\" Under the oak, dry branches knocked down by the wind are piled high. Dodam's eyes go wide."]],
       [["솔미 선생님과 '숲에서 집 짓는 약속'을 아이들과 같이 정하자고 한다", "Suggest making \"forest building promises\" together with the kids and Teacher Solmi"], 1, ["아이들이 둥글게 앉는다. 하나, 살아 있는 건 꺾지 않기. 둘, 내 키보다 긴 가지는 둘이 들기. 셋, 다 놀면 숲에 돌려주기. 도담이 넷째를 보탠다. \"다람쥐 집 부수지 않기.\" 솔미 선생님이 커다란 종이에 적는다.", "The kids sit in a circle. One: don't snap living things. Two: branches taller than you take two people. Three: when you're done, give it back to the forest. Dodam adds a fourth: \"Don't wreck squirrel houses.\" Teacher Solmi writes it on a big sheet."]],
       [["집 지으려면 가지가 많이 필요하니 다 같이 꺾자고 한다", "Say a house needs lots of branches, so everyone should snap some"], 0, ["아이들이 앞다투어 가지를 꺾는다. 참나무 아랫가지가 듬성듬성해진다. 오후에 산을 돌던 산림 관리 주임이 걸음을 멈춘다. 솔미 선생님이 고개를 숙인다.", "The kids rush to snap branches. The oak's low limbs go bare in patches. In the afternoon, a forest ranger making rounds stops in their tracks. Teacher Solmi bows their head."]]]],
    [["이튿날, 산림 관리 해찬 주임이 숲 유치원에 들른다. 손에 공문 한 장. \"아이들 노는 건 좋은데, 산에서 나무를 옮기거나 쌓는 건 신경 써야 해요. 등산로 옆이면 더요.\" 도담이 주임 다리 뒤에 숨는다.", "The next day, ranger Haechan stops by the kindergarten with an official notice. \"Kids playing is great, but moving or stacking wood on the mountain needs care. Especially near trails.\" Dodam hides behind the ranger's legs."],
      [[["해찬 주임에게 등산로에서 떨어지고 물길이 아닌 자리를 같이 골라 달라고 부탁한다", "Ask Ranger Haechan to help choose a spot away from trails and out of the water's path"], 1, ["해찬 주임이 숲을 한 바퀴 돈다. 비 오면 물이 흐르는 골짜기, 사람이 많이 다니는 길을 짚어 준다. 그리고 큰 바위 뒤 평평한 자리에서 멈춘다. \"여기면 바람도 막히고 길에서도 안 보여요.\" 도담이 바위에 올라 만세를 한다.", "Ranger Haechan walks a loop through the woods, pointing out the gully where rain runs and the busy paths. They stop at a flat spot behind a big rock. \"Here the wind's blocked and you can't see it from the trail.\" Dodam climbs the rock and throws up both arms."]],
       [["아이들의 약속 종이를 주임에게 보여 주며, 떨어진 가지만 쓰겠다고 설명한다", "Show the ranger the kids' promise sheet and explain they'll only use fallen branches"], 1, ["해찬 주임이 약속 종이를 천천히 읽는다. '다람쥐 집 부수지 않기'에서 웃음이 터진다. \"이거 우리 규정보다 낫네.\" 주임이 공문 뒷면에 자기 전화번호를 적어 준다. \"뭐 물어볼 거 있으면.\"", "Ranger Haechan reads the promise sheet slowly and bursts out laughing at \"Don't wreck squirrel houses.\" \"This beats our regulations.\" The ranger writes their phone number on the back of the notice. \"In case you have questions.\""]],
       [["산은 모두의 것이니 아이들 놀이까지 막는 건 지나치다고 따진다", "Argue the mountain belongs to everyone, so blocking kids' play goes too far"], 0, ["해찬 주임이 공문을 접는다. \"그럼 규정대로 할 수밖에요.\" 그 주 숲 유치원 앞에 '수목 훼손 금지' 표지가 선다. 아이들은 그 앞에서 술래잡기만 한다.", "Ranger Haechan folds the notice. \"Then we'll go by the rules.\" That week a \"No Damage to Trees\" sign goes up by the kindergarten. The kids just play tag in front of it."]]]],
    [["바위 뒤 평평한 자리. 아이들이 마른 가지를 질질 끌어 모았다. 한 아름이 넘는다. 그런데 세우면 쓰러지고, 또 세우면 또 쓰러진다. 도담이 발을 구른다. \"왜 안 서요!\"", "The flat spot behind the rock. The kids have dragged together dry branches, more than an armful. But every time they stand them up, they fall. Again and again. Dodam stamps. \"Why won't they stand!\""],
      [[["굵은 가지 셋을 꼭대기에서 엇갈려 묶어 세발 뼈대를 먼저 세우자고 한다", "Suggest tying three thick branches together at the top first to make a tripod frame"], 1, ["솔미 선생님이 칡넝쿨 한 줄을 건넨다. 세 가지 끝을 엇갈려 묶어 벌리자 뼈대가 혼자 선다. 아이들이 숨을 멈춘다. 그다음부터는 가지를 기대 세우기만 하면 된다. 도담이 가장 작은 가지를 맨 마지막에 끼운다.", "Teacher Solmi hands over a length of arrowroot vine. Lash three ends together, spread the legs, and the frame stands by itself. The kids hold their breath. After that, they only need to lean branches against it. Dodam slots the smallest twig in last."]],
       ["friend", 1, ["친구가 학교 건축 동아리 둘을 데려온다. 대학생들이 아이들 눈높이로 쪼그려 앉아 가지를 엇갈려 쌓는 법을 보여 준다. 굵은 것은 아래, 가는 것은 위. 해찬 주임이 지나가다 멈춘다. \"이거 진짜 집이네.\" 도담이 대학생 손을 잡고 안에 들어가 본다.", "Your friend brings two people from the campus architecture club. They crouch to the kids' eye level and show how to stack branches crosswise: thick ones at the bottom, thin ones on top. Ranger Haechan pauses on the way past. \"That's a real house.\" Dodam takes a student's hand and goes inside."]],
       [["끈과 못을 사 와서 단단히 박아 버리자고 한다", "Suggest buying rope and nails and fastening it all down hard"], 0, ["해찬 주임이 못 상자를 보고 손을 젓는다. \"못은 숲에 두고 가면 안 돼요. 녹슬어서 동물이 다쳐요.\" 박았던 못을 하나씩 뽑느라 오후가 다 간다.", "Ranger Haechan sees the box of nails and waves it off. \"You can't leave nails in the forest. They rust and hurt animals.\" The afternoon goes to pulling them back out one by one."]]]],
    [["밤새 비가 왔다. 아침, 나뭇가지 집 한쪽이 주저앉았다. 도담이 그 앞에 서서 울음을 참는다. \"우리 집 망가졌어요.\" 솔미 선생님이 무너진 자리를 들여다본다. 바닥 흙이 쓸려 나가 있다.", "It rained all night. In the morning, one side of the twig house has slumped. Dodam stands in front of it, fighting back tears. \"Our house broke.\" Teacher Solmi looks at the collapse. The soil underneath has washed away."],
      [[["도담과 무너진 자리를 같이 살펴, 물이 어디로 흘렀는지 손가락으로 따라가 보게 한다", "Look over the collapse with Dodam and let them trace with a finger where the water flowed"], 1, ["도담이 쪼그려 앉아 흙에 난 물길을 따라간다. 바위에서 흘러내린 물이 집 한쪽 다리 밑을 파고 지나갔다. \"물이 여기로 왔어요!\" 아이들이 돌 몇 개를 주워 물길 옆에 둑을 쌓는다. 다리를 옮겨 다시 세운다.", "Dodam crouches and follows the water's path in the dirt. Runoff from the rock dug under one leg of the house. \"The water came this way!\" The kids collect some stones and build a little bank beside the path. They move the leg and stand it back up."]],
       [["해찬 주임에게 전화해, 비 온 뒤 숲에서 아이들이 조심할 곳을 물어본다", "Call Ranger Haechan and ask where kids should be careful in the woods after rain"], 1, ["해찬 주임이 직접 온다. 미끄러운 바위, 흙이 무른 비탈, 물이 고이는 웅덩이에 노란 리본을 묶는다. \"비 온 다음 날은 리본 안쪽만.\" 아이들이 리본 수를 센다. 일곱. 도담이 덧붙인다. \"우리 집 옆엔 없어요!\"", "Ranger Haechan comes in person and ties yellow ribbons on slippery rocks, soft slopes, and puddles. \"Day after rain, stay inside the ribbons.\" The kids count the ribbons: seven. Dodam adds, \"None by our house!\""]],
       [["무너진 건 치우고 비닐을 덮어 다시 짓자고 한다", "Suggest clearing the wreck and covering a rebuild with plastic sheeting"], 0, ["비닐 덮은 집 안이 축축해진다. 사흘 뒤 비닐 한 귀퉁이가 바람에 찢겨 나무에 걸린다. 해찬 주임이 그 조각을 걷어 간다. \"이건 숲 쓰레기예요.\"", "Under the plastic it gets damp. Three days later a corner of the sheeting tears off in the wind and snags on a tree. Ranger Haechan takes it down. \"That's forest litter.\""]]]],
    [["석 달 뒤, 철이 바뀌어 일곱 살 반이 졸업한다. 나뭇가지 집 안에 다람쥐가 도토리를 숨겨 두었다. 솔미 선생님이 약속 종이 셋째 줄을 가리킨다. '다 놀면 숲에 돌려주기.' 도담이 집을 본다. \"이거 부숴야 해요?\"", "Three months later the season turns and the seven-year-olds graduate. A squirrel has stashed acorns inside the twig house. Teacher Solmi points to the third promise: \"When you're done, give it back to the forest.\" Dodam looks at the house. \"Do we have to break it?\""],
      [[["다람쥐 도토리가 있는 쪽은 그대로 두고, 나머지 가지를 아이들 손으로 하나씩 숲 바닥에 돌려놓게 한다", "Leave the side with the squirrel's acorns as is and have the kids return the other branches to the forest floor one by one"], 1, ["아이들이 가지를 하나씩 들고 숲 여기저기에 눕힌다. 도담이 가지마다 \"고마워\" 하고 속삭인다. 세발 뼈대 한쪽은 다람쥐 집으로 남는다. 해찬 주임이 사진을 찍는다. \"숲에 돌려준 집은 처음 보네.\"", "The kids carry the branches one at a time and lay them around the woods. Dodam whispers \"thank you\" to each one. One side of the tripod stays as the squirrel's home. Ranger Haechan takes a photo. \"First time I've seen a house given back to the forest.\""]],
       [["도담네 반이 다음 반 동생들에게 세발 뼈대 묶는 법과 약속 종이를 물려주게 한다", "Have Dodam's class pass down the tripod lashing and the promise sheet to the next younger class"], 1, ["졸업 전날, 도담이 다섯 살 동생들 앞에서 칡넝쿨을 엇갈려 묶는다. 손이 떨려도 뼈대가 선다. 동생들이 박수를 친다. 솔미 선생님이 약속 종이를 새 반 벽에 붙인다. 넷째 줄 글씨는 도담 글씨 그대로다.", "The day before graduation, Dodam lashes the vine in front of the five-year-olds. Hands shaking, but the frame stands. The little ones clap. Teacher Solmi hangs the promise sheet on the new class's wall. The fourth line is still in Dodam's handwriting."]],
       [["추억으로 남기게 나뭇가지 집을 통째로 유치원 마당에 옮겨 놓자고 한다", "Suggest moving the whole twig house into the kindergarten yard as a keepsake"], 0, ["가지를 옮기다 집이 세 번 무너진다. 다람쥐 도토리가 흙에 쏟아진다. 유치원 마당에 쌓인 가지 더미는 한 달 뒤 마른 쓰레기로 치워진다.", "The house collapses three times in the move. The squirrel's acorns spill into the dirt. A month later the pile of branches in the yard is hauled off as dry trash."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.twig_knot) K.bag.ITEMS.twig_knot = { ic: "🪹", n: ["나뭇가지 매듭", "A twig lashing"], price: 0, buff: 10, d: ["보문산 숲 유치원 나뭇가지 집 세발 뼈대를 묶던 칡넝쿨 매듭 한 토막. 들고 있으면 10분 동안 XP +10%.", "A piece of the arrowroot-vine lashing from the tripod of the Bomunsan forest kindergarten's twig house. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("twi:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("twighut:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪹 보문산 아래 숲 유치원, 도담이 막 꺾은 생가지를 들고 \"우리 집 지을 거예요!\" 한다.", "🪹 At the forest kindergarten below Bomunsan, Dodam holds a freshly snapped branch: \"We're building a house!\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "twighut"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("twig_knot", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("숲 유치원 나뭇가지 집", "The Forest Kindergarten Twig House"));
      if (good) K.life?.add?.("social", 8);
      K.emit("twigHut", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪹", color: "#d9f99d", t: L("숲 유치원 나뭇가지 집", "The Forest Kindergarten Twig House"), m: L(`${S.step + 1}/${N}장, 보문산 아래 숲 유치원 바위 뒤`, `Chapter ${S.step + 1}/${N}, Behind the big rock at the Bomunsan forest kindergarten`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "twighut"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🪹 숲 유치원 나뭇가지 집", "🪹 The Forest Kindergarten Twig House"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("보문산 숲 유치원 바위 뒤에 세발 뼈대 한쪽이 서 있다. 안에 도토리가 몇 알.", "Behind the rock at the Bomunsan forest kindergarten, one side of a tripod frame still stands. A few acorns inside."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 중구 남쪽에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to south Jung-gu and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("ortw:" + S.step + a) - mix("ortw:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "twighut-done";
            p.append(el("p", null, res.gift ? L("도담이 칡넝쿨 매듭 한 토막을 내민다. \"뼈대 묶던 거예요. 이거 있으면 언제든 집 지을 수 있어요. 떨어진 가지로만!\"", "Dodam holds out a bit of vine lashing. \"From the frame. With this you can build a house anytime. Fallen branches only!\"") : L("솔미 선생님이 약속 종이를 가리킨다. \"다 놀면 숲에 돌려주기. 잊지 마요!\"", "Teacher Solmi points to the promise sheet. \"When you're done, give it back to the forest. Don't forget!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.twigHut = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
