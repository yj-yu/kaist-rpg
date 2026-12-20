/* campus-hillroute.js: 🛑 언덕 위 정류장. 신성동 뒷산 아래 오래된 연구원 사택 단지 어르신들이 버스 타러 언덕길 팔백 미터를 걸어 내려오는 걸 보고, 통계를 하던 은퇴 연구원 해경 할머니, 초등 4학년 단우, 구청 교통과 나리 주무관(모두 지어낸 인물)과 주인공이 마을버스 노선을 제안하는 시내 이야기 다섯 장.
   - 버스로 도룡, 신성(doryong-sinseong)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 팔백 미터, 2장 세어 보기, 3장 노선 그리기, 4장 시범 운행, 5장 정류장 이름. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 route_map(언덕 노선 손그림 지도, 버프).
   이벤트 hillRoute {step, good, done, warm}
   API: KRPG.hillRoute = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.hillroute.v1"  끄기 ?hillroute=0, 시험 ?hillrouteany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]hillroute=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.hillroute.v1", ANY = /[?&]hillrouteany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["아침 여덟 시, 신성동 뒷산 아래 오래된 연구원 사택 단지. 정류장까지 언덕길이 팔백 미터다. 해경 할머니가 지팡이를 짚고 내려가다 중간 벤치에서 쉰다. 초등 4학년 단우가 옆에 앉는다. \"할머니, 버스가 여기까지 오면 안 돼요?\" 할머니가 웃는다. \"노선은 그냥 생기는 게 아니란다.\"", "Eight a.m. at an old researchers' housing complex below the hill behind Sinseong-dong. It's an eight-hundred-meter slope down to the bus stop. Grandma Haegyeong comes down with a cane and rests at a bench halfway. Fourth-grader Danu sits beside them. \"Grandma, can't the bus just come up here?\" Grandma smiles. \"Routes don't just appear.\""],
      [[["그럼 노선이 생기려면 무엇이 필요한지, 구청 교통과에 같이 물어보자고 한다", "Suggest asking the district transport office together what it takes to get a route"], 1, ["전화를 받은 나리 주무관이 말한다. \"주민 제안은 받아요. 대신 몇 분이 언제 타실지 숫자가 있어야 해요.\" 해경 할머니 눈이 반짝인다. \"숫자? 그건 내 전공이야.\" 단우가 공책을 꺼낸다.", "Officer Nari at the transport office answers. \"We do take resident proposals. But we need numbers: how many people, and when.\" Grandma Haegyeong's eyes light up. \"Numbers? That's my field.\" Danu pulls out a notebook."]],
       [["단우와 내일 아침 언덕을 내려오는 사람 수를 세어 보자고 한다", "Suggest counting the people coming down the hill with Danu tomorrow morning"], 1, ["일곱 시부터 아홉 시까지, 단우가 벤치에 앉아 바를 정 자를 긋는다. 지팡이 열하나, 유모차 넷, 장바구니 수레 여섯, 등교하는 아이 스물셋. 해경 할머니가 공책을 들여다본다. \"지팡이 열하나는 중간에 쉬었니?\" 단우가 고개를 끄덕인다. \"다요.\"", "From seven to nine, Danu sits on the bench and tallies. Eleven canes, four strollers, six shopping carts, twenty-three kids going to school. Grandma Haegyeong looks at the notebook. \"Did all eleven canes stop to rest?\" Danu nods. \"Every one.\""]],
       [["택시 부르면 되지 않냐고 한다", "Ask why they don't just call a taxi"], 0, ["해경 할머니가 말없이 일어나 다시 걷는다. 단우가 뒤에서 말한다. \"택시비가 장 보는 돈보다 많대요.\" 할머니는 정류장까지 두 번 더 쉰다.", "Grandma Haegyeong gets up without a word and keeps walking. Danu says from behind, \"Grandma says the taxi costs more than the groceries.\" Grandma rests twice more before the stop."]]]],
    [["해경 할머니 집 거실. 탁자에 나리 주무관이 두고 간 '노선 제안서' 빈 양식. 칸이 스무 개다. 할머니가 돋보기를 쓴다. \"하루 이용객, 시간대별, 반대 의견. 반대 의견이라니.\" 단우가 묻는다. \"누가 반대해요?\"", "Grandma Haegyeong's living room. On the table is the blank \"route proposal\" form Officer Nari left: twenty boxes. Grandma puts on reading glasses. \"Daily riders, by hour, objections. Objections?\" Danu asks, \"Who would object?\""],
      [[["설문지를 돌리는 대신, 일주일 동안 시간대마다 언덕을 오르내리는 사람을 단우와 나눠 센다", "Instead of a survey, split the counting with Danu: people going up and down the hill at each hour for a week"], 1, ["일주일 동안 아침, 점심, 저녁. 단우는 등교 전, 당신은 수업 사이, 해경 할머니는 오후. 숫자가 모이자 할머니가 막대그래프를 그린다. 아침 여덟 시와 오후 네 시에 기둥이 우뚝 솟는다. \"버스는 이 두 시간이면 돼.\"", "For a week: morning, noon, evening. Danu before school, you between classes, Grandma in the afternoons. When the numbers are in, Grandma draws a bar chart. Two tall bars stand out: 8 a.m. and 4 p.m. \"The bus only needs these two hours.\""]],
       [["언덕길 상가 주인들에게 버스가 들어오면 무엇이 걱정인지 미리 물어본다", "Ask the shop owners on the hill road ahead of time what worries them about a bus"], 1, ["세탁소 주인이 말한다. \"가게 앞 짐 내리는 자리가 없어질까 봐.\" 해경 할머니가 반대 의견 칸에 적고, 그 옆에 쓴다. '정류장은 세탁소 열 걸음 위.' 세탁소 주인이 웃는다. \"그럼 찬성.\"", "The dry cleaner says, \"I'm worried about losing the loading spot out front.\" Grandma Haegyeong writes it in the objections box, and beside it: \"Stop: ten steps above the dry cleaner.\" The dry cleaner laughs. \"Then I'm for it.\""]],
       [["빈칸은 대충 짐작해서 채우자고 한다", "Suggest filling in the blanks with rough guesses"], 0, ["해경 할머니가 돋보기를 벗는다. \"짐작한 숫자는 첫 질문에 무너져.\" 나리 주무관이 양식을 받아 들고 첫 칸을 가리킨다. \"이건 어떻게 세신 거예요?\" 아무도 대답하지 못한다.", "Grandma Haegyeong takes off the glasses. \"Guessed numbers collapse at the first question.\" Officer Nari takes the form and points at the first box. \"How did you count this?\" Nobody can answer."]]]],
    [["노선 그리기. 해경 할머니 거실 바닥에 동네 지도를 펼친다. 단우가 색연필을 쥔다. 큰 버스는 언덕 골목 굽잇길을 돌 수 없다. 나리 주무관이 말한다. \"마을버스 작은 차로도 회차할 곳이 있어야 해요.\"", "Drawing the route. A neighborhood map is spread on Grandma Haegyeong's living room floor. Danu grips colored pencils. A big bus can't make the bends in the hill alleys. Officer Nari says, \"Even a small village bus needs somewhere to turn around.\""],
      [[["사택 단지 꼭대기 빈 주차장 한 칸을 회차 자리로 쓰게 해 달라고 관리사무소에 부탁한다", "Ask the complex office to let the bus use one corner of the empty parking lot at the top as a turnaround"], 1, ["관리소장이 줄자를 들고 나온다. 마을버스 길이에 앞뒤 여유를 더한다. \"이 정도면 돼요. 대신 밤엔 주민 차 세우게 해 줘요.\" 단우가 지도 꼭대기에 동그라미를 친다. '돌아가는 곳.'", "The complex manager comes out with a tape measure, adding margin to a village bus's length. \"This works. But let residents park here at night.\" Danu circles the top of the map: \"Turnaround.\""]],
       ["friend", 1, ["친구가 학교 교통 동아리 둘을 데려온다. 대학생들이 지도에 굽잇길마다 회전 반경을 그려 넣고, 정류장 셋 사이 걸음 수를 잰다. 해경 할머니가 대학생 공책을 넘겨 본다. \"내가 삼십 년 전에 이렇게 셌으면 좋았을걸.\" 단우가 대학생 옆에서 걸음 수를 따라 센다.", "Your friend brings two people from the campus transportation club. They sketch turning radii at every bend on the map and pace out the steps between three stops. Grandma Haegyeong flips through their notebook. \"Wish I'd counted like this thirty years ago.\" Danu counts steps alongside them."]],
       [["언덕 정류장을 집집마다 앞에 하나씩, 열 개 넣자고 한다", "Suggest ten stops on the hill, one in front of every building"], 0, ["나리 주무관이 고개를 젓는다. \"그러면 팔백 미터에 이십 분이에요. 걷는 게 빨라요.\" 단우가 지운 자국 가득한 지도를 내려다본다.", "Officer Nari shakes their head. \"That's twenty minutes for eight hundred meters. Walking would be faster.\" Danu looks down at the map full of eraser marks."]]]],
    [["시범 운행 날. 아침 여덟 시, 작은 마을버스가 언덕을 오른다. 해경 할머니, 단우, 나리 주무관, 당신이 맨 앞자리에 탔다. 그런데 두 번째 굽잇길에서 택배 차가 길을 막고 있다. 기사님이 창밖을 본다. \"이거 매일 이러면 안 되는데.\"", "Trial run day. At eight a.m., a small village bus climbs the hill. Grandma Haegyeong, Danu, Officer Nari, and you sit up front. But at the second bend, a delivery truck is blocking the road. The driver looks out. \"Can't have this every day.\""],
      [[["택배 기사님과 이야기해, 아침 여덟 시와 오후 네 시엔 굽잇길 위쪽 빈터에 차를 대 달라고 부탁한다", "Talk with the delivery driver and ask them to park in the open spot above the bend at 8 a.m. and 4 p.m."], 1, ["택배 기사님이 시간표를 휴대폰에 적는다. \"그 두 시간만이면 돼요. 저도 저 언덕 오를 때 숨차요.\" 다음 날부터 택배 차가 빈터에 선다. 마을버스가 굽잇길을 한 번에 돈다. 단우가 박수를 친다.", "The delivery driver puts the times in their phone. \"Just those two hours? Fine. I'm out of breath on that hill too.\" From the next day, the truck parks in the open spot. The bus takes the bend in one go. Danu claps."]],
       [["해경 할머니와 시범 운행 승객 수, 걸린 시간을 정류장마다 적는다", "Log rider counts and times at each stop with Grandma Haegyeong"], 1, ["지팡이 승객 아홉, 유모차 둘, 수레 넷. 꼭대기에서 아래 정류장까지 육 분. 해경 할머니가 숫자를 제안서에 옮긴다. 나리 주무관이 고개를 끄덕인다. \"이 숫자면 위원회 통과돼요.\"", "Nine passengers with canes, two strollers, four carts. Six minutes from the top to the bottom stop. Grandma Haegyeong copies the numbers into the proposal. Officer Nari nods. \"These numbers will get through the committee.\""]],
       [["택배 차가 비킬 때까지 경적을 울리자고 한다", "Suggest honking until the delivery truck moves"], 0, ["경적이 언덕에 울린다. 택배 기사님이 상자를 안고 뛰어 나온다. 창문이 열리고 누군가 소리친다. \"애들 자요!\" 시범 운행은 십오 분 늦게 끝난다.", "The horn echoes up the hill. The delivery driver runs out clutching boxes. A window opens and someone shouts, \"Kids are sleeping!\" The trial ends fifteen minutes late."]]]],
    [["석 달 뒤, 노선이 정식으로 생긴다. 나리 주무관이 전화한다. \"언덕 위 정류장 이름을 주민이 지어도 된대요.\" 해경 할머니 거실에 동네 사람 열 명이 모였다. 단우가 칠판에 쓴다. '정류장 이름?'", "Three months later the route becomes official. Officer Nari calls. \"Residents can name the stop at the top of the hill.\" Ten neighbors gather in Grandma Haegyeong's living room. Danu writes on a little chalkboard: \"Stop name?\""],
      [[["언덕 중간 벤치 이야기를 꺼내, '쉬어 가는 벤치' 같은 동네 사람만 아는 이름을 붙이자고 한다", "Bring up the halfway bench and suggest a name only locals would get, like \"Resting Bench\""], 1, ["한 사람이 말한다. \"그 벤치에서 안 쉬어 본 사람이 없지.\" 투표 결과 아홉 표. 정류장 표지판에 '쉬어가는벤치'가 붙는다. 해경 할머니가 그 벤치에 앉아 사진을 찍는다. 이번엔 쉬려고 앉은 게 아니다.", "Someone says, \"Everyone's rested on that bench.\" Nine votes. The stop sign reads \"Resting Bench.\" Grandma Haegyeong sits on the bench for a photo. This time not to rest."]],
       [["단우에게 첫차 승객 수를 한 달 더 세어 구청에 보내는 '노선 기록 담당'을 맡긴다", "Make Danu the \"route recorder,\" counting first-bus riders for another month and sending it to the district"], 1, ["단우가 매일 아침 첫차에 타서 센다. 한 달 뒤 나리 주무관이 답장한다. '오후 네 시 차를 하나 늘립니다.' 해경 할머니가 단우 공책에 별을 그린다. \"숫자가 버스를 늘렸네.\"", "Danu rides the first bus every morning and counts. A month later Officer Nari replies: \"Adding one more 4 p.m. bus.\" Grandma Haegyeong draws a star in Danu's notebook. \"Your numbers got us another bus.\""]],
       [["이름은 아무래도 좋다며 구청이 정한 번호로 두자고 한다", "Say the name doesn't matter, leave it as the district's number"], 0, ["정류장 표지판엔 '신성 3-17'이 붙는다. 아무도 그 번호를 외우지 못한다. 단우가 친구에게 길을 알려 준다. \"그, 벤치 있는 데.\"", "The sign says \"Sinseong 3-17.\" Nobody can remember the number. Danu gives a friend directions: \"You know, the place with the bench.\""]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.route_map) K.bag.ITEMS.route_map = { ic: "🛑", n: ["언덕 노선 손그림 지도", "A hand-drawn hill route map"], price: 0, buff: 10, d: ["신성동 언덕 마을버스 노선을 단우가 색연필로 그린 지도. 꼭대기에 \"돌아가는 곳\". 들고 있으면 10분 동안 XP +10%.", "Danu's colored-pencil map of the Sinseong-dong hill bus route. \"Turnaround\" circled at the top. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("hil:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("hillroute:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🛑 신성동 언덕길 중간 벤치에서 해경 할머니가 지팡이를 세워 두고 쉬고 있다.", "🛑 At the bench halfway up the Sinseong-dong hill, Grandma Haegyeong rests with a cane propped beside them."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "hillroute"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("route_map", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("언덕 위 정류장", "The Stop at the Top of the Hill"));
      if (good) K.life?.add?.("social", 8);
      K.emit("hillRoute", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🛑", color: "#fca5a5", t: L("언덕 위 정류장", "The Stop at the Top of the Hill"), m: L(`${S.step + 1}/${N}장, 신성동 뒷산 아래 연구원 사택 단지 언덕길`, `Chapter ${S.step + 1}/${N}, The hill road to the old researchers' housing below the Sinseong-dong hill`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "hillroute"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🛑 언덕 위 정류장", "🛑 The Stop at the Top of the Hill"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("신성동 언덕 꼭대기 정류장 표지판에 \"쉬어가는벤치\"가 붙어 있다. 마을버스가 한 번에 굽잇길을 돈다.", "The sign at the top of the Sinseong-dong hill reads \"Resting Bench.\" The village bus takes the bend in one go."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도룡, 신성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doryong or Sinseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orhi:" + S.step + a) - mix("orhi:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "hillroute-done";
            p.append(el("p", null, res.gift ? L("단우가 색연필 지도를 접어 건넨다. \"하나 더 그렸어요. 이거 들고 첫차 타 봐요. 육 분이에요!\"", "Danu folds up a colored-pencil map and hands it over. \"I drew a spare. Take the first bus with it. Six minutes!\"") : L("해경 할머니가 막대그래프를 가리킨다. \"아침 여덟 시, 오후 네 시. 그때 와!\"", "Grandma Haegyeong points at the bar chart. \"Eight a.m., four p.m. Come then!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.hillRoute = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
