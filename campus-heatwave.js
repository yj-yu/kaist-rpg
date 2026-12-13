/* campus-heatwave.js: 🥵 폭염. 7월 15일~8월 20일 사이 날마다 폭염 단계(없음, 주의보, 경보)가 정해진다. 비 오는 날은 없음.
   - 폭염 날 11시 넘어 한 번 재난 문자처럼 알림. 목표판 줄에 단계와 생수 여부.
   - 12~17시에 버스나 지하철로 시내에 내리면: 가방에 생수가 있으면 하나 마시고 끝, 없으면 기운과 기분이 준다(경보면 더). 하루 한 번.
   - 생수(1,000원)는 편의점, 마트 창에서 산다(여름에만 shopVisit 줄). 가방에서 마셔도 그날은 마신 것으로 친다.
   - 이웃 안부: 폭염 날 마음 1 이상인 동네 이웃 한 명이 목표판에 뜬다. 생수를 들고 그 동네에 내리면 안부를 묻고 생수를 건넨다(마음 +1).
   이벤트 heat {grade, water}, heatCheck {id}
   API: KRPG.heat = {grade(day), today(), check(), state}  저장 "kaist.heat.v1"  끄기 ?heat=0, 시험 ?heatgrade=0~2 로 고정 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]heat=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.heat.v1", FIX = (location.search.match(/[?&]heatgrade=(\d)/) || [])[1];
  const GRADES = [null, ["🥵", ["폭염 주의보", "Heat advisory"], "#e0a040"], ["🔥", ["폭염 경보", "Heat warning"], "#d0605a"]];
  let S = { told: -1, hit: -1, drank: -1, checked: {}, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, checked: o.checked || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const reg = () => { const I = K.bag?.ITEMS; if (I && !I.water) I.water = { ic: "🧊", n: ["시원한 생수", "Cold water"], price: 1000, hp: 10, d: ["체력 10. 폭염 날 시내에 내리면 저절로 마신다.", "10 HP. Drunk automatically when you step out on a heat-wave day."] }; };
  setTimeout(reg, 0);

  K.onBuilt(() => {
    reg(); setTimeout(reg, 0); // 가방(campus-bag.js)이 이 파일보다 뒤에 붙어서 onBuilt 뒤에 한 번 더
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const calAt = day => { const c = K.clock?.calendar; if (!c) return { month: 3, date: 2 }; const t = new Date(c.year, c.month - 1, c.date + (day - d())); return { month: t.getMonth() + 1, date: t.getDate() }; };
    function grade(day) {
      if (FIX != null) return Math.min(2, +FIX);
      const c = calAt(day); if (!((c.month === 7 && c.date >= 15) || (c.month === 8 && c.date <= 20))) return 0;
      if (/rain/.test(K.weather?.at?.(day, 14) || "")) return 0;
      const r = mix("heat:" + day) % 100; return r < 40 ? 0 : r < 75 ? 1 : 2;
    }
    const today = () => grade(d());
    const hasWater = () => (K.bag?.state?.inv?.water || 0) > 0;
    const useWater = () => { K.bag.state.inv.water--; try { localStorage.setItem("kaist.bag.v1", JSON.stringify(K.bag.state)); } catch (x) {} };
    const nameOf = f => L(f.name, f.en || f.name);
    // 오늘 안부를 물을 이웃: 마음 1 이상 가운데 날마다 하나
    function check() {
      if (today() < 1 || S.checked[d()]) return null;
      const T = K.townfolk; if (!T) return null;
      const fs = (T.list?.() || []).filter(f => (T.state?.heart?.[f.id] || 0) >= 1);
      if (!fs.length) return null;
      return fs[mix("heatcheck:" + d()) % fs.length];
    }
    K.on("bagUse", e => { if (e?.id === "water") { S.drank = d(); save(); } });
    K.on("busRide", e => {
      if (!e || e.mode === "taxi" || e.to === "kaist" || today() < 1) return;
      // 이웃 안부 먼저(생수가 있으면 건넨다)
      const f = check();
      if (f && e.to === f.id && hasWater()) {
        useWater(); S.checked[d()] = f.id; S.n++; save();
        K.townfolk?.heartUp?.(f.id, 1);
        setTimeout(() => K.toast?.(L(`🧊 ${nameOf(f)}께 생수를 건넸다. "더운데 뭘 이런 걸. 너도 그늘로 다녀."`, `🧊 You handed ${nameOf(f)} a cold bottle. "In this heat? Stay in the shade yourself."`), true), 2600);
        K.emit("heatCheck", { id: f.id }); K.refreshGoals?.();
      }
      if (S.hit === d() || h() < 12 || h() >= 17) return;
      S.hit = d();
      let water = S.drank === d();
      if (!water && hasWater()) { useWater(); S.drank = d(); water = true; }
      save();
      const g = today();
      if (water) setTimeout(() => K.toast?.(L("🧊 내리자마자 생수를 마셨다. 그늘로 걸어간다.", "🧊 Took a long drink as you stepped off. Walking in the shade."), true), 1800);
      else { K.life?.add?.("energy", g === 2 ? -9 : -6); K.life?.add?.("fun", -3); setTimeout(() => K.toast?.(L("🥵 아스팔트에서 열기가 올라온다. 물을 안 챙겨서 금방 지친다. 주민센터 무더위 쉼터에서 잠깐 쉬어 가자.", "🥵 Heat rises off the asphalt. No water, and you tire fast. Duck into a community center cooling shelter for a bit."), true), 1800); }
      K.emit("heat", { grade: g, water });
    });
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 6) return; tick = 0;
      if (S.told === d() || h() < 11) return;
      S.told = d(); save();
      const g = today(); if (g < 1) return;
      K.toast?.(L(`📢 ${P(GRADES[g][1])}. 12~17시 바깥 활동을 줄이고 물을 자주 마시세요.`, `📢 ${P(GRADES[g][1])}. Limit time outdoors 12:00-17:00 and drink water often.`), true);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const g = today(); if (g < 1) return null;
      return { ic: GRADES[g][0], color: GRADES[g][2], t: P(GRADES[g][1]), m: hasWater() || S.drank === d() ? L("생수 있음", "Water ready") : L("편의점, 마트에서 생수 사기", "Buy water at a convenience store or supermarket"), later: true };
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const f = check(); if (!f) return null;
      return { ic: "🧊", color: "#8ecae6", t: L(`${nameOf(f)} 안부`, `Check on ${nameOf(f)}`), m: L(`생수를 챙겨 ${K.transit?.nameOf?.(f.id) || f.id}에 내리기`, `Bring water and get off at ${K.transit?.nameOf?.(f.id) || f.id}`), later: true };
    });
    K.on("shopVisit", e => { if ((e?.kind === "convenience" || e?.kind === "supermarket") && (FIX != null || [7, 8].includes(K.clock?.calendar?.month))) setTimeout(() => row(6), 90); });
    function row(tries = 0) {
      const dl = document.getElementById("shop"); if (!dl?.open) { if (tries > 0) setTimeout(() => row(tries - 1), 150); return; }
      dl.querySelector("#heat-row")?.remove();
      const box = document.createElement("div"); box.id = "heat-row"; box.className = "fact";
      const b = document.createElement("button"); b.type = "button"; b.textContent = L("🧊 시원한 생수 사기 (1,000원)", "🧊 Buy cold water (₩1,000)");
      b.onclick = () => { reg(); if (K.wallet && !K.wallet.spend(1000, L("생수", "Water"))) { K.toast?.(L("잔액이 모자라요.", "Not enough money.")); return; } K.bag?.add?.("water", 1); K.toast?.(L("🧊 생수 한 병을 가방에 넣었다.", "🧊 Put a bottle of water in your bag.")); };
      box.append(b);
      const r = dl.querySelector(".row"); if (r) r.before(box); else dl.append(box);
    }
    K.heat = { grade, today, check, GRADES, get state() { return S; } };
  });
})();
