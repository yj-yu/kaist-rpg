/* campus-subway.js: 🚇 대전 도시철도 1호선. 시내버스 창(campus-transit.js)에 지하철 칸을 더한다(K.transitHooks).
   - 역이 있는 동네 여섯(노은, 유성온천, 월평, 시청 쪽 둔산, 중구청 쪽 은행동, 대전역)의 정류장 근처에서 다른 역 동네로 빠르게 간다.
   - 역 순서는 실제 1호선(반석 쪽에서 판암 쪽으로). 걸리는 시간은 실제 시각표(daejeon-metro.js), 자료가 없으면 한 역에 2분, 요금 1,400원(게임 요금), 버스와 30분 무료 환승. 캠퍼스에는 역이 없다.
   - 지나는 역 이름이 승차 화면에 뜬다. 도착은 busRide {mode:"subway"} 이벤트라 퀘스트가 그대로 센다.
   API: KRPG.subway = {LINE, served(id), ride(toId)}  끄기: ?subway=0 */
(function () {
  "use strict";
  if (/[?&]subway=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b);
  const LINE = [["반석", "Banseok"], ["지족", "Jijok"], ["노은", "Noeun", "noeun"], ["월드컵경기장", "World Cup Stadium"], ["현충원", "National Cemetery"], ["구암", "Guam"], ["유성온천", "Yuseong Spa", "yuseong-center"], ["갑천", "Gapcheon"], ["월평", "Wolpyeong", "wolpyeong-galma"], ["갈마", "Galma"], ["정부청사", "Government Complex"], ["시청", "City Hall", "dunsan-tanbang"], ["탄방", "Tanbang"], ["용문", "Yongmun"], ["오룡", "Oryong"], ["서대전네거리", "Seodaejeon Crossroads"], ["중구청", "Jung-gu Office", "daeheung-eunhaeng-seonhwa"], ["중앙로", "Jungang-ro"], ["대전역", "Daejeon Station", "station-market"], ["대동", "Daedong"], ["신흥", "Sinheung"], ["판암", "Panam"]];
  const FARE = 1400;
  K.onBuilt(function () {
    const idx = id => LINE.findIndex(s => s[2] === id);
    const served = id => idx(id) >= 0;
    const st = i => ({ label: LINE[i][0] + L("역", " Stn."), en: LINE[i][1] + " Station" });
    function ride(toId) {
      const from = K.transit?.nearStop?.(); if (!from || !served(from.id) || !served(toId) || from.id === toId) return Promise.resolve({ ok: false, why: "station" });
      const a = idx(from.id), b = idx(toId), dir = b > a ? 1 : -1, passing = [];
      for (let i = a + dir; i !== b; i += dir) passing.push(st(i));
      // 실제 시각표(daejeon-metro.js)가 있으면 다음 열차를 기다린 시간 + 탄 시간. 막차가 끊겼으면 타지 못한다.
      const tr = K.metroTimes?.ready ? K.metroTimes.trip(LINE[a][0], LINE[b][0]) : undefined;
      if (tr === null) { K.toast?.("🚇 " + L("오늘 열차가 끊겼어요. 첫차는 5시 30분쯤이에요.", "No more trains today. The first train is around 5:30."), true); return Promise.resolve({ ok: false, why: "closed" }); }
      return K.transit.ride(toId, { mode: "subway", fare: FARE, minutes: tr ? tr.wait + tr.ride + 3 : Math.abs(b - a) * 2 + 3, passing, from });
    }
    (K.transitHooks = K.transitHooks || []).push((parts, here, ui) => {
      if (!here || !served(here.id)) return;
      const a = idx(here.id), box = ui.el("div", "say");
      K.metroTimes?.load?.();
      const mt = K.metroTimes?.ready ? ["up", "dn"].map(d => { const n = K.metroTimes.next(a, d, 1)[0]; return n ? L(`${d === "up" ? "판암" : "반석"} 방면 ${n.wait}분 후`, `to ${d === "up" ? "Panam" : "Banseok"} in ${n.wait} min`) : ""; }).filter(Boolean).join(", ") : "";
      box.append(ui.el("strong", null, "🚇 " + L(`도시철도 1호선 ${LINE[a][0]}역`, `Metro Line 1, ${LINE[a][1]} Station`)), ui.el("p", "sub", (mt ? L(`다음 열차: ${mt}. `, `Next train: ${mt}. `) : "") + L(`실제 시각표대로, ${FARE.toLocaleString()}원, 버스와 30분 무료 환승.`, `Real timetable, ₩${FARE.toLocaleString()}, free transfer with buses within 30 min.`)));
      const row = ui.el("div", "row");
      for (const s of LINE) if (s[2] && s[2] !== here.id) { const n = Math.abs(idx(s[2]) - a), b = ui.btn(`${s[0]} (${n}${L("역", " stops")})`, () => { ui.close(); ride(s[2]); }); b.dataset.metro = s[2]; row.append(b); }
      box.append(row); parts.splice(2, 0, box);
    });
    K.subway = { LINE, served, ride };
  });
})();
