/* campus-braillepath.js: 🫱 노란 길 되찾기. 탄방동에서 흰 지팡이로 출근하는 구청 상담 직원 연 씨(지어낸 인물)와, 킥보드, 입간판, 공사장에 막힌 점자블록 길을 이웃과 함께 되찾는 시내 이야기 다섯 장.
   - 버스로 둔산 탄방(dunsan-tanbang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 걸린 지팡이, 2장 막힘 지도, 3장 빵집 입간판, 4장 끊긴 공사장 길, 5장 다 함께 걷는 날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 braille_card(연 씨가 준 점자 길 카드, 버프).
   이벤트 braillePath {step, good, done, warm}
   API: KRPG.braillePath = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.braillepath.v1"  끄기 ?braillepath=0, 시험 ?braillepathany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]braillepath=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.braillepath.v1", ANY = /[?&]braillepathany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["탄방역 출구 앞. 흰 지팡이 끝이 노란 점자블록 위에 쓰러진 킥보드에 걸린다. 지팡이를 든 사람이 멈춰 서서 웃는다. \"오늘만 세 번째네요.\"", "Outside Tanbang Station. The tip of a white cane catches on a scooter toppled across the yellow tactile paving. The person with the cane stops and laughs. \"Third one today.\""],
      [[["\"도와드릴까요?\" 하고 먼저 묻는다", "Ask first, \"Would you like a hand?\""], 1, ["\"킥보드만 치워 주시면 돼요. 길은 제가 알아요.\" 연 씨가 지팡이로 블록을 톡톡 두드린다. \"구청 상담실 가는 길이에요. 매일.\"", "\"Just move the scooter, thanks. I know the way.\" Yeon taps the paving with the cane. \"Heading to my job at the district office. Every day.\""]],
       [["킥보드를 세워 점자블록 밖으로 옮긴다", "Stand the scooter up and move it off the paving"], 1, ["지팡이가 다시 노란 줄을 따라 미끄러진다. 연 씨가 돌아보며 고개를 숙인다. \"감사해요. 내일도 있겠지만요.\"", "The cane glides along the yellow line again. Yeon turns and nods. \"Thanks. It'll be there tomorrow, though.\""]],
       [["말없이 팔을 잡고 이끈다", "Take their arm and lead without a word"], 0, ["연 씨가 깜짝 놀라 팔을 뺀다. \"먼저 물어봐 주세요. 놀라요.\"", "Yeon flinches and pulls the arm back. \"Please ask first. It's startling.\""]]]],
    [["연 씨: \"구청에 몇 번 말했는데, 어디가 막혔는지 모르겠대요. 저도 막힌 데 부딪혀야 아니까.\"", "Yeon: \"I've told the district office a few times, but they say they don't know where it's blocked. I only find out by bumping into it.\""],
      [[["연 씨 출근길을 같이 걸으며 막힌 곳마다 사진과 위치를 적는다", "Walk Yeon's commute together, photographing and noting every blocked spot"], 1, ["역에서 구청까지 600미터에 막힌 곳이 열한 군데다. 연 씨가 웃는다. \"열한 번 부딪혔던 거 맞네요.\"", "Eleven blocked spots in the 600 meters from station to office. Yeon laughs. \"Yep, that's eleven bumps.\""]],
       ["friend", 1, ["친구가 지도에 막힌 곳을 올리는 공유 지도를 만들어 온다. 첫날 동네 사람 셋이 사진을 더 올린다.", "Your friend sets up a shared map for pinning blocked spots. Three neighbors add photos on the first day."]],
       [["구청에 \"점자블록 막힘\" 한 줄 민원을 넣자고 한다", "Suggest filing a one-line complaint: \"Tactile paving blocked\""], 0, ["답장이 온다. \"정확한 위치를 알려 주세요.\" 연 씨가 어깨를 으쓱한다. \"이 말 또 듣네요.\"", "The reply: \"Please specify the exact location.\" Yeon shrugs. \"Heard that one before.\""]]]],
    [["막힌 곳 하나는 날마다 같다. 동네 빵집 입간판이 점자블록 한가운데 서 있다. 사장님: \"가게가 안쪽이라 간판이 앞에 있어야 손님이 와요.\"", "One blocked spot is the same every day: a bakery's sandwich board right in the middle of the paving. The owner: \"The shop is set back. Without the sign out front, no one comes in.\""],
      [[["연 씨와 같이 가서 사장님께 눈을 감고 지팡이로 걸어 보시게 한다", "Go with Yeon and invite the owner to walk it eyes closed with the cane"], 1, ["사장님이 세 걸음 만에 간판에 부딪힌다. 눈을 뜨고 한참 서 있다가 간판을 든다.", "Three steps in, the owner bumps into the board. They open their eyes, stand a while, then pick it up."]],
       [["벽에 거는 접이식 간판 자리를 같이 찾아본다", "Help find a spot for a wall-mounted folding sign"], 1, ["가게 옆 기둥에 간판을 달자 오히려 길 건너에서도 보인다. 사장님: \"이게 더 잘 보이네?\"", "Hung on the pillar beside the shop, the sign can be seen from across the street. The owner: \"It's more visible this way?\""]],
       [["사장님 몰래 간판을 옆으로 치운다", "Quietly move the sign aside when the owner isn't looking"], 0, ["다음 날 간판이 제자리에 돌아와 있다. 사장님은 누가 옮겼는지 모른다.", "Next day the sign is back. The owner never knew who moved it."]]]],
    [["구청 앞 길이 공사 중이다. 점자블록이 뜯겨 나가 노란 줄이 펜스 앞에서 뚝 끊긴다. 연 씨 지팡이가 허공을 휘젓는다.", "The road outside the office is under construction. The paving is torn up and the yellow line ends abruptly at a fence. Yeon's cane sweeps empty air."],
      [[["현장 소장님께 임시 고무 안내블록을 깔아 달라고 부탁한다", "Ask the site manager to lay temporary rubber tactile mats"], 1, ["소장님이 창고에서 고무 블록 뭉치를 꺼내 온다. \"있는 걸 몰랐네.\" 그날 오후 펜스를 따라 노란 줄이 다시 이어진다.", "The manager digs a roll of rubber mats out of storage. \"Didn't know we had these.\" By afternoon the yellow line runs along the fence again."]],
       [["공사 동안 쓸 돌아가는 길을 걸으며 음성 메모로 녹음해 연 씨 휴대폰에 넣는다", "Walk the detour and record it as a voice memo for Yeon's phone"], 1, ["\"펜스 끝에서 오른쪽, 스무 걸음 뒤 화단 턱.\" 연 씨가 이어폰을 끼고 한 번에 구청 문 앞에 선다.", "\"Right at the end of the fence, flower bed curb twenty steps later.\" Yeon puts in earphones and reaches the office door on the first try."]],
       [["공사 끝날 때까지 택시를 타라고 한다", "Suggest taking a taxi until the work is done"], 0, ["연 씨가 웃는다. \"넉 달이에요. 택시비는 누가 내요?\"", "Yeon laughs. \"It's four months. Who's paying the fare?\""]]]],
    [["토요일, '노란 길 같이 걷기' 날. 공유 지도에 막힌 곳 마흔 개가 올라왔고 그중 서른하나가 풀렸다. 탄방역 출구에 동네 사람 스무 명이 모인다.", "Saturday, 'Walk the Yellow Line' day. Forty blocked spots were pinned on the shared map, thirty-one cleared. Twenty neighbors gather at the Tanbang Station exit."],
      [[["연 씨가 앞장서고, 모두 뒤따르며 남은 아홉 곳을 함께 확인한다", "Let Yeon lead while everyone follows and checks the last nine spots"], 1, ["지팡이 소리가 앞에서 일정하게 울린다. 남은 곳마다 누군가 손을 들어 \"제가 맡을게요\" 한다.", "The cane taps steadily up front. At each remaining spot, someone raises a hand: \"I'll take this one.\""]],
       [["빵집 사장님을 불러 접이식 간판 이야기를 들려 달라고 한다", "Invite the bakery owner to tell the folding sign story"], 1, ["사장님이 \"손님이 오히려 늘었어요\" 하자 박수가 나온다. 옆 가게 사장님 둘이 간판 자리를 묻는다.", "The owner says, \"I actually got more customers,\" and people clap. Two neighboring shop owners ask about sign spots."]],
       [["단체 사진만 찍고 흩어진다", "Just take a group photo and head off"], 0, ["사진 속 사람들 발밑에 킥보드 하나가 또 누워 있다.", "In the photo, another scooter lies at everyone's feet."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.braille_card) K.bag.ITEMS.braille_card = { ic: "🫱", n: ["점자 길 카드", "A braille route card"], price: 0, buff: 10, d: ["연 씨가 점자와 큰 글씨로 \"역에서 구청까지 600미터, 이제 막힘 없음\"이라고 찍어 준 카드. 들고 있으면 10분 동안 XP +10%.", "A card Yeon embossed in braille and large print: \"Station to office, 600 m, no more blocks.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("bra:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("braillepath:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🫱 탄방역 출구에서 흰 지팡이가 쓰러진 킥보드에 걸린다.", "🫱 At the Tanbang Station exit, a white cane catches on a fallen scooter."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "braillepath"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("braille_card", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("노란 길 되찾기", "Reclaiming the yellow line"));
      if (good) K.life?.add?.("social", 8);
      K.emit("braillePath", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🫱", color: "#a3e635", t: L("노란 길 되찾기", "Reclaiming the yellow line"), m: L(`${S.step + 1}/${N}장, 둔산 탄방`, `Chapter ${S.step + 1}/${N}, Tanbang`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "braillepath"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🫱 노란 길 되찾기", "🫱 Reclaiming the yellow line"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("탄방역에서 구청까지 노란 점자블록이 끊김 없이 이어진다. 연 씨 지팡이 소리가 일정하다.", "From Tanbang Station to the district office, the yellow tactile line runs unbroken. Yeon's cane taps steadily."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 둔산 탄방에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Tanbang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orbr:" + S.step + a) - mix("orbr:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "braillepath-done";
            p.append(el("p", null, res.gift ? L("헤어질 때 연 씨가 오돌토돌한 카드를 건넨다. \"점자로 찍었어요. 역에서 구청까지, 이제 막힘 없음.\"", "As you part, Yeon hands you a bumpy card. \"I embossed it in braille. Station to office, no more blocks.\"") : L("연 씨가 지팡이를 들어 인사한다. 노란 줄을 따라 지팡이 소리가 멀어진다.", "Yeon raises the cane in farewell. The tapping fades down the yellow line.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.braillePath = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
