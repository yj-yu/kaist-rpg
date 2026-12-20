/* campus-pepperroof.js: 🌶️ 옥상 고추밭. 송촌 아파트 주차장 바닥에 고추를 널다 관리소 경고장을 받은 모 할머니(지어낸 인물)와 동네 할머니들이, 옥상 공동 건조대를 얻어 늦여름 고추를 말리고 김장 고춧가루를 나누는 시내 이야기 다섯 장.
   - 버스로 대덕, 송촌(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 경고장, 2장 볕 드는 자리, 3장 옥상 열쇠, 4장 소나기, 5장 방앗간 가는 날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 chili_pouch(고춧가루 한 봉지, 버프).
   이벤트 pepperRoof {step, good, done, warm}
   API: KRPG.pepperRoof = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.pepperroof.v1"  끄기 ?pepperroof=0, 시험 ?pepperroofany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]pepperroof=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.pepperroof.v1", ANY = /[?&]pepperroofany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["늦여름, 송촌 아파트 주차장. 돗자리 넷 위에 빨간 고추가 깔렸다. 차 한 대가 비켜 가며 경적을 울린다. 모 할머니가 와이퍼에 끼워진 종이를 펼친다. 관리소 경고장이다. \"시골 동생이 보낸 고추 스무 근이야. 볕 드는 데가 여기뿐인데.\"", "Late summer, a Songchon apartment parking lot. Red peppers cover four mats. A car swerves around them and honks. Grandma Mo unfolds a paper tucked under a mat: a warning from the management office. \"Twenty geun of peppers my sibling sent from the countryside. This is the only sunny spot.\""],
      [[["할머니와 같이 고추를 뒤집으며 왜 꼭 햇볕에 말려야 하는지 여쭌다", "Help turn the peppers and ask why they have to be sun-dried"], 1, ["\"기계로 말리면 빛깔이 검어. 볕에 말려야 태양초지. 김장할 때 색이 달라.\" 할머니가 고추 하나를 해에 비춰 보인다. 껍질 너머로 씨가 비친다. \"이렇게 비치면 다 마른 거야.\"", "\"Machine-dried ones turn dark. Sun-dried, they're 'sun peppers.' The kimchi color comes out different.\" Grandma holds one up to the light. The seeds show through the skin. \"When you can see through it like that, it's done.\""]],
       [["경비원님께 차가 덜 다니는 구석 자리가 있는지 같이 여쭌다", "Ask the security guard together whether there's a corner with less traffic"], 1, ["경비원님이 주차장 끝을 가리킨다. \"저기 낮에는 비어요. 근데 오후 세 시면 그늘이 져.\" 할머니가 돗자리를 옮기며 웃는다. \"반나절이라도 어디야.\" 경고장은 경비원님이 슬쩍 접어 주머니에 넣는다.", "The guard points to the far end. \"That's empty during the day. But it's in shade by three.\" Grandma laughs, moving the mats. \"Half a day's better than nothing.\" The guard quietly folds the warning into their pocket."]],
       [["요즘은 고춧가루를 사 먹는 게 편하지 않느냐고 한다", "Suggest it's easier to just buy pepper powder these days"], 0, ["할머니가 고추를 한 줌 쥔다. \"동생이 일 년 농사지은 거야. 어떻게 사 먹어.\"", "Grandma grabs a handful of peppers. \"My sibling grew these all year. How could I just buy powder?\""]]]],
    [["\"나만 그런 게 아냐. 경로당 할머니 여섯이 다 고추를 받았어. 다들 베란다에 널다가 집 안이 고추 냄새로 매워.\"", "\"It's not just me. Six grandmas at the seniors' center all got peppers. They dry them on balconies and the whole apartment turns spicy.\""],
      [[["단지 안에 하루 종일 볕 드는 자리를 찾아 그림자 시간을 재 본다", "Search the complex for all-day sun and time the shadows"], 1, ["놀이터는 열한 시에 그늘, 화단은 두 시. 아침부터 해 질 때까지 해가 드는 데는 하나다. 102동 옥상. 할머니가 고개를 든다. \"저기면 고추가 웃겠네.\"", "The playground goes shady at eleven, the flowerbeds at two. Only one spot gets sun from morning to sunset: the roof of Building 102. Grandma looks up. \"The peppers would be smiling up there.\""]],
       ["friend", 1, ["친구가 대형 건조망 여섯 개와 망사 덮개를 구해 온다. \"학교 농업 동아리에서 남는 거래요. 바닥에 안 깔아도 돼요.\" 할머니들이 망을 펼쳐 보고 감탄한다. \"이러면 먼지도 안 앉겠네.\"", "Your friend brings six big drying racks and mesh covers. \"Leftovers from the campus farming club. No need to put anything on the ground.\" The grandmas unfold them, impressed. \"No dust on these.\""]],
       [["각자 베란다에서 선풍기 틀고 말리자고 한다", "Suggest everyone dry them on balconies with a fan"], 0, ["사흘 뒤 할머니 셋 집에서 고추에 곰팡이가 핀다. 모 할머니가 혀를 찬다. \"볕이 없으면 안 돼.\"", "Three days later, mold blooms on peppers in three homes. Grandma Mo clicks their tongue. \"No sun, no good.\""]]]],
    [["102동 옥상은 잠겨 있다. 관리소장님이 난감해한다. \"옥상은 안전 문제로 못 열어요. 누가 떨어지기라도 하면.\"", "The roof of Building 102 is locked. The building manager is uneasy. \"We can't open the roof for safety reasons. What if someone fell?\""],
      [[["낮 열 시부터 다섯 시까지만 열고, 여는 사람과 닫는 사람을 정하는 당번표를 제안한다", "Propose opening it only 10 a.m. to 5 p.m., with a rota for who unlocks and who locks up"], 1, ["관리소장님이 당번표를 들여다본다. \"열쇠는 경비실에 두고, 여닫을 때 이름 쓰면 되겠네.\" 첫 칸에 모 할머니, 둘째 칸에 경비원님 이름. 옥상 문이 열린다.", "The manager studies the rota. \"Keep the key in the guard booth, sign in and out. That works.\" First slot: Grandma Mo. Second: the guard. The roof door opens."]],
       [["옥상 난간 안쪽에 건조대 자리를 줄로 표시하고, 건조대 말고는 아무것도 두지 않기로 약속한다", "Mark out rack spaces inside the railing with tape and promise nothing else goes up there"], 1, ["노란 줄 안쪽에 건조망 여섯. 난간에서 두 걸음 떨어져 있다. 관리소장님이 직접 올라와 보더니 고개를 끄덕인다. \"이 정도면 안전하네요. 나도 고추 좀 받아 놨는데.\"", "Six racks inside yellow tape, two steps back from the railing. The manager comes up to look and nods. \"That's safe enough. I've got some peppers myself, actually.\""]],
       [["경비실에서 열쇠를 몰래 빌려 쓰자고 한다", "Suggest quietly borrowing the key from the guard booth"], 0, ["사흘 만에 들킨다. 옥상 문에 새 자물쇠가 걸린다. 경비원님이 경위서를 쓴다.", "It's discovered in three days. A new padlock goes on the roof door. The guard has to write an incident report."]]]],
    [["옥상에 고추가 한가득인 오후, 하늘이 갑자기 어두워진다. 소나기 예보. 할머니들은 경로당에서 화투를 치고 있고, 옥상까지는 엘리베이터에 계단 한 층을 더 올라야 한다.", "An afternoon with the roof full of peppers, the sky suddenly darkens. A shower's coming. The grandmas are playing cards at the seniors' center, and the roof is an elevator ride plus a flight of stairs away."],
      [[["단지 단체방에 '고추 걷기 긴급' 글을 올려 가까운 사람들을 부른다", "Post 'URGENT: pepper rescue' in the complex group chat to call whoever is nearby"], 1, ["오 분 만에 옥상에 열 명이 모인다. 학원 가던 중학생, 재택근무 하던 직장인, 관리소장님. 첫 빗방울이 떨어질 때 마지막 망이 계단실로 들어간다. 모 할머니가 숨을 몰아쉬며 웃는다. \"이게 동네지.\"", "In five minutes, ten people are on the roof: a middle schooler on the way to cram school, someone working from home, the building manager. As the first drops fall, the last rack goes into the stairwell. Grandma Mo laughs, catching their breath. \"That's what a neighborhood is.\""]],
       [["건조망마다 비닐 덮개를 달아 둬서 줄 하나만 당기면 덮이게 고친다", "Rig every rack with a plastic cover that closes with one pull of a cord"], 1, ["줄 하나를 당기자 비닐이 스르륵 덮인다. 소나기가 지나가는 동안 고추는 뽀송하다. 할머니들이 줄 당기기를 서로 하겠다고 다툰다. \"이거 재밌네!\"", "One pull and the plastic slides over. Through the whole shower, the peppers stay dry. The grandmas argue over who gets to pull the cord. \"This is fun!\""]],
       [["소나기는 금방 그치니 그냥 두자고 한다", "Showers pass quickly; just leave them"], 0, ["소나기는 금방 그쳤다. 하지만 고추 절반이 젖었다. 다음 주에 희끗한 곰팡이가 보인다.", "The shower did pass quickly. But half the peppers got soaked. The next week, pale mold appears."]]]],
    [["시월, 고추가 다 말랐다. 해에 비추면 씨가 다 보인다. 할머니들이 포대를 묶는다. \"이제 방앗간 가는 날이야.\"", "October. The peppers are fully dry; hold them to the sun and every seed shows. The grandmas tie up sacks. \"Now it's mill day.\""],
      [[["옥상 당번을 했던 이웃들 몫으로 고춧가루를 조금씩 나누자고 한다", "Suggest setting aside a little pepper powder for every neighbor who took a roof shift"], 1, ["방앗간에서 고춧가루가 빨갛게 쏟아진다. 할머니들이 작은 봉지 스무 개를 채운다. 관리소장님, 경비원님, 중학생 봉지에 손글씨. \"고추 지킴이 몫.\" 중학생이 봉지를 들고 묻는다. \"이걸로 뭐 해요?\" \"엄마 갖다줘. 김치 맛있어질 거야.\"", "The mill pours out red powder. The grandmas fill twenty small bags, hand-labeled for the manager, the guard, the middle schooler: \"For a pepper keeper.\" The kid holds one up. \"What do I do with this?\" \"Give it to your mom. The kimchi'll taste better.\""]],
       [["내년 봄엔 옥상에 화분 고추를 직접 길러 보자고 제안한다", "Propose growing peppers in pots on the roof next spring"], 1, ["모 할머니가 손뼉을 친다. \"동생한테 모종 보내라고 해야겠다.\" 관리소장님이 옥상 화분 자리를 노란 줄 옆에 표시한다. 옥상 고추밭이 내년 달력에 적힌다.", "Grandma Mo claps. \"I'll tell my sibling to send seedlings.\" The manager marks pot spaces next to the yellow tape. 'Rooftop pepper patch' goes on next year's calendar."]],
       [["방앗간까지 포대를 옮겨 드리고 먼저 돌아간다", "Carry the sacks to the mill and head back first"], 0, ["방앗간 기계 소리 뒤로 할머니들 웃음이 들린다. 고춧가루 첫 봉지가 누구 손에 갔는지는 모른다.", "Behind the mill's rumble, you hear the grandmas laughing. You never find out whose hands got the first bag."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.chili_pouch) K.bag.ITEMS.chili_pouch = { ic: "🌶️", n: ["고춧가루 한 봉지", "A pouch of pepper powder"], price: 0, buff: 10, d: ["송촌 옥상에서 볕에 말린 고추로 빻은 고춧가루 한 봉지. 들고 있으면 10분 동안 XP +10%.", "A pouch of pepper powder ground from peppers sun-dried on a Songchon rooftop. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("pep:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("pepperroof:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🌶️ 송촌 아파트 주차장 바닥에 빨간 고추가 깔렸다. 돗자리 옆에서 누가 경고장을 펼치고 있다.", "🌶️ Red peppers cover the ground of a Songchon apartment parking lot. Beside the mats, someone unfolds a warning notice."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "pepperroof"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("chili_pouch", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("옥상 고추밭", "The rooftop pepper patch"));
      if (good) K.life?.add?.("social", 8);
      K.emit("pepperRoof", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🌶️", color: "#fca5a5", t: L("옥상 고추밭", "The rooftop pepper patch"), m: L(`${S.step + 1}/${N}장, 송촌 아파트 옥상`, `Chapter ${S.step + 1}/${N}, Songchon apartment rooftop`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "pepperroof"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🌶️ 옥상 고추밭", "🌶️ The rooftop pepper patch"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("송촌 102동 옥상 노란 줄 안에 건조망 여섯 개가 서 있다. 경비실 벽엔 \"옥상 당번표\"와 내년 \"옥상 고추밭\" 계획이 붙어 있다.", "Six drying racks stand inside the yellow tape on the roof of Songchon Building 102. The guard booth wall shows the \"Roof Rota\" and next year's \"Rooftop Pepper Patch\" plan."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 송촌에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Songchon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orpe:" + S.step + a) - mix("orpe:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "pepperroof-done";
            p.append(el("p", null, res.gift ? L("모 할머니가 고춧가루 봉지를 손에 쥐여 준다. \"학교에서 라면에 한 숟갈. 태양초야.\"", "Grandma Mo presses a pouch of pepper powder into your hand. \"A spoonful in your ramen at school. Sun-dried.\"") : L("모 할머니가 옥상 문을 잠그며 손을 흔든다. \"내년엔 모종부터 같이 심자.\"", "Grandma Mo locks the roof door and waves. \"Next year, let's plant the seedlings together.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.pepperRoof = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
