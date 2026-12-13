/* campus-liveweather.js: 🪟 창밖 진짜 대전. 휴대폰 날씨 앱(K.weather.open) 아래에 지금 실제 대전 유성구 날씨와 미세먼지 등급을 한 칸 붙인다.
   - 게임 날씨(K.weather)는 게임 달력을 따르므로 그대로 둔다. 이 칸은 참고용이라 게임에 영향을 주지 않는다.
   - Open-Meteo(키 없음, 공개 API) 현재값: 기온, 체감, 날씨 코드, PM10, PM2.5. 앱을 열 때만 받고 30분 동안 다시 쓴다. 3.5초 안에 안 오거나 막히면 "지금은 못 불러왔어요".
   - 미세먼지 등급은 한국 기준(PM10 30/80/150, PM2.5 15/35/75).
   API: KRPG.liveWeather = {get(), last, grade(v,cuts), describe(code)}  끄기 ?liveweather=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]liveweather=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const Q = "latitude=36.372&longitude=127.362&timezone=Asia%2FSeoul";
  const TTL = 30 * 60 * 1000;
  const describe = c => c === 0 ? ["☀️", L("맑음", "clear")] : c <= 3 ? ["⛅", L("구름", "cloudy")] : c === 45 || c === 48 ? ["🌫️", L("안개", "fog")]
    : (c >= 71 && c <= 77) || c === 85 || c === 86 ? ["❄️", L("눈", "snow")] : c >= 95 ? ["⛈️", L("뇌우", "thunderstorm")] : (c >= 51 && c <= 67) || (c >= 80 && c <= 82) ? ["🌧️", L("비", "rain")] : ["🌥️", L("흐림", "overcast")];
  const GR = [["좋음", "good", "#4fc3f7"], ["보통", "moderate", "#81c784"], ["나쁨", "bad", "#ffb74d"], ["매우 나쁨", "very bad", "#e57373"]];
  const grade = (v, cuts) => typeof v !== "number" ? null : GR[cuts.findIndex(x => v <= x) < 0 ? 3 : cuts.findIndex(x => v <= x)];
  const api = { last: null, at: 0, busy: null, grade, describe };
  const wait = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);
  const j = u => fetch(u).then(r => (r.ok ? r.json() : null)).catch(() => null);
  api.get = function () {
    if (api.last && Date.now() - api.at < TTL) return Promise.resolve(api.last);
    if (api.busy) return api.busy;
    if (navigator.onLine === false) return Promise.resolve(null);
    api.busy = wait(Promise.all([
      j(`https://api.open-meteo.com/v1/forecast?${Q}&current=temperature_2m,apparent_temperature,weather_code`),
      j(`https://air-quality-api.open-meteo.com/v1/air-quality?${Q}&current=pm10,pm2_5`)
    ]), 3500).then(r => {
      api.busy = null;
      const w = r?.[0]?.current, a = r?.[1]?.current;
      if (!w || typeof w.temperature_2m !== "number") return null;
      api.last = { temp: w.temperature_2m, feel: w.apparent_temperature, code: w.weather_code, pm10: a?.pm10, pm25: a?.pm2_5 }; api.at = Date.now();
      return api.last;
    });
    return api.busy;
  };
  K.onBuilt(() => {
    K.liveWeather = api;
    const hook = () => {
      const W = K.weather; if (!W?.open || W.__live) return !!W?.__live;
      W.__live = 1; const o = W.open;
      W.open = function (...a) {
        const r = o.apply(this, a);
        const dlg = document.getElementById("weather-app"); if (!dlg) return r;
        dlg.querySelector("#liveweather")?.remove();
        const box = document.createElement("div"); box.id = "liveweather"; box.className = "fact"; box.style.cssText = "margin:8px 0;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.06)";
        const h = document.createElement("strong"); h.textContent = L("🪟 창밖 진짜 대전 (유성구, 지금)", "🪟 Real Daejeon outside (Yuseong, now)");
        const p = document.createElement("p"); p.style.margin = "4px 0 0"; p.textContent = L("불러오는 중…", "Loading…");
        box.append(h, p);
        const row = dlg.querySelector(".row"); row ? row.before(box) : dlg.append(box);
        api.get().then(v => {
          if (!box.isConnected) return;
          if (!v) { p.textContent = L("지금은 못 불러왔어요. 게임 날씨는 그대로예요.", "Couldn't load it right now. Game weather is unchanged."); box.dataset.ok = "0"; return; }
          const [ic, nm] = describe(v.code);
          const g10 = grade(v.pm10, [30, 80, 150]), g25 = grade(v.pm25, [15, 35, 75]);
          p.textContent = `${ic} ${nm}, ${Math.round(v.temp)}°` + (typeof v.feel === "number" ? L(` (체감 ${Math.round(v.feel)}°)`, ` (feels ${Math.round(v.feel)}°)`) : "");
          if (g10 || g25) {
            const q = document.createElement("p"); q.style.margin = "2px 0 0";
            const span = (lab, g, val) => { const s = document.createElement("span"); s.textContent = `${lab} ${L(g[0], g[1])} ${Math.round(val)}`; s.style.color = g[2]; s.style.marginRight = "10px"; return s; };
            if (g10) q.append(span(L("미세먼지", "PM10"), g10, v.pm10)); if (g25) q.append(span(L("초미세먼지", "PM2.5"), g25, v.pm25));
            box.append(q);
            if ((g10 && GR.indexOf(g10) >= 2) || (g25 && GR.indexOf(g25) >= 2)) { const t = document.createElement("p"); t.className = "sub"; t.style.margin = "2px 0 0"; t.textContent = L("진짜 밖에 나간다면 마스크 챙기세요.", "If you head outside for real, bring a mask."); box.append(t); }
          }
          const s = document.createElement("p"); s.className = "sub"; s.style.margin = "2px 0 0"; s.textContent = L("자료: Open-Meteo. 게임 날씨와는 따로예요.", "Data: Open-Meteo. Separate from game weather."); box.append(s);
          box.dataset.ok = "1";
        });
        return r;
      };
      return true;
    };
    let n = 0; const t = setInterval(() => { if (hook() || ++n > 40) clearInterval(t); }, 250);
  });
})();
