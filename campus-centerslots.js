/* campus-centerslots.js: 🏢 신성동 주민센터 동아리 요일 짜기. 월요일 14~17시, 도룡 신성 동네에서 주마다 한 번.
   - 주민 동아리 여덟 개를 화, 수, 목 저녁 셋 가운데 하나에 넣는다. 요일마다 방은 셋.
     같은 회원이 있는 동아리끼리는 같은 요일에 못 넣는다(회원 목록이 줄로 이어져 보인다).
   - 동아리마다 바라는 요일이 있다. 바람이 이뤄진 동아리 수가 가장 많으면 별 둘, 하나 모자라면 별 하나. 규칙을 어기면 다시(벌점 없음).
   - make는 "목록 순서대로 바라는 요일, 안 되면 빈 요일"이 손해이고, 다 들어줄 수는 없는 판만 낸다.
   - 친구(우정 1단계)와 오면 한 번, 동아리 하나를 가장 좋은 요일에 넣고 고정해 준다(why centerSlots, 우정 +2, 별 둘이면 +3). 수고비 15,000원 + 별마다 2,000원.
   이벤트 centerSlots {stars, wishes, friend, first}
   API: KRPG.centerSlots = {open(), start(friend), set(i, day), submit(), hint(), cur(), check, wishes, best, greedy, make, state}  저장 "kaist.centerslots.v1"  끄기 ?centerslots=0, 시험 ?centerslotsany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]centerslots=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.centerslots.v1", ANY = /[?&]centerslotsany=1\b/.test(location.search), PLACE = "doryong-sinseong", N = 8, D = 3, CAP = 3;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const DAYS = [["화", "Tue"], ["수", "Wed"], ["목", "Thu"]];
  const CLUBS = [["🏓 탁구", "🏓 Table tennis"], ["🎤 합창", "🎤 Choir"], ["🧘 요가", "🧘 Yoga"], ["🖌️ 수채화", "🖌️ Watercolor"], ["♟️ 바둑", "♟️ Baduk"], ["📚 책모임", "📚 Book club"], ["💃 라인댄스", "💃 Line dance"], ["🧶 뜨개질", "🧶 Knitting"], ["📷 사진", "📷 Photo"], ["🌱 텃밭", "🌱 Garden"], ["🎸 통기타", "🎸 Guitar"]];
  // P.clash: [[i, j], ...] 같은 회원이 있는 동아리 쌍, P.want[i]: 바라는 요일, a[i]: 넣은 요일(-1 아직)
  function check(P, a) {
    const bad = [];
    P.clash.forEach(([i, j]) => { if (a[i] >= 0 && a[i] === a[j]) bad.push({ k: "clash", i, j }); });
    for (let d = 0; d < D; d++) if (a.filter(x => x === d).length > CAP) bad.push({ k: "full", d });
    if (a.some(x => x < 0)) bad.push({ k: "empty" });
    return bad;
  }
  const wishes = (P, a) => a.filter((x, i) => x === P.want[i]).length;
  function best(P) {
    let b = -1, sols = [];
    for (let m = 0; m < D ** N; m++) { const a = []; let x = m; for (let i = 0; i < N; i++) { a.push(x % D); x = Math.floor(x / D); } if (check(P, a).length) continue; const w = wishes(P, a); if (w > b) { b = w; sols = []; } if (w === b) sols.push(a); }
    return { n: b, sols };
  }
  function greedy(P) {
    const a = Array(N).fill(-1);
    for (let i = 0; i < N; i++) { for (const d of [P.want[i], 0, 1, 2]) { a[i] = d; if (!check(P, a).some(b => b.k !== "empty")) break; a[i] = -1; } }
    return a;
  }
  function make(seed) {
    let v = mix("cs2" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    for (let t = 0; t < 500; t++) {
      const pick = [...Array(CLUBS.length).keys()]; for (let i = pick.length - 1; i > 0; i--) { const j = R(i + 1); [pick[i], pick[j]] = [pick[j], pick[i]]; }
      const clash = []; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (R(100) < 30) clash.push([i, j]);
      const P = { names: pick.slice(0, N), clash, want: Array.from({ length: N }, () => R(D)) };
      const B = best(P); if (B.n < 0 || B.n >= N || B.n < 4 || B.sols.length > 3) continue;
      const g = greedy(P); if (!check(P, g).length && wishes(P, g) >= B.n) continue;
      P.best = B.n; P.ans = B.sols[0]; return P;
    }
    return null;
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const P = make(wk()); if (!P) return null;
      S.cur = { P, a: Array(N).fill(-1), lock: -1, friend, hinted: false };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function set(i, day) { const c = S.cur; if (!c || !(i >= 0 && i < N) || i === c.lock || !(day >= -1 && day < D)) return false; c.a[i] = day; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted) return null;
      const sols = best(c.P).sols.sort((x, y) => y.filter((d, i) => c.a[i] === d).length - x.filter((d, i) => c.a[i] === d).length);
      const i = sols[0].findIndex((d, k) => c.a[k] !== d); const k = i >= 0 ? i : 0;
      c.a[k] = sols[0][k]; c.lock = k; c.hinted = true; save(); return k;
    }
    function submit() {
      const c = S.cur; if (!c) return null;
      const bad = check(c.P, c.a); if (bad.length) return { ok: false, bad };
      const w = wishes(c.P, c.a), st = w >= c.P.best ? 2 : w >= c.P.best - 1 ? 1 : 0, pay = 15000 + 2000 * st;
      S.cur = null; S.n++; S.stars += st; S.earned += pay; S.last = { day: d(), stars: st, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("주민센터 요일 짜기", "Community center schedule"));
      if (c.friend) K.bonds?.add?.(c.friend, st === 2 ? 3 : 2, "centerSlots");
      K.rpg?.addXP?.(25 + st * 12, L("주민센터 요일 짜기", "Community center schedule"));
      K.emit("centerSlots", { stars: st, wishes: w, friend: c.friend, first: S.n === 1 });
      return { ok: true, wishes: w, best: c.P.best, stars: st, pay };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "centerslots"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🏢 주민센터 동아리 요일", "🏢 Community center clubs")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.P, bad = check(P, c.a);
        parts.push(el("p", "letter", L(`요일마다 방 셋. 같은 회원이 있는 동아리(🔗)는 같은 요일 안 돼요. 바람(💭)이 이뤄진 동아리 ${wishes(P, c.a)}곳.`, `Three rooms a night. Clubs sharing members (🔗) can't share a night. Wishes (💭) met: ${wishes(P, c.a)}.`)));
        P.names.forEach((k, i) => {
          const r = el("div", "row"); r.style.flexWrap = "nowrap"; r.style.alignItems = "center";
          const mates = P.clash.filter(p => p.includes(i)).map(p => p[0] === i ? p[1] : p[0]);
          const warn = bad.some(b => b.k === "clash" && (b.i === i || b.j === i));
          const s = el("span", null, `${T(CLUBS[k])} 💭${T(DAYS[P.want[i]])}${mates.length ? " 🔗" + mates.map(j => T(CLUBS[P.names[j]]).split(" ")[0]).join("") : ""}${warn ? " ⚠️" : ""}${i === c.lock ? " 🔒" : ""}`); s.style.flex = "1"; s.style.fontSize = "0.92em"; r.append(s);
          for (let dd = 0; dd < D; dd++) { const b = btn((c.a[i] === dd ? "✅" : "") + T(DAYS[dd]), () => { set(i, c.a[i] === dd ? -1 : dd); open(); }); b.dataset.set = i + ":" + dd; b.style.minWidth = "0"; b.style.padding = "4px 7px"; b.style.whiteSpace = "nowrap"; if (i === c.lock) b.disabled = true; r.append(b); }
          parts.push(r);
        });
        parts.push(el("div", "sub", DAYS.map((x, dd) => `${T(x)} ${c.a.filter(y => y === dd).length}/${CAP}`).join(", ")));
        const r2 = el("div", "row");
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const i = hint(); if (i != null) note = L(`${nm(c.friend)}: "${jo(T(CLUBS[c.P.names[i]]), "은", "는")} ${T(DAYS[c.a[i]])}요일로 하자. 이건 고정."`, `${nm(c.friend)}: "${T(CLUBS[c.P.names[i]])} on ${T(DAYS[c.a[i]])}. That one's fixed."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        const go = btn(L("✅ 게시판에 붙이기", "✅ Post it"), () => {
          const r = submit(); if (!r) return;
          if (!r.ok) { const b = r.bad[0]; note = b.k === "empty" ? L("아직 요일이 없는 동아리가 있어요.", "Some clubs have no night yet.") : b.k === "full" ? L(`${T(DAYS[b.d])}요일 방이 모자라요.`, `Not enough rooms on ${T(DAYS[b.d])}.`) : L(`${T(CLUBS[c.P.names[b.i]])} 회원이 ${T(CLUBS[c.P.names[b.j]])}에도 있어요. 같은 날은 안 돼요.`, `${T(CLUBS[c.P.names[b.i]])} shares members with ${T(CLUBS[c.P.names[b.j]])}. Not the same night.`); }
          else note = (r.stars === 2 ? L(`주민센터 주무관: "이렇게 많이 맞춰 주다니, 민원이 안 들어오겠어요." (💭 ${r.wishes})`, `Center officer: "So many wishes met. No complaints this time." (💭 ${r.wishes})`) : L(`주민센터 주무관: "고마워요. 잘 짜면 ${r.best}곳까지 맞출 수 있었어요." (💭 ${r.wishes})`, `Center officer: "Thanks. A better plan meets ${r.best}." (💭 ${r.wishes})`)) + " " + L(`별 ${r.stars}개, 수고비 ${r.pay.toLocaleString()}원.`, `${r.stars} stars, pay ₩${r.pay.toLocaleString()}.`);
          open();
        }); go.dataset.go = "done"; r2.append(go); parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ₩${S.earned.toLocaleString()} earned`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 14~17시, 신성동 주민센터에서 동아리 요일표를 짤 학생을 찾아요.", "Mondays 14:00-17:00, the Sinseong community center needs a student to plan the club nights."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 요일표는 붙였어요. 게시판 앞에 어르신들이 모여 있다.", "This week's schedule is up. Neighbors gather at the board."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("주민센터 일은 14~17시예요.", "The center work runs 14:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("도룡 신성 동네로 가야 해요. 버스를 타 보세요.", "Head to Doryong-Sinseong. Try the bus."))); return frame(parts); }
      parts.push(el("p", null, L("주민센터 주무관: \"먼저 온 신청서부터 원하는 요일 주면 뒤에 온 분들이 다 밀려요. 전체를 한 번 보세요.\"", "Center officer: \"Give the first forms their wish and the later ones all get bumped. Look at the whole list first.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🏢 신청서 받기", "🏢 Get the forms"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🏢", color: "#bfdbfe", t: L("동아리 요일 짜는 중", "Planning club nights"), m: L("신성동 주민센터", "Sinseong center"), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🏢", color: "#bfdbfe", t: L("주민센터 동아리 요일 짜기", "Community center club nights"), m: L("월 14~17시, 도룡 신성", "Mon 14:00-17:00, Doryong-Sinseong"), go: open, later: h() < 12 };
    });
    K.centerSlots = { open, start, set, submit, hint, cur, check, wishes, best, greedy, make, get state() { return S; } };
  });
})();
