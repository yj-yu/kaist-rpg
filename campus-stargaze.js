/* campus-stargaze.js: 노천극장 별보기. 관악 RPG의 stargaze(천문대 망원경, 별자리 잇기, 관측 도감)를 KRPG API로 줄여 다시 만든 것.
   - 노천극장(W9) 앞에 작은 망원경(메시 3개, 재질 공유). 게임 시각 19시~다음 날 5시에만 관측된다.
   - E로 관측: 별자리 하나를 2초 보여 주고 지운 뒤, 별을 순서대로 눌러 다시 잇는다. 두 번까지 틀려도 된다.
   - 도감 7칸(실제 별자리 6, 지어낸 넙죽이자리 1). 처음 이으면 40 XP, 그 뒤로는 하루 첫 관측 10 XP.
   저장 localStorage "kaist.stargaze.v1" {seen:{id:1}, day}
   API: KRPG.stargaze = { open(), start(id), site(), state, CONSTS }  끄기: ?stargaze=0 */
(function () {
  "use strict";
  if (/[?&]stargaze=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.stargaze.v1";
  // 별 좌표는 0~1 화면 비율, 순서대로 잇는다. 모양은 실제 별자리를 단순하게 옮겼다.
  const CONSTS = [
    { id: "dipper", n: ["북두칠성", "Big Dipper"], pts: [[.12, .32], [.25, .30], [.36, .36], [.47, .42], [.52, .60], [.70, .64], [.74, .44], [.47, .42]],
      f: ["큰곰자리의 꼬리와 엉덩이 부분. 국자 끝 두 별을 이어 다섯 배 늘리면 북극성이 나온다.", "Part of Ursa Major. Extend the line through the two end stars of the bowl about five times to find Polaris."] },
    { id: "cassiopeia", n: ["카시오페이아자리", "Cassiopeia"], pts: [[.14, .40], [.30, .62], [.46, .44], [.62, .66], [.80, .38]],
      f: ["W 모양으로 북극성을 사이에 두고 북두칠성 맞은편에 있다.", "A W shape across Polaris from the Big Dipper."] },
    { id: "orion", n: ["오리온자리", "Orion"], pts: [[.32, .16], [.66, .20], [.56, .46], [.50, .50], [.44, .54], [.30, .84], [.70, .80]],
      f: ["겨울 밤의 사냥꾼. 붉은 베텔게우스와 푸른 리겔, 가운데 삼태성이 보인다.", "The winter hunter: red Betelgeuse, blue Rigel and the three belt stars."] },
    { id: "cygnus", n: ["백조자리", "Cygnus"], pts: [[.50, .12], [.50, .40], [.50, .62], [.50, .86], [.20, .46], [.50, .40], [.80, .34]],
      f: ["여름 은하수를 나는 백조. 꼬리의 데네브는 여름의 대삼각형 한 꼭짓점이다.", "A swan flying along the summer Milky Way. Deneb in its tail is a corner of the Summer Triangle."] },
    { id: "lyra", n: ["거문고자리", "Lyra"], pts: [[.40, .20], [.50, .40], [.42, .70], [.62, .74], [.66, .44], [.50, .40]],
      f: ["작지만 밝은 베가(직녀성)가 있다. 칠월칠석 이야기의 그 별이다.", "Small, with bright Vega, the weaver star of the Chilseok legend."] },
    { id: "leo", n: ["사자자리", "Leo"], pts: [[.70, .18], [.60, .22], [.56, .34], [.62, .44], [.56, .58], [.30, .60], [.18, .50], [.30, .44], [.56, .58]],
      f: ["봄 하늘의 사자. 가슴의 레굴루스와 거꾸로 된 물음표 모양 머리가 특징이다.", "The spring lion, with Regulus in its chest and a backwards question mark for a head."] },
    { id: "nupzuki", n: ["넙죽이자리 (지어낸 별자리)", "Nupzuki (made up)"], pts: [[.30, .30], [.50, .20], [.70, .30], [.74, .56], [.50, .72], [.26, .56], [.30, .30]],
      f: ["동아리원들이 시험 기간에 지어낸 별자리. 늘 웃는 얼굴 모양이라 밤샘할 때 올려다본다고 한다.", "Made up by club members during exams. It's a smiling face, so people look up at it on all-nighters."] }
  ];
  let S = { seen: {}, day: "" };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && typeof s === "object" && s.seen && typeof s.seen === "object") S = { ...S, ...s }; } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
  const hour = () => (K.clock && Number.isFinite(K.clock.hour) ? K.clock.hour : new Date().getHours());
  const night = () => { const h = hour(); return h >= 19 || h < 5; };

  K.onBuilt(function () {
    const T = window.THREE;
    const B = K.buildings.find(B => B.b.in && B.b.d === "W9");
    if (!B) return;
    // 노천극장 바깥 빈자리
    let site = null;
    for (let k = 0; k < 24 && !site; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 12, ux = Math.cos(a), uz = Math.sin(a); let lo = 0, hi = 90;
      for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (K.buildingAt(B.c[0] + ux * m, B.c[1] + uz * m)) lo = m; else hi = m; }
      const x = B.c[0] + ux * (hi + 3), z = B.c[1] + uz * (hi + 3);
      if (!K.buildingAt(x, z) && !(K.waterAt && K.waterAt(x, z))) site = { x, z };
    }
    if (!site) return;
    const gy = (K.walkHeightAt ? K.walkHeightAt(site.x, site.z) : K.hAt(site.x, site.z)) || 0;
    const brass = new T.MeshLambertMaterial({ color: "#b08a3e" }), dark = new T.MeshLambertMaterial({ color: "#2b2f36" });
    const scope = new T.Group();
    const legs = new T.Mesh(new T.ConeGeometry(.42, 1.25, 3, 1, true), dark); legs.position.y = .62;
    const tube = new T.Mesh(new T.CylinderGeometry(.11, .15, 1.5, 10), brass); tube.position.set(0, 1.45, .1); tube.rotation.x = -.85;
    const cap = new T.Mesh(new T.CylinderGeometry(.16, .16, .08, 10), dark); cap.position.set(0, 1.95, .55); cap.rotation.x = -.85;
    scope.add(legs, tube, cap); scope.position.set(site.x, gy, site.z); K.scene.add(scope);

    const near = () => !K.vehicles?.active && Math.hypot(K.player.pos.x - site.x, K.player.pos.z - site.z) < 3.2;
    (K.interactors = K.interactors || []).push({
      prompt: () => (near() && !dialog?.open ? "🔭 " + L("망원경으로 별 보기", "Look through the telescope") : null),
      interact: () => { if (!near()) return false; open(); return true; }
    });

    // 화면
    let dialog = null, game = null;
    const el = (tg, c, x) => { const e = document.createElement(tg); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#stargaze canvas{display:block;width:100%;max-width:520px;aspect-ratio:3/2;border-radius:12px;background:radial-gradient(ellipse at 50% 120%,#1d2b4f,#070b18 70%);touch-action:none;cursor:crosshair;margin:8px auto}" +
      "#stargaze .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#stargaze .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:6px;margin:8px 0}#stargaze .grid button{text-align:left;padding:8px}#stargaze .grid .off{opacity:.55}";
    document.head.append(css);
    const ensure = () => {
      if (dialog) return dialog;
      dialog = el("dialog", "album"); dialog.id = "stargaze"; dialog.setAttribute("aria-labelledby", "stargaze-title");
      dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
      dialog.addEventListener("close", () => { if (dialog.open) return; if (game) { clearTimeout(game.tm); game = null; } });
      document.body.append(dialog); return dialog;
    };
    const head = t => { const h = el("h2", null, t); h.id = "stargaze-title"; return h; };
    function open() {
      const d = ensure(); if (game) { clearTimeout(game.tm); game = null; }
      d.replaceChildren(head("🔭 " + L("노천극장 별보기", "Amphitheater stargazing")));
      const n = CONSTS.filter(c => S.seen[c.id]).length;
      d.append(el("p", "sub", night() ? L(`별자리를 골라 이어 보세요. 도감 ${n}/${CONSTS.length}`, `Pick a constellation to trace. Logbook ${n}/${CONSTS.length}`)
        : L(`지금은 낮이라 해만 보여요. 저녁 7시부터 새벽 5시까지 관측할 수 있어요. 도감 ${n}/${CONSTS.length}`, `It's daytime, only the sun is up. Observe from 7 p.m. to 5 a.m. Logbook ${n}/${CONSTS.length}`)));
      const grid = el("div", "grid");
      for (const c of CONSTS) {
        const b = btn((S.seen[c.id] ? "✨ " : "☆ ") + P(c.n), () => start(c.id));
        if (!night() || !near()) { b.disabled = true; b.className = "off"; }
        grid.append(b);
      }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => d.close()));
      d.append(grid, row);
      if (!d.open) d.showModal();
    }
    function start(id) {
      const c = CONSTS.find(x => x.id === id); if (!c) return;
      const d = ensure(); if (!d.open) d.showModal();
      d.replaceChildren(head("🔭 " + P(c.n)));
      const info = el("p", "sub", L("모양을 기억하세요...", "Memorize the shape..."));
      const nextStar = L("고리로 표시된 별에서 다음 별을 눌러 이으세요.", "From the ringed star, tap the next star in the pattern.");
      const cv = el("canvas"); cv.width = 540; cv.height = 360;
      const row = el("div", "row"); row.append(btn(L("다른 별자리", "Another one"), open), btn(L("닫기", "Close"), () => d.close()));
      d.append(info, cv, row);
      const g = cv.getContext("2d"), W = cv.width, H = cv.height;
      // 같은 별이 여러 번 나오면(되돌아가기) 한 점으로 본다
      const uniq = [], order = c.pts.map(p => { let i = uniq.findIndex(q => q[0] === p[0] && q[1] === p[1]); if (i < 0) { uniq.push(p); i = uniq.length - 1; } return i; });
      const bg = Array.from({ length: 50 }, (_, i) => [((i * 97) % 100) / 100 + .004, ((i * 61 + 13) % 100) / 100, .4 + (i % 5) * .25]);
      game = { c, k: 1, miss: 0, show: true, tm: 0, order, uniq };
      function draw() {
        g.clearRect(0, 0, W, H);
        for (const [x, y, r] of bg) { g.fillStyle = "#ffffff55"; g.beginPath(); g.arc(x * W, y * H, r, 0, 7); g.fill(); }
        g.lineWidth = 2.5;
        const upto = game.show ? order.length : game.k;
        g.strokeStyle = game.show ? "#ffd75e88" : "#ffd75e"; g.beginPath();
        for (let i = 0; i < upto; i++) { const p = uniq[order[i]]; i ? g.lineTo(p[0] * W, p[1] * H) : g.moveTo(p[0] * W, p[1] * H); }
        g.stroke();
        uniq.forEach((p, i) => { const lit = !game.show && order.slice(0, game.k).includes(i); g.fillStyle = lit ? "#ffd75e" : "#e8f0ff"; g.beginPath(); g.arc(p[0] * W, p[1] * H, lit ? 6 : 4.5, 0, 7); g.fill(); });
        if (!game.show && game.k < order.length) {
          const p = uniq[order[game.k - 1]];
          g.strokeStyle = "#ffe696"; g.lineWidth = 2;
          g.beginPath(); g.arc(p[0] * W, p[1] * H, 10, 0, Math.PI * 2); g.stroke();
        }
      }
      draw();
      game.tm = setTimeout(() => { if (!game || game.c !== c) return; game.show = false; info.textContent = nextStar; draw(); }, 2000);
      cv.addEventListener("pointerdown", e => {
        if (!game || game.c !== c || game.show || game.k >= order.length) return;
        const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        let best = -1, bd = .06;
        uniq.forEach((p, i) => { const dd = Math.hypot((p[0] - x) * 1.5, p[1] - y); if (dd < bd) { bd = dd; best = i; } });
        if (best < 0 || best === order[game.k - 1]) return;
        if (best === order[game.k]) { game.k++; info.textContent = nextStar; draw(); if (game.k >= order.length) finish(c, info); }
        else { game.miss++; info.textContent = game.miss > 2 ? L("구름이 끼었다. 다시 해 보자.", "Clouds rolled in. Try again.") : L(`그 별이 아니에요 (${game.miss}/2)`, `Not that star (${game.miss}/2)`); if (game.miss > 2) { game.k = order.length; } }
      });
    }
    function finish(c, info) {
      const first = !S.seen[c.id], today = new Date().toDateString();
      S.seen[c.id] = 1;
      let xp = 0; if (first) xp = 40; else if (S.day !== today) xp = 10;
      if (S.day !== today) S.day = today;
      save(); if (xp) K.rpg.addXP(xp, L("별자리 관측", "Stargazing"));
      info.textContent = "✨ " + P(c.f) + (xp ? "  +" + xp + " XP" : "");
      K.emit("stargaze", { id: c.id, first });
    }
    if (K.addButton) K.addButton("stargaze", "🔭", L("별보기 도감", "Star logbook"), open);
    K.stargaze = { open, start, site: () => ({ ...site }), get state() { return S; }, CONSTS: CONSTS.map(c => c.id), get game() { return game; } };
  });
})();
