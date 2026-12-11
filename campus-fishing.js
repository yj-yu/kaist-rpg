/* campus-fishing.js: 캠퍼스 연못 낚시. 관악 RPG의 fishing.js를 KRPG API로 줄여 다시 만든 것.
   - 연못가에서 물 쪽을 보고 서면 E 안내 "🎣 낚시하기". 연못이 얼었으면 못 한다.
   - 한 번 던지기: 찌 보기(입질 전에 당기면 놓침) → "!" 뜨면 1초 안에 당기기 → 줄 감기(누르고 있으면 감기고 장력이 오른다.
     물고기가 버틸 때 세게 감으면 줄이 끊긴다). 던질 때마다 게임 시간 10분.
   - 잡히는 것: 물고기(계절, 밤, 비 조건), 잡동사니(학생증은 돌려주면 XP), 유리병 편지. 도감과 가장 큰 크기 기록.
   - 하루 XP 상한 150, 하루 20번 던지면 물고기가 경계해 입질이 드물다.
   - 주간 월척 대회: 게임 7일마다 대상 물고기 하나. 가장 큰 기록으로 주가 바뀔 때 XP(50 + 크기, 최대 150).
   저장 localStorage "kaist.fishing.v1" {dex:{id:{n,best}}, day, casts, xp, cup:{week,target,best}}
   API: KRPG.fishing = {open, cast, canCast, roll(opt), land(id,size), cup(), CATCH, state, game}  끄기: ?fishing=0 */
