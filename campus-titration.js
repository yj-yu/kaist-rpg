/* campus-titration.js: ⚗️ 화학과 열린 실험실, 분홍빛 한 방울. 수요일 15~18시, 화학과(E6-4) 건물 카드에서 주마다 한 번.
   - 농도를 모르는 산 20mL에 지시약(페놀프탈레인)을 넣고, 뷰렛으로 0.1M 염기를 떨어뜨린다. 중화점(그날 12~24mL 사이)을 넘는 순간 연한 분홍이 남는다.
   - 한 번에 5mL, 1mL, 0.1mL 가운데 골라 넣는다. 넣을 수 있는 횟수는 스무 번. 분홍이 되면 그만. 넘친 양이 적을수록 좋다.
     0.1mL 안 넘침이면 딱(2점), 0.5mL 안이면 연분홍(1점), 그보다 많으면 진분홍(0점).
   - 끝나면 산의 농도를 고른다(보기 넷). 산 농도 = 0.1 x 넣은 부피 / 20. 맞히면 1점 더.
   - 친구(우정 1단계)와 오면 친구가 "분홍이 잠깐 났다 사라지면 거의 다 온 거야" 하고 귀띔한다(중화점 1mL 앞부터 그 말이 보인다). 우정 +2, 3점이면 +3(why titration).
   - judge(added, eq), conc(v) 순수 함수.
   이벤트 titration {over, pts, right, friend, first}
   API: KRPG.titration = {open(), start(friend), add(ml), answer(i), cur(), judge, conc, eqOf, state}  저장 "kaist.titration.v1"  끄기 ?titration=0, 시험 ?titrationany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]titration=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.titration.v1", ANY = /[?&]titrationany=1\b/.test(location.search), STEPS = 20, VA = 20, CB = 0.1;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const r1 = x => Math.round(x * 10) / 10;
  const eqOf = seed => r1(12 + (mix("ti:" + seed) % 121) / 10);
  // added: 지금까지 넣은 mL, eq: 중화점. 반환: 0 아직, 1 거의(1mL 안), 2 분홍(넘음)
  const judge = (added, eq) => added + 1e-9 >= eq ? 2 : eq - added <= 1 + 1e-9 ? 1 : 0;
  const conc = v => Math.round(CB * v / VA * 10000) / 10000;
  let S = { week: null, n: 0, perfect: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { eq: eqOf(wk()), added: 0, steps: 0, pink: false, friend, over: null, choices: null, pts: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function add(ml) {
      const c = S.cur; if (!c || c.pink || c.steps >= STEPS || ![5, 1, 0.1].includes(ml)) return null;
      c.added = r1(c.added + ml); c.steps++; K.clock?.advance?.(2);
      const j = judge(c.added, c.eq);
      if (j === 2 || c.steps >= STEPS) finishTitr();
      save(); return { added: c.added, j, pink: c.pink, steps: c.steps };
    }
    function finishTitr() {
      const c = S.cur; c.pink = true;
      c.over = c.added >= c.eq ? r1(c.added - c.eq) : null;
      c.pts = c.over == null ? 0 : c.over <= 0.1 + 1e-9 ? 2 : c.over <= 0.5 + 1e-9 ? 1 : 0;
      const right = conc(c.added), alts = [right, conc(c.added * 2), conc(c.added / 2), conc(c.added + 5)];
      const order = [0, 1, 2, 3].sort((a, b) => mix("o" + a + c.eq) - mix("o" + b + c.eq));
      c.choices = order.map(i => ({ v: alts[i], ok: i === 0 }));
    }
    function answer(i) {
      const c = S.cur; if (!c || !c.choices || !c.choices[i]) return null;
      const right = c.choices[i].ok, pts = c.pts + (right ? 1 : 0); S.cur = null;
      S.n++; if (pts === 3) S.perfect++;
      S.last = { day: d(), over: c.over, pts, right, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, pts === 3 ? 3 : 2, "titration");
      K.rpg?.addXP?.(30 + pts * 20, L("열린 실험실", "Open lab"));
      K.life?.add?.("fun", 3);
      K.emit("titration", { over: c.over, pts, right, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "titration"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("⚗️ 분홍빛 한 방울", "⚗️ One pink drop")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        if (!c.pink) {
          const j = judge(c.added, c.eq);
          parts.push(el("p", "sub", L(`넣은 염기 ${c.added}mL, 남은 횟수 ${STEPS - c.steps}. 분홍빛이 남는 순간 멈춰요.`, `Base added: ${c.added} mL, ${STEPS - c.steps} additions left. Stop the moment pink stays.`)));
          const flask = el("p", null, j === 1 ? "🧪 " + L("떨어진 자리에 분홍이 잠깐 번졌다 사라진다.", "A flash of pink where the drop lands, then it fades.") : "🧪 " + L("플라스크는 투명하다.", "The flask is clear."));
          parts.push(flask);
          if (c.friend && !c.steps) parts.push(el("p", "letter", L(`${nm(c.friend)}: "분홍이 잠깐 났다 사라지면 거의 다 온 거야. 그때부터 0.1씩."`, `${nm(c.friend)}: "When pink flashes and fades, you're almost there. Go 0.1 at a time from then."`)));
          const r = el("div", "row");
          [[5, "5mL"], [1, "1mL"], [0.1, "0.1mL"]].forEach(([m, t]) => { const b = btn(`💧 ${t}`, () => { const z = add(m); if (z?.pink) note = c.over == null ? L("횟수를 다 썼는데 아직 투명하다.", "Out of additions and still clear.") : c.pts === 2 ? L(`연한 분홍이 남았다. 딱 맞다! (${c.over}mL 넘침)`, `A faint pink stays. Spot on! (${c.over} mL over)`) : c.pts === 1 ? L(`연분홍. 조금 넘었다. (${c.over}mL)`, `Light pink. A little over. (${c.over} mL)`) : L(`진한 분홍이다. 많이 넘었다. (${c.over}mL)`, `Deep pink. Way over. (${c.over} mL)`); open(); }); b.dataset.ml = m; r.append(b); });
          parts.push(r);
          return frame(parts);
        }
        parts.push(el("p", "sub", L(`넣은 염기 ${c.added}mL. 산 농도는? (염기 0.1M, 산 20mL)`, `Base used: ${c.added} mL. Acid concentration? (base 0.1 M, acid 20 mL)`)));
        const r = el("div", "row");
        c.choices.forEach((ch, i) => { const b = btn(`${ch.v} M`, () => { const z = answer(i); note = (z.right ? L("맞아요! ", "Correct! ") : L("아쉽다. ", "Not quite. ")) + L(`오늘 점수 ${z.pts}/3.`, `Today's score: ${z.pts}/3.`); open(); }); b.dataset.ans = i; r.append(b); });
        parts.push(r);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`실험한 날 ${S.n}번, 만점 ${S.perfect}번`, `${S.n} lab days, ${S.perfect} perfect`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 15~18시, 화학과 열린 실험실에서 적정 실험을 해 봐요.", "Wednesdays 15:00-18:00, try a titration at the chemistry open lab."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 했어요. 보안경 자국이 아직 남았다.", "Done this week. You still have goggle marks."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("열린 실험실은 15~18시.", "The open lab runs 15:00-18:00."))); return frame(parts); }
      parts.push(el("p", null, L("조교: \"뷰렛은 처음엔 콸콸, 끝엔 한 방울씩. 분홍이 30초 남으면 거기가 끝이에요.\"", "The TA: \"Pour fast at first, drop by drop at the end. When pink lasts thirty seconds, that's the end point.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🥽 보안경 쓰기", "🥽 Put on goggles"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== "E6-4" || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#titration-card")?.remove();
      const box = el("div", "fact"); box.id = "titration-card";
      const b = btn(L("⚗️ 열린 실험실", "⚗️ Open lab"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "⚗️", color: "#f4acb7", t: L("적정 실험 중", "Titrating"), m: L(`${S.cur.added}mL`, `${S.cur.added} mL`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "⚗️", color: "#f4acb7", t: L("화학과 열린 실험실", "Chemistry open lab"), m: L("수 15~18시, 화학과(E6-4)", "Wed 15:00-18:00, Chemistry (E6-4)"), go: open, later: h() < 13 };
    });
    K.titration = { open, start, add, answer, cur, judge, conc, eqOf, get state() { return S; } };
  });
})();
