/* campus-phonebooth.js: ☎️ 공중전화 부스 책방. 갈마동 버스 정류장 옆 아무도 안 쓰는 공중전화 부스를, 동네 작은 책 나눔 부스로 바꾸는 주민센터 엄 주무관(지어낸 인물)과의 시내 이야기 다섯 장.
   - 버스로 월평, 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 먼지 쌓인 부스, 2장 누구 거지, 3장 선반 달기, 4장 책이 돌게 하기, 5장 비 오는 날. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 booth_card(부스 책방 첫 대출 카드, 버프).
   이벤트 phoneBooth {step, good, done, warm}
   API: KRPG.phoneBooth = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.phonebooth.v1"  끄기 ?phonebooth=0, 시험 ?phoneboothany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]phonebooth=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.phonebooth.v1", ANY = /[?&]phoneboothany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["갈마동 버스 정류장 옆 빨간 공중전화 부스. 수화기는 떼어 갔고 유리엔 먼지와 전단지 자국뿐이다. 버스를 기다리던 사람이 비를 피해 잠깐 들어갔다 나온다. 정류장 벤치에서 아이가 휴대폰 게임만 한다.", "A red payphone booth beside a Galma-dong bus stop. The receiver is gone; the glass holds only dust and flyer residue. Someone waiting for the bus ducks in out of the rain, then leaves. A kid on the bench plays phone games."],
      [[["\"이 부스에 책을 두면 어떨까\" 하고 혼잣말처럼 정류장 사람들에게 묻는다", "Wonder aloud to the people at the stop, \"What if this booth held books?\""], 1, ["옆에 선 사람이 돌아본다. \"주민센터 엄 주무관인데요, 저도 그 생각 했어요. 버스 기다리며 한 장씩.\"", "The person next to you turns. \"I'm Officer Eom from the community center. I've thought the same. A page or two while waiting for the bus.\""]],
       [["부스 유리에 붙은 전단지 자국을 닦아 본다", "Wipe the flyer residue off the glass"], 1, ["먼지가 걷히자 빨간 칠 밑에 옛 글씨가 보인다. \"공중전화.\" 지나던 주민센터 직원이 걸음을 멈춘다. \"이거 우리가 어떻게 해 보려던 부스인데.\"", "Under the dust, old lettering shows through the red paint: \"Public Telephone.\" A community center worker passing by stops. \"We've been meaning to do something with this booth.\""]],
       [["버스가 와서 그냥 탄다", "The bus comes, so you just get on"], 0, ["버스 창 너머로 빈 부스가 멀어진다.", "Through the bus window, the empty booth falls behind."]]]],
    [["엄 주무관: \"문제는 이게 누구 거냐는 거예요. 통신사 건지 구청 건지. 허락 없이 손대면 철거될 수도 있어요.\"", "Officer Eom: \"The problem is who owns it. The phone company or the district. Touch it without permission and it might get removed.\""],
      [[["부스 옆면에 붙은 관리 번호를 찾아 담당 부서에 같이 묻는다", "Find the management number on the booth's side and ask the right office together"], 1, ["녹슨 금속판에 번호가 있다. 통신사가 \"철거 예정이었는데 주민 쓰임새가 있으면 기증하겠다\"고 답한다. 주무관이 주먹을 쥔다.", "A rusty plate bears a number. The phone company replies: \"It was due for removal, but we'll donate it if residents will use it.\" Officer Eom pumps a fist."]],
       [["다른 동네 부스 책방 사례를 찾아 주민센터 회의에 가져간다", "Find booth-library examples from other towns and bring them to the center's meeting"], 1, ["사진 몇 장에 회의실이 술렁인다. 동장님이 \"우리 동네도 해 보자\" 하고 도장을 찍는다.", "A few photos and the meeting room buzzes. The district head stamps approval. \"Let's do it here too.\""]],
       [["허락은 나중에 받고 일단 책부터 넣자고 한다", "Suggest putting the books in first and asking later"], 0, ["주무관이 웃으며 고개를 젓는다. \"공무원한테 그 말을 하면 어떡해요.\"", "Officer Eom laughs and shakes their head. \"You can't say that to a public servant.\""]]]],
    [["허락이 났다. 부스 안이 좁다. 주무관: \"선반을 달아야 하는데 유리벽에 못을 박을 수도 없고.\"", "Permission granted. But the booth is narrow. Officer Eom: \"We need shelves, but we can't drill into the glass.\""],
      [[["전화기가 있던 철판 볼트 구멍을 써서 선반을 거는 걸 설계한다", "Design shelves that hang from the bolt holes where the phone used to be"], 1, ["줄자로 볼트 사이를 잰다. 32센티. 각목에 구멍 넷을 뚫어 맞추니 딱 들어간다. 주무관이 선반을 흔들어 본다. \"끄떡없네.\"", "You measure between the bolts with a tape: 32 cm. Four holes in a board and it fits exactly. Officer Eom gives it a shake. \"Rock solid.\""]],
       ["friend", 1, ["친구가 학교 공방에서 남는 합판으로 선반 셋을 재단해 온다. 모서리를 둥글게 갈아서 아이들 손이 안 다친다.", "Your friend cuts three shelves from spare plywood at the campus workshop, rounding the corners so kids won't get hurt."]],
       [["책을 바닥에 쌓아 두자고 한다", "Suggest stacking books on the floor"], 0, ["비 오는 날 문틈으로 물이 들어온다. 맨 아래 책이 젖는다. 주무관이 책을 꺼내 말린다.", "On a rainy day water seeps under the door and soaks the bottom books. Officer Eom pulls them out to dry."]]]],
    [["책 서른 권을 채웠다. 일주일 뒤 열어 보니 열두 권만 남았다. 주무관: \"가져가는 건 좋은데, 돌아오질 않네.\"", "Thirty books stocked. A week later only twelve remain. Officer Eom: \"Taking them is fine, but they don't come back.\""],
      [[["\"한 권 가져가면 한 권 두고 가요\" 규칙과 첫 장에 적는 이름 칸을 만든다", "Make a rule, \"Take one, leave one,\" and add a page to sign names in each book"], 1, ["첫 장마다 이름 칸이 생긴다. 다음 주에 책이 서른넷으로 늘었다. 어떤 책엔 이름이 벌써 셋이다.", "Each book gets a name page. The next week there are thirty-four. One already has three names."]],
       [["버스 기다리며 읽고 두고 가기 좋은 얇은 책 위주로 바꾼다", "Switch to thin books you can read and leave while waiting for the bus"], 1, ["시집, 그림책, 짧은 소설. 정류장 벤치에서 책을 읽다 버스가 오면 부스에 꽂고 타는 사람이 늘어난다.", "Poetry, picture books, short stories. More people read on the bench and slot the book back in when the bus comes."]],
       [["책에 도난 방지 스티커를 붙이자고 한다", "Suggest anti-theft stickers on the books"], 0, ["주무관이 웃는다. \"공짜 책에 도난 방지라니.\"", "Officer Eom laughs. \"Anti-theft on free books?\""]]]],
    [["비 오는 저녁. 부스 안에 처음 그 아이가 쭈그려 앉아 그림책을 읽고 있다. 휴대폰은 주머니에 있다. 정류장 사람들이 버스 대신 부스 쪽을 본다.", "A rainy evening. Inside the booth, the kid from the first day crouches, reading a picture book, phone in a pocket. People at the stop are watching the booth instead of the road."],
      [[["버스가 오면 알려 주겠다고 하고 계속 읽게 둔다", "Tell the kid you'll call out when the bus comes, and let them keep reading"], 1, ["버스가 두 대 지나간다. 아이가 마지막 장을 덮고 책을 선반에 꽂는다. 첫 장 이름 칸에 삐뚤빼뚤 이름을 적는다.", "Two buses go by. The kid finishes, slots the book back, and writes a wobbly name on the first page."]],
       [["엄 주무관에게 부스 사진을 찍어 보낸다", "Photograph the booth for Officer Eom"], 1, ["답장이 온다. \"월평 정류장 부스도 하재요. 다음은 거기예요.\"", "A reply arrives: \"Wolpyeong stop wants a booth too. That's next.\""]],
       [["비가 와서 첫 버스를 탄다", "Take the first bus out of the rain"], 0, ["버스 창 너머 빨간 부스 안에 불이 켜져 있다.", "Through the bus window, the red booth is lit from inside."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.booth_card) K.bag.ITEMS.booth_card = { ic: "☎️", n: ["부스 책방 대출 카드", "Booth library card"], price: 0, buff: 10, d: ["갈마동 공중전화 부스 책방의 첫 대출 카드. 이름 칸 첫 줄에 네 이름이 있다. 들고 있으면 10분 동안 XP +10%.", "The first card from the Galma-dong phone booth library, your name on the first line. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("pho:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("phonebooth:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("☎️ 갈마동 정류장 옆 빨간 공중전화 부스가 눈에 들어온다.", "☎️ The red payphone booth by the Galma-dong bus stop catches your eye."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "phonebooth"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("booth_card", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("공중전화 부스 책방", "The phone booth library"));
      if (good) K.life?.add?.("social", 8);
      K.emit("phoneBooth", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "☎️", color: "#dc2626", t: L("공중전화 부스 책방", "The phone booth library"), m: L(`${S.step + 1}/${N}장, 갈마`, `Chapter ${S.step + 1}/${N}, Galma`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "phonebooth"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("☎️ 공중전화 부스 책방", "☎️ The phone booth library"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갈마동 정류장 부스 책방에 오늘도 불이 켜져 있다. 선반에 책이 마흔 권을 넘었다.", "The Galma-dong booth library is lit again today. Over forty books on the shelves now."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 월평, 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Wolpyeong and Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orph:" + S.step + a) - mix("orph:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "phonebooth-done";
            p.append(el("p", null, res.gift ? L("주무관이 코팅한 카드 한 장을 건넨다. \"부스 책방 대출 카드 1번. 이름 칸 첫 줄은 학생 자리예요.\"", "Officer Eom hands you a laminated card. \"Booth library card number one. The first name line is yours.\"") : L("주무관이 우산을 들어 인사한다. 빨간 부스 안 불빛이 정류장을 비춘다.", "Officer Eom raises an umbrella in farewell. The booth's light shines on the bus stop.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.phoneBooth = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
