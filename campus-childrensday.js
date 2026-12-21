/* campus-childrensday.js: 🎈 어린이날 광장 미아 찾기. 5월 5일 10~17시, 도룡 신성 동네(260m) 광장 어린이날 잔치(지어낸 행사)에서 길 잃은 아이를 만난다.
   - 아이 말에서 단서를 듣고 1) 부모가 간 부스(풍선, 얼굴 그림, 비눗방울, 솜사탕) 2) 그 부스에 있는 어른 셋 가운데 부모를 고른다.
   - 틀리면 아이가 한 가지를 더 기억해 낸다(단서 하나 더). 덜 헤맬수록 점수가 높다. 해마다 아이가 바뀐다(둘이 번갈아).
   - 찾아 주면 XP, 재미, 아이가 준 풍선. 한 해 한 번. 칭호.
   이벤트 kidFound {kid, miss, year}
   API: KRPG.childrensDay = {open(), booth(k), parent(i), kid(), state}  저장 "kaist.childrensday.v1"  끄기 ?childrensday=0, 시험 ?kidsany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]childrensday=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.childrensday.v1", ANY = /[?&]kidsany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  const BOOTHS = { balloon: ["🎈", ["풍선 부스", "Balloon booth"]], face: ["🎨", ["얼굴 그림 부스", "Face-painting booth"]], bubble: ["🧼", ["비눗방울 부스", "Bubble booth"]], candy: ["🍭", ["솜사탕 부스", "Cotton-candy booth"]] };
  // 아이: 이름, 첫마디, 부스, 부스 단서 둘(두 번째는 틀린 뒤), 어른 셋, 정답 번호, 어른 단서 둘
  const KIDS = [
    { id: "seoa", n: ["다섯 살 서아", "Five-year-old Seoa"], hi: ["\"아빠가... 아빠가 없어졌어...\" 파란 모자를 쓴 아이가 울음을 꾹 참고 있다.", "\"Daddy... Daddy's gone...\" A kid in a blue cap is trying hard not to cry."],
      booth: "candy", bh: [["\"아빠가 달달한 거 사 온다고 했어.\"", "\"Daddy said we'd get something sweet.\""], ["\"구름 같은 거. 분홍색.\"", "\"The cloud thing. The pink one.\""]],
      adults: [["줄무늬 셔츠에 유모차를 민 어른", "An adult in a striped shirt pushing a stroller"], ["파란 모자에 솜사탕 두 개를 든 어른", "An adult in a blue cap holding two cotton candies"], ["선글라스 낀 채 휴대폰만 보는 어른", "An adult in sunglasses glued to their phone"]], ans: 1,
      ah: [["\"아빠 모자 파래. 내 거랑 똑같아.\"", "\"Daddy's hat is blue. Same as mine.\""], ["\"아빠는 손이 두 개라서 두 개 들 수 있어.\"", "\"Daddy has two hands so Daddy can hold two.\""]] },
    { id: "jun", n: ["여섯 살 준이", "Six-year-old Jun"], hi: ["\"엄마 찾는 중이에요. 저 안 울어요.\" 아이 눈이 빨갛다.", "\"I'm looking for my mom. I'm not crying.\" The kid's eyes are red."],
      booth: "face", bh: [["\"엄마가 나 호랑이 해 준다고 줄 섰어.\"", "\"Mom was in line to make me a tiger.\""], ["\"얼굴에 물감 칠하는 데.\"", "\"Where they paint your face.\""]],
      adults: [["얼굴에 나비를 그린 어른", "An adult with a butterfly painted on their face"], ["노란 가방을 메고 두리번거리는 어른", "An adult with a yellow bag, looking around anxiously"], ["아기를 안고 줄 선 어른", "An adult in line holding a baby"]], ans: 1,
      ah: [["\"엄마 가방 노란색이야. 바나나 색.\"", "\"Mom's bag is yellow. Banana yellow.\""], ["\"엄마는 지금 나 찾고 있을 거야.\"", "\"Mom must be looking for me right now.\""]] }
  ];
  let S = { years: {}, n: 0, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || { year: 2026, month: 3, date: 2 }, h = () => K.clock?.hour ?? 12;
    const isDay = () => ANY || (cal().month === 5 && cal().date === 5);
    const openNow = () => ANY || (isDay() && h() >= 10 && h() < 17);
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const kid = () => KIDS[cal().year % KIDS.length];
    const done = () => !!S.years[cal().year];
    const cur = () => (S.cur && S.cur.year === cal().year ? S.cur : (S.cur = { year: cal().year, step: 0, miss: 0, bmiss: 0, amiss: 0 }));
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.kid_balloon) K.bag.ITEMS.kid_balloon = { ic: "🎈", n: ["아이가 준 풍선", "Balloon from a kid"], price: 0, buff: 10, d: ["\"이거 언니(형) 줄게.\" 보면 10분 동안 XP +10%.", "\"You can have this.\" +10% XP for 10 min."] }; };
    setTimeout(reg, 0);

    function booth(k) {
      if (done() || !openNow() || !near() || !BOOTHS[k]) return null;
      const c = cur(); if (c.step !== 0) return null;
      if (k !== kid().booth) { c.miss++; c.bmiss++; save(); return { ok: false }; }
      c.step = 1; save(); return { ok: true };
    }
    function parent(i) {
      if (done() || !openNow() || !near()) return null;
      const c = cur(); if (c.step !== 1) return null;
      if (i !== kid().ans) { c.miss++; c.amiss++; save(); return { ok: false }; }
      S.years[cal().year] = { miss: c.miss }; S.n++; S.cur = null; save();
      reg(); K.bag?.add?.("kid_balloon", 1);
      K.life?.add?.("fun", 15); K.clock?.advance?.(30 + c.miss * 15);
      K.rpg?.addXP?.(Math.max(30, 80 - c.miss * 15), L("어린이날 미아 찾기", "Reuniting a lost child"));
      K.emit("kidFound", { kid: kid().id, miss: c.miss, year: cal().year });
      return { ok: true, miss: c.miss };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!isDay() || done() || (!ANY && h() >= 17)) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      return { ic: "🎈", color: "#ff99c8", t: L("어린이날 광장 잔치", "Children's Day plaza festival"), m: L(`${pname()} 광장, 10~17시`, `Plaza in ${pname()}, 10:00-17:00`), x: q?.x, z: q?.z, place: pname(), later: !openNow() };
    });

    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "childrensday"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🎈 어린이날 광장", "🎈 Children's Day plaza"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (done()) { parts.push(el("p", null, L("올해 어린이날엔 아이를 부모 품에 돌려줬어요.", "This Children's Day, you reunited a kid with their parent."))); return fin(); }
      if (!openNow() || !near()) { parts.push(el("p", null, L(`5월 5일 10~17시, ${pname()} 광장에서 열어요.`, `Open this on May 5, 10:00-17:00, at the plaza in ${pname()}.`))); return fin(); }
      const k = kid(), c = cur();
      parts.push(el("p", null, L(`풍선과 비눗방울 사이로 ${P(k.n)}가 혼자 서 있다.`, `${P(k.n)} stands alone among the balloons and bubbles.`)), el("p", "say", P(k.hi)));
      if (c.step === 0) {
        if (c.bmiss) parts.push(el("p", "sub", L("부스를 한 바퀴 돌았는데 아이가 고개를 저었다. 그러다 뭔가 떠올린 얼굴이다.", "You circled that booth, but the kid shook their head. Then something seems to come back to them.")));
        for (let j = 0; j <= Math.min(1, c.bmiss); j++) parts.push(el("p", "say", P(k.bh[j])));
        parts.push(el("p", "sub", L("어느 부스로 데려가 볼까?", "Which booth should you try?")));
        for (const b of Object.keys(BOOTHS)) { const o = BOOTHS[b]; const x = btn(`${o[0]} ${P(o[1])}`, () => { const r = booth(b); if (!r) return; open(); }); x.dataset.booth = b; x.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(x); }
      } else {
        parts.push(el("p", "sub", L(`${P(BOOTHS[k.booth][1])}에 왔다. 근처 어른 셋 가운데 누굴까?`, `You reach the ${P(BOOTHS[k.booth][1]).toLowerCase()}. Which of these three adults?`)));
        if (c.amiss) parts.push(el("p", "sub", L("\"그 사람 아니야!\" 아이가 손을 잡아끈다.", "\"Not them!\" The kid tugs your hand.")));
        for (let j = 0; j <= Math.min(1, c.amiss); j++) parts.push(el("p", "say", P(k.ah[j])));
        k.adults.forEach((a, i) => { const x = btn(P(a), () => { const r = parent(i); if (!r) return; if (!r.ok) return open(); const p = el("div"); p.id = "childrensday-done"; p.append(el("p", "say", L("어른이 달려와 아이를 꼭 안는다. \"고맙습니다, 정말 고맙습니다.\"", "The adult rushes over and hugs the kid tight. \"Thank you, thank you so much.\"")), el("p", "sub", L("아이가 손에 쥔 풍선을 내민다. \"이거 가져.\"", "The kid holds out their balloon. \"Take this.\"")), el("p", "sub", r.miss ? L(`헤맨 횟수 ${r.miss}번`, `Wrong guesses: ${r.miss}`) : L("한 번에 찾았다!", "Found them on the first try!"))); open(p); }); x.dataset.adult = i; x.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(x); });
      }
      fin();
    }
    K.childrensDay = { open, booth, parent, kid, get state() { return S; } };
  });
})();
