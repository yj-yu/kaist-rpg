/* campus-choir.js: 🎵 갈마 동네 합창단. 월평 갈마(wolpyeong-galma) 300m, 목요일 19~21시, 주마다 한 번.
   - 지휘자 선생님(지어낸 인물)이 알토 자리를 맡긴다. 곡마다 화음 여섯, 화음마다 나머지 세 성부(소프라노, 테너, 베이스)가 들린다.
   - 규칙: 빈 음을 채우고, 세 음이 다 차 있으면 으뜸음을 겹친다. 그리고 앞 음에서 가까운 쪽으로 움직인다.
   - 고르기 셋: 맞는 음 가까이(2점), 맞는 음 한 옥타브 건너(1점, 목이 갈라진다), 화음 밖 음(0점).
   - 친구와 오면 친구가 옆에서 허밍으로 틀린 음 하나를 지워 준다(우정 +1, 10점 넘으면 +1 더, why choir).
   - 연습 네 번째부터는 동네 정기 공연 무대(concert). 공연 날 10점 넘으면 박수.
   - parts(seed, i, prev) -> {chord, others, want, cands}와 score(want, prev, pick) 순수 함수. 음은 MIDI 번호.
   이벤트 choir {song, pts, of, concert, friend, first}
   API: KRPG.choir = {open(), start(friend), sing(k), cur(), parts, score, SONGS, state}  저장 "kaist.choir.v1"  끄기 ?choir=0, 시험 ?choirany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]choir=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.choir.v1", ANY = /[?&]choirany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 화음: [이름, 으뜸음 pitch class, 세 음 pitch class]
  const CH = { I: ["C", 0, [0, 4, 7]], IV: ["F", 5, [5, 9, 0]], V: ["G", 7, [7, 11, 2]], vi: ["Am", 9, [9, 0, 4]], ii: ["Dm", 2, [2, 5, 9]] };
  const SONGS = [
    [["갑천의 저녁", "Evening on the Gapcheon"], ["I", "IV", "V", "I", "vi", "I"]],
    [["첫눈 정류장", "First-snow bus stop"], ["I", "vi", "ii", "V", "IV", "I"]],
    [["우리 동네 노래", "Our neighborhood song"], ["I", "V", "vi", "IV", "V", "I"]],
    [["골목 끝 가로등", "Streetlight at the alley's end"], ["vi", "IV", "I", "V", "ii", "I"]]
  ];
  const KO = ["도", "도#", "레", "레#", "미", "파", "파#", "솔", "솔#", "라", "라#", "시"], EN = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const noteName = m => L(KO[m % 12] + Math.floor(m / 12 - 1), EN[m % 12] + Math.floor(m / 12 - 1));
  const LO = 55, HI = 74; // 알토 음역 솔3~레5
  const near = (pc, prev) => { let best = null; for (let m = LO; m <= HI; m++) if (m % 12 === pc && (best == null || Math.abs(m - prev) < Math.abs(best - prev))) best = m; return best; };
  // seed로 이 화음에서 알토가 맡을 음을 정하고, 나머지 셋을 만든다.
  function parts(seed, i, prev, song) {
    const c = CH[song[1][i]], tones = c[2];
    const mine = tones[mix(seed + "t" + (i * 7919 + i)) % 3];
    const rest = tones.filter(t => t !== mine);
    // 베이스는 으뜸음, 테너와 소프라노가 나머지 두 음(내 음이 으뜸음이면 세 음이 다 참)
    const bass = 36 + ((c[1] + 12 - 0) % 12) + (c[1] < 4 ? 12 : 0);
    const sop = t => t + (t >= 9 ? 60 : 72);
    const others = mine === c[1] ? [sop(tones[1]), tones[2] + 48 + (tones[2] < 5 ? 12 : 0), bass] : [sop(rest.find(t => t !== c[1])), c[1] + 48 + (c[1] < 5 ? 12 : 0), bass];
    const want = mine;
    const good = near(want, prev);
    const far = good >= prev ? good + 12 : good - 12;
    // 화음 밖 음: 가까운 음 가운데 화음에 없는 것
    let wrong = null; for (const dd of [1, -1, 2, -2, 3, -3]) { const m = good + dd; if (!tones.includes(m % 12)) { wrong = m; break; } }
    const cands = [good, far, wrong].sort((a, b) => mix(seed + "c" + (i * 31 + a)) - mix(seed + "c" + (i * 31 + b)));
    return { chord: c, others, want, good, far, wrong, cands };
  }
  const score = (want, prev, pick, good) => (pick % 12 !== want ? 0 : pick === good ? 2 : 1);
  let S = { key: null, n: 0, best: 0, concerts: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 19, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 19 && h() < 21);
    const key = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    const near300 = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300; };
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const songOf = c => SONGS[c.song];
    function step() {
      const c = S.cur; const p = parts("ch" + c.key, c.i, c.prev, songOf(c));
      if (c.friend && c.hum == null) c.hum = p.wrong;
      return p;
    }
    function start(friend) {
      if (S.cur || S.key === key() || !near300() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const k = key();
      S.cur = { key: k, song: (mix("song" + k) % SONGS.length), i: 0, prev: 64, pts: 0, picks: [], friend, hum: null, concert: S.n >= 3 };
      S.key = k; save(); return S.cur;
    }
    const cur = () => S.cur;
    function sing(k) {
      const c = S.cur; if (!c) return null;
      const p = step(), m = p.cands[k]; if (m == null || (c.friend && m === c.hum)) return null;
      const pt = score(p.want, c.prev, m, p.good); c.pts += pt; c.picks.push(pt); c.prev = m; c.i++; c.hum = null;
      K.clock?.advance?.(15);
      if (c.i >= songOf(c)[1].length) return { pt, done: end() };
      save(); return { pt };
    }
    function end() {
      const c = S.cur, of = songOf(c)[1].length * 2; S.cur = null; S.n++;
      if (c.pts > S.best) S.best = c.pts; if (c.concert) S.concerts++;
      S.last = { day: d(), song: c.song, pts: c.pts, of, concert: c.concert, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.pts >= 10 ? 2 : 1, "choir");
      K.rpg?.addXP?.(30 + c.pts * 4 + (c.concert ? 30 : 0), L("동네 합창단", "Neighborhood choir"));
      K.life?.add?.("fun", 8);
      K.emit("choir", { song: c.song, pts: c.pts, of, concert: c.concert, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts_) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "choir"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts_.push(r);
      dialog.replaceChildren(el("h2", null, L("🎵 갈마 동네 합창단", "🎵 Galma neighborhood choir")), ...parts_); if (!dialog.open) dialog.showModal();
    }
    const tonesTxt = c => c[2].map(t => L(KO[t], EN[t])).join(", ");
    function open() {
      const out = [];
      if (note) { out.push(el("p", "say", note)); note = null; }
      const c = S.cur;
      if (c) {
        const sg = songOf(c), p = step();
        out.push(el("p", "sub", L(`${c.concert ? "정기 공연 무대, " : ""}'${P(sg[0])}' ${c.i + 1}/${sg[1].length}번째 화음, ${c.pts}점`, `${c.concert ? "Concert stage, " : ""}'${P(sg[0])}' chord ${c.i + 1}/${sg[1].length}, ${c.pts} pts`)));
        out.push(el("p", null, L(`${p.chord[0]} 화음(${tonesTxt(p.chord)}). 소프라노 ${noteName(p.others[0])}, 테너 ${noteName(p.others[1])}, 베이스 ${noteName(p.others[2])}. 내 앞 음은 ${noteName(c.prev)}.`, `${p.chord[0]} chord (${tonesTxt(p.chord)}). Soprano ${noteName(p.others[0])}, tenor ${noteName(p.others[1])}, bass ${noteName(p.others[2])}. Your last note: ${noteName(c.prev)}.`)));
        if (c.friend && c.i === 0) out.push(el("p", "letter", L(`${nm(c.friend)}: "옆에서 흥얼거려 줄게. 이상한 음 나오면 내가 고개 저을게."`, `${nm(c.friend)}: "I'll hum along beside you. If a note sounds off, I'll shake my head."`)));
        p.cands.forEach((m, k) => {
          const hummed = c.friend && m === c.hum;
          const b = btn((hummed ? "🙅 " : "🎵 ") + noteName(m), () => { const z = sing(k); if (!z) return; note = z.pt === 2 ? L("화음이 딱 맞아 방 안이 울린다.", "The chord locks in and the room rings.") : z.pt === 1 ? L("음은 맞는데 너무 멀리 뛰어 목이 살짝 갈라진다.", "Right note, but the leap was too big. Your voice cracks a little.") : L("옆 사람이 살짝 돌아본다. 화음에 없는 음이었다.", "Your neighbor glances over. That note wasn't in the chord."); if (z.done) note += " " + (z.done.pts >= 10 ? L(`끝! ${z.done.pts}/${z.done.of}점. 지휘자 선생님이 엄지를 든다.`, `Done! ${z.done.pts}/${z.done.of}. The conductor gives a thumbs up.`) : L(`끝! ${z.done.pts}/${z.done.of}점. "다음 주엔 앞 음에서 가까운 쪽으로."`, `Done! ${z.done.pts}/${z.done.of}. "Next week, move to the nearer note."`)); open(); });
          b.dataset.sing = k; if (hummed) b.disabled = true; out.push(b);
        });
        out.push(el("p", "sub", L("빈 음을 채우고, 다 차 있으면 으뜸음을 겹쳐요. 앞 음에서 가까울수록 좋아요.", "Fill the missing tone; if all three are there, double the root. Closer to your last note is better.")));
        return frame(out);
      }
      out.push(el("p", "sub", L(`연습 ${S.n}번, 최고 ${S.best}점, 공연 ${S.concerts}번`, `${S.n} rehearsals, best ${S.best}, ${S.concerts} concerts`)));
      if (!isDay()) { out.push(el("p", null, L("목요일 19~21시, 갈마동 주민센터 2층에서 동네 합창단이 연습해요. 알토 자리가 비어 있대요.", "Thursdays 19:00-21:00, the neighborhood choir rehearses upstairs at the Galma community center. They need an alto."))); return frame(out); }
      if (S.key === key()) { out.push(el("p", null, L("이번 주 연습은 다녀왔어요. 아직 귀에 화음이 남아 있다.", "You've rehearsed this week. The harmony is still in your ears."))); return frame(out); }
      if (!isTime()) { out.push(el("p", null, L("합창단 연습은 19~21시.", "Rehearsal runs 19:00-21:00."))); return frame(out); }
      if (!near300()) { out.push(el("p", null, L("월평 갈마로 가요. 버스로 가면 주민센터가 정류장 앞이에요.", "Head to Wolpyeong-Galma. The community center is right by the bus stop."))); return frame(out); }
      out.push(el("p", null, S.n >= 3 ? L("오늘은 정기 공연 날! 동네 사람들이 의자를 펴고 앉아 있다.", "Tonight is the concert! Neighbors have set out folding chairs.") : L("지휘자 선생님이 악보를 건넨다. \"알토는 남는 음을 채우는 자리예요.\"", "The conductor hands you a score. \"The alto fills in what's missing.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); out.push(r); }
      const go = btn(L("🎵 노래 시작", "🎵 Start singing"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; out.push(go);
      frame(out);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🎵", color: "#8a6bc9", t: L("동네 합창단", "Neighborhood choir"), m: L(`${S.cur.i + 1}/${songOf(S.cur)[1].length}번째 화음`, `Chord ${S.cur.i + 1}/${songOf(S.cur)[1].length}`), go: open, urgent: true };
      if (ANY || !isDay() || S.key === key() || h() >= 21) return null;
      return { ic: "🎵", color: "#8a6bc9", t: L(S.n >= 3 ? "갈마 합창단 정기 공연" : "갈마 동네 합창단", S.n >= 3 ? "Galma choir concert" : "Galma neighborhood choir"), m: L("19~21시", "19:00-21:00"), go: open };
    });
    K.choir = { open, start, sing, cur, parts: (seed, i, prev, s) => parts(seed, i, prev, SONGS[s]), score, SONGS, noteName, get state() { return S; } };
  });
})();
