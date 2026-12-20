/* campus-cornstall.js: 🌽 3번 출구 옥수수 솥. 노은역 3번 출구 앞에서 서른 해 찐 옥수수를 팔아 온 예순아홉 경환과, 그 앞에 경고장을 붙여야 하는 구청 새내기 다래(모두 지어낸 인물) 사이에서 노점이 길도 살리고 자리도 얻는 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 경고장, 2장 좁은 출구, 3장 자리 허가, 4장 옆 가게, 5장 번호판 다는 날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 corn_cob(찐 옥수수 한 자루, 버프).
   이벤트 cornStall {step, good, done, warm}
   API: KRPG.cornStall = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.cornstall.v1"  끄기 ?cornstall=0, 시험 ?cornstallany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cornstall=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.cornstall.v1", ANY = /[?&]cornstallany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["노은역 3번 출구 앞. 큰 솥에서 김이 오르고 단내가 퍼진다. 예순아홉 경환이 찐 옥수수를 신문지에 싸 준다. 그 옆에서 구청 조끼를 입은 다래가 경고장을 솥 손잡이에 붙인다. 다래 얼굴이 경환보다 더 굳어 있다. \"죄송해요. 민원이 세 번째라서요.\"", "Outside Exit 3 of Noeun Station. Steam rises from a big pot and the air smells sweet. Sixty-nine-year-old Gyeonghwan wraps steamed corn in newspaper for a customer. Beside them, Darae, in a district-office vest, tapes a warning notice to the pot handle. Darae looks more tense than Gyeonghwan does. \"I'm sorry. This is the third complaint.\""],
      [[["옥수수 하나를 사며 경환에게 이 자리 이야기를 듣는다", "Buy an ear of corn and ask Gyeonghwan about this spot"], 1, ["\"세종 쪽에 밭이 있어. 아침에 따서 여기서 쪄. 서른 해째야. 노은역 생기기 전부터.\" 경환이 경고장을 손가락으로 툭 친다. \"이 종이도 서른 장은 받았지. 근데 이 젊은이 얼굴은 처음이네.\"", "\"I've got a field out toward Sejong. Pick it in the morning, steam it here. Thirty years now. Since before Noeun Station was built.\" Gyeonghwan flicks the notice. \"Gotten thirty of these, too. But this one's a new face.\""]],
       [["다래에게 민원이 무엇이었는지 조용히 묻는다", "Quietly ask Darae what the complaints were about"], 1, ["다래가 서류를 보여 준다. \"출구 앞이 좁아서 휠체어가 못 지나간대요. 같은 분이 세 번이요.\" 한숨을 쉰다. \"저도 이 옥수수 사 먹으면서 학교 다녔어요. 근데 민원은 민원이라서.\"", "Darae shows the paperwork. \"The exit's so narrow a wheelchair can't get past. Same person, three times.\" They sigh. \"I ate this corn all through school. But a complaint is a complaint.\""]],
       [["경고장은 떼어 버리고 그냥 장사하시라고 한다", "Tell Gyeonghwan to rip off the notice and keep selling"], 0, ["다래가 입을 다문다. 경환이 고개를 젓는다. \"그러면 이 젊은이가 혼나.\" 경고장은 그대로 붙어 있다.", "Darae goes quiet. Gyeonghwan shakes their head. \"Then this young one gets in trouble.\" The notice stays where it is."]]]],
    [["출구 앞을 다시 본다. 솥, 의자, 옥수수 자루, 그리고 사러 온 사람들 줄. 출구 계단 옆 남은 길은 한 뼘 남짓이다. 경환이 머쓱해한다. \"이렇게 좁은 줄은 몰랐네.\"", "You look at the exit again. The pot, a stool, sacks of corn, and the line of customers. The path left beside the stairs is barely a hand's width. Gyeonghwan looks sheepish. \"Didn't realize it was this tight.\""],
      [[["줄자로 재서 휠체어가 지나갈 한 걸음 반을 비우고 솥을 화단 쪽으로 옮긴다", "Measure with a tape and clear a meter and a half for wheelchairs, moving the pot toward the planter"], 1, ["줄자가 1.5미터를 가리킨다. 솥이 화단 옆으로 물러나고, 줄은 출구 반대쪽으로 선다. 다래가 휠체어 폭을 다시 재 본다. \"이제 지나가요.\" 바닥에 분필로 선을 긋는다. \"여기까지만요.\"", "The tape reads 1.5 meters. The pot moves back by the planter, and the line forms on the other side of the exit. Darae measures for a wheelchair again. \"Now it fits.\" They chalk a line on the ground. \"Only up to here.\""]],
       ["friend", 1, ["친구가 학교 디자인 동아리를 데려온다. 대학생들이 솥과 자루와 의자가 한 수레에 다 들어가는 접이식 노점 수레를 그려 온다. 펼치면 폭이 반으로 줄어든다. 경환이 수레를 밀어 본다. \"이거 내 허리도 살리겠네.\"", "Your friend brings the campus design club. The students sketch a folding stall cart that holds the pot, the sacks, and the stool all in one. Unfolded, it takes half the width. Gyeonghwan pushes it around. \"This'll save my back too.\""]],
       [["휠체어 쓰는 분이 다른 출구로 다니면 되지 않냐고 한다", "Ask whether the wheelchair user could just use a different exit"], 0, ["다래가 고개를 젓는다. \"엘리베이터가 3번 출구에만 있어요.\" 경환이 솥뚜껑을 덮는다.", "Darae shakes their head. \"Exit 3 is the only one with an elevator.\" Gyeonghwan puts the lid on the pot."]]]],
    [["다래가 서류를 들고 온다. \"구청에 거리 가게 자리 허가가 있어요. 허가를 받으면 정해진 자리에서 합법으로 장사할 수 있어요. 근데 서류가 많아요.\" 경환이 서류 뭉치를 보고 눈을 찌푸린다.", "Darae comes with paperwork. \"The district has permits for street-stall spots. With one, you can sell legally from a fixed spot. But there's a lot of paperwork.\" Gyeonghwan squints at the stack."],
      [[["노은 상인회에 추천서를 부탁하러 경환과 같이 간다", "Go with Gyeonghwan to ask the Noeun merchants' association for a letter of support"], 1, ["상인회장이 웃는다. \"옥수수 냄새 나야 노은역이지.\" 추천서에 상인회 도장이 쾅 찍힌다. 다래가 서류 맨 위에 끼운다. \"이거면 심사 때 힘이 돼요.\"", "The association chair laughs. \"Noeun Station isn't Noeun Station without the smell of corn.\" The seal lands on the letter with a thump. Darae slips it on top of the file. \"This will carry weight in the review.\""]],
       [["단골들에게 '서른 해 옥수수 솥을 지켜 주세요' 서명을 받는다", "Collect signatures from regulars: 'Keep the thirty-year corn pot'"], 1, ["사흘 만에 서명 이백 개. 고등학생, 퇴근길 회사원, 손주 손잡은 어르신. 서명지 맨 아래, 낯익은 이름 하나. 세 번 민원을 넣었던 그분이다. 옆에 한 줄: '길만 비켜 주시면 저도 단골 할게요.'", "Two hundred signatures in three days. High schoolers, office workers heading home, seniors holding grandkids' hands. At the bottom, one familiar name: the person who filed the complaints. Beside it, one line: 'Just keep the path clear, and I'll be a regular too.'"]],
       [["서류가 복잡하니 그냥 하던 대로 하자고 한다", "Say the paperwork is too much, so just keep doing things the old way"], 0, ["다음 달 네 번째 경고장이 붙는다. 다섯 번째엔 솥을 가져간다고 적혀 있다.", "Next month a fourth notice goes up. It says the fifth time, they'll confiscate the pot."]]]],
    [["출구 옆 편의점 사장님이 팔짱을 끼고 나온다. \"우리는 세도 내고 세금도 내는데, 문 앞에서 허가 받아 장사하면 우리는 뭐예요? 옥수수 껍질도 우리 쓰레기통에 버리고.\"", "The owner of the convenience store by the exit comes out, arms folded. \"We pay rent and taxes. If they get a permit to sell right outside our door, what about us? And the corn husks end up in our trash can.\""],
      [[["경환이 자기 껍질 자루를 따로 두고, 저녁마다 편의점 앞까지 쓸고 가기로 한다", "Have Gyeonghwan keep a separate husk sack and sweep in front of the store every evening"], 1, ["경환 수레에 '껍질은 여기' 자루가 매달린다. 해 질 녘 빗자루 소리. 일주일 뒤 편의점 사장님이 말한다. \"우리 가게 앞이 더 깨끗해졌네.\" 경환이 옥수수 하나를 건넨다. 사장님이 받는다.", "A 'Husks here' sack hangs from Gyeonghwan's cart. At dusk, the sound of a broom. A week later, the store owner says, \"The front of my shop's actually cleaner.\" Gyeonghwan hands over an ear of corn. The owner takes it."]],
       [["편의점과 '옥수수에 식혜 한 병' 묶음을 같이 팔자고 한다", "Suggest a joint 'corn plus a bottle of sikhye' deal with the store"], 1, ["옥수수 사면 편의점 식혜 할인. 편의점 사면 옥수수 반쪽 덤. 저녁 퇴근길에 두 가게를 오가는 줄이 생긴다. 편의점 사장님이 계산기를 본다. \"식혜가 이렇게 팔린 적이 없는데.\"", "Buy corn, get a discount on sikhye at the store. Buy at the store, get half an ear free. A line forms between the two at evening rush. The store owner checks the register. \"Never sold this much sikhye.\""]],
       [["노점이 먼저 있었으니 편의점이 참아야 한다고 한다", "Say the stall was there first, so the store should deal with it"], 0, ["편의점 사장님이 구청에 반대 의견서를 낸다. 허가 심사가 한 달 늦춰진다.", "The store owner files an objection with the district. The permit review is pushed back a month."]]]],
    [["석 달 뒤 아침, 노은역 3번 출구. 화단 옆 바닥에 노란 선으로 네모가 그려졌다. 다래가 작은 번호판을 들고 온다. '노은 거리 가게 1호.' 경환이 솥에 불을 붙인다.", "Three months later, a morning at Exit 3 of Noeun Station. A yellow square is painted on the ground by the planter. Darae arrives with a small number plate: 'Noeun Street Stall No. 1.' Gyeonghwan lights the burner under the pot."],
      [[["번호판은 경환과 다래가 같이 달게 한다", "Have Gyeonghwan and Darae put up the plate together"], 1, ["다래가 번호판을 대고, 경환이 나사를 돌린다. 다래가 지갑을 꺼낸다. \"첫 손님은 저예요. 서른 해 만에 단속하는 사람이 사 먹는 거.\" 경환이 제일 큰 옥수수를 고른다. 돈은 받지 않는다. 다래가 끝내 계산대 통에 넣는다.", "Darae holds the plate, Gyeonghwan turns the screws. Darae takes out a wallet. \"I'm the first customer. First time in thirty years the inspector's buying.\" Gyeonghwan picks out the biggest ear and won't take the money. Darae slips it into the cash tin anyway."]],
       [["첫 옥수수를 민원을 넣었던 휠체어 쓰는 단골에게 드리자고 한다", "Suggest giving the first ear to the wheelchair user who filed the complaints"], 1, ["엘리베이터 문이 열리고 휠체어가 나온다. 비워 둔 1.5미터를 지나 노점 앞에 멈춘다. 경환이 신문지에 싼 옥수수를 내민다. \"길 막아서 미안했어요.\" \"이제 안 막으시잖아요.\" 둘이 같이 웃는다.", "The elevator opens and a wheelchair rolls out, through the clear 1.5 meters, and stops at the stall. Gyeonghwan holds out corn wrapped in newspaper. \"Sorry I blocked the way.\" \"You don't anymore.\" They both laugh."]],
       [["허가가 났으니 됐다며 먼저 간다", "Say the permit's done and head off"], 0, ["계단을 내려가는데 위에서 웃음소리가 들린다. 첫 옥수수를 누가 먹었는지는 모른다.", "Going down the stairs, you hear laughter above. You never find out who got the first ear."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.corn_cob) K.bag.ITEMS.corn_cob = { ic: "🌽", n: ["찐 옥수수", "A steamed ear of corn"], price: 0, buff: 10, d: ["노은역 거리 가게 1호 경환의 찐 옥수수 한 자루. 들고 있으면 10분 동안 XP +10%.", "A steamed ear of corn from Gyeonghwan, Noeun Street Stall No. 1. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("cor:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("cornstall:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🌽 노은역 3번 출구 앞, 큰 솥에서 김이 오르고 단내가 퍼진다.", "🌽 Outside Exit 3 of Noeun Station, steam rises from a big pot and the air smells sweet."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "cornstall"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("corn_cob", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("3번 출구 옥수수 솥", "The corn pot at Exit 3"));
      if (good) K.life?.add?.("social", 8);
      K.emit("cornStall", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🌽", color: "#fde047", t: L("3번 출구 옥수수 솥", "The corn pot at Exit 3"), m: L(`${S.step + 1}/${N}장, 노은역 3번 출구`, `Chapter ${S.step + 1}/${N}, Noeun Station, Exit 3`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "cornstall"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🌽 3번 출구 옥수수 솥", "🌽 The corn pot at Exit 3"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("노은역 3번 출구 화단 옆 노란 네모 안에 \"노은 거리 가게 1호\" 번호판을 단 옥수수 수레가 서 있다. 출구 앞 한 걸음 반은 늘 비어 있다.", "By the planter at Noeun Station Exit 3, a corn cart with a \"Noeun Street Stall No. 1\" plate stands inside a yellow square. A meter and a half in front of the exit is always clear."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 노은에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Noeun and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orco:" + S.step + a) - mix("orco:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "cornstall-done";
            p.append(el("p", null, res.gift ? L("경환이 제일 잘 익은 옥수수를 신문지에 싸 준다. \"아침에 딴 거야. 뜨거우니까 조심해.\"", "Gyeonghwan wraps the best-cooked ear in newspaper for you. \"Picked this morning. Careful, it's hot.\"") : L("다래가 구청 조끼를 입은 채 손을 흔든다. \"오늘은 경고장 말고 옥수수 사러 왔어요!\"", "Darae waves, still in the district vest. \"Today I'm here for corn, not notices!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.cornStall = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
