/* campus-keepsakes.js: 📦 추억 상자. 친구 스토리 약속 놀거리에서 받은 물건(대출 카드, 거위말 단어장, 러닝화 끈 등)을 기숙사 방에 모아 둔다.
   - 가방에 들어오는 순간(K.bag.add) 기록한다. 가방에서 써 버려도 상자 기록은 남는다.
   - 내 방(campus-myroom.js) '방 보기' 아래에 상자 칸이 붙는다. 물건을 누르면 누구에게 받았는지, 설명.
   - 그 친구를 방에 초대하면(roomVisit) 상자를 알아보고 한마디, 우정 +2(친구마다 한 번).
   이벤트 keepsakeSeen {id, item}
   API: KRPG.keepsakes = {KEEP, list(), add(item), state}  저장 "kaist.keepsakes.v1" {got:{item:day}, seen:{friend:1}}  끄기 ?keepsakes=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]keepsakes=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.keepsakes.v1";
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  // 가방 물건 id(끝이 _면 앞부분이 같은 것), 준 친구
  const KEEP = [["walkphoto_bigfish", "angler"], ["blend_beans", "barista"], ["grad7_photo", "grad7"], ["hacker_sticker", "hacker"], ["cat_roster", "catkeeper"],
    ["walkphoto_poster", "festprep"], ["sketch_firstpage", "sketcher"], ["goose_dict", "goose"], ["buddy_recipe", "buddy"], ["lost_key", "lostkeeper"],
    ["oracle_page", "oracle"], ["dorm_bell", "dormhead"], ["olev_page", "olev"], ["plane_wind", "windtunnel"], ["pivot18_card", "pivot"], ["ret_card", "returner"],
    ["safety_goggles", "safety"], ["walkphoto_shelf", "nupcollector"], ["alch_potion", "alchemist"], ["ghost_script", "ghostclub"], ["stock_", "warehouse"],
    ["swim_cap", "swimmer"], ["ta_stamps", "ta"], ["jog_lace", "jogger"], ["walkphoto_film", "photog"]];
  const who = item => (KEEP.find(([k]) => (k.endsWith("_") || k === "walkphoto_film") ? item.startsWith(k) : item === k) || [])[1] || null;
  let S = { got: {}, seen: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { got: o.got || {}, seen: o.seen || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    function add(item) { if (!item || S.got[item] != null || !who(item)) return false; S.got[item] = d(); save(); return true; }
    const list = () => Object.keys(S.got).map(item => ({ item, from: who(item), day: S.got[item] })).filter(x => x.from).sort((a, b) => a.day - b.day);
    const hook = () => {
      const B = K.bag; if (!B?.add) return false;
      if (!B.__keep) { B.__keep = 1; const o = B.add; B.add = function (id, ...a) { const r = o.call(this, id, ...a); add(id); return r; }; }
      for (const [id, n] of Object.entries(B.state?.inv || {})) if (n > 0) add(id);
      return true;
    };
    let tries = 0; const t = setInterval(() => { if (hook() || ++tries > 40) clearInterval(t); }, 250);
    // 내 방 '방 보기' 아래 상자
    const box = () => {
      const ls = list(), wrap = el("div", "fact"); wrap.id = "keepsakes";
      wrap.append(el("strong", null, L(`📦 추억 상자 (${ls.length})`, `📦 Keepsake box (${ls.length})`)));
      if (!ls.length) { wrap.append(el("p", "sub", L("친구와 한 약속을 지키면 받은 물건이 여기 모여요.", "Keep promises with friends and the things they give you gather here."))); return wrap; }
      const g = el("div"); g.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;margin-top:6px";
      const info = el("p", "sub"); info.id = "keepsakes-info";
      for (const x of ls) {
        const it = K.bag?.ITEMS?.[x.item], b = el("button", null, it?.ic || "🎁"); b.type = "button"; b.dataset.keep = x.item; b.style.cssText = "font-size:22px;min-width:44px;color:#eef2ff";
        b.title = it ? L(it.n[0], it.n[1]) : x.item;
        b.onclick = () => { info.textContent = `${emo(x.from)} ${nm(x.from)}: ` + (it ? L(it.n[0], it.n[1]) + (it.d ? ". " + L(it.d[0], it.d[1]) : "") : x.item); };
        g.append(b);
      }
      wrap.append(g, info); return wrap;
    };
    const wrapRoom = () => {
      const R = K.myRoom; if (!R?.open) return false; if (R.__keep) return true; R.__keep = 1;
      const o = R.open;
      R.open = function (...a) {
        const r = o.apply(this, a);
        const dlg = document.getElementById("myroom"), room = dlg?.querySelector(".room");
        if (room && !dlg.querySelector("#keepsakes")) { const b = box(); const row = dlg.querySelector(":scope > .row"); row ? row.before(b) : dlg.append(b); }
        return r;
      };
      return true;
    };
    let t2 = 0; const iv = setInterval(() => { if (wrapRoom() || ++t2 > 40) clearInterval(iv); }, 250);
    K.on("roomVisit", e => {
      const id = e?.id; if (!id || S.seen[id]) return;
      const x = list().find(k => k.from === id); if (!x) return;
      S.seen[id] = 1; save();
      const it = K.bag?.ITEMS?.[x.item], name = it ? L(it.n[0], it.n[1]) : "";
      setTimeout(() => K.toast?.(`${emo(id)} ${nm(id)}: ` + L(`"어, 이거 내가 준 ${jo(name, "이잖아", "잖아")}. 아직 갖고 있었구나."`, `"Hey, that's the ${name.toLowerCase().replace(/^(a|an|the) /, "")} I gave you. You still have it."`), true), 600);
      K.bonds?.add?.(id, 2, "keepsake");
      K.emit("keepsakeSeen", { id, item: x.item });
    });
    K.keepsakes = { KEEP, list, add, who, get state() { return S; } };
  });
})();
