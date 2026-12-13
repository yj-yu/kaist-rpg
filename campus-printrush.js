/* campus-printrush.js: 🖨️ 마감 직전 인쇄. 아흐레쯤마다 평일 아침 8시, "10시까지 종이로 내는 과제, 아직 출력을 안 했다!" 하고 시작한다.
   - 프린터 셋 가운데 하나로 걸어간다(30m). 도서관(줄이 길다, 사람당 3분), 기숙사 휴게실(종이가 자주 걸린다: 화면 안내를 읽고 순서대로 고치기),
     학과 건물 사무실(조교에게 부탁: 공손히 부탁하면 2분, 몰래 쓰면 혼나고 8분).
   - 출력하면 그날의 강의동(40m)에 10:00 전에 내면 제때 제출. 늦으면 감점(XP 적음). 하루 한 번, 12시가 지나면 끝(못 냄).
   - 줄 길이와 걸림 여부, 고치는 순서는 날마다 다르다(mix). 고치기에서 틀린 순서 한 번에 4분.
   이벤트 printRush {step: start|print|done, where, late, min}
   API: KRPG.printRush = {start(), at(kind), fix(order), ask(polite), submit(), jamOf(day), queueOf(day), FIX, state}  저장 "kaist.printrush.v1"  끄기 ?printrush=0, 시험 ?printrushany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]printrush=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.printrush.v1", ANY = /[?&]printrushany=1\b/.test(location.search), DUE = 10 * 60, GAP = 9;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 종이 걸림 고치기: 화면 안내 [안내 문구, 맞는 순서(단추 번호)]
  const STEPS = [["앞 덮개 열기", "Open the front cover"], ["뒤판 B 열기", "Open rear panel B"], ["걸린 종이 천천히 당기기", "Slowly pull out the jammed sheet"], ["토너 카트리지 빼기", "Remove the toner cartridge"], ["덮개 닫기", "Close the cover"], ["용지함 A 빼기", "Pull out tray A"]];
  const FIX = [
    [["용지 걸림: 뒤판 B. 토너는 건드리지 마세요.", "Paper jam: rear panel B. Do not touch the toner."], [1, 2, 4]],
    [["용지 걸림: 용지함 A 안쪽. 앞 덮개는 닫아 두세요.", "Paper jam: inside tray A. Keep the front cover closed."], [5, 2, 4]],
    [["용지 걸림: 토너 아래. 토너를 먼저 빼세요.", "Paper jam: under the toner. Remove the toner first."], [0, 3, 2]]
  ];
  const PLACES = { library: ["📚", ["도서관 프린터", "Library printer"]], dorm: ["🛏️", ["기숙사 휴게실 프린터", "Dorm lounge printer"]], office: ["🗂️", ["학과 사무실 프린터", "Department office printer"]] };
  let S = { day: -1, cur: null, n: 0, onTime: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const queueOf = day => 3 + mix("prq:" + day) % 5;           // 3~7명
  const jamOf = day => mix("prj:" + day) % 10 < 6 ? mix("prf:" + day) % FIX.length : -1; // 60% 걸림

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, mins = () => Math.floor(K.clock?.minutes ?? 600) % 1440;
    const wd = () => K.clock?.calendar?.weekday ?? 3;
    const byKind = k => (K.buildings || []).filter(b => b?.b?.k === k && b.c && b.b.d && (k !== "dorm" || (/관$/.test(b.b.n || "") && !/지원/.test(b.b.n))));
    const pickB = (k, salt) => { const ls = byKind(k); return ls.length ? ls[mix(salt + ":" + (S.cur?.day ?? d())) % ls.length] : null; };
    const spot = kind => kind === "library" ? byKind("library")[0] || null : kind === "dorm" ? pickB("dorm", "prd") : pickB("lecture", "pro");
    const hall = () => pickB("lecture", "prh");
    const bname = B => B ? L(B.b.n, B.b.en || B.b.n) : "";
    const near = (B, r) => { if (ANY) return true; const p = K.player?.pos; return !!(B && p && Math.hypot(B.c[0] - p.x, B.c[1] - p.z) < r); };
    const busy = () => !!document.querySelector("dialog[open]");
    const wait = m => { K.clock?.advance?.(m); };

    function start() {
      if (S.cur || S.day === d()) return null;
      S.day = d(); S.cur = { day: d(), step: "print", where: null, tries: 0, min: 0 }; save();
      K.toast?.(L(`🖨️ 아차, 10시까지 종이로 내는 과제가 있다. 아직 출력을 안 했다! 프린터로 가서 뽑고 ${bname(hall())}에 내자.`, `🖨️ Oh no, a paper assignment is due at 10:00 and it isn't printed yet! Print it and hand it in at ${bname(hall())}.`), true);
      K.emit("printRush", { step: "start" });
      return S.cur;
    }
    function printed(kind, m) {
      const c = S.cur; c.step = "submit"; c.where = kind; c.min += m; wait(m); save();
      K.emit("printRush", { step: "print", where: kind, min: m });
      return c;
    }
    // 프린터 앞에 서면: 도서관은 줄, 기숙사는 걸림(있으면 고치기), 사무실은 부탁
    function at(kind) {
      const c = S.cur; if (!c || c.step !== "print" || !PLACES[kind] || !near(spot(kind), 30)) return null;
      if (kind === "library") return printed(kind, queueOf(c.day) * 3);
      if (kind === "dorm") { const j = jamOf(c.day); if (j < 0) return printed(kind, 2); c.jam = j; c.at = kind; save(); return { jam: j }; }
      c.at = kind; save(); return { ask: true };
    }
    function fix(order) {
      const c = S.cur; if (!c || c.step !== "print" || c.jam == null) return null;
      const right = FIX[c.jam][1];
      if (Array.isArray(order) && order.length === 3 && order.every((x, i) => x === right[i])) { c.jam = null; return printed("dorm", 3 + c.tries * 4); }
      c.tries++; save(); if (c.tries >= 3) { c.jam = null; c.at = null; save(); return { gaveUp: true }; }
      return { wrong: c.tries };
    }
    function ask(polite) {
      const c = S.cur; if (!c || c.step !== "print" || c.at !== "office") return null;
      c.at = null;
      if (polite) { K.skills?.gain?.("cha", 1); return printed("office", 2); }
      return printed("office", 8);
    }
    function submit() {
      const c = S.cur; if (!c || c.step !== "submit" || !near(hall(), 40)) return null;
      const late = mins() > DUE;
      S.cur = null; S.n++; if (!late) S.onTime++; S.last = { day: d(), where: c.where, late, min: c.min }; save();
      K.rpg?.addXP?.(late ? 10 : 35, L("과제 제출", "Assignment handed in"));
      if (!late) K.skills?.gain?.("int", 1);
      if (late) K.life?.add?.("fun", -3);
      K.emit("printRush", { step: "done", where: c.where, late, min: c.min });
      return { late, where: c.where, min: c.min };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      const c = S.cur;
      if (c && (d() > c.day || mins() >= 12 * 60)) { S.cur = null; S.last = { day: c.day, where: c.where, late: true, missed: true, min: c.min }; save(); K.toast?.(L("🖨️ 결국 과제를 못 냈다. 다음엔 전날 밤에 뽑아 두자.", "🖨️ The assignment never got handed in. Print the night before next time."), true); K.emit("printRush", { step: "done", where: c.where, late: true, missed: true, min: c.min }); return; }
      if (ANY || S.cur || S.day === d() || busy()) return;
      if (wd() >= 1 && wd() <= 5 && h() === 8 && mix("prs:" + d()) % GAP === 0 && d() > 3) start();
    });
    // 프린터 앞, 강의동 앞에 오면 창
    let lastPop = "";
    K.onFrame(() => {
      const c = S.cur; if (!c || ANY || busy()) return;
      let key = "";
      if (c.step === "print") for (const k of Object.keys(PLACES)) if (near(spot(k), 30)) key = k;
      if (c.step === "submit" && near(hall(), 40)) key = "hall";
      if (key && key !== lastPop) { lastPop = key; open(); } else if (!key) lastPop = "";
    });

    let dialog = null, pick = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "printrush"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🖨️ 마감 직전 인쇄", "🖨️ Last-minute printing")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opt = (parts, label, attr, v, fn) => { const b = btn(label, fn); b.dataset[attr] = v; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; parts.push(b); };
    const clock = () => { const m = mins(); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`; };
    function open(note) {
      const c = S.cur, parts = [];
      if (note) parts.push(el("p", "say", note));
      if (!c) { parts.push(el("p", null, S.last ? (S.last.late ? L("지난번엔 늦게 냈다.", "Last time it went in late.") : L("지난번엔 제때 냈다.", "Last time it went in on time.")) : L("가끔 아침에 종이 과제 출력을 깜빡해요.", "Some mornings you forget to print a paper assignment."))); return frame(parts); }
      parts.push(el("p", "sub", L(`지금 ${clock()}, 마감 10:00`, `Now ${clock()}, due 10:00`)));
      if (c.step === "submit") {
        if (near(hall(), 40)) opt(parts, L("📄 과제 내기", "📄 Hand it in"), "submit", 1, () => { const r = submit(); if (r) open(r.late ? L("조교가 시계를 한 번 보더니 '늦게 낸 것' 상자에 넣었다.", "The TA glances at the clock and drops it in the 'late' box.") : L("마감 몇 분 전, 따끈한 종이를 상자에 넣었다. 살았다.", "Minutes to spare, the warm pages go in the box. Saved.")); });
        else parts.push(el("p", null, L(`출력 끝! ${bname(hall())}에 가서 내요.`, `Printed! Hand it in at ${bname(hall())}.`)));
        return frame(parts);
      }
      if (c.jam != null) {
        const F = FIX[c.jam];
        parts.push(el("p", "say", L("프린터 화면: ", "Printer screen: ") + P(F[0])));
        parts.push(el("p", null, L(`순서대로 셋 누르기 (${pick.length}/3)`, `Tap three steps in order (${pick.length}/3)`) + (c.tries ? L(` 틀린 횟수 ${c.tries}`, ` wrong tries ${c.tries}`) : "")));
        const ord = STEPS.map((s, i) => i).sort((a, b) => mix("pro:" + c.day + ":" + a) - mix("pro:" + c.day + ":" + b));
        for (const i of ord) if (!pick.includes(i)) opt(parts, P(STEPS[i]), "step", i, () => {
          pick.push(i); if (pick.length < 3) return open();
          const r = fix(pick); pick = [];
          if (r?.wrong) open(L("삐빅. 화면에 아직 '용지 걸림'이 떠 있다. 4분이 흘렀다.", "Beep. 'Paper jam' is still on screen. Four minutes gone."));
          else if (r?.gaveUp) open(L("포기. 다른 프린터를 찾아가자.", "You give up. Find another printer."));
          else open(L("윙, 철컥. 종이가 나오기 시작했다!", "Whirr, clunk. Pages start coming out!"));
        });
        return frame(parts);
      }
      if (c.at === "office") {
        parts.push(el("p", "say", L("학과 사무실 구석에 프린터가 보인다. 조교 선생님은 모니터를 보고 있다.", "There's a printer in the corner of the department office. The TA is staring at a monitor.")));
        opt(parts, L("\"죄송한데 과제 두 장만 출력해도 될까요?\"", "\"Sorry, could I print two pages for an assignment?\""), "ask", 1, () => { ask(true); open(L("\"아, 그럼요. 거기 USB 꽂으면 돼요.\"", "\"Oh, sure. Plug your USB in there.\"")); });
        opt(parts, L("조용히 그냥 출력 버튼 누르기", "Quietly just hit print"), "ask", 0, () => { ask(false); open(L("\"저기요, 그거 사무실 거예요.\" 사정을 한참 설명하고 나서야 뽑았다.", "\"Excuse me, that's the office's.\" It took a long explanation before you could print.")); });
        return frame(parts);
      }
      parts.push(el("p", null, L("프린터 셋 가운데 하나로 가요.", "Go to one of three printers.")));
      for (const [k, p] of Object.entries(PLACES)) {
        const B = spot(k), here = near(B, 30), hint = k === "library" ? L("줄이 길 수 있음", "may be a line") : k === "dorm" ? L("종이가 자주 걸림", "jams often") : L("조교에게 부탁", "ask the TA");
        if (here) opt(parts, `${p[0]} ${P(p[1])}: ${L("여기서 출력", "print here")}`, "at", k, () => { const r = at(k); if (!r) return open(); if (r.jam != null) open(L("…용지 걸림. 역시.", "…Paper jam. Of course.")); else if (r.ask) open(); else open(k === "library" ? L(`앞에 ${queueOf(c.day)}명. 한참 기다려 뽑았다.`, `${queueOf(c.day)} people ahead. A long wait, but it printed.`) : L("한 번에 나왔다. 오늘은 운이 좋다.", "Printed first try. Lucky day.")); });
        else parts.push(el("p", "sub", `${p[0]} ${P(p[1])} (${bname(B)}, ${hint})`));
      }
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null;
      if (c.step === "print") { const B = spot("library"); return { ic: "🖨️", color: "#9ad1d4", t: L("과제 출력, 10시까지", "Print assignment by 10:00"), m: L("도서관, 기숙사 휴게실, 학과 사무실 프린터", "Library, dorm lounge, or department office printer"), x: B?.c[0], z: B?.c[1], urgent: true }; }
      const H = hall(); return { ic: "🖨️", color: "#9ad1d4", t: L("과제 내기, 10시까지", "Hand in by 10:00"), m: bname(H), x: H?.c[0], z: H?.c[1], urgent: true };
    });
    K.printRush = { open, start, at, fix, ask, submit, jamOf, queueOf, spot, hall, FIX, STEPS, get state() { return S; } };
  });
})();
