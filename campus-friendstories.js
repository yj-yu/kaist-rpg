/* campus-friendstories.js: 💛 절친 이야기. 특수 인물과 인맥 단계가 절친(K.bonds 3단계)이 되면 그 사람이 속마음을 털어놓는 장면 하나와 기념품.
   - 자료 content/friendstories.json {stories:{id:{s:[ko,en], k:[기념품 ko,en]}}} 스물다섯 명, 처음 필요할 때 받는다.
   - 장면은 다른 창이 닫힌 뒤 뜬다. XP 150, 기념품은 📒 기록의 '절친 기념품' 줄과 이 창에서 다시 본다.
   - 이미 절친인데 이야기를 못 본 사람은 시작할 때 조용히 하나씩 보여 준다.
   저장 localStorage "kaist.friendstories.v1" {seen:{id:1}}
   이벤트 friendStory {id}  API KRPG.friendStories = {show(id), open(), seen(), state}  끄기 ?friendstories=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]friendstories=0/.test(location.search)) return;
  const L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.friendstories.v1";
  let S = { seen: {} };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };

  K.onBuilt(() => {
    let D = null, job = null;
    const load = () => job ||= fetch("content/friendstories.json").then(r => r.json()).then(d => (D = d.stories || {})).catch(e => { job = null; console.warn("friendstories", e); return {}; });
    const nm = id => K.specials?.info?.(id)?.name || id;
    const emo = id => K.specials?.info?.(id)?.emoji || "💛";
    let dlg = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const css = document.createElement("style");
    css.textContent = "#friendstory{width:min(460px,94vw);border:0;border-radius:18px;padding:18px;background:linear-gradient(170deg,#fff8e1,#ffe9b8);color:#3d2e0f}" +
      "#friendstory h3{margin:0 0 10px}#friendstory .say{background:#fffdf5;border-radius:12px;padding:12px 14px;line-height:1.6;box-shadow:0 1px 4px #0002}" +
      "#friendstory .k{margin:10px 0;font-size:14px}#friendstory .sub{font-size:13px;color:#7a6330}#friendstory li{margin:4px 0}" +
      "#friendstory button{font:inherit;color:#3d2e0f!important;padding:6px 14px;border-radius:9px;border:1px solid #d9b860;background:#fff;cursor:pointer;margin-top:10px}";
    document.head.append(css);
    function frame(parts) {
      if (!dlg) { dlg = el("dialog"); dlg.id = "friendstory"; document.body.append(dlg); }
      dlg.textContent = ""; dlg.append(...parts);
      const c = el("button", null, L("닫기", "Close")); c.onclick = () => dlg.close(); dlg.append(c);
      if (!dlg.open) dlg.showModal();
    }
    async function show(id) {
      await load(); const st = D?.[id]; if (!st || S.seen[id]) return false;
      S.seen[id] = 1; save();
      K.rpg?.addXP?.(150, L("절친 이야기", "Best friend story"));
      K.emit("friendStory", { id });
      frame([el("h3", null, `💛 ${emo(id)} ${nm(id)}`), el("div", "say", P(st.s)), el("div", "k", "🎁 " + L("기념품: ", "Keepsake: ") + P(st.k)), el("div", "sub", "+150 XP")]);
      return true;
    }
    async function open() {
      await load();
      const ids = Object.keys(S.seen);
      const ul = el("ul"); for (const id of ids) if (D?.[id]) ul.append(el("li", null, `${emo(id)} ${nm(id)}: ${P(D[id].k)}`));
      frame([el("h3", null, L("💛 절친 기념품", "💛 Best friend keepsakes")), ids.length ? ul : el("div", "sub", L("특수 인물과 절친이 되면 속 이야기와 기념품을 받아요.", "Become best friends with someone special to hear their story and get a keepsake."))]);
    }
    const queue = [];
    function pump() { if (!queue.length) return; if (document.querySelector("dialog[open]") || K.transit?.riding) return setTimeout(pump, 800); show(queue.shift()).then(() => setTimeout(pump, 1500)); }
    K.on("bondLevel", e => { if (e?.lv >= 3 && e.id && !S.seen[e.id]) { queue.push(e.id); setTimeout(pump, 1200); } });
    // 이미 절친인데 못 본 사람
    setTimeout(() => {
      const lv = K.bonds?.state?.lv || {};
      for (const id of Object.keys(lv)) if (lv[id] >= 3 && !S.seen[id]) queue.push(id);
      if (queue.length) setTimeout(pump, 5000);
    }, 4000);
    K.friendStories = { show, open, seen: () => Object.keys(S.seen), get state() { return S; } };
  });
})();
