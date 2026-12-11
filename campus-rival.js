/* campus-rival.js: 😼 라이벌 동기 한결
   레벨 2부터 하루 한 번, 캠퍼스 건물에 들르면 같은 학번 라이벌 "윤한결"이 옆에 나타나 한 판 붙자고 한다.
   대결은 둘 중 하나: 🏃 달리기(가까운 건물까지 제한 시간 안에 닿기), 🧭 방향 퀴즈(두 건물 중 어디가 더 북쪽/동쪽).
   이기고 질 때마다 한결의 말투가 바뀌고, 5판 넘게 붙고 3번 넘게 이기면 라이벌이자 친구가 된다.
   저장 localStorage "kaist.rival.v1" {w, l, day, friend}
   이벤트 rivalDuel {kind, win}, rivalFriend
   API KRPG.rival = {appear(), challenge(kind), finishRace(), answer(i), state, cur()}  끄기 ?rival=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]rival=0/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.rival.v1";
  let S = { w: 0, l: 0, day: -1, friend: false };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const NAME = ["윤한결", "Hangyeol Yoon"];

  // 대결 수에 따라 달라지는 말
  const TALK = {
    hi: [
      [["어, 너구나. 신입생 환영회 때 퀴즈 1등 한 애. 그거 운이었지? 한 판 붙자.", "Oh, it's you. The one who won the welcome party quiz. That was luck, right? Let's go."]],
      [["또 만났네. 이번엔 안 봐준다.", "Here we are again. No mercy this time."], ["오늘 컨디션 최고야. 덤벼.", "I'm in top form today. Bring it."]],
      [["솔직히 요즘 너랑 붙는 게 제일 재밌어. 한 판?", "Honestly, racing you is the best part of my day. One round?"], ["과제 하다 머리 식히러 나왔어. 너 마침 잘 만났다.", "Came out to clear my head from homework. Perfect timing."]]
    ],
    win: [["...인정. 오늘은 네가 이겼다.", "...Fine. You win today."], ["이게 되네? 다음엔 진짜 안 져.", "How did that work? Next time I won't lose."], ["좋아, 좋은 승부였어. 매점 가서 음료 하나 살게.", "Okay, good match. I'll buy you a drink at the store."]],
    lose: [["하하, 아직 멀었구먼.", "Ha, you've got a long way to go."], ["아깝다, 진짜 한 끗이었어.", "So close, really just a hair."], ["너 오늘 피곤해 보이더라. 푹 자고 다시 붙자.", "You looked tired today. Get some sleep and we'll go again."]]
  };
  const stage = () => (S.w + S.l >= 5 ? 2 : S.w + S.l >= 2 ? 1 : 0);

  K.onBuilt(() => {
    const T = K.T || window.THREE;
    const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
    const lv = () => (K.rpg?.levelOf ? K.rpg.levelOf(K.rpg.state.xp) : 1);
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const bname = B => (B.b.d ? B.b.d + " " : "") + L(B.b.n || "", B.b.en || B.b.n || "");
    const campus = () => { const p = K.player?.pos, b = K.bounds; return p && Array.isArray(b) ? p.x > b[0] && p.x < b[2] && p.z > b[1] && p.z < b[3] : true; };

    // 모형
    let fig = null, until = 0, cur = null, dialog = null;
    function label() {
      const cv = document.createElement("canvas"); cv.width = 512; cv.height = 128;
      const c = cv.getContext("2d"); c.font = "bold 46px system-ui,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      const text = "😼 " + L(NAME[0], NAME[1]), w = Math.min(500, c.measureText(text).width + 40);
      c.fillStyle = "rgba(60,20,30,.8)"; c.beginPath(); c.roundRect ? c.roundRect(256 - w / 2, 22, w, 84, 30) : c.rect(256 - w / 2, 22, w, 84); c.fill();
      c.fillStyle = "#ffb3b3"; c.fillText(text, 256, 66);
      const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
      const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthWrite: false, transparent: true }));
      sp.scale.set(3.2, .8, 1); sp.position.y = 2.35; sp.renderOrder = 4; return sp;
    }
    function hide() { if (fig) { fig.visible = false; } until = 0; }
    function appear(force) {
      if (!T || !K.player) return false;
      if (!force && (S.day === day() || lv() < 2 || cur)) return false;
      const p = K.player.pos, a = (K.player.yaw || 0) + .9;
      const x = p.x + Math.sin(a) * 3.5, z = p.z + Math.cos(a) * 3.5;
      if (!fig) {
        fig = new T.Group();
        const body = K.makeStudent ? K.makeStudent("#8c2f39") : new T.Mesh(new T.CapsuleGeometry(.3, 1.1, 4, 8), new T.MeshLambertMaterial({ color: "#8c2f39" }));
        if (!K.makeStudent) body.position.y = .85;
        else body.userData.avatarSeed = "rival"; // 라이벌은 늘 같은 모습
        fig.add(body, label()); K.scene.add(fig);
      }
      fig.position.set(x, (K.walkHeightAt ? K.walkHeightAt(x, z) : K.hAt?.(x, z)) || 0, z); fig.visible = true;
      fig.rotation.y = Math.atan2(p.x - x, p.z - z); if (fig.children[0]) fig.children[0].userData.avatarWave = performance.now() + 1600; // 나타나며 손 인사
      until = performance.now() + 90000; S.day = day(); save();
      K.toast?.("😼 " + L(`${NAME[0]}: "${pick(TALK.hi[stage()])[0]}"`, `${NAME[1]}: "${pick(TALK.hi[stage()])[1]}"`), true);
      return true;
    }
    K.on("visit", () => { if (!campus() || S.day === day() || lv() < 2) return; if (Math.random() < .5) appear(); });

    let acc = 0;
    K.onFrame(dt => {
      if (!fig?.visible) return;
      const p = K.player.pos;
      if (!cur && performance.now() > until) { hide(); return; }
      if (cur?.kind === "race") {
        // 경주 중엔 한결도 목표 쪽으로 달린다
        const B = cur.B, k = Math.min(1, (performance.now() - cur.t0) / (cur.limit * 1000 * 1.05));
        const x = cur.sx + (B.c[0] - cur.sx) * k, z = cur.sz + (B.c[1] - cur.sz) * k;
        fig.position.set(x, (K.walkHeightAt ? K.walkHeightAt(x, z) : 0) || 0, z); fig.rotation.y = Math.atan2(B.c[0] - cur.sx, B.c[1] - cur.sz);
        // 위치는 매 프레임(0.2초마다 옮기면 새 캐릭터가 뚝뚝 끊겨 달린다), 도착 판정만 0.2초마다
        if ((acc += dt) < .2) return; acc = 0;
        if (K.distToBuilding(B, p.x, p.z) < 5) finishRace();
        else if (performance.now() - cur.t0 > cur.limit * 1000) finishRace();
        return;
      }
      let dy = Math.atan2(p.x - fig.position.x, p.z - fig.position.z) - fig.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      fig.rotation.y += dy * Math.min(1, dt * 5);
    });
    const near = () => fig?.visible && !cur && K.player && Math.hypot(K.player.pos.x - fig.position.x, K.player.pos.z - fig.position.z) < 4;
    (K.interactors = K.interactors || []).push({
      priority: 2.5,
      prompt: () => (near() && !dialog?.open ? "😼 " + L(`${NAME[0]}과 대결`, `Duel ${NAME[1]}`) : null),
      interact: () => { if (!near() || dialog?.open) return false; menu(); return true; }
    });

    // 창
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#rival .say{background:#f6e3e3;color:#3b1e22;border-radius:10px;padding:10px 12px;margin:6px 0;font-size:15px;line-height:1.5}#rival .sub{color:#9fb3c8;font-size:13px}#rival .pick{display:block;width:100%;margin:6px 0;padding:9px 12px;text-align:left}";
    document.head.append(css);
    function shell(parts, close = true) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "rival"; document.body.append(dialog); }
      if (close) { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); K.player?.clearInput?.();
    }
    const head = () => el("h2", null, "😼 " + L(NAME[0], NAME[1]));
    const rec = () => el("p", "sub", L(`전적 ${S.w}승 ${S.l}패${S.friend ? ", 라이벌이자 친구" : ""}`, `Record ${S.w}W ${S.l}L${S.friend ? ", rival and friend" : ""}`));
    function menu() {
      const a = btn("🏃 " + L("달리기 대결", "Footrace"), () => challenge("race")); a.className = "pick"; a.dataset.duel = "race";
      const b = btn("🧭 " + L("방향 퀴즈 대결", "Direction quiz"), () => challenge("quiz")); b.className = "pick"; b.dataset.duel = "quiz";
      shell([head(), el("p", "say", L("뭘로 붙을래?", "What'll it be?")), a, b, rec()]);
    }
    function challenge(kind) {
      const p = K.player.pos;
      if (kind === "race") {
        const list = (K.buildingsNear?.(p.x, p.z, 200) || K.buildings || []).filter(B => B.b?.n && B.b.k !== "dorm").map(B => ({ B, d: Math.hypot(B.c[0] - p.x, B.c[1] - p.z) })).filter(o => o.d > 70 && o.d < 190);
        if (!list.length) { shell([head(), el("p", "say", L("여긴 달릴 데가 없네. 퀴즈로 하자.", "Nowhere to run here. Quiz instead."))]); return false; }
        const o = pick(list), limit = Math.round(o.d / 5.2 + 6);
        cur = { kind, B: o.B, t0: performance.now(), limit, sx: fig.position.x, sz: fig.position.z };
        dialog?.close();
        K.gwanakUI?.guideToStop?.({ x: o.B.c[0], z: o.B.c[1], name: bname(o.B), en: bname(o.B) });
        K.toast?.("🏃 " + L(`${bname(o.B)}까지 ${limit}초! 출발!`, `To ${bname(o.B)} in ${limit}s! Go!`), true);
        K.refreshGoals?.(); return true;
      }
      // 퀴즈: 세 문제, 두 건물 중 더 북쪽(z 작은 쪽) 또는 더 동쪽(x 큰 쪽)
      const pool = (K.buildings || []).filter(B => B.b?.d && B.b?.n && B.b.k !== "dorm");
      const qs = [];
      for (let i = 0; i < 40 && qs.length < 3; i++) {
        const a = pick(pool), b = pick(pool); if (a === b) continue;
        const ns = Math.random() < .5, da = ns ? b.c[1] - a.c[1] : a.c[0] - b.c[0];
        if (Math.abs(da) < 60) continue;
        qs.push({ a, b, ns, ans: da > 0 ? 0 : 1 });
      }
      cur = { kind: "quiz", qs, i: 0, right: 0 }; ask(); return true;
    }
    function ask() {
      const q = cur.qs[cur.i];
      if (!q) return endQuiz();
      const t = q.ns ? L("어디가 더 북쪽에 있을까?", "Which one is farther north?") : L("어디가 더 동쪽에 있을까?", "Which one is farther east?");
      const opts = [q.a, q.b].map((B, i) => { const b = btn(bname(B), () => answer(i)); b.className = "pick"; b.dataset.ans = i; return b; });
      shell([head(), el("p", "say", L(`${cur.i + 1}번 문제. `, `Question ${cur.i + 1}. `) + t), ...opts, el("p", "sub", L(`맞힌 수 ${cur.right}. 둘 다 맞히면 한결이 이기니, 셋 중 둘은 맞혀야 해요.`, `Correct: ${cur.right}. You need 2 of 3 to win.`))], false);
    }
    function answer(i) {
      if (cur?.kind !== "quiz") return null;
      const ok = cur.qs[cur.i].ans === i; if (ok) cur.right++;
      cur.i++; K.toast?.(ok ? "⭕ " + L("정답", "Correct") : "❌ " + L("땡", "Wrong")); ask(); return ok;
    }
    function endQuiz() { const w = cur.right >= 2; result("quiz", w); }
    function finishRace() {
      if (cur?.kind !== "race") return null;
      const p = K.player.pos, w = K.distToBuilding(cur.B, p.x, p.z) < 5 && performance.now() - cur.t0 <= cur.limit * 1000;
      return result("race", w);
    }
    function result(kind, win) {
      cur = null; if (win) S.w++; else S.l++; save();
      K.rpg?.addXP?.(win ? 50 : 15, L("라이벌 대결", "Rival duel"));
      K.emit("rivalDuel", { kind, win });
      const parts = [head(), el("h3", null, win ? "🏆 " + L("승리!", "Victory!") : "😤 " + L("패배", "Defeat")), el("p", "say", L(...(win ? TALK.win : TALK.lose)[stage()])), el("p", "sub", `+${win ? 50 : 15} XP`)];
      if (!S.friend && S.w + S.l >= 5 && S.w >= 3) {
        S.friend = true; save(); K.rpg?.addXP?.(120, L("라이벌이자 친구", "Rival and friend"));
        K.emit("rivalFriend", {});
        parts.push(el("p", "say", L("\"있잖아, 너 덕분에 이번 학기 버텼다. 앞으로도 계속 붙자. 친구로서.\" 한결이 주먹을 내밀었다. +120 XP", "\"You know, you got me through this semester. Let's keep at it. As friends.\" Hangyeol holds out a fist. +120 XP")));
      }
      parts.push(rec()); shell(parts);
      until = performance.now() + 20000; K.refreshGoals?.();
      return win;
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (cur?.kind !== "race") return null;
      const left = Math.max(0, Math.ceil(cur.limit - (performance.now() - cur.t0) / 1000));
      return { ic: "🏃", color: "#8c2f39", t: L(`한결과 달리기: ${bname(cur.B)}`, `Race Hangyeol: ${bname(cur.B)}`), m: L(`${left}초 남음`, `${left}s left`), x: cur.B.c[0], z: cur.B.c[1], place: bname(cur.B) };
    });
    K.rival = { appear, challenge, finishRace, answer, menu, cur: () => cur, get state() { return S; } };
  });
})();
