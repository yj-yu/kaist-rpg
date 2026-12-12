/* campus-townfolk2.js: 🏘️ 동네 이웃 2막, 캠퍼스 친구 소개하기(content/townfolk2.json).
   부탁을 해결하고 마음이 ❤️4 이상인 이웃은 속 이야기를 하며 캠퍼스의 특수 인물 한 명을 만나고 싶어 한다.
   캠퍼스에서 그 사람에게 말을 걸면(specialTalk) 같이 가겠다고 하고, 다시 이웃을 찾아가면 두 사람이 만나는 장면.
   보상: XP 150, 그 인물과 우정 +15(K.bonds), 이웃 마음 가득. 이벤트 townfolkIntro {id, who}.
   저장 localStorage "kaist.townfolk2.v1" {st:{id: 1 부탁받음 | 2 함께 가기로 | 3 소개 끝}}
   API KRPG.townfolk2 = {offer(id), talk(id), list(), state}  끄기 ?townfolk2=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]townfolk2=0/.test(location.search)) return;
  const L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.townfolk2.v1";
  let S = { st: {} };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };

  K.onBuilt(() => {
    let A = [];
    // 자료는 시내에 처음 나가거나 진행 중인 소개가 있을 때 받는다
    let job = null;
    const load = () => job ||= fetch("content/townfolk2.json").then(r => r.json()).then(d => { A = d.acts || []; K.refreshGoals?.(); return A; }).catch(e => { job = null; console.warn("townfolk2", e); });
    if (Object.keys(S.st).length) load();
    let acc = 0;
    K.onFrame(() => { if (job) return; const now = performance.now(); if (now - acc < 2000) return; acc = now; if (K.daejeon?.active?.size) load(); });
    const act = id => A.find(a => a.id === id);
    const TF = () => K.townfolk;
    const folk = id => (TF()?.list?.() || []).find(f => f.id === id);
    const fname = id => { const f = folk(id); return f ? L(f.name, f.en) : id; };
    const sname = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
    const placeName = id => { const p = (K.transit?.places?.() || []).find(p => p.id === id); return p ? L(p.label, p.en) : K.transit?.nameOf?.(id) || id; };
    // 2막을 열 수 있는 이웃: 부탁 해결, 마음 4 이상
    const ready = id => { const t = TF()?.state; return !!t && t.st?.[id] === 3 && (t.heart?.[id] || 0) >= 4 && !S.st[id] && !!act(id); };
    const pending = id => S.st[id] === 2;

    let dlg = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const css = document.createElement("style");
    css.textContent = "#townfolk2{width:min(460px,94vw);border:0;border-radius:16px;padding:16px;background:#fbf6ec;color:#3b2f1e}#townfolk2 h3{margin:0 0 8px}" +
      "#townfolk2 .say{background:#f1e3c6;border-radius:10px;padding:10px 12px;margin:6px 0;line-height:1.5}#townfolk2 .sub{font-size:13px;color:#7a6a50;margin:6px 0}" +
      "#townfolk2 button{font:inherit;color:#3b2f1e!important;padding:6px 12px;border-radius:9px;border:1px solid #c9b48c;background:#fff;cursor:pointer;margin-top:6px}";
    document.head.append(css);
    function show(title, parts) {
      if (!dlg) { dlg = el("dialog"); dlg.id = "townfolk2"; document.body.append(dlg); }
      dlg.textContent = ""; dlg.append(el("h3", null, title), ...parts);
      const c = el("button", null, L("닫기", "Close")); c.onclick = () => dlg.close(); dlg.append(c);
      if (!dlg.open) dlg.showModal(); K.player?.clearInput?.();
    }
    function offer(id) {
      if (!ready(id)) return false;
      const a = act(id), f = folk(id);
      S.st[id] = 1; save();
      const met = K.specials?.info?.(a.want)?.met;
      show(`${f?.emoji || "🏘️"} ${fname(id)}`, [el("div", "say", P(a.story)),
        el("div", "sub", met ? L(`캠퍼스에서 ${sname(a.want)}에게 말을 걸어 봐요.`, `Talk to ${sname(a.want)} on campus.`) : L(`캠퍼스에서 ${jo(sname(a.want), "을", "를")} 찾아 말을 걸어 봐요(⭐ 인물 도감에 힌트).`, `Find '${sname(a.want)}' on campus and talk to them (hint in the ⭐ People book).`))]);
      K.refreshGoals?.(); return true;
    }
    function talk(id) {
      if (!pending(id)) return false;
      const a = act(id), f = folk(id);
      S.st[id] = 3; save();
      K.rpg?.addXP?.(150, L("이웃에게 친구 소개", "Introduced a friend"));
      K.bonds?.add?.(a.want, 15, "townIntro");
      const t = TF()?.state; if (t?.heart) { t.heart[id] = 5; try { localStorage.setItem("kaist.townfolk.v1", JSON.stringify(t)); } catch (_) {} }
      show(`${f?.emoji || "🏘️"} ${fname(id)} & ${sname(a.want)}`, [el("div", "say", P(a.meet)), el("div", "sub", L(`${sname(a.want)} 우정 +15, +150 XP`, `${sname(a.want)} friendship +15, +150 XP`))]);
      K.emit("townfolkIntro", { id, who: a.want });
      K.refreshGoals?.(); return true;
    }
    // 캠퍼스: 그 사람에게 말 걸기
    K.on("specialTalk", e => {
      const who = e?.id; if (!who) return;
      for (const a of A) if (S.st[a.id] === 1 && a.want === who) {
        S.st[a.id] = 2; save();
        setTimeout(() => K.toast?.(`🏘️ ${sname(who)}: ${P(a.campus)}`, true), 600);
        K.refreshGoals?.();
      }
    });
    // 이웃 앞: 2막이 있을 때만 이 단추가 앞선다
    (K.interactors = K.interactors || []).push({
      priority: 2.1,
      prompt: () => {
        const n = TF()?.near?.(); if (!n || document.querySelector("dialog[open]")) return null;
        if (ready(n.id)) return `${n.emoji} ` + L(`E ${fname(n.id)}의 속 이야기`, `E ${n.en}'s story`);
        if (pending(n.id)) return `${n.emoji} ` + L(`E ${sname(act(n.id).want)} 소개하기`, `E Introduce ${sname(act(n.id).want)}`);
        return null;
      },
      interact: () => { const n = TF()?.near?.(); if (!n) return false; return ready(n.id) ? offer(n.id) : pending(n.id) ? talk(n.id) : false; }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      for (const a of A) {
        if (S.st[a.id] === 1) return { ic: "🏘️", color: "#c08a3e", t: L(`${fname(a.id)}에게 소개할 사람`, `Someone for ${fname(a.id)}`), m: L(`캠퍼스에서 ${sname(a.want)}에게 말 걸기`, `Talk to ${sname(a.want)} on campus`) };
        if (S.st[a.id] === 2) return { ic: "🏘️", color: "#c08a3e", t: L(`${jo(sname(a.want), "과", "와")} ${placeName(a.id)}로`, `To ${placeName(a.id)} with ${sname(a.want)}`), m: L(`🚌 ${fname(a.id)}에게 소개하기`, `🚌 Introduce them to ${fname(a.id)}`) };
      }
      return null;
    });
    K.townfolk2 = { load, offer, talk, ready, list: () => A, get state() { return S; } };
  });
})();
