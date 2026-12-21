/* campus-blossomwalk.js: 💮 휠체어 꽃구경. 유성 요양원 삼 층 창가에서 삼 년째 유성천 벚꽃을 내려다보기만 하는 봉선 할머니와 휠체어 어르신 여덟 분을, 요양보호사 예서(모두 지어낸 인물)와 주인공이 길을 살피고 손을 모아 벚꽃길까지 모시고 나가는 시내 이야기 다섯 장.
   - 버스로 유성(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 창문 너머 꽃, 2장 턱 하나, 3장 밀어 줄 손, 4장 꽃샘바람, 5장 다음 계절. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 petal_card(꽃잎 붙인 엽서, 버프).
   이벤트 blossomWalk {step, good, done, warm}
   API: KRPG.blossomWalk = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.blossomwalk.v1"  끄기 ?blossomwalk=0, 시험 ?blossomwalkany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]blossomwalk=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.blossomwalk.v1", ANY = /[?&]blossomwalkany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["유성천 옆 요양원 삼 층 휴게실. 봉선 할머니가 휠체어를 창가에 붙이고 앉아 있다. 창밖으로 벚꽃이 하얗다. \"저기 걸어서 오 분인데. 삼 년째 여기서만 봐.\" 요양보호사 예서가 미안한 얼굴이다. \"선생님 둘에 어르신 열넷이라, 나들이는 엄두가 안 나요.\"", "The third-floor lounge of a care home by Yuseong Stream. Grandma Bongseon sits with the wheelchair pushed up to the window. Outside, cherry blossoms are white. \"It's a five-minute walk. Three years I've only watched from here.\" Caregiver Yeseo looks apologetic. \"Two staff for fourteen residents. An outing feels impossible.\""],
      [[["예서와 나들이에 정말 필요한 것을 하나씩 적어 보자고 한다", "Suggest listing with Yeseo, one by one, what an outing would really need"], 1, ["예서가 펜을 든다. '휠체어 여덟, 미는 사람 여덟, 담요, 물, 약 시간, 화장실, 비 오면 돌아올 길.' 다 적고 보니 생각보다 짧다. 예서가 말한다. \"제일 큰 건 미는 손이네요.\" 봉선 할머니가 창에서 고개를 돌린다.", "Yeseo picks up a pen: \"Eight wheelchairs, eight pushers, blankets, water, medication times, toilets, a way back if it rains.\" Written out, it's shorter than expected. Yeseo says, \"The biggest thing is hands to push.\" Grandma Bongseon turns from the window."]],
       [["봉선 할머니께 나가면 꼭 하고 싶은 게 뭔지 여쭤본다", "Ask Grandma Bongseon what they'd most want to do if they went out"], 1, ["\"꽃잎 하나 손으로 받아 보고 싶어. 떨어지는 거.\" 옆자리 할아버지가 끼어든다. \"난 냇물 소리.\" 다른 할머니. \"호떡.\" 예서가 웃으며 다 받아 적는다. 휴게실이 처음으로 시끄럽다.", "\"I want to catch a falling petal in my hand.\" The grandpa in the next seat chimes in. \"Me, the sound of the stream.\" Another grandma: \"A sweet pancake.\" Yeseo laughs and writes it all down. For the first time, the lounge is noisy."]],
       [["벚나무 가지를 하나 꺾어다 창가에 꽂아 드리자고 한다", "Suggest breaking off a cherry branch and putting it by the window"], 0, ["가지를 꺾는 걸 공원 관리인이 본다. 벌금 안내를 받는다. 가지는 이틀 만에 시든다. 봉선 할머니가 말한다. \"꽃은 거기 있어야 꽃이지.\"", "A park keeper sees the branch being snapped. You get a fine notice. The branch wilts in two days. Grandma Bongseon says, \"Flowers are only flowers where they grow.\""]]]],
    [["요양원 문에서 벚꽃길까지 오 분. 걸으면 그렇다. 예서와 빈 휠체어를 밀어 본다. 첫 횡단보도 턱, 공사 펜스, 내리막 자갈길. 휠체어가 덜컹거린다.", "Five minutes from the care home door to the blossom path, on foot. You and Yeseo push an empty wheelchair to test it. The first crosswalk curb, a construction fence, a gravel downhill. The wheelchair jolts."],
      [[["빈 휠체어로 길을 세 번 돌며 턱과 비탈마다 지도에 표시하자고 한다", "Suggest going around three times with the empty wheelchair, marking every curb and slope on a map"], 1, ["지도에 빨간 점 일곱. 그중 다섯은 돌아가면 피할 수 있다. 하나는 구청에 연락하니 경사판을 놓아 준다. 남은 하나는 자갈길. 예서가 말한다. \"그 구간은 둘이 같이 밀면 돼요.\" 길이 정해진다. 칠 분.", "Seven red dots on the map. Five can be avoided by detouring. For one, the district office lays a ramp after a call. The last is the gravel. Yeseo says, \"Two people can push together there.\" The route is set: seven minutes."]],
       [["벚꽃길 근처 휠체어 쓸 수 있는 공중 화장실과 쉴 그늘을 찾아 두자고 한다", "Suggest finding wheelchair-accessible public toilets and shady rest spots near the blossom path"], 1, ["공개된 공중 화장실 지도에서 장애인 칸이 있는 곳이 둘. 하나는 문이 고장, 하나는 멀쩡. 그 옆 정자 그늘. 예서가 표시한다. \"여기를 쉬는 곳으로.\" 약 먹을 시간도 거기 맞춘다.", "The public toilet map shows two with accessible stalls: one has a broken door, one is fine. A pavilion's shade next to it. Yeseo marks it. \"This is the rest stop.\" Medication time is set for there too."]],
       [["사진이 제일 예쁘게 나오는 계단 위 전망대로 가자고 한다", "Suggest going to the viewpoint up the stairs where photos look best"], 0, ["계단이 스무 개. 휠체어로는 갈 수 없다. 길 계획이 처음부터 다시다. 예서가 한숨 쉰다. \"어르신들은 사진보다 꽃이 필요해요.\"", "Twenty steps. No way up by wheelchair. The route plan starts over. Yeseo sighs. \"The residents need flowers, not photos.\""]]]],
    [["필요한 건 미는 손 여덟. 직원은 둘. 어디서 여섯을 구할까. 예서가 요양원 게시판을 본다. \"가족분들은 평일엔 일하시고...\"", "Eight pushers needed. Two staff. Where to find six more? Yeseo looks at the care home bulletin board. \"Families work on weekdays...\""],
      [[["가족들께 주말 하루를 정해 연락드리고, 올 수 없는 어르신 몫은 동네에서 찾자고 한다", "Suggest picking one weekend day to contact families, and finding neighbors for residents whose families can't come"], 1, ["가족 넷이 온다고 한다. 봉선 할머니 손주도. 남은 둘은 요양원 앞 떡집 사장과 근처 교회 청년. 예서가 휠체어 미는 법을 삼십 분 가르친다. \"내리막에선 뒤로, 턱에선 앞바퀴 먼저.\"", "Four families say yes, including Grandma Bongseon's grandkid. The remaining two: the rice cake shop owner in front and a young person from a nearby church. Yeseo teaches wheelchair pushing for thirty minutes. \"Backward on downhills, front wheels first at curbs.\""]],
       ["friend", 1, ["친구가 학교 봉사 동아리 다섯을 데려온다. 예서가 휠체어 교육을 하고, 동아리 친구들은 어르신 한 분씩 짝이 된다. 전날 미리 와서 이름을 외우고 인사한다. 봉선 할머니 짝이 묻는다. \"꽃잎 받고 싶으시다면서요? 제가 바람 부는 쪽으로 밀게요.\"", "Your friend brings five people from the campus volunteer club. Yeseo trains them on wheelchairs, and each is paired with a resident. They come the day before to learn names and say hello. Grandma Bongseon's partner asks, \"You want to catch a petal? I'll push you into the wind.\""]],
       [["온라인에 봉사자를 크게 모집해 아무나 오게 하자고 한다", "Suggest posting a big online call so anyone can come"], 0, ["당일 스무 명이 온다. 휠체어 교육을 받은 사람은 없다. 내리막에서 휠체어 하나가 휘청한다. 예서가 나들이를 중간에 멈춘다. 어르신들은 다시 삼 층으로.", "Twenty people show up on the day, none trained. A wheelchair wobbles on the downhill. Yeseo calls the outing off halfway. The residents go back to the third floor."]]]],
    [["나들이 날 아침. 해는 났는데 꽃샘바람이 차다. 기온 구 도. 어르신 둘이 기침을 한다. 예서가 창밖과 시계를 번갈아 본다. 손주들은 벌써 로비에 와 있다.", "The morning of the outing. Sunny, but a sharp spring wind. Nine degrees. Two residents are coughing. Yeseo looks from the window to the clock and back. The grandkids are already in the lobby."],
      [[["담요와 모자를 두르고, 가장 짧은 길로 꽃 아래 삼십 분만 다녀오자고 한다", "Suggest blankets and hats, the shortest route, and just thirty minutes under the blossoms"], 1, ["어르신마다 무릎 담요 두 장, 털모자. 기침하던 두 분은 휴게실 창가 맨 앞자리에서 영상 통화로 함께한다. 칠 분 길, 꽃 아래 삼십 분. 봉선 할머니가 손바닥을 편다. 바람에 꽃잎이 하나 내려앉는다.", "Two lap blankets and a knit hat for each. The two coughing residents join by video call from the front window seats. Seven-minute route, thirty minutes under the trees. Grandma Bongseon opens a palm. A petal settles on it in the wind."]],
       [["오늘은 휴게실에서 꽃 이야기를 하고, 바람이 잦는 내일 오후로 미루자고 한다", "Suggest spending today sharing blossom stories in the lounge, and postponing to tomorrow afternoon when the wind dies down"], 1, ["손주들이 휴게실에 남아 어르신들과 꽃 이야기를 한다. 봉선 할머니가 젊을 적 벚꽃길 이야기를 한다. 다음 날 오후, 바람이 잔다. 모두 나간다. 기침하던 두 분도.", "The grandkids stay in the lounge and swap blossom stories with the residents. Grandma Bongseon tells of a blossom path from their youth. The next afternoon the wind dies down. Everyone goes, even the two who were coughing."]],
       [["다들 기다렸으니 원래 계획대로 한 시간 다 돌자고 한다", "Say everyone's been waiting, so do the full hour as planned"], 0, ["한 시간 뒤 어르신 셋이 덜덜 떤다. 이틀 뒤 봉선 할머니가 감기로 눕는다. 요양원은 나들이를 올해 다시 하지 않기로 한다.", "An hour later three residents are shivering. Two days later Grandma Bongseon is in bed with a cold. The care home decides no more outings this year."]]]],
    [["돌아오는 길. 봉선 할머니가 꽃잎을 손수건에 싸 쥐고 있다. 예서가 말한다. \"한 번 했으니 또 할 수 있겠어요.\" 할머니가 묻는다. \"다음엔 언제야? 꽃 지면 끝이야?\"", "On the way back, Grandma Bongseon holds a petal wrapped in a handkerchief. Yeseo says, \"We did it once, so we can do it again.\" Grandma asks, \"When's next time? Is it over when the flowers fall?\""],
      [[["계절마다 한 번, 같은 손들로 나들이를 정해 요양원 달력에 적자고 한다", "Suggest one outing per season with the same helpers, written on the care home calendar"], 1, ["요양원 달력에 네 칸. 봄 벚꽃, 여름 냇가 그늘, 가을 은행잎, 겨울 족욕장. 미는 손 명단엔 이름 열둘. 떡집 사장이 말한다. \"가을엔 떡 들고 갈게요.\"", "Four boxes on the care home calendar: spring blossoms, summer stream shade, autumn ginkgo leaves, winter foot bath. Twelve names on the pusher list. The rice cake shop owner says, \"In autumn I'll bring rice cakes.\""]],
       [["다음 나들이 갈 곳은 어르신들이 직접 투표로 정하게 하자고 한다", "Suggest the residents vote on where the next outing goes"], 1, ["휴게실 칠판에 후보 넷. 장터, 냇가, 족욕장, 학교 운동장. 할아버지 하나가 '장터'에 표를 셋 넣으려다 걸린다. 다들 웃는다. 일등은 장터. 봉선 할머니가 말한다. \"호떡 먹으러 가자.\"", "Four options on the lounge blackboard: the market, the stream, the foot bath, a school field. One grandpa gets caught trying to vote three times for the market. Everyone laughs. The market wins. Grandma Bongseon says, \"Let's go eat sweet pancakes.\""]],
       [["오늘 찍은 사진을 요양원 홍보물에 쓰면 됐다고 한다", "Say the photos from today will do nicely for the care home brochure"], 0, ["사진이 홍보물에 실린다. 다음 봄까지 나들이는 없다. 봉선 할머니는 손수건 속 꽃잎만 꺼내 본다. 창밖 벚꽃이 다시 하얗다.", "The photos go in a brochure. No outings until next spring. Grandma Bongseon only takes out the petal in the handkerchief. Outside the window, the blossoms are white again."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.petal_card) K.bag.ITEMS.petal_card = { ic: "💮", n: ["꽃잎 붙인 엽서", "A postcard with a petal"], price: 0, buff: 10, d: ["봉선 할머니가 손바닥에 받은 벚꽃잎을 붙인 엽서. \"다음엔 호떡.\" 들고 있으면 10분 동안 XP +10%.", "A postcard with the cherry petal Grandma Bongseon caught in their palm. \"Next time, sweet pancakes.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("blo:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("blossomwalk:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("💮 유성천 옆 요양원 삼 층 창가, 봉선 할머니가 휠체어를 붙이고 벚꽃을 내려다보고 있다.", "💮 At a third-floor window of a care home by Yuseong Stream, Grandma Bongseon sits in a wheelchair looking down at the cherry blossoms."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "blossomwalk"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("petal_card", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("휠체어 꽃구경", "Blossoms by Wheelchair"));
      if (good) K.life?.add?.("social", 8);
      K.emit("blossomWalk", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "💮", color: "#fbcfe8", t: L("휠체어 꽃구경", "Blossoms by Wheelchair"), m: L(`${S.step + 1}/${N}장, 유성천 옆 요양원`, `Chapter ${S.step + 1}/${N}, A care home by Yuseong Stream`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "blossomwalk"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("💮 휠체어 꽃구경", "💮 Blossoms by Wheelchair"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("유성 요양원 달력에 계절 나들이 네 칸. 벚꽃길 입구 턱엔 경사판, 미는 손 명단엔 이름 열둘.", "Four seasonal outings on the Yuseong care home calendar. A ramp at the blossom path curb, twelve names on the pusher list."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yuseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orbl:" + S.step + a) - mix("orbl:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "blossomwalk-done";
            p.append(el("p", null, res.gift ? L("봉선 할머니가 꽃잎 붙인 엽서를 건넨다. \"그날 받은 거 반 나눴어. 너도 같이 받았으니까.\"", "Grandma Bongseon hands you a postcard with a petal on it. \"I split the one I caught that day. You caught it with me.\"") : L("예서가 달력을 가리킨다. \"가을 은행잎 나들이, 미는 손 하나 더 필요해요.\"", "Yeseo points at the calendar. \"The autumn ginkgo outing needs one more pusher.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.blossomWalk = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
