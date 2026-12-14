/* campus-routehearing.js: 🗣️ 시내버스 노선 개편 공청회. 8일째부터, 끝나고 40일마다 시청이 개편안을 낸다.
   - 개편안은 다섯 가지(배차, 막차, 환승, 저상버스, 정류장 위치) 가운데 셋. 항목마다 걸린 동네가 적혀 있다.
   - 공고 뒤 버스나 지하철을 탈 때마다 내린 동네 승객의 사정을 하나 듣는다(동네마다 걱정이 다르다, 캠퍼스로 오는 길엔 학생 이야기).
   - 공고 5~12일째 평일 14~17시, 둔산 시청(dunsan-tanbang 300m)에서 공청회. 항목마다 들은 이야기 하나를 골라 말한다.
     걱정 종류가 맞으면 그 항목이 고쳐진다(그 동네 사람 이야기면 더 힘이 실림). 엉뚱한 이야기면 "관계없는 말"로 넘어간다.
   이벤트 routeHearing {amended, total, local, first}
   API: KRPG.routeHearing = {open(), announce(), hear(hood), speak(k), cur(), ITEMS, VOICES, state}  저장 "kaist.routehearing.v1"  끄기 ?routehearing=0, 시험 ?hearingany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]routehearing=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.routehearing.v1", ANY = /[?&]hearingany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const CATS = { freq: ["배차", "frequency"], late: ["막차", "last bus"], transfer: ["환승", "transfers"], access: ["저상버스", "low-floor buses"], stop: ["정류장 위치", "stop location"] };
  const ITEMS = {
    freq: { hoods: ["noeun", "yongjeon-gayang", "daedeok-songchon"], t: ["노은, 용전, 송촌 쪽 지선 배차를 15분에서 25분으로 늘리고 그 돈으로 급행 신설", "Stretch feeder buses in Noeun, Yongjeon and Songchon from every 15 to every 25 minutes to fund an express line"] },
    late: { hoods: ["doan-gwanjeo", "dunsan-tanbang"], t: ["도안, 둔산 쪽 막차를 23시 10분에서 22시 30분으로 당김", "Move the last buses in Doan and Dunsan from 23:10 to 22:30"] },
    transfer: { hoods: ["gwanpyeong-jeonmin", "doryong-sinseong"], t: ["관평, 도룡 직행 노선을 없애고 환승 중심으로 바꿈", "Cut the direct lines from Gwanpyeong and Doryong in favor of transfers"] },
    access: { hoods: ["wolpyeong-galma", "station-market", "junggu-south"], t: ["오래된 저상버스 일부를 일반 버스로 바꿔 비용 줄이기", "Replace some aging low-floor buses with regular step buses to save money"] },
    stop: { hoods: ["yuseong-center", "daeheung-eunhaeng-seonhwa"], t: ["유성 시장, 은행동 정류장을 교차로에서 200m 옮김", "Move the Yuseong market and Eunhaeng-dong stops 200m away from the intersections"] }
  };
  // 동네 승객 사정: [걱정 종류, 누가, 말]
  const VOICES = {
    "noeun": ["freq", ["병원 가는 할머니", "A grandma on her way to the clinic"], ["\"버스가 30분에 한 대면 진료 시간을 못 맞춰.\"", "\"If the bus comes every half hour, I'll miss my appointments.\""]],
    "yongjeon-gayang": ["freq", ["가방 멘 직장인", "An office worker with a backpack"], ["\"배차가 길어지면 터미널 시외버스 시간을 못 맞춰요.\"", "\"Longer gaps and I'll miss my intercity bus at the terminal.\""]],
    "daedeok-songchon": ["freq", ["교대 근무 아저씨", "A shift worker"], ["\"교대 시간엔 지금도 꽉 차서 두 대씩 보내. 더 줄이면 못 타.\"", "\"At shift change it's already so full I let two go by. Any fewer and I can't get on.\""]],
    "doan-gwanjeo": ["late", ["학원 끝난 고등학생", "A high schooler after cram school"], ["\"학원 끝나고 나오면 22시 40분인데, 막차가 당겨지면 걸어가야 해요.\"", "\"Class lets out at 22:40. If the last bus moves earlier, I walk home.\""]],
    "dunsan-tanbang": ["late", ["야간 근무 마친 간호사", "A nurse off a late shift"], ["\"23시에 끝나는데 막차가 당겨지면 택시비가 하루 밥값이에요.\"", "\"I finish at 23:00. An earlier last bus means a taxi fare worth a day's meals.\""]],
    "gwanpyeong-jeonmin": ["transfer", ["아이 데려다주는 아빠", "A dad dropping off his kid"], ["\"한 번 더 갈아타면 어린이집에 늦어요. 아이가 버스에서 잠들기라도 하면 끝이고.\"", "\"One more transfer and we're late for daycare. If the kid falls asleep on the bus, forget it.\""]],
    "doryong-sinseong": ["transfer", ["연구소 다니는 사람", "A research institute commuter"], ["\"직행 하나 믿고 이 동네 집을 구했어요.\"", "\"I rented here because of that one direct line.\""]],
    "wolpyeong-galma": ["access", ["휠체어 타는 청년", "A young man in a wheelchair"], ["\"저상버스 아니면 못 타요. 계단 버스는 그냥 보내야 해요.\"", "\"If it's not low-floor, I can't board. I just have to let step buses go.\""]],
    "station-market": ["access", ["유모차 끄는 엄마", "A mom with a stroller"], ["\"계단 버스 탈 때마다 남한테 유모차 들어 달라고 해야 해요.\"", "\"Every step bus, I have to ask a stranger to lift the stroller.\""]],
    "junggu-south": ["access", ["언덕 동네 어르신", "An older resident from the hill neighborhood"], ["\"무릎이 안 좋아서 계단 높은 버스는 손잡이 잡고도 못 올라.\"", "\"My knees are bad. High steps are too much even with the handrail.\""]],
    "yuseong-center": ["stop", ["장 보러 온 할아버지", "A grandpa out shopping at the market"], ["\"장날엔 짐이 한 보따리인데 정류장이 멀어지면 못 다녀.\"", "\"On market days I carry a whole bundle. A farther stop and I can't manage.\""]],
    "daeheung-eunhaeng-seonhwa": ["stop", ["상가 사장님", "A shop owner"], ["\"정류장이 횡단보도에서 멀어지면 다들 차 사이로 뛰어 건널 거야.\"", "\"Move the stop away from the crosswalk and everyone will dash between cars.\""]]
  };
  const STUDENT = [["freq", ["시험 기간 밤샘한 학생", "A student after an all-nighter"], ["\"배차 길어지면 아침 수업 지각 확정이야.\"", "\"Longer gaps and I'm late for every morning class.\""]], ["late", ["동아리 끝난 학생", "A student after club practice"], ["\"동아리 끝나면 22시 반이야. 막차 당기면 시내에서 못 돌아와.\"", "\"Practice ends at 22:30. An earlier last bus and I'm stuck in town.\""]], ["transfer", ["통학하는 대학원생", "A commuting grad student"], ["\"환승 늘면 실험 시간 맞추기 더 힘들어.\"", "\"More transfers make it harder to make my lab slots.\""]]];
  let S = { n: 0, best: 0, next: 8, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const hoodName = id => K.transit?.nameOf?.(id) || id;

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 2;
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300; };
    const inWin = c => ANY || (d() - c.from >= 5 && d() - c.from <= 12);
    const isTime = () => ANY || (wd() >= 1 && wd() <= 5 && h() >= 14 && h() < 17);
    function announce() {
      if (S.cur) return null;
      const ks = Object.keys(ITEMS).map(k => [mix("rh" + S.n + ":" + d() + k), k]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]);
      S.cur = { from: d(), items: ks, heard: [], i: 0, said: [], phase: "collect" }; save();
      K.toast?.("🗣️ " + L("시청이 시내버스 노선 개편안을 냈어요. 버스에서 승객 사정을 들어 두면 공청회에서 말할 수 있어요.", "The city posted a bus route reform plan. Listen to riders on the bus and you can speak at the hearing."));
      return S.cur;
    }
    // 내린 동네에서 승객 사정 하나. 이미 들은 건 다시 안 듦
    function hear(hood) {
      const c = S.cur; if (!c || c.phase !== "collect" || c.heard.length >= 8) return null;
      let v = VOICES[hood] ? hood : null;
      if (!v && hood !== "kaist") return null;
      if (!v) { const s = STUDENT[mix("st" + d() + c.heard.length) % STUDENT.length], id = "student:" + s[0]; if (c.heard.includes(id)) return null; c.heard.push(id); save(); return id; }
      if (c.heard.includes(v)) return null;
      c.heard.push(v); save(); return v;
    }
    const voice = id => id.startsWith("student:") ? STUDENT.find(s => "student:" + s[0] === id) : VOICES[id];
    const cur = () => S.cur;
    // k: 들은 이야기 번호(c.heard 안), -1은 넘어가기
    function speak(k) {
      const c = S.cur; if (!c || c.i >= c.items.length || (!ANY && (!near() || !isTime() || !inWin(c)))) return null;
      c.phase = "hearing";
      const item = c.items[c.i], id = k >= 0 ? c.heard[k] : null, v = id ? voice(id) : null;
      if (id && c.said.some(s => s.id === id)) return null;
      const ok = !!v && v[0] === item, local = ok && ITEMS[item].hoods.includes(id);
      c.said.push({ item, id, ok, local }); c.i++; save();
      if (c.i >= c.items.length) return end();
      return { ok, local };
    }
    function end() {
      const c = S.cur; S.cur = null; S.n++;
      const amended = c.said.filter(s => s.ok).length, local = c.said.filter(s => s.local).length, first = S.n === 1;
      S.best = Math.max(S.best, amended); S.next = d() + 40;
      S.last = { day: d(), amended, local, said: c.said }; save();
      K.clock?.advance?.(90);
      K.rpg?.addXP?.(30 + amended * 40 + local * 15, L("노선 공청회", "Route hearing"));
      K.emit("routeHearing", { amended, total: c.items.length, local, first });
      return { done: true, amended, local };
    }
    K.on("busRide", e => { if (!S.cur || e?.mode === "taxi") return; const id = hear(e?.to === "kaist" ? "kaist" : e?.to); if (!id) return; const v = voice(id); setTimeout(() => K.toast?.("🗣️ " + P(v[1]) + ": " + P(v[2])), 1200); });
    K.onFrame?.(() => { if (!S.cur && d() >= S.next && (ANY || h() >= 8)) announce(); if (S.cur && !ANY && d() - S.cur.from > 12) { S.last = { day: d(), missed: true }; S.cur = null; S.next = d() + 20; save(); } });

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "routehearing"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🗣️ 노선 개편 공청회", "🗣️ Bus route hearing")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const itemLine = k => "• " + P(ITEMS[k].t) + L(` (${CATS[k][0]}, `, ` (${CATS[k][1]}, `) + ITEMS[k].hoods.map(hoodName).join(" / ") + ")";
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const c = S.cur;
      if (!c) {
        parts.push(el("p", "sub", L(`공청회 ${S.n}번, 가장 많이 고친 항목 ${S.best}개`, `${S.n} hearings, best ${S.best} items amended`)));
        if (S.last?.missed) parts.push(el("p", null, L("지난 공청회는 놓쳤어요. 다음 개편안을 기다려요.", "You missed the last hearing. Wait for the next plan.")));
        else if (S.last) parts.push(el("p", null, L(`지난 공청회에서 ${S.last.amended}개 항목이 고쳐졌어요.`, `Last hearing: ${S.last.amended} items amended.`)));
        parts.push(el("p", null, L("시청이 개편안을 내면 알려 드려요.", "You'll hear when the city posts a new plan.")));
        return frame(parts);
      }
      if (c.i === 0) { parts.push(el("p", null, L("개편안:", "The plan:"))); for (const k of c.items) parts.push(el("p", null, itemLine(k))); }
      parts.push(el("p", "sub", L(`들은 이야기 ${c.heard.length}개`, `${c.heard.length} rider stories heard`)));
      const ready = ANY || (near() && isTime() && inWin(c));
      if (!ready) {
        const left = Math.max(0, 5 - (d() - c.from));
        parts.push(el("p", null, left ? L(`공청회는 ${left}일 뒤부터 공고 12일째까지 평일 14~17시, 둔산 시청에서. 그동안 버스를 타고 걸린 동네 사람 이야기를 들어 두세요.`, `The hearing opens in ${left} days and runs until day 12 of the notice, weekdays 14:00-17:00 at Dunsan City Hall. Ride buses to the affected neighborhoods meanwhile.`) : L("공청회 기간이에요. 평일 14~17시에 둔산 시청으로 가세요.", "The hearing is open. Go to Dunsan City Hall on a weekday, 14:00-17:00.")));
        for (const id of c.heard) { const v = voice(id); parts.push(el("p", null, `🗣️ ${P(v[1])} (${L(CATS[v[0]][0], CATS[v[0]][1])}): ${P(v[2])}`)); }
        return frame(parts);
      }
      const item = c.items[c.i];
      parts.push(el("p", null, L(`안건 ${c.i + 1}/3`, `Item ${c.i + 1}/3`)));
      parts.push(el("p", "letter", itemLine(item)));
      parts.push(el("p", null, L("누구 이야기를 전할까?", "Whose story will you bring up?")));
      c.heard.forEach((id, k) => {
        if (c.said.some(s => s.id === id)) return;
        const v = voice(id), b = btn(`${P(v[1])}: ${P(v[2])}`, () => { const z = speak(k); if (!z) return; const r = z.done ? c.said[c.said.length - 1] : z; note = r.ok ? (r.local ? L("앞줄의 공무원이 받아 적는다. \"그 동네 분 말씀이면 다시 보겠습니다.\" 이 항목은 고쳐 싣기로 했다.", "An official up front writes it down. \"If that's from someone who lives there, we'll revisit it.\" The item will be revised.") : L("고개를 끄덕이는 사람이 많다. 이 항목은 고쳐 싣기로 했다.", "Many heads nod. The item will be revised.")) : L("사회자가 \"이 안건과는 조금 다른 이야기네요\" 하고 넘어간다.", "The moderator says, \"That's a bit off this item,\" and moves on."); if (z.done) note += L(` 공청회 끝. ${z.amended}개 항목이 고쳐졌다.`, ` Hearing over. ${z.amended} items amended.`); open(); });
        b.dataset.say = k; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b);
      });
      const skip = btn(L("이 안건은 듣기만 하기", "Just listen on this one"), () => { const z = speak(-1); if (z?.done) note = L(`공청회 끝. ${z.amended}개 항목이 고쳐졌다.`, `Hearing over. ${z.amended} items amended.`); open(); }); skip.dataset.say = "-1"; parts.push(skip);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null;
      const ready = ANY || (near() && isTime() && inWin(c));
      if (ready) return { ic: "🗣️", color: "#c9a0dc", t: L("노선 공청회 발언", "Speak at the route hearing"), m: L(`들은 이야기 ${c.heard.length}개`, `${c.heard.length} stories`), go: open, urgent: true };
      return { ic: "🗣️", color: "#c9a0dc", t: L("노선 개편안: 승객 이야기 듣기", "Route plan: hear riders out"), m: L(`${c.heard.length}개, 공청회는 둔산 시청`, `${c.heard.length} so far, hearing at Dunsan City Hall`), go: open, later: true };
    });
    K.routeHearing = { open, announce, hear, speak, cur, ITEMS, VOICES, get state() { return S; } };
  });
})();