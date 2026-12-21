/* campus-wedding.js: 💐 친구 사촌의 결혼식. 우정 3단계 친구가 "우리 사촌 결혼식에 같이 가 줄래?" 하고 부른다(14일째 이후, 한 번).
   - 부른 날에서 닷새 넘게 지난 토요일 11~14시, 둔산 탄방(dunsan-tanbang) 정류장 300m 안 예식장.
   - 미리 고르기: 옷(하얀 옷은 오늘 주인공과 겹침, 후드티는 너무 편함), 축의금(3만, 5만, 10만: 지갑에서 나감, 학생이면 3만도 괜찮다는 친구 귀띔).
   - 당일 네 장면: 방명록 쓰기, 하객 사진 자리, 뷔페 한 접시, 친구가 눈물 글썽일 때 한마디. 장면마다 잘 고르면 정 +1.
   - 끝나면 우정 +2(정 4 넘으면 +3, why "wedding"), XP 60 + 정×10. 못 가면 친구가 서운해하는 문자.
   이벤트 wedding {mate, warm, gift, went, done}
   API: KRPG.wedding = {open(), prep(kind, i), scene(i), offer(id), state}  저장 "kaist.wedding.v1"  끄기 ?wedding=0, 시험 ?weddingany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]wedding=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.wedding.v1", ANY = /[?&]weddingany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 옷: 이름, 좋음(1), 친구 반응
  const OUTFIT = [
    [["단정한 셔츠와 어두운 재킷", "A neat shirt and dark jacket"], 1, ["\"오, 오늘 사람 같다.\" 칭찬인지 헷갈린다.", "\"Whoa, you look like a proper adult.\" Was that a compliment?"]],
    [["새하얀 옷 한 벌", "An all-white outfit"], 0, ["\"하얀 건 오늘 주인공 색이야…\" 급히 재킷을 빌렸다.", "\"White is reserved for the couple today...\" You hastily borrow a jacket."]],
    [["후드티와 트레이닝 바지", "Hoodie and track pants"], 0, ["\"동네 편의점 가는 줄.\" 친구가 한숨을 쉰다.", "\"Are we going to the corner store?\" Your friend sighs."]],
    [["무난한 니트와 면바지", "A plain knit and chinos"], 1, ["\"딱 좋다. 튀지도 않고.\"", "\"Perfect. Doesn't stand out.\""]]
  ];
  const GIFT = [[30000, 1, ["\"학생은 3만이면 충분해. 밥값 걱정은 어른들 몫이야.\"", "\"Thirty thousand is plenty for a student. Meal costs are the grown-ups' problem.\""]], [50000, 1, ["\"오, 통 크네. 사촌이 고마워할 거야.\"", "\"Generous! My cousin will be grateful.\""]], [100000, 0, ["\"너 이번 달 라면만 먹으려고?\" 친구가 봉투를 도로 쥐여 준다. 5만으로 바꿨다.", "\"Planning to live on ramen this month?\" Your friend hands it back. You switch to fifty."]]];
  // 당일 장면: 물음, [고르기, 좋음, 반응]
  const SCENES = [
    [["방명록에 이름을 쓴다. 옆 칸에 한마디 적는 자리가 있다.", "You sign the guestbook. There's a space for a short message."], [
      [["\"두 분 오래오래 행복하세요\"", "\"Wishing you a long, happy life together\""], 1, ["무난하고 따뜻하다. 친구가 고개를 끄덕인다.", "Simple and warm. Your friend nods."]],
      [["친구 이름 옆에 내 이름만", "Just my name next to my friend's"], 1, ["\"우리 둘이 왔다는 거지? 좋아.\"", "\"So they know we came together? Nice.\""]],
      [["\"오늘 밤 술 조심하세요\"", "\"Go easy on the drinks tonight\""], 0, ["친구가 펜을 뺏어 줄을 긋는다.", "Your friend grabs the pen and crosses it out."]]]],
    [["하객 사진 시간. 사진사가 \"친구분들 앞으로!\" 외친다.", "Group photo time. The photographer shouts, \"Friends, up front!\""], [
      [["친구 옆에 바짝 서서 웃기", "Stand right beside your friend and smile"], 1, ["찰칵. 십 년 뒤에도 남을 사진이다.", "Click. A photo that'll still be around in ten years."]],
      [["맨 뒤에 숨기", "Hide at the very back"], 0, ["사진엔 정수리만 나왔다.", "Only the top of your head made it in."]],
      [["부케 받는 자리 노리기", "Angle for the bouquet spot"], 0, ["\"그건 정해진 사람이 받는 거야.\" 머쓱하다.", "\"Someone's already picked for that.\" Awkward."]]]],
    [["뷔페. 접시를 든 친구가 \"전략이 필요해\" 한다.", "The buffet. Plate in hand, your friend says, \"We need a strategy.\""], [
      [["갈비찜, 잡채, 떡 조금씩", "A little galbi-jjim, japchae and rice cake"], 1, ["\"이 집 갈비찜 맛집이네.\" 둘이 두 번 갔다.", "\"The galbi-jjim here is legit.\" You both go back for seconds."]],
      [["초밥만 산처럼", "A mountain of sushi"], 0, ["밥이 너무 많아 배만 불렀다.", "Too much rice. You're stuffed fast."]],
      [["국수 한 그릇 먼저", "A bowl of noodles first"], 1, ["\"결혼식은 국수지.\" 친구가 웃는다.", "\"Weddings mean noodles.\" Your friend laughs."]]]],
    [["식이 끝나 갈 무렵, 친구 눈가가 빨개졌다. \"어릴 때 맨날 업어 주던 사촌인데.\"", "Near the end, your friend's eyes are red. \"They used to carry me on their back when I was little.\""], [
      [["말없이 휴지 건네기", "Hand over a tissue without a word"], 1, ["친구가 코를 팽 풀고 웃는다. \"고마워. 같이 와 줘서.\"", "Your friend blows their nose and laughs. \"Thanks. For coming with me.\""]],
      [["\"너도 곧 업어 줄 조카 생기겠네\"", "\"Soon you'll have a nephew to carry around\""], 1, ["\"그건 좀 이르지 않냐.\" 그래도 웃는다.", "\"Bit early for that.\" But they're smiling."]],
      [["\"울어? 사진 찍어 둬야지\"", "\"Are you crying? Gotta get a photo\""], 0, ["\"하지 마라.\" 진심이다.", "\"Don't.\" They mean it."]]]]
  ];
  let S = { mate: null, day: -1, offered: -1, outfit: -1, gift: -1, step: 0, warm: 0, went: 0, done: 0, seen: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:3px"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const wd = () => K.clock?.calendar?.weekday ?? (d() % 7);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const cands = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 3).map(s => s.id);
    function offer(id) {
      if (S.mate || S.done) return null;
      const c = cands(); id = id && c.includes(id) ? id : c.sort((a, b) => mix(a + ":wed") - mix(b + ":wed"))[0];
      if (!id) return null;
      let ahead = (6 - wd() + 7) % 7; while (ahead <= 5) ahead += 7;
      S.mate = id; S.offered = d(); S.day = d() + ahead; save();
      K.toast?.("💐 " + L(`${nm(id)}: "우리 사촌 결혼식 있는데, 같이 가 줄래? 혼자 가면 어색해서." (토요일 11~14시, 둔산)`, `${nm(id)}: "My cousin's getting married. Come with me? It's awkward going alone." (Saturday 11:00-14:00, Dunsan)`), true);
      K.refreshGoals?.();
      return S.day;
    }
    function prep(kind, i) {
      if (!S.mate || S.done || S.step > 0) return null;
      if (kind === "outfit" && OUTFIT[i]) { S.outfit = i; save(); return { good: !!OUTFIT[i][1], react: P(OUTFIT[i][2]) }; }
      if (kind === "gift" && GIFT[i] && S.gift < 0) {
        const j = GIFT[i][1] ? i : 1; // 10만은 친구가 말려서 5만
        if (K.wallet && !K.wallet.spend(GIFT[j][0], L("축의금", "Wedding gift money"))) return { broke: true };
        S.gift = j; save(); return { good: !!GIFT[i][1], react: P(GIFT[i][2]), amount: GIFT[j][0] };
      }
      return null;
    }
    const today = () => !S.done && S.mate && (ANY || (d() === S.day && h() >= 11 && h() < 14));
    function scene(i) {
      if (!today() || !near() || S.gift < 0 || S.outfit < 0) return null;
      const sc = SCENES[S.step], c = sc?.[1]?.[i]; if (!c) return null;
      if (S.step === 0) S.warm += OUTFIT[S.outfit][1];
      if (c[1]) S.warm++;
      S.step++; save();
      K.clock?.advance?.(25);
      const r = { good: !!c[1], react: P(c[2]) };
      if (S.step >= SCENES.length) r.end = finish(true);
      return r;
    }
    function finish(went) {
      S.done = 1; S.went = went ? 1 : 0; S.endDay = d(); save();
      if (went) {
        K.bonds?.add?.(S.mate, S.warm >= 4 ? 3 : 2, "wedding");
        K.rpg?.addXP?.(60 + S.warm * 10, L("친구 사촌 결혼식", "Friend's cousin's wedding"));
        K.life?.add?.("social", 25); K.life?.add?.("hunger", 60);
      } else K.toast?.("💐 " + L(`${nm(S.mate)}: "결혼식 혼자 다녀왔어. 뷔페 갈비찜 진짜 맛있었는데…"`, `${nm(S.mate)}: "Went to the wedding alone. The galbi-jjim was really good, too..."`), true);
      K.emit("wedding", { mate: S.mate, warm: S.warm, gift: S.gift >= 0 ? GIFT[S.gift][0] : 0, went: !!went, done: true });
      return { warm: S.warm };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 4) return; tick = 0;
      if (S.done) return;
      if (!S.mate) { if (d() >= 14 && h() >= 9 && h() < 22 && !document.querySelector("dialog[open]") && cands().length && mix(d() + ":wedoffer") % 4 === 0) offer(); return; }
      if (!ANY && (d() > S.day || (d() === S.day && h() >= 14))) { finish(false); return; }
      if (today() && near() && !S.seen && !document.querySelector("dialog[open]")) { S.seen = 1; save(); open(); }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!S.mate || S.done) return null;
      const left = S.day - d();
      return { ic: "💐", color: "#d98fa8", t: L(`결혼식 동행, ${nm(S.mate)}`, `Wedding with ${nm(S.mate)}`), m: S.outfit < 0 || S.gift < 0 ? L(`옷, 축의금 준비 (D-${Math.max(0, left)})`, `Pick outfit and gift (D-${Math.max(0, left)})`) : L("토요일 11~14시, 둔산 예식장", "Saturday 11:00-14:00, Dunsan wedding hall"), go: () => open(), later: left > 1 };
    });

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "wedding"; document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.replaceChildren(el("h2", null, L("💐 친구 사촌의 결혼식", "💐 A friend's cousin's wedding")), ...parts, row);
      if (!dialog.open) dialog.showModal();
    }
    function open(msg) {
      const parts = [];
      if (msg) { const m = el("p", "say", msg); m.id = "wedding-say"; parts.push(m); }
      if (!S.mate) parts.push(el("p", null, L("아직 청첩장이 없어요. 친한 친구가 생기면 언젠가 부를지도.", "No invitations yet. A close friend might ask someday.")));
      else if (S.done) parts.push(el("p", null, S.went ? L(`${nm(S.mate)}의 사촌 결혼식에 다녀왔다. 하객 사진 속 둘이 꽤 어른 같다.`, `The wedding with ${nm(S.mate)}. In the group photo, you two look almost grown-up.`) : L("결혼식은 지나갔다.", "The wedding has passed.")));
      else if (S.outfit < 0 || S.gift < 0) {
        parts.push(el("p", null, L(`${nm(S.mate)}의 사촌 결혼식, D-${Math.max(0, S.day - d())}. 뭘 입고 얼마를 낼까?`, `${nm(S.mate)}'s cousin's wedding, D-${Math.max(0, S.day - d())}. What to wear, how much to give?`)));
        if (S.outfit < 0) OUTFIT.forEach((o, i) => { const b = btn("👔 " + P(o[0]), () => { const r = prep("outfit", i); open(r?.react); }); b.dataset.outfit = i; parts.push(b); });
        else parts.push(el("p", "sub", L("옷: ", "Outfit: ") + P(OUTFIT[S.outfit][0])));
        if (S.gift < 0) GIFT.forEach((g, i) => { const b = btn(L(`✉️ 축의금 ${g[0] / 10000}만 원`, `✉️ Gift ₩${g[0].toLocaleString()}`), () => { const r = prep("gift", i); open(r?.broke ? L("지갑이 모자라다.", "Not enough money.") : r?.react); }); b.dataset.gift = i; parts.push(b); });
      } else if (!today()) parts.push(el("p", null, L(`준비 끝. 토요일 11~14시에 둔산 탄방 예식장으로. D-${Math.max(0, S.day - d())}`, `All set. Saturday 11:00-14:00, the wedding hall in Dunsan. D-${Math.max(0, S.day - d())}`)));
      else if (!near()) parts.push(el("p", null, L("예식장은 둔산 탄방 쪽이에요. 버스나 지하철로 가요.", "The wedding hall is in Dunsan-Tanbang. Take the bus or subway.")));
      else {
        const sc = SCENES[S.step];
        parts.push(el("p", null, P(sc[0])));
        const order = [0, 1, 2].sort((a, b) => mix(`${S.mate}:${S.step}:${a}`) - mix(`${S.mate}:${S.step}:${b}`));
        order.forEach(i => { const b = btn(P(sc[1][i][0]), () => { const r = scene(i); open(r ? r.react + (r.end ? " " + L(`식이 끝났다. ${nm(S.mate)}의 한마디: "다음에 내 결혼식엔 네가 사회 봐 줘."`, `It's over. ${nm(S.mate)} says, "You're emceeing my wedding someday."`) : "") : null); }); b.dataset.scene = i; parts.push(b); });
        parts.push(el("p", "sub", `${S.step + 1}/${SCENES.length}`));
      }
      frame(parts);
    }
    K.wedding = { open, prep, scene, offer, get state() { return S; } };
  });
})();
