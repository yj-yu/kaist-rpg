/* campus-homecoming.js: 🧳 명절 귀성 버스. 추석과 설 연휴 전날 고향 가는 고속버스를 탄다.
   - 연휴 14일 전 10시에 예매가 열린다(휴대폰 🎫 앱). 출발 시각 넷(8, 12, 16, 20시). 이른 차일수록 빨리 팔린다: 열린 뒤 게임 시간이 지날수록 남은 자리가 준다.
   - 연휴 전날 그 시각부터 한 시간 안에 용전, 가양 터미널(yongjeon-gayang 300m)에 가면 탄다. 놓치면 표는 날아간다(돈은 돌려받지 못함).
   - 버스 안에서 한 장면, 집에서 저녁 한 장면(엄마, 아빠가 묻는다. 친구 사귀었냐는 물음엔 실제 친한 친구 수로 대답). 대전 기념품을 하나라도 모았으면 챙겨 가 선물.
   - 다음 날 18시에 터미널로 돌아온다. 엄마 반찬통 셋이 가방에(친구에게 나눠 줄 수 있다).
   - 날짜: 추석 2026-09-24, 2027-09-14, 설 2027-02-06, 2028-01-25(그 밖의 해는 9월 24일, 2월 6일). 표값 23000원.
   이벤트 homecoming {step: "ticket"|"board"|"home"|"miss", kind, slot, gift, n}
   API: KRPG.homecoming = {open(), next(), seats(slot), buy(slot), board(pick), dinner(pick), SLOTS, state}  저장 "kaist.homecoming.v1"  끄기 ?homecoming=0, 시험 ?homecomingany=1(자리 검사 끔) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]homecoming=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.homecoming.v1", ANY = /[?&]homecomingany=1\b/.test(location.search), PLACE = "yongjeon-gayang", FARE = 23000;
  const SLOTS = [8, 12, 16, 20];
  const BASE = [28, 32, 36, 40], RATE = [.5, .3, .18, .08]; // 예매 열리고 게임 1분마다 줄어드는 자리
  const DATES = { 2026: [[9, 24, "chuseok"]], 2027: [[2, 6, "seollal"], [9, 14, "chuseok"]], 2028: [[1, 25, "seollal"]] };
  const KIND = { chuseok: ["추석", "Chuseok"], seollal: ["설", "Lunar New Year"] };
  const RIDE = [
    [["창가에 기대 잔다", "Lean on the window and sleep"], ["눈 떠 보니 휴게소. 호두과자 냄새가 난다.", "You wake up at a rest stop. The air smells of walnut cakes."]],
    [["옆자리 할머니와 이야기한다", "Chat with the grandmother next to you"], ["할머니가 귤을 세 개나 쥐여 주셨다. 손주도 대학생이란다.", "Grandma presses three tangerines into your hands. Grandma's grandkid is in college too."]],
    [["밀린 강의를 본다", "Catch up on lecture videos"], ["두 강의를 봤다. 고속도로 위가 의외로 집중이 잘 된다.", "Two lectures done. The highway is oddly good for focus."]]
  ];
  const ASK = [
    [["엄마: \"얼굴이 반쪽이 됐네. 밥은 먹고 다니니?\"", "Mom: \"Your face got thin. Are you eating?\""],
      [[["학식 잘 먹어요", "I eat at the cafeteria"], ["\"그래도 집밥이 낫지.\" 밥 한 공기가 더 올라온다.", "\"Home cooking's still better.\" Another bowl of rice appears."]], [["야식도 먹어요", "Late-night snacks too"], ["\"그건 줄여.\" 웃으면서 반찬을 더 놓아 주신다.", "\"Cut back on those.\" Grandma laughs and adds more side dishes."]]]],
    [["아빠: \"친구는 좀 사귀었고?\"", "Dad: \"Made any friends?\""], null],
    [["엄마: \"학교는 재미있어?\"", "Mom: \"Is school fun?\""],
      [[["힘든데 재밌어요", "Hard, but fun"], ["\"그럼 됐다.\" 아빠가 고개를 끄덕인다.", "\"Then that's enough.\" Dad nods."]], [["솔직히 좀 지쳤어요", "Honestly, I'm a bit tired"], ["엄마가 등을 쓸어 준다. \"쉬어 가도 돼.\"", "Mom rubs your back. \"It's okay to slow down.\""]]]]
  ];
  let S = { key: null, slot: null, n: 0, stage: null, ride: null, gift: null, home: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, mins = () => Math.floor(K.clock?.minutes ?? 0);
    const cal = () => K.clock?.calendar || { year: 2026, month: 3, date: 2 };
    // 게임 날짜를 day 번호로: 오늘에서 달력 차이를 더한다
    const dayOf = (y, m, dt) => { const c = cal(); return d() + Math.round((Date.UTC(y, m - 1, dt) - Date.UTC(c.year, c.month - 1, c.date)) / 864e5); };
    function next() {
      const c = cal(), out = [];
      for (const y of [c.year, c.year + 1]) for (const [m, dt, k] of DATES[y] || [[2, 6, "seollal"], [9, 24, "chuseok"]]) out.push({ y, kind: k, start: dayOf(y, m, dt), key: `${y}-${k}` });
      return out.filter(x => x.start >= d()).sort((a, b) => a.start - b.start)[0] || null;
    }
    const opensAt = x => (x.start - 14) * 1440 + 600;
    function seats(slot) {
      const x = next(); if (!x) return 0;
      const t = mins() - opensAt(x); if (t < 0) return BASE[slot];
      return Math.max(0, Math.floor(BASE[slot] - t * RATE[slot]));
    }
    const isOpen = () => { const x = next(); return !!x && mins() >= opensAt(x) && d() < x.start - 1; };
    const mine = () => { const x = next(); return x && S.key === x.key ? x : null; };
    function buy(slot) {
      const x = next(); if (!x || !isOpen() || S.key === x.key || !(slot >= 0 && slot < 4) || seats(slot) <= 0) return null;
      if (K.wallet && !K.wallet.spend(FARE, L("귀성 버스표", "Holiday bus ticket"))) return null;
      S.key = x.key; S.slot = slot; S.stage = "ticket"; save();
      K.emit("homecoming", { step: "ticket", kind: x.kind, slot, gift: null, n: S.n });
      return { kind: x.kind, slot, day: x.start - 1 };
    }
    const nearT = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const canBoard = () => { const x = mine(); return !!x && S.stage === "ticket" && d() === x.start - 1 && h() >= SLOTS[S.slot] && h() < SLOTS[S.slot] + 1 && nearT(); };
    function pickGift() {
      const sv = K.bag?.state?.souv || {};
      return Object.keys(sv).find(k => sv[k]) || null;
    }
    function board(pick) {
      if (!canBoard() || !RIDE[pick]) return null;
      const x = mine(); S.stage = "home"; S.ride = pick;
      const g = pickGift();
      S.gift = g; save();
      if (pick === 2) K.rpg?.addXP?.(15, L("버스에서 강의", "Lectures on the bus"));
      K.emit("homecoming", { step: "board", kind: x.kind, slot: S.slot, gift: g, n: S.n });
      return { line: P(RIDE[pick][1]), gift: g };
    }
    const close2 = () => (K.specials?.list?.() || []).filter(s => s.met && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id);
    function dinner(picks) {
      const x = mine(); if (!x || S.stage !== "home") return null;
      S.stage = null; S.n++; S.home++; const kind = x.kind; save();
      // 다음 날 18시로
      const want = (x.start) * 1440 + 18 * 60; if (mins() < want) K.clock?.advance?.(want - mins());
      reg(); K.bag?.add?.("mom_banchan", 3);
      K.life?.add?.("hunger", 80); K.life?.add?.("social", 30); K.life?.add?.("energy", 40);
      K.rpg?.addXP?.(60, L("명절 귀성", "Holiday trip home"));
      K.emit("homecoming", { step: "home", kind, slot: S.slot, gift: S.gift, n: S.n, picks });
      return { kind, gift: S.gift, friends: close2().length };
    }
    function reg() { const I = K.bag?.ITEMS; if (I && !I.mom_banchan) I.mom_banchan = { ic: "🥡", n: ["엄마 반찬통", "Mom's side-dish container"], price: 0, hp: 50, d: ["집에서 싸 온 반찬. 체력 50 회복. 친구에게 나눠 줘도 좋다.", "Side dishes packed from home. Heals 50 HP. Nice to share with friends."] }; }
    setTimeout(reg, 0);
    // 놓침 판정
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      const x = mine(); if (!x || S.stage !== "ticket") return;
      if (d() > x.start - 1 || (d() === x.start - 1 && h() >= SLOTS[S.slot] + 1)) {
        S.stage = null; save();
        K.emit("homecoming", { step: "miss", kind: x.kind, slot: S.slot, gift: null, n: S.n });
        K.toast?.("🧳 " + L("귀성 버스가 떠났어요. 이번 명절은 기숙사에서. 엄마에게 영상 통화를 걸었다.", "The holiday bus left without you. This holiday's in the dorm. You video-call Mom."), true);
      } else if (d() === x.start - 1 && h() >= SLOTS[S.slot] - 1 && !S.warned) {
        S.warned = x.key; save();
        K.toast?.("🧳 " + L(`오늘 ${SLOTS[S.slot]}시 귀성 버스! 용전, 가양 터미널로 가요.`, `Holiday bus today at ${SLOTS[S.slot]}:00! Head to the Yongjeon-Gayang terminal.`), true);
      }
    });

    (K.goalHooks = K.goalHooks || []).push(() => {
      const x = next(); if (!x) return null;
      const m = mine();
      if (m && S.stage === "ticket" && d() === x.start - 1) return { ic: "🧳", color: "#ef8354", t: L(`귀성 버스 ${SLOTS[S.slot]}시`, `Holiday bus ${SLOTS[S.slot]}:00`), m: L("용전, 가양 터미널에서 타요", "Board at the Yongjeon-Gayang terminal"), go: () => open() };
      if (!m && isOpen() && d() >= x.start - 14) return { ic: "🎫", color: "#ef8354", t: L(`${P(KIND[x.kind])} 귀성 버스 예매`, `${P(KIND[x.kind])} bus tickets`), m: L("이른 차부터 팔려요", "Early buses sell out first"), go: () => open() };
      return null;
    });
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "homecoming"; document.body.append(dialog); }
      dialog.replaceChildren(el("h2", null, L("🧳 명절 귀성 버스", "🧳 Holiday bus home")), ...parts, btn(L("닫기", "Close"), () => dialog.close()));
      if (!dialog.open) dialog.showModal();
    }
    const md = day => { const c = cal(), t = new Date(Date.UTC(c.year, c.month - 1, c.date + (day - d()))); return L(`${t.getUTCMonth() + 1}월 ${t.getUTCDate()}일`, `${t.toLocaleString("en", { month: "short", timeZone: "UTC" })} ${t.getUTCDate()}`); };
    function homeScene() {
      const parts = [], picks = [];
      let i = 0;
      const step = () => {
        if (i >= ASK.length) { const r = dinner(picks); const box = el("div"); box.id = "homecoming-done";
          box.append(el("p", "say", L("하룻밤 자고, 엄마가 싸 준 반찬통 셋을 들고 다음 날 저녁 터미널에 내렸다.", "One night at home, then back at the terminal the next evening with three containers of Mom's side dishes.")));
          if (r?.gift) box.append(el("p", null, L("가져간 기념품을 드렸더니 냉장고 문에 붙여 두셨다.", "You gave them the souvenir you brought. It went straight onto the fridge door.")));
          box.append(el("p", "sub", L("🥡 엄마 반찬통 x3 (가방)", "🥡 Mom's side-dish container x3 (bag)")));
          return frame([box]); }
        const q = ASK[i], out = [el("p", "say", P(q[0]))];
        const opts = q[1] || (() => { const n = close2().length; return [[n ? L(`친한 친구 ${n}명 있어요`, `I've got ${n} close friend${n > 1 ? "s" : ""}`) : L("아직 찾는 중이에요", "Still looking"), n ? L(`"이름 좀 말해 봐." ${close2().slice(0, 3).map(id => K.specials?.info?.(id)?.name || id).join(", ")}… 아빠가 하나하나 따라 말한다.`, `"Tell me their names." ${close2().slice(0, 3).map(id => K.specials?.info?.(id)?.name || id).join(", ")}… Dad repeats each one.`) : L("\"천천히 사귀면 돼.\"", "\"Take your time.\"")]]; })();
        opts.forEach((o, k) => { const b = btn(Array.isArray(o[0]) ? P(o[0]) : o[0], () => { picks.push(k); i++; const r = el("p", null, Array.isArray(o[1]) ? P(o[1]) : o[1]); step(); dialog.querySelector("h2").after(r); }); b.dataset.ask = i; b.dataset.k = k; out.push(b); });
        frame(out);
      };
      step();
    }
    function open() {
      const x = next(), m = mine(), parts = [];
      if (!x) { parts.push(el("p", null, L("다가오는 명절이 없어요.", "No holidays coming up."))); return frame(parts); }
      if (m && S.stage === "home") return homeScene();
      if (m && S.stage === "ticket") {
        parts.push(el("p", null, L(`${P(KIND[x.kind])} 귀성 버스: ${md(x.start - 1)} ${SLOTS[S.slot]}시, 용전, 가양 터미널.`, `${P(KIND[x.kind])} bus: ${md(x.start - 1)} ${SLOTS[S.slot]}:00, Yongjeon-Gayang terminal.`)));
        if (canBoard()) RIDE.forEach((r, k) => { const b = btn(P(r[0]), () => { const o = board(k); if (!o) return open(); const box = el("div"); box.id = "homecoming-ride"; box.append(el("p", "say", o.line)); box.append(btn(L("🏠 집에 도착", "🏠 Arrive home"), () => homeScene())); frame([box]); }); b.dataset.ride = k; parts.push(b); });
        else parts.push(el("p", "sub", L("출발 시각부터 한 시간 안에 터미널(정류장 300m)에서 열면 타요.", "Open this at the terminal (within 300 m of the stop) within an hour of departure.")));
        return frame(parts);
      }
      if (m && !S.stage) { parts.push(el("p", null, L(`이번 ${P(KIND[x.kind])}은 이미 다녀왔어요(또는 버스를 놓쳤어요).`, `You've already done this ${P(KIND[x.kind])} (or missed the bus).`))); return frame(parts); }
      parts.push(el("p", null, L(`${P(KIND[x.kind])} 연휴 ${md(x.start)}. 귀성 버스 예매는 ${md(x.start - 14)} 10시에 열려요. 버스는 ${md(x.start - 1)}.`, `${P(KIND[x.kind])} holiday starts ${md(x.start)}. Bus tickets open ${md(x.start - 14)} at 10:00. The bus leaves ${md(x.start - 1)}.`)));
      if (isOpen()) {
        parts.push(el("p", "sub", L(`표값 ${FARE}원. 이른 차부터 빨리 팔려요.`, `Fare ₩${FARE.toLocaleString()}. Early buses sell out first.`)));
        SLOTS.forEach((t, k) => { const n = seats(k); const b = btn(L(`${t}시 출발 (남은 자리 ${n})`, `${t}:00 departure (${n} seats left)`), () => { if (buy(k)) open(); else open(); }); b.dataset.slot = k; b.disabled = n <= 0; parts.push(b); });
      }
      frame(parts);
    }
    K.homecoming = { open, next, seats, buy, board, dinner, isOpen, SLOTS, get state() { return S; } };
  });
})();
