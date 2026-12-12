/* campus-worldev.js: 월드 이벤트 타임. 관악 RPG world-events.js처럼 한국 시간으로 정해진 때 캠퍼스 전체 이벤트가 열린다(혼자 해도 같은 시각이라 친구와 약속하기 쉽다).
   - 매시 :10, :40부터 6분. 회차(30분)마다 셋이 돌아간다:
     🖱️ 수강신청 대란: 담아 둔 과목 셋을 정원이 차기 전에 누른다. 정원은 1초마다 줄어든다. 빠를수록 점수.
     💺 열람실 자리 전쟁: 3x4 좌석 가운데 초록으로 깜박이는 빈자리를 1초 안에 누른다(8번).
     📝 중간고사 폭풍: 내 둘레에 문제지 회오리 여섯 개(스프라이트). 4m 안으로 걸어가면 걷어 낸다.
   - 회차마다 한 번만 보상(점수만큼 XP, 최대 60). 놓쳐도 30분 뒤 다음 회차.
   - 알림: 시작할 때 토스트 한 번, 진행 중엔 🎯 목표판 맨 위 줄. 자동 테스트(navigator.webdriver)는 저절로 알리지 않는다.
   저장 localStorage "kaist.worldev.v1" {done:{slot:score}, total, best}
   API: KRPG.worldev = {now(), open(kindId), slotOf(ms), KINDS, game, state}  끄기: ?worldev=0 */
