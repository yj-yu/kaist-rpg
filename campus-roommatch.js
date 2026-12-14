/* campus-roommatch.js: 🏷️ 층장 방 배정. 학기(28일) 첫 닷새, 10~22시, 기숙사 건물 카드에서 학기마다 한 번.
   - 새로 들어오는 학생 여덟의 생활 설문(자는 시간, 정리, 소리, 방 온도, 특이 사항)을 보고 2인실 넷에 짝을 짓는다.
   - 궁합 점수 pair(a,b): 자는 시간 같으면 +3 다르면 -2, 정리 차이 0이면 +2 1이면 0 2면 -3, 소리(조용 대 게임 -3, 같으면 +1), 온도 같으면 +1 다르면 -1,
     코골이와 잠귀 밝음은 -4, 새벽 운동과 늦잠은 -2. best(people)는 짝짓기 105가지를 다 따진다.
   - 합이 best와 같으면 별 셋, 3 안이면 둘, 6 안이면 하나. 이레 뒤 학생들 반응이 온다(가장 나쁜 방의 불평이나 감사 쪽지).
   - people(seed), pair, total, best 순수.
   이벤트 roomMatch {stars, total, best, first}
   API: KRPG.roomMatch = {open(), start(), pick(i), unpick(), assign(), cur(), people, pair, total, best, state}  저장 "kaist.roommatch.v1"  끄기 ?roommatch=0, 시험 ?roommatchany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]roommatch=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.roommatch.v1", ANY = /[?&]roommatchany=1\b/.test(location.search), N = 8;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const NAMES = [["서준", "Seojun"], ["하윤", "Hayun"], ["도현", "Dohyun"], ["지아", "Jia"], ["민재", "Minjae"], ["수아", "Sua"], ["예준", "Yejun"], ["채원", "Chaewon"], ["시우", "Siwoo"], ["다은", "Daeun"], ["준호", "Junho"], ["유나", "Yuna"]];
  const SLEEP = [["11시 전 취침", "asleep before 11pm"], ["새벽 2시쯤 취침", "asleep around 2am"]];
  const CLEAN = [["정리 대충", "relaxed about tidiness"], ["정리 보통", "average tidiness"], ["정리 깔끔", "very tidy"]];
  const NOISE = { quiet: ["조용히", "quiet"], music: ["음악 틀어 둠", "music on"], game: ["밤에 게임(마이크)", "night gaming (mic)"] };
  const TEMP = [["방은 시원하게", "likes the room cool"], ["방은 따뜻하게", "likes the room warm"]];
  const NOTE = { snore: ["코를 곤다고 들었어요", "I've been told I snore"], light: ["잠귀가 밝아요", "I'm a light sleeper"], dawn: ["새벽 6시에 운동 나가요", "I go running at 6am"], none: ["특이 사항 없음", "Nothing special"] };
  function people(seed) {
    let v = mix("rm" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const names = NAMES.map((n, i) => i); for (let i = names.length - 1; i > 0; i--) { const j = R(i + 1); [names[i], names[j]] = [names[j], names[i]]; }
    const notes = ["snore", "light", "dawn", "snore", "light", "none", "none", "none"]; for (let i = notes.length - 1; i > 0; i--) { const j = R(i + 1); [notes[i], notes[j]] = [notes[j], notes[i]]; }
    return Array.from({ length: N }, (_, i) => ({ n: names[i], sleep: notes[i] === "dawn" ? 0 * R(2) : R(2), clean: R(3), noise: ["quiet", "music", "game"][R(3)], temp: R(2), note: notes[i] }));
  }
  function pair(a, b) {
    let s = a.sleep === b.sleep ? 3 : -2;
    const dc = Math.abs(a.clean - b.clean); s += dc === 0 ? 2 : dc === 1 ? 0 : -3;
    const ns = [a.noise, b.noise].sort().join(); s += a.noise === b.noise ? 1 : ns === "game,quiet" ? -3 : 0;
    s += a.temp === b.temp ? 1 : -1;
    const nt = [a.note, b.note].sort().join();
    if (nt === "light,snore") s -= 4;
    if ((a.note === "dawn" && b.sleep === 1) || (b.note === "dawn" && a.sleep === 1)) s -= 2;
    return s;
  }
  const total = (ps, pairs) => pairs.reduce((a, [x, y]) => a + pair(ps[x], ps[y]), 0);
  const MEMO = new Map();
  function best(ps, key) {
    if (key && MEMO.has(key)) return MEMO.get(key);
    let top = -1e9, arg = null;
    const go = (left, acc) => {
      if (!left.length) { const t = total(ps, acc); if (t > top) { top = t; arg = acc.slice(); } return; }
      const [a, ...rest] = left;
      rest.forEach((b, k) => { acc.push([a, b]); go(rest.filter((_, j) => j !== k), acc); acc.pop(); });
    };
    go([...Array(ps.length).keys()], []);
    const z = { t: top, pairs: arg }; if (key) MEMO.set(key, z); return z;
  }
  let S = { sem: null, n: 0, stars: 0, cur: null, last: null, news: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const h = () => K.clock?.hour ?? 12, d = () => K.clock?.day ?? 0, sem = () => Math.floor(d() / 28);
    const semKey = () => ANY ? "any" + d() + ":" + S.n : "s" + sem();
    const isOpen = () => ANY || (d() % 28 <= 4 && h() >= 10 && h() < 22);
    const nmP = p => T(NAMES[p.n]);
    function start() {
      if (S.cur || S.sem === semKey() || !isOpen()) return null;
      S.cur = { seed: semKey(), ps: people(semKey()), pairs: [], sel: null };
      S.sem = semKey(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const used = c => new Set(c.pairs.flat());
    function pick(i) {
      const c = S.cur; if (!c || !(i >= 0 && i < N) || used(c).has(i)) return null;
      if (c.sel == null) { c.sel = i; save(); return { sel: i }; }
      if (c.sel === i) { c.sel = null; save(); return { sel: null }; }
      c.pairs.push([c.sel, i]); c.sel = null; save(); return { pair: c.pairs[c.pairs.length - 1] };
    }
    function unpick() { const c = S.cur; if (!c) return null; if (c.sel != null) c.sel = null; else c.pairs.pop(); save(); return c.pairs; }
    function assign() {
      const c = S.cur; if (!c || c.pairs.length !== N / 2) return null;
      const t = total(c.ps, c.pairs), b = best(c.ps, c.seed).t;
      const st = t >= b ? 3 : t >= b - 3 ? 2 : t >= b - 6 ? 1 : 0;
      const worst = c.pairs.slice().sort((x, y) => pair(c.ps[x[0]], c.ps[x[1]]) - pair(c.ps[y[0]], c.ps[y[1]]))[0];
      S.cur = null; S.n++; S.stars += st;
      S.last = { day: d(), stars: st, total: t, best: b };
      S.news = { at: d() + 7, stars: st, worst: worst.map(i => c.ps[i].n), ws: pair(c.ps[worst[0]], c.ps[worst[1]]) };
      save();
      K.clock?.advance?.(60);
      K.rpg?.addXP?.(40 + st * 15, L("층장 방 배정", "Floor rep room matching"));
      K.emit("roomMatch", { stars: st, total: t, best: b, first: S.n === 1 });
      return S.last;
    }
    // 이레 뒤 반응
    let lastT = -1;
    K.onFrame?.(() => {
      const nw = S.news; if (!nw || d() < nw.at) return;
      const t = d() * 100 + h(); if (t === lastT) return; lastT = t;
      if (h() < 9 || h() >= 22) return;
      S.news = null; save();
      const [a, b] = nw.worst.map(i => T(NAMES[i]));
      if (nw.ws < 0) K.toast?.("🏷️ " + L(`${a}, ${b}: "층장님... 저희 방 좀 바꿔 주실 수 있어요? 서로 너무 안 맞아요."`, `${a} and ${b}: "Floor rep... could you swap our rooms? We really don't mesh."`), true);
      else K.toast?.("🏷️ " + L(`층장실 문에 쪽지가 붙어 있다. "방 배정 감사해요! 다들 잘 지내요." 신입생 여덟 명의 이름이 적혀 있다.`, `A note on the floor rep's door: "Thanks for the room matching! We're all getting along." Eight names signed below.`), true);
      if (nw.ws >= 0) K.rpg?.addXP?.(20, L("방 배정 감사 쪽지", "Room matching thank-you note"));
    });

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "roommatch"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🏷️ 층장 방 배정", "🏷️ Floor rep room matching")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const card = p => `${nmP(p)}: ${T(SLEEP[p.sleep])}, ${T(CLEAN[p.clean])}, ${T(NOISE[p.noise])}, ${T(TEMP[p.temp])}. ${T(NOTE[p.note])}`;
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "sub", L(`새 학생 여덟, 2인실 넷. 두 사람을 차례로 누르면 한 방이 돼요. 지은 방 ${c.pairs.length}/4.`, `Eight new students, four doubles. Tap two people in turn to make a room. Rooms: ${c.pairs.length}/4.`)));
        const u = used(c);
        c.ps.forEach((p, i) => { if (u.has(i)) return; const b = btn((c.sel === i ? "✅ " : "") + card(p), () => { pick(i); open(); }); b.dataset.p = i; b.style.textAlign = "left"; parts.push(b); });
        c.pairs.forEach(([a, b2], k) => parts.push(el("p", "letter", L(`${k + 1}호: ${nmP(c.ps[a])} + ${nmP(c.ps[b2])}`, `Room ${k + 1}: ${nmP(c.ps[a])} + ${nmP(c.ps[b2])}`))));
        const row = el("div", "row");
        const ub = btn(L("↩️ 되돌리기", "↩️ Undo"), () => { unpick(); open(); }); ub.dataset.undo = "1"; row.append(ub);
        const go = btn(L("📌 배정표 붙이기", "📌 Post the room list"), () => {
          const z = assign(); if (!z) return;
          note = (z.stars === 3 ? L("완벽한 배정! 사감 선생님이 엄지를 든다.", "A perfect match! The dorm supervisor gives a thumbs up.") : z.stars ? L("괜찮은 배정이다. 한두 방은 지켜봐야겠다.", "A decent match. One or two rooms need watching.") : L("배정표를 붙이자마자 웅성거림이 들린다.", "The moment the list goes up, murmurs start.")) + " " + "⭐".repeat(z.stars) + " " + L(`(궁합 ${z.total}, 가장 좋으면 ${z.best}) 이레 뒤에 반응이 올 거예요.`, `(fit ${z.total}, best ${z.best}) Reactions will come in a week.`);
          open();
        });
        go.dataset.go = "assign"; if (c.pairs.length !== N / 2) go.disabled = true; row.append(go);
        parts.push(row);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`배정한 학기 ${S.n}번, 별 ${S.stars}개`, `${S.n} semesters matched, ${S.stars} stars`)));
      if (S.sem === semKey()) { parts.push(el("p", null, L("이번 학기 방 배정은 끝났어요.", "This semester's matching is done."))); return frame(parts); }
      if (!isOpen()) { parts.push(el("p", null, L("학기 첫 닷새(10~22시)에 층장 방 배정을 해요.", "Floor rep room matching happens in the first five days of a semester (10:00-22:00)."))); return frame(parts); }
      parts.push(el("p", null, L("사감 선생님: \"층장이 생활 설문 보고 짝 좀 지어 줘요. 작년엔 코 고는 학생이랑 잠귀 밝은 학생을 같이 넣어서 난리가 났거든.\"", "The dorm supervisor: \"Floor rep, match them up from the lifestyle surveys. Last year a snorer got paired with a light sleeper and it was chaos.\"")));
      const go = btn(L("📝 설문지 펼치기", "📝 Open the surveys"), () => { start(); open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "dorm" || !isOpen() || S.sem === semKey()) return;
      const cardEl = document.getElementById("card"), rw = cardEl?.querySelector(".row"); if (!rw || cardEl.hidden) return;
      cardEl.querySelector("#roommatch-card")?.remove();
      const box = el("div", "fact"); box.id = "roommatch-card";
      const b = btn(L("🏷️ 층장 방 배정", "🏷️ Floor rep room matching"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🏷️", color: "#a3e635", t: L("방 배정 중", "Matching rooms"), m: L(`${S.cur.pairs.length}/4방`, `${S.cur.pairs.length}/4 rooms`), go: open, urgent: true };
      if (ANY || S.sem === semKey() || !isOpen()) return null;
      return { ic: "🏷️", color: "#a3e635", t: L("층장 방 배정", "Floor rep room matching"), m: L("학기 첫 닷새, 기숙사", "First five days of semester, dorm"), go: open };
    });
    K.roomMatch = { open, start, pick, unpick, assign, cur, people, pair, total, best, get state() { return S; } };
  });
})();
