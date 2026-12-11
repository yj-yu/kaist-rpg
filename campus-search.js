/* campus-search.js: 🔎 장소 검색 (koreaworld-rpg search를 KRPG로 다시 씀)
   / 키(또는 📱 검색 앱)로 연다. 캠퍼스 건물(번호, 이름, 영어), 가게(OSM 점), 버스 정류장, 대전 동네, 전망 명소, 만난 특수 인물을 찾는다.
   한글 초성으로도 찾는다(예: "ㅎㅅㅅㄷ" → 학생식당). 결과를 누르면 길 안내, 먼 곳은 🚕 택시 단추도 준다.
   이벤트 searchGo {kind, id}  API KRPG.search = {open(q), find(q), index()}  끄기 ?search=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]search=0/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  const cho = s => [...String(s || "")].map(c => { const k = c.charCodeAt(0) - 0xAC00; return k >= 0 && k < 11172 ? CHO[Math.floor(k / 588)] : c; }).join("");
  const norm = s => String(s || "").toLowerCase().replace(/\s+/g, "");

  K.onBuilt(() => {
    const KIND_IC = { building: "🏫", shop: "🏪", stop: "🚏", place: "🏙️", view: "🏔️", person: "⭐" };
    const SHOP_IC = { convenience: "🏪", cafe: "☕", restaurant: "🍚", fast_food: "🍔", bakery: "🥐", pharmacy: "💊", bank: "🏦", atm: "🏧", hairdresser: "💇", laundry: "🧺", post_office: "📮", copyshop: "🖨️", library: "📚", toilets: "🚻", supermarket: "🛒" };
    function index() {
      const out = [];
      for (const B of K.buildings || []) if (B.b?.n || B.b?.d) { const q = B.p?.[0] || B.c, dx = q[0] - B.c[0], dz = q[1] - B.c[1], l = Math.hypot(dx, dz) || 1; out.push({ kind: "building", id: B.b.d || B.b.n, n: (B.b.d ? B.b.d + " " : "") + (B.b.n || ""), en: (B.b.d ? B.b.d + " " : "") + (B.b.en || B.b.n || ""), x: B.c[0], z: B.c[1], tx: q[0] + dx / l * 2.5, tz: q[1] + dz / l * 2.5 }); }
      for (const p of K.D?.poi || []) if (p.n && SHOP_IC[p.t]) out.push({ kind: "shop", ic: SHOP_IC[p.t], id: p.t + p.c.join(","), n: p.n, en: p.en || p.n, x: p.c[0], z: p.c[1] });
      for (const s of K.transit?.stops?.() || []) out.push({ kind: "stop", id: "stop:" + s.n + s.x, n: s.n + " " + "정류장", en: (s.en || s.n) + " stop", x: s.x, z: s.z });
      for (const p of K.transit?.places?.() || []) out.push({ kind: "place", id: p.id, n: p.label, en: p.en, x: p.x, z: p.z, far: true });
      for (const v of K.views?.list?.() || []) { const t = K.views.top?.(v) || v; out.push({ kind: "view", id: v.id, n: v.n, en: v.en, x: t.x, z: t.z, far: v.id !== "campustop" }); }
      for (const n of K.specials?.list?.() || []) { if (!n.met) continue; const i = K.specials.info?.(n.id); if (i?.at) out.push({ kind: "person", id: n.id, n: i.name, en: i.name, x: i.at.x, z: i.at.z, ic: i.emoji }); }
      for (const o of out) { o.k = norm(o.n) + "|" + norm(o.en) + "|" + norm(cho(o.n)); }
      return out;
    }
    function find(q, idx) {
      const t = norm(q); if (!t) return [];
      const all = idx || index(), p = K.player?.pos;
      const score = o => { const i = o.k.indexOf(t); return i < 0 ? -1 : (i === 0 ? 3 : o.k.includes("|" + t) ? 2 : 1); };
      return all.map(o => ({ o, s: score(o) })).filter(r => r.s > 0).sort((a, b) => b.s - a.s || (p ? Math.hypot(a.o.x - p.x, a.o.z - p.z) - Math.hypot(b.o.x - p.x, b.o.z - p.z) : 0)).slice(0, 20).map(r => r.o);
    }
    let dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const css = document.createElement("style");
    css.textContent = "#search{width:min(460px,94vw)}#search input{width:100%;padding:9px 11px;border-radius:10px;border:1px solid #556;font-size:16px;margin:4px 0 6px}#search ul{list-style:none;padding:0;margin:0;max-height:55vh;overflow:auto}#search li{display:flex;align-items:center;gap:6px;padding:6px 4px;border-bottom:1px solid #ffffff14}#search li .go{flex:1;text-align:left;background:none;border:0;color:inherit;font:inherit;cursor:pointer;padding:4px}#search li small{opacity:.7;margin-left:4px}#search .sub{color:#9fb3c8;font-size:13px}";
    document.head.append(css);
    function go(o, taxi) {
      dialog?.close();
      K.emit("searchGo", { kind: o.kind, id: o.id });
      if (taxi && K.taxi?.ride) { K.taxi.ride({ id: o.id, name: o.n, en: o.en, x: o.tx ?? o.x, z: o.tz ?? o.z, city: !!o.far }); return; }
      K.gwanakUI?.guideToStop?.({ x: o.x, z: o.z, name: o.n, en: o.en });
      K.toast?.("🔎 " + L(`${o.n} 길 안내를 띄웠어요.`, `Guiding you to ${o.en}.`));
    }
    function open(q0) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "search"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const idx = index(), input = el("input"); input.type = "search"; input.placeholder = L("건물, 가게, 정류장, 동네 (초성도 돼요)", "Building, shop, stop, neighborhood"); input.setAttribute("aria-label", input.placeholder);
      const ul = el("ul"), p = K.player?.pos;
      const draw = () => {
        const r = find(input.value, idx);
        ul.replaceChildren(...(r.length ? r : []).map(o => {
          const li = el("li"), b = el("button", "go"); b.type = "button"; b.dataset.hit = o.id;
          const d = p ? Math.hypot(o.x - p.x, o.z - p.z) : 0;
          b.append(document.createTextNode(`${o.ic || KIND_IC[o.kind]} ${L(o.n, o.en)}`), el("small", null, d >= 1000 ? (d / 1000).toFixed(1) + "km" : Math.round(d) + "m"));
          b.onclick = () => go(o); li.append(b);
          if (d > 800 && K.taxi?.ride) { const t = el("button", null, "🚕"); t.type = "button"; t.title = L("택시로 가기", "Go by taxi"); t.onclick = () => go(o, true); li.append(t); }
          return li;
        }));
        if (input.value && !r.length) ul.append(el("li", null, L("찾는 곳이 없어요.", "Nothing found.")));
      };
      input.oninput = draw;
      input.onkeydown = e => { if (e.key === "Enter") { const r = find(input.value, idx); if (r[0]) go(r[0]); } e.stopPropagation(); };
      dialog.replaceChildren(el("h2", null, "🔎 " + L("장소 검색", "Search places")), input, ul, el("p", "sub", L("Enter는 첫 결과로 길 안내. 800m 넘는 곳은 🚕로 바로 갈 수 있어요.", "Enter guides to the first result. Places over 800 m can be reached by 🚕.")));
      if (!dialog.open) dialog.showModal(); K.player?.clearInput?.();
      input.value = q0 || ""; draw(); input.focus();
    }
    addEventListener("keydown", e => {
      const t = e.target; if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      const slash = e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey, ck = e.code === "KeyK" && (e.ctrlKey || e.metaKey);
      if (!slash && !ck) return;
      if (document.querySelector("dialog[open]") && !dialog?.open) return;
      e.preventDefault(); e.stopImmediatePropagation(); open();
    }, true);
    (K.helpLines = K.helpLines || []).push(L("🔎 / 키로 장소 검색 (초성도 돼요)", "🔎 Press / to search places"));
    K.search = { open, find, index, cho };
  });
})();
