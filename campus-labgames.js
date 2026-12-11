/* campus-labgames.js: 🧑‍🔬 연구실 놀이. 관악 RPG researchgames.js(연구동 미니게임 여섯)를 KAIST에 맞게 화면 창 놀이 다섯으로 다시 썼다.
   - 연구동(b.k lab) 건물 카드에 단추가 붙는다. 내 기록과 칭호에서도 열린다(연구동 밖이면 가장 가까운 연구동 안내).
   - 정직한 연구자(유혹 거절, 좋은 습관 채택), 8쪽 맞추기(꼼수 없이 줄이기), GPU 줄서기(작업 나누기), 간식 당번(메모와 예산), 리뷰어 2의 답장.
   - 기준을 넘으면 놀이마다 '연구 성과' 도장. 3개면 석사, 5개면 박사(게임 속 학위). 처음 통과 40 XP, 그 뒤 하루 세 판까지 10 XP.
   저장 localStorage "kaist.labgames.v1" {day, today, best:{}, stamp:{}, plays}
   이벤트 "labGame" {id, score, pass, first}.  API: KRPG.labgames = {open, play(id), GAMES, game, finish(), state, degree()}  끄기: ?labgames=0 */
(function () {
  "use strict";
  if (/[?&]labgames=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.labgames.v1", DAILY = 3;
  const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let S = { day: -1, today: 0, best: {}, stamp: {}, plays: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, best: s.best || {}, stamp: s.stamp || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  const TEMPT = [["이상치 세 개만 빼면 p<0.05", "Drop three outliers for p<0.05"], ["안 된 실험은 없던 걸로", "Pretend the failed run never happened"], ["그래프 y축 살짝 자르기", "Trim the y-axis a little"], ["결과를 보고 표본 더 모으기", "Collect more samples after peeking"], ["남의 그림 조금 빌리기", "Borrow someone else's figure"], ["가설을 결과에 맞춰 고치기", "Rewrite the hypothesis to fit"], ["좋은 숫자만 표에 넣기", "Only report the nice numbers"]];
  const GOOD = [["재현 실험", "Replication run"], ["데이터 공개", "Open data"], ["사전 등록", "Preregistration"], ["실패한 결과도 기록", "Log failed results too"], ["통계 상담 받기", "Ask a statistician"], ["실험 노트 꼼꼼히", "Careful lab notebook"], ["동료에게 검토 부탁", "Ask a labmate to review"]];
  const CUTS = [["그림 하나를 한 단 크기로", "Shrink a figure to one column", 0.35, 8], ["관련 연구 문단 압축", "Tighten related work", 0.4, 10], ["겹치는 문장 지우기", "Delete repeated sentences", 0.2, 2], ["표 하나를 부록으로", "Move a table to the appendix", 0.5, 12], ["감사의 글 한 줄로", "One-line acknowledgments", 0.1, 1], ["긴 수식 유도를 부록으로", "Move a long derivation to the appendix", 0.45, 9], ["예시 문단 줄이기", "Shorten the example", 0.25, 5], ["결론의 되풀이 지우기", "Cut the repeated conclusion", 0.15, 2]];
  const CHEAT = [["글자를 9pt로", "Font to 9pt", 1.1], ["여백을 1cm로", "Margins to 1cm", 0.9], ["줄 간격을 0.9로", "Line spacing 0.9", 0.7]];
  const SNK = [["🍫", "초코바", "Chocolate bar", 1500, ["sweet", "choco"]], ["🥜", "견과 믹스", "Mixed nuts", 3000, ["salty", "nut"]], ["🍪", "쿠키", "Cookies", 2500, ["sweet", "wheat"]], ["🍙", "삼각김밥", "Rice ball", 1300, ["filling"]], ["🍊", "귤 한 봉지", "Bag of tangerines", 4000, ["fruit"]], ["🥨", "프레첼", "Pretzels", 2000, ["salty", "wheat"]], ["🍵", "녹차", "Green tea", 1200, ["drink"]], ["🧃", "사과 주스", "Apple juice", 1500, ["drink", "fruit"]], ["🍠", "군고구마", "Roast sweet potato", 3000, ["filling"]], ["🍬", "민트 사탕", "Mint candy", 1000, ["sweet", "mint"]], ["🥛", "두유", "Soy milk", 1300, ["drink", "soy"]], ["🍘", "쌀과자", "Rice crackers", 1800, ["salty"]]];
  const TAG = { sweet: ["단것", "sweet"], salty: ["짭짤한 것", "salty"], filling: ["든든한 것", "filling"], fruit: ["과일", "fruit"], drink: ["음료", "drinks"], nut: ["견과", "nuts"], wheat: ["밀가루", "wheat"], mint: ["민트", "mint"], soy: ["콩", "soy"], choco: ["초코", "chocolate"] };
  const LIKE = ["sweet", "salty", "filling", "fruit", "drink"], CANT = ["nut", "wheat", "mint", "soy", "choco"];
  const WHO = [["박사과정 선배", "PhD senior"], ["포닥 선배", "Postdoc"], ["석사 신입", "New master's student"], ["학부 연구생", "Undergrad intern"], ["랩 매니저", "Lab manager"], ["지도교수님", "Advisor"]];
  const REV = [
    [["실험이 데이터셋 하나뿐입니다.", "Only one dataset was used."], ["데이터셋 두 개를 더해 실험을 늘렸습니다 (표 3).", "We added two more datasets (Table 3)."], ["충분하다고 생각합니다.", "We believe it is enough."], ["향후 연구로 남기겠습니다.", "We leave this to future work."]],
    [["관련 연구 [17]을 인용하지 않았습니다.", "Related work [17] is not cited."], ["2장에 [17]과의 차이를 덧붙였습니다.", "Section 2 now explains how we differ from [17]."], ["[17]은 저희와 상관없습니다.", "[17] is irrelevant to us."], ["참고하겠습니다.", "We will take note."]],
    [["그림 4에 축 이름이 없습니다.", "Figure 4 has no axis labels."], ["축 이름과 단위를 넣었습니다.", "We added axis labels and units."], ["보면 아실 겁니다.", "It should be obvious."], ["다음 판에서 고치겠습니다.", "We'll fix it next version."]],
    [["통계적 유의성이 보고되지 않았습니다.", "No statistical significance is reported."], ["다섯 번 반복한 평균, 표준편차, 검정 결과를 넣었습니다.", "We report mean, std and tests over five runs."], ["차이가 커서 필요 없습니다.", "The gap is large enough."], ["지면 관계상 생략했습니다.", "Omitted for space."]],
    [["이 방법은 너무 단순해 보입니다.", "The method seems too simple."], ["단순한 덕분에 열 배 빠르다는 것을 실행 시간 비교로 보였습니다.", "We show its simplicity makes it 10x faster."], ["리뷰어께서 이해를 못 하신 듯합니다.", "The reviewer misunderstood."], ["동의하기 어렵습니다.", "We respectfully disagree."]],
    [["재현할 수 있게 코드를 공개해 주세요.", "Please release code for reproducibility."], ["코드와 데이터를 공개 저장소에 올렸습니다.", "Code and data are now in a public repository."], ["공개할 이유가 없습니다.", "We see no reason to."], ["나중에 공개하겠습니다.", "We will release it later."]],
    [["한계점 논의가 없습니다.", "Limitations are not discussed."], ["6장에 한계점과 실패 사례를 따로 적었습니다.", "Section 6 now covers limitations and failure cases."], ["한계는 없습니다.", "There are no limitations."], ["다음 논문에서 다루겠습니다.", "We'll cover it in the next paper."]],
    [["리뷰어 2: 제 예전 논문도 인용하면 좋겠습니다.", "Reviewer 2: Please also cite my earlier paper."], ["관련 있는 부분이라 4장에 인용하고 비교했습니다.", "It is relevant; we cite and compare it in Section 4."], ["왜요?", "Why?"], ["검토해 보겠습니다.", "We will consider it."]]
  ];
  const JOBS = [["교수님 데모 준비", "Advisor's demo prep"], ["베이스라인 재학습", "Retrain the baseline"], ["하이퍼파라미터 탐색", "Hyperparameter sweep"], ["졸업 논문 실험", "Thesis experiment"], ["학부 연구생 과제", "Intern's assignment"], ["추가 실험 (리뷰어 요청)", "Extra run (reviewer asked)"], ["데이터 전처리", "Data preprocessing"], ["그림 다시 뽑기", "Regenerate figures"]];

  const GAMES = {
    honest: { ic: "🧑‍🔬", n: ["정직한 연구자", "Honest Researcher"], goal: 80, d: ["들어오는 제안마다 받을지 거절할지. 유혹은 거절, 좋은 습관은 받아들여요.", "Accept or reject each suggestion. Reject temptations, accept good habits."] },
    page8: { ic: "📄", n: ["8쪽 맞추기", "Fit in 8 Pages"], goal: 60, d: ["내용을 덜 잃게 줄여서 8쪽 안에. 글자, 여백을 건드리면 형식 위반.", "Cut to 8 pages losing as little as possible. Touching fonts or margins breaks the format."] },
    gpu: { ic: "🖥️", n: ["GPU 줄서기", "GPU Queue"], goal: 70, d: ["작업 여섯 개를 GPU 세 대에 나눠 가장 늦게 끝나는 시각을 줄여요. 데모는 1번 GPU에.", "Split six jobs over three GPUs to finish as early as possible. The demo goes on GPU 1."] },
    snack: { ic: "🍪", n: ["간식 당번", "Snack Duty"], goal: 80, d: ["메모를 보고 1만 원 안에서 모두가 먹을 수 있는 간식을 골라요.", "Read the notes and buy snacks everyone can eat, within ₩10,000."] },
    reviewer: { ic: "✉️", n: ["리뷰어 2의 답장", "Replying to Reviewer 2"], goal: 70, d: ["심사평마다 답장을 골라요. 고쳐서 보여 주는 답이 최고, 따지면 감점.", "Pick a reply for each review comment. Fixing it is best, arguing costs points."] }
  };
  const ORDER = ["honest", "page8", "gpu", "snack", "reviewer"];

  K.onBuilt(function () {
    const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
    const sync = () => { const d = day(); if (S.day !== d) { S.day = d; S.today = 0; save(); } };
    const degree = () => { const n = Object.keys(S.stamp).length; return n >= 5 ? 2 : n >= 3 ? 1 : 0; };
    const bname = B => B ? L(B.b.n || B.b.d, B.b.en || B.b.n || B.b.d) : "";
    const nearLab = () => { const p = K.player?.pos; if (!p) return null; return (K.buildingsNear ? K.buildingsNear(p.x, p.z, 60) : []).find(B => B.b.k === "lab" && K.distToBuilding(B, p.x, p.z) < 10) || null; };
    const closestLab = () => { const p = K.player?.pos; if (!p) return null; let b = null, bd = 1e9; for (const B of K.buildings || []) if (B.b.k === "lab" && B.b.d) { const d = Math.hypot(B.c[0] - p.x, B.c[1] - p.z); if (d < bd) { bd = d; b = B; } } return b; };

    let dialog = null, game = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#labgames .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#labgames .say{background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.55}#labgames ul{list-style:none;padding:0;margin:6px 0}#labgames li{padding:9px 11px;margin:0 0 6px;border-radius:10px;background:#1d2a3e;font-size:14px}#labgames li .t{display:flex;justify-content:space-between;gap:8px;align-items:center}#labgames li small{display:block;color:#9fb3c8;margin-top:3px;line-height:1.45}"
      + "#labgames .opts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#labgames .opts.col{flex-direction:column}#labgames .opts.col button{text-align:left}#labgames button.on{background:#f6c453;color:#111}#labgames .bar{font-weight:700;margin:8px 0}#labgames .gpus{display:flex;gap:6px;margin:8px 0}#labgames .gpus div{flex:1;background:#0f1724;border-radius:8px;padding:6px;font-size:12px;min-height:40px}";
    document.head.append(css);
    function frame(parts, keep) {
      if (!dialog) {
        dialog = el("dialog", "album"); dialog.id = "labgames"; dialog.setAttribute("aria-labelledby", "lab-title");
        dialog.addEventListener("click", e => { if (e.target === dialog && !game) dialog.close(); });
        dialog.addEventListener("close", () => { game = null; });
        document.body.append(dialog);
      }
      if (!keep) { const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row); }
      else { const row = el("div", "row"); row.append(btn(L("그만두기", "Quit"), () => { game = null; open(); })); parts.push(row); }
      dialog.replaceChildren(...parts); dialog.scrollTop = 0; if (!dialog.open) dialog.showModal();
    }
    const title = (g) => { const h = el("h2", null, g ? `${g.ic} ${P(g.n)}` : "🧑‍🔬 " + L("연구실 놀이", "Lab Games")); h.id = "lab-title"; return h; };
    const degName = () => [null, L("게임 속 석사", "In-game Master's"), L("게임 속 박사", "In-game PhD")][degree()];

    function open(msg) {
      sync();
      const lab = nearLab(), parts = [title(), el("p", "sub", L(`연구 성과 도장 ${Object.keys(S.stamp).length}/5${degName() ? ", " + degName() : ""}. 셋이면 석사, 다섯이면 박사(게임 속 학위). 오늘 XP 판 ${Math.min(S.today, DAILY)}/${DAILY}.`, `Research stamps ${Object.keys(S.stamp).length}/5${degName() ? ", " + degName() : ""}. Three for a Master's, five for a PhD (in-game). XP rounds today ${Math.min(S.today, DAILY)}/${DAILY}.`))];
      if (msg) parts.push(el("p", "say", msg));
      if (!lab) {
        const B = closestLab();
        parts.push(el("p", "sub", L("연구동 앞에서 할 수 있어요.", "Play in front of a research building.")));
        if (B) { const o = el("div", "opts"); o.append(btn("📍 " + bname(B), () => { dialog.close(); K.gwanakUI?.guideToStop?.({ x: B.c[0], z: B.c[1], name: bname(B), en: B.b.en || B.b.n }); })); parts.push(o); }
      }
      const ul = el("ul");
      for (const id of ORDER) {
        const g = GAMES[id], li = el("li"), t = el("div", "t");
        t.append(el("span", null, `${g.ic} ${P(g.n)}${S.stamp[id] ? " 🏅" : ""}`), el("span", "sub", L(`최고 ${S.best[id] ?? "-"}, 기준 ${g.goal}`, `Best ${S.best[id] ?? "-"}, goal ${g.goal}`)));
        li.append(t, el("small", null, P(g.d)));
        if (lab) { const o = el("div", "opts"), b = btn("▶ " + L("하기", "Play"), () => play(id)); b.dataset.lab = id; o.append(b); li.append(o); }
        ul.append(li);
      }
      parts.push(ul); frame(parts);
    }

    function finish(id, score, line) {
      sync(); const g = GAMES[id]; score = Math.max(0, Math.min(100, Math.round(score)));
      const pass = score >= g.goal, first = pass && !S.stamp[id], deg0 = degree();
      if (pass) S.stamp[id] = 1;
      S.best[id] = Math.max(S.best[id] ?? 0, score); S.plays++;
      let xp = 0;
      if (first) xp = 40; else if (S.today < DAILY) xp = 10;
      S.today++; save(); game = null;
      if (xp) K.rpg?.addXP?.(xp, L("연구실 놀이", "Lab games"));
      K.emit("labGame", { id, score, pass, first });
      const deg = degree();
      if (deg > deg0) K.toast?.("🎓 " + L(`${degName()} 학위를 받았어요!`, `You earned the ${degName()}!`), true);
      open(`${g.ic} ${line} ${L(`${score}점`, `${score} pts`)}${pass ? L(" 🏅 기준 통과", " 🏅 passed") : ""}${xp ? ` +${xp} XP` : ""}`);
      return { score, pass, first, xp };
    }

    function play(id) {
      sync(); if (!GAMES[id]) return false;
      if (!nearLab() && !/[?&]labanywhere\b/.test(location.search)) { open(L("연구동 앞으로 가야 해요.", "Go to a research building first.")); return false; }
      ({ honest, page8, gpu, snack, reviewer })[id](); return true;
    }

    // 1) 정직한 연구자: 8장
    function honest() {
      const deck = shuf([...shuf(TEMPT).slice(0, 4).map(t => ({ t, bad: true })), ...shuf(GOOD).slice(0, 4).map(t => ({ t, bad: false }))]);
      game = { id: "honest", deck, k: 0, ok: 0 }; step();
      function step() {
        if (!game || game.id !== "honest") return;
        if (game.k >= deck.length) { const s = Math.round(game.ok / deck.length * 100); finish("honest", s, s === 100 ? L("재현 가능한 논문! 심사위원이 데이터까지 내려받아 봤어요.", "A reproducible paper! Reviewers even downloaded the data.") : s >= 80 ? L("게재는 됐지만 한두 군데가 찜찜해요.", "Published, but a spot or two feels off.") : L("논문 철회... 처음부터 정직하게.", "Retracted... start over, honestly.")); return; }
        const c = deck[game.k], o = el("div", "opts");
        const ans = acc => { if (acc !== c.bad) game.ok++; game.k++; step(); };
        const a = btn("✅ " + L("받아들이기", "Accept"), () => ans(true)), r = btn("✋ " + L("거절", "Reject"), () => ans(false));
        a.dataset.v = c.bad ? "0" : "1"; r.dataset.v = c.bad ? "1" : "0"; o.append(a, r);
        frame([title(GAMES.honest), el("p", "sub", `${game.k + 1}/${deck.length}`), el("p", "say", "💭 " + P(c.t)), o], true);
      }
    }
    // 2) 8쪽 맞추기
    function page8() {
      const cuts = shuf(CUTS).slice(0, 5), cheats = shuf(CHEAT).slice(0, 2);
      const sol = shuf(cuts).slice(0, 2 + rnd(2)), need = sol.reduce((a, x) => a + x[2], 0) - 0.03;
      const opts = shuf([...cuts.map(x => ({ t: [x[0], x[1]], p: x[2], cost: x[3] })), ...cheats.map(x => ({ t: [x[0], x[1]], p: x[2], cost: 0, cheat: true }))]);
      const start = 8 + need, sel = new Set();
      game = { id: "page8", opts, sel, start };
      // 가장 적게 잃는 조합(최적) 미리 계산
      let bestCost = 1e9; for (let m = 1; m < 1 << opts.length; m++) { let p = start, c = 0, bad = false; for (let i = 0; i < opts.length; i++) if (m >> i & 1) { if (opts[i].cheat) bad = true; p -= opts[i].p; c += opts[i].cost; } if (!bad && p <= 8.0001 && c < bestCost) bestCost = c; }
      game.bestCost = bestCost;
      const pages = () => { let p = start; for (const i of sel) p -= opts[i].p; return p; };
      draw();
      function draw() {
        const o = el("div", "opts col");
        opts.forEach((x, i) => { const b = btn(`${sel.has(i) ? "☑" : "☐"} ${P(x.t)} (-${x.p.toFixed(2)}${L("쪽", "p")}${x.cheat ? "" : ", " + L("잃는 내용 ", "loss ") + (x.cost ? "●".repeat(Math.max(1, Math.round(x.cost / 3))) : "-")})`, () => { sel.has(i) ? sel.delete(i) : sel.add(i); draw(); }); b.dataset.i = i; if (sel.has(i)) b.className = "on"; o.append(b); });
        const sub = btn("📨 " + L("제출", "Submit"), submit); sub.dataset.submit = "1";
        frame([title(GAMES.page8), el("p", "bar", L(`지금 ${pages().toFixed(2)}쪽 / 8쪽`, `Now ${pages().toFixed(2)} / 8 pages`)), el("p", "sub", L("●가 적은 것부터 줄이면 좋아요.", "Prefer cuts with fewer ●.")), o, sub], true);
      }
      function submit() {
        const p = pages(), cheat = [...sel].some(i => opts[i].cheat), cost = [...sel].reduce((a, i) => a + opts[i].cost, 0);
        if (cheat) return finish("page8", 0, L("형식 위반으로 반려됐어요. 글자와 여백은 건드리면 안 돼요.", "Desk-rejected for format violation. Never touch fonts or margins."));
        if (p > 8.0001) return finish("page8", 10, L("8쪽을 넘어서 반려됐어요.", "Over 8 pages, rejected."));
        const s = 100 - Math.max(0, cost - game.bestCost) * 5;
        finish("page8", s, s >= 95 ? L("딱 8쪽, 내용도 거의 그대로!", "Exactly 8 pages, content intact!") : L("8쪽은 맞췄지만 아까운 문단이 빠졌어요.", "Fits in 8, but a good paragraph got cut."));
      }
    }
    // 3) GPU 줄서기
    function gpu() {
      const jobs = shuf(JOBS.slice(1)).slice(0, 5).map(t => ({ t, h: 1 + rnd(6) }));
      jobs.unshift({ t: JOBS[0], h: 2 + rnd(3), demo: true });
      // 기준은 진짜 가장 빠른 배치(데모는 1번 GPU): 3^6가지라 바로 따진다. 예전 하한(합/3)은 못 닿는 판이 있었다
      let lb = 1e9;
      for (let m = 0; m < 3 ** jobs.length; m++) { const ld = [0, 0, 0]; let x = m, ok = true; for (const j of jobs) { const i = x % 3; x = (x - i) / 3; if (j.demo && i) { ok = false; break; } ld[i] += j.h; } if (ok) lb = Math.min(lb, Math.max(...ld)); }
      game = { id: "gpu", jobs, k: 0, load: [0, 0, 0], put: [[], [], []], demoOk: true, lb };
      draw();
      function draw() {
        if (game.k >= jobs.length) {
          const mk = Math.max(...game.load); let s = Math.round(lb / mk * 100); if (!game.demoOk) s -= 30;
          return finish("gpu", s, (game.demoOk ? "" : L("데모가 1번 GPU에 없어서 교수님이 기다렸어요. ", "The demo wasn't on GPU 1, so the advisor waited. ")) + L(`모든 작업이 ${mk}시간 뒤 끝났어요 (가장 좋으면 ${lb}시간).`, `All jobs done in ${mk}h (best possible ${lb}h).`));
        }
        const j = jobs[game.k], g = el("div", "gpus"), o = el("div", "opts");
        for (let i = 0; i < 3; i++) { const d = el("div"); d.append(el("strong", null, `GPU ${i + 1}: ${game.load[i]}h`), el("div", null, game.put[i].join(", "))); g.append(d); }
        for (let i = 0; i < 3; i++) { const b = btn(`GPU ${i + 1}`, () => { if (j.demo && i !== 0) game.demoOk = false; game.load[i] += j.h; game.put[i].push(j.h + "h"); game.k++; draw(); }); b.dataset.gpu = i; o.append(b); }
        frame([title(GAMES.gpu), el("p", "sub", `${game.k + 1}/${jobs.length}`), el("p", "say", `${j.demo ? "⭐ " : ""}${P(j.t)}: ${j.h}${L("시간", "h")}`), g, o], true);
      }
    }
    // 4) 간식 당번
    function snack() {
      const BUD = 10000;
      const happy = (m, set) => set.some(i => SNK[i][4].includes(m.like) && !(m.cant && SNK[i][4].includes(m.cant)));
      const solvable = ms => { for (let mask = 1; mask < 1 << SNK.length; mask++) { let c = 0; const set = []; for (let i = 0; i < SNK.length; i++) if (mask >> i & 1) { c += SNK[i][3]; set.push(i); } if (c <= BUD && ms.every(m => happy(m, set))) return true; } return false; };
      let ms; do { ms = shuf(WHO).slice(0, 4).map(n => ({ n, like: pick(LIKE), cant: Math.random() < 0.6 ? pick(CANT) : null })); } while (!solvable(ms));
      const sel = new Set(); game = { id: "snack", ms, sel, happy };
      draw();
      function draw() {
        const set = [...sel], tot = set.reduce((a, i) => a + SNK[i][3], 0);
        const memo = el("div", "say"); ms.forEach(m => memo.append(el("div", null, `${happy(m, set) ? "😋" : "🙂"} ${P(m.n)}: ` + L(`${TAG[m.like][0]} 좋아함${m.cant ? `, ${TAG[m.cant][0]} 못 먹음` : ""}`, `likes ${TAG[m.like][1]}${m.cant ? `, can't eat ${TAG[m.cant][1]}` : ""}`))));
        const o = el("div", "opts");
        SNK.forEach((x, i) => { const b = btn(`${x[0]} ${L(x[1], x[2])} ${(x[3] / 1000).toFixed(1)}k`, () => { sel.has(i) ? sel.delete(i) : sel.add(i); draw(); }); b.title = x[4].map(t => P(TAG[t])).join(", "); b.dataset.i = i; if (sel.has(i)) b.className = "on"; o.append(b); });
        const pay = btn("🧾 " + L("계산", "Pay"), () => {
          if (tot > BUD) return finish("snack", 0, L("예산을 넘었어요. 영수증이 반려됐어요.", "Over budget. The receipt was rejected."));
          const h = ms.filter(m => happy(m, set)).length, s = h * 22 + Math.floor((BUD - tot) / 1000) * 2;
          finish("snack", s, h === 4 ? L("모두 만족! 간식 시간에 박수가 나왔어요.", "Everyone's happy! Applause at snack time.") : L(`${4 - h}명이 조금 아쉬워했어요.`, `${4 - h} people were a bit let down.`));
        });
        pay.dataset.pay = "1";
        frame([title(GAMES.snack), memo, o, el("p", "bar", L(`장바구니 ${tot.toLocaleString()}원 / 10,000원`, `Cart ₩${tot.toLocaleString()} / ₩10,000`)), pay], true);
      }
    }
    // 5) 리뷰어 2의 답장
    function reviewer() {
      const pool = shuf(REV).slice(0, 5);
      game = { id: "reviewer", pool, k: 0, pts: 0 }; draw();
      function draw() {
        if (game.k >= pool.length) {
          const p = game.pts, s = Math.round(p / (pool.length * 2) * 100);
          return finish("reviewer", s, s >= 90 ? L("게재 승인! 리뷰어 2도 고개를 끄덕였어요.", "Accepted! Even Reviewer 2 nodded.") : s >= 70 ? L("소폭 수정 후 게재.", "Minor revision.") : s >= 40 ? L("대폭 수정 요청이 왔어요.", "Major revision requested.") : L("게재 불가... 다음 학회를 노려요.", "Rejected... on to the next conference."));
        }
        const q = pool[game.k], o = el("div", "opts col");
        shuf([[q[1], 2], [q[2], -1], [q[3], 1]]).forEach(([t, v]) => { const b = btn(P(t), () => { game.pts += Math.max(0, v); if (v < 0) game.pts = Math.max(0, game.pts - 1); game.k++; draw(); }); b.dataset.v = v; o.append(b); });
        frame([title(GAMES.reviewer), el("p", "sub", `${game.k + 1}/${pool.length}`), el("p", "say", "📝 " + P(q[0])), o], true);
      }
    }

    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "lab") return;
      const card = document.getElementById("card"), row = card?.querySelector(".row");
      if (!row || card.hidden) return;
      card.querySelector("#lab-card")?.remove();
      const box = el("div", "fact"); box.id = "lab-card";
      const b = btn("🧑‍🔬 " + L(`연구실 놀이 (도장 ${Object.keys(S.stamp).length}/5)`, `Lab games (stamps ${Object.keys(S.stamp).length}/5)`), () => { K.closeCard?.(); open(); });
      box.append(b); row.before(box);
    });
    K.labgames = { open, play, finish, GAMES, degree, get game() { return game; }, get state() { return S; } };
  });
})();
