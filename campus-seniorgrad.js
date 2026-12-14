/* campus-seniorgrad.js: 💐 친한 선배의 졸업식. 2월 20일 10~15시 대강당(E15) 200m. 2월 14일부터 준비.
   - 선배: 만난 적 있고 우정 2단계(40점) 이상인 졸업반 선배(자전거, 수영, 낚시, 필름 카메라, 통기타, 스케치북) 가운데 가장 친한 사람. 해마다 한 명, 한 번씩.
   - 준비(2/14~20): 선배가 요즘 한 말 두 마디를 보고 꽃다발 넷(생화, 비누꽃, 사탕 꽃다발, 작은 화분) 가운데 하나를 산다.
   - 졸업식 날: 학사모 쓴 선배와 캠퍼스 사진 자리 여섯 가운데 셋을 차례로 돈다. 그 선배와 그 자리 근처에서 함께한 일(우정 기록)이 있으면 추억 사진이 된다.
   - 선배는 대전에 남는다(대학원, 연구소). 끝나고 선배 우정 +3, 추억 자리마다 +1, 꽃이 맞으면 +2(why seniorgrad).
   이벤트 seniorGrad {who, flowerOk, mem, first}
   API: KRPG.seniorGrad = {open(), who(), buy(k), start(), pick(spot), cur(), SENIORS, SPOTS, FLOWERS, state}  저장 "kaist.seniorgrad.v1"  끄기 ?seniorgrad=0, 시험 ?seniorgradany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]seniorgrad=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.seniorgrad.v1", ANY = /[?&]seniorgradany=1\b/.test(location.search);
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const FLOWERS = [["🌷", ["생화 꽃다발", "Fresh bouquet"], 25000], ["🧼", ["비누꽃 꽃다발", "Soap-flower bouquet"], 20000], ["🍭", ["사탕 꽃다발", "Candy bouquet"], 15000], ["🪴", ["작은 화분", "Small potted plant"], 18000]];
  // 선배: 좋아할 꽃, 요즘 한 말 둘
  const SENIORS = {
    fixer: [3, ["\"자전거만 고치다 보니 이제 뭔가 키워 보고 싶어.\"", "\"All I do is fix bikes. I want to grow something for a change.\""], ["\"생화는 사흘이면 시들잖아. 그게 좀 아쉽더라.\"", "\"Fresh flowers wilt in three days. That always bugs me.\""]],
    swimmer: [2, ["\"졸업식 날 아침은 분명 못 먹고 나갈 거야.\"", "\"I'm definitely skipping breakfast on graduation morning.\""], ["\"수영 끝나면 단 게 그렇게 당기더라.\"", "\"After a swim I always crave something sweet.\""]],
    angler: [1, ["\"오래 두고 보는 물건이 좋아. 낚싯대도 십 년째야.\"", "\"I like things that last. My rod's ten years old.\""], ["\"봄만 되면 꽃가루 때문에 재채기가 멈추질 않아.\"", "\"Every spring the pollen has me sneezing nonstop.\""]],
    photog: [0, ["\"사진엔 역시 진짜 꽃 색이 제일 잘 나와.\"", "\"Nothing photographs like real flower color.\""], ["\"졸업 사진은 필름으로 딱 한 롤만 찍을 거야.\"", "\"I'm shooting exactly one roll of film for graduation.\""]],
    busker: [2, ["\"노래하기 전엔 사탕 하나 물어야 목이 풀려.\"", "\"I need a candy before singing to loosen up my throat.\""], ["\"꽃은 들고 기타 치기가 애매하더라.\"", "\"Hard to play guitar holding flowers.\""]],
    sketcher: [3, ["\"그리려고 보면 꽃이 벌써 시들어 있어.\"", "\"By the time I sit down to draw, the flowers have wilted.\""], ["\"창가에 초록색 하나 있으면 작업이 잘 돼.\"", "\"I work better with something green on the windowsill.\""]]
  };
  // 사진 자리: 그 근처에서 함께하는 일(우정 기록 why)
  const SPOTS = {
    pond: ["🦆", ["오리연못", "Duck Pond"], ["timecapsule", "goosetalk", "bigfish", "umbrellawalk", "catcensus", "favroute", "snowball"]],
    library: ["📚", ["도서관 계단", "Library steps"], ["returnslip", "shelfphoto", "menuprophecy", "sleepplan", "wakecall", "firstclass", "sugang", "tacoffee"]],
    field: ["⚽", ["대운동장", "Main field"], ["football", "hoops", "talkrun", "friendrun", "gym", "swimbreath"]],
    stage: ["🎭", ["노천극장", "Open-air theater"], ["thirdstep", "cheer", "citysong", "cuesheet", "festposter", "foodbooth", "djbooth"]],
    lab: ["🔬", ["연구동 앞", "Outside the labs"], ["urpconf", "safetywalk", "paperplane", "bughunt", "pivot18", "satpass", "stockday", "blend"]],
    dorm: ["🏠", ["기숙사 앞 벤치", "Dorm bench"], ["nightorder", "hotpot", "summer", "nightround", "bikefix", "softghost", "typhoon", "hangout"]]
  };
  let S = { done: {}, n: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, done: o.done || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 12, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const prep = () => ANY || (cal().month === 2 && cal().date >= 14 && cal().date <= 20);
    const today = () => ANY || (cal().month === 2 && cal().date === 20 && h() >= 10 && h() < 15);
    const near = () => { if (ANY) return true; const p = K.player?.pos, B = (K.buildings || []).find(B => B.b?.d === "E15"); return !!p && !!B && Math.hypot(B.c[0] - p.x, B.c[1] - p.z) < 200; };
    function who() {
      if (S.cur) return S.cur.who;
      const yr = cal().year || 0;
      if (Object.values(S.done).some(x => x.year === yr) && !ANY) return null;
      const c = Object.keys(SENIORS).filter(id => K.specials?.state?.met?.[id] && !S.done[id] && !K.abroad?.away?.(id) && (K.bonds?.score?.(id) || 0) >= 40).sort((a, b) => (K.bonds?.score?.(b) || 0) - (K.bonds?.score?.(a) || 0));
      return c[0] || null;
    }
    const ensure = () => { if (S.cur || !prep()) return S.cur; const id = who(); if (!id) return null; S.cur = { who: id, year: cal().year || 0, flower: null, spots: [], started: false }; save(); return S.cur; };
    function buy(k) {
      const c = ensure(); if (!c || c.started || c.flower != null || !FLOWERS[k]) return null;
      if (K.wallet && !K.wallet.spend(FLOWERS[k][2], L("졸업 꽃다발", "Graduation bouquet"))) return false;
      c.flower = k; save(); return true;
    }
    function start() { const c = ensure(); if (!c || c.started || !today() || !near()) return null; c.started = true; save(); return c; }
    const mem = (id, spot) => { const acts = K.friendLog?.entry?.(id)?.acts || []; return SPOTS[spot][2].map(w => [w, (acts.find(a => a[0] === w) || [0, 0])[1]]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1])[0]?.[0] || null; };
    function pick(spot) {
      const c = S.cur; if (!c || !c.started || !SPOTS[spot] || c.spots.some(s => s.spot === spot) || c.spots.length >= 3) return null;
      const m = mem(c.who, spot); c.spots.push({ spot, m }); save();
      if (c.spots.length >= 3) return end();
      return { m };
    }
    function end() {
      const c = S.cur; S.cur = null; S.n++;
      const flowerOk = c.flower === SENIORS[c.who][0], m = c.spots.filter(s => s.m).length, first = S.n === 1;
      S.done[c.who] = { year: c.year, flowerOk, mem: m }; S.last = { day: d(), who: c.who, flower: c.flower, flowerOk, spots: c.spots }; save();
      K.bonds?.add?.(c.who, 3 + m + (flowerOk ? 2 : 0), "seniorgrad");
      K.clock?.advance?.(120);
      K.rpg?.addXP?.(50 + m * 20 + (flowerOk ? 30 : 0), L("선배 졸업식", "Senior's graduation"));
      K.emit("seniorGrad", { who: c.who, flowerOk, mem: m, first });
      return { done: true, flowerOk, mem: m };
    }
    const cur = () => S.cur;

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "seniorgrad"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("💐 선배 졸업식", "💐 A senior's graduation")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const actName = w => { const n = K.friendLog?.NAMES?.[w]; return n ? P(n[1]) : w; };
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const c = ensure();
      if (!c) {
        parts.push(el("p", "sub", L(`졸업 축하한 선배 ${S.n}명`, `${S.n} seniors celebrated`)));
        if (S.last) parts.push(el("p", null, L(`${nm(S.last.who)}, 학사모 사진은 지금도 휴대폰 첫 화면에 있다.`, `${nm(S.last.who)}: that cap-and-gown photo is still your lock screen.`)));
        parts.push(el("p", null, L("2월 20일은 졸업식. 친한 졸업반 선배가 있으면 2월 14일부터 준비할 수 있어요.", "Graduation is Feb 20. If you're close to a graduating senior, prep starts Feb 14.")));
        return frame(parts);
      }
      const sr = SENIORS[c.who];
      parts.push(el("p", null, L(`이번 졸업식 주인공은 ${nm(c.who)}. 대전에 남아 연구소에 간다고 한다.`, `This year's graduate: ${nm(c.who)}, staying in Daejeon for a research job.`)));
      if (!c.started) {
        parts.push(el("p", "sub", L("요즘 선배가 한 말:", "Things they've said lately:")));
        parts.push(el("p", "letter", P(sr[1])), el("p", "letter", P(sr[2])));
        if (c.flower == null) {
          parts.push(el("p", null, L("꽃다발을 골라요.", "Pick a bouquet.")));
          FLOWERS.forEach((f, k) => { const b = btn(`${f[0]} ${P(f[1])} (${K.wallet?.won?.(f[2]) || f[2]})`, () => { const r = buy(k); note = r === false ? L("잔액이 모자라요.", "Not enough money.") : L(`${P(f[1])}을 샀다. 졸업식 날까지 잘 숨겨 둔다.`, `Bought the ${P(f[1]).toLowerCase()}. Hidden away until the big day.`); open(); }); b.dataset.flower = k; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b); });
        } else parts.push(el("p", null, `${FLOWERS[c.flower][0]} ` + L(`${P(FLOWERS[c.flower][1])} 준비 완료.`, `${P(FLOWERS[c.flower][1])} ready.`)));
        if (!today()) parts.push(el("p", null, L("졸업식은 2월 20일 10~15시, 대강당(E15).", "The ceremony is Feb 20, 10:00-15:00, at the auditorium (E15).")));
        else if (!near()) parts.push(el("p", null, L("대강당(E15) 앞으로 가요. 선배가 학사모를 쓰고 기다린다.", "Head to the auditorium (E15). They're waiting in cap and gown.")));
        else { const b = btn(L("🎓 선배 만나기", "🎓 Meet them"), () => { start(); note = c.flower == null ? L("빈손이다. 선배가 웃는다. \"와 준 게 선물이지.\"", "Empty-handed. They laugh. \"You showing up is the gift.\"") : c.flower === sr[0] ? L(`${FLOWERS[c.flower][0]} 꽃다발을 받은 선배 눈이 커진다. "어떻게 알았어?"`, `Their eyes go wide at the ${FLOWERS[c.flower][0]}. "How did you know?"`) : L(`${FLOWERS[c.flower][0]} "고마워!" 선배가 받아 들고 웃는다.`, `${FLOWERS[c.flower][0]} "Thanks!" They take it with a smile.`); open(); }); b.dataset.go = "1"; parts.push(b); }
        return frame(parts);
      }
      parts.push(el("p", null, L(`사진 찍을 자리 ${c.spots.length + 1}/3. 어디로 갈까?`, `Photo spot ${c.spots.length + 1}/3. Where to?`)));
      for (const s of c.spots) parts.push(el("p", "sub", `${SPOTS[s.spot][0]} ${P(SPOTS[s.spot][1])}: ` + (s.m ? L(`${actName(s.m)} 이야기를 하며 한 장`, `one shot, talking about ${actName(s.m)}`) : L("예쁜 배경으로 한 장", "a nice backdrop shot"))));
      for (const [k, v] of Object.entries(SPOTS)) {
        if (c.spots.some(s => s.spot === k)) continue;
        const b = btn(`${v[0]} ${P(v[1])}`, () => { const z = pick(k); if (!z) return; const m = z.done ? c.spots[c.spots.length - 1]?.m : z.m; note = (m ? L(`"여기서 ${actName(m)} 했던 거 기억나?" 선배가 웃다가 잠깐 조용해진다. 찰칵.`, `"Remember ${actName(m)} here?" They laugh, then go quiet for a second. Click.`) : L("\"여기 배경 좋다.\" 찰칵.", "\"Nice backdrop.\" Click.")) + (z.done ? " " + L(`졸업식 끝. 추억 사진 ${z.mem}장.`, `Ceremony over. ${z.mem} memory photos.`) : ""); open(); });
        b.dataset.spot = k; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b);
      }
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (ANY || !prep()) return null;
      const c = S.cur || (who() ? { who: who(), flower: null } : null); if (!c) return null;
      if (today()) return { ic: "🧑‍🎓", color: "#f2c6de", t: L(`${nm(c.who)} 졸업식`, `${nm(c.who)}'s graduation`), m: L("대강당 10~15시", "Auditorium 10-15"), go: open, urgent: true };
      if (c.flower == null) return { ic: "🧑‍🎓", color: "#f2c6de", t: L("선배 졸업 꽃다발 고르기", "Pick a graduation bouquet"), m: L("2월 20일 졸업식", "Graduation Feb 20"), go: open, later: true };
      return null;
    });
    K.seniorGrad = { open, who, buy, start, pick, cur, SENIORS, SPOTS, FLOWERS, get state() { return S; } };
  });
})();