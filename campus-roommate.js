/* campus-roommate.js: 🛏️ 룸메이트 서하(지어낸 인물, content/roommate.json).
   - 기숙사에서 잠들면(campus-life.js "sleep") 하루 한 번 밤 장면: 서하가 말을 걸고 답 셋 중 하나. 신뢰 +3/+2/+1/0.
   - 신뢰가 12, 25, 45, 70, 100에 닿으면 밤 장면 대신 서하 이야기 한 장(다섯 장). 장마다 부탁(사진 공모전, 강의, 알바, 둔산행 버스)을
     하면 다음 장으로, 신뢰 +8과 XP 60. 마지막 장은 XP 200.
   - 휴대폰(I) 🛏️ 룸메 앱: 신뢰, 지금 부탁, 지난 이야기. 목표판에 부탁 줄.
   저장 localStorage "kaist.roommate.v1" {trust, ch, task, night, last, log:[]}
   이벤트 roommateNight {w}, roommateChapter {ch}  API KRPG.roommate = {night(), choose(j), open(), state}  끄기 ?roommate=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]roommate=0/.test(location.search)) return;
  const L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.roommate.v1";
  let S = { trust: 0, ch: 0, task: null, night: -1, last: -1, log: [] };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };

  K.onBuilt(() => {
    let D = null;
    const load = () => D ? Promise.resolve(D) : fetch("content/roommate.json").then(r => r.json()).then(d => (D = d));
    const day = () => K.clock?.day ?? 0;
    const name = () => D ? P(D.name) : L("서하", "Seoha");
    let scene = null, dlg = null;

    async function night() {
      await load();
      if (S.night === day()) return null;
      S.night = day(); save();
      const a = D.arc[S.ch];
      if (a && S.task == null && S.trust >= a.trust) {
        scene = { arc: S.ch };
        if (!a.task) finishArc(S.ch); else { S.task = S.ch; save(); }
      } else {
        let i = Math.floor(Math.random() * D.nights.length); if (i === S.last) i = (i + 1) % D.nights.length;
        S.last = i; save(); scene = { i };
      }
      render(); K.refreshGoals?.(); return scene;
    }
    function choose(j) {
      if (!scene || scene.i == null || scene.r != null) return null;
      const re = D.nights[scene.i].re[j]; if (!re) return null;
      scene.r = j; S.trust += re[2]; save();
      K.emit("roommateNight", { w: re[2] });
      render(); return re[3];
    }
    function finishArc(i) {
      const a = D.arc[i]; S.log.push(i); S.ch = i + 1; S.task = null; save();
      if (!a.task) { K.rpg?.addXP?.(200, L("룸메이트 이야기", "Roommate story")); K.toast?.("🛏️ " + L(`${name()}의 이야기를 끝까지 함께했어요.`, `You saw ${name()}'s story through.`), true); }
      K.emit("roommateChapter", { ch: i + 1 });
    }
    // 부탁 진행
    for (const ev of ["photoContest", "lecture", "gig", "busRide"]) K.on(ev, e => {
      if (!D || S.task == null) return; const a = D.arc[S.task]; if (!a || a.task !== ev) return;
      if (a.to && e?.to !== a.to) return;
      const i = S.task; S.trust += 8;
      K.rpg?.addXP?.(60, L("룸메이트 부탁", "Roommate favor"));
      finishArc(i);
      K.toast?.(`🛏️ ${name()}: ${P(a.done)}`, true);
      K.refreshGoals?.();
    });

    // 창
    const css = document.createElement("style");
    css.textContent = "#roommate{width:min(440px,94vw);max-height:86vh;overflow:auto;border:0;border-radius:16px;padding:16px;background:linear-gradient(180deg,#1f2440,#2c3358);color:#eef}" +
      "#roommate h3{margin:0 0 8px}#roommate .say{background:#ffffff1a;border-radius:12px;padding:10px 12px;margin:8px 0;line-height:1.5}" +
      "#roommate button{display:block;width:100%;text-align:left;font:inherit;color:#1d2330!important;background:#f3f1ff;border:0;border-radius:10px;padding:8px 10px;margin:5px 0;cursor:pointer}" +
      "#roommate .s{font-size:13px;opacity:.8}#roommate .bar{height:8px;border-radius:4px;background:#ffffff26;overflow:hidden;margin:4px 0 10px}#roommate .bar i{display:block;height:100%;background:#ffb86b}";
    document.head.append(css);
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    function shell(title) {
      if (!dlg) { dlg = el("dialog"); dlg.id = "roommate"; document.body.append(dlg); }
      dlg.textContent = ""; dlg.append(el("h3", null, title));
      const next = D?.arc?.[S.ch]?.trust || 100, b = el("div", "bar"), i = el("i"); i.style.width = Math.min(100, S.trust / next * 100) + "%"; b.append(i);
      dlg.append(el("div", "s", L(`신뢰 ${S.trust}` + (D?.arc?.[S.ch] ? `, 다음 이야기 ${next}` : ""), `Trust ${S.trust}` + (D?.arc?.[S.ch] ? `, next story at ${next}` : ""))), b);
    }
    function close() { const c = el("button", null, L("닫기", "Close")); c.onclick = () => dlg.close(); dlg.append(c); }
    function render() {
      if (!scene || !D) return;
      shell(`🌙 ${name()}`);
      if (scene.arc != null) {
        const a = D.arc[scene.arc];
        dlg.append(el("div", "s", L(`이야기 ${scene.arc + 1}장`, `Story, part ${scene.arc + 1}`)), el("div", "say", P(a.say)));
        if (a.tt) dlg.append(el("div", "s", L("부탁: ", "Favor: ") + P(a.tt)));
        close();
      } else {
        const n = D.nights[scene.i];
        dlg.append(el("div", "say", P(n.say)));
        if (scene.r == null) n.re.forEach((re, j) => { const b = el("button", null, L(re[0], re[1])); b.onclick = () => choose(j); dlg.append(b); });
        else { dlg.append(el("div", "s", L("나: ", "Me: ") + L(n.re[scene.r][0], n.re[scene.r][1])), el("div", "say", P(n.re[scene.r][3]))); close(); }
      }
      if (!dlg.open) dlg.showModal();
    }
    async function open() {
      await load();
      shell(`🛏️ ${L("룸메이트", "Roommate")} ${name()}`);
      dlg.append(el("div", "say", P(D.about)));
      const a = S.task != null ? D.arc[S.task] : null;
      if (a) dlg.append(el("div", "s", L("지금 부탁: ", "Current favor: ") + P(a.tt)));
      for (const i of S.log) dlg.append(el("div", "s", `${i + 1}. ` + P(D.arc[i].done || D.arc[i].say).slice(0, 80)));
      if (!S.log.length) dlg.append(el("div", "s", L("기숙사에서 자면 밤마다 서하와 이야기해요.", "Sleep at the dorm to chat with Seoha at night.")));
      close(); if (!dlg.open) dlg.showModal();
    }
    K.on("sleep", () => setTimeout(() => { if (!document.querySelector("dialog[open]")) night(); else { const t = setInterval(() => { if (!document.querySelector("dialog[open]")) { clearInterval(t); night(); } }, 800); setTimeout(() => clearInterval(t), 20000); } }, 900));
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!D || S.task == null) return null; const a = D.arc[S.task]; if (!a?.tt) return null;
      return { ic: "🛏️", color: "#ffb86b", t: L(`${name()}의 부탁`, `${name()}'s favor`), m: P(a.tt) };
    });
    K.roommate = { night, choose, open, get state() { return S; } };
  });
})();
