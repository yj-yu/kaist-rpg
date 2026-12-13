/* campus-lakeconcert.js: 🎻 호숫가 이웃 음악회. 시내 이야기 하나(네 장). 도안, 관저 동네(260m), 10~20시.
   - 1장: 새 아파트 단지 관리소 윤 소장님(지어낸 인물)이 입주 첫해 기념으로 호숫가 음악회를 열고 싶어 한다. 이웃끼리 아직 서먹하다.
   - 2장 사중주 꾸리기: 이웃 여섯 가운데 넷을 고른다. 선율, 화음, 저음, 박자를 하나씩 맡고, 모두 토요일 저녁에 시간이 돼야 한다.
   - 3장 곡 순서: 세 가지 순서 가운데 하나(셋 중 하나가 맞음).
   - 4장 음악회: 다음 토요일 18~21시. 친구를 넷까지 부른다(+3). 공연 전단(가방).
   이벤트 concertStep {ch}, concertDone {ids}
   API: KRPG.lakeConcert = {open(), accept(), band(ids), order(i), play(ids), NEIGHBORS, ORDERS, state}  저장 "kaist.lakeconcert.v1"  끄기 ?lakeconcert=0, 시험 ?concertany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lakeconcert=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.lakeconcert.v1", ANY = /[?&]concertany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  const PARTS = { mel: ["선율", "Melody"], har: ["화음", "Harmony"], bass: ["저음", "Bass"], beat: ["박자", "Rhythm"] };
  // 이웃: [id, 얼굴, 소개, 악기, 맡는 부분, 토요일 저녁 되나, 그 사람 말]
  const NEIGHBORS = [
    ["301", "🎻", ["301호 고등학생", "Unit 301, a high schooler"], ["바이올린", "Violin"], "mel", 1, ["\"토요일 저녁은 학원 없어요!\"", "\"No cram school Saturday evening!\""]],
    ["502", "🪈", ["502호 회사원", "Unit 502, an office worker"], ["플루트", "Flute"], "mel", 0, ["\"토요일은 늘 야근이라... 미안해요.\"", "\"I always work late on Saturdays... sorry.\""]],
    ["1203", "🪗", ["1203호 할아버지", "Unit 1203, a grandpa"], ["아코디언", "Accordion"], "har", 1, ["\"저녁엔 늘 한가하지. 이거 오십 년 됐어.\"", "\"Evenings I'm always free. This thing is fifty years old.\""]],
    ["707", "🎼", ["707호 대학원생", "Unit 707, a grad student"], ["첼로", "Cello"], "bass", 1, ["\"실험 끝나고 바로 올게요. 토요일은 괜찮아요.\"", "\"I'll come straight from the lab. Saturday works.\""]],
    ["904", "🥁", ["904호 꼬마와 엄마", "Unit 904, a kid and mom"], ["탬버린", "Tambourine"], "beat", 1, ["\"엄마랑 같이 갈게요! 탬버린 제가 칠래요!\"", "\"I'll come with Mom! I'll play the tambourine!\""]],
    ["1105", "🪕", ["1105호 요리사", "Unit 1105, a chef"], ["우쿨렐레", "Ukulele"], "har", 0, ["\"토요일 저녁은 가게가 제일 바빠요.\"", "\"Saturday evening is the busiest at my restaurant.\""]]
  ];
  const ORDERS = [
    [["잔잔한 동요로 열고, 다 같이 부르는 노래, 신나는 곡으로 맺기", "Open with a gentle children's song, then a sing-along, close with something lively"], 1],
    [["제일 신나는 곡부터 하고, 마지막엔 조용한 자장가", "Start with the liveliest piece, end with a quiet lullaby"], 0],
    [["첼로 독주 세 곡", "Three cello solos"], 0]
  ];
  let S = { ch: 0, band: [], showDay: -1, ids: [], done: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const shuf = (n, seed) => { const o = [...Array(n).keys()], r = mix(seed); for (let i = n - 1; i > 0; i--) { const j = (r >>> (i * 3)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const byId = id => NEIGHBORS.find(n => n[0] === id);

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 6;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const openNow = () => ANY || (h() >= 10 && h() < 20);
    const ready = () => near() && openNow();
    const nextSat = () => { let k = (6 - wd() + 7) % 7; if (k === 0) k = 7; return d() + k; };
    const showNow = () => ANY || (d() === S.showDay && h() >= 18 && h() < 21);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.concert_flyer) K.bag.ITEMS.concert_flyer = { ic: "🎼", n: ["호숫가 음악회 전단", "Lakeside concert flyer"], price: 0, buff: 10, d: ["이웃 넷의 이름이 손글씨로 적힌 전단. 보면 10분 동안 XP +10%.", "A flyer with four neighbors' names handwritten on it. +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    const step = ch => { S.ch = ch; save(); K.emit("concertStep", { ch }); };
    function accept() { if (S.ch !== 0 || !ready()) return false; step(1); return true; }
    // 고른 넷을 살핀다: 빠진 부분, 겹친 부분, 시간 안 되는 사람
    function check(ids) {
      const ns = [...new Set(ids || [])].map(byId).filter(Boolean);
      if (ns.length !== 4) return { ok: false, why: "count" };
      const busy = ns.filter(n => !n[5]);
      if (busy.length) return { ok: false, why: "busy", who: busy.map(n => n[0]) };
      const parts = new Set(ns.map(n => n[4]));
      if (parts.size < 4) return { ok: false, why: "parts", miss: Object.keys(PARTS).filter(p => !parts.has(p)) };
      return { ok: true };
    }
    function band(ids) {
      if (S.ch !== 1 || !ready()) return null;
      const r = check(ids);
      if (r.ok) { S.band = [...new Set(ids)]; K.rpg?.addXP?.(30, L("사중주 꾸리기", "Forming the quartet")); step(2); }
      return r;
    }
    function order(i) {
      if (S.ch !== 2 || !ready() || !ORDERS[i]) return null;
      if (!ORDERS[i][1]) return { ok: false };
      S.showDay = ANY ? d() : nextSat(); K.rpg?.addXP?.(20, L("곡 순서", "Set list")); step(3); return { ok: true };
    }
    function play(ids) {
      if (S.ch !== 3 || !near() || !showNow()) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 4);
      for (const id of ids) K.bonds?.add?.(id, 3, "concert");
      S.ids = ids; S.done = 1; reg(); K.bag?.add?.("concert_flyer", 1);
      K.clock?.advance?.(120);
      K.life?.add?.("fun", 25); if (ids.length) K.life?.add?.("social", 20);
      K.rpg?.addXP?.(80 + ids.length * 10, L("호숫가 음악회", "Lakeside concert"));
      step(4);
      K.emit("concertDone", { ids });
      return { ids };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.done || S.ch === 0) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      const m = [null, L("이웃 넷으로 사중주 꾸리기, 10~20시", "Form a quartet of four neighbors, 10:00-20:00"), L("곡 순서 정하기, 10~20시", "Set the program, 10:00-20:00"), L(`음악회: ${Math.max(0, S.showDay - d())}일 뒤 토요일 18~21시`, `Concert: Saturday in ${Math.max(0, S.showDay - d())} day(s), 18:00-21:00`)][S.ch];
      return q ? { ic: "🎻", color: "#8ecae6", later: S.ch === 3 && !showNow(), t: L("호숫가 이웃 음악회", "Lakeside neighbors' concert"), m, x: q.x, z: q.z, place: pname() } : null;
    });
    // 화면
    let dialog = null, pick = [], sel = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lakeconcert"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const say = t => el("p", "say", t);
    const col = b => { b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
    function open(last) {
      const parts = [el("h2", null, L("🎻 호숫가 이웃 음악회", "🎻 Lakeside neighbors' concert"))];
      if (last) parts.push(last);
      if (S.done) { parts.push(el("p", null, L("단지 게시판에 '다음 음악회 연주자 모집' 종이가 붙어 있다. 신청란이 벌써 반쯤 찼다.", "The complex bulletin board has a sign-up sheet for the next concert. It's already half full."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 호숫가 아파트 단지에서 열어요. 10~20시.`, `Open this at the lakeside apartments in ${pname()}. 10:00-20:00.`))); return frame(parts); }
      if (S.ch === 3) {
        if (!showNow()) { parts.push(el("p", null, L(`음악회는 ${Math.max(0, S.showDay - d())}일 뒤 토요일 18~21시예요.`, `The concert is Saturday in ${Math.max(0, S.showDay - d())} day(s), 18:00-21:00.`))); return frame(parts); }
        parts.push(el("p", null, L("호숫가 잔디에 돗자리가 깔리고 이웃들이 하나둘 모인다. 같이 들을 친구를 넷까지 불러요.", "Mats spread across the lakeside grass as neighbors trickle in. Call up to four friends to listen with you.")));
        const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of friends().slice(0, 8)) { const on = sel.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < 4 ? [...sel, id] : sel; open(); }); b.dataset.mate = id; fb.append(b); }
        parts.push(fb);
        const g = btn(L("🎶 음악회 시작", "🎶 Start the concert"), () => { const r = play(sel); if (!r) return; sel = []; const p = el("div"); p.id = "lakeconcert-done"; p.append(say(L("아코디언이 첫 음을 열고, 탬버린이 한 박자 늦게 들어와 다들 웃는다. 마지막 곡에선 호숫가 사람들이 다 같이 손뼉을 친다. 윤 소장님: \"이 단지에서 이렇게 시끄러운 건 처음 봐요. 좋은 쪽으로요.\"", "The accordion opens, the tambourine comes in a beat late and everyone laughs. By the last song the whole lakeside is clapping along. Manager Yoon: \"First time this complex has been this loud. In a good way.\""))); for (const id of r.ids) p.append(el("p", "sub", L(`${nm(id)}: "옆집 사람들이랑 처음 인사했어."`, `${nm(id)}: "I said hi to my neighbors for the first time."`))); p.append(el("p", "sub", L("🎼 음악회 전단을 가방에 넣었다.", "🎼 Concert flyer added to your bag."))); open(p); });
        g.dataset.step = "play"; g.style.marginTop = "6px"; parts.push(g);
        return frame(parts);
      }
      if (!openNow()) { parts.push(el("p", null, L("10~20시에 와요.", "Come 10:00-20:00."))); return frame(parts); }
      if (S.ch === 0) {
        parts.push(el("p", null, L("호숫가 새 아파트 단지. 관리소 윤 소장님이 텅 빈 잔디밭을 가리킨다. \"입주한 지 일 년인데 엘리베이터에서 인사하는 집이 없어요. 여기서 작은 음악회 하면 좀 달라지지 않을까요?\"", "A new apartment complex by the lake. Manager Yoon points at the empty lawn. \"A year since move-in, and nobody says hi in the elevator. Maybe a small concert here would change that?\"")));
        const b = btn(L("🎻 연주자 모아 볼게요", "🎻 I'll find some players"), () => { if (accept()) open(say(L("윤 소장님: \"악기 하는 집이 꽤 있대요. 넷이면 사중주가 되죠.\"", "Manager Yoon: \"Quite a few households play something. Four makes a quartet.\""))); }); b.dataset.step = "accept"; parts.push(b);
      } else if (S.ch === 1) {
        parts.push(el("p", "sub", L("선율, 화음, 저음, 박자를 하나씩 맡을 이웃 넷. 다들 토요일 저녁에 와야 해요.", "Four neighbors to cover melody, harmony, bass, and rhythm. All must be free Saturday evening.")));
        for (const i of shuf(NEIGHBORS.length, "nb:" + d())) {
          const n = NEIGHBORS[i], on = pick.includes(n[0]);
          const b = col(btn(`${on ? "✅ " : ""}${n[1]} ${P(n[2])}, ${P(n[3])} (${P(PARTS[n[4]])}): ${P(n[6])}`, () => { pick = on ? pick.filter(x => x !== n[0]) : pick.length < 4 ? [...pick, n[0]] : pick; open(); }));
          b.dataset.nb = n[0]; parts.push(b);
        }
        const g = btn(L(`🎼 이 넷으로 (${pick.length}/4)`, `🎼 Go with these (${pick.length}/4)`), () => { const r = band(pick); if (!r) return; if (r.ok) { pick = []; return open(say(L("넷이 처음 모여 음을 맞춰 본다. 첼로와 아코디언이 생각보다 잘 어울린다.", "The four meet and tune up for the first time. Cello and accordion blend better than expected."))); } open(say(r.why === "count" ? L("네 명을 골라요.", "Pick four people.") : r.why === "busy" ? L(`${r.who.map(id => P(byId(id)[2])).join(", ")}: 토요일 저녁엔 못 와요.`, `${r.who.map(id => P(byId(id)[2])).join(", ")}: can't make Saturday evening.`) : L(`빠진 부분: ${r.miss.map(p => P(PARTS[p])).join(", ")}`, `Missing: ${r.miss.map(p => P(PARTS[p])).join(", ")}`))); });
        g.dataset.step = "band"; g.style.marginTop = "6px"; parts.push(g);
      } else if (S.ch === 2) {
        parts.push(el("p", null, L("관객은 꼬마부터 할머니까지. 곡 순서를 어떻게 할까요?", "The audience ranges from toddlers to grandmas. What order for the program?")));
        for (const i of shuf(ORDERS.length, "ord:" + d())) { const b = col(btn(P(ORDERS[i][0]), () => { const r = order(i); if (!r) return; open(say(r.ok ? L("윤 소장님: \"좋네요. 다 같이 부르는 데서 다들 친해지겠어요. 다음 토요일 저녁으로 붙일게요.\"", "Manager Yoon: \"Nice. Everyone will warm up during the sing-along. I'll post it for next Saturday evening.\"") : L("윤 소장님: \"음, 꼬마들이 중간에 다 집에 갈 것 같은데요.\"", "Manager Yoon: \"Hmm, I think the little ones would head home halfway through.\""))); })); b.dataset.order = i; parts.push(b); }
      }
      frame(parts);
    }
    K.lakeConcert = { open, accept, band, order, play, check, NEIGHBORS, ORDERS, get state() { return S; } };
  });
})();
