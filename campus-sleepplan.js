/* campus-sleepplan.js: 🌙 연금술사의 잠 계획. '벼락치기 연금술사'(alchemist)와 친한 사이(우정 2단계)가 되고 스무날이 지나면, 연금술사가 "네가 '자고 해'라고 한 뒤로 아침 공부가 됐어. 이번 시험 주간 잠 계획 좀 짜 줘"라고 한다. 한 번만.
   - 사흘 밤, 하루 한 번(20~24시 캠퍼스) 그날 사정을 듣고 잠 계획 셋 가운데 하나를 골라 준다. 사정마다 맞는 계획이 다르다.
     (보통 날은 일찍 자고 아침 공부, 실험 결과가 새벽에 나오는 날은 늦게 자고 늦게 일어나기, 시험 전날은 일찍 자고 아침 복습)
   - 셋째 밤 다음 날 시험 결과가 온다. 맞힌 밤 수만큼 성적이 오르고, 연금술사 우정 +4(둘 이상 +1, 셋 +1 더), 가방에 '수면 비약' 병.
   이벤트 sleepPlan {step: ask|night|result, n, hits, grade}  why "sleepplan"
   API: KRPG.sleepPlan = {open(), offer(), plan(k), NIGHTS, state}  저장 "kaist.sleepplan.v1"  끄기 ?sleepplan=0, 시험 ?sleepplanany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sleepplan=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.sleepplan.v1", ANY = /[?&]sleepplanany=1\b/.test(location.search), WHO = "alchemist";
  const PLANS = [["🌅", ["11시에 자고 6시에 일어나 아침 공부", "Sleep at 11, up at 6, study in the morning"]], ["🌙", ["새벽 1시에 자고 9시에 일어나기", "Sleep at 1, up at 9"]], ["☕", ["밤새고 시험 끝나고 자기", "Pull an all-nighter, sleep after the exam"]]];
  // 밤: 사정, 맞는 계획, 맞으면, 틀리면
  const NIGHTS = [
    [["\"오늘은 별일 없어. 근데 왠지 밤새고 싶은 기분.\"", "\"Nothing special today. But I kind of feel like pulling an all-nighter.\""], 0, ["\"알았어, 알았어. 11시에 눕는다. 진짜로.\"", "\"Okay, okay. In bed by 11. For real.\""], ["\"역시 그렇지? ...아침에 머리가 하나도 안 돌아갔어.\"", "\"Right? ...My head didn't work at all the next morning.\""]],
    [["\"실험 결과가 새벽 12시 반에 나와. 그거 보고 자야 해.\"", "\"My experiment results come out at 12:30 a.m. I need to see them before bed.\""], 1, ["\"결과 보고 바로 누웠어. 9시에 일어나니까 멀쩡하더라.\"", "\"Checked the results and went straight to bed. Woke at 9, totally fine.\""], ["\"결과가 신경 쓰여서 결국 잠을 설쳤어.\"", "\"Kept thinking about the results and slept badly anyway.\""]],
    [["\"내일 아침 9시가 시험이야. 아직 마지막 장을 못 봤어.\"", "\"The exam is tomorrow at 9 a.m. I haven't looked at the last chapter yet.\""], 0, ["\"일찍 자고 아침에 마지막 장 봤어. 머리가 맑았어.\"", "\"Slept early and read the last chapter in the morning. My head was clear.\""], ["\"마지막 장은 봤는데, 시험지 글씨가 춤을 췄어.\"", "\"I read the last chapter, but the exam paper letters were dancing.\""]]
  ];
  const GRADES = ["B", "B+", "A", "A+"];
  let S = { at: -1, picks: [], day: -1, done: false, grade: "" };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 21;
    const nm = () => K.specials?.info?.(WHO)?.name || L("벼락치기 연금술사", "the cram alchemist"), emo = () => K.specials?.info?.(WHO)?.emoji || "⚗️";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const active = () => S.at >= 0 && !S.done;
    const nightsDone = () => S.picks.length >= NIGHTS.length;
    const canPlan = () => active() && !nightsDone() && S.day !== d() && ready() && onCampus() && (ANY || h() >= 20);
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && !I.alch_potion) I.alch_potion = { ic: "🧪", n: ["연금술사의 '수면 비약'", "The alchemist's 'Sleep Elixir'"], price: 0, buff: 10, d: ["라벨에 '성분: 따뜻한 우유, 11시'. 연금술사가 처음으로 만든 밤샘 아닌 비약. 들고 있으면 10분 동안 XP +10%.", "Label: 'Ingredients: warm milk, 11 p.m.' The alchemist's first potion that isn't for staying up. Holding it gives +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"다음 주 시험이야. 네가 '자고 해' 한 뒤로 아침 공부가 됐거든. 사흘 밤만 잠 계획 짜 줄래? 밤에 연락할게.\"", "\"Exams next week. Since you told me 'sleep first,' morning studying works for me. Plan my sleep for three nights? I'll ping you in the evenings.\""));
      K.emit("sleepPlan", { step: "ask" });
      return true;
    }
    function plan(k) {
      if (!canPlan() || !PLANS[k]) return null;
      const n = S.picks.length, ok = k === NIGHTS[n][1];
      S.picks.push(k); S.day = d(); save();
      K.bonds?.add?.(WHO, 1, "sleepplan");
      K.emit("sleepPlan", { step: "night", n: n + 1 });
      let res = null;
      if (nightsDone()) {
        const hits = S.picks.filter((p, i) => p === NIGHTS[i][1]).length;
        S.done = true; S.grade = GRADES[hits]; save();
        reg(); K.bag?.add?.("alch_potion", 1);
        K.bonds?.add?.(WHO, 3 + (hits >= 2 ? 1 : 0) + (hits === 3 ? 1 : 0), "sleepplan");
        K.rpg?.addXP?.(30 + hits * 12, L("연금술사의 잠 계획", "The alchemist's sleep plan"));
        K.emit("sleepPlan", { step: "result", hits, grade: S.grade });
        res = { hits, grade: S.grade };
      }
      return { ok, reply: NIGHTS[n][ok ? 2 : 3], res };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 20 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active() || S.day === d()) return null;
      return { ic: "🌙", color: "#5c6bc0", t: L(`연금술사의 잠 계획 (${S.picks.length}/${NIGHTS.length})`, `The alchemist's sleep plan (${S.picks.length}/${NIGHTS.length})`), m: L("20~24시 캠퍼스, 오늘 밤 계획", "20:00-24:00 on campus, tonight's plan"), go: canPlan() ? () => open() : undefined, later: !canPlan() };
    });
    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sleepplan"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🌙 연금술사의 잠 계획", "🌙 The alchemist's sleep plan"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => dialog.close(); r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L(`연금술사의 시험 성적: ${S.grade}. '수면 비약'은 가방에.`, `The alchemist's exam grade: ${S.grade}. The 'Sleep Elixir' is in your bag.`))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("벼락치기 연금술사와 더 친해지면 부탁할 게 생길지도 몰라요.", "Get closer to the cram alchemist and they may need your help."))); return fin(); }
      if (S.day === d()) { parts.push(el("p", null, L("오늘 밤 계획은 짰어요. 내일 밤에 또.", "Tonight's plan is set. Again tomorrow night."))); return fin(); }
      if (!canPlan()) { parts.push(el("p", null, L("저녁 8시 넘어 캠퍼스에서 연락이 와요.", "They'll reach out on campus after 8 p.m."))); return fin(); }
      const n = S.picks.length;
      parts.push(el("p", "sub", L(`${n + 1}번째 밤`, `Night ${n + 1}`)), el("p", "say", `${emo()} ${nm()}: ${P(NIGHTS[n][0])}`));
      PLANS.forEach((p, i) => { const b = btn(`${p[0]} ${P(p[1])}`, () => {
        const r = plan(i); if (!r) return open();
        const box = el("div"); box.id = r.res ? "sleepplan-done" : "sleepplan-night";
        box.append(el("p", "say", `${emo()} ${nm()}: ${P(r.reply)}`));
        if (r.res) box.append(el("p", null, L(`다음 날, 시험 결과: ${r.res.grade}.`, `The next day, the exam result: ${r.res.grade}.`)), el("p", "say", `${emo()} ${nm()}: ${r.res.hits === 3 ? L("\"밤 안 새고 A+라니. 이게 진짜 연금술이었네. 이 비약 너 줄게.\"", "\"An A+ without pulling all-nighters. This was the real alchemy. Take this elixir.\"") : L("\"밤 덜 샌 것만으로도 머리가 가벼웠어. 이 비약 너 줘. 다음 학기에도 부탁해.\"", "\"Just staying up less made my head lighter. Take this elixir. Help me next semester too.\"")}`));
        open(box);
      }); b.dataset.plan = i; parts.push(b); });
      fin();
    }
    K.sleepPlan = { open, offer, plan, NIGHTS, get state() { return S; } };
  });
})();
