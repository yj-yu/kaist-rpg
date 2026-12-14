/* campus-pvarray.js: ☀️ 옥상 태양광 배선. 토요일 10~14시, 에너지환경연구센터(N28) 건물 카드에서 주마다 한 번.
   - 연구센터 연구원이 학교 건물 옥상 태양광 설계를 맡긴다. 옥상 둘, 옥상마다 직렬 장수(s)와 줄 수(p)를 정한다.
     동작 전압 s x Vmp 가 인버터 추적 구간(MPPT) 안이어야 발전한다. 줄 전류 p x Imp 가 입력 한계를 넘으면 남는 전력은 버려진다.
     겨울 새벽(-10°C)에는 개방 전압이 25°C보다 10.5% 오른다. s x Voc x 1.105 가 인버터 최대 전압을 넘으면 인버터가 망가진다(발전 0).
   - 장수 s x p 는 옥상에 놓을 수 있는 판 수 이하. 최대 출력이면 별 둘, 90% 이상이면 별 하나(옥상 둘, 별 넷까지).
   - 일당 15,000원 + 별마다 1,500원.
   - 친구(우정 1단계)와 오면 겨울 새벽 개방 전압을 대신 계산해 준다(why pvArray, 우정 +2, 별 넷이면 +3).
   이벤트 pvArray {stars, friend, first}
   API: KRPG.pvArray = {open(), start(friend), setS(n), setP(n), wire(), cur(), power, best, make, state}  저장 "kaist.pvarray.v1"  끄기 ?pvarray=0, 시험 ?pvarrayany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]pvarray=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.pvarray.v1", ANY = /[?&]pvarrayany=1\b/.test(location.search), CODE = "N28", COLD = 1.105;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const ROOFS = [["학생회관 옥상", "Student center roof"], ["도서관 옥상", "Library roof"], ["체육관 옥상", "Gym roof"], ["기숙사 옥상", "Dorm roof"], ["연구동 주차장 지붕", "Lab parking canopy"]];
  // 출력(W). 전압이 구간 밖이면 0, 추운 날 최대 전압을 넘으면 0(고장), 전류가 넘치면 한계에서 잘림.
  function power(r, s, p) {
    if (!(s >= 1 && p >= 1) || s * p > r.n) return 0;
    const v = s * r.vmp; if (v < r.lo || v > r.hi) return 0;
    if (s * r.voc * COLD > r.vmax) return 0;
    return Math.round(v * Math.min(p * r.imp, r.imax));
  }
  function best(r) { let b = { w: 0, s: 0, p: 0 }; for (let s = 1; s <= r.n; s++) for (let p = 1; s * p <= r.n; p++) { const w = power(r, s, p); if (w > b.w) b = { w, s, p }; } return b; }
  // 추위를 빼고 고른 답: 구간 안에서 가장 센 조합
  function naive(r) { let b = { w: 0, s: 0, p: 0 }; for (let s = 1; s <= r.n; s++) for (let p = 1; s * p <= r.n; p++) { const v = s * r.vmp; if (v < r.lo || v > r.hi) continue; const w = Math.round(v * Math.min(p * r.imp, r.imax)); if (w > b.w) b = { w, s, p }; } return b; }
  function make(seed) {
    let v = mix("pv" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (let t = 0; t < 600 && out.length < 2; t++) {
      const vmp = 30 + R(12), imp = 9 + R(5) * 0.5, voc = Math.round(vmp * (1.17 + R(5) * 0.01) * 10) / 10;
      const lo = 150 + R(8) * 10, hi = lo + 200 + R(10) * 20, vmax = Math.round(hi * (1.02 + R(8) * 0.01) / 10) * 10, imax = 15 + R(6) * 5, n = 12 + R(13);
      const r = { roof: out.length ? (out[0].roof + 1 + R(4)) % 5 : R(5), vmp, imp, voc, lo, hi, vmax, imax, n };
      const b = best(r), nv = naive(r);
      if (!b.w || nv.w <= b.w) continue; // 추위를 빼면 틀리는 판만
      if (power(r, nv.s, nv.p) !== 0) continue;
      // 정답이 하나뿐인 판(같은 출력 조합이 여럿이면 넘김)
      let same = 0; for (let s = 1; s <= n; s++) for (let p = 1; s * p <= n; p++) if (power(r, s, p) === b.w) same++;
      if (same !== 1) continue;
      out.push(r);
    }
    return out.length === 2 ? out : null;
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, kw: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 14);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const rs = make(wk()); if (!rs) return null;
      S.cur = { rs, i: 0, s: 1, p: 1, stars: 0, kw: 0, friend };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const RF = () => S.cur.rs[S.cur.i];
    function setS(n) { const c = S.cur; if (!c || !(n >= 1 && n <= RF().n)) return null; c.s = n; if (c.s * c.p > RF().n) c.p = Math.max(1, Math.floor(RF().n / c.s)); save(); return c.s; }
    function setP(n) { const c = S.cur; if (!c || !(n >= 1 && c.s * n <= RF().n)) return null; c.p = n; save(); return c.p; }
    function wire() {
      const c = S.cur; if (!c) return null;
      const r = RF(), w = power(r, c.s, c.p), b = best(r), st = w === b.w ? 2 : w >= b.w * 0.9 ? 1 : 0;
      const burn = c.s * r.vmp >= r.lo && c.s * r.vmp <= r.hi && c.s * r.voc * COLD > r.vmax;
      c.stars += st; c.kw += w / 1000; c.i++; c.s = 1; c.p = 1; K.clock?.advance?.(60);
      const res = { w, best: b, stars: st, burn };
      if (c.i >= c.rs.length) { res.end = finish(); return res; }
      save(); return res;
    }
    function finish() {
      const c = S.cur, pay = 15000 + 1500 * c.stars; S.cur = null; S.n++; S.stars += c.stars; S.earned += pay; S.kw = Math.round((S.kw + c.kw) * 10) / 10;
      S.last = { day: d(), stars: c.stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("옥상 태양광 배선", "Rooftop solar wiring"));
      if (c.friend) K.bonds?.add?.(c.friend, c.stars === 4 ? 3 : 2, "pvArray");
      K.rpg?.addXP?.(25 + c.stars * 8, L("옥상 태양광 배선", "Rooftop solar wiring"));
      K.emit("pvArray", { stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "pvarray"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("☀️ 옥상 태양광 배선", "☀️ Rooftop solar wiring")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const r = RF(), roof = L(...ROOFS[r.roof]);
        parts.push(el("p", "sub", L(`옥상 ${c.i + 1}/2: ${roof}. 별 ${c.stars}개`, `Roof ${c.i + 1}/2: ${roof}. ${c.stars} stars`)));
        const memo = el("div", "letter");
        memo.append(el("div", null, L(`판 한 장: 동작 ${r.vmp}V, ${r.imp}A, 개방 전압 ${r.voc}V(25°C). 놓을 자리 ${r.n}장.`, `Per panel: ${r.vmp}V, ${r.imp}A at max power, open-circuit ${r.voc}V (25°C). Room for ${r.n} panels.`)));
        memo.append(el("div", null, L(`인버터: 추적 구간 ${r.lo}~${r.hi}V, 최대 ${r.vmax}V, 입력 전류 ${r.imax}A까지.`, `Inverter: MPPT ${r.lo}-${r.hi}V, absolute max ${r.vmax}V, input current up to ${r.imax}A.`)));
        memo.append(el("div", null, L("겨울 새벽 -10°C엔 개방 전압이 10.5% 올라요.", "On a -10°C winter dawn, open-circuit voltage rises 10.5%.")));
        parts.push(memo);
        parts.push(el("p", "sub", L(`직렬 ${c.s}장 x ${c.p}줄 = ${c.s * c.p}장. 동작 전압 ${Math.round(c.s * r.vmp)}V, 25°C 개방 전압 ${Math.round(c.s * r.voc)}V, 전류 ${Math.round(c.p * r.imp * 10) / 10}A`, `${c.s} in series x ${c.p} strings = ${c.s * c.p} panels. Operating ${Math.round(c.s * r.vmp)}V, open-circuit ${Math.round(c.s * r.voc)}V at 25°C, current ${Math.round(c.p * r.imp * 10) / 10}A`)));
        if (c.friend) parts.push(el("p", "letter", L(`${nm(c.friend)}: "겨울 새벽이면 ${Math.round(c.s * r.voc)} 곱하기 1.105... ${Math.round(c.s * r.voc * COLD)}V야. 최대 ${r.vmax}V랑 비교해 봐."`, `${nm(c.friend)}: "On a winter dawn that's ${Math.round(c.s * r.voc)} times 1.105... ${Math.round(c.s * r.voc * COLD)}V. Compare with the ${r.vmax}V max."`)));
        const rs = el("div", "row"); rs.append(el("span", null, L("직렬", "Series")));
        const ms = btn("−", () => { setS(c.s - 1); open(); }); ms.dataset.s = "-1"; const ps = btn("+", () => { setS(c.s + 1); open(); }); ps.dataset.s = "1"; rs.append(ms, ps); parts.push(rs);
        const rp = el("div", "row"); rp.append(el("span", null, L("줄 수", "Strings")));
        const mp = btn("−", () => { setP(c.p - 1); open(); }); mp.dataset.p = "-1"; const pp = btn("+", () => { setP(c.p + 1); open(); }); pp.dataset.p = "1"; rp.append(mp, pp); parts.push(rp);
        const go = btn(L("🔌 이대로 배선", "🔌 Wire it like this"), () => {
          const z = wire(); if (!z) return;
          const bk = `${z.best.s}x${z.best.p}, ${(z.best.w / 1000).toFixed(1)}kW`;
          if (z.burn) note = L(`연구원: "겨울 새벽에 인버터가 타겠어요." 출력 0. 가장 좋은 건 ${bk}.`, `Researcher: "That would fry the inverter on a winter dawn." Output 0. Best was ${bk}.`);
          else if (!z.w) note = L(`전압이 추적 구간 밖이라 인버터가 안 돌아요. 가장 좋은 건 ${bk}.`, `Voltage is outside the MPPT window, so the inverter won't run. Best was ${bk}.`);
          else note = z.stars === 2 ? L(`${(z.w / 1000).toFixed(1)}kW. 연구원: "최대 출력이에요. 이대로 갑시다."`, `${(z.w / 1000).toFixed(1)}kW. Researcher: "That's the max. Let's go with it."`) : L(`${(z.w / 1000).toFixed(1)}kW. 가장 좋은 건 ${bk}.`, `${(z.w / 1000).toFixed(1)}kW. Best was ${bk}.`);
          if (z.end) note += " " + L(`설계가 끝났다. 별 ${z.end.stars}개, 일당 ${z.end.pay.toLocaleString()}원.`, `Designs done. ${z.end.stars} stars, pay ₩${z.end.pay.toLocaleString()}.`);
          open();
        }); go.dataset.go = "wire"; parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 설계한 출력 ${S.kw}kW, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.kw}kW designed, ₩${S.earned.toLocaleString()} earned`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 10~14시, 에너지환경연구센터에서 옥상 태양광 배선 설계를 도울 사람을 구해요.", "Saturdays 10:00-14:00, the energy research center needs help wiring rooftop solar."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 설계는 끝났어요. 다음 토요일에 또 봐요.", "This week's designs are done. See you next Saturday."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("설계는 10~14시예요.", "Design work is 10:00-14:00."))); return frame(parts); }
      parts.push(el("p", null, L("연구원: \"판을 많이 붙인다고 좋은 게 아니에요. 전압 구간, 전류 한계, 그리고 겨울 새벽. 이 셋만 지키면 돼요.\"", "Researcher: \"More panels in a row isn't always better. Voltage window, current limit, and winter dawns. Respect those three.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("☀️ 설계 시작", "☀️ Start designing"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#pvarray-card")?.remove();
      const box = el("div", "fact"); box.id = "pvarray-card";
      const b = btn(L("☀️ 옥상 태양광 배선", "☀️ Rooftop solar wiring"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "☀️", color: "#fbbf24", t: L("태양광 배선 설계 중", "Designing solar wiring"), m: L(`옥상 ${S.cur.i + 1}/2`, `Roof ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 14) return null;
      return { ic: "☀️", color: "#fbbf24", t: L("옥상 태양광 배선", "Rooftop solar wiring"), m: L("토 10~14시, N28", "Sat 10:00-14:00, N28"), go: open, later: h() < 8 };
    });
    K.pvArray = { open, start, setS, setP, wire, cur, power, best, naive, make, COLD, get state() { return S; } };
  });
})();
