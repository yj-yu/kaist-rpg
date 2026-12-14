/* campus-flycross.js: 🧬 생명과학과 초파리 교배 실험. 금요일 10~13시, 생명과학과(E6-3) 건물 카드에서 주마다 한 번.
   - 유전자형을 모르는 초파리 둘(병 A, 병 B)의 유전자형을 맞힌다. 형질 둘: 눈 색(빨강 R이 흰 r보다 우성), 날개(긴 W가 짧은 w보다 우성).
   - 알고 있는 실험실 초파리(rr ww 흰눈 짧은날개, RR WW 빨간눈 긴날개, Rr Ww 둘 다 섞임) 가운데 하나와 교배하면 자손 40마리의 겉모습 수가 나온다.
   - 병마다 교배는 세 번까지. 그다음 유전자형(눈 셋 x 날개 셋 = 아홉)을 고른다. 두 형질 다 맞으면 2점, 하나면 1점. 한 번 교배로 다 맞히면 별 하나(rr ww와 검정 교배가 지름길).
   - 친구(우정 1단계)와 오면 "모르는 걸 알아보려면 열성끼리 붙여 봐" 하고 귀띔한다(why flycross). 우정 +2, 별 둘이면 +3.
   - offspring(a, b, seed, n) 순수 함수: 유전자형 "RrWw"꼴 둘에서 자손 n마리의 겉모습 [빨강긴, 빨강짧, 흰긴, 흰짧] 수.
   이벤트 flyCross {pts, stars, friend, first}
   API: KRPG.flyCross = {open(), start(friend), cross(tester), guess(geno), cur(), offspring, mysteryOf, TESTERS, state}  저장 "kaist.flycross.v1"  끄기 ?flycross=0, 시험 ?flycrossany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]flycross=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.flycross.v1", ANY = /[?&]flycrossany=1\b/.test(location.search), BROOD = 40, MAXC = 3;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const TESTERS = { rw: "rrww", RW: "RRWW", hy: "RrWw" };
  const EYES = ["RR", "Rr", "rr"], WINGS = ["WW", "Ww", "ww"];
  const GENOS = EYES.flatMap(e => WINGS.map(w => e + w));
  function offspring(a, b, seed, n) {
    let v = mix("fc" + seed);
    const R = () => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v & 1; };
    const out = [0, 0, 0, 0];
    for (let i = 0; i < n; i++) {
      const e1 = a[R()], e2 = b[R()], w1 = a[2 + R()], w2 = b[2 + R()];
      const red = e1 === "R" || e2 === "R", long = w1 === "W" || w2 === "W";
      out[(red ? 0 : 2) + (long ? 0 : 1)]++;
    }
    return out;
  }
  const mysteryOf = (seed, k) => GENOS[mix("fm" + seed + k) % GENOS.length];
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { seed: wk(), k: 0, log: [], pts: 0, stars: 0, res: [], friend };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function cross(t) {
      const c = S.cur; if (!c || !TESTERS[t] || c.log.length >= MAXC) return null;
      const m = mysteryOf(c.seed, c.k), o = offspring(m, TESTERS[t], c.seed + c.k + ":" + c.log.length, BROOD);
      c.log.push({ t, o }); K.clock?.advance?.(10); save(); return o;
    }
    function guess(g) {
      const c = S.cur; if (!c || !GENOS.includes(g) || !c.log.length) return null;
      const m = mysteryOf(c.seed, c.k), eye = g.slice(0, 2) === m.slice(0, 2), wing = g.slice(2) === m.slice(2);
      const got = (eye ? 1 : 0) + (wing ? 1 : 0), star = got === 2 && c.log.length === 1;
      c.pts += got; if (star) c.stars++;
      const res = { got, star, m, g }; c.res.push(res); c.k++; c.log = [];
      if (c.k >= 2) { res.end = finish(); return res; }
      save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.stars += c.stars;
      S.last = { day: d(), pts: c.pts, stars: c.stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.stars === 2 ? 3 : 2, "flycross");
      K.rpg?.addXP?.(30 + c.pts * 10 + c.stars * 10, L("초파리 교배 실험", "Fruit fly cross"));
      K.life?.add?.("fun", 2);
      K.emit("flyCross", { pts: c.pts, stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null, eSel = null, wSel = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "flycross"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧬 초파리 교배 실험", "🧬 Fruit fly crosses")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const TN = { rw: ["rr ww (흰눈, 짧은 날개)", "rr ww (white eyes, short wings)"], RW: ["RR WW (빨간눈, 긴 날개)", "RR WW (red eyes, long wings)"], hy: ["Rr Ww (빨간눈, 긴 날개)", "Rr Ww (red eyes, long wings)"] };
    const ph = o => L(`빨강 긴 ${o[0]}, 빨강 짧은 ${o[1]}, 흰 긴 ${o[2]}, 흰 짧은 ${o[3]}`, `red-long ${o[0]}, red-short ${o[1]}, white-long ${o[2]}, white-short ${o[3]}`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "sub", L(`병 ${c.k ? "B" : "A"}의 초파리. 교배 ${c.log.length}/${MAXC}번. 지금 ${c.pts}점.`, `Vial ${c.k ? "B" : "A"}. Crosses ${c.log.length}/${MAXC}. Score so far: ${c.pts}.`)));
        if (c.friend && !c.k && !c.log.length) parts.push(el("p", "letter", L(`${nm(c.friend)}: "모르는 걸 알아보려면 열성끼리 붙여 봐. 자손 겉모습에 그대로 드러나."`, `${nm(c.friend)}: "To reveal the unknown, cross it with the recessive one. It shows straight through in the offspring."`)));
        c.log.forEach((x, i) => parts.push(el("p", null, `${i + 1}. × ${L(TN[x.t][0], TN[x.t][1])} → ${ph(x.o)}`)));
        if (c.log.length < MAXC) {
          const r = el("div", "row");
          Object.keys(TESTERS).forEach(t => { const b = btn(`🪰 × ${L(TN[t][0], TN[t][1])}`, () => { cross(t); open(); }); b.dataset.cross = t; r.append(b); });
          parts.push(r);
        }
        if (c.log.length) {
          parts.push(el("p", "sub", L("이 초파리의 유전자형은?", "What's this fly's genotype?")));
          const re = el("div", "row"); EYES.forEach(e => { const b = btn((eSel === e ? "✅ " : "") + e, () => { eSel = e; open(); }); b.dataset.eye = e; re.append(b); }); parts.push(re);
          const rw = el("div", "row"); WINGS.forEach(w => { const b = btn((wSel === w ? "✅ " : "") + w, () => { wSel = w; open(); }); b.dataset.wing = w; rw.append(b); }); parts.push(rw);
          if (eSel && wSel) {
            const go = btn(L("📝 적어 내기", "📝 Submit"), () => {
              const z = guess(eSel + wSel); eSel = wSel = null; if (!z) return open();
              note = (z.got === 2 ? L("정답! ", "Correct! ") : z.got ? L("반만 맞았다. ", "Half right. ") : L("틀렸다. ", "Wrong. ")) + L(`병 속 초파리는 ${z.m}.`, `The fly was ${z.m}.`) + (z.star ? L(" 한 번 교배로 맞혔다, 별 하나!", " Solved with one cross, a star!") : "");
              if (z.end) note += " " + L(`오늘 ${z.end.pts}/4점.`, `Today: ${z.end.pts}/4.`);
              open();
            }); go.dataset.go = "1"; parts.push(go);
          }
        }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`실험한 날 ${S.n}번, 별 ${S.stars}개`, `${S.n} lab days, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 10~13시, 생명과학과 실험실에서 초파리 교배로 유전자형을 알아내요.", "Fridays 10:00-13:00, work out genotypes with fruit fly crosses in the Biology lab."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 했어요. 꿈에 초파리가 날아다닌다.", "Done this week. Fruit flies buzz through your dreams."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("실험실은 10~13시.", "The lab runs 10:00-13:00."))); return frame(parts); }
      parts.push(el("p", null, L("조교: \"병 A, B에 든 초파리 유전자형을 알아내 주세요. 교배는 병마다 세 번까지, 자손은 40마리씩 나와요. 확률이라 숫자가 딱 떨어지진 않아요.\"", "The TA: \"Find the genotypes of the flies in vials A and B. Up to three crosses per vial, forty offspring each. It's probability, so the numbers won't be exact.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🔬 실험복 입기", "🔬 Put on a lab coat"), () => { if (start(mate)) mate = null; open(); }); go.dataset.start = "1"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== "E6-3" || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#flycross-card")?.remove();
      const box = el("div", "fact"); box.id = "flycross-card";
      const b = btn(L("🧬 초파리 실험", "🧬 Fruit fly lab"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧬", color: "#86efac", t: L("초파리 교배 중", "Crossing fruit flies"), m: L(`병 ${S.cur.k ? "B" : "A"}`, `Vial ${S.cur.k ? "B" : "A"}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🧬", color: "#86efac", t: L("생명과학과 초파리 실험", "Biology fruit fly lab"), m: L("금 10~13시, 생명과학과(E6-3)", "Fri 10:00-13:00, Biology (E6-3)"), go: open, later: h() < 8 };
    });
    K.flyCross = { open, start, cross, guess, cur, offspring, mysteryOf, TESTERS, get state() { return S; } };
  });
})();
