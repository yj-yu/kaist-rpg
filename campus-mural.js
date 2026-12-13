/* campus-mural.js: 🎨 골목 벽화 다시 칠하기. 시내 이야기 하나(네 장). 대전역, 중앙시장 동네(동구 언덕 골목, 260m)에서 10~18시.
   - 시작: 마을 벽화를 처음 그렸던 주민 모임의 오 할머니(지어낸 인물)가 바랜 벽화를 다시 칠하고 싶어 한다.
   - 1장 주민 이야기: 주민 셋의 말을 듣고 모두가 좋아할 그림 주제를 고른다(셋 중 하나).
   - 2장 물감 섞기: 빨강, 노랑, 파랑, 하양 가운데 두 개를 섞어 필요한 색 셋을 만든다. 둘 이상 맞히면 통과, 아니면 내일 다시.
   - 3장 칠하는 날: 다음 주말(토, 일) 10~16시. 친구를 넷까지 부른다. 온 친구마다 +3.
   - 4장 공개: 칠하는 날 마치면 바로 동네 잔치. 벽화 사진(가방, 선물 가능).
   이벤트 muralStep {ch}, muralDone {ids, theme}
   API: KRPG.mural = {open(), accept(), theme(i), mix(a, b), paint(ids), THEMES, TARGETS, state}  저장 "kaist.mural.v1"  끄기 ?mural=0, 시험 ?muralany=1(자리, 시각, 날짜 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]mural=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.mural.v1", ANY = /[?&]muralany=1\b/.test(location.search), PLACE = "station-market";
  const VOICES = [
    ["🧓 철도 관사에 오래 산 할아버지", "🧓 A grandpa who lived in the old railway housing", "\"여기가 원래 기찻길 옆 마을이야. 기차 소리 듣고 자랐지.\"", "\"This was a village by the tracks. I grew up hearing the trains.\""],
    ["👧 골목에서 노는 아이", "👧 A kid playing in the alley", "\"꽃 많이 그려 주세요! 노란 꽃이요!\"", "\"Paint lots of flowers! Yellow ones!\""],
    ["🧑‍🍳 언덕 아래 분식집 사장님", "🧑‍🍳 The snack shop owner at the bottom of the hill", "\"밝은 색이면 좋겠어요. 사진 찍으러 오는 사람이 늘면 우리도 좋고.\"", "\"Bright colors, please. More people coming for photos helps us too.\""]
  ];
  // 주제: [글, 맞는가]
  const THEMES = [
    [["기찻길 따라 노란 꽃이 핀 밝은 마을", "A bright village with yellow flowers along the railway"], 1],
    [["차분한 회색빛 도시의 밤 풍경", "A calm gray city at night"], 0],
    [["바다와 커다란 고래", "The sea and a giant whale"], 0]
  ];
  const PAINT = { red: ["🔴", ["빨강", "Red"]], yellow: ["🟡", ["노랑", "Yellow"]], blue: ["🔵", ["파랑", "Blue"]], white: ["⚪", ["하양", "White"]] };
  // 만들 색: [이름, 섞을 두 물감]
  const TARGETS = [
    [["🟠 기차 몸통의 주황", "🟠 Orange for the train"], ["red", "yellow"]],
    [["🟢 꽃줄기의 초록", "🟢 Green for the stems"], ["blue", "yellow"]],
    [["🩵 하늘의 하늘색", "🩵 Sky blue for the sky"], ["blue", "white"]]
  ];
  let S = { ch: 0, ti: 0, ok: 0, day: -1, paintDay: -1, ids: [], done: 0, theme: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const shuf = (n, seed) => { const o = [...Array(n).keys()], r = mix(seed); for (let i = n - 1; i > 0; i--) { const j = (r >>> (i * 3)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 6;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const openNow = () => ANY || (h() >= 10 && h() < 18);
    const ready = () => near() && openNow();
    const nextWeekend = () => { const w = wd(); let k = (6 - w + 7) % 7; if (k === 0) k = 7; return d() + k; };
    const paintNow = () => ANY || ((d() === S.paintDay || d() === S.paintDay + 1) && h() >= 10 && h() < 16);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.walkphoto_mural) K.bag.ITEMS.walkphoto_mural = { ic: "🖼️", n: ["골목 벽화 사진", "Alley mural photo"], price: 0, buff: 10, d: ["다 같이 칠한 벽화 앞에서 찍은 사진. 보면 10분 동안 XP +10%. 친구에게 줄 수도 있다.", "A photo in front of the mural everyone painted. +10% XP for 10 min. Can be given as a gift."] }; };
    setTimeout(reg, 0);
    const step = ch => { S.ch = ch; save(); K.emit("muralStep", { ch }); };
    function accept() { if (S.ch !== 0 || !ready()) return false; step(1); return true; }
    function theme(i) {
      if (S.ch !== 1 || !ready() || !THEMES[i]) return null;
      if (!THEMES[i][1]) return { ok: false };
      S.theme = i; K.rpg?.addXP?.(20, L("벽화 주제", "Mural theme")); step(2); return { ok: true };
    }
    function mixPaint(a, b) {
      if (S.ch !== 2 || !ready() || (!ANY && S.day === d()) || !PAINT[a] || !PAINT[b] || a === b) return null;
      const want = TARGETS[S.ti][1], good = [a, b].sort().join() === want.slice().sort().join();
      if (good) S.ok++;
      S.ti++;
      const res = { good, want };
      if (S.ti >= TARGETS.length) {
        res.end = true; res.pass = S.ok >= 2; S.ti = 0; S.ok = 0;
        if (res.pass) { S.paintDay = ANY ? d() : nextWeekend(); K.rpg?.addXP?.(25, L("물감 섞기", "Mixing paint")); step(3); }
        else { S.day = d(); save(); }
      } else save();
      return res;
    }
    function paint(ids) {
      if (S.ch !== 3 || !near() || !paintNow()) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 4);
      for (const id of ids) K.bonds?.add?.(id, 3, "mural");
      S.ids = ids; S.done = 1; reg(); K.bag?.add?.("walkphoto_mural", 1);
      K.clock?.advance?.(180);
      K.life?.add?.("fun", 25); K.life?.add?.("energy", -15); if (ids.length) K.life?.add?.("social", 20);
      K.rpg?.addXP?.(80 + ids.length * 10, L("골목 벽화", "Alley mural"));
      step(4);
      K.emit("muralDone", { ids, theme: S.theme });
      return { ids };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.done || S.ch === 0) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      const m = [null, L("주민 이야기 듣고 주제 고르기, 10~18시", "Hear the residents and pick a theme, 10:00-18:00"), L("물감 섞기, 10~18시", "Mix the paints, 10:00-18:00"), L(`칠하는 날: ${Math.max(0, S.paintDay - d())}일 뒤 주말 10~16시`, `Painting day: the weekend in ${Math.max(0, S.paintDay - d())} day(s), 10:00-16:00`)][S.ch];
      return q ? { ic: "🎨", color: "#e9c46a", later: S.ch === 3 && !paintNow(), t: L("골목 벽화 다시 칠하기", "Repainting the alley mural"), m, x: q.x, z: q.z, place: pname() } : null;
    });
    // 화면
    let dialog = null, sel = [], pick = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "mural"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const say = t => el("p", "say", t);
    function open(last) {
      const parts = [el("h2", null, L("🎨 골목 벽화 다시 칠하기", "🎨 Repainting the alley mural"))];
      if (last) parts.push(last);
      if (S.done) { parts.push(el("p", null, L("언덕 골목 벽에 기찻길과 노란 꽃이 환하다. 주말이면 사진 찍는 사람들이 줄을 선다.", "Trains and yellow flowers brighten the hillside alley. On weekends people line up for photos."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 쪽 언덕 골목에서 열어요. 10~18시.`, `Open this in the hillside alley near ${pname()}. 10:00-18:00.`))); return frame(parts); }
      if (S.ch === 3) {
        if (!paintNow()) { parts.push(el("p", null, L(`칠하는 날은 ${Math.max(0, S.paintDay - d())}일 뒤 주말 10~16시예요.`, `Painting day is the weekend in ${Math.max(0, S.paintDay - d())} day(s), 10:00-16:00.`))); return frame(parts); }
        parts.push(el("p", null, L("사다리와 붓, 물감통이 골목에 놓였다. 오 할머니가 장갑을 나눠 준다. 같이 칠할 친구를 넷까지 불러요.", "Ladders, brushes and paint cans line the alley. Grandma Oh hands out gloves. Call up to four friends to paint with you.")));
        const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of friends().slice(0, 8)) { const on = sel.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < 4 ? [...sel, id] : sel; open(); }); b.dataset.mate = id; fb.append(b); }
        parts.push(fb);
        const g = btn(L("🖌️ 칠하기 시작", "🖌️ Start painting"), () => { const r = paint(sel); if (!r) return; sel = []; const p = el("div"); p.append(say(L("해가 기울 무렵 마지막 꽃잎을 칠했다. 오 할머니가 박수를 치자 골목 사람들이 하나둘 나와 사진을 찍는다.", "As the sun dips you paint the last petal. Grandma Oh claps, and neighbors come out one by one to take photos."))); for (const id of r.ids) p.append(el("p", "sub", L(`${nm(id)}: "내 손자국도 저기 어딘가 있다!"`, `${nm(id)}: "My handprint is somewhere on there!"`))); p.append(el("p", "sub", L("🖼️ 벽화 사진을 가방에 넣었다.", "🖼️ Mural photo added to your bag."))); p.id = "mural-done"; open(p); });
        g.dataset.step = "paint"; g.style.marginTop = "6px"; parts.push(g);
        return frame(parts);
      }
      if (!openNow()) { parts.push(el("p", null, L("10~18시에 와요. 주민들이 그때 나와 있어요.", "Come 10:00-18:00, when the residents are out."))); return frame(parts); }
      if (S.ch === 0) {
        parts.push(el("p", null, L("언덕 골목의 벽화가 비와 볕에 바랬다. 오 할머니가 벽을 쓰다듬는다. \"이거 우리가 십 년 전에 그린 거야. 다시 칠하고 싶은데, 젊은 손이 필요해.\"", "The hillside mural has faded in sun and rain. Grandma Oh runs a hand over the wall. \"We painted this ten years ago. I want to repaint it, but we need young hands.\"")));
        const b = btn(L("🎨 같이 칠해요", "🎨 Let's paint it together"), () => { if (accept()) open(say(L("오 할머니: \"먼저 동네 사람들 이야기부터 들어 봐. 다 같이 사는 벽이니까.\"", "Grandma Oh: \"Start by listening to the neighbors. Everyone lives with this wall.\""))); }); b.dataset.step = "accept"; parts.push(b);
      } else if (S.ch === 1) {
        for (const v of VOICES) parts.push(el("p", null, `${L(v[0], v[1])}: ${L(v[2], v[3])}`));
        parts.push(el("p", "sub", L("모두가 좋아할 주제는?", "Which theme would everyone love?")));
        for (const i of shuf(THEMES.length, "theme:" + d())) { const b = btn(P(THEMES[i][0]), () => { const r = theme(i); if (!r) return; open(say(r.ok ? L("오 할머니: \"그래, 그거야! 다들 좋아하겠다.\"", "Grandma Oh: \"Yes, that's it! Everyone will love it.\"") : L("오 할머니: \"음, 아까 들은 이야기랑은 좀 다르지 않아?\"", "Grandma Oh: \"Hmm, isn't that a bit different from what they told you?\""))); }); b.dataset.theme = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      } else if (S.ch === 2) {
        if (!ANY && S.day === d()) parts.push(el("p", null, L("물감이 다 엉겨 버렸다. 내일 새 물감으로 다시 해요.", "The paint has all clumped. Try again tomorrow with fresh cans.")));
        else {
          const t = TARGETS[S.ti];
          parts.push(el("p", "sub", L(`${S.ti + 1}/${TARGETS.length}. 두 물감을 골라 섞어요.`, `${S.ti + 1}/${TARGETS.length}. Pick two paints to mix.`)), el("p", null, P(t[0])));
          const row = el("div"); row.style.cssText = "display:flex;flex-wrap:wrap;gap:6px";
          for (const k of Object.keys(PAINT)) { const b = btn(`${pick.includes(k) ? "✅ " : ""}${PAINT[k][0]} ${P(PAINT[k][1])}`, () => { pick = pick.includes(k) ? pick.filter(x => x !== k) : pick.length < 2 ? [...pick, k] : pick; if (pick.length < 2) return open(); const [a, b2] = pick; pick = []; const r = mixPaint(a, b2); if (!r) return open(); open(say(r.end ? (r.pass ? L("오 할머니: \"색이 곱다. 이제 칠하는 날만 정하면 돼.\"", "Grandma Oh: \"Lovely colors. Now we just set the painting day.\"") : L("오 할머니: \"색이 좀 탁하네. 내일 다시 섞어 보자.\"", "Grandma Oh: \"A bit muddy. Let's mix again tomorrow.\"")) : r.good ? L("딱 원하던 색이 나왔다!", "Exactly the color you wanted!") : L(`색이 좀 다르다. 필요한 건 ${r.want.map(x => P(PAINT[x][1])).join(" + ")}.`, `Not quite. (It needed ${r.want.map(x => P(PAINT[x][1])).join(" + ")})`))); }); b.dataset.paint = k; row.append(b); }
          parts.push(row);
        }
      }
      frame(parts);
    }
    K.mural = { open, accept, theme, mix: mixPaint, paint, THEMES, TARGETS, get state() { return S; } };
  });
})();
