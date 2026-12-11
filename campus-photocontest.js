/* campus-photocontest.js: 주간 캠퍼스 사진 공모전. 관악 RPG의 photocontest.js를 KRPG API로 줄여 다시 만든 것.
   - 주제 12개 가운데 게임 7일마다 셋. 주제는 건물 하나와 시간대(예: 노을 속 본관 17~19시 30분).
   - "📸 지금 화면 출품"을 누르면 지금 카메라 화면을 100점 만점으로 매긴다:
     주제 건물이 화면 안에 있어야 하고(아니면 0점), 시간대 40, 구도(건물이 삼등분 교차점에 가까울수록) 25, 크기(거리 25~90m가 좋음) 15,
     빛(해 뜰 녘, 해 질 녘, 밤 주제는 밤) 10, 사람(화면 속 보행자, 특수 인물) 10.
   - 주제마다 최고 점수와 작은 사진(160x90 JPEG)을 남긴다. 주가 바뀌면 세 주제 합계로 XP(최대 150).
   저장 localStorage "kaist.photocontest.v1" {week, best:{주제:{s,img}}}
   API: KRPG.photoContest = {open, themes(), shoot(id), score(id), weeklyScore(), state}  끄기: ?photocontest=0 */
(function () {
  "use strict";
  if (/[?&]photocontest=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.photocontest.v1";
  const THEMES = [
    { id: "sunsetmain", b: "E14", h: [17, 19.5], n: ["노을 속 본관", "Main Building at sunset"] },
    { id: "nightlib", b: "E9", h: [20, 26], n: ["불 켜진 밤의 학술문화관", "The library lit at night"] },
    { id: "pondmorning", b: "E11", h: [6, 9], n: ["아침 오리연못과 창의학습관", "Morning by the duck pond"] },
    { id: "lunchcrowd", b: "N11", h: [11.5, 13.5], n: ["점심시간 학생식당 앞", "Cafeteria at lunchtime"], people: 1 },
    { id: "amphinight", b: "W9", h: [20, 28], n: ["노천극장의 밤", "The Amphitheater at night"] },
    { id: "gate", b: "E1", h: [7, 10], n: ["아침 정문", "The main gate in the morning"], people: 1 },
    { id: "auditorium", b: "E15", h: [10, 16], n: ["한낮의 대강당", "The Auditorium at midday"] },
    { id: "sports", b: "N3", h: [6, 9], n: ["새벽 운동하는 스포츠 컴플렉스", "Early workouts at the Sports Complex"], people: 1 },
    { id: "taeul", b: "N13", h: [18, 22], n: ["저녁 태울관 광장", "Taeul Hall plaza in the evening"], people: 1 },
    { id: "satellite", b: "E13", h: [10, 16], n: ["인공위성연구센터", "The Satellite Research Center"] },
    { id: "dormnight", b: "N14", h: [21, 25], n: ["창문마다 불 켜진 사랑관", "Sarang Hall's lit windows"] },
    { id: "itnight", b: "N1", h: [22, 26], n: ["새벽까지 깨어 있는 IT융합 빌딩", "The IT building awake till dawn"] }
  ];
  let S = { week: -1, best: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && typeof s === "object" && s.best && typeof s.best === "object") S = { week: s.week | 0, best: s.best }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { S.best = Object.fromEntries(Object.entries(S.best).map(([k, v]) => [k, { s: v.s }])); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} } };
  const hourNow = () => (K.clock && Number.isFinite(K.clock.hour) ? K.clock.hour : new Date().getHours() + new Date().getMinutes() / 60);
  const inHours = (h, r) => (h >= r[0] && h < r[1]) || (h + 24 >= r[0] && h + 24 < r[1]);
  const weekNo = () => Math.floor((K.clock?.day ?? Math.floor(Date.now() / 864e5)) / 7);
  const themesOf = w => { const out = [], list = THEMES.slice(); let x = (w * 2654435761 + 7) >>> 0; while (out.length < 3) { x = (x * 1103515245 + 12345) >>> 0; out.push(list.splice(x % list.length, 1)[0]); } return out; };

  K.onBuilt(function () {
    const T = K.T || window.THREE, byCode = new Map();
    for (const B of K.buildings || []) if (B.b.d && !byCode.has(B.b.d)) byCode.set(B.b.d, B);
    const bname = code => { const B = byCode.get(code); return B ? [code, (I18N.lang === "en" && B.b.en) || B.b.n].filter(Boolean).join(" ") : code; };

    const themeTotal = themes => themes.reduce((sum, t) => sum + (S.best[t.id]?.s || 0), 0);
    const weeklyScore = () => S.week === weekNo() ? themeTotal(themesOf(S.week)) : 0;

    function rollWeek() {
      const w = weekNo(); if (S.week === w) return;
      const old = S.week >= 0 ? themesOf(S.week) : [];
      const sum = themeTotal(old);
      if (sum > 0 && S.week < w) {
        const xp = Math.min(150, Math.round(sum / 2));
        K.rpg?.addXP?.(xp, L("사진 공모전", "Photo contest"));
        K.toast?.("📸 " + L(`지난주 사진 공모전 합계 ${sum}점. +${xp} XP`, `Last week's photo contest total ${sum}. +${xp} XP`), true);
      }
      S.week = w; S.best = {}; save();
    }
    const current = () => { rollWeek(); return themesOf(S.week); };

    // 화면 평가
    const v = new T.Vector3();
    function project(x, y, z) { v.set(x, y, z).project(K.camera); return v.z < 1 && Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 ? { x: (v.x + 1) / 2, y: (1 - v.y) / 2 } : null; }
    function score(id) {
      const t = THEMES.find(x => x.id === id), B = t && byCode.get(t.b); if (!B) return null;
      K.camera.updateMatrixWorld(); K.camera.updateProjectionMatrix?.();
      const gy = (K.hAt ? K.hAt(B.c[0], B.c[1]) : 0) + Math.min(12, (B.b.h || 10) * .5);
      const s = project(B.c[0], gy, B.c[1]);
      const out = { total: 0, parts: {}, inView: !!s };
      if (!s) return out;
      const h = hourNow(), cam = K.camera.position, dist = Math.hypot(cam.x - B.c[0], cam.z - B.c[1]);
      out.parts.time = inHours(h, t.h) ? 40 : 0;
      let best = 1; for (const a of [1 / 3, 2 / 3]) for (const b of [1 / 3, 2 / 3]) best = Math.min(best, Math.hypot(s.x - a, s.y - b));
      out.parts.comp = Math.round(25 * Math.max(0, 1 - best / .35));
      out.parts.size = dist >= 25 && dist <= 90 ? 15 : dist < 25 ? Math.round(15 * dist / 25) : Math.round(15 * Math.max(0, 1 - (dist - 90) / 120));
      const golden = (h >= 5.5 && h < 7.5) || (h >= 17 && h < 19.5), night = h >= 20 || h < 5;
      out.parts.light = (t.h[0] >= 20 && night) || golden ? 10 : 4;
      let people = 0;
      for (const p of K.combat?.pedestrians || []) { const q = p.position; if (q && Math.hypot(q.x - cam.x, q.z - cam.z) < 80 && project(q.x, q.y + 1, q.z)) people++; }
      for (const p of K.specials?.present?.() || []) if (Math.hypot(p.x - cam.x, p.z - cam.z) < 80 && project(p.x, (K.hAt ? K.hAt(p.x, p.z) : 0) + 1, p.z)) people += 2;
      out.parts.people = Math.min(10, people * (t.people ? 2 : 1.5) | 0);
      out.total = Object.values(out.parts).reduce((a, b) => a + b, 0);
      return out;
    }
    function thumb() {
      try {
        K.renderer.render(K.scene, K.camera);
        const src = K.renderer.domElement, c = document.createElement("canvas"); c.width = 160; c.height = 90;
        const r = src.width / src.height, sw = r > 16 / 9 ? src.height * 16 / 9 : src.width, sh = r > 16 / 9 ? src.height : src.width * 9 / 16;
        c.getContext("2d").drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, 0, 0, 160, 90);
        return c.toDataURL("image/jpeg", .7);
      } catch (e) { return null; }
    }
    function shoot(id) {
      const t = current().find(x => x.id === id); if (!t) return null;
      const r = score(id); if (!r) return null;
      const prev = S.best[id]?.s || 0, record = r.total > prev;
      if (record) { S.best[id] = { s: r.total, img: thumb() }; save(); }
      K.audio?.blip?.(1200, .05, "square", .03);
      const why = !r.inView ? L("주제 건물이 화면에 없어요. 0점.", "The subject building isn't in frame. 0 points.")
        : L(`시간 ${r.parts.time}, 구도 ${r.parts.comp}, 크기 ${r.parts.size}, 빛 ${r.parts.light}, 사람 ${r.parts.people}`, `Time ${r.parts.time}, framing ${r.parts.comp}, size ${r.parts.size}, light ${r.parts.light}, people ${r.parts.people}`);
      K.toast?.("📸 " + P(t.n) + " " + r.total + L("점", " pts") + (record && prev ? L(" (최고 기록!)", " (best!)") : "") + "\n" + why);
      K.emit("photoContest", { id, score: r.total, record });
      return r;
    }

    // 화면
    let dialog = null;
    const el = (tg, c, x) => { const e = document.createElement(tg); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#photocontest .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#photocontest .th{display:flex;gap:10px;align-items:center;background:#1d2a3e;border-radius:10px;padding:8px;margin:0 0 8px}" +
      "#photocontest .th img,#photocontest .th .ph{width:112px;height:63px;border-radius:6px;object-fit:cover;background:#0f1724;flex:none;display:flex;align-items:center;justify-content:center;font-size:22px}#photocontest .th .tx{flex:1;font-size:14px;line-height:1.45}#photocontest .th b{display:block}@media(max-width:480px){#photocontest .th{flex-wrap:wrap}#photocontest .th img,#photocontest .th .ph{width:80px;height:45px}#photocontest .th .tx{min-width:0;flex:1 1 150px;font-size:13px}#photocontest .th button{flex:1 1 100%}}";
    document.head.append(css);
    function open() {
      if (!dialog) {
        dialog = el("dialog", "album"); dialog.id = "photocontest"; dialog.setAttribute("aria-labelledby", "photocontest-title");
        dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
        document.body.append(dialog);
      }
      const list = current(), sum = themeTotal(list);
      const h = el("h2", null, "📸 " + L("이번 주 사진 공모전", "This week's photo contest")); h.id = "photocontest-title";
      dialog.replaceChildren(h, el("p", "sub", L(`주제 셋, 합계 ${sum}/300점. 주제 건물을 화면에 담고 시간대를 맞추세요. 주가 바뀌면 합계만큼 보상.`, `Three themes, total ${sum}/300. Frame the building at the right hour. Rewards when the week ends.`)));
      for (const t of list) {
        const row = el("div", "th"), b = S.best[t.id];
        if (b?.img) { const im = el("img"); im.src = b.img; im.alt = P(t.n); row.append(im); } else row.append(el("div", "ph", "📷"));
        const tx = el("div", "tx"); tx.append(el("b", null, P(t.n)), document.createTextNode(bname(t.b) + " / " + fmt(t.h) + " / " + L("최고 ", "best ") + (b?.s || 0)));
        const go = btn("📸 " + L("지금 화면 출품", "Submit this view"), () => { dialog.close(); setTimeout(() => shoot(t.id), 250); });
        row.append(tx, go);
        // 60점 넘은 사진은 만난 특수 인물에게 엽서로 보낼 수 있다(주제마다 주에 한 번, 친밀도 +1)
        if (b?.s >= 60 && !b.sent && K.specials?.names?.().length) row.append(btn("📮 " + L("엽서로 보내기", "Send as postcard"), () => postcard(t)));
        else if (b?.sent) tx.append(document.createTextNode(" / 📮 " + b.sent));
        dialog.append(row);
      }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); dialog.append(row);
      if (!dialog.open) dialog.showModal();
    }
    function postcard(t) {
      const list = K.specials.names(), h = el("h2", null, "📮 " + L("누구에게 보낼까요?", "Who gets the postcard?")); h.id = "photocontest-title";
      const box = el("div", "row"); box.style.flexWrap = "wrap";
      for (const n of list) box.append(btn(n.emoji + " " + n.name, () => {
        const before = n.stage, st = K.specials.gift(n.id, 1); const b = S.best[t.id]; if (b) { b.sent = n.name; save(); }
        K.toast?.("📮 " + n.emoji + " " + L(`${n.name}에게 '${P(t.n)}' 엽서를 보냈다.`, `Sent '${P(t.n)}' to ${n.name}.`) + (st > before ? "\n💗 " + L("한층 가까워졌다", "You've grown closer") : ""));
        K.emit("postcard", { id: n.id, theme: t.id }); open();
      }));
      const row = el("div", "row"); row.append(btn(L("돌아가기", "Back"), open));
      dialog.replaceChildren(h, el("p", "sub", L("사진 뒤에 한 줄 적어 특수 인물에게 보내요. 친밀도가 조금 오릅니다.", "Write a line on the back and send it to a special person. Friendship goes up a little.")), box, row);
    }
    const fmt = r => r.map(x => { x = x % 24; const hh = Math.floor(x), mm = Math.round((x - hh) * 60); return String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0"); }).join("~");
    if (K.addButton) K.addButton("photocontest", "📸", L("사진 공모전", "Photo contest"), open);
    try { K.dock?.assign?.("photocontest", "play"); } catch (e) {}
    rollWeek();
    K.photoContest = { open, shoot, score, weeklyScore, themes: () => current().map(t => ({ id: t.id, b: t.b, h: t.h })), get state() { return S; } };
  });
})();
