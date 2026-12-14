/* campus-clubs.js: 🎪 동아리. 여섯 동아리(content/clubs.json, 지어낸 이름과 부원) 가운데 둘까지 들 수 있다.
   - 주간 모임: 동아리마다 정해진 요일, 시각(두 시간)에 동방 건물 30m 안에 가면 E로 참석. 주(게임 7일)마다 한 번 활동 점수 +12, XP 30.
   - 동아리 활동: 별보기, 버스킹, 연구실 놀이, 랠리, 단골 식사, 초성 퀴즈 같은 그 동아리 일을 하면 +3(하루 세 번까지).
   - 등급: 신입 0, 정회원 30, 임원 80, 회장 150. 오를 때 XP.
   - MT: 정회원부터 학기(게임 28일)에 한 번, 동아리가 정한 대전 동네로 버스(또는 지하철, 택시)를 타고 가면 MT 이야기, 활동 +20, XP 120.
   - 부원 셋은 모임 때 한마디씩 한다. 휴대폰(I)에 🎪 동아리 앱, 목표판에 다음 모임.
   저장 localStorage "kaist.clubs.v1" {in:{id:{rep, wk, rank, mt}}, act:{day, n}}
   이벤트 clubJoin {id}, clubMeet {id}, clubRank {id, rank}, clubMT {id}  API KRPG.clubs = {open(), join(id), leave(id), meet(id), list(), now(), state}  끄기 ?clubs=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]clubs=0/.test(location.search)) return;
  const L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.clubs.v1", MAX = 2;
  const RANK = [[0, ["신입", "Newbie"]], [30, ["정회원", "Member"]], [80, ["임원", "Officer"]], [150, ["회장", "President"]]];
  const WD = [["일", "Sun"], ["월", "Mon"], ["화", "Tue"], ["수", "Wed"], ["목", "Thu"], ["금", "Fri"], ["토", "Sat"]];
  let S = { in: {}, act: { day: -1, n: {} } };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };

  K.onBuilt(() => {
    let C = [];
    // 자료는 가입한 동아리가 있거나 창을 열 때 처음 받는다
    let job = null;
    const load = () => job ||= fetch("content/clubs.json").then(r => r.json()).then(d => { C = d.clubs || []; K.refreshGoals?.(); return C; }).catch(e => { job = null; console.warn("clubs", e); });
    if (Object.keys(S.in).length) load();
    const day = () => K.clock?.day ?? 0, wk = () => Math.floor(day() / 7), sem = () => Math.floor(day() / 28);
    const club = id => C.find(c => c.id === id);
    const nm = c => L(c.n, c.en);
    const bld = code => (K.buildings || []).find(B => B.b.d === code);
    const rankOf = rep => { let k = 0; RANK.forEach((r, i) => { if (rep >= r[0]) k = i; }); return k; };

    function addRep(id, n, why) {
      const m = S.in[id]; if (!m) return;
      const r0 = rankOf(m.rep); m.rep += n; const r1 = rankOf(m.rep); save();
      if (r1 > r0) {
        m.rank = r1; save(); const c = club(id);
        K.rpg?.addXP?.(40 * r1, L("동아리 등급", "Club rank"));
        K.toast?.(`${c.ic} ` + L(`${c.n} ${P(RANK[r1][1])}이 됐어요!`, `You're now ${P(RANK[r1][1])} of ${c.en}!`), true);
        K.emit("clubRank", { id, rank: r1 });
      }
      K.refreshGoals?.();
    }
    function join(id) {
      const c = club(id); if (!c || S.in[id]) return false;
      if (Object.keys(S.in).length >= MAX) { K.toast?.(L(`동아리는 ${MAX}개까지예요. 하나를 나와야 해요.`, `You can join up to ${MAX} clubs. Leave one first.`)); return false; }
      S.in[id] = { rep: 0, wk: -1, rank: 0, mt: -1 }; save();
      K.toast?.(`${c.ic} ` + L(`${c.n}에 들어갔어요. 모임은 ${WD[c.wd][0]}요일 ${c.h}시, ${c.b}`, `Joined ${c.en}. Meetings: ${WD[c.wd][1]} ${c.h}:00 at ${c.b}`), true);
      K.rpg?.addXP?.(20, L("동아리 가입", "Joined a club"));
      K.emit("clubJoin", { id }); K.refreshGoals?.(); return true;
    }
    function leave(id) { if (!S.in[id]) return false; delete S.in[id]; save(); K.refreshGoals?.(); return true; }
    // 지금 모임 중인 동아리(요일, 시각)
    function inSession(c) { const cal = K.clock?.calendar, h = K.clock?.hour; if (!cal || h == null) return false; return cal.weekday === c.wd && h >= c.h && h < c.h + 2; }
    function nearMeet() {
      const p = K.player?.pos; if (!p) return null;
      for (const id of Object.keys(S.in)) {
        const c = club(id), m = S.in[id]; if (!c || m.wk === wk() || !inSession(c)) continue;
        const B = bld(c.b); if (B && K.distToBuilding(B, p.x, p.z) < 30) return c;
      }
      return null;
    }
    function meet(id) {
      const c = club(id), m = S.in[id]; if (!c || !m || m.wk === wk()) return false;
      m.wk = wk(); save();
      const mate = c.mates[(wk() + day()) % c.mates.length], line = c.lines[wk() % c.lines.length];
      K.toast?.(`${c.ic} ${P(mate)}: ${P(line)}`, true);
      K.rpg?.addXP?.(30, L("동아리 모임", "Club meeting"));
      addRep(id, 12, "meet");
      K.emit("clubMeet", { id });
      return true;
    }
    // 동아리 활동 이벤트
    const ACTS = ["stargaze", "busk", "labGame", "rallyDone", "regularMeal", "chosung"];
    for (const ev of ACTS) K.on(ev, () => {
      if (S.act.day !== day()) S.act = { day: day(), n: {} };
      for (const id of Object.keys(S.in)) {
        const c = club(id); if (!c || c.act !== ev || (S.act.n[id] || 0) >= 3) continue;
        S.act.n[id] = (S.act.n[id] || 0) + 1; addRep(id, 3, "act");
      }
      save();
    });
    // MT: 정회원부터, 학기에 한 번, 그 동네로 이동하면
    K.on("busRide", e => {
      const to = e?.to; if (!to) return;
      for (const id of Object.keys(S.in)) {
        const c = club(id), m = S.in[id]; if (!c || c.mt !== to || m.rank < 1 || m.mt === sem()) continue;
        m.mt = sem(); save();
        setTimeout(() => {
          K.toast?.(`${c.ic} MT! ` + P(c.mtStory[0]), true);
          K.rpg?.addXP?.(120, L("동아리 MT", "Club retreat"));
          addRep(id, 20, "mt");
          K.emit("clubMT", { id });
        }, 1500);
      }
    });

    K.interactors = K.interactors || [];
    K.interactors.push({ priority: 1.2, prompt: () => { const c = nearMeet(); return c ? `${c.ic} ` + L(`E ${c.n} 모임 참석`, `E Join the ${c.en} meeting`) : null; }, interact: () => { const c = nearMeet(); return c ? meet(c.id) : false; } });

    // 창
    const css = document.createElement("style");
    css.textContent = "#clubs{width:min(480px,94vw);max-height:86vh;overflow:auto;border:0;border-radius:16px;padding:14px;background:#fdf8f0;color:#222}" +
      "#clubs h3{margin:0 0 6px}#clubs .c{background:#fff;border-radius:12px;padding:9px 11px;margin:7px 0;box-shadow:0 1px 3px #0002}" +
      "#clubs .c b{font-size:15px}#clubs .s{font-size:13px;color:#666;margin:3px 0}#clubs button{font:inherit;color:#222!important;padding:5px 10px;border-radius:9px;border:1px solid #bbb;background:#f4ead6;cursor:pointer;margin:4px 4px 0 0}" +
      "#clubs .x{float:right}";
    document.head.append(css);
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    let dlg = null;
    function render() {
      dlg.textContent = "";
      const x = el("button", "x", "✕"); x.onclick = () => dlg.close();
      dlg.append(x, el("h3", null, L("🎪 동아리", "🎪 Clubs")), el("div", "s", L(`둘까지 들 수 있어요. 지금 ${Object.keys(S.in).length}개`, `Join up to two. Currently ${Object.keys(S.in).length}`)));
      for (const c of C) {
        const m = S.in[c.id], box = el("div", "c");
        box.append(el("b", null, `${c.ic} ${nm(c)}` + (m ? L(` (${P(RANK[rankOf(m.rep)][1])}, 활동 ${m.rep})`, ` (${P(RANK[rankOf(m.rep)][1])}, ${m.rep} pts)`) : "")));
        box.append(el("div", "s", P(c.d)));
        const B = bld(c.b);
        box.append(el("div", "s", L(`모임 ${WD[c.wd][0]}요일 ${c.h}~${c.h + 2}시, ${c.b} ${B?.b?.n || ""}`, `Meets ${WD[c.wd][1]} ${c.h}:00-${c.h + 2}:00, ${c.b} ${B?.b?.en || ""}`)));
        if (m) {
          box.append(el("div", "s", L(`부원: ${c.mates.map(a => a[0]).join(", ")}`, `Members: ${c.mates.map(a => a[1]).join(", ")}`)));
          const mtOk = m.rank >= 1 && m.mt !== sem();
          box.append(el("div", "s", m.rank < 1 ? L("정회원이 되면 MT를 갈 수 있어요.", "Become a member to go on the club retreat.") : mtOk ? L(`이번 학기 MT: 🚌 ${placeName(c.mt)}에 가요`, `This term's retreat: 🚌 go to ${placeName(c.mt)}`) : L("이번 학기 MT 다녀옴", "Retreat done this term")));
          if (B && K.gwanakUI?.guideToStop) { const g = el("button", null, "📍 " + c.b); g.onclick = () => { dlg.close(); K.gwanakUI.guideToStop({ x: B.c[0], z: B.c[1], name: B.b.n || c.b, en: B.b.en || c.b }); }; box.append(g); }
          const lv = el("button", null, L("나오기", "Leave")); lv.onclick = () => { leave(c.id); render(); }; box.append(lv);
        } else {
          const j = el("button", null, L("가입하기", "Join")); j.disabled = Object.keys(S.in).length >= MAX; j.onclick = () => { join(c.id); render(); }; box.append(j);
        }
        dlg.append(box);
      }
    }
    const placeName = id => { const p = (K.transit?.places?.() || []).find(p => p.id === id); return p ? L(p.label, p.en) : K.transit?.nameOf?.(id) || id; };
    async function open() { await load(); if (!dlg) { dlg = el("dialog"); dlg.id = "clubs"; document.body.append(dlg); } render(); if (!dlg.open) dlg.showModal(); }

    (K.goalHooks = K.goalHooks || []).push(() => {
      const ids = Object.keys(S.in); if (!ids.length || !C.length) return null;
      // 지금 모임 중이면 그것, 아니면 MT 갈 수 있는 것
      for (const id of ids) {
        const c = club(id), m = S.in[id]; if (!c || m.wk === wk() || !inSession(c)) continue;
        const B = bld(c.b);
        return { ic: c.ic, color: "#d9a441", t: L(`${c.n} 모임 중!`, `${c.en} is meeting now!`), m: L(`${c.b}에서 E`, `Press E at ${c.b}`), ...(B ? { x: B.c[0], z: B.c[1], place: c.b } : {}) };
      }
      for (const id of ids) {
        const c = club(id), m = S.in[id]; if (!c || m.rank < 1 || m.mt === sem()) continue;
        return { ic: c.ic, color: "#d9a441", t: L(`${c.n} MT`, `${c.en} retreat`), m: L(`${placeName(c.mt)}에 가면 시작돼요`, `Starts when you reach ${placeName(c.mt)}`) };
      }
      return null;
    });
    K.clubs = { open, load, join, leave, meet, addRep, list: () => C, now: nearMeet, get state() { return S; } };
  });
})();