(function () {
  "use strict";
  if (/[?&]fishing=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.fishing.v1", DAY_XP = 150, DAY_CASTS = 20;
  // k: fish 물고기, alien 외래종, junk 잡동사니, spec 특별. r 희귀(1~4), sz 크기 cm, mo 달, night 밤만, rain 비 올 때 잘 잡힘
  const CATCH = [
    { id: "carp", ic: "🐟", k: "fish", r: 1, sz: [30, 80], n: ["잉어", "Carp"], d: ["연못의 터줏대감. 산책하는 사람 발소리만 들려도 입을 벌리고 모인다.", "The pond's old residents. Footsteps alone make them gather with mouths open."] },
    { id: "crucian", ic: "🐟", k: "fish", r: 1, sz: [10, 30], n: ["붕어", "Crucian carp"], d: ["어디에나 있는 붕어. 그래도 손맛은 확실하다.", "Found everywhere, but the tug is real."] },
    { id: "minnow", ic: "🐠", k: "fish", r: 1, sz: [6, 15], n: ["피라미", "Pale chub"], d: ["작지만 재빠르다. 과제 마감 직전의 나처럼.", "Small but quick. Like you right before a deadline."] },
    { id: "ricefish", ic: "🐠", k: "fish", r: 2, sz: [2, 4], n: ["송사리", "Ricefish"], d: ["손톱만 한 물고기. 이걸 낚은 건 실력이다.", "Fingernail sized. Hooking one takes skill."] },
    { id: "loach", ic: "🪱", k: "fish", r: 2, sz: [8, 18], rain: 1, n: ["미꾸라지", "Loach"], d: ["비 오는 날 신나게 꿈틀거린다.", "Wriggles happily on rainy days."] },
    { id: "catfish", ic: "🐡", k: "fish", r: 3, sz: [25, 60], night: 1, n: ["메기", "Catfish"], d: ["밤에 움직이는 수염쟁이. 새벽까지 불 켜진 연구실 창문을 올려다본다.", "A whiskered night owl. Looks up at lab windows that stay lit till dawn."] },
    { id: "smelt", ic: "🐟", k: "fish", r: 2, sz: [6, 14], mo: [12, 1, 2], n: ["빙어", "Pond smelt"], d: ["추울 때만 얼굴을 비춘다. 입김 불며 낚는 맛.", "Only shows up in the cold. Best caught while breathing fog."] },
    { id: "snakehead", ic: "🐊", k: "fish", r: 3, sz: [40, 85], mo: [6, 7, 8, 9], n: ["가물치", "Snakehead"], d: ["여름 연못의 힘센 녀석. 줄이 끊어질 뻔했다.", "The summer pond's strongman. The line nearly snapped."] },
    { id: "goldcarp", ic: "✨", k: "fish", r: 4, sz: [45, 90], n: ["황금 잉어", "Golden carp"], d: ["보면 학점이 오른다는 소문이 있다. 소문일 뿐이다.", "Rumor says seeing one raises your GPA. Only a rumor."] },
    { id: "bluegill", ic: "🐟", k: "alien", r: 1, sz: [8, 22], n: ["블루길", "Bluegill"], d: ["외래종이라 놓아주지 않고 생태 조사팀에 넘긴다.", "An invasive species, so it goes to the ecology survey team instead of back in."] },
    { id: "bass", ic: "🐟", k: "alien", r: 2, sz: [20, 50], n: ["배스", "Largemouth bass"], d: ["토종 물고기를 잡아먹는 외래종. 생태 조사팀이 반긴다.", "An invasive that eats native fish. The ecology team is glad."] },
    { id: "idcard", ic: "🪪", k: "junk", r: 2, sz: [8, 9], n: ["젖은 학생증", "Soggy student ID"], d: ["주인에게 돌려줬다. 사진은 본인보다 훨씬 긴장한 얼굴이었다.", "Returned to its owner. The photo looked far more nervous than they did."] },
    { id: "earbud", ic: "🎧", k: "junk", r: 1, sz: [2, 3], n: ["이어폰 한 짝", "One earbud"], d: ["세상의 모든 이어폰은 결국 한 짝만 남는다.", "Every pair of earbuds ends up as one."] },
    { id: "umbrella", ic: "☂️", k: "junk", r: 1, sz: [60, 90], n: ["찢어진 우산", "Torn umbrella"], d: ["갑천 바람을 이기지 못한 우산의 최후.", "An umbrella that lost to the wind off the river."] },
    { id: "feather", ic: "🪶", k: "junk", r: 1, sz: [15, 30], n: ["거위 깃털", "Goose feather"], d: ["연못 주인님의 깃털. 돌려 달라고 하기 전에 주머니에 넣자.", "A feather from the pond's real owners. Pocket it before they ask."] },
    { id: "notebook", ic: "📓", k: "junk", r: 2, sz: [20, 26], n: ["젖은 실험 노트", "Soggy lab notebook"], d: ["마지막 장에 '이번엔 된다'라고 적혀 있다. 되었기를.", "The last page says 'this time it works.' Hope it did."] },
    { id: "bottle", ic: "🍾", k: "spec", r: 4, sz: [20, 25], n: ["유리병 편지", "Message in a bottle"], d: ["'이 편지를 주운 사람은 오늘 하루 쉬어도 됩니다.' 날짜는 없다.", "'Whoever finds this may take today off.' No date."] }
  ];
  const fresh = () => ({ dex: {}, day: "", casts: 0, xp: 0 });
  let S = fresh(); try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const today = () => String(K.clock?.day ?? new Date().toDateString());
  const newDay = () => { if (S.day !== today()) { S.day = today(); S.casts = 0; S.xp = 0; } };
  const hour = () => K.clock?.hour ?? new Date().getHours();
  const month = () => K.clock?.month || K.nature?.month || new Date().getMonth() + 1;

  // 주간 월척 대회
  const weekNo = () => Math.floor((K.clock?.day ?? Math.floor(Date.now() / 864e5)) / 7);
  function cup() {
    const w = weekNo(), c = S.cup;
    if (!c || c.week !== w) {
      if (c && c.best > 0 && c.week < w) {
        const t = CATCH.find(x => x.id === c.target), xp = Math.min(150, 50 + Math.round(c.best));
        K.rpg?.addXP?.(xp, L("월척 대회", "Big fish cup"));
        K.toast?.("🏆 " + L(`지난주 월척 대회: ${P(t.n)} ${c.best}cm. +${xp} XP`, `Last week's big fish cup: ${P(t.n)} ${c.best}cm. +${xp} XP`), true);
      }
      const pool = CATCH.filter(x => (x.k === "fish" || x.k === "alien") && x.r <= 3 && !x.night);
      S.cup = { week: w, target: pool[((w * 2654435761) >>> 0) % pool.length].id, best: 0 }; save();
    }
    return S.cup;
  }
  function roll(opt = {}) {
    const night = hour() >= 20 || hour() < 5, rain = (K.weather?.kind || opt.weather) === "rain", m = opt.month || month();
    const pool = CATCH.filter(c => (!c.mo || c.mo.includes(m)) && (!c.night || night));
    let sum = 0; const w = pool.map(c => { let x = [0, 10, 4, 1.5, .4][c.r]; if (c.rain && rain) x *= 3; if (c.k === "junk") x *= .7; sum += x; return x; });
    let t = Math.random() * sum, c = pool[0];
    for (let i = 0; i < pool.length; i++) { t -= w[i]; if (t <= 0) { c = pool[i]; break; } }
    const size = Math.round((c.sz[0] + (c.sz[1] - c.sz[0]) * Math.pow(Math.random(), 1.6)) * 10) / 10;
    return { id: c.id, size };
  }
  function land(id, size) {
    const c = CATCH.find(x => x.id === id); if (!c) return null; newDay();
    const e = S.dex[id] || (S.dex[id] = { n: 0, best: 0 }), first = !e.n, record = size > e.best;
    e.n++; if (record) e.best = size;
    const cp = cup(); let cupRec = false;
    if (cp.target === id && size > cp.best) { cp.best = size; cupRec = true; }
    let xp = (first ? 30 : 6) + c.r * 4 + (c.id === "idcard" ? 10 : 0);
    xp = Math.max(0, Math.min(xp, DAY_XP - S.xp)); S.xp += xp; save();
    if (xp) K.rpg?.addXP?.(xp, L("낚시", "Fishing"));
    K.emit?.("fishCatch", { id, size, first, record, cup: cupRec });
    return { c, first, record, xp, cupRec };
  }

  K.onBuilt(function () {
    const N = K.nature;
    const water = (x, z) => N?.inPond ? N.inPond(x, z) : null;
    const facing = () => { const y = K.player.cam.yaw; return [Math.sin(y), Math.cos(y)]; };
    function canCast() {
      const p = K.player?.pos; if (!p || K.inside || K.vehicles?.active || (N?.ice || 0) > .6) return false;
      if (water(p.x, p.z) != null) return false;
      const [fx, fz] = facing(); return water(p.x + fx * 3, p.z + fz * 3) != null || water(p.x + fx * 5, p.z + fz * 5) != null;
    }

    // 화면
    let dialog = null, game = null;
    const el = (tg, c, x) => { const e = document.createElement(tg); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#fishing .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#fishing .pond{position:relative;height:150px;border-radius:12px;background:linear-gradient(#3b6f8f,#1f4a63);overflow:hidden;margin:8px 0}" +
      "#fishing .bob{position:absolute;left:50%;top:55%;font-size:30px;transform:translate(-50%,-50%);animation:fbob 1.6s ease-in-out infinite}#fishing .bob.bite{animation:fbite .18s linear infinite}" +
      "@keyframes fbob{50%{transform:translate(-50%,-40%)}}@keyframes fbite{50%{transform:translate(-50%,-10%)}}" +
      "#fishing .bang{position:absolute;left:50%;top:14%;transform:translateX(-50%);font:800 30px system-ui;color:#ffd75e}" +
      "#fishing .bar{height:14px;border-radius:7px;background:#0d1622;margin:6px 0;overflow:hidden}#fishing .bar i{display:block;height:100%;width:0}#fishing .ten i{background:linear-gradient(90deg,#55c08a,#f2c14e,#e5534b)}#fishing .pro i{background:#5aa8f0}" +
      "#fishing .big{width:100%;padding:16px;font-size:18px;touch-action:none;user-select:none}#fishing .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;margin:8px 0}#fishing .grid div{background:#223247;border-radius:8px;padding:6px 8px;font-size:13px}#fishing .grid .off{opacity:.45}";
    document.head.append(css);
    const stop = () => { if (game) { cancelAnimationFrame(game.raf); clearTimeout(game.tm); game = null; } };
    const ensure = () => {
      if (dialog) return dialog;
      dialog = el("dialog", "album"); dialog.id = "fishing"; dialog.setAttribute("aria-labelledby", "fishing-title");
      dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
      dialog.addEventListener("close", () => { if (!dialog.open) stop(); });
      dialog.addEventListener("keydown", e => { if (e.code !== "Space" || !game) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) press(true); });
      dialog.addEventListener("keyup", e => { if (e.code === "Space" && game) { e.preventDefault(); press(false); } });
      document.body.append(dialog); return dialog;
    };
    const head = t => { const h = el("h2", null, t); h.id = "fishing-title"; return h; };
    const dexCount = () => CATCH.filter(c => S.dex[c.id]).length;

    function open() {
      const d = ensure(); stop(); newDay();
      d.replaceChildren(head("🎣 " + L("연못 낚시 도감", "Pond fishing log")));
      d.append(el("p", "sub", L(`도감 ${dexCount()}/${CATCH.length}, 오늘 던진 횟수 ${S.casts}`, `Log ${dexCount()}/${CATCH.length}, casts today ${S.casts}`)));
      const cp = cup(), ct = CATCH.find(x => x.id === cp.target);
      d.append(el("p", "sub", "🏆 " + L(`이번 주 월척 대회: ${P(ct.n)}, 내 기록 ${cp.best ? cp.best + "cm" : "없음"}. 주가 바뀌면 기록만큼 보상.`, `This week's big fish cup: ${P(ct.n)}, my best ${cp.best ? cp.best + "cm" : "none"}. Rewards when the week ends.`)));
      const grid = el("div", "grid");
      for (const c of CATCH) {
        const e = S.dex[c.id], box = el("div", e ? "" : "off");
        box.textContent = e ? `${c.ic} ${P(c.n)}  ${e.best}cm x${e.n}` : "❔ " + L("아직 못 낚음", "Not caught yet");
        if (e) box.title = P(c.d);
        grid.append(box);
      }
      const row = el("div", "row");
      if (canCast()) row.append(btn("🎣 " + L("던지기", "Cast"), cast));
      else d.append(el("p", "sub", L("연못가에 서서 물 쪽을 보면 E로 낚시할 수 있어요.", "Stand at a pond's edge facing the water and press E to fish.")));
      row.append(btn(L("닫기", "Close"), () => d.close()));
      d.append(grid, row); if (!d.open) d.showModal();
    }

    function cast() {
      const d = ensure(); stop(); newDay();
      S.casts++; save(); K.clock?.advance?.(10);
      const wary = S.casts > DAY_CASTS, fish = roll(), c = CATCH.find(x => x.id === fish.id);
      d.replaceChildren(head("🎣 " + L("찌를 보는 중", "Watching the float")));
      const info = el("p", "sub", wary ? L("오늘은 물고기들이 경계한다. 입질이 뜸하다.", "The fish are wary today. Bites are rare.") : L("찌가 크게 흔들리면 당기세요. 너무 일찍 당기면 놓쳐요.", "Pull when the float dips hard. Too early and it gets away."));
      const pond = el("div", "pond"), bob = el("div", "bob", "🔴"), bang = el("div", "bang", ""); pond.append(bob, bang);
      const ten = el("div", "bar ten"), pro = el("div", "bar pro"); ten.append(el("i")); pro.append(el("i")); ten.hidden = pro.hidden = true;
      const touch = matchMedia("(pointer: coarse)").matches, pull = el("button", "big", touch ? L("당기기 (누르고 있기)", "Pull (hold)") : L("당기기 (스페이스)", "Pull (Space)")); pull.type = "button";
      pull.addEventListener("pointerdown", e => { e.preventDefault(); press(true); }); for (const ev of ["pointerup", "pointerleave", "pointercancel"]) pull.addEventListener(ev, () => press(false));
      const row = el("div", "row"); row.append(btn(L("그만두기", "Give up"), open));
      d.append(info, pond, ten, pro, pull, row); if (!d.open) d.showModal();
      game = { phase: "wait", fish, c, hold: false, tension: 0, prog: .15, fight: 0, raf: 0, tm: 0, t0: performance.now(), ui: { info, bob, bang, ten, pro, pull } };
      const g = game, wait = (wary ? 9000 : 1800) + Math.random() * (wary ? 6000 : 3500);
      g.tm = setTimeout(() => { if (game !== g) return; g.phase = "bite"; g.bite = performance.now(); bob.className = "bob bite"; bang.textContent = "!"; K.audio?.blip?.(880, .06, "square", .03); g.tm = setTimeout(() => { if (game === g && g.phase === "bite") miss(L("입질을 놓쳤다. 미끼만 사라졌다.", "Missed the bite. Only the bait is gone.")); }, 1000); }, wait);
    }
    function press(down) {
      const g = game; if (!g) return;
      if (g.phase === "wait" && down) return miss(L("너무 일찍 당겼다. 물고기가 놀라 달아났다.", "Pulled too early. The fish fled."));
      if (g.phase === "bite" && down) { clearTimeout(g.tm); reelStart(g); }
      g.hold = !!down;
    }
    function reelStart(g) {
      g.phase = "reel"; g.ui.bang.textContent = ""; const h2 = dialog?.querySelector("h2"); if (h2) h2.textContent = "🎣 " + L("줄 감는 중", "Reeling in"); g.ui.ten.hidden = g.ui.pro.hidden = false;
      g.ui.info.textContent = L("누르고 있으면 감기고, 장력이 빨개지면 손을 떼세요. '!!'일 때 버티기 조심.", "Hold to reel, let go when the tension turns red. Careful during '!!'.");
      const pow = .6 + g.c.r * .25 + (g.c.k === "junk" ? -.3 : 0);
      let last = performance.now();
      const step = now => {
        if (game !== g) return;
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        g.fight -= dt; if (g.fight < -1.2 - Math.random() * 2) g.fight = .6 + Math.random() * .8 * pow;
        const fighting = g.fight > 0;
        g.ui.bang.textContent = fighting ? "!!" : "";
        if (g.hold) { g.tension += dt * (fighting ? 1.1 * pow : .35); g.prog += dt * (fighting ? .05 : .22 / pow); }
        else { g.tension -= dt * .7; g.prog -= dt * (fighting ? .1 * pow : .03); }
        g.tension = Math.max(0, g.tension);
        g.ui.ten.firstChild.style.width = Math.min(100, g.tension * 100) + "%"; g.ui.pro.firstChild.style.width = Math.max(0, Math.min(100, g.prog * 100)) + "%";
        if (g.tension >= 1) return miss(L("툭. 줄이 끊어졌다.", "Snap. The line broke."));
        if (g.prog <= 0) return miss(L("줄이 너무 느슨해 빠져나갔다.", "The line went slack and it slipped away."));
        if (g.prog >= 1) return caught(g);
        g.raf = requestAnimationFrame(step);
      };
      g.raf = requestAnimationFrame(step);
    }
    function after(title, lines) {
      const d = ensure(); stop();
      d.replaceChildren(head(title)); for (const t of lines) d.append(el("p", null, t));
      const row = el("div", "row");
      if (canCast()) row.append(btn("🎣 " + L("한 번 더", "Cast again"), cast));
      row.append(btn(L("도감", "Log"), open), btn(L("닫기", "Close"), () => d.close()));
      d.append(row);
    }
    function miss(why) { after("🎣 " + L("놓쳤다", "Got away"), [why]); K.emit?.("fishMiss", {}); }
    function caught(g) {
      const r = land(g.fish.id, g.fish.size), c = r.c;
      const what = { alien: L("외래종이라 생태 조사팀에 넘겼다.", "Invasive, so it went to the ecology survey team."), junk: L("가방에 넣었다.", "Into the bag it goes."), spec: "", fish: L("사진을 찍고 놓아주었다.", "Took a photo and let it go.") }[c.k];
      after(c.ic + " " + P(c.n) + " " + g.fish.size + "cm", [P(c.d), [what, r.first ? L("도감에 새로 올렸다!", "New log entry!") : "", r.record && !r.first ? L("최대 크기 기록!", "Size record!") : "", r.cupRec ? "🏆 " + L("이번 주 월척 대회 기록!", "New big fish cup record!") : "", r.xp ? "+" + r.xp + " XP" : ""].filter(Boolean).join(" ")]);
    }

    cup();
    (K.interactors = K.interactors || []).push({
      prompt: () => (!dialog?.open && canCast() ? "🎣 " + L("낚시하기", "Fish") : null),
      interact: () => { if (dialog?.open || !canCast()) return false; cast(); return true; }
    });
    if (K.addButton) K.addButton("fishing", "🎣", L("낚시 도감", "Fishing log"), open);
    try { K.dock?.assign?.("fishing", "play"); } catch (e) {}
    (K.helpLines = K.helpLines || []).push(L("🎣 연못가에서 물 쪽을 보고 E로 낚시", "🎣 Face the water at a pond's edge and press E to fish"));
    K.fishing = { open, cast, canCast, roll, land, cup, CATCH: CATCH.map(c => c.id), get state() { return S; }, get game() { return game; }, press };
  });
})();
