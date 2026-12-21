/* campus-bookbus.js: 🚐 이동 도서관 버스의 마지막 노선. 도안 관저 신도시를 도는 낡은 이동 도서관 버스와 사서 기사님(지어낸 인물)의 시내 이야기 다섯 장.
   - 버스로 도안 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 공원 앞 책 버스, 2장 십 년 늦은 반납, 3장 새 단지 노선(친구 부탁), 4장 비 오는 날 고장, 5장 마지막 운행과 새 버스 이름.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 bus_bookmark(책 버스 책갈피, 버프).
   이벤트 bookBus {step, good, done, warm}
   API: KRPG.bookBus = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.bookbus.v1"  끄기 ?bookbus=0, 시험 ?bookbusany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bookbus=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.bookbus.v1", ANY = /[?&]bookbusany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관저동 공원 앞에 페인트 벗겨진 버스가 서 있다. 옆구리에 '찾아가는 도서관'. 안에 들어가니 좌석 대신 책장이고, 운전석엔 안경 쓴 기사님이 도장을 찍고 있다. \"대출증 있어요? 없으면 만들어 줄게.\"", "A paint-chipped bus is parked by the Gwanjeo-dong park. On its side: 'The Library Comes to You'. Inside, bookshelves replace the seats, and a bespectacled driver stamps cards in the driver's seat. \"Got a library card? If not, I'll make you one.\""],
      [[["대출증을 만들고 한 권 빌린다", "Get a card and borrow a book"], 1, ["기사님이 손글씨로 이름을 적는다. \"이 버스 대출증은 이제 마흔 장 남았어. 내년에 이 버스 은퇴하거든.\"", "The driver writes your name by hand. \"Only forty cards left for this bus. It retires next year.\""]],
       [["버스가 몇 년 됐는지 묻는다", "Ask how old the bus is"], 1, ["\"스물두 살. 나랑 같이 늙었지. 이 동네가 논밭일 때부터 돌았어.\" 기사님이 계기판을 쓰다듬는다.", "\"Twenty-two. We aged together. It's been running since this neighborhood was rice paddies.\" The driver pats the dashboard."]],
       [["사진만 찍고 지나간다", "Snap a photo and walk on"], 0, ["사진 속 버스 창으로 책등이 빼곡하다. 다음에 들어가 봐야겠다.", "Through the bus window in the photo, book spines are packed tight. Next time you'll go in."]]]],
    [["기사님이 낡은 동화책 한 권을 흔든다. \"이거 십 년 전에 빌려 간 건데 오늘 반납함에 들어 있었어. 쪽지가 끼워져 있네. '죄송해요, 너무 좋아서 못 돌려드렸어요.'\"", "The driver waves a worn picture book. \"Borrowed ten years ago, found in the return box today. There's a note: 'Sorry, I loved it too much to give it back.'\""],
      [[["연체료 대신 쪽지를 버스에 붙이자고 한다", "Suggest posting the note on the bus instead of charging a fine"], 1, ["기사님이 쪽지를 운전석 옆에 붙인다. \"연체료는 이걸로 됐다.\" 다음 날 쪽지 옆에 '저도요' 쪽지가 세 장 붙는다.", "The driver tapes the note beside the driver's seat. \"That covers the fine.\" Next day, three 'Me too' notes appear beside it."]],
       [["빌린 사람을 찾아보자고 한다", "Suggest tracking down the borrower"], 1, ["대출 기록엔 아이 이름 하나. 기사님이 웃는다. \"이제 대학생쯤 됐겠네. 학생처럼.\"", "The record shows a child's name. The driver smiles. \"Must be about college age now. Like you.\""]],
       [["규정대로 연체료를 계산한다", "Calculate the late fee by the rules"], 0, ["숫자가 너무 커서 둘 다 웃고 만다. 기사님이 계산기를 덮는다.", "The number is so large you both just laugh. The driver closes the calculator."]]]],
    [["\"새로 지은 단지가 셋이나 생겼는데 버스가 거기까진 못 가. 길이 좁고 차 세울 데가 없대.\" 기사님이 노선도를 펼친다.", "\"Three new apartment complexes went up, but the bus can't reach them. Narrow roads, nowhere to park.\" The driver spreads out the route map."],
      [[["단지 관리실마다 하루 주차 자리를 부탁한다", "Ask each complex office for a one-day parking spot"], 1, ["두 곳은 거절, 한 곳은 놀이터 옆 자리를 내준다. 첫날 아이들이 줄을 선다.", "Two refuse; one offers a spot by the playground. On the first day, kids line up."]],
       ["friend", 1, ["친구가 단지 단톡방에 '책 버스 오면 좋겠어요?' 투표를 올린다. 이틀 만에 찬성 이백 표. 관리실 세 곳이 다 자리를 내준다.", "Your friend posts a poll in the complexes' group chats: 'Want the book bus to visit?' Two hundred yes votes in two days. All three offices make room."]],
       [["새 단지는 신경 쓰지 말자고 한다", "Say the new complexes aren't worth the trouble"], 0, ["기사님이 노선도를 접는다. \"그 애들도 언젠가 이 버스를 그리워할 텐데.\"", "The driver folds the map. \"Those kids would've missed this bus someday too.\""]]]],
    [["비 오는 날 버스 시동이 안 걸린다. 오늘은 새 단지 첫 방문 날. 아이들이 우산을 쓰고 기다린다는 문자가 온다.", "On a rainy day the bus won't start. Today is the first visit to the new complex. A text arrives: the kids are waiting under umbrellas."],
      [[["책을 상자에 담아 시내버스로 옮긴다", "Pack books in boxes and carry them over by city bus"], 1, ["상자 셋을 들고 시내버스를 탄다. 기사님이 말한다. \"오늘은 내가 승객이네.\" 놀이터 정자에 책을 펼치니 비 오는 도서관이 된다.", "You board a city bus with three boxes. The driver says, \"Today I'm the passenger.\" Books spread under the playground pavilion: a rainy-day library."]],
       [["아이들 집에 한 권씩 배달한다", "Deliver a book to each kid's door"], 1, ["우산 쓰고 동마다 뛰어다닌다. 마지막 집 아이가 묻는다. \"내일도 와요?\"", "You run building to building under an umbrella. The last kid asks, \"Coming tomorrow too?\""]],
       [["오늘은 취소하자고 한다", "Suggest canceling today"], 0, ["기사님이 아이들에게 미안하다고 문자를 쓴다. 한참 동안 전송 단추를 못 누른다.", "The driver writes the kids an apology text. For a long time they can't press send."]]]],
    [["낡은 버스의 마지막 운행 날. 공원 앞에 새 전기 버스가 나란히 선다. 구청 직원이 말한다. \"새 버스 이름은 동네 분들이 정해 주세요.\"", "The old bus's last run. A new electric bus pulls up beside it at the park. A district officer says, \"Let the neighborhood name the new bus.\""],
      [[["반납 쪽지 이야기를 담아 '못 돌려준 책 버스'를 제안한다", "Propose 'The Bus of Books Too Good to Return', after the note"], 1, ["투표 1등. 기사님이 웃다가 안경을 벗고 눈가를 닦는다. 그리고 옛 버스 대출증으로 만든 책갈피를 건넨다. \"마지막 장이야. 학생 이름 적었어.\"", "It wins the vote. The driver laughs, then takes off their glasses to wipe their eyes, and hands you a bookmark made from the old bus's last card. \"The very last one. I wrote your name.\""]],
       [["기사님 이름을 붙이자고 한다", "Suggest naming it after them"], 1, ["\"나 아직 안 죽었어!\" 다들 웃는다. 결국 이름은 아이들이 정한 '책 먹는 버스'. 기사님이 새 운전석에 앉는다.", "\"I'm not dead yet!\" Everyone laughs. The kids' pick wins: 'The Book-Eating Bus'. The driver settles into the new bus's seat."]],
       [["새 버스 구경만 하고 간다", "Just look around the new bus and leave"], 0, ["새 버스에선 새 책 냄새가 난다. 옛 버스는 견인차에 실려 천천히 멀어진다.", "The new bus smells of new books. The old one is towed slowly away."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.bus_bookmark) K.bag.ITEMS.bus_bookmark = { ic: "🔖", n: ["책 버스 책갈피", "Book bus bookmark"], price: 0, buff: 10, d: ["옛 이동 도서관 버스 마지막 대출증으로 만든 책갈피. 들고 있으면 10분 동안 XP +10%.", "A bookmark made from the old library bus's last card. Hold it for +10% XP for 10 minutes."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("bookbus1:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("bookbus2:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🚐 관저동 공원 앞에 책 버스가 서 있다.", "🚐 The book bus is parked by the Gwanjeo-dong park."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "bookbus"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("bus_bookmark", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("이동 도서관 버스의 마지막 노선", "The library bus's last route"));
      if (good) K.life?.add?.("social", 8);
      K.emit("bookbus", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🚐", color: "#6a9f58", t: L("이동 도서관 버스의 마지막 노선", "The library bus's last route"), m: L(`${S.step + 1}/${N}장, 도안 관저`, `Chapter ${S.step + 1}/${N}, Doan-Gwanjeo`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bookbus"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, "🚐 " + L("이동 도서관 버스의 마지막 노선", "The library bus's last route"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관저동 공원 앞에 '책 먹는 버스'가 아이들을 기다린다.", "The new library bus waits for kids by the Gwanjeo-dong park."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도안 관저에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doan-Gwanjeo and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("bookbus3:" + S.step + a) - mix("bookbus3:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "bookbus-done";
            p.append(el("p", null, res.gift ? L("책 버스 책갈피를 가방에 넣었다. 뒷면에 내 이름이 손글씨로 있다.", "You tuck the bookmark into your bag. Your name is handwritten on the back.") : L("기사님이 새 버스 경적을 짧게 두 번 울린다.", "The driver gives two short honks from the new bus.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.bookBus = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
