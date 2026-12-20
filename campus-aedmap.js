/* campus-aedmap.js: 🫀 육 분의 지도. 노은역 광장에서 칠복 할아버지가 쓰러졌을 때 약사 윤희가 가슴 압박을 했지만 자동심장충격기를 찾는 데 육 분이 걸린 뒤, 윤희 약사, 그날 달려갔던 중학생 기범, 퇴원한 칠복 할아버지(모두 지어낸 인물)와 주인공이 동네 자동심장충격기 지도를 만들고 심폐소생 교실을 여는 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 육 분, 2장 어디 있나, 3장 손바닥 교실, 4장 꺼진 불빛, 5장 돌아온 할아버지. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 aed_card(자동심장충격기 지도 카드, 버프).
   이벤트 aedMap {step, good, done, warm}
   API: KRPG.aedMap = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.aedmap.v1"  끄기 ?aedmap=0, 시험 ?aedmapany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]aedmap=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.aedmap.v1", ANY = /[?&]aedmapany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["노은역 광장 약국. 약사 윤희가 손목을 주무른다. 사흘 전 광장에서 칠복 할아버지가 쓰러졌다. 윤희 약사가 가슴을 눌렀고, 중학생 기범이 자동심장충격기를 찾으러 뛰었다. \"역에 있는 걸 가져오는 데 육 분 걸렸어요. 바로 옆 상가에도 있었는데, 아무도 몰랐어요.\" 할아버지는 다행히 병원에서 깨어났다.", "The pharmacy on Noeun Station plaza. Pharmacist Yunhui rubs their wrist. Three days ago, Grandpa Chilbok collapsed on the plaza. Yunhui did chest compressions while middle schooler Gibeom ran for a defibrillator. \"It took six minutes to bring the one from the station. There was one in the mall right next door, and nobody knew.\" Thankfully, Grandpa woke up in the hospital."],
      [[["기범을 찾아가 그날 어디로 뛰었는지 같이 걸어 보며 시간을 재 본다", "Find Gibeom and walk the route they ran that day together, timing it"], 1, ["기범이 앞장선다. 광장에서 역 계단, 개찰구 옆 벽, 다시 광장. 걸어서 사 분 십 초. 돌아오는 길에 기범이 상가 1층 기둥을 가리킨다. 초록 상자가 있다. \"여기 있었네. 삼십 초 거리.\" 기범이 한참 그 상자를 본다.", "Gibeom leads: plaza to station stairs, the wall by the gates, back to the plaza. Four minutes ten seconds at a walk. On the way back, Gibeom points at a pillar on the mall's ground floor. A green box. \"It was right here. Thirty seconds away.\" Gibeom stares at the box for a long time."]],
       [["윤희 약사와 노은역 반경 오백 미터 안 자동심장충격기를 하나씩 찾아 적자고 한다", "Suggest listing every defibrillator within five hundred meters of Noeun Station with Pharmacist Yunhui"], 1, ["윤희 약사가 약 봉투 뒷면에 동그라미를 그린다. 역, 상가, 아파트 관리소, 체육관. \"이거 다 찾으면 몇 개일까요?\" 공개된 설치 목록을 같이 띄워 본다. 열하나. 윤희 약사가 놀란다. \"열하나나 있는데 육 분이 걸렸어요.\"", "Pharmacist Yunhui draws a circle on the back of a pill bag: station, mall, apartment offices, gym. \"How many if we find them all?\" You pull up the public installation list together. Eleven. Yunhui is stunned. \"Eleven, and it still took six minutes.\""]],
       [["그런 일은 구급대가 하는 거라며 넘어간다", "Say that's what paramedics are for and let it go"], 0, ["윤희 약사가 손목을 다시 주무른다. \"구급차는 팔 분 걸렸어요.\" 광장엔 다시 사람들이 바쁘게 지나간다. 상가 기둥의 초록 상자는 여전히 아무도 보지 않는다.", "Pharmacist Yunhui rubs their wrist again. \"The ambulance took eight minutes.\" The plaza fills with busy people again. Nobody looks at the green box on the mall pillar."]]]],
    [["토요일, 기범과 기범네 반 친구 셋이 공책을 들고 모였다. 목록에 있는 열하나를 직접 찾아간다. 그런데 셋째 아파트 관리소에서 경비원이 고개를 갸웃한다. \"그거 관리소 안 사무실에 있어요. 밤엔 잠겨요.\"", "Saturday. Gibeom and three classmates gather with notebooks to visit all eleven on the list. But at the third apartment office, the guard tilts their head. \"That's inside the office. It's locked at night.\""],
      [[["상자마다 '밤에도 열리나, 몇 층 어디, 입구에서 몇 걸음'을 칸으로 나눠 적자고 한다", "Suggest logging each box in columns: open at night? which floor and where? how many steps from the entrance?"], 1, ["아이들이 칸을 나눈다. 열하나 가운데 밤에도 열리는 곳은 여섯. 기범이 걸음 수를 센다. \"체육관은 입구에서 마흔두 걸음, 계단 밑.\" 공책 한 장이 금세 빽빽해진다. 윤희 약사가 표를 보고 말한다. \"이게 진짜 지도네요.\"", "The kids rule the columns. Of eleven, six are open at night. Gibeom counts steps. \"Gym: forty-two steps from the entrance, under the stairs.\" A page fills up fast. Pharmacist Yunhui looks at the table. \"Now that's a real map.\""]],
       [["관리소장님께 밤에 잠기는 상자를 바깥 현관 쪽으로 옮길 수 있는지 여쭤본다", "Ask the complex manager whether the box that's locked at night could move to the outer entrance"], 1, ["관리소장이 사무실 벽에서 상자를 내려다본다. \"그러고 보니 밤에 쓰러지면 못 꺼내겠네.\" 다음 주, 초록 상자가 현관 우편함 옆으로 옮겨진다. 관리소장이 그 위에 손글씨를 붙인다. '밤에도 열립니다.'", "The manager looks at the box on the office wall. \"Come to think of it, nobody could get it out at night.\" The next week the green box moves next to the lobby mailboxes. The manager tapes a handwritten note above it: \"Open at night too.\""]],
       [["목록에 있으니 직접 안 가 봐도 된다며 그대로 지도에 옮긴다", "Say it's on the list, so just copy it onto the map without visiting"], 0, ["지도에 점 열하나가 찍힌다. 다섯은 밤에 잠겨 있고, 하나는 상가 공사로 치워진 뒤다. 아무도 그걸 모른다.", "Eleven dots go on the map. Five are locked at night, and one was removed during mall renovations. Nobody knows."]]]],
    [["노은역 광장 약국 앞, 저녁 일곱 시. 윤희 약사가 연습용 인형 둘을 빌려 왔다. 상가 사람들 열둘이 머뭇거리며 모였다. 떡집 주인이 말한다. \"나는 무서워서 못 누를 것 같아. 갈비뼈 부러지면 어떡해?\"", "Outside the pharmacy on Noeun Station plaza, seven p.m. Pharmacist Yunhui has borrowed two practice manikins. Twelve people from the mall gather hesitantly. The rice cake shop owner says, \"I don't think I could press. What if I break a rib?\""],
      [[["윤희 약사가 그날 할아버지 가슴을 눌렀던 이야기부터 하게 하고, 박자에 맞춰 같이 눌러 보자고 한다", "Have Pharmacist Yunhui start with the story of that day, then press along together to a beat"], 1, ["윤희 약사가 말한다. \"저도 무서웠어요. 그래도 누르는 게 안 누르는 것보다 나아요.\" 휴대폰에서 빠른 박자가 흐른다. 열두 명이 인형 둘을 번갈아 누른다. 떡집 주인 이마에 땀이 맺힌다. \"이거 생각보다 세게 눌러야 하네.\"", "Pharmacist Yunhui says, \"I was scared too. But pressing is better than not pressing.\" A fast beat plays from a phone. Twelve people take turns on the two manikins. Sweat beads on the rice cake shop owner's forehead. \"You have to push harder than you'd think.\""]],
       ["friend", 1, ["친구가 학교 응급처치 동아리 둘을 데려온다. 대학생들이 자동심장충격기 연습기를 열어 음성 안내를 틀고, 패드 붙이는 자리를 스티커로 보여 준다. 기범이 맨 앞에서 따라 한다. \"기계가 다 말해 주네요!\" 떡집 주인이 연습기를 두 번 더 연다.", "Your friend brings two people from the campus first-aid club. They open a training defibrillator, play its voice prompts, and show where the pads go with stickers. Gibeom follows along up front. \"The machine tells you everything!\" The rice cake shop owner opens the trainer two more times."]],
       [["시간이 없으니 동영상 링크만 돌리고 끝내자고 한다", "Say there's no time, so just share a video link and call it done"], 0, ["상가 단체 대화방에 링크가 올라간다. 읽음 표시가 열둘. 끝까지 본 사람은 둘. 떡집 주인은 여전히 갈비뼈 걱정을 한다.", "The link goes up in the mall group chat. Twelve read receipts. Two people watch it to the end. The rice cake shop owner is still worried about ribs."]]]],
    [["지도를 붙인 지 한 달. 기범이 밤에 동네를 돌다 체육관 계단 밑 상자 앞에서 멈춘다. 상자 위 초록 불이 꺼져 있다. 열어 보니 패드 봉투에 적힌 날짜가 지났다. \"이거 쓰려고 열었는데 안 되면 어떡해요.\"", "A month after the map goes up. Walking the neighborhood at night, Gibeom stops at the box under the gym stairs. The green light on top is off. Inside, the date on the pad packet has passed. \"What if someone opens this and it doesn't work?\""],
      [[["기범과 상자 옆에 붙은 관리 책임자 연락처로 바로 전화하고, 지도 표에 '점검 날짜' 칸을 더하자고 한다", "Call the manager listed on the box right away with Gibeom, and add a \"last checked\" column to the map table"], 1, ["체육관 관리 담당자가 이튿날 새 패드와 배터리를 들고 온다. \"알려 줘서 고마워요. 사실 몇 달 못 봤어요.\" 기범이 표에 칸을 더한다. 아이들이 한 달에 한 번 돌며 초록 불을 확인하기로 한다.", "The gym's facility manager arrives the next day with new pads and a battery. \"Thanks for telling us. Honestly, I hadn't checked in months.\" Gibeom adds the column. The kids decide to make the rounds monthly and check the green lights."]],
       [["윤희 약사에게 상자마다 '불 꺼졌으면 이 번호로' 스티커를 붙이자고 제안한다", "Suggest to Pharmacist Yunhui a sticker on every box: \"If the light's off, call this number\""], 1, ["윤희 약사가 약국 프린터로 스티커를 뽑는다. 상자 열하나에 하나씩. 일주일 뒤 모르는 사람에게서 전화가 온다. \"역 상자 불이 깜박여요.\" 윤희 약사가 웃는다. \"스티커가 일하네요.\"", "Pharmacist Yunhui prints stickers on the pharmacy printer, one for each of the eleven boxes. A week later a stranger calls. \"The station box light is blinking.\" Yunhui smiles. \"The stickers are working.\""]],
       [["불 하나 꺼진 건 큰일 아니라며 지나간다", "Say one light being off is no big deal and walk on"], 0, ["두 달 뒤 체육관에서 배구하던 어르신이 어지럽다며 주저앉는다. 누군가 계단 밑 상자를 연다. 기계가 아무 말도 하지 않는다. 다행히 그날은 어지럼증이었다.", "Two months later, an elder playing volleyball at the gym sits down, dizzy. Someone opens the box under the stairs. The machine says nothing. Luckily, it was only dizziness that day."]]]],
    [["봄. 칠복 할아버지가 지팡이를 짚고 노은역 광장 약국에 들어선다. 퇴원하고 처음이다. 윤희 약사가 일어선다. 기범이 약국 구석에서 공책을 덮는다. 할아버지가 말한다. \"나 살린 사람들 얼굴 보러 왔어. 근데 뭐 하고 있었어?\"", "Spring. Grandpa Chilbok walks into the Noeun Station plaza pharmacy with a cane, the first time since leaving the hospital. Pharmacist Yunhui stands up. In the corner, Gibeom closes the notebook. Grandpa says, \"Came to see the faces of the people who saved me. What were you all up to?\""],
      [[["칠복 할아버지께 지도와 교실 이야기를 하고, 다음 교실에서 그날 이야기를 직접 들려 달라고 부탁한다", "Tell Grandpa Chilbok about the map and classes and ask them to tell their story at the next class"], 1, ["다음 교실엔 마흔 명이 모인다. 칠복 할아버지가 맨 앞에 선다. \"나는 쓰러진 것밖에 기억이 안 나. 근데 이 학생이 뛰었대.\" 기범이 귀까지 빨개진다. 그날 인형을 누르는 손들이 처음보다 훨씬 세다.", "Forty people come to the next class. Grandpa Chilbok stands up front. \"All I remember is falling. But this kid ran, they tell me.\" Gibeom goes red to the ears. The hands pressing the manikins that day push much harder than the first time."]],
       [["기범네 반이 만든 지도를 노은역 게시판과 아파트 엘리베이터에 붙이고, 다음 학년이 점검 당번을 잇게 한다", "Post the class's map on the Noeun Station board and in apartment elevators, and have the next grade take over the check rounds"], 1, ["노은역 게시판에 지도가 붙는다. 점 열하나 옆에 걸음 수, 밤에 열리는지, 점검 날짜. 기범이 다음 학년 후배 셋을 데리고 첫 점검을 돈다. 칠복 할아버지가 그 뒤를 천천히 따라온다. \"나도 당번 할래.\"", "The map goes up on the Noeun Station board: eleven dots with step counts, night access, check dates. Gibeom takes three younger students on their first round. Grandpa Chilbok follows slowly behind. \"I want to be on rotation too.\""]],
       [["할아버지가 무사하시니 이제 다 끝났다고 한다", "Say Grandpa's fine now, so it's all over"], 0, ["윤희 약사가 연습용 인형을 돌려보낸다. 지도의 점검 날짜 칸은 그 뒤로 비어 있다. 반년 뒤 상가 기둥 초록 불이 조용히 꺼진다.", "Pharmacist Yunhui sends the practice manikins back. The check-date column stays empty after that. Half a year later, the green light on the mall pillar quietly goes out."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.aed_card) K.bag.ITEMS.aed_card = { ic: "🫀", n: ["자동심장충격기 지도 카드", "A defibrillator map card"], price: 0, buff: 10, d: ["노은역 반경 오백 미터 자동심장충격기 열하나를 걸음 수와 함께 적은 손바닥 카드. 들고 있으면 10분 동안 XP +10%.", "A palm-sized card listing all eleven defibrillators within 500 m of Noeun Station, with step counts. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("aed:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("aedmap:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🫀 노은역 광장 약국, 윤희 약사가 손목을 주무르며 \"육 분 걸렸어요\" 한다.", "🫀 At the Noeun Station plaza pharmacy, Pharmacist Yunhui rubs their wrist: \"It took six minutes.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "aedmap"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("aed_card", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("육 분의 지도", "The Six-Minute Map"));
      if (good) K.life?.add?.("social", 8);
      K.emit("aedMap", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🫀", color: "#fecaca", t: L("육 분의 지도", "The Six-Minute Map"), m: L(`${S.step + 1}/${N}장, 노은역 광장 약국`, `Chapter ${S.step + 1}/${N}, The pharmacy on Noeun Station plaza`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "aedmap"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🫀 육 분의 지도", "🫀 The Six-Minute Map"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("노은역 게시판에 자동심장충격기 지도가 붙어 있다. 점 열하나, 점검 날짜 칸이 이번 달까지 채워져 있다.", "The defibrillator map hangs on the Noeun Station board. Eleven dots, check dates filled in through this month."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 노은에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Noeun and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orae:" + S.step + a) - mix("orae:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "aedmap-done";
            p.append(el("p", null, res.gift ? L("기범이 손바닥만 한 카드를 내민다. \"지도 줄인 거예요. 학교 근처에도 이거 만들어 봐요. 걸음 수 꼭 세고요!\"", "Gibeom holds out a palm-sized card. \"A mini version of the map. Make one near your school too. Count the steps!\"") : L("윤희 약사가 박자를 손가락으로 두드린다. \"다음 교실 목요일 일곱 시예요. 꼭 와서 눌러 봐요.\"", "Pharmacist Yunhui taps out the beat with a finger. \"Next class is Thursday at seven. Come press.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.aedMap = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
