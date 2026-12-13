/* campus-rootpark.js: 🌳 뿌리공원 성씨 비석 찾기. 중구 남쪽(junggu-south) 뿌리공원엔 성씨마다 세운 조형물이 수백 개 줄지어 있다. 친구와 서로의 성씨 비석을 찾는다.
   - 10~17시, 그 동네 300m 안, 하루 한 번. 처음엔 내 성씨를 고른다(흔한 성 서른하나). 친구(우정 1단계 이상)를 데려가면 친구 성씨도 찾는다.
   - 공원 길은 넷(첫소리 ㄱ~ㄴ, ㄷ~ㅂ, ㅅ~ㅇ, ㅈ~ㅎ). 길 안내판엔 그 길 성씨 몇 개가 적혀 있다. 길 하나를 걸을 때마다 20분, 그 길 비석 넷 가운데 찾는 성씨를 누른다.
   - 다 찾으면 걸은 길 수로 XP, 친구와 정 +1(길 셋 이하면 +2, why "rootpark"). 친구마다 한 번씩 데려간 기록.
   이벤트 rootPark {friend, trips, sur, fsur}
   API: KRPG.rootPark = {open(), setSur(s), start(id), walk(g), pick(s), cur(), group(s), SUR, state}  저장 "kaist.rootpark.v1"  끄기 ?rootpark=0, 시험 ?rootparkany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]rootpark=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.rootpark.v1", ANY = /[?&]rootparkany=1\b/.test(location.search), PLACE = "junggu-south";
  const SUR = { 김: "Kim", 이: "Lee", 박: "Park", 최: "Choi", 정: "Jung", 강: "Kang", 조: "Cho", 윤: "Yoon", 장: "Jang", 임: "Lim", 한: "Han", 오: "Oh", 신: "Shin", 서: "Seo", 권: "Kwon", 황: "Hwang", 안: "Ahn", 송: "Song", 류: "Ryu", 전: "Jeon", 홍: "Hong", 고: "Ko", 문: "Moon", 양: "Yang", 손: "Son", 배: "Bae", 백: "Baek", 허: "Heo", 남: "Nam", 노: "Noh", 도: "Do" };
  const SK = Object.keys(SUR);
  const GROUPS = [["ㄱ~ㄴ", "G-N"], ["ㄷ~ㅂ", "D-B"], ["ㅅ~ㅇ", "S-O"], ["ㅈ~ㅎ", "J-H"]];
  const group = s => { const i = Math.floor((s.charCodeAt(0) - 0xAC00) / 588); return i <= 2 ? 0 : i <= 8 ? 1 : i <= 11 ? 2 : 3; };
  const SIGHTS = [["비석 하나에 거북이 조각이 엎드려 있다.", "One stone has a carved turtle lying on it."], ["어느 집안 비석 앞에 누가 국화 한 송이를 두고 갔다.", "Someone left a single chrysanthemum at one family's stone."], ["아이 하나가 비석마다 성씨를 소리 내 읽으며 뛰어간다.", "A kid runs past reading each surname out loud."], ["비석 뒤 글씨를 읽다 보니 조상 이야기가 꽤 길다.", "The writing on the back of a stone tells a long family story."], ["유등천 바람이 길 따라 불어온다.", "A breeze from the Yudeungcheon follows the path."]];
  let S = { sur: null, day: -1, cur: null, n: 0, with: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, with: o.with || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const SN = s => L(s, SUR[s]);

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const openNow = () => ANY || (h() >= 10 && h() < 17);
    const can = () => !!S.sur && near() && openNow() && S.day !== d() && !S.cur;
    const fsurOf = id => SK[mix("sur:" + id) % SK.length];
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
    function setSur(s) { if (!SUR[s]) return null; S.sur = s; save(); return s; }
    function start(id) {
      if (!can()) return null;
      if (id && !friends().some(s => s.id === id)) return null;
      const want = [S.sur]; const fsur = id ? fsurOf(id) : null; if (fsur && fsur !== S.sur) want.push(fsur);
      S.cur = { friend: id || null, fsur, want, found: [], trips: 0, at: -1 }; S.day = d(); save();
      return S.cur;
    }
    const stones = g => { const c = S.cur; const pool = SK.filter(s => group(s) === g); const must = c.want.filter(s => group(s) === g && !c.found.includes(s)); const rest = pool.filter(s => !must.includes(s)).sort((a, b) => mix("st:" + d() + c.trips + a) - mix("st:" + d() + c.trips + b)); return [...must, ...rest].slice(0, 4).sort((a, b) => mix("so:" + c.trips + a) - mix("so:" + c.trips + b)); };
    function walk(g) {
      const c = S.cur; if (!c || !(g >= 0 && g < 4)) return null;
      c.trips++; c.at = g; save(); K.clock?.advance?.(20);
      return { stones: stones(g), sight: SIGHTS[mix("si:" + d() + c.trips) % SIGHTS.length] };
    }
    function pick(s) {
      const c = S.cur; if (!c || c.at < 0 || group(s) !== c.at) return null;
      if (!c.want.includes(s) || c.found.includes(s)) return { hit: false };
      c.found.push(s); save();
      if (c.found.length < c.want.length) return { hit: true };
      return { hit: true, end: finish() };
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++;
      if (c.friend) S.with[c.friend] = (S.with[c.friend] || 0) + 1;
      save();
      const gain = c.friend ? (c.trips <= 3 ? 2 : 1) : 0;
      if (gain) K.bonds?.add?.(c.friend, gain, "rootpark");
      K.rpg?.addXP?.(Math.max(15, 50 - c.trips * 5), L("뿌리공원 성씨 비석", "Ppuri Park surname stones"));
      K.life?.add?.("fun", 12); if (c.friend) K.life?.add?.("social", 10);
      K.emit("rootPark", { friend: c.friend, trips: c.trips, sur: S.sur, fsur: c.fsur });
      return { trips: c.trips, gain, friend: c.friend, fsur: c.fsur };
    }

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "rootpark"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🌳 뿌리공원 성씨 비석", "🌳 Ppuri Park surname stones")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opt = (parts, label, data, fn) => { const b = btn(label, fn); b.dataset[data[0]] = data[1]; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal;max-width:100%"; parts.push(b); };
    function open(msg) {
      const parts = []; if (msg) { const p = el("div"); p.id = "rootpark-say"; for (const m of [].concat(msg)) p.append(el("p", "say", m)); parts.push(p); }
      if (!S.sur) {
        parts.push(el("p", null, L("성씨마다 세운 조형물이 길 따라 줄지어 있는 공원이에요. 먼저 내 성씨를 골라 주세요.", "A park lined with monuments, one for each family name. First, pick your surname.")));
        const wrap = el("div"); wrap.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const s of SK) { const b = btn(SN(s), () => { setSur(s); open(); }); b.dataset.sur = s; wrap.append(b); }
        parts.push(wrap); return frame(parts);
      }
      const c = S.cur;
      if (!c) {
        if (!near()) { parts.push(el("p", null, L("중구 남쪽 뿌리공원에서 10~17시에 할 수 있어요. 버스로 가 보세요.", "At Ppuri Park in southern Jung-gu, 10:00-17:00. Take the bus there."))); return frame(parts); }
        if (!openNow() || S.day === d()) { parts.push(el("p", null, S.day === d() ? L("오늘은 이미 한 바퀴 돌았어요. 다른 날 또 와요.", "You already walked the park today. Come again another day.") : L("공원 산책은 10~17시에 해요.", "Park walks are 10:00-17:00."))); return frame(parts); }
        parts.push(el("p", null, L(`내 성씨: ${SN(S.sur)}. 같이 갈 사람을 골라요.`, `Your surname: ${SN(S.sur)}. Who's coming along?`)));
        opt(parts, L("🚶 혼자 걷기", "🚶 Walk alone"), ["go", "solo"], () => { start(null); open(L("입구 지도를 보니 길이 넷으로 나뉘어 있다.", "The map at the entrance shows four paths.")); });
        for (const s of friends().slice(0, 5)) opt(parts, L(`같이 가기: ${nm(s.id)}`, `Go with ${nm(s.id)}`) + (S.with[s.id] ? " ✓" : ""), ["go", s.id], () => { start(s.id); open(L(`${nm(s.id)}: "내 성씨는 ${SN(fsurOf(s.id))}! 누구 비석을 먼저 찾나 내기할까?"`, `${nm(s.id)}: "My surname's ${SN(fsurOf(s.id))}! Race you to find each other's stones?"`)); });
        return frame(parts);
      }
      const left = c.want.filter(s => !c.found.includes(s));
      parts.push(el("p", "sub", L(`찾을 비석: ${left.map(SN).join(", ")}  걸은 길 ${c.trips}`, `Stones to find: ${left.map(SN).join(", ")}  Paths walked: ${c.trips}`)));
      if (c.at >= 0) {
        const st = stones(c.at);
        parts.push(el("p", null, L(`${GROUPS[c.at][0]} 길. 비석들이 서 있다.`, `The ${GROUPS[c.at][1]} path. Stones line the way.`)));
        const wrap = el("div"); wrap.style.cssText = "display:flex;flex-wrap:wrap;gap:6px";
        for (const s of st) {
          const b = btn(`🪨 ${L(s + "씨", SUR[s])}`, () => {
            const r = pick(s); if (!r) return open();
            if (!r.hit) return open(L("이 비석은 아니다.", "Not this one."));
            if (!r.end) return open(L(`${SN(s)} 비석을 찾았다! 앞에서 사진 한 장.`, `Found the ${SN(s)} stone! A photo in front.`));
            const e = r.end;
            open([L("다 찾았다! 둘이 비석 앞에서 나란히 사진을 찍었다.", "Found them all! A photo side by side in front of the stones."), e.friend ? L(`${nm(e.friend)}: "우리 조상님들도 이 공원 어딘가에서 서로 아는 사이였을까?"`, `${nm(e.friend)}: "Think our ancestors knew each other somewhere in this park?"`) : L("혼자 걸었지만 조상님들이 많이 계셔서 외롭지 않았다.", "You walked alone, but with all these ancestors around it wasn't lonely."), L(`걸은 길 ${e.trips}`, `Paths walked: ${e.trips}`)]);
          });
          b.dataset.stone = s; wrap.append(b);
        }
        parts.push(wrap);
      }
      parts.push(el("p", "sub", L("길을 골라 걸어요(20분).", "Pick a path to walk (20 min).")));
      for (let g = 0; g < 4; g++) {
        const ex = SK.filter(s => group(s) === g).sort((a, b) => mix("ex:" + g + a) - mix("ex:" + g + b)).slice(0, 3);
        opt(parts, L(`🪧 ${GROUPS[g][0]} 길: ${ex.join(", ")} …`, `🪧 Path ${GROUPS[g][1]}: ${ex.map(s => SUR[s]).join(", ")} …`), ["path", g], () => { const r = walk(g); open(r ? L(r.sight[0], r.sight[1]) : null); });
      }
      frame(parts);
    }
    K.rootPark = { open, setSur, start, walk, pick, cur: () => S.cur, group, SUR, get state() { return S; } };
  });
})();
