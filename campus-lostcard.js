/* campus-lostcard.js: 🪪 학생증 어디 갔지. 버스, 지하철로 시내를 열 번 넘게 다닌 뒤 캠퍼스로 돌아오면 어느 날 주머니에 학생증이 없다(한 번).
   - 휴대폰 🪪 앱(목표판 줄)에 최근 내린 동네 넷이 시각과 함께 뜬다. 그중 한 곳에 떨어뜨렸다.
   - "기억 더듬기"를 하면 단서 하나: 마지막으로 학생증을 본 게 낮이었는지 밤이었는지.
   - 그 동네(300m 안)에 가서 "물어보기": 아니면 줄이 지워지고, 맞으면 가게 사람이 보관하던 학생증을 돌려준다(가방 아닌 상태 기록).
   - 사흘 안에 못 찾으면 학생지원팀에서 재발급(5000원). 찾으면 XP 60, 물어본 곳이 적을수록 더.
   이벤트 lostCard {step: "lost"|"ask"|"found"|"reissue", tries, hood}
   API: KRPG.lostCard = {open(), lose(), recall(), ask(hood), state}  저장 "kaist.lostcard.v1"  끄기 ?lostcard=0, 시험 ?lostcardany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lostcard=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.lostcard.v1", ANY = /[?&]lostcardany=1\b/.test(location.search), FEE = 5000;
  const SAY = [
    ["\"학생증이요? 이 근처에선 못 봤는데.\"", "\"A student ID? Haven't seen one around here.\""],
    ["\"분실물 바구니엔 우산이랑 장갑뿐이네요.\"", "\"The lost-and-found basket only has umbrellas and gloves.\""],
    ["\"오늘 들어온 건 없어요. 다른 데 들렀던 건 아니고?\"", "\"Nothing came in today. Did you stop anywhere else?\""]
  ];
  const FOUND = [
    ["\"아, 이거? 의자 밑에 떨어져 있길래 계산대에 둬 봤어요. 사진이 실물보다 낫네.\"", "\"Oh, this? Found it under a chair and kept it at the counter. Your photo looks better than you do.\""],
    ["\"버스 기사님이 맡기고 가셨어요. 정류장 바닥에 있었대요.\"", "\"A bus driver dropped it off. Said it was on the stop floor.\""],
    ["\"며칠째 주인 기다렸어요. 학교 이름 보고 연락할까 했지.\"", "\"Been waiting for the owner for days. I almost called the school.\""]
  ];
  let S = { rides: 0, trail: [], step: "none", cands: [], left: [], drop: null, band: null, recalled: 0, tries: 0, day: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:3px"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const place = id => K.transit?.nameOf?.(id) || id;
    const nearHood = id => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const bandOf = hr => (hr >= 6 && hr < 18 ? "day" : "night");
    function lose() {
      if (S.step !== "none") return null;
      // 최근 내린 서로 다른 동네 넷
      const seen = []; for (const t of [...S.trail].reverse()) if (!seen.some(x => x.id === t.id)) seen.push(t);
      const cands = seen.slice(0, 4); if (cands.length < 2) return null;
      const drop = cands[mix(d() + ":card") % cands.length];
      S.step = "lost"; S.cands = cands; S.left = cands.map(c => c.id); S.drop = drop.id; S.band = bandOf(drop.h); S.recalled = 0; S.tries = 0; S.day = d(); save();
      K.emit("lostCard", { step: "lost", tries: 0, hood: null });
      K.toast?.("🪪 " + L("기숙사 앞에서 주머니를 뒤졌다. 학생증이 없다! 오늘 다녀온 데를 떠올려 보자.", "Patting your pockets outside the dorm: no student ID! Think back to where you've been."), true);
      K.refreshGoals?.();
      return S.drop;
    }
    function recall() {
      if (S.step !== "lost" || S.recalled) return null;
      S.recalled = 1; save();
      return S.band;
    }
    function ask(id) {
      if (S.step !== "lost" || !S.left.includes(id) || !nearHood(id)) return null;
      S.tries++;
      if (id !== S.drop) { S.left = S.left.filter(x => x !== id); save(); K.emit("lostCard", { step: "ask", tries: S.tries, hood: id }); return { found: false, say: L(...SAY[mix(id + S.tries) % SAY.length]) }; }
      S.step = "done"; save();
      K.rpg?.addXP?.(60 + Math.max(0, 4 - S.tries) * 15, L("학생증 되찾기", "Got my student ID back"));
      K.life?.add?.("social", 6);
      K.emit("lostCard", { step: "found", tries: S.tries, hood: id });
      K.refreshGoals?.();
      return { found: true, say: L(...FOUND[mix(id) % FOUND.length]) };
    }
    K.on("busRide", e => {
      if (!e || e.mode === "taxi") return;
      if (e.to && e.to !== "kaist") { S.trail.push({ id: e.to, d: d(), h: Math.floor(h()) }); S.trail = S.trail.slice(-8); S.rides++; save(); }
      if (e.to === "kaist" && S.step === "none" && S.rides >= 10 && (ANY || mix(d() + ":lose") % 4 === 0)) lose();
    });
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 5) return; tick = 0;
      if (S.step === "lost" && !ANY && d() - S.day >= 3) {
        S.step = "done"; save();
        if (K.wallet) { if (!K.wallet.spend(FEE, L("학생증 재발급", "Student ID reissue"))) K.wallet.spend(Math.max(0, Math.min(FEE, K.wallet.balance())), L("학생증 재발급", "Student ID reissue")); }
        K.emit("lostCard", { step: "reissue", tries: S.tries, hood: null });
        K.toast?.("🪪 " + L(`사흘이 지나 학생지원팀에서 재발급했다(${FEE}원). 새 사진은 더 어색하다.`, `After three days you get a reissue at Student Support (₩${FEE}). The new photo is even more awkward.`), true);
        K.refreshGoals?.();
      }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.step !== "lost") return null;
      return { ic: "🪪", color: "#e5989b", t: L("학생증 찾기", "Find my student ID"), m: L(`남은 곳 ${S.left.length}, ${Math.max(0, 3 - (d() - S.day))}일 안에`, `${S.left.length} places left, within ${Math.max(0, 3 - (d() - S.day))} days`), go: () => open() };
    });

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lostcard"; document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.replaceChildren(el("h2", null, L("🪪 학생증 어디 갔지", "🪪 Where's my student ID?")), ...parts, row);
      if (!dialog.open) dialog.showModal();
    }
    function open(msg) {
      const parts = [];
      if (msg) { const m = el("p", "say", msg); m.id = "lostcard-say"; parts.push(m); }
      if (S.step === "none") parts.push(el("p", null, L("학생증은 주머니에 잘 있다. 아직은.", "Your student ID is safe in your pocket. For now.")));
      else if (S.step === "done") parts.push(el("p", null, L("학생증은 이제 목걸이 줄에 단단히 달려 있다.", "Your student ID now hangs securely on a lanyard.")));
      else {
        parts.push(el("p", null, L("최근에 내린 곳. 이 가운데 어딘가에 떨어뜨렸다.", "Places you got off recently. It's somewhere among these.")));
        for (const c of S.cands) {
          const gone = !S.left.includes(c.id), row = el("div", "fact"); row.dataset.hood = c.id; row.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:6px";
          row.append(el("span", null, `${gone ? "❌" : "📍"} ${place(c.id)}, ${L(`${c.d === d() ? "오늘" : (d() - c.d) + "일 전"} ${c.h}시`, `${c.d === d() ? "today" : (d() - c.d) + " day(s) ago"} ${c.h}:00`)} ${bandOf(c.h) === "day" ? "☀️" : "🌙"}`));
          if (!gone) { const b = btn(nearHood(c.id) ? L("🙋 물어보기", "🙋 Ask around") : L("🚌 가야 물어볼 수 있어요", "🚌 Go there to ask"), () => { const r = ask(c.id); if (r) open(r.say + (r.found ? " " + L("학생증을 되찾았다!", "Got your student ID back!") : "")); }); b.dataset.ask = c.id; b.disabled = !nearHood(c.id); row.append(b); }
          parts.push(row);
        }
        if (!S.recalled) { const r = btn(L("🤔 기억 더듬기", "🤔 Think back"), () => { const b = recall(); open(b === "day" ? L("마지막으로 학생증을 꺼낸 건 해가 떠 있을 때였다. 버스 카드 찍을 때였나?", "The last time you took it out, the sun was up. When tapping the bus card, maybe?") : L("마지막으로 학생증을 본 건 어두워진 뒤였다. 가로등 아래에서 지갑을 열었던 것 같다.", "The last time you saw it, it was already dark. You remember opening your wallet under a streetlight.")); }); r.id = "lostcard-recall"; parts.push(r); }
        parts.push(el("p", "sub", L(`사흘 안에 못 찾으면 재발급 ${FEE}원`, `Reissue costs ₩${FEE} if not found within three days`)));
      }
      frame(parts);
    }
    K.lostCard = { open, lose, recall, ask, get state() { return S; } };
  });
})();
