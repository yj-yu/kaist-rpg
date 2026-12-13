/* campus-boknal.js: 🍗 복날 삼계탕. 초복, 중복, 말복(게임 달력으로 셈)에 유성 동네(260m) 삼계탕 골목에서 11~20시.
   - 복날 셈: 경일(庚日)은 열흘마다 돈다(2026년 7월 15일이 경일). 초복은 하지(6월 21일) 뒤 세 번째 경일, 중복은 그 열흘 뒤, 말복은 입추(8월 7일) 뒤 첫 경일.
   - 친구를 셋까지 불러 한 그릇씩 산다(그릇당 12,000원, 내 것 포함). 친구마다 +3. 줄 서는 때를 고른다: 문 열자마자(빨리 먹지만 덥다), 점심 지나서(줄이 짧다).
   - 세 복날을 다 챙기면 칭호. 다 먹으면 기운 +40, 배부름 +60.
   이벤트 boknal {which, ids, when, year}
   API: KRPG.boknal = {open(), eat(ids, when), which(), days(year), state}  저장 "kaist.boknal.v1"  끄기 ?boknal=0, 시험 ?boknalany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]boknal=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.boknal.v1", ANY = /[?&]boknalany=1\b/.test(location.search), PLACE = "yuseong-center", PRICE = 12000;
  const NAMES = { cho: ["초복", "Chobok"], jung: ["중복", "Jungbok"], mal: ["말복", "Malbok"] };
  const WHEN = { open: [["🕚 문 열자마자", "🕚 Right at opening"], ["줄은 없는데 가게 안이 벌써 찜통이다. 땀 흘리며 먹는 게 복날이지.", "No line, but the place is already a sauna. Sweating over it is the whole point."]], late: [["🕑 점심 지나서", "🕑 After the lunch rush"], ["줄은 짧았지만 후식 식혜가 동났다. 그래도 국물은 진하다.", "Short line, but the sikhye ran out. The broth is still rich."]] };
  let S = { years: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { years: o.years || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const DAY = 86400000, REF = Date.UTC(2026, 6, 15);
  const isGyeong = t => ((Math.round((t - REF) / DAY) % 10) + 10) % 10 === 0;
  function days(y) {
    const out = {}; let t = Date.UTC(y, 5, 21), n = 0;
    while (n < 3) { if (isGyeong(t)) n++; if (n < 3) t += DAY; }
    out.cho = t; out.jung = t + 10 * DAY;
    let m = Date.UTC(y, 7, 7); while (!isGyeong(m)) m += DAY; out.mal = m;
    const md = x => { const dt = new Date(x); return [dt.getUTCMonth() + 1, dt.getUTCDate()]; };
    return { cho: md(out.cho), jung: md(out.jung), mal: md(out.mal) };
  }

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || { year: 2026, month: 3, date: 2 };
    const h = () => K.clock?.hour ?? 12;
    const which = () => { if (ANY) return "cho"; const c = cal(), ds = days(c.year); return Object.keys(ds).find(k => ds[k][0] === c.month && ds[k][1] === c.date) || null; };
    const Y = () => (S.years[cal().year] = S.years[cal().year] || {});
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const openNow = () => ANY || (h() >= 11 && h() < 20);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    function eat(ids, when) {
      const w = which(); if (!w || Y()[w] || !near() || !openNow() || !WHEN[when]) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 3);
      const cost = PRICE * (ids.length + 1);
      if (K.wallet && !K.wallet.spend(cost, L(`${P(NAMES[w])} 삼계탕`, `${P(NAMES[w])} samgyetang`))) return { ok: false, why: "money" };
      for (const id of ids) K.bonds?.add?.(id, 3, "boknal");
      Y()[w] = { ids, when }; save();
      K.life?.add?.("energy", 40); K.life?.add?.("hunger", 60); if (ids.length) K.life?.add?.("social", 15);
      K.clock?.advance?.(when === "open" ? 50 : 70);
      K.rpg?.addXP?.(30 + ids.length * 10, L("복날 삼계탕", "Boknal samgyetang"));
      const all = ["cho", "jung", "mal"].every(k => Y()[k]);
      K.emit("boknal", { which: w, ids, when, year: cal().year, all });
      return { ok: true, ids, all };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const w = which(); if (!w || Y()[w]) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      return { ic: "🍗", color: "#f4a261", t: L(`오늘은 ${P(NAMES[w])}, 삼계탕 먹는 날`, `It's ${P(NAMES[w])}: samgyetang day`), m: L(`${pname()} 삼계탕 골목, 11~20시`, `Samgyetang alley in ${pname()}, 11:00-20:00`), x: q?.x, z: q?.z, place: pname(), later: !openNow() };
    });
    let dialog = null, sel = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "boknal"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const say = t => el("p", "say", t);
    function open(last) {
      const parts = [el("h2", null, L("🍗 복날 삼계탕", "🍗 Boknal samgyetang"))];
      if (last) { parts.push(last); return frame(parts); }
      const w = which(), ds = days(cal().year);
      if (!w) { parts.push(el("p", null, L(`올해 복날: 초복 ${ds.cho.join("/")}, 중복 ${ds.jung.join("/")}, 말복 ${ds.mal.join("/")}`, `This year's boknal: Chobok ${ds.cho.join("/")}, Jungbok ${ds.jung.join("/")}, Malbok ${ds.mal.join("/")}`))); return frame(parts); }
      if (Y()[w]) { parts.push(el("p", null, L(`${P(NAMES[w])} 삼계탕은 이미 먹었어요.`, `You've already had your ${P(NAMES[w])} samgyetang.`))); return frame(parts); }
      if (!near() || !openNow()) { parts.push(el("p", null, L(`${pname()} 삼계탕 골목에서 열어요. 11~20시.`, `Open this at the samgyetang alley in ${pname()}. 11:00-20:00.`))); return frame(parts); }
      parts.push(el("p", null, L(`오늘은 ${P(NAMES[w])}. 삼계탕 골목 가게마다 줄이 섰다. 한 그릇 ${PRICE.toLocaleString()}원, 같이 먹을 친구를 셋까지 불러 한 그릇씩 사요.`, `Today is ${P(NAMES[w])}. Every samgyetang shop in the alley has a line. ${PRICE.toLocaleString()} won a bowl. Call up to three friends and treat them.`)));
      const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      for (const id of friends().slice(0, 8)) { const on = sel.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < 3 ? [...sel, id] : sel; open(); }); b.dataset.mate = id; fb.append(b); }
      parts.push(fb, el("p", "sub", L(`합계 ${(PRICE * (sel.length + 1)).toLocaleString()}원. 언제 줄 설까요?`, `Total ${(PRICE * (sel.length + 1)).toLocaleString()} won. When will you line up?`)));
      for (const k of Object.keys(WHEN)) { const b = btn(P(WHEN[k][0]), () => { const r = eat(sel, k); if (!r) return; if (!r.ok) return open(say(L("지갑이 모자라요. 친구를 줄이거나 돈을 모아 와요.", "Not enough money. Invite fewer friends or come back with more."))); sel = []; const p = el("div"); p.id = "boknal-done"; p.append(say(P(WHEN[k][1]))); for (const id of r.ids) p.append(el("p", "sub", L(`${nm(id)}: "다리는 네가 먹어. 오늘은 네가 쏜 날이니까."`, `${nm(id)}: "You take the drumstick. You're buying today."`))); if (r.all) p.append(el("p", "sub", L("🏅 올해 삼복을 다 챙겼다!", "🏅 All three boknal this year!"))); open(p); }); b.dataset.when = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      frame(parts);
    }
    K.boknal = { open, eat, which, days, get state() { return S; } };
  });
})();
