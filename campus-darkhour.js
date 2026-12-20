/* campus-darkhour.js: 🌌 별 보는 한 시간. 신성동 아파트 놀이터에서 별자리 숙제를 하다 별이 세 개밖에 안 보여 울상인 열 살 은솔이(지어낸 인물)와, 단지와 상가가 한 달에 한 시간 불을 줄여 별을 보는 밤을 만드는 시내 이야기 다섯 장.
   - 버스로 도룡, 신성(doryong-sinseong)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 별 세 개, 2장 빛 지도, 3장 간판과 가로등, 4장 구름 낀 밤, 5장 은하수. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 star_chart(은솔이가 그린 별자리 판, 버프).
   이벤트 darkHour {step, good, done, warm}
   API: KRPG.darkHour = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.darkhour.v1"  끄기 ?darkhour=0, 시험 ?darkhourany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]darkhour=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.darkhour.v1", ANY = /[?&]darkhourany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["밤 아홉 시, 신성동 아파트 놀이터. 열 살 은솔이가 장난감 망원경을 들고 하늘을 노려본다. \"별자리 관찰이 숙제인데 별이 세 개밖에 안 보여요. 책에는 백 개도 넘게 있는데.\" 단지 가로등과 상가 간판이 하늘을 허옇게 밝히고 있다.", "Nine p.m., an apartment playground in Sinseong-dong. Ten-year-old Eunsol glares at the sky through a toy telescope. \"My homework is to observe a constellation, but I can only see three stars. The book shows over a hundred.\" Streetlights and shop signs wash the sky pale."],
      [[["휴대폰 하늘 밝기 앱으로 여기와 단지 뒤 어두운 곳을 같이 재 본다", "Measure sky brightness here and behind the complex with a phone app, together"], 1, ["놀이터는 '도시 하늘', 단지 뒤 텃밭은 한 칸 더 어둡다. 텃밭에 서자 별이 일곱 개로 는다. 은솔이가 펄쩍 뛴다. \"불이 문제였어요!\"", "The playground reads 'city sky'; the garden behind the complex is a notch darker. Standing there, the count jumps to seven. Eunsol leaps. \"It's the lights!\""]],
       [["보이는 별 세 개로 은솔이만의 별자리를 같이 만든다", "Make up Eunsol's own constellation from the three visible stars"], 1, ["\"세모니까… 김밥자리!\" 은솔이가 공책에 별 세 개를 잇고 김밥을 그린다. 깔깔 웃다가 다시 하늘을 본다. \"근데 진짜 별자리도 보고 싶어요.\"", "\"It's a triangle, so... the Gimbap constellation!\" Eunsol connects three dots in a notebook and draws gimbap. After a good laugh, they look up again. \"But I want to see a real one too.\""]],
       [["인터넷에서 별자리 사진을 찾아 베끼라고 한다", "Suggest copying a constellation photo off the internet"], 0, ["은솔이가 입을 삐죽인다. \"선생님이 직접 본 거 그리랬어요.\" 망원경이 땅을 향한다.", "Eunsol pouts. \"The teacher said draw what we actually see.\" The telescope droops toward the ground."]]]],
    [["은솔이가 결심한다. \"딱 한 시간만 동네 불을 줄이면 안 돼요?\" 놀이터 옆 벤치의 경비원님이 웃는다. \"그건 관리소장님한테 말해야지.\"", "Eunsol makes up their mind. \"Can't the neighborhood just dim the lights for one hour?\" The security guard on the bench by the playground laughs. \"You'd have to ask the building manager.\""],
      [[["단지와 상가를 돌며 가로등과 간판 밝기를 재서 '빛 지도'를 만든다", "Walk the complex and shops measuring every streetlight and sign to make a 'light map'"], 1, ["지도에 빨간 점이 마흔둘. 그중 하늘로 빛이 새는 건 상가 옥상 간판 여섯 개와 갓 없는 가로등 열하나다. 은솔이가 동그라미를 친다. \"이것만 줄이면 돼요.\"", "Forty-two red dots on the map. Of those, the ones spilling light upward are six rooftop signs and eleven shadeless streetlights. Eunsol circles them. \"We only need to fix these.\""]],
       ["friend", 1, ["친구가 학교 천문 동아리를 데려온다. 진짜 망원경 세 대. \"그날 밤 우리가 놀이터에서 관측회 열게요. 연구단지 사는 사람들 별 좋아하잖아요.\"", "Your friend brings the campus astronomy club, with three real telescopes. \"We'll run a viewing night at the playground. People in the research district love stars.\""]],
       [["관리사무소에 가로등을 전부 끄라고 민원을 넣는다", "File a complaint demanding all the streetlights be turned off"], 0, ["답이 온다. \"가로등은 안전 시설이라 끌 수 없습니다.\" 은솔이가 답장을 읽고 시무룩해진다.", "The reply: \"Streetlights are safety equipment and cannot be turned off.\" Eunsol reads it and slumps."]]]],
    [["주민 회의. 상가 번영회장이 팔짱을 낀다. \"간판 끄면 장사 끝이야.\" 한 주민도 걱정한다. \"어두우면 애들 다녀도 위험하잖아요.\"", "A residents' meeting. The shopping arcade head folds their arms. \"Turn off the signs and business is dead.\" A resident worries too. \"If it's dark, it's dangerous for kids walking around.\""],
      [[["불 줄이는 한 시간 동안 상가 앞 광장에서 관측회를 열어 손님이 모이게 하자고 한다", "Propose holding the viewing night in the arcade plaza during the dim hour, so customers gather there"], 1, ["번영회장이 계산기를 꺼낸다. \"관측회 끝나고 다들 출출하겠네.\" 치킨집, 떡볶이집이 그 밤 '별 보는 메뉴'를 내기로 한다.", "The arcade head pulls out a calculator. \"Everyone'll be hungry after stargazing.\" The chicken place and the tteokbokki shop agree to do a 'stargazing menu' that night."]],
       [["가로등은 끄지 말고 갓을 씌워 바닥만 비추게 바꾸자고 한다", "Suggest keeping the streetlights on but shading them so they only light the ground"], 1, ["관리소장님이 견적을 본다. \"갓 열한 개면 전기료도 줄겠네.\" 길은 그대로 밝고, 하늘만 어두워진다. 걱정하던 주민이 고개를 끄덕인다.", "The manager looks at the quote. \"Eleven shades would cut the electric bill too.\" The paths stay lit; only the sky gets darker. The worried resident nods."]],
       [["무조건 다 끄자고 밀어붙인다", "Push to turn everything off, no exceptions"], 0, ["회의가 반으로 갈린다. 은솔이가 엄마 옷자락을 잡고 작게 말한다. \"싸우는 거 말고 별 보고 싶었는데.\"", "The meeting splits down the middle. Eunsol tugs a parent's sleeve and says quietly, \"I wanted to see stars, not a fight.\""]]]],
    [["별 보는 밤. 아홉 시 정각, 간판이 하나씩 꺼진다. 그런데 하늘에 구름이 꼈다. 광장에 모인 사람 이백 명이 하늘만 올려다본다.", "Stargazing night. At nine sharp, the signs go dark one by one. But clouds have rolled in. Two hundred people in the plaza stare up at nothing."],
      [[["구름이 걷히길 기다리는 동안 연구원 주민에게 별 이야기를 부탁한다", "While waiting for the clouds to clear, ask a resident researcher to tell star stories"], 1, ["천문연구원에서 일하는 주민이 마이크를 잡는다. \"지금 저 구름 위에 백조자리가 날아가고 있어요.\" 아이들이 구름을 뚫어져라 본다. 이십 분 뒤 구름 틈이 열린다. 환호성이 터진다.", "A resident who works at the astronomy institute takes the mic. \"Right now, above those clouds, Cygnus the swan is flying.\" Kids stare holes in the clouds. Twenty minutes later a gap opens. Cheers erupt."]],
       [["구름 낀 날을 위해 다음 주 같은 시각을 예비일로 미리 정해 알린다", "Announce next week at the same hour as the backup date, just in case"], 1, ["\"다음 주에 또 해요!\" 사람들이 흩어지지 않고 치킨집으로 향한다. 일주일 뒤 맑은 하늘 아래 이백오십 명이 다시 모인다.", "\"We'll do it again next week!\" Instead of leaving, people head to the chicken place. A week later, under a clear sky, two hundred fifty come back."]],
       [["구름 때문에 취소한다고 공지한다", "Announce it's canceled because of the clouds"], 0, ["간판이 다시 켜진다. 은솔이가 망원경을 접는다. 다음 달 이야기는 아무도 꺼내지 않는다.", "The signs flicker back on. Eunsol folds up the telescope. Nobody brings up next month."]]]],
    [["맑은 밤. 간판이 꺼지고 갓 씌운 가로등만 바닥을 비춘다. 단지 위로 별이 하나둘 늘더니, 남쪽 하늘에 희뿌연 띠가 보인다. 누군가 속삭인다. \"저거… 은하수야?\"", "A clear night. Signs off, only the shaded streetlights lighting the ground. Stars multiply above the complex, and a faint pale band appears in the southern sky. Someone whispers, \"Is that... the Milky Way?\""],
      [[["은솔이에게 마이크를 넘겨 직접 별자리를 설명하게 한다", "Hand Eunsol the mic and let them explain the constellations"], 1, ["은솔이가 레이저 대신 손가락을 뻗는다. \"저기 세 개가 여름 대삼각형이에요. 그리고 그 옆에 작은 세 개는… 김밥자리예요.\" 이백 명이 웃음을 터뜨린다. 번영회장이 제일 크게 웃는다.", "Eunsol points with a finger instead of a laser. \"Those three are the Summer Triangle. And the little three next to them are... the Gimbap constellation.\" Two hundred people burst out laughing. The arcade head laughs loudest."]],
       [["매달 첫 토요일 한 시간을 '별 보는 시간'으로 정하자는 서명을 받는다", "Collect signatures to make the first Saturday of every month a 'stargazing hour'"], 1, ["서명지가 세 장을 넘긴다. 번영회장이 첫 줄에 사인한다. \"매출 장부에 오늘 날짜 표시해 둘게. 별 보는 날이 제일 잘 팔렸어.\"", "The petition runs past three pages. The arcade head signs first. \"I'm marking today in the sales book. Stargazing night was our best.\""]],
       [["사진만 몇 장 찍고 먼저 돌아온다", "Snap a few photos and head home early"], 0, ["휴대폰 사진엔 까만 하늘뿐이다. 은하수는 눈으로만 볼 수 있었다.", "The phone photos are just black sky. The Milky Way could only be seen with your own eyes."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.star_chart) K.bag.ITEMS.star_chart = { ic: "🌌", n: ["은솔이의 별자리 판", "Eunsol's star chart"], price: 0, buff: 10, d: ["은솔이가 그려 준 신성동 밤하늘 별자리 판. 김밥자리도 있다. 들고 있으면 10분 동안 XP +10%.", "Eunsol's hand-drawn star chart of the Sinseong-dong sky, Gimbap constellation included. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("dar:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("darkhour:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🌌 신성동 아파트 놀이터, 장난감 망원경을 든 아이가 허연 하늘을 노려보고 있다.", "🌌 In a Sinseong-dong playground, a kid with a toy telescope glares at the washed-out sky."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "darkhour"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("star_chart", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("별 보는 한 시간", "The stargazing hour"));
      if (good) K.life?.add?.("social", 8);
      K.emit("darkHour", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🌌", color: "#a5f3fc", t: L("별 보는 한 시간", "The stargazing hour"), m: L(`${S.step + 1}/${N}장, 신성동 아파트 단지`, `Chapter ${S.step + 1}/${N}, Sinseong-dong apartments`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "darkhour"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🌌 별 보는 한 시간", "🌌 The stargazing hour"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("신성동 상가 게시판에 \"매달 첫 토요일 아홉 시, 별 보는 한 시간\" 포스터가 붙어 있다. 가로등마다 갓이 씌워졌다.", "A poster on the Sinseong-dong arcade board: \"First Saturday of every month, 9 p.m., the stargazing hour.\" Every streetlight now wears a shade."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 신성동에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Sinseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orda:" + S.step + a) - mix("orda:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "darkhour-done";
            p.append(el("p", null, res.gift ? L("은솔이가 공책을 찢어 별자리 판을 건넨다. \"김밥자리도 그려 놨어요. 기숙사에서 찾아보세요.\"", "Eunsol tears out a page with a star chart. \"I drew the Gimbap constellation too. Look for it from your dorm.\"") : L("은솔이가 망원경을 어깨에 메고 손을 흔든다. \"다음 달 첫 토요일이에요!\"", "Eunsol slings the telescope over a shoulder and waves. \"First Saturday next month!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.darkHour = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
