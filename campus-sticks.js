/* campus-sticks.js: 🥢 11월 11일, 막대과자와 가래떡의 날. 게임 달력이 11월 11일이면 하루 동안 어디서든(휴대폰 같은 창) 한 해에 한 번.
   - 막대과자 상자(6,000원) 또는 가래떡 한 봉(5,000원, 농업인의 날이기도 하다) 가운데 하나를 사서 친구 여섯까지 나눠 준다.
   - 과자 좋아하는 친구는 막대과자에, 밥 좋아하는 친구는 가래떡에 +4, 아니면 +2.
   - 친한 사이(우정 2단계 이상) 친구는 답례로 하나씩 돌려준다(가방, 먹으면 체력 10).
   이벤트 sticks {kind, ids, back}
   API: KRPG.sticks = {open(), today(), give(kind, ids), KINDS, state}  저장 "kaist.sticks.v1"  끄기 ?sticks=0, 시험 ?sticksany=1(날짜 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sticks=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.sticks.v1", ANY = /[?&]sticksany=1\b/.test(location.search), MAX = 6;
  // [아이콘, 이름, 값, 좋아하는 선물 종류]
  const KINDS = { choco: ["🍫", ["막대과자 상자", "Box of chocolate sticks"], 6000, "snack"], tteok: ["🍢", ["가래떡 한 봉", "Bag of rice cake sticks"], 5000, "meal"] };
  let S = { years: {}, n: 0, back: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, years: o.years || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || { year: 2026, month: 11, date: 11 };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const yr = () => String(cal().year);
    const isDay = () => ANY || (cal().month === 11 && cal().date === 11);
    const today = () => isDay() && !S.years[yr()];
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.stick_snack) K.bag.ITEMS.stick_snack = { ic: "🥢", n: ["답례 막대 간식", "Thank-you stick snack"], price: 0, hp: 10, d: ["친구가 돌려준 막대과자나 가래떡 한 개. 체력 10 회복.", "A chocolate stick or rice cake a friend gave back. Heals 10 HP."] }; };
    setTimeout(reg, 0);
    function give(kind, ids) {
      const k = KINDS[kind]; if (!k || !today()) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, MAX);
      if (!ids.length) return null;
      if (!ANY && K.wallet && !K.wallet.spend?.(k[2], P(k[1]))) return { broke: true };
      const res = [];
      let back = 0;
      for (const id of ids) {
        const liked = (K.bonds?.likes?.(id) || []).includes(k[3]), n = liked ? 4 : 2;
        K.bonds?.add?.(id, n, "sticks");
        const ret = (K.bonds?.level?.(id) || 0) >= 2; if (ret) back++;
        res.push({ id, liked, n, ret });
      }
      if (back) { reg(); K.bag?.add?.("stick_snack", back); }
      S.years[yr()] = { kind, ids }; S.n++; S.back += back; save();
      K.life?.add?.("social", 10 + ids.length * 3);
      K.rpg?.addXP?.(20 + ids.length * 5, L("막대과자의 날", "Stick snack day"));
      K.emit("sticks", { kind, ids, back });
      return { res, back };
    }
    (K.goalHooks = K.goalHooks || []).push(() => today() ? { ic: "🥢", color: "#d4a373", t: L("11월 11일, 막대 간식 나누기", "Nov 11, share stick snacks"), m: L("막대과자나 가래떡을 친구들에게", "Chocolate sticks or rice cakes for friends"), go: () => open() } : null);
    // 화면
    let dialog = null, sel = [], kind = "choco";
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sticks"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🥢 막대과자와 가래떡의 날", "🥢 Stick Snack Day"))];
      if (last) parts.push(last);
      else if (!isDay()) parts.push(el("p", null, L("11월 11일에 열려요. 막대과자를 나누는 날이자 농업인의 날이라 가래떡도 나눠요.", "Opens on November 11, a day for sharing chocolate sticks, and also Farmers' Day, so rice cakes are shared too.")));
      else if (!today()) parts.push(el("p", null, L("올해는 다 나눴어요. 책상 위에 답례 간식이 놓여 있다.", "You've shared this year's batch. A few thank-you snacks sit on your desk.")));
      else {
        parts.push(el("p", null, L("편의점 앞에 막대과자 상자가 탑처럼 쌓였다. 옆 떡집에는 '농업인의 날 가래떡' 팻말이 붙었다.", "Boxes of chocolate sticks are stacked like towers outside the convenience store. The rice cake shop next door has a Farmers' Day sign up.")));
        const kr = el("div"); kr.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const [k, v] of Object.entries(KINDS)) { const b = btn(`${kind === k ? "✅ " : ""}${v[0]} ${P(v[1])} ${K.wallet?.won?.(v[2]) || v[2]}`, () => { kind = k; open(); }); b.dataset.kind = k; kr.append(b); }
        parts.push(kr);
        const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of friends().slice(0, 12)) { const on = sel.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < MAX ? [...sel, id] : sel; open(); }); b.dataset.mate = id; fb.append(b); }
        parts.push(el("p", "sub", L(`나눠 줄 친구(여섯까지, ${sel.length}/${MAX})`, `Friends to share with (up to six, ${sel.length}/${MAX})`)), fb);
        const go = btn(L("🎁 나눠 주기", "🎁 Hand them out"), () => {
          const r = give(kind, sel); if (!r) return K.toast?.(L("친구를 한 명 이상 골라요.", "Pick at least one friend."));
          if (r.broke) return K.toast?.(L("지갑이 비었어요...", "Your wallet is empty..."), true);
          const p = el("div"); p.id = "sticks-done";
          for (const x of r.res) p.append(el("p", "sub", `${emo(x.id)} ${nm(x.id)}: ` + (x.liked ? L("\"헉, 내가 이거 좋아하는 거 어떻게 알았어?\"", "\"Wait, how did you know I love these?\"") : L("\"오, 고마워!\"", "\"Oh, thanks!\"")) + (x.ret ? L(" 🥢 하나를 돌려준다.", " 🥢 They give one back.") : "") + L(` (+${x.n})`, ` (+${x.n})`)));
          sel = []; open(p);
        });
        go.id = "sticks-go"; go.style.marginTop = "8px"; parts.push(go);
      }
      frame(parts);
    }
    K.sticks = { open, today, give, KINDS, get state() { return S; } };
  });
})();
