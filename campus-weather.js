/* campus-weather.js: 🌦️ 게임 날씨. 게임 달력(K.clock)으로 날마다 정해지는 대전 날씨를 K.weather에 낸다.
   이미 K.weather를 읽던 모듈(낚시, 반딧불이, 연을, 물안개, 청설모 등)이 이걸로 살아난다.
   - 달마다 평균 기온, 비 오는 날 비율은 대전 기후를 어림한 값(게임용). 하루를 오전, 오후, 밤 셋으로 나눠 날씨가 바뀔 수 있다. 영하 1도 아래 비는 눈.
   - K.weather = {kind: clear|cloudy|rain|snow, temp(°C), cloud(0~1), wet(0~1, 비 그친 뒤 마름), snow(쌓인 정도 0~1), icon, name()}
   - 화면: 시계 칸에 날씨 아이콘과 기온. 비, 눈이 오면 화면 위에 얇은 2D 캔버스로 빗줄기, 눈송이(WebGL 그리기 호출 없음, 실내에선 안 그림).
   - 처음 비 오는 날 룸메이트가 우산을 빌려준다(가방). 우산 없이 비를 맞고 걸으면 청결이 조금씩 준다. 이벤트 weather {kind, prev}
   API: K.weather.open() 휴대폰 날씨 앱(사흘 예보). 시험 ?weather=clear|cloudy|rain|snow (고정)  끄기 ?weather=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]weather=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const FORCE = (location.search.match(/[?&]weather=(clear|cloudy|rain|snow)\b/) || [])[1] || null;
  const KEY = "kaist.weather.v1";
  let S = { umbrella: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // 1~12월 평균 기온, 비(눈) 오는 날 비율, 흐린 날 비율 (어림값)
  const TEMP = [-1, 1.5, 6.5, 13, 18.5, 22.5, 25.5, 26, 21.5, 14.5, 7.5, 1];
  const WET = [.2, .2, .25, .28, .28, .35, .55, .45, .3, .2, .25, .25];
  const CLOUD = [.3, .3, .3, .3, .3, .4, .35, .3, .3, .25, .3, .3];
  const INFO = { clear: ["☀️", ["맑음", "Clear"]], cloudy: ["☁️", ["흐림", "Cloudy"]], rain: ["🌧️", ["비", "Rain"]], snow: ["🌨️", ["눈", "Snow"]] };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };

  K.onBuilt(() => {
    const day = () => K.clock?.day ?? 0, hour = () => K.clock?.hour ?? 12, month = () => K.clock?.calendar?.month ?? 3;
    const part = h => h < 11 ? 0 : h < 18 ? 1 : 2;
    // 그날 그 때의 날씨(정해진 값): 날마다 '비 오는 날'인지 먼저 정하고, 비 오는 날도 때마다 그칠 수 있다
    function at(d, h, m) {
      if (FORCE) return FORCE;
      const wetDay = mix("wd" + d) < WET[m - 1], p = part(h);
      const t = tempAt(d, h, m);
      if (wetDay && mix("wp" + d + ":" + p) < .7) return t < -1 ? "snow" : "rain";
      return mix("cl" + d + ":" + p) < CLOUD[m - 1] + (wetDay ? .3 : 0) ? "cloudy" : "clear";
    }
    function tempAt(d, h, m) {
      const base = TEMP[m - 1] + (mix("tp" + d) - .5) * 6, swing = Math.cos((h - 15) / 24 * Math.PI * 2) * 4.5;
      return Math.round((base + swing) * 10) / 10;
    }
    const W = { kind: "clear", temp: 10, cloud: .2, wet: 0, snow: 0, get icon() { return INFO[this.kind][0]; }, name() { return L(...INFO[this.kind][1]); }, at: (d, h) => at(d, h, month()), forecast() { const d = day(); return [8, 14, 20].map(h => at(d, h, month())); } };
    K.weather = W;
    let lastMin = -1, prev = null;
    function update() {
      const d = day(), h = hour(), m = month(), mins = Math.floor(d * 1440 + h * 60);
      if (mins === lastMin) return; const dt = lastMin < 0 ? 0 : Math.min(240, mins - lastMin); lastMin = mins;
      W.kind = at(d, h, m); W.temp = FORCE === "snow" ? -3 : tempAt(d, h, m);
      W.cloud = W.kind === "clear" ? .15 : W.kind === "cloudy" ? .7 : .95;
      if (W.kind === "rain") W.wet = Math.min(1, W.wet + dt / 30); else W.wet = Math.max(0, W.wet - dt / 240);
      if (W.kind === "snow") W.snow = Math.min(1, W.snow + dt / 180); else W.snow = Math.max(0, W.snow - dt / (W.temp > 3 ? 180 : 1200));
      if (prev !== W.kind) {
        const p = prev; prev = W.kind; badge();
        if (p) {
          K.emit("weather", { kind: W.kind, prev: p });
          if ((W.kind === "rain" || W.kind === "snow") && !K.inside) K.toast?.(`${W.icon} ` + (W.kind === "rain" ? L("비가 오기 시작했어요.", "It's starting to rain.") : L("눈이 내려요.", "It's snowing.")));
          if (W.kind === "rain" && !S.umbrella) giveUmbrella();
        }
      }
    }
    // 우산
    const regU = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.umbrella) K.bag.ITEMS.umbrella = { ic: "☂️", n: ["룸메이트 우산", "Roommate's umbrella"], price: 0, d: ["가방에 있으면 비를 맞아도 덜 젖어요. (먹을 수 없음)", "Keeps you drier in the rain while it's in your bag. (Not edible)"] }; };
    setTimeout(regU, 0);
    function giveUmbrella() { regU(); if (!K.bag?.state) return; S.umbrella = 1; save(); K.bag.state.inv.umbrella = 1; try { localStorage.setItem("kaist.bag.v1", JSON.stringify(K.bag.state)); } catch (e) {} K.toast?.("☂️ " + L("룸메이트: \"우산 없지? 내 거 가져가. 돌려줄 필요 없어, 집에 세 개야.\"", "Roommate: \"No umbrella? Take mine. Keep it, I have three.\""), true); }
    // 우산은 먹지 않게
    setTimeout(() => { const u = K.bag?.use; if (!u || K.bag.__umb) return; K.bag.__umb = 1; K.bag.use = function (id, ...a) { if (id === "umbrella") { K.toast?.("☂️ " + L("비 오면 알아서 펴요.", "It opens itself when it rains.")); return false; } return u.call(this, id, ...a); }; }, 0);
    // 시계 칸 배지
    let tag = null;
    function badge() {
      const st = document.querySelector("#gk-time .gk-time-stamp"); if (!st) return;
      if (!tag) { tag = document.createElement("span"); tag.id = "weather-badge"; tag.style.cssText = "font-size:12px;white-space:nowrap"; st.insertBefore(tag, st.lastChild); }
      tag.textContent = `${W.icon} ${Math.round(W.temp)}°`; tag.title = W.name();
    }
    // 비, 눈 2D 덮개
    let cv = null, ctx = null, drops = [];
    const low = /[?&]gfx=low\b/.test(location.search) || matchMedia?.("(pointer: coarse)")?.matches;
    function overlay(on, kind) {
      if (!on) { if (cv) cv.style.display = "none"; return; }
      if (!cv) { cv = document.createElement("canvas"); cv.id = "weather-fx"; cv.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:1"; document.body.append(cv); ctx = cv.getContext("2d"); }
      const w = innerWidth, h = innerHeight; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; drops = []; }
      cv.style.display = "block";
      const n = (kind === "snow" ? 90 : 140) * (low ? .5 : 1);
      while (drops.length < n) drops.push({ x: Math.random() * w, y: Math.random() * h, v: .6 + Math.random() * .6, s: Math.random() });
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = kind === "rain" ? "rgba(40,52,72,.16)" : "rgba(220,228,240,.08)"; ctx.fillRect(0, 0, w, h); // 흐린 하늘 느낌
      if (kind === "rain") { ctx.strokeStyle = "rgba(205,218,238,.5)"; ctx.lineWidth = 1.2; ctx.beginPath(); for (const p of drops) { ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 3, p.y + 14 * p.v); p.y += 22 * p.v; p.x -= 4 * p.v; if (p.y > h) { p.y = -20; p.x = Math.random() * (w + 60); } } ctx.stroke(); }
      else { ctx.fillStyle = "rgba(255,255,255,.8)"; for (const p of drops) { ctx.beginPath(); ctx.arc(p.x, p.y, 1.2 + p.s * 1.8, 0, 6.283); ctx.fill(); p.y += 1.6 * p.v; p.x += Math.sin((p.y + p.s * 100) / 40) * .6; if (p.y > h) { p.y = -5; p.x = Math.random() * w; } } }
    }
    let acc = 0, wetAcc = 0;
    K.onFrame?.(dt => {
      update();
      const falling = (W.kind === "rain" || W.kind === "snow") && !K.inside;
      acc += dt || .016; if (acc >= (low ? 1 / 20 : 1 / 40)) { acc = 0; overlay(falling, W.kind); }
      // 우산 없이 비 맞으며 걷기: 게임 시간 대신 실제 초로 조금씩
      if (falling && W.kind === "rain" && !(K.bag?.state?.inv?.umbrella > 0)) { wetAcc += dt || .016; if (wetAcc > 20) { wetAcc = 0; K.life?.add?.("clean", -2); } }
    });
    // 휴대폰 날씨 앱: 오늘과 다음 이틀, 오전, 오후, 밤
    let dlg = null;
    W.open = function () {
      if (!dlg) { dlg = document.createElement("dialog"); dlg.className = "album"; dlg.id = "weather-app"; document.body.append(dlg); }
      const el = (tg, x) => { const n = document.createElement(tg); if (x != null) n.textContent = x; return n; };
      const parts = [el("h2", `${W.icon} ` + L(`지금 ${W.name()}, ${Math.round(W.temp)}°`, `Now: ${W.name()}, ${Math.round(W.temp)}°`))];
      const c = K.clock?.calendar, WD = [["일", "Sun"], ["월", "Mon"], ["화", "Tue"], ["수", "Wed"], ["목", "Thu"], ["금", "Fri"], ["토", "Sat"]];
      for (let k = 0; k < 3; k++) {
        const dd = day() + k, wd = c ? (c.weekday + k) % 7 : 0, m = month();
        const row = el("p", null); row.style.cssText = "display:flex;gap:10px;align-items:center;margin:6px 0";
        const lab = el("strong", k === 0 ? L("오늘", "Today") : k === 1 ? L("내일", "Tomorrow") : L(WD[wd][0] + "요일", WD[wd][1])); lab.style.minWidth = "64px"; row.append(lab);
        for (const [hh, nm] of [[9, ["오전", "AM"]], [15, ["오후", "PM"]], [21, ["밤", "Night"]]]) { const k2 = at(dd, hh, m); row.append(el("span", `${L(...nm)} ${INFO[k2][0]} ${Math.round(FORCE === "snow" ? -3 : tempAt(dd, hh, m))}°`)); }
        parts.push(row);
      }
      parts.push(el("p", L("비, 눈 오는 날엔 조기축구, 산행, 음악분수가 쉬어요.", "Sunday football, hikes and the music fountain take rainy and snowy days off.")));
      const b = el("button", L("닫기", "Close")); b.type = "button"; b.style.color = "#eef2ff"; b.onclick = () => dlg.close(); const r = document.createElement("div"); r.className = "row"; r.append(b); parts.push(r);
      dlg.replaceChildren(...parts); if (!dlg.open) dlg.showModal();
    };
    update(); badge(); setTimeout(badge, 1500);
  });
})();
