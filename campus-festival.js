/* campus-festival.js: KAIST 축제 달력. 관악 RPG의 festival-days를 KRPG API로 다시 만든 것.
   - 실제 날짜(기기 시각)로 연 10번. 행사 이름과 연출은 지어낸 것이고 학사 일정의 분위기만 빌린다.
     개교기념(2월 16일)은 기념하는 톤으로만.
   - 축제 기간에는 장소 건물 앞에 깃발 표식(그때만 만들고 끝나면 치운다). 10m 안에서 E로 축제 카드.
   - 미니게임 두 종류: timing(움직이는 막대를 가운데에서 멈추기, 세 번), memory(보여 준 순서대로 고르기).
   - 보상: 하루 첫 판 XP(점수 비례), 해마다 축제 기념품 한 번.
   저장 localStorage "kaist.festival.v1" {rec:{id:{day,best,years:[]}}}
   API: KRPG.festival = { list, active(), open(), play(), setDate(mm-dd) }  끄기: ?festival=0 */
(function () {
  "use strict";
  if (/[?&]festival=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.festival.v1";
  const FESTS = [
    { id: "newyear", ic: "🎀", from: "01-01", to: "01-04", b: "E1", game: "timing", n: ["새해 소원 매듭", "New Year wish knots"],
      d: ["새해 첫 며칠, 정문 옆 줄에 소원 쪽지를 매다는 자리가 생긴다. 바람이 멎는 순간에 맞춰 단단히 묶자.", "For the first days of the year, wish notes hang on a rope by the main gate. Tie yours tight when the wind stops."],
      verb: ["매듭 묶기", "Tie the knot"], keep: ["소원 매듭 끈", "Wish knot cord"] },
    { id: "founding", ic: "🏮", from: "02-15", to: "02-17", b: "E14", game: "timing", n: ["개교기념 등불의 날", "Founding Day lanterns"],
      d: ["1971년 2월 16일에 문을 연 학교를 기리는 날. 본관 앞에서 작은 등을 하나씩 조용히 띄운다.", "Honoring the school that opened on February 16, 1971. Small lanterns float up quietly outside the Main Building."],
      verb: ["등불 띄우기", "Release a lantern"], keep: ["작은 종이 등", "Small paper lantern"] },
    { id: "welcome", ic: "🎈", from: "03-02", to: "03-06", b: "N13-1", game: "memory", n: ["새내기 맞이 주간", "Freshman welcome week"],
      d: ["입학 첫 주. 학생회관 앞 동아리 천막마다 새내기가 몰린다. 새내기들이 물어본 순서대로 안내 쪽지를 건네자.", "First week of term. Every club tent outside the Student Center is swarmed. Hand out flyers in the order the freshmen asked."],
      pool: ["🎸", "🤖", "🏀", "📷", "🎲", "🎨"], keep: ["동아리 박람회 도장 카드", "Club fair stamp card"] },
    { id: "petal", ic: "🌸", from: "04-01", to: "04-10", b: "E11", game: "timing", n: ["오리연못 벚꽃 산책", "Duck pond blossom walk"],
      d: ["연못 둘레가 분홍빛이 되는 주. 거위가 지나가는 틈에 맞춰 사진을 찍자.", "The pond turns pink this week. Snap a photo in the gap between passing geese."],
      verb: ["사진 찍기", "Take the photo"], keep: ["벚꽃 압화 책갈피", "Pressed blossom bookmark"] },
    { id: "spring", ic: "🎪", from: "05-19", to: "05-23", b: "W9", game: "timing", n: ["봄 축제 무대", "Spring festival stage"],
      d: ["노천극장에 조명이 켜지는 날. 무대 박자에 맞춰 응원봉을 흔들자.", "Lights come on at the Amphitheater. Wave your light stick on the beat."],
      verb: ["응원 박자", "Cheer on the beat"], keep: ["봄 축제 응원봉", "Spring fest light stick"] },
    { id: "summer", ic: "🍉", from: "07-20", to: "07-26", b: "N11", game: "memory", n: ["여름 수박 나눔", "Summer watermelon share"],
      d: ["계절학기와 연구실 사람들을 위한 나눔 천막. 줄 선 사람들의 주문 순서를 기억해 나눠 주자.", "A sharing tent for summer session and lab people. Remember the order of everyone in line."],
      pool: ["🍉", "🧊", "🥤", "🍧", "🍑", "🌽"], keep: ["수박 모양 부채", "Watermelon fan"] },
    { id: "fall", ic: "🎆", from: "09-22", to: "09-26", b: "W9", game: "timing", n: ["가을 축제 밤", "Autumn festival night"],
      d: ["선선한 바람과 함께 돌아온 축제 주간. 불꽃이 터지는 순간에 맞춰 환호하자.", "Festival week returns with the cool breeze. Cheer right when the fireworks burst."],
      verb: ["환호하기", "Cheer"], keep: ["가을 축제 손목띠", "Autumn fest wristband"] },
    { id: "leaf", ic: "🍁", from: "10-30", to: "11-08", b: "E9", game: "memory", n: ["단풍 책갈피 만들기", "Autumn leaf bookmarks"],
      d: ["학술문화관 앞 나무가 붉고 노랗게 물드는 때. 친구들이 고른 잎을 순서대로 모아 책갈피를 만든다.", "When the trees outside the library turn red and gold. Collect leaves in the order friends picked them."],
      pool: ["🍁", "🍂", "🌰", "🍄", "🌾", "🪵"], keep: ["단풍 책갈피", "Maple leaf bookmark"] },
    { id: "exam", ic: "🍙", from: "12-07", to: "12-13", b: "E9", game: "memory", n: ["기말 야식 나눔", "Finals midnight snacks"],
      d: ["기말고사 주간, 학술문화관 앞에 야식 나눔 줄이 선다. 늦게까지 공부하는 사람들의 주문을 기억해 건네자.", "Finals week brings a snack line outside the library. Remember everyone's order and hand it over."],
      pool: ["🍙", "🥪", "🍌", "☕", "🧃", "🍪"], keep: ["야식 쿠폰 한 장", "A midnight snack coupon"] },
    { id: "snow", ic: "⛄", from: "12-22", to: "12-28", b: "N3", game: "timing", n: ["눈사람 콘테스트", "Snowman contest"],
      d: ["종강 뒤 조용한 캠퍼스. 스포츠 컴플렉스 앞에 저마다의 눈사람이 선다. 박자 맞춰 굴려 크게 만들자.", "Quiet campus after finals. Snowmen pop up outside the Sports Complex. Roll on the beat to make yours big."],
      verb: ["눈 굴리기", "Roll the snow"], keep: ["눈사람 단추", "Snowman button"] },
    { id: "commence", ic: "🎓", from: "02-20", to: "02-24", b: "E15", game: "catch", n: ["학위수여식 학사모 받기", "Commencement cap catch"],
      d: ["대강당 앞이 꽃다발로 가득한 주. 하늘로 던진 학사모가 떨어지는 자리에 미리 가 있자.", "Bouquets everywhere outside the Auditorium. Be where the tossed caps come down."],
      verb: ["받기", "Catch"], keep: ["학사모 술 장식", "Mortarboard tassel"] },
    { id: "feather", ic: "🪶", from: "06-10", to: "06-14", b: "E11", game: "catch", n: ["오리연못 깃털 줍기 주간", "Duck pond feather week"],
      d: ["털갈이 철. 거위들이 지나간 자리에 깃털이 흩날린다. 땅에 닿기 전에 받아 보자.", "Molting season. Feathers drift down wherever the geese pass. Catch them before they land."],
      verb: ["받기", "Catch"], keep: ["깃털 펜", "Feather quill"] }
  ];
  const rec = v => v !== null && typeof v === "object" && !Array.isArray(v);
  let S = { rec: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (rec(s) && rec(s.rec)) S = s; } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
  let forced = null;
  const md = () => forced || (() => { const d = new Date(); return String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); })();
  const dayKey = () => new Date().toDateString() + (forced || "");
  const active = () => FESTS.find(f => md() >= f.from && md() <= f.to) || null;
  const recOf = f => (S.rec[f.id] = rec(S.rec[f.id]) ? S.rec[f.id] : { day: "", best: 0, years: [] });
  const fmt = s => { const [m, d] = s.split("-").map(Number); return L(`${m}월 ${d}일`, `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1]} ${d}`); };

  K.onBuilt(function () {
    const T = window.THREE;
    const byCode = new Map();
    for (const B of K.buildings) if (B.b.in && B.b.d && !byCode.has(B.b.d)) byCode.set(B.b.d, B);
    const gy = (x, z) => (K.walkHeightAt ? K.walkHeightAt(x, z) : K.hAt(x, z)) || 0;
    // 건물 바깥 빈자리(남쪽부터 돈다)
    function spotFor(B) {
      for (let k = 0; k < 24; k++) {
        const a = Math.PI / 2 + k * Math.PI / 12, ux = Math.cos(a), uz = Math.sin(a);
        let lo = 0, hi = 90;
        for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (K.buildingAt(B.c[0] + ux * m, B.c[1] + uz * m)) lo = m; else hi = m; }
        const x = B.c[0] + ux * (hi + 4), z = B.c[1] + uz * (hi + 4);
        if (!K.buildingAt(x, z) && !(K.waterAt && K.waterAt(x, z))) return [x, z];
      }
      return [B.c[0], B.c[1] + 10];
    }
    // 깃발 표식: 기둥 + 천 + 이모지(메시 3개, 축제 기간에만)
    let marker = null, site = null, cur = null;
    function emojiSprite(ic) {
      const cv = document.createElement("canvas"); cv.width = cv.height = 128;
      const c = cv.getContext("2d"); c.font = "96px system-ui,'Apple Color Emoji','Segoe UI Emoji',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(ic, 64, 70);
      const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace;
      const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthWrite: false, transparent: true })); s.scale.set(1.6, 1.6, 1); s.position.y = 5.4; return s;
    }
    function place() {
      const f = active();
      if (f === cur) return;
      if (marker) { K.scene.remove(marker); marker.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); marker = null; site = null; }
      cur = f; if (!f) return;
      const B = byCode.get(f.b); if (!B) return;
      const [x, z] = spotFor(B); site = { x, z, B };
      marker = new T.Group();
      const pole = new T.Mesh(new T.CylinderGeometry(.06, .06, 4.6, 6), new T.MeshLambertMaterial({ color: "#8a8f98" })); pole.position.y = 2.3;
      const cloth = new T.Mesh(new T.PlaneGeometry(1.5, .9), new T.MeshLambertMaterial({ color: "#004191", side: T.DoubleSide })); cloth.position.set(.78, 4.1, 0);
      marker.add(pole, cloth, emojiSprite(f.ic)); marker.position.set(x, gy(x, z), z); marker.userData.cloth = cloth;
      K.scene.add(marker);
    }
    place();
    let acc = 0, t = 0;
    K.onFrame(dt => {
      if ((acc += dt) > 2) { acc = 0; place(); }
      if (marker) { t += dt; marker.userData.cloth.rotation.y = Math.sin(t * 2.2) * .25; }
    });
    const nearSite = () => site && !K.vehicles?.active && Math.hypot(K.player.pos.x - site.x, K.player.pos.z - site.z) < 10;
    (K.interactors = K.interactors || []).push({
      prompt: () => (nearSite() && !dialog?.open ? cur.ic + " " + P(cur.n) : null),
      interact: () => { if (!nearSite()) return false; open(); return true; }
    });
    setTimeout(() => { const f = active(); if (f) K.toast?.(f.ic + " " + L(`오늘은 ${P(f.n)}! ${byCode.get(f.b)?.b.n || ""} 앞에서 E`, `Today: ${P(f.n)}! Press E outside ${byCode.get(f.b)?.b.en || ""}`), true); }, 9000);

    // 화면
    let dialog = null, game = null;
    const el = (tg, c, x) => { const e = document.createElement(tg); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#festival .desc{background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.55}#festival .sub{color:#9fb3c8;font-size:13px;margin:4px 0}" +
      "#festival .track{position:relative;height:34px;border-radius:17px;background:#24324a;margin:12px 0;overflow:hidden}#festival .zone{position:absolute;top:0;bottom:0;left:42%;width:16%;background:#f3c04f55;border-left:2px solid #f3c04f;border-right:2px solid #f3c04f}" +
      "#festival .cursor{position:absolute;top:3px;width:28px;height:28px;margin-left:-14px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:18px}" +
      "#festival .seq{font-size:34px;letter-spacing:8px;text-align:center;min-height:48px;margin:8px 0}#festival .pad{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#festival .pad button{font-size:26px;padding:8px}#festival .field{position:relative;height:190px;border-radius:12px;background:linear-gradient(#2a3d5c,#1a2639);margin:8px 0;overflow:hidden}#festival .drop{position:absolute;font-size:30px;transform:translate(-50%,-10%)}#festival .lanes{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}#festival .lanes button{font-size:22px;padding:8px 0}" +
      "#festival ul{list-style:none;padding:0;margin:8px 0;max-height:50vh;overflow:auto}#festival li{padding:6px 10px;margin:0 0 5px;border-radius:8px;background:#1d2a3e}#festival li.now{outline:2px solid #f3c04f}";
    document.head.append(css);
    function ensure() {
      if (dialog) return dialog;
      dialog = el("dialog", "album"); dialog.id = "festival"; dialog.setAttribute("aria-labelledby", "festival-title");
      dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
      dialog.addEventListener("close", () => { if (dialog.open) return; if (game) { cancelAnimationFrame(game.raf); clearTimeout(game.tm); game = null; } });
      document.body.append(dialog); return dialog;
    }
    function head(title) { const h = el("h2", null, title); h.id = "festival-title"; return h; }
    function reward(f, score) {
      const r = recOf(f), first = r.day !== dayKey(), year = new Date().getFullYear();
      r.best = Math.max(r.best || 0, score);
      let msg = L(`점수 ${score}/3`, `Score ${score}/3`);
      if (first) { r.day = dayKey(); const xp = 30 + score * 25; K.rpg.addXP(xp, P(f.n)); msg += "  +" + xp + " XP"; }
      else msg += L("  (오늘 보상은 이미 받았어요)", "  (today's reward already claimed)");
      if (score >= 2 && !r.years.includes(year)) { r.years.push(year); msg += "\n🎁 " + P(f.keep); }
      save(); K.emit("festivalPlay", { id: f.id, score }); return msg;
    }
    function done(f, score) {
      const d = ensure(); game = null; d.replaceChildren();
      const m = el("p", "desc", reward(f, score)); m.style.whiteSpace = "pre-line";
      const row = el("div", "row"); row.append(btn(L("한 판 더", "Play again"), () => play()), btn(L("닫기", "Close"), () => d.close()));
      d.append(head(f.ic + " " + P(f.n)), m, row);
    }
    // timing: 커서가 오가는 막대, 가운데 칸에서 멈추면 1점. 세 번.
    function timing(f) {
      const d = ensure(); d.replaceChildren();
      const track = el("div", "track"), zone = el("div", "zone"), cur = el("div", "cursor", f.ic); track.append(zone, cur);
      const info = el("p", "sub", L("가운데 노란 칸에서 멈추세요. 세 번", "Stop inside the yellow zone. Three tries"));
      let tries = 0, score = 0, x = 0, v = .9 + Math.random() * .3, last = performance.now();
      const stop = btn("⏸ " + P(f.verb), () => {
        tries++; const hit = x >= .42 && x <= .58; if (hit) score++;
        info.textContent = (hit ? "✨ " + L("딱 맞았다!", "Perfect!") : "💨 " + L("아깝다", "So close")) + `  ${score}/${tries}`;
        v *= 1.25; if (tries >= 3 && game) { stop.disabled = true; cancelAnimationFrame(game.raf); const g = game; g.raf = 0; g.tm = setTimeout(() => { if (game === g) done(f, score); }, 700); }
      });
      d.append(head(f.ic + " " + P(f.n)), info, track, stop);
      const step = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; x += v * dt; if (x > 1) { x = 1; v = -Math.abs(v); } if (x < 0) { x = 0; v = Math.abs(v); } cur.style.left = (x * 100) + "%"; if (game && game.raf) game.raf = requestAnimationFrame(step); };
      game = { raf: requestAnimationFrame(step), tm: 0, kind: "timing" }; stop.focus();
    }
    // memory: 세 번, 길이 3, 4, 5인 순서를 보여 주고 따라 고르기. 맞힌 판마다 1점.
    function memory(f) {
      const d = ensure(); let round = 0, score = 0;
      game = { raf: 0, tm: 0, kind: "memory" };
      const next = () => {
        if (!game) return;
        if (round >= 3) return done(f, score);
        const len = 3 + round, seq = Array.from({ length: len }, () => f.pool[Math.floor(Math.random() * f.pool.length)]);
        d.replaceChildren();
        const show = el("div", "seq", seq.join("")), info = el("p", "sub", L(`${round + 1}번째 손님의 주문을 기억하세요`, `Remember order #${round + 1}`));
        d.append(head(f.ic + " " + P(f.n)), info, show);
        game.seq = seq;
        game.tm = setTimeout(() => {
          if (!game) return;
          show.textContent = "❔".repeat(len); info.textContent = L("순서대로 고르세요", "Pick them in order");
          let k = 0; const pad = el("div", "pad");
          for (const e of f.pool) pad.append(btn(e, () => {
            if (e !== seq[k]) { info.textContent = "💦 " + L("주문이 엇갈렸다", "Mixed up the order"); round++; pad.querySelectorAll("button").forEach(b => (b.disabled = true)); game.tm = setTimeout(next, 800); return; }
            k++; show.textContent = seq.slice(0, k).join("") + "❔".repeat(len - k);
            if (k === len) { score++; round++; info.textContent = "✨ " + L("완벽하게 건넸다", "Handed over perfectly"); game.tm = setTimeout(next, 700); }
          }));
          d.append(pad);
        }, 1400 + len * 350);
      };
      next();
    }
    // catch: 다섯 줄 가운데 한 줄로 떨어지는 것을 땅에 닿기 전에 그 줄 단추로 받기. 여섯 번, 두 개마다 1점.
    function catcher(f) {
      const d = ensure(); d.replaceChildren();
      const field = el("div", "field"), pad = el("div", "lanes"), info = el("p", "sub", L("떨어지는 줄의 단추를 땅에 닿기 전에 누르세요. 여섯 번", "Tap the lane before it lands. Six drops"));
      const drop = el("div", "drop", f.ic); field.append(drop);
      let n = 0, hits = 0, lane = 0, t0 = 0, dur = 1.6, live = false;
      const lanes = [0, 1, 2, 3, 4].map(i => { const b = btn("🧺", () => { if (!live) return; live = false; const ok = i === lane; if (ok) hits++; info.textContent = (ok ? "✨ " + L("받았다!", "Caught!") : "💨 " + L("놓쳤다", "Missed")) + `  ${hits}/${n}`; setTimeout(next, 450); }); pad.append(b); return b; });
      d.append(head(f.ic + " " + P(f.n)), info, field, pad);
      function next() {
        if (!game) return;
        if (n >= 6) return done(f, Math.min(3, Math.floor(hits / 2)));
        n++; lane = Math.floor(Math.random() * 5); dur = Math.max(.8, 1.6 - n * .13); t0 = performance.now(); live = true;
        drop.style.left = (lane * 20 + 10) + "%"; drop.style.top = "0%";
      }
      const step = now => {
        if (!game || game.kind !== "catch") return;
        if (live) { const k = (now - t0) / 1000 / dur; drop.style.top = Math.min(100, k * 100) + "%"; if (k >= 1) { live = false; info.textContent = "💨 " + L("땅에 떨어졌다", "It hit the ground") + `  ${hits}/${n}`; setTimeout(next, 450); } }
        game.raf = requestAnimationFrame(step);
      };
      game = { raf: requestAnimationFrame(step), tm: 0, kind: "catch", get lane() { return lane; }, get live() { return live; }, lanes };
      next();
    }
    function play() { const f = active(); if (!f) return open(); const d = ensure(); if (!d.open) d.showModal(); (f.game === "memory" ? memory : f.game === "catch" ? catcher : timing)(f); }
    function open() {
      const d = ensure(); if (game) { cancelAnimationFrame(game.raf); clearTimeout(game.tm); game = null; }
      d.replaceChildren();
      const f = active();
      d.append(head("🎪 " + L("KAIST 축제 달력", "KAIST festival calendar")));
      if (f) {
        const r = recOf(f), B = byCode.get(f.b);
        d.append(el("p", "desc", f.ic + " " + P(f.n) + "\n" + P(f.d)), el("p", "sub", L(`${fmt(f.from)}~${fmt(f.to)}, ${B?.b.n || f.b} 앞. 최고 점수 ${r.best || 0}/3`, `${fmt(f.from)} to ${fmt(f.to)}, outside ${B?.b.en || B?.b.n || f.b}. Best ${r.best || 0}/3`)));
        d.querySelector(".desc").style.whiteSpace = "pre-line";
      } else d.append(el("p", "sub", L("지금은 축제 기간이 아니에요. 다음 축제를 기다려요.", "No festival right now. The next one is coming.")));
      const ul = el("ul");
      const now = md(), rank = x => (x === f ? "0" : x.from >= now ? "1" : "2") + x.from, order = FESTS.slice().sort((a, b) => rank(a).localeCompare(rank(b)));
      for (const x of order) {
        const li = el("li", x === f ? "now" : null, `${x.ic} ${fmt(x.from)}~${fmt(x.to)}  ${P(x.n)}`);
        if ((recOf(x).years || []).length) li.append(" ✅");
        ul.append(li);
      }
      const row = el("div", "row");
      if (f && nearSite()) row.append(btn("▶ " + L("참여하기", "Join in"), play));
      else if (f && byCode.get(f.b) && K.gwanakUI?.guideToStop) row.append(btn("🧭 " + L("축제장 안내", "Guide to festival"), () => { K.gwanakUI.guideToStop({ x: site?.x ?? byCode.get(f.b).c[0], z: site?.z ?? byCode.get(f.b).c[1], name: P(f.n), en: P(f.n) }); d.close(); }));
      row.append(btn(L("닫기", "Close"), () => d.close()));
      d.append(ul, row);
      if (!d.open) d.showModal();
    }
    if (K.addButton) K.addButton("festival", "🎪", L("축제 달력", "Festivals"), open);
    K.festival = { get game() { return game; }, list: FESTS.map(f => f.id), active: () => active()?.id || null, open, play, site: () => site && { x: site.x, z: site.z, ic: cur && cur.ic }, get state() { return S; },
      setDate: v => { forced = /^\d\d-\d\d$/.test(v) ? v : null; place(); } };
  });
})();
