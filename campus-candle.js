/* campus-candle.js: 🕯️ 향초 공방. 주말 13~19시 원도심(300m) 향초 공방(15,000원)에서 친구 하나를 떠올리며 향을 섞어 향초를 만든다. 하루 한 번.
   - 향은 넷(상큼한 귤, 포근한 라벤더, 차분한 나무, 달콤한 바닐라). 열 방울을 나눠 넣는다. 친구마다 좋아하는 비율이 있다(friendLike(id), 열 방울).
   - 친구의 한마디가 실마리(가장 좋아하는 향). 시향지로 두 번까지 맡아 보면 "조금 더 ~했으면" 하고 가장 모자란 향을 알려 준다.
   - 굳히고 나면 가방에 친구 이름 향초가 생기고, 다음에 그 친구를 직접 만날 때(bondPts) 저절로 건넨다. 얼마나 닮았나(score 0~10)로 우정 +2~+6(why "candle").
   이벤트 candle {step: make|give, id, score}
   API: KRPG.candle = {open(), make(id, drops), sniff(drops), friendLike(id), score(a, b), NOTES, state}  저장 "kaist.candle.v1"  끄기 ?candle=0, 시험 ?candleany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]candle=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.candle.v1", ANY = /[?&]candleany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa", FEE = 15000, DROPS = 10;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const NOTES = [
    ["🍊", ["귤", "Tangerine"], ["상큼", "zesty"], ["\"아침에 귤 까는 냄새 좋아. 정신이 번쩍 들어.\"", "\"I love the smell of peeling a tangerine in the morning. Wakes me right up.\""]],
    ["💜", ["라벤더", "Lavender"], ["포근", "soft"], ["\"라벤더 냄새 맡으면 잠이 잘 와. 이불 냄새 같아.\"", "\"Lavender puts me to sleep. Smells like fresh bedding.\""]],
    ["🌲", ["나무", "Cedarwood"], ["차분", "calm"], ["\"숲 냄새, 비 온 뒤 나무 냄새가 제일 좋아.\"", "\"Forest smell, trees after rain. That's the best.\""]],
    ["🍦", ["바닐라", "Vanilla"], ["달콤", "sweet"], ["\"빵집 앞 지나갈 때 나는 달달한 냄새 있잖아. 그거.\"", "\"That sweet smell when you walk past a bakery. That one.\""]]
  ];
  // 친구가 좋아하는 비율(순수): 열 방울, 가장 좋아하는 향이 가장 많다
  function friendLike(id) {
    const top = mix("cdl:" + id) % 4, v = [0, 0, 0, 0]; v[top] = 4 + mix("cdt:" + id) % 3;
    let left = DROPS - v[top], i = 0;
    while (left > 0) { const k = mix("cdr:" + id + ":" + i++) % 4; if (k !== top && v[k] < v[top] - 1) { v[k]++; left--; } if (i > 99) { v[(top + 1) % 4] += left; left = 0; } }
    return v;
  }
  const score = (a, b) => Math.max(0, 10 - a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0) / 2);
  let S = { day: -1, made: {}, n: 0, given: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, made: o.made || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const weekend = () => [0, 6].includes(K.clock?.calendar?.weekday);
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const openNow = () => ANY || (weekend() && h() >= 13 && h() < 19);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const reg = () => { const I = K.bag?.ITEMS; if (I && !I.candle) I.candle = { ic: "🕯️", n: ["손수 만든 향초", "Handmade candle"], price: 0, buff: { fun: 1 }, d: ["친구를 떠올리며 만든 향초. 그 친구를 만나면 건넨다.", "A candle made with a friend in mind. You'll hand it over when you meet them."] }; };
    setTimeout(reg, 0);
    let sniffs = 0, cur = null;
    function sniff(drops) {
      if (!cur || sniffs >= 2 || !Array.isArray(drops)) return null;
      sniffs++; const want = friendLike(cur);
      let gap = -1, k = -1; want.forEach((x, i) => { if (x - drops[i] > gap) { gap = x - drops[i]; k = i; } });
      return gap > 0 ? k : -1;
    }
    function make(id, drops) {
      if (S.day === d() || !near() || !openNow() || !friends().includes(id)) return null;
      if (!Array.isArray(drops) || drops.length !== 4 || drops.some(x => !(x >= 0)) || drops.reduce((a, b) => a + b, 0) !== DROPS) return null;
      if (K.wallet && !K.wallet.spend(FEE, L("향초 공방", "Candle workshop"))) return { broke: true };
      const sc = score(drops, friendLike(id));
      S.day = d(); S.n++; S.made[id] = { score: sc, day: d(), drops }; S.last = { id, score: sc, day: d() }; save();
      reg(); K.bag?.add?.("candle", 1);
      K.rpg?.addXP?.(30, L("향초 공방", "Candle workshop")); K.skills?.gain?.("art", 2);
      K.emit("candle", { step: "make", id, score: sc });
      cur = null; sniffs = 0;
      return { score: sc, want: friendLike(id) };
    }
    // 그 친구를 직접 만나면 건넨다
    const REMOTE = new Set(["text", "feed", "diary", "hletter", "podcast", "twentyq", "hotpack", "candle"]);
    K.on("bondPts", e => {
      if (!e?.id || REMOTE.has(e.why) || (e.n || 0) <= 0) return;
      const m = S.made[e.id]; if (!m || m.given || !(K.bag?.state?.inv?.candle > 0)) return;
      m.given = d(); S.given++; save();
      K.bag.state.inv.candle--; try { localStorage.setItem("kaist.bag.v1", JSON.stringify(K.bag.state)); } catch (x) {}
      const add = m.score >= 9 ? 6 : m.score >= 7 ? 4 : m.score >= 4 ? 3 : 2;
      K.bonds?.add?.(e.id, add, "candle");
      const nmx = nm(e.id);
      setTimeout(() => K.toast?.(m.score >= 9 ? L(`🕯️ ${nmx}에게 향초를 건넸다. 뚜껑을 열자마자 "이거 완전 내 냄새야!" 하고 눈이 동그래졌다.`, `🕯️ You give ${nmx} the candle. One whiff and their eyes go wide: "This is so me!"`) : m.score >= 6 ? L(`🕯️ ${nmx}에게 향초를 건넸다. "좋다. 방에 두면 딱이겠다."`, `🕯️ You give ${nmx} the candle. "Nice. Perfect for my room."`) : L(`🕯️ ${nmx}에게 향초를 건넸다. "오, 직접 만든 거야? 고마워!" 향은 조금 낯설어하는 눈치.`, `🕯️ You give ${nmx} the candle. "You made this? Thanks!" They seem a little unsure about the scent.`), true), 1600);
      K.emit("candle", { step: "give", id: e.id, score: m.score });
    });

    let dialog = null, drops = [0, 0, 0, 0], note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "candle"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🕯️ 원도심 향초 공방", "🕯️ Old-town candle workshop")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (S.day === d() && !cur) { if (!parts.length) parts.push(el("p", null, L("오늘은 향초를 만들었어요. 굳는 중.", "You made a candle today. It's setting."))); return frame(parts); }
      if (!near() || !openNow()) { parts.push(el("p", null, L("주말 13~19시, 원도심 골목 향초 공방(15,000원)에서 친구를 떠올리며 향을 섞어요. 친구가 좋아하는 냄새를 떠올려 보세요.", "Weekends 13:00-19:00, at an old-town candle workshop (₩15,000), blend scents with a friend in mind. Think about what they like to smell."))); return frame(parts); }
      const fs = friends();
      if (!fs.length) { parts.push(el("p", null, L("향초를 만들어 줄 친구가 아직 없어요.", "No friend to make a candle for yet."))); return frame(parts); }
      if (!cur) {
        parts.push(el("p", null, L("누구를 위한 향초인가요?", "Who's this candle for?")));
        const row = el("div", "row"); for (const id of fs.slice(0, 8)) { const b = btn(nm(id) + (S.made[id] ? " ✓" : ""), () => { cur = id; sniffs = 0; drops = [0, 0, 0, 0]; open(); }); b.dataset.for = id; row.append(b); } parts.push(row);
        return frame(parts);
      }
      const top = friendLike(cur).indexOf(Math.max(...friendLike(cur)));
      parts.push(el("p", "sub", L(`${jo(nm(cur), "이", "가")} 전에 한 말: `, `Something ${nm(cur)} once said: `) + P(NOTES[top][3])));
      const left = DROPS - drops.reduce((a, b) => a + b, 0);
      parts.push(el("p", null, L(`열 방울을 나눠 넣어요 (남은 ${left}방울)`, `Split ten drops (${left} left)`)));
      NOTES.forEach((n, i) => {
        const row = el("div", "row"); row.append(el("span", null, `${n[0]} ${P(n[1])} (${P(n[2])}) ${"●".repeat(drops[i])}${"○".repeat(Math.max(0, 6 - drops[i]))}`));
        const m = btn("−", () => { if (drops[i] > 0) drops[i]--; open(); }); m.dataset.note = i; m.dataset.d = "-1";
        const p = btn("+", () => { if (left > 0) drops[i]++; open(); }); p.dataset.note = i; p.dataset.d = "1";
        row.append(m, p); parts.push(row);
      });
      const row = el("div", "row");
      if (sniffs < 2) { const s = btn(L(`👃 시향지 맡아 보기 (${2 - sniffs}번)`, `👃 Test strip (${2 - sniffs} left)`), () => { const k = sniff(drops.slice()); note = k < 0 ? L(`"음, 이거면 ${nm(cur)} 좋아할 것 같은데?"`, `"Hm, I think ${nm(cur)} would like this."`) : L(`시향지를 흔들어 맡아 본다. 조금 더 ${P(NOTES[k][2])}했으면…`, `You wave the strip and sniff. A little more ${P(NOTES[k][2])}, maybe…`); open(); }); s.dataset.sniff = "1"; row.append(s); }
      if (left === 0) { const g = btn(L("🫙 붓고 굳히기 (15,000원)", "🫙 Pour and set (₩15,000)"), () => { const id = cur, r = make(id, drops.slice()); if (r?.broke) { note = L("지갑이 모자라요.", "Not enough money."); return open(); } if (!r) return open(); note = L(`${jo(nm(id), "을", "를")} 떠올리며 만든 향초가 굳었다. 가방에 넣었다. 다음에 만나면 건네자.`, `The candle you made thinking of ${nm(id)} has set. It's in your bag. Give it next time you meet.`); open(); }); g.dataset.make = "1"; row.append(g); }
      parts.push(row);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const pend = Object.entries(S.made).find(([id, m]) => !m.given && K.bag?.state?.inv?.candle > 0);
      if (pend) return { ic: "🕯️", color: "#f2c57c", t: L(`${nm(pend[0])}에게 향초 건네기`, `Give ${nm(pend[0])} the candle`), m: L("직접 만나면 건넨다", "Hand it over when you meet"), later: true };
      if (ANY || !openNow() || S.day === d() || !friends().length) return null;
      return { ic: "🕯️", color: "#f2c57c", t: L("향초 공방", "Candle workshop"), m: L("원도심, 19시까지", "Old town, until 19:00"), place: PLACE, later: true };
    });
    K.candle = { open, make, sniff, friendLike, score, NOTES, get state() { return S; } };
  });
})();
