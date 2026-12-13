/* campus-zerofest.js: 🕛 대전 0시 축제. 8월 7~17일(2026년 축제 기간) 밤 18~24시, 대전역 시장(station-market)이나 은행동(daeheung-eunhaeng-seonhwa) 400m 안.
   - 실제 축제는 대전역에서 옛 충남도청까지 중앙로 약 1km를 차 없는 거리로 막고 과거, 현재, 미래 구역으로 꾸민다(공개 보도 자료). 주제가는 옛 노래 '대전 부르스'.
   - 하룻밤에 세 구역을 돌며 구역마다 체험 하나를 고른다. 친구를 둘까지 데려가면 구역마다 그 친구가 좋아하는 체험(이름으로 정해짐)일 때 우정 +3.
   - 세 구역을 다 돌면 "0시 카운트다운까지 있기"를 고를 수 있다. 시계가 자정으로 가고(막차 놓칠 수 있음) 우정, XP를 더 받는다.
   - 아홉 체험을 다 해 보면 칭호. 하룻밤에 한 번.
   이벤트 zeroFest {picks, ids, midnight, n}
   API: KRPG.zeroFest = {open(), start(ids), pick(k), midnight(stay), active(), state, cur}  저장 "kaist.zerofest.v1"  끄기 ?zerofest=0, 시험 ?zeroany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]zerofest=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.zerofest.v1", ANY = /[?&]zeroany=1\b/.test(location.search), PLACES = ["station-market", "daeheung-eunhaeng-seonhwa"], FROM = [8, 7], TO = [8, 17];
  let S = { day: -1, n: 0, tried: {}, midnights: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, tried: o.tried || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const ZONES = [
    { id: "past", ic: "📻", n: ["과거 구역", "Past zone"], d: ["1950~80년대 대전을 꾸민 거리. 음악다방 간판, 옛 시장 좌판.", "Streets dressed as 1950s to 80s Daejeon. Music cafe signs, old market stalls."], opts: {
      dabang: ["🎵", ["음악다방 DJ에게 신청곡 쪽지", "Send a request slip to the music cafe DJ"], ["DJ가 쪽지를 읽는다. \"카이스트에서 온 학생이, 친구들아 방학 잘 보내라네요.\"", "The DJ reads it out. \"A KAIST student says: have a good break, everyone.\""]],
      uniform: ["📸", ["옛 교복 입고 사진", "Photo in an old school uniform"], ["모자를 쓰니 할아버지 졸업 사진이랑 똑같다.", "With the cap on you look just like grandpa's graduation photo."]],
      auction: ["🔔", ["장돌뱅이 경매 구경", "Watch the peddler's auction"], ["\"자, 이 양은 냄비! 라면 끓이면 맛이 두 배!\" 다들 웃는다.", "\"This tin pot! Ramyeon tastes twice as good!\" Everyone laughs."]] } },
    { id: "now", ic: "🎤", n: ["현재 구역", "Present zone"], d: ["거리 공연과 노래, 먹거리 줄.", "Street shows, music and food lines."], opts: {
      busk: ["🎸", ["거리 공연 앞줄에서 떼창", "Sing along up front at a street show"], ["후렴에서 다 같이 소리 지르니 모르는 사람과 하이파이브.", "Everyone shouts the chorus and you high-five a stranger."]],
      food: ["🍢", ["먹거리 골목 한 바퀴", "Loop through the food alley"], ["꼬치 하나, 빙수 하나, 또 꼬치 하나.", "One skewer, one bingsu, one more skewer."]],
      dance: ["🕺", ["'대전 부르스' 춤 따라 하기", "Follow the 'Daejeon Blues' dance"], ["어르신들이 더 잘 춘다. 박자는 그분들이 맞다.", "The elders dance better. They're the ones on beat."]] } },
    { id: "future", ic: "🛸", n: ["미래 구역", "Future zone"], d: ["건물 벽에 빛 영상, 과학 도시 대전의 미래 전시.", "Light shows on building walls, exhibits on Daejeon's science-city future."], opts: {
      facade: ["🌌", ["건물 벽 빛 영상 보기", "Watch the projection on the buildings"], ["낡은 건물 벽이 우주선이 됐다가 숲이 된다.", "An old wall turns into a spaceship, then a forest."]],
      robot: ["🤖", ["로봇 체험관 줄 서기", "Line up at the robot booth"], ["카이스트 학생이냐는 질문을 세 번 받았다.", "Asked three times whether you're a KAIST student."]],
      vr: ["🥽", ["가상 현실로 대전 하늘 날기", "Fly over Daejeon in VR"], ["갑천 위를 날다가 내 기숙사 지붕을 찾았다.", "Flying over Gapcheon, you spot your dorm roof."]] } }
  ];
  const ALL = ZONES.flatMap(z => Object.keys(z.opts));
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const h = () => K.clock?.hour ?? 20, d = () => (K.clock?.day ?? 0) - (h() < 6 ? 1 : 0); // 새벽은 전날 밤으로 친다
    const inWin = () => { const c = K.clock?.calendar; if (!c) return false; const v = c.month * 100 + c.date; return v >= FROM[0] * 100 + FROM[1] && v <= TO[0] * 100 + TO[1]; };
    const active = () => ANY || inWin();
    const openNow = () => ANY || (inWin() && h() >= 18);
    const near = () => { if (ANY) return true; const p = K.player?.pos; if (!p) return false; return (K.transit?.places?.() || []).some(q => PLACES.includes(q.id) && Math.hypot(q.x - p.x, q.z - p.z) < 400); };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const fave = (id, z) => { const ks = Object.keys(z.opts); return ks[mix("zf" + id + z.id) % ks.length]; };
    let R = null;
    function start(ids = []) {
      if (R || S.day === d() || !near() || !openNow()) return null;
      const fs = friends(); ids = ids.filter(i => fs.includes(i)).slice(0, 2);
      R = { ids, z: 0, picks: [], hits: 0, done: false }; S.day = d(); save(); return R;
    }
    function pick(k) {
      if (!R || R.z >= ZONES.length) return null; const z = ZONES[R.z]; if (!z.opts[k]) return null;
      const liked = R.ids.filter(id => fave(id, z) === k);
      for (const id of liked) K.bonds?.add?.(id, 3, "zeroFest");
      R.hits += liked.length; R.picks.push(k); S.tried[k] = 1; R.z++; save(); K.clock?.advance?.(40);
      return { z, k, liked, end: R.z >= ZONES.length };
    }
    function midnight(stay) {
      if (!R || R.z < ZONES.length || R.done) return null;
      const r = R; r.done = true; R = null; S.n++;
      if (stay) {
        S.midnights++; const now = h(); if (now < 24) K.clock?.advance?.(Math.max(0, Math.ceil((24 - now) * 60)));
        for (const id of r.ids) K.bonds?.add?.(id, 4, "zeroFest");
      }
      save();
      const all = ALL.every(k => S.tried[k]);
      K.rpg?.addXP?.(60 + r.hits * 10 + (stay ? 40 : 0), L("대전 0시 축제", "Daejeon Midnight Festival"));
      K.life?.add?.("fun", 25); K.life?.add?.("social", r.ids.length ? 20 : 5);
      K.emit("zeroFest", { picks: r.picks, ids: r.ids, midnight: !!stay, n: S.n, all });
      return { ...r, stay: !!stay, all };
    }
    let dialog = null, chosen = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "zerofest"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🕛 대전 0시 축제", "🕛 Daejeon Midnight Festival"));
    function zoneView(last) {
      const z = ZONES[R.z], parts = [title(), el("p", "sub", L(`${R.z + 1}/3 ${z.ic} ${z.n[0]}`, `${R.z + 1}/3 ${z.ic} ${z.n[1]}`) + (R.ids.length ? "  " + R.ids.map(emo).join("") : ""))];
      if (last) parts.push(last);
      parts.push(el("p", null, P(z.d)));
      const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:6px";
      for (const [k, o] of Object.entries(z.opts)) { const b = btn(`${o[0]} ${P(o[1])}${S.tried[k] ? " ✓" : ""}`, () => { const r = pick(k); if (!r) return; const say = el("div"); say.append(el("p", "say", P(o[2]))); if (r.liked.length) say.append(el("p", null, L(`${r.liked.map(nm).join(", ")}: "이거 하고 싶었어!"`, `${r.liked.map(nm).join(", ")}: "I wanted to do this!"`))); r.end ? endZones(say) : zoneView(say); }); b.dataset.k = k; b.style.textAlign = "left"; box.append(b); }
      parts.push(box); frame(parts);
    }
    function endZones(last) {
      const parts = [title(), last, el("p", null, L("어느새 밤이 깊었다. 중앙로 끝에서 0시 카운트다운 준비가 한창이다.", "It's late. At the end of Jungang-ro, the midnight countdown is being set up."))];
      const stay = btn(L("🕛 0시 카운트다운까지 있기", "🕛 Stay for the midnight countdown"), () => endView(midnight(true))); stay.id = "zf-stay";
      const go = btn(L("🚌 막차 전에 돌아가기", "🚌 Head back before the last bus"), () => endView(midnight(false))); go.id = "zf-leave";
      const row = el("div"); row.style.cssText = "display:flex;flex-direction:column;gap:6px"; row.append(stay, go); parts.push(row); frame(parts);
    }
    function endView(r) {
      if (!r) return;
      const h3 = el("h3", null, r.stay ? L("🎆 0시!", "🎆 Midnight!") : L("🌙 축제의 밤", "🌙 Festival night")); h3.id = "zf-done";
      const parts = [title(), h3];
      parts.push(el("p", null, r.stay ? L("\"5, 4, 3, 2, 1!\" 하늘에 불꽃이 터지고 스피커에서 '대전 부르스'가 흘러나온다. 모르는 사람들과 같이 따라 불렀다.", "\"5, 4, 3, 2, 1!\" Fireworks burst and 'Daejeon Blues' plays from the speakers. You sing along with strangers.") : L("돌아가는 버스 창밖으로 중앙로 불빛이 길게 이어진다.", "From the bus window, Jungang-ro's lights stretch on and on.")));
      if (r.ids.length) parts.push(el("p", null, r.ids.map(id => `${emo(id)} ${nm(id)}`).join(", ") + L(": \"내년에도 같이 오자.\"", ": \"Let's come again next year.\"")));
      if (r.all) parts.push(el("p", "say", L("아홉 체험을 다 해 봤다. 이제 0시 축제 박사.", "You've tried all nine. Midnight Festival expert.")));
      parts.push(el("p", "sub", `XP +${60 + r.hits * 10 + (r.stay ? 40 : 0)}`));
      frame(parts);
    }
    function open() {
      if (R) return R.z >= ZONES.length ? endZones(el("p", null, "")) : zoneView();
      const parts = [title()];
      if (!active()) { parts.push(el("p", null, L("8월 7일부터 17일까지, 대전역에서 옛 충남도청까지 중앙로에서 열려요.", "August 7 to 17, along Jungang-ro from Daejeon Station to the old provincial office."))); return frame(parts); }
      if (S.day === d()) { parts.push(el("p", null, L("오늘 밤은 다 즐겼어요. 내일 밤에 또!", "You've had tonight. Again tomorrow night!"))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대전역이나 은행동으로 버스, 지하철을 타고 가요.", "Take a bus or the metro to Daejeon Station or Eunhaeng-dong."))); return frame(parts); }
      if (!openNow()) { parts.push(el("p", null, L("밤 구경은 18시부터예요. 낮엔 아직 무대 세우는 중.", "Night program starts at 18:00. They're still building stages."))); return frame(parts); }
      parts.push(el("p", null, L("차가 사라진 중앙로가 사람으로 꽉 찼다. 과거, 현재, 미래 구역을 차례로 걸어 보자.", "Jungang-ro, emptied of cars, is packed with people. Walk the past, present and future zones in turn.")));
      const fs = friends(); chosen = chosen.filter(i => fs.includes(i));
      if (fs.length) {
        parts.push(el("p", "sub", L("같이 갈 친구(둘까지)", "Friends to bring (up to two)")));
        const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of fs.slice(0, 8)) { const on = chosen.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { chosen = on ? chosen.filter(x => x !== id) : [...chosen, id].slice(-2); open(); }); b.dataset.mate = id; box.append(b); }
        parts.push(box);
      }
      const go = btn(L("🕛 축제 거리로", "🕛 Into the festival"), () => { if (start(chosen)) { chosen = []; zoneView(); } }); go.id = "zf-go"; go.style.marginTop = "8px"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => R && !R.done ? { ic: "🕛", color: "#8e44ad", t: L("대전 0시 축제", "Daejeon Midnight Festival"), m: `${Math.min(R.z + 1, 3)}/3`, go: () => open() } : (!ANY && inWin() && h() >= 17 && S.day !== d() ? { ic: "🕛", color: "#8e44ad", t: L("오늘 밤 대전 0시 축제", "Midnight Festival tonight"), m: L("대전역, 은행동 18~24시", "Daejeon Stn, Eunhaeng-dong 18:00-24:00"), go: () => open() } : null));
    K.zeroFest = { open, start, pick, midnight, active, ZONES, get state() { return S; }, get cur() { return R; } };
  });
})();
