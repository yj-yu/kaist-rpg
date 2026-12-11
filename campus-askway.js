/* campus-askway.js: 길 묻는 사람. 가끔 근처 보행자 머리 위에 ❓가 뜨고, E로 말을 걸면 어느 건물이 어느 쪽인지 묻는다.
   - 보기 셋(8방위 가운데 정답 하나와 동떨어진 둘). 맞히면 15 XP와 감사 인사, 틀리면 머쓱하게 떠난다. 지도나 미니맵을 보고 답해도 된다.
   - 좌표: x = 동쪽(+), z = 남쪽(+)(tools/build_campus.py). 방위는 내 자리에서 건물 중심까지.
   - 내 둘레 35m 안 보행자 가운데 하나, 한 번 끝나면 90초 쉰다. 하루(게임 날) XP는 다섯 번까지.
   저장 localStorage "kaist.askway.v1" {day, n, total, right}
   API: KRPG.askway = {active(), spawn(), answer(i), state}  끄기: ?askway=0 */
(function () {
  "use strict";
  if (/[?&]askway=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b);
  const KEY = "kaist.askway.v1", NEAR = 35, TALK = 2.6, REST = 90, DAY_XP = 5;
  const DIRS = [["북쪽", "north"], ["북동쪽", "northeast"], ["동쪽", "east"], ["남동쪽", "southeast"], ["남쪽", "south"], ["남서쪽", "southwest"], ["서쪽", "west"], ["북서쪽", "northwest"]];
  const ASK = [
    ["실례지만 {b}이 어느 쪽이에요? 지도 앱이 자꾸 저를 연못으로 보내요.", "Excuse me, which way is {b}? My map app keeps sending me into the pond."],
    ["저, 혹시 {b} 가는 길 아세요? 건물 번호만 보고 왔더니 헷갈려서요.", "Um, do you know the way to {b}? I came with just the building code and got lost."],
    ["안녕하세요! 오늘 처음 와서요. {b}은 어느 방향이에요?", "Hi! First day here. Which direction is {b}?"],
    ["{b}에서 면담이 있는데 5분 남았어요. 어느 쪽이죠?", "I have a meeting at {b} in five minutes. Which way?"]
  ];
  let S = { day: null, n: 0, total: 0, right: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && typeof s === "object") S = { ...S, ...s }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const dayNow = () => K.clock && Number.isFinite(K.clock.day) ? K.clock.day : Math.floor(Date.now() / 864e5);
  // 받침이 있는지(이/가, 은/는 고르기)
  const jong = w => { const c = w.charCodeAt(w.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 > 0; };

  K.onBuilt(function () {
    const T = K.T || window.THREE;
    const pool = (K.buildings || []).filter(B => B.b.in && B.b.d && B.b.n && /^[ENW]\d/.test(B.b.d));
    let cur = null, rest = 20, wait = 0, near = false;
    const c = document.createElement("canvas"); c.width = c.height = 64;
    { const g = c.getContext("2d"); g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.arc(32, 32, 28, 0, 7); g.fill(); g.font = "38px system-ui,'Apple Color Emoji','Segoe UI Emoji',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("❓", 32, 35); }
    const tex = new T.CanvasTexture(c); if ("colorSpace" in tex) tex.colorSpace = T.SRGBColorSpace;
    const mark = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); mark.scale.set(.55, .55, 1); mark.visible = false; mark.name = "askway"; K.scene.add(mark);

    const dirOf = (fx, fz, tx, tz) => { const a = Math.atan2(tx - fx, -(tz - fz)); return ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8; };
    function spawn(force) {
      const p = K.player?.pos, list = K.combat?.pedestrians; if (!p || !list?.length || K.inside) return false;
      const cand = list.filter(q => q.position && q.visible !== false && Math.hypot(q.position.x - p.x, q.position.z - p.z) < NEAR);
      if (!cand.length) return false;
      const person = cand[Math.floor(Math.random() * cand.length)];
      const far = pool.filter(B => { const d = Math.hypot(B.c[0] - p.x, B.c[1] - p.z); return d > 120 && d < 650; });
      if (!far.length) return false;
      const B = far[Math.floor(Math.random() * far.length)];
      cur = { person, B, ask: ASK[Math.floor(Math.random() * ASK.length)] };
      if (force) cur.forced = 1;
      return true;
    }
    K.onFrame(dt => {
      dt = dt || .016; wait -= dt; rest -= dt;
      if (cur) {
        const q = cur.person.position;
        if (!q || cur.person.visible === false) { cur = null; mark.visible = false; return; }
        mark.visible = true; mark.position.set(q.x, q.y + 2.25, q.z);
      }
      if (wait > 0) return; wait = .4;
      const p = K.player?.pos; if (!p) return;
      if (cur) {
        const q = cur.person.position, d = Math.hypot(q.x - p.x, q.z - p.z);
        near = d < TALK;
        if (d < 8) cur.person.chat = Math.max(cur.person.chat || 0, .6); // 다가오면 멈춰 서서 기다린다
        if (d > NEAR * 2 && !cur.forced) { cur = null; mark.visible = false; rest = 30; }
      } else { near = false; if (rest <= 0) { if (!spawn()) rest = 15; } }
    });

    // 화면
    let dialog = null;
    const el = (tg, cl, x) => { const e = document.createElement(tg); if (cl) e.className = cl; if (x != null) e.textContent = x; return e; };
    const css = document.createElement("style");
    css.textContent = "#askway .say{background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.55}#askway .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#askway .opts{display:flex;flex-direction:column;gap:6px;margin:8px 0}#askway .opts button{text-align:left}";
    document.head.append(css);
    let opts = null;
    function talk() {
      if (!cur) return false;
      const p = K.player.pos, B = cur.B, right = dirOf(p.x, p.z, B.c[0], B.c[1]);
      cur.person.chat = 8;
      const wrong = [0, 1, 2, 3, 4, 5, 6, 7].filter(i => Math.min((i - right + 8) % 8, (right - i + 8) % 8) >= 2).sort(() => Math.random() - .5).slice(0, 2);
      opts = [right, ...wrong].sort(() => Math.random() - .5); cur.right = right;
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "askway"; dialog.setAttribute("aria-labelledby", "askway-title"); dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const name = (I18N.lang === "en" && B.b.en) || B.b.n, label = B.b.d + " " + name;
      const h = el("h2", null, "❓ " + L("길을 묻는 사람", "Someone asking the way")); h.id = "askway-title";
      const ko = cur.ask[0].replace("{b}은", label + (jong(name) ? "은" : "는")).replace("{b}이", label + (jong(name) ? "이" : "가")).replace("{b}", label), en = cur.ask[1].replace("{b}", label);
      const box = el("div", "opts");
      opts.forEach((d, i) => { const b = el("button", null, "🧭 " + L(DIRS[d][0] + "으로 쭉 가세요", "Head " + DIRS[d][1])); b.type = "button"; b.onclick = () => answer(i); box.append(b); });
      dialog.replaceChildren(h, el("p", "say", L(ko, en)), el("p", "sub", L(`여기서 약 ${Math.round(Math.hypot(B.c[0] - p.x, B.c[1] - p.z) / 10) * 10}m. 지도나 미니맵을 봐도 돼요(위가 북쪽).`, `About ${Math.round(Math.hypot(B.c[0] - p.x, B.c[1] - p.z) / 10) * 10} m from here. Feel free to check the map (north is up).`)), box);
      if (!dialog.open) dialog.showModal();
      return true;
    }
    function answer(i) {
      if (!cur || !opts) return null;
      const ok = opts[i] === cur.right;
      if (S.day !== dayNow()) { S.day = dayNow(); S.n = 0; }
      S.total++; if (ok) S.right++;
      let xp = 0; if (ok && S.n < DAY_XP) { S.n++; xp = 15; }
      save(); if (xp) K.rpg?.addXP?.(xp, L("길 안내", "Giving directions"));
      const say = ok ? L("아, 저쪽이군요! 정말 고마워요. 덕분에 안 늦겠어요.", "Oh, that way! Thank you so much. I won't be late now.")
        : L("아... 네, 고마워요. (지도 앱을 다시 켜며 멀어진다)", "Oh... okay, thanks. (They walk off, reopening their map app.)");
      const h = el("h2", null, ok ? "🙇 " + L("고맙다는 인사", "Thanks!") : "😅 " + L("머쓱한 작별", "An awkward goodbye")); h.id = "askway-title";
      const row = el("div", "row"), b = el("button", null, L("닫기", "Close")); b.type = "button"; b.onclick = () => dialog.close(); row.append(b);
      dialog.replaceChildren(h, el("p", "say", say), el("p", "sub", ok ? (xp ? "+" + xp + " XP" : L("오늘 길 안내 보상은 다 받았어요", "No more direction rewards today")) : L(`정답은 ${DIRS[cur.right][0]}이었어요.`, `The answer was ${DIRS[cur.right][1]}.`)), row);
      K.emit("askWay", { ok });
      cur.person.chat = 1.5; cur = null; opts = null; mark.visible = false; near = false; rest = REST;
      return ok;
    }
    (K.interactors = K.interactors || []).push({
      priority: 1.5,
      prompt: () => (cur && near && !dialog?.open ? "❓ " + L("길 알려 주기", "Give directions") : null),
      interact: () => (cur && near && !dialog?.open ? talk() : false)
    });
    K.askway = { active: () => cur && { x: cur.person.position.x, z: cur.person.position.z, b: cur.B.b.d }, spawn: () => spawn(true), talk, answer, get right() { return cur?.right; }, get opts() { return opts; }, get state() { return S; } };
  });
})();
