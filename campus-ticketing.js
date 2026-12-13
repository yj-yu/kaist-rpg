/* campus-ticketing.js: 🎟️ 친구 대신 티켓팅. 단짝(우정 2단계) 친구가 좋아하는 밴드(지어낸 밴드) 공연 표를 같이 잡아 달라고 한다.
   - 부탁은 친구와 만난 날(bondPts) 낮에, 스물닷새마다 한 번. 티켓팅은 이틀 뒤 저녁 8시. 19:50부터 휴대폰 🎟️ 앱에서 기다린다.
   - 8시가 되면 대기 번호가 줄고, 좌석표가 열린다. 남은 자리가 눈앞에서 하나씩 사라진다(실제 시간). 같은 줄 붙은 두 자리를 골라야 한다.
     먼저 한 자리를 누르고 바로 옆자리를 누르면 끝. 이미 나간 자리를 누르면 "이미 선택된 좌석입니다". 12초 안에 못 하면 놓친다.
   - 놓치면 그날 밤 새벽 2시 취소표 한 번 더(자리가 천천히 사라진다). 잡으면 이레 뒤 저녁 18~19:30 도룡 공연장에 친구와 간다.
   - 공연: 앙코르 때 외칠 곡 셋 가운데 친구 최애곡(부탁할 때 흘린 말)을 고르면 +6, 아니면 +4(why "ticket"). 앞줄일수록 XP.
   이벤트 ticketing {step: "ask"|"win"|"lose"|"show", id, row, retry, fav}
   API: KRPG.ticketing = {ask(id), start(), pick(r,c), show(song), open(), SONGS, state}  저장 "kaist.ticketing.v1"  끄기 ?ticketing=0, 시험 ?ticketany=1, 좌석 사라지는 빠르기 ?tixspeed=ms */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]ticketing=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.ticketing.v1", ANY = /[?&]ticketany=1\b/.test(location.search);
  const SPEED = +((location.search.match(/[?&]tixspeed=(\d+)/) || [])[1] || 330);
  const ROWS = 6, COLS = 10, LIMIT = 12000, HOOD = "doryong-sinseong";
  const BAND = ["갑천 소년단", "Gapcheon Boys"];
  const SONGS = [
    [["새벽 첫차", "First Bus at Dawn"], ["첫차 타고 집에 가던 날 생각나는 노래래.", "Says it reminds them of taking the first bus home."]],
    [["엑스포 다리 위에서", "On the Expo Bridge"], ["다리 위에서 듣다가 울 뻔했대.", "Almost cried listening to it on the bridge."]],
    [["기숙사 304호", "Dorm Room 304"], ["가사가 꼭 자기 방 얘기 같대.", "Says the lyrics sound like their own room."]]
  ];
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  let S = { cur: null, next: 4, n: 0, won: 0, best: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, mins = () => Math.floor(K.clock?.minutes ?? 0) % 1440, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const pname = id => K.transit?.nameOf?.(id) || id;
    const hhmm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
    const favOf = id => mix("tixfav:" + id) % SONGS.length;
    // 지금 티켓팅 창이 열렸나: 본 판은 그날 20:00~20:30, 취소표는 다음 날 2:00~2:30
    const live = c => ANY || (c.step === "wait" && d() === c.day && mins() >= 1200 && mins() < 1230) || (c.step === "retry" && d() === c.day + 1 && mins() >= 120 && mins() < 150);

    function ask(id) {
      if (S.cur || !id) return null;
      S.cur = { id, day: d() + (ANY ? 0 : 2), step: "wait", fav: favOf(id) }; save();
      K.toast?.(`🎟️ ${emo(id)} ${nm(id)}: ` + L(`"${BAND[0]} 단독 공연 표 모레 저녁 8시에 열려! 같이 잡아 줘, 두 자리 붙어 있는 걸로. 나 '${P(SONGS[S.cur.fav][0])}' 라이브로 꼭 들어야 해."`, `"${BAND[1]} tickets go on sale the day after tomorrow at 8 p.m.! Help me grab two seats together. I have to hear '${P(SONGS[S.cur.fav][0])}' live."`), true);
      K.emit("ticketing", { step: "ask", id });
      K.refreshGoals?.(); return S.cur;
    }
    // 좌석판 G: 0 빈자리, 1 나간 자리. sel: 고른 첫 자리
    let G = null, sel = null, t0 = 0, timer = null, done = null, seatEl = null, timeEl = null, msgEl = null;
    function start() {
      const c = S.cur; if (!c || !live(c) || G) return null;
      const retry = c.step === "retry";
      G = []; for (let r = 0; r < ROWS; r++) { G.push([]); for (let k = 0; k < COLS; k++) G[r].push(Math.random() < (retry ? 0.8 : 0.45) ? 1 : 0); }
      // 붙은 빈자리가 적어도 한 쌍은 있게
      const r0 = ROWS - 1 - Math.floor(Math.random() * 2), k0 = Math.floor(Math.random() * (COLS - 1)); G[r0][k0] = 0; G[r0][k0 + 1] = 0;
      sel = null; t0 = performance.now(); done = null; seatEl = null;
      clearInterval(timer); timer = setInterval(tickSeats, retry ? SPEED * 2 : SPEED);
      draw(); return { retry };
    }
    function tickSeats() {
      if (!G) return clearInterval(timer);
      if (performance.now() - t0 > LIMIT) return finish(false);
      const free = []; G.forEach((row, r) => row.forEach((v, k) => { if (!v && !(sel && sel[0] === r && sel[1] === k)) free.push([r, k]); }));
      if (free.length) { const [r, k] = free[Math.floor(Math.random() * free.length)]; G[r][k] = 1; }
      draw();
    }
    function pick(r, k) {
      if (!G || G[r]?.[k] == null) return null;
      if (G[r][k]) { draw(L("이미 선택된 좌석입니다.", "Seat already taken.")); return { taken: true }; }
      if (!sel) { sel = [r, k]; draw(); return { first: true }; }
      if (sel[0] === r && Math.abs(sel[1] - k) === 1) return finish(true, r);
      sel = [r, k]; draw(L("옆자리가 아니에요. 다시 골랐어요.", "Not next to it. Picked again.")); return { moved: true };
    }
    function finish(ok, row) {
      clearInterval(timer); const c = S.cur; G = null; sel = null; if (!c) return null;
      if (ok) {
        const wasRetry = c.step === "retry"; c.step = "show"; c.row = row; c.show = d() + (ANY ? 0 : 7) - (mins() < 300 ? 1 : 0); S.won++; save();
        done = L(`잡았다! ${row + 1}열 두 자리. ${nm(c.id)}에게 캡처를 보냈다. "너 진짜 천재야!!"`, `Got them! Two seats in row ${row + 1}. Sent ${nm(c.id)} the screenshot. "You're a genius!!"`);
        K.emit("ticketing", { step: "win", id: c.id, row, retry: wasRetry });
      } else if (c.step === "wait" && !ANY) {
        c.step = "retry"; save();
        done = L(`놓쳤다… ${nm(c.id)}: "괜찮아, 나도 실패. 새벽 2시에 취소표 풀린대. 한 번만 더!"`, `Missed it… ${nm(c.id)}: "It's okay, I failed too. Cancellations drop at 2 a.m. One more try!"`);
        K.emit("ticketing", { step: "lose", id: c.id, retry: false });
      } else {
        S.cur = null; S.next = d() + 25; S.n++; save();
        done = L(`취소표도 놓쳤다. ${nm(c.id)}: "같이 밤새 줘서 고마워. 다음 투어 때 또 하자."`, `Missed the cancellations too. ${nm(c.id)}: "Thanks for staying up with me. Next tour, we try again."`);
        K.bonds?.add?.(c.id, 1, "ticket");
        K.emit("ticketing", { step: "lose", id: c.id, retry: true });
      }
      K.refreshGoals?.(); draw(); return { ok, row };
    }
    function show(song) {
      const c = S.cur; if (!c || c.step !== "show" || !(ANY || (d() === c.show && mins() >= 1080 && mins() <= 1170))) return null;
      const liked = song === c.fav;
      S.cur = null; S.next = d() + 25; S.n++; if (S.best == null || c.row < S.best) S.best = c.row; S.last = { id: c.id, day: d(), fav: liked }; save();
      K.bonds?.add?.(c.id, liked ? 6 : 4, "ticket");
      K.rpg?.addXP?.(60 + (ROWS - c.row) * 10, L("공연", "Concert"));
      K.life?.add?.("fun", 25);
      K.emit("ticketing", { step: "show", id: c.id, row: c.row, fav: liked });
      K.refreshGoals?.(); return { liked };
    }

    let dialog = null;
    const css = el("style");
    css.textContent = "#ticketing .seats{display:grid;grid-template-columns:repeat(10,1fr);gap:4px;margin:8px 0}#ticketing .seat{min-width:0;height:26px;padding:0;border-radius:6px 6px 3px 3px;font-size:11px}#ticketing .seat.f{background:#3f7d5c}#ticketing .seat.t{background:#3a3f4b;opacity:.55}#ticketing .seat.s{background:#e0b84e;color:#222!important}#ticketing .stage{text-align:center;background:#2b2f3a;border-radius:6px;padding:3px;font-size:12px;color:#c9d2e3}";
    document.head.append(css);
    const ensure = () => { if (!dialog) { dialog = el("dialog", "album"); dialog.id = "ticketing"; document.body.append(dialog); } };
    function draw(msg) {
      ensure(); if (!dialog.open && !G && !done) return;
      const c = S.cur, parts = [el("h2", null, L(`🎟️ ${BAND[0]} 단독 공연`, `🎟️ ${BAND[1]} live`))];
      if (msg) parts.push(el("p", "say", msg));
      if (G) {
        const left = Math.max(0, Math.ceil((LIMIT - (performance.now() - t0)) / 1000));
        const tl = L(`붙은 두 자리를 골라요. 남은 시간 ${left}초`, `Pick two seats side by side. ${left}s left`);
        if (seatEl && seatEl.isConnected) {
          timeEl.textContent = tl; if (msg != null) msgEl.textContent = msg;
          seatEl.querySelectorAll("button").forEach(b => { const r = +b.dataset.r, k = +b.dataset.c, s = sel && sel[0] === r && sel[1] === k; b.className = "seat " + (s ? "s" : G[r][k] ? "t" : "f"); b.textContent = s ? "✓" : ""; });
          return;
        }
        msgEl = el("p", "say", msg || ""); parts.length = 1; parts.push(msgEl);
        timeEl = el("p", null, tl); parts.push(timeEl);
        parts.push(el("div", "stage", L("무대", "STAGE")));
        seatEl = el("div", "seats");
        G.forEach((row, r) => row.forEach((v, k) => { const b = el("button", "seat " + (v ? "t" : "f")); b.type = "button"; b.dataset.r = r; b.dataset.c = k; b.onclick = () => pick(r, k); seatEl.append(b); }));
        parts.push(seatEl);
      } else if (done) {
        parts.push(el("p", "say", done)); done = null;
      } else if (!c) parts.push(el("p", null, S.won ? L(`지금까지 잡은 공연 ${S.won}번`, `Concerts snagged: ${S.won}`) : L("지금은 티켓팅 약속이 없어요.", "No ticketing plans right now.")));
      else if (c.step === "show") parts.push(el("p", null, L(`${c.row + 1}열 두 자리! ${c.show - d() > 0 ? `${c.show - d()}일 뒤` : "오늘"} 저녁 18:00~19:30 ${pname(HOOD)} 공연장 입장, ${jo(nm(c.id), "과", "와")} 같이.`, `Two seats in row ${c.row + 1}! ${c.show - d() > 0 ? `In ${c.show - d()} day(s)` : "Today"}, doors 18:00-19:30 at the ${pname(HOOD)} venue, with ${nm(c.id)}.`)));
      else if (live(c)) { parts.push(el("p", null, c.step === "retry" ? L("취소표가 풀렸다! 대기 번호 없이 바로.", "Cancellations are live! No queue.") : L("8시 정각. 대기 번호 3,481번… 순식간에 줄어든다.", "8:00 sharp. Queue number 3,481… dropping fast."))); const b = btn(L("좌석 고르기", "Choose seats"), () => start()); b.dataset.start = "1"; parts.push(b); }
      else parts.push(el("p", null, c.step === "retry" ? L(`취소표: 오늘 밤 새벽 2:00 (지금 ${hhmm(mins())})`, `Cancellations: 2:00 a.m. tonight (now ${hhmm(mins())})`) : L(`${c.day - d() > 0 ? `${c.day - d()}일 뒤` : "오늘"} 저녁 8:00 정각에 열려요. 19:50쯤 이 앱을 켜 두기. (지금 ${hhmm(mins())})`, `Opens ${c.day - d() > 0 ? `in ${c.day - d()} day(s)` : "today"} at 8:00 p.m. sharp. Have this app open by 7:50. (now ${hhmm(mins())})`)));
      if (!G) { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open() { ensure(); if (!dialog.open) dialog.showModal(); draw(); }
    // 공연장 도착: 앙코르 곡 고르기
    let showPending = false;
    function showView() {
      ensure(); const c = S.cur; if (!c) return;
      const parts = [el("h2", null, L(`🎸 ${BAND[0]} 공연, ${c.row + 1}열`, `🎸 ${BAND[1]}, row ${c.row + 1}`)), el("p", null, L(`불이 꺼지고 첫 곡. ${jo(nm(c.id), "이", "가")} 벌써 목이 쉬었다. 본 공연이 끝나고 다들 "앙코르!"를 외친다. 무슨 곡을 외칠까?`, `Lights down, first song. ${nm(c.id)} is already hoarse. The set ends and everyone shouts "Encore!" Which song do you call for?`))];
      const row = el("div", "row");
      SONGS.map((s, i) => i).sort((a, b) => mix("ts" + c.day + a) - mix("ts" + c.day + b)).forEach(i => { const b = btn(`"${P(SONGS[i][0])}"`, () => { const r = show(i); if (!r) return; const p2 = [el("h2", null, L("🎸 앙코르", "🎸 Encore")), el("p", "say", r.liked ? L(`첫 소절에 ${jo(nm(c.id), "이", "가")} 내 팔을 붙잡고 방방 뛴다. "이거! 이거라고!!"`, `At the first line ${nm(c.id)} grabs your arm and bounces. "This one! THIS ONE!!"`) : L(`좋은 곡이었다. ${jo(nm(c.id), "이", "가")} 웃으며 말한다. "다음엔 '${P(SONGS[c.fav][0])}'도 해 주겠지?"`, `Great song. ${nm(c.id)} smiles: "Maybe '${P(SONGS[c.fav][0])}' next time?"`))]; const rr = el("div", "row"); rr.append(btn(L("닫기", "Close"), () => dialog.close())); p2.push(rr); dialog.replaceChildren(...p2); }); b.dataset.song = i; row.append(b); });
      parts.push(row); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const nearHood = () => { const q = (K.transit?.places?.() || []).find(p => p.id === HOOD), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const showOpen = c => c?.step === "show" && (ANY || (d() === c.show && mins() >= 1080 && mins() <= 1170));
    K.on("busRide", e => { if (e?.to === HOOD && showOpen(S.cur)) showPending = true; });
    K.on("bondPts", e => {
      if (!e?.id || S.cur || d() < S.next || (e.n || 0) <= 0 || (!ANY && (h() < 10 || h() >= 19))) return;
      if ((K.bonds?.level?.(e.id) || 0) < 2 || K.abroad?.away?.(e.id)) return;
      setTimeout(() => ask(e.id), ANY ? 0 : 3000);
    });
    let tick = 0;
    K.onFrame?.(dt => {
      tick += dt || 0; if (tick < 1) return; tick = 0;
      if (showPending && !document.querySelector("dialog[open]:not(#ticketing)")) { showPending = false; if (showOpen(S.cur)) showView(); }
      const c = S.cur; if (!c || ANY) return;
      if (c.step === "show" && showOpen(c) && nearHood() && !dialog?.open) showPending = true;
      if (c.step === "show" && (d() > c.show || (d() === c.show && mins() > 1170))) { S.cur = null; S.next = d() + 25; save(); K.toast?.(L(`🎟️ ${nm(c.id)}: "공연장 앞에서 한참 기다렸어… 표 하나는 날렸다."`, `🎟️ ${nm(c.id)}: "I waited outside the venue forever… one ticket wasted."`), true); K.refreshGoals?.(); }
      if (c.step === "wait" && (d() > c.day || (d() === c.day && mins() >= 1230))) { c.step = "retry"; save(); K.toast?.(L(`🎟️ ${nm(c.id)}: "8시에 어디 갔었어?! 다 매진… 새벽 2시 취소표라도 같이 해 줘."`, `🎟️ ${nm(c.id)}: "Where were you at 8?! Sold out… help me with the 2 a.m. cancellations at least."`), true); K.refreshGoals?.(); }
      if (c.step === "retry" && (d() > c.day + 1 || (d() === c.day + 1 && mins() >= 150))) { S.cur = null; S.next = d() + 25; save(); K.refreshGoals?.(); }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null;
      if (c.step === "show") { const today = d() === c.show; return { urgent: today && mins() >= 960 && mins() <= 1170, later: !today, ic: "🎸", color: "#d98ad0", t: L("공연 보러 가기", "Concert night"), m: today ? L(`${pname(HOOD)} 18:00~19:30 입장, ${nm(c.id)}`, `${pname(HOOD)} doors 18:00-19:30, ${nm(c.id)}`) : L(`${c.show - d()}일 뒤, ${c.row + 1}열`, `In ${c.show - d()} day(s), row ${c.row + 1}`), go: () => open() }; }
      const at = c.step === "retry" ? c.day + 1 : c.day, soon = d() === at && (c.step === "retry" ? mins() < 150 : mins() >= 1140 && mins() < 1230);
      return { urgent: soon, later: !soon, ic: "🎟️", color: "#d98ad0", t: L("티켓팅", "Ticketing"), m: c.step === "retry" ? L("취소표 새벽 2:00, 📱 🎟️", "Cancellations 2:00 a.m., 📱 🎟️") : L(`${d() === c.day ? "오늘" : `${c.day - d()}일 뒤`} 20:00 정각, 📱 🎟️`, `${d() === c.day ? "Today" : `In ${c.day - d()} day(s)`} 8:00 p.m. sharp, 📱 🎟️`), go: () => open() };
    });
    K.ticketing = { ask, start, pick, show, open, showView, finish, SONGS, grid: () => G, sel: () => sel, get state() { return S; } };
  });
})();
