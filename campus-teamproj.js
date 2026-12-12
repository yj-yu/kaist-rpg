/* campus-teamproj.js: 👥 팀 프로젝트. 강의동 건물 카드에서 아는 특수 인물 둘과 조를 짜 한 주짜리 과제를 한다.
   - 단계: ① 주제 정하기(카드에서 바로) ② 도서관에서 자료 조사 ③ 식당에서 중간 회의 ④ 처음 강의동에서 발표. 목표판 줄이 다음 장소를 가리킨다.
   - ②③에서는 조원 한 명이 말썽(단톡 잠수, 혼자 다 갈아엎기, 지각 등)을 부리고, 어떻게 풀지 고른다. 고른 답과 조원과의 우정으로 점수.
   - 발표 점수로 A+부터 C까지. XP, 조원 둘 다 우정(+3, A 이상 +6), 능력치. 한 주(게임 7일)에 하나.
   이벤트 teamStart {mates}, teamStep {st, pick}, teamProject {grade, mates, pts}
   API: KRPG.teamProj = {start(code, mates), step(force), choose(i), cur(), state, PROBLEMS}  저장 "kaist.teamproj.v1"  끄기 ?teamproj=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]teamproj=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.teamproj.v1";
  let S = { cur: null, wk: -1, total: 0, best: null, grades: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, grades: o.grades || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5), week = () => Math.floor(day() / 7);
  const jong = w => { const c = (w || "").trim().slice(-1).charCodeAt(0) - 0xac00; return c >= 0 && c <= 11171 ? c % 28 : -1; };
  const iga = w => w + (jong(w) > 0 ? "이" : jong(w) === 0 ? "가" : "이(가)"), wa = w => w + (jong(w) > 0 ? "과" : jong(w) === 0 ? "와" : "와(과)");
  const TOPICS = [
    ["캠퍼스 거위 이동 경로 분석", "Mapping campus goose routes"], ["학식 대기 줄 줄이는 앱", "An app to shorten cafeteria lines"],
    ["기숙사 빨래 건조대 공유 시스템", "A dorm drying rack sharing system"], ["밤 산책길 가로등 밝기 조사", "Surveying lamp brightness on night walks"],
    ["셔틀 도착 시간 예측", "Predicting shuttle arrivals"], ["연구실 커피 소비량과 마감의 관계", "Lab coffee use versus deadlines"],
    ["캠퍼스 고양이 급식소 지도", "A map of campus cat feeding spots"], ["자전거 거치대 빈자리 알림", "Bike rack vacancy alerts"],
    ["도서관 자리 맡기 문화 조사", "A study of library seat saving"], ["연못 오리 개체 수 세기", "Counting the pond ducks"]
  ];
  // 말썽: [상황], 고르기 [글, 점수, 능력치]
  const PROBLEMS = [
    { t: ["{m} 단톡방에서 이틀째 잠수 중이다. 읽음 표시만 늘어난다.", "{m} has gone silent in the group chat for two days. Only the read count goes up."],
      o: [[["전화해서 괜찮은지 먼저 묻는다", "Call and ask if they're okay first"], 3, "cha"], [["{m} 몫까지 내가 해 둔다", "Do their part myself"], 2, "int"], [["단톡방에 공지만 크게 올린다", "Just post a big notice in the chat"], 1, null]] },
    { t: ["{m} 새벽 세 시에 '다 갈아엎자'는 메시지를 보냈다. 이유가 꽤 그럴듯하다.", "{m} texted 'let's scrap everything' at 3 a.m. The reasons are oddly convincing."],
      o: [[["좋은 부분만 골라 지금 안에 넣자고 한다", "Suggest folding the best bits into the current plan"], 3, "int"], [["다 같이 처음부터 다시 한다", "Start over together"], 2, "str"], [["못 본 척 잔다", "Pretend you didn't see it and sleep"], 0, null]] },
    { t: ["회의에 {m} 30분 늦는다며 '거의 다 왔어' 사진을 보냈다. 사진 속은 침대다.", "{m} says they're 30 minutes late and sends an 'almost there' photo. It's of a bed."],
      o: [[["그동안 할 일을 나눠 표로 정리한다", "Use the time to split tasks into a table"], 3, "int"], [["'침대도 교통수단이지' 하고 웃어 넘긴다", "Laugh: 'a bed is a vehicle too'"], 2, "cha"], [["화난 이모티콘을 연달아 보낸다", "Send a string of angry emojis"], 0, null]] },
    { t: ["{m} 발표 자료를 너무 화려하게 만들었다. 글자가 회전하며 등장한다.", "{m} made the slides way too flashy. The text spins in."],
      o: [[["효과는 표지에만 남기자고 다정하게 말한다", "Kindly suggest keeping effects on the title slide only"], 3, "cha"], [["색과 글꼴을 하나로 맞춘다", "Unify the colors and fonts"], 2, "art"], [["그대로 둔다. 기억에는 남겠지", "Leave it. At least it's memorable"], 1, null]] },
    { t: ["자료 조사 중 {m} 엉뚱한 논문에 빠져 한 시간째 읽고 있다. 재밌긴 하다.", "During research {m} fell into an unrelated paper for an hour. It is fun, though."],
      o: [[["그 논문에서 쓸 만한 한 줄을 같이 찾는다", "Find one usable line from it together"], 3, "int"], [["타이머를 맞춰 20분씩 번갈아 하자고 한다", "Suggest 20-minute timed turns"], 2, "str"], [["나도 같이 빠진다", "Fall in with them"], 1, "art"]] },
    { t: ["{m} 맡은 부분을 '거의 다 했다'고 한다. 열어 보니 제목만 있다.", "{m} says their part is 'almost done'. You open it: just a title."],
      o: [[["오늘 밤 같이 한 시간만 하자고 한다", "Offer to work on it together for an hour tonight"], 3, "cha"], [["뼈대 목차를 써서 건네준다", "Hand them an outline to fill in"], 2, "int"], [["말없이 내가 다 채운다", "Silently fill it in yourself"], 1, "str"]] },
    { t: ["{m} 회의 내내 노트북으로 다른 과목 과제를 하고 있다. 안경에 화면이 다 비친다.", "{m} is doing another class's homework all meeting. You can see it reflected in their glasses."],
      o: [[["오늘 회의는 30분만 하고 끝내자고 한다", "Suggest wrapping up in 30 minutes"], 3, "cha"], [["{m}에게 지금 정할 것 하나만 묻는다", "Ask them just one decision right now"], 2, "int"], [["나도 내 과제를 꺼낸다", "Pull out your own homework too"], 0, null]] },
    { t: ["{m} 자료를 엄청 많이 모아 왔다. 120쪽이다. 발표는 10분이다.", "{m} gathered a huge pile of material. 120 pages. The talk is 10 minutes."],
      o: [[["핵심 세 장만 같이 고른다", "Pick the three key pages together"], 3, "int"], [["부록으로 다 넣자고 한다", "Suggest putting it all in an appendix"], 2, "cha"], [["10분 안에 다 말해 보자고 한다", "Try to say all of it in 10 minutes"], 0, "str"]] },
    { t: ["{m} 발표 연습만 하면 목소리가 작아진다. 마지막 줄에선 거의 속삭인다.", "{m} goes quiet whenever you rehearse. By the last line it's a whisper."],
      o: [[["빈 강의실에서 둘이 먼저 연습해 본다", "Rehearse together in an empty room first"], 3, "cha"], [["대본에 숨 쉴 곳을 표시해 준다", "Mark breathing spots in their script"], 2, "art"], [["그 부분을 내가 맡는다", "Take over that part yourself"], 1, null]] },
    { t: ["마감 전날 밤, {m} 울상으로 왔다. 노트북이 꺼졌고 마지막 저장은 사흘 전이다.", "The night before the deadline, {m}'s laptop died. Last save: three days ago."],
      o: [[["같이 기억나는 것부터 적어 다시 만든다", "Rebuild together from what you both remember"], 3, "str"], [["공유 문서로 옮기고 자동 저장을 켠다", "Move to a shared doc with autosave on"], 2, "int"], [["전원 버튼을 계속 눌러 본다", "Keep pressing the power button"], 0, null]] }
  ];
  const STEPS = [null, { k: "library", ic: "📚", n: ["도서관에서 자료 조사", "Research at the library"] }, { k: "food", ic: "🍱", n: ["식당에서 중간 회의", "Midpoint meeting at a cafeteria"] }, { k: "home", ic: "🎤", n: ["발표하러 강의동으로", "Present at the lecture hall"] }];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const known = () => (K.specials?.list?.() || []).filter(s => s.met).map(s => s.id);
    const byCode = c => (K.buildings || []).find(B => B.b.d === c);
    const bname = B => B ? L(B.b.n, B.b.en || B.b.n) : "";
    const nearestOf = k => { const p = K.player?.pos || { x: 0, z: 0 }; let best = null, bd = 1e9; for (const B of K.buildings || []) { if (B.b.k !== k || !B.b.in) continue; const d = Math.hypot(B.c[0] - p.x, B.c[1] - p.z); if (d < bd) { bd = d; best = B; } } return best; };
    const target = () => { const c = S.cur; if (!c || !STEPS[c.st]) return null; if (STEPS[c.st].k === "home") return byCode(c.code); if (!c.to) { const B = nearestOf(STEPS[c.st].k); c.to = B?.b.d || null; save(); } return c.to ? byCode(c.to) : null; };
    const fill = (s, m) => s.replace(/\{m\}/g, m);

    let dialog = null;
    const css = el("style");
    css.textContent = "#teamproj .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#teamproj .say{white-space:pre-line;background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#teamproj .opts{display:flex;flex-direction:column;gap:6px;margin-top:8px}#teamproj .opts button{text-align:left}#teamproj button{color:#eef2ff!important}#teamproj .pick.on{outline:2px solid #f2cc8f}#teamproj .grade{font-size:40px;font-weight:800;color:#f2cc8f;text-align:center;margin:6px 0}";
    document.head.append(css);
    function frame(parts, noClose) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "teamproj"; dialog.addEventListener("click", e => { if (e.target === dialog && !dialog.dataset.lock) dialog.close(); }); document.body.append(dialog); }
      dialog.dataset.lock = noClose ? "1" : "";
      if (!noClose) { const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const h2 = t => { const h = el("h2", null, t); h.style.margin = "0 0 6px"; return h; };

    function openPick(code) {
      const B = byCode(code), ks = known();
      if (ks.length < 2) return frame([h2(L("👥 팀 프로젝트", "👥 Team project")), el("p", null, L("조를 짜려면 캠퍼스에서 아는 사람이 둘은 있어야 해요. 특수 인물과 먼저 인사해 보세요.", "You need at least two people you know to form a team. Meet some campus characters first."))]);
      const sel = [], parts = [h2(L(`👥 ${bname(B)} 팀 프로젝트`, `👥 Team project at ${bname(B)}`)), el("p", "sub", L("같이 할 사람 둘을 고르세요. 친할수록 손발이 잘 맞아요.", "Pick two teammates. Closer friends work together better."))];
      const box = el("div", "opts"), go = btn(L("이 조로 시작", "Start with this team"), () => { if (sel.length === 2) { start(code, sel.slice()); openStep(); } });
      go.disabled = true; go.id = "tp-go";
      ks.sort((a, b) => (K.bonds?.score?.(b) || 0) - (K.bonds?.score?.(a) || 0));
      for (const id of ks.slice(0, 8)) {
        const lv = K.bonds?.level?.(id) || 0, b = btn(`${emo(id)} ${nm(id)} ${"♥".repeat(lv)}`, () => { const i = sel.indexOf(id); if (i >= 0) sel.splice(i, 1); else { if (sel.length >= 2) return; sel.push(id); } b.classList.toggle("on", sel.includes(id)); go.disabled = sel.length !== 2; });
        b.className = "pick"; b.dataset.mate = id; box.append(b);
      }
      parts.push(box); const r = el("div", "row"); r.append(go); parts.push(r); frame(parts);
    }
    function start(code, mates) {
      if (S.cur || S.wk === week() || mates.length !== 2 || !byCode(code)) return false;
      const ti = (day() + mates[0].length) % TOPICS.length;
      S.cur = { code, mates, st: 0, pts: 0, topic: ti, until: day() + 7, to: null }; S.wk = week(); save();
      K.emit("teamStart", { mates }); return true;
    }
    function openStep() {
      const c = S.cur; if (!c) return;
      const [a, b] = c.mates, t = TOPICS[c.topic];
      if (c.st === 0) {
        frame([h2(L("👥 첫 모임: 주제 정하기", "👥 First meeting: choosing a topic")), el("div", "say", L(`${emo(a)} ${nm(a)}: "${t[0]} 어때? 재밌을 것 같은데."\n${emo(b)} ${nm(b)}: "좋아. 대신 마감 사흘 전엔 끝내자. 진짜로."`, `${emo(a)} ${nm(a)}: "How about '${t[1]}'? Sounds fun."\n${emo(b)} ${nm(b)}: "Sure. But let's finish three days early. For real."`)), el("p", "sub", L("다들 고개를 끄덕였다. 세 사람 모두 그 약속이 지켜지지 않을 걸 안다.", "Everyone nods. All three know that promise won't be kept."))], false);
        step(); return;
      }
      const B = target(); frame([h2(L(`👥 다음: ${P(STEPS[c.st].n)}`, `👥 Next: ${P(STEPS[c.st].n)}`)), el("p", null, L(`${bname(B)}에서 모이기로 했다. 목표판 줄을 누르면 길을 알려 줘요.`, `You agreed to meet at ${bname(B)}. Tap the goal row for directions.`))]);
    }
    // 단계 진행. 0→1은 바로, 1, 2는 말썽 고르기, 3은 발표
    function step(force) {
      const c = S.cur; if (!c) return null;
      if (c.st === 0) { c.st = 1; c.to = null; save(); K.refreshGoals?.(); return 1; }
      if (!force) { const B = target(), p = K.player?.pos; if (!B || !p || Math.hypot(B.c[0] - p.x, B.c[1] - p.z) > 45) return null; }
      if (c.st === 3) return present();
      const m = c.mates[(c.st + c.topic) % 2], pr = PROBLEMS[(day() + c.st * 3 + c.topic) % PROBLEMS.length];
      c.prob = { m, i: PROBLEMS.indexOf(pr) }; save();
      const parts = [h2(`${STEPS[c.st].ic} ${P(STEPS[c.st].n)}`), el("div", "say", `${emo(m)} ` + fill(P(pr.t), iga(nm(m))))];
      const box = el("div", "opts");
      pr.o.forEach((o, i) => { const b = btn(fill(P(o[0]), nm(m)), () => { const r = choose(i); if (r) showPicked(r); }); b.dataset.opt = i; box.append(b); });
      parts.push(box); frame(parts, true); return c.st;
    }
    function choose(i) {
      const c = S.cur; if (!c?.prob) return null; const pr = PROBLEMS[c.prob.i], o = pr.o[i]; if (!o) return null;
      c.pts += o[1]; if (o[2]) K.skills?.gain?.(o[2], 4); K.bonds?.add?.(c.prob.m, o[1] >= 3 ? 3 : o[1] ? 1 : 0, "team");
      const st = c.st, m = c.prob.m; c.prob = null; c.st++; c.to = null; save();
      K.rpg?.addXP?.(15, L("팀 프로젝트 진행", "Team project progress")); K.emit("teamStep", { st, pick: i }); K.refreshGoals?.();
      return { st, m, good: o[1] >= 3, ok: o[1] > 0 };
    }
    function showPicked({ m, good, ok }) {
      const line = good ? L(`"고마워. 덕분에 살았다."`, `"Thanks. You saved me."`) : ok ? L(`"음, 그래. 그렇게 하자."`, `"Hm, okay. Let's do that."`) : L(`"...알겠어."`, `"...Fine."`);
      frame([h2(L("👥 팀 프로젝트", "👥 Team project")), el("div", "say", `${emo(m)} ${nm(m)}: ${line}`), el("p", "sub", L(`다음 모임: ${P(STEPS[S.cur.st].n)}`, `Next: ${P(STEPS[S.cur.st].n)}`))]);
    }
    function present() {
      const c = S.cur; if (!c) return null;
      const bondPts = c.mates.reduce((s, id) => s + Math.min(3, K.bonds?.level?.(id) || 0), 0); // 0~6
      const pts = c.pts + bondPts * 0.5 + (day() > c.until ? -1 : 0);
      const grade = pts >= 7 ? "A+" : pts >= 5.5 ? "A" : pts >= 4 ? "B+" : pts >= 2.5 ? "B" : "C";
      const xp = { "A+": 120, A: 90, "B+": 70, B: 55, C: 40 }[grade];
      for (const id of c.mates) K.bonds?.add?.(id, grade[0] === "A" ? 6 : 3, "team");
      K.rpg?.addXP?.(xp, L(`팀 프로젝트 ${grade}`, `Team project ${grade}`));
      S.total++; S.grades[grade] = (S.grades[grade] || 0) + 1;
      const order = ["C", "B", "B+", "A", "A+"]; if (!S.best || order.indexOf(grade) > order.indexOf(S.best)) S.best = grade;
      const mates = c.mates, t = TOPICS[c.topic]; S.last = { mates, grade, day: day() }; S.cur = null; save(); K.refreshGoals?.();
      const [a, b] = mates;
      const say = grade[0] === "A" ? L(`${emo(a)} ${nm(a)}: "우리 조 최고다. 다음 학기도 같이 하자."\n${emo(b)} ${nm(b)}: "마감 사흘 전엔 못 끝냈지만, 뭐."`, `${emo(a)} ${nm(a)}: "Best team ever. Same team next semester."\n${emo(b)} ${nm(b)}: "We didn't finish three days early, but whatever."`)
        : L(`${emo(a)} ${nm(a)}: "질문 받을 때 심장 멎는 줄."\n${emo(b)} ${nm(b)}: "끝났으니 됐어. 밥 먹으러 가자."`, `${emo(a)} ${nm(a)}: "My heart stopped during Q&A."\n${emo(b)} ${nm(b)}: "It's over, that's what matters. Let's eat."`);
      frame([h2(L(`🎤 발표: ${t[0]}`, `🎤 Presentation: ${t[1]}`)), el("div", "grade", grade), el("div", "say", say), el("p", "sub", L(`XP +${xp}, ${wa(nm(a))} ${nm(b)} 우정 +${grade[0] === "A" ? 6 : 3}`, `+${xp} XP, +${grade[0] === "A" ? 6 : 3} friendship with ${nm(a)} and ${nm(b)}`))]);
      K.emit("teamProject", { grade, mates, pts });
      return grade;
    }
    // 강의동 건물 카드 단추
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "lecture" || !B.b.d) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#tp-card")?.remove();
      if (S.cur && S.cur.st !== 3) return;
      if (!S.cur && S.wk === week()) return;
      if (S.cur && S.cur.code !== B.b.d) return;
      const box = el("div", "fact"); box.id = "tp-card";
      const hd = el("strong", null, L("👥 팀 프로젝트", "👥 Team project")); hd.style.display = "block"; box.append(hd);
      const b = btn(S.cur ? L("발표하기", "Present") : L("조 짜서 시작하기 (이번 주 하나)", "Form a team (one per week)"), () => { K.closeCard?.(); if (S.cur) step(); else openPick(B.b.d); });
      b.id = "tp-open"; b.style.marginTop = "4px"; box.append(b); row.before(box);
    });
    // 도착하면 단계 열기
    let acc = 0, wasNear = false;
    K.onFrame?.(dt => {
      acc += dt || 0; if (acc < 0.7) return; acc = 0;
      const c = S.cur; if (!c || c.st < 1 || c.st > 2) { wasNear = false; return; }
      const B = target(), p = K.player?.pos, near = !!(B && p && Math.hypot(B.c[0] - p.x, B.c[1] - p.z) < 35);
      if (near && !wasNear && !document.querySelector("dialog[open]")) step();
      wasNear = near;
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c || !STEPS[c.st]) return null; const B = target();
      return { ic: "👥", color: "#8fb9a8", t: L(`팀 프로젝트: ${P(STEPS[c.st].n)}`, `Team project: ${P(STEPS[c.st].n)}`), ...(B ? { go: () => { if (!step()) K.gwanakUI?.guideToStop?.({ x: B.c[0], z: B.c[1], name: B.b.n, en: B.b.en || B.b.n }); } } : {}), m: L(`${nm(c.mates[0])}, ${nm(c.mates[1])} / 마감 D-${Math.max(0, c.until - day())}`, `${nm(c.mates[0])}, ${nm(c.mates[1])} / due in ${Math.max(0, c.until - day())}d`), ...(B ? { x: B.c[0], z: B.c[1], place: bname(B) } : {}) };
    });
    K.teamProj = { start, step, choose, openPick, cur: () => S.cur, get state() { return S; }, PROBLEMS };
  });
})();
