/* campus-bathhouse.js: ♨️ 송촌 동네 목욕탕. 대덕, 송촌 동네(daedeok-songchon) 정류장 300m 안, 6~20시, 하루 한 번(입욕료 9000원).
   - 여덟 번(한 번에 10분) 탕을 고른다: 온탕, 열탕, 냉탕, 사우나, 쉬기, 때밀기. 몸 열기(0~100)와 개운함이 바뀐다.
   - 열기가 100을 넘으면 어질어질(개운함 -20, 열기 60으로). 열기가 낮을 때 냉탕은 덜덜(개운함 -5). 때는 열기 50 넘어 불었을 때 밀어야 잘 나온다.
   - 친구(우정 1단계 이상)와 가면 때밀기가 "서로 등 밀어 주기"가 되어 우정 +1(why "bath", 한 번만).
   - 끝나면 바나나우유 하나(가방 milk). 개운함 90 넘으면 "개운 만점". XP 20 + 개운함/5, 기운 +30, 청결 +80.
   이벤트 bathHouse {fresh, mate, dizzy, n, best}
   API: KRPG.bathHouse = {open(), go(mate), act(id), ACTS, state}  저장 "kaist.bathhouse.v1"  끄기 ?bathhouse=0, 시험 ?bathhouseany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bathhouse=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.bathhouse.v1", ANY = /[?&]bathhouseany=1\b/.test(location.search), PLACE = "daedeok-songchon", FEE = 9000, TURNS = 8;
  // id, 아이콘, 이름, 열기, 개운함
  const ACTS = [
    ["warm", "🛁", ["온탕", "Warm bath"], 15, 10],
    ["hot", "🔥", ["열탕", "Hot bath"], 30, 18],
    ["cold", "🧊", ["냉탕", "Cold plunge"], -35, 8],
    ["sauna", "🧖", ["사우나", "Sauna"], 40, 22],
    ["rest", "🪑", ["평상에서 쉬기", "Rest on the bench"], -10, 2],
    ["scrub", "🧽", ["때밀기", "Body scrub"], 0, 0]
  ];
  let S = { day: -1, n: 0, best: 0, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:3px"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const pname = () => K.transit?.nameOf?.(PLACE) || L("송촌", "Songchon");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const openNow = () => ANY || (h() >= 6 && h() < 20);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function go(mate) {
      if (S.day === d() || S.cur || !near() || !openNow()) return null;
      if (mate && !friends().includes(mate)) mate = null;
      if (K.wallet && !K.wallet.spend(FEE, L("목욕탕", "Bathhouse"))) return null;
      S.day = d(); S.cur = { mate: mate || null, heat: 30, fresh: 0, turn: 0, dizzy: 0, scrubbed: 0, log: [] }; save();
      return S.cur;
    }
    function act(id) {
      const c = S.cur, a = ACTS.find(x => x[0] === id); if (!c || !a || c.turn >= TURNS) return null;
      c.turn++; K.clock?.advance?.(10);
      let line;
      if (id === "scrub") {
        if (c.heat >= 50) { c.fresh += 20; line = c.mate ? L(`${nm(c.mate)}와 서로 등을 밀어 줬다. 국수가 한 그릇씩 나왔다.`, `You and ${nm(c.mate)} scrub each other's backs. Very productive.`) : L("때가 술술 밀린다. 몸이 가벼워졌다.", "The scrub works wonders. You feel lighter."); if (c.mate && !c.scrubbed) { c.scrubbed = 1; K.bonds?.add?.(c.mate, 1, "bath"); } }
        else { c.fresh += 5; line = L("아직 덜 불었다. 살갗만 빨개졌다.", "Not soaked enough yet. Just red skin."); }
        c.heat = Math.max(0, c.heat - 5);
      } else {
        const coldShiver = id === "cold" && c.heat < 30;
        c.heat += a[3]; c.fresh += coldShiver ? -5 : a[4];
        line = coldShiver ? L("덜덜덜. 몸이 아직 안 데워졌는데 냉탕이라니.", "Brrr. Cold plunge before warming up was a mistake.") : P(a[2]) + L(", 좋다.", ". Nice.");
        if (c.heat > 100) { c.dizzy++; c.fresh -= 20; c.heat = 60; line = L("앗, 어질어질. 평상에 누워 한참 쉬었다.", "Whoa, dizzy. You lie on the bench for a while."); }
        c.heat = Math.max(0, Math.min(100, c.heat));
      }
      c.fresh = Math.max(0, Math.min(100, c.fresh)); c.log.push(id); save();
      if (c.turn >= TURNS) finish();
      return { line, heat: c.heat, fresh: c.fresh };
    }
    let last = null;
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.best = Math.max(S.best, c.fresh); save();
      K.bag?.add?.("milk", 1);
      K.life?.add?.("energy", 30); K.life?.add?.("clean", 80);
      K.rpg?.addXP?.(20 + Math.round(c.fresh / 5), L("동네 목욕탕", "Neighborhood bathhouse"));
      K.emit("bathHouse", { fresh: c.fresh, mate: c.mate, dizzy: c.dizzy, n: S.n, best: S.best });
      last = c;
    }

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bathhouse"; document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.replaceChildren(el("h2", null, L("♨️ 송촌 동네 목욕탕", "♨️ Songchon bathhouse")), ...parts, row);
      if (!dialog.open) dialog.showModal();
    }
    const bar = (v, col) => { const o = el("div"); o.style.cssText = "height:8px;background:#223;border-radius:4px;margin:2px 0 6px"; const i = el("div"); i.style.cssText = `height:8px;width:${v}%;background:${col};border-radius:4px`; o.append(i); return o; };
    function render(msg) {
      const c = S.cur;
      if (!c) {
        const box = el("div"); box.id = "bathhouse-done";
        if (last) {
          box.append(el("p", "say", last.fresh >= 90 ? L("개운 만점! 탈의실 선풍기 앞에서 바나나우유를 땄다.", "Perfectly refreshed! You crack open a banana milk in front of the locker room fan.") : L(`개운함 ${last.fresh}. 바나나우유로 마무리.`, `Refreshment ${last.fresh}. Finished with a banana milk.`)));
          box.append(el("p", "sub", L("🥛 바나나우유 +1 (가방), 청결 +80, 기운 +30", "🥛 Banana milk +1 (bag), cleanliness +80, energy +30")));
          if (last.mate && last.scrubbed) box.append(el("p", null, L(`${emo(last.mate)} ${nm(last.mate)}: "등 밀어 주는 사이면 끝난 거다, 우리." (우정 +1)`, `${emo(last.mate)} ${nm(last.mate)}: "Back-scrub buddies. That's it, we're bonded for life." (bond +1)`)));
        }
        return frame([box]);
      }
      const parts = [];
      if (msg) parts.push(msg);
      parts.push(el("p", "sub", L(`${c.turn}/${TURNS}번째 10분`, `Turn ${c.turn}/${TURNS} (10 min each)`) + (c.mate ? L(`, 함께: ${emo(c.mate)} ${nm(c.mate)}`, `, with ${emo(c.mate)} ${nm(c.mate)}`) : "")));
      parts.push(el("div", null, L(`🌡️ 몸 열기 ${c.heat}`, `🌡️ Body heat ${c.heat}`)), bar(c.heat, c.heat > 85 ? "#ef476f" : "#ffd166"));
      parts.push(el("div", null, L(`✨ 개운함 ${c.fresh}`, `✨ Refreshment ${c.fresh}`)), bar(c.fresh, "#06d6a0"));
      const row = el("div");
      ACTS.forEach(a => { const b = btn(`${a[1]} ${P(a[2])}`, () => { const r = act(a[0]); if (!r) return render(); const m = el("p", "say", r.line); m.id = "bathhouse-last"; render(m); }); b.dataset.act = a[0]; row.append(b); });
      parts.push(row);
      frame(parts);
    }
    function open() {
      if (S.cur) return render();
      const parts = [];
      if (S.day === d()) parts.push(el("p", null, L("오늘은 이미 다녀왔어요. 아직 살갗이 뽀득뽀득해요.", "You already went today. Your skin still squeaks.")));
      else if (!near()) parts.push(el("p", null, L(`${pname()} 골목 목욕탕이에요. 6~20시, 입욕료 9000원.`, `A neighborhood bathhouse near ${pname()}. 06:00-20:00, ₩9,000.`)));
      else if (!openNow()) parts.push(el("p", null, L("6~20시에 열어요.", "Open 06:00-20:00.")));
      else {
        parts.push(el("p", null, L("카운터에서 수건 두 장을 받았다. 같이 갈 친구가 있나요? (입욕료 9000원)", "Two towels from the counter. Bringing a friend? (₩9,000)")));
        friends().sort((a, b) => (K.bonds?.score?.(b) || 0) - (K.bonds?.score?.(a) || 0)).slice(0, 4).forEach(id => { const b = btn(`${emo(id)} ${nm(id)}`, () => { if (go(id)) render(); }); b.dataset.mate = id; b.style.display = "block"; parts.push(b); });
        const b = btn(L("🙂 혼자 간다", "🙂 Go alone"), () => { if (go(null)) render(); }); b.dataset.mate = ""; b.style.display = "block"; parts.push(b);
      }
      if (S.n) parts.push(el("p", "sub", L(`지금까지 ${S.n}번, 최고 개운함 ${S.best}`, `Visits: ${S.n}, best refreshment ${S.best}`)));
      frame(parts);
    }
    K.bathHouse = { open, go, act, ACTS, get state() { return S; } };
  });
})();
