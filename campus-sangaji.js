/* campus-sangaji.js: 🀄 전민동 경로당 산가지 놀이. 목요일 14~17시, 관평 전민 동네에서 주마다 한 번.
   - 경로당 할아버지와 산가지 가져가기를 세 판 둔다. 산가지 무더기 셋(판마다 다름). 차례마다 한 무더기에서 한 개 이상 원하는 만큼 가져가고,
     마지막 산가지를 가져가는 사람이 이긴다. 내가 먼저 둔다. 할아버지는 수를 다 읽는다(이길 수 있는 자리면 놓치지 않는다).
   - 이긴 판마다 별 하나(최대 셋, 별 둘 이상이면 "산가지 고수"). 한 판 지면 다음 판으로.
   - make는 늘 먼저 두는 쪽이 이길 수 있는 판만, 그리고 "가장 큰 무더기를 통째로"가 지는 수인 판만 낸다.
   - 친구(우정 1단계)와 오면 한 번, 지금 둘 이기는 수를 귓속말해 준다(why sangaji, 우정 +2, 별 셋이면 +3). 경로당 간식값 대신 떡 한 봉(가방).
   이벤트 sangaji {stars, friend, first}
   API: KRPG.sangaji = {open(), start(friend), take(pile, n), hint(), cur(), nimSum, winMove, make, state}  저장 "kaist.sangaji.v1"  끄기 ?sangaji=0, 시험 ?sangajiany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sangaji=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.sangaji.v1", ANY = /[?&]sangajiany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin", GAMES = 3;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const nimSum = p => p.reduce((a, b) => a ^ b, 0);
  // 이기는 수: 남은 합이 0이 되게. 없으면 null
  function winMove(p) {
    const x = nimSum(p); if (!x) return null;
    for (let i = 0; i < p.length; i++) { const t = p[i] ^ x; if (t < p[i]) return [i, p[i] - t]; }
    return null;
  }
  // 할아버지 수: 이기는 수가 있으면 그것, 없으면 가장 큰 무더기에서 하나
  function oldMove(p) { const w = winMove(p); if (w) return w; let i = 0; p.forEach((v, k) => { if (v > p[i]) i = k; }); return [i, 1]; }
  function make(seed) {
    let v = mix("sg" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (let g = 0; g < GAMES; g++) {
      for (let t = 0; t < 200; t++) {
        const p = [3 + R(5), 3 + R(6), 4 + R(6)].sort((a, b) => a - b);
        if (!nimSum(p) || out.some(q => q.join() === p.join())) continue;
        // 가장 큰 무더기 통째로 가져가면 지는 자리
        const q = p.slice(); q[2] = 0; if (!nimSum(q)) continue;
        // 이기는 수가 큰 무더기를 다 비우는 것뿐이면 쉬우니 뺀다
        const w = winMove(p); if (w[1] === p[w[0]]) continue;
        out.push(p); break;
      }
    }
    return out.length === GAMES ? out : null;
  }
  let S = { week: null, n: 0, stars: 0, wins: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const gs = make(wk()); if (!gs) return null;
      S.cur = { gs, g: 0, p: gs[0].slice(), won: 0, friend, hinted: false, log: [] };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function hint() { const c = S.cur; if (!c || !c.friend || c.hinted) return null; c.hinted = true; save(); return winMove(c.p); }
    function endGame(c, won) {
      if (won) c.won++;
      c.g++; c.log = [];
      if (c.g < GAMES) { c.p = c.gs[c.g].slice(); save(); return { next: true, won }; }
      const st = c.won;
      S.cur = null; S.n++; S.stars += st; S.wins += c.won; S.last = { day: d(), stars: st, friend: c.friend }; save();
      const I = K.bag?.ITEMS; if (I && !I.sangajicake) I.sangajicake = { ic: "🍡", n: ["경로당 절편", "Seniors' center rice cake"], price: 0, hp: 25, d: ["체력 25 회복 (산가지 놀이 뒤 할아버지가 준 떡)", "Heals 25 HP (from grandpa after sangaji)"] };
      K.bag?.add?.("sangajicake", 1);
      if (c.friend) K.bonds?.add?.(c.friend, st === 3 ? 3 : 2, "sangaji");
      K.rpg?.addXP?.(20 + st * 10, L("산가지 놀이", "Sangaji sticks"));
      K.emit("sangaji", { stars: st, friend: c.friend, first: S.n === 1 });
      return { end: true, won, stars: st };
    }
    function take(i, n) {
      const c = S.cur; if (!c || !(i >= 0 && i < 3) || !(n >= 1 && n <= c.p[i])) return null;
      c.p[i] -= n; c.log.push([0, i, n]);
      if (!c.p.some(Boolean)) return endGame(c, true);
      const [j, m] = oldMove(c.p); c.p[j] -= m; c.log.push([1, j, m]);
      if (!c.p.some(Boolean)) return endGame(c, false);
      save(); return { old: [j, m] };
    }

    let dialog = null, note = null, mate = null, sel = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sangaji"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🀄 경로당 산가지 놀이", "🀄 Sangaji at the seniors' center")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const PN = ["가", "나", "다"];
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`판 ${c.g + 1}/${GAMES}, 이긴 판 ${c.won}. 한 무더기에서 원하는 만큼 가져가요. 마지막 산가지를 가져가면 이겨요.`, `Game ${c.g + 1}/${GAMES}, won ${c.won}. Take any number from one pile. Whoever takes the last stick wins.`)));
        if (c.log.length) { const [, j, m] = c.log[c.log.length - 1]; parts.push(el("div", "sub", L(`할아버지: ${PN[j]} 무더기에서 ${m}개.`, `Grandpa took ${m} from pile ${PN[j]}.`))); }
        c.p.forEach((v, i) => {
          const r = el("div", "row"); r.style.alignItems = "center"; r.style.flexWrap = "wrap";
          const s = el("span", null, `${PN[i]} ${"|".repeat(v) || "-"} (${v})`); s.style.cssText = "font-family:monospace;min-width:9em;letter-spacing:2px"; r.append(s);
          for (let n = 1; n <= v; n++) { const b = btn(String(n), () => { act(i, n); }); b.dataset.take = i + ":" + n; b.style.minWidth = "0"; b.style.padding = "3px 7px"; r.append(b); }
          parts.push(r);
        });
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 귓속말`, `🙋 Whisper to ${nm(c.friend)}`), () => { const w = hint(); note = w ? L(`${nm(c.friend)}: "${PN[w[0]]}에서 ${w[1]}개 가져가."`, `${nm(c.friend)}: "Take ${w[1]} from ${PN[w[0]]}."`) : L(`${nm(c.friend)}: "음, 지금은 뭘 해도 어렵겠는데. 하나만 가져가서 버텨 봐."`, `${nm(c.friend)}: "Hmm, tough spot. Take one and hang on."`); open(); }); hb.dataset.go = "hint"; parts.push(hb); }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 이긴 판 ${S.wins}`, `${S.n} weeks, ${S.wins} games won`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 14~17시, 전민동 경로당 할아버지들이 산가지 놀이 상대를 기다려요.", "Thursdays 14:00-17:00, the grandpas at the Jeonmin seniors' center wait for a sangaji opponent."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 놀이는 끝났어요. 할아버지가 다음 주에 또 오래요.", "This week's games are done. Grandpa says come back next week."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("경로당은 14~17시에 놀이판을 펴요.", "The center plays 14:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("관평 전민 동네로 가야 해요. 버스를 타 보세요.", "Head to Gwanpyeong-Jeonmin. Try the bus."))); return frame(parts); }
      parts.push(el("p", null, L("할아버지: \"연구소에서 평생 셈만 했지. 큰 무더기부터 확 집어 가면 진다네. 무더기들 사이 짝을 맞춰 보게.\"", "Grandpa: \"I counted things at the institute my whole life. Grab the big pile first and you lose. Look for how the piles pair up.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🀄 한 판 두기", "🀄 Play"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    function act(i, n) {
      const z = take(i, n); if (!z) return;
      if (z.next) note = z.won ? L("이겼어요! 할아버지가 무릎을 치며 다음 판을 놓는다.", "You won! Grandpa slaps his knee and sets up the next game.") : L("할아버지가 마지막 산가지를 집었어요. 다음 판!", "Grandpa took the last stick. Next game!");
      else if (z.end) note = (z.won ? L("마지막 판도 이겼어요! ", "Won the last one too! ") : L("마지막 판은 할아버지 차지. ", "Grandpa took the last game. ")) + L(`이긴 판 ${z.stars}. 할아버지가 떡 한 봉을 쥐여 준다.`, `Games won: ${z.stars}. Grandpa hands you a bag of rice cakes.`);
      open();
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🀄", color: "#fde68a", t: L("산가지 두는 중", "Playing sangaji"), m: L(`판 ${S.cur.g + 1}/${GAMES}`, `Game ${S.cur.g + 1}/${GAMES}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🀄", color: "#fde68a", t: L("경로당 산가지 놀이", "Sangaji at the seniors' center"), m: L("목 14~17시, 관평 전민", "Thu 14:00-17:00, Gwanpyeong-Jeonmin"), go: open, later: h() < 12 };
    });
    K.sangaji = { open, start, take, hint, cur, nimSum, winMove, make, get state() { return S; } };
  });
})();
