/* campus-daeboreum.js: 🌕 정월대보름. 음력 1월 15일(2026년 3월 3일, 2027년 2월 21일, 2028년 2월 9일, 2029년 2월 27일), 어디서나(목표판).
   - 아침 5~12시: 부럼 깨기(땅콩, 호두, 밤 가운데 하나), 그리고 친구 하나에게 더위팔기. 이름을 불러 친구가 대답하면 내 더위를 판 것.
     눈치 빠른 친구는 대답 대신 "내 더위 사 가!"로 되판다(친구마다 정해짐). 어느 쪽이든 웃음과 +2.
   - 저녁 18~23시: 친구를 셋까지 불러 보름달에 소원 빌기(+3).
   이벤트 daeboreum {part: "nut"|"heat"|"moon", nut, id, sold, ids, wish}
   API: KRPG.daeboreum = {open(), nut(k), heat(id), moon(ids, wish), today(), sharp(id), state}  저장 "kaist.daeboreum.v1"  끄기 ?daeboreum=0, 시험 ?boreumany=1(날짜, 시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]daeboreum=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.daeboreum.v1", ANY = /[?&]boreumany=1\b/.test(location.search);
  const DATES = { 2026: [3, 3], 2027: [2, 21], 2028: [2, 9], 2029: [2, 27] };
  const NUTS = { peanut: ["🥜", ["땅콩", "Peanut"], ["딱! 소리가 기숙사 복도에 울린다.", "Crack! The sound echoes down the dorm hall."]], walnut: ["🌰", ["호두", "Walnut"], ["이로 깨다가 결국 문틈에 끼워 깼다.", "You try your teeth, then end up cracking it in a door hinge."]], chestnut: ["🌰", ["밤", "Chestnut"], ["생밤을 깨물었더니 생각보다 달다.", "You bite a raw chestnut. Sweeter than expected."]] };
  const WISHES = { health: ["💪 한 해 건강", "💪 A healthy year"], grades: ["📚 이번 학기 학점", "📚 Grades this semester"], friends: ["🤝 지금 친구들과 오래오래", "🤝 Staying close with these friends"], home: ["🏠 가족 모두 평안", "🏠 Peace for the whole family"] };
  let S = { years: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { years: o.years || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const sharp = id => mix("heat:" + id) % 3 === 0;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || { year: 2026, month: 3, date: 2 };
    const h = () => K.clock?.hour ?? 12;
    const Y = () => (S.years[cal().year] = S.years[cal().year] || {});
    const today = () => { if (ANY) return true; const c = cal(), w = DATES[c.year]; return !!w && c.month === w[0] && c.date === w[1]; };
    const morning = () => ANY || (h() >= 5 && h() < 12), evening = () => ANY || (h() >= 18 && h() < 23);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function nut(k) {
      const y = Y(); if (!today() || !morning() || y.nut || !NUTS[k]) return null;
      y.nut = k; save();
      K.life?.add?.("hunger", 5); K.rpg?.addXP?.(15, L("부럼 깨기", "Cracking nuts"));
      K.emit("daeboreum", { part: "nut", nut: k });
      return { ok: true };
    }
    function heat(id) {
      const y = Y(); if (!today() || !morning() || y.heat || !friends().includes(id)) return null;
      const sold = !sharp(id);
      y.heat = { id, sold }; save();
      K.bonds?.add?.(id, 2, "daeboreum");
      K.life?.add?.("fun", 10);
      K.rpg?.addXP?.(sold ? 25 : 15, L("더위팔기", "Selling the summer heat"));
      K.emit("daeboreum", { part: "heat", id, sold });
      return { sold };
    }
    function moon(ids, wish) {
      const y = Y(); if (!today() || !evening() || y.moon || !WISHES[wish]) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 3);
      for (const id of ids) K.bonds?.add?.(id, 3, "daeboreum");
      y.moon = { ids, wish }; save();
      K.life?.add?.("social", ids.length ? 15 : 5);
      K.rpg?.addXP?.(40 + ids.length * 10, L("보름달 소원", "Full-moon wish"));
      K.emit("daeboreum", { part: "moon", ids, wish });
      return { ids };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!today()) return null;
      const y = S.years[cal().year] || {};
      if (morning() && (!y.nut || !y.heat)) return { ic: "🥜", color: "#e9c46a", t: L("정월대보름 아침", "Daeboreum morning"), m: L("부럼 깨고 친구에게 더위팔기, 12시까지", "Crack nuts and sell your heat to a friend, until noon"), go: () => open() };
      if (!y.moon) return { ic: "🌕", color: "#ffd166", t: L("정월대보름 달맞이", "Daeboreum moon viewing"), m: L("저녁 18~23시, 친구들과 보름달 소원", "18:00-23:00, wish on the full moon with friends"), later: !evening(), go: () => open() };
      return null;
    });
    // 화면
    let dialog = null, sel = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "daeboreum"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const say = t => el("p", "say", t);
    function open(last) {
      const parts = [el("h2", null, L("🌕 정월대보름", "🌕 Daeboreum, the first full moon"))];
      if (last) parts.push(last);
      if (!today()) { parts.push(el("p", null, L("음력 1월 15일, 정월대보름에 열려요.", "Opens on Daeboreum, the 15th day of the lunar new year."))); return frame(parts); }
      const y = Y();
      if (morning()) {
        if (!y.nut) {
          parts.push(el("p", null, L("학생식당에 오곡밥이 나왔다. 계산대 옆엔 부럼 바구니. 하나 골라 깨물어요.", "The cafeteria is serving five-grain rice, with a basket of nuts by the register. Pick one and bite.")));
          for (const k of Object.keys(NUTS)) { const b = btn(`${NUTS[k][0]} ${P(NUTS[k][1])}`, () => { if (nut(k)) open(say(L(`${P(NUTS[k][2])} 한 해 부스럼 없이 지나가길.`, `${P(NUTS[k][2])} May the year pass without a single boil.`))); }); b.dataset.nut = k; parts.push(b); }
        } else if (!y.heat) {
          parts.push(el("p", null, L("더위팔기: 아침에 친구 이름을 불러 대답하면 \"내 더위 사 가!\" 그 친구가 올여름 더위를 대신 먹는다. 누구를 부를까요?", "Selling the heat: call a friend's name in the morning. If they answer, shout \"Buy my heat!\" and they take your summer heat. Whom will you call?")));
          const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
          for (const id of friends().slice(0, 10)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { const r = heat(id); if (!r) return; open(say(r.sold ? L(`"${nm(id)}!" "응?" "내 더위 사 가!" ${nm(id)}, 한참 웃다가 억울한 얼굴.`, `"${nm(id)}!" "Yeah?" "Buy my heat!" ${nm(id)} laughs, then looks betrayed.`) : L(`"${nm(id)}!" 대답 대신 씩 웃는다. "내 더위 사 가!" 되레 팔렸다.`, `"${nm(id)}!" No answer, just a grin. "Buy MY heat!" You got sold instead.`))); }); b.dataset.heat = id; fb.append(b); }
          if (!fb.childElementCount) parts.push(el("p", "sub", L("부를 친구가 아직 없어요.", "No friend to call yet.")));
          parts.push(fb);
        } else parts.push(el("p", null, L("아침 일은 다 했다. 저녁 18시부터 보름달이 뜬다.", "Morning's done. The full moon rises from 18:00.")));
        if (!ANY) return frame(parts);
      }
      if (evening()) {
        if (y.moon) { parts.push(el("p", null, L("보름달이 갑천 위로 높이 떴다. 소원은 이미 빌었다.", "The full moon is high over the Gapcheon. Your wish is made."))); return frame(parts); }
        parts.push(el("p", null, L("갑천 둑에 보름달이 떠오른다. 같이 볼 친구를 셋까지 부르고 소원 하나를 빌어요.", "The full moon rises over the Gapcheon bank. Call up to three friends and make a wish.")));
        const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of friends().slice(0, 8)) { const on = sel.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < 3 ? [...sel, id] : sel; open(); }); b.dataset.mate = id; fb.append(b); }
        parts.push(fb);
        for (const k of Object.keys(WISHES)) { const b = btn(P(WISHES[k]), () => { const r = moon(sel, k); if (!r) return; sel = []; const p = el("div"); p.id = "daeboreum-done"; p.append(say(L("다 같이 두 손을 모았다. 달이 유난히 크다.", "Everyone clasps their hands. The moon looks unusually big."))); for (const id of r.ids) p.append(el("p", "sub", L(`${nm(id)}: "내 소원은 비밀. 근데 너랑 상관있음."`, `${nm(id)}: "My wish is a secret. But it involves you."`))); open(p); }); b.dataset.wish = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      } else if (!morning()) parts.push(el("p", null, L("보름달은 저녁 18시부터 떠요.", "The full moon rises from 18:00.")));
      frame(parts);
    }
    K.daeboreum = { open, nut, heat, moon, today, sharp, DATES, get state() { return S; } };
  });
})();
