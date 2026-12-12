/* campus-patrol.js: 🔦 야간 순찰 알바. 밤(게임 22~01시) 정문 경비실(E1) 카드에서 순찰을 맡으면, 그날 밤 건물 넷이 차례로 빛기둥(메시 하나)으로 뜬다.
   - 건물 앞 12m에 닿으면 그 자리의 작은 사건 하나(능력치 길 셋, 성공 55% + 단계 x 10%). 넷을 다 돌고 경비실로 돌아오면 일당.
   - 일당 20,000원 + 잘 처리한 사건마다 3,000원. 밤마다 한 번. 사감 조교(dormhead)를 만났으면 사건 하나에 한마디 거든다.
   이벤트 patrolCase {id, ok}, patrol {ok, pay}
   API: KRPG.patrol = {open(), start(), solve(i), stop(), state, run}  저장 "kaist.patrol.v1"  끄기 ?patrol=0, 시험 ?patrolany=1 ?patrolluck=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]patrol=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.patrol.v1", ANY = /[?&]patrolany=1\b/.test(location.search), LUCK = /[?&]patrolluck=1\b/.test(location.search);
  const BASE = 20000, BONUS = 3000;
  let S = { night: -1, n: 0, ok: 0, pay: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const POOL = ["E9", "E11", "E15", "N1", "W2", "N13", "E14", "E3", "N11", "W8"];
  const CASES = [
    ["lights", "💡", ["불이 켜진 채 빈 실습실", "An empty lab with the lights on"], [
      ["int", ["장비 전원부터 차례로 확인", "Check equipment power one by one"], ["돌아가던 3D 프린터만 남기고 껐다. 출력 중이라는 쪽지가 있었다.", "You turn everything off except the 3D printer. A note says it's mid-print."], ["프린터까지 꺼 버렸다. 내일 아침 누군가 울겠다.", "You switch off the printer too. Someone will cry tomorrow."]],
      ["cha", ["단톡에 '불 끄고 가세요' 공지 부탁", "Ask them to post a 'lights off' reminder"], ["과대표가 바로 공지를 올렸다. 답장 이모티콘이 쏟아졌다.", "The class rep posts it immediately. Emoji replies flood in."], ["답이 없다. 다들 자나 보다.", "No reply. Everyone's asleep."]],
      ["str", ["층마다 뛰어다니며 다 끄기", "Run every floor and switch it all off"], ["오 층까지 다 돌았다. 건물이 고요해졌다.", "All five floors done. The building goes quiet."], ["계단에서 숨이 차 삼 층에서 멈췄다.", "You run out of breath on the third floor."]]]],
    ["goose", "🪿", ["로비에 들어온 거위 한 마리", "A goose wandered into the lobby"], [
      ["art", ["빵 조각으로 길을 만들어 밖으로", "Lead it out with a breadcrumb trail"], ["거위가 위풍당당하게 문밖으로 걸어 나갔다.", "The goose marches out the door, majestic."], ["거위가 빵만 먹고 다시 소파로 갔다.", "It eats the bread and goes back to the sofa."]],
      ["str", ["두 팔 벌려 천천히 몰기", "Arms wide, herd it slowly"], ["한 걸음씩 밀었더니 연못 쪽으로 돌아갔다.", "Step by step, it heads back toward the pond."], ["거위가 먼저 달려들었다. 네가 밖으로 나갔다.", "The goose charges first. You're the one who leaves."]],
      ["cha", ["거위에게 정중히 부탁하기", "Politely ask the goose to leave"], ["\"꽥.\" 이해했는지 나가 줬다.", "\"Honk.\" It seems to understand, and leaves."], ["\"꽥!\" 거절당했다.", "\"HONK!\" Request denied."]]]],
    ["sleeper", "😴", ["벤치에서 잠든 대학원생", "A grad student asleep on a bench"], [
      ["cha", ["살살 깨워서 기숙사 가라고 하기", "Gently wake them and send them home"], ["\"아... 실험 기다리다가...\" 고맙다며 기숙사로 갔다.", "\"Oh... I was waiting on an experiment...\" They thank you and head home."], ["깨우자마자 다시 잠들었다.", "They fall back asleep instantly."]],
      ["art", ["담요 덮어 주고 쪽지 남기기", "Cover them with a blanket and leave a note"], ["쪽지에 '실험 잘 되길'이라고 썼다. 아침에 답장 쪽지가 붙어 있겠지.", "Your note says 'hope the experiment works.' A reply will be there by morning."], ["담요가 없어서 순찰 조끼를 덮어 줬다. 춥다.", "No blanket, so you use your patrol vest. Now you're cold."]],
      ["int", ["실험 알림 시간 확인하고 알람 맞춰 주기", "Check their experiment timer and set an alarm"], ["알람이 울리자 벌떡 일어나 연구실로 뛰었다. 제때 맞췄다.", "The alarm rings, they leap up and sprint to the lab. Just in time."], ["알람 시간을 잘못 맞췄다. 오전 네 시가 아니라 오후 네 시.", "Wrong alarm: 4 p.m., not 4 a.m."]]]],
    ["door", "🚪", ["활짝 열린 동아리방 문", "A club room door left wide open"], [
      ["int", ["안을 둘러보고 이상 없음 기록", "Check inside and log 'all clear'"], ["기타 다섯 대, 피자 상자 둘. 이상 없음.", "Five guitars, two pizza boxes. All clear."], ["기록지를 안에 두고 문을 잠갔다.", "You lock the door with the logbook inside."]],
      ["cha", ["회장에게 연락해 잠가 달라고 하기", "Call the club president to lock up"], ["회장이 잠옷 바람으로 뛰어왔다. 연신 고개를 숙인다.", "The president runs over in pajamas, bowing repeatedly."], ["전화가 꺼져 있다.", "Their phone is off."]],
      ["str", ["뻑뻑한 문 힘으로 닫기", "Force the stiff door shut"], ["철컥. 단단히 닫혔다.", "Clunk. Firmly shut."], ["문이 다시 스르르 열렸다. 경첩이 문제다.", "It creaks open again. It's the hinge."]]]],
    ["cat", "🐈", ["자판기 앞에서 우는 고양이", "A cat crying by the vending machine"], [
      ["art", ["옆에 앉아 가만히 기다리기", "Sit beside it and wait quietly"], ["고양이가 무릎에 올라왔다. 자판기 밑에 새끼가 있었다.", "The cat climbs into your lap. A kitten was under the machine."], ["고양이가 하악질하고 사라졌다.", "It hisses and vanishes."]],
      ["int", ["자판기 밑을 손전등으로 비추기", "Shine the flashlight under the machine"], ["굴러 들어간 장난감 쥐를 꺼내 줬다. 울음이 멈췄다.", "You fish out a toy mouse. The crying stops."], ["동전 세 개만 나왔다. 그래도 오백 원 벌었다.", "Just three coins. Well, five hundred won."]],
      ["cha", ["고양이 급식소 봉사자에게 연락", "Message the cat-feeding volunteers"], ["봉사자가 사료를 들고 왔다. 단골 고양이였다.", "A volunteer arrives with food. A regular, it turns out."], ["답장은 내일 오겠다.", "The reply will come tomorrow."]]]],
    ["alarm", "🚨", ["삐삐 울리는 비상구 경보", "A beeping emergency-exit alarm"], [
      ["int", ["경보 패널에서 원인 찾기", "Find the cause on the alarm panel"], ["비상구 문이 살짝 덜 닫혀 있었다. 닫으니 조용해졌다.", "The exit door was ajar. Closing it silences the alarm."], ["패널의 버튼을 잘못 눌러 경보가 하나 더 울렸다.", "Wrong button. Now there are two alarms."]],
      ["str", ["건물 끝 비상구까지 뛰어가 확인", "Sprint to the far exit and check"], ["숨 차게 도착해 문을 닫았다. 조용.", "You arrive panting and shut the door. Silence."], ["반대쪽 비상구였다.", "Wrong exit."]],
      ["cha", ["시설팀 당직에게 전화", "Call the facilities night desk"], ["당직 기사님이 \"아 그거 원래 그래요\" 하고 원격으로 껐다.", "The night tech says, \"Oh, it does that,\" and turns it off remotely."], ["통화 중이다. 계속 통화 중이다.", "Busy. Still busy."]]]]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

  K.onBuilt(() => {
    const T = K.T || window.THREE;
    const h = () => K.clock?.hour ?? 23, d = () => K.clock?.day ?? 0;
    const isNight = () => ANY || h() >= 22 || h() < 1;
    const nightId = () => h() < 12 ? d() - 1 : d();
    const won = n => K.wallet?.won?.(n) || n + "";
    const B = code => (K.buildings || []).find(b => b?.b?.d === code && b.p);
    function spot(b) {
      let best = null, bd = 1e9;
      for (const [bx, bz] of b.p) for (const [dx, dz] of [[4, 0], [-4, 0], [0, 4], [0, -4], [5, 5], [-5, -5], [5, -5], [-5, 5]]) {
        const x = bx + dx, z = bz + dz;
        if (K.player?.blocked?.(x, z) || K.interiors?.roomAt?.(x, z)) continue;
        if (K.distToBuilding && K.distToBuilding(b, x, z) < 2) continue;
        const r = Math.hypot(x - b.c[0], z - b.c[1] - 999); if (r < bd) { bd = r; best = { x, z }; }
      }
      return best || { x: b.c[0], z: b.c[1] };
    }
    const gate = () => { const b = B("E1"); return b ? spot(b) : null; };
    const nearGate = () => { const q = gate(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 40); };
    let beam = null;
    function showBeam(q) {
      if (!T) return;
      if (!beam) { beam = new T.Mesh(new T.CylinderGeometry(1.6, 1.6, 36, 12, 1, true), new T.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: .25, depthWrite: false, side: T.DoubleSide })); beam.name = "campus-patrol"; K.scene.add(beam); }
      const y = (K.walkHeightAt ? K.walkHeightAt(q.x, q.z) : 0) || 0; beam.position.set(q.x, y + 18, q.z); beam.visible = true;
    }
    let R = null;
    function start() {
      if (R || !isNight() || S.night === nightId() || !nearGate()) return null;
      const n0 = hash("pt" + nightId()), codes = [];
      for (let i = 0; codes.length < 4 && i < 40; i++) { const c = POOL[(n0 + i * 7) % POOL.length]; if (!codes.includes(c) && B(c)) codes.push(c); }
      const pts = codes.map((c, i) => { const b = B(c); return { ...spot(b), code: c, name: L(b.b.n, b.b.en || b.b.n), cs: (n0 + i * 5) % CASES.length }; });
      pts.push({ ...gate(), code: "E1", name: L("정문 경비실", "Main gate guardhouse"), cs: -1 });
      R = { pts, i: 0, ok: 0, at: false }; S.night = nightId(); save();
      showBeam(pts[0]);
      return R;
    }
    function stop() { R = null; if (beam) beam.visible = false; }
    function solve(i) {
      if (!R || !R.at) return null;
      const q = R.pts[R.i], C = CASES[q.cs], o = C?.[3][i]; if (!o) return null;
      const dh = K.specials?.state?.met?.dormhead ? 0.1 : 0;
      const ok = LUCK || Math.random() < Math.min(0.95, 0.55 + (K.skills?.statLv?.(o[0]) || 0) * 0.1 + dh);
      if (ok) R.ok++;
      K.skills?.gain?.(o[0], ok ? 2 : 1);
      K.emit("patrolCase", { id: C[0], ok });
      R.at = false; R.i++; showBeam(R.pts[R.i]);
      return { ok, text: ok ? o[2] : o[3] };
    }
    function finish() {
      const pay = BASE + R.ok * BONUS, ok = R.ok;
      K.wallet?.earn?.(pay, L("야간 순찰 일당", "Night patrol pay"));
      K.rpg?.addXP?.(30 + ok * 5, L("야간 순찰", "Night patrol"));
      K.life?.add?.("energy", -25);
      S.n++; S.ok += ok; S.pay += pay; save(); stop();
      K.emit("patrol", { ok, pay });
      K.toast?.(L(`🔦 순찰 끝! 일당 ${won(pay)} (잘 처리한 사건 ${ok}/4)`, `🔦 Patrol done! Paid ${won(pay)} (${ok}/4 cases handled well)`), true);
      return { ok, pay };
    }
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "patrol"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🔦 야간 순찰", "🔦 Night Patrol"));
    function caseView(prev) {
      const q = R.pts[R.i], C = CASES[q.cs], parts = [title()];
      if (prev) parts.push(prev);
      parts.push(el("h3", null, `${C[1]} ${q.name}: ${P(C[2])}`));
      if (K.specials?.state?.met?.dormhead) parts.push(el("p", "sub", L("사감 조교가 무전으로 거든다: \"침착하게, 하나씩.\" (+10%)", "The dorm RA chimes in on the radio: \"Calm, one thing at a time.\" (+10%)")));
      const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:6px";
      C[3].forEach((o, i) => { const s2 = K.skills?.STATS?.[o[0]]; const b = btn(`${s2 ? s2[0] + " " : ""}${P(o[1])}`, () => { const r = solve(i); if (!r) return; frame([title(), el("p", null, (r.ok ? "✅ " : "💦 ") + P(r.text)), el("p", "sub", R.i < R.pts.length - 1 ? L(`다음: ${R.pts[R.i].name}`, `Next: ${R.pts[R.i].name}`) : L("이제 정문 경비실로 돌아가요.", "Now head back to the gate guardhouse."))]); }); b.dataset.pc = i; b.style.textAlign = "left"; box.append(b); });
      parts.push(box); frame(parts);
    }
    function open() {
      if (R?.at) return caseView();
      const parts = [title()];
      if (R) { parts.push(el("p", null, L(`순찰 중: ${R.i + 1}/${R.pts.length} ${R.pts[R.i].name}. 노란 빛기둥으로 가요.`, `On patrol: ${R.i + 1}/${R.pts.length} ${R.pts[R.i].name}. Follow the yellow beam.`))); const q = btn(L("순찰 그만두기", "Quit patrol"), () => { stop(); dialog.close(); }); parts.push(q); return frame(parts); }
      if (S.night === nightId() && isNight()) { parts.push(el("p", null, L("오늘 밤 순찰은 끝났어요. 푹 자요.", "Tonight's patrol is done. Get some sleep."))); return frame(parts); }
      if (!isNight()) { parts.push(el("p", null, L(`밤 10시부터 새벽 1시 사이 정문 경비실(E1)에서 순찰을 맡아요. 일당 ${won(BASE)} + 사건마다 ${won(BONUS)}.`, `Take a patrol at the main gate guardhouse (E1) between 10 p.m. and 1 a.m. Pay ${won(BASE)} + ${won(BONUS)} per case.`))); return frame(parts); }
      if (!nearGate()) { parts.push(el("p", null, L("정문 경비실(E1)로 가요.", "Head to the main gate guardhouse (E1)."))); const g = btn(L("🧭 길 안내", "🧭 Guide me"), () => { dialog.close(); const q = gate(); if (q) K.gwanakUI?.guideToStop?.({ x: q.x, z: q.z, name: "정문 경비실 (E1)", en: "Main gate (E1)" }); }); parts.push(g); return frame(parts); }
      parts.push(el("p", null, L("경비 아저씨가 손전등과 조끼를 건넨다. \"건물 네 곳 돌고 와. 별일 없으면 좋고.\"", "The guard hands you a flashlight and vest. \"Check four buildings and come back. Hopefully nothing happens.\"")));
      const go = btn(L("🔦 순찰 시작", "🔦 Start patrol"), () => { if (start()) { dialog.close(); K.toast?.(L(`🔦 첫 순찰지: ${R.pts[0].name}`, `🔦 First stop: ${R.pts[0].name}`)); } }); go.id = "patrol-go"; parts.push(go);
      frame(parts);
    }
    let acc = 0;
    K.onFrame(() => {
      if (!R) return;
      if (beam) beam.material.opacity = .18 + .08 * Math.sin(performance.now() / 260);
      const now = performance.now(); if (now - acc < 400) return; acc = now;
      const p = K.player?.pos, q = R.pts[R.i]; if (!p || !q || R.at) return;
      if (Math.hypot(q.x - p.x, q.z - p.z) < 12) {
        if (q.cs < 0) return void finish();
        R.at = true; K.audio?.tune?.([[523, 0, .08], [659, 90, .1]]); caseView();
      }
    });
    K.on("visit", ({ B: b } = {}) => {
      if (b?.b?.d !== "E1" || !isNight() || (S.night === nightId() && !R)) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#patrol-card")?.remove();
      const box = el("div", "fact"); box.id = "patrol-card";
      const x = btn(L("🔦 야간 순찰 알바", "🔦 Night patrol job"), () => { K.closeCard?.(); open(); }); x.id = "patrol-open"; x.style.color = ""; box.append(x); row.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (R) { const q = R.pts[R.i]; return { ic: "🔦", color: "#ffd34d", t: L(`야간 순찰 ${R.i + 1}/${R.pts.length}`, `Night patrol ${R.i + 1}/${R.pts.length}`), m: q.name, x: q.x, z: q.z, place: q.name }; }
      if (ANY || !isNight() || S.night === nightId() || (K.rpg?.level?.() ?? 1) < 2) return null;
      const q = gate(); return q ? { ic: "🔦", color: "#ffd34d", t: L("야간 순찰 알바", "Night patrol job"), m: L("정문 경비실(E1), 22~01시", "Main gate (E1), 22:00-01:00"), x: q.x, z: q.z, place: L("정문 경비실", "Main gate") } : null;
    });
    K.patrol = { open, start, solve, stop, get state() { return S; }, get run() { return R; } };
  });
})();
