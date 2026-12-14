/* campus-eggdrop.js: 🪂 과학의 달 달걀 낙하 대회. 4월 18~24일(과학의 날 4/21 주간) 10~17시, 엑스포 과학공원(doryong-sinseong 400m)에서 해마다 한 번.
   - 동네 초등학생 팀(지어낸 아이들)의 "대학생 쌤"이 되어 달걀 보호 장치를 설계한다. 3층(10m)에서 떨어뜨린다.
   - 재료: 빨대(1점, 2g, 완충 조금), 풍선(2점, 3g, 완충 많이, 바람 조금), 비닐 낙하산(3점, 4g, 바람 많이), 신문지(1점, 6g, 완충). 테이프(1점, 1g)는 재료 셋마다 하나 있어야 안 흩어진다.
     예산 10점. 달걀은 60g.
   - drop(design) 순수 함수: 공기 저항으로 떨어지는 속도(끝 속도 공식), 완충 거리로 멈출 때 받는 힘(g). 40g 넘으면 깨진다.
   - 본 낙하 전에 시험 낙하 두 번(충격 센서 숫자를 보여 준다). 다른 팀 기록(그날 정해짐)과 견줘, 안 깨진 팀 가운데 가벼운 순서로 등수.
   - 친구(우정 1단계)와 오면 친구가 귀띔 하나. 안 깨지면 우정 +3, 깨져도 +2(why eggdrop). 1등이면 아이들이 삶은 달걀을 준다(가방 boiled_egg).
   이벤트 eggDrop {ok, grams, rank, of, friend, first}
   API: KRPG.eggDrop = {open(), start(friend), set(k, n), test(), final(), cur(), drop, cost, MATS, state}  저장 "kaist.eggdrop.v1"  끄기 ?eggdrop=0, 시험 ?eggdropany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]eggdrop=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.eggdrop.v1", ANY = /[?&]eggdropany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  const BUDGET = 10, LIMIT = 40, TESTS = 2, H = 10;
  // id: [이모지, 이름, 점수, 무게g, 완충, 바람]
  const MATS = {
    straw: ["🥤", ["빨대", "Straws"], 1, 2, 3, 0],
    balloon: ["🎈", ["풍선", "Balloon"], 2, 3, 6, 0.004],
    chute: ["🪂", ["비닐 낙하산", "Plastic-bag parachute"], 3, 4, 0, 0.05],
    paper: ["📰", ["신문지", "Newspaper"], 1, 6, 4, 0],
    tape: ["🩹", ["테이프", "Tape"], 1, 1, 0, 0]
  };
  const MK = Object.keys(MATS);
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const cost = d => MK.reduce((a, k) => a + MATS[k][2] * (d[k] || 0), 0);
  function drop(d) {
    const parts = (d.straw || 0) + (d.balloon || 0) + (d.chute || 0) + (d.paper || 0);
    const grams = MK.reduce((a, k) => a + MATS[k][3] * (d[k] || 0), 60);
    if ((d.tape || 0) < Math.ceil(parts / 3)) return { ok: false, apart: true, g: 0, v: 0, grams };
    let cush = 0, A = 0.004;
    for (const k of MK) { cush += MATS[k][4] * (d[k] || 0); if (k === "chute") A += d.chute ? MATS.chute[5] * (1 + 0.4 * (d.chute - 1)) : 0; else A += MATS[k][5] * (d[k] || 0); }
    const m = grams / 1000, g = 9.8, vt = Math.sqrt(2 * m * g / (1.2 * A));
    const v = vt * Math.sqrt(1 - Math.exp(-2 * g * H / (vt * vt)));
    const s = 0.003 + cush * 0.0025, G = Math.round(v * v / (2 * s) / g);
    return { ok: G <= LIMIT, apart: false, g: G, v: Math.round(v * 10) / 10, grams };
  }
  // 다른 팀 셋: 안 깨진 팀은 무게, 깨진 팀은 null
  const rivals = seed => [0, 1, 2].map(i => { const r = mix(seed + ":" + i); return r % 5 === 0 ? null : 71 + r % 12; });
  let S = { year: null, n: 0, wins: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 12, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || (cal().month === 4 && cal().date >= 18 && cal().date <= 24);
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 17);
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 400; };
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.boiled_egg) K.bag.ITEMS.boiled_egg = { ic: "🥚", n: ["삶은 달걀", "Boiled egg"], price: 0, hp: 10, d: ["낙하 대회 아이들이 1등 축하로 준 달걀. 이건 떨어뜨려도 된다.", "An egg from the kids to celebrate first place. This one you can drop."] }; };
    setTimeout(reg, 0);
    const key = () => ANY ? "any" + d() : cal().year;
    function start(friend) {
      if (S.cur || S.year === key() || !near() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { d: { straw: 0, balloon: 0, chute: 0, paper: 0, tape: 0 }, tests: [], friend, rivals: rivals("eg" + key()) };
      S.year = key(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function set(k, n) {
      const c = S.cur; if (!c || !MATS[k]) return null;
      const v = Math.max(0, Math.min(4, n)), nd = { ...c.d, [k]: v };
      if (cost(nd) > BUDGET) return { over: true };
      c.d = nd; save(); return { cost: cost(nd) };
    }
    function test() {
      const c = S.cur; if (!c || c.tests.length >= TESTS) return null;
      const r = drop(c.d); c.tests.push({ d: { ...c.d }, ...r }); K.clock?.advance?.(15); save(); return r;
    }
    function final() {
      const c = S.cur; if (!c) return null;
      const r = drop(c.d); S.cur = null; S.n++;
      const others = c.rivals.filter(x => x != null);
      const rank = r.ok ? 1 + others.filter(x => x <= r.grams).length : null, of = c.rivals.length + 1;
      if (rank === 1) S.wins++;
      S.last = { day: d(), ok: r.ok, grams: r.grams, g: r.g, rank, of, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, r.ok ? 3 : 2, "eggdrop");
      if (rank === 1) { reg(); K.bag?.add?.("boiled_egg", 1); }
      K.rpg?.addXP?.(r.ok ? 80 + (rank === 1 ? 60 : 0) : 40, L("달걀 낙하 대회", "Egg drop contest"));
      K.life?.add?.("fun", 5);
      K.emit("eggDrop", { ok: r.ok, grams: r.grams, rank, of, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "eggdrop"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪂 과학의 달 달걀 낙하 대회", "🪂 Science Month egg drop")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const say = r => r.apart ? L("공중에서 장치가 흩어졌다. 테이프가 모자랐다.", "The rig fell apart midair. Not enough tape.") : r.ok ? L(`톡. 달걀이 멀쩡하다! 충격 ${r.g}g, 떨어진 속도 ${r.v}m/s, 무게 ${r.grams}g.`, `Tap. The egg is fine! Impact ${r.g}g, speed ${r.v} m/s, weight ${r.grams}g.`) : L(`퍽. 깨졌다. 충격 ${r.g}g(40g 넘으면 깨져요), 떨어진 속도 ${r.v}m/s, 무게 ${r.grams}g.`, `Splat. Cracked. Impact ${r.g}g (over 40g breaks), speed ${r.v} m/s, weight ${r.grams}g.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "sub", L(`예산 ${cost(c.d)}/${BUDGET}점. 재료 셋마다 테이프 하나. 3층에서 떨어뜨려 40g 넘는 충격이면 깨져요. 시험 낙하 ${TESTS - c.tests.length}번 남음.`, `Budget ${cost(c.d)}/${BUDGET}. One tape per three parts. Dropped from the 3rd floor; over 40g of impact cracks it. ${TESTS - c.tests.length} test drops left.`)));
        for (const k of MK) {
          const m = MATS[k], r = el("div", "row");
          r.append(el("span", null, `${m[0]} ${L(m[1][0], m[1][1])} (${m[2]}${L("점", "pt")}, ${m[3]}g) × ${c.d[k]}`));
          const minus = btn("−", () => { set(k, c.d[k] - 1); open(); }), plus = btn("+", () => { const z = set(k, c.d[k] + 1); if (z?.over) note = L("예산이 모자라요.", "Over budget."); open(); });
          minus.dataset.mat = k; minus.dataset.n = "-1"; plus.dataset.mat = k; plus.dataset.n = "1"; r.append(minus, plus); parts.push(r);
        }
        c.tests.forEach((t, i) => parts.push(el("p", "sub", L(`시험 ${i + 1}: `, `Test ${i + 1}: `) + say(t))));
        if (c.friend && !c.tests.length) parts.push(el("p", "letter", L(`${nm(c.friend)}: "낙하산 하나면 속도가 절반 아래로 떨어져. 근데 낙하산만 있으면 바닥에서 쿵이야."`, `${nm(c.friend)}: "One parachute cuts the speed by more than half. But a parachute alone still lands with a thud."`)));
        const r = el("div", "row");
        if (c.tests.length < TESTS) { const t = btn(L("🧪 시험 낙하", "🧪 Test drop"), () => { test(); open(); }); t.dataset.test = "1"; r.append(t); }
        const f = btn(L("🏁 본 낙하", "🏁 Final drop"), () => { const z = final(); note = !z.ok ? L(`깨졌다. 아이들이 "괜찮아요 쌤, 내년에 또 해요!" 한다.`, `Cracked. The kids say, "It's okay, teacher, let's try again next year!"`) : z.rank === 1 ? L(`안 깨지고 가장 가벼운 장치, 1등! 아이들이 "대학생 쌤 최고!"를 외친다. ${z.grams}g.`, `Intact and the lightest rig: first place! The kids chant "Best college teacher!" ${z.grams}g.`) : L(`안 깨졌다! ${z.of}팀 가운데 ${z.rank}등. ${z.grams}g.`, `Intact! Place ${z.rank} of ${z.of}. ${z.grams}g.`); open(); }); f.dataset.final = "1"; r.append(f);
        parts.push(r);
        return frame(parts);
      }
      const ls = S.last; if (ls && ls.day === d()) parts.push(el("p", "say", ls.ok ? L(`올해 기록: ${ls.grams}g, ${ls.rank}등`, `This year: ${ls.grams}g, place ${ls.rank}`) : L("올해는 깨졌다. 아이들이 깨진 달걀로 계란말이를 하자고 한다.", "Cracked this year. The kids want to make an omelet from it.")));
      parts.push(el("p", "sub", L(`나간 해 ${S.n}번, 1등 ${S.wins}번`, `${S.n} contests, ${S.wins} wins`)));
      if (!isDay()) { parts.push(el("p", null, L("과학의 날(4월 21일) 주간, 4월 18~24일 10~17시에 엑스포 과학공원에서 초등학생 팀과 달걀 낙하 대회에 나가요.", "Science Day week, April 18-24, 10:00-17:00: join a kids' team for the egg drop at Expo Science Park."))); return frame(parts); }
      if (S.year === key()) { parts.push(el("p", null, L("올해 대회는 끝났어요. 내년에 또 만나요.", "This year's contest is over. See you next year."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("대회는 10~17시.", "The contest runs 10:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("엑스포 과학공원으로 가요. 초등학생 팀이 대학생 쌤을 기다려요.", "Head to Expo Science Park. A kids' team is waiting for their college teacher."))); return frame(parts); }
      parts.push(el("p", null, L("아이: \"대학생 쌤! 우리 팀 달걀 지켜 주세요. 무거우면 점수 깎여요!\"", "A kid: \"College teacher! Protect our team's egg. Heavy rigs lose points!\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🥚 달걀 받기", "🥚 Take the egg"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪂", color: "#f4a261", t: L("달걀 낙하 장치 만드는 중", "Building the egg rig"), m: L(`예산 ${cost(S.cur.d)}/${BUDGET}`, `Budget ${cost(S.cur.d)}/${BUDGET}`), go: open, urgent: true };
      if (ANY || !isDay() || S.year === key() || h() >= 17) return null;
      return { ic: "🪂", color: "#f4a261", t: L("과학의 달 달걀 낙하 대회", "Science Month egg drop"), m: L("4/18~24 10~17시, 엑스포 과학공원", "Apr 18-24, 10:00-17:00, Expo Science Park"), go: open };
    });
    K.eggDrop = { open, start, set, test, final, cur, drop, cost, rivals, MATS, get state() { return S; } };
  });
})();
