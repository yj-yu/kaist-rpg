/* campus-halloween.js: 🎃 핼러윈 분장 밤. 게임 달력이 10월 31일이면 장영신 학생회관 카드(18~23시)에 단추가 생긴다. 한 해에 한 번.
   - 분장 다섯 가운데 하나: 거위, 넙죽이, 실험복 유령, 고장 난 로봇, 밀린 과제 괴물. 친구를 셋까지 데려간다(+3).
     친구도 각자 분장을 한다(이름으로 정해짐). 나와 같은 분장인 친구는 짝꿍 분장이라 +2 더.
   - 분장 대회 무대에서 자세 하나(무섭게, 웃기게, 귀엽게). 올해 심사위원 취향과 맞으면 1등(지갑 10,000원 상품권), 아니면 참가 사탕(가방).
   이벤트 halloween {costume, ids, win, pairs}
   API: KRPG.halloween = {open(), join(costume, ids, pose), COSTUMES, POSES, judge(), costumeOf(id), state}  저장 "kaist.halloween.v1"  끄기 ?halloween=0, 시험 ?hallowany=1(날짜, 시각, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]halloween=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.halloween.v1", ANY = /[?&]hallowany=1\b/.test(location.search), HALL = "장영신 학생회관";
  const COSTUMES = { goose: ["🪿", ["거위", "Campus goose"]], mascot: ["🐾", ["넙죽이", "Nubjuki the mascot"]], ghost: ["👻", ["실험복 유령", "Lab-coat ghost"]], robot: ["🤖", ["고장 난 로봇", "Broken robot"]], homework: ["📚", ["밀린 과제 괴물", "Overdue-homework monster"]] };
  const POSES = { scary: ["😱 무섭게", "😱 Scary"], funny: ["🤪 웃기게", "🤪 Funny"], cute: ["🥺 귀엽게", "🥺 Cute"] };
  const CK = Object.keys(COSTUMES), PK = Object.keys(POSES);
  let S = { years: {}, n: 0, wins: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, years: o.years || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || { year: 2026, month: 10, date: 31 }, h = () => K.clock?.hour ?? 20;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const yr = () => String(cal().year);
    const isNight = () => ANY || (cal().month === 10 && cal().date === 31 && h() >= 18 && h() < 23);
    const today = () => isNight() && !S.years[yr()];
    const costumeOf = id => CK[mix("costume:" + id + ":" + yr()) % CK.length];
    const judge = () => PK[mix("judge:" + yr()) % PK.length];
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.halloween_candy) K.bag.ITEMS.halloween_candy = { ic: "🍬", n: ["핼러윈 사탕", "Halloween candy"], price: 0, hp: 5, d: ["분장 대회 참가 사탕. 체력 5 회복.", "Candy for joining the costume contest. Heals 5 HP."] }; };
    setTimeout(reg, 0);
    function join(costume, ids, pose) {
      if (!today() || !COSTUMES[costume] || !POSES[pose]) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 3);
      const pairs = ids.filter(id => costumeOf(id) === costume);
      for (const id of ids) K.bonds?.add?.(id, 3 + (pairs.includes(id) ? 2 : 0), "halloween");
      const win = pose === judge();
      if (win) { S.wins++; K.wallet?.earn?.(10000, L("핼러윈 분장 대회 1등", "Halloween contest prize")); } else { reg(); K.bag?.add?.("halloween_candy", 3); }
      S.years[yr()] = { costume, ids, win }; S.n++; save();
      K.clock?.advance?.(120);
      K.life?.add?.("fun", 35); if (ids.length) K.life?.add?.("social", 20);
      K.rpg?.addXP?.(40 + (win ? 40 : 0) + pairs.length * 10, L("핼러윈 분장 밤", "Halloween night"));
      K.emit("halloween", { costume, ids, win, pairs });
      return { win, pairs, judge: judge() };
    }
    (K.goalHooks = K.goalHooks || []).push(() => today() ? { ic: "🎃", color: "#f4a261", t: L("핼러윈 분장 밤", "Halloween costume night"), m: L(`${HALL}, 18~23시`, "Student Center, 18:00-23:00"), go: () => open() } : null);
    // 화면
    let dialog = null, sel = [], cos = null, pose = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "halloween"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🎃 핼러윈 분장 밤", "🎃 Halloween costume night"))];
      if (last) { parts.push(last); return frame(parts); }
      if (!isNight()) { parts.push(el("p", null, L(`10월 31일 18~23시, ${HALL}에서 열려요.`, "October 31, 18:00-23:00 at the Student Center."))); return frame(parts); }
      if (!today()) { const y = S.years[yr()]; parts.push(el("p", null, L(`올해는 ${P(COSTUMES[y.costume][1])} 분장으로 다녀왔어요.`, `You went as ${P(COSTUMES[y.costume][1])} this year.`))); return frame(parts); }
      parts.push(el("p", null, L("학생회관 로비에 호박 등이 줄지어 섰다. 거위 분장을 한 사람만 벌써 셋이다.", "Pumpkin lanterns line the student center lobby. Three people are already dressed as geese.")));
      const row = (label, items) => { const r = el("div"); r.style.cssText = "display:flex;flex-wrap:wrap;gap:4px"; for (const b of items) r.append(b); parts.push(el("p", "sub", label), r); };
      row(L("내 분장", "Your costume"), CK.map(k => { const b = btn(`${cos === k ? "✅ " : ""}${COSTUMES[k][0]} ${P(COSTUMES[k][1])}`, () => { cos = k; open(); }); b.dataset.costume = k; return b; }));
      const fs = friends();
      if (fs.length) row(L("같이 갈 친구(셋까지)", "Friends (up to three)"), fs.slice(0, 8).map(id => { const on = sel.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}${on ? ` ${COSTUMES[costumeOf(id)][0]}` : ""}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < 3 ? [...sel, id] : sel; open(); }); b.dataset.mate = id; return b; }));
      row(L("무대에서 취할 자세", "Your pose on stage"), PK.map(k => { const b = btn(`${pose === k ? "✅ " : ""}${P(POSES[k])}`, () => { pose = k; open(); }); b.dataset.pose = k; return b; }));
      const go = btn(L("🎃 무대에 오르기", "🎃 Take the stage"), () => {
        if (!cos || !pose) return K.toast?.(L("분장과 자세를 골라요.", "Pick a costume and a pose."));
        const ids = sel.slice(), r = join(cos, ids, pose); if (!r) return;
        const p = el("div"); p.id = "hw-done";
        p.append(el("p", "say", r.win ? L(`심사위원들이 일어나 박수를 친다. 올해는 ${P(POSES[r.judge])} 분장이 대세였다. 1등!`, `The judges stand and applaud. ${P(POSES[r.judge])} was the vibe this year. First place!`) : L(`올해 심사위원은 ${P(POSES[r.judge])} 쪽을 좋아했다. 그래도 사탕 한 움큼!`, `This year's judges liked ${P(POSES[r.judge])}. Still, a handful of candy!`)));
        for (const id of r.pairs) p.append(el("p", "sub", L(`${nm(id)}도 ${P(COSTUMES[cos][1])} 분장이었다! 짝꿍 사진을 찍었다.`, `${nm(id)} also came as ${P(COSTUMES[cos][1])}! You took a matching photo.`)));
        sel = []; cos = null; pose = null; open(p);
      });
      go.id = "hw-go"; go.style.marginTop = "8px"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.n !== HALL || !today()) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#hw-card")?.remove();
      const box = el("div", "fact"); box.id = "hw-card";
      const b = btn(L("🎃 핼러윈 분장 밤", "🎃 Halloween costume night"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); row.before(box);
    });
    K.halloween = { open, join, judge, costumeOf, COSTUMES, POSES, get state() { return S; } };
  });
})();
