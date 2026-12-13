/* campus-hoodmeet.js: 🏘️ 동네에서 마주친 친구. 버스, 지하철, 타슈로 시내 동네에 내리면, 그 동네에 사는 친구(친구네 저녁의 집 동네)를 가끔 마주친다.
   - 하루 한 번, 9~21시, 내릴 때 30%(시험 ?hoodmeet=1이면 늘). 우정 1단계 이상 친구만.
   - 고르기: 같이 동네 한 바퀴(30분, 친구가 아는 가게 하나 알려 줌, +2), 커피 한잔(4,500원, +3), 인사만(+0, 다음에 또).
   - 처음 마주치면 "우리 집 이 근처야" 하고 사는 동네가 친구 취향 노트에 적힌다.
   이벤트 hoodMeet {id, place, pick}
   API: KRPG.hoodMeet = {meet(id, place), pick(k), cur, state}  저장 "kaist.hoodmeet.v1"  끄기 ?hoodmeet=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]hoodmeet=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.hoodmeet.v1", FORCE = /[?&]hoodmeet=1\b/.test(location.search), COFFEE = 4500;
  // 친구가 알려 주는 동네 가게(지어낸 곳)
  const SPOTS = [
    ["🥟", ["골목 안 만두집. 사장님이 반죽을 손으로 민다.", "A dumpling shop down an alley. The owner rolls the dough by hand."]],
    ["📚", ["작은 동네 도서관. 2층 창가 자리가 비밀 명당이래.", "A tiny local library. The second-floor window seat is the secret best spot."]],
    ["🍦", ["학교 앞 문방구 겸 아이스크림 가게. 20년째 그대로래.", "A stationery-and-ice-cream shop by the school. Unchanged for twenty years."]],
    ["🌳", ["아파트 뒤 작은 공원. 저녁엔 고양이 셋이 모인대.", "A small park behind the apartments. Three cats gather here every evening."]],
    ["🍜", ["24시 칼국수집. 시험 끝나면 꼭 온대.", "A 24-hour noodle place. They always come after exams."]],
    ["☕", ["주인 혼자 하는 카페. 쿠키가 매일 바뀐대.", "A one-person cafe. The cookies change every day."]]
  ];
  let S = { day: -1, met: {}, n: 0, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, met: o.met || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 14;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const pname = id => K.transit?.nameOf?.(id) || id;
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const homeOf = id => K.friendHome?.(id) || K.homeDinner?.home?.(id) || null;
    function meet(id, place) {
      if (S.cur || !id) return null;
      S.cur = { id, place, first: !S.met[id] }; S.day = d(); save();
      open();
      return S.cur;
    }
    function pick(k) {
      const c = S.cur; if (!c || !["walk", "coffee", "hi"].includes(k)) return null;
      if (k === "coffee" && K.wallet && !K.wallet.spend?.(COFFEE, L("동네 카페", "Neighborhood cafe"))) return { broke: true };
      S.cur = null; S.n++;
      if (c.first) { S.met[c.id] = d() + 1; K.friendNote?.learn?.(c.id, "home", c.place); }
      save();
      let spot = null;
      if (k === "walk") { spot = SPOTS[mix(c.id + ":" + c.place) % SPOTS.length]; K.bonds?.add?.(c.id, 2, "hoodMeet"); K.clock?.advance?.(30); K.life?.add?.("social", 12); K.life?.add?.("fun", 8); K.rpg?.addXP?.(20, L("동네 한 바퀴", "Neighborhood walk")); }
      if (k === "coffee") { K.bonds?.add?.(c.id, 3, "hoodMeet"); K.clock?.advance?.(40); K.life?.add?.("social", 15); K.rpg?.addXP?.(20, L("동네 카페", "Neighborhood cafe")); }
      K.emit("hoodMeet", { id: c.id, place: c.place, pick: k });
      return { ...c, pick: k, spot };
    }
    K.on("busRide", e => {
      const to = e?.to; if (!to || to === "kaist" || S.cur || S.day === d()) return;
      if (!FORCE && (h() < 9 || h() >= 21 || Math.random() > 0.3)) return;
      const fs = friends().filter(id => homeOf(id) === to);
      if (!fs.length) return;
      const id = fs[mix(d() + ":hm") % fs.length];
      setTimeout(() => meet(id, to), FORCE ? 0 : 1500);
    });
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "hoodmeet"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🏘️ 동네에서 마주친 친구", "🏘️ Bumped into a friend"))];
      if (last) parts.push(last);
      const c = S.cur;
      if (c) {
        parts.push(el("p", null, c.first ? L(`${emo(c.id)} ${nm(c.id)}: "어? 여기서 다 보네! 우리 집 이 근처야."`, `${emo(c.id)} ${nm(c.id)}: "Huh? Fancy seeing you here! I live around the corner."`) : L(`${emo(c.id)} ${nm(c.id)}: "또 우리 동네 왔네? 반갑다."`, `${emo(c.id)} ${nm(c.id)}: "Back in my neighborhood again? Good to see you."`)));
        parts.push(el("p", "sub", pname(c.place)));
        const opts = [["walk", L("🚶 같이 동네 한 바퀴", "🚶 Walk around the block together")], ["coffee", L(`☕ 커피 한잔 (${COFFEE.toLocaleString()}원)`, `☕ Grab a coffee (${COFFEE.toLocaleString()} won)`)], ["hi", L("👋 인사만 하고 가기", "👋 Just say hi")]];
        for (const [k, t] of opts) { const b = btn(t, () => { const r = pick(k); if (r?.broke) return K.toast?.(L("돈이 모자라요.", "Not enough money.")); if (!r) return; const p = el("p", "say", k === "walk" ? `${r.spot[0]} ` + L(`${nm(r.id)}의 단골: `, `${nm(r.id)}'s favorite spot: `) + P(r.spot[1]) : k === "coffee" ? L(`${nm(r.id)}: "여기 라테 진짜 괜찮지? 다음엔 내가 살게."`, `${nm(r.id)}: "Good latte, right? Next one's on me."`) : L(`${nm(r.id)}: "다음에 우리 동네 오면 연락해!"`, `${nm(r.id)}: "Text me next time you're around!"`)); p.id = "hm-done"; open(p); }); b.dataset.pick = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      } else parts.push(el("p", null, L(`지금까지 동네에서 친구를 ${S.n}번 마주쳤어요.`, `You've bumped into friends around town ${S.n} times.`)));
      frame(parts);
    }
    K.hoodMeet = { meet, pick, open, get cur() { return S.cur; }, get state() { return S; } };
  });
})();
