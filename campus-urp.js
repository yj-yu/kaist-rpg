/* campus-urp.js: 🔬 학부연구생(URP). 연구실 세 곳 중 하나에 들어가 사수(특수 인물)와 한 학기 연구를 하고 포스터 발표로 끝낸다.
   - 인공위성연구센터(E13, 위성 관제 인턴), 풍동실험실(W10, 풍동 실험실 연구원), 기초실험연구동(N5, 졸업 예정 7년차). 그 건물 카드에서 지원.
   - 하루 한 번 '연구실 출근'(게임 120분): 그날 생긴 일에 어떻게 할지 고른다. 고른 길에 맞는 능력치 단계가 높을수록 성과가 크다.
     사수 우정 +2, 연구 성과 점수가 쌓인다. 8번 출근하면 포스터 발표(그 연구실 건물에서). 점수로 우수상, 장려상, 참가.
   - 끝나면 추천서를 받는다(기록). 다른 연구실로 다시 지원할 수 있다.
   이벤트 urpJoin {lab}, urpShift {lab, n, pts}, urpPoster {lab, award}
   API: KRPG.urp = {join(lab), shift(force), pick(i), poster(force), cur(), state, LABS}  저장 "kaist.urp.v1"  끄기 ?urp=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]urp=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.urp.v1", SHIFTS = 8;
  let S = { cur: null, done: {}, letters: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, done: o.done || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const LABS = {
    sat: { b: "E13", mentor: "satellite", ic: "🛰️", n: ["위성 관제 연구실", "Satellite Ops Lab"], topic: ["작은 위성의 신호 잡음 줄이기", "Reducing noise in small-satellite signals"] },
    wind: { b: "W10", mentor: "windtunnel", ic: "🌬️", n: ["풍동 실험실", "Wind Tunnel Lab"], topic: ["자전거 헬멧 모양과 공기 저항", "Bike helmet shapes and drag"] },
    base: { b: "N5", mentor: "grad7", ic: "🧪", n: ["기초 실험 연구실", "Fundamentals Lab"], topic: ["오래된 실험 장비로 다시 재 보기", "Re-measuring with old lab equipment"] }
  };
  // 그날 생긴 일: [상황], 고르기 [글, 능력치]
  const EVENTS = {
    sat: [
      [["신호가 3초마다 끊긴다. 사수는 위성이 지나가는 시간이라 지금밖에 기회가 없다고 한다.", "The signal drops every 3 seconds. Your mentor says this pass is the only chance today."], [[["잡음 패턴을 표로 정리한다", "Tabulate the noise pattern"], "int"], [["안테나 각도를 직접 맞추러 옥상에 뛰어간다", "Run to the roof to adjust the antenna"], "str"], [["관제실 사람들에게 같은 일 겪은 적 있는지 묻는다", "Ask the control room if anyone's seen this before"], "cha"]]],
      [["관제 화면에 위성 궤도를 그리는 프로그램이 멈췄다.", "The orbit plotting program on the control screen froze."], [[["로그를 처음부터 읽는다", "Read the logs from the top"], "int"], [["손으로 궤도를 그려 버틴다", "Sketch the orbit by hand to get by"], "art"], [["재부팅 버튼 앞에서 모두의 동의를 구한다", "Get everyone's okay before hitting reboot"], "cha"]]],
      [["랩미팅 발표 자료가 내일인데 그래프가 밋밋하다.", "Lab meeting slides are due tomorrow and the graphs look flat."], [[["축과 단위를 다시 맞춘다", "Fix the axes and units"], "int"], [["색과 배치를 손본다", "Rework colors and layout"], "art"], [["사수에게 먼저 보여 주고 의견을 듣는다", "Show your mentor first for feedback"], "cha"]]]
    ],
    wind: [
      [["풍동 속도를 올리자 헬멧 모형이 덜덜 떨린다.", "Turn up the tunnel speed and the helmet model starts shaking."], [[["고정대를 다시 조인다", "Re-tighten the mount"], "str"], [["진동 주파수를 기록해 둔다", "Record the vibration frequency"], "int"], [["연기를 피워 흐름을 사진으로 남긴다", "Use smoke and photograph the flow"], "art"]]],
      [["3D 프린터로 뽑은 모형에 실이 잔뜩 붙어 있다.", "The 3D-printed model is covered in stringy bits."], [[["사포로 한 시간 갈아 낸다", "Sand it for an hour"], "str"], [["프린터 설정을 고쳐 다시 뽑는다", "Fix the printer settings and reprint"], "int"], [["옆 연구실에 더 좋은 프린터를 빌려 달라고 한다", "Ask the next lab to borrow a better printer"], "cha"]]],
      [["측정값이 어제와 5% 다르다. 오늘은 습도가 높다.", "Today's readings differ from yesterday's by 5%. It's humid."], [[["습도 보정 식을 찾아 적용한다", "Find and apply a humidity correction"], "int"], [["같은 실험을 세 번 더 돌린다", "Run it three more times"], "str"], [["'습한 날의 헬멧'이라는 그래프 제목을 붙인다", "Title the chart 'Helmets on a humid day'"], "art"]]]
    ],
    base: [
      [["30년 된 저울의 영점이 맞지 않는다. 설명서는 손글씨다.", "A 30-year-old scale won't zero. The manual is handwritten."], [[["손글씨 설명서를 해독한다", "Decode the handwritten manual"], "int"], [["무거운 추로 여러 번 맞춰 본다", "Calibrate with heavy weights, again and again"], "str"], [["예전 졸업생에게 메일을 보낸다", "Email an alumnus who used it"], "cha"]]],
      [["실험 노트에 누군가 커피를 쏟았다. 다행히 내 노트는 아니다. 아마도.", "Someone spilled coffee on a lab notebook. Hopefully not yours."], [[["얼룩 아래 숫자를 복원한다", "Recover the numbers under the stain"], "int"], [["노트를 깨끗이 옮겨 적는다", "Copy it out neatly"], "art"], [["누가 그랬는지 묻지 않고 같이 정리한다", "Clean up together without asking who did it"], "cha"]]],
      [["사수가 졸업 논문 마감이라 연구실이 조용하다. 너무 조용하다.", "Your mentor's thesis deadline has the lab silent. Too silent."], [[["사수 대신 장비 점검을 해 둔다", "Do the equipment checks for them"], "str"], [["간식을 사 와서 책상에 슬쩍 둔다", "Leave a snack on their desk"], "cha"], [["내 실험 결과를 깔끔한 그림 한 장으로 정리해 둔다", "Sum up your results in one clean figure"], "art"]]]
    ]
  };
  const AWARDS = [["gold", 28, "🏆", ["우수 포스터상", "Best Poster"], 200], ["silver", 18, "🥈", ["장려상", "Honorable Mention"], 140], ["plain", 0, "📄", ["참가", "Participant"], 90]];
  const jong = w => { const c = (w || "").trim().slice(-1).charCodeAt(0) - 0xac00; return c >= 0 && c <= 11171 ? c % 28 : -1; };
  const iga = w => w + (jong(w) > 0 ? "이" : jong(w) === 0 ? "가" : "이(가)");
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const lv = k => K.skills?.statLv?.(k) || 0;
    const byCode = c => (K.buildings || []).find(B => B.b.d === c);
    const near = lab => { const B = byCode(LABS[lab].b), p = K.player?.pos; return !!(B && p && Math.hypot(B.c[0] - p.x, B.c[1] - p.z) < 60); };
    let dialog = null;
    const css = el("style");
    css.textContent = "#urp .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#urp .say{white-space:pre-line;background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#urp .opts{display:flex;flex-direction:column;gap:6px;margin-top:8px}#urp .opts button{text-align:left}#urp button{color:#eef2ff!important}#urp .award{font-size:42px;text-align:center;margin:6px 0}";
    document.head.append(css);
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "urp"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const h2 = t => el("h2", null, t);
    function join(lab) {
      if (S.cur || !LABS[lab]) return false;
      S.cur = { lab, n: 0, pts: 0, day: -1, ev: null }; save();
      K.specials?.state?.met && (K.specials.state.met[LABS[lab].mentor] = 1);
      K.emit("urpJoin", { lab }); K.refreshGoals?.(); return true;
    }
    function shift(force) {
      const c = S.cur; if (!c || c.n >= SHIFTS) return null;
      if (!force && (c.day === day() || !near(c.lab))) return null;
      const evs = EVENTS[c.lab], i = (day() + c.n) % evs.length;
      c.ev = i; save(); return evs[i];
    }
    function pick(i) {
      const c = S.cur; if (!c || c.ev == null) return null;
      const ev = EVENTS[c.lab][c.ev], o = ev[1][i]; if (!o) return null;
      const st = o[1], gain = 2 + Math.min(3, lv(st)); // 2~5
      c.pts += gain; c.n++; c.day = day(); c.ev = null; save();
      K.clock?.advance?.(120);
      K.bonds?.add?.(LABS[c.lab].mentor, 2, "urp"); K.skills?.gain?.(st, 5);
      K.rpg?.addXP?.(25, L("연구실 출근", "Lab shift"));
      K.emit("urpShift", { lab: c.lab, n: c.n, pts: gain }); K.refreshGoals?.();
      return { gain, st, n: c.n };
    }
    function poster(force) {
      const c = S.cur; if (!c || c.n < SHIFTS || (!force && !near(c.lab))) return null;
      const a = AWARDS.find(x => c.pts >= x[1]), lab = c.lab, m = LABS[lab].mentor;
      S.done[lab] = a[0]; S.letters++; S.cur = null; save();
      K.rpg?.addXP?.(a[4], L(`URP 포스터 ${a[3][0]}`, `URP poster: ${a[3][1]}`)); K.bonds?.add?.(m, a[0] === "gold" ? 8 : 5, "urp");
      K.emit("urpPoster", { lab, award: a[0] }); K.refreshGoals?.();
      return { lab, award: a, pts: c.pts };
    }
    const STAT = { int: ["🧠", "지력", "Intellect"], str: ["💪", "체력", "Stamina"], cha: ["💬", "매력", "Charm"], art: ["🎨", "감성", "Sensibility"] };
    function open(lab) {
      const c = S.cur;
      if (!c) {
        if (!LABS[lab]) lab = Object.keys(LABS)[0];
        const Lb = LABS[lab], m = Lb.mentor, parts = [h2(`🔬 ${Lb.ic} ${P(Lb.n)}`)];
        parts.push(el("div", "say", `${emo(m)} ${nm(m)}: ` + L(`"학부연구생 해 볼래? 주제는 '${Lb.topic[0]}'. 하루 한 번 출근해서 ${SHIFTS}번 채우면 포스터 발표야."`, `"Want to be an undergrad researcher? The topic is '${Lb.topic[1]}'. Come in once a day; after ${SHIFTS} shifts you present a poster."`)));
        if (S.done[lab]) parts.push(el("p", "sub", L("이 연구실에선 이미 발표까지 마쳤어요. 다시 해도 돼요.", "You've already presented here. You can do it again.")));
        const r = el("div", "row"), b = btn(L("지원하기", "Apply"), () => { join(lab); open(lab); }); b.id = "urp-join"; r.append(b); parts.push(r);
        return frame(parts);
      }
      const Lb = LABS[c.lab], m = Lb.mentor, parts = [h2(`🔬 ${Lb.ic} ${P(Lb.n)}`), el("p", "sub", L(`${P(Lb.topic)}. 출근 ${c.n}/${SHIFTS}, 성과 ${c.pts}`, `${P(Lb.topic)}. Shifts ${c.n}/${SHIFTS}, results ${c.pts}`))];
      if (c.lab !== lab) { parts.push(el("p", null, L(`지금은 ${P(Lb.n)} 소속이에요. 거기서 출근해요.`, `You're with the ${P(Lb.n)} now. Clock in there.`))); return frame(parts); }
      if (c.n >= SHIFTS) {
        const r = el("div", "row"), b = btn(L("포스터 발표하기", "Present the poster"), () => { const res = poster(); if (!res) return; frame([h2(L("🔬 포스터 발표", "🔬 Poster session")), el("div", "award", res.award[2]), el("p", null, L(`${res.award[3][0]}! 성과 ${res.pts}점. ${iga(nm(m))} 써 준 추천서를 받았다.`, `${res.award[3][1]}! ${res.pts} points. You got a recommendation letter from ${nm(m)}.`)), el("div", "say", `${emo(m)} ${nm(m)}: ` + L(`"고생했어. 다음에 대학원 오면 내 옆자리 비워 둘게. 농담 반."`, `"Good work. If you ever come to grad school, I'll save you the desk next to mine. Half joking."`))]); });
        b.id = "urp-poster"; r.append(b); parts.push(r); return frame(parts);
      }
      if (c.day === day()) { parts.push(el("p", null, L("오늘 출근은 끝났어요. 내일 또 와요.", "Done for today. Come back tomorrow."))); return frame(parts); }
      const ev = shift(); if (!ev) { parts.push(el("p", null, L("연구실 건물 가까이에서 출근할 수 있어요.", "Clock in near the lab building."))); return frame(parts); }
      parts.push(el("div", "say", `${emo(m)} ` + P(ev[0])));
      const box = el("div", "opts");
      ev[1].forEach((o, i) => { const s = STAT[o[1]], b = btn(`${s[0]} ${P(o[0])}`, () => { const r = pick(i); if (!r) return; const s2 = STAT[r.st]; frame([h2(L("🔬 오늘의 연구", "🔬 Today's research")), el("p", null, L(`${s2[0]} ${s2[1]} 덕분에 성과 +${r.gain}. 출근 ${r.n}/${SHIFTS}.`, `${s2[0]} ${s2[2]} earned +${r.gain} results. Shift ${r.n}/${SHIFTS}.`)), el("p", "sub", r.n >= SHIFTS ? L("다 채웠다! 포스터 발표만 남았다.", "All shifts done! Only the poster session is left.") : L("게임 시간 2시간이 흘렀다.", "Two game hours pass."))]); }); b.dataset.opt = i; box.append(b); });
      parts.push(box); frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      const lab = Object.keys(LABS).find(k => LABS[k].b === B?.b?.d); if (!lab) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#urp-card")?.remove();
      const c = S.cur, box = el("div", "fact"); box.id = "urp-card";
      const t = !c ? L("🔬 학부연구생 지원", "🔬 Apply as undergrad researcher") : c.lab !== lab ? null : c.n >= SHIFTS ? L("🔬 포스터 발표", "🔬 Poster session") : L(`🔬 연구실 출근 (${c.n}/${SHIFTS})`, `🔬 Lab shift (${c.n}/${SHIFTS})`);
      if (!t) return;
      const b = btn(t, () => { K.closeCard?.(); open(lab); }); b.id = "urp-open"; box.append(b); row.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null; const Lb = LABS[c.lab], B = byCode(Lb.b);
      if (c.n < SHIFTS && c.day === day()) return null;
      return { ic: "🔬", color: "#7fb3d5", t: c.n >= SHIFTS ? L(`URP 포스터 발표: ${P(Lb.n)}`, `URP poster: ${P(Lb.n)}`) : L(`URP 출근 ${c.n}/${SHIFTS}: ${P(Lb.n)}`, `URP shift ${c.n}/${SHIFTS}: ${P(Lb.n)}`), m: L("오늘 출근하기", "Clock in today"), ...(B ? { x: B.c[0], z: B.c[1], place: L(B.b.n, B.b.en || B.b.n) } : {}) };
    });
    K.urp = { join, shift, pick, poster, open, cur: () => S.cur, get state() { return S; }, LABS };
  });
})();
