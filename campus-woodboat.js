/* campus-woodboat.js: ⛵ 갈마호 진수식. 통영 조선소 목수였다가 손주 곁으로 대전 갈마동에 온 일흔하나 봉석(지어낸 인물)이 아파트 지하 창고에서 혼자 짓던 작은 나무배를, 열 살 주아와 동네 아이들이 함께 완성해 갑천에 띄우는 시내 이야기 다섯 장.
   - 버스로 월평, 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 지하 창고의 뼈대, 2장 판재 휘기, 3장 먼지와 소리, 4장 띄울 물, 5장 진수식. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 boat_plank(나무배 판재 조각, 버프).
   이벤트 woodBoat {step, good, done, warm}
   API: KRPG.woodBoat = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.woodboat.v1"  끄기 ?woodboat=0, 시험 ?woodboatany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]woodboat=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.woodboat.v1", ANY = /[?&]woodboatany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["갈마동 아파트 지하 창고 문틈으로 사포질 소리가 새어 나온다. 안에는 어른 키만 한 나무 뼈대가 거꾸로 엎어져 있다. 배 밑바닥이다. 일흔하나 봉석이 톱밥을 털며 돌아본다. \"통영 조선소에서 마흔 해 배를 짰지. 손주 따라 대전 왔더니 바다가 없어. 손이 심심해서.\"", "The sound of sanding drifts from the storage room in a Galma apartment basement. Inside, a wooden frame as long as a grown person lies upside down. It's the hull of a boat. Seventy-one-year-old Bongseok brushes off sawdust and turns around. \"Forty years building boats at a Tongyeong shipyard. Moved to Daejeon to be near my grandkid, and there's no sea. My hands get bored.\""],
      [[["뼈대를 손으로 쓸어 보며 어떤 배가 될지 묻는다", "Run a hand along the frame and ask what kind of boat it'll be"], 1, ["\"돛 하나 다는 작은 배. 둘이 타면 꽉 차.\" 봉석이 갈비뼈 같은 늑재를 하나하나 짚는다. \"이건 참나무, 이건 삼나무. 못은 구리못. 바닷물에도 안 녹슬게.\" 눈이 반짝인다. \"여긴 바닷물 없지만.\"", "\"A little boat with one sail. Fits two, snug.\" Bongseok taps the ribs one by one. \"This is oak, this is cedar. Copper nails, so the salt water won't rust them.\" Their eyes glint. \"Not that there's salt water here.\""]],
       [["이걸 누구랑 같이 짓는지 묻는다", "Ask who they're building it with"], 1, ["봉석이 웃는다. \"누구긴, 나 혼자지.\" 그때 창고 문이 열리고 열 살 주아가 고개를 내민다. \"할아버지, 또 여기 있어요? 그거 저도 만져 봐도 돼요?\" 봉석이 사포를 내민다.", "Bongseok laughs. \"Who else? Just me.\" Then the door opens and ten-year-old Juah pokes their head in. \"Grandpa, you're down here again? Can I touch it too?\" Bongseok holds out a sheet of sandpaper."]],
       [["대전엔 띄울 데도 없는데 뭐 하러 짓느냐고 한다", "Ask why bother, when there's nowhere to sail it in Daejeon"], 0, ["봉석 손이 멈춘다. \"그렇지. 띄울 데가 없지.\" 사포를 내려놓고 불을 끈다.", "Bongseok's hands stop. \"Right. Nowhere to sail it.\" They set down the sandpaper and switch off the light."]]]],
    [["옆판을 붙일 차례다. 긴 삼나무 판재를 김으로 쪄서 휘어야 하는데, 혼자서는 판재 한쪽을 잡고 다른 쪽을 못에 박을 수가 없다. 봉석이 허리를 짚는다. \"조선소에선 다섯이 붙던 일이야.\"", "Time to attach the side planks. The long cedar boards have to be steamed and bent, but alone, Bongseok can't hold one end and nail the other. They press a hand to their back. \"At the yard, five people did this.\""],
      [[["주아와 동네 아이들로 주말 '배 짓는 반'을 꾸린다", "Start a weekend 'boatbuilding class' with Juah and the neighborhood kids"], 1, ["토요일, 창고에 아이 여섯이 모인다. 봉석이 소리친다. \"하나, 둘, 셋에 눌러!\" 김 나는 판재가 뼈대를 따라 휘어 붙는다. 아이들이 환호한다. 주아가 첫 구리못을 박는다. 조금 비뚤다. 봉석이 그대로 둔다.", "Saturday, six kids crowd into the storage room. Bongseok calls out, \"Press on one, two, three!\" The steaming plank bends along the frame and holds. The kids cheer. Juah drives in the first copper nail, a little crooked. Bongseok leaves it."]],
       ["friend", 1, ["친구가 학교 목공 동아리를 데려온다. 대학생들이 판재 끝을 잡고, 봉석이 못을 친다. 한 학생이 각도기를 꺼내 들자 봉석이 웃는다. \"배는 눈으로 짓는 거야. 봐, 이 곡선.\" 학생이 각도기를 슬그머니 주머니에 넣는다.", "Your friend brings the campus woodworking club. The students hold the plank ends while Bongseok drives the nails. One student pulls out a protractor, and Bongseok laughs. \"You build a boat by eye. Look at that curve.\" The protractor quietly goes back in the pocket."]],
       [["판재 대신 값싼 합판을 쓰자고 한다", "Suggest using cheap plywood instead of planks"], 0, ["봉석이 합판 끝을 구부려 본다. 뚝 하고 금이 간다. \"물 먹으면 한 철도 못 가.\"", "Bongseok bends the end of a plywood sheet. It cracks. \"Soak this and it won't last a season.\""]]]],
    [["관리사무소 쪽지가 창고 문에 붙었다. '지하 창고 톱밥 먼지가 주차장 차에 내려앉는다는 민원이 있습니다. 소음도 있고요. 공구 작업을 멈춰 주세요.'", "A note from the management office is taped to the door: 'Residents report sawdust settling on cars in the garage. Also noise. Please stop using power tools.'"],
      [[["관리소장님께 작업 시간을 정하고, 작업 뒤에는 아이들이 주차장까지 비질하겠다고 약속한다", "Promise the manager set working hours, with the kids sweeping the garage after every session"], 1, ["게시판에 붙은 시간표: '토 10~13시만.' 작업이 끝나면 아이 여섯이 빗자루를 든다. 둘째 주, 관리소장님이 창고에 고개를 디민다. \"배 진짜 되는 거예요? 우리 아버지도 배 탔는데.\"", "A schedule goes on the board: 'Saturdays 10 to 1 only.' After each session, six kids grab brooms. In the second week, the manager peeks in. \"Is it really going to float? My dad was a fisherman.\""]],
       [["갈마동 복지관 목공실을 주말에 빌려 배를 옮기자고 한다", "Suggest renting the Galma welfare center woodshop on weekends and moving the boat there"], 1, ["복지관 담당자가 집진기가 달린 목공실 문을 연다. \"어르신 목공 교실이 평일만 써요.\" 아이들이 배를 들고 길을 건넌다. 지나가던 사람들이 멈춰서 본다. \"배를 들고 가네?\"", "The welfare center staffer opens a woodshop with a dust collector. \"The seniors' woodworking class only uses it on weekdays.\" The kids carry the boat across the street. Passersby stop and stare. \"Are they carrying a boat?\""]],
       [["창고 문을 닫고 몰래 계속하자고 한다", "Suggest closing the door and carrying on quietly"], 0, ["다음 주, 창고 문에 자물쇠가 채워진다. 배는 안에 갇혔다.", "The next week, a padlock appears on the storage room door. The boat is locked inside."]]]],
    [["배가 다 됐다. 돛까지 달았다. 그런데 어디에 띄울까. 주아가 지도를 펼친다. \"갑천이요! 집에서 걸어서 십 분.\" 봉석이 고개를 갸웃한다. \"강에 함부로 배 띄우면 안 될 텐데.\"", "The boat is finished. Sail and all. But where to launch it? Juah unfolds a map. \"The Gapcheon! Ten minutes' walk from home.\" Bongseok tilts their head. \"Can't just put a boat in a river.\""],
      [[["갑천 카누 체험장 운영자에게 진수식을 체험장에서 해도 되는지 여쭌다", "Ask the operator of the Gapcheon canoe center whether the launch could happen there"], 1, ["운영자가 배를 보러 온다. 한참 쓰다듬는다. \"이걸 손으로 지었어요?\" 체험장 문 닫는 일요일 오후를 내준다. \"구조 요원도 한 명 붙여 드릴게요. 나도 보고 싶어서.\"", "The operator comes to see the boat and runs a hand over it for a long time. \"You built this by hand?\" They offer a Sunday afternoon when the center is closed. \"I'll send a lifeguard along too. I want to watch.\""]],
       [["구명조끼, 구조 밧줄, 탈 사람과 지켜볼 사람을 적은 안전 계획서를 아이들과 쓴다", "Write a safety plan with the kids: life jackets, rescue line, who rides and who watches"], 1, ["'첫 항해: 봉석, 주아. 물가 밧줄: 아이 넷. 구명조끼: 모두.' 주아 글씨가 삐뚤빼뚤하다. 구청 하천 담당자가 계획서를 읽고 고개를 끄덕인다. \"이 정도면 하루 허가 내드릴게요.\"", "'First voyage: Bongseok, Juah. Shore line: four kids. Life jackets: everyone.' Juah's handwriting wobbles. The district river officer reads the plan and nods. \"That's enough for a one-day permit.\""]],
       [["새벽에 몰래 띄우자고 한다", "Suggest launching it secretly at dawn"], 0, ["봉석이 단호하다. \"마흔 해 동안 허가 없이 배 띄운 적 없어. 바다는 장난이 아니야. 강도 그래.\"", "Bongseok is firm. \"Forty years, never launched a boat without permission. The sea's no joke. Neither is a river.\""]]]],
    [["일요일 오후, 갑천 카누 체험장. 동네 사람들이 둑에 모였다. 관리소장님, 복지관 담당자, 목공 동아리, 아이 여섯. 배 옆구리엔 아직 이름이 없다. 봉석이 붓을 든다. \"이름은 너희가 지어.\"", "Sunday afternoon, the Gapcheon canoe center. Neighbors line the bank: the building manager, the welfare center staffer, the woodworking club, six kids. The boat's side still has no name. Bongseok holds up a brush. \"You kids name it.\""],
      [[["주아에게 붓을 넘기자고 한다", "Suggest handing the brush to Juah"], 1, ["주아가 한 글자씩 쓴다. '갈마호.' 비뚤어진 구리못 바로 옆이다. 배가 물에 닿는다. 돛이 바람을 받는다. 봉석이 키를 잡고 주아가 노를 젓는다. 갑천 한가운데서 봉석이 눈을 감는다. \"바다 냄새는 아니어도 물 냄새는 같네.\"", "Juah paints it one letter at a time: 'Galma.' Right next to the crooked copper nail. The boat touches water. The sail fills. Bongseok takes the tiller, Juah rows. In the middle of the Gapcheon, Bongseok closes their eyes. \"Doesn't smell like the sea, but water smells like water.\""]],
       [["첫 항해에 봉석과 함께 아이들이 둘씩 돌아가며 타자고 한다", "Suggest the kids take turns riding two at a time with Bongseok on the first voyage"], 1, ["세 번 나갔다 세 번 돌아온다. 아이마다 물 한가운데서 돛줄을 잡아 본다. 마지막 차례 아이가 내리며 묻는다. \"할아버지, 두 번째 배는 언제 지어요?\" 둑에서 웃음이 터진다.", "Three trips out, three trips back. Each kid gets to hold the sheet in the middle of the river. The last kid hops out and asks, \"Grandpa, when do we build the second boat?\" Laughter breaks out on the bank."]],
       [["사진만 찍고 먼저 간다", "Take a photo and leave first"], 0, ["둑을 오르는데 뒤에서 박수가 터진다. 배 이름은 나중에 사진 속에서야 읽는다.", "Climbing the bank, you hear applause behind you. You only read the boat's name later, in the photo."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.boat_plank) K.bag.ITEMS.boat_plank = { ic: "⛵", n: ["삼나무 판재 조각", "A cedar plank offcut"], price: 0, buff: 10, d: ["갈마호를 짓고 남은 삼나무 판재 조각. 들고 있으면 10분 동안 XP +10%.", "A cedar offcut left over from building the Galma. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("woo:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("woodboat:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("⛵ 갈마동 아파트 지하 창고 문틈으로 사포질 소리가 새어 나온다.", "⛵ The sound of sanding drifts from a Galma apartment basement storeroom."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "woodboat"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("boat_plank", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("갈마호 진수식", "Launching the Galma"));
      if (good) K.life?.add?.("social", 8);
      K.emit("woodBoat", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "⛵", color: "#bae6fd", t: L("갈마호 진수식", "Launching the Galma"), m: L(`${S.step + 1}/${N}장, 갈마동 아파트 지하 창고, 갑천 카누 체험장`, `Chapter ${S.step + 1}/${N}, Galma apartment basement, Gapcheon canoe center`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "woodboat"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("⛵ 갈마호 진수식", "⛵ Launching the Galma"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갑천 카누 체험장 한쪽에 작은 나무배 \"갈마호\"가 묶여 있다. 비뚤어진 구리못 하나 옆에 아이 글씨로 이름이 쓰여 있다.", "A small wooden boat, the \"Galma,\" is tied up at one end of the Gapcheon canoe center. Its name is painted in a kid's hand beside one crooked copper nail."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 월평, 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Wolpyeong or Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orwo:" + S.step + a) - mix("orwo:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "woodboat-done";
            p.append(el("p", null, res.gift ? L("봉석이 삼나무 판재 끝 조각을 건넨다. \"배 짓고 남은 거야. 냄새 맡아 봐, 좋지?\"", "Bongseok hands you a cedar offcut. \"Left over from the boat. Smell it. Nice, right?\"") : L("주아가 노를 흔든다. \"다음 배 지을 때 꼭 와요!\"", "Juah waves an oar. \"Come when we build the next boat!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.woodBoat = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
