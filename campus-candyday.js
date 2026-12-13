/* campus-candyday.js: 🍬 3월 14일, 사탕 나누는 날(친구끼리). 게임을 시작하고 얼마 안 된 3월 14일에 처음 사귄 사람들과 작은 사탕 꾸러미를 나눈다. 한 해에 한 번.
   - 만난 사람(우정 단계 상관없이) 다섯까지. 사람마다 꾸러미를 고른다: 달콤(사탕, 마카롱), 짭짤(프레첼, 버터 쿠키), 반반. 하나에 2,000원.
   - 취향은 영화관 팝콘 취향과 같다(campus-movie.js favSnack). 취향 노트에 팝콘 칸이 있으면 📒로 보인다. 3월 11~14일엔 친구가 흘리는 한마디(remarkHooks)가 실마리다.
   - 맞으면 우정 +3 그리고 취향 노트 팝콘 칸을 알게 되고, 아니면 +1.
   - 2월 14일(이듬해부터)엔 친한 사이(우정 2단계 이상) 친구가 초콜릿을 준다(가방). 3월 14일에 준 친구에게 돌려주면 +1 더.
   이벤트 candyDay {ids, right}
   API: KRPG.candyDay = {open(), today(), give(map), fav(id), state}  저장 "kaist.candyday.v1"  끄기 ?candyday=0, 시험 ?candyany=1(날짜 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]candyday=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.candyday.v1", ANY = /[?&]candyany=1\b/.test(location.search), MAX = 5, PRICE = 2000;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const KINDS = { sweet: ["🍭", ["달콤 꾸러미", "Sweet pack"]], salty: ["🥨", ["짭짤 꾸러미", "Salty pack"]], half: ["🍬", ["반반 꾸러미", "Half-and-half pack"]] };
  const HINT = {
    sweet: ["요즘 당 떨어져서 사탕만 찾게 돼.", "My sugar keeps crashing. I'm all about candy lately."],
    salty: ["단 건 좀 질려. 짭짤한 과자 먹고 싶다.", "I'm tired of sweets. Craving something salty."],
    half: ["단 거 먹으면 짠 게 당기고, 짠 거 먹으면 단 게 당겨.", "Sweet makes me want salty, salty makes me want sweet."]
  };
  let S = { years: {}, choco: {}, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, years: o.years || {}, choco: o.choco || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || { year: 2026, month: 3, date: 14 };
    const yr = () => String(cal().year);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const people = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id)).map(s => s.id).sort((a, b) => (K.bonds?.score?.(b) || 0) - (K.bonds?.score?.(a) || 0));
    const fav = id => ["sweet", "salty", "half"][mix("snack:" + id) % 3]; // 영화관 팝콘 취향과 같은 식
    const isDay = () => ANY || (cal().month === 3 && cal().date === 14);
    const today = () => isDay() && !S.years[yr()];
    const reg = () => { const I = K.bag?.ITEMS; if (I && !I.friend_choco) I.friend_choco = { ic: "🍫", n: ["친구가 준 초콜릿", "Chocolate from a friend"], price: 0, hp: 15, d: ["2월 14일에 친구가 준 초콜릿. 체력 15 회복. 3월 14일에 답례해요.", "A Feb 14 chocolate from a friend. Heals 15 HP. Return the favor on Mar 14."] }; };
    setTimeout(reg, 0);
    function give(map) {
      if (!today()) return null;
      const ps = people(), ids = Object.keys(map || {}).filter(id => ps.includes(id) && KINDS[map[id]]).slice(0, MAX);
      if (!ids.length) return null;
      if (K.wallet && !K.wallet.spend(PRICE * ids.length, L("사탕 꾸러미", "Candy packs"))) return { broke: true };
      const owe = S.choco[yr()] || [], res = [];
      for (const id of ids) {
        const ok = map[id] === fav(id), back = owe.includes(id), n = (ok ? 3 : 1) + (back ? 1 : 0);
        K.bonds?.add?.(id, n, "candy");
        if (ok) K.friendNote?.learn?.(id, "snack", map[id]);
        res.push({ id, ok, back, n });
      }
      const right = res.filter(r => r.ok).length;
      S.years[yr()] = { ids, right }; S.n++; save();
      K.life?.add?.("social", 8 + ids.length * 2);
      K.rpg?.addXP?.(15 + right * 10, L("사탕 나누는 날", "Candy day"));
      K.emit("candyDay", { ids, right });
      return { res, right };
    }
    // 2월 14일: 친한 친구가 초콜릿을 준다(한 해 한 번)
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 5) return; tick = 0;
      const c = cal(); if (!(c.month === 2 && c.date === 14) || S.choco[yr()]) return;
      const fs = people().filter(id => (K.bonds?.level?.(id) || 0) >= 2).slice(0, 4);
      S.choco[yr()] = fs; save(); if (!fs.length) return;
      reg(); K.bag?.add?.("friend_choco", fs.length);
      K.toast?.(L(`🍫 ${fs.map(nm).join(", ")}에게서 초콜릿을 받았다. 3월 14일에 답례하자.`, `🍫 Chocolate from ${fs.map(nm).join(", ")}. Return the favor on March 14.`), true);
    });
    // 3월 11~14일 친구 한마디로 실마리
    (K.remarkHooks = K.remarkHooks || []).push(id => { const c = cal(); if (c.month !== 3 || c.date < 11 || c.date > 14 || S.years[yr()]) return null; return L(HINT[fav(id)][0], HINT[fav(id)][1]); });
    (K.goalHooks = K.goalHooks || []).push(() => today() ? { ic: "🍬", color: "#f4a6c0", t: L("3월 14일, 사탕 꾸러미 나누기", "Mar 14, share candy packs"), m: L("사람마다 달콤, 짭짤, 반반 골라 주기", "Pick sweet, salty, or half for each person"), go: () => open() } : null);

    let dialog = null, pick = {};
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "candyday"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🍬 사탕 나누는 날", "🍬 Candy Day")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [];
      if (last) parts.push(last);
      else if (!isDay()) parts.push(el("p", null, L("3월 14일에 열려요. 새로 만난 사람들과 작은 사탕 꾸러미를 나눠요.", "Opens on March 14. Share small candy packs with the people you've met.")));
      else if (!today()) parts.push(el("p", null, L("올해 꾸러미는 다 나눴어요.", "This year's packs are all handed out.")));
      else {
        const ps = people().slice(0, 8), owe = S.choco[yr()] || [];
        if (!ps.length) { parts.push(el("p", null, L("아직 사탕을 줄 만큼 아는 사람이 없어요. 캠퍼스 사람들과 먼저 이야기해 봐요.", "You don't know anyone well enough yet. Go talk to people on campus first."))); return frame(parts); }
        parts.push(el("p", null, L(`꾸러미 하나 ${PRICE.toLocaleString()}원, 다섯 사람까지. 요 며칠 들은 말을 떠올려 봐요.`, `₩${PRICE.toLocaleString()} a pack, up to five people. Think back to what they've said lately.`)));
        for (const id of ps) {
          const known = K.friendNote?.known?.(id)?.snack;
          const row = el("div"); row.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:4px 0";
          row.append(el("span", null, `${emo(id)} ${nm(id)}${owe.includes(id) ? " 🍫" : ""}${known ? L(`  📒 ${known === "sweet" ? "달콤" : known === "salty" ? "짭짤" : "반반"}`, `  📒 ${known}`) : ""}`));
          for (const [k, v] of Object.entries(KINDS)) { const b = btn(`${pick[id] === k ? "✅" : ""}${v[0]}`, () => { if (pick[id] === k) delete pick[id]; else if (pick[id] || Object.keys(pick).length < MAX) pick[id] = k; open(); }); b.dataset.mate = id; b.dataset.kind = k; b.title = P(v[1]); row.append(b); }
          parts.push(row);
        }
        parts.push(el("p", "sub", L("🍭 달콤  🥨 짭짤  🍬 반반", "🍭 sweet  🥨 salty  🍬 half") + (owe.length ? L("  🍫 초콜릿 준 친구", "  🍫 gave you chocolate") : "")));
        const go = btn(L(`🎁 나눠 주기 (${Object.keys(pick).length}/${MAX})`, `🎁 Hand them out (${Object.keys(pick).length}/${MAX})`), () => {
          const r = give(pick); if (!r) return K.toast?.(L("한 명 이상 골라요.", "Pick at least one person."));
          if (r.broke) return K.toast?.(L("지갑이 모자라요.", "Not enough money."), true);
          const p = el("div"); p.id = "candyday-done";
          for (const x of r.res) p.append(el("p", "sub", `${emo(x.id)} ${nm(x.id)}: ` + (x.ok ? L("\"딱 이거 먹고 싶었어!\"", "\"Exactly what I wanted!\"") : L("\"오, 고마워.\"", "\"Oh, thanks.\"")) + (x.back ? L(" 초콜릿 답례도 챙겼다.", " Returned the chocolate favor, too.") : "") + ` (+${x.n})`));
          pick = {}; open(p);
        });
        go.id = "candyday-go"; go.style.marginTop = "8px"; parts.push(go);
      }
      frame(parts);
    }
    K.candyDay = { open, today, give, fav, get state() { return S; } };
  });
})();
