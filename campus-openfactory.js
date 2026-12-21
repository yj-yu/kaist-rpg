/* campus-openfactory.js: 🏭 열린 공장의 날. 관평 테크노밸리 작은 나사 공장의 도 사장님(지어낸 인물)과, 부모가 일하는 곳을 한 번도 못 본 동네 아이들에게 처음 공장 문을 여는 시내 이야기 다섯 장.
   - 버스로 관평 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 담장 너머 질문, 2장 견학 길 짜기, 3장 기계 소리가 무서운 아이, 4장 기념품, 5장 열린 공장의 날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 bolt_keyring(사장님이 준 나사 열쇠고리, 버프).
   이벤트 openFactory {step, good, done, warm}
   API: KRPG.openFactory = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.openfactory.v1"  끄기 ?openfactory=0, 시험 ?openfactoryany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]openfactory=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.openfactory.v1", ANY = /[?&]openfactoryany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관평 테크노밸리, 작은 나사 공장 담장. 초등학생 하나가 철문 틈으로 안을 들여다본다. \"우리 엄마가 여기서 뭐 만들어요?\" 작업복을 입은 사장님이 장갑을 벗으며 웃는다. \"글쎄, 보여 줄 수가 없네. 위험해서.\"", "A small screw factory wall in the Gwanpyeong tech valley. A grade schooler peers through a gap in the iron gate. \"What does my mom make in there?\" The owner, in work clothes, pulls off a glove and smiles. \"Well, I can't show you. It's not safe.\""],
      [[["아이와 같이 사장님께 무엇을 만드는지 물어본다", "Ask the owner, together with the kid, what they make"], 1, ["\"세탁기 안에 들어가는 아주 작은 나사야. 하루에 십만 개.\" 아이 눈이 커진다. \"우리 집 세탁기에도요?\" 도 사장님이 고개를 갸웃한다. \"그럴지도.\"", "\"Tiny screws that go inside washing machines. A hundred thousand a day.\" The kid's eyes go wide. \"In our washer too?\" Owner Do tilts their head. \"Maybe.\""]],
       [["\"하루쯤 안전하게 보여 주는 날을 만들면 어때요?\" 하고 묻는다", "Ask, \"What if there were one safe day to show them?\""], 1, ["사장님이 한참 철문을 본다. \"직원들 애들이 다 이 동네 사는데, 한 번도 못 와 봤지.\"", "The owner looks at the gate a long while. \"All my workers' kids live around here, and none of them have ever been inside.\""]],
       [["\"공장은 원래 그런 데죠\" 하고 지나간다", "Say, \"That's just how factories are,\" and move on"], 0, ["아이가 철문에서 떨어져 집 쪽으로 걸어간다.", "The kid steps back from the gate and walks home."]]]],
    [["도 사장님: \"해 보자. 근데 기계 사이로 애들이 다니면 큰일 나. 어디로 걷게 하지?\"", "Owner Do: \"Let's try. But kids wandering between machines would be a disaster. Where would they walk?\""],
      [[["바닥에 노란 선을 그어 한 줄로만 걷는 길을 만들고, 기계마다 멈춰 설 자리를 표시한다", "Paint a yellow line for a single-file route and mark a stopping spot at each machine"], 1, ["선을 따라 걸어 보니 기계 넷 앞에서 멈추고 창고로 나간다. 반장님이 \"이 길이면 내가 뒤에서 지킬게\" 한다.", "Walking the line, it stops at four machines and exits through the storeroom. The floor lead says, \"On this route, I'll watch from the back.\""]],
       ["friend", 1, ["친구가 아이 키에 맞는 귀마개와 보안경을 스무 벌 구해 온다. 사장님이 하나 써 보고 웃는다. \"나보다 애들 장비가 좋네.\"", "Your friend finds twenty kid-sized earmuffs and safety glasses. The owner tries one on and laughs. \"The kids' gear is better than mine.\""]],
       [["기계를 다 멈추고 구경만 시키자고 한다", "Suggest shutting all the machines off for the tour"], 0, ["사장님이 고개를 젓는다. \"멈춘 기계는 그냥 쇳덩이야. 애들이 보고 싶은 건 엄마가 일하는 모습이지.\"", "The owner shakes their head. \"A stopped machine is just metal. The kids want to see their parents working.\""]]]],
    [["연습 날, 직원 아이 하나가 프레스 소리에 귀를 막고 주저앉는다. 쿵, 쿵. 아이 아빠가 작업대에서 뛰어온다.", "Practice day. One worker's kid hears the press, covers their ears, and sinks to the floor. Thud, thud. The kid's dad rushes over from a nearby station."],
      [[["소리가 나기 전에 \"하나, 둘, 쿵\" 하고 같이 세어 주자고 한다", "Suggest counting together before each sound, \"One, two, thud\""], 1, ["\"하나, 둘\" 쿵. 아이가 웃는다. 세 번째엔 아이가 먼저 센다. \"하나, 둘, 쿵!\"", "\"One, two,\" thud. The kid laughs. By the third, the kid counts first. \"One, two, thud!\""]],
       [["시끄러운 프레스는 유리창 너머 휴게실에서 보게 길을 바꾼다", "Reroute so the loud press is seen through the break room window"], 1, ["유리창 너머로 보니 소리가 작아진다. 아이가 창에 코를 대고 아빠 손을 찾는다.", "Through the glass the sound is softer. The kid presses a nose to the window, looking for dad's hands."]],
       [["\"금방 익숙해져\" 하고 그대로 둔다", "Say, \"They'll get used to it\""], 0, ["아이 아빠가 아이를 안고 밖으로 나간다.", "The dad carries the kid outside."]]]],
    [["사장님: \"애들 손에 뭐라도 하나 쥐여 보내고 싶은데. 사탕은 좀 그렇고.\"", "The owner: \"I want to send the kids home holding something. Candy feels a bit off.\""],
      [[["모양이 살짝 어긋나 버리는 나사로 열쇠고리를 만들자고 한다", "Suggest making key rings from screws rejected for slightly off shapes"], 1, ["불량 상자에서 나사를 골라 고리에 끼운다. 직원 하나가 \"이게 쓸모가 생기네\" 하며 고리를 하나 더 만든다.", "You pick screws from the reject bin and thread them on rings. A worker says, \"These finally have a use,\" and makes another."]],
       [["아이마다 부모 작업대 이름표를 만들어 주자고 한다", "Suggest giving each kid a name tag for their parent's workstation"], 1, ["\"3번 프레스, 이수진.\" 이름표를 단 작업대 사진을 찍는다. 직원들이 자기 이름을 다시 본다.", "\"Press 3, Lee Sujin.\" You photograph each station with its tag. Workers look at their own names again."]],
       [["회사 홍보 책자를 나눠 주자고 한다", "Suggest handing out the company brochure"], 0, ["사장님이 책자를 넘겨 본다. \"애들이 이걸 왜 읽겠어.\"", "The owner flips through it. \"Why would kids read this?\""]]]],
    [["토요일, 열린 공장의 날. 노란 선 앞에 귀마개를 쓴 아이 열다섯이 한 줄로 선다. 기계마다 부모가 작업복을 입고 기다린다. 첫 질문을 했던 아이가 맨 앞이다.", "Saturday, open factory day. Fifteen kids in earmuffs line up at the yellow line. At every machine, a parent waits in work clothes. The kid who asked the first question is at the front."],
      [[["기계 앞에 설 때마다 그 자리 부모가 직접 설명하게 한다", "At each machine, let that station's parent explain it"], 1, ["\"엄마는 여기서 나사 머리를 만들어.\" 아이가 손가락으로 기계를 가리키며 친구들에게 다시 설명한다. 엄마가 고개를 돌려 눈가를 닦는다.", "\"This is where mom makes the screw heads.\" The kid points and explains it again to friends. Mom turns away and wipes their eyes."]],
       [["마지막에 아이들이 부모에게 직접 열쇠고리를 걸어 주게 한다", "End by having kids hang key rings on their parents"], 1, ["작업복 주머니마다 나사 열쇠고리가 달린다. 반장님이 \"월요일에 이거 보고 일하겠네\" 하고 웃는다.", "A screw key ring hangs from every work-clothes pocket. The floor lead laughs. \"I'll be looking at this all Monday.\""]],
       [["시간이 없으니 빨리 한 바퀴만 돌자고 한다", "Suggest hurrying through one quick lap"], 0, ["십 분 만에 끝난다. 아이들이 엄마 얼굴을 제대로 못 본다.", "It's over in ten minutes. The kids barely see their parents' faces."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.bolt_keyring) K.bag.ITEMS.bolt_keyring = { ic: "🏭", n: ["나사 열쇠고리", "A screw key ring"], price: 0, buff: 10, d: ["도 사장님 공장에서 모양이 살짝 어긋난 나사로 만든 열쇠고리. 들고 있으면 10분 동안 XP +10%.", "A key ring made from a slightly misshapen screw at Owner Do's factory. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("ope:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("openfactory:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🏭 관평 공단 철문 틈으로 아이 하나가 공장 안을 들여다본다.", "🏭 A kid peers through a factory gate in the Gwanpyeong tech valley."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "openfactory"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("bolt_keyring", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("열린 공장의 날", "Open factory day"));
      if (good) K.life?.add?.("social", 8);
      K.emit("openFactory", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🏭", color: "#93c5fd", t: L("열린 공장의 날", "Open factory day"), m: L(`${S.step + 1}/${N}장, 관평 전민`, `Chapter ${S.step + 1}/${N}, Gwanpyeong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "openfactory"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🏭 열린 공장의 날", "🏭 Open factory day"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관평 나사 공장 철문에 \"열린 공장의 날, 다음은 봄\" 안내가 붙어 있다. 직원 작업복 주머니마다 나사 열쇠고리가 흔들린다.", "The Gwanpyeong screw factory gate has a sign: \"Open factory day, next one in spring.\" Screw key rings swing from every worker's pocket."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평 전민에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orop:" + S.step + a) - mix("orop:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "openfactory-done";
            p.append(el("p", null, res.gift ? L("헤어질 때 사장님이 나사 열쇠고리 하나를 네 손에 쥐여 준다. \"어긋난 것도 쓸 데가 있더라.\"", "As you leave, the owner presses a screw key ring into your hand. \"Turns out the misfits have a use.\"") : L("사장님이 장갑 낀 손을 흔든다. 공장 안에서 \"하나, 둘, 쿵\" 소리가 들린다.", "The owner waves a gloved hand. From inside: \"One, two, thud.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.openFactory = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
