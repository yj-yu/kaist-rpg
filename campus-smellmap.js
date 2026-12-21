/* campus-smellmap.js: 👃 냄새 일기. 관평동 아파트 주민들이 여름밤 고약한 냄새를 옆 공단 공장 탓으로 돌리며 단체 민원을 준비하자, 동대표 혜원, 공장 환경 담당 석진 주임, 초등 6학년 준오(모두 지어낸 인물)와 주인공이 냄새가 언제 어디서 나는지 일기로 모아 진짜 원인을 찾는 시내 이야기 다섯 장.
   - 버스로 관평, 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 단체 민원, 2장 냄새 일기, 3장 지도, 4장 맨홀, 5장 같이 쓰는 표. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 smell_note(냄새 일기 한 장, 버프).
   이벤트 smellMap {step, good, done, warm}
   API: KRPG.smellMap = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.smellmap.v1"  끄기 ?smellmap=0, 시험 ?smellmapany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]smellmap=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.smellmap.v1", ANY = /[?&]smellmapany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["팔월 밤, 관평동 아파트 단지 관리사무소. 동대표 혜원이 서명지를 넘긴다. 이름이 이백 개가 넘는다. '공단 공장 악취 단속 요청.' 혜원이 말한다. \"밤마다 창문을 못 열어요. 저 공장 말고 뭐가 있겠어요.\" 6학년 준오가 서명지 옆에서 코를 막는다. \"근데 어떤 날은 안 나요.\"", "An August night, the management office of a Gwanpyeong-dong apartment complex. Resident rep Hyewon flips through a petition with over two hundred names: \"Request crackdown on factory odor from the industrial park.\" Hyewon says, \"We can't open our windows at night. What else could it be but that factory?\" Sixth-grader Juno pinches their nose by the petition. \"But some nights it doesn't smell.\""],
      [[["준오 말을 붙잡아, 냄새 나는 날과 안 나는 날을 먼저 적어 보자고 한다", "Pick up on Juno's point and suggest first writing down which nights smell and which don't"], 1, ["혜원이 서명지를 내려놓는다. \"적어서 뭐 하게요?\" 그래도 준오가 공책 한 장을 칸으로 나눈다. 날짜, 시각, 냄새 세기, 바람, 날씨. 첫 줄을 적는다. '8월 12일 밤 10시, 세기 4, 바람 없음, 더움.' 혜원이 공책을 들여다본다. \"바람은 왜?\"", "Hyewon sets the petition down. \"What's the point of writing it down?\" But Juno divides a notebook page into columns: date, time, strength, wind, weather. First row: \"Aug 12, 10 p.m., strength 4, no wind, hot.\" Hyewon peers at it. \"Why wind?\""]],
       [["민원을 내기 전에 공장 쪽에 먼저 이야기를 들어 보자고 한다", "Suggest hearing the factory's side before filing the complaint"], 1, ["다음 날, 공장 정문. 환경 담당 석진 주임이 나온다. 얼굴이 굳어 있다. \"또 민원이에요?\" 혜원이 말한다. \"아직 안 냈어요. 물어보러 왔어요.\" 주임이 잠깐 멈춘다. \"그럼 들어오세요. 저희 배출 기록 보여 드릴게요.\"", "Next day, the factory gate. Environmental officer Seokjin comes out, face tight. \"Another complaint?\" Hyewon says, \"We haven't filed it. We came to ask.\" The officer pauses. \"Then come in. I'll show you our emission records.\""]],
       [["서명이 이백 개면 충분하니 바로 내자고 한다", "Say two hundred signatures is plenty, so file it now"], 0, ["민원이 들어가고 구청 단속반이 공장을 조사한다. 배출 기준 이내. 공장은 '근거 없는 민원'이라는 답을 단지 게시판에 붙인다. 그날 밤에도 냄새가 난다.", "The complaint goes in and district inspectors check the factory: within emission limits. The factory posts a reply on the complex board: \"Groundless complaint.\" That night it smells again."]]]],
    [["준오 공책이 삼 주째. 줄이 스물하나. 그런데 냄새 세기가 들쭉날쭉하다. 공장이 쉬는 일요일 밤에도 세기 5가 있다. 혜원이 공책을 보며 미간을 찌푸린다. \"일요일엔 공장 안 돌잖아.\"", "Juno's notebook, week three: twenty-one rows. But the strength jumps around, and there's a 5 on a Sunday night when the factory is closed. Hyewon frowns at the notebook. \"The factory doesn't run on Sundays.\""],
      [[["동마다 한 사람씩 '냄새 일기 짝꿍'을 정해 같은 시각에 같이 적게 하자고 한다", "Suggest one \"smell diary buddy\" per building, all logging at the same time"], 1, ["열두 동에서 열두 명이 밤 열 시마다 적는다. 일주일 모아 보니 냄새는 늘 관평천 쪽 세 동에서 먼저, 세게 난다. 공장 쪽 동은 오히려 약하다. 혜원이 표를 거꾸로 들어 본다. \"이거 내가 생각한 거랑 반대네.\"", "Twelve people in twelve buildings log at 10 p.m. each night. A week in, the smell always hits first and strongest in the three buildings by Gwanpyeongcheon stream. The buildings near the factory are weaker. Hyewon turns the table upside down. \"This is the opposite of what I thought.\""]],
       [["석진 주임에게 공장 가동 시간표를 받아 준오 공책과 나란히 놓아 본다", "Get the factory's operating schedule from Officer Seokjin and lay it beside Juno's notebook"], 1, ["석진 주임이 출력물을 들고 온다. 둘을 나란히 놓으니 맞는 칸이 거의 없다. 가동이 멈춘 밤에도 냄새, 가동이 센 날 오히려 안 남. 주임이 조용히 말한다. \"저도 사실 저희 탓인 줄 알고 마음 졸였어요.\"", "Officer Seokjin brings a printout. Side by side, almost nothing lines up: smell on nights the plant was idle, none on heavy-run days. The officer says quietly, \"Honestly I was worried it was us, too.\""]],
       [["일요일 줄은 잘못 적은 거라며 지운다", "Say the Sunday row must be a mistake and erase it"], 0, ["준오가 지우개를 쥐고 머뭇거린다. \"근데 진짜 났어요.\" 공책은 공장 쪽으로 깔끔하게 맞춰진다. 그 공책을 본 사람은 아무도 설득되지 않는다.", "Juno hesitates with the eraser. \"But it really smelled.\" The notebook gets tidied up to point at the factory. Nobody who sees it is convinced."]]]],
    [["관리사무소 탁자에 단지 배치도. 준오가 열두 동 냄새 세기를 색연필로 칠한다. 관평천 쪽이 빨갛다. 혜원이 묻는다. \"그럼 천에서 나는 건가? 근데 천은 깨끗해 보이던데.\"", "A complex site plan on the office table. Juno colors in each building's smell strength. The Gwanpyeongcheon side is red. Hyewon asks, \"So it's the stream? But the stream looks clean.\""],
      [[["빨간 쪽 산책로를 밤 열 시에 같이 걸으며, 냄새가 가장 센 지점을 걸음으로 찾아보자고 한다", "Suggest walking the path on the red side at 10 p.m. together, pacing out where the smell is strongest"], 1, ["준오가 코를 킁킁대며 앞장선다. 천 쪽 산책로 가운데쯤, 냄새가 확 진해진다. 발밑에 쇠 뚜껑이 있다. 우수관 맨홀이다. 뚜껑 틈에서 따뜻한 바람이 올라온다. 준오가 소리친다. \"여기예요!\"", "Juno leads, sniffing. Halfway along the stream path, the smell suddenly thickens. Underfoot is an iron cover: a storm drain manhole. Warm air rises from the gap. Juno shouts, \"Here!\""]],
       ["friend", 1, ["친구가 학교 환경공학 동아리 둘을 데려온다. 대학생들이 휴대용 가스 측정기를 들고 단지와 천 사이를 열 군데 잰다. 숫자가 가장 높은 곳은 산책로 맨홀 위. 공장 담장 옆은 낮다. 석진 주임이 측정기 화면을 사진으로 찍는다. \"이거 저희 보고서에 같이 넣어도 될까요?\"", "Your friend brings two people from the campus environmental engineering club. With a portable gas meter, they measure ten spots between the complex and the stream. The highest reading is right over the manhole on the path; by the factory wall it's low. Officer Seokjin photographs the screen. \"Could we put this in our report too?\""]],
       [["색칠이 애매하니 그냥 공장 쪽을 빨갛게 다시 칠하자고 한다", "Say the coloring is unclear, so just recolor the factory side red"], 0, ["준오가 색연필을 내려놓는다. 혜원도 말이 없다. 다시 칠한 배치도는 아무도 보지 않는다. 그날 밤 천 쪽 세 동에서 또 창문이 닫힌다.", "Juno puts the colored pencil down. Hyewon says nothing. Nobody looks at the recolored plan. That night the three stream-side buildings close their windows again."]]]],
    [["맨홀을 찾았다. 그런데 누구한테 말해야 하나. 혜원이 구청 번호를 찾다 멈춘다. \"이백 명이 공장 탓하는 서명을 했잖아요. 이제 와서 어떻게 해요.\" 단지 단체 대화방엔 여전히 '공장 문 닫아라' 글이 올라온다.", "The manhole's found. But who to tell? Hyewon stops while looking up the district number. \"Two hundred people signed blaming the factory. What do we do now?\" The complex group chat still has posts saying \"Shut the factory.\""],
      [[["혜원이 준오 공책과 지도를 대화방에 올리고, 처음엔 자기도 공장 탓을 했다고 먼저 말하게 한다", "Have Hyewon post Juno's notebook and map in the chat, and say first that they blamed the factory too at the start"], 1, ["혜원이 쓴다. '저도 공장인 줄 알았어요. 준오 공책을 보니 아니었어요.' 지도 사진 아래 댓글이 달린다. '우리 동이 제일 빨갛네.' '맨홀 위에 아이들 놀던데.' 공장 문 닫으라던 사람이 짧게 쓴다. '미안하네요.'", "Hyewon writes: \"I thought it was the factory too. Juno's notebook showed me otherwise.\" Comments appear under the map photo: \"Our building is the reddest.\" \"Kids play right over that manhole.\" Someone who'd demanded the factory close writes briefly: \"My apologies.\""]],
       [["준오, 석진 주임과 같이 구청 하수 담당에 지도와 측정 기록을 들고 간다", "Take the map and readings to the district sewer office with Juno and Officer Seokjin"], 1, ["구청 담당자가 지도를 펼친다. \"우수관에 생활하수가 잘못 섞여 들어가는 곳이 있나 보네요. 여름엔 그게 썩어요.\" 이 주 뒤 작업차가 와서 맨홀을 열고 관을 살핀다. 잘못 연결된 관 하나가 나온다. 준오가 작업하는 사람들 옆에서 공책을 들고 서 있다.", "The district officer spreads out the map. \"Looks like household sewage is wrongly leaking into the storm drain. In summer it rots.\" Two weeks later a work truck opens the manhole and checks the pipes. One misconnected pipe turns up. Juno stands beside the crew holding the notebook."]],
       [["조용히 맨홀만 고치고, 서명 이야기는 덮어 두자고 한다", "Say quietly get the manhole fixed and bury the petition business"], 0, ["맨홀이 고쳐지고 냄새가 줄어든다. 하지만 대화방엔 '공장이 몰래 뭘 바꿨나 봐' 글이 올라온다. 석진 주임은 다시는 단지 쪽 전화를 받지 않는다.", "The manhole gets fixed and the smell fades. But the group chat says, \"The factory must have changed something on the sly.\" Officer Seokjin never takes the complex's calls again."]]]],
    [["구월 밤. 관평천 쪽 세 동 창문이 활짝 열려 있다. 준오 공책 마지막 줄: '세기 0.' 혜원과 석진 주임이 관리사무소 앞 벤치에 같이 앉아 있다. 석진 주임이 말한다. \"다음에 또 냄새 나면, 저희한테 먼저 물어봐 주시면 좋겠어요.\"", "A September night. The three stream-side buildings have their windows wide open. Last row in Juno's notebook: \"Strength 0.\" Hyewon and Officer Seokjin sit together on a bench outside the office. The officer says, \"Next time there's a smell, I'd appreciate it if you asked us first.\""],
      [[["단지와 공장이 같이 보는 '냄새 일기' 표를 만들어, 냄새 나는 날 양쪽이 같은 표에 적게 하자고 한다", "Suggest a shared smell diary that both the complex and the factory log to whenever there's an odor"], 1, ["혜원이 표를 만들고 석진 주임이 공장 가동 칸을 더한다. 준오가 맨 위에 쓴다. '탓하기 전에 적기.' 한 달 뒤 냄새가 하루 난다. 표를 보니 공장이 그날 오후 설비를 청소했다. 석진 주임이 먼저 단지에 전화한다.", "Hyewon builds the table and Officer Seokjin adds a factory-operations column. Juno writes at the top: \"Log before you blame.\" A month later there's one smelly day. The table shows the factory cleaned equipment that afternoon. Officer Seokjin calls the complex first."]],
       [["준오가 6학년 과학 발표에서 냄새 일기를 발표하게 하고, 공장과 단지 사람을 둘 다 초대한다", "Have Juno present the smell diary at the sixth-grade science fair and invite both the factory and residents"], 1, ["발표 날, 혜원과 석진 주임이 교실 뒤에 나란히 서 있다. 준오가 화면에 지도를 띄운다. \"처음엔 다들 공장이라고 했어요. 근데 적어 보니까 맨홀이었어요.\" 교실 뒤에서 두 어른이 동시에 박수를 친다.", "On presentation day, Hyewon and Officer Seokjin stand side by side at the back of the classroom. Juno puts the map on screen. \"At first everyone said it was the factory. But when we wrote it down, it was a manhole.\" At the back, both adults clap at the same moment."]],
       [["냄새가 사라졌으니 공책도 버리자고 한다", "Say the smell's gone, so toss the notebook"], 0, ["준오가 공책을 재활용함에 넣는다. 이듬해 팔월, 다른 동에서 냄새가 난다. 대화방에 다시 글이 올라온다. '공장 또 시작이네.'", "Juno drops the notebook in the recycling bin. The next August, a different building smells something. A post goes up in the chat: \"The factory's at it again.\""]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.smell_note) K.bag.ITEMS.smell_note = { ic: "👃", n: ["냄새 일기 한 장", "A smell diary page"], price: 0, buff: 10, d: ["관평동 준오 공책에서 찢어 준 냄새 일기 한 장. 맨 위에 \"탓하기 전에 적기\". 들고 있으면 10분 동안 XP +10%.", "A smell diary page torn from Juno's notebook in Gwanpyeong-dong. At the top: \"Log before you blame.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sme:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("smellmap:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("👃 관평동 아파트 관리사무소, 혜원이 이백 명 넘게 서명한 민원지를 넘기고 있다.", "👃 At a Gwanpyeong-dong apartment office, Hyewon flips through a petition with over two hundred signatures."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "smellmap"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("smell_note", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("냄새 일기", "The Smell Diary"));
      if (good) K.life?.add?.("social", 8);
      K.emit("smellMap", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "👃", color: "#fde68a", t: L("냄새 일기", "The Smell Diary"), m: L(`${S.step + 1}/${N}장, 관평동 아파트 단지와 관평천 산책로`, `Chapter ${S.step + 1}/${N}, A Gwanpyeong-dong apartment complex and the Gwanpyeongcheon path`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "smellmap"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("👃 냄새 일기", "👃 The Smell Diary"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관평동 관리사무소 벽에 단지와 공장이 같이 쓰는 냄새 일기 표가 붙어 있다. 맨 위에 \"탓하기 전에 적기\".", "On the Gwanpyeong-dong office wall hangs the smell diary shared by the complex and the factory. At the top: \"Log before you blame.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평, 전민에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong or Jeonmin and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orsm:" + S.step + a) - mix("orsm:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "smellmap-done";
            p.append(el("p", null, res.gift ? L("준오가 공책 한 장을 찢어 준다. \"빈 칸이에요. 기숙사에서 이상한 냄새 나면 먼저 적어요. 바람 칸 꼭이요!\"", "Juno tears out a notebook page. \"It's blank. If your dorm smells weird, log it first. Don't skip the wind column!\"") : L("혜원이 표를 가리킨다. \"냄새 나면 여기부터! 공장 칸은 석진 주임님이 채워요.\"", "Hyewon points at the table. \"If it smells, start here! Officer Seokjin fills in the factory column.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.smellMap = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
