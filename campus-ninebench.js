/* campus-ninebench.js: 👔 아홉 시의 벤치. 탄방동 공원, 쉰셋 정만(지어낸 인물)은 석 달째 아침 아홉 시에 양복을 입고 같은 벤치에 앉는다. 이십구 년 다닌 공장에서 희망퇴직을 했다. 집에는 아직 말하지 않았다. 고3 하연의 수능이 넉 달 남았다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 둔산, 탄방(dunsan-tanbang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 벤치, 2장 고용 센터, 3장 이십구 년 목록, 4장 저녁 식탁, 5장 진짜 출근. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 benchnote(벤치 쪽지, 버프).
   이벤트 nineBench {step, good, done, warm}
   API: KRPG.nineBench = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.ninebench.v1"  끄기 ?ninebench=0, 시험 ?ninebenchany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]ninebench=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.ninebench.v1", ANY = /[?&]ninebenchany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["오전 아홉 시, 탄방동 공원. 양복 차림의 정만이 벤치에 앉아 신문을 편다. 사흘째 같은 신문이다. 비둘기가 구두 옆을 걷는다. 정만이 주인공을 보고 웃는다. 어색하게. \"출근 시간이라서요. 집에서 이 시간에 나와야 하거든요.\"", "Nine in the morning, a park in Tanbang-dong. Jeongman, in a suit, sits on a bench and opens a newspaper. The same paper as three days ago. A pigeon walks past their shoes. Jeongman smiles at the player. Awkwardly. \"It's commute time. I have to leave home at this hour.\""],
      [[["숨기는 건 나중 일로 두고, 오늘 오전에 할 일 하나만 같이 정해 보자고 한다. 벤치 말고 갈 곳", "Suggest setting the hiding aside for now and picking just one thing to do this morning. Somewhere to go besides the bench"], 1, ["정만이 신문을 접는다. \"할 일이라. 석 달 동안 그 생각을 안 했네요. 고용 센터가 둔산에 있다던데.\" 정만이 일어난다. 양복 바지에 붙은 비둘기 깃털을 턴다.", "Jeongman folds the paper. \"Something to do. Three months and I never thought about that. I heard there's a job center in Dunsan.\" Jeongman stands, brushing a pigeon feather off the suit pants."]],
       [["아무것도 권하지 말고, 이십구 년 회사 이야기를 들어 보자고 한다", "Suggest recommending nothing, just listening to twenty-nine years of company stories"], 1, ["정만이 말한다. 첫 출근 날 설비 소리, 밤샘 수리, 신입 때 잃어버린 렌치. 한 시간이 지난다. 정만이 시계를 본다. \"이 얘기 처음 해 봐요. 회사 사람들한텐 끝났다고 말 못 했고, 집에는 아예 못 했고.\"", "Jeongman talks. The sound of the machines on day one, all-night repairs, the wrench they lost as a new hire. An hour passes. Jeongman checks their watch. \"First time I've told any of this. Couldn't tell the folks at work it was over, and couldn't tell home at all.\""]],
       [["하연이 수능 끝날 때까지는 들키지 않게 더 잘 숨기자고 한다. 도서관 같은 데로", "Say hide it better until Hayeon's exam is over. Somewhere like the library"], 0, ["정만이 고개를 끄덕인다. 다음 날부터 도서관 열람실에서 신문을 본다. 점심은 편의점 김밥. 통장 잔고는 매달 같은 날 줄어든다. 정만이 혼잣말을 한다. \"넉 달 더. 넉 달만.\"", "Jeongman nods. From the next day on, they read the paper in the library reading room. Lunch is convenience store gimbap. The bank balance drops on the same day every month. Jeongman mutters, \"Four more months. Just four.\""]]]],
    [["둔산 고용 센터. 번호표 마흔일곱. 정만이 양복 깃을 만진다. 대기석엔 정만 또래가 여럿이다. 정만이 속삭인다. \"실업 급여를 받으면 진짜로 실업자가 되는 것 같아서요. 석 달 동안 신청을 안 했어요.\"", "The job center in Dunsan. Ticket number forty-seven. Jeongman touches the suit collar. Several people Jeongman's age are in the waiting area. Jeongman whispers, \"Taking unemployment feels like it'd make me officially unemployed. I haven't applied in three months.\""],
      [[["급여는 이십구 년 동안 낸 보험에서 나오는 거라고, 오늘 신청 상담부터 받자고 한다", "Say the benefits come from insurance Jeongman paid into for twenty-nine years, so start with an application consultation today"], 1, ["상담 직원이 서류를 본다. \"희망퇴직이시면 대부분 받으실 수 있어요. 다만 신청이 늦으면 받는 기간이 줄 수 있으니 오늘 하시길 잘하셨어요.\" 정만이 서명한다. 손이 떨리지 않는다. \"내가 낸 거였네요.\"", "The counselor reviews the papers. \"With voluntary retirement, most people qualify. Applying late can shorten the period, so it's good you came today.\" Jeongman signs. Their hand is steady. \"It was mine all along.\""]],
       [["같은 층에 있는 중장년 재취업 상담 창구도 같이 들러 보자고 한다", "Suggest also stopping by the mid-career reemployment counseling desk on the same floor"], 1, ["재취업 상담사가 묻는다. \"이십구 년 동안 무슨 일을 하셨어요?\" \"설비 관리요.\" \"어떤 설비요?\" 정만이 답하다 멈춘다. 대답이 길어진다. 상담사가 받아 적는다. \"이건 이력서 한 장으론 모자라겠네요.\"", "The reemployment counselor asks, \"What did you do for twenty-nine years?\" \"Equipment maintenance.\" \"What kind of equipment?\" Jeongman starts answering and pauses. The answer keeps getting longer. The counselor takes notes. \"One page of résumé won't be enough for this.\""]],
       [["급여나 상담보다 예전 회사 사람한테 일자리 부탁하는 게 빠르다고 한다", "Say asking someone from the old company for a job is faster than benefits or counseling"], 0, ["정만이 고용 센터를 나와 예전 팀장에게 전화한다. \"한번 알아볼게.\" 그 뒤로 연락이 없다. 번호표 마흔일곱은 주머니 안에서 구겨진다.", "Jeongman leaves the job center and calls their old team lead. \"I'll look into it.\" Nothing after that. Ticket forty-seven crumples in Jeongman's pocket."]]]],
    [["탄방동 카페. 정만이 공책에 쓴다. '설비 관리.' 그리고 멈춘다. \"이십구 년인데 두 낱말이에요. 다른 데선 쓸모가 없을 것 같아요. 공장 기계밖에 모르니까.\"", "A cafe in Tanbang-dong. Jeongman writes in a notebook: 'Equipment maintenance.' Then stops. \"Twenty-nine years, two words. I don't think it's worth anything anywhere else. Factory machines are all I know.\""],
      [[["'설비 관리'를 쪼개 보자고 한다. 고친 기계, 맡은 사람 수, 막은 사고, 딴 자격증까지 하나씩", "Suggest breaking 'equipment maintenance' down: machines fixed, people supervised, accidents prevented, certifications earned, one by one"], 1, ["공책이 세 장이 된다. '공조 설비 정비 십오 년. 신입 교육 마흔 명. 전기 기능사. 화재 감지기 점검. 정전 때 새벽 복구 열한 번.' 정만이 공책을 본다. \"이거 다 내가 한 거네요.\"", "The notebook fills three pages. 'HVAC maintenance, fifteen years. Trained forty new hires. Electrician certificate. Fire detector inspections. Eleven dawn recoveries after blackouts.' Jeongman looks at it. \"I did all of this.\""]],
       ["friend", 1, ["친구가 휴대폰을 보여 준다. \"우리 학교 연구동 시설 관리 공고야. 공조, 전기 다 보는 자리래.\" 정만이 공고를 읽는다. 자격 요건 줄마다 고개를 끄덕인다. \"이거, 이거, 이거. 다 해 봤어요.\" 친구가 웃는다. \"연구실 냉각기 고장 나면 다들 울어요.\"", "Your friend shows a phone. \"It's a facilities job posting for a research building at our school. Covers HVAC and electrical.\" Jeongman reads it, nodding at every requirement. \"This, this, this. Done them all.\" Your friend laughs. \"When a lab chiller breaks, everyone cries.\""]],
       [["예전 직급이 있으니 팀장급 자리만 찾아보자고 한다. 아래로 가면 안 된다고", "Say with that old title, look only for team-lead-level positions. No going down"], 0, ["팀장급 공고는 셋. 셋 다 '마흔다섯 이하'라고 적혀 있진 않지만 연락이 없다. 정만이 공책을 덮는다. \"역시 쓸모없는 거죠.\" 두 낱말만 적힌 첫 장이 그대로다.", "Three team-lead postings. None says 'under forty-five', but none calls back. Jeongman closes the notebook. \"See, worthless.\" The first page still has only two words."]]]],
    [["저녁 식탁. 정만의 배우자가 국을 뜬다. 하연은 문제집을 옆에 펴 놓고 밥을 먹는다. 정만이 숟가락을 든 채 멈춰 있다. 주머니엔 고용 센터 접수증. 정만이 주인공에게 문자를 보낸다. '오늘 말할까요. 하연이 수능 넉 달 남았는데.'", "Dinner. Jeongman's partner ladles soup. Hayeon eats with a workbook open beside the plate. Jeongman sits frozen, spoon raised. In their pocket, the job center receipt. Jeongman texts the player: 'Should I say it today? Hayeon's exam is four months away.'"],
      [[["오늘 배우자에게 먼저 말하고, 하연에게는 둘이 같이 어떻게 말할지 정하자고 한다", "Suggest telling the partner first tonight, then deciding together how to tell Hayeon"], 1, ["하연이 방에 들어간 뒤, 정만이 접수증을 식탁에 놓는다. 배우자가 한참 본다. \"석 달?\" \"석 달.\" 배우자가 정만 손을 잡는다. \"아침마다 양복 다려 준 내가 바보 같네. 근데 혼자 공원에 있었던 당신이 더 속상해.\"", "After Hayeon goes to their room, Jeongman lays the receipt on the table. The partner looks at it a long time. \"Three months?\" \"Three months.\" The partner takes Jeongman's hand. \"I feel silly for ironing your suit every morning. But it hurts more that you sat in a park alone.\""]],
       [["하연에게도 숫자와 계획까지 솔직하게, 수능에 지장 없게 집안 사정은 괜찮다는 것까지 같이 말하자고 한다", "Suggest telling Hayeon too, honestly, numbers and plan included, and making clear the household is okay and the exam isn't at risk"], 1, ["하연이 문제집을 덮는다. \"아빠, 나 그거 알았어. 지난달에 공원에서 봤어.\" 정만이 굳는다. 하연이 말한다. \"말해 줄 때까지 기다렸어. 수능은 내가 알아서 해. 아빠는 아빠 거 해.\"", "Hayeon closes the workbook. \"Dad, I knew. I saw you in the park last month.\" Jeongman freezes. Hayeon says, \"I was waiting for you to tell me. I've got the exam handled. You handle your thing.\""]],
       [["하연이 수능 끝날 때까지는 무조건 숨기자고 한다. 지금 흔들리면 안 된다고", "Say hide it no matter what until Hayeon's exam. Nothing can rock the boat now"], 0, ["정만이 숟가락을 다시 든다. 다음 날 아침에도 양복을 입는다. 배우자가 넥타이를 매 준다. 공원 벤치. 그날 오후, 하연이 학원 가는 길에 그 벤치 앞을 지나간다. 둘이 눈이 마주친다.", "Jeongman picks up the spoon again. Puts on the suit again the next morning. The partner ties the tie. The park bench. That afternoon, Hayeon walks past the bench on the way to the academy. Their eyes meet."]]]],
    [["두 달 뒤, 월요일 아침 여덟 시 반. 정만이 작업복을 입고 탄방동 정류장에 서 있다. 연구동 시설 관리, 첫 출근이다. 버스가 공원 옆을 지난다. 그 벤치에 양복 입은 누군가가 신문을 펴고 앉아 있다.", "Two months later, Monday, eight thirty. Jeongman stands at the Tanbang-dong stop in work clothes. Facilities management at a research building, first day. The bus passes the park. On that bench, someone in a suit sits with a newspaper open."],
      [[["한 정거장 일찍 내려, 그 사람에게 고용 센터 위치와 '저도 석 달 앉아 있었어요'라고 적은 쪽지를 건네자고 한다", "Suggest getting off one stop early and handing that person a note with the job center's location and 'I sat here for three months too'"], 1, ["정만이 쪽지를 내민다. 양복 입은 사람이 놀란다. 정만이 말한다. \"출근 시간이라서요. 저도 그랬어요.\" 그 사람이 쪽지를 접어 안주머니에 넣는다. 정만은 다음 버스를 탄다. 지각은 안 한다.", "Jeongman holds out the note. The person in the suit is startled. Jeongman says, \"It's commute time. I was the same.\" The person folds the note into an inside pocket. Jeongman catches the next bus. Still not late."]],
       [["첫 출근 전에 셋이 아침밥을 같이 먹자고 한다. 양복 대신 작업복 입은 모습으로", "Suggest the three of them eating breakfast together before the first day, Jeongman in work clothes instead of a suit"], 1, ["식탁에 작업복 차림의 정만. 하연이 사진을 찍는다. \"아빠 이거 더 어울려.\" 배우자가 도시락을 건넨다. 정만이 웃는다. \"이십구 년 만에 첫 출근 사진이네.\"", "Jeongman at the table in work clothes. Hayeon snaps a photo. \"Dad, this suits you better.\" The partner hands over a lunchbox. Jeongman laughs. \"First first-day photo in twenty-nine years.\""]],
       [["예전 회사 단톡방에 '좋은 데 스카우트됐다'고 크게 알리자고 한다", "Suggest announcing loudly in the old company group chat that Jeongman 'got scouted by a great place'"], 0, ["정만이 글을 올린다. 축하 이모티콘 몇 개. 누가 묻는다. \"어디 무슨 자리?\" 정만이 답을 쓰다 지운다. 첫 출근 버스 안에서 내내 휴대폰만 본다. 공원 벤치는 보지 못하고 지나간다.", "Jeongman posts it. A few congratulation emojis. Someone asks, \"Where? What position?\" Jeongman types a reply, then deletes it. The whole first bus ride is spent staring at the phone. They pass the park bench without seeing it."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.benchnote) K.bag.ITEMS.benchnote = { ic: "👔", n: ["벤치 쪽지", "The bench note"], price: 0, buff: 10, d: ["'저도 석 달 앉아 있었어요'라고 적힌 쪽지의 사본. 정만이 하나 더 써 두었다. 들고 있으면 10분 동안 XP +10%.", "A copy of the note that says \"I sat here for three months too.\" Jeongman wrote a spare. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("nin:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("ninebench:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("👔 오전 아홉 시, 탄방동 공원 벤치. 양복 차림의 정만이 사흘째 같은 신문을 펴고 있다.", "👔 Nine a.m., a bench in a Tanbang-dong park. Jeongman, in a suit, has had the same newspaper open for three days."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "ninebench"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("benchnote", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("아홉 시의 벤치", "The Nine O'Clock Bench"));
      if (good) K.life?.add?.("social", 8);
      K.emit("nineBench", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "👔", color: "#cbd5e1", t: L("아홉 시의 벤치", "The Nine O'Clock Bench"), m: L(`${S.step + 1}/${N}장, 탄방동 공원 벤치`, `Chapter ${S.step + 1}/${N}, A bench in a Tanbang-dong park`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "ninebench"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("👔 아홉 시의 벤치", "👔 The Nine O'Clock Bench"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("탄방동 공원 그 벤치 등받이에 작은 쪽지 하나가 테이프로 붙어 있다. 고용 센터 가는 버스 번호와 '출근 시간이라서요'.", "A small note is taped to the back of that Tanbang-dong park bench: the bus number to the job center, and \"It's commute time.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 둔산, 탄방에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Dunsan or Tanbang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orni:" + S.step + a) - mix("orni:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "ninebench-done";
            p.append(el("p", null, res.gift ? L("정만이 접힌 쪽지를 건넨다. \"하나 더 써 뒀어요. 누가 또 앉아 있으면 당신이 줘요.\"", "Jeongman hands over a folded note. \"I wrote a spare. If someone else is sitting there, you give it to them.\"") : L("정만이 작업복 소매를 걷으며 웃는다. \"벤치에서 이십구 년 얘기 들어 준 사람, 당신뿐이에요.\"", "Jeongman rolls up a work shirt sleeve and smiles. \"You're the only one who listened to twenty-nine years on that bench.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.nineBench = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
