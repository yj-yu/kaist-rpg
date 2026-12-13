/* campus-stationpiano.js: 🎹 시청역 대합실 피아노. 둔산, 탄방(dunsan-tanbang) 정류장 300m 안, 7~22시, 하루 한 번.
   - 대합실에 누구나 치는 피아노가 있다. 그날의 곡(반짝반짝 작은 별, 학교종, 나비야 중 하나, 모두 오래된 동요)의 앞부분을 건반 불빛으로 보여 주면 그대로 따라 친다.
   - 한 판은 다섯 마디: 3음부터 7음까지 한 음씩 늘어난다. 틀리면 그 마디를 다시 보여 주고, 두 번 틀리면 끝. 맞힌 마디만큼 사람들이 멈춰 선다.
   - 우정 1단계 이상 친구가 지나가다 듣는 날이 있다(날마다 섞음). 네 마디 이상이면 친구 +1(why "piano").
   - 도시철도로 시청역(둔산)에 내리면 알림. XP 15 + 마디마다 5. 세 곡 모두 다섯 마디면 칭호.
   이벤트 stationPiano {song, score, crowd, mate, perfect, n, songs}
   API: KRPG.stationPiano = {open(), start(), press(i), song(), near(), SONGS, state}  저장 "kaist.stationpiano.v1"  끄기 ?stationpiano=0, 시험 ?stationpianoany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]stationpiano=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.stationpiano.v1", ANY = /[?&]stationpianoany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  const KEYS = [["도", "C"], ["레", "D"], ["미", "E"], ["파", "F"], ["솔", "G"], ["라", "A"], ["시", "B"]];
  const HZ = [262, 294, 330, 349, 392, 440, 494];
  // 곡: 앞 일곱 음(0=도 ... 6=시)
  const SONGS = [
    ["star", "⭐", ["반짝반짝 작은 별", "Twinkle, Twinkle, Little Star"], [0, 0, 4, 4, 5, 5, 4]],
    ["bell", "🔔", ["학교종", "The School Bell"], [4, 4, 5, 5, 4, 4, 2]],
    ["butterfly", "🦋", ["나비야", "Little Butterfly"], [4, 2, 2, 3, 1, 1, 0]]
  ];
  let S = { day: -1, n: 0, best: {}, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  S.cur = null;
  const save = () => { try { const c = S.cur; S.cur = null; localStorage.setItem(KEY, JSON.stringify(S)); S.cur = c; } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  let ac = null;
  const beep = i => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(); o.type = "triangle"; o.frequency.value = HZ[i]; g.gain.setValueAtTime(.12, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .35); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + .36); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const pname = () => K.transit?.nameOf?.(PLACE) || L("둔산", "Dunsan");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const openNow = () => ANY || (h() >= 7 && h() < 22);
    const song = () => SONGS[mix(d() + ":piano") % SONGS.length];
    const mate = () => { const ls = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id); if (!ls.length || mix(d() + ":pmate") % 3 === 0) return null; return ls[mix(d() + ":pm2") % ls.length]; };
    function start() {
      if (S.day === d() || !near() || !openNow() || S.cur) return null;
      const s = song();
      S.cur = { song: s[0], notes: s[3], round: 0, i: 0, lives: 2, phase: "show", mate: mate() };
      S.day = d(); save();
      return S.cur;
    }
    function finish() {
      const c = S.cur, score = c.round, crowd = score * 3 + (score === 5 ? 4 : 0);
      const perfect = score === 5;
      S.n++; S.best[c.song] = Math.max(S.best[c.song] || 0, score);
      const songs = SONGS.filter(s => S.best[s[0]] === 5).length;
      c.phase = "done"; c.crowd = crowd; save();
      K.rpg?.addXP?.(15 + score * 5, L("대합실 피아노", "Station piano"));
      K.life?.add?.("fun", 10 + score * 4);
      if (c.mate && score >= 4) K.bonds?.add?.(c.mate, 1, "piano");
      K.emit("stationPiano", { song: c.song, score, crowd, mate: c.mate, perfect, n: S.n, songs });
    }
    function press(i) {
      const c = S.cur; if (!c || c.phase !== "input" || !(i >= 0 && i < 7)) return null;
      beep(i);
      const len = c.round + 3;
      if (c.notes[c.i] === i) {
        c.i++;
        if (c.i >= len) { c.round++; c.i = 0; if (c.round >= 5) { finish(); return "done"; } c.phase = "show"; return "next"; }
        return "ok";
      }
      c.lives--; c.i = 0;
      if (c.lives <= 0) { finish(); return "done"; }
      c.phase = "show"; return "miss";
    }
    K.on("busRide", e => {
      if (e?.mode !== "subway" || e.to !== PLACE || S.day === d() || !openNow()) return;
      K.toast?.("🎹 " + L("시청역 대합실에 누구나 치는 피아노가 있어요. 휴대폰 시내 놀거리에서 열어 봐요.", "There's a public piano in City Hall Station's concourse. Open it from City fun on your phone."));
    });

    let dialog = null, timer = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "stationpiano"; document.body.append(dialog); dialog.addEventListener("close", () => { clearTimeout(timer); if (S.cur && S.cur.phase !== "done") { S.cur.round = Math.min(S.cur.round, 5); finish(); } S.cur = null; }); }
      dialog.replaceChildren(el("h2", null, L("🎹 시청역 대합실 피아노", "🎹 City Hall Station piano")), ...parts, btn(L("닫기", "Close"), () => dialog.close()));
      if (!dialog.open) dialog.showModal();
    }
    function keyboard(lit) {
      const row = el("div"); row.id = "stationpiano-keys"; row.style.cssText = "display:flex;gap:4px;margin:10px 0";
      KEYS.forEach((k, i) => {
        const b = btn(P(k), () => { if (S.cur?.phase !== "input") return; clearTimeout(timer); const r = press(i); render(r); });
        b.dataset.key = i;
        b.style.cssText += ";flex:1;height:84px;background:" + (lit === i ? "#ffd166" : "#f3f4f6") + ";color:#111;border-radius:0 0 6px 6px;font-weight:600";
        row.append(b);
      });
      return row;
    }
    function render(r) {
      const c = S.cur; if (!c) return open();
      const s = SONGS.find(x => x[0] === c.song), parts = [];
      if (c.phase === "done") {
        const box = el("div"); box.id = "stationpiano-done";
        box.append(el("p", "say", c.round === 5 ? L(`${P(s[2])} 앞부분을 끝까지 쳤다. 지나가던 사람들이 박수를 친다.`, `You played the opening of ${P(s[2])} all the way through. Passers-by applaud.`)
          : L(`${c.round}마디까지 쳤다. 그래도 멈춰 선 사람이 있었다.`, `You got through ${c.round} bars. Some people still stopped to listen.`)));
        box.append(el("p", null, L(`멈춰 선 사람 ${c.crowd}명`, `${c.crowd} people stopped to listen`)));
        if (c.mate) box.append(el("p", null, c.round >= 4 ? L(`${emo(c.mate)} ${nm(c.mate)}이(가) 기둥 뒤에서 나왔다. "역에서 피아노 치는 사람이 너였어?" (우정 +1)`, `${emo(c.mate)} ${nm(c.mate)} steps out from behind a pillar. "That was you on the piano?" (bond +1)`)
          : L(`${emo(c.mate)} ${nm(c.mate)}이(가) 지나가다 손을 흔들었다.`, `${emo(c.mate)} ${nm(c.mate)} waves on the way past.`)));
        return frame([box]);
      }
      parts.push(el("p", "sub", `${s[1]} ${P(s[2])}` + L(`  마디 ${c.round + 1}/5, 남은 기회 ${c.lives}`, `  Bar ${c.round + 1}/5, tries left ${c.lives}`)));
      if (c.phase === "show") {
        parts.push(el("p", "say", r === "miss" ? L("앗, 음이 엇나갔다. 다시 보여 줄게요.", "Oops, wrong note. Watch again.") : L("건반 불빛을 잘 봐요.", "Watch the keys light up.")));
        const kb = keyboard(-1); parts.push(kb); frame(parts);
        const len = c.round + 3; let k = 0;
        const step = () => {
          if (S.cur !== c || c.phase !== "show") return;
          kb.querySelectorAll("button").forEach(b => b.style.background = "#f3f4f6");
          if (k >= len) { c.phase = "input"; c.i = 0; return render(); }
          const n = c.notes[k++]; kb.querySelector(`button[data-key="${n}"]`).style.background = "#ffd166"; beep(n);
          timer = setTimeout(() => { kb.querySelectorAll("button").forEach(b => b.style.background = "#f3f4f6"); timer = setTimeout(step, 140); }, 420);
        };
        timer = setTimeout(step, 500);
        return;
      }
      parts.push(el("p", "say", L(`이제 따라 쳐요. ${c.i}/${c.round + 3}`, `Your turn. ${c.i}/${c.round + 3}`)));
      parts.push(keyboard(-1)); frame(parts);
    }
    function open() {
      if (S.cur) return render();
      const parts = [];
      const s = song();
      if (S.day === d()) parts.push(el("p", null, L("오늘은 이미 쳤어요. 내일은 다른 곡일지도.", "You already played today. Maybe a different song tomorrow.")));
      else if (!near()) parts.push(el("p", null, L(`${pname()} 쪽 시청역 대합실에서 칠 수 있어요. 7~22시.`, `Play it in the City Hall Station concourse near ${pname()}. 07:00-22:00.`)));
      else if (!openNow()) parts.push(el("p", null, L("대합실 피아노는 7~22시에 열려요.", "The concourse piano is open 07:00-22:00.")));
      else {
        parts.push(el("p", null, L(`보면대에 오늘의 악보: ${s[1]} ${P(s[2])}. 불빛을 따라 치면 돼요.`, `Today's sheet on the stand: ${s[1]} ${P(s[2])}. Follow the lights.`)));
        const b = btn(L("🎹 앉아서 친다", "🎹 Sit down and play"), () => { if (start()) render(); });
        b.id = "stationpiano-start"; parts.push(b);
      }
      const got = SONGS.map(x => `${x[1]} ${S.best[x[0]] || 0}/5`).join("  ");
      parts.push(el("p", "sub", L("곡별 최고 마디: ", "Best bars per song: ") + got));
      frame(parts);
    }
    K.stationPiano = { open, start, press, song, near, SONGS, get state() { return S; } };
  });
})();
