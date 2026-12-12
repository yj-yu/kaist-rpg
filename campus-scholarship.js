/* campus-scholarship.js: 🏅 성적 장학금. 기말고사를 보면 그 학기 중간, 기말 학점 평균으로 장학금이 나온다.
   - 평균 4.15 이상(A+ 둘, 또는 A+와 A) 전액 장학 50,000원, 3.5 이상 30,000원, 3.0 이상 15,000원(게임 값, 지갑).
   - 학과 사무실(지어낸 조교님) 문자 알림과 목표판 줄, 학기마다 한 번. 받은 학기 기록.
   - 함께 공부한 친구(스터디 모임 마지막 멤버)에게 한턱내기: 5,000원 쓰고 우정 +3(한 번).
   이벤트 scholarship {sem, amt, avg}, scholarTreat {id}
   API: KRPG.scholarship = {open(), check(sem), treat(), state}  저장 "kaist.scholarship.v1"  끄기 ?scholarship=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]scholarship=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.scholarship.v1", PT = { "A+": 4.3, A: 4, B: 3, C: 2, D: 1, F: 0 };
  const TIERS = [[4.15, 50000, ["전액 장학", "Full scholarship"]], [3.5, 30000, ["우수 장학", "Merit scholarship"]], [3.0, 15000, ["격려 장학", "Encouragement award"]]];
  let S = { got: {}, total: 0, last: null, unread: false };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    function check(sem) {
      if (sem == null || S.got[sem] != null) return null;
      const g = (K.exams?.state?.grades || []).filter(x => x.sem === sem && x.kind !== "mock");
      const mid = g.find(x => x.kind === "mid"), fin = g.find(x => x.kind === "final");
      if (!fin) return null;
      const avg = Math.round(((mid ? PT[mid.g] : PT[fin.g]) + PT[fin.g]) / 2 * 100) / 100;
      const t = TIERS.find(x => avg >= x[0]);
      S.got[sem] = t ? t[1] : 0;
      if (!t) { save(); return { amt: 0, avg }; }
      const mate = (K.studyGroup?.state?.last?.ids || [])[0] || null;
      S.total += t[1]; S.last = { sem, amt: t[1], avg, name: t[2], mate, treated: false }; S.unread = true; save();
      K.wallet?.earn?.(t[1], L(t[2][0], t[2][1]));
      K.rpg?.addXP?.(50, L("장학금", "Scholarship"));
      K.toast?.("🏅 " + L(`학과 사무실: ${t[2][0]} 대상이에요! ${t[1].toLocaleString()}원이 들어왔어요(평균 ${avg}).`, `Department office: you've earned the ${t[2][1]}! ₩${t[1].toLocaleString()} deposited (avg ${avg}).`), true);
      K.emit("scholarship", { sem, amt: t[1], avg });
      return { amt: t[1], avg };
    }
    function treat() {
      const l = S.last; if (!l || l.treated || !l.mate) return false;
      if (!K.wallet?.spend?.(5000, L("장학금 한턱", "Scholarship treat"))) return false;
      l.treated = true; save(); K.bonds?.add?.(l.mate, 3, "scholarTreat"); K.emit("scholarTreat", { id: l.mate }); return true;
    }
    let dialog = null;
    function open() {
      S.unread = false; save();
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "scholarship"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const l = S.last, parts = [el("h2", null, L("🏅 장학금", "🏅 Scholarships"))];
      parts.push(el("p", null, L(`지금까지 받은 장학금 ${S.total.toLocaleString()}원`, `Total received: ₩${S.total.toLocaleString()}`)));
      if (l) {
        parts.push(el("p", null, L(`${l.sem + 1}학기 ${l.name[0]}: 평균 ${l.avg}, ${l.amt.toLocaleString()}원`, `Term ${l.sem + 1} ${l.name[1]}: avg ${l.avg}, ₩${l.amt.toLocaleString()}`)));
        parts.push(el("p", null, L('조교님: "다음 학기에도 이 정도만 해요. 서류는 제가 다 했어요."', 'TA: "Keep this up next term. I handled the paperwork."')));
        if (l.mate && !l.treated) { const r = el("div", "row"), b = btn(L(`${emo(l.mate)} ${nm(l.mate)}에게 한턱내기 (5,000원)`, `Treat ${nm(l.mate)} (₩5,000)`), () => { if (treat()) { K.toast?.(`${emo(l.mate)} ` + L(`${nm(l.mate)}: "장학생이 쏘는 밥은 더 맛있다!" 우정 +3`, `${nm(l.mate)}: "Food tastes better when a scholar's paying!" +3 friendship`), true); open(); } }); b.id = "sch-treat"; b.style.color = "#eef2ff"; r.append(b); parts.push(r); }
        else if (l.treated) parts.push(el("p", null, L(`${nm(l.mate)}에게 한턱냈어요.`, `You treated ${nm(l.mate)}.`)));
      } else parts.push(el("p", null, L("기말고사를 보면 중간, 기말 평균으로 장학금이 나와요. 3.0 이상부터.", "After finals, your midterm and final average decides the award. 3.0 and up.")));
      const r = el("div", "row"), c = btn(L("닫기", "Close"), () => dialog.close()); c.style.color = "#eef2ff"; r.append(c); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.on("exam", e => { if (e?.kind !== "final") return; const g = K.exams?.state?.grades || [], last = g[g.length - 1]; if (last) setTimeout(() => check(last.sem), 1200); });
    (K.goalHooks = K.goalHooks || []).push(() => S.unread || (S.last && S.last.mate && !S.last.treated) ? { ic: "🏅", color: "#d4a017", t: L("장학금", "Scholarship"), m: S.unread ? L("학과 사무실 문자가 왔어요", "Message from the department office") : L("같이 공부한 친구에게 한턱내기", "Treat your study buddy"), go: () => open() } : null);
    K.scholarship = { open, check, treat, get state() { return S; } };
  });
})();
