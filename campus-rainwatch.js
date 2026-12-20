/* campus-rainwatch.js: ⛈️ 비 오는 밤 연락망. 중구 남쪽 비탈 골목 반지하에 사는 봉 할머니(지어낸 인물), 자취생, 유학생 이웃들과, 큰비 오는 밤 서로 깨워 주는 연락망과 물막이판을 갖추는 시내 이야기 다섯 장.
   - 버스로 중구 남쪽(junggu-south)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 지난여름 물 자국, 2장 반지하 지도, 3장 물막이판, 4장 연습하는 밤, 5장 진짜 큰비. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 rain_whistle(연락망 호루라기, 버프).
   이벤트 rainWatch {step, good, done, warm}
   API: KRPG.rainWatch = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.rainwatch.v1"  끄기 ?rainwatch=0, 시험 ?rainwatchany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]rainwatch=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.rainwatch.v1", ANY = /[?&]rainwatchany=1\b/.test(location.search), PLACE = "junggu-south";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["중구 남쪽 비탈 골목, 반지하 창문 아래 벽에 누런 줄이 그어져 있다. 봉 할머니가 그 줄을 손으로 짚는다. \"작년 여름 물이 여기까지 찼어. 새벽 세 시에. 옆집 학생이 문 두드려 줘서 살았지.\"", "A sloped alley in southern Jung-gu. On the wall below a semi-basement window runs a yellowish line. Grandma Bong touches it. \"Last summer the water came up to here. Three in the morning. The student next door banged on my door, or I wouldn't be here.\""],
      [[["그날 밤 어떻게 됐는지, 무엇이 제일 무서웠는지 여쭌다", "Ask what happened that night and what was scariest"], 1, ["\"자다가 발이 차가워서 깼어. 문이 물에 밀려서 안 열리는 거야.\" 할머니가 잠깐 말을 멈춘다. \"그 학생 아니었으면. 근데 그 학생도 이사 갔어. 올여름엔 누가 두드려 주나.\"", "\"I woke up because my feet were cold. The water was pushing the door shut.\" Grandma pauses. \"If it weren't for that student... But they moved away. Who'll knock this summer?\""]],
       [["골목 반지하 창문을 하나씩 세어 보며 함께 걷는다", "Walk the alley with Grandma, counting the semi-basement windows"], 1, ["창문 열넷. 할머니가 하나씩 짚는다. \"여긴 자취하는 학생, 여긴 외국 유학생 둘, 여긴 야간 일 하는 사람.\" 서로 얼굴은 알아도 번호는 모른다.", "Fourteen windows. Grandma points to each. \"A student living alone here, two international students there, someone who works nights.\" They know each other's faces, not phone numbers."]],
       [["구청에서 알아서 하지 않겠느냐고 한다", "Say the district office will surely handle it"], 0, ["할머니가 웃는다. \"구청 문자는 비 다 오고 나서 와.\" 벽의 누런 줄을 한 번 더 쓰다듬는다.", "Grandma laughs. \"The district texts come after the rain's over.\" They run a hand along the line once more."]]]],
    [["\"큰비 오는 밤엔 서로 깨워 줘야 해. 근데 누가 어디 사는지, 누가 잘 못 걷는지부터 알아야지.\"", "\"On heavy-rain nights we have to wake each other. But first we need to know who lives where, and who can't walk well.\""],
      [[["골목 반지하 집마다 찾아가 연락처와 도움 필요한 점을 적어 '반지하 지도'를 만든다", "Visit every semi-basement home, collect contacts and needs, and make a 'basement map'"], 1, ["지도에 집 열넷, 휴대폰 번호 열둘, \"휠체어\" 하나, \"한국어 서툼\" 둘, \"밤에 집에 없음\" 셋. 할머니가 지도를 냉장고에 붙인다. \"이제 누굴 먼저 깨울지 알겠다.\"", "Fourteen homes, twelve numbers, one \"wheelchair,\" two \"limited Korean,\" three \"away at night.\" Grandma sticks the map on the fridge. \"Now I know who to wake first.\""]],
       ["friend", 1, ["친구가 유학생 이웃 둘과 이야기를 트고, 재난 문자 번역 앱 설정을 도와준다. 유학생 하나가 웃는다. \"그동안 경보 문자가 와도 무슨 말인지 몰랐어요.\"", "Your friend gets talking with the two international students and helps them set up disaster-alert translation. One laughs. \"All this time, alerts came and I had no idea what they said.\""]],
       [["골목 단체방 하나 만들어 링크만 뿌린다", "Make an alley group chat and just send out the link"], 0, ["단체방에 들어온 건 넷이다. 할머니는 링크를 못 눌렀다. 유학생은 한국어 단체방이 부담스럽다.", "Four people join. Grandma couldn't open the link. The international students find a Korean group chat daunting."]]]],
    [["봉 할머니 집 문 앞은 골목에서 제일 낮다. 물이 모이는 자리다. 통장님이 말한다. \"구청에 물막이판 지원이 있다는데, 신청서가 복잡해.\"", "Grandma Bong's door is the lowest point in the alley, where water collects. The neighborhood rep says, \"The district subsidizes flood barriers, but the application is complicated.\""],
      [[["통장님과 함께 반지하 열네 집의 물막이판 신청서를 한꺼번에 써서 낸다", "Fill out flood-barrier applications for all fourteen homes together with the rep, and submit them at once"], 1, ["사진, 평면도, 집주인 동의서. 열네 묶음이 통장님 책상에 쌓인다. 한 달 뒤 구청 트럭이 골목에 선다. 문마다 철판 홈이 생긴다.", "Photos, floor plans, landlord consent forms. Fourteen bundles pile on the rep's desk. A month later a district truck pulls into the alley. Every door gets a steel slot."]],
       [["판이 오기 전까지 쓸 모래주머니를 골목 입구 창고에 미리 쌓아 둔다", "Stock sandbags in the alley shed for use until the barriers arrive"], 1, ["학생 셋, 통장님, 철물점 사장님이 모래주머니 쉰 개를 나른다. 창고 문에 큰 글씨가 붙는다. \"비 오면 누구나 꺼내 쓰세요.\"", "Three students, the rep, and the hardware store owner haul fifty sandbags. A sign goes up on the shed door: \"Anyone can take these when it rains.\""]],
       [["봉 할머니 집 하나만 먼저 신청하자고 한다", "Suggest applying just for Grandma Bong's home first"], 0, ["할머니가 손을 젓는다. \"내 집만 막으면 물이 옆집으로 가.\" 신청서가 다시 서랍에 들어간다.", "Grandma waves it off. \"Block only mine and the water goes next door.\" The form goes back in the drawer."]]]],
    [["장마 직전 토요일 밤. 통장님이 제안한다. \"진짜 비 오기 전에 한 번 해 보자. 새벽 두 시에 연락망 돌리기.\"", "The Saturday night before rainy season. The rep proposes, \"Let's try it once before the real rain. Run the call chain at 2 a.m.\""],
      [[["순서표대로 전화, 문 두드리기, 휠체어 이웃 먼저 2층으로 옮기기까지 실제처럼 해 본다", "Run it for real: calls in order, knocks on doors, and moving the neighbor in the wheelchair upstairs first"], 1, ["처음엔 십칠 분. 전화를 안 받은 집이 둘이다. 순서를 바꿔 다시 해 보니 구 분. 휠체어 이웃이 웃는다. \"이렇게 빨리 올라온 거 처음이에요.\"", "First run: seventeen minutes, two homes didn't answer. Reorder and try again: nine minutes. The neighbor in the wheelchair laughs. \"Never got upstairs this fast.\""]],
       [["전화 대신 집마다 호루라기를 나눠 주고, 세 번 불면 '물 찬다' 신호로 정한다", "Hand out whistles to every home, with three blasts meaning 'water's rising'"], 1, ["휴대폰이 꺼져도, 한국어를 몰라도 들리는 소리. 유학생이 호루라기를 세 번 분다. 골목 창문이 동시에 열린다. 봉 할머니가 엄지를 든다.", "A sound that works even if phones die, even without Korean. An international student blows three blasts. Every window in the alley opens at once. Grandma Bong gives a thumbs-up."]],
       [["새벽에 깨우면 민폐라며 낮에 말로만 설명하고 끝낸다", "Just explain it in the daytime, since waking people at night would be rude"], 0, ["다들 고개를 끄덕인다. 하지만 누가 누구를 깨우는지 아무도 정확히 기억하지 못한다.", "Everyone nods. But nobody can quite remember who's supposed to wake whom."]]]],
    [["칠월, 새벽 한 시. 시간당 칠십 밀리미터. 골목 아래로 물이 흐르기 시작한다. 봉 할머니 휴대폰이 먼저 울린다.", "July, 1 a.m. Seventy millimeters an hour. Water starts running down the alley. Grandma Bong's phone rings first."],
      [[["연락망 순서대로 움직이고, 물막이판을 끼우며 집집이 확인한다", "Move through the chain in order, slotting in barriers and checking each home"], 1, ["호루라기 세 번. 창문이 열린다. 판이 홈에 꽂힌다. 휠체어 이웃은 2층 통장님 집으로. 새벽 세 시, 물이 문턱 한 뼘 아래에서 멈춘다. 봉 할머니가 젖은 발로 웃는다. \"올해는 내가 문 두드렸다.\"", "Three whistle blasts. Windows open. Barriers slide into slots. The neighbor in the wheelchair goes up to the rep's place. At 3 a.m., the water stops a hand's width below the thresholds. Grandma Bong laughs, feet wet. \"This year, I did the knocking.\""]],
       [["대피한 이웃들이 모인 통장님 집에서 따뜻한 보리차를 끓여 돌린다", "Brew hot barley tea and pass it around at the rep's place where everyone has gathered"], 1, ["좁은 거실에 열한 명이 앉는다. 유학생이 고향 비 이야기를 하고, 봉 할머니가 옛날 장마 이야기를 한다. 비가 그칠 때쯤 다들 서로의 이름을 안다.", "Eleven people crowd the small living room. An international student talks about rain back home; Grandma Bong tells stories of old monsoons. By the time the rain stops, everyone knows each other's names."]],
       [["기숙사가 걱정돼서 문자만 하나 보내고 돌아간다", "Worried about your dorm, send one text and head back"], 0, ["문자에 \"고마워요\" 답이 온다. 그날 밤 골목에서 무슨 일이 있었는지는 아침 뉴스로 안다.", "A reply comes: \"Thanks.\" What happened in the alley that night, you learn from the morning news."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.rain_whistle) K.bag.ITEMS.rain_whistle = { ic: "⛈️", n: ["연락망 호루라기", "A rain-watch whistle"], price: 0, buff: 10, d: ["중구 남쪽 반지하 골목 연락망에서 나눠 준 호루라기. 세 번 불면 \"물 찬다\". 들고 있으면 10분 동안 XP +10%.", "A whistle from the southern Jung-gu basement alley's rain watch. Three blasts mean \"water's rising.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("rai:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("rainwatch:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("⛈️ 중구 남쪽 비탈 골목, 반지하 창문 아래 벽에 누런 물 자국이 그어져 있다.", "⛈️ On a sloped alley in southern Jung-gu, a yellowish water line marks the wall below a semi-basement window."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "rainwatch"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("rain_whistle", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("비 오는 밤 연락망", "The rainy-night call chain"));
      if (good) K.life?.add?.("social", 8);
      K.emit("rainWatch", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "⛈️", color: "#93c5fd", t: L("비 오는 밤 연락망", "The rainy-night call chain"), m: L(`${S.step + 1}/${N}장, 중구 남쪽 비탈 골목`, `Chapter ${S.step + 1}/${N}, Sloped alley, southern Jung-gu`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "rainwatch"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("⛈️ 비 오는 밤 연락망", "⛈️ The rainy-night call chain"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("중구 남쪽 반지하 골목 문마다 물막이판 홈이 있고, 창고 문엔 \"비 오면 누구나 꺼내 쓰세요\"가 붙어 있다. 집집이 호루라기가 걸려 있다.", "Every door in the southern Jung-gu basement alley has a flood-barrier slot, the shed says \"Anyone can take these when it rains,\" and a whistle hangs in every home."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 중구 남쪽에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to southern Jung-gu and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orra:" + S.step + a) - mix("orra:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "rainwatch-done";
            p.append(el("p", null, res.gift ? L("봉 할머니가 호루라기 하나를 목에 걸어 준다. \"기숙사에서도 비 오는 밤엔 옆방 문 두드려.\"", "Grandma Bong hangs a whistle around your neck. \"On rainy nights at the dorm, knock on the door next to yours too.\"") : L("봉 할머니가 물막이판을 창고에 세워 두며 손을 흔든다. \"비 소식 있으면 문자해.\"", "Grandma Bong stands the barrier back in the shed and waves. \"Text me if rain's coming.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.rainWatch = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
