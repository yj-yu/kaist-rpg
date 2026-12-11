/* campus-daily.js: 오늘의 KAIST 챌린지. 관악 RPG의 오늘의 챌린지 보드(campus-daily.js)를 KAIST 판 API로 다시 만든 것.
   - 기기 날짜(현지 자정 기준)마다 과제 묶음에서 세 개를 고른다. 같은 날이면 누구나 같은 세 개.
   - 과제는 이미 있는 이벤트와 상태만 본다: visit(건물 종류, 구역), lore, campusStory, arcadeWin, emoteSent, 걷기 거리, 탈것 거리.
   - 하나 끝낼 때마다 XP, 셋 다 끝내면 보너스 XP와 연속 출석(스트릭). 메쉬, 네트워크 없음. 0.5초마다 거리만 잰다.
   저장: localStorage "kaist.daily.v1" {day, prog:{id:n}, done:{id:1}, counted:{taskAndBuilding:1}, bonus, streak, last, best}
   API: KRPG.daily = { today(), open(), state }  끄기: ?daily=0 */
(function () {
  "use strict";
  if (/[?&]daily=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b);
  const KEY = "kaist.daily.v1";
  const dayNo = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); };
  const record = v => v !== null && typeof v === "object" && !Array.isArray(v);
  let S = { day: -1, tasks: [], prog: {}, done: {}, counted: {}, bonus: false, streak: 0, last: -1, best: 0 };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null");
    if (record(s)) S = { ...S, ...s, prog: record(s.prog) ? s.prog : {}, done: record(s.done) ? s.done : {}, counted: record(s.counted) ? s.counted : {} };
  } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };

  /* 과제 묶음. kind/zone은 visit 이벤트로, ev는 다른 이벤트 이름으로, walk/ride는 미터로 센다. */
  const POOL = [
    { id: "food", kind: "food", goal: 2, xp: 40, i: "🍚", t: ["식당이나 카페 두 곳 들르기", "Stop by two cafeterias or cafes"] },
    { id: "lib", kind: "library", goal: 1, xp: 40, i: "📚", t: ["도서관에 들러 자리 확인하기", "Check for a free seat at a library"] },
    { id: "lab", kind: "lab", goal: 3, xp: 55, i: "🔬", t: ["연구 시설 세 곳 지나가며 둘러보기", "Look in on three research facilities"] },
    { id: "lecture", kind: "lecture", goal: 3, xp: 50, i: "🏫", t: ["강의동 세 곳 출석 도장", "Get attendance stamps at three lecture halls"] },
    { id: "dorm", kind: "dorm", goal: 2, xp: 45, i: "🛏️", t: ["기숙사 두 곳 둘러보기", "Swing by two dormitories"] },
    { id: "zoneN", zone: "N", goal: 3, xp: 50, i: "🧭", t: ["북쪽(N) 구역 건물 세 곳", "Three buildings in the North (N) zone"] },
    { id: "zoneE", zone: "E", goal: 3, xp: 50, i: "🧭", t: ["동쪽(E) 구역 건물 세 곳", "Three buildings in the East (E) zone"] },
    { id: "zoneW", zone: "W", goal: 3, xp: 50, i: "🧭", t: ["서쪽(W) 구역 건물 세 곳", "Three buildings in the West (W) zone"] },
    { id: "walk", walk: true, goal: 800, xp: 45, i: "👟", t: ["캠퍼스 800m 걷기", "Walk 800 m around campus"] },
    { id: "ride", ride: true, goal: 1500, xp: 45, i: "🚌", t: ["탈것으로 1.5km 이동하기", "Travel 1.5 km by vehicle"] },
    { id: "lore", ev: "lore", goal: 1, xp: 45, i: "📜", t: ["캠퍼스 이야기 하나 새로 찾기", "Discover a new campus story"] },
    { id: "story", ev: "campusStory", goal: 1, xp: 55, i: "💬", t: ["캠퍼스 사람들 이야기 하나 진행하기", "Move a campus story forward"] },
    { id: "arcade", ev: "arcadeWin", goal: 1, xp: 50, i: "🕹️", t: ["로비 오락실에서 한 판 이기기", "Win a round at a lobby arcade"] },
    { id: "role", ev: "roleStory", goal: 2, xp: 45, i: "🎭", t: ["역할 이야기 두 걸음 나아가기", "Take two steps in your role story"] },
    { id: "stars", ev: "stargaze", goal: 1, xp: 40, i: "🔭", t: ["노천극장에서 별자리 하나 잇기", "Trace a constellation at the Amphitheater"] },
    { id: "askway", ev: "askWay", ok: e => e?.ok, goal: 2, xp: 40, i: "❓", t: ["길 묻는 사람 두 명 안내하기", "Give directions to two people"] },
    { id: "lost", ev: "lostReturn", goal: 2, xp: 45, i: "🧺", t: ["분실물 두 개 주인에게 돌려주기", "Return two lost items to their owners"] },
    { id: "legend", ev: "legend", goal: 1, xp: 45, i: "👻", t: ["캠퍼스 괴담 하나 살피기", "Investigate a campus legend"] },
    { id: "photo", ev: "photoContest", goal: 1, xp: 40, i: "📸", t: ["사진 공모전에 한 장 출품하기", "Submit a photo to the contest"] },
    { id: "fish", ev: "fishCatch", goal: 2, xp: 40, i: "🎣", t: ["연못에서 무엇이든 두 번 낚기", "Catch anything twice at a pond"] },
    { id: "favor", ev: "specialQuest", goal: 1, xp: 60, i: "🤝", t: ["특수 인물의 부탁 하나 들어주기", "Finish a special person's request"] },
    { id: "chat", ev: "pedTalk", goal: 3, xp: 35, i: "💬", t: ["지나가는 사람 세 명과 이야기하기", "Chat with three passersby"] },
    { id: "special", ev: "specialTalk", goal: 1, xp: 40, i: "⭐", t: ["특수 인물 한 명과 이야기하기", "Talk with a special person"] },
    { id: "busk", ev: "busk", need: "busker", goal: 1, xp: 45, i: "🎸", t: ["캠퍼스 명당에서 버스킹 한 번", "Busk once at a campus spot"] },
    { id: "class", ev: "lecture", need: "lectures", goal: 2, xp: 45, i: "🎓", t: ["강의 두 번 듣기(과목 건물 카드)", "Attend two lectures (course building cards)"] },
    { id: "sitcom", ev: "sitcomEnd", ok: e => e?.fresh, need: "sitcom", goal: 1, xp: 35, i: "🎬", t: ["시트콤 새 결말 하나 보기", "See a new sitcom ending"] },
    { id: "clue", ev: "mysteryClue", need: "mystery", goal: 1, xp: 40, i: "🔎", t: ["캠퍼스 사건 단서 하나 얻기", "Get a clue for the campus case"] },
    { id: "gig", ev: "gig", need: "gigs", goal: 1, xp: 40, i: "💼", t: ["캠퍼스 알바 한 번 하기", "Work one campus job shift"] },
    { id: "emote", ev: "emoteSent", goal: 2, xp: 35, i: "🙌", t: ["감정표현 두 번 하기", "Use emotes twice"] }
  ];
  const BONUS = 120;

  // 날짜로 고르는 작은 난수(mulberry32). 같은 날 같은 결과.
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  function pick(day, usable) {
    const r = rng(day * 7919 + 17), list = usable.slice(), out = [];
    while (out.length < 3 && list.length) {
      const x = list.splice(Math.floor(r() * list.length), 1)[0];
      // 건물 방문형만 셋이 되지 않게 섞는다
      if (out.length === 2 && out.every(q => q.kind || q.zone) && (x.kind || x.zone) && list.some(q => !(q.kind || q.zone))) { list.push(x); continue; }
      out.push(x);
    }
    return out;
  }

  K.onBuilt(function () {
    const inside = K.buildings.filter(B => B.b.in && (B.b.n || B.b.d));
    // 지도에 그 종류 건물이 모자라면 그 과제는 빼고 고른다
    const usable = POOL.filter(q => !(q.need && new RegExp(`[?&]${q.need}=0\\b`).test(location.search))).filter(q => q.kind ? inside.filter(B => B.b.k === q.kind).length >= q.goal
      : q.zone ? inside.filter(B => (B.b.d || "")[0] === q.zone).length >= q.goal : true);
    let today = [];
    let lx = null, lz = null, acc = 0, walkAcc = 0, rideAcc = 0;
    function roll(d) {
      if (S.day !== d) {
        // 어제 다 끝냈으면 스트릭 유지, 하루 넘게 비면 끊긴다
        if (S.last >= 0 && d - S.last > 1) S.streak = 0;
        S.day = d; S.tasks = []; S.prog = {}; S.done = {}; S.counted = {}; S.bonus = false;
        lx = lz = null; walkAcc = rideAcc = 0;
        save();
      }
      // 시험용: ?dailyTasks=id,id,id 로 과제를 고정한다(과제 묶음이 늘어도 시험이 흔들리지 않게)
      const fixed = (location.search.match(/[?&]dailyTasks=([\w,]+)/) || [])[1];
      if (fixed) { today = fixed.split(",").map(id => POOL.find(q => q.id === id)).filter(Boolean); return; }
      // 같은 날 배포로 과제 묶음이 늘어도 이미 받은 과제와 진행 상황은 유지한다.
      // 이전 저장에는 과제 ID 목록이 없으므로 기록된 진행 과제부터 복원한다.
      const previous = Array.isArray(S.tasks) && S.tasks.length ? S.tasks
        : [...new Set([...Object.keys(S.done), ...Object.keys(S.prog).filter(id => S.prog[id] > 0)])];
      const byId = new Map(usable.map(q => [q.id, q]));
      today = [...new Set(previous)].map(id => byId.get(id)).filter(Boolean).slice(0, 3);
      // 삭제되거나 비활성화된 과제만 가능한 과제로 채운다.
      for (const q of [...pick(d, usable), ...usable]) {
        if (today.length >= 3) break;
        if (!today.includes(q)) today.push(q);
      }
      const ids = today.map(q => q.id);
      if (!Array.isArray(S.tasks) || S.tasks.length !== ids.length || ids.some((id, i) => id !== S.tasks[i])) {
        S.tasks = ids; save();
      }
    }
    roll(dayNo());
    function syncDay() {
      const day = dayNo();
      if (S.day === day) return;
      roll(day); render();
    }

    function bump(q, n) {
      if (!today.includes(q) || S.done[q.id]) return;
      S.prog[q.id] = Math.min(q.goal, (S.prog[q.id] || 0) + n);
      if (S.prog[q.id] >= q.goal) {
        S.done[q.id] = 1; save();
        K.rpg.addXP(q.xp, L("오늘의 챌린지", "Daily challenge"));
        K.toast?.(q.i + " " + L("오늘의 챌린지 완료: ", "Daily challenge done: ") + L(q.t[0], q.t[1]) + " +" + q.xp + " XP", true);
        if (!S.bonus && today.every(x => S.done[x.id])) {
          S.bonus = true;
          if (S.last !== S.day) { S.streak = (S.last === S.day - 1 ? S.streak : 0) + 1; S.last = S.day; S.best = Math.max(S.best || 0, S.streak); }
          save();
          const extra = BONUS + Math.min(6, S.streak - 1) * 20;
          K.rpg.addXP(extra, L("오늘의 챌린지 모두 완료", "All daily challenges"));
          K.toast?.("🎉 " + L(`오늘의 KAIST 완주! 연속 ${S.streak}일 +${extra} XP`, `Daily KAIST complete! ${S.streak}-day streak +${extra} XP`), true);
          K.emit("dailyComplete", { streak: S.streak });
        }
      } else save();
      render();
    }

    // 건물 방문: 같은 날 같은 건물은 한 번만 센다
    K.on("visit", ({ B }) => {
      if (!B || !B.b.in) return;
      syncDay();
      const key = K.rpg.key(B);
      for (const q of today) {
        if (S.done[q.id]) continue;
        if (!(q.kind ? B.b.k === q.kind : q.zone ? (B.b.d || "")[0] === q.zone : false)) continue;
        const mark = q.id + ":" + key;
        if (S.counted[mark]) continue;
        S.counted[mark] = 1; bump(q, 1);
      }
    });
    for (const q of POOL) if (q.ev) K.on(q.ev, e => { if (q.ok && !q.ok(e)) return; syncDay(); bump(q, 1); });

    // 걷기, 탈것 거리: 0.5초마다 위치 차이를 잰다. 순간이동(문, 여행)처럼 큰 점프는 버린다.
    K.onFrame(dt => {
      acc += dt; if (acc < .5) return; acc = 0;
      syncDay();
      const p = K.player && K.player.pos; if (!p) return;
      if (lx === null) { lx = p.x; lz = p.z; return; }
      const d = Math.hypot(p.x - lx, p.z - lz); lx = p.x; lz = p.z;
      if (d < .2 || d > 40) return;
      const riding = !!(K.vehicles && K.vehicles.active);
      if (riding) rideAcc += d; else if (d < 8) walkAcc += d;
      const w = today.find(q => q.walk), r = today.find(q => q.ride);
      if (w && walkAcc >= 20) { bump(w, Math.round(walkAcc)); walkAcc = 0; } else if (!w) walkAcc = 0;
      if (r && rideAcc >= 30) { bump(r, Math.round(rideAcc)); rideAcc = 0; } else if (!r) rideAcc = 0;
    });

    /* 화면: 메뉴 단추(campus-dock의 "내 생활" 갈래)와 작은 창 */
    let dialog = null;
    const css = document.createElement("style");
    css.textContent = "#daily{width:min(400px,90vw);border:1px solid #7fc8ff;border-radius:14px;background:#f4f9ff;color:#14213d;padding:16px 18px;font:14px/1.5 system-ui,sans-serif}" +
      "#daily::backdrop{background:#0006}#daily h2{margin:0 0 4px;font-size:18px}#daily .sub{margin:0 0 12px;color:#4a5d78;font-size:13px}" +
      "#daily li{list-style:none;margin:0 0 10px;padding:8px 10px;border-radius:10px;background:#fff;border:1px solid #d5e4f5}#daily li.ok{background:#e6f6ea;border-color:#9fd3ab}" +
      "#daily ul{padding:0;margin:0}#daily .bar{height:6px;border-radius:3px;background:#dfe8f3;margin-top:5px;overflow:hidden}#daily .bar i{display:block;height:100%;background:#004191}#daily li.ok .bar i{background:#2f9e52}" +
      "#daily .row{display:flex;justify-content:space-between;gap:8px}#daily .xp{color:#4a5d78;white-space:nowrap}#daily footer{display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:13px}" +
      "#daily button{font:inherit;min-height:36px;padding:0 14px;border:0;border-radius:8px;background:#004191;color:#fff;cursor:pointer}";
    document.head.append(css);
    const unit = q => q.walk || q.ride ? (n => (n >= 1000 ? (n / 1000).toFixed(1) + "km" : Math.round(n) + "m")) : (n => String(n));
    function render() {
      if (!dialog || !dialog.open) return;
      const n = today.filter(q => S.done[q.id]).length;
      dialog.replaceChildren();
      const h = document.createElement("h2"); h.id = "daily-title"; h.textContent = "📅 " + L("오늘의 KAIST", "Daily KAIST");
      const sub = document.createElement("p"); sub.className = "sub";
      sub.textContent = L(`셋 다 끝내면 보너스 ${BONUS} XP, 날마다 이어 하면 더 붙어요. 자정에 바뀝니다.`, `Finish all three for a ${BONUS} XP bonus, more for streaks. Resets at midnight.`);
      const ul = document.createElement("ul");
      for (const q of today) {
        const v = S.prog[q.id] || 0, ok = !!S.done[q.id], f = unit(q);
        const li = document.createElement("li"); if (ok) li.className = "ok";
        const row = document.createElement("div"); row.className = "row";
        const a = document.createElement("span"); a.textContent = (ok ? "✅ " : q.i + " ") + L(q.t[0], q.t[1]);
        const b = document.createElement("span"); b.className = "xp"; b.textContent = f(v) + " / " + f(q.goal) + "  +" + q.xp;
        row.append(a, b);
        const bar = document.createElement("div"); bar.className = "bar"; const i = document.createElement("i"); i.style.width = Math.round(v / q.goal * 100) + "%"; bar.append(i);
        li.append(row, bar); ul.append(li);
      }
      const ft = document.createElement("footer");
      const s = document.createElement("span");
      s.textContent = L(`${n}/3 완료  🔥 연속 ${S.streak || 0}일 (최고 ${S.best || 0})`, `${n}/3 done  🔥 ${S.streak || 0}-day streak (best ${S.best || 0})`);
      const close = document.createElement("button"); close.type = "button"; close.textContent = L("닫기", "Close"); close.onclick = () => dialog.close();
      ft.append(s, close);
      dialog.append(h, sub, ul, ft);
    }
    function open() {
      syncDay();
      if (!dialog) {
        dialog = document.createElement("dialog"); dialog.id = "daily"; dialog.setAttribute("aria-labelledby", "daily-title");
        dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
        document.body.append(dialog);
      }
      if (!dialog.open) dialog.showModal();
      render();
    }
    if (K.addButton) K.addButton("daily", "📅", L("오늘의 챌린지", "Daily challenges"), open);
    K.daily = {
      today() { syncDay(); return today.map(q => ({ id: q.id, goal: q.goal, prog: S.prog[q.id] || 0, done: !!S.done[q.id] })); },
      open, state: S,
      bump(id, n) { syncDay(); const q = today.find(q => q.id === id); if (q) bump(q, n || 1); }
    };
    // 첫 접속이면 한 번 알려 준다
    setTimeout(() => { if (!today.some(q => S.prog[q.id])) K.toast?.("📅 " + L("오늘의 챌린지가 새로 나왔어요 (내 생활 메뉴)", "New daily challenges are up (My life menu)")); }, 6000);
  });
})();
