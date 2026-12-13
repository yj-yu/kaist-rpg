/* campus-routeadvice.js: 🗺️ 어떻게 가? 친구(우정 1단계 이상)가 가끔 "거기 뭐 타고 가?" 하고 묻는다. 시내버스, 도시철도, 타슈, 택시 가운데 조건에 맞는 걸 알려 준다.
   - 9~22시, 지난 질문 뒤 사흘 넘게 지나면 셋에 하나꼴로 문자(알림, 목표판 줄). 그날 안에 답해야 한다.
   - 조건: 제일 싸게, 제일 빨리, 만 원 안에서 제일 빨리. 질문 시각이 밤 11시 반 넘으면 버스와 타슈는 끊겼다고 친다(도시철도는 자정까지). 비 오는 날 묻는 건 타슈 빼고.
   - 계산(게임 어림): 버스 거리 4km 미만 1,500원, 넘으면 2,000원, 시속 20km + 기다림 10분. 도시철도는 두 동네 다 역이 있을 때만, 1,400원, 역 사이 2분 + 6분.
     타슈 7km 안, 0원(1시간 안), 시속 12km. 택시 campus-taxi 요금, 분당 500m + 3분.
   - 맞히면 정 +1(why "routeadvice"), 틀리면 친구가 나중에 어땠는지 알려 준다(벌 없음). 맞힌 수로 칭호.
   이벤트 routeAdvice {friend, ok, mode, best, kind}
   API: KRPG.routeAdvice = {open(), ask(id, req), answer(mode), plan(req), cur(), state}  저장 "kaist.routeadvice.v1"  끄기 ?routeadvice=0, 시험 ?routeadviceany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]routeadvice=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.routeadvice.v1", ANY = /[?&]routeadviceany=1\b/.test(location.search);
  const MODES = { bus: ["🚌", ["시내버스", "City bus"]], subway: ["🚇", ["도시철도", "Subway"]], tashu: ["🚲", ["타슈", "Tashu bike"]], taxi: ["🚕", ["택시", "Taxi"]] };
  const KINDS = { cheap: ["제일 싸게", "as cheap as possible"], fast: ["제일 빨리", "as fast as possible"], budget: ["만 원 안에서 제일 빨리", "fastest under ₩10,000"] };
  let S = { cur: null, last: -99, n: 0, ok: 0, tryDay: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const won = n => n.toLocaleString("en-US");

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const place = id => id === "kaist" ? K.transit?.HOME : (K.transit?.places?.() || []).find(p => p.id === id);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const LINE = () => K.subway?.LINE || [];
    const sidx = id => LINE().findIndex(s => s[2] === id);
    const taxiFare = m => K.taxi?.fare ? K.taxi.fare(m) : 4300 + Math.max(0, Math.ceil((m - 1600) / 132)) * 100;
    // req {from, to, kind, hm (분, 질문 시각), rain}
    function plan(req) {
      const a = place(req.from), b = place(req.to); if (!a || b == null) return null;
      const m = Math.hypot(a.x - b.x, a.z - b.z), late = req.hm >= 23 * 60 + 30 || req.hm < 5 * 60 + 30, midnight = req.hm >= 24 * 60 || req.hm < 5 * 60 + 30;
      const out = {};
      if (!late) out.bus = { cost: m < 4000 ? 1500 : 2000, min: Math.round(m / 1000 * 3 + 10) };
      const i = sidx(req.from), j = sidx(req.to);
      if (i >= 0 && j >= 0 && !midnight) out.subway = { cost: 1400, min: Math.abs(i - j) * 2 + 6 };
      if (!late && !req.rain && m <= 7000) out.tashu = { cost: 0, min: Math.round(m / 200) };
      out.taxi = { cost: taxiFare(m), min: Math.round(m / 500 + 3) };
      const ok = Object.keys(out).filter(k => req.kind !== "budget" || out[k].cost <= 10000);
      const key = k => req.kind === "cheap" ? out[k].cost * 1000 + out[k].min : out[k].min * 100000 + out[k].cost;
      const bestV = Math.min(...ok.map(key));
      return { m: Math.round(m), opts: out, best: ok.filter(k => key(k) === bestV) };
    }
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
    function ask(id, req) {
      if (S.cur) return null;
      const fs = friends(); const f = id ? fs.find(s => s.id === id) : fs[mix("ra:" + d()) % (fs.length || 1)];
      if (!f) return null;
      const ids = ["kaist", ...(K.transit?.places?.() || []).map(p => p.id)];
      if (ids.length < 3) return null;
      const seed = "rq:" + d() + f.id;
      let from = req?.from, to = req?.to;
      if (!from) { from = ids[mix(seed + "f") % ids.length]; to = ids.filter(x => x !== from)[mix(seed + "t") % (ids.length - 1)]; }
      const kind = req?.kind || Object.keys(KINDS)[mix(seed + "k") % 3];
      const hm = req?.hm ?? (mix(seed + "h") % 5 === 0 ? 23 * 60 + 40 : (h() + 1) * 60);
      const rain = req?.rain ?? K.weather?.kind === "rain";
      const r = { from, to, kind, hm, rain };
      if (!plan(r)) return null;
      S.cur = { id: f.id, req: r, day: d() }; save();
      K.toast?.("🗺️ " + L(`${nm(f.id)}: "${pname(from)}에서 ${pname(to)}까지 뭐 타고 가? ${KINDS[kind][0]}!"`, `${nm(f.id)}: "How do I get from ${pname(from)} to ${pname(to)}? ${KINDS[kind][1]}!"`), true);
      K.refreshGoals?.();
      return S.cur;
    }
    function answer(mode) {
      const c = S.cur; if (!c || !MODES[mode]) return null;
      const p = plan(c.req); if (!p || !p.opts[mode]) return null;
      const ok = p.best.includes(mode);
      S.cur = null; S.n++; S.last = d(); if (ok) S.ok++; save();
      if (ok) { K.bonds?.add?.(c.id, 1, "routeadvice"); K.rpg?.addXP?.(20, L("길 알려 주기", "Giving directions")); }
      else K.rpg?.addXP?.(5, L("길 알려 주기", "Giving directions"));
      K.emit("routeAdvice", { friend: c.id, ok, mode, best: p.best[0], kind: c.req.kind });
      K.refreshGoals?.();
      return { ok, p, mode, id: c.id };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 5) return; tick = 0;
      if (S.cur) { if (S.cur.day !== d()) { S.cur = null; save(); K.refreshGoals?.(); } return; }
      if (ANY || h() < 9 || h() >= 22 || d() - S.last <= 3 || S.tryDay === d()) return;
      S.tryDay = d(); save();
      if (mix("rao:" + d()) % 3 === 0) ask();
    });
    (K.goalHooks = K.goalHooks || []).push(() => S.cur ? { ic: "🗺️", color: "#4f9d8d", t: L("뭐 타고 가?", "How do I get there?"), m: L(`${nm(S.cur.id)}에게 오늘 안에 답장`, `Reply to ${nm(S.cur.id)} today`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "routeadvice"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🗺️ 뭐 타고 가?", "🗺️ How do I get there?")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const hmText = hm => `${String(Math.floor(hm / 60) % 24).padStart(2, "0")}:${String(hm % 60).padStart(2, "0")}`;
    function open(msg) {
      const parts = []; if (msg) { const p = el("div"); p.id = "routeadvice-say"; for (const m of [].concat(msg)) p.append(el("p", "say", m)); parts.push(p); }
      parts.push(el("p", "sub", L(`알려 준 길 ${S.n}번, 딱 맞은 답 ${S.ok}번`, `${S.n} answers, ${S.ok} spot on`)));
      const c = S.cur;
      if (!c) { if (!msg) parts.push(el("p", null, L("친구들이 가끔 어떻게 가는지 물어봐요. 버스, 도시철도, 타슈, 택시를 잘 알아 두세요.", "Friends sometimes ask how to get somewhere. Know your buses, subway, Tashu and taxis."))); return frame(parts); }
      const r = c.req, n = nm(c.id);
      parts.push(el("p", null, L(`${n}: "${pname(r.from)}에서 ${pname(r.to)}까지 ${hmText(r.hm)}쯤 출발이야. ${KINDS[r.kind][0]} 가고 싶어!"`, `${n}: "Leaving ${pname(r.from)} for ${pname(r.to)} around ${hmText(r.hm)}. I want to go ${KINDS[r.kind][1]}!"`)));
      if (r.rain) parts.push(el("p", "sub", L("☔ 오늘 비가 온다.", "☔ It's raining today.")));
      for (const k of Object.keys(MODES)) {
        const b = btn(`${MODES[k][0]} ${P(MODES[k][1])}`, () => {
          const p = plan(r); if (!p.opts[k]) return open(k === "subway" ? L("거기엔 도시철도역이 없거나 끊긴 시간이다.", "No subway there, or it's stopped running.") : k === "tashu" ? L("타슈는 7km 안, 비 안 올 때, 밤 11시 반 전까지만.", "Tashu: within 7 km, no rain, before 23:30.") : L("버스가 끊긴 시간이다.", "The buses have stopped."));
          const res = answer(k); if (!res) return open();
          const o = p.opts[k], best = p.best[0], bo = p.opts[best];
          open([res.ok ? L(`${n}: "${P(MODES[k][1])} 탔더니 ${o.min}분, ${won(o.cost)}원! 역시 너한테 물어보길 잘했다."`, `${n}: "Took the ${P(MODES[k][1]).toLowerCase()}: ${o.min} min, ₩${won(o.cost)}! Glad I asked you."`) : L(`${n}: "${P(MODES[k][1])} 타니까 ${o.min}분, ${won(o.cost)}원 들었어. 나중에 보니 ${jo(P(MODES[best][1]), "이", "가")} ${bo.min}분, ${won(bo.cost)}원이더라."`, `${n}: "The ${P(MODES[k][1]).toLowerCase()} took ${o.min} min and ₩${won(o.cost)}. Turns out the ${P(MODES[best][1]).toLowerCase()} was ${bo.min} min, ₩${won(bo.cost)}."`), L(`거리 약 ${(p.m / 1000).toFixed(1)}km`, `About ${(p.m / 1000).toFixed(1)} km`)]);
        });
        b.dataset.mode = k; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b);
      }
      parts.push(el("p", "sub", L("어림 규칙: 버스 1,500원(4km 넘으면 2,000원), 도시철도 1,400원(두 곳 다 역이 있을 때), 타슈 7km 안 무료, 택시 기본 4,300원.", "Rough rules: bus ₩1,500 (₩2,000 over 4 km), subway ₩1,400 (both ends need a station), Tashu free within 7 km, taxi from ₩4,300.")));
      frame(parts);
    }
    K.routeAdvice = { open, ask, answer, plan, cur: () => S.cur, get state() { return S; } };
  });
})();
