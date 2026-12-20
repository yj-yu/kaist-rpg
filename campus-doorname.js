/* campus-doorname.js: 🪟 쪽방 골목의 이름 문패. 대전역 뒤 쪽방 골목에서 번호만 붙은 문들 사이에 사는 옛 인쇄공 공 선생님(지어낸 인물)과, 겨울 외풍을 막고 이웃마다 원하는 이름을 활판으로 찍어 문패를 다는 시내 이야기 다섯 장.
   - 버스로 대전역, 중앙시장(station-market)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 번호뿐인 문, 2장 겨울 준비, 3장 이름 걱정, 4장 활판 인쇄, 5장 문패 다는 날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 type_block(공 선생님이 준 납 활자 한 개, 버프).
   이벤트 doorName {step, good, done, warm}
   API: KRPG.doorName = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.doorname.v1"  끄기 ?doorname=0, 시험 ?doornameany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]doorname=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.doorname.v1", ANY = /[?&]doornameany=1\b/.test(location.search), PLACE = "station-market";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["대전역 뒤 좁은 골목, 문마다 페인트로 번호만 적혀 있다. 7, 8, 9. 9번 문이 반쯤 열려 있고, 안에서 공 선생님이 신문지를 문틈에 끼우고 있다. 찬바람이 골목을 훑는다. \"인쇄소에서 사십 년 일했는데, 내 문엔 이름 한 줄이 없네.\"", "A narrow alley behind Daejeon Station. Every door has only a painted number: 7, 8, 9. Door nine is half open, and inside, Gong is stuffing newspaper into the gap. A cold wind sweeps the alley. \"Forty years at a print shop, and my own door doesn't have a single line of my name.\""],
      [[["인쇄소에서 어떤 일을 했는지 여쭌다", "Ask what kind of work they did at the print shop"], 1, ["\"활판. 납 글자 하나하나 손으로 골라서 판을 짰지.\" 공 선생님 손가락이 허공에서 글자를 집는다. \"청첩장, 명함, 선거 벽보. 대전 사람 이름은 내가 제일 많이 찍었을걸.\"", "\"Letterpress. Picked every lead letter by hand and set the plate.\" Gong's fingers pick invisible letters from the air. \"Wedding invitations, business cards, election posters. I bet I printed more Daejeon names than anyone.\""]],
       [["문틈 신문지 대신 문풍지를 사 와 같이 바른다", "Buy proper draft tape and seal the door together instead of the newspaper"], 1, ["문풍지가 바람을 막자 방 안 공기가 달라진다. 공 선생님이 손바닥을 문틈에 대 본다. \"이제 안 들어오네.\" 옆 8번 문이 빼꼼 열린다. \"그거 우리 집도 해 줄 수 있어요?\"", "With the strips on, the air in the room changes. Gong holds a palm to the gap. \"Nothing coming in.\" Door eight cracks open. \"Could you do ours too?\""]],
       [["더 좋은 데로 이사 가시면 되지 않느냐고 한다", "Ask why they don't just move somewhere better"], 0, ["공 선생님이 웃는다. \"보증금이 있으면 그랬겠지.\" 신문지를 한 장 더 접는다.", "Gong laughs. \"If I had a deposit, I would have.\" They fold one more sheet of newspaper."]]]],
    [["골목에 서른 칸이 있다. 대부분 혼자 사는 어르신이다. 쪽방 상담소 직원이 한숨을 쉰다. \"겨울이 오기 전에 손볼 데가 많은데 일손이 없어요.\"", "There are thirty rooms in the alley, mostly older people living alone. A worker from the local housing support center sighs. \"So much needs fixing before winter, and no hands to do it.\""],
      [[["상담소 직원과 집집이 돌며 무엇이 필요한지 하나씩 적는다", "Go door to door with the support worker and list what each room needs"], 1, ["\"전기장판 고장.\" \"창문 비닐 찢어짐.\" \"수도 얼면 못 씀.\" 서른 칸 목록이 생긴다. 상담소 직원이 목록을 보고 말한다. \"이걸로 구청 겨울 지원 신청하면 되겠어요.\"", "\"Electric blanket broken.\" \"Window plastic torn.\" \"Water freezes.\" A list for all thirty rooms. The worker looks it over. \"With this, we can apply for the district's winter support.\""]],
       ["friend", 1, ["친구가 학교 봉사단 열둘을 데려온다. 주말 이틀 만에 서른 칸 문틈과 창문에 문풍지와 뽁뽁이가 붙는다. 어르신들이 귤을 한 봉지씩 내민다.", "Your friend brings twelve volunteers from campus. In one weekend, all thirty doors and windows get draft strips and bubble wrap. The residents press bags of tangerines on everyone."]],
       [["기부 물품을 모아 골목 입구에 쌓아 둔다", "Collect donated goods and pile them at the alley entrance"], 0, ["상자 안엔 맞지 않는 옷과 유통기한 지난 라면. 상담소 직원이 조용히 상자를 정리한다. \"필요한 걸 먼저 물어봐야 해요.\"", "The boxes hold clothes that don't fit and expired ramen. The worker quietly sorts them. \"You have to ask what people need first.\""]]]],
    [["겨울 준비가 끝나고 공 선생님이 말한다. \"번호 말고 이름을 걸고 싶어. 다들.\" 그런데 이웃들 반응이 엇갈린다. \"여기 사는 거 알려지는 게 싫어.\" \"찾아올 사람도 없는데 뭐.\"", "With winter prep done, Gong says, \"I want names on the doors instead of numbers. Everyone's.\" But the neighbors are split. \"I don't want people knowing I live here.\" \"Nobody's coming to visit anyway.\""],
      [[["실명이 아니어도 좋으니 각자 불리고 싶은 이름이나 별명을 고르게 하자고 한다", "Suggest each person pick whatever name or nickname they'd like to be called, real name or not"], 1, ["\"그럼 나는 '바둑왕'.\" \"나는 '7번 아니고 칠성이'.\" 웃음이 터진다. 8번 할머니가 한참 고민하다 말한다. \"내 어릴 적 이름. 순덕이.\"", "\"Then I'm 'Go Champion.'\" \"I'm not 'number seven,' I'm 'Chilseong.'\" Laughter. The grandma in eight thinks a long time and says, \"My name from when I was young. Sundeok.\""]],
       [["원하는 사람만 문패를 달고, 싫은 사람은 번호 그대로 두자고 한다", "Suggest only those who want one get a nameplate; the rest keep their numbers"], 1, ["서른 칸 중 열아홉이 손을 든다. 공 선생님이 고개를 끄덕인다. \"억지로 거는 이름은 이름이 아니지.\" 나머지 열한 칸은 번호 옆에 작은 꽃 그림만 붙이기로 한다.", "Nineteen of thirty raise their hands. Gong nods. \"A name hung by force isn't a name.\" The other eleven agree to just a little flower drawing next to their number."]],
       [["모두 실명 문패를 다는 게 공평하다고 한다", "Insist it's only fair if everyone hangs their real name"], 0, ["골목이 조용해진다. 다음 날 몇몇 문에 \"번호 그대로\"라는 쪽지가 붙는다.", "The alley goes quiet. The next day a few doors have notes taped on: \"Keep my number.\""]]]],
    [["공 선생님이 일하던 인쇄 골목에 아직 옛 활판 기계가 한 대 남아 있다. 지금 사장님은 공 선생님 제자다. \"선생님, 이거 십 년 만에 돌리는 거예요.\"", "In the old printing alley where Gong worked, one letterpress machine is still left. The current owner was Gong's apprentice. \"Teacher, this'll be its first run in ten years.\""],
      [[["공 선생님이 활자를 고르고 판을 짜는 걸 옆에서 거든다", "Assist Gong picking type and setting the plate"], 1, ["공 선생님 손이 활자 상자 위를 날아다닌다. 눈 감고도 '순' 자를 집는다. \"손이 기억해.\" 제자가 옆에서 숨을 죽이고 본다. 첫 문패가 찍혀 나온다. 잉크가 반짝인다.", "Gong's hands fly over the type case, plucking '순' with eyes closed. \"The hands remember.\" The apprentice watches, holding their breath. The first plate prints. The ink glistens."]],
       [["이웃들이 와서 자기 문패 글자를 직접 골라 보게 한다", "Bring the neighbors over to pick the letters for their own nameplates"], 1, ["바둑왕 어르신이 납 활자를 손끝으로 만지작거린다. \"이게 거꾸로 돼 있네?\" 공 선생님이 웃는다. \"찍으면 바로 서.\" 다들 자기 이름을 거꾸로 읽으며 웃는다.", "The Go Champion turns a lead letter in their fingertips. \"It's backwards?\" Gong laughs. \"It comes out right when printed.\" Everyone laughs, reading their own names in reverse."]],
       [["시간 아끼게 사무실 프린터로 출력해서 코팅하자고 한다", "Save time: print them on an office printer and laminate them"], 0, ["코팅 문패를 본 공 선생님이 말이 없다. 제자가 기계 덮개를 다시 덮는다.", "Gong looks at the laminated plates and says nothing. The apprentice pulls the cover back over the machine."]]]],
    [["문패 다는 날. 골목에 떡국 솥이 걸렸다. 열아홉 개 문에 처음으로 이름이 달린다. 순덕, 바둑왕, 칠성이, 공 선생님.", "Nameplate day. A pot of rice-cake soup simmers in the alley. For the first time, nineteen doors get names. Sundeok, Go Champion, Chilseong, Teacher Gong."],
      [[["떡국을 나르며 이웃들이 서로 문패를 소리 내어 읽고 인사하게 한다", "Serve the soup while neighbors read each other's nameplates aloud and say hello"], 1, ["\"순덕 씨, 떡국 드세요.\" 8번 할머니가 이름을 불리자 숟가락을 멈춘다. \"그 이름 들은 게 오십 년 만이야.\" 골목에 번호 대신 이름이 오간다.", "\"Sundeok, have some soup.\" The grandma from eight stops, spoon midair, at hearing the name. \"First time in fifty years anyone's called me that.\" Names instead of numbers echo up and down the alley."]],
       [["문패 옆에 작은 우편함을 하나씩 달아 준다", "Put a little mailbox beside every nameplate"], 1, ["일주일 뒤, 칠성이 어르신 우편함에 첫 편지가 꽂힌다. 학교 봉사단이 보낸 연하장이다. 어르신이 편지를 문패 옆에 붙여 둔다. \"내 이름 앞으로 온 거야.\"", "A week later, the first letter lands in Chilseong's mailbox: a New Year's card from the campus volunteers. They tape it up next to the nameplate. \"It's addressed to my name.\""]],
       [["문패 단 사진만 찍고 먼저 간다", "Snap a photo of the nameplates and leave first"], 0, ["사진 속 문패는 반듯하다. 이름을 부르는 소리는 사진에 담기지 않았다.", "The nameplates in the photo are perfectly straight. The sound of names being called didn't make it into the picture."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.type_block) K.bag.ITEMS.type_block = { ic: "🪟", n: ["납 활자 한 개", "A lead type block"], price: 0, buff: 10, d: ["공 선생님이 문패를 찍고 남은 납 활자 한 개. 들고 있으면 10분 동안 XP +10%.", "A leftover lead type block from Gong's nameplate printing. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("doo:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("doorname:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪟 대전역 뒤 골목, 번호만 적힌 문틈에 누가 신문지를 끼우고 있다.", "🪟 In an alley behind Daejeon Station, someone is stuffing newspaper into the gap of a numbered door."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "doorname"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("type_block", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("쪽방 골목의 이름 문패", "Nameplates for the alley rooms"));
      if (good) K.life?.add?.("social", 8);
      K.emit("doorName", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪟", color: "#fef08a", t: L("쪽방 골목의 이름 문패", "Nameplates for the alley rooms"), m: L(`${S.step + 1}/${N}장, 대전역 뒤 쪽방 골목`, `Chapter ${S.step + 1}/${N}, Alley behind Daejeon Station`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "doorname"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🪟 쪽방 골목의 이름 문패", "🪟 Nameplates for the alley rooms"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("대전역 뒤 골목 문 열아홉 개에 활판으로 찍은 이름 문패가 달려 있다. 순덕, 바둑왕, 칠성이. 문패 옆 우편함에 연하장이 꽂혀 있다.", "Nineteen doors in the alley behind Daejeon Station now carry letterpress nameplates: Sundeok, Go Champion, Chilseong. New Year's cards peek out of the mailboxes beside them."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대전역에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daejeon Station and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("ordo:" + S.step + a) - mix("ordo:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "doorname-done";
            p.append(el("p", null, res.gift ? L("공 선생님이 납 활자 하나를 손바닥에 올려 준다. \"네 이름 첫 글자야. 거꾸로지만.\"", "Gong drops a lead letter into your palm. \"The first letter of your name. Backwards, but still.\"") : L("공 선생님이 문패를 한 번 쓰다듬고 손을 흔든다. \"이름 불러 주러 또 와.\"", "Gong runs a hand over the nameplate and waves. \"Come back and call some names.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.doorName = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
