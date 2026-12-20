/* campus-lakevillage.js: 💧 물 밑의 마을 지도. 대청댐이 생기며 물에 잠긴 고향 마을을 기억하는 송촌 경로당 탁 할아버지(지어낸 인물)와, 기억이 흐려지기 전에 실향민들의 이야기를 모아 옛 마을 지도를 다시 그리는 시내 이야기 다섯 장.
   - 버스로 대덕, 송촌(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 달력 뒷면 지도, 2장 흩어진 기억, 3장 우물 자리 다툼, 4장 천 지도, 5장 호숫가에서. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 village_map(옛 마을 지도 사본, 버프).
   이벤트 lakeVillage {step, good, done, warm}
   API: KRPG.lakeVillage = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.lakevillage.v1"  끄기 ?lakevillage=0, 시험 ?lakevillageany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lakevillage=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.lakevillage.v1", ANY = /[?&]lakevillageany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["송촌 경로당 구석에서 탁 할아버지가 달력 뒷면에 연필로 뭔가를 그리고 있다. 길, 개울, 집 네모들. \"내가 태어난 마을이야. 지금은 대청호 물 밑에 있어. 근데 자꾸 어디가 어딘지 헷갈려.\"", "In a corner of the Songchon seniors' center, Grandpa Tak is drawing in pencil on the back of a calendar. Roads, a stream, little squares for houses. \"The village I was born in. It's under Daecheong Lake now. But I keep mixing up what was where.\""],
      [[["마을 이름과, 거기서 어떻게 살았는지 여쭌다", "Ask the village's name and what life there was like"], 1, ["\"물가마을. 집이 마흔두 채. 여름엔 개울에서 다슬기 잡고, 겨울엔 논에 물 대서 썰매 탔지.\" 할아버지 연필이 개울을 따라 빨라진다. \"이 다리 밑에서 처음 헤엄쳤어.\"", "\"Mulga Village. Forty-two houses. Summers we caught river snails in the stream, winters we flooded the paddies and sledded.\" The pencil speeds along the stream. \"First time I swam was under this bridge.\""]],
       [["도서관에서 댐이 생기기 전 옛 항공사진을 찾아 함께 맞춰 본다", "Find a pre-dam aerial photo at the library and compare it together"], 1, ["흐릿한 흑백 사진 속에 개울 굽이가 보인다. 할아버지가 손가락으로 짚는다. \"여기! 여기가 우리 집 감나무야.\" 사진엔 점 하나다. 할아버지 눈엔 나무다.", "In the blurry black-and-white photo, a bend in the stream shows. Grandpa jabs a finger at it. \"There! That's our persimmon tree.\" In the photo it's a dot. To Grandpa it's a tree."]],
       [["그래도 그 물이 대전 사람들을 먹여 살리지 않느냐고 한다", "Point out that the lake does supply water to all of Daejeon"], 0, ["할아버지가 연필을 내려놓는다. \"알지. 그래서 아무 말 안 하고 나왔어.\" 달력이 접힌다.", "Grandpa sets the pencil down. \"I know. That's why we left without a word.\" The calendar gets folded up."]]]],
    [["\"나 혼자 기억으로는 안 돼. 마을 사람들이 다 흩어졌어. 대전, 청주, 서울. 살아 있는 사람도 얼마 안 남았고.\"", "\"My memory alone won't do it. Everyone scattered. Daejeon, Cheongju, Seoul. Not many still alive.\""],
      [[["실향민 모임 연락망으로 전화를 돌려 한 사람씩 기억을 받아 적는다", "Call through the displaced villagers' association list and write down each person's memories"], 1, ["전화마다 이야기가 쏟아진다. \"방앗간은 마을 어귀.\" \"서당 옆에 큰 느티나무.\" \"우리 집 개 이름이 누렁이였어.\" 수첩 세 권이 찬다.", "Every call is a flood. \"The mill was at the village entrance.\" \"A big zelkova next to the old schoolhouse.\" \"Our dog was called Nureongi.\" Three notebooks fill up."]],
       ["friend", 1, ["친구가 어르신들 집을 돌며 앨범 속 옛 사진을 스캔해 온다. 혼례 사진 뒤에 초가지붕, 운동회 사진 뒤에 분교 건물. 배경 하나하나가 지도 조각이다.", "Your friend goes house to house scanning old album photos. A thatched roof behind a wedding portrait, the branch school behind a sports-day snap. Every background is a piece of the map."]],
       [["인터넷에서 마을 이름을 검색해 본다", "Search the village name online"], 0, ["검색 결과는 대청호 둘레길 맛집 목록뿐이다. 할아버지가 화면을 보다 고개를 돌린다.", "The results are just restaurant lists for the lake trail. Grandpa glances at the screen and looks away."]]]],
    [["모은 기억을 지도에 옮기는데 두 할머니가 맞선다. \"우물은 서당 앞이었어.\" \"아니야, 이장 집 뒤였어.\" 둘 다 물러서지 않는다.", "Plotting the memories, two grandmas clash. \"The well was in front of the schoolhouse.\" \"No, behind the village head's house.\" Neither backs down."],
      [[["둘 다 지도에 그리고, 각자 기억하는 우물 이야기를 옆에 적는다", "Draw both wells on the map, each with the story its owner remembers"], 1, ["서당 앞 우물 옆엔 \"아침마다 물동이 이고 줄 섰다\", 이장 집 뒤 우물 옆엔 \"여름밤 수박 담가 놓던 곳\". 두 할머니가 지도를 보다 동시에 웃는다. \"우물이 둘이었나 봐.\"", "By the schoolhouse well: \"We lined up every morning with water jars on our heads.\" By the one behind the head's house: \"Where we chilled watermelons on summer nights.\" The two grandmas look at the map and laugh at the same moment. \"Maybe there were two.\""]],
       [["가뭄으로 물이 빠진 날, 관리소 허락을 받아 배를 타고 옛 마을 자리에 가 본다", "On a drought day when the water is low, get permission from the lake office and take a boat to the old site"], 1, ["물 위로 돌담 한 줄이 드러나 있다. 할아버지가 뱃전을 붙잡고 오래 본다. \"저기, 서당 담이야. 우물은 그 앞.\" 할머니 하나가 조용히 고개를 끄덕인다.", "A line of stone wall pokes above the water. Grandpa grips the side of the boat and stares a long time. \"There. The schoolhouse wall. The well was in front.\" One grandma quietly nods."]],
       [["목소리 큰 쪽 기억대로 그리자고 한다", "Go with whoever says it loudest"], 0, ["진 쪽 할머니가 모임에서 빠진다. \"내 기억은 필요 없나 보지.\" 지도에 빈칸이 하나 생긴다.", "The grandma who lost quits the group. \"I guess my memory doesn't count.\" A blank appears on the map."]]]],
    [["이야기가 다 모였다. 이제 지도로 만들 차례다. 할아버지가 묻는다. \"어떻게 그려야 우리 손주들이 봐도 알까?\"", "All the stories are in. Now to make the map. Grandpa asks, \"How do we draw it so our grandkids will understand?\""],
      [[["큰 광목천에 그리고, 집마다 살던 사람 별명과 그 집 냄새, 소리를 한 줄씩 적는다", "Paint it on a big cotton cloth, labeling each house with its family's nickname and its smell or sound"], 1, ["\"떡방앗간 집, 새벽마다 쿵덕 소리.\" \"대장장이 집, 쇠 냄새.\" \"쌍둥이네, 맨날 울음소리.\" 경로당 어르신들이 붓을 돌려 가며 칠한다. 천 지도가 마을처럼 시끄러워진다.", "\"Rice-cake mill house, thumping every dawn.\" \"Blacksmith's house, smell of iron.\" \"Twins' house, always crying.\" The elders pass the brush around. The cloth map gets as noisy as the village was."]],
       [["지도 위 장소마다 어르신 목소리를 녹음해 QR로 붙인다", "Record the elders' voices for each spot and attach QR codes to the map"], 1, ["개울 자리 QR을 찍으면 할아버지 목소리가 나온다. \"여기서 처음 헤엄쳤어. 물이 얼마나 찼는지.\" 손주 하나가 몇 번이고 다시 듣는다.", "Scan the stream's QR and Grandpa's voice plays. \"First swim was here. You wouldn't believe how cold.\" A grandkid replays it again and again."]],
       [["측량 좌표에 맞춰 정확한 지도만 그리자고 한다", "Insist on a precise, survey-accurate map and nothing else"], 0, ["정확한 선만 남은 지도를 보고 할머니 하나가 말한다. \"이건 우리 마을이 아니라 그냥 땅이야.\"", "Looking at the map of clean lines, one grandma says, \"That's not our village. That's just land.\""]]]],
    [["가을, 대청호 망향의 언덕. 실향민 모임이 해마다 모이는 날이다. 올해는 천 지도가 같이 왔다. 손주, 증손주까지 육십 명이 넘는다.", "Autumn, at the lakeside hill where the displaced villagers meet every year. This year the cloth map comes too. With grandkids and great-grandkids, there are over sixty people."],
      [[["지도를 호숫가에 펼치고 할아버지가 손주들에게 마을을 한 바퀴 안내하게 한다", "Spread the map by the water and let Grandpa give the grandkids a tour of the village"], 1, ["할아버지가 지도 위를 맨발로 걷는다. \"여기가 개울, 여기가 다리, 여기가 우리 집.\" 손주들이 졸졸 따라 걷는다. 물 밑 마을에 사십 년 만에 아이들 발소리가 난다.", "Grandpa walks the map barefoot. \"Here's the stream, here's the bridge, here's our house.\" The grandkids trail behind. For the first time in forty years, the drowned village hears children's footsteps."]],
       [["지도 사본을 떠서 호숫가 정자와 송촌 경로당에 하나씩 건다", "Make copies of the map and hang one in the lakeside pavilion and one at the Songchon seniors' center"], 1, ["정자를 지나던 등산객이 지도 앞에 선다. \"여기 마을이 있었어요?\" 옆에 있던 할머니가 대답한다. \"있었지. 지금도 있어. 물 밑에.\"", "A hiker passing the pavilion stops at the map. \"There was a village here?\" A grandma beside it answers, \"There was. There still is. Under the water.\""]],
       [["사진만 몇 장 찍고 먼저 돌아온다", "Take a few photos and head back early"], 0, ["사진 속 지도는 접혀 있다. 펼쳐서 걷는 건 보지 못했다.", "In your photos the map is still folded. You never saw it spread out and walked."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.village_map) K.bag.ITEMS.village_map = { ic: "💧", n: ["옛 마을 지도 사본", "A copy of the old village map"], price: 0, buff: 10, d: ["대청호 물 밑에 잠긴 물가마을을 실향민들의 기억으로 다시 그린 천 지도의 사본. 들고 있으면 10분 동안 XP +10%.", "A copy of the cloth map of Mulga Village, redrawn from the memories of those displaced when Daecheong Lake flooded it. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("lak:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("lakevillage:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("💧 송촌 경로당 구석에서 누가 달력 뒷면에 개울과 집 네모를 그리고 있다.", "💧 In a corner of the Songchon seniors' center, someone is drawing a stream and little houses on the back of a calendar."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "lakevillage"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("village_map", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("물 밑의 마을 지도", "Map of the village under the lake"));
      if (good) K.life?.add?.("social", 8);
      K.emit("lakeVillage", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "💧", color: "#7dd3fc", t: L("물 밑의 마을 지도", "Map of the village under the lake"), m: L(`${S.step + 1}/${N}장, 송촌 경로당, 대청호`, `Chapter ${S.step + 1}/${N}, Songchon seniors' center, Daecheong Lake`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lakevillage"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("💧 물 밑의 마을 지도", "💧 Map of the village under the lake"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("송촌 경로당 벽에 광목천 지도가 걸려 있다. 집마다 별명과 냄새, 소리가 적혀 있고 개울 자리에 QR이 붙어 있다.", "A cotton map hangs on the Songchon seniors' center wall, every house labeled with a nickname, a smell, a sound, and a QR code on the stream."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 송촌에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Songchon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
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
            p.id = "lakevillage-done";
            p.append(el("p", null, res.gift ? L("탁 할아버지가 지도 사본을 접어 건넨다. \"너도 우리 마을 사람이야. 지도에 네 이름도 적어 놨어.\"", "Grandpa Tak folds a copy of the map and hands it to you. \"You're one of the village now. I put your name on it.\"") : L("탁 할아버지가 호수를 한 번 더 바라보고 손을 흔든다. \"내년 가을에도 와.\"", "Grandpa Tak looks at the lake once more and waves. \"Come next autumn too.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.lakeVillage = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
