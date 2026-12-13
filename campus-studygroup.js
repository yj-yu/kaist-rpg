/* campus-studygroup.js: 📖 스터디 모임. 도서관 건물 카드에서 친한 사람(우정 1단계 이상) 한두 명과 시험공부를 한다.
   - 하루 한 번, 게임 시간 90분. 같이 한 사람마다 우정 +2, 지력이 자란다.
   - 모임마다 다음 중간고사나 기말고사(campus-exams.js)의 시작 집중력이 +10(두 명이면 +15), 최대 +30까지 쌓인다. 시험을 보면 쓰인다.
   - 시험 기간 사흘 전부터는 다들 절박해서 대사가 바뀐다.
   이벤트 studyGroup {ids, bonus}
   API: KRPG.studyGroup = {open(), study(ids), bonus(), take(kind), state}  저장 "kaist.studygroup.v1"  끄기 ?studygroup=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]studygroup=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.studygroup.v1", CAP = 30;
  let S = { day: -1, buf: 0, total: 0, used: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const CALM = [
    ["{n}: \"이 부분 시험에 나온다에 내 학식 건다.\"", "{n}: \"I'd bet my lunch this part is on the exam.\""],
    ["{n}: \"잠깐, 이 공식 왜 이렇게 되는지 설명해 줄 수 있어?\"", "{n}: \"Wait, can you explain why this formula works?\""],
    ["{n}: \"10분만 쉬자. 진짜 10분.\" (25분 뒤에 돌아왔다)", "{n}: \"Ten-minute break. Really ten.\" (came back after 25)"],
    ["{n}: \"내가 정리한 노트 볼래? 글씨는 알아서 해독해.\"", "{n}: \"Want my notes? Decoding the handwriting is on you.\""],
    ["{n}: \"서로 문제 내 주기 하자. 틀리면 간식 사기.\"", "{n}: \"Let's quiz each other. Wrong answer buys snacks.\""],
    ["{n}: \"이거 작년 기출이랑 거의 똑같다. 오늘 운 좋다.\"", "{n}: \"This is almost the same as last year's exam. Lucky day.\""]
  ];
  const PANIC = [
    ["{n}: \"시험 사흘 남았어. 아직 1장이야. 괜찮아. 괜찮아.\"", "{n}: \"Three days left. Still on chapter 1. It's fine. It's fine.\""],
    ["{n}: \"오늘 밤새면 내일 살 수 있을까? 아니 그냥 같이 살자.\"", "{n}: \"If I pull an all-nighter will I survive? No, let's just survive together.\""],
    ["{n}: \"범위가 어디까지야? ...전부라고?\"", "{n}: \"What's the exam range? ...Everything?\""],
    ["{n}: \"우리 이번엔 진짜 미리 하자고 했잖아. 그게 오늘이야.\"", "{n}: \"We said we'd start early this time. Today is early.\""]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const toExam = () => { const d = day() % 28; for (let k = 0; k < 28; k++) { const x = (d + k) % 28; if (x === 12 || x === 25) return k; } return 99; };
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const bonus = () => S.buf;
    function study(ids) {
      ids = (ids || []).filter(id => friends().includes(id)).slice(0, 2);
      if (!ids.length || S.day === day()) return null;
      const add = ids.length >= 2 ? 15 : 10, panic = toExam() <= 3, pool = panic ? PANIC : CALM;
      S.day = day(); S.buf = Math.min(CAP, S.buf + add); S.total++; S.last = { ids, day: day() }; save();
      K.clock?.advance?.(90);
      for (const id of ids) K.bonds?.add?.(id, 2, "study");
      K.skills?.gain?.("int", 4 * ids.length);
      K.rpg?.addXP?.(20 + 5 * ids.length, L("스터디 모임", "Study group"));
      K.emit("studyGroup", { ids, bonus: S.buf });
      const lines = ids.map((id, i) => emo(id) + " " + P(pool[(day() + i * 2 + id.length) % pool.length]).replace("{n}", nm(id)));
      return { ids, lines, add, buf: S.buf, panic };
    }
    // 시험이 시작할 때 campus-exams.js가 부른다
    function take(kind) { if (kind === "mock" || !S.buf) return 0; const b = S.buf; S.buf = 0; S.used++; save(); return b; }

    let dialog = null;
    const css = el("style");
    css.textContent = "#studygroup .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#studygroup .say{white-space:pre-line;background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#studygroup .opts{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}#studygroup button{color:#eef2ff!important}#studygroup .pick.on{outline:2px solid #f2cc8f}";
    document.head.append(css);
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "studygroup"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const te = toExam(), parts = [el("h2", null, L("📖 스터디 모임", "📖 Study group"))];
      parts.push(el("p", "sub", L(`다음 시험까지 ${te}일. 쌓인 집중력 +${S.buf}/${CAP}`, `${te} days to the next exam. Stored focus +${S.buf}/${CAP}`)));
      if (S.day === day()) { parts.push(el("p", null, L("오늘은 이미 스터디를 했어요. 머리도 쉬어야죠.", "You already studied with friends today. Your brain needs rest too."))); return frame(parts); }
      const fs = friends();
      if (!fs.length) { parts.push(el("p", null, L("같이 공부할 만큼 친한 사람이 아직 없어요.", "No one close enough to study with yet."))); return frame(parts); }
      parts.push(el("p", null, L("같이 할 사람을 한두 명 고르세요.", "Pick one or two people to study with.")));
      const sel = [], box = el("div", "opts"), go = btn(L("공부 시작 (90분)", "Start studying (90 min)"), () => { const r = study(sel); if (r) frame([el("h2", null, L("📖 스터디 모임", "📖 Study group")), el("div", "say", r.lines.join("\n")), el("p", null, L(`다음 시험 시작 집중력 +${r.add} (쌓인 것 +${r.buf}). 우정 +2씩.`, `Next exam starts with +${r.add} focus (stored +${r.buf}). +2 friendship each.`))]); });
      go.id = "sg-go"; go.disabled = true;
      fs.sort((a, b) => (K.bonds?.score?.(b) || 0) - (K.bonds?.score?.(a) || 0));
      for (const id of fs.slice(0, 8)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { const i = sel.indexOf(id); if (i >= 0) sel.splice(i, 1); else if (sel.length < 2) sel.push(id); b.classList.toggle("on", sel.includes(id)); go.disabled = !sel.length; }); b.className = "pick"; b.dataset.mate = id; box.append(b); }
      parts.push(box); const r = el("div", "row"); r.append(go); parts.push(r); frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "library") return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#sg-card")?.remove();
      const box = el("div", "fact"); box.id = "sg-card";
      const b = btn(L(`📖 스터디 모임${S.buf ? ` (집중력 +${S.buf})` : ""}`, `📖 Study group${S.buf ? ` (focus +${S.buf})` : ""}`), () => { K.closeCard?.(); open(); }); b.id = "sg-open"; box.append(b); row.before(box);
    });
    K.studyGroup = { open, study, bonus, take, get state() { return S; } };
  });
})();
