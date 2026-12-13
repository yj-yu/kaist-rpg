/* campus-coldwave.js: 🥶 한파. 12월 15일~2월 10일 사이 날마다 한파 단계(없음, 주의보, 경보)가 정해진다. campus-heatwave.js(폭염)의 겨울 짝.
   - 한파 날 6시 넘어 한 번 재난 문자처럼 알림(수도관 동파 주의). 목표판 줄에 단계와 핫팩 여부.
   - 6~10시나 18~24시에 버스나 지하철로 시내에 내리면: 가방에 핫팩이 있으면 하나 뜯고 끝, 없으면 기운과 기분이 준다(경보면 더). 하루 한 번.
   - 핫팩(1,000원)은 편의점, 마트 창에서 산다(겨울에만). 정류장 바람막이 쉼터 이야기도 곁들인다.
   - 이웃 안부: 한파 날 마음 1 이상인 동네 이웃 한 명이 목표판에 뜬다. 핫팩을 들고 그 동네에 내리면 안부를 묻고 건넨다(마음 +1).
   - 친구 나눔: 한파 날 친구와 직접 만났을 때(bondPts) 핫팩이 둘 이상이면 하나 건넨다(+1, why "hotpack", 하루 한 번).
   이벤트 cold {grade, pack}, coldCheck {id}, hotpackGive {id}
   API: KRPG.cold = {grade(day), today(), check(), state}  저장 "kaist.cold.v1"  끄기 ?cold=0, 시험 ?coldgrade=0~2 로 고정 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cold=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.cold.v1", FIX = (location.search.match(/[?&]coldgrade=(\d)/) || [])[1];
  const GRADES = [null, ["🥶", ["한파 주의보", "Cold wave advisory"], "#7aa7e0"], ["🧊", ["한파 경보", "Cold wave warning"], "#5a7ad0"]];
  let S = { told: -1, hit: -1, drank: -1, checked: {}, n: 0, gave: -1, given: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, checked: o.checked || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const reg = () => { const I = K.bag?.ITEMS; if (I && !I.hotpack) I.hotpack = { ic: "🔥", n: ["핫팩", "Hand warmer"], price: 1000, hp: 5, d: ["체력 5. 한파 날 시내에 내리면 저절로 뜯는다.", "5 HP. Opened automatically when you step out on a cold-wave day."] }; };
  setTimeout(reg, 0);

  K.onBuilt(() => {
    reg(); setTimeout(reg, 0); // 가방(campus-bag.js)이 이 파일보다 뒤에 붙어서 onBuilt 뒤에 한 번 더
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const calAt = day => { const c = K.clock?.calendar; if (!c) return { month: 3, date: 2 }; const t = new Date(c.year, c.month - 1, c.date + (day - d())); return { month: t.getMonth() + 1, date: t.getDate() }; };
    function grade(day) {
      if (FIX != null) return Math.min(2, +FIX);
      const c = calAt(day); if (!((c.month === 12 && c.date >= 15) || c.month === 1 || (c.month === 2 && c.date <= 10))) return 0;
      const r = mix("cold:" + day) % 100; return r < 45 ? 0 : r < 80 ? 1 : 2;
    }
    const today = () => grade(d());
    const packs = () => K.bag?.state?.inv?.hotpack || 0, hasPack = () => packs() > 0;
    const usePack = () => { K.bag.state.inv.hotpack--; try { localStorage.setItem("kaist.bag.v1", JSON.stringify(K.bag.state)); } catch (x) {} };
    const nameOf = f => L(f.name, f.en || f.name);
    // 오늘 안부를 물을 이웃: 마음 1 이상 가운데 날마다 하나
    function check() {
      if (today() < 1 || S.checked[d()]) return null;
      const T = K.townfolk; if (!T) return null;
      const fs = (T.list?.() || []).filter(f => (T.state?.heart?.[f.id] || 0) >= 1);
      if (!fs.length) return null;
      return fs[mix("coldcheck:" + d()) % fs.length];
    }
    K.on("bagUse", e => { if (e?.id === "hotpack") { S.drank = d(); save(); } });
    K.on("busRide", e => {
      if (!e || e.mode === "taxi" || e.to === "kaist" || today() < 1) return;
      // 이웃 안부 먼저(핫팩이 있으면 건넨다)
      const f = check();
      if (f && e.to === f.id && hasPack()) {
        usePack(); S.checked[d()] = f.id; S.n++; save();
        K.townfolk?.heartUp?.(f.id, 1);
        setTimeout(() => K.toast?.(L(`🔥 ${nameOf(f)}께 핫팩을 건넸다. "추운데 이런 걸 다. 너도 목도리 꼭 해."`, `🔥 You handed ${nameOf(f)} a hand warmer. "In this cold? Wear your scarf too."`), true), 2600);
        K.emit("coldCheck", { id: f.id }); K.refreshGoals?.();
      }
      if (S.hit === d() || !((h() >= 6 && h() < 10) || h() >= 18)) return;
      S.hit = d();
      let warm = S.drank === d();
      if (!warm && hasPack()) { usePack(); S.drank = d(); warm = true; }
      save();
      const g = today();
      if (warm) setTimeout(() => K.toast?.(L("🔥 내리자마자 핫팩을 뜯어 주머니에 넣었다. 손끝이 살아난다.", "🔥 Cracked a hand warmer as you stepped off. Your fingertips come back to life."), true), 1800);
      else { K.life?.add?.("energy", g === 2 ? -9 : -6); K.life?.add?.("fun", -3); setTimeout(() => K.toast?.(L("🥶 칼바람에 귀가 떨어질 것 같다. 핫팩도 없이 나왔다. 정류장 바람막이 쉼터에 잠깐 들어가 몸을 녹이자.", "🥶 The wind could take your ears off. No hand warmer. Duck into the bus stop windbreak shelter to thaw for a bit."), true), 1800); }
      K.emit("cold", { grade: g, pack: warm });
    });
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 6) return; tick = 0;
      if (S.told === d() || h() < 6) return;
      S.told = d(); save();
      const g = today(); if (g < 1) return;
      K.toast?.(L(`📢 ${P(GRADES[g][1])}. 수도관 동파와 빙판길에 주의하고, 외출할 땐 따뜻하게 입으세요.`, `📢 ${P(GRADES[g][1])}. Watch for frozen pipes and icy roads, and bundle up when you go out.`), true);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const g = today(); if (g < 1) return null;
      return { ic: GRADES[g][0], color: GRADES[g][2], t: P(GRADES[g][1]), m: hasPack() || S.drank === d() ? L(`핫팩 ${packs()}개`, `${packs()} hand warmer(s)`) : L("편의점, 마트에서 핫팩 사기", "Buy hand warmers at a convenience store or supermarket"), later: true };
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const f = check(); if (!f) return null;
      return { ic: "🧤", color: "#8ecae6", t: L(`${nameOf(f)} 안부`, `Check on ${nameOf(f)}`), m: L(`핫팩을 챙겨 ${K.transit?.nameOf?.(f.id) || f.id}에 내리기`, `Bring a hand warmer and get off at ${K.transit?.nameOf?.(f.id) || f.id}`), later: true };
    });
    K.on("shopVisit", e => { if ((e?.kind === "convenience" || e?.kind === "supermarket") && (FIX != null || [12, 1, 2].includes(K.clock?.calendar?.month))) setTimeout(() => row(6), 90); });
    function row(tries = 0) {
      const dl = document.getElementById("shop"); if (!dl?.open) { if (tries > 0) setTimeout(() => row(tries - 1), 150); return; }
      dl.querySelector("#cold-row")?.remove();
      const box = document.createElement("div"); box.id = "cold-row"; box.className = "fact";
      const b = document.createElement("button"); b.type = "button"; b.textContent = L("🔥 핫팩 사기 (1,000원)", "🔥 Buy a hand warmer (₩1,000)");
      b.onclick = () => { reg(); if (K.wallet && !K.wallet.spend(1000, L("핫팩", "Hand warmer"))) { K.toast?.(L("잔액이 모자라요.", "Not enough money.")); return; } K.bag?.add?.("hotpack", 1); K.toast?.(L("🔥 핫팩 하나를 가방에 넣었다.", "🔥 Put a hand warmer in your bag.")); };
      box.append(b);
      const r = dl.querySelector(".row"); if (r) r.before(box); else dl.append(box);
    }
    // 친구 나눔: 한파 날 직접 만난 친구에게 핫팩 하나(둘 이상 있을 때, 하루 한 번)
    const REMOTE = new Set(["text", "feed", "diary", "hletter", "podcast", "twentyq", "hotpack"]);
    K.on("bondPts", e => {
      if (!e?.id || REMOTE.has(e.why) || (e.n || 0) <= 0 || today() < 1 || S.gave === d() || packs() < 2) return;
      usePack(); S.gave = d(); S.gaveTo = e.id; S.given++; save();
      K.bonds?.add?.(e.id, 1, "hotpack");
      const nm = K.specials?.info?.(e.id)?.name || e.id;
      setTimeout(() => K.toast?.(L(`🔥 ${nm}에게 핫팩 하나를 쥐여 줬다. "너 천사야?"`, `🔥 You pressed a hand warmer into ${nm}'s hands. "Are you an angel?"`), true), 1500);
      K.emit("hotpackGive", { id: e.id });
    });
    K.cold = { grade, today, check, GRADES, get state() { return S; } };
  });
})();
