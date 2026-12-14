/* campus-magic.js: 🃏 노은역 광장 카드 마술 거리 공연. 노은(noeun) 300m, 금요일 19~22시, 한 주 한 번.
   - 21장 카드 마술. 관객이 마음속으로 한 장을 고른다. 세 줄에 일곱 장씩 나눠 놓으면 관객이 "내 카드는 이 줄"이라고 말한다.
   - 그 줄을 위, 가운데, 아래 가운데 어디에 넣어 모을지 정한다. 세 번 되풀이한 뒤, 몇 번째 카드인지 짚는다.
   - 가운데로 세 번 모으면 늘 11번째(동아리 선배가 처음에 귀띔). 다른 자리로 모아도 세 번이면 한 자리로 모이지만, 어디인지는 셈해야 한다(at(slots) 순수: 위 셋이면 1, 아래 셋이면 21).
   - 관객 셋. 맞히면 박수와 팁(1000~3000원), 틀리면 "다시 해 봐요". 세 판 다 맞히면 매진 공연.
   - 친구와 가면 친구가 바람잡이로 관객을 모아 팁 1.5배, 우정 +1, 셋 다 맞히면 +1 더(why magic).
   - deal(deck), gather(cols, col, slot), at(slots, rows)는 순수 함수.
   이벤트 magicShow {hits, tips, friend, first}
   API: KRPG.magic = {open(), start(friend), place(slot), guess(n), cur(), deal, gather, at, state}  저장 "kaist.magic.v1"  끄기 ?magic=0, 시험 ?magicany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]magic=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.magic.v1", ANY = /[?&]magicany=1\b/.test(location.search), PLACE = "noeun";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const SUITS = ["♠", "♥", "♦", "♣"], RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
  const name = c => SUITS[c % 4] + RANKS[Math.floor(c / 4) % 13];
  // 한 장씩 왼쪽부터 세 줄에 돌려 놓기
  const deal = deck => [0, 1, 2].map(j => deck.filter((_, i) => i % 3 === j));
  // col번 줄을 slot(0 위, 1 가운데, 2 아래) 자리에 넣고 나머지는 순서대로
  const gather = (cols, col, slot) => { const rest = [0, 1, 2].filter(j => j !== col), order = rest.slice(); order.splice(slot, 0, col); return order.flatMap(j => cols[j]); };
  // 처음 자리를 모를 때, 세 번 모은 자리 slots만으로 카드가 놓일 수 있는 번호(1부터). 가운데 셋이면 [11].
  const at = slots => { const out = new Set(); for (let p = 0; p < 21; p++) { let q = p; for (const s of slots) { q = s * 7 + Math.floor(q / 3); } out.add(q + 1); } return [...out].sort((a, b) => a - b); };
  const AUD = [["👵", ["장 보고 오신 할머니", "A grandma back from shopping"]], ["🧒", ["학원 끝난 초등학생", "A kid done with cram school"]], ["👨‍💼", ["퇴근길 회사원", "An office worker heading home"]], ["👩‍🎓", ["시험 끝난 대학생", "A student done with exams"]], ["🧑‍🍳", ["가게 문 닫은 사장님", "A shop owner closing up"]]];
  let S = { week: -1, n: 0, hits: 0, sold: 0, tips: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 20, wd = () => K.clock?.calendar?.weekday ?? 5, wk = () => Math.floor(d() / 7);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300; };
    const isTime = () => ANY || (wd() === 5 && h() >= 19 && h() < 22);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function round(c) {
      const seed = c.seed + "r" + c.r, deck = [...Array(52).keys()].sort((a, b) => mix(seed + (a * 7919 + a)) - mix(seed + (b * 7919 + b))).slice(0, 21);
      c.deck = deck; c.pick = deck[mix(seed + "p") % 21]; c.slots = []; c.phase = "deal";
      c.aud = [0, 1, 2, 3, 4].sort((a, b) => mix(c.seed + "a" + (a * 7919 + a)) - mix(c.seed + "a" + (b * 7919 + b)))[c.r];
    }
    function start(friend) {
      if (S.cur || S.week === wk() || !near() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { seed: "mg" + (ANY ? "any" + d() : wk()), friend, r: 0, hits: 0, tips: 0 }; round(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const colOf = c => deal(c.deck).findIndex(col => col.includes(c.pick));
    function place(slot) {
      const c = S.cur; if (!c || c.phase !== "deal" || ![0, 1, 2].includes(slot)) return null;
      c.deck = gather(deal(c.deck), colOf(c), slot); c.slots.push(slot);
      if (c.slots.length >= 3) c.phase = "guess";
      save(); return { slots: c.slots.slice(), phase: c.phase };
    }
    function guess(n) {
      const c = S.cur; if (!c || c.phase !== "guess" || !(n >= 1 && n <= 21)) return null;
      const ok = c.deck[n - 1] === c.pick, tip = ok ? Math.round((1000 + (mix(c.seed + "t" + c.r) % 3) * 1000) * (c.friend ? 1.5 : 1)) : 0;
      if (ok) { c.hits++; c.tips += tip; }
      const r = { ok, card: name(c.pick), tip };
      c.r++;
      if (c.r >= 3) { r.done = end(); return r; }
      round(c); save(); return r;
    }
    function end() {
      const c = S.cur; S.cur = null; S.n++; S.hits += c.hits; S.tips += c.tips; if (c.hits === 3) S.sold++;
      S.last = { day: d(), hits: c.hits, tips: c.tips, friend: c.friend }; save();
      if (c.tips) K.wallet?.earn?.(c.tips, L("마술 공연 팁", "Magic show tips"));
      if (c.friend) K.bonds?.add?.(c.friend, c.hits === 3 ? 2 : 1, "magic");
      K.clock?.advance?.(90);
      K.rpg?.addXP?.(30 + c.hits * 20, L("카드 마술", "Card magic"));
      K.life?.add?.("fun", 12);
      K.emit("magicShow", { hits: c.hits, tips: c.tips, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "magic"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🃏 노은역 광장 카드 마술", "🃏 Card magic at Noeun Station plaza")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const SLOT = [["⬆️ 위로", "⬆️ On top"], ["↔️ 가운데로", "↔️ In the middle"], ["⬇️ 아래로", "⬇️ At the bottom"]];
    const COL = [["왼쪽", "left"], ["가운데", "middle"], ["오른쪽", "right"]];
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const c = S.cur;
      if (c) {
        const a = AUD[c.aud];
        parts.push(el("p", "sub", L(`관객 ${c.r + 1}/3, 맞힌 판 ${c.hits}, 팁 ${c.tips.toLocaleString()}원`, `Spectator ${c.r + 1}/3, ${c.hits} hits, tips ₩${c.tips.toLocaleString()}`)));
        if (c.r === 0 && !c.slots.length) parts.push(el("p", "letter", L("동아리 선배 쪽지: \"고른 줄을 세 번 다 가운데로 모으면 11번째. 다른 데로 모으면 네가 셈해야 돼.\"", "Club senior's note: \"Put their column in the middle all three times and it's the 11th. Anywhere else, you do the math.\"")));
        if (c.phase === "deal") {
          const cols = deal(c.deck), k = colOf(c);
          const g = el("div"); g.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center;font-family:monospace";
          for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) g.append(el("span", null, name(cols[j][i])));
          parts.push(g);
          parts.push(el("p", null, `${a[0]} ${P(a[1])}: ` + L(`"제 카드는 ${COL[k][0]} 줄에 있어요."`, `"My card's in the ${COL[k][1]} column."`) + L(` (${c.slots.length + 1}/3번째)`, ` (round ${c.slots.length + 1}/3)`)));
          SLOT.forEach((s, i) => { const b = btn(P(s), () => { place(i); open(); }); b.dataset.slot = i; b.style.cssText += ";margin:2px"; parts.push(b); });
          return frame(parts);
        }
        parts.push(el("p", null, L(`카드를 모았다. 모은 자리: ${c.slots.map(s => P(SLOT[s]).split(" ")[1]).join(", ")}. 위에서 몇 번째 카드를 뒤집을까?`, `Cards gathered (${c.slots.map(s => P(SLOT[s]).split(" ").slice(1).join(" ")).join(", ")}). Which card from the top do you flip?`)));
        const g = el("div"); g.style.cssText = "display:grid;grid-template-columns:repeat(7,1fr);gap:3px";
        for (let n = 1; n <= 21; n++) { const b = btn(String(n), () => { const z = guess(n); note = (z.ok ? L(`"어떻게 알았어요?!" ${z.card}! 팁 ${z.tip.toLocaleString()}원.`, `"How did you know?!" ${z.card}! ₩${z.tip.toLocaleString()} in tips.`) : L(`"제 카드는 ${z.card}였는데요?" 웃음이 터졌다.`, `"Mine was ${z.card}, though?" Everyone laughs.`)) + (z.done ? " " + L(`공연 끝! 셋 가운데 ${z.done.hits}판 성공.`, `Show's over! ${z.done.hits} of 3.`) : ""); open(); }); b.dataset.n = n; b.style.padding = "4px 0"; g.append(b); }
        parts.push(g);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`공연 ${S.n}번, 맞힌 판 ${S.hits}, 매진 ${S.sold}번, 팁 ${S.tips.toLocaleString()}원`, `${S.n} shows, ${S.hits} hits, ${S.sold} perfect, ₩${S.tips.toLocaleString()} tips`)));
      if (S.week === wk() && !ANY) { parts.push(el("p", null, L("이번 주 공연은 끝났어요. 카드 섞는 연습 중.", "This week's show is done. Practicing shuffles."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("금요일 19~22시, 노은역 광장에서 마술 동아리 거리 공연을 해요.", "Fridays 19:00-22:00, the magic club performs at Noeun Station plaza."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("노은역 광장으로 가요. 카드 한 벌 챙겨서.", "Head to Noeun Station plaza with a deck of cards."))); return frame(parts); }
      const fs = friends();
      if (fs.length) { parts.push(el("p", "sub", L("바람잡이 친구(관객을 모아 팁 1.5배)", "Bring a friend to draw a crowd (1.5x tips)"))); const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn(nm(id), () => { start(id); open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🃏 혼자 공연하기", "🃏 Perform solo"), () => { start(null); open(); }); go.dataset.solo = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🎩", color: "#b48ef0", t: L("카드 마술 공연 중", "Card magic show"), m: L(`관객 ${S.cur.r + 1}/3`, `Spectator ${S.cur.r + 1}/3`), go: open, urgent: true };
      if (ANY || wd() !== 5 || S.week === wk() || h() >= 22) return null;
      return { ic: "🎩", color: "#b48ef0", t: L("노은역 카드 마술", "Noeun card magic"), m: L("금 19~22시", "Fri 19:00-22:00"), go: open, later: h() < 16 };
    });
    K.magic = { open, start, place, guess, cur, deal, gather, at, name, get state() { return S; } };
  });
})();
