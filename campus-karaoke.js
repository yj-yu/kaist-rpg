/* campus-karaoke.js: 🎤 유성 온천 거리 코인 노래방. 유성 동네(yuseong-center, 260m)에서 저녁 18시~새벽 3시, 친구 한~셋과 방을 잡는다(2만 원, 세 곡).
   - 노래는 지어낸 네 곡(발라드, 트로트, 아이돌, 록). 음표가 오른쪽에서 흘러와 선에 닿을 때 스페이스(또는 누르기). 딱 맞으면 10점, 조금 어긋나면 6점.
   - 곡마다 같이 간 친구 우정 +1. 친구마다 좋아하는 장르가 있어(이름으로 정해짐) 그 장르를 부르면 +2 더, 떼창한다. 친구가 한 번은 힌트를 준다.
   - 90점 넘으면 노래방 기계가 축하 팡파르. 하루에 방 하나.
   이벤트 karaoke {song, score, ids, fave}
   API: KRPG.karaoke = {open(), room(ids), sing(song), hit(), state, game, faveOf(id), SONGS}  저장 "kaist.karaoke.v1"  끄기 ?karaoke=0, 시험 ?karaokeany=1(동네, 시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]karaoke=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.karaoke.v1", ANY = /[?&]karaokeany=1\b/.test(location.search), PLACE = "yuseong-center", FEE = 20000, PERFECT = 95, GOOD = 190;
  let S = { day: -1, songs: 0, best: 0, hundred: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // 장르: [아이콘, 이름, 곡 제목, 박자(ms), 음표 수, 리듬 무늬(박 배수)]
  const GENRES = {
    ballad: ["🌙", ["발라드", "Ballad"], ["갑천 다리 위에서", "On the Gapcheon Bridge"], 820, 9, [1, 1, 2, 1, 1, 2]],
    trot: ["🎺", ["트로트", "Trot"], ["유성 온천 블루스", "Yuseong Hot Spring Blues"], 640, 11, [1, 1, 0.5, 0.5, 1, 2]],
    idol: ["✨", ["아이돌", "Idol pop"], ["과제 마감 D-1", "Deadline D-1"], 520, 12, [1, 0.5, 0.5, 1, 1, 1]],
    rock: ["🎸", ["록", "Rock"], ["기숙사 옥상", "Dorm Rooftop"], 580, 11, [1, 1, 1, 0.5, 0.5, 2]]
  };
  const SONGS = Object.keys(GENRES);
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const hash = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const faveOf = id => SONGS[hash("kara" + id) % SONGS.length];

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 20;
    const open_ = () => { const x = h(); return x >= 18 || x < 3; };
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    let Room = null, G = null, dialog = null, cv = null, info = null, raf = 0;

    function room(ids) {
      if (Room || S.day === d() || !near() || (!ANY && !open_())) return null;
      ids = (ids || []).filter(id => friends().includes(id)).slice(0, 3); if (!ids.length) return null;
      if (!ANY && K.wallet && !K.wallet.spend?.(FEE, L("코인 노래방", "Coin karaoke"))) return null;
      Room = { ids, left: 3, sung: [], hinted: false }; S.day = d(); save();
      return Room;
    }
    function sing(song) {
      if (!Room || G || !Room.left || !GENRES[song]) return null;
      const g = GENRES[song], notes = []; let t = 1200;
      for (let i = 0; i < g[4]; i++) { notes.push({ t, r: 0 }); t += g[3] * g[5][i % g[5].length]; }
      G = { song, notes, t0: performance.now(), pts: 0, msg: "", over: false, end: t + 600 };
      return G;
    }
    const now = () => G ? performance.now() - G.t0 : 0;
    function hit() {
      if (!G || G.over) return null;
      const t = now(); let best = null;
      for (const n of G.notes) if (!n.r && (!best || Math.abs(n.t - t) < Math.abs(best.t - t))) best = n;
      if (!best) return null;
      const dt = Math.abs(best.t - t);
      if (dt <= PERFECT) { best.r = 10; G.pts += 10; G.msg = L("🎯 딱 맞았다!", "🎯 Perfect!"); }
      else if (dt <= GOOD) { best.r = 6; G.pts += 6; G.msg = L("👍 좋아", "👍 Good"); }
      else { G.msg = L("🎵 박자를 놓쳤다", "🎵 Off beat"); return 0; }
      return best.r;
    }
    function finish() {
      const g = G; g.over = true;
      const score = Math.round(g.pts / (g.notes.length * 10) * 100), fave = Room.ids.filter(id => faveOf(id) === g.song);
      Room.left--; Room.sung.push(g.song); S.songs++; if (score > S.best) S.best = score; if (score >= 90) S.hundred++; save();
      for (const id of Room.ids) K.bonds?.add?.(id, 1 + (fave.includes(id) ? 2 : 0), "karaoke");
      K.rpg?.addXP?.(score >= 90 ? 20 : 10, L("노래방", "Karaoke"));
      K.life?.add?.("fun", score >= 90 ? 18 : 10); K.life?.add?.("energy", -5);
      K.emit("karaoke", { song: g.song, score, ids: Room.ids.slice(), fave });
      g.score = score; g.fave = fave;
      return g;
    }
    function draw() {
      raf = requestAnimationFrame(draw);
      if (!G) return;
      const t = now();
      if (!G.over) {
        for (const n of G.notes) if (!n.r && t - n.t > GOOD) { n.r = -1; G.msg = L("💦 놓쳤다", "💦 Missed"); }
        if (t > G.end && G.notes.every(n => n.r)) { finish(); showResult(); return; }
      }
      if (!cv) return;
      const c = cv.getContext("2d"), W = cv.width, H = cv.height, LX = 54, SPAN = 1600;
      const grd = c.createLinearGradient(0, 0, W, H); grd.addColorStop(0, "#2a1748"); grd.addColorStop(1, "#11254a"); c.fillStyle = grd; c.fillRect(0, 0, W, H);
      c.fillStyle = "rgba(255,255,255,.08)"; c.fillRect(0, H / 2 - 22, W, 44);
      c.strokeStyle = "#f2cc8f"; c.lineWidth = 3; c.beginPath(); c.moveTo(LX, H / 2 - 30); c.lineTo(LX, H / 2 + 30); c.stroke();
      for (const n of G.notes) {
        if (n.r > 0 || n.r < 0 && t - n.t > 400) continue;
        const x = LX + (n.t - t) / SPAN * (W - LX); if (x > W + 20) continue;
        c.fillStyle = n.r < 0 ? "#6b5d7a" : "#ff8fc7"; c.beginPath(); c.arc(x, H / 2, 12, 0, Math.PI * 2); c.fill();
        c.fillStyle = "#fff"; c.font = "14px sans-serif"; c.fillText("♪", x - 4, H / 2 + 5);
      }
      const g = GENRES[G.song]; c.fillStyle = "#fff"; c.font = "bold 15px sans-serif"; c.fillText(`${g[0]} ${P(g[2])}`, 12, 24);
      c.font = "13px sans-serif"; c.fillText(Room.ids.map(emo).join(" ") + "  " + L("🙌 응원 중", "🙌 cheering"), 12, H - 14);
      if (info) info.textContent = G.msg || L("♪가 노란 선에 닿을 때 스페이스(또는 화면 누르기)!", "Press Space (or tap) as each ♪ reaches the yellow line!");
    }
    const key = e => { if (dialog?.open && G && !G.over && (e.code === "Space" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); hit(); } };
    window.addEventListener("keydown", key, true);
    function frame(parts, game) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "karaoke"; dialog.addEventListener("close", () => { cancelAnimationFrame(raf); raf = 0; if (G && !G.over) G = null; cv = null; }); document.body.append(dialog); }
      if (!game) { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🎤 유성 코인 노래방", "🎤 Yuseong Coin Karaoke"));
    function showResult() {
      const g = G; G = null; cancelAnimationFrame(raf); raf = 0; cv = null;
      const parts = [title()], h3 = el("h3", null, g.score >= 90 ? L(`🎉 ${g.score}점! 기계에서 팡파르가 터졌다`, `🎉 ${g.score} points! The machine plays a fanfare`) : L(`${g.score}점`, `${g.score} points`)); h3.id = "kara-score"; parts.push(h3);
      if (g.fave.length) parts.push(el("p", null, L(`${g.fave.map(nm).join(", ")}: "이거 내 노래야!" 탬버린을 들고 일어나 떼창을 했다.`, `${g.fave.map(nm).join(", ")}: "This is my song!" Up with the tambourine for a full sing-along.`)));
      else parts.push(el("p", null, L("다들 박수는 쳐 줬다. 누가 무슨 노래를 좋아하는지는 아직 모르겠다.", "Everyone clapped. You still don't know who likes what.")));
      parts.push(el("p", "sub", L(`같이 간 친구 우정 +1` + (g.fave.length ? `, 좋아하는 장르면 +2 더` : "") + `. 남은 곡 ${Room.left}`, `Friendship +1 each` + (g.fave.length ? `, +2 more for their genre` : "") + `. Songs left: ${Room.left}`)));
      if (Room.left) { const b = btn(L("🎵 다음 곡 고르기", "🎵 Pick the next song"), () => view()); b.id = "kara-next"; parts.push(b); }
      else { parts.push(el("p", null, L("시간 종료 안내가 뜨고, 서비스 5분이 들어왔다. 마지막은 다 같이 아무 노래나 불렀다.", "Time's up, but the counter adds five bonus minutes. You all sing whatever comes up."))); Room = null; }
      frame(parts);
    }
    function view() {
      if (!Room) return open();
      const parts = [title(), el("p", null, L(`남은 곡 ${Room.left}. 무슨 장르를 부를까?`, `${Room.left} songs left. Which genre?`))];
      if (!Room.hinted) { Room.hinted = true; const id = Room.ids[0], g = GENRES[faveOf(id)]; parts.push(el("p", "say", L(`${emo(id)} ${nm(id)}: "나는 ${P(g[1])} 나오면 못 참아."`, `${emo(id)} ${nm(id)}: "I can't sit still when ${P(g[1])} comes on."`))); }
      for (const k of SONGS) {
        const g = GENRES[k], b = btn(`${g[0]} ${P(g[1])}: ${P(g[2])}` + (Room.sung.includes(k) ? " ✔" : ""), () => play(k));
        b.dataset.song = k; b.style.cssText += ";display:block;width:100%;text-align:left;margin:4px 0"; parts.push(b);
      }
      frame(parts);
    }
    function play(song) {
      if (!sing(song)) return;
      cv = el("canvas"); cv.width = 340; cv.height = 150; cv.style.cssText = "display:block;margin:6px auto;border-radius:10px;touch-action:none;max-width:100%";
      cv.addEventListener("pointerdown", e => { e.preventDefault(); hit(); });
      info = el("p", null, ""); info.style.textAlign = "center";
      frame([title(), cv, info], true);
      cancelAnimationFrame(raf); draw();
    }
    function open() {
      if (Room) return view();
      const parts = [title()];
      if (S.day === d()) { parts.push(el("p", null, L("오늘은 목이 쉬었어요. 내일 또 와요.", "Your voice is gone for today. Come back tomorrow."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 온천 거리에 있어요. 버스로 갈 수 있어요.`, `It's on the hot spring street in ${pname()}. Take a bus.`))); const t = btn(L("🚌 버스 노선 보기", "🚌 Bus routes"), () => { dialog.close(); K.transit?.open?.(); }); parts.push(t); return frame(parts); }
      if (!ANY && !open_()) { parts.push(el("p", null, L("저녁 6시부터 새벽 3시까지 열어요.", "Open 6 p.m. to 3 a.m."))); return frame(parts); }
      const fs = friends();
      if (!fs.length) { parts.push(el("p", null, L("혼자 오기엔 좀 쑥스럽다. 우정 1단계 친구를 데려와요.", "Too shy to go alone. Bring a friend at friendship level 1+."))); return frame(parts); }
      parts.push(el("p", null, L(`방 하나 ${FEE.toLocaleString()}원, 세 곡. 친구는 셋까지. 지금까지 ${S.songs}곡, 최고 ${S.best}점.`, `₩${FEE.toLocaleString()} a room, three songs. Up to three friends. ${S.songs} songs so far, best ${S.best}.`)));
      const pick = new Set(), box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      for (const id of fs.slice(0, 10)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { if (pick.has(id)) pick.delete(id); else if (pick.size < 3) pick.add(id); b.style.outline = pick.has(id) ? "2px solid #f2cc8f" : ""; }); b.dataset.mate = id; box.append(b); }
      parts.push(box);
      const go = btn(L("🎤 방 잡기", "🎤 Get a room"), () => { if (room([...pick])) view(); else K.toast?.(L("친구를 고르거나 돈을 확인해요.", "Pick a friend, or check your wallet.")); }); go.id = "kara-go"; go.style.marginTop = "8px"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (Room) return { ic: "🎤", color: "#c05fa0", t: L("노래방에서 노는 중", "At karaoke"), m: L(`남은 곡 ${Room.left}`, `${Room.left} songs left`), go: () => open() };
      if (ANY || S.day === d() || !open_() || !near() || !friends().length) return null;
      return { ic: "🎤", color: "#c05fa0", t: L("유성 코인 노래방", "Yuseong coin karaoke"), m: L("친구랑 세 곡", "Three songs with friends"), go: () => open() };
    });
    K.karaoke = { open, room, sing, hit, faveOf, SONGS, get state() { return S; }, get game() { return G; }, get room_() { return Room; } };
  });
})();