(function () {
  "use strict";
  if (/[?&]worldev=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.worldev.v1", DUR = 6 * 60 * 1000, QUIET = !!navigator.webdriver;
  const KINDS = [
    { id: "signup", ic: "🖱️", n: ["수강신청 대란", "Course Registration Rush"], d: ["9시 정각의 그 화면. 담아 둔 세 과목을 정원이 차기 전에 눌러요.", "That 9 a.m. screen. Grab your three courses before they fill up."] },
    { id: "seat", ic: "💺", n: ["열람실 자리 전쟁", "Reading Room Seat War"], d: ["빈자리가 초록으로 깜박이면 1초 안에 누르세요. 여덟 번.", "When a seat blinks green, tap it within a second. Eight times."] },
    { id: "storm", ic: "📝", n: ["중간고사 폭풍", "Midterm Storm"], d: ["둘레에 문제지 회오리 여섯 개가 생겼어요. 가까이 걸어가서 걷어 내요.", "Six whirlwinds of exam papers appeared around you. Walk into them to clear them."] }
  ];
  const COURSES = [["미적분학", "Calculus"], ["일반물리학", "Physics"], ["프로그래밍 입문", "Intro Programming"], ["일반화학", "Chemistry"], ["선형대수학", "Linear Algebra"], ["글쓰기", "Writing"], ["생명과학", "Biology"], ["자료구조", "Data Structures"], ["확률과 통계", "Probability"]];
  let S = { done: {}, total: 0, best: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.done) S = { ...S, ...s }; } catch (e) {}
  const save = () => { const ks = Object.keys(S.done); if (ks.length > 60) for (const k of ks.slice(0, ks.length - 60)) delete S.done[k]; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // 회차: 30분 단위, 각 회차 시작 +10분부터 6분
  const slotOf = ms => Math.floor(((ms ?? Date.now()) - 10 * 60000) / (30 * 60000));
  const kindOf = slot => KINDS[((slot % 3) + 3) % 3];
  function now(ms) {
    ms = ms ?? Date.now(); const slot = slotOf(ms), start = slot * 30 * 60000 + 10 * 60000, left = start + DUR - ms;
    return { slot, kind: kindOf(slot).id, active: left > 0 && left <= DUR, left, next: left > 0 ? 0 : start + 30 * 60000 - ms };
  }

  K.onBuilt(function () {
    let game = null, dialog = null, forced = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#worldev .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#worldev .say{background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.55}#worldev .opts{display:flex;flex-direction:column;gap:6px;margin-top:8px}"
      + "#worldev .cg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:8px 0}#worldev .cg button{padding:10px 4px;font-size:13px}#worldev .cg button.got{background:#2f6f45;color:#fff}#worldev .cg button.full{opacity:.4}#worldev .cg button.want{outline:2px solid #f6c453}"
      + "#worldev .seats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:10px 0}#worldev .seats button{height:46px;font-size:20px}#worldev .seats button.on{background:#3fae5a;color:#fff}";
    document.head.append(css);
    function frame(parts, keep) {
      if (!dialog) {
        dialog = el("dialog", "album"); dialog.id = "worldev"; dialog.setAttribute("aria-labelledby", "wev-title");
        dialog.addEventListener("click", e => { if (e.target === dialog && !game) dialog.close(); });
        dialog.addEventListener("close", () => { if (game && game.ui) endGame(true); });
        document.body.append(dialog);
      }
      if (!keep) { const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const cur = () => { const n = now(); if (forced) return { ...n, kind: forced, active: true, slot: n.slot }; return n; };
    function open(kindId, msg) {
      forced = kindId || null;
      const n = cur(), k = KINDS.find(x => x.id === n.kind);
      const h = el("h2", null, "⏰ " + L("월드 이벤트 타임", "World Event Time")); h.id = "wev-title";
      const parts = [h, el("p", "sub", L(`매시 10분, 40분부터 6분 동안 열려요. 회차마다 한 번 보상. 지금까지 ${S.total}번 참여, 최고 ${S.best}점.`, `Opens at :10 and :40 every hour for 6 minutes. One reward per round. Joined ${S.total} times, best ${S.best}.`))];
      if (msg) parts.push(el("p", "say", msg));
      if (n.active) {
        const done = S.done[n.slot] != null;
        parts.push(el("p", "say", `${k.ic} ${P(k.n)}. ${P(k.d)}` + (forced ? "" : L(` 남은 시간 ${Math.ceil(n.left / 60000)}분.`, ` ${Math.ceil(n.left / 60000)} min left.`))));
        const o = el("div", "opts");
        o.append(btn(done ? L("이번 회차는 참여했어요 (연습하기)", "Already joined this round (practice)") : L("▶ 참여하기", "▶ Join"), () => start(k.id, done)));
        parts.push(o);
      } else {
        const nk = kindOf(n.slot + 1), at = new Date(Date.now() + n.next);
        parts.push(el("p", "say", L(`다음 이벤트: ${nk.ic} ${P(nk.n)}, ${at.getHours()}시 ${String(at.getMinutes()).padStart(2, "0")}분 (${Math.ceil(n.next / 60000)}분 뒤)`, `Next: ${nk.ic} ${P(nk.n)} at ${at.getHours()}:${String(at.getMinutes()).padStart(2, "0")} (in ${Math.ceil(n.next / 60000)} min)`)));
      }
      frame(parts);
    }
    function start(id, practice) {
      const k = KINDS.find(x => x.id === id); if (!k) return false;
      game = { id, practice, score: 0, t: 0, slot: cur().slot, forced };
      if (id === "signup") startSignup(k); else if (id === "seat") startSeat(k); else startStorm(k);
      return true;
    }
    // 수강신청
    function startSignup(k) {
      const pick = COURSES.slice().sort(() => Math.random() - 0.5), want = pick.slice(0, 3), grid = el("div", "cg");
      game.want = want.map(c => c[0]); game.got = []; game.cap = {}; game.btns = {};
      for (const c of pick) {
        game.cap[c[0]] = 3 + Math.floor(Math.random() * 4);
        const b = btn("", () => grab(c[0])); game.btns[c[0]] = b; b.dataset.c = c[0]; if (game.want.includes(c[0])) b.classList.add("want"); grid.append(b);
      }
      game.ui = { grid, label: c => { const n = game.cap[c[0]]; return `${P(c)}\n${n > 0 ? L(`남은 자리 ${n}`, `${n} left`) : L("마감", "Full")}`; }, pick };
      const h = el("h2", null, `${k.ic} ${P(k.n)}`); h.id = "wev-title";
      frame([h, el("p", "sub", L("노란 테두리가 담아 둔 과목이에요. 자리가 1초마다 줄어요!", "Gold outlines are your saved courses. Seats drop every second!")), grid], true);
      drawSignup();
    }
    function drawSignup() { for (const c of game.ui.pick) { const b = game.btns[c[0]]; b.textContent = game.ui.label(c); b.style.whiteSpace = "pre-line"; b.classList.toggle("got", game.got.includes(c[0])); b.classList.toggle("full", game.cap[c[0]] <= 0 && !game.got.includes(c[0])); } }
    function grab(c) {
      if (!game || game.id !== "signup" || game.cap[c] <= 0 || game.got.includes(c)) return false;
      if (!game.want.includes(c)) { game.score = Math.max(0, game.score - 3); return false; }
      game.got.push(c); game.score += Math.max(6, 20 - Math.floor(game.t) * 2); drawSignup();
      if (game.got.length === 3) setTimeout(() => endGame(false), 300);
      return true;
    }
    // 열람실
    function startSeat(k) {
      const g = el("div", "seats"); game.seats = []; game.round = 0; game.on = -1; game.onT = 0;
      for (let i = 0; i < 12; i++) { const b = btn("💺", () => sit(i)); g.append(b); game.seats.push(b); }
      game.ui = { g };
      const h = el("h2", null, `${k.ic} ${P(k.n)}`); h.id = "wev-title";
      frame([h, el("p", "sub", L("초록 자리를 1초 안에 누르세요.", "Tap the green seat within a second.")), g], true);
      nextSeat();
    }
    function nextSeat() {
      if (!game) return;
      if (game.round >= 8) return endGame(false);
      game.round++; game.seats.forEach(b => b.classList.remove("on"));
      let i; do { i = Math.floor(Math.random() * 12); } while (i === game.on);
      game.on = i; game.onT = 1; game.seats[i].classList.add("on");
    }
    function sit(i) {
      if (!game || game.id !== "seat" || game.on < 0) return false;
      const ok = i === game.on;
      if (ok) game.score += Math.round(4 + game.onT * 5);
      game.on = -1; game.seats.forEach(b => b.classList.remove("on"));
      setTimeout(nextSeat, 250);
      return ok;
    }
    // 폭풍
    let tex = null;
    function startStorm(k) {
      if (!tex) {
        const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
        x.font = "44px serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("📝", 32, 34);
        tex = new THREE.CanvasTexture(c);
      }
      const p = K.player.pos; game.whirls = [];
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2 + Math.random() * 0.5, r = 9 + Math.random() * 9;
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
        s.scale.set(1.6, 1.6, 1); s.position.set(p.x + Math.cos(a) * r, (p.y || 0) + 1.4, p.z + Math.sin(a) * r);
        s.userData.base = s.position.y; K.scene.add(s); game.whirls.push(s);
      }
      game.limit = 75; game.ui = null;
      dialog?.close();
      K.toast?.(`${k.ic} ` + L("문제지 회오리 여섯 개! 75초 안에 걸어가서 걷어 내요.", "Six exam-paper whirlwinds! Walk into them within 75 s."), true);
    }
    function clearStorm() { for (const s of game?.whirls || []) { K.scene.remove(s); s.material.dispose(); } }
    function endGame(quit) {
      if (!game) return;
      const g = game; game = null; if (g.id === "storm") clearStorm();
      if (quit) return;
      const score = Math.min(60, Math.round(g.score)), fresh = !g.practice && S.done[g.slot] == null;
      let msg = L(`${score}점!`, `${score} points!`);
      if (fresh) {
        S.done[g.slot] = score;
        S.total++; S.best = Math.max(S.best, score); save();
        if (score > 0) { K.rpg?.addXP?.(score, L("월드 이벤트", "World event")); msg += ` +${score} XP`; }
        K.emit("worldEvent", { kind: g.id, score });
      } else msg += L(" (연습)", " (practice)");
      K.refreshGoals?.();
      open(g.forced || null, msg);
    }
    let acc = 0, wasActive = null;
    K.onFrame(dt => {
      if (game) {
        game.t += dt;
        if (game.id === "signup" && game.ui) {
          acc += dt; if (acc >= 1) { acc = 0; for (const c in game.cap) if (!game.got.includes(c)) game.cap[c]--; drawSignup(); if (game.want.every(c => game.got.includes(c) || game.cap[c] <= 0)) endGame(false); }
        } else if (game.id === "seat" && game.on >= 0) {
          game.onT -= dt; if (game.onT <= 0) { game.on = -1; game.seats.forEach(b => b.classList.remove("on")); setTimeout(nextSeat, 200); }
        } else if (game.id === "storm") {
          const p = K.player.pos;
          for (let i = game.whirls.length - 1; i >= 0; i--) {
            const s = game.whirls[i]; s.position.y = s.userData.base + Math.sin(game.t * 3 + i) * 0.3; s.material.rotation += dt * 2;
            if (Math.hypot(s.position.x - p.x, s.position.z - p.z) < 4) { K.scene.remove(s); s.material.dispose(); game.whirls.splice(i, 1); game.score += 10; K.toast?.("📝 " + L(`걷어 냈다 (${6 - game.whirls.length}/6)`, `Cleared (${6 - game.whirls.length}/6)`)); }
          }
          if (!game.whirls.length || game.t > game.limit) endGame(false);
        }
        return;
      }
      if ((acc += dt) < 2) return; acc = 0;
      const n = now();
      if (wasActive !== null && n.active && !wasActive && !QUIET) { const k = KINDS.find(x => x.id === n.kind); K.toast?.(`⏰ ${k.ic} ` + L(`월드 이벤트 시작: ${P(k.n)} (🎯 목표판에서 참여)`, `World event: ${P(k.n)} (join from 🎯 Goals)`), true); }
      if (wasActive !== n.active) K.refreshGoals?.();
      wasActive = n.active;
    });
    (K.goalHooks = K.goalHooks || []).unshift(() => {
      const n = now(); if (!n.active || S.done[n.slot] != null) return null;
      const k = KINDS.find(x => x.id === n.kind);
      return { ic: "⏰", color: "#e0604f", t: `${k.ic} ${P(k.n)}`, m: L(`월드 이벤트, ${Math.ceil(n.left / 60000)}분 남음`, `World event, ${Math.ceil(n.left / 60000)} min left`), go: () => open() };
    });
    if (K.addButton) K.addButton("worldev", "⏰", L("월드 이벤트", "World events"), () => { forced = null; open(); });
    try { K.dock?.assign?.("worldev", "play"); } catch (e) {}
    K.worldev = { now, slotOf, open: id => open(id), start, grab, sit, end: () => endGame(false), KINDS: KINDS.map(k => k.id), get game() { return game; }, get state() { return S; } };
  });
})();
