/* campus-volleyscore.js: 🔢 동네 배구 대회 기록원. 토요일 10~16시, 중구 시민 체육관(junggu-south 400m)에서 하루 한 번.
   - 동네 배구 동호회 두 팀(청솔, 물빛)의 한 세트를 기록한다. 팀마다 선수 여섯, 등번호와 서는 순서(로테이션)가 있다.
   - 랠리 결과가 나올 때마다 "다음 서브는 누구?"를 고른다. 규칙: 서브 넣은 팀이 이기면 같은 사람이 또 넣고,
     받은 팀이 이기면 그 팀이 한 칸씩 돌아 다음 순서 선수가 서브한다.
   - 랠리 여덟 개. 틀리면 주심이 바로잡아 주고 계속 간다. 친구와 오면 친구가 두 번 귀띔해 준다.
   - 끝나면 봉사 2시간(K.volunteer.addHours), XP, 일곱 개 이상 맞히면 협회 어르신이 이온 음료(가방 sport_drink).
   - next(st, win) -> 새 상태, server(st, lineup) -> 등번호, make(seed) -> {lineup, wins, first} 순수 함수.
     st = {serve: 0|1, rot: [a,b], score: [a,b]}. lineup = [[등번호 여섯], [여섯]]. wins = 랠리마다 이긴 팀 0|1.
   이벤트 volleyScore {right, of, friend, first}
   API: KRPG.volleyScore = {open(), start(friend), pick(num), hint(), cur(), next, server, make, state}  저장 "kaist.volleyscore.v1"  끄기 ?volleyscore=0, 시험 ?volleyscoreany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]volleyscore=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.volleyscore.v1", ANY = /[?&]volleyscoreany=1\b/.test(location.search), PLACE = "junggu-south", RALLIES = 8;
  const TEAM = [["청솔", "Pine"], ["물빛", "Ripple"]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 랠리 하나 뒤 상태. 받은 팀이 이기면 서브권이 넘어가고 그 팀이 한 칸 돈다.
  function next(st, win) {
    const rot = st.rot.slice(), score = st.score.slice(); score[win]++;
    if (win !== st.serve) rot[win] = (rot[win] + 1) % 6;
    return { serve: win, rot, score };
  }
  const server = (st, lineup) => lineup[st.serve][st.rot[st.serve]];
  function make(seed) {
    const r = k => mix(seed + ":" + k);
    const lineup = [0, 1].map(t => { const pool = []; for (let n = 1; n <= 20; n++) pool.push(n); pool.sort((a, b) => r(t * 100 + a) - r(t * 100 + b)); return pool.slice(0, 6); });
    const first = r(7) % 2;
    // 서브권이 넘어가는 랠리가 너무 적으면 재미없으니 절반쯤은 받는 팀이 이기게
    const wins = []; let st = { serve: first, rot: [0, 0], score: [0, 0] };
    for (let i = 0; i < RALLIES; i++) { const w = r(50 + i) % 100 < 55 ? 1 - st.serve : st.serve; wins.push(w); st = next(st, w); }
    return { lineup, wins, first };
  }
  let S = { day: null, n: 0, right: 0, of: 0, perfect: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 16);
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 400; };
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.sport_drink) K.bag.ITEMS.sport_drink = { ic: "🥤", n: ["이온 음료", "Sports drink"], price: 0, hp: 12, d: ["배구 협회 어르신이 기록원에게 챙겨 준 음료.", "A drink the volleyball club elders saved for the scorer."] }; };
    setTimeout(reg, 0);
    const key = () => ANY ? "any" + d() : d();
    function start(friend) {
      if (S.cur || S.day === key() || !near() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const m = make("vs" + key());
      S.cur = { ...m, i: 0, st: { serve: m.first, rot: [0, 0], score: [0, 0] }, right: 0, hints: friend ? 2 : 0, friend, log: [] };
      S.day = key(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pick(num) {
      const c = S.cur; if (!c || c.i >= RALLIES) return null;
      const st = next(c.st, c.wins[c.i]), want = server(st, c.lineup), ok = num === want;
      if (ok) c.right++;
      c.log.push({ win: c.wins[c.i], want, got: num, ok });
      c.st = st; c.i++; K.clock?.advance?.(4);
      if (c.i >= RALLIES) return { ok, want, done: end() };
      save(); return { ok, want };
    }
    function hint() {
      const c = S.cur; if (!c || !c.hints || c.i >= RALLIES) return null;
      c.hints--; save(); return server(next(c.st, c.wins[c.i]), c.lineup);
    }
    function end() {
      const c = S.cur; S.cur = null; S.n++; S.right += c.right; S.of += RALLIES; if (c.right === RALLIES) S.perfect++;
      S.last = { day: d(), right: c.right, friend: c.friend, score: c.st.score }; save();
      K.volunteer?.addHours?.(2, L("동네 배구 대회 기록", "Scoring a neighborhood volleyball match"));
      if (c.friend) K.bonds?.add?.(c.friend, 1, "volleyscore");
      if (c.right >= 7) { reg(); K.bag?.add?.("sport_drink", 1); }
      K.rpg?.addXP?.(30 + c.right * 6, L("배구 기록원", "Volleyball scorer"));
      K.life?.add?.("fun", 3);
      K.emit("volleyScore", { right: c.right, of: RALLIES, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "volleyscore"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔢 동네 배구 대회 기록원", "🔢 Neighborhood volleyball scorer")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const tn = t => L(TEAM[t][0], TEAM[t][1]);
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const c = S.cur;
      if (c) {
        const st = c.st;
        parts.push(el("p", "sub", L(`랠리 ${c.i + 1}/${RALLIES}  점수 ${tn(0)} ${st.score[0]} : ${st.score[1]} ${tn(1)}  맞힘 ${c.right}`, `Rally ${c.i + 1}/${RALLIES}  Score ${tn(0)} ${st.score[0]} : ${st.score[1]} ${tn(1)}  Correct ${c.right}`)));
        for (const t of [0, 1]) {
          const row = el("p", null, `${tn(t)}: ` + c.lineup[t].map((n, k) => (k === st.rot[t] ? `[${n}]` : `${n}`)).join(" → "));
          parts.push(row);
        }
        parts.push(el("p", "sub", L(`[ ]는 지금 서브 차례 자리. 지금 서브: ${tn(st.serve)} ${server(st, c.lineup)}번`, `[ ] marks each team's serving spot. Serving now: ${tn(st.serve)} #${server(st, c.lineup)}`)));
        const w = c.wins[c.i];
        parts.push(el("p", "letter", w === st.serve ? L(`${tn(w)} 서브가 그대로 점수로! 다음 서브는?`, `${tn(w)} wins the rally on its own serve! Who serves next?`) : L(`${tn(w)}이 받아서 공격 성공! 다음 서브는?`, `${tn(w)} wins the rally on the receive! Who serves next?`)));
        if (c.friend && c.i === 0) parts.push(el("p", "say", L(`${nm(c.friend)}: "받은 팀이 이기면 한 칸 돌아. 헷갈리면 나 쳐다봐."`, `${nm(c.friend)}: "If the receiving team wins, they rotate one spot. Look at me if you get stuck."`)));
        for (const t of [0, 1]) {
          const r = el("div", "row");
          c.lineup[t].forEach(n => { const b = btn(`${tn(t)} ${n}`, () => { const z = pick(n); if (!z) return; note = z.done ? L(`세트 끝! ${RALLIES}개 중 ${z.done.right}개를 맞게 적었다.`, `Set over! You got ${z.done.right} of ${RALLIES} right.`) : z.ok ? L("맞아요. 주심이 고개를 끄덕인다.", "Right. The referee nods.") : L(`주심: "아니, ${z.want}번이야." 기록지를 고친다.`, `Referee: "No, it's #${z.want}." You fix the sheet.`); open(); }); b.dataset.num = n; r.append(b); });
          parts.push(r);
        }
        if (c.hints) { const hb = btn(L(`🤫 친구 귀띔 (${c.hints})`, `🤫 Ask your friend (${c.hints})`), () => { const n = hint(); if (n != null) note = L(`${nm(c.friend)}의 손가락 신호: ${n}번.`, `${nm(c.friend)} quietly holds up ${n} fingers.`); open(); }); hb.dataset.hint = "1"; parts.push(hb); }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`기록한 세트 ${S.n}번, 맞힌 서브 ${S.right}/${S.of}, 하나도 안 틀린 세트 ${S.perfect}번`, `${S.n} sets scored, ${S.right}/${S.of} serves right, ${S.perfect} perfect sets`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 10~16시, 중구 시민 체육관에서 동네 배구 대회 기록을 도와요.", "Saturdays 10:00-16:00, help keep score at the neighborhood volleyball games in the Jung-gu civic gym."))); return frame(parts); }
      if (S.day === key()) { parts.push(el("p", null, L("오늘 기록지는 냈어요. 체육관 바닥 끽끽 소리가 귀에 남는다.", "You've handed in today's sheet. The squeak of the gym floor is still in your ears."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("경기는 10~16시.", "Games run 10:00-16:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("중구 남쪽 동네로 가요. 시민 체육관에서 기록원을 찾고 있어요.", "Head to south Jung-gu. The civic gym needs a scorer."))); return frame(parts); }
      parts.push(el("p", null, L("협회 총무님: \"기록원이 감기래. 서브 순서만 잘 따라가면 돼. 받은 팀이 이기면 한 칸 도는 거, 그거 하나야.\"", "The club secretary: \"Our scorer has a cold. Just follow the serve order. When the receiving team wins, they rotate one spot. That's the whole trick.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🔢 기록지 받기", "🔢 Take the score sheet"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔢", color: "#e9c46a", t: L("배구 대회 기록 중", "Scoring volleyball"), m: L(`랠리 ${S.cur.i + 1}/${RALLIES}`, `Rally ${S.cur.i + 1}/${RALLIES}`), go: open, urgent: true };
      if (ANY || !isDay() || S.day === key() || h() >= 16) return null;
      return { ic: "🔢", color: "#e9c46a", t: L("동네 배구 대회 기록원", "Neighborhood volleyball scorer"), m: L("토 10~16시, 중구 시민 체육관", "Sat 10:00-16:00, Jung-gu civic gym"), go: open, later: h() < 9 };
    });
    K.volleyScore = { open, start, pick, hint, cur, next, server, make, get state() { return S; } };
  });
})();
