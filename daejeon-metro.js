/* daejeon-metro.js: 대전 도시철도 1호선을 실제 시각표대로 돌린다(content/daejeon/metro.json, tools/build_daejeon_metro.py).
   - 역 근처(역 점에서 110m 안, 출입구가 있는 교차로 쪽)에 가면 화면 위에 다음 열차 안내판이 뜬다: 방면별 남은 분, 시각, 지금 시간대 평소 승하차 인원.
   - campus-subway.js 승차는 다음 열차를 기다린 시간 + 시각표상 실제 걸리는 시간만큼 게임 시계를 넘긴다(K.metroTimes.trip).
   - 시각은 게임 시계(K.clock), 없으면 한국 시각. 평일과 휴일(토, 일, 공휴일) 시각표가 다르다.
   자료: 대전교통공사_열차시각표(data.go.kr 15000960), 대전교통공사_시간대별 승하차인원(15060591). 끄기: ?metro=0
   API: KRPG.metroTimes = {ready, stations, next(i, dir, n), trip(from, to), crowd(i), now()} */
(function () {
  "use strict";
  if (/[?&]metro=0\b/.test(location.search)) return;
  const K = window.KRPG = window.KRPG || {}, L = (a, b) => (window.I18N ? I18N.L(a, b) : a);
  const src = new URL(document.currentScript ? document.currentScript.src : location.href);
  const url = new URL("content/daejeon/metro.json" + src.search, src);
  // 역 점(Overture base subway_station, © OpenStreetMap contributors). daejeon-street-props.js 출입구와 같은 점, 반석 -> 판암 순서.
  const LL = [[127.3148, 36.39194], [127.31953, 36.38411], [127.31789, 36.37411], [127.3179, 36.36683], [127.32149, 36.35941], [127.33071, 36.35663],
    [127.34164, 36.3537], [127.35455, 36.35455], [127.36446, 36.35834], [127.37278, 36.35765], [127.38161, 36.3576], [127.38658, 36.35144],
    [127.38466, 36.34595], [127.39326, 36.3382], [127.40506, 36.3284], [127.41251, 36.32238], [127.41956, 36.32478], [127.4259, 36.32859],
    [127.43336, 36.33135], [127.44289, 36.32941], [127.44895, 36.31958], [127.45869, 36.31699]];
  const PTS = LL.map(([lon, lat]) => ({ x: (lon - 127.361) * 111320 * Math.cos(36.37 * Math.PI / 180), z: (36.37 - lat) * 110574 }));
  // 고정 공휴일(월-일)과 2026년 음력, 대체 공휴일. 자료에 없는 날은 주말만 휴일 시각표로 본다.
  const HOLI = new Set(["1-1", "3-1", "5-5", "6-6", "8-15", "10-3", "10-9", "12-25"]);
  const HOLI_Y = { 2026: ["2-16", "2-17", "2-18", "3-2", "5-24", "5-25", "6-3", "8-17", "9-24", "9-25", "9-26", "10-5"] };
  let data = null, loading = null;
  const load = () => loading || (loading = fetch(url).then(r => r.ok ? r.json() : null).then(d => { data = d; return d; }).catch(() => null));

  // 지금(분, 자정부터)과 시각표 종류.
  function now() {
    const c = K.clock;
    if (c && Number.isFinite(c.minutes)) {
      const cal = c.calendar, md = cal.month + "-" + cal.date;
      const holiday = cal.weekday === 0 || cal.weekday === 6 || HOLI.has(md) || (HOLI_Y[cal.year] || []).includes(md);
      return { min: Math.floor(((c.minutes % 1440) + 1440) % 1440), day: holiday ? "h" : "w" };
    }
    const d = new Date(Date.now() + 9 * 3600e3), md = (d.getUTCMonth() + 1) + "-" + d.getUTCDate();
    const holiday = d.getUTCDay() === 0 || d.getUTCDay() === 6 || HOLI.has(md) || (HOLI_Y[d.getUTCFullYear()] || []).includes(md);
    return { min: d.getUTCHours() * 60 + d.getUTCMinutes(), day: holiday ? "h" : "w" };
  }
  // 열차가 역 i에 서는 시각(분). 없으면 null.
  function at(train, i, dir) {
    const k = dir === "up" ? i - train[0] : train[0] - i;
    if (k < 0 || k > train.length - 2) return null;
    let t = train[1];
    for (let j = 0; j < k; j++) t += train[2 + j];
    return t;
  }
  // 역 i에서 dir 방면으로 from(분) 뒤에 오는 열차 n대: [{t, train}]. 자정 넘긴 막차(1440+)도 센다.
  function next(i, dir, n = 2, when) {
    if (!data) return [];
    const w = when || now(), list = data.tt[w.day][dir], out = [];
    const end = dir === "up" ? data.st.length - 1 : 0;
    for (const tr of list) {
      if (i === end) break; // 종착역에서는 그 방면으로 타지 않는다
      const t = at(tr, i, dir);
      if (t == null) continue;
      // 이 열차가 역 i 다음으로 더 가는지(종착이 i면 탈 수 없다)
      if (at(tr, i + (dir === "up" ? 1 : -1), dir) == null) continue;
      let d = t - w.min;
      if (t >= 1440 && w.min < 300) d = t - 1440 - w.min; // 0시 넘어 오는 막차(지금이 새벽일 때)
      if (d >= 0 && d <= 180) out.push({ t, wait: d, train: tr }); // 세 시간 넘게 기다려야 하면 오늘 운행은 끝난 것
    }
    out.sort((a, b) => a.wait - b.wait);
    return out.slice(0, n);
  }
  // 역 a에서 b까지: 다음 열차를 기다린 분 + 탄 시간(분).
  function trip(a, b, when) {
    if (!data || a === b) return null;
    const dir = b > a ? "up" : "dn";
    for (const n of next(a, dir, 8, when)) {
      const tb = at(n.train, b, dir);
      if (tb != null) return { wait: n.wait, ride: tb - n.t, depart: n.t % 1440, arrive: tb % 1440, dir };
    }
    return null; // 막차가 끊겼다
  }
  const crowd = (i, w = now()) => data ? data.pax[w.day][i][Math.floor(w.min / 60) % 24] : 0;
  const hhmm = m => String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  const idxOf = name => data ? data.st.findIndex(s => s[0] === name) : -1;

  K.metroTimes = {
    get ready() { return !!data; }, load, now, next, crowd, hhmm,
    get stations() { return data ? data.st : null; },
    points: PTS,
    // 이름(한글)으로도 받는다: trip("노은", "시청")
    trip(a, b, when) { if (typeof a === "string") a = idxOf(a); if (typeof b === "string") b = idxOf(b); return a >= 0 && b >= 0 ? trip(a, b, when) : null; }
  };

  if (typeof K.onBuilt !== "function") return;
  K.onBuilt(() => {
    const hud = document.getElementById("hud") || document.body;
    const box = document.createElement("div");
    box.id = "metro-board";
    box.style.cssText = "position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:4;min-width:220px;max-width:92vw;color:#fff;background:#0b2a55e6;border:2px solid #2f7de1;border-radius:8px;padding:6px 10px;font:13px/1.45 system-ui,sans-serif;pointer-events:none;display:none;box-shadow:0 2px 8px #0006";
    hud.append(box);
    let near = -1, last = "", acc = 1;
    K.onFrame(dt => {
      acc += dt; if (acc < .5) return; acc = 0;
      const p = K.player && K.player.pos;
      if (!p || (K.vehicles && K.vehicles.active)) { box.style.display = "none"; return; }
      let best = -1, bd = 110;
      for (let i = 0; i < PTS.length; i++) { const d = Math.hypot(PTS[i].x - p.x, PTS[i].z - p.z); if (d < bd) { bd = d; best = i; } }
      near = best;
      if (best < 0) { box.style.display = "none"; return; }
      if (!data) { load(); return; }
      const w = now(), s = data.st[best];
      const rows = [];
      for (const [dir, end] of [["up", data.st.length - 1], ["dn", 0]]) {
        if (best === end) continue;
        const term = data.st[end], n = next(best, dir, 2, w);
        const head = L(`${term[0]} 방면`, `To ${term[1]}`);
        if (!n.length) { rows.push(`<div>${head}: ${L("운행 끝", "Service ended")}</div>`); continue; }
        const txt = n.map(o => o.wait <= 1 ? L("곧 도착", "arriving") : L(`${o.wait}분 후`, `${o.wait} min`) + ` <span style="opacity:.7">${hhmm(o.t % 1440)}</span>`).join(", ");
        rows.push(`<div>${head}: <b>${txt}</b></div>`);
      }
      const pax = crowd(best, w);
      const busy = pax > 1500 ? L("붐빔", "busy") : pax > 600 ? L("보통", "moderate") : L("한산", "quiet");
      const html = `<div style="font-weight:700">🚇 ${L(`1호선 ${s[0]}역`, `Line 1 ${s[1]} Stn.`)} <span style="font-weight:400;opacity:.75">${w.day === "h" ? L("휴일 시각표", "holiday timetable") : L("평일 시각표", "weekday timetable")}</span></div>${rows.join("")}<div style="opacity:.8;font-size:12px">${L(`이 시간 평소 승하차 약 ${pax.toLocaleString()}명 (${busy})`, `Usually ~${pax.toLocaleString()} riders this hour (${busy})`)}</div>`;
      if (html !== last) { box.innerHTML = html; last = html; }
      box.style.display = "block";
    });
    K.metroTimes.nearStation = () => near;
  });
})();
