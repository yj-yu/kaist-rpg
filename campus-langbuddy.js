/* campus-langbuddy.js: 🛂 유학생 생활 도우미. 생명과학과 대학원 신입 유학생 아마라(지어낸 인물, 케냐에서 옴)와 대전 시내 볼일을 여섯 번 같이 본다.
   - 장마다 시내 동네 하나(정류장 300m), 월~토 10~17시, 앞 장 닷새 뒤부터. 휴대폰 개통(유성), 은행(둔산), 병원과 약국(월평), 출입국 사무소(중구), 시장(대전역), 이사와 분리수거(노은).
   - 장마다 알쏭달쏭한 안내문 셋을 쉬운 말로 풀어 준다(보기 셋 가운데 하나). 맞히면 믿음 +1. 친구(우정 1단계)와 가면 장마다 한 번 틀린 보기 하나를 지워 준다(why langbuddy, 우정 +2).
   - 여섯 장을 마치면 아마라가 집에서 우갈리와 수쿠마 위키를 차려 준다. 그 뒤로는 가끔 안부 한 줄.
   이벤트 langBuddy {ch, right, friend, done}
   API: KRPG.langBuddy = {open(), start(friend), answer(k), hint(), cur(), CH, order, state}  저장 "kaist.langbuddy.v1"  끄기 ?langbuddy=0, 시험 ?langbuddyany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]langbuddy=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.langbuddy.v1", ANY = /[?&]langbuddyany=1\b/.test(location.search), GAP = 5;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 장: 동네, 장소, 들어가는 말, 안내문 셋 [안내문, [정답, 오답, 오답]], 아마라 이야기
  const CH = [
    { hood: "yuseong-center", at: ["유성 휴대폰 가게", "a phone shop in Yuseong"], intro: ["아마라: \"한국 번호가 있어야 은행도, 학교 앱도 된대요. 오늘 개통해요!\"", "Amara: \"I need a Korean number for the bank and the school apps. Let's get one today!\""], signs: [
      [["약정 24개월, 중도 해지 시 위약금", "24-month contract, early termination fee"], [["2년 안에 해지하면 돈을 더 내요", "Cancel within two years and you pay extra"], ["24개월 동안 요금이 공짜예요", "It's free for 24 months"], ["24개월 뒤에 휴대폰을 돌려줘요", "You return the phone after 24 months"]]],
      [["본인 명의 신분증 지참", "Bring ID in your own name"], [["네 이름이 적힌 신분증(외국인 등록증)을 가져와요", "Bring ID with your own name on it (residence card)"], ["아무 사람 신분증이나 돼요", "Anyone's ID works"], ["명함을 내면 돼요", "A business card is enough"]]],
      [["유심 교체 시 번호 유지", "Number kept on USIM change"], [["칩만 바꾸고 전화번호는 그대로예요", "Only the chip changes, the number stays"], ["번호가 새로 바뀌어요", "You get a new number"], ["휴대폰을 새로 사야 해요", "You must buy a new phone"]]]],
      talk: ["아마라: \"나이로비에선 휴대폰으로 돈 보내는 게 아주 흔해요. 여기도 그런가요?\"", "Amara: \"In Nairobi, sending money by phone is really common. Is it like that here?\""] },
    { hood: "dunsan-tanbang", at: ["둔산 은행", "a bank in Dunsan"], intro: ["아마라: \"장학금 받을 계좌를 만들어야 해요. 은행은 조금 떨려요.\"", "Amara: \"I need an account for my scholarship. Banks make me a little nervous.\""], signs: [
      [["번호표를 뽑고 기다려 주세요", "Take a number and wait"], [["기계에서 번호 종이를 뽑고, 화면에 그 번호가 뜨면 창구로 가요", "Take a ticket from the machine and go when your number shows"], ["줄 맨 앞으로 가서 이름을 말해요", "Go to the front and say your name"], ["직원에게 전화번호를 알려 줘요", "Give the staff your phone number"]]],
      [["체크카드: 잔액 내에서 결제", "Debit card: pay within balance"], [["통장에 있는 돈만큼만 쓸 수 있어요", "You can only spend what's in the account"], ["나중에 한꺼번에 갚아요", "You pay it all back later"], ["현금만 뽑을 수 있어요", "It only withdraws cash"]]],
      [["외국인 고객 비대면 개설 불가", "Foreign customers: no remote opening"], [["앱으로는 안 되고 은행에 직접 와야 해요", "Not through the app, you must come in person"], ["앱으로만 만들 수 있어요", "Only through the app"], ["외국인은 계좌를 못 만들어요", "Foreigners can't open accounts"]]]],
      talk: ["아마라: \"고마워요. 첫 장학금 들어오면 커피 살게요. 케냐 커피 마셔 봤어요?\"", "Amara: \"Thank you. When my first stipend comes in, coffee's on me. Ever tried Kenyan coffee?\""] },
    { hood: "wolpyeong-galma", at: ["월평 동네 병원과 약국", "a clinic and pharmacy in Wolpyeong"], intro: ["아마라: \"실험실 들어가기 전에 건강 검진을 받으래요. 목도 좀 아프고요.\"", "Amara: \"I need a health check before lab work. My throat hurts a bit too.\""], signs: [
      [["검사 전 8시간 공복", "8 hours fasting before the test"], [["검사 전 여덟 시간은 아무것도 먹지 마세요", "Don't eat anything for eight hours before"], ["여덟 시간 동안 자야 해요", "You must sleep for eight hours"], ["검사 뒤 여덟 시간 굶어요", "Fast for eight hours after the test"]]],
      [["식후 30분 복용", "Take 30 min after meals"], [["밥 먹고 30분 뒤에 먹어요", "Take it 30 minutes after eating"], ["밥 먹기 30분 전에 먹어요", "Take it 30 minutes before eating"], ["30분마다 먹어요", "Take it every 30 minutes"]]],
      [["1일 3회, 3일분", "3 times a day, 3 days' supply"], [["하루 세 번씩, 사흘 동안 먹어요", "Three times a day, for three days"], ["사흘에 한 번 먹어요", "Once every three days"], ["한 번에 세 알 먹어요", "Three pills at once"]]]],
      talk: ["아마라: \"엄마가 끓여 주던 생강 차이가 생각나요. 아플 땐 꼭 그거였거든요.\"", "Amara: \"I miss the ginger chai my mom made. That was always the cure.\""] },
    { hood: "junggu-south", at: ["중구 출입국 사무소", "the immigration office in Jung-gu"], intro: ["아마라: \"비자 기간을 늘려야 해요. 서류가 너무 많아서 머리가 아파요.\"", "Amara: \"I have to extend my visa. So many forms, my head hurts.\""], signs: [
      [["체류 기간 만료 4개월 전부터 연장 신청 가능", "Extension possible from 4 months before expiry"], [["끝나기 넉 달 전부터 연장 신청을 할 수 있어요", "You can apply from four months before it ends"], ["넉 달 뒤에 저절로 연장돼요", "It extends itself in four months"], ["끝난 뒤 넉 달 안에 하면 돼요", "Apply within four months after it ends"]]],
      [["방문 예약 필수", "Visit by reservation only"], [["인터넷으로 날짜를 먼저 잡고 와야 해요", "Book a date online before coming"], ["아무 때나 오면 돼요", "Come any time"], ["전화로만 신청해요", "Apply by phone only"]]],
      [["수수료는 수입인지로 납부", "Fees paid by revenue stamp"], [["수수료 증지를 사서 서류에 붙여요", "Buy a fee stamp and stick it on the form"], ["카드로 직원에게 바로 내요", "Pay staff directly by card"], ["수수료가 없어요", "There's no fee"]]]],
      talk: ["아마라: \"휴, 끝났다. 혼자 왔으면 울었을 거예요. 진짜로요.\"", "Amara: \"Phew, done. I'd have cried if I came alone. Really.\""] },
    { hood: "station-market", at: ["대전역 중앙시장", "the central market by Daejeon Station"], intro: ["아마라: \"오늘은 재밌는 거! 시장 구경하고 저녁거리 살래요.\"", "Amara: \"Something fun today! Let's look around the market and buy dinner.\""], signs: [
      [["돼지고기 앞다리 한 근", "Pork shoulder, one geun"], [["한 근은 600그램쯤이에요", "One geun is about 600 grams"], ["한 근은 1킬로그램이에요", "One geun is a kilogram"], ["한 근은 한 덩어리예요", "One geun is one chunk"]]],
      [["현금 결제 시 할인", "Discount for cash"], [["현금으로 내면 조금 깎아 줘요", "Pay cash and they knock a bit off"], ["카드는 안 받아요", "No cards accepted"], ["현금은 안 받아요", "No cash accepted"]]],
      [["할머니: \"덤이야, 가져가.\"", "The vendor: \"It's deom, take it.\""], [["값은 안 받고 조금 더 주시는 거예요", "A little extra, free of charge"], ["돈을 더 내야 해요", "You owe more money"], ["다음에 갚으라는 뜻이에요", "Pay it back next time"]]]],
      talk: ["아마라: \"나이로비 시장도 이렇게 시끄럽고 다정해요. 갑자기 집 생각 나네요.\"", "Amara: \"Markets in Nairobi are loud and kind like this. Suddenly I miss home.\""] },
    { hood: "noeun", at: ["노은 원룸", "a studio flat in Noeun"], intro: ["아마라: \"기숙사에서 나와 노은에 방을 구했어요! 근데 쓰레기 버리는 법이 너무 어려워요.\"", "Amara: \"I moved out of the dorm into a place in Noeun! But taking out the trash is so confusing.\""], signs: [
      [["음식물 쓰레기는 전용 봉투에", "Food waste in designated bags"], [["음식 찌꺼기는 전용 봉투에 따로 버려요", "Food scraps go separately in the special bag"], ["일반 봉투에 같이 버려요", "Mix it with regular trash"], ["변기에 버려요", "Flush it"]]],
      [["재활용품 배출: 목요일 저녁", "Recycling out: Thursday evening"], [["재활용품은 목요일 저녁에 내놓아요", "Put recycling out on Thursday evening"], ["목요일엔 버리면 안 돼요", "Never on Thursdays"], ["아무 때나 내놓아요", "Any time is fine"]]],
      [["종량제 봉투 미사용 시 과태료", "Fine for not using volume-rate bags"], [["정해진 봉투를 안 쓰면 벌금을 내요", "Not using the official bag means a fine"], ["봉투를 쓰면 돈을 돌려줘요", "You get money back for using bags"], ["봉투는 공짜예요", "The bags are free"]]]],
      talk: ["아마라가 집들이 겸 저녁을 차렸다. 우갈리(옥수숫가루 반죽)와 수쿠마 위키(케일 볶음). \"손으로 우갈리를 조금 떼서, 이렇게 반찬을 집어요. 다음엔 김치찌개 가르쳐 줘요!\"", "Amara made dinner as a housewarming. Ugali, a cornmeal dough, with sukuma wiki, sauteed greens. \"Pinch off some ugali with your hand and scoop the greens like this. Next time, teach me kimchi stew!\""] }
  ];
  const AFTER = [
    ["아마라: \"오늘 실험실 선배들이랑 학식 먹었어요. 메뉴판 이제 다 읽어요!\"", "Amara: \"Had lunch with my lab seniors today. I can read the whole menu now!\""],
    ["아마라: \"버스 앱으로 혼자 계족산 다녀왔어요. 사진 보내 줄게요.\"", "Amara: \"Took the bus to Gyejoksan on my own using the app. I'll send photos.\""],
    ["아마라: \"새로 온 유학생한테 번호표 뽑는 법 알려 줬어요. 이제 내가 도우미예요.\"", "Amara: \"I showed a new international student how to take a number at the bank. Now I'm the helper.\""]
  ];
  // 보기 순서: 장과 안내문마다 고정 섞기. 화면 순서 -> 원래 번호
  const order = (ch, i) => { const o = [0, 1, 2], v = mix("lb" + ch + ":" + i); if (v % 2) [o[0], o[1]] = [o[1], o[0]]; const j = (v >>> 3) % 3; [o[2], o[j]] = [o[j], o[2]]; return o; };
  let S = { ch: 0, next: 0, trust: 0, cur: null, last: null, after: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 12, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = id => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const hoodName = id => K.transit?.nameOf?.(id) || id;
    const ready = () => S.ch < CH.length && (ANY || (d() >= Math.max(3, S.next) && cal().weekday !== 0 && h() >= 10 && h() < 17));
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function start(friend) {
      if (S.cur || !ready() || !near(CH[S.ch].hood)) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { ch: S.ch, i: 0, right: 0, friend, hint: !!friend, gone: null }; save(); return S.cur;
    }
    const cur = () => S.cur;
    function hint() {
      const c = S.cur; if (!c || !c.hint) return null;
      c.gone = 1 + (mix("lbh" + c.ch + c.i) % 2); c.hint = false; save(); return c.gone;
    }
    function answer(k) {
      const c = S.cur; if (!c || !(k >= 0 && k < 3) || k === c.gone) return null;
      const ok = k === 0; if (ok) { c.right++; S.trust++; }
      c.i++; c.gone = null; K.clock?.advance?.(20);
      const res = { ok, right: CH[c.ch].signs[c.i - 1][1][0] };
      if (c.i >= 3) { res.end = finish(); return res; }
      save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.ch = c.ch + 1; S.next = d() + GAP;
      const done = S.ch >= CH.length;
      S.last = { day: d(), ch: c.ch, right: c.right, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, 2, "langbuddy");
      K.rpg?.addXP?.(30 + c.right * 10 + (done ? 60 : 0), L("유학생 생활 도우미", "International student buddy"));
      K.emit("langBuddy", { ch: c.ch + 1, right: c.right, friend: c.friend, done });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "langbuddy"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🛂 유학생 생활 도우미", "🛂 International student buddy")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const ch = CH[c.ch], sg = ch.signs[c.i];
        parts.push(el("p", "sub", L(`${c.ch + 1}장, ${T(ch.at)}. 안내문 ${c.i + 1}/3`, `Chapter ${c.ch + 1}, ${T(ch.at)}. Notice ${c.i + 1}/3`)));
        if (c.i === 0) parts.push(el("p", "letter", T(ch.intro)));
        const box = el("div"); box.style.cssText = "background:#fef9c3;color:#1c1917;border-radius:6px;padding:8px 10px;margin:6px 0;font-weight:600"; box.textContent = "📄 " + T(sg[0]); parts.push(box);
        parts.push(el("p", "sub", L("아마라: \"이건 무슨 뜻이에요?\" 쉬운 말로 풀어 주자.", "Amara: \"What does this mean?\" Explain it simply.")));
        const r = el("div"); r.style.cssText = "display:flex;flex-direction:column;gap:4px";
        order(c.ch, c.i).forEach(k => { if (k === c.gone) return; const b = btn(T(sg[1][k]), () => {
          const z = answer(k); if (!z) return;
          note = z.ok ? L("아마라: \"아, 이제 알겠어요!\" 수첩에 적는다.", "Amara: \"Oh, now I get it!\" Amara writes it in a notebook.") : L(`아마라가 직원에게 다시 물어봤다. 알고 보니 "${T(z.right)}"였다. "괜찮아요, 같이 배우는 거죠."`, `Amara double-checked with the staff. It actually meant: "${T(z.right)}". "It's fine, we're learning together."`);
          if (z.end) note += " " + T(CH[z.end.ch].talk);
          open();
        }); b.dataset.opt = k; b.style.textAlign = "left"; r.append(b); });
        parts.push(r);
        if (c.hint && c.friend) { const b = btn(L(`🤝 같이 온 친구에게 묻기: ${nm(c.friend)}`, `🤝 Ask ${nm(c.friend)}`), () => { if (hint()) note = L(`${nm(c.friend)}: "이건 아니야, 확실해."`, `${nm(c.friend)}: "Not this one, I'm sure."`); open(); }); b.dataset.hint = "1"; parts.push(b); }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`같이 본 볼일 ${S.ch}/${CH.length}, 믿음 ${S.trust}`, `Errands done ${S.ch}/${CH.length}, trust ${S.trust}`)));
      if (S.ch >= CH.length) { parts.push(el("p", "letter", T(AFTER[(d() + S.after) % AFTER.length]))); return frame(parts); }
      const ch = CH[S.ch];
      if (S.ch === 0) parts.push(el("p", null, L("국제협력팀 게시판: \"새로 온 유학생의 생활 도우미를 찾습니다.\" 짝이 된 아마라는 생명과학과 대학원 신입생이다.", "International office notice: \"Looking for buddies for new international students.\" Your match, Amara, is a new biology grad student.")));
      if (!ready()) { parts.push(el("p", null, S.ch && d() < S.next ? L(`아마라: "다음 볼일은 ${S.next - d()}일 뒤에 같이 가요!"`, `Amara: "Our next errand is in ${S.next - d()} days!"`) : L("월~토 10~17시에 같이 볼일을 봐요.", "Errands happen Mon-Sat, 10:00-17:00."))); return frame(parts); }
      if (!near(ch.hood)) { parts.push(el("p", null, L(`다음 볼일: ${T(ch.at)}. ${hoodName(ch.hood)} 쪽으로 버스나 지하철을 타고 가요.`, `Next errand: ${T(ch.at)}. Take a bus or the subway to ${hoodName(ch.hood)}.`))); return frame(parts); }
      parts.push(el("p", null, T(ch.intro)));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🛂 같이 들어가기", "🛂 Go in together"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🛂", color: "#7dd3fc", t: L("아마라와 볼일 보는 중", "Running errands with Amara"), m: L(`안내문 ${S.cur.i + 1}/3`, `Notice ${S.cur.i + 1}/3`), go: open, urgent: true };
      if (ANY || S.ch >= CH.length || !ready()) return null;
      return { ic: "🛂", color: "#7dd3fc", t: L("유학생 생활 도우미", "International student buddy"), m: T(CH[S.ch].at), go: open, later: true };
    });
    K.langBuddy = { open, start, answer, hint, cur, CH, order, get state() { return S; } };
  });
})();
