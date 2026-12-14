/* campus-jegi.js: 🎐 공원 제기차기 모임. 일요일 9~12시, 둔산 공원(dunsan-tanbang 400m)에서 어르신 제기 모임에 끼어 한 판. 주마다 한 번.
   - 제기가 떨어지는 막대(0~100)가 차오르고, 발이 닿는 칸에서 "차기"를 누른다. 100을 넘기면 제기가 떨어져 끝.
   - 차는 법 셋 가운데 고른다. 맨제기(넓은 칸, 1점), 발들고(중간, 2점), 헐랭이(좁은 칸, 3점). 한가운데를 맞히면 1점 더.
     칸 밖에서 차면 제기가 옆으로 튀어 끝. 찰수록 막대가 조금씩 빨라진다. 스무 번 차면 끝.
   - 친구와 오면 친구 기록(그날 정해짐)과 겨룬다. 이기면 우정 +3, 지면 +2(why jegi). 어르신 기록 30점을 넘기면 어르신이 수술 제기를 준다(가방 jegi_tassel).
   - judge(pos, move) -> 0 실패, 1 맞음, 2 한가운데. rival(seed) -> 친구 점수. 순수 함수.
   이벤트 jegi {score, kicks, friend, win, first}
   API: KRPG.jegi = {open(), start(friend), kick(move), tick(), cur(), judge, rival, MOVES, state}  저장 "kaist.jegi.v1"  끄기 ?jegi=0, 시험 ?jegiany=1 ?jegispeed=ms(0이면 저절로 안 감) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]jegi=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.jegi.v1", ANY = /[?&]jegiany=1\b/.test(location.search), PLACE = "dunsan-tanbang", MAXK = 20, ELDER = 30;
  const SPEED = +((location.search.match(/[?&]jegispeed=(\d+)/) || [])[1] ?? 40);
  // [이름, 칸 가운데, 칸 반너비, 점수]
  const MOVES = [[["맨제기", "Basic kick"], 70, 14, 1], [["발들고", "Raised-foot kick"], 72, 9, 2], [["헐랭이", "Free-leg kick"], 74, 5, 3]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  function judge(pos, move) {
    const m = MOVES[move]; if (!m) return 0;
    const off = Math.abs(pos - m[1]);
    return off <= 1.5 ? 2 : off <= m[2] ? 1 : 0;
  }
  const rival = seed => 10 + mix("jegi:" + seed) % 14;
  let S = { week: null, n: 0, best: 0, wins: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, cur: null }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...S, cur: null })); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 400; };
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.jegi_tassel) K.bag.ITEMS.jegi_tassel = { ic: "🎐", n: ["수술 제기", "Tasseled jegi"], price: 0, buff: { fun: 6 }, d: ["공원 어르신이 직접 엮어 준 제기. 차 보면 소리가 다르다.", "A jegi a park elder tied by hand. It sounds different when you kick it."] }; };
    setTimeout(reg, 0);
    const wk = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    let timer = null;
    function start(friend) {
      if (S.cur || S.week === wk() || !near() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { pos: 0, speed: 3, score: 0, kicks: 0, friend, rival: friend ? rival(friend + ":" + wk()) : null, last: null };
      S.week = wk(); save();
      if (SPEED > 0) { clearInterval(timer); timer = setInterval(() => { if (!S.cur) { clearInterval(timer); timer = null; return; } tick(); }, SPEED); }
      return S.cur;
    }
    const cur = () => S.cur;
    function tick() {
      const c = S.cur; if (!c) return null;
      c.pos += c.speed;
      if (c.pos > 100) { c.last = "drop"; end(); draw(); return { drop: true }; }
      draw(); return { pos: c.pos };
    }
    function kick(move) {
      const c = S.cur; if (!c) return null;
      const j = judge(c.pos, move);
      if (!j) { c.last = "miss"; const z = end(); draw(); return { miss: true, done: z }; }
      c.score += MOVES[move][3] + (j === 2 ? 1 : 0); c.kicks++; c.last = j === 2 ? "sweet" : "ok";
      c.pos = 0; c.speed = Math.min(6, 3 + c.kicks * 0.15);
      if (c.kicks >= MAXK) { const z = end(); draw(); return { ok: j, done: z }; }
      draw(); return { ok: j };
    }
    function end() {
      const c = S.cur; if (!c) return null; S.cur = null; clearInterval(timer); timer = null;
      S.n++; const best = c.score > S.best; if (best) S.best = c.score;
      const win = c.friend ? c.score > c.rival : null; if (win) S.wins++;
      S.last = { day: d(), score: c.score, kicks: c.kicks, friend: c.friend, rival: c.rival, win, how: c.last }; save();
      if (c.friend) K.bonds?.add?.(c.friend, win ? 3 : 2, "jegi");
      if (c.score >= ELDER) { reg(); if (!(K.bag?.state?.inv?.jegi_tassel > 0)) K.bag?.add?.("jegi_tassel", 1); }
      K.rpg?.addXP?.(20 + c.score * 2, L("제기차기", "Jegi kicking"));
      K.life?.add?.("fun", 4);
      K.emit("jegi", { score: c.score, kicks: c.kicks, friend: c.friend, win, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, mate = null, bar = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "jegi"; document.body.append(dialog); dialog.addEventListener("close", () => { if (S.cur) end(); }); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🎐 공원 제기차기", "🎐 Jegi in the park")), ...parts); if (!dialog.open) dialog.showModal();
    }
    // 판이 도는 동안엔 막대만 고친다(단추를 다시 만들면 누르는 순간 사라짐)
    function draw() {
      const c = S.cur;
      if (!dialog || !dialog.open) return;
      if (!c || !bar) { bar = null; return open(); }
      bar.fill.style.width = Math.min(100, c.pos) + "%";
      bar.info.textContent = L(`찬 횟수 ${c.kicks}/${MAXK}  점수 ${c.score}`, `Kicks ${c.kicks}/${MAXK}  Score ${c.score}`) + (c.rival != null ? L(`  친구 기록 ${c.rival}`, `  Friend's score ${c.rival}`) : "");
      bar.say.textContent = c.last === "sweet" ? L("탁! 한가운데. 어르신이 \"옳지!\"", "Tock! Dead center. An elder calls out \"That's it!\"") : c.last === "ok" ? L("톡. 제기가 다시 떠오른다.", "Tick. The jegi floats up again.") : L("제기가 떨어진다. 발이 닿는 칸에서 차요.", "The jegi drops. Kick when it reaches your foot.");
    }
    function open() {
      const parts = [], c = S.cur;
      if (c) {
        const info = el("p", "sub"), say = el("p", "say");
        const track = el("div"); track.style.cssText = "position:relative;height:22px;background:#26324a;border-radius:6px;margin:8px 0;overflow:hidden";
        for (const m of MOVES) { const z = el("div"); z.style.cssText = `position:absolute;top:0;bottom:0;left:${m[1] - m[2]}%;width:${m[2] * 2}%;background:rgba(233,196,106,${0.12 + m[3] * 0.08})`; track.append(z); }
        const fill = el("div"); fill.style.cssText = "position:absolute;left:0;top:8px;height:6px;background:#8ecae6;width:0"; track.append(fill);
        parts.push(info, track, say);
        const r = el("div", "row");
        MOVES.forEach((m, i) => { const b = btn(`${L(m[0][0], m[0][1])} (${m[3]})`, () => kick(i)); b.dataset.move = i; r.append(b); });
        parts.push(r);
        if (c.friend && !c.kicks) parts.push(el("p", "letter", L(`${nm(c.friend)}: "나 오늘 ${c.rival}점 찼다. 넘어 봐."`, `${nm(c.friend)}: "I got ${c.rival} today. Beat that."`)));
        frame(parts); bar = { fill, info, say }; draw(); return;
      }
      bar = null;
      const ls = S.last;
      if (ls && ls.day === d()) parts.push(el("p", "say", ls.win === true ? L(`${ls.score}점! 친구 기록 ${ls.rival}점을 넘었다.`, `${ls.score} points! You beat your friend's ${ls.rival}.`) : ls.win === false ? L(`${ls.score}점. 친구 ${ls.rival}점에 못 미쳤지만 다리는 즐겁다.`, `${ls.score} points. Short of your friend's ${ls.rival}, but your legs had fun.`) : L(`${ls.score}점으로 끝. 어르신이 \"다음 주에 또 와\" 한다.`, `Done with ${ls.score} points. An elder says, "Come again next week."`)));
      parts.push(el("p", "sub", L(`찬 날 ${S.n}번, 최고 ${S.best}점, 친구에게 이긴 날 ${S.wins}번`, `${S.n} sessions, best ${S.best}, ${S.wins} wins over friends`)));
      if (!isDay()) { parts.push(el("p", null, L("일요일 9~12시, 둔산 공원에서 어르신들이 제기를 차요. 끼워 달라고 하면 반겨 줘요.", "Sundays 9:00-12:00, elders kick jegi in the Dunsan park. Ask to join and they'll welcome you."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 찼어요. 종아리가 뻐근하다.", "You already played this week. Your calves are sore."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("제기 모임은 9~12시.", "The jegi circle meets 9:00-12:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("둔산 공원으로 가요. 아침마다 제기 소리가 난대요.", "Head to the Dunsan park. You can hear jegi every morning."))); return frame(parts); }
      parts.push(el("p", null, L(`어르신: "학생도 한번 차 봐. 맨제기부터, 자신 있으면 헐랭이. 내 기록은 ${ELDER}점이야."`, `An elder: "Give it a go. Start with basic kicks, and try the free-leg kick if you're brave. My record is ${ELDER}."`)));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🎐 제기 받기", "🎐 Take the jegi"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🎐", color: "#e9c46a", t: L("공원 제기차기", "Jegi in the park"), m: L("일 9~12시, 둔산 공원", "Sun 9:00-12:00, Dunsan park"), go: open, later: h() < 8 };
    });
    K.jegi = { open, start, kick, tick, cur, judge, rival, MOVES, get state() { return S; } };
  });
})();
