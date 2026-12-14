/* campus-streambugs.js: 🪲 대전천 물속 생물 조사. 토요일 9~12시, 대전역 중앙시장 동네(station-market)에서 주마다 한 번. 시민 과학 봉사.
   - 하천 환경 선생님과 뜰채로 돌 밑 생물을 떠서 검색표(예, 아니요 질문을 따라 내려가는 표)로 이름을 찾는다. 한 번에 여섯 마리.
     생물마다 깨끗한 물을 얼마나 좋아하는지(민감 10, 중간 6, 잘 견딤 2)가 다르다. 여섯 마리를 다 찾으면 평균으로 물 등급(좋음 7 이상, 보통 4~7, 나쁨 4 미만)을 고른다.
   - 이름 맞힌 수 + 등급: 여섯 다 맞고 등급도 맞으면 별 셋, 다섯 이상 맞고 등급 맞으면 둘, 그 밖에 넷 이상이면 하나.
   - 생김새 설명에는 상관없는 특징도 섞인다. 질문에 필요한 특징만 골라 읽어야 한다.
   - 친구(우정 1단계)와 오면 한 마리를 대신 찾아 준다(why streamBugs, 우정 +2, 별 셋이면 +3). 봉사 시간 2시간(volunteerhours).
   이벤트 streamBugs {stars, friend, first}
   API: KRPG.streamBugs = {open(), start(friend), answer(yes), back(), grade(g), hint(), cur(), walk, gradeOf, make, TAXA, KEY, state}  저장 "kaist.streambugs.v1"  끄기 ?streambugs=0, 시험 ?streambugsany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]streambugs=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  // 한국어 "이에요/예요": 마지막 글자 받침
  const ye = w => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 ? "이에요" : "예요"); };
  const SKEY = "kaist.streambugs.v1", ANY = /[?&]streambugsany=1\b/.test(location.search), PLACE = "station-market", N = 6;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 생물: 이름, 민감도, 특징(검색표 질문 id → 참/거짓), 설명(필요한 특징 + 상관없는 특징)
  const TAXA = {
    mayfly: { n: ["하루살이 유충", "Mayfly nymph"], s: 10, f: { shell: 0, legs6: 1, tails3: 1, tails2: 0, sucker: 0, red: 0, house: 0 }, d: [["다리 여섯 개, 꼬리 실 세 가닥, 배 옆에 깃털 같은 아가미", "six legs, three tail filaments, feathery gills along the belly"], ["납작한 몸, 다리 여섯, 꽁무니에 가는 실 셋", "flat body, six legs, three thin tails"]] },
    stonefly: { n: ["강도래 유충", "Stonefly nymph"], s: 10, f: { shell: 0, legs6: 1, tails3: 0, tails2: 1, sucker: 0, red: 0, house: 0 }, d: [["다리 여섯, 꼬리 실 두 가닥, 발끝에 갈고리 둘", "six legs, two tail filaments, two hooks on each foot"], ["누런 갈색 몸, 다리 여섯, 꼬리 둘, 더듬이가 길다", "tan body, six legs, two tails, long antennae"]] },
    caddis: { n: ["날도래 유충", "Caddisfly larva"], s: 10, f: { shell: 0, legs6: 1, tails3: 0, tails2: 0, sucker: 0, red: 0, house: 1 }, d: [["작은 돌을 붙여 만든 통 속에 숨은 애벌레, 앞쪽에 다리 여섯", "a grub hiding in a tube of glued pebbles, six legs up front"], ["나뭇잎 조각으로 지은 집, 머리 쪽에 다리 여섯", "a case built of leaf bits, six legs near the head"]] },
    dragon: { n: ["잠자리 유충", "Dragonfly nymph"], s: 6, f: { shell: 0, legs6: 1, tails3: 0, tails2: 0, sucker: 0, red: 0, house: 0 }, d: [["통통한 몸, 다리 여섯, 꼬리 실 없음, 아래턱이 쭉 튀어나온다", "stout body, six legs, no tail filaments, a jaw that shoots out"], ["다리 여섯, 꽁무니가 뾰족한 가시, 눈이 크다", "six legs, a spiky rear end, big eyes"]] },
    snailcone: { n: ["다슬기", "Freshwater cone snail"], s: 6, f: { shell: 1, cone: 1 }, d: [["길쭉한 원뿔 모양 껍데기, 검은 갈색", "a long cone-shaped shell, dark brown"], ["뾰족하게 꼬인 껍데기, 돌에 붙어 있다", "a sharply coiled, pointed shell stuck to a rock"]] },
    snailround: { n: ["물달팽이", "Pond snail"], s: 2, f: { shell: 1, cone: 0 }, d: [["둥글고 얇은 껍데기, 입구가 넓다", "a round, thin shell with a wide opening"], ["작고 둥근 껍데기, 더듬이 두 개", "a small round shell, two tentacles"]] },
    leech: { n: ["거머리", "Leech"], s: 2, f: { shell: 0, legs6: 0, sucker: 1, red: 0 }, d: [["다리 없음, 납작하고 늘어나는 몸, 양 끝에 빨판", "no legs, flat stretchy body, a sucker at each end"], ["다리 없이 자벌레처럼 움직임, 꽁무니 빨판", "no legs, moves like an inchworm, rear sucker"]] },
    midge: { n: ["깔따구 유충", "Bloodworm (midge larva)"], s: 2, f: { shell: 0, legs6: 0, sucker: 0, red: 1 }, d: [["다리 없음, 새빨간 가는 몸, 몸이 마디져 있다", "no legs, thin bright-red segmented body"], ["다리 없이 몸을 8자로 비튼다, 핏빛 붉은색", "no legs, wriggles in a figure eight, blood red"]] },
    crane: { n: ["각다귀 유충", "Crane fly larva"], s: 6, f: { shell: 0, legs6: 0, sucker: 0, red: 0 }, d: [["다리 없음, 굵은 회색 애벌레, 끝이 뭉툭하다", "no legs, a fat gray grub with a blunt end"], ["다리 없음, 통통한 몸, 꽁무니에 작은 돌기들", "no legs, plump body, small bumps at the rear"]] }
  };
  // 검색표: 노드 = [질문 id, 질문, 예 → 다음, 아니요 → 다음] 또는 이름(생물 id)
  const KEY = {
    q1: ["shell", ["껍데기가 있나요?", "Does it have a shell?"], "q2", "q3"],
    q2: ["cone", ["껍데기가 길쭉한 원뿔인가요?", "Is the shell a long cone?"], "snailcone", "snailround"],
    q3: ["legs6", ["다리가 여섯 개인가요?", "Does it have six legs?"], "q4", "q7"],
    q4: ["house", ["돌이나 잎으로 만든 집에 들어 있나요?", "Is it inside a case of pebbles or leaves?"], "caddis", "q5"],
    q5: ["tails3", ["꼬리 실이 세 가닥인가요?", "Three tail filaments?"], "mayfly", "q6"],
    q6: ["tails2", ["꼬리 실이 두 가닥인가요?", "Two tail filaments?"], "stonefly", "dragon"],
    q7: ["sucker", ["몸 끝에 빨판이 있나요?", "A sucker at the end of its body?"], "leech", "q8"],
    q8: ["red", ["몸이 새빨간가요?", "Is it bright red?"], "midge", "crane"]
  };
  // 생물을 검색표에 따라 내려가 나온 이름(정답 경로)
  function walk(id) { let n = "q1", path = []; while (KEY[n]) { const q = KEY[n], y = !!TAXA[id].f[q[0]]; path.push(y); n = y ? q[2] : q[3]; } return { leaf: n, path }; }
  const gradeOf = ids => { const m = ids.reduce((a, id) => a + TAXA[id].s, 0) / ids.length; return m >= 7 ? 0 : m >= 4 ? 1 : 2; };
  const GRADES = [["좋음", "Good"], ["보통", "Fair"], ["나쁨", "Poor"]];
  function make(seed) {
    let v = mix("sb" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const ids = Object.keys(TAXA), want = R(3);
    for (let t = 0; t < 200; t++) {
      const pick = []; for (let i = 0; i < N; i++) pick.push(ids[R(ids.length)]);
      if (new Set(pick).size < 4 || gradeOf(pick) !== want) continue;
      const m = pick.reduce((a, id) => a + TAXA[id].s, 0) / N; if (Math.abs(m - 7) < 0.3 || Math.abs(m - 4) < 0.3) continue;
      return pick.map(id => ({ id, d: R(2) }));
    }
    return [["mayfly", 0], ["caddis", 1], ["stonefly", 0], ["snailcone", 1], ["dragon", 0], ["crane", 1]].map(([id, d]) => ({ id, d }));
  }
  let S = { week: null, n: 0, stars: 0, found: {}, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(SKEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(SKEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { bugs: make(wk()), i: 0, node: "q1", got: [], ok: 0, friend, hinted: false, step: "id" };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function settle(c, leaf, helped) {
      const b = c.bugs[c.i], ok = leaf === b.id; if (ok) c.ok++; c.got.push(leaf);
      if (ok && !helped) S.found[b.id] = (S.found[b.id] || 0) + 1;
      c.i++; c.node = "q1"; K.clock?.advance?.(12); if (c.i >= N) c.step = "grade";
      save(); return { ok, leaf, real: b.id };
    }
    function answer(yes) {
      const c = S.cur; if (!c || c.step !== "id") return null;
      const q = KEY[c.node], nx = yes ? q[2] : q[3];
      if (KEY[nx]) { c.node = nx; save(); return { node: nx }; }
      return settle(c, nx, false);
    }
    function back() { const c = S.cur; if (!c || c.step !== "id") return null; c.node = "q1"; save(); return true; }
    function hint() { const c = S.cur; if (!c || !c.friend || c.hinted || c.step !== "id") return null; c.hinted = true; return settle(c, c.bugs[c.i].id, true); }
    function grade(g) {
      const c = S.cur; if (!c || c.step !== "grade" || !(g >= 0 && g < 3)) return null;
      const real = gradeOf(c.bugs.map(b => b.id)), gok = g === real;
      const st = gok && c.ok === N ? 3 : gok && c.ok >= 5 ? 2 : c.ok >= 4 ? 1 : 0;
      S.cur = null; S.n++; S.stars += st; S.last = { day: d(), stars: st, friend: c.friend, grade: real }; save();
      if (c.friend) K.bonds?.add?.(c.friend, st === 3 ? 3 : 2, "streamBugs");
      K.rpg?.addXP?.(30 + st * 10, L("대전천 물속 생물 조사", "Daejeoncheon stream survey"));
      K.emit("streamBugs", { stars: st, friend: c.friend, first: S.n === 1 });
      return { gok, real, stars: st, ok: c.ok };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "streambugs"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪲 대전천 물속 생물 조사", "🪲 Daejeoncheon stream survey")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c && c.step === "id") {
        const b = c.bugs[c.i], q = KEY[c.node];
        parts.push(el("p", "sub", L(`${c.i + 1}/${N}마리째. 맞힌 이름 ${c.ok}`, `Critter ${c.i + 1}/${N}. ${c.ok} named right`)));
        parts.push(el("p", "letter", L(`🔎 하얀 쟁반 위: ${TAXA[b.id].d[b.d][0]}.`, `🔎 On the white tray: ${TAXA[b.id].d[b.d][1]}.`)));
        parts.push(el("p", null, `❓ ${T(q[1])}`));
        const r = el("div", "row");
        const y = btn(L("예", "Yes"), () => { const z = answer(true); if (z && "ok" in z) note = z.ok ? L(`${T(TAXA[z.leaf].n)}. 선생님: "맞아요."`, `${T(TAXA[z.leaf].n)}. Teacher: "That's right."`) : L(`${T(TAXA[z.leaf].n)}? 선생님: "다시 보면 ${ye(TAXA[z.real].n[0])}."`, `${T(TAXA[z.leaf].n)}? Teacher: "Look again, it's a ${T(TAXA[z.real].n)}."`); open(); }); y.dataset.ans = "1";
        const n = btn(L("아니요", "No"), () => { const z = answer(false); if (z && "ok" in z) note = z.ok ? L(`${T(TAXA[z.leaf].n)}. 선생님: "맞아요."`, `${T(TAXA[z.leaf].n)}. Teacher: "That's right."`) : L(`${T(TAXA[z.leaf].n)}? 선생님: "다시 보면 ${ye(TAXA[z.real].n[0])}."`, `${T(TAXA[z.leaf].n)}? Teacher: "Look again, it's a ${T(TAXA[z.real].n)}."`); open(); }); n.dataset.ans = "0";
        r.append(y, n); parts.push(r);
        if (c.node !== "q1") { const bk = btn(L("↩ 표 처음부터", "↩ Back to the top"), () => { back(); open(); }); bk.dataset.go = "back"; parts.push(bk); }
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 맡기기`, `🙋 Let ${nm(c.friend)} name it`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: "이건 ${T(TAXA[z.real].n)}! 도감에서 봤어."`, `${nm(c.friend)}: "That's a ${T(TAXA[z.real].n)}! Saw it in a field guide."`); open(); }); hb.dataset.go = "hint"; parts.push(hb); }
        return frame(parts);
      }
      if (c && c.step === "grade") {
        parts.push(el("p", "sub", L(`여섯 마리 끝. 맞힌 이름 ${c.ok}`, `All six done. ${c.ok} named right`)));
        const li = el("div", "letter"); c.bugs.forEach(b => li.append(el("div", null, `${T(TAXA[b.id].n)}: ${TAXA[b.id].s === 10 ? L("민감 10", "sensitive 10") : TAXA[b.id].s === 6 ? L("중간 6", "moderate 6") : L("잘 견딤 2", "tolerant 2")}`))); parts.push(li);
        parts.push(el("p", null, L("선생님: \"점수 평균이 7 이상이면 좋음, 4 이상이면 보통, 그 아래면 나쁨이에요. 오늘 물은?\"", "Teacher: \"Average 7 or more is good, 4 or more is fair, below that is poor. How's the water today?\"")));
        const r = el("div", "row");
        GRADES.forEach((g, i) => { const b = btn(T(g), () => { const z = grade(i); if (!z) return; note = (z.gok ? L(`맞아요, ${T(GRADES[z.real])}.`, `Right, ${T(GRADES[z.real])}.`) : L(`평균으로 보면 ${ye(GRADES[z.real][0])}.`, `By the average it's ${T(GRADES[z.real])}.`)) + " " + L(`조사 끝. 별 ${z.stars}개, 봉사 2시간.`, `Survey done. ${z.stars} stars, 2 volunteer hours.`); open(); }); b.dataset.grade = i; r.append(b); });
        parts.push(r);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}번 참여, 별 ${S.stars}개, 찾아본 생물 ${Object.keys(S.found).length}/${Object.keys(TAXA).length}종`, `${S.n} surveys, ${S.stars} stars, ${Object.keys(S.found).length}/${Object.keys(TAXA).length} kinds named`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 9~12시, 대전천(대전역 중앙시장 쪽)에서 물속 생물 조사 봉사를 해요.", "Saturdays 9:00-12:00, there's a stream survey on Daejeoncheon near the station market."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 조사는 끝났어요. 장화에 아직 물이 고여 있다.", "This week's survey is done. Your boots still hold water."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("조사는 9~12시예요.", "The survey runs 9:00-12:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대전역 중앙시장 동네로 가야 해요. 버스나 지하철을 타 보세요.", "Head to the station market area. Try the bus or subway."))); return frame(parts); }
      parts.push(el("p", null, L("하천 환경 선생님: \"돌 밑에 사는 작은 생물이 물 성적표예요. 깨끗한 물만 좋아하는 녀석이 많으면 좋은 물이죠.\"", "Stream teacher: \"The little critters under rocks are the river's report card. Lots of picky ones means clean water.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🪲 뜰채 들고 물로", "🪲 Into the stream with a net"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪲", color: "#5eead4", t: L("물속 생물 조사 중", "On the stream survey"), m: S.cur.step === "grade" ? L("물 등급 정하기", "Grade the water") : L(`${S.cur.i + 1}/${N}마리째`, `Critter ${S.cur.i + 1}/${N}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🪲", color: "#5eead4", t: L("대전천 물속 생물 조사", "Daejeoncheon stream survey"), m: L("토 9~12시, 대전역 중앙시장", "Sat 9:00-12:00, station market"), go: open, later: h() < 7 };
    });
    K.streamBugs = { open, start, answer, back, grade, hint, cur, walk, gradeOf, make, TAXA, KEY, get state() { return S; } };
  });
})();
