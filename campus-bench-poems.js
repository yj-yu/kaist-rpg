/* campus-bench-poems.js: 캠퍼스 명소 벤치에서 시 한 줄 짓기. 관악 RPG bench-poem.js의 생각(조용한 명소 활동)을 KAIST 자리에 맞게 새로 썼다.
   - 명소 8곳(오리연못, 본관 앞, 학술문화관 앞, 정문, 장영실상 앞, 대강당 앞, 학생식당 앞, 학생회관 앞) 근처 빈 땅에 나무 벤치 하나씩.
     명소 쪽을 보게 돌린다. InstancedMesh 1개(KaistProps.near).
   - E로 앉으면 화면 아래 창에서 세 줄(자리, 때, 마음)을 셋 중 하나씩 고른다. 둘째 줄은 게임 달력 계절과 시각으로 바뀐다.
     다 고르면 시첩(localStorage)에 남고 토스트로 보여 준다. 움직이거나 Esc를 누르면 창이 닫힌다.
   - 보상: 자리마다 처음 한 번 +20 XP, 체력 +8. 문구는 모두 새로 썼다.
   저장: localStorage "kaist.benchPoems.v1" {first:{id:1}, book:[{id, lines, at}]}. 외부: K.benchPoems {spots, book(), open(id)} */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
  if (!P || !K.D) return;
  const SPOTS = [
    { id: "pond", x: 140, z: 218, r: [14, 40], ko: "오리연못", en: "Duck Pond", lines: [["오리연못 물결이 접혔다 펴진다", "The duck pond folds and unfolds its ripples"], ["거위 한 마리가 나를 먼저 본다", "A goose notices me first"], ["연못가 돌 위에 햇빛이 앉았다", "Sunlight sits on a stone by the water"]] },
    { id: "e14", x: 24, z: -60, r: [18, 45], ko: "본관 앞", en: "Main Building", lines: [["본관 유리창에 구름이 지나간다", "Clouds cross the Main Building windows"], ["서류 든 사람들이 바쁘게 오간다", "People with papers hurry past"], ["넓은 마당이 오늘은 조용하다", "The wide plaza is quiet today"]] },
    { id: "e9", x: 154, z: 65, r: [22, 50], ko: "학술문화관 앞", en: "Academic Cultural Complex", lines: [["도서관 불빛은 언제나 늦게 꺼진다", "The library lights always go out late"], ["책 반납함 앞에 줄이 생겼다", "A line forms at the book return"], ["유리문이 열릴 때마다 종이 냄새가 난다", "Each time the doors open, paper scent drifts out"]] },
    { id: "gate", x: 253, z: 435, r: [12, 40], ko: "정문", en: "Main Gate", lines: [["정문으로 처음 들어오던 날이 떠오른다", "I remember walking in through the gate the first time"], ["셔틀이 한 바퀴 돌아 또 들어온다", "The shuttle loops around and comes in again"], ["나가는 사람보다 들어오는 사람이 많다", "More people come in than go out"]] },
    { id: "statue", x: 96.8, z: 90.9, r: [6, 18], ko: "장영실상 앞", en: "Jang Yeong-sil Statue", lines: [["물시계를 만든 손이 하늘을 가리킨다", "The hand that built a water clock points skyward"], ["동상 그림자가 시곗바늘처럼 돈다", "The statue's shadow turns like a clock hand"], ["받침돌에 비둘기가 쉬어 간다", "A pigeon rests on the pedestal"]] },
    { id: "e15", x: 185, z: -227, r: [22, 50], ko: "대강당 앞", en: "Auditorium", lines: [["대강당 계단에 박수 소리가 남았다", "Applause still lingers on the auditorium steps"], ["입학식 날의 긴 줄이 생각난다", "I think of the long line on entrance day"], ["큰 문이 닫히고 바람만 드나든다", "The big doors close and only the wind goes in"]] },
    { id: "n11", x: -135, z: -434, r: [18, 45], ko: "학생식당 앞", en: "Cafeteria", lines: [["식판 부딪는 소리가 멀리서 들린다", "Trays clatter somewhere far off"], ["오늘 메뉴를 묻는 목소리가 많다", "Many voices ask about today's menu"], ["배부른 사람들이 천천히 걷는다", "Full people walk slowly"]] },
    { id: "w2", x: -17, z: 317, r: [18, 45], ko: "학생회관 앞", en: "Student Union", lines: [["동아리 포스터가 바람에 펄럭인다", "Club posters flap in the wind"], ["누군가 기타 줄을 고르고 있다", "Someone is tuning a guitar"], ["게시판 앞에 발걸음이 멈춘다", "Footsteps stop at the notice board"]] }
  ];
  const taken = ((K.streetFurniture && K.streetFurniture.list.benches) || []).map(b => [b.x, b.z]);
  const spots = [];
  for (const s of SPOTS) {
    let best = null;
    for (let d = s.r[0]; d <= s.r[1] && !best; d += 2) for (let a = 0; a < 6.28 && !best; a += .3) {
      const x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d;
      const ok = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([u, v]) => P.onCampus(K, x + u, z + v) && P.free(K, x + u, z + v) && !K.roadAt(x + u, z + v));
      if (ok && !taken.some(([p, q]) => (p - x) ** 2 + (q - z) ** 2 < 25)) best = [x, z];
    }
    if (!best) continue;
    const [x, z] = best;
    spots.push({ ...s, bx: x, bz: z, x, z, y: P.ground(K, x, z), yaw: Math.atan2(s.x - x, s.z - z) });
  }
  if (!spots.length) return;
  const geo = P.build(add => {
    for (let i = 0; i < 4; i++) P.box(add, 1.7, .04, .1, 0, .45, -.18 + i * .12, "#9b6a3c");
    for (let i = 0; i < 3; i++) P.box(add, 1.7, .09, .03, 0, .62 + i * .12, -.27, "#9b6a3c");
    for (const sx of [-.75, .75]) { P.box(add, .06, .45, .45, sx, .225, 0, "#3b3f42"); P.box(add, .06, .45, .05, sx, .65, -.27, "#3b3f42"); }
    P.box(add, .22, .08, .01, 0, .8, -.25, "#c9a24a");
  });
  P.near(K, geo, spots, { name: "campus-bench-poems", range: 160, lowRange: 100 });

  const KEY = "kaist.benchPoems.v1";
  let S = { first: {}, book: [] };
  try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); if (v && v.first && Array.isArray(v.book)) S = v; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const pick = (arr, n, seed) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(((Math.sin(seed * 9.7 + i * 3.1) + 1) * 43758.5) % (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
  function timeLines() {
    const h = K.clock ? K.clock.hour : 12, d = new Date(2026, 2, 2 + (K.clock ? K.clock.day : 0)), m = d.getMonth() + 1;
    const season = m >= 3 && m <= 5 ? ["벚꽃잎", "cherry petals"] : m >= 6 && m <= 8 ? ["매미 소리", "cicadas"] : m >= 9 && m <= 11 ? ["은행잎", "ginkgo leaves"] : ["입김", "my breath"];
    const when = h < 6 ? ["새벽", "before dawn"] : h < 11 ? ["아침", "morning"] : h < 17 ? ["한낮", "midday"] : h < 20 ? ["저녁", "evening"] : ["밤", "night"];
    const ga = w => (((w.charCodeAt(w.length - 1) - 0xAC00) % 28) ? w + "이" : w + "가");
    return [
      [`${when[0]}, ${ga(season[0])} 발밑에 내려앉는다`, `${when[1]}, ${season[1]} at my feet`],
      [`${when[0]} 공기가 생각보다 가볍다`, `The ${when[1]} air is lighter than I thought`],
      [`${season[0]} 사이로 ${ga(when[0])} 천천히 간다`, `The ${when[1]} drifts slowly by with the ${season[1]}`]
    ];
  }
  const MOOD = [["과제는 잠시 내려놓기로 한다", "I'll put the assignment down for a while"], ["오늘은 이 정도면 충분하다", "Today, this is enough"], ["내일의 나에게 조금 미안하다", "Sorry in advance, tomorrow-me"], ["이 자리를 기억해 두고 싶다", "I want to remember this spot"], ["누군가에게 이 길을 알려 주고 싶다", "I want to show someone this path"], ["다시 걸을 힘이 조금 생겼다", "I have a little strength to walk again"]];
  let ov = null, cur = null;
  function close() { if (ov) { ov.remove(); ov = null; cur = null; } }
  function open(id) {
    const s = spots.find(p => p.id === id); if (!s) return false;
    close();
    const seed = Date.now() % 997;
    const rows = [pick(s.lines, 3, seed), timeLines(), pick(MOOD, 3, seed + 1)];
    const chosen = [];
    cur = { s, x: K.player.pos.x, z: K.player.pos.z };
    ov = document.createElement("div");
    ov.style.cssText = "position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:60;background:rgba(18,24,32,.92);color:#f4efe2;padding:14px 18px;border-radius:12px;max-width:min(92vw,520px);font-size:15px;line-height:1.5;box-shadow:0 6px 24px rgba(0,0,0,.35)";
    document.body.appendChild(ov);
    const render = () => {
      const step = chosen.length;
      ov.innerHTML = "";
      const head = document.createElement("div"); head.style.cssText = "font-weight:700;margin-bottom:6px;color:#e8c77a";
      head.textContent = L(`${s.ko} 벤치에서 시 한 줄`, `A line of verse at the ${s.en} bench`); ov.appendChild(head);
      for (const c of chosen) { const p = document.createElement("div"); p.textContent = c; ov.appendChild(p); }
      if (step < 3) {
        const q = document.createElement("div"); q.style.cssText = "margin:6px 0 4px;opacity:.75;font-size:13px";
        q.textContent = [L("첫 줄: 이 자리", "Line 1: this place"), L("둘째 줄: 지금", "Line 2: right now"), L("셋째 줄: 마음", "Line 3: how I feel")][step]; ov.appendChild(q);
        for (const [ko, en] of rows[step]) {
          const b = document.createElement("button"); b.type = "button"; b.textContent = L(ko, en);
          b.style.cssText = "display:block;width:100%;text-align:left;margin:4px 0;padding:7px 10px;border-radius:8px;border:1px solid #5b6675;background:#263241;color:#f4efe2;font-size:14px;cursor:pointer";
          b.onclick = () => { chosen.push(L(ko, en)); render(); };
          ov.appendChild(b);
        }
      } else finish(s, chosen);
    };
    render();
    return true;
  }
  function finish(s, lines) {
    S.book.push({ id: s.id, lines, at: K.clock ? K.clock.date + " " + K.clock.label : "" });
    if (S.book.length > 60) S.book.shift();
    let msg = L("시첩에 적었다: ", "Written in your verse book: ") + lines.join(" / ");
    if (!S.first[s.id]) {
      S.first[s.id] = 1;
      if (K.rpg) { K.rpg.addXP(20, L(`${s.ko} 벤치의 시`, `Verse at ${s.en}`)); msg += "  +20 XP"; }
      const c = K.combat; if (c && c.hp > 0) c.applyHealth(Math.min(c.maxHp, c.hp + 8));
    }
    save(); close(); K.toast(msg); K.emit && K.emit("propAction", { kind: "poem", id: s.id });
  }
  addEventListener("keydown", e => { if (ov && e.key === "Escape") close(); });
  K.onFrame(() => { if (ov && cur && Math.hypot(K.player.pos.x - cur.x, K.player.pos.z - cur.z) > 1.2) close(); });
  const near = () => { const p = K.player && K.player.pos; if (!p || ov || (K.vehicles && K.vehicles.active)) return null; return spots.find(s => Math.hypot(s.x - p.x, s.z - p.z) < 1.8) || null; };
  K.interactors = K.interactors || [];
  K.interactors.unshift({
    prompt() { const s = near(); return s ? L(`${s.ko} 벤치에 앉아 시 한 줄 짓기`, `Sit at the ${s.en} bench and write a line`) + (S.first[s.id] ? "" : L(" (처음)", " (new)")) : null; },
    interact() { const s = near(); return s ? open(s.id) : false; }
  });
  K.benchPoems = { spots, book: () => S.book.slice(), open };
});
