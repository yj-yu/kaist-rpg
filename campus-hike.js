/* campus-hike.js: ⛰️ 보문산 산행. 중구 남쪽 동네(junggu-south, 260m)에서 게임 7~15시에 출발해(5~7시에 나서면 오르는 길에 일출, XP +20) 해 지기(17시) 전에 정상 보문산성까지 오른다. 하루 한 번.
   - 체력 = 60 + 체력 능력치 단계 x 10 + 기운(K.life energy)/2. 다섯 구간마다 걸음을 고른다: 천천히(체력 8, 50분), 보통(14, 35분), 빠르게(22, 25분).
   - 구간마다 갈림길, 약수터, 다람쥐 같은 일이 있어 체력과 시간을 바꾼다. 체력이 바닥나거나 17시를 넘기면 내려온다.
   - 정상에 오르면 XP 60, 대전 시내가 내려다보이는 장면, 같이 간 친구 우정 +3. 등산 동호회장(동네 이웃)이 인사한다.
   이벤트 hike {ok, mate, min, why}
   API: KRPG.hike = {open(), start(mate), step(pace), event(i), state, run}  저장 "kaist.hike.v1"  끄기 ?hike=0, 시험 ?hikeany=1(동네, 시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]hike=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.hike.v1", ANY = /[?&]hikeany=1\b/.test(location.search), PLACE = "junggu-south", SUNSET = 17;
  let S = { day: -1, n: 0, top: 0, best: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const PACE = { slow: [8, 50, ["🐢 천천히", "🐢 Slow"]], mid: [14, 35, ["🚶 보통", "🚶 Steady"]], fast: [22, 25, ["🏃 빠르게", "🏃 Fast"]] };
  // 구간 일: [글, 길 둘 [글, 체력 변화, 분]]
  const EVENTS = [
    [["등산로 입구 약수터. 물맛이 시원해 보인다.", "A spring at the trailhead. The water looks cold."], [[["한 바가지 마시고 가기", "Drink a ladleful"], 12, 10], [["그냥 지나가기", "Keep going"], 0, 0]]],
    [["갈림길. 왼쪽은 가파른 지름길, 오른쪽은 완만한 둘레길.", "A fork: steep shortcut left, gentle loop right."], [[["왼쪽 지름길", "Steep shortcut"], -10, -15], [["오른쪽 둘레길", "Gentle loop"], 0, 15]]],
    [["다람쥐가 길 한가운데서 도토리를 까먹고 있다.", "A squirrel is shelling an acorn in the middle of the path."], [[["사진 찍고 가기", "Snap a photo"], 0, 10], [["살금살금 비켜 가기", "Tiptoe around it"], 0, 0]]],
    [["쉼터 정자. 등산객 할아버지가 귤을 건넨다.", "A rest pavilion. An old hiker offers you a tangerine."], [[["앉아서 귤 먹고 쉬기", "Sit and eat the tangerine"], 15, 20], [["고맙다고 받아 들고 걷기", "Say thanks and walk on"], 5, 0]]],
    [["마지막 나무 계단. 끝이 안 보인다.", "The final wooden stairs. You can't see the end."], [[["숫자 세면서 한 칸씩", "Count each step"], -4, 10], [["숨 참고 한 번에", "Hold your breath and power up"], -12, -5]]]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 10;
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    let R = null;
    const wet = () => { const k = K.weather?.kind; return k === "rain" || k === "snow"; };
    function start(mate) {
      if (R || S.day === d() || !near() || (!ANY && (h() < 5 || h() >= 15 || wet()))) return null;
      if (mate && !friends().includes(mate)) mate = null;
      const sta = 60 + (K.skills?.statLv?.("str") || 0) * 10 + Math.round((K.life?.need?.("energy") ?? 60) / 2);
      R = { mate, sta, max: sta, i: 0, phase: "pace", min: 0, log: [], dawn: h() < 7 }; S.day = d(); save();
      return R;
    }
    const clock = () => h();
    function fail(why) { const r = R; R = null; S.n++; save(); K.rpg?.addXP?.(15, L("보문산 산행", "Bomunsan hike")); K.emit("hike", { ok: false, mate: r.mate, min: r.min, why }); return { end: true, ok: false, why }; }
    function step(pace) {
      const p = PACE[pace]; if (!R || R.phase !== "pace" || !p) return null;
      R.sta -= p[0]; R.min += p[1]; K.clock?.advance?.(p[1]); R.log.push(pace);
      if (R.sta <= 0) return fail("tired");
      if (clock() >= SUNSET) return fail("sunset");
      R.phase = "event"; return { sta: R.sta };
    }
    function event(i) {
      const e = EVENTS[R?.i]; if (!R || R.phase !== "event" || !e?.[1][i]) return null;
      const o = e[1][i]; R.sta = Math.min(R.max, R.sta + o[1]); R.min += Math.max(0, o[2]); if (o[2] > 0) K.clock?.advance?.(o[2]); else if (o[2] < 0) R.min += o[2];
      if (R.i === 2 && i === 0) K.scrapbook?.add?.("🐿️", "보문산 다람쥐를 찍었다.", "Photographed a Bomunsan squirrel.");
      if (R.sta <= 0) return fail("tired");
      R.i++; R.phase = "pace";
      if (R.i >= EVENTS.length) {
        const r = R; R = null; S.n++; S.top++; if (r.dawn) S.sunrise = (S.sunrise || 0) + 1; if (!S.best || r.min < S.best) S.best = r.min; save();
        K.rpg?.addXP?.(60, L("보문산 정상", "Bomunsan summit"));
        if (r.mate) K.bonds?.add?.(r.mate, 3, "hike");
        K.life?.add?.("fun", 20); K.life?.add?.("energy", -30);
        if (r.dawn) K.rpg?.addXP?.(20, L("보문산 일출", "Bomunsan sunrise"));
        K.emit("hike", { ok: true, mate: r.mate, min: r.min, why: null, sunrise: r.dawn });
        return { end: true, ok: true, min: r.min, mate: r.mate, dawn: r.dawn };
      }
      return { sta: R.sta };
    }
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "hike"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("⛰️ 보문산 산행", "⛰️ Bomunsan Hike"));
    function bar() {
      const w = el("div"); w.style.cssText = "margin:6px 0";
      const t = el("div", "sub", L(`체력 ${Math.max(0, R.sta)}/${R.max}  |  구간 ${R.i + 1}/${EVENTS.length}  |  지금 ${Math.floor(clock())}:${String(Math.round((clock() % 1) * 60)).padStart(2, "0")} (해 지기 17:00)`, `Stamina ${Math.max(0, R.sta)}/${R.max}  |  Section ${R.i + 1}/${EVENTS.length}  |  Now ${Math.floor(clock())}:${String(Math.round((clock() % 1) * 60)).padStart(2, "0")} (sunset 17:00)`));
      const b = el("div"); b.style.cssText = "height:10px;border-radius:5px;background:#26324a;overflow:hidden;margin-top:4px"; const f = el("div"); f.style.cssText = `height:100%;width:${Math.max(0, R.sta) / R.max * 100}%;background:${R.sta < R.max * 0.3 ? "#e0605a" : "#e0a84d"}`; b.append(f);
      w.append(t, b); return w;
    }
    function endView(r) {
      const parts = [title()];
      if (r.ok) { if (r.dawn) parts.push(el("p", "say", L("🌅 오르는 길에 해가 떴다. 첫차 타고 온 보람이 있다. 동호회장이 '새벽에 오라던 말 들었구먼!' 하며 웃는다. XP +20", "🌅 The sun rose on the way up. Worth catching the first bus. The club leader laughs: 'You listened about coming at dawn!' +20 XP"))); parts.push(el("h3", null, L("🏯 보문산성 정상!", "🏯 Bomunsan Fortress summit!")), el("p", null, L("성벽 너머로 대전 시내가 한눈에 들어온다. 저 멀리 갑천 너머 어딘가에 캠퍼스가 있다. ⛰️ 등산 동호회장이 엄지를 들었다. \"학생, 다리 튼튼하네! 다음엔 새벽에 와서 해 뜨는 것도 봐.\"", "Past the fortress wall, all of Daejeon spreads out. Somewhere beyond the Gapcheon is campus. ⛰️ The hiking club leader gives a thumbs-up: \"Strong legs, student! Come at dawn next time for the sunrise.\"")), el("p", "sub", L(`오른 시간 ${r.min}분, XP +60` + (r.mate ? `, ${nm(r.mate)} 우정 +3` : ""), `${r.min} min climb, +60 XP` + (r.mate ? `, ${nm(r.mate)} +3 friendship` : "")))); }
      else parts.push(el("h3", null, r.why === "sunset" ? L("🌇 해가 지고 있다", "🌇 The sun is setting") : L("😮‍💨 다리가 풀렸다", "😮‍💨 Your legs gave out")), el("p", null, r.why === "sunset" ? L("어두워지기 전에 내려가는 게 맞다. 다음엔 조금 일찍 출발하자.", "Better head down before dark. Start earlier next time.") : L("벤치에 앉아 숨을 고르다 천천히 내려왔다. 다음엔 걸음을 아껴 보자.", "You catch your breath on a bench and slowly head down. Pace yourself next time.")));
      frame(parts); dialog.querySelector("h3").id = "hike-done";
    }
    function view() {
      if (!R) return open();
      const parts = [title(), bar()];
      if (R.phase === "pace") {
        parts.push(el("p", null, L("다음 구간, 어떻게 걸을까?", "How to take the next section?")));
        for (const [k, p] of Object.entries(PACE)) { const b = btn(`${P(p[2])}  (${L("체력", "stamina")} -${p[0]}, ${p[1]}${L("분", " min")})`, () => { const r = step(k); if (!r) return; if (r.end) endView(r); else view(); }); b.dataset.pace = k; b.style.cssText += ";display:block;width:100%;text-align:left;margin:4px 0"; parts.push(b); }
      } else {
        const e = EVENTS[R.i]; parts.push(el("p", null, P(e[0])));
        e[1].forEach((o, i) => { const b = btn(`${P(o[0])}  (${o[1] > 0 ? "+" : ""}${o[1]} ${L("체력", "stamina")}${o[2] ? `, ${o[2] > 0 ? "+" : ""}${o[2]}${L("분", " min")}` : ""})`, () => { const r = event(i); if (!r) return; if (r.end) endView(r); else view(); }); b.dataset.ev = i; b.style.cssText += ";display:block;width:100%;text-align:left;margin:4px 0"; parts.push(b); });
      }
      frame(parts);
    }
    function open() {
      if (R) return view();
      const parts = [title()];
      if (S.day === d()) { parts.push(el("p", null, L("오늘 산행은 끝났어요. 다리 좀 쉬어요.", "Done hiking for today. Rest those legs."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 동네에서 출발해요. 버스로 갈 수 있어요.`, `Trailhead in ${pname()}. Take a bus.`))); const t = btn(L("🚌 버스 노선 보기", "🚌 Bus routes"), () => { dialog.close(); K.transit?.open?.(); }); parts.push(t); return frame(parts); }
      if (!ANY && wet()) { parts.push(el("p", null, L("오늘은 산길이 미끄러워요. 날이 갠 날 올라요.", "The trail is slippery today. Climb on a clear day."))); return frame(parts); }
      if (!ANY && (h() < 5 || h() >= 15)) { parts.push(el("p", null, L("새벽 5시부터 오후 3시 사이에 출발해야 해 지기 전에 내려와요.", "Start between 5 a.m. and 3 p.m. to beat the sunset."))); return frame(parts); }
      parts.push(el("p", null, L(`정상 보문산성까지 다섯 구간. 해 지기(17시) 전에 올라요. 지금까지 정상 ${S.top}번.`, `Five sections to Bomunsan Fortress. Summit before sunset (17:00). Summits so far: ${S.top}.`)));
      let mate = null; const fs = friends();
      if (fs.length) { const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px"; for (const id of fs.slice(0, 8)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { mate = mate === id ? null : id; box.querySelectorAll("button").forEach(x => x.style.outline = x.dataset.mate === mate ? "2px solid #f2cc8f" : ""); }); b.dataset.mate = id; box.append(b); } parts.push(el("p", "sub", L("같이 갈 친구(골라도 되고 안 골라도 돼요)", "Bring a friend (optional)")), box); }
      const go = btn(L("⛰️ 출발!", "⛰️ Let's go!"), () => { if (start(mate)) view(); }); go.id = "hike-go"; go.style.marginTop = "8px"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (R) return { ic: "⛰️", color: "#7a9a4a", t: L("보문산 산행 중", "Hiking Bomunsan"), m: L(`구간 ${R.i + 1}/${EVENTS.length}, 체력 ${R.sta}`, `Section ${R.i + 1}/${EVENTS.length}, stamina ${R.sta}`), go: () => open() };
      if (ANY || S.day === d() || h() < 5 || h() >= 15) return null;
      if (near()) return { ic: "⛰️", color: "#7a9a4a", t: L("보문산 산행", "Bomunsan hike"), m: L("해 지기 전에 정상까지", "Summit before sunset"), go: () => open() };
      const q = place(); if (!q || S.n > 0 || (K.rpg?.level?.() ?? 1) < 2) return null;
      return { ic: "⛰️", color: "#7a9a4a", t: L("보문산에 올라 볼까", "Try climbing Bomunsan"), m: L(`${pname()}에서 오전에 출발`, `Morning start from ${pname()}`), x: q.x, z: q.z, place: pname() };
    });
    K.hike = { open, start, step, event, get state() { return S; }, get run() { return R; } };
  });
})();
