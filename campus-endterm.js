/* campus-endterm.js: 🎓 학기 결산과 종강 파티. 학기(게임 28일)가 넘어가면 지난 학기 성적표와 종강 파티가 열린다.
   - 성적표: 그 학기 중간, 기말 학점(campus-exams.js), 학기 도장판 단계, 이 학기에 가장 친해진 세 사람, 다 읽은 책, 팀 프로젝트, URP 출근.
   - 종강 파티: 가장 친해진 세 사람이 한마디씩 하고 둘 다(셋 다) 우정 +3, XP 100. 알림과 목표판 줄로만 알리고 창을 저절로 띄우지 않는다.
   이벤트 endTerm {sem, friends}
   API: KRPG.endTerm = {open(sem), roll(force), cur(), state}  저장 "kaist.endterm.v1" {cur:{sem,bond,books,team,urp}, past:[], unread}  끄기 ?endterm=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]endterm=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.endterm.v1";
  const semNo = () => Math.floor((K.clock?.day ?? Math.floor(Date.now() / 864e5)) / 28);
  const blank = sem => ({ sem, bond: {}, books: 0, team: null, urp: 0, rides: 0 });
  let S = { cur: null, past: [], unread: null, seen: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, past: o.past || [] }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
  const PARTY = [
    ["\"이번 학기 진짜 길었다. 너 없었으면 더 길었을 거야.\"", "\"This semester was long. It'd have been longer without you.\""],
    ["\"방학 때 뭐 해? 나 심심하면 연락할게.\"", "\"What are you doing over break? I'll text you when I'm bored.\""],
    ["\"다음 학기엔 진짜 미리 공부하자. 이 말 이번이 몇 번째지?\"", "\"Next semester let's really study early. How many times have we said that?\""],
    ["\"건배! 학점은 묻지 않기로 해.\"", "\"Cheers! No asking about grades.\""],
    ["\"우리 처음 만났을 때 기억나? 그때 너 길 잃었었잖아.\"", "\"Remember when we first met? You were lost.\""]
  ];

  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    function roll(force) {
      const s = semNo();
      if (!S.cur) { S.cur = blank(s); save(); return null; }
      if (!force && S.cur.sem === s) return null;
      const done = S.cur; S.past.unshift(done); S.past.length = Math.min(S.past.length, 6);
      S.cur = blank(s); S.unread = done.sem; save();
      K.toast?.("🎓 " + L("종강! 지난 학기 성적표와 종강 파티가 기다려요. 목표판에서 열어요.", "Semester's over! Your report card and end-of-term party await. Open from the goals panel."), true);
      K.refreshGoals?.(); return done;
    }
    const C = () => { roll(); return S.cur; };
    K.on("bondPts", e => { if (e?.id && e.n > 0) { const c = C(); c.bond[e.id] = (c.bond[e.id] || 0) + e.n; save(); } });
    K.on("bookRead", () => { C().books++; save(); });
    K.on("teamProject", e => { C().team = e?.grade || null; save(); });
    K.on("urpShift", () => { C().urp++; save(); });
    K.on("busRide", () => { C().rides++; save(); });
    let acc = 0; K.onFrame?.(dt => { acc += dt || 0; if (acc < 7) return; acc = 0; if (!document.querySelector("dialog[open]")) roll(); });

    let dialog = null;
    const css = el("style");
    css.textContent = "#endterm .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#endterm table{width:100%;border-collapse:collapse;margin:8px 0;font-size:14px}#endterm td{padding:6px 8px;border-bottom:1px solid #2b3a55}#endterm td:last-child{text-align:right;font-weight:700;color:#f2cc8f}#endterm .say{white-space:pre-line;background:#2b2440;border:1px solid #b388eb;border-radius:12px;padding:10px 12px;margin:8px 0;line-height:1.6}#endterm button{color:#eef2ff!important}";
    document.head.append(css);
    function open(sem, party) {
      const r = sem == null ? S.past[0] : S.past.find(p => p.sem === sem); if (!r) return null;
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "endterm"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const parts = [el("h2", null, L(`🎓 ${r.sem + 1}학기 성적표`, `🎓 Term ${r.sem + 1} report card`))];
      const tb = el("table"), row = (a, b) => { const tr = el("tr"); tr.append(el("td", null, a), el("td", null, b)); tb.append(tr); };
      const gs = (K.exams?.state?.grades || []).filter(g => g.sem === r.sem);
      const gk = k => gs.find(g => g.kind === k)?.g || "-";
      row(L("📄 중간고사", "📄 Midterm"), gk("mid")); row(L("📜 기말고사", "📜 Final"), gk("final"));
      if (r.team) row(L("👥 팀 프로젝트", "👥 Team project"), r.team);
      if (r.books) row(L("📚 다 읽은 책", "📚 Books finished"), String(r.books));
      if (r.urp) row(L("🔬 연구실 출근", "🔬 Lab shifts"), String(r.urp));
      if (r.rides) row(L("🚌 대중교통", "🚌 Rides"), String(r.rides));
      { const ks = (K.keepsakes?.list?.() || []).filter(x => Math.floor(x.day / 28) === r.sem); if (ks.length) row(L("📦 추억 상자에 넣은 물건", "📦 Keepsakes added"), ks.map(x => K.bag?.ITEMS?.[x.item]?.ic || "🎁").join(" ")); }
      parts.push(tb);
      const top = Object.entries(r.bond).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
      if (top.length) parts.push(el("p", null, L(`이번 학기 가장 가까워진 사람: ${top.map(id => emo(id) + " " + nm(id)).join(", ")}`, `Closest this term: ${top.map(id => emo(id) + " " + nm(id)).join(", ")}`)));
      const fresh = party && S.seen !== r.sem;
      if (top.length && (fresh || r.partied)) {
        parts.push(el("h3", null, L("🎉 종강 파티", "🎉 End-of-term party")));
        const say = el("div", "say"); say.dataset.party = "1";
        say.textContent = top.map((id, i) => `${emo(id)} ${nm(id)}: ` + L(PARTY[(r.sem + i * 2) % PARTY.length][0], PARTY[(r.sem + i * 2) % PARTY.length][1])).join("\n");
        parts.push(say);
      }
      if (fresh) {
        S.seen = r.sem; r.partied = true; if (S.unread === r.sem) S.unread = null; save();
        for (const id of top) K.bonds?.add?.(id, 3, "endterm");
        K.rpg?.addXP?.(100, L("종강", "End of term"));
        K.emit("endTerm", { sem: r.sem, friends: top });
        parts.push(el("p", "sub", L(`XP +100${top.length ? `, 우정 +3씩` : ""}`, `+100 XP${top.length ? ", +3 friendship each" : ""}`)));
        K.refreshGoals?.();
      }
      const rr = el("div", "row"); rr.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(rr);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
      return r;
    }
    (K.goalHooks = K.goalHooks || []).push(() => S.unread != null ? { ic: "🎓", color: "#f2cc8f", t: L("종강 파티와 성적표", "End-of-term party"), m: L("눌러서 열기, XP +100", "Tap to open, +100 XP"), go: () => open(S.unread, true) } : null);
    roll();
    K.endTerm = { open, roll, cur: () => S.cur, get state() { return S; } };
  });
})();
