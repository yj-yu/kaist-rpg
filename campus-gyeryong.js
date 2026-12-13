/* campus-gyeryong.js: 🍁 계룡산 단풍 산행. 10월 20일~11월 15일 주말 7~11시, 유성(300m)에서 동학사 가는 버스(40분, 편도 1,500원)를 타고 친구와 하루 산을 탄다. 하루 한 번.
   - 갈림길마다 오를지 내려갈지, 쉴지 고른다. 길마다 걸리는 시간과 힘이 다르고, 나와 같이 간 친구의 체력은 따로 준다(친구 체력은 사람마다 다르다).
   - 누구든 체력이 바닥나면 그 길은 1.5배 걸린다. 쉬기는 갈림길마다 한 번, 20분에 체력 +25.
   - 남매탑, 삼불봉, 관음봉, 은선폭포에서 단풍을 본다. 해 지는 17:30 전에 동학사 입구로 내려와야 한다(늦으면 휴대폰 손전등).
   - 점수 = 본 곳 x 2 + (해 지기 전 +3, 늦으면 -3) + (아무도 안 지치면 +1). 친구 우정 +1~5(why "gyeryong").
   - 다른 지형은 만들지 않는다(글 장면만). 시간과 힘은 놀이를 위한 단순화다.
   이벤트 gyeryong {mate, seen, back, tired, score}
   API: KRPG.gyeryong = {open(), start(mate), go(edge), rest(), simulate(steps, startMin, me, mate), EDGES, NODES, state}  저장 "kaist.gyeryong.v1"  끄기 ?gyeryong=0, 시험 ?gyeryongany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]gyeryong=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.gyeryong.v1", ANY = /[?&]gyeryongany=1\b/.test(location.search), PLACE = "yuseong-center", FARE = 1500, BUS = 40, DUSK = 17 * 60 + 30;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const hm = m => `${Math.floor(m / 60)}:${String(Math.round(m) % 60).padStart(2, "0")}`;
  const NODES = {
    gate: { ic: "⛩️", n: ["동학사 입구", "Donghaksa entrance"], say: ["절 아래 계곡 길에 노란 은행잎이 깔렸다. 등산화 끈을 다시 묶는다.", "Yellow ginkgo leaves carpet the valley path below the temple. You retie your boots."] },
    nammae: { ic: "🗼", n: ["남매탑", "Nammaetap pagodas"], view: 1, say: ["돌탑 두 기가 나란히 서 있다. 숨을 고르며 붉게 물든 골짜기를 내려다봤다.", "Two stone pagodas stand side by side. You catch your breath above a red valley."] },
    sambul: { ic: "🪨", n: ["삼불봉", "Sambulbong peak"], view: 1, say: ["철계단을 다 오르니 능선이 불타는 것처럼 붉다. 사진을 열 장쯤 찍었다.", "At the top of the iron stairs the ridge looks on fire. You took about ten photos."] },
    gwaneum: { ic: "🏔️", n: ["관음봉", "Gwaneumbong summit"], view: 1, say: ["정상 바위에 앉아 김밥을 먹었다. 멀리 대전 시내가 희미하게 보인다.", "You ate gimbap on the summit rock. Daejeon is a faint smudge in the distance."] },
    eunseon: { ic: "💧", n: ["은선폭포", "Eunseon Falls"], view: 1, say: ["가을이라 물줄기는 가늘지만 바위 둘레 단풍이 폭포 대신 쏟아진다.", "The falls are thin in autumn, but the maples around the rocks pour down instead."] }
  };
  // [가는 곳, 분, 힘] : 위로 갈수록 가파르다
  const EDGES = {
    up1: ["gate", "nammae", 80, 30, ["남매탑까지 오르기 (가파름)", "Climb to the pagodas (steep)"]],
    up2: ["nammae", "sambul", 40, 22, ["삼불봉 철계단 오르기 (아주 가파름)", "Iron stairs up Sambulbong (very steep)"]],
    ridge: ["sambul", "gwaneum", 70, 20, ["능선 따라 관음봉으로", "Along the ridge to Gwaneumbong"]],
    down1: ["gwaneum", "eunseon", 50, 10, ["은선폭포 쪽으로 내려가기", "Down toward Eunseon Falls"]],
    down2: ["eunseon", "gate", 70, 10, ["동학사로 내려가기", "Down to Donghaksa"]],
    back1: ["nammae", "gate", 60, 10, ["왔던 길로 내려가기", "Back down the way you came"]],
    back2: ["sambul", "nammae", 30, 8, ["남매탑으로 되돌아가기", "Back to the pagodas"]]
  };
  let S = { day: -1, n: 0, best: 0, full: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  // 한 걸음(순수): c = {at, t, me, mate, rested:{}, seen:[], tired}
  function stepOf(c, k) {
    const n = { ...c, rested: { ...c.rested }, seen: [...c.seen] };
    if (k === "rest") {
      if (n.rested[n.at]) return null;
      n.rested[n.at] = 1; n.t += 20; n.me = Math.min(100, n.me + 25); if (n.mate != null) n.mate = Math.min(100, n.mate + 25); return n;
    }
    const e = EDGES[k]; if (!e || e[0] !== n.at) return null;
    n.me -= e[3]; if (n.mate != null) n.mate -= e[3];
    const worn = n.me < 0 || (n.mate != null && n.mate < 0);
    if (worn) n.tired = true;
    n.me = Math.max(0, n.me); if (n.mate != null) n.mate = Math.max(0, n.mate);
    n.t += worn ? Math.round(e[2] * 1.5) : e[2]; n.at = e[1]; n.slow = worn;
    if (NODES[n.at].view && !n.seen.includes(n.at)) n.seen.push(n.at);
    return n;
  }
  const scoreOf = c => c.seen.length * 2 + (c.t <= DUSK ? 3 : -3) + (c.tired ? 0 : 1);
  function simulate(steps, startMin, me, mate) {
    let c = { at: "gate", t: startMin + BUS, me, mate: mate ?? null, rested: {}, seen: [], tired: false };
    for (const k of steps) { const n = stepOf(c, k); if (!n) return { bad: k, c }; c = n; }
    return { ...c, back: c.t <= DUSK, score: scoreOf(c) };
  }

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const now = () => Math.floor(K.clock?.minutes ?? 600) % 1440;
    const season = () => { const c = K.clock?.calendar; if (!c) return false; return (c.month === 10 && c.date >= 20) || (c.month === 11 && c.date <= 15); };
    const weekend = () => [0, 6].includes(K.clock?.calendar?.weekday);
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const openNow = () => ANY || (season() && weekend() && h() >= 7 && h() < 11);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const mateFit = id => 55 + mix("gyeryong:" + id) % 40;

    function start(mate) {
      if (S.cur || S.day === d() || !near() || !openNow()) return null;
      if (mate && !friends().includes(mate)) return null;
      if (K.wallet && !K.wallet.spend(FARE * 2, L("버스: 동학사 왕복", "Bus: Donghaksa round trip"))) return { broke: true };
      S.day = d();
      S.cur = { at: "gate", t: now() + BUS, t0: now(), me: 80, mate: mate ? mateFit(mate) : null, id: mate || null, rested: {}, seen: [], tired: false };
      save(); return S.cur;
    }
    function act(k) {
      const c = S.cur; if (!c) return null;
      const n = stepOf(c, k); if (!n) return null;
      S.cur = { ...n, id: c.id, t0: c.t0 }; save();
      if (S.cur.at === "gate" && k !== "rest") return finish();
      return S.cur;
    }
    const go = k => act(k), rest = () => act("rest");
    function finish() {
      const c = S.cur; S.cur = null;
      const back = c.t <= DUSK, score = scoreOf(c);
      S.n++; S.best = Math.max(S.best, score); if (back && c.seen.length === 4) S.full++;
      S.last = { day: d(), mate: c.id, seen: c.seen.length, back, score }; save();
      K.clock?.advance?.(Math.max(0, c.t + BUS - c.t0));
      if (c.id) K.bonds?.add?.(c.id, Math.max(1, Math.min(5, Math.ceil(score / 2))), "gyeryong");
      K.life?.add?.("fun", 8 + c.seen.length * 4); K.life?.add?.("energy", c.tired ? -25 : -15);
      K.rpg?.addXP?.(40 + Math.max(0, score) * 8, L("계룡산 산행", "Gyeryongsan hike"));
      K.emit("gyeryong", { mate: c.id, seen: c.seen.length, back, tired: !!c.tired, score });
      return { done: true, back, score, seen: c.seen, tired: c.tired, id: c.id, t: c.t };
    }

    let dialog = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "gyeryong"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🍁 계룡산 단풍 산행", "🍁 Gyeryongsan foliage hike")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opt = (parts, label, attr, v, fn) => { const b = btn(label, fn); b.dataset[attr] = v; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; parts.push(b); };
    const bar = v => "▮".repeat(Math.round(v / 10)) + "▯".repeat(10 - Math.round(v / 10));
    function endView(r) {
      const parts = [];
      parts.push(el("p", "say", r.back
        ? L("해가 능선 뒤로 넘어가기 전에 동학사 입구로 내려왔다. 다리는 후들거리지만 얼굴은 웃고 있다.", "You reach the Donghaksa entrance before the sun slips behind the ridge. Wobbly legs, smiling faces.")
        : L("마지막 길은 휴대폰 손전등에 기대 내려왔다. 다음엔 조금 더 일찍 나서자.", "The last stretch was by phone flashlight. Leave a bit earlier next time.")));
      if (r.id) parts.push(el("p", "say", r.tired
        ? L(`입구 식당에서 도토리묵과 파전을 시켰다. ${jo(nm(r.id), "은", "는")} 젓가락 들 힘도 없다며 웃었다.`, `Acorn jelly and a green-onion pancake at the entrance. ${nm(r.id)} laughed, too tired to lift chopsticks.`)
        : L(`입구 식당에서 도토리묵과 파전을 나눠 먹었다. ${jo(nm(r.id), "이", "가")} 다음 단풍철에도 오자고 했다.`, `You split acorn jelly and a green-onion pancake. ${nm(r.id)} says let's come again next fall.`)));
      parts.push(el("p", null, L(`본 곳 ${r.seen.length}/4, 내려온 시각 ${hm(r.t)}. 점수 ${r.score}`, `Spots seen ${r.seen.length}/4, down at ${hm(r.t)}. Score ${r.score}`)));
      frame(parts);
    }
    function open() {
      const parts = [], c = S.cur;
      if (!c) {
        if (S.day === d()) { parts.push(el("p", null, L("오늘은 산에 다녀왔어요. 종아리가 말해 줘요.", "You've already hiked today. Your calves agree."))); return frame(parts); }
        if (!near() || !openNow()) { parts.push(el("p", null, L("10월 20일부터 11월 15일까지 주말 7~11시, 유성에서 동학사 가는 버스를 타고 계룡산 단풍을 보러 가요. 해 지는 17:30 전에 내려와야 해요.", "From Oct 20 to Nov 15, weekends 7:00-11:00, take the bus from Yuseong to Donghaksa for the Gyeryongsan foliage. Be down before sunset at 17:30."))); return frame(parts); }
        parts.push(el("p", null, L(`지금 ${hm(now())}. 버스 40분, 왕복 ${(FARE * 2).toLocaleString()}원. 같이 갈 친구를 고를 수 있어요.`, `Now ${hm(now())}. 40 min by bus, ₩${(FARE * 2).toLocaleString()} round trip. You can bring a friend.`)));
        const fs = friends();
        if (fs.length) { const row = el("div", "row"); for (const id of fs.slice(0, 6)) { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; row.append(b); } parts.push(row); }
        opt(parts, L("🚌 출발", "🚌 Go"), "start", 1, () => { const r = start(mate); mate = null; if (r?.broke) return frame([el("p", null, L("지갑이 모자라요.", "Not enough money."))]); open(); });
        return frame(parts);
      }
      const N = NODES[c.at];
      parts.push(el("p", "say", `${N.ic} ${P(N.n)}: ${P(N.say)}`));
      if (c.slow) parts.push(el("p", "sub", L("누군가 다리가 풀려서 이번 길은 한참 걸렸다.", "Someone's legs gave out, so that stretch took ages.")));
      parts.push(el("p", null, L(`지금 ${hm(c.t)} (해 지는 시각 17:30). 본 곳 ${c.seen.length}/4`, `Now ${hm(c.t)} (sunset 17:30). Spots seen ${c.seen.length}/4`)));
      parts.push(el("p", "sub", L(`나 ${bar(c.me)} ${c.me}`, `Me ${bar(c.me)} ${c.me}`)));
      if (c.id) parts.push(el("p", "sub", `${nm(c.id)} ${bar(c.mate)} ${c.mate}`));
      for (const [k, e] of Object.entries(EDGES)) if (e[0] === c.at) opt(parts, `${P(e[4])}  ${e[2]}${L("분", " min")}, ${L("힘", "effort")} ${e[3]}`, "go", k, () => { const r = go(k); if (r?.done) endView(r); else open(); });
      if (!c.rested[c.at]) opt(parts, L("🍊 쉬어 가기 (20분, 체력 +25)", "🍊 Take a break (20 min, +25 stamina)"), "rest", 1, () => { rest(); open(); });
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🍁", color: "#e07a3a", t: L("계룡산 산행 중", "Hiking Gyeryongsan"), m: L("산행 창 열기", "Open the hike"), go: open, urgent: true };
      if (ANY || !season() || !weekend() || h() >= 11 || S.day === d()) return null;
      return { ic: "🍁", color: "#e07a3a", t: L("계룡산 단풍 산행", "Gyeryongsan foliage hike"), m: L("유성에서 11시 전 동학사 버스", "Donghaksa bus from Yuseong before 11:00"), place: PLACE, later: true };
    });
    K.on("busRide", e => { if (e?.to === PLACE && openNow() && S.day !== d() && !S.cur) setTimeout(() => { if (!document.querySelector("dialog[open]")) K.toast?.(L("🍁 정류장에 등산복 입은 사람들이 줄을 섰다. 동학사 가는 버스다. 목표판에서 산행을 열 수 있어요.", "🍁 A line of people in hiking gear at the stop: the Donghaksa bus. Open the hike from your goals.")); }, 1500); });
    K.gyeryong = { open, start, go, rest, simulate, season, EDGES, NODES, get state() { return S; } };
  });
})();
