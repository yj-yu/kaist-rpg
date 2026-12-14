/* campus-baggift.js: 🎁 가방 물건 나눠 주기. 가방 창의 먹거리, 기념 물건(장비 말고) 옆에 🎁 단추가 붙는다.
   - 누르면 친구(친한 사이 이상) 목록이 뜨고, 고르면 하나를 건넨다. 친구마다 하루 한 번 우정 +3(직접 만들거나 얻어 온 물건이면 +5).
   - 그 친구 생일이면 우정 +5 더.
   - 친구 반응은 물건 종류(빵, 요리, 시내 먹을거리, 사진)에 따라 다르다.
   이벤트 bagGift {id, item, made}
   API: KRPG.bagGift = {give(id, item), state}  저장 "kaist.baggift.v1"  끄기 ?baggift=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]baggift=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.baggift.v1";
  let S = { day: {}, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // 직접 만들었거나 사람에게 얻은 것(가게에서 산 것보다 마음이 더 간다)
  const MADE = /^(dish_|bread_|kimchi_jar|haejang|hometown_|walkphoto_|fourcut|brushwork|oldbook|stonebox|pottery_|veg_|sketch_|plane_|wood_|led_)/;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const saveBag = () => { try { localStorage.setItem("kaist.bag.v1", JSON.stringify(K.bag.state)); } catch (e) {} };
    const line = (item, id) => {
      if (/^dish_/.test(item)) return L(`${nm(id)}: "네가 만든 거야? 한 입만 먹고 아껴 둘게."`, `${nm(id)}: "You made this? One bite, and I'm saving the rest."`);
      if (/^bread_/.test(item)) return L(`${nm(id)}: "그 줄 서는 빵집 거? 나 주려고 줄 선 거야?"`, `${nm(id)}: "From that bakery with the line? You queued for me?"`);
      if (/^bungeo_/.test(item)) return L(`${nm(id)}: "붕어빵이다! 아직 따끈해."`, `${nm(id)}: "Fish buns! Still warm."`);
      if (/^(walkphoto_|fourcut)/.test(item)) return L(`${nm(id)}: "이거 내 휴대폰 케이스에 끼울래."`, `${nm(id)}: "I'm putting this in my phone case."`);
      if (/^(kimchi_jar|haejang|hometown_)/.test(item)) return L(`${nm(id)}: "와, 이런 건 어디서 났어? 엄마 반찬 생각난다."`, `${nm(id)}: "Whoa, where'd you get this? Reminds me of home cooking."`);
      return L(`${nm(id)}: "나 주는 거야? 고마워!"`, `${nm(id)}: "For me? Thanks!"`);
    };
    function give(id, item) {
      const inv = K.bag?.state?.inv, it = K.bag?.ITEMS?.[item];
      if (!inv || !it || it.slot || !(inv[item] > 0) || !friends().includes(id)) return null;
      inv[item]--; if (!inv[item]) delete inv[item]; saveBag();
      const made = MADE.test(item), first = S.day[id] !== d(), bday = !!K.birthdays?.today?.()?.includes?.(id);
      if (first) { K.bonds?.add?.(id, (made ? 5 : 3) + (bday ? 5 : 0), "bagGift"); S.day[id] = d(); }
      S.n++; save(); K.life?.add?.("social", 5);
      K.emit("bagGift", { id, item, made });
      return { id, item, made, first, bday, say: bday ? L(`${nm(id)}: "내 생일 기억했어? 이거 생일 선물이야? 감동이다."`, `${nm(id)}: "You remembered my birthday? Is this my present? I'm touched."`) : line(item, id) };
    }
    let pick = null;
    function chooser(item) {
      if (!pick) { pick = el("dialog", "album"); pick.id = "baggift"; document.body.append(pick); }
      const it = K.bag.ITEMS[item], fs = friends(), parts = [el("h2", null, L(`🎁 ${P(it.n)} 건네기`, `🎁 Give ${P(it.n)}`))];
      if (!fs.length) parts.push(el("p", null, L("건넬 친구가 아직 없어요.", "No friends to give it to yet.")));
      const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      for (const id of fs) { const b = btn(`${emo(id)} ${nm(id)}${S.day[id] === d() ? " ✔" : ""}`, () => { const r = give(id, item); if (!r) return; pick.close(); K.toast?.(`🎁 ${r.say}${r.first ? L(` 우정 +${(r.made ? 5 : 3) + (r.bday ? 5 : 0)}`, ` Bond +${(r.made ? 5 : 3) + (r.bday ? 5 : 0)}`) : ""}`, true); try { K.bag.open(); } catch (e) {} }); b.dataset.to = id; box.append(b); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => pick.close()));
      parts.push(box, r); pick.replaceChildren(...parts); if (!pick.open) pick.showModal();
    }
    // 가방 창이 열릴 때마다 먹기 단추 옆에 🎁를 붙인다
    function hook() {
      if (!K.bag || K.bag.__gift) return !!K.bag?.__gift;
      const orig = K.bag.open; K.bag.__gift = 1;
      K.bag.open = function (...a) {
        const r = orig.apply(this, a);
        try { document.querySelectorAll("#bag button[data-use]").forEach(b => { const id = b.dataset.use, it = K.bag.ITEMS[id]; if (!it || it.slot || b.parentNode.querySelector("[data-gift]")) return; const g = btn("🎁", () => chooser(id)); g.dataset.gift = id; g.title = L("친구에게 건네기", "Give to a friend"); g.style.marginLeft = "4px"; b.after(g); }); } catch (e) {}
        return r;
      };
      return true;
    }
    if (!hook()) { let tries = 0; const t = setInterval(() => { if (hook() || ++tries > 40) clearInterval(t); }, 250); }
    K.bagGift = { give, get state() { return S; } };
  });
})();
