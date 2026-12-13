/* campus-dust.js: 😷 미세먼지. 게임 달력 날마다 미세먼지 등급(좋음, 보통, 나쁨, 매우 나쁨)이 정해진다. 봄(3~5월)에 나쁜 날이 잦고 여름엔 드물다. 비 오는 날은 씻겨서 좋음. 게임 첫 사흘은 보통 이하.
   - 나쁨 넘는 날 아침 7시 넘어 한 번 알림. 휴대폰 날씨 앱처럼 목표판 줄에 등급.
   - 그런 날 버스나 지하철로 시내에 내리면: 가방에 마스크가 있으면 하나 쓰고 끝, 없으면 목이 칼칼해 기분과 기운이 조금 준다(하루 한 번).
   - 마스크(1,000원)는 편의점, 약국 창에서 산다(shopVisit 줄). 가방에서 '먹기'를 눌러도 그날은 쓴 것으로 친다.
   이벤트 dust {grade, mask}
   API: KRPG.dust = {grade(day), today(), state}  저장 "kaist.dust.v1"  끄기 ?dust=0, 시험 ?dustgrade=0~3 으로 고정 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dust=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.dust.v1", FIX = (location.search.match(/[?&]dustgrade=(\d)/) || [])[1];
  const GRADES = [["😊", ["좋음", "Good"], "#5fb0e0"], ["🙂", ["보통", "Moderate"], "#7cc47c"], ["😷", ["나쁨", "Unhealthy"], "#e0a040"], ["🤢", ["매우 나쁨", "Very unhealthy"], "#d0605a"]];
  let S = { told: -1, hit: -1, worn: -1, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const reg = () => { const I = K.bag?.ITEMS; if (I && !I.mask) I.mask = { ic: "😷", n: ["보건용 마스크", "Dust mask"], price: 1000, buff: 1, d: ["미세먼지 나쁜 날 시내에 나가면 저절로 하나 쓴다.", "Worn automatically when you head out on a high-dust day."] }; };
  setTimeout(reg, 0);

  K.onBuilt(() => {
    reg(); setTimeout(reg, 0); // 가방(campus-bag.js)이 이 파일보다 뒤에 붙어서 onBuilt 뒤에 한 번 더
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const monthAt = day => { const c = K.clock?.calendar; if (!c) return 3; const t = new Date(c.year, c.month - 1, c.date + (day - d())); return t.getMonth() + 1; };
    function grade(day) {
      if (FIX != null) return +FIX;
      if (/rain/.test(K.weather?.at?.(day, 12) || "")) return 0;
      const m = monthAt(day), r = (mix("dust:" + day) % 1000) / 1000;
      const w = m >= 3 && m <= 5 ? [.15, .35, .35, .15] : m >= 6 && m <= 9 ? [.5, .4, .1, 0] : [.25, .45, .25, .05];
      let g = 1, acc = 0; for (let i = 0; i < 4; i++) { acc += w[i]; if (r < acc) { g = i; break; } }
      return day < 3 ? Math.min(g, 1) : g; // 처음 사흘은 맑게(첫날 알림이 너무 많지 않게)
    }
    const today = () => grade(d());
    K.on("bagUse", e => { if (e?.id === "mask") { S.worn = d(); save(); } });
    K.on("busRide", e => {
      if (!e || e.mode === "taxi" || e.to === "kaist" || today() < 2 || S.hit === d()) return;
      S.hit = d();
      let mask = S.worn === d();
      if (!mask && (K.bag?.state?.inv?.mask || 0) > 0) { K.bag.state.inv.mask--; try { localStorage.setItem("kaist.bag.v1", JSON.stringify(K.bag.state)); } catch (x) {} S.worn = d(); mask = true; }
      save();
      if (mask) setTimeout(() => K.toast?.(L("😷 마스크를 쓰고 내렸다. 공기는 뿌옇지만 목은 괜찮다.", "😷 Stepped off with a mask on. Hazy air, but your throat's fine."), true), 1800);
      else { K.life?.add?.("fun", -4); K.life?.add?.("energy", -5); setTimeout(() => K.toast?.(L("😷 공기가 뿌옇다. 마스크를 안 챙겨서 목이 칼칼하다.", "😷 The air is hazy. No mask, and your throat feels scratchy."), true), 1800); }
      K.emit("dust", { grade: today(), mask });
    });
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 6) return; tick = 0;
      if (S.told === d() || h() < 7) return;
      S.told = d(); save();
      const g = today(); if (g < 2) return;
      K.toast?.(L(`${GRADES[g][0]} 오늘 미세먼지 ${P(GRADES[g][1])}. 시내 나갈 땐 마스크를 챙기자.`, `${GRADES[g][0]} Fine dust today: ${P(GRADES[g][1])}. Bring a mask if you head out.`), true);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const g = today(); if (g < 2) return null;
      const have = (K.bag?.state?.inv?.mask || 0) + (S.worn === d() ? 1 : 0);
      return { ic: GRADES[g][0], color: GRADES[g][2], t: L(`미세먼지 ${P(GRADES[g][1])}`, `Fine dust: ${P(GRADES[g][1])}`), m: have ? L("마스크 있음", "Mask ready") : L("편의점, 약국에서 마스크 사기", "Buy a mask at a convenience store or pharmacy"), later: true };
    });
    K.on("shopVisit", e => { if (e?.kind === "convenience" || e?.kind === "pharmacy" || e?.kind === "supermarket") setTimeout(() => row(6), 70); });
    function row(tries = 0) {
      const dl = document.getElementById("shop"); if (!dl?.open) { if (tries > 0) setTimeout(() => row(tries - 1), 150); return; }
      dl.querySelector("#dust-row")?.remove();
      const box = document.createElement("div"); box.id = "dust-row"; box.className = "fact";
      const b = document.createElement("button"); b.type = "button"; b.textContent = L("😷 보건용 마스크 사기 (1,000원)", "😷 Buy a dust mask (₩1,000)");
      b.onclick = () => { reg(); if (K.wallet && !K.wallet.spend(1000, L("마스크", "Dust mask"))) { K.toast?.(L("잔액이 모자라요.", "Not enough money.")); return; } K.bag?.add?.("mask", 1); K.toast?.(L("😷 마스크 한 장을 가방에 넣었다.", "😷 Put a mask in your bag.")); };
      box.append(b);
      const r = dl.querySelector(".row"); if (r) r.before(box); else dl.append(box);
    }
    K.dust = { grade, today, GRADES, get state() { return S; } };
  });
})();
