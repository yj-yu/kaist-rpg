/* campus-waterfilter.js: 🚰 건설및환경공학과 물 거르기 실습. 금요일 14~17시, 건설 및 환경공학과(W1-2) 건물 카드에서 주마다 한 번.
   - 페트병 거름통에 자갈, 모래, 숯, 솜을 쌓는다. 층마다 두께 0~3칸, 다 합쳐 7칸까지. 위에서부터 물이 지난다.
   - 주마다 받는 물이 다르다: 흙탕물(굵은 흙이 많음), 찻물(색이 진함), 뿌연 물(고운 앙금). 같은 쌓기가 모든 물에 통하지 않는다.
   - 굵은 흙이 고운 층에 먼저 닿으면 막혀서 느려진다(막힘 = 남은 굵은 흙 x 흙 비율 x 8 x 두께). 굵은 것부터 거르는 순서가 중요하다.
   - 붓기는 두 번. 맑기 90 이상, 시간 16분 안이면 통과(2점), 맑기 80 이상이면 1점. 두 번 가운데 나은 쪽. 12분 안 통과면 별.
   - 친구(우정 1단계)와 오면 물에 맞는 귀띔을 한다. 우정 +2, 별이면 +3(why waterfilter).
   - run(order, th, water) 순수 함수.
   이벤트 waterFilter {water, clear, t, pts, star, friend, first}
   API: KRPG.waterFilter = {open(), start(friend), set(order, th), pour(), cur(), run, waterOf, state}  저장 "kaist.waterfilter.v1"  끄기 ?waterfilter=0, 시험 ?waterfilterany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]waterfilter=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.waterfilter.v1", ANY = /[?&]waterfilterany=1\b/.test(location.search), MAXT = 7, TRIES = 2, LIMIT = 16;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // [굵은 흙 거름, 고운 앙금 거름, 색 거름, 느림, 막히는가]
  const M = { gravel: [0.6, 0.05, 0, 1, 0], sand: [0.4, 0.55, 0.05, 2, 1], charcoal: [0.15, 0.25, 0.75, 2, 1], cotton: [0.25, 0.5, 0.1, 1.5, 1] };
  const LAYERS = Object.keys(M);
  const LN = { gravel: ["🪨 자갈", "🪨 Gravel"], sand: ["🏖️ 모래", "🏖️ Sand"], charcoal: ["⬛ 숯", "⬛ Charcoal"], cotton: ["☁️ 솜", "☁️ Cotton"] };
  // [굵은 흙, 고운 앙금, 색] 비율
  const W = { mud: [0.6, 0.3, 0.1], tea: [0.15, 0.25, 0.6], cloud: [0.2, 0.6, 0.2] };
  const WN = { mud: ["흙탕물", "muddy water"], tea: ["찻물", "tea-colored water"], cloud: ["뿌연 물", "cloudy water"] };
  const HINT = {
    mud: ["흙탕물은 굵은 게 많아. 자갈을 두껍게 맨 위에 둬야 아래가 안 막혀.", "Muddy water is mostly coarse dirt. Thick gravel on top, or the rest clogs."],
    tea: ["찻물은 색이 문제야. 숯이 색을 먹어. 숯을 두 칸은 쌓자.", "With tea water it's the color. Charcoal eats color. Give it two layers."],
    cloud: ["뿌연 물은 고운 앙금이야. 모래랑 솜이 잡아 줘. 그래도 자갈은 위에.", "Cloudy water is fine silt. Sand and cotton catch it. Gravel still goes on top."],
  };
  function run(order, th, water) {
    const w = W[water] || W.mud; let c = 1, f = 1, col = 1, t = 0;
    for (const k of order) {
      const n = th[k] || 0, m = M[k]; if (!n || !m) continue;
      const clog = m[4] ? c * w[0] * 8 * n : 0;
      t += m[3] * n * (1 + clog);
      c *= Math.pow(1 - m[0], n); f *= Math.pow(1 - m[1], n); col *= Math.pow(1 - m[2], n);
    }
    return { clear: Math.round(100 * (1 - (w[0] * c + w[1] * f + w[2] * col))), t: Math.round(t * 10) / 10 };
  }
  const score = r => r.clear >= 90 && r.t <= LIMIT ? 2 : r.clear >= 80 ? 1 : 0;
  const waterOf = seed => ["mud", "tea", "cloud"][mix("wf:" + seed) % 3];
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    const total = th => LAYERS.reduce((a, k) => a + (th[k] || 0), 0);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { water: waterOf(wk()), order: ["cotton", "charcoal", "sand", "gravel"], th: { gravel: 1, sand: 1, charcoal: 1, cotton: 1 }, tries: [], friend };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function set(order, th) {
      const c = S.cur; if (!c) return false;
      if (order) { if (order.length !== 4 || LAYERS.some(k => !order.includes(k))) return false; c.order = order.slice(); }
      if (th) { const n = {}; for (const k of LAYERS) { const v = th[k] ?? c.th[k]; if (!(v >= 0 && v <= 3) || v !== Math.floor(v)) return false; n[k] = v; } if (total(n) > MAXT) return false; c.th = n; }
      save(); return true;
    }
    function pour() {
      const c = S.cur; if (!c || c.tries.length >= TRIES) return null;
      const r = run(c.order, c.th, c.water); r.pts = score(r); c.tries.push(r); K.clock?.advance?.(Math.max(5, Math.round(r.t)));
      if (c.tries.length >= TRIES || r.pts === 2 && r.t <= 12) finish(); else save();
      return r;
    }
    function finish() {
      const c = S.cur; S.cur = null;
      const best = c.tries.slice().sort((a, b) => b.pts - a.pts || b.clear - a.clear || a.t - b.t)[0];
      const star = best.pts === 2 && best.t <= 12;
      S.n++; if (star) S.stars++;
      S.last = { day: d(), water: c.water, clear: best.clear, t: best.t, pts: best.pts, star, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, star ? 3 : 2, "waterfilter");
      K.rpg?.addXP?.(30 + best.pts * 20 + (star ? 15 : 0), L("물 거르기 실습", "Water filter lab"));
      K.life?.add?.("fun", 3);
      K.emit("waterFilter", { water: c.water, clear: best.clear, t: best.t, pts: best.pts, star, friend: c.friend, first: S.n === 1 });
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "waterfilter"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚰 물 거르기 실습", "🚰 Water filter lab")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const wname = w => L(WN[w][0], WN[w][1]);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "sub", L(`오늘 물: ${wname(c.water)}. 위에서부터 쌓기, 다 합쳐 ${total(c.th)}/${MAXT}칸. 남은 붓기 ${TRIES - c.tries.length}번.`, `Today's sample: ${wname(c.water)}. Stacked top to bottom, ${total(c.th)}/${MAXT} layers used. ${TRIES - c.tries.length} pours left.`)));
        if (c.friend && !c.tries.length) parts.push(el("p", "letter", `${nm(c.friend)}: "${L(HINT[c.water][0], HINT[c.water][1])}"`));
        c.order.forEach((k, i) => {
          const r = el("div", "row"); r.append(el("span", null, `${i + 1}. ${L(LN[k][0], LN[k][1])} ${"▮".repeat(c.th[k])}${"▯".repeat(3 - c.th[k])}`));
          const up = btn("⬆", () => { if (i) { const o = c.order.slice(); [o[i - 1], o[i]] = [o[i], o[i - 1]]; set(o); } open(); }); up.dataset.up = k; up.disabled = !i;
          const mi = btn("−", () => { set(null, { [k]: c.th[k] - 1 }); open(); }); mi.dataset.minus = k;
          const pl = btn("+", () => { set(null, { [k]: c.th[k] + 1 }); open(); }); pl.dataset.plus = k;
          r.append(up, mi, pl); parts.push(r);
        });
        c.tries.forEach((t, i) => parts.push(el("p", null, L(`${i + 1}번째: 맑기 ${t.clear}, ${t.t}분`, `Pour ${i + 1}: clarity ${t.clear}, ${t.t} min`))));
        const go = btn(L("🫗 물 붓기", "🫗 Pour"), () => {
          const z = pour(); if (!z) return open();
          const msg = z.pts === 2 ? L(`맑은 물이 똑똑 떨어진다! 맑기 ${z.clear}, ${z.t}분.`, `Clear water drips out! Clarity ${z.clear}, ${z.t} min.`) : z.t > LIMIT ? L(`맑기 ${z.clear}. 그런데 ${z.t}분이나 걸렸다. 어딘가 막혔다.`, `Clarity ${z.clear}, but it took ${z.t} min. Something clogged.`) : L(`맑기 ${z.clear}, ${z.t}분. 아직 탁하다.`, `Clarity ${z.clear}, ${z.t} min. Still murky.`);
          note = S.cur ? msg : msg + " " + L(`오늘 점수 ${S.last.pts}/2${S.last.star ? ", 별 하나!" : "."}`, `Today's score: ${S.last.pts}/2${S.last.star ? ", plus a star!" : "."}`);
          open();
        }); go.dataset.pour = "1"; parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`실습한 날 ${S.n}번, 별 ${S.stars}개`, `${S.n} lab days, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 14~17시, 건설 및 환경공학과에서 페트병 거름통을 만들어요.", "Fridays 14:00-17:00, build a bottle filter at Civil and Environmental Engineering."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 했어요. 손톱 밑에 아직 모래가 있다.", "Done this week. There's still sand under your nails."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("실습은 14~17시.", "The lab runs 14:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L(`조교: "오늘 물은 ${wname(waterOf(wk()))}예요. 맑게, 그리고 16분 안에 받아 오세요. 거름통이 막히면 아무리 맑아도 못 써요."`, `The TA: "Today's sample is ${wname(waterOf(wk()))}. Make it clear, and get it through in 16 minutes. A filter that clogs is no use however clear it is."`)));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🧤 장갑 끼기", "🧤 Put on gloves"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== "W1-2" || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#waterfilter-card")?.remove();
      const box = el("div", "fact"); box.id = "waterfilter-card";
      const b = btn(L("🚰 물 거르기 실습", "🚰 Water filter lab"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪣", color: "#8ecae6", t: L("물 거르는 중", "Filtering water"), m: L(`남은 붓기 ${TRIES - S.cur.tries.length}번`, `${TRIES - S.cur.tries.length} pours left`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🪣", color: "#8ecae6", t: L("물 거르기 실습", "Water filter lab"), m: L("금 14~17시, 건설 및 환경공학과(W1-2)", "Fri 14:00-17:00, Civil and Env. Eng. (W1-2)"), go: open, later: h() < 12 };
    });
    K.waterFilter = { open, start, set, pour, cur, run, waterOf, get state() { return S; } };
  });
})();
