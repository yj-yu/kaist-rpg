/* campus-centrifuge.js: 🎡 지오센트리퓨지 실험 보조. 월요일 13~17시, 지오센트리퓨지 실험동(W16) 건물 카드에서 주마다 한 번.
   - 흙으로 만든 작은 모형(제방, 옹벽)을 원심기로 돌려 실제 크기처럼 무겁게 만든다. 실험 둘, 실험마다 세 가지를 정한다.
     1) 회전수(rpm): 원심 가속도 N = (2π rpm / 60)^2 x r / 9.81 이 필요한 배수(실물 높이 / 모형 높이) 이상, 그 1.2배 이하.
     2) 균형추: 모형 상자(질량 M, 반지름 5m)와 반대쪽 팔(반지름 4.5m)의 돌림힘이 맞게, 추 판(10, 50, 100, 200kg)을 더해 M x 5 / 4.5 의 2% 안.
     3) 시간: 압밀(흙이 눌려 가라앉는 것)은 모형에서 N^2 배 빨라진다. 실물 몇 년이 모형에서 얼마인지.
   - 맞힌 것마다 별 하나(실험 둘, 별 여섯까지). 일당 14,000원 + 별마다 1,000원.
   - 친구(우정 1단계)와 오면 균형추 계산을 같이 해 목표 무게를 알려 준다(why centrifuge, 우정 +2, 별 여섯이면 +3).
   이벤트 centrifuge {stars, friend, first}
   API: KRPG.centrifuge = {open(), start(friend), setRpm(r), plate(w, d), lockWeight(), pickTime(k), cur(), gOf, make, state}  저장 "kaist.centrifuge.v1"  끄기 ?centrifuge=0, 시험 ?centrifugeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]centrifuge=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.centrifuge.v1", ANY = /[?&]centrifugeany=1\b/.test(location.search), CODE = "W16", R0 = 5, RC = 4.5;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const RPMS = []; for (let r = 60; r <= 200; r += 10) RPMS.push(r);
  const gOf = rpm => Math.round(((2 * Math.PI * rpm / 60) ** 2) * R0 / 9.81 * 10) / 10;
  const MODELS = [["강둑 제방", "River levee"], ["옹벽", "Retaining wall"], ["터널 위 흙", "Soil over a tunnel"], ["말뚝 기초", "Pile foundation"]];
  const PLATES = [10, 50, 100, 200];
  function make(seed) {
    let v = mix("cf" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (let t = 0; t < 400 && out.length < 2; t++) {
      const H = 10 + R(31), h = [0.3, 0.4, 0.5][R(3)], need = H / h;
      const ok = RPMS.filter(r => gOf(r) >= need && gOf(r) <= need * 1.2); if (!ok.length || gOf(RPMS[RPMS.length - 1]) < need) continue;
      const M = 250 + R(11) * 50, target = M * R0 / RC;
      const yrs = [5, 10, 20, 30][R(4)];
      out.push({ m: out.length ? (out[0].m + 1 + R(3)) % 4 : R(4), H, h, need: Math.round(need * 10) / 10, M, target: Math.round(target), yrs });
    }
    return out.length === 2 ? out : null;
  }
  // 시간 보기: 정답 N^2 로 나눈 값, 틀린 둘은 N 으로 나눈 값과 그대로
  function timeOpts(e, N) {
    const hrs = y => y * 365 * 24, fmt = hh => hh >= 48 ? [`${Math.round(hh / 24)}일`, `${Math.round(hh / 24)} days`] : hh >= 1 ? [`${Math.round(hh * 10) / 10}시간`, `${Math.round(hh * 10) / 10} hours`] : [`${Math.round(hh * 60)}분`, `${Math.round(hh * 60)} minutes`];
    return [fmt(hrs(e.yrs) / (N * N)), fmt(hrs(e.yrs) / N), [`${e.yrs}년 그대로`, `Still ${e.yrs} years`]];
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ex = make(wk()); if (!ex) return null;
      S.cur = { ex, i: 0, step: "rpm", rpm: null, plates: { 10: 0, 50: 0, 100: 0, 200: 0 }, stars: 0, friend, order: [0, 1, 2] };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const E = () => S.cur.ex[S.cur.i];
    function setRpm(r) {
      const c = S.cur; if (!c || c.step !== "rpm" || !RPMS.includes(r)) return null;
      const g = gOf(r), e = E(), ok = g >= e.need && g <= e.need * 1.2; if (ok) c.stars++;
      c.rpm = r; c.step = "weight"; save(); return { ok, g };
    }
    const wsum = c => PLATES.reduce((a, w) => a + w * c.plates[w], 0);
    function plate(w, dlt) { const c = S.cur; if (!c || c.step !== "weight" || !PLATES.includes(w)) return null; c.plates[w] = Math.max(0, Math.min(9, c.plates[w] + dlt)); save(); return wsum(c); }
    function lockWeight() {
      const c = S.cur; if (!c || c.step !== "weight") return null;
      const e = E(), s = wsum(c), ok = Math.abs(s - e.M * R0 / RC) <= e.M * R0 / RC * 0.02; if (ok) c.stars++;
      const v = mix("cft" + c.i + e.M); c.order = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = (v >>> (i * 3)) % (i + 1); [c.order[i], c.order[j]] = [c.order[j], c.order[i]]; }
      c.step = "time"; K.clock?.advance?.(20); save(); return { ok, s };
    }
    function pickTime(k) {
      const c = S.cur; if (!c || c.step !== "time" || !(k >= 0 && k < 3)) return null;
      const ok = k === 0; if (ok) c.stars++;
      c.i++; c.step = "rpm"; c.rpm = null; c.plates = { 10: 0, 50: 0, 100: 0, 200: 0 }; K.clock?.advance?.(40);
      const res = { ok };
      if (c.i >= c.ex.length) { res.end = finish(); return res; }
      save(); return res;
    }
    function finish() {
      const c = S.cur, pay = 14000 + 1000 * c.stars; S.cur = null; S.n++; S.stars += c.stars; S.earned += pay;
      S.last = { day: d(), stars: c.stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("지오센트리퓨지 실험 보조", "Geo-centrifuge lab assistant"));
      if (c.friend) K.bonds?.add?.(c.friend, c.stars === 6 ? 3 : 2, "centrifuge");
      K.rpg?.addXP?.(25 + c.stars * 6, L("지오센트리퓨지 실험 보조", "Geo-centrifuge lab assistant"));
      K.emit("centrifuge", { stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "centrifuge"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🎡 지오센트리퓨지 실험 보조", "🎡 Geo-centrifuge lab assistant")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const e = E();
        parts.push(el("p", "sub", L(`실험 ${c.i + 1}/2: ${T(MODELS[e.m])}. 별 ${c.stars}개`, `Run ${c.i + 1}/2: ${T(MODELS[e.m])}. ${c.stars} stars`)));
        const memo = el("div", "letter");
        memo.append(el("div", null, L(`실물 높이 ${e.H}m, 모형 상자 높이 ${e.h}m. 상자 질량 ${e.M}kg(반지름 5m), 균형추 팔 반지름 4.5m.`, `Real height ${e.H}m, model box ${e.h}m tall. Box mass ${e.M}kg at 5m radius, counterweight arm at 4.5m.`)));
        parts.push(memo);
        if (c.step === "rpm") {
          parts.push(el("p", "sub", L("1) 회전수 고르기: 원심 가속도가 실물/모형 배수 이상, 그 1.2배 이하. 너무 세게 돌리면 모형이 먼저 무너져요.", "1) Pick rpm: g-level at least real/model ratio, but no more than 1.2x that. Spin too hard and the model fails early.")));
          const r = el("div", "row");
          RPMS.forEach(rpm => { const b = btn(`${rpm}rpm (${gOf(rpm)}g)`, () => { const z = setRpm(rpm); if (!z) return; note = z.ok ? L(`${z.g}g. 박사과정 선배: "딱 좋아요."`, `${z.g}g. PhD student: "Just right."`) : L(`${z.g}g. 선배: "필요한 건 ${e.need}g쯤이었어요."`, `${z.g}g. PhD student: "We needed about ${e.need}g."`); open(); }); b.dataset.rpm = rpm; r.append(b); });
          parts.push(r);
        } else if (c.step === "weight") {
          parts.push(el("p", "sub", L(`2) 균형추 맞추기: 상자 질량 x 5m = 추 x 4.5m. 지금 추 ${wsum(c)}kg`, `2) Balance: box mass x 5m = counterweight x 4.5m. Counterweight now ${wsum(c)}kg`)));
          if (c.friend) parts.push(el("p", "letter", L(`${nm(c.friend)}: "${e.M} 곱하기 5 나누기 4.5면... ${e.target}kg쯤이야."`, `${nm(c.friend)}: "${e.M} times 5 over 4.5... about ${e.target}kg."`)));
          PLATES.forEach(w => { const r = el("div", "row"); r.append(el("span", null, `${w}kg x ${c.plates[w]}`)); const m = btn("−", () => { plate(w, -1); open(); }); m.dataset.plate = w + ":-1"; const p = btn("+", () => { plate(w, 1); open(); }); p.dataset.plate = w + ":1"; r.append(m, p); parts.push(r); });
          const go = btn(L("🔩 추 고정", "🔩 Lock counterweight"), () => { const z = lockWeight(); if (!z) return; note = z.ok ? L("팔이 수평을 잡았다. 소음 없이 돌기 시작한다.", "The arm levels out. It spins up quietly.") : L(`진동 경보가 울렸다. 맞는 무게는 ${e.target}kg쯤이었다. 선배가 고쳐 달았다.`, `The vibration alarm sounded. It should have been about ${e.target}kg. The PhD student fixed it.`); open(); }); go.dataset.go = "lock"; parts.push(go);
        } else {
          const N = gOf(c.rpm), opts = timeOpts(e, N);
          parts.push(el("p", "sub", L(`3) 실물에서 ${e.yrs}년 걸려 가라앉을 흙은, ${N}g 모형에서 얼마나 걸릴까? (압밀 시간은 N^2 배 빨라져요)`, `3) Soil that takes ${e.yrs} years to settle in reality: how long in the ${N}g model? (Consolidation runs N^2 times faster)`)));
          const r = el("div", "row");
          c.order.forEach(k => { const b = btn(T(opts[k]), () => { const z = pickTime(k); if (!z) return; note = z.ok ? L("맞았다. 선배: \"그래서 원심기를 쓰는 거예요. 몇 년을 하루 만에.\"", "Right. PhD student: \"That's why we use a centrifuge. Years in a day.\"") : L(`아쉽다. 정답은 ${T(opts[0])}.`, `Not quite. It was ${T(opts[0])}.`); if (z.end) note += " " + L(`실험이 끝났다. 별 ${z.end.stars}개, 일당 ${z.end.pay.toLocaleString()}원.`, `Runs done. ${z.end.stars} stars, pay ₩${z.end.pay.toLocaleString()}.`); open(); }); b.dataset.time = k; r.append(b); });
          parts.push(r);
        }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ₩${S.earned.toLocaleString()} earned`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 13~17시, 지오센트리퓨지 실험동에서 흙 모형 원심 실험 보조를 구해요.", "Mondays 13:00-17:00, the geo-centrifuge lab hires help with soil model spin tests."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 실험은 끝났어요. 귀에 아직 웅웅 소리가 남아 있다.", "This week's runs are done. Your ears still hum."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("실험은 13~17시예요.", "Runs are 13:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L("박사과정 선배: \"작은 흙 모형도 수십 g로 돌리면 실물처럼 무거워져요. 회전수, 균형추, 시간 계산만 잘 도와주면 돼요.\"", "PhD student: \"Spin a small soil model at tens of g and it behaves like the real thing. Just help with rpm, counterweight, and timing.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🎡 실험 들어가기", "🎡 Start the runs"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#centrifuge-card")?.remove();
      const box = el("div", "fact"); box.id = "centrifuge-card";
      const b = btn(L("🎡 원심 실험 보조", "🎡 Centrifuge lab job"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🎡", color: "#a8a29e", t: L("원심 실험 보조 중", "At the centrifuge lab"), m: L(`실험 ${S.cur.i + 1}/2`, `Run ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🎡", color: "#a8a29e", t: L("지오센트리퓨지 실험 보조", "Geo-centrifuge lab job"), m: L("월 13~17시, W16", "Mon 13:00-17:00, W16"), go: open, later: h() < 11 };
    });
    K.centrifuge = { open, start, setRpm, plate, lockWeight, pickTime, cur, gOf, make, timeOpts, RPMS, get state() { return S; } };
  });
})();
