/* campus-busrally.js: 🏁 대중교통 랠리. 캠퍼스 정류장 버스 창에서 하루 한 번 도전.
   - 그날 정해진 대전 동네 세 곳을 시내버스와 도시철도로 아무 순서로 찍고 KAIST로 돌아온다. 걸린 게임 시간으로 메달.
   - 순서를 잘 짜고 30분 무료 환승을 잘 쓰면 빨라진다. 택시를 타면 그날 도전은 기록 없이 끝(대중교통만).
   - 메달 기준은 그날 세 곳을 가장 좋은 순서로 버스만 탔을 때 시간 + 10분(금), +35분(은), +90분(동). 메달마다 XP와 교통비 일부 환급. 가장 빠른 기록을 남긴다.
   이벤트 busRallyStart {ids}, busRallyStop {id, n}, busRally {min, medal}
   API: KRPG.busRally = {start(), cur(), today(), state}  저장 "kaist.busrally.v1"  끄기 ?busrally=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]busrally=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.busrally.v1";
  let S = { cur: null, day: -1, best: null, total: 0, medals: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, medals: o.medals || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const mins = () => day() * 1440 + (K.clock?.hour ?? 12) * 60;
  // [id, 기준(최단 경로 버스 시간 +분), 아이콘, 이름, XP, 환급]
  const MEDALS = [["gold", 10, "🥇", ["금", "Gold"], 120, 4000], ["silver", 35, "🥈", ["은", "Silver"], 90, 3000], ["bronze", 90, "🥉", ["동", "Bronze"], 60, 2000]];

  K.onBuilt(() => {
    const T = () => K.transit;
    const places = () => T()?.places?.() || [];
    const pname = id => { const p = places().find(q => q.id === id); return p ? L(p.label || p.n || id, p.en || p.label || id) : T()?.nameOf?.(id) || id; };
    function today() {
      const ps = places().map(p => p.id).sort(); if (ps.length < 3) return [];
      const d = day(), h = t => { let x = d * 2654435761 >>> 0; for (const c of t) x = Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0; return x; };
      return ps.map(id => [h(id), id]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]);
    }
    // 그날 세 곳을 가장 좋은 순서로 버스만 탔을 때 걸리는 게임 시간(campus-transit.js 시간 공식)
    function par(ids) {
      const H = T()?.HOME, P = id => places().find(p => p.id === id); if (!H) return 120;
      const mt = (a, b) => Math.round(Math.hypot(a.x - b.x, a.z - b.z) / 300) + 5;
      const perm = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [x, ...r]));
      let best = 1e9; for (const o of perm(ids)) { const pts = [H, ...o.map(P), H]; if (pts.some(q => !q)) continue; let t = 0; for (let i = 1; i < pts.length; i++) t += mt(pts[i - 1], pts[i]); best = Math.min(best, t); }
      return best < 1e9 ? best : 120;
    }
    const limits = ids => { const p = par(ids); return MEDALS.map(m => p + m[1]); };
    function start() {
      if (S.cur || S.day === day()) return false;
      const ids = today(); if (ids.length < 3) return false;
      S.cur = { ids, got: {}, t0: mins(), lim: limits(ids) }; S.day = day(); save();
      K.emit("busRallyStart", { ids }); K.refreshGoals?.();
      K.toast?.("🏁 " + L(`대중교통 랠리 시작! ${ids.map(pname).join(" / ")} 찍고 KAIST로.`, `Transit rally on! Hit ${ids.map(pname).join(" / ")} and come back to KAIST.`), true);
      return true;
    }
    function finish() {
      const c = S.cur; if (!c) return null;
      const min = Math.round(mins() - c.t0), lim = c.lim || limits(c.ids), m = MEDALS.find((x, i) => min <= lim[i]);
      S.cur = null; S.total++;
      if (m) { S.medals[m[0]] = (S.medals[m[0]] || 0) + 1; K.rpg?.addXP?.(m[4], L(`대중교통 랠리 ${m[3][0]}메달`, `Transit rally ${m[3][1]} medal`)); K.wallet?.earn?.(m[5], L("랠리 교통비 환급", "Rally fare refund")); }
      else K.rpg?.addXP?.(30, L("대중교통 랠리 완주", "Transit rally finished"));
      const best = S.best == null || min < S.best; if (best) S.best = min; save();
      K.toast?.("🏁 " + (m ? L(`랠리 완주! ${min}분, ${m[2]} ${m[3][0]}메달${best ? ", 최고 기록" : ""}`, `Rally done! ${min} min, ${m[2]} ${m[3][1]}${best ? ", new best" : ""}`) : L(`랠리 완주! ${min}분. 메달은 다음에.`, `Rally done! ${min} min. No medal this time.`)), true);
      K.emit("busRally", { min, medal: m ? m[0] : null }); K.refreshGoals?.();
      return { min, medal: m ? m[0] : null };
    }
    K.on("busRide", e => {
      const c = S.cur; if (!c || !e) return;
      if (e.mode === "taxi") { S.cur = null; save(); K.refreshGoals?.(); K.toast?.("🏁 " + L("택시를 타서 오늘 랠리는 기록 없이 끝났어요. 내일 다시!", "You took a taxi, so today's rally ends unrecorded. Try again tomorrow!"), true); return; }
      if (c.ids.includes(e.to) && !c.got[e.to]) {
        c.got[e.to] = Math.round(mins() - c.t0); save(); const n = Object.keys(c.got).length;
        K.emit("busRallyStop", { id: e.to, n }); K.refreshGoals?.();
        setTimeout(() => K.toast?.("🏁 " + L(`랠리 ${n}/3: ${pname(e.to)} 도장! (${c.got[e.to]}분)`, `Rally ${n}/3: ${pname(e.to)} stamped! (${c.got[e.to]} min)`), true), 600);
      }
      if (e.to === "kaist" && Object.keys(c.got).length >= 3) setTimeout(finish, 900);
    });
    // 버스 창에 칸
    (K.transitHooks = K.transitHooks || []).push((parts, here, ui) => {
      const ids = today(); if (ids.length < 3) return;
      const box = ui.el("div", "say"); box.id = "busrally-row";
      if (S.cur) {
        const got = Object.keys(S.cur.got).length, el = Math.round(mins() - S.cur.t0);
        box.append(ui.el("div", null, "🏁 " + L(`랠리 중 ${got}/3, ${el}분 지남. 남은 곳: ${S.cur.ids.filter(i => !S.cur.got[i]).map(pname).join(" / ") || "KAIST로 귀환"}`, `Rally ${got}/3, ${el} min in. Left: ${S.cur.ids.filter(i => !S.cur.got[i]).map(pname).join(" / ") || "back to KAIST"}`)));
      } else if (S.day === day()) {
        box.append(ui.el("div", null, "🏁 " + L(`오늘 랠리는 끝났어요. 최고 기록 ${S.best ?? "-"}분.`, `Today's rally is done. Best ${S.best ?? "-"} min.`)));
      } else {
        box.append(ui.el("div", null, "🏁 " + L(`오늘의 대중교통 랠리: ${ids.map(pname).join(" / ")} 찍고 돌아오기. 금 ${limits(ids)[0]}분, 은 ${limits(ids)[1]}분, 동 ${limits(ids)[2]}분 안. 택시 금지.`, `Today's transit rally: ${ids.map(pname).join(" / ")} and back. Gold ${limits(ids)[0]}, silver ${limits(ids)[1]}, bronze ${limits(ids)[2]} min. No taxis.`)));
        if (here?.home || here?.id === "kaist") { const b = ui.btn(L("랠리 시작", "Start rally"), () => { if (start()) ui.close(); }); b.id = "busrally-start"; b.style.marginTop = "6px"; box.append(b); }
        else box.append(ui.el("small", null, L("KAIST 정류장에서 시작해요.", "Start from a KAIST stop.")));
      }
      parts.splice(Math.min(2, parts.length), 0, box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null; const left = c.ids.filter(i => !c.got[i]), el = Math.round(mins() - c.t0);
      return { ic: "🏁", color: "#e9c46a", t: L(`대중교통 랠리 ${3 - left.length}/3`, `Transit rally ${3 - left.length}/3`), m: L(`${el}분 지남. ${left.length ? "다음: " + left.map(pname).join(" / ") : "KAIST로 귀환"}`, `${el} min in. ${left.length ? "Next: " + left.map(pname).join(" / ") : "Back to KAIST"}`), go: () => T()?.open?.() };
    });
    K.busRally = { start, finish, today, cur: () => S.cur, get state() { return S; } };
  });
})();
