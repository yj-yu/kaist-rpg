/* campus-jobcard.js: 📇 다시 찍는 명함. 노은 요양원 휴게실에서 말없이 창밖 버스만 보는 왕 씨 어르신(지어낸 인물, 삼십 년 시내버스 기사)과 어르신들의 옛 직업 명함을 다시 만들어 동네와 주고받는 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 창밖 버스, 2장 명함 만들기, 3장 흐린 기억, 4장 명함 받을 사람, 5장 명함 교환의 날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 old_namecard(왕 씨 어르신이 준 옛 버스 기사 명함, 버프).
   이벤트 jobCard {step, good, done, warm}
   API: KRPG.jobCard = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.jobcard.v1"  끄기 ?jobcard=0, 시험 ?jobcardany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]jobcard=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.jobcard.v1", ANY = /[?&]jobcardany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["노은 요양원 휴게실. 텔레비전이 혼자 떠든다. 창가 휠체어에 앉은 어르신이 창밖 정류장에 버스가 설 때마다 고개를 든다. 복지사 여 선생님이 속삭인다. \"왕 씨 어르신은 하루 종일 버스만 보세요.\"", "The lounge of a Noeun care home. The TV talks to no one. An elder in a wheelchair by the window lifts their head every time a bus stops outside. Social worker Yeo whispers, \"Wang watches buses all day.\""],
      [[["옆에 앉아 왜 버스를 보시는지 여쭌다", "Sit beside them and ask why they watch the buses"], 1, ["\"102번. 내가 삼십 년 몰았어.\" 왕 씨 어르신 손이 핸들을 잡듯 무릎 위에서 돈다. \"저 기사, 정류장에 너무 빨리 서네.\"", "\"Route 102. I drove it thirty years.\" Wang's hands turn an invisible wheel on their lap. \"That driver brakes too hard at the stop.\""]],
       [["여 선생님께 어르신들이 예전에 무슨 일을 하셨는지 묻는다", "Ask Yeo what the residents used to do"], 1, ["\"미용사, 우체국 직원, 양복 재단사, 초등학교 선생님.\" 선생님이 손가락을 꼽다가 멈춘다. \"근데 여기선 다들 그냥 '어르신'이에요.\"", "\"A hairdresser, a post office clerk, a tailor, a grade-school teacher.\" Yeo counts on fingers, then stops. \"But in here, they're all just 'elders.'\""]],
       [["채널을 돌려 재미있는 프로그램을 틀어 드린다", "Change the channel to something fun"], 0, ["어르신은 화면을 보지 않는다. 다음 버스가 서자 다시 창밖으로 고개가 돌아간다.", "Wang doesn't look at the screen. When the next bus stops, their head turns back to the window."]]]],
    [["여 선생님: \"이름표엔 이름이랑 호실만 있어요. 예전에 어떤 사람이었는지는 아무도 몰라요.\"", "Yeo: \"Name tags just have a name and room number. Nobody knows who they used to be.\""],
      [[["어르신마다 옛 직업과 자랑 한 줄을 담은 명함을 만들자고 한다", "Suggest making each resident a business card with their old job and one line to brag about"], 1, ["\"시내버스 102번 기사, 삼십 년 무사고.\" 왕 씨 어르신이 명함 초안을 한참 본다. \"무사고는 꼭 넣어.\"", "\"City bus 102 driver, thirty years accident-free.\" Wang studies the draft a long time. \"Make sure 'accident-free' is in there.\""]],
       ["friend", 1, ["친구가 동네 인쇄소에 부탁해 진짜 종이 명함을 백 장씩 찍어 온다. 미용사였던 어르신이 명함을 부채처럼 펼친다. \"명함 받은 지 사십 년 만이네.\"", "Your friend gets a local print shop to run a hundred real cards each. The former hairdresser fans them out. \"First business cards in forty years.\""]],
       [["이름표 글씨만 크게 바꿔 주자고 한다", "Suggest just making the name tags bigger"], 0, ["커다란 글씨 이름표가 붙는다. 어르신들은 여전히 서로 이름만 안다.", "Big-print tags go up. The residents still only know each other's names."]]]],
    [["한 어르신은 예전 일을 기억하지 못한다. 명함 칸이 빈다. 여 선생님이 조용히 말한다. \"치매가 깊으셔서요.\" 그런데 어르신 손가락이 무릎 위에서 바늘을 꿰는 것처럼 움직인다.", "One resident can't remember their old work. The card stays blank. Yeo says quietly, \"Advanced dementia.\" But the elder's fingers move on their lap as if threading a needle."],
      [[["가족에게 전화해 예전 직업을 여쭤본다", "Call the family and ask about their old job"], 1, ["딸이 전화기 너머에서 운다. \"엄마는 시장에서 삼십 년 한복을 지었어요.\" 명함에 '중앙시장 한복 짓는 손'이 적힌다.", "The daughter cries on the phone. \"Mom sewed hanbok at the market for thirty years.\" The card reads 'Hands that sewed hanbok at Jungang Market.'"]],
       [["손 움직임을 같이 보며 '바느질하는 손'이라고 적어 드린다", "Watch the hands together and write 'Hands that sew'"], 1, ["명함을 손에 쥐여 드리자 어르신이 명함 모서리를 손끝으로 접는다. 깔끔한 접힘선. 여 선생님이 숨을 들이쉰다.", "When you place the card in their hand, the elder folds one corner with their fingertips. A crisp crease. Yeo catches a breath."]],
       [["기억이 없으니 빈칸으로 두자고 한다", "Suggest leaving it blank since there's no memory"], 0, ["휴게실에 명함이 없는 어르신이 한 명 남는다.", "One resident in the lounge is left without a card."]]]],
    [["명함이 다 됐다. 왕 씨 어르신: \"명함은 주고받아야 명함이지. 근데 여기서 누구한테 줘?\"", "The cards are done. Wang: \"A card's only a card if you hand it to someone. Who do I give it to in here?\""],
      [[["노은 버스 차고지에 왕 씨 어르신 명함을 가져가 지금 102번 기사님들께 전한다", "Take Wang's card to the Noeun bus depot and give it to today's Route 102 drivers"], 1, ["차고지 휴게실에 명함이 돌자 고참 기사님이 벌떡 일어난다. \"왕 반장님? 나 신입 때 노선 가르쳐 주신 분이야.\"", "As the card goes around the depot lounge, a veteran driver jumps up. \"Chief Wang? Taught me the route when I was a rookie.\""]],
       [["요양원 직원들도 명함을 만들어 어르신들과 교환하게 한다", "Have the staff make cards too and trade with the residents"], 1, ["\"요양보호사, 이 층 담당, 노래 잘함.\" 어르신이 직원 명함을 읽고 웃는다. \"노래 잘하면 한 곡 해 봐.\"", "\"Care worker, second floor, good singer.\" A resident reads a staff card and laughs. \"Good singer? Then sing one.\""]],
       [["명함을 액자에 넣어 휴게실 벽에 건다", "Frame the cards and hang them on the lounge wall"], 0, ["액자 속 명함은 깨끗하다. 아무도 손에 쥐어 보지 않는다.", "The framed cards stay pristine. No one ever holds one."]]]],
    [["명함 교환의 날. 요양원 마당에 102번 기사님 셋, 시장 한복집 사장님, 우체국 직원이 왔다. 어르신들이 명함을 손에 쥐고 줄을 선다.", "Card exchange day. Three Route 102 drivers, a market hanbok shop owner, and a post office clerk come to the care home yard. The residents line up, cards in hand."],
      [[["기사님들과 휠체어 리프트가 있는 저상버스로 왕 씨 어르신을 102번 한 바퀴 모신다", "Ride one loop of Route 102 with Wang, aboard a low-floor bus with a wheelchair lift"], 1, ["리프트가 내려오자 왕 씨 어르신이 운전석 쪽으로 고개를 뺀다. \"다음 정류장, 브레이크 일찍 밟아.\" 기사님이 웃으며 일찍 밟는다. 버스가 부드럽게 선다.", "As the lift lowers, Wang cranes toward the driver's seat. \"Next stop, brake early.\" The driver laughs and brakes early. The bus glides to a stop."]],
       [["어르신들이 서로 명함을 주고받으며 자기소개를 하게 한다", "Have the residents trade cards and introduce themselves to each other"], 1, ["\"우체국 이십오 년.\" \"이발소 사십 년.\" 같은 층에서 삼 년을 산 두 어르신이 처음 서로의 일을 안다. \"그 우체국, 내가 머리 깎던 데 옆이잖아!\"", "\"Post office, twenty-five years.\" \"Barbershop, forty.\" Two residents who've lived on the same floor for three years learn each other's work for the first time. \"That post office was right next to my shop!\""]],
       [["단체 사진만 찍고 손님들을 보낸다", "Take a group photo and send the guests off"], 0, ["사진 속 어르신들 손에 명함이 들려 있다. 한 장도 건네지지 않은 채.", "In the photo, every resident holds their cards. Not one was handed over."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.old_namecard) K.bag.ITEMS.old_namecard = { ic: "📇", n: ["102번 기사 명함", "A Route 102 driver's card"], price: 0, buff: 10, d: ["\"시내버스 102번 기사, 삼십 년 무사고.\" 왕 씨 어르신이 첫 장을 건넸다. 들고 있으면 10분 동안 XP +10%.", "\"City bus 102 driver, thirty years accident-free.\" Wang gave you the very first one. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("job:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("jobcard:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("📇 노은 요양원 창가에서 어르신 한 분이 버스가 설 때마다 고개를 든다.", "📇 At a Noeun care home window, an elder looks up every time a bus stops."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "jobcard"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("old_namecard", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("다시 찍는 명함", "Business cards, again"));
      if (good) K.life?.add?.("social", 8);
      K.emit("jobCard", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "📇", color: "#7dd3fc", t: L("다시 찍는 명함", "Business cards, again"), m: L(`${S.step + 1}/${N}장, 노은`, `Chapter ${S.step + 1}/${N}, Noeun`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "jobcard"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("📇 다시 찍는 명함", "📇 Business cards, again"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("노은 요양원 휴게실 탁자에 명함 상자가 놓여 있다. 102번 버스가 서자 창가 어르신이 고개를 끄덕인다. 이번엔 브레이크가 부드럽다.", "A box of business cards sits on the Noeun care home lounge table. When the 102 stops outside, the elder by the window nods. This time the braking is smooth."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 노은에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Noeun and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orjo:" + S.step + a) - mix("orjo:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "jobcard-done";
            p.append(el("p", null, res.gift ? L("헤어질 때 왕 씨 어르신이 명함 첫 장을 내민다. \"첫 장은 너 줘야지. 무사고, 잊지 마.\"", "As you part, Wang holds out the very first card. \"First one goes to you. Accident-free, don't forget.\"") : L("왕 씨 어르신이 손을 들어 인사하고 다시 창밖을 본다. 102번이 천천히 선다.", "Wang raises a hand in farewell and looks back out the window. The 102 stops, gently.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.jobCard = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
