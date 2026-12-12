/* 캠퍼스 인물 카드: 친한 사이(우정 1단계)가 된 특수 인물마다 카드 한 장. 휴대폰 🃏 앱이 카드첩.
   카드는 속성(🧠 머리, 💪 몸, 🎨 감성)과 힘(3~6 + 우정 단계 x2)이 있다. 🧠는 💪를, 💪는 🎨를, 🎨는 🧠를 이기면 +3.
   특수 인물 창의 "🃏 카드 한판"(사람마다 하루 한 번): 내 카드 3장을 순서대로 골라 상대 3장과 한 장씩 겨룬다. 두 판 먼저 이기면 승리.
   이기면 XP 50과 우정 +2, 지면 XP 10. 카드가 3장 넘어야 대결할 수 있다.
   이벤트 cardDuel {id, win}, cardNew {id}
   API: KRPG.cards = {open(), duel(id), mine(), card(id), play(order), state}  저장 localStorage "kaist.cards.v1" {got:{id:1}, played:{id:day}, win, lose} */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cards=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.cards.v1";
  let S = { got: {}, played: {}, win: 0, lose: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, got: o.got || {}, played: o.played || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  // 날마다 섞기용(끝 글자만 다른 문자열도 고르게 흩어지는 FNV)
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const EL = [["🧠", ["머리", "Mind"]], ["💪", ["몸", "Body"]], ["🎨", ["감성", "Heart"]]];
  const beats = (a, b) => (a + 1) % 3 === b; // 0>1, 1>2, 2>0
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  K.onBuilt(() => {
    const info = id => K.specials?.info?.(id), nm = id => info(id)?.name || id, emo = id => info(id)?.emoji || "🙂";
    const lv = id => K.bonds?.level?.(id) || 0;
    const card = id => { const h = hash(id); return { id, el: h % 3, pow: 3 + (h >> 3) % 4 + lv(id) * 2 }; };
    const mine = () => Object.keys(S.got).filter(id => info(id)).map(card);
    // 우정 1단계가 되면 카드를 준다(처음 켤 때도 맞춘다)
    function sync(silent) {
      for (const x of K.specials?.list?.() || []) if (x.met && lv(x.id) >= 1 && !S.got[x.id]) {
        S.got[x.id] = 1; save(); K.emit("cardNew", { id: x.id });
        if (!silent) K.toast?.("🃏 " + L(`${nm(x.id)} 카드를 받았어요! 휴대폰 카드첩에서 봐요.`, `Got the ${nm(x.id)} card! See your phone's card album.`), true);
      }
    }
    setTimeout(() => sync(true), 2500);
    K.on("bondLevel", () => sync(false));
    let dlg = null, game = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    function dialog() {
      if (dlg) return dlg;
      dlg = el("dialog"); dlg.id = "cards";
      const css = el("style");
      css.textContent = "#cards{width:min(520px,95vw);border:0;border-radius:16px;padding:16px;background:#1b2236;color:#eef2ff}#cards h3{margin:0 0 8px}#cards .sub{font-size:13px;opacity:.75}" +
        "#cards .deck{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}#cards .cd{width:88px;border-radius:10px;padding:6px;background:#26304a;border:2px solid #3a4870;text-align:center;font-size:12px;line-height:1.35}" +
        "#cards .cd b{display:block;font-size:22px}#cards .cd .p{font-size:16px;font-weight:700;color:#f6c453}#cards button{font:inherit;color:#eef2ff!important;background:#2e3a5a;border:1px solid #4a5a85;border-radius:10px;padding:7px 10px;margin:4px 4px 0 0;cursor:pointer}" +
        "#cards button.cd{margin:0}#cards button.cd{position:relative}#cards button.cd.on{border-color:#f6c453;background:#3a3420}#cards button.cd.on::after{content:attr(data-n);position:absolute;top:-8px;left:-8px;width:22px;height:22px;border-radius:50%;background:#f6c453;color:#1b2236;font-weight:700;line-height:22px}#cards .res{background:#26304a;border-radius:10px;padding:8px 10px;margin:5px 0}";
      document.head.append(css); document.body.append(dlg); return dlg;
    }
    const face = (c, tag = "div") => { const d = el(tag, "cd"); d.append(el("b", null, emo(c.id)), el("div", null, nm(c.id)), el("div", "p", `${EL[c.el][0]} ${c.pow}`)); return d; };
    const close = () => { const b = el("button", null, L("닫기", "Close")); b.onclick = () => dlg.close(); return b; };
    function open() {
      sync(false); const d = dialog(); d.textContent = ""; game = null;
      const m = mine(), all = (K.specials?.list?.() || []).length;
      d.append(el("h3", null, "🃏 " + L("인물 카드첩", "Card album")), el("p", "sub", L(`${m.length}/${all}장, 대결 ${S.win}승 ${S.lose}패. 친한 사이가 되면 카드가 생겨요. 🧠는 💪, 💪는 🎨, 🎨는 🧠를 이기면 +3.`, `${m.length}/${all} cards, duels ${S.win}W ${S.lose}L. Become friends to get a card. 🧠 beats 💪, 💪 beats 🎨, 🎨 beats 🧠 (+3).`)));
      const deck = el("div", "deck"); m.sort((a, b) => b.pow - a.pow).forEach(c => deck.append(face(c))); d.append(deck, close());
      if (!d.open) d.showModal();
    }
    function duel(id) {
      if (!info(id)) return false;
      const d = dialog(); d.textContent = "";
      const m = mine();
      d.append(el("h3", null, `🃏 ${emo(id)} ` + L(`${jo(nm(id), "과", "와")} 카드 한판`, `Cards with ${nm(id)}`)));
      if (m.length < 3) { d.append(el("p", null, L("카드가 3장 있어야 해요. 친한 사이를 더 만들어요.", "You need 3 cards. Make more friends.")), close()); if (!d.open) d.showModal(); return false; }
      if (S.played[id] === day()) { d.append(el("p", null, L("오늘은 이미 한판 했어요. 내일 또 해요.", "Already played today. Again tomorrow.")), close()); if (!d.open) d.showModal(); return false; }
      // 상대: 그 사람 카드 + 다른 인물 둘(내 평균 힘에 맞춤)
      const avg = Math.round(m.reduce((a, c) => a + c.pow, 0) / m.length);
      const others = (K.specials?.list?.() || []).map(x => x.id).filter(x => x !== id).sort((a, b) => mix(a + day()) - mix(b + day())).slice(0, 2);
      const opp = [card(id), ...others.map(o => ({ ...card(o), pow: Math.max(3, avg - 1 + hash(o + id) % 3) }))].sort((a, b) => mix(a.id + day()) - mix(b.id + day()));
      game = { id, opp, pick: [] };
      d.append(el("p", "sub", L("상대 카드(순서는 비밀):", "Their cards (order hidden):")));
      const od = el("div", "deck"); [...opp].sort((a, b) => a.pow - b.pow).forEach(c => od.append(face(c))); d.append(od);
      d.append(el("p", "sub", L("내 카드 3장을 낼 순서대로 골라요.", "Pick 3 of your cards in play order.")));
      const md = el("div", "deck"), go = el("button", null, L("겨루기", "Play")); go.dataset.play = "1"; go.disabled = true;
      m.sort((a, b) => b.pow - a.pow).forEach(c => {
        const b = face(c, "button"); b.type = "button"; b.dataset.card = c.id;
        b.onclick = () => { const i = game.pick.indexOf(c.id); if (i >= 0) game.pick.splice(i, 1); else if (game.pick.length < 3) game.pick.push(c.id); md.querySelectorAll("button.cd").forEach(x => { const k = game.pick.indexOf(x.dataset.card); x.classList.toggle("on", k >= 0); x.dataset.n = k >= 0 ? String(k + 1) : ""; }); go.disabled = game.pick.length !== 3; go.textContent = L(`겨루기 (${game.pick.length}/3)`, `Play (${game.pick.length}/3)`); };
        md.append(b);
      });
      go.onclick = () => play(game.pick);
      d.append(md, go, close());
      if (!d.open) d.showModal(); return true;
    }
    function play(order) {
      const g = game; if (!g || order.length !== 3 || S.played[g.id] === day()) return null;
      const mc = order.map(card); let w = 0, l = 0; const rows = [];
      for (let i = 0; i < 3; i++) {
        const a = mc[i], b = g.opp[i], pa = a.pow + (beats(a.el, b.el) ? 3 : 0), pb = b.pow + (beats(b.el, a.el) ? 3 : 0);
        const r = pa > pb ? 1 : pa < pb ? -1 : 0; if (r > 0) w++; if (r < 0) l++;
        rows.push(`${i + 1}. ${emo(a.id)} ${EL[a.el][0]}${pa}  vs  ${emo(b.id)} ${EL[b.el][0]}${pb}  ${r > 0 ? L("승", "W") : r < 0 ? L("패", "L") : L("무", "D")}`);
      }
      const win = w > l; S.played[g.id] = day(); if (win) S.win++; else S.lose++; save();
      if (win) { K.rpg?.addXP?.(50, L("카드 대결 승리", "Card duel won")); K.bonds?.add?.(g.id, 2, "cards"); } else K.rpg?.addXP?.(10, L("카드 대결", "Card duel"));
      K.emit("cardDuel", { id: g.id, win });
      const d = dialog(); d.textContent = "";
      d.append(el("h3", null, "🃏 " + (win ? L("이겼다!", "You win!") : w === l ? L("비겼다", "A draw") : L("졌다", "You lose"))));
      for (const t of rows) d.append(el("div", "res", t));
      d.append(el("p", null, `${emo(g.id)} ${nm(g.id)}: ` + (win ? L("한 수 배웠어. 다음엔 순서를 바꿔 올 거야. (우정 +2, +50 XP)", "Learned something. I'm changing my order next time. (Friendship +2, +50 XP)") : L("내일 복수전 받아 줄게. (+10 XP)", "I'll accept your rematch tomorrow. (+10 XP)"))), close());
      game = null; return { win, w, l };
    }
    // 특수 인물 창에 카드 한판 단추
    K.on("specialTalk", e => setTimeout(() => {
      const dl = document.getElementById("specials"), id = e?.id; if (!dl?.open || !id || !S.got[id]) return;
      dl.querySelector("#cards-row")?.remove();
      const box = el("div", "fact"); box.id = "cards-row";
      if (S.played[id] === day()) box.append(el("div", null, L("🃏 오늘 카드 한판은 끝났어요.", "🃏 Already played cards today.")));
      else { const b = el("button", null, "🃏 " + L("카드 한판", "Play cards")); b.type = "button"; b.style.cssText = "color:#eef2ff!important"; b.dataset.cardsDuel = id; b.onclick = () => { dl.close(); duel(id); }; box.append(b); }
      const r = dl.querySelector("#mentee-row") || dl.querySelector("#escort-row") || dl.querySelector("#hangout-row") || dl.querySelector("#bond-gift");
      if (r) r.after(box); else dl.append(box);
    }, 80));
    K.cards = { open, duel, play, mine, card, sync, get state() { return S; } };
  });
})();
