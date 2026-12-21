/* campus-santa.js: 🎅 산타 대행 봉사. 12월 18~24일, 용전 가양 동네 지역아동센터(지어낸 곳)가 아이 다섯의 소원 편지를 맡긴다.
   - 1) 18~23일 10~18시, 용전 가양(260m)이나 그 동네 버스 하차로 센터에 들러 편지 다섯 장을 받는다.
   - 2) 원도심(대흥, 은행) 장난감 가게에서 아이마다 선물을 고른다. 센터 예산은 4만 원인데, 편지에 딱 맞는 선물을 다 사면 4만 4천 원.
        하나를 조금 덜 맞는 선물로 바꾸거나, 모자란 만큼 내 지갑에서 보탠다.
   - 3) 24일 17~20시 센터에 가서 산타 모자를 쓰고 나눠 준다. 딱 맞으면 아이마다 2점, 조금 맞으면 1점.
   이벤트 santa {step: "letters"|"buy"|"deliver", score, own}
   API: KRPG.santa = {letters(), pick(kid, item), buy(), deliver(), open(), KIDS, GIFTS, state}  저장 "kaist.santa.v1"  끄기 ?santa=0, 시험 ?santaany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]santa=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.santa.v1", ANY = /[?&]santaany=1\b/.test(location.search), BUDGET = 40000;
  const CENTER = "yongjeon-gayang", SHOP = "daeheung-eunhaeng-seonhwa";
  const GIFTS = {
    lamp: [["별빛 무드등", "Starlight night lamp"], 8000], torch: [["손전등 장난감", "Toy flashlight"], 5000],
    fossil: [["공룡 화석 조립 키트", "Dinosaur fossil dig kit"], 9000], dino: [["공룡 인형", "Stuffed dinosaur"], 6000],
    ball: [["축구공", "Soccer ball"], 12000], cards: [["축구 선수 카드", "Soccer trading cards"], 4000],
    pencils: [["48색 색연필", "48 colored pencils"], 7000], sketch: [["스케치북", "Sketchbook"], 3000],
    bear: [["커다란 곰 인형", "Big teddy bear"], 8000], puzzle: [["그림 퍼즐", "Jigsaw puzzle"], 5000]
  };
  // [이름, 나이, 편지, 딱 맞는 선물, 조금 맞는 선물]
  const KIDS = [
    [["서진", "Seojin"], 7, ["밤에 혼자 화장실 갈 때 무서워요. 방이 조금만 환하면 좋겠어요.", "I'm scared walking to the bathroom alone at night. I wish my room was a little brighter."], "lamp", "torch"],
    [["하율", "Hayul"], 9, ["박물관에서 본 공룡 뼈를 내 손으로 맞춰 보고 싶어요!", "I want to put together dinosaur bones with my own hands, like at the museum!"], "fossil", "dino"],
    [["도현", "Dohyeon"], 10, ["큰 애들처럼 축구 잘하고 싶은데 센터 공이 다 터졌어요.", "I want to play soccer like the big kids, but all the center's balls are popped."], "ball", "cards"],
    [["예린", "Yerin"], 8, ["그림 그리는 게 제일 좋아요. 그런데 색연필이 다 몽당연필이 됐어요.", "Drawing is my favorite. But my colored pencils are all stubs now."], "pencils", "sketch"],
    [["지안", "Jian"], 6, ["엄마가 일 끝나고 늦게 와요. 기다릴 때 꼭 안고 있을 친구가 있으면 좋겠어요.", "Mom gets home late from work. I wish I had a friend to hug while I wait."], "bear", "puzzle"]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const won = n => L(n.toLocaleString() + "원", n.toLocaleString() + " won");
  let S = { year: -1, step: null, picks: {}, own: 0, score: null, times: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, picks: o.picks || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 12;
    const pname = id => K.transit?.nameOf?.(id) || id;
    const season = () => ANY || (cal().month === 12 && cal().date >= 18 && cal().date <= 24);
    const nearHood = id => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    // 올해 일이 새로 열리면 초기화
    const sync = () => { const y = cal().year; if (season() && S.year !== y) { S = { ...S, year: y, step: "letters", picks: {}, own: 0, score: null }; save(); } };
    const total = () => KIDS.reduce((a, k, i) => a + (GIFTS[S.picks[i]]?.[1] || 0), 0);
    function letters() {
      sync(); if (S.step !== "letters" || !season() || !nearHood(CENTER) || (!ANY && (cal().date > 23 || h() < 10 || h() >= 18))) return null;
      S.step = "shop"; save();
      K.emit("santa", { step: "letters" });
      K.refreshGoals?.(); return KIDS.length;
    }
    function pick(kid, item) { if (S.step !== "shop" || !KIDS[kid] || !GIFTS[item]) return false; S.picks[kid] = item; save(); return true; }
    function buy() {
      if (S.step !== "shop" || !nearHood(SHOP) || KIDS.some((k, i) => !S.picks[i])) return null;
      const t = total(), own = Math.max(0, t - BUDGET);
      if (own && K.wallet && !K.wallet.spend(own, L("산타 봉사 선물 보탬", "Santa volunteer gift top-up"))) return { broke: true, own };
      S.own = own; S.step = "deliver"; save();
      K.emit("santa", { step: "buy", own });
      K.refreshGoals?.(); return { ok: true, total: t, own };
    }
    function deliver() {
      if (S.step !== "deliver" || !nearHood(CENTER) || (!ANY && (cal().month !== 12 || cal().date !== 24 || h() < 17 || h() >= 20))) return null;
      const per = KIDS.map((k, i) => S.picks[i] === k[3] ? 2 : S.picks[i] === k[4] ? 1 : 0), score = per.reduce((a, b) => a + b, 0);
      S.step = "done"; S.score = score; S.times++; save();
      K.rpg?.addXP?.(60 + score * 12, L("산타 봉사", "Santa volunteering"));
      K.life?.add?.("fun", 20); K.life?.add?.("social", 25);
      K.emit("santa", { step: "deliver", score, own: S.own });
      K.refreshGoals?.(); return { score, per };
    }
    K.on("busRide", e => { if (!season()) return; sync(); if (S.step === "letters" && e?.to === CENTER) letters(); });

    let dialog = null;
    const REACT = {
      lamp: ["서진이가 무드등을 켜자 천장에 별이 돈다. \"이제 화장실 혼자 갈 수 있어요!\"", "Seojin switches on the lamp and stars spin on the ceiling. \"Now I can go to the bathroom alone!\""],
      torch: ["서진이가 손전등을 이불 속에서 켜 본다. \"이거 좋다…\" 조금 아쉬운 눈치다.", "Seojin tries the flashlight under the blanket. \"This is nice…\" A tiny bit wistful."],
      fossil: ["하율이가 붓으로 모래를 털어 낸다. \"티라노 이빨 나왔어!!\"", "Hayul brushes away the sand. \"A T. rex tooth!!\""],
      dino: ["하율이가 공룡 인형을 안고 \"뼈는… 나중에 맞출래\" 한다.", "Hayul hugs the stuffed dinosaur. \"The bones… maybe later.\""],
      ball: ["도현이가 새 공을 안고 그대로 마당으로 뛰어 나간다.", "Dohyeon grabs the new ball and runs straight out to the yard."],
      cards: ["도현이가 카드를 넘기며 \"공은 없지만 이 선수 좋아\" 한다.", "Dohyeon flips through the cards. \"No ball, but I like this player.\""],
      pencils: ["예린이가 48색을 한 줄로 늘어놓고 산타 얼굴부터 그린다. 그게 나란다.", "Yerin lines up all 48 colors and draws Santa first. Apparently it's you."],
      sketch: ["예린이가 새 스케치북을 펼치고 몽당연필을 꼭 쥔다.", "Yerin opens the new sketchbook, gripping a stubby pencil."],
      bear: ["지안이가 곰 인형을 꼭 끌어안고 놓지 않는다. \"이름은 산타야.\"", "Jian hugs the teddy bear and won't let go. \"Its name is Santa.\""],
      puzzle: ["지안이가 퍼즐 조각을 맞추다 고개를 든다. \"엄마 오면 같이 할래.\"", "Jian looks up from the puzzle. \"I'll finish it with Mom.\""]
    };
    function open(note, end) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "santa"; document.body.append(dialog); }
      sync(); const parts = [el("h2", null, L("🎅 산타 대행 봉사", "🎅 Stand-in Santa"))];
      if (note) parts.push(el("p", "say", note));
      if (end) parts.push(...end);
      else if (!S.step || (!season() && S.step !== "done")) parts.push(el("p", null, L("12월 18일부터 용전 가양 지역아동센터에서 산타를 찾아요.", "From Dec 18, a children's center in Yongjeon Gayang looks for Santas.")));
      else if (S.step === "letters") parts.push(el("p", null, L(`${pname(CENTER)} 지역아동센터에서 아이들 편지를 받아 와요(23일까지 10~18시).`, `Pick up the kids' letters at the ${pname(CENTER)} children's center (until the 23rd, 10:00-18:00).`)));
      else if (S.step === "shop") {
        parts.push(el("p", null, L(`편지를 읽고 ${pname(SHOP)} 장난감 가게에서 선물을 골라요. 센터 예산 ${won(BUDGET)}, 넘으면 내 지갑에서 보태요.`, `Read the letters and choose gifts at the toy shop in ${pname(SHOP)}. Center budget ${won(BUDGET)}; anything over comes from your wallet.`)));
        KIDS.forEach((k, i) => {
          parts.push(el("p", "say", L(`✉️ ${P(k[0])}(${k[1]}살): ${P(k[2])}`, `✉️ ${P(k[0])}, ${k[1]}: ${P(k[2])}`)));
          const row = el("div", "row");
          const others = Object.keys(GIFTS).filter(g => g !== k[3] && g !== k[4]), o1 = others[(i * 3) % others.length], o2 = others[(i * 3 + 4) % others.length];
          [k[3], k[4], o1, o2].sort((x, y) => ((x.charCodeAt(1) * 7 + i) % 5) - ((y.charCodeAt(1) * 7 + i) % 5)).forEach(g => { const b = btn(`${S.picks[i] === g ? "✅ " : ""}${P(GIFTS[g][0])} ${won(GIFTS[g][1])}`, () => { pick(i, g); open(); }); b.dataset.kid = i; b.dataset.gift = g; b.style.fontSize = "12px"; row.append(b); });
          parts.push(row);
        });
        const t = total(), over = Math.max(0, t - BUDGET);
        parts.push(el("p", null, L(`합계 ${won(t)}${over ? `, 내 지갑에서 ${won(over)}` : ""}`, `Total ${won(t)}${over ? `, ${won(over)} from your wallet` : ""}`)));
        if (nearHood(SHOP)) { const b = btn(L("계산하고 포장하기", "Pay and gift-wrap"), () => { const r = buy(); open(r?.broke ? L("지갑이 모자라요.", "Not enough money.") : r ? L("리본까지 묶었다. 24일 저녁에 센터로!", "Ribbons tied. To the center on the evening of the 24th!") : L("아이마다 선물을 하나씩 골라요.", "Pick one gift per child.")); }); b.dataset.buy = "1"; parts.push(b); }
        else parts.push(el("p", null, L(`계산은 ${pname(SHOP)} 장난감 가게에서.`, `Pay at the toy shop in ${pname(SHOP)}.`)));
      } else if (S.step === "deliver") parts.push(el("p", null, L(`24일 17~20시, ${pname(CENTER)} 센터에서 선물 나누기.`, `The 24th, 17:00-20:00, hand out gifts at the ${pname(CENTER)} center.`)));
      else if (S.step === "done") parts.push(el("p", null, L(`올해 산타 점수 ${S.score}/10. 내년에도 불러 준대요.`, `This year's Santa score ${S.score}/10. They'll call you again next year.`)));
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function deliverView() {
      const r = deliver(); if (!r) return;
      const end = KIDS.map((k, i) => el("p", null, `${r.per[i] === 2 ? "🎁" : r.per[i] === 1 ? "🙂" : "😶"} ${P(REACT[S.picks[i]] || ["", ""])}`));
      end.push(el("p", "say", r.score >= 9 ? L("센터 선생님: \"애들 편지를 진짜 꼼꼼히 읽으셨네요.\" 산타 모자를 벗자 머리가 땀에 젖어 있었다.", "Center teacher: \"You really read every letter.\" Under the Santa hat, your hair is soaked.") : L("센터 선생님: \"와 주셔서 고마워요. 애들한텐 산타가 온 게 제일 큰 선물이에요.\"", "Center teacher: \"Thank you for coming. Santa showing up is the biggest gift.\"")));
      open(null, end);
    }
    let tick = 0;
    K.onFrame?.(dt => {
      tick += dt || 0; if (tick < 1) return; tick = 0; if (ANY || !season()) return;
      sync();
      if (S.step === "letters" && nearHood(CENTER)) { if (letters()) open(L("센터 선생님이 편지 다섯 장을 건넨다. 맞춤법이 삐뚤빼뚤하다.", "The teacher hands you five letters, spelling all over the place.")); }
      if (S.step === "deliver" && nearHood(CENTER) && cal().date === 24 && h() >= 17 && h() < 20 && !document.querySelector("dialog[open]")) deliverView();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!season()) return null; sync();
      if (S.step === "letters") return { later: cal().date < 22, ic: "🎅", color: "#d9534f", t: L("산타 봉사: 편지 받기", "Santa: pick up letters"), m: L(`${pname(CENTER)} 센터 10~18시`, `${pname(CENTER)} center, 10:00-18:00`), go: () => open() };
      if (S.step === "shop") return { ic: "🎁", color: "#d9534f", t: L("산타 봉사: 선물 사기", "Santa: buy gifts"), m: L(`${pname(SHOP)} 장난감 가게`, `Toy shop, ${pname(SHOP)}`), go: () => open() };
      if (S.step === "deliver") return { urgent: cal().date === 24 && h() >= 15, later: cal().date < 24, ic: "🎅", color: "#d9534f", t: L("산타 봉사: 선물 나누기", "Santa: hand out gifts"), m: L("24일 17~20시 센터", "The 24th, 17:00-20:00, the center"), go: () => open() };
      return null;
    });
    K.santa = { letters, pick, buy, deliver, deliverView, open, KIDS, GIFTS, total, get state() { return S; } };
  });
})();
