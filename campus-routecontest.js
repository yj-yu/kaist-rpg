/* campus-routecontest.js: 🗺️ 시민 버스 노선 공모전. 시내버스, 지하철을 열다섯 번 넘게 타면 시청이 "새 노선을 제안해 주세요" 공모를 연다(한 해 한 번, 14일 동안).
   - 카이스트에서 출발해 동네 넷을 순서대로 고른다. 점수: 이어지는 두 곳마다 내가 실제로 그 사이를 탄 횟수(양쪽 방향), 지하철 없는 동네에 닿으면 +2, 같은 동네 두 번이면 -2.
   - 내고 이레 뒤 결과 문자: 12점 넘으면 대상, 7점 넘으면 우수, 아니면 장려. 대상이면 내 노선이 "카이스트 순환 ○번"으로 생기고, 그 노선 위 두 동네 사이를 탈 때 하루 한 번 알림과 기분.
   이벤트 routeContest {step, stops, score, prize, year}
   API: KRPG.routeContest = {open(), announce(), pick(id), undo(), submit(), score(stops), pairs(), state}  저장 "kaist.routecontest.v1"  끄기 ?routecontest=0, 시험 ?routecontestany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]routecontest=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.routecontest.v1", ANY = /[?&]routecontestany=1\b/.test(location.search);
  const SUBWAY = new Set(["noeun", "yuseong-center", "wolpyeong-galma", "dunsan-tanbang", "daeheung-eunhaeng-seonhwa", "station-market"]);
  let S = { pairs: {}, rides: 0, year: -1, open: -1, picks: [], sent: -1, score: 0, prize: null, route: null, num: 0, rodeDay: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, pairs: o.pairs || {}, picks: o.picks || [] }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const pk = (a, b) => [a, b].sort().join("|");

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, yr = () => K.clock?.calendar?.year ?? 2026;
    const HOODS = ["yuseong-center", "noeun", "doryong-sinseong", "gwanpyeong-jeonmin", "dunsan-tanbang", "wolpyeong-galma", "doan-gwanjeo", "daeheung-eunhaeng-seonhwa", "station-market", "yongjeon-gayang", "daedeok-songchon", "junggu-south"];
    const hoods = () => HOODS;
    const nm = id => id === "kaist" ? L("카이스트", "KAIST") : (K.transit?.nameOf?.(id) || id);
    const live = () => S.open >= 0 && S.sent < 0 && d() <= S.open + 14;
    K.on("busRide", e => {
      if (!e || e.mode === "taxi" || e.mode === "bike") return;
      S.rides++;
      const H = hoods(), from = H.includes(e.from) ? e.from : "kaist", to = H.includes(e.to) ? e.to : "kaist";
      if (from !== to) S.pairs[pk(from, to)] = (S.pairs[pk(from, to)] || 0) + 1;
      save();
      if (S.route && from !== to && S.rodeDay !== d()) {
        const r = ["kaist", ...S.route], i = r.indexOf(from), j = r.indexOf(to);
        if (i >= 0 && j >= 0 && Math.abs(i - j) === 1) {
          S.rodeDay = d(); save();
          K.life?.add?.("fun", 6);
          setTimeout(() => K.toast?.(L(`🚌 내가 제안한 카이스트 순환 ${S.num}번을 탔다. 옆자리 학생이 "이 노선 진짜 편해" 한다.`, `🚌 Rode KAIST Loop ${S.num}, the route I proposed. The student next to me says, "This line is so handy."`), true), 2500);
        }
      }
    });
    function score(stops) {
      const r = ["kaist", ...stops]; let s = 0; const seen = new Set();
      for (let i = 1; i < r.length; i++) {
        s += S.pairs[pk(r[i - 1], r[i])] || 0;
        if (seen.has(r[i])) s -= 2; else if (!SUBWAY.has(r[i])) s += 2;
        seen.add(r[i]);
      }
      return s;
    }
    function announce() {
      if (S.year === yr() || live()) return null;
      S.year = yr(); S.open = d(); S.picks = []; S.sent = -1; S.prize = null; save();
      K.toast?.(L("🗺️ 대전시 알림: \"시민이 직접 짜는 새 버스 노선 공모전! 카이스트에서 출발하는 노선을 14일 안에 제안해 주세요.\"", "🗺️ Daejeon City: \"Design a new bus route! Propose a line starting from KAIST within 14 days.\""), true);
      K.refreshGoals?.(); return S.open;
    }
    function pick(id) { if (!live() || S.picks.length >= 4 || !hoods().includes(id)) return null; S.picks.push(id); save(); return S.picks.slice(); }
    function undo() { if (!live() || !S.picks.length) return null; S.picks.pop(); save(); return S.picks.slice(); }
    function submit() {
      if (!live() || S.picks.length !== 4) return null;
      S.sent = d(); S.score = score(S.picks); save();
      K.rpg?.addXP?.(20, L("노선 공모전 응모", "Route contest entry"));
      K.emit("routeContest", { step: "sent", stops: S.picks.slice(), score: S.score, prize: null, year: S.year });
      K.refreshGoals?.(); return { score: S.score };
    }
    function result() {
      const prize = S.score > 12 ? "grand" : S.score > 7 ? "merit" : "honor";
      S.prize = prize; S.open = -1;
      if (prize === "grand") { S.route = S.picks.slice(); S.num = 100 + (S.year % 100); }
      save();
      const nmP = { grand: L("대상", "Grand Prize"), merit: L("우수상", "Merit Award"), honor: L("장려상", "Honorable Mention") }[prize];
      K.toast?.(prize === "grand" ? L(`🏆 노선 공모전 ${nmP}! 다음 달부터 "카이스트 순환 ${S.num}번"이 내가 짠 길로 달린다.`, `🏆 Route contest ${nmP}! Starting next month, "KAIST Loop ${S.num}" runs on my route.`) : L(`🗺️ 노선 공모전 ${nmP}. 심사평: "실제로 타 본 사람의 노선이라 좋았습니다."`, `🗺️ Route contest: ${nmP}. Judges: "It reads like a route by someone who actually rides."`), true);
      K.rpg?.addXP?.({ grand: 120, merit: 60, honor: 30 }[prize], L("노선 공모전", "Route contest"));
      K.emit("routeContest", { step: "result", stops: S.picks.slice(), score: S.score, prize, year: S.year });
      K.refreshGoals?.(); return prize;
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 6) return; tick = 0;
      if (S.sent >= 0 && !S.prize && d() >= S.sent + 7) result();
      if (S.open >= 0 && S.sent < 0 && d() > S.open + 14) { S.open = -1; save(); K.refreshGoals?.(); }
      if (!ANY && S.rides >= 15 && S.year !== yr() && S.open < 0 && (S.sent < 0 || S.prize)) announce();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (live()) return { ic: "🗺️", color: "#5fb3a1", t: L("버스 노선 공모전", "Bus route contest"), m: L(`카이스트에서 동네 넷 (${S.picks.length}/4), ${S.open + 14 - d()}일 남음`, `KAIST + four stops (${S.picks.length}/4), ${S.open + 14 - d()} days left`), go: () => open(), later: true };
      if (S.sent >= 0 && !S.prize) return { ic: "🗺️", color: "#5fb3a1", t: L("노선 공모전 심사 중", "Route contest under review"), m: L(`${S.sent + 7 - d()}일 뒤 발표`, `Results in ${S.sent + 7 - d()} days`), later: true };
      return null;
    });

    let dialog = null;
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "routecontest"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🗺️ 시민 버스 노선 공모전", "🗺️ Citizen bus route contest"))];
      if (!live()) {
        parts.push(el("p", null, S.prize === "grand" && S.route ? L(`내가 짠 카이스트 순환 ${S.num}번: ${["kaist", ...S.route].map(nm).join(" → ")}`, `My KAIST Loop ${S.num}: ${["kaist", ...S.route].map(nm).join(" → ")}`) : S.sent >= 0 && !S.prize ? L("심사 중이에요.", "Under review.") : L("버스와 지하철을 자주 타면 시청에서 한 해 한 번 새 노선 공모를 열어요.", "Ride buses and the subway often and the city opens a route contest once a year.")));
      } else {
        parts.push(el("p", null, L("카이스트에서 출발해 동네 넷을 순서대로 골라요. 내가 실제로 자주 오간 구간, 지하철이 안 닿는 동네가 점수가 돼요.", "Start at KAIST and pick four stops in order. Stretches you actually ride and neighborhoods without a subway score points.")));
        parts.push(el("p", "say", ["kaist", ...S.picks].map(nm).join(" → ") + (S.picks.length < 4 ? " → …" : "")));
        if (S.picks.length < 4) {
          const g = el("div"); g.id = "routecontest-hoods";
          for (const id of hoods()) { const b = btn(`${SUBWAY.has(id) ? "🚇" : "🚌"} ${nm(id)}`, () => { pick(id); open(); }); b.dataset.id = id; b.style.cssText += ";margin:3px"; g.append(b); }
          parts.push(g);
        } else parts.push(el("p", null, L(`어림 점수 ${score(S.picks)}`, `Estimated score: ${score(S.picks)}`)));
        const r2 = el("div", "row");
        if (S.picks.length) r2.append(btn(L("하나 빼기", "Undo"), () => { undo(); open(); }));
        if (S.picks.length === 4) { const s = btn(L("제안서 내기", "Submit"), () => { submit(); open(); }); s.id = "routecontest-submit"; r2.append(s); }
        parts.push(r2);
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.routeContest = { open, announce, pick, undo, submit, score, result, pairs: () => ({ ...S.pairs }), get state() { return S; } };
  });
})();
