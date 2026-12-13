/* campus-scifest.js: 🧪 대전 과학 축제 부스 봉사. 해마다 10월 14~18일, 도룡 신성 동네(엑스포 쪽 400m) 10~17시.
   - 학교 부스에서 체험 하나를 맡아 아이들 질문 넷에 답한다. 대답 셋 가운데 쉬운 말로 맞게 설명한 것이 좋은 대답(전문 용어만 늘어놓거나 틀린 말은 아님).
   - 좋은 대답 셋 이상이면 "설명왕" 스티커가 붙고 XP 80, 아니면 XP 30. 친구와 같이 부스를 지키면 +3.
   - 축제 기간 하루 한 번. 다섯 날 중 세 번 부스를 지키면 축제 기념 배지.
   이벤트 sciFest {good, mate, n, booth}
   API: KRPG.sciFest = {open(), on(), start(booth, mate), answer(i), state, run}  저장 "kaist.scifest.v1"  끄기 ?scifest=0, 시험 ?scifestany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]scifest=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.scifest.v1", ANY = /[?&]scifestany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 부스: [아이콘, 이름, 질문 넷 [아이 질문, 대답 셋 [글, 좋은가]]]
  const BOOTHS = {
    slime: ["🟢", ["말랑 슬라임 만들기", "Make squishy slime"], [
      [["\"왜 손으로 누르면 딱딱하고 천천히 하면 흘러요?\"", "\"Why is it hard when I squeeze but runny when I go slow?\""], [[["빨리 누르면 안의 실 같은 알갱이가 엉켜서 버티고, 천천히 하면 풀려서 흘러.", "Squeeze fast and the stringy bits inside tangle and push back. Go slow and they slide apart."], 1], [["비뉴턴 유체의 전단 농화 현상이야.", "It's shear thickening in a non-Newtonian fluid."], 0], [["마법 가루를 넣어서 그래.", "Because we added magic powder."], 0]]],
      [["\"슬라임은 물이에요, 고체예요?\"", "\"Is slime a liquid or a solid?\""], [[["둘 다 조금씩이야. 그래서 재밌는 거야.", "A little of both. That's what makes it fun."], 1], [["고체야.", "A solid."], 0], [["점탄성체라고 해.", "It's called a viscoelastic material."], 0]]],
      [["\"색깔은 어떻게 넣어요?\"", "\"How do you add color?\""], [[["물감을 아주 조금 섞으면 돼. 많이 넣으면 손에 묻어.", "Mix in a tiny bit of paint. Too much and it gets on your hands."], 1], [["빛의 굴절이야.", "It's light refraction."], 0], [["원래 초록색이야.", "It's always green."], 0]]],
      [["\"집에서도 만들 수 있어요?\"", "\"Can I make it at home?\""], [[["어른이랑 같이 하면 돼. 눈에 들어가지 않게 조심하고.", "Yes, with a grown-up. Just keep it away from your eyes."], 1], [["안 돼, 연구실에서만 돼.", "No, only in a lab."], 0], [["붕산 농도를 4%로 맞춰.", "Set the borax concentration to 4%."], 0]]]
    ]],
    robot: ["🤖", ["줄 따라가는 로봇", "Line-following robot"], [
      [["\"로봇이 어떻게 검은 줄을 봐요?\"", "\"How does the robot see the black line?\""], [[["밑에 작은 불빛이랑 눈이 있어서, 검은색은 빛을 덜 돌려보내는 걸 알아채.", "There's a little light and eye underneath. Black bounces back less light, so it can tell."], 1], [["적외선 반사형 포토 인터럽터로 감지해.", "It uses a reflective IR photo-interrupter."], 0], [["로봇은 다 알아.", "Robots just know."], 0]]],
      [["\"줄이 끊기면 어떻게 돼요?\"", "\"What if the line breaks?\""], [[["길을 잃고 멈추거나 빙글빙글 돌아. 그래서 다시 찾는 규칙을 넣어 줘야 해.", "It gets lost and stops or spins. So we have to teach it a rule for finding the line again."], 1], [["PID 제어 게인을 바꾸면 돼.", "Just retune the PID gains."], 0], [["줄이 안 끊겨.", "The line never breaks."], 0]]],
      [["\"로봇도 배고파요?\"", "\"Does the robot get hungry?\""], [[["배터리가 밥이야. 다 떨어지면 느려지다가 멈춰.", "The battery is its food. When it runs out, it slows down and stops."], 1], [["아니, 로봇은 기계야.", "No, it's a machine."], 0], [["리튬 이온 셀의 전압 강하 때문이야.", "That's lithium-ion cell voltage drop."], 0]]],
      [["\"저도 로봇 만들 수 있어요?\"", "\"Can I build a robot too?\""], [[["그럼! 오늘 여기서 순서를 바꿔 보는 것부터가 로봇 만들기야.", "Of course! Changing its steps here today is already robot building."], 1], [["대학원 가야 돼.", "You need grad school."], 0], [["코딩부터 3년 배워야 돼.", "Learn coding for three years first."], 0]]]
    ]],
    stars: ["🌌", ["종이 별자리판", "Paper star wheel"], [
      [["\"별은 왜 낮에 안 보여요?\"", "\"Why can't we see stars in the daytime?\""], [[["낮에도 있는데 해가 너무 밝아서 가려져. 손전등 옆 반딧불이처럼.", "They're there, but the sun is so bright it hides them. Like a firefly next to a flashlight."], 1], [["대기의 레일리 산란 때문이야.", "Because of Rayleigh scattering."], 0], [["낮엔 별이 자러 가.", "Stars go to sleep in the day."], 0]]],
      [["\"북극성이 제일 밝아요?\"", "\"Is the North Star the brightest?\""], [[["아니, 더 밝은 별도 많아. 대신 늘 북쪽 같은 자리에 있어서 길잡이야.", "No, plenty are brighter. But it stays in the north, so it's a great guide."], 1], [["응, 제일 밝아.", "Yes, the brightest."], 0], [["겉보기 등급이 2등급 정도야.", "Its apparent magnitude is about 2."], 0]]],
      [["\"별자리는 누가 정했어요?\"", "\"Who decided the constellations?\""], [[["옛날 사람들이 별을 이어 그림을 상상했어. 나라마다 다른 그림도 있어.", "People long ago connected the dots and imagined pictures. Different places drew different ones."], 1], [["국제천문연맹이 88개로 정했어.", "The IAU fixed 88 of them."], 0], [["별들이 스스로 모였어.", "The stars grouped themselves."], 0]]],
      [["\"이 판은 왜 돌려요?\"", "\"Why do we turn this wheel?\""], [[["날짜랑 시간에 맞추면 오늘 밤 하늘이 보여. 지구가 돌아서 하늘도 도는 거야.", "Line up the date and time and you see tonight's sky. The Earth turns, so the sky turns too."], 1], [["적경과 적위를 맞추는 거야.", "It aligns right ascension and declination."], 0], [["그냥 재밌으라고.", "Just for fun."], 0]]]
    ]]
  };
  const BK = Object.keys(BOOTHS);
  const FROM = [10, 14], TO = [10, 18];
  let S = { last: -1, n: 0, best: 0, badge: 0, years: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, years: o.years || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 13;
    const cal = () => K.clock?.calendar || { year: 2026, month: 3, date: 2 };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 400); };
    const inWin = () => { const c = cal(), v = c.month * 100 + c.date; return v >= FROM[0] * 100 + FROM[1] && v <= TO[0] * 100 + TO[1]; };
    const on = () => ANY || (inWin() && h() >= 10 && h() < 17);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.scifest_badge) K.bag.ITEMS.scifest_badge = { ic: "🧪", n: ["과학 축제 봉사 배지", "Science festival volunteer badge"], price: 0, buff: 10, d: ["과학 축제 부스를 세 번 지킨 배지. 보면 10분 동안 XP +10%", "For staffing the festival booth three times. +10% XP for 10 min"] }; };
    setTimeout(reg, 0);
    let R = null;
    function start(booth, mate) {
      if (R || !BOOTHS[booth] || S.last === d() || !near() || !on()) return null;
      if (mate && !friends().includes(mate)) mate = null;
      R = { booth, mate: mate || null, q: 0, good: 0 };
      return R;
    }
    function answer(i) {
      if (!R) return null;
      const B = BOOTHS[R.booth], q = B[2][R.q], a = q && q[1][i]; if (!a) return null;
      if (a[1]) R.good++;
      R.q++; K.clock?.advance?.(25);
      if (R.q < B[2].length) return { good: !!a[1] };
      const r = R; R = null;
      const y = cal().year || 0, star = r.good >= 3;
      S.last = d(); S.n++; S.best = Math.max(S.best, r.good); S.years[y] = (S.years[y] || 0) + 1;
      let badge = false;
      if (S.years[y] === 3) { badge = true; S.badge++; reg(); K.bag?.add?.("scifest_badge", 1); }
      save();
      K.rpg?.addXP?.(star ? 80 : 30, L("과학 축제 부스", "Science festival booth"));
      K.life?.add?.("social", 15); K.life?.add?.("energy", -15);
      if (r.mate) K.bonds?.add?.(r.mate, 3, "sciFest");
      const ev = { good: r.good, mate: r.mate, n: S.n, booth: r.booth, star, badge };
      K.emit("sciFest", ev);
      return { good: !!a[1], end: ev };
    }
    let dialog = null, pick = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "scifest"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🧪 대전 과학 축제", "🧪 Daejeon Science Festival"))];
      if (last) parts.push(last);
      if (R) {
        const B = BOOTHS[R.booth], q = B[2][R.q];
        parts.push(el("p", "sub", L(`${B[0]} ${B[1][0]} 부스, 질문 ${R.q + 1}/4`, `${B[0]} ${B[1][1]} booth, question ${R.q + 1}/4`)));
        parts.push(el("p", null, L("꼬마 손님이 손을 번쩍 든다. ", "A little visitor shoots a hand up. ") + P(q[0])));
        const ord = [0, 1, 2], rr = mix(d() + ":sf:" + R.booth + R.q);
        for (let i = 2; i > 0; i--) { const j = (rr >>> (i * 4)) % (i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
        ord.forEach(i => { const a = q[1][i]; const b = btn(P(a[0]), () => { const r = answer(i); if (!r) return; if (!r.end) return open(el("p", "say", r.good ? L("아이 눈이 반짝인다. \"아하!\"", "The kid's eyes light up. \"Ohh!\"") : L("아이가 고개를 갸웃한다.", "The kid tilts their head."))); const e = r.end, box = el("div"); const p = el("p", "say", e.star ? L(`좋은 대답 ${e.good}/4. 부스 선배가 "설명왕" 스티커를 붙여 줬다.`, `${e.good}/4 good answers. A senior sticks an "Explainer" badge on you.`) : L(`좋은 대답 ${e.good}/4. 쉬운 말로 설명하는 게 제일 어렵다.`, `${e.good}/4 good answers. Explaining simply is the hardest part.`)); p.id = "sf-done"; box.append(p); if (e.badge) box.append(el("p", null, L("🧪 축제 봉사 배지를 받았어요!", "🧪 You got the festival volunteer badge!"))); if (e.mate) box.append(el("p", null, L(`${nm(e.mate)}: "애들 질문이 시험보다 어렵다."`, `${nm(e.mate)}: "Kids' questions are harder than exams."`))); open(box); }); b.dataset.ans = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; parts.push(b); });
      } else if (S.last === d()) parts.push(el("p", null, L("오늘 부스는 다른 학생이 이어서 맡았어요.", "Someone else has the booth for the rest of today.")));
      else if (!ANY && !inWin()) parts.push(el("p", null, L("과학 축제는 해마다 10월 14~18일에 엑스포 쪽에서 열려요.", "The science festival runs October 14-18 every year by the Expo park.")));
      else if (!near()) parts.push(el("p", null, L(`${pname()} 엑스포 쪽 축제장에서 열어요. 10~17시.`, `Open this at the festival grounds near ${pname()}. 10:00-17:00.`)));
      else if (!on()) parts.push(el("p", null, L("부스는 10~17시에 열어요.", "Booths are open 10:00-17:00.")));
      else {
        parts.push(el("p", null, L("학교 부스에 체험이 셋. 하나를 맡아 아이들 질문에 답해요. 어려운 말보다 쉬운 말이 이긴대요.", "The school booth has three activities. Take one and answer kids' questions. Simple words beat big ones.")));
        parts.push(el("p", "sub", L(`올해 부스 ${S.years[cal().year || 0] || 0}/3번`, `Booth shifts this year: ${S.years[cal().year || 0] || 0}/3`)));
        const fs = friends();
        if (fs.length) {
          const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
          for (const id of fs.slice(0, 6)) { const b = btn(`${pick === id ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { pick = pick === id ? null : id; open(); }); b.dataset.mate = id; fb.append(b); }
          parts.push(fb);
        }
        for (const k of BK) { const B = BOOTHS[k]; const b = btn(`${B[0]} ${P(B[1])}`, () => { if (start(k, pick)) { pick = null; open(); } }); b.dataset.booth = k; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b); }
      }
      frame(parts);
    }
    K.sciFest = { open, on, start, answer, get state() { return S; }, get run() { return R; } };
  });
})();
