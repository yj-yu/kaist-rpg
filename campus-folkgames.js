/* campus-folkgames.js: 🪃 노은 전통 놀이 마당. 노은 동네(noeun) 정류장 300m 안, 일요일 13~17시, 주마다 한 번.
   - 동네 공원 놀이 마당에서 투호, 딱지치기, 비석치기 세 판을 한다. 모두 움직이는 눈금을 보고 알맞을 때 누르는 놀이.
   - 투호: 화살 다섯, 통까지 거리가 바뀌어 맞춰야 할 칸이 매번 다르다(맞으면 2점). 딱지치기: 세 번, 세게 내리칠 좁은 칸(넘기면 3점).
     비석치기: 돌 셋, 방향 한 번 누르고 힘 한 번 누른다(둘 다 맞아야 3점). 만점 28.
   - 상대는 같이 온 친구(우정 1단계) 또는 동네 꼬마 대장. 상대 점수는 씨앗으로 정해진다(12~22). 이기면 친구 우정 +3, 지면 +2(why folkgames).
   - 눈금 p(t) = (1 - cos(2πt/주기))/2. hit(p, c, w) 순수, plan(seed) 순수(과녁 칸과 상대 점수).
   이벤트 folkGames {pts, rival, win, friend, first}
   API: KRPG.folkGames = {open(), start(friend), press(p), tick(ms), cur(), hit, plan, state}  저장 "kaist.folkgames.v1"  끄기 ?folkgames=0, 시험 ?folkgamesany=1 ?folkspeed=ms(0이면 눈금이 저절로 안 감) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]folkgames=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.folkgames.v1", ANY = /[?&]folkgamesany=1\b/.test(location.search), PLACE = "noeun";
  const SPEED = +((location.search.match(/[?&]folkspeed=(\d+)/) || [])[1] ?? 30);
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 판: [이름, 시도 수, 점수, 칸 너비, 주기 ms, 단계 수]
  const GAMES = [
    ["tuho", ["투호", "Tuho (arrow toss)"], 5, 2, 0.14, 1500, 1],
    ["ddakji", ["딱지치기", "Ddakji (paper tile flip)"], 3, 3, 0.10, 1100, 1],
    ["biseok", ["비석치기", "Biseok (stone knockdown)"], 3, 3, 0.16, 1300, 2]
  ];
  const hit = (p, c, w) => Math.abs(p - c) <= w / 2;
  function plan(seed) {
    let v = mix("fg" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const tgt = GAMES.map(g => Array.from({ length: g[2] }, () => Array.from({ length: g[6] }, () => g[0] === "ddakji" ? 0.82 : 0.2 + R(61) / 100)));
    return { tgt, rival: 12 + R(11) };
  }
  let S = { week: null, n: 0, wins: 0, best: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("노은", "Noeun");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    let timer = null, t = 0;
    const P = () => { const c = S.cur; if (!c) return 0; const g = GAMES[c.g]; return (1 - Math.cos(2 * Math.PI * t / g[5])) / 2; };
    function run() { if (SPEED > 0 && !timer) timer = setInterval(() => { if (!S.cur) { clearInterval(timer); timer = null; return; } tick(SPEED); }, SPEED); }
    function tick(ms) { t += ms || 30; draw(); }
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const pl = plan(wk());
      S.cur = { seed: wk(), g: 0, i: 0, ph: 0, ok: true, pts: 0, rival: pl.rival, tgt: pl.tgt, friend, log: [] };
      S.week = wk(); t = 0; save(); run(); return S.cur;
    }
    const cur = () => S.cur;
    function press(p) {
      const c = S.cur; if (!c) return null;
      const g = GAMES[c.g], pos = (ANY && typeof p === "number") ? p : P(), want = c.tgt[c.g][c.i][c.ph], good = hit(pos, want, g[4]);
      c.ok = c.ok && good; c.ph++;
      let res = { good, pos, want };
      if (c.ph >= g[6]) {
        const got = c.ok ? g[3] : 0; c.pts += got; c.log.push(got); res.got = got;
        c.ph = 0; c.ok = true; c.i++;
        if (c.i >= g[2]) { c.g++; c.i = 0; if (c.g >= GAMES.length) { res.end = finish(); return res; } }
      }
      t = 0; save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++;
      const win = c.pts > c.rival; if (win) S.wins++; S.best = Math.max(S.best, c.pts);
      S.last = { day: d(), pts: c.pts, rival: c.rival, win, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, win ? 3 : 2, "folkgames");
      K.rpg?.addXP?.(25 + c.pts, L("전통 놀이 마당", "Folk games"));
      K.life?.add?.("fun", 3);
      K.emit("folkGames", { pts: c.pts, rival: c.rival, win, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null, barEl = null, mark = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "folkgames"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪃 노은 전통 놀이 마당", "🪃 Noeun folk games")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function draw() { if (mark && S.cur) mark.style.left = (P() * 100) + "%"; }
    const rivalName = c => c.friend ? nm(c.friend) : L("동네 꼬마 대장", "the neighborhood kid champ");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const g = GAMES[c.g], want = c.tgt[c.g][c.i][c.ph], w = g[4];
        const how = g[0] === "tuho" ? L(`화살 ${c.i + 1}/${g[2]}. 통까지 거리에 맞는 칸(초록)에서 던져요.`, `Arrow ${c.i + 1}/${g[2]}. Throw when the marker is in the green zone for this distance.`) : g[0] === "ddakji" ? L(`딱지 ${c.i + 1}/${g[2]}. 끝까지 힘을 모아 초록 칸에서 내리쳐요.`, `Tile ${c.i + 1}/${g[2]}. Build up and slam in the green zone.`) : L(`돌 ${c.i + 1}/${g[2]}, ${c.ph ? "힘" : "방향"}. 초록 칸에서 눌러요.`, `Stone ${c.i + 1}/${g[2]}, ${c.ph ? "power" : "aim"}. Press in the green zone.`);
        parts.push(el("p", "sub", `${L(g[1][0], g[1][1])}: ${how} ${L(`내 점수 ${c.pts}, ${rivalName(c)} ${c.rival}`, `Me ${c.pts}, ${rivalName(c)} ${c.rival}`)}`));
        barEl = el("div"); barEl.style.cssText = "position:relative;height:28px;max-width:320px;background:#1e293b;border-radius:6px;margin:10px 0;overflow:hidden";
        const zone = el("div"); zone.style.cssText = `position:absolute;left:${(want - w / 2) * 100}%;width:${w * 100}%;top:0;bottom:0;background:#22c55e88`;
        mark = el("div"); mark.style.cssText = "position:absolute;top:0;bottom:0;width:4px;margin-left:-2px;background:#fde047"; mark.dataset.mark = "1";
        barEl.append(zone, mark); parts.push(barEl); draw();
        const b = btn(g[0] === "tuho" ? L("🏹 던지기", "🏹 Throw") : g[0] === "ddakji" ? L("✋ 내리치기", "✋ Slam") : L("🪨 누르기", "🪨 Press"), () => {
          const z = press(); if (!z) return;
          if (z.got != null) note = z.got ? (g[0] === "tuho" ? L("땡! 통에 쏙.", "Clink! Right in the pot.") : g[0] === "ddakji" ? L("철썩! 딱지가 뒤집혔다.", "Smack! The tile flipped.") : L("딱! 비석이 넘어갔다.", "Clack! The stone toppled.")) : L("아깝다!", "So close!");
          if (z.end) note += " " + (z.end.win ? L(`${z.end.pts} 대 ${z.end.rival}, 이겼다! 구경하던 할아버지들이 박수를 치신다.`, `${z.end.pts} to ${z.end.rival}, you win! The watching grandpas clap.`) : L(`${z.end.pts} 대 ${z.end.rival}. ${rivalName(c)}의 승. 다음 주에 다시!`, `${z.end.pts} to ${z.end.rival}. ${rivalName(c)} wins. Rematch next week!`));
          open();
        });
        b.dataset.go = "press"; parts.push(b);
        return frame(parts);
      }
      mark = null;
      parts.push(el("p", "sub", L(`놀이 마당 ${S.n}번, 이긴 날 ${S.wins}, 최고 ${S.best}점`, `${S.n} visits, ${S.wins} wins, best ${S.best} pts`)));
      if (!isDay()) { parts.push(el("p", null, L(`일요일 13~17시, ${pname()} 동네 공원에 전통 놀이 마당이 열려요.`, `Sundays 13:00-17:00, there are folk games at a ${pname()} park.`))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 놀았어요. 손바닥이 아직 얼얼하다.", "You played this week. Your palm still stings."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("놀이 마당은 13~17시예요.", "The games run 13:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 정류장 근처 공원으로 가요. 버스나 지하철로 갈 수 있어요.`, `Head to the park near the ${pname()} stop. A bus or the subway will get you there.`))); return frame(parts); }
      parts.push(el("p", null, L("동네 꼬마 대장: \"대학생 쌤들, 투호 딱지 비석 세 판 내기 할래요? 저 이 동네 일등이에요.\"", "The neighborhood kid champ: \"Hey, college people! Tuho, ddakji, biseok, three games. I'm number one around here.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🎎 놀이 시작", "🎎 Let's play"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪃", color: "#fbbf24", t: L("전통 놀이 마당", "Folk games"), m: L(GAMES[S.cur.g][1][0], GAMES[S.cur.g][1][1]), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🪃", color: "#fbbf24", t: L("노은 전통 놀이 마당", "Noeun folk games"), m: L(`일 13~17시, ${pname()}`, `Sun 13:00-17:00, ${pname()}`), go: open, later: h() < 11 };
    });
    K.folkGames = { open, start, press, tick, cur, hit, plan, GAMES, get state() { return S; } };
  });
})();
