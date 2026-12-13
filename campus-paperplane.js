/* campus-paperplane.js: ✈️ 풍동 종이비행기. '풍동 실험실 연구원'(windtunnel)과 친한 사이(우정 2단계)가 되고 열이레가 지나면, 선배가 "바람은 모양이 틀리면 바로 알려 줘"라며 풍동에 종이비행기를 넣어 보자고 한다. 한 번만.
   - 평일 10~18시 캠퍼스(풍동실험실 W10 카드 단추도). 날개(넓은, 좁은, 삼각), 코 클립(0~2개), 꼬리 접기(평평, 살짝 위, 많이 위)를 고른다.
   - 풍동 시험 세 번: 날린 거리와 바람이 알려 주는 한 줄(코가 가볍다, 꼬리가 평평하다 등)을 보고 고친다.
   - 마지막 한 번은 잔디밭에서 진짜로 던진다. 선배 우정 +4(24m 이상 +1, 32m면 +1 더), 가방에 그 비행기.
   이벤트 paperPlane {step: ask|test|throw, m, best}  why "paperplane"
   API: KRPG.paperPlane = {open(), offer(), test(w,n,t), fly(w,n,t), dist(w,n,t), state}  저장 "kaist.paperplane.v1"  끄기 ?paperplane=0, 시험 ?paperplaneany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]paperplane=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.paperplane.v1", ANY = /[?&]paperplaneany=1\b/.test(location.search), WHO = "windtunnel", CODE = "W10", TESTS = 3;
  const WINGS = [["🪁", ["넓은 날개", "Wide wings"]], ["🗡️", ["좁은 날개", "Narrow wings"]], ["🔺", ["삼각 날개", "Delta wings"]]];
  const NOSES = [["0️⃣", ["클립 없음", "No clip"]], ["📎", ["클립 하나", "One clip"]], ["🖇️", ["클립 둘", "Two clips"]]];
  const TAILS = [["➖", ["꼬리 평평", "Flat tail"]], ["↗️", ["꼬리 살짝 위", "Tail slightly up"]], ["⤴️", ["꼬리 많이 위", "Tail way up"]]];
  const WV = [4, 6, 8], IDEAL = [2, 1, 1], TV = [2, 6, 0];
  const dist = (w, n, t) => { const dn = Math.abs(n - IDEAL[w]); return 10 + WV[w] + (dn === 0 ? 8 : dn === 1 ? 3 : -2) + TV[t]; };
  // 바람이 알려 주는 한 줄: 가장 큰 문제부터
  const tell = (w, n, t) => {
    if (n < IDEAL[w]) return ["코가 가벼워서 앞이 들리더니 멈칫, 뚝 떨어진다.", "The nose is too light; it pitches up, stalls, and drops."];
    if (n > IDEAL[w]) return ["코가 무거워서 금방 고개를 처박는다.", "The nose is too heavy; it dives right away."];
    if (t === 2) return ["꼬리가 너무 들려 위로 솟다가 제자리에 멈춘다.", "The tail's too high; it climbs, then hangs in place."];
    if (t === 0) return ["꼬리가 평평해서 조금씩 가라앉는다.", "With a flat tail it slowly sinks."];
    if (w === 0) return ["넓은 날개는 오래 뜨지만 바람을 너무 많이 받는다.", "Wide wings float long but catch too much air."];
    if (w === 1) return ["좁은 날개, 곧게 간다. 조금 더 날카로워도 되겠다.", "Narrow wings fly straight. Could be a bit sharper."];
    return ["바람이 아무 말도 안 한다. 그게 칭찬이다.", "The wind says nothing at all. That's the compliment."];
  };
  let S = { at: -1, tests: [], done: false, m: 0, plane: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 2;
    const nm = () => K.specials?.info?.(WHO)?.name || L("풍동 실험실 연구원", "the wind tunnel researcher"), emo = () => K.specials?.info?.(WHO)?.emoji || "🌬️";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const active = () => S.at >= 0 && !S.done;
    const can = () => active() && ready() && onCampus() && (ANY || (wd() >= 1 && wd() <= 5 && h() >= 10 && h() < 18));
    const ok3 = (w, n, t) => WINGS[w] && NOSES[n] && TAILS[t];
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && S.plane && !I.plane_wind) { const [w, n, t] = S.plane; I.plane_wind = { ic: "✈️", n: [`${S.m}m 종이비행기`, `${S.m} m paper plane`], price: 0, buff: 10, d: [`${P(WINGS[w][1])}, ${P(NOSES[n][1])}, ${P(TAILS[t][1])}. 풍동 선배와 바람에게 물어 가며 접었다. 들고 있으면 10분 동안 XP +10%.`, `${P(WINGS[w][1])}, ${P(NOSES[n][1]).toLowerCase()}, ${P(TAILS[t][1]).toLowerCase()}. Folded by asking the wind, with the wind tunnel researcher. Holding it gives +10% XP for 10 min.`] }; } };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"풍동 비는 시간에 종이비행기 넣어 볼래? 바람은 모양이 틀리면 바로 말해 줘. 평일 낮에.\"", "\"Want to put a paper plane in the wind tunnel while it's free? Wind tells you straight away when the shape is wrong. Weekday daytime.\""));
      K.emit("paperPlane", { step: "ask" });
      return true;
    }
    function test(w, n, t) {
      if (!can() || S.tests.length >= TESTS || !ok3(w, n, t)) return null;
      const m = dist(w, n, t); S.tests.push([w, n, t, m]); save();
      K.emit("paperPlane", { step: "test", m });
      return { m, tell: tell(w, n, t), left: TESTS - S.tests.length };
    }
    function fly(w, n, t) {
      if (!can() || !ok3(w, n, t)) return null;
      const m = dist(w, n, t);
      S.done = true; S.m = m; S.plane = [w, n, t]; save();
      reg(); K.bag?.add?.("plane_wind", 1);
      K.bonds?.add?.(WHO, 4 + (m >= 24 ? 1 : 0) + (m >= 32 ? 1 : 0), "paperplane");
      K.rpg?.addXP?.(25 + m, L("풍동 종이비행기", "Wind tunnel paper plane"));
      K.life?.add?.("fun", 12); K.clock?.advance?.(50);
      K.emit("paperPlane", { step: "throw", m, best: m >= 32 });
      return { m };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 17 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      return { ic: "✈️", color: "#4fc3f7", t: L("풍동 종이비행기", "Wind tunnel paper plane"), m: L(`평일 10~18시 캠퍼스, 시험 ${S.tests.length}/${TESTS}`, `Weekdays 10:00-18:00 on campus, tests ${S.tests.length}/${TESTS}`), go: can() ? () => open() : undefined, later: !can() };
    });
    let dialog = null, cur = [0, 0, 0], note = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "paperplane"; document.body.append(dialog); }
      const parts = [el("h2", null, L("✈️ 풍동 종이비행기", "✈️ Wind tunnel paper plane"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => { note = null; dialog.close(); })); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L(`잔디밭에서 ${S.m}m 날았어요. 비행기는 가방에.`, `It flew ${S.m} m over the lawn. The plane is in your bag.`))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("풍동 선배와 더 친해지면 바람을 빌려줄지도 몰라요.", "Get closer to the wind tunnel researcher and they might lend you some wind."))); return fin(); }
      if (!can()) { parts.push(el("p", null, L("평일 10~18시에 캠퍼스에서 만나요.", "Meet on campus on a weekday, 10:00-18:00."))); return fin(); }
      parts.push(el("p", "say", `${emo()} ${nm()}: ${L("\"접어서 넣어 봐. 바람이 뭐라 하는지 들어 보고 고치면 돼.\"", "\"Fold it and put it in. Listen to what the wind says, then fix it.\"")}`));
      if (S.tests.length) { const lst = el("p", "sub"); lst.textContent = S.tests.map((x, i) => `${i + 1}) ${WINGS[x[0]][0]}${NOSES[x[1]][0]}${TAILS[x[2]][0]} ${x[3]}m`).join("  "); parts.push(lst); }
      if (note) parts.push(note);
      const rowOf = (arr, k, key) => { const r = el("div"); r.style.cssText = "display:flex;gap:4px;flex-wrap:wrap;margin:4px 0"; arr.forEach((a, i) => { const b = btn(`${a[0]} ${P(a[1])}`, () => { cur[k] = i; note = null; open(); }); b.dataset[key] = i; if (cur[k] === i) b.style.outline = "2px solid #ffd166"; r.append(b); }); return r; };
      parts.push(rowOf(WINGS, 0, "wing"), rowOf(NOSES, 1, "nose"), rowOf(TAILS, 2, "tail"));
      const go = el("div"); go.style.cssText = "display:flex;gap:6px;margin-top:6px";
      if (S.tests.length < TESTS) { const b = btn(L(`🌬️ 풍동에 넣기 (${TESTS - S.tests.length}번 남음)`, `🌬️ Into the tunnel (${TESTS - S.tests.length} left)`), () => { const r = test(...cur); if (!r) return open(); note = el("p", "say"); note.id = "paperplane-note"; note.textContent = `🌬️ ${r.m}m. ${P(r.tell)}`; open(); }); b.id = "paperplane-test"; go.append(b); }
      const f = btn(L("🌿 잔디밭에서 진짜로 던지기", "🌿 Throw it for real on the lawn"), () => {
        const r = fly(...cur); if (!r) return open();
        const p = el("div"); p.id = "paperplane-done";
        p.append(el("p", null, L(`손을 떠난 비행기가 잔디 위로 ${r.m}m.`, `The plane leaves your hand and glides ${r.m} m over the grass.`)), el("p", "say", `${emo()} ${nm()}: ${r.m >= 32 ? L("\"바람이 아무 말도 안 했지? 완벽하다는 뜻이야. 너처럼.\"", "\"The wind said nothing, right? That means perfect. Like you.\"") : r.m >= 24 ? L("\"좋다. 바람한테 혼나면서 배운 비행기가 제일 멀리 가.\"", "\"Nice. Planes that learn by getting scolded by the wind go farthest.\"") : L("\"괜찮아. 넘어지지 않고 날았잖아. 그거면 돼.\"", "\"It's fine. It flew without crashing. That's enough.\"")}`));
        open(p);
      }); f.id = "paperplane-fly"; go.append(f);
      parts.push(go);
      fin();
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !active()) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#paperplane-card")?.remove();
      const box = el("div", "fact"); box.id = "paperplane-card";
      const b = el("button", null, L("✈️ 풍동에 종이비행기 넣기", "✈️ Paper plane in the wind tunnel")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); row.before(box);
    });
    K.paperPlane = { open, offer, test, fly, dist, get state() { return S; } };
  });
})();
