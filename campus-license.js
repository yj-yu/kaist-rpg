/* campus-license.js: 🚗 운전면허 따기. 송촌 운전면허 학원(지어낸 곳), 월~토 9~18시, 하차 지점 300m. 하루 한 번 연습이나 시험.
   - 등록 60,000원(가격은 예시값). 연습(장내 코스, 틀리면 강사님이 바로 알려 줌)은 몇 번이든.
   - 기능 시험: 여섯 구간(장치 조작, 경사로, 직각 주차, 신호 교차로, 가속 구간, 종료). 구간마다 동작 단추를 순서대로 누른다.
     틀린 단추는 감점(5~10), 신호 위반은 바로 실격. 80점 넘으면 합격. 다시 보기 5,000원.
   - 도로 주행: 기능 합격 다음 날부터. 상황 다섯(아홉 가운데)에서 할 일을 고른다. 위험한 선택은 실격, 머뭇거림도 감점. 70점 넘으면 면허.
   - 면허를 따면 칭호, 친구들이 "태워 줘" 한다(remarks).
   이벤트 license {stage: reg|practice|skill|road, ok, score}
   API: KRPG.license = {open(), register(), begin(mode), press(act), pick(i), cur(), STATIONS, ROADS, state}  저장 "kaist.license.v1"  끄기 ?license=0, 시험 ?licenseany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]license=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.license.v1", ANY = /[?&]licenseany=1\b/.test(location.search), PLACE = "daedeok-songchon", FEE = 60000, RETRY = 5000;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const shuf = (a, seed) => a.map((x, i) => [mix(seed + ":" + i), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  const ACT = {
    light: ["💡 전조등", "💡 Headlights"], wiper: ["🌧️ 와이퍼", "🌧️ Wipers"], sigL: ["⬅️ 왼쪽 깜빡이", "⬅️ Left signal"], sigR: ["➡️ 오른쪽 깜빡이", "➡️ Right signal"], gearD: ["🅳 기어 D", "🅳 Gear D"],
    brake: ["🛑 브레이크 밟아 정지", "🛑 Brake to a stop"], wait3: ["⏱️ 3초 기다리기", "⏱️ Wait three seconds"], sideoff: ["🅿️ 사이드 풀며 액셀 살짝", "🅿️ Release handbrake, ease on gas"], horn: ["📯 경적", "📯 Horn"], gearN: ["🅽 기어 N", "🅽 Gear N"],
    pass: ["⬆️ 주차 칸 지나쳐 세우기", "⬆️ Pull past the bay and stop"], revR: ["↩️ 핸들 오른쪽 끝까지, 후진", "↩️ Full right lock, reverse"], revS: ["⬇️ 핸들 펴고 곧게 후진", "⬇️ Straighten, reverse in"], out: ["⬆️ 멈췄다가 앞으로 나오기", "⬆️ Stop, then drive out"], revL: ["↪️ 핸들 왼쪽 끝까지, 후진", "↪️ Full left lock, reverse"],
    stop: ["🛑 정지선에 멈춤", "🛑 Stop at the line"], go: ["🟢 그대로 지나감", "🟢 Drive through"],
    gas: ["🚀 액셀 꾹, 20km/h 넘기기", "🚀 Floor it past 20 km/h"], gasSoft: ["🐢 살살 15km/h", "🐢 Gently, 15 km/h"], slow: ["🦶 구간 끝에서 감속", "🦶 Slow down at the end"],
    finish: ["🏁 종료선 통과", "🏁 Cross the finish line"]
  };
  // 구간: [이름, 안내, 만들기(seed) → {seq, pool, pen, fatal?, say}]
  const STATIONS = [
    [["장치 조작", "Controls"], s => { const seq = shuf(["light", "wiper", "sigL", "sigR", "gearD"], s).slice(0, 3), w = (a, k) => ACT[a][k].split(" ").slice(1).join(" "); return { seq, pool: ["light", "wiper", "sigL", "sigR", "gearD"], pen: 5, say: L("감독관 방송: ", "Examiner: ") + seq.map(a => `"${L(w(a, 0), w(a, 1))}"`).join(", ") + L(" 순서로 조작하세요.", ", in that order.") }; }],
    [["경사로", "Hill start"], () => ({ seq: ["brake", "wait3", "sideoff"], pool: ["brake", "wait3", "sideoff", "horn", "gearN"], pen: 10, say: L("오르막 정지 구간. 멈췄다가 뒤로 밀리지 않게 출발해요.", "Uphill stop zone. Stop, then pull away without rolling back.") })],
    [["직각 주차", "Reverse bay parking"], () => ({ seq: ["sigR", "pass", "revR", "revS", "out"], pool: ["sigR", "sigL", "pass", "revR", "revL", "revS", "out"], pen: 10, say: L("오른쪽 주차 칸에 뒤로 넣었다가 나와요.", "Reverse into the bay on your right, then come out.") })],
    [["신호 교차로", "Signalized junction"], s => { const red = mix("sig" + s) % 2 === 0; return { seq: [red ? "stop" : "go"], pool: ["stop", "go"], pen: 0, fatal: true, say: red ? L("🔴 신호가 빨간불이에요.", "🔴 The light is red.") : L("🟢 신호가 초록불이에요.", "🟢 The light is green."), red }; }],
    [["가속 구간", "Acceleration zone"], () => ({ seq: ["gas", "slow"], pool: ["gas", "gasSoft", "slow", "horn"], pen: 10, say: L("이 구간에선 20km/h를 넘겨야 해요.", "You must exceed 20 km/h in this zone.") })],
    [["종료", "Finish"], () => ({ seq: ["sigR", "finish"], pool: ["sigR", "sigL", "finish"], pen: 5, say: L("오른쪽으로 빠져 종료선으로.", "Exit right to the finish line.") })]
  ];
  // 도로 주행 상황: [글, 고르기 [글, 점(0 맞음, 음수 감점, null 실격)]]
  const ROADS = [
    [["어린이 보호구역 표지가 보인다. 제한 속도 30.", "A school zone sign. Limit 30."], [[["30 아래로 천천히", "Slow down below 30"], 0], [["뒤차가 바짝 붙어서 50 그대로", "Car behind is close, keep 50"], null], [["아예 멈춰서 상황 보기", "Stop completely and look"], -10]]],
    [["횡단보도에 할머니가 건너기 시작하신다.", "An older woman starts across the crosswalk."], [[["정지선에 멈춰 기다리기", "Stop at the line and wait"], 0], [["경적으로 알려 드리기", "Honk to let her know"], null], [["앞을 천천히 비껴가기", "Creep around in front"], null]]],
    [["앞차가 너무 느려 옆 차로로 옮기고 싶다.", "The car ahead is slow; you want to change lanes."], [[["깜빡이 켜고 거울 보고 옮기기", "Signal, check mirrors, move over"], 0], [["깜빡이 켜면서 바로 옮기기", "Signal and move at once"], -5], [["빈 것 같으니 그냥 옮기기", "Looks empty, just move"], -10]]],
    [["오른쪽 차로가 파란 버스 전용 차로다. 텅 비었다.", "The right lane is a blue bus-only lane. Totally empty."], [[["안 들어가기", "Stay out"], 0], [["잠깐만 타고 가기", "Use it briefly"], -10], [["버스 뒤에 붙어서 가기", "Tuck in behind a bus"], -10]]],
    [["교차로 바로 앞에서 노란불로 바뀌었다. 정지선까지 여유가 있다.", "The light turns yellow just before the junction. Room to stop."], [[["정지선 앞에서 멈추기", "Stop before the line"], 0], [["액셀 밟아 지나가기", "Speed through"], -10], [["교차로 안에서 급정거", "Brake hard inside the junction"], -10]]],
    [["비보호 좌회전 표지. 초록불인데 맞은편에서 차가 온다.", "Unprotected left turn. Green light, oncoming traffic."], [[["맞은편 차가 다 지나간 뒤 돌기", "Turn after oncoming cars pass"], 0], [["초록불이니 바로 돌기", "It's green, turn now"], null], [["정지선에서 끝까지 기다리기", "Wait at the line through the light"], -5]]],
    [["뒤에서 구급차 사이렌이 들린다.", "An ambulance siren behind you."], [[["오른쪽으로 비켜 천천히", "Pull right and slow down"], 0], [["못 들은 척 그대로", "Pretend not to hear"], -10], [["구급차 뒤에 붙어서 빨리 가기", "Follow right behind it"], -10]]],
    [["회전 교차로 들어가기 직전, 안에서 차가 돌고 있다.", "About to enter a roundabout; a car is circling."], [[["안에 있는 차 먼저 보내기", "Let the circling car go first"], 0], [["내가 먼저 쏙 들어가기", "Slip in first"], -10], [["들어가서 멈춰 기다리기", "Enter and stop to wait"], -5]]],
    [["골목에서 공이 굴러 나왔다.", "A ball rolls out of an alley."], [[["바로 속도 줄이고 아이가 있는지 보기", "Slow at once and watch for a child"], 0], [["공만 피해서 지나가기", "Swerve around the ball"], null], [["경적 두 번", "Honk twice"], -10]]]
  ];
  let S = { reg: false, lessons: 0, day: -1, skill: null, road: null, tries: 0, best: 0, run: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 3;
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300; };
    const isOpen = () => ANY || (wd() !== 0 && h() >= 9 && h() < (wd() === 6 ? 13 : 18));
    function register() {
      if (S.reg) return null;
      if (K.wallet && !K.wallet.spend(FEE, L("운전면허 학원", "Driving school"))) return { broke: true };
      S.reg = true; save(); K.emit("license", { stage: "reg" }); return true;
    }
    const build = mode => {
      const seed = d() + ":" + S.tries + ":" + mode;
      return { mode, seed, st: 0, k: 0, score: 100, out: false, miss: 0, parts: STATIONS.map((x, i) => x[1](seed + i)) };
    };
    function begin(mode) {
      if (!S.reg || S.run || S.day === d() || !isOpen()) return null;
      if (mode === "road" && (S.skill == null || S.road != null || S.skill >= d())) return null;
      if (mode === "skill" && S.skill != null) return null;
      if ((mode === "skill" || mode === "road") && S.tries > 0 && K.wallet && !K.wallet.spend(RETRY, L("면허 시험 응시료", "License test fee"))) return { broke: true };
      S.day = d();
      if (mode === "road") { const ids = shuf(ROADS.map((_, i) => i), "road" + d() + S.tries).slice(0, 5); S.run = { mode, ids, i: 0, score: 100, out: false, log: [] }; }
      else S.run = build(mode);
      save(); return S.run;
    }
    const cur = () => S.run;
    function finish() {
      const r = S.run; S.run = null; K.clock?.advance?.(50);
      if (r.mode === "practice") { S.lessons++; save(); K.rpg?.addXP?.(8, L("운전 연습", "Driving practice")); K.emit("license", { stage: "practice", ok: true, score: r.score }); return { mode: r.mode, score: r.score }; }
      const ok = !r.out && r.score >= (r.mode === "skill" ? 80 : 70);
      S.tries++;
      if (ok && r.mode === "skill") { S.skill = d(); S.tries = 0; }
      if (ok && r.mode === "road") { S.road = d(); S.tries = 0; }
      if (!r.out) S.best = Math.max(S.best, r.score); save();
      K.rpg?.addXP?.(ok ? (r.mode === "road" ? 80 : 40) : 10, L("운전면허", "Driver's license"));
      K.emit("license", { stage: r.mode, ok, score: r.score });
      if (ok && r.mode === "road") K.toast?.(L("🚗 운전면허 합격! 플라스틱 카드가 나오기까지 2주라는데, 마음은 벌써 대청호다.", "🚗 License passed! The card takes two weeks, but in spirit you're already at the lake."), true);
      return { mode: r.mode, ok, score: r.score, out: r.out };
    }
    function press(a) {
      const r = S.run; if (!r || r.mode === "road" || !ACT[a]) return null;
      const p = r.parts[r.st];
      if (p.seq[r.k] === a) { r.k++; if (r.k >= p.seq.length) { r.st++; r.k = 0; } }
      else {
        r.miss++;
        if (r.mode === "practice") { save(); return { hint: p.seq[r.k] }; }
        if (p.fatal) { r.out = true; save(); return finish(); }
        r.score -= p.pen;
      }
      save();
      if (r.st >= r.parts.length) return finish();
      return { ok: true };
    }
    function pick(i) {
      const r = S.run; if (!r || r.mode !== "road") return null;
      const sc = ROADS[r.ids[r.i]], o = sc[1][i]; if (!o) return null;
      r.log.push([r.ids[r.i], i]);
      if (o[1] === null) { r.out = true; save(); return finish(); }
      r.score += o[1]; r.i++; save();
      if (r.i >= r.ids.length) return finish();
      return { ok: o[1] === 0 };
    }

    let dialog = null, note = null, hint = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "license"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("나가기", "Leave"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚗 송촌 운전면허 학원", "🚗 Songchon Driving School")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function resultLine(x) {
      if (!x) return null;
      if (x.mode === "practice") return L(`연습 끝. 강사님: "오늘 ${x.score >= 100 ? "완벽했어요" : "많이 늘었어요"}. 시험 날엔 저 없어요."`, `Practice done. Instructor: "${x.score >= 100 ? "Perfect today" : "Big improvement"}. I won't be there on test day."`);
      if (x.out) return x.mode === "skill" ? L("삐익! 신호 위반으로 실격. 감독관 방송이 유난히 크게 들린다.", "Beeeep! Disqualified for running the light. The examiner's voice sounds extra loud.") : L("감독관이 보조 브레이크를 밟았다. 실격. 다음엔 꼭.", "The examiner hit the dual brake. Disqualified. Next time for sure.");
      if (x.mode === "skill") return x.ok ? L(`기능 시험 ${x.score}점, 합격! 내일부터 도로 주행을 볼 수 있어요.`, `Skills test: ${x.score}, pass! Road test from tomorrow.`) : L(`기능 시험 ${x.score}점, 80점이 안 돼 불합격. 다시 보기는 5,000원.`, `Skills test: ${x.score}, under 80. Retake costs 5,000 won.`);
      return x.ok ? L(`도로 주행 ${x.score}점, 합격! 이제 면허가 있어요.`, `Road test: ${x.score}, pass! You're licensed.`) : L(`도로 주행 ${x.score}점, 불합격. 다시 보기는 5,000원.`, `Road test: ${x.score}, fail. Retake costs 5,000 won.`);
    }
    const after = x => { if (x && x.mode) note = resultLine(x); open(); };
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const r = S.run;
      if (r && r.mode !== "road") {
        const p = r.parts[r.st], name = STATIONS[r.st][0];
        parts.push(el("p", "sub", (r.mode === "practice" ? L("연습 ", "Practice ") : L("기능 시험 ", "Skills test ")) + `${r.st + 1}/6 ${P(name)}` + (r.mode === "skill" ? L(`, 지금 ${r.score}점`, `, score ${r.score}`) : "")));
        parts.push(el("p", null, p.say));
        if (p.seq.length > 1) parts.push(el("p", "sub", L(`이 구간 ${r.k}/${p.seq.length} 동작`, `Step ${r.k}/${p.seq.length} here`)));
        if (hint) { parts.push(el("p", "say", L(`강사님: "아니, 아니. ${ACT[hint][0]} 먼저!"`, `Instructor: "No, no. ${ACT[hint][1]} first!"`))); hint = null; }
        for (const a of shuf(p.pool, r.seed + r.st)) { const b = btn(P(ACT[a]), () => { const x = press(a); if (x?.hint) hint = x.hint; after(x); }); b.dataset.act = a; b.style.cssText += ";display:inline-block;margin:3px;white-space:normal"; parts.push(b); }
        return frame(parts);
      }
      if (r && r.mode === "road") {
        const sc = ROADS[r.ids[r.i]];
        parts.push(el("p", "sub", L(`도로 주행 ${r.i + 1}/5, 지금 ${r.score}점`, `Road test ${r.i + 1}/5, score ${r.score}`)));
        parts.push(el("p", null, P(sc[0])));
        for (const i of shuf([0, 1, 2], "o" + r.ids[r.i] + r.i)) { const b = btn(P(sc[1][i][0]), () => after(pick(i))); b.dataset.opt = i; b.style.cssText += ";display:block;margin:4px 0;white-space:normal"; parts.push(b); }
        return frame(parts);
      }
      if (S.road != null) { parts.push(el("p", null, L(`면허 있음. 기능 연습 ${S.lessons}번, 가장 높은 점수 ${S.best}.`, `Licensed. ${S.lessons} practice runs, best score ${S.best}.`))); if (K.drive) { const b = btn(L("🚙 주말 나눔카 드라이브", "🚙 Weekend car-share drive"), () => { dialog.close(); K.drive.open(); }); b.dataset.drive = "1"; parts.push(b); } return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("송촌 정류장 근처에 운전면허 학원이 있어요. 월~금 9~18시, 토 9~13시.", "There's a driving school near the Songchon stop. Mon-Fri 9:00-18:00, Sat 9:00-13:00."))); return frame(parts); }
      if (!isOpen()) { parts.push(el("p", null, L("학원 문이 닫혀 있어요. 월~금 9~18시, 토 9~13시.", "The school is closed. Mon-Fri 9:00-18:00, Sat 9:00-13:00."))); return frame(parts); }
      if (!S.reg) {
        parts.push(el("p", null, L("상담 선생님: \"장내 기능 하나, 도로 주행 하나. 둘 다 붙으면 면허예요. 등록하면 연습은 마음껏 해요.\" 60,000원 (가격은 예시값)", "Counselor: \"One skills test on our course, one road test. Pass both and you're licensed. Practice as much as you like once enrolled.\" 60,000 won (example price)")));
        const b = btn(L("📝 등록하기", "📝 Enroll"), () => { const x = register(); note = x?.broke ? L("지갑이 모자라요.", "Not enough money.") : L("등록 완료. 노란 연습 차가 줄지어 서 있다.", "Enrolled. A row of yellow practice cars waits."); open(); }); b.dataset.reg = "1"; parts.push(b);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`연습 ${S.lessons}번` + (S.skill != null ? ", 기능 합격" : ""), `${S.lessons} practice runs` + (S.skill != null ? ", skills passed" : ""))));
      if (S.day === d()) { parts.push(el("p", null, L("오늘은 차를 탔어요. 내일 또 와요.", "You've driven today. Come back tomorrow."))); return frame(parts); }
      const go = (mode, t) => { const b = btn(t, () => { const x = begin(mode); if (x?.broke) note = L("응시료가 모자라요.", "Not enough for the test fee."); open(); }); b.dataset.start = mode; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b); };
      go("practice", L("🚙 장내 코스 연습 (틀리면 강사님이 알려 줌)", "🚙 Practice on the course (the instructor corrects you)"));
      if (S.skill == null) go("skill", L("📋 기능 시험 보기 (80점 합격, 신호 위반 실격)", "📋 Take the skills test (80 to pass, red light = out)") + (S.tries ? L(" 5,000원", " 5,000 won") : ""));
      else if (S.skill < d()) go("road", L("🛣️ 도로 주행 시험 보기 (70점 합격)", "🛣️ Take the road test (70 to pass)") + (S.tries ? L(" 5,000원", " 5,000 won") : ""));
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.run) return { ic: "🚗", color: "#f0c36d", t: L("운전면허 코스 위", "On the driving course"), m: L("이어서 하기", "Continue"), go: open, urgent: true };
      if (ANY || !S.reg || S.road != null || S.day === d() || !near() || !isOpen()) return null;
      return { ic: "🚗", color: "#f0c36d", t: L("운전면허 학원", "Driving school"), m: S.skill != null ? L("도로 주행 남음", "Road test left") : L("기능 시험 남음", "Skills test left"), go: open, later: true };
    });
    K.license = { open, register, begin, press, pick, cur, STATIONS, ROADS, ACT, get state() { return S; } };
  });
})();
