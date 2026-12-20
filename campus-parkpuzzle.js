/* campus-parkpuzzle.js: 🧩 공원 정자의 천 조각. 둔산 공원 정자 테이블에 회사원 소율(지어낸 인물)이 "아무나 맞춰 주세요"라는 쪽지와 함께 천 조각 그림 퍼즐을 펼쳐 두고, 지나가는 동네 사람들이 두 주 동안 함께 맞추는 시내 이야기 다섯 장.
   - 버스로 둔산, 탄방(dunsan-tanbang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 정자의 쪽지, 2장 비 예보, 3장 철거 예고, 4장 사라진 조각, 5장 마지막 한 조각. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 puzzle_piece(퍼즐 한 조각, 버프).
   이벤트 parkPuzzle {step, good, done, warm}
   API: KRPG.parkPuzzle = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.parkpuzzle.v1"  끄기 ?parkpuzzle=0, 시험 ?parkpuzzleany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]parkpuzzle=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.parkpuzzle.v1", ANY = /[?&]parkpuzzleany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["둔산 공원 정자. 테이블 위에 천 조각 그림 퍼즐이 쏟아져 있다. 상자 그림은 해 질 녘 엑스포 다리. 돌멩이로 눌러 둔 쪽지: '아무나 맞춰 주세요. 두 주 뒤에 완성되면 좋겠어요.' 맞은편 벤치에서 정장 차림 소율이 김밥을 먹으며 힐끔 본다.", "A pavilion in a Dunsan park. A thousand-piece jigsaw is spread across the table. The box shows Expo Bridge at sunset. A note held down by a pebble: 'Anyone, please help put this together. I'd love it done in two weeks.' On the bench opposite, Soyul, in office clothes, eats gimbap and keeps glancing over."],
      [[["한 조각 끼우고 나서 소율에게 왜 여기에 펼쳐 두었는지 묻는다", "Fit one piece, then ask Soyul why they set it out here"], 1, ["\"점심시간에 혼자 휴대폰만 보다가요. 회사 근처에 아는 사람이 하나도 없어서. 퍼즐을 두면 누구라도 앉지 않을까 했어요.\" 소율이 조각 하나를 집는다. \"오늘 처음 누가 앉았네요.\"", "\"I used to spend lunch alone on my phone. I don't know anyone around the office. I thought if I left a puzzle out, someone might sit down.\" Soyul picks up a piece. \"You're the first one.\""]],
       [["테두리 조각부터 골라 같이 틀을 잡자고 한다", "Suggest sorting out the edge pieces first to build the frame together"], 1, ["둘이서 반듯한 조각만 골라 낸다. 지나가던 할머니 한 분이 걸음을 멈춘다. \"테두리부터 하는 거 맞아. 나도 해 봐도 돼?\" 정자에 셋이 앉는다.", "The two of you pick out the straight-edged pieces. A grandma walking by stops. \"Edges first, that's right. Can I join?\" Now three sit at the pavilion."]],
       [["공원에 물건 두면 치워질 테니 집에 가져가라고 한다", "Tell Soyul things left in a park get thrown out, so they should take it home"], 0, ["소율이 김밥 은박지를 접는다. \"그렇겠죠.\" 쪽지 위 돌멩이를 만지작거린다.", "Soyul folds up the gimbap foil. \"I guess so.\" They fiddle with the pebble on the note."]]]],
    [["사흘째. 하늘 테두리가 다 찼다. 그런데 소율이 휴대폰 날씨를 보여 준다. '내일 오후 비.' \"이거 젖으면 끝이에요.\"", "Day three. The sky border is complete. Then Soyul shows you the weather app: 'Rain tomorrow afternoon.' \"If it gets wet, it's done for.\""],
      [[["건너편 카페 사장님께 비 오는 날만 퍼즐판을 맡아 달라고 부탁한다", "Ask the café owner across the path to keep the puzzle board inside on rainy days"], 1, ["사장님이 계산대 뒤를 비운다. \"우리 가게 앞에서 맞추던 거지? 비 오는 날은 여기서 해요.\" 이튿날 비가 오자 카페 창가 자리에 퍼즐판과 사람 넷이 모인다.", "The owner clears space behind the counter. \"That's the one people do outside my window, right? On rainy days, do it in here.\" The next day it rains, and the puzzle board and four people gather at the café's window seat."]],
       ["friend", 1, ["친구가 학교 메이커 동아리를 데려온다. 대학생들이 정자 테이블 크기를 재어 투명 아크릴 뚜껑을 잘라 온다. 경첩까지 달았다. \"비 와도 열고 닫으면 돼요.\" 소율이 뚜껑을 몇 번이나 여닫는다.", "Your friend brings the campus maker club. They measure the pavilion table and come back with a clear acrylic lid, cut to fit, hinges and all. \"Open and close it, rain or shine.\" Soyul opens and shuts it over and over."]],
       [["비닐을 덮고 돌로 눌러 두면 괜찮을 거라고 한다", "Say a plastic sheet held down with stones will do"], 0, ["밤새 바람에 비닐 한쪽이 들린다. 아침에 보니 하늘 조각 서른 개가 퉁퉁 불어 있다.", "Overnight the wind lifts one edge of the sheet. In the morning, thirty sky pieces are swollen with water."]]]],
    [["일주일째. 정자 기둥에 노란 스티커가 붙었다. '무단 적치물, 사흘 뒤 철거 예정. 공원 관리소.' 퍼즐을 맞추던 사람들이 웅성거린다.", "Day seven. A yellow sticker on the pavilion post: 'Unauthorized items. Removal in three days. Park Management Office.' The people working the puzzle start murmuring."],
      [[["소율과 관리소에 찾아가 '두 주 동안 공원 퍼즐 모임'으로 신고하겠다고 한다", "Go with Soyul to the management office and register it as a 'two-week park puzzle meetup'"], 1, ["관리소 직원이 서류를 내민다. \"행사 신고하면 되죠. 끝나면 꼭 치워 주시고요.\" 그러다 묻는다. \"그 엑스포 다리 퍼즐이에요? 저도 점심때 한 조각 끼웠는데.\"", "The staffer hands over a form. \"Register it as an event, sure. Just clear it out when you're done.\" Then they ask, \"Is that the Expo Bridge one? I fit a piece at lunch myself.\""]],
       [["정자에 '퍼즐 약속'과 소율의 연락처, 끝나는 날을 써 붙인다", "Post 'puzzle rules' at the pavilion with Soyul's contact and the end date"], 1, ["'하나, 조각은 테이블 밖으로 가져가지 않기. 둘, 끝나는 날 다 같이 치우기. 문의: 소율.' 이튿날 관리소에서 전화가 온다. \"이 정도면 됐어요. 스티커는 저희가 뗄게요.\"", "'One, pieces stay on the table. Two, we all clean up on the last day. Questions: Soyul.' The next day, the office calls. \"That's fine. We'll take the sticker down.\""]],
       [["스티커를 떼어 버리자고 한다", "Suggest just peeling the sticker off"], 0, ["다음 날 더 큰 스티커가 붙는다. 소율이 퍼즐판을 서둘러 상자에 쓸어 담는다.", "The next day an even bigger sticker goes up. Soyul hurriedly sweeps the board back into the box."]]]],
    [["열흘째. 다리 그림이 거의 다 찼는데 하늘 한가운데에 구멍 다섯 개가 남았다. 아무리 뒤져도 조각이 없다. 누군가 \"훔쳐 간 거 아니야?\" 하고 말한다.", "Day ten. The bridge is almost done, but five holes remain in the middle of the sky. No matter how they search, the pieces are gone. Someone says, \"Didn't someone steal them?\""],
      [[["정자에 '하늘 조각 다섯 개를 찾습니다. 괜찮아요.' 쪽지를 붙인다", "Pin a note at the pavilion: 'Looking for five sky pieces. It's okay.'"], 1, ["이튿날 아침, 쪽지 밑에 작은 봉투가 있다. 조각 다섯과 삐뚤빼뚤한 편지. '하늘이 예뻐서 가져갔어요. 죄송해요. 로운(일곱 살).' 소율이 편지를 퍼즐 상자에 고이 넣는다.", "The next morning there's a small envelope under the note. Five pieces and a wobbly letter: 'The sky was pretty so I took them. Sorry. Roun (age 7).' Soyul tucks the letter carefully into the puzzle box."]],
       [["빈칸 모양대로 판지를 잘라 동네 사람들에게 하늘을 그려 달라고 한다", "Cut cardboard to fit the gaps and ask neighbors to paint in the sky"], 1, ["크레파스 하늘, 수채 하늘, 볼펜으로 그린 구름. 다섯 칸이 저마다 다른 하늘로 찬다. 지나가던 아이가 엄마 손을 끌며 말한다. \"저 하늘 내가 그렸어!\"", "A crayon sky, a watercolor sky, a ballpoint cloud. Each of the five gaps fills with a different sky. A passing kid tugs their mom's hand. \"I drew that sky!\""]],
       [["공원 CCTV를 확인해서 가져간 사람을 찾자고 한다", "Suggest checking the park CCTV to find who took them"], 0, ["관리소가 개인 물건 분실로는 영상을 못 보여 준다고 한다. 정자 분위기가 서먹해진다. 퍼즐 맞추러 오는 사람이 줄어든다.", "The office says they can't show footage for lost personal items. The pavilion grows awkward. Fewer people come by to work on it."]]]],
    [["열나흘째 점심. 퍼즐이 딱 한 조각 남았다. 소율, 카페 사장님, 관리소 직원, 처음 앉았던 할머니, 동네 사람 열댓이 정자를 둘러싼다. 마지막 조각을 누가 끼울까.", "Day fourteen, lunchtime. Exactly one piece is left. Soyul, the café owner, the park staffer, the grandma who sat down first, and a dozen or so neighbors circle the pavilion. Who places the last piece?"],
      [[["처음 쪽지를 놓았던 소율에게 마지막 조각을 건넨다", "Hand the last piece to Soyul, who left the first note"], 1, ["소율이 조각을 들고 잠시 멈춘다. \"이 퍼즐 상자, 원래 혼자 맞추려고 산 거였어요.\" 딸깍. 엑스포 다리 위로 노을이 다 찬다. 박수가 터지고, 카페 사장님이 커피를 돌린다.", "Soyul holds the piece and pauses. \"I originally bought this box to do alone.\" Click. The sunset over Expo Bridge is complete. Applause breaks out, and the café owner passes around coffee."]],
       [["다 맞춘 퍼즐을 풀칠해 관리소 벽에 걸고, 그 자리에 새 퍼즐 상자를 놓자고 한다", "Suggest gluing the finished puzzle, hanging it on the management office wall, and leaving a new box in its place"], 1, ["관리소 직원이 못을 박는다. 정자 테이블엔 새 상자가 놓인다. 이번엔 쪽지 글씨가 여럿이다. '아무나 맞춰 주세요. 우리도 같이 해요.' 쪽지 맨 아래 로운 이름도 있다.", "The staffer hammers in a nail. A new box goes on the pavilion table. This time the note is in many hands: 'Anyone, please help put this together. We'll be here too.' Roun's name is at the bottom."]],
       [["마지막 조각을 직접 끼우고 인증 사진을 찍는다", "Place the last piece yourself and snap a photo for proof"], 0, ["딸깍. 사진은 잘 나온다. 둘러선 사람들 박수가 조금 늦게, 조금 작게 나온다.", "Click. The photo comes out great. The applause from the circle comes a little late, and a little quiet."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.puzzle_piece) K.bag.ITEMS.puzzle_piece = { ic: "🧩", n: ["하늘 퍼즐 조각", "A sky puzzle piece"], price: 0, buff: 10, d: ["둔산 공원 정자 퍼즐 상자에 남은 여분 하늘 조각 하나. 들고 있으면 10분 동안 XP +10%.", "A spare sky piece left over in the Dunsan park pavilion puzzle box. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("par:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("parkpuzzle:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🧩 둔산 공원 정자 테이블에 천 조각 퍼즐이 쏟아져 있다. 돌멩이 밑에 쪽지 한 장.", "🧩 A thousand-piece jigsaw is spread on a Dunsan park pavilion table, with a note under a pebble."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "parkpuzzle"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("puzzle_piece", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("공원 정자의 천 조각", "A thousand pieces in the park"));
      if (good) K.life?.add?.("social", 8);
      K.emit("parkPuzzle", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🧩", color: "#c7d2fe", t: L("공원 정자의 천 조각", "A thousand pieces in the park"), m: L(`${S.step + 1}/${N}장, 둔산 공원 정자`, `Chapter ${S.step + 1}/${N}, Dunsan park pavilion`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "parkpuzzle"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🧩 공원 정자의 천 조각", "🧩 A thousand pieces in the park"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("둔산 공원 관리소 벽에 엑스포 다리 퍼즐이 걸려 있다. 하늘 다섯 칸만 손으로 그린 하늘이다. 정자 테이블엔 새 퍼즐이 반쯤 맞춰져 있다.", "The Expo Bridge puzzle hangs on the Dunsan park office wall, five patches of hand-drawn sky in the middle. A new puzzle sits half-done on the pavilion table."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 둔산, 탄방에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Dunsan or Tanbang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orpa:" + S.step + a) - mix("orpa:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "parkpuzzle-done";
            p.append(el("p", null, res.gift ? L("소율이 상자에서 남는 하늘 조각 하나를 꺼내 준다. \"여분이 하나 있더라고요. 다음 퍼즐도 같이 해요.\"", "Soyul takes a spare sky piece out of the box. \"Turned out there was an extra. Do the next one with us.\"") : L("소율이 김밥을 든 채 손을 흔든다. \"점심시간에 정자에서 봐요!\"", "Soyul waves, gimbap in hand. \"See you at the pavilion at lunch!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.parkPuzzle = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
