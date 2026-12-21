/* campus-repaircafe.js: 🛠️ 관평 수리 카페. 관평동(gwanpyeong-jeonmin) 300m, 매달 둘째 일요일 13~17시, 달마다 한 번.
   - 동네 사람들이 고장 난 물건 넷을 들고 온다(여섯 가지 가운데 그날 넷). 물건마다 고장 후보가 셋, 그중 하나가 진짜(seed).
   - 물건마다 점검 셋이 있다. 점검은 "보이면 예" 꼴로, 후보 몇 개에서만 증상이 보인다. 한 물건에 점검 두 번까지(친구와 오면 세 번).
   - 남은 후보를 보고 고칠 곳을 고른다. 맞으면 고쳐짐, 틀리면 "다음 달에 다시"(못 고침).
   - 시간: 점검 한 번 10분, 고치기 20분. 넷 다 고치면 수리 명인.
   - 친구와 오면 우정 +1, 셋 이상 고치면 +1 더(why repaircafe).
   - shows(item, check, fault)와 left(item, seen)은 순수 함수. seen = [[check, yes], ...].
   이벤트 repairCafe {fixed, of, friend, first}
   API: KRPG.repairCafe = {open(), start(friend), check(k), fix(f), cur(), shows, left, ITEMS, state}  저장 "kaist.repaircafe.v1"  끄기 ?repaircafe=0, 시험 ?repaircafeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]repaircafe=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.repaircafe.v1", ANY = /[?&]repaircafeany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // [이모지, 이름, 주인 말, 고장 후보 셋, 점검 셋: [이름, 증상이 보이는 후보 번호들]]
  const ITEMS = [
    ["💡", ["탁상 스탠드", "Desk lamp"], ["\"켜다가 갑자기 안 들어와요. 손주 숙제할 때 쓰는 건데.\"", "\"It just stopped turning on. My grandkid uses it for homework.\""],
      [["전구 수명", "Dead bulb"], ["전선 단선", "Broken cord"], ["스위치 접점", "Worn switch"]],
      [[["전구를 다른 스탠드에 꽂아 보기", "Try the bulb in another lamp"], [0]], [["전선을 흔들며 켜 보기", "Wiggle the cord while switching on"], [1]], [["스위치를 누를 때 딸깍 소리 듣기", "Listen for the switch click"], [2]]]],
    ["📻", ["옛날 라디오", "Old radio"], ["\"우리 짝꿍이 듣던 건데, 소리가 안 나요.\"", "\"It was my partner's. No sound comes out.\""],
      [["건전지 부식", "Corroded battery contacts"], ["스피커 선 빠짐", "Loose speaker wire"], ["볼륨 손잡이 먼지", "Dirty volume knob"]],
      [[["건전지 칸 열어 보기", "Open the battery box"], [0]], [["주파수 바늘이 움직이는지 보기", "Check if the tuning needle lights"], [1, 2]], [["볼륨을 돌릴 때 지직 소리 듣기", "Listen for crackle when turning volume"], [2]]]],
    ["🫖", ["전기 주전자", "Electric kettle"], ["\"물이 안 끓어요. 아침마다 보리차 끓이는데.\"", "\"It won't boil. I make barley tea every morning.\""],
      [["온도 퓨즈", "Thermal fuse"], ["바닥 받침 접점", "Base contacts"], ["전원 스위치", "Power switch"]],
      [[["불이 켜지는지 보기", "See if the light comes on"], [0]], [["받침에서 살짝 돌려 올려 보기", "Twist it slightly on the base"], [1]], [["받침 단자에 녹이 있는지 보기", "Look for rust on the base pins"], [1]]]],
    ["🌀", ["선풍기", "Electric fan"], ["\"윙 소리만 나고 날개가 안 돌아요.\"", "\"It hums but the blades won't spin.\""],
      [["축 기름 마름", "Dry shaft bearing"], ["날개 고정 나사", "Loose blade nut"], ["콘덴서", "Bad capacitor"]],
      [[["손으로 날개를 돌려 보기", "Spin the blades by hand"], [0]], [["날개를 앞뒤로 흔들어 보기", "Rock the blades back and forth"], [1]], [["손으로 밀어 주면 도는지 보기", "Give it a push while on"], [2, 1]]]],
    ["☂️", ["장우산", "Long umbrella"], ["\"펴다가 걸려서 반만 펴져요. 우리 엄마 우산이라.\"", "\"It catches and only opens halfway. It was my mom's.\""],
      [["살 하나 휨", "Bent rib"], ["손잡이 걸쇠 녹", "Rusty catch"], ["꼭지 실 풀림", "Loose top thread"]],
      [[["펴서 살을 하나씩 세어 보기", "Open it and count the ribs"], [0]], [["걸쇠를 눌러 보기", "Press the catch"], [1]], [["꼭지를 돌려 보기", "Twist the tip"], [2, 0]]]],
    ["🎒", ["책가방 지퍼", "Backpack zipper"], ["\"지퍼가 닫혀도 뒤에서 다시 벌어져요. 아이 학교 가방이에요.\"", "\"It zips shut, then splits open behind. My kid's school bag.\""],
      [["지퍼 고리 벌어짐", "Worn slider"], ["이빨 빠짐", "Missing teeth"], ["아래 멈춤쇠 빠짐", "Missing bottom stop"]],
      [[["지퍼 고리를 옆에서 보기", "Look at the slider from the side"], [0]], [["이빨을 손으로 훑어 보기", "Run a finger along the teeth"], [1]], [["끝까지 내려 보기", "Pull it all the way down"], [2]]]]
  ];
  const shows = (it, k, f) => ITEMS[it][4][k][1].includes(f);
  const left = (it, seen) => [0, 1, 2].filter(f => seen.every(([k, y]) => shows(it, k, f) === y));
  let S = { key: null, n: 0, fixed: 0, master: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || (cal().weekday === 0 && (cal().date || 0) >= 8 && (cal().date || 0) <= 14);
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 17);
    const key = () => ANY ? "any" + d() : `${cal().year}-${cal().month}`;
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300; };
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function start(friend) {
      if (S.cur || S.key === key() || !near() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const seed = "rc" + key(), its = ITEMS.map((_, i) => i).sort((a, b) => mix(seed + (a * 7919 + a)) - mix(seed + (b * 7919 + b))).slice(0, 4);
      S.cur = { its, faults: its.map((it, j) => mix(seed + "f" + (j * 7919 + it)) % 3), friend, i: 0, seen: [], budget: friend ? 3 : 2, res: [] };
      S.key = key(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function check(k) {
      const c = S.cur; if (!c || c.seen.length >= c.budget || !ITEMS[c.its[c.i]][4][k] || c.seen.some(s => s[0] === k)) return null;
      const y = shows(c.its[c.i], k, c.faults[c.i]); c.seen.push([k, y]); K.clock?.advance?.(10); save();
      return { yes: y, left: left(c.its[c.i], c.seen) };
    }
    function fix(f) {
      const c = S.cur; if (!c || f < 0 || f > 2) return null;
      const ok = c.faults[c.i] === f; c.res.push(ok); K.clock?.advance?.(20);
      c.i++; c.seen = [];
      if (c.i >= c.its.length) return { ok, done: end() };
      save(); return { ok };
    }
    function end() {
      const c = S.cur; S.cur = null; S.n++;
      const fixed = c.res.filter(Boolean).length; S.fixed += fixed; if (fixed === c.its.length) S.master++;
      S.last = { day: d(), fixed, of: c.its.length, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, fixed >= 3 ? 2 : 1, "repaircafe");
      K.rpg?.addXP?.(30 + fixed * 20, L("수리 카페", "Repair café"));
      K.life?.add?.("fun", 8);
      K.emit("repairCafe", { fixed, of: c.its.length, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "repaircafe"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🛠️ 관평 수리 카페", "🛠️ Gwanpyeong repair café")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const line = b => { b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const c = S.cur;
      if (c) {
        const it = ITEMS[c.its[c.i]], lf = left(c.its[c.i], c.seen);
        parts.push(el("p", "sub", L(`${c.i + 1}/${c.its.length}번째 물건, 점검 ${c.budget - c.seen.length}번 남음`, `Item ${c.i + 1}/${c.its.length}, ${c.budget - c.seen.length} checks left`)));
        parts.push(el("p", null, `${it[0]} ${P(it[1])}: ${P(it[2])}`));
        if (c.friend && !c.seen.length) parts.push(el("p", "letter", L(`${nm(c.friend)}: "점검 하나는 내가 해 볼게. 공구 줘 봐."`, `${nm(c.friend)}: "I'll run one of the checks. Hand me the tools."`)));
        for (const [k, y] of c.seen) parts.push(el("p", "letter", `${P(it[4][k][0])}: ` + (y ? L("이상이 보인다.", "Something's off.") : L("멀쩡하다.", "Looks fine."))));
        if (c.seen.length < c.budget) it[4].forEach((ck, k) => { if (c.seen.some(s => s[0] === k)) return; const b = line(btn("🔍 " + P(ck[0]), () => { check(k); open(); })); b.dataset.check = k; parts.push(b); });
        parts.push(el("p", "sub", L("고칠 곳 고르기", "Choose what to fix")));
        it[3].forEach((f, k) => { const b = line(btn((lf.includes(k) ? "🔧 " : "▫️ ") + P(f), () => { const z = fix(k); note = (z.ok ? L(`${P(it[1])}, 다시 살아났다! 주인이 손뼉을 친다.`, `The ${P(it[1]).toLowerCase()} works again! The owner claps.`) : L(`${P(it[1])}, 그래도 안 된다. 부품을 구해서 다음 달에 다시 보기로 했다.`, `Still broken. You'll find a part and try again next month.`)) + (z.done ? " " + L(`오늘 ${z.done.of}개 가운데 ${z.done.fixed}개를 고쳤다.`, `Fixed ${z.done.fixed} of ${z.done.of} today.`) : ""); open(); })); b.dataset.fix = k; parts.push(b); });
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`수리 카페 ${S.n}번, 고친 물건 ${S.fixed}개, 수리 명인 ${S.master}번`, `${S.n} sessions, ${S.fixed} items fixed, ${S.master} perfect days`)));
      if (!isDay()) { parts.push(el("p", null, L("매달 둘째 일요일 13~17시, 관평동에서 동네 사람들의 고장 난 물건을 같이 고쳐요.", "On the second Sunday of each month, 13:00-17:00, help neighbors fix broken things in Gwanpyeong-dong."))); return frame(parts); }
      if (S.key === key()) { parts.push(el("p", null, L("이번 달 수리 카페는 다녀왔어요. 손에 기름 냄새가 남아 있다.", "You've been this month. Your hands still smell of oil."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("수리 카페는 13~17시.", "The repair café runs 13:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("관평동으로 가요. 공구는 거기 다 있어요.", "Head to Gwanpyeong-dong. The tools are all there."))); return frame(parts); }
      parts.push(el("p", null, L("점검은 한 물건에 두 번. 증상을 보고 후보를 줄여서 고칠 곳을 고르세요. 친구와 오면 점검이 한 번 더.", "Two checks per item. Narrow down the cause, then pick what to fix. Bring a friend for one extra check.")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🛠️ 수리 시작", "🛠️ Start fixing"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪛", color: "#c9a26b", t: L("수리 카페", "Repair café"), m: L(`${S.cur.i + 1}/${S.cur.its.length}번째 물건`, `Item ${S.cur.i + 1}/${S.cur.its.length}`), go: open, urgent: true };
      if (ANY || !isDay() || S.key === key() || h() >= 17) return null;
      return { ic: "🪛", color: "#c9a26b", t: L("관평 수리 카페", "Gwanpyeong repair café"), m: L("13~17시", "13:00-17:00"), go: open };
    });
    K.repairCafe = { open, start, check, fix, cur, shows, left, ITEMS, get state() { return S; } };
  });
})();
