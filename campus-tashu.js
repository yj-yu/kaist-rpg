/* campus-tashu.js: 🚲 타슈(대전 공영자전거)로 동네 가기. 버스 창(transitHooks)에 칸을 더한다.
   - 지금 정류장(캠퍼스 정류장이나 시내 하차 지점)에서 7km 안 동네로 자전거를 타고 간다. 요금은 실제 타슈처럼 1시간까지 무료, 넘으면 30분마다 500원(7km 안이라 늘 1시간 안). 버스보다 느리다(시속 약 12km).
   - 밤에도 탈 수 있고 무료 환승은 없다. 타면 체력 능력치가 자라고, 처음 가는 길이면 'XP 자전거 길'이 붙는다.
   - campus-transit.js ride(id, {mode:"bike"})를 쓰므로 버스 도착 연출 없이 'busRide' 이벤트(mode bike)가 난다.
   이벤트 busRide {mode:"bike"} (transit이 냄), tashuRide {to, km}
   API: KRPG.tashu = {ride(id), list(), fareFor(min), state}  저장 "kaist.tashu.v1" {n, km, routes:{}}  끄기 ?tashu=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]tashu=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.tashu.v1", MAXD = 7000;
  const fareFor = mins => mins <= 60 ? 0 : Math.ceil((mins - 60) / 30) * 500; // 1시간 무료, 넘으면 30분마다 500원
  let S = { n: 0, km: 0, routes: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, routes: o.routes || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const T = () => K.transit;
    const pname = q => L(q.label || q.n || q.id, q.en || q.label || q.id);
    const minutes = d => Math.round(d / 200) + 4;
    function list(here) {
      const t = T(), p = K.player?.pos; if (!t || !p) return [];
      here = here || t.nearStop(); if (!here) return [];
      const all = [...(here.home || here.id === "kaist" ? [] : [t.HOME]), ...(t.places() || []).filter(q => q.id !== here.id)];
      return all.map(q => ({ q, d: Math.hypot(q.x - p.x, q.z - p.z) })).filter(o => o.d <= MAXD).sort((a, b) => a.d - b.d);
    }
    async function ride(id) {
      const t = T(); if (!t) return { ok: false };
      await t.load?.();
      const here = t.nearStop(), o = list(here).find(x => x.q.id === id); if (!o) return { ok: false, why: "far" };
      const key = (here.id || "kaist") + ">" + id, newRoute = !S.routes[key];
      const r = await t.ride(id, { mode: "bike", fare: fareFor(minutes(o.d)), minutes: minutes(o.d) });
      if (!r?.ok) return r;
      const km = Math.round(o.d / 100) / 10;
      S.n++; S.km = Math.round((S.km + km) * 10) / 10; S.routes[key] = 1; save();
      K.skills?.gain?.("str", 3 + Math.round(km));
      K.rpg?.addXP?.(newRoute ? 25 : 10, newRoute ? L("처음 달린 자전거 길", "A new bike route") : L("타슈 타기", "Tashu ride"));
      K.emit("tashuRide", { to: id, km });
      return r;
    }
    (K.transitHooks = K.transitHooks || []).push((parts, here, ui) => {
      if (!here) return;
      const ls = list(here); if (!ls.length) return;
      const box = ui.el("div", "say"); box.id = "tashu-row";
      box.append(ui.el("div", null, "🚲 " + L("타슈(공영자전거), 1시간까지 무료(넘으면 30분마다 500원). 7km 안 동네만, 버스보다 느리지만 밤에도 달려요.", "Tashu public bike, free for the first hour (₩500 per extra 30 min). Within 7 km only; slower than the bus but runs all night.")));
      const wrap = ui.el("div"); wrap.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;margin-top:6px";
      for (const { q, d } of ls.slice(0, 6)) { const b = ui.btn(`${pname(q)} (${minutes(d)}${L("분", " min")})`, () => { ui.close(); ride(q.id); }); b.dataset.tashu = q.id; wrap.append(b); }
      box.append(wrap); parts.splice(Math.min(3, parts.length), 0, box);
    });
    K.tashu = { ride, list, fareFor, get state() { return S; } };
  });
})();
