/* campus-firstsnow.js: ❄️ 첫눈 약속. 그해 겨울 처음 눈이 내리면(K.weather.kind === "snow") 가장 친한 친구(우정 2단계 이상) 하나가 연락한다.
   - "첫눈 오면 만나기로 했잖아!" 친구마다 정해진 자리(장영실상, 오리연못, 정문) 가운데 하나에서 두 시간(게임 시각) 안에 만나야 한다.
   - 도착하면 할 일을 고른다(눈송이 받기, 소원 빌기, 자판기 유자차). 친구 마음에 드는 것이면 우정이 더 오른다.
   - 늦으면 친구가 눈사람 반쯤 만들어 놓고 기다리고 있다(조금만 오름). 겨울마다 한 번.
   이벤트 firstSnow {id, late, pick, liked}
   API: KRPG.firstSnow = {ask(), meet(pick), spot(id), state, cur}  저장 "kaist.firstsnow.v1"  끄기 ?firstsnow=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]firstsnow=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.firstsnow.v1";
  let S = { winter: -1, cur: null, n: 0, ids: [] };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const SPOTS = [
    { id: "statue", x: 96.8, z: 90.9, n: ["장영실상 앞", "the Jang Yeong-sil statue"] },
    { id: "pond", x: 140, z: 218, n: ["오리연못", "the duck pond"] },
    { id: "gate", x: 253, z: 435, n: ["정문", "the main gate"] }
  ];
  const PICKS = {
    flake: ["❄️", ["장갑에 눈송이 받아 보기", "Catch snowflakes on your gloves"], ["\"봐, 이거 육각형이야. 진짜 육각형!\"", "\"Look, it's a hexagon. A real hexagon!\""]],
    wish: ["🌠", ["첫눈 보며 소원 빌기", "Make a wish on the first snow"], ["\"뭐 빌었어? 아냐, 말하지 마. 안 이루어진대.\"", "\"What did you wish for? No, don't tell me. It won't come true.\""]],
    tea: ["🍵", ["자판기 유자차 나눠 마시기", "Share citron tea from a vending machine"], ["\"손이 녹는다. 이게 겨울이지.\"", "\"My hands are thawing. This is winter.\""]]
  };
  const PK = Object.keys(PICKS);
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const now = () => d() * 24 + h();
    const winter = () => { const c = K.clock?.calendar; if (!c) return 0; return c.month <= 3 ? c.year - 1 : c.year; };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const best = () => { const fs = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id); fs.sort((a, b) => (K.bonds?.score?.(b) || 0) - (K.bonds?.score?.(a) || 0)); return fs[0] || null; };
    const spot = id => SPOTS[mix("snowspot" + id) % SPOTS.length];
    const fave = id => PK[mix("snowpick" + id) % PK.length];
    function ask() {
      if (S.cur || S.winter === winter()) return null;
      const id = best(); S.winter = winter();
      if (!id) { save(); return null; }
      const sp = spot(id); S.cur = { id, spot: sp.id, until: now() + 2, day: d() }; save();
      K.toast?.(`❄️ ${emo(id)} ` + L(`${nm(id)}: "첫눈 온다! 첫눈 오면 만나기로 했잖아. ${sp.n[0]}에서 기다릴게, 두 시간 안에 와."`, `${nm(id)}: "First snow! We said we'd meet when it came. I'll wait at ${sp.n[1]}, come within two hours."`), true);
      return S.cur;
    }
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "firstsnow"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function meet(pick) {
      const c = S.cur; if (!c || !PICKS[pick]) return null;
      const late = now() > c.until, liked = fave(c.id) === pick;
      S.cur = null; S.n++; if (!S.ids.includes(c.id)) S.ids.push(c.id); save();
      const add = late ? 1 : liked ? 9 : 6;
      K.bonds?.add?.(c.id, add, "firstSnow");
      K.rpg?.addXP?.(late ? 20 : 60, L("첫눈 약속", "First-snow promise"));
      K.life?.add?.("social", 20); K.life?.add?.("fun", 10); K.clock?.advance?.(30);
      K.emit("firstSnow", { id: c.id, late, pick, liked });
      return { id: c.id, late, pick, liked, add };
    }
    function arrive() {
      const c = S.cur; if (!c) return;
      const late = now() > c.until, sp = SPOTS.find(s => s.id === c.spot);
      const parts = [el("h2", null, L("❄️ 첫눈 약속", "❄️ First-snow promise"))];
      parts.push(el("p", null, late
        ? L(`${sp.n[0]}, ${emo(c.id)} ${nm(c.id)}: 눈사람을 반쯤 만들어 놓고 서 있다. "늦었잖아. 그래도 왔네."`, `${nm(c.id)} stands at ${sp.n[1]} beside a half-built snowman. "You're late. But you came."`)
        : L(`${sp.n[0]}, ${emo(c.id)} ${nm(c.id)}: 머리에 눈을 소복이 얹고 손을 흔든다. "진짜 왔네!"`, `At ${sp.n[1]}, ${emo(c.id)} ${nm(c.id)} waves, hair dusted with snow. "You actually came!"`)));
      const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:6px";
      for (const k of PK) { const b = btn(`${PICKS[k][0]} ${P(PICKS[k][1])}`, () => { const r = meet(k); if (r) endView(r); }); b.dataset.pick = k; box.append(b); }
      parts.push(box); frame(parts);
    }
    function endView(r) {
      const h3 = el("h3", null, r.late ? L("❄️ 늦었지만 첫눈", "❄️ Late, but still the first snow") : r.liked ? L("💙 딱 이거였어", "💙 Exactly right") : L("❄️ 첫눈 약속 지킴", "❄️ Promise kept")); h3.id = "firstsnow-done";
      const parts = [el("h2", null, L("❄️ 첫눈 약속", "❄️ First-snow promise")), h3, el("p", "say", `${nm(r.id)}: ` + P(PICKS[r.pick][2]))];
      if (r.liked && !r.late) parts.push(el("p", null, L("친구가 하고 싶던 게 바로 이거였다.", "That was exactly what your friend had in mind.")));
      parts.push(el("p", "sub", L(`우정 +${r.add}, XP +${r.late ? 20 : 60}`, `Friendship +${r.add}, +${r.late ? 20 : 60} XP`)));
      frame(parts);
    }
    // 눈이 처음 오는 때와 약속 자리 도착을 살핀다(게임 분 단위로만)
    let lastMin = -1;
    K.onFrame?.(() => {
      const m = Math.floor(now() * 60); if (m === lastMin) return; lastMin = m;
      if (!S.cur && K.weather?.kind === "snow" && S.winter !== winter()) ask();
      const c = S.cur; if (!c) return;
      if (now() > c.until + 4 || d() > c.day + 1) { const id = c.id; S.cur = null; save(); K.toast?.(`❄️ ${emo(id)} ` + L(`${nm(id)}: "눈 다 녹았다… 내년 첫눈엔 꼭 보자."`, `${nm(id)}: "The snow's all melted... next year's first snow, for sure."`)); return; }
      const sp = SPOTS.find(s => s.id === c.spot), p = K.player?.pos;
      if (p && Math.hypot(p.x - sp.x, p.z - sp.z) < 14 && !(dialog && dialog.open) && !document.querySelector("dialog[open]")) arrive();
    });
    (K.goalHooks = K.goalHooks || []).push(() => { const c = S.cur; if (!c) return null; const sp = SPOTS.find(s => s.id === c.spot); return { ic: "❄️", color: "#5dade2", t: L(`첫눈 약속: ${nm(c.id)}`, `First-snow promise: ${nm(c.id)}`), m: P(sp.n), x: sp.x, z: sp.z }; });
    K.firstSnow = { ask, meet, spot, open: () => S.cur && arrive(), get state() { return S; }, get cur() { return S.cur; } };
  });
})();
