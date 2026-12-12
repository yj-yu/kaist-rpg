/* campus-texts.js: 💌 인물 문자. 만난 특수 인물이 게임 시각 두세 시간마다 가끔 문자를 보낸다(content/texts.json). 부탁에 months가 있으면 그달에만 보낸다.
   - 일상 문자는 답장 셋 중 하나를 고른다. 다정한 답 우정 +6, 무난한 답 +3, 장난스러운 답 +1(인맥 K.bonds.add). 답이 오면 그 사람 말투로 한 줄 더 온다.
   - 부탁 문자(우정이 친한 사이 이상일 때만)는 들어주겠다고 하면 목표판에 뜨고, 해당 활동(낚시, 강의, 알바 등)을 한 번 하면 고맙다는 문자와 우정 +12, XP +40.
   - 안 읽은 문자가 있으면 목표판에 한 줄, 휴대폰(I)에 💌 문자 앱.
   저장 localStorage "kaist.texts.v1" {slot, box:[{k, id, t, i, day, r}], ask:{id, need, day}|null, sent, replied, helped}
   이벤트 textReply {id, w}, textHelp {id, need}  API KRPG.texts = {open(), inbox(), send(id, kind, i), reply(n, j), unread(), state}  끄기 ?texts=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]texts=0/.test(location.search)) return;
  const L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.texts.v1";
  let S = { slot: -1, box: [], ask: null, sent: 0, replied: 0, helped: 0 };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const NEEDS = { volunteer: ["🤲 시내 봉사 한 번", "🤲 Volunteer once"], sportsDay: ["🏅 학과 리그 한 경기", "🏅 Play a league match"], langEx: ["🌍 엘리와 언어 교환", "🌍 Language exchange with Elli"], secondhand: ["🥕 중고 거래 한 번", "🥕 Make a resale deal"], cardDuel: ["🃏 인물 카드 한판", "🃏 Play a card duel"], escort: ["🚶 친구와 같이 걷기", "🚶 Walk with a friend"], courierDone: ["📦 시내 배달 한 건", "📦 Make a city delivery"], gathering: ["🍻 친구 모임 열기", "🍻 Host a gathering"], fishCatch: ["🎣 물고기 한 마리", "🎣 Catch a fish"], lecture: ["📚 강의 한 번", "📚 Attend a lecture"], gig: ["💼 알바 한 번", "💼 Work a gig"], labGame: ["🧪 연구실 놀이 한 판", "🧪 Play a lab game"], busRide: ["🚌 시내버스 한 번", "🚌 Ride a city bus"], legend: ["👻 괴담 하나 확인", "👻 Check a legend"], bookRead: ["📚 도서관 책 한 권 다 읽기", "📚 Finish a library book"], studyGroup: ["📖 스터디 모임 한 번", "📖 Hold a study group"], escapeDone: ["🗝️ 방탈출 미궁 한 번", "🗝️ Try the escape maze"], tashuRide: ["🚲 타슈 한 번", "🚲 Ride a Tashu bike"], cook: ["🍳 기숙사 요리 한 번", "🍳 Cook in the dorm kitchen"], hackathon: ["💻 주말 해커톤 한 번", "💻 Enter a weekend hackathon"], karaoke: ["🎤 노래방 한 곡", "🎤 Sing a karaoke song"], hike: ["⛰️ 보문산 산행", "⛰️ Hike Bomunsan"], pingpong: ["🏓 탁구 한 판", "🏓 Play ping-pong"], photoBooth: ["📷 네 컷 사진", "📷 Take a photo strip"], bakeryJob: ["🧑‍🍳 빵집 아침 알바", "🧑‍🍳 Work a bakery shift"], kimjang: ["🥬 노은 시장 김장 품앗이", "🥬 Help make kimchi at Noeun market"], brush: ["🖌️ 송촌 붓글씨 교실", "🖌️ Songchon calligraphy class"], uamTour: ["🏯 우암사적공원 해설 한 번", "🏯 Guide once at Uam park"], barefoot: ["🦶 계족산 맨발 걷기 한 번", "🦶 Walk the clay trail once"], taste: ["🍲 대전의 맛 도장 하나", "🍲 Get one Daejeon taste stamp"], blood: ["🩸 헌혈 한 번", "🩸 Donate blood once"], movie: ["🎬 영화 한 편", "🎬 See a movie"], observatory: ["🔭 천문대 관측 한 번", "🔭 One night at the observatory"], pottery: ["🏺 도자기 공방 수업 한 번", "🏺 One pottery class"], football: ["⚽ 축구 직관 한 번", "⚽ Go to a football match"], sciFest: ["🧪 과학 축제 부스 한 번", "🧪 One science festival booth shift"], arboretum: ["🌷 수목원 꽃 사진 한 장", "🌷 One arboretum photo"], farm: ["🥬 텃밭 일 한 번", "🥬 Do one bit of garden work"], skate: ["⛸️ 빙상장 한 번", "⛸️ Go skating once"], otterStep: ["🦦 갑천 수달 조사 한 걸음", "🦦 One step of the otter survey"], muralStep: ["🎨 골목 벽화 한 걸음", "🎨 One step of the alley mural"], storytimeStep: ["🧸 그림책 시간 한 걸음", "🧸 One step of storytime"], puffStep: ["🍿 뻥튀기 이야기 한 걸음", "🍿 One step of the puffed-rice story"], recipeStep: ["📓 반찬 공책 이야기 한 걸음", "📓 One step of the side-dish notebook"], auctionStep: ["🍎 새벽 경매 이야기 한 걸음", "🍎 One step of the dawn auction"], concertStep: ["🎻 호숫가 음악회 한 걸음", "🎻 One step of the lakeside concert"], docentStep: ["🖼️ 미술관 도슨트 한 걸음", "🖼️ One step of the museum docent story"], intern: ["🤖 관평 로봇 회사 지원", "🤖 Apply at the Gwanpyeong robotics company"], zeroFest: ["🕛 0시 축제 한 밤", "🕛 One night at the Midnight Festival"], sundayFC: ["⚽ 관평 조기축구 한 판", "⚽ Play Sunday football in Gwanpyeong"], omok: ["⚫ 족욕장 오목 한 판", "⚫ Play omok at the foot bath"] };

  K.onBuilt(() => {
    let D = null;
    // 자료는 아는 인물이 생기거나 받은 문자가 있을 때 처음 받는다(첫 화면 내려받기를 늘리지 않음)
    let job = null;
    const load = () => job ||= fetch("content/texts.json").then(r => r.json()).then(d => { D = d; K.refreshGoals?.(); return D; }).catch(e => { job = null; console.warn("texts", e); });
    if (S.box.length || S.ask) load();
    const day = () => K.clock?.day ?? 0;
    const nm = id => id === "roommate" ? L("룸메이트 서하", "Roommate Seoha") : K.specials?.info?.(id)?.name || id;
    const emo = id => id === "roommate" ? "🛏️" : K.specials?.info?.(id)?.emoji || "💬";
    const met = () => (K.specials?.list?.() || []).filter(n => n.met).map(n => n.id);
    const unread = () => S.box.filter(m => m.r == null).length;
    const tmpl = m => D?.[m.k]?.[m.i];

    function send(id, kind = "chat", i) {
      if (!D) { load(); return null; }
      if (!D[kind]?.length) return null;
      if (i == null) i = hash(id + ":" + S.sent) % D[kind].length;
      // 철이 있는 부탁(months)은 그달에만. 아니면 다음 것으로 넘긴다
      const mo = K.clock?.calendar?.month, okM = x => !D[kind][x]?.months || D[kind][x].months.includes(mo);
      for (let k = 0; k < D[kind].length && !okM(i); k++) i = (i + 1) % D[kind].length;
      const m = { k: kind, id, i, day: day(), t: K.clock?.label || "", r: null };
      S.box.unshift(m); S.box = S.box.slice(0, 30); S.sent++; save();
      const t = tmpl(m);
      K.toast?.(`📩 ${emo(id)} ${nm(id)}: ${P(t.msg)}`, true);
      K.refreshGoals?.(); badge();
      return m;
    }
    // 답장. j는 일상 문자 답의 번호, 부탁은 0=들어줌 1=거절
    function reply(n, j) {
      const m = S.box[n], t = m && tmpl(m); if (!t || m.r != null) return null;
      m.r = j; S.replied++;
      let back = null;
      if (m.k === "chat") {
        const re = t.re[j]; if (!re) return null;
        const w = re[2]; K.bonds?.add?.(m.id, [1, 3, 6][w] ?? 1, "text");
        back = re[3]; K.emit("textReply", { id: m.id, w });
      } else if (m.k === "ask") {
        if (j === 0) { S.ask = { id: m.id, need: t.need, day: day(), i: m.i }; back = ["고마워! 진짜 큰 도움이야", "Thank you! This helps a lot"]; }
        else { back = ["아냐 괜찮아. 바쁜데 물어봐서 미안", "No worries. Sorry to ask when you're busy"]; K.bonds?.add?.(m.id, 1, "text"); }
        K.emit("textReply", { id: m.id, w: j === 0 ? 2 : 0 });
      }
      if (back) m.back = back;
      save(); K.refreshGoals?.(); badge();
      return back;
    }
    // 부탁 진행
    for (const ev of Object.keys(NEEDS)) K.on(ev, () => {
      const a = S.ask; if (!a || a.need !== ev) return;
      const t = D?.ask?.[a.i]; S.ask = null; S.helped++;
      K.bonds?.add?.(a.id, 12, "textHelp");
      K.rpg?.addXP?.(40, L("문자 부탁", "Text favor"));
      if (t) { S.box.unshift({ k: "thanks", id: a.id, i: a.i, day: day(), t: K.clock?.label || "", r: -1, msg: t.thanks }); S.box = S.box.slice(0, 30); }
      save();
      K.toast?.(`📩 ${emo(a.id)} ${nm(a.id)}: ${t ? P(t.thanks) : L("고마워!", "Thanks!")} (+12)`, true);
      K.emit("textHelp", { id: a.id, need: ev });
      K.refreshGoals?.(); badge();
    });

    // 게임 시각 150분마다 한 번 굴린다. 열에 여섯은 누군가 문자를 보낸다
    let acc = 0;
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 1500) return; acc = now;
      if (!D) { if (met().length) load(); return; }
      if (!K.clock) return;
      const slot = Math.floor(K.clock.minutes / 150);
      if (slot === S.slot) return;
      const first = S.slot < 0; S.slot = slot; save();
      if (first) return; // 처음 켤 때는 바로 보내지 않는다
      const h = K.clock.hour; if (h < 8 || h > 25) return;
      const ids = met(); if (!ids.length || hash("t" + slot) % 10 >= 6) return;
      const id = ids[hash("w" + slot) % ids.length];
      if (S.box.some(m => m.id === id && m.r == null)) return; // 답 안 한 문자가 있으면 기다린다
      const close = (K.bonds?.level?.(id) ?? 0) >= 1;
      send(id, close && !S.ask && hash("a" + slot) % 4 === 0 ? "ask" : "chat");
    });

    // 창
    const css = document.createElement("style");
    css.textContent = "#texts{width:min(420px,94vw);max-height:84vh;overflow:auto;border:0;border-radius:18px;padding:14px;background:#f4f6fa;color:#1d2330}" +
      "#texts h3{margin:0 0 8px}#texts .m{background:#fff;border-radius:12px;padding:8px 10px;margin:6px 0;box-shadow:0 1px 3px #0002}" +
      "#texts .who{font-weight:700;font-size:14px}#texts .tm{float:right;color:#889;font-size:12px}#texts .say{margin:4px 0;padding:6px 9px;border-radius:12px;background:#e8eef8;display:inline-block}" +
      "#texts .me{display:block;text-align:right}#texts .me span{background:#ffe48a;padding:6px 9px;border-radius:12px;display:inline-block;margin:3px 0}" +
      "#texts button.r{display:block;width:100%;text-align:left;margin:4px 0;padding:7px 9px;border-radius:10px;border:1px solid #c9d3e4;background:#fff;color:#1d2330!important;cursor:pointer;font:inherit;font-size:14px}" +
      "#texts button.r:hover{background:#eef3ff}#texts .x{float:right;color:#1d2330}#texts .ask{color:#a35a00;font-size:13px;margin:6px 0}";
    document.head.append(css);
    let dlg = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    function render() {
      dlg.textContent = "";
      const x = el("button", "x", "✕"); x.onclick = () => dlg.close();
      dlg.append(x, el("h3", null, L("💌 문자", "💌 Texts")));
      if (S.ask) dlg.append(el("div", "ask", L(`들어준 부탁: ${nm(S.ask.id)}, ${NEEDS[S.ask.need][0]}`, `Favor in progress: ${nm(S.ask.id)}, ${NEEDS[S.ask.need][1]}`)));
      if (!S.box.length) dlg.append(el("p", null, met().length ? L("아직 문자가 없어요. 아는 사람들이 가끔 연락해요.", "No texts yet. People you know will message now and then.") : L("특수 인물을 만나면 문자가 오기 시작해요.", "Meet special people around campus and they'll start texting.")));
      S.box.forEach((m, n) => {
        const t = tmpl(m), box = el("div", "m");
        box.append(el("span", "tm", m.t), el("div", "who", `${emo(m.id)} ${nm(m.id)}`));
        const msg = m.k === "thanks" ? m.msg : t?.msg; if (msg) box.append(el("div", "say", P(msg)));
        if (m.r == null && t) {
          if (m.k === "chat") t.re.forEach((re, j) => { const b = el("button", "r", L(re[0], re[1])); b.onclick = () => { reply(S.box.indexOf(m), j); render(); }; box.append(b); });
          else if (m.k === "ask") {
            box.append(el("div", "ask", NEEDS[t.need] ? P(NEEDS[t.need]) : ""));
            [["그래, 해 줄게", "Sure, I'll do it"], ["이번엔 어려워", "Can't this time"]].forEach((a, j) => { const b = el("button", "r", P(a)); b.disabled = j === 0 && !!S.ask; b.onclick = () => { reply(S.box.indexOf(m), j); render(); }; box.append(b); });
          }
        } else if (m.r != null && m.r >= 0 && t) {
          const mine = m.k === "chat" ? (t.re[m.r] && L(t.re[m.r][0], t.re[m.r][1])) : P(m.r === 0 ? ["그래, 해 줄게", "Sure, I'll do it"] : ["이번엔 어려워", "Can't this time"]);
          const me = el("div", "me"); me.append(el("span", null, mine)); box.append(me);
          if (m.back) { const d = el("div"); d.append(el("span", "say", P(m.back))); box.append(d); }
        }
        dlg.append(box);
      });
    }
    async function open() {
      await load();
      if (!dlg) { dlg = el("dialog"); dlg.id = "texts"; document.body.append(dlg); }
      render(); if (!dlg.open) dlg.showModal();
    }
    function badge() { if (dlg?.open) render(); }

    (K.goalHooks = K.goalHooks || []).push(() => {
      const u = unread();
      if (u) return { ic: "📩", color: "#e07a9a", t: L(`안 읽은 문자 ${u}통`, `${u} unread text${u > 1 ? "s" : ""}`), m: L("I 키 휴대폰의 💌 문자에서 답장해요", "Reply from 💌 Texts on your phone (I)"), go: open };
      if (S.ask && NEEDS[S.ask.need]) return { ic: "💌", color: "#e07a9a", t: L(`${nm(S.ask.id)}의 부탁`, `${nm(S.ask.id)}'s favor`), m: P(NEEDS[S.ask.need]) };
      return null;
    });
    K.texts = { open, load, inbox: () => S.box, send, reply, unread, get state() { return S; } };
  });
})();
