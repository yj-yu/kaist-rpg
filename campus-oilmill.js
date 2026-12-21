/* campus-oilmill.js: 🫙 송촌 방앗간의 마지막 가을. 송촌동 오십 년 된 방앗간 할아버지(지어낸 인물)가 문을 닫으려 하고, 디자인을 하는 손주가 이어받고 싶어 한다. 둘 사이를 잇는 시내 이야기 다섯 장.
   - 버스로 대덕 송촌(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 볶은 깨 냄새, 2장 이름 적힌 기름병, 3장 새 상표 그리기(친구 부탁), 4장 다시 여는 날 떡 돌리기, 5장 가게 열쇠.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 sesame_oil(갓 짠 참기름 한 병, 버프).
   이벤트 oilMill {step, good, done, warm}
   API: KRPG.oilMill = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.oilmill.v1"  끄기 ?oilmill=0, 시험 ?oilmillany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]oilmill=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.oilmill.v1", ANY = /[?&]oilmillany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["송촌동 골목 끝, 고소한 냄새가 버스 정류장까지 번진다. 낡은 방앗간 안에서 할아버지가 깨를 볶고 있다. 셔터에 '이달 말 폐업' 종이가 붙어 있다. \"오십 년 했으면 됐지.\"", "At the end of a Songchon-dong alley, a nutty smell drifts all the way to the bus stop. In an old mill, a grandpa is roasting sesame. A 'closing at month's end' notice hangs on the shutter. \"Fifty years is enough.\""],
      [[["\"냄새 따라 왔어요. 조금 구경해도 돼요?\"", "\"I followed the smell. Mind if I watch?\""], 1, ["할아버지가 주걱을 건넨다. \"저어 봐. 타기 직전이 제일 고소해.\" 깨가 탁탁 튄다.", "Grandpa hands you the paddle. \"Stir. It's best right before it burns.\" The seeds pop and crackle."]],
       [["폐업 종이를 가리키며 이유를 묻는다", "Point at the notice and ask why"], 1, ["\"손이 예전 같지 않아. 손주가 하겠다는데, 젊은 애가 이걸 왜 하나 싶고.\"", "\"My hands aren't what they were. My grandkid wants to take over, but why would a young person want this?\""]],
       [["\"요즘은 마트 참기름이 싸던데요.\"", "\"Store-bought sesame oil is cheaper these days.\""], 0, ["\"그렇지.\" 할아버지가 불을 줄인다. 깨 볶는 소리가 작아진다.", "\"Right.\" Grandpa turns down the flame. The crackling fades."]]]],
    [["손주가 와 있다. 선반 가득 빈 유리병에 이름표가 붙어 있다. '307호 할머니', '세탁소 사장님'. \"단골들이 병을 맡겨 두고 채워 가요. 이 병들 때문에 못 닫겠어요.\"", "The grandkid is here. Shelves of empty glass bottles, each labeled: 'Grandma in 307', 'Laundry owner'. \"Regulars leave their bottles to be refilled. These bottles are why I can't let it close.\""],
      [[["병마다 언제부터 맡겼는지 묻는다", "Ask how long each bottle has been here"], 1, ["할아버지가 병을 하나씩 들며 말한다. \"이건 이십 년, 이건 그 집 막내 분가할 때부터.\" 손주가 몰래 받아 적는다.", "Grandpa lifts each bottle. \"Twenty years, this one. This one since that family's kid moved out.\" The grandkid quietly takes notes."]],
       [["병 이름표 사진을 찍어 둔다", "Photograph the bottle labels"], 1, ["손주가 사진을 보더니 눈을 반짝인다. \"이거 그대로 가게 벽에 붙이면 좋겠다.\"", "The grandkid looks at the photos, eyes bright. \"These would look great on the shop wall just as they are.\""]],
       [["\"병 관리가 번거롭겠네요.\"", "\"Managing all these must be a pain.\""], 0, ["손주가 웃는다. \"번거로운 게 이 집 맛이에요.\"", "The grandkid laughs. \"The hassle is this place's flavor.\""]]]],
    [["손주가 새 상표를 그리고 있다. 할아버지는 옛 글씨체를 고집한다. \"간판 글씨는 내가 직접 쓴 거야.\" 둘이 종이 한 장을 사이에 두고 말이 없다.", "The grandkid is sketching a new label. Grandpa insists on the old lettering. \"I painted that sign myself.\" They sit in silence over a single sheet of paper."],
      [[["\"할아버지 글씨를 그대로 상표에 넣어요\"", "\"Put Grandpa's handwriting right on the label\""], 1, ["손주가 연필을 멈춘다. 할아버지 글씨를 따라 그리니, 둘 다 마음에 드는 상표가 된다.", "The grandkid stops their pencil and traces Grandpa's handwriting. A label they both like."]],
       ["friend", 1, ["친구가 할아버지 손글씨를 휴대폰으로 찍어 상표 시안을 만든다. 할아버지가 안경을 고쳐 쓰고 한참 본다.", "Your friend photographs Grandpa's handwriting and mocks up a label. Grandpa adjusts their glasses and stares a long while."]],
       [["\"요즘 감성으로 확 바꿔요\"", "\"Go fully modern\""], 0, ["할아버지가 종이를 밀어 둔다. 손주가 한숨을 쉰다.", "Grandpa pushes the paper away. The grandkid sighs."]]]],
    [["다시 여는 날. 셔터에 새 상표가 붙었다. 할아버지가 시루떡을 쪄 놓고 말한다. \"단골 집에 돌려야지.\" 떡 접시가 스무 개다.", "Reopening day. The new label is on the shutter. Grandpa has steamed rice cake. \"Got to take some to the regulars.\" Twenty plates."],
      [[["병 이름표 순서대로 집집마다 돌린다", "Deliver in the order of the bottle labels"], 1, ["307호 할머니가 문을 열자마자 운다. \"닫는 줄 알았어.\" 떡 접시가 빈 병과 함께 돌아온다.", "Grandma in 307 tears up at the door. \"I thought it was closing.\" The plate comes back with an empty bottle."]],
       [["손주와 둘이 나눠 돌린다", "Split the route with the grandkid"], 1, ["골목 반대편에서 손주 웃음소리가 들린다. 동네가 떡 냄새와 깨 냄새로 가득하다.", "You hear the grandkid laughing from the other end of the alley. The neighborhood smells of rice cake and sesame."]],
       [["가게 앞에 떡을 쌓아 두고 가져가게 한다", "Stack the cake out front for people to take"], 0, ["떡은 금방 사라진다. 누가 가져갔는지는 모른다.", "The cake vanishes fast. No telling who took it."]]]],
    [["한 달 뒤. 할아버지가 손주에게 가게 열쇠를 건넨다. \"불 조절만 잘하면 돼.\" 손주가 열쇠를 받고 첫 병에 기름을 따른다. 그 병을 당신에게 내민다.", "A month later, Grandpa hands the grandkid the shop keys. \"Just mind the flame.\" The grandkid fills the first bottle and holds it out to you."],
      [[["\"제 병도 선반에 올려 주세요\"", "\"Put a bottle of mine on the shelf too\""], 1, ["손주가 새 이름표에 적는다. '카이스트 학생'. 선반 맨 끝에 병이 하나 늘었다.", "The grandkid writes a new label: 'KAIST student.' One more bottle at the end of the shelf."]],
       [["할아버지에게 볶는 법을 한 번 더 배운다", "Learn the roasting once more from Grandpa"], 1, ["\"타기 직전.\" 할아버지가 손주와 당신 손 위에 손을 얹는다.", "\"Right before it burns.\" Grandpa rests a hand over both of yours."]],
       [["병만 받고 버스 시간에 맞춰 간다", "Take the bottle and run for the bus"], 0, ["버스 창밖으로 방앗간 연기가 보인다. 오늘도 깨를 볶나 보다.", "From the bus you see smoke from the mill. Roasting again today."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.sesame_oil) K.bag.ITEMS.sesame_oil = { ic: "🫙", n: ["참기름 한 병", "Bottle of sesame oil"], price: 0, buff: 10, d: ["송촌 방앗간에서 갓 짠 참기름. 이름표에 '카이스트 학생'. 들고 있으면 10분 동안 XP +10%.", "Fresh sesame oil from the Songchon mill, labeled 'KAIST student.' Hold it for +10% XP for 10 minutes."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("oilmill1:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("oilmill2:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🫙 송촌동 골목에서 깨 볶는 냄새가 난다.", "🫙 The smell of roasting sesame drifts down a Songchon-dong alley."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "oilmill"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("sesame_oil", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("송촌 방앗간의 마지막 가을", "The Songchon mill's last autumn"));
      if (good) K.life?.add?.("social", 8);
      K.emit("oilmill", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🌾", color: "#c8a15a", t: L("송촌 방앗간의 마지막 가을", "The Songchon mill's last autumn"), m: L(`${S.step + 1}/${N}장, 대덕 송촌`, `Chapter ${S.step + 1}/${N}, Songchon`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "oilmill"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, "🫙 " + L("송촌 방앗간의 마지막 가을", "The Songchon mill's last autumn"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("방앗간 셔터에 할아버지 글씨 상표가 붙어 있다. 선반 끝에 내 병도 있다.", "Grandpa's handwriting label is on the mill's shutter. My bottle is at the end of the shelf."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 송촌에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Songchon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("oilmill3:" + S.step + a) - mix("oilmill3:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "oilmill-done";
            p.append(el("p", null, res.gift ? L("참기름 한 병을 가방에 넣었다. \"다 쓰면 병 들고 와. 채워 줄게.\"", "You tuck the bottle of sesame oil into your bag. \"Bring the bottle back when it's empty. I'll refill it.\"") : L("방앗간 굴뚝에서 연기가 올라간다. 손주가 주걱을 젓는다.", "Smoke rises from the mill chimney. The grandkid stirs the paddle.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.oilMill = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
