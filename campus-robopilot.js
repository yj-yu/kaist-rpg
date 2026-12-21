/* campus-robopilot.js: 🤖📦 송촌 아파트 배송 로봇 시범 운행. campus-intern.js 데모데이에서 제안을 받으면 열린다.
   - 데모데이에 찾던 "시범 단지" 하나가 송촌(daedeok-songchon, 300m)에 생겼다. 매일 10~18시, 하루 한 집.
   - 단지 배치도(5x5)를 보고 로봇에게 화살표 명령(최대 16개)을 넣은 뒤 출발. 계단, 자전거, 놀이터에 부딪히면 "삐빅" 하고 멈춘다. 하루 세 번까지 다시.
   - 세 집에 다 배달하면 회사에서 고맙다는 편지와 XP, 주민들이 로봇에게 이름을 지어 준다.
   이벤트 roboPilot {map, tries, done}
   API: KRPG.roboPilot = {open(), run(cmds), MAPS, state}  저장 "kaist.robopilot.v1"  끄기 ?robopilot=0, 시험 ?roboany=1(자리, 시간, 잠금 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]robopilot=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.robopilot.v1", ANY = /[?&]roboany=1\b/.test(location.search), PLACE = "daedeok-songchon", MAX = 16, TRIES = 3;
  let S = { map: 0, day: -1, tries: 0, done: 0, bumps: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // S 출발, D 문, # 계단, b 자전거, p 놀이터, k 노는 아이들
  const MAPS = [
    { n: ["101동 할머니 댁 김치통", "Kimchi tub for Grandma in building 101"], g: ["S.#..", "..#.b", "....#", "#b...", "..#.D"] },
    { n: ["103동 쌍둥이네 기저귀", "Diapers for the twins in building 103"], g: ["S..p.", "##.p.", "...k.", ".#b#.", "....D"] },
    { n: ["105동 경비실 택배 상자 셋", "Three parcels for the building 105 guard room"], g: ["S#...", ".#.#.", ".#.#.", "...#.", "##.kD"] }
  ];
  const ICON = { S: "🤖", D: "🚪", "#": "🪜", b: "🚲", p: "🛝", k: "🧒", ".": "⬜" };
  const DIRS = { U: [0, -1, "⬆️"], D: [0, 1, "⬇️"], L: [-1, 0, "⬅️"], R: [1, 0, "➡️"] };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const find = (g, ch) => { for (let y = 0; y < g.length; y++) { const x = g[y].indexOf(ch); if (x >= 0) return [x, y]; } return null; };
  // 명령을 따라가 본다: {ok, path, hit}
  function sim(g, cmds) {
    let [x, y] = find(g, "S"); const path = [[x, y]];
    for (const c of cmds) {
      const dd = DIRS[c]; if (!dd) continue;
      const nx = x + dd[0], ny = y + dd[1];
      if (ny < 0 || ny >= g.length || nx < 0 || nx >= g[0].length) return { ok: false, path, hit: "edge" };
      const t = g[ny][nx]; if (!".SD".includes(t)) return { ok: false, path, hit: t };
      x = nx; y = ny; path.push([x, y]); if (t === "D") return { ok: true, path };
    }
    return { ok: false, path, hit: "short" };
  }

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const unlocked = () => ANY || !!K.intern?.state?.offer;
    const openNow = () => ANY || (h() >= 10 && h() < 18);
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const canToday = () => S.map < MAPS.length && (S.day !== d() || (S.tries < TRIES && !S.okToday));
    function run(cmds) {
      if (!unlocked() || S.map >= MAPS.length || !near() || !openNow()) return null;
      if (S.day !== d()) { S.day = d(); S.tries = 0; S.okToday = false; }
      if (S.okToday || S.tries >= TRIES) return null;
      cmds = (cmds || []).slice(0, MAX);
      const m = MAPS[S.map], r = sim(m.g, cmds); S.tries++;
      if (!r.ok) { S.bumps++; save(); K.clock?.advance?.(10); return { ...r, tries: S.tries }; }
      const idx = S.map; S.map++; S.okToday = true; if (S.map >= MAPS.length) S.done = 1; save();
      K.rpg?.addXP?.(S.done ? 150 : 50, L("로봇 시범 운행", "Robot pilot run")); K.clock?.advance?.(20);
      K.emit("roboPilot", { map: idx, tries: S.tries, done: !!S.done });
      return { ...r, tries: S.tries, map: idx, done: !!S.done };
    }
    let dialog = null, cmds = [], anim = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "robopilot"; document.body.append(dialog); dialog.addEventListener("close", () => { if (anim) { clearInterval(anim); anim = null; } }); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🤖 송촌 배송 로봇 시범 운행", "🤖 Songchon delivery robot pilot"));
    function grid(g, at) {
      const box = el("div"); box.id = "robo-grid"; box.style.cssText = `display:grid;grid-template-columns:repeat(${g[0].length},38px);gap:3px;justify-content:center;margin:8px 0`;
      g.forEach((row, y) => [...row].forEach((c, x) => { const here = at && at[0] === x && at[1] === y; const t = el("div", null, here ? "🤖" : c === "S" ? "🟩" : ICON[c]); t.style.cssText = "width:38px;height:38px;display:flex;align-items:center;justify-content:center;font-size:22px;border-radius:6px;background:#1d2a3e"; box.append(t); }));
      return box;
    }
    function planView(msg, at) {
      const m = MAPS[S.map], parts = [title(), el("p", "sub", L(`${S.map + 1}/3 ${m.n[0]}, 오늘 남은 시도 ${TRIES - (S.day === d() ? S.tries : 0)}`, `${S.map + 1}/3 ${m.n[1]}, tries left today ${TRIES - (S.day === d() ? S.tries : 0)}`))];
      if (msg) parts.push(el("p", "say", msg));
      parts.push(grid(m.g, at || find(m.g, "S")));
      const q = el("p", null, cmds.map(c => DIRS[c][2]).join(" ") || L("명령을 넣으세요", "Add commands")); q.id = "robo-cmds"; q.style.cssText = "text-align:center;min-height:24px"; parts.push(q);
      const pad = el("div"); pad.style.cssText = "display:flex;gap:6px;justify-content:center;flex-wrap:wrap";
      for (const k of Object.keys(DIRS)) { const b = btn(DIRS[k][2], () => { if (cmds.length < MAX) { cmds.push(k); planView(msg); } }); b.dataset.dir = k; b.style.fontSize = "20px"; pad.append(b); }
      pad.append(btn("↩️", () => { cmds.pop(); planView(msg); }));
      parts.push(pad);
      const go = btn(L("▶️ 출발", "▶️ Go"), () => {
        const r = run(cmds); if (!r) return open();
        let i = 0; const path = r.path; if (anim) clearInterval(anim);
        anim = setInterval(() => {
          if (!dialog?.open) { clearInterval(anim); anim = null; return; }
          const g = document.getElementById("robo-grid"); if (g) g.replaceWith(grid(m.g, path[Math.min(i, path.length - 1)]));
          if (++i >= path.length) { clearInterval(anim); anim = null; cmds = []; r.ok ? doneView(r) : planView(L(`삐빅! ${r.hit === "short" ? "명령이 모자라 문 앞까지 못 갔다." : r.hit === "edge" ? "단지 밖으로 나가려 했다." : `${ICON[r.hit]} 앞에서 멈췄다.`}`, `Beep! ${r.hit === "short" ? "Ran out of commands before the door." : r.hit === "edge" ? "Tried to leave the complex." : `Stopped at the ${ICON[r.hit]}.`}`), path[path.length - 1]); }
        }, 180);
      }); go.id = "robo-go"; go.style.marginTop = "6px"; parts.push(go);
      frame(parts);
    }
    function doneView(r) {
      const h3 = el("h3", null, r.done ? L("📦 세 집 배달 끝!", "📦 All three delivered!") : L("📦 배달 완료", "📦 Delivered")); h3.id = "robo-done";
      const lines = [L("할머니: \"아이고, 기계가 인사도 하네.\" 로봇 머리를 쓰다듬으신다.", "Grandma: \"Oh my, the machine even says hello.\" Grandma pats its head."), L("쌍둥이 아빠: \"계단 앞에서 멈추는 거 진짜 감동이에요.\"", "The twins' dad: \"It stopping before the stairs, honestly, that's touching.\""), L("경비원님: \"이 녀석 이름 '송이' 어때? 송촌의 송.\"", "The guard: \"How about we name it Songi? Song from Songchon.\"")];
      const parts = [title(), h3, el("p", "say", lines[r.map] || "")];
      if (r.done) parts.push(el("p", null, L("팀장 문자: \"시범 단지 결과 최고예요. 다음 여름 자리, 진짜로 비워 둘게요.\"", "Text from the lead: \"Best pilot results yet. Next summer's seat is truly yours.\"")));
      parts.push(el("p", "sub", L(`XP +${r.done ? 150 : 50}`, `+${r.done ? 150 : 50} XP`)));
      frame(parts);
    }
    function open() {
      const parts = [title()];
      if (!unlocked()) { parts.push(el("p", null, L("관평 로봇 회사 데모데이에서 제안을 받으면 열려요.", "Unlocks once you get an offer at the Gwanpyeong robotics demo day."))); return frame(parts); }
      if (S.map >= MAPS.length) { parts.push(el("p", null, L("송이는 오늘도 단지를 돌고 있다. 아이들이 뒤를 졸졸 따라간다.", "Songi is making its rounds again. Kids trail behind it."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 동네 시범 단지예요. 버스로 가요.`, `It's the pilot complex in ${pname()}. Take a bus.`))); return frame(parts); }
      if (!openNow()) { parts.push(el("p", null, L("시범 운행은 10시부터 18시까지예요.", "Pilot runs are 10:00 to 18:00."))); return frame(parts); }
      if (!canToday()) { parts.push(el("p", null, S.okToday && S.day === d() ? L("오늘 배달은 끝. 내일 다음 집.", "Today's delivery is done. Next home tomorrow.") : L("로봇 배터리가 바닥났다. 내일 다시.", "The robot's battery is drained. Try again tomorrow."))); return frame(parts); }
      cmds = []; planView(S.map === 0 && S.tries === 0 ? L("팀장: \"단지 배치도 보고 길만 짜 줘요. 계단은 절대 안 돼요.\"", "Lead: \"Just plan the route from the site map. Never the stairs.\"") : null);
    }
    K.on("intern", e => { if (e?.stage === "demo" && e.ok) setTimeout(() => K.toast?.("📦 " + L(`팀장: "송촌에 시범 단지가 정해졌어요! 주말이든 평일이든 10~18시에 와서 로봇 길 좀 짜 줘요."`, `Lead: "We've got a pilot complex in Songchon! Come by 10:00-18:00 any day and plan the robot's routes."`), true), 1500); });
    (K.goalHooks = K.goalHooks || []).push(() => unlocked() && !ANY && S.map < MAPS.length && canToday() ? { ic: "📦", color: "#2e86c1", t: L("송촌 로봇 시범 운행", "Songchon robot pilot"), m: `${S.map}/3`, go: () => open() } : null);
    K.roboPilot = { open, run, sim, MAPS, get state() { return S; } };
  });
})();
