/* campus-dongji.js: 🥣 동짓날 팥죽. 게임 달력이 12월 21~22일이면 학생식당 카드(11~20시)에 단추가 생긴다. 한 해에 한 번.
   - 팥죽 한 그릇 5,000원. 친구를 셋까지 불러 한 그릇씩 사 준다(+3, 밥 선물 좋아하는 친구 +2 더).
   - 새알심 몇 개 넣을지 고른다: 나이만큼(웃음), 딱 다섯 개, 잔뜩. 같이 먹은 친구 수만큼 웃음과 이야기가 붙는다. 다 먹으면 기운과 배부름이 찬다.
   이벤트 dongji {ids, balls}
   API: KRPG.dongji = {open(), eat(ids, balls), today(), state}  저장 "kaist.dongji.v1"  끄기 ?dongji=0, 시험 ?dongjiany=1(날짜, 시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dongji=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.dongji.v1", ANY = /[?&]dongjiany=1\b/.test(location.search), PRICE = 5000;
  const BALLS = { age: [["🎂 나이만큼", "🎂 As many as my age"], ["\"동지 팥죽은 나이만큼 먹는 거래.\" 그릇이 넘칠 뻔했다.", "\"You're supposed to eat one per year of age.\" The bowl nearly overflowed."]], five: [["🥣 딱 다섯 개", "🥣 Exactly five"], ["적당히 쫀득하고 적당히 달다. 완벽한 한 그릇.", "Just chewy enough, just sweet enough. A perfect bowl."]], lots: [["🤤 잔뜩", "🤤 Piles of them"], ["새알심이 팥보다 많아졌다. 아무도 불평하지 않았다.", "More rice balls than red beans. Nobody complained."]] };
  let S = { years: {}, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, years: o.years || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || { year: 2026, month: 12, date: 22 }, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const yr = () => String(cal().year);
    const isDay = () => ANY || (cal().month === 12 && (cal().date === 21 || cal().date === 22) && h() >= 11 && h() < 20);
    const today = () => isDay() && !S.years[yr()];
    function eat(ids, balls) {
      if (!today() || !BALLS[balls]) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 3);
      if (!ANY && K.wallet && !K.wallet.spend?.(PRICE * (ids.length + 1), L("동지 팥죽", "Red bean porridge"))) return { broke: true };
      const liked = [];
      for (const id of ids) { const l = (K.bonds?.likes?.(id) || []).includes("meal"); if (l) liked.push(id); K.bonds?.add?.(id, 3 + (l ? 2 : 0), "dongji"); }
      S.years[yr()] = { ids, balls }; S.n++; save();
      K.life?.add?.("hunger", 50); K.life?.add?.("energy", 15); if (ids.length) K.life?.add?.("social", 10 + ids.length * 5);
      K.rpg?.addXP?.(25 + ids.length * 5, L("동지 팥죽", "Winter solstice porridge"));
      K.emit("dongji", { ids, balls });
      return { ids, liked };
    }
    (K.goalHooks = K.goalHooks || []).push(() => today() ? { ic: "🥣", color: "#9b2226", t: L("동짓날 팥죽", "Winter solstice porridge"), m: L("학생식당, 11~20시", "Student cafeteria, 11:00-20:00"), go: () => open() } : null);
    let dialog = null, sel = [], balls = "five";
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "dongji"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🥣 동짓날 팥죽", "🥣 Winter solstice porridge"))];
      if (last) { parts.push(last); return frame(parts); }
      if (!isDay()) { parts.push(el("p", null, L("12월 21~22일 동짓날, 학생식당에서 11~20시에 팥죽을 팔아요.", "On the winter solstice (Dec 21-22), the student cafeteria sells red bean porridge, 11:00-20:00."))); return frame(parts); }
      if (!today()) { parts.push(el("p", null, L("올해 팥죽은 먹었어요. 한 해 액운은 다 물러갔다.", "You've had this year's porridge. Bad luck, begone."))); return frame(parts); }
      parts.push(el("p", null, L("일 년 중 밤이 가장 긴 날. 식당 앞에 '동지 팥죽' 손글씨가 붙었다. 김이 모락모락 난다.", "The longest night of the year. A handwritten 'Solstice porridge' sign hangs outside the cafeteria. Steam rises from the pot.")));
      const fs = friends();
      if (fs.length) {
        const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of fs.slice(0, 8)) { const on = sel.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < 3 ? [...sel, id] : sel; open(); }); b.dataset.mate = id; fb.append(b); }
        parts.push(el("p", "sub", L(`같이 먹을 친구(셋까지, 한 그릇 ${K.wallet?.won?.(PRICE) || PRICE}씩 내가 낸다)`, `Friends to treat (up to three, ${K.wallet?.won?.(PRICE) || PRICE} a bowl, your treat)`)), fb);
      }
      const br = el("div"); br.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      for (const [k, v] of Object.entries(BALLS)) { const b = btn(`${balls === k ? "✅ " : ""}${P(v[0])}`, () => { balls = k; open(); }); b.dataset.balls = k; br.append(b); }
      parts.push(el("p", "sub", L("새알심은 몇 개?", "How many rice balls?")), br);
      const go = btn(L("🥣 먹기", "🥣 Eat"), () => {
        const r = eat(sel, balls); if (!r) return; if (r.broke) return K.toast?.(L("지갑이 비었어요...", "Your wallet is empty..."), true);
        const p = el("div"); p.id = "dongji-done"; p.append(el("p", "say", P(BALLS[balls][1])));
        for (const id of r.liked) p.append(el("p", "sub", L(`${nm(id)}: "따뜻한 거 사 줘서 고마워. 이런 거 진짜 좋아해."`, `${nm(id)}: "Thanks for the warm treat. I love this kind of thing."`)));
        if (r.ids.length >= 2) p.append(el("p", "sub", L("한 테이블에 둘러앉아 서로 새알심 개수를 세다가 다 같이 웃었다.", "Around one table, you all start counting each other's rice balls and burst out laughing.")));
        sel = []; balls = "five"; open(p);
      });
      go.id = "dongji-go"; go.style.marginTop = "8px"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "food" || !today()) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#dongji-card")?.remove();
      const box = el("div", "fact"); box.id = "dongji-card";
      const b = btn(L("🥣 동짓날 팥죽", "🥣 Winter solstice porridge"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); row.before(box);
    });
    K.dongji = { open, eat, today, get state() { return S; } };
  });
})();
