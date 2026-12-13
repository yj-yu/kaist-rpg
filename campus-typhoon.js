/* campus-typhoon.js: 🌀 태풍. 해마다 8월 20일~9월 25일 사이 하루나 이틀 태풍이 지나간다(해마다 날짜가 다름).
   - 전날 18시 넘어 알림, 당일 아침 7시 넘어 한 번 더. 목표판 줄.
   - 당일 버스나 지하철로 시내에 내리면 우산이 뒤집힌다(기운, 기분 조금, 하루 한 번).
   - 당일 18~24시 기숙사 카드에 "태풍 밤, 휴게실 모임" 단추. 친구 셋까지 불러 휴게실에서 보낸다(하루 한 번).
     놀 거리 하나(보드게임, 컵라면, 무서운 이야기)를 고르면 중간에 정전이 된다. 휴대폰 손전등, 창가에서 번개 구경, 촛불 가운데 고른다.
     기숙사에서 촛불은 안 된다(불 날 위험, 사감 선생님 주의). 안전하게 넘기면 친구 우정 +3, 촛불이면 +1(why "typhoon").
   이벤트 typhoonNight {ids, act, safe}, typhoonWet
   API: KRPG.typhoon = {open(), isDay(day), days(year), start(act, ids), dark(pick), state}  저장 "kaist.typhoon.v1"  끄기 ?typhoon=0, 시험 ?typhoonany=1(오늘이 태풍 날, 시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]typhoon=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.typhoon.v1", ANY = /[?&]typhoonany=1\b/.test(location.search), MAX = 3;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const ACTS = {
    game: ["🎲", ["보드게임", "Board games"], ["바람이 창을 흔들 때마다 주사위가 굴러간다.", "Every gust rattles the window and sends the dice rolling."]],
    ramen: ["🍜", ["컵라면 파티", "Cup ramen party"], ["정수기 뜨거운 물 앞에 줄을 섰다. 바깥은 빗소리뿐.", "You line up at the hot water dispenser. Outside, only rain."]],
    ghost: ["👻", ["무서운 이야기", "Scary stories"], ["\"그날 밤에도 이렇게 바람이 불었대…\" 누가 먼저 시작했다.", "\"It was windy just like this that night...\" someone begins."]]
  };
  const DARK = {
    phone: [["📱 휴대폰 손전등을 켠다", "📱 Turn on phone flashlights"], 1, ["손전등 넷이 천장에 별자리를 만들었다. 이야기가 더 잘 들렸다.", "Four flashlights made constellations on the ceiling. Somehow the talk got better."]],
    window: [["⚡ 창가에 모여 번개를 센다", "⚡ Gather at the window and count lightning"], 1, ["번개와 천둥 사이 초를 세다 보니 태풍이 멀어지는 게 느껴졌다.", "Counting seconds between flash and thunder, you could feel the storm moving away."]],
    candle: [["🕯️ 가방 속 향초에 불을 붙인다", "🕯️ Light a scented candle from your bag"], 0, ["불꽃을 본 사감 선생님이 달려왔다. \"기숙사에서 불은 절대 안 돼요.\" 다 같이 머쓱해졌다.", "The dorm supervisor rushed over at the flame. \"No open flames in the dorm, ever.\" Everyone felt sheepish."]]
  };
  let S = { day: -1, wet: -1, told: {}, cur: null, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, told: o.told || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const calAt = day => { const c = K.clock?.calendar || { year: 2026, month: 3, date: 2 }; const t = new Date(c.year, c.month - 1, c.date + (day - d())); return { year: t.getFullYear(), month: t.getMonth() + 1, date: t.getDate() }; };
    // 그해 태풍 날(달, 날짜): 8/20부터 36일 안에서 하나나 둘
    function days(year) {
      const r = mix("typhoon:" + year), a = r % 36, out = [a];
      if ((r >>> 8) % 2) { const b = (a + 7 + ((r >>> 12) % 14)) % 36; if (b !== a) out.push(b); }
      return out.map(k => { const t = new Date(year, 7, 20 + k); return [t.getMonth() + 1, t.getDate()]; });
    }
    const isDay = day => { if (ANY && day === d()) return true; const c = calAt(day); return days(c.year).some(([m, dt]) => m === c.month && dt === c.date); };
    const today = () => isDay(d());
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const openNow = () => today() && (ANY || h() >= 18) && S.day !== d();

    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 6) return; tick = 0;
      if (isDay(d() + 1) && h() >= 18 && !S.told["pre" + d()]) { S.told["pre" + d()] = 1; save(); K.toast?.(L("🌀 내일 태풍이 지나간대요. 창문 단속하고 시내 외출은 줄이세요.", "🌀 A typhoon passes through tomorrow. Secure your windows and stay in if you can."), true); }
      if (today() && h() >= 7 && !S.told["day" + d()]) { S.told["day" + d()] = 1; save(); K.toast?.(L("🌀 태풍이 지나가는 중. 버스는 다니지만 바람이 아주 세요.", "🌀 Typhoon passing. Buses are running, but the wind is fierce."), true); }
    });
    K.on("busRide", e => {
      if (!e || e.mode === "taxi" || e.to === "kaist" || !today() || S.wet === d()) return;
      S.wet = d(); save();
      K.life?.add?.("energy", -6); K.life?.add?.("fun", -3);
      setTimeout(() => K.toast?.(L("🌂 내리자마자 우산이 뒤집혔다. 오늘은 그냥 실내에 있자.", "🌂 Your umbrella flipped inside out the moment you stepped off. Maybe stay indoors today."), true), 1800);
      K.emit("typhoonWet", {});
    });
    function start(act, ids) {
      if (!openNow() || !ACTS[act] || S.cur) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, MAX);
      if (!ids.length) return null;
      S.cur = { act, ids }; save(); return S.cur;
    }
    function dark(pick) {
      const c = S.cur, x = DARK[pick]; if (!c || !x) return null;
      const safe = !!x[1];
      for (const id of c.ids) K.bonds?.add?.(id, safe ? 3 : 1, "typhoon");
      S.cur = null; S.day = d(); S.n++; S.last = { day: d(), ids: c.ids, safe }; save();
      K.life?.add?.("social", 10 + c.ids.length * 3); K.life?.add?.("fun", safe ? 10 : 3);
      K.clock?.advance?.(90);
      K.rpg?.addXP?.(safe ? 40 : 15, L("태풍 밤", "Typhoon night"));
      K.emit("typhoonNight", { ids: c.ids, act: c.act, safe });
      return { safe, say: x[2] };
    }
    (K.goalHooks = K.goalHooks || []).push(() => today() ? { ic: "🌀", color: "#5c7cfa", t: L("태풍 지나가는 날", "Typhoon day"), m: S.day === d() ? L("휴게실 모임 끝", "Lounge night done") : L("저녁엔 기숙사 휴게실에서 친구들과", "Evening: dorm lounge with friends"), go: () => open(), later: true } : null);
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "dorm" || !openNow()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#typhoon-card")?.remove();
      const box = el("div", "fact"); box.id = "typhoon-card";
      const b = el("button", null, L("🌀 태풍 밤, 휴게실 모임", "🌀 Typhoon night in the lounge")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); rw.before(box);
    });

    let dialog = null, sel = [], act = "game";
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "typhoon"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🌀 태풍 밤", "🌀 Typhoon night")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opt = (parts, label, attr, v, fn) => { const b = btn(label, fn); b.dataset[attr] = v; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; parts.push(b); };
    function open(msg) {
      const parts = []; if (msg) for (const m of [].concat(msg)) parts.push(el("p", "say", m));
      if (S.cur) {
        parts.push(el("p", null, P(ACTS[S.cur.act][2])));
        parts.push(el("p", null, L("펑! 갑자기 불이 다 나갔다. 복도까지 깜깜하다.", "Pop! Every light goes out. Even the hallway is pitch dark.")));
        for (const [k, x] of Object.entries(DARK).sort((a, b) => mix(d() + a[0]) - mix(d() + b[0]))) opt(parts, P(x[0]), "dark", k, () => { const r = dark(k); open(r ? [P(r.say), r.safe ? L("새벽에 불이 다시 들어왔다. 바람도 잦아들었다.", "Power came back before dawn. The wind died down too.") : L("손전등으로 바꾸고 나서야 다시 웃을 수 있었다.", "Only after switching to flashlights could everyone laugh again.")] : null); });
        return frame(parts);
      }
      if (!today()) { parts.push(el("p", null, L("늦여름 태풍이 지나가는 날 저녁, 기숙사 카드에서 친구들과 휴게실에 모일 수 있어요.", "On a late-summer typhoon evening, you can gather friends in the dorm lounge from a dorm card."))); return frame(parts); }
      if (S.day === d()) { if (!msg) parts.push(el("p", null, L("오늘 밤은 이미 휴게실에서 보냈어요.", "You already spent tonight in the lounge."))); return frame(parts); }
      if (!openNow()) { parts.push(el("p", null, L("저녁 6시부터 휴게실에 모일 수 있어요.", "The lounge gathering starts at 18:00."))); return frame(parts); }
      const fs = friends();
      if (!fs.length) { parts.push(el("p", null, L("같이 있을 친구가 있어야 해요(우정 1단계 이상).", "You need friends to hang out with (friendship 1+)."))); return frame(parts); }
      parts.push(el("p", null, L("창밖에서 나무가 휘청인다. 휴게실에 누굴 부를까?", "Trees bend outside the window. Who do you call to the lounge?")));
      const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      for (const id of fs.slice(0, 10)) { const on = sel.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < MAX ? [...sel, id] : sel; open(); }); b.dataset.mate = id; fb.append(b); }
      parts.push(fb);
      const ab = el("div"); ab.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;margin-top:6px";
      for (const [k, a] of Object.entries(ACTS)) { const b = btn(`${act === k ? "✅ " : ""}${a[0]} ${P(a[1])}`, () => { act = k; open(); }); b.dataset.act = k; ab.append(b); }
      parts.push(ab);
      const go = btn(L("🛋️ 휴게실로", "🛋️ To the lounge"), () => { if (!start(act, sel)) return K.toast?.(L("친구를 한 명 이상 불러요.", "Call at least one friend.")); sel = []; open(); });
      go.id = "typhoon-go"; go.style.marginTop = "8px"; parts.push(go);
      frame(parts);
    }
    K.typhoon = { open, isDay, days, start, dark, ACTS, DARK, get state() { return S; } };
  });
})();
