/* campus-ledbadge.js: 🔋 납땜의 밤, LED 배지 만들기. 화요일 19~22시, 정보전자공학동(E3) 건물 카드에서 주마다 한 번. 전자 동아리 공방.
   - LED 다섯 개(색마다 켜지는 전압이 다르다: 빨강, 노랑 2.0~2.1V, 초록 2.2V, 파랑, 하양 3.1~3.2V)를 전지(5V나 9V)에 단다.
   - LED마다 저항을 고른다. 전류 = (전지 전압 - LED 전압) / 저항. 15~22mA면 딱 좋음(2점), 10~28mA면 켜짐(1점), 28mA 넘으면 타 버림, 10mA 밑이면 흐림(0점).
   - 납땜 전에 멀티미터로 두 번 재 볼 수 있다(그 LED 전류를 알려 준다).
   - 친구(우정 1단계)와 오면 친구가 저항 색띠를 읽어 준다(고른 저항 옆에 전류 표시가 한 번 더). 우정 +2(why ledbadge).
   - 10점 만점이면 가방에 LED 배지(led_badge, 직접 만든 물건). 배지는 해마다 하나씩이 아니라 처음 만점 때 한 번.
   - current(V, vf, R), grade(mA) 순수 함수. kit(seed) -> [{c, vf, V}].
   이벤트 ledBadge {pts, burnt, friend, first}
   API: KRPG.ledBadge = {open(), start(friend), pick(i, r), probe(i), solder(), cur(), current, grade, kit, RES, state}  저장 "kaist.ledbadge.v1"  끄기 ?ledbadge=0, 시험 ?ledbadgeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]ledbadge=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.ledbadge.v1", ANY = /[?&]ledbadgeany=1\b/.test(location.search), N = 5, PROBES = 2;
  const RES = [47, 68, 100, 150, 220, 330, 470, 680, 1000];
  const COLORS = { red: ["🔴", ["빨강", "Red"], 2.0], yellow: ["🟡", ["노랑", "Yellow"], 2.1], green: ["🟢", ["초록", "Green"], 2.2], blue: ["🔵", ["파랑", "Blue"], 3.1], white: ["⚪", ["하양", "White"], 3.2] };
  const CK = Object.keys(COLORS);
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const current = (V, vf, R) => Math.round((V - vf) / R * 10000) / 10;
  const grade = mA => mA > 28 ? -1 : mA >= 15 && mA <= 22 ? 2 : mA >= 10 ? 1 : 0;
  const kit = seed => [...Array(N)].map((_, i) => { const c = CK[mix(seed + ":c" + i) % CK.length]; return { c, vf: COLORS[c][2], V: mix(seed + ":v" + i) % 2 ? 9 : 5 }; });
  const ohm = r => r >= 1000 ? r / 1000 + "kΩ" : r + "Ω";
  let S = { week: null, n: 0, perfect: 0, badge: false, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 20, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 19 && h() < 22);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.led_badge) K.bag.ITEMS.led_badge = { ic: "🔋", n: ["LED 배지", "LED badge"], price: 0, buff: 10, d: ["납땜의 밤에 직접 만든 배지. 다섯 불이 고르게 켜진다. 들고 있으면 10분 동안 XP +10%.", "A badge you soldered yourself. All five lights glow evenly. Hold it for +10% XP for 10 minutes."] }; };
    setTimeout(reg, 0);
    const wk = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { kit: kit("led" + wk()), r: Array(N).fill(null), probes: [], friend, band: friend ? 1 : 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pick(i, r) { const c = S.cur; if (!c || !(i >= 0 && i < N) || !RES.includes(r)) return null; c.r[i] = r; save(); return r; }
    function probe(i) {
      const c = S.cur; if (!c || c.probes.length >= PROBES || c.r[i] == null) return null;
      const k = c.kit[i], mA = current(k.V, k.vf, c.r[i]); c.probes.push({ i, r: c.r[i], mA }); save(); return mA;
    }
    function solder() {
      const c = S.cur; if (!c || c.r.some(x => x == null)) return null;
      const res = c.kit.map((k, i) => grade(current(k.V, k.vf, c.r[i])));
      const burnt = res.filter(g => g < 0).length, pts = res.reduce((a, g) => a + Math.max(0, g), 0);
      S.cur = null; S.n++; if (pts === N * 2) S.perfect++;
      const badge = pts === N * 2 && !S.badge; if (badge) S.badge = true;
      S.last = { day: d(), pts, burnt, res, friend: c.friend }; save();
      K.clock?.advance?.(60);
      if (c.friend) K.bonds?.add?.(c.friend, 2, "ledbadge");
      if (badge) { reg(); K.bag?.add?.("led_badge", 1); }
      K.rpg?.addXP?.(30 + pts * 6, L("납땜의 밤", "Soldering night"));
      K.life?.add?.("fun", 3);
      K.emit("ledBadge", { pts, burnt, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "ledbadge"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔋 납땜의 밤: LED 배지", "🔋 Soldering night: LED badge")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "sub", L(`전류 = (전지 전압 - LED 전압) ÷ 저항. 15~22mA가 딱 좋아요. 28mA 넘으면 타요. 멀티미터 ${PROBES - c.probes.length}번 남음.`, `Current = (battery V - LED V) ÷ resistance. 15-22 mA is ideal. Over 28 mA burns out. ${PROBES - c.probes.length} meter readings left.`)));
        c.kit.forEach((k, i) => {
          const co = COLORS[k.c], r = el("div", "row");
          r.append(el("span", null, `${co[0]} ${L(co[1][0], co[1][1])} ${k.vf}V` + L(`, 전지 ${k.V}V`, `, battery ${k.V}V`)));
          const sel = el("select"); sel.dataset.led = i; sel.append(el("option", null, L("저항 고르기", "Pick a resistor"))); sel.options[0].value = "";
          RES.forEach(x => { const o = el("option", null, ohm(x)); o.value = x; if (c.r[i] === x) o.selected = true; sel.append(o); });
          sel.onchange = () => { pick(i, +sel.value); open(); };
          r.append(sel);
          if (c.r[i] != null && c.probes.length < PROBES) { const p = btn(L("📏 재기", "📏 Measure"), () => { const z = probe(i); if (z != null) note = L(`멀티미터: ${z}mA`, `Meter: ${z} mA`); open(); }); p.dataset.probe = i; r.append(p); }
          const pr = c.probes.filter(x => x.i === i).pop(); if (pr) r.append(el("span", "sub", ` ${ohm(pr.r)} → ${pr.mA}mA`));
          parts.push(r);
        });
        if (c.friend && c.band) parts.push(el("p", "letter", L(`${nm(c.friend)}: "5V에 빨간 LED면 3V가 남잖아. 3을 0.02로 나누면? 저항 색띠는 내가 읽어 줄게."`, `${nm(c.friend)}: "Red LED on 5V leaves 3V. Divide 3 by 0.02 and you get? I'll read the color bands for you."`)));
        const go = btn(L("🔥 납땜하고 켜 보기", "🔥 Solder and switch on"), () => { const z = solder(); if (!z) { note = L("저항을 다 골라야 해요.", "Pick all the resistors first."); return open(); } note = z.pts === N * 2 ? L("다섯 불이 고르게 켜진다! 동아리 선배가 박수를 친다.", "All five glow evenly! The club seniors applaud.") : z.burnt ? L(`퍽, 작은 연기. ${z.burnt}개가 탔다. ${z.pts}/${N * 2}점.`, `Pop, a puff of smoke. ${z.burnt} burned out. ${z.pts}/${N * 2}.`) : L(`켜지긴 했는데 밝기가 들쭉날쭉. ${z.pts}/${N * 2}점.`, `They light up, but unevenly. ${z.pts}/${N * 2}.`); open(); });
        go.dataset.solder = "1"; parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`만든 날 ${S.n}번, 만점 ${S.perfect}번`, `${S.n} nights, ${S.perfect} perfect boards`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 19~22시, 정보전자공학동 전자 동아리 공방에서 납땜의 밤이 열려요.", "Tuesdays 19:00-22:00, the electronics club holds soldering night in the EE building."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 만들었어요. 손끝에 송진 냄새가 남았다.", "You already built one this week. Your fingertips smell of rosin."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("납땜의 밤은 19~22시.", "Soldering night runs 19:00-22:00."))); return frame(parts); }
      parts.push(el("p", null, L("동아리 선배: \"오늘은 LED 배지. 저항 잘못 고르면 퍽 하고 타. 계산하고 꽂아.\"", "A club senior: \"LED badges tonight. Pick the wrong resistor and it goes pop. Do the math, then solder.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🔋 부품 받기", "🔋 Get the parts"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== "E3" || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#ledbadge-card")?.remove();
      const box = el("div", "fact"); box.id = "ledbadge-card";
      const b = btn(L("🔋 납땜의 밤", "🔋 Soldering night"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔋", color: "#e9c46a", t: L("LED 배지 납땜 중", "Soldering an LED badge"), m: L(`저항 ${S.cur.r.filter(x => x != null).length}/${N}`, `Resistors ${S.cur.r.filter(x => x != null).length}/${N}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 22) return null;
      return { ic: "🔋", color: "#e9c46a", t: L("납땜의 밤", "Soldering night"), m: L("화 19~22시, 정보전자공학동(E3)", "Tue 19:00-22:00, EE building (E3)"), go: open, later: h() < 17 };
    });
    K.ledBadge = { open, start, pick, probe, solder, cur, current, grade, kit, RES, get state() { return S; } };
  });
})();
