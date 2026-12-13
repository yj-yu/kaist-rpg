/* campus-teahouse.js: 🍵 월평 찻집 우리기 체험. 월평, 갈마 동네(wolpyeong-galma) 정류장 300m 안, 13~19시, 하루 한 번(체험비 8000원).
   - 손님 셋에게 차를 우려 낸다. 차마다 알맞은 물 온도와 우리는 시간이 있다(녹차 75도 2분, 우롱차 90도 3분, 홍차 95도 3분, 국화차 100도 5분 안팎).
   - 온도(70, 75, 80, 85, 90, 95, 100)와 시간(1~5분)을 골라 우린다. 맞으면 향긋, 너무 뜨겁거나 오래면 떫고, 덜하면 밍밍하다.
   - 사장님(지어낸 인물)이 처음 한 잔은 힌트를 준다. 친구(우정 1단계 이상)를 손님으로 부를 수 있다: 그 잔이 향긋하면 우정 +1(why "tea").
   - 잔마다 맛 점수(0~3). 9점이면 "찻잔 장인". XP 20 + 점수 x 5.
   이벤트 teaHouse {score, cups, mate, n, perfect}
   API: KRPG.teaHouse = {open(), go(mate), brew(temp, min), TEAS, state}  저장 "kaist.teahouse.v1"  끄기 ?teahouse=0, 시험 ?teahouseany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]teahouse=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.teahouse.v1", ANY = /[?&]teahouseany=1\b/.test(location.search), PLACE = "wolpyeong-galma", FEE = 8000;
  // id, 아이콘, 이름, 알맞은 온도, 알맞은 분, 맛 글(떫음, 밍밍)
  const TEAS = [
    ["green", "🍃", ["녹차", "Green tea"], 75, 2],
    ["oolong", "🫖", ["우롱차", "Oolong"], 90, 3],
    ["black", "☕", ["홍차", "Black tea"], 95, 3],
    ["chrys", "🌼", ["국화차", "Chrysanthemum tea"], 100, 5]
  ];
  const TEMPS = [70, 75, 80, 85, 90, 95, 100], MINS = [1, 2, 3, 4, 5];
  const GUESTS = [["🧓", ["동네 할아버지", "A neighborhood grandpa"]], ["👩‍💼", ["퇴근길 회사원", "An office worker heading home"]], ["🧑‍🎨", ["스케치북 든 손님", "A guest with a sketchbook"]], ["👵", ["단골 할머니", "A regular grandma"]]];
  let S = { day: -1, n: 0, best: 0, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:2px"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const pname = () => K.transit?.nameOf?.(PLACE) || L("월평", "Wolpyeong");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const openNow = () => ANY || (h() >= 13 && h() < 19);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function go(mate) {
      if (S.day === d() || S.cur || !near() || !openNow()) return null;
      if (mate && !friends().includes(mate)) mate = null;
      if (K.wallet && !K.wallet.spend(FEE, L("찻집 체험", "Tea house session"))) return null;
      const order = TEAS.map(t => t[0]).sort((a, b) => mix(d() + a) - mix(d() + b)).slice(0, 3);
      const gs = GUESTS.map((g, i) => i).sort((a, b) => mix(d() + "g" + a) - mix(d() + "g" + b)).slice(0, 3);
      S.day = d(); S.cur = { mate: mate || null, order, guests: gs, i: 0, cups: [], score: 0 }; save();
      return S.cur;
    }
    function taste(t, temp, min) {
      const dt = temp - t[3], dm = min - t[4];
      if (Math.abs(dt) <= 5 && dm === 0) return 3;
      const bitter = dt > 5 || dm > 0, weak = dt < -5 || dm < 0;
      const off = Math.abs(dt) / 5 + Math.abs(dm);
      return { s: off <= 1.5 ? 2 : off <= 3 ? 1 : 0, bitter, weak };
    }
    function brew(temp, min) {
      const c = S.cur; if (!c || c.i >= 3 || !TEMPS.includes(temp) || !MINS.includes(min)) return null;
      const t = TEAS.find(x => x[0] === c.order[c.i]), r = taste(t, temp, min);
      const s = typeof r === "number" ? r : r.s;
      c.cups.push({ tea: t[0], temp, min, s, bitter: !!r.bitter, weak: !!r.weak }); c.score += s; c.i++;
      save();
      if (c.i >= 3) finish();
      return { s, bitter: !!r.bitter, weak: !!r.weak, tea: t[0] };
    }
    let last = null;
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.best = Math.max(S.best, c.score); save();
      const mateCup = c.mate ? c.cups[2] : null; // 친구는 마지막 손님
      if (c.mate && mateCup && mateCup.s === 3) K.bonds?.add?.(c.mate, 1, "tea");
      K.rpg?.addXP?.(20 + c.score * 5, L("찻집 체험", "Tea house session"));
      K.life?.add?.("fun", 10); K.life?.add?.("energy", 10);
      K.emit("teaHouse", { score: c.score, cups: c.cups.length, mate: c.mate, n: S.n, perfect: c.score === 9 });
      last = c;
    }

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "teahouse"; document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.replaceChildren(el("h2", null, L("🍵 월평 찻집", "🍵 Wolpyeong tea house")), ...parts, row);
      if (!dialog.open) dialog.showModal();
    }
    const word = r => r.s === 3 ? L("향긋하다! 손님이 눈을 감고 한 모금 더.", "Fragrant! The guest closes their eyes for another sip.") : r.bitter && r.weak ? L("맛이 어딘가 엇갈렸다.", "Something's off in the balance.") : r.bitter ? L("조금 떫다. 물이 뜨거웠거나 오래 우렸다.", "A bit bitter. Too hot or steeped too long.") : L("조금 밍밍하다. 물이 식었거나 짧게 우렸다.", "A bit weak. Too cool or too short.");
    function render(msg) {
      const c = S.cur;
      if (!c) {
        const box = el("div"); box.id = "teahouse-done";
        if (last) {
          box.append(el("p", "say", last.score === 9 ? L("세 잔 모두 향긋했다. 사장님: \"찻잔 장인이 왔네.\"", "All three cups were perfect. The owner: \"A master of the cup!\"") : L(`오늘 맛 점수 ${last.score}/9.`, `Today's taste score: ${last.score}/9.`)));
          if (last.mate) box.append(el("p", null, last.cups[2]?.s === 3 ? L(`${emo(last.mate)} ${nm(last.mate)}: "이거 진짜 네가 우린 거야?" (우정 +1)`, `${emo(last.mate)} ${nm(last.mate)}: "You really brewed this?" (bond +1)`) : L(`${emo(last.mate)} ${nm(last.mate)}: "음… 정성은 느껴져."`, `${emo(last.mate)} ${nm(last.mate)}: "Hmm… I can taste the effort."`)));
        }
        return frame([box]);
      }
      const t = TEAS.find(x => x[0] === c.order[c.i]), parts = [];
      if (msg) parts.push(msg);
      const guest = c.i === 2 && c.mate ? `${emo(c.mate)} ${nm(c.mate)}` : `${GUESTS[c.guests[c.i]][0]} ${P(GUESTS[c.guests[c.i]][1])}`;
      parts.push(el("p", "sub", L(`손님 ${c.i + 1}/3, 점수 ${c.score}`, `Guest ${c.i + 1}/3, score ${c.score}`)));
      parts.push(el("p", "say", L(`${guest}: "${t[1]} ${P(t[2])} 한 잔 주세요."`, `${guest}: "One ${t[1]} ${P(t[2])}, please."`)));
      if (c.i === 0 && S.n === 0) parts.push(el("p", "sub", L("사장님: \"여린 잎은 식힌 물에 짧게, 꽃이나 센 잎은 펄펄 끓는 물에 길게.\"", "Owner: \"Tender leaves: cooler water, short steep. Flowers and strong leaves: boiling water, long steep.\"")));
      let temp = null, min = null;
      const tr = el("div"), mr = el("div");
      tr.append(el("span", null, L("물 온도 ", "Water ")));
      TEMPS.forEach(x => { const b = btn(`${x}°`, () => { temp = x; tr.querySelectorAll("button").forEach(y => y.style.outline = ""); b.style.outline = "2px solid #ffd166"; pour.disabled = !(temp && min); }); b.dataset.temp = x; tr.append(b); });
      mr.append(el("span", null, L("우리기 ", "Steep ")));
      MINS.forEach(x => { const b = btn(L(`${x}분`, `${x} min`), () => { min = x; mr.querySelectorAll("button").forEach(y => y.style.outline = ""); b.style.outline = "2px solid #ffd166"; pour.disabled = !(temp && min); }); b.dataset.min = x; mr.append(b); });
      const pour = btn(L("🫖 따르기", "🫖 Pour"), () => { const r = brew(temp, min); if (!r) return render(); const m = el("p", "say", word(r)); m.id = "teahouse-last"; render(m); });
      pour.id = "teahouse-pour"; pour.disabled = true;
      parts.push(tr, mr, pour);
      frame(parts);
    }
    function open() {
      if (S.cur) return render();
      const parts = [];
      if (S.day === d()) parts.push(el("p", null, L("오늘 체험은 끝났어요. 찻잎 향이 손에 남았어요.", "Today's session is over. Your hands still smell of tea leaves.")));
      else if (!near()) parts.push(el("p", null, L(`${pname()} 쪽 골목 찻집이에요. 13~19시, 체험비 8000원.`, `A side-street tea house near ${pname()}. 13:00-19:00, ₩8,000.`)));
      else if (!openNow()) parts.push(el("p", null, L("13~19시에 열어요.", "Open 13:00-19:00.")));
      else {
        parts.push(el("p", null, L("앞치마를 매고 다관 앞에 앉았다. 친구를 손님으로 부를까요? (체험비 8000원)", "Apron on, you sit before the teapot. Invite a friend as a guest? (₩8,000)")));
        friends().sort((a, b) => (K.bonds?.score?.(b) || 0) - (K.bonds?.score?.(a) || 0)).slice(0, 4).forEach(id => { const b = btn(`${emo(id)} ${nm(id)}`, () => { if (go(id)) render(); }); b.dataset.mate = id; b.style.display = "block"; parts.push(b); });
        const b = btn(L("🙂 혼자 한다", "🙂 On my own"), () => { if (go(null)) render(); }); b.dataset.mate = ""; b.style.display = "block"; parts.push(b);
      }
      if (S.n) parts.push(el("p", "sub", L(`지금까지 ${S.n}번, 최고 ${S.best}/9`, `Sessions: ${S.n}, best ${S.best}/9`)));
      frame(parts);
    }
    K.teaHouse = { open, go, brew, TEAS, get state() { return S; } };
  });
})();
