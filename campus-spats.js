/* campus-spats.js: ⚔️ 라이벌 다툼 중재. 인맥 관계망의 라이벌 다섯 쌍(content/spats.json)이 게임 한 주에 한 번 다툰다.
   - 두 사람을 다 만난 적 있으면 9시 뒤 소식이 온다. 두 사람에게 각각 말을 걸어(specialTalk) 양쪽 이야기를 듣고 해결책을 고른다.
   - 공평한 해결: 둘 다 우정 +8. 한쪽 편: 편든 사람 +12, 다른 사람 -4. 어느 쪽이든 XP 80.
   - 일주일 안에 안 풀면 둘이 알아서 화해한다(보상 없음).
   저장 localStorage "kaist.spats.v1" {wk, cur:{i, ha, hb, day}|null, last, n, fair}
   이벤트 spatResolved {a, b, how: 0 공평 | 1 a편 | 2 b편}  API KRPG.spats = {start(i), resolve(j), cur(), state}  끄기 ?spats=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]spats=0/.test(location.search)) return;
  const L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.spats.v1";
  let S = { wk: -1, cur: null, last: -1, n: 0, fair: 0 };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };

  K.onBuilt(() => {
    let D = [];
    // 자료는 아는 인물이 둘 넘거나 진행 중인 다툼이 있을 때 처음 받는다
    let job = null;
    const load = () => job ||= fetch("content/spats.json").then(r => r.json()).then(d => { D = d.spats || []; K.refreshGoals?.(); return D; }).catch(e => { job = null; console.warn("spats", e); });
    if (S.cur) load();
    const day = () => K.clock?.day ?? 0, wk = () => Math.floor(day() / 7);
    const met = id => !!K.specials?.info?.(id)?.met;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
    const cur = () => S.cur && D[S.cur.i];

    function start(i) {
      const s = D[i]; if (!s || S.cur) return false;
      S.cur = { i, ha: 0, hb: 0, day: day() }; S.wk = wk(); S.last = i; save();
      K.toast?.("⚔️ " + L(`${jo(nm(s.a), "과", "와")} ${jo(nm(s.b), "이", "가")} 다퉜대요: ${P(s.t)}. 둘 이야기를 들어 봐요.`, `${nm(s.a)} and ${nm(s.b)} had a fight: ${P(s.t)}. Hear both sides.`), true);
      K.refreshGoals?.(); return true;
    }
    // 주마다 한 번
    let acc = 0;
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 3000) return; acc = now;
      if (!D.length) { if ((K.specials?.list?.() || []).filter(n => n.met).length >= 2) load(); return; }
      if (!K.clock) return;
      if (S.cur && day() - S.cur.day >= 7) { const s = cur(); S.cur = null; save(); if (s) K.toast?.("⚔️ " + L(`${jo(nm(s.a), "과", "와")} ${nm(s.b)}, 결국 둘이 알아서 화해했대요.`, `${nm(s.a)} and ${nm(s.b)} made up on their own.`)); K.refreshGoals?.(); }
      if (S.cur || S.wk === wk() || K.clock.hour < 9) return;
      const ok = D.map((s, i) => i).filter(i => i !== S.last && met(D[i].a) && met(D[i].b) && !K.reconcile?.done?.(D[i].a, D[i].b)); // 화해한 쌍(campus-reconcile.js)은 더 다투지 않음
      if (!ok.length) return;
      start(ok[(wk() * 7 + 3) % ok.length]);
    });
    // 양쪽 이야기 듣기
    const later = fn => { const go = () => document.querySelector("dialog[open]") ? setTimeout(go, 500) : fn(); setTimeout(go, 700); };
    K.on("specialTalk", e => {
      const s = cur(); if (!s || !e?.id) return;
      if (e.id === s.a && !S.cur.ha) { S.cur.ha = 1; save(); later(() => side(s.a, s.sa)); }
      else if (e.id === s.b && !S.cur.hb) { S.cur.hb = 1; save(); later(() => side(s.b, s.sb)); }
      K.refreshGoals?.();
    });
    function resolve(j) {
      const s = cur(); if (!s || !S.cur.ha || !S.cur.hb) return null;
      const o = s.opts[j]; if (!o) return null;
      const how = o[2];
      if (how === 0) { K.bonds?.add?.(s.a, 8, "spat"); K.bonds?.add?.(s.b, 8, "spat"); S.fair++; }
      else if (how === 1) { K.bonds?.add?.(s.a, 12, "spat"); K.bonds?.add?.(s.b, -4, "spat"); }
      else { K.bonds?.add?.(s.b, 12, "spat"); K.bonds?.add?.(s.a, -4, "spat"); }
      K.rpg?.addXP?.(80, L("다툼 중재", "Mediation"));
      S.cur = null; S.n++; save();
      K.emit("spatResolved", { a: s.a, b: s.b, how });
      K.refreshGoals?.(); return o[3];
    }

    // 창
    const css = document.createElement("style");
    css.textContent = "#spats{width:min(460px,94vw);border:0;border-radius:16px;padding:16px;background:#fff6f2;color:#3a2420}#spats h3{margin:0 0 8px}" +
      "#spats .say{background:#ffe3d8;border-radius:10px;padding:10px 12px;margin:6px 0;line-height:1.5}#spats .sub{font-size:13px;color:#8a5a50;margin:6px 0}" +
      "#spats button{display:block;width:100%;text-align:left;font:inherit;color:#3a2420!important;padding:8px 10px;border-radius:10px;border:1px solid #e3b8a8;background:#fff;cursor:pointer;margin:5px 0}";
    document.head.append(css);
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    let dlg = null;
    function show(title, parts, withClose = true) {
      if (!dlg) { dlg = el("dialog"); dlg.id = "spats"; document.body.append(dlg); }
      dlg.textContent = ""; dlg.append(el("h3", null, title), ...parts);
      if (withClose) { const c = el("button", null, L("닫기", "Close")); c.onclick = () => dlg.close(); dlg.append(c); }
      if (!dlg.open) dlg.showModal();
    }
    function side(id, text) {
      const s = cur(); if (!s) return;
      const both = S.cur.ha && S.cur.hb;
      show(`⚔️ ${P(s.t)}`, [el("div", "sub", nm(id)), el("div", "say", P(text)), el("div", "sub", both ? L("양쪽 이야기를 다 들었어요.", "You've heard both sides.") : L(`${nm(id === s.a ? s.b : s.a)}의 이야기도 들어 봐요.`, `Hear ${nm(id === s.a ? s.b : s.a)}'s side too.`))], !both);
      if (both) choose();
    }
    function choose() {
      const s = cur(); if (!s) return;
      const box = el("div");
      s.opts.forEach((o, j) => { const b = el("button", null, L(o[0], o[1])); b.dataset.spat = j; b.onclick = () => { const r = resolve(j); show(`⚔️ ${P(s.t)}`, [el("div", "say", P(r)), el("div", "sub", "+80 XP")]); }; box.append(b); });
      dlg.append(el("div", "sub", L("어떻게 풀까?", "How will you settle it?")), box);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const s = cur(); if (!s) return null;
      const left = [!S.cur.ha && s.a, !S.cur.hb && s.b].filter(Boolean);
      const at = K.specials?.info?.(left[0])?.at;
      return { ic: "⚔️", color: "#d9654a", t: L(`다툼 중재: ${P(s.t)}`, `Mediate: ${P(s.t)}`), m: left.length ? L(`${left.map(nm).join(", ")} 이야기 듣기`, `Hear ${left.map(nm).join(", ")}`) : L("해결책 고르기", "Pick a resolution"), ...(at ? { x: at.x, z: at.z, place: nm(left[0]) } : {}), ...(left.length ? {} : { go: () => { show(`⚔️ ${P(s.t)}`, [], false); choose(); } }) };
    });
    K.spats = { load, start, resolve, cur: () => S.cur, list: () => D, get state() { return S; } };
  });
})();
