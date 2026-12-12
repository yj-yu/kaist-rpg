/* campus-hometown.js: 🚆 고향 친구 도윤이 일요일마다 대전에 놀러 온다. 대전역 마중, 코스 두 곳 구경, 대전역 배웅.
   - 일요일(게임 시각 10~21시)에 목표판에 뜬다. 대전역, 중앙시장(station-market)에 내리면 만남 장면에서 코스를 고른다.
   - 코스 셋: 캠퍼스 구경(오리연못, 장영실상), 과학 도시(정문, 엑스포 과학공원 쪽), 먹방(유성 온천 거리, 은행동 빵집 거리).
     목적지에 닿으면(캠퍼스 40m, 시내 동네 260m) 대화 장면, 대답에 따라 친밀도 +1~+3. 두 곳을 돌고 대전역으로 돌아가면 배웅.
   - 도윤은 재수 중이다. 방문 다섯 번에 걸쳐 고민, 시험, 결과, 새 출발 이야기가 이어지고, 그 뒤 네 번은 새내기가 된 도윤의 이야기. 22시가 넘도록 배웅을 못 하면 혼자 기차를 탄다.
   이벤트 hometownVisit {n, close, done}
   API: KRPG.hometown = {open(), today(), meet(plan), state, TOURS}  저장 "kaist.hometown.v1"  끄기 ?hometown=0  시험 ?hometownday=1(요일 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]hometown=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.hometown.v1", STATION = "station-market", NAME = ["도윤", "Doyun"];
  let S = { day: -1, cur: null, n: 0, close: 0, missed: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const anyDay = /[?&]hometownday=1\b/.test(location.search);
  // 목적지: 캠퍼스 {x,z} 또는 시내 {place}
  const STOPS = {
    pond: { x: 140, z: 218, n: ["오리연못", "the Duck Pond"], say: ["와, 진짜 오리가 학교에 산다고? 여기서 공부가 돼?", "Wait, ducks actually live on campus? Can you even study here?"],
      a: [[["오리가 학점보다 중요할 때도 있어", "Some days the ducks matter more than grades"], 3], [["거위는 조심해. 걔네가 진짜 학생회장이야", "Watch out for the geese. They run the place"], 2], [["공부는 도서관에서 하지", "We study in the library"], 1]] },
    statue: { x: 96.8, z: 90.9, n: ["장영실상", "the Jang Yeong-sil statue"], say: ["이분은 누구야? 시험 전에 여기 와서 비는 거야?", "Who's this? Do you come here to pray before exams?"],
      a: [[["조선의 과학자야. 시험 전엔 다들 한 번씩 인사해", "A Joseon-era scientist. Everyone bows before exams"], 3], [["나는 매일 빌어. 효과는 아직 모르겠어", "I pray daily. Results pending"], 2], [["그냥 동상이야", "It's just a statue"], 1]] },
    gate: { x: 253, z: 435, n: ["정문", "the Main Gate"], say: ["정문 앞에서 사진 하나 찍어 줘. 나도 언젠가 이런 데 다닐 거야.", "Take my photo at the gate. I'll go somewhere like this one day."],
      a: [[["찍어 줄게. 이 사진 나중에 꼭 다시 보자", "Sure. Let's look at this photo again someday"], 3], [["각도는 내가 제일 잘 알아", "I know the best angle"], 2], [["빨리 찍고 가자, 배고파", "Quick, I'm hungry"], 1]] },
    expo: { place: "doryong-sinseong", n: ["엑스포 과학공원 쪽", "the Expo Science Park"], say: ["저 탑 옛날 교과서에서 본 거 같아. 대전은 과학 도시라더니 진짜네.", "I think I saw that tower in an old textbook. Daejeon really is a science city."],
      a: [[["밤에 불 켜지면 더 예뻐. 다음엔 밤에 오자", "It's prettier lit up at night. Come back after dark"], 3], [["저기 올라가면 캠퍼스도 보여", "You can see campus from the top"], 2], [["그냥 탑이지 뭐", "It's just a tower"], 1]] },
    spa: { place: "yuseong-center", n: ["유성 온천 거리", "the Yuseong hot spring street"], say: ["족욕 공짜야? 대전 사람들 너무 좋은 거 아니야?", "The foot bath is free? Daejeon people have it too good."],
      a: [[["발 담그고 요즘 고민 다 말해 봐", "Feet in. Now tell me what's on your mind"], 3], [["시험 끝나면 여기서 다 녹아", "Exams melt away here"], 2], [["뜨거우니까 조심해", "Careful, it's hot"], 1]] },
    bread: { place: "daeheung-eunhaeng-seonhwa", n: ["은행동 빵집 거리", "the Eunhaeng-dong bakery street"], say: ["줄이 왜 이렇게 길어? 빵 하나에 이 정도면 진짜 맛있는 거겠지.", "Why's the line so long? Must be some bread."],
      a: [[["줄 서는 동안 이야기하면 금방이야", "Time flies if we talk in line"], 3], [["엄마 몫도 하나 사 가", "Get one for your mom too"], 3], [["다른 데 가자", "Let's go somewhere else"], 1]] }
  };
  const TOURS = [
    ["campus", "🏫", ["캠퍼스 구경", "Campus tour"], ["pond", "statue"]],
    ["science", "🔭", ["과학 도시", "Science city"], ["gate", "expo"]],
    ["food", "🥐", ["먹방 나들이", "Food crawl"], ["spa", "bread"]]
  ];
  // 방문 회차별 이야기: [만날 때, 헤어질 때]
  const ARC = [
    [["재수 시작했어. 학원이 갑갑해서 그냥 너 보러 왔어.", "I'm retaking the entrance exam. The cram school was suffocating, so I came to see you."], ["오늘 숨 좀 쉬었다. 다음 주에 또 와도 되지?", "I could breathe today. Can I come again next week?"]],
    [["모의고사 망했어. 너는 그때 어떻게 버텼어?", "Bombed a mock exam. How did you hold up back then?"], ["네 말 듣고 나니까 오답 노트 다시 펴 볼 마음이 생겼어.", "After talking to you, I feel like opening my mistake notebook again."]],
    [["다음 달이 시험이야. 솔직히 무서워.", "The exam is next month. Honestly, I'm scared."], ["시험 끝나면 제일 먼저 너한테 연락할게.", "I'll text you first thing after the exam."]],
    [["시험 끝났어! 결과는 아직이지만 일단 놀자!", "The exam's over! No results yet, but let's just have fun!"], ["결과 나오면 같이 들어 줄래?", "Will you be there when the results come in?"]],
    [["나 합격했어. 대전에 있는 학교야. 이제 자주 보자!", "I got in. A school here in Daejeon. We'll see each other all the time!"], ["처음 왔을 때 네가 사진 찍어 준 거 아직 갖고 있어. 고마워.", "I still have that first photo you took. Thank you."]],
    [["새내기 되니까 알겠어. 너 처음에 왜 그렇게 바빠 보였는지.", "Now that I'm a freshman, I get why you always looked so busy."], ["다음엔 우리 학교 학식도 먹어 봐. 의외로 맛있어.", "Try my school's cafeteria next time. It's surprisingly good."]],
    [["동아리 들어갔어! 밴드야. 드럼은 아직 박자를 못 맞춰.", "I joined a club! A band. I still can't keep time on the drums."], ["축제 때 공연하면 꼭 보러 와. 앞줄에서 박수 쳐 줘.", "Come to our festival show. Clap from the front row."]],
    [["첫 시험 망했어. 근데 재수할 때보다 안 무서워. 이상하지?", "Bombed my first exam. But it's less scary than the retake year. Weird, right?"], ["너랑 걸으면서 이야기하니까 다 괜찮아지는 것 같아.", "Walking and talking with you makes everything feel okay."]],
    [["오늘은 내 동기 둘 데려왔어. 다들 너 얘기 듣고 궁금해했거든.", "I brought two classmates today. They've heard all about you."], ["이제 대전이 고향 같다. 다음엔 내가 안내할게.", "Daejeon feels like home now. Next time, I'll be the guide."]]
  ];
  const AFTER = [["요즘 새 학교 적응 중. 동기들이 너 얘기 듣고 궁금해해.", "Settling into my new school. My classmates want to meet you."], ["다음엔 내가 우리 학교 구경시켜 줄게.", "Next time I'll show you my campus."]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const arc = () => ARC[S.n] || AFTER;
    const isSun = () => anyDay || (K.clock?.calendar?.weekday ?? (day() + 1) % 7) === 0;
    const hour = () => K.clock?.hour ?? 12;
    const today = () => isSun() && day() >= 0 && S.day !== day() && hour() >= 10 && hour() < 21;
    const place = id => (K.transit?.places?.() || []).find(p => p.id === id);
    const posOf = s => s.place ? place(s.place) : s;
    const distTo = s => { const q = posOf(s), p = K.player?.pos; return q && p ? Math.hypot(q.x - p.x, q.z - p.z) : 1e9; };
    const radius = s => s.place ? 260 : 40;
    const atStation = () => distTo({ place: STATION }) < 260;
    const stopName = s => s.place ? P(s.n) : P(s.n);
    function meet(plan) {
      if (S.cur || !today() || !atStation()) return false;
      const t = TOURS.find(x => x[0] === plan); if (!t) return false;
      S.cur = { plan, step: 0, close: 0, day: day(), inside: false }; S.day = day(); save(); return true;
    }
    function answer(i) {
      const c = S.cur; if (!c) return null; const t = TOURS.find(x => x[0] === c.plan), st = STOPS[t[3][c.step]], a = st?.a[i]; if (!a) return null;
      c.close += a[1]; c.step++; c.inside = false; save();
      K.skills?.gain?.("cha", 2);
      return { add: a[1] };
    }
    function farewell() {
      const c = S.cur; if (!c) return null;
      const n = S.n; S.cur = null; S.n++; S.close += c.close; save();
      const xp = 60 + c.close * 10;
      K.rpg?.addXP?.(xp, L("고향 친구 배웅", "Seeing off a hometown friend"));
      K.emit("hometownVisit", { n: S.n, close: c.close, done: true });
      return { xp, n, close: c.close };
    }
    function miss() {
      const c = S.cur; if (!c) return; S.cur = null; S.missed++; save();
      K.toast?.("🚆 " + L(`${NAME[0]}: "기차 시간이 돼서 먼저 갈게. 오늘 고마웠어!"`, `${NAME[1]}: "My train's leaving, I'll head off. Thanks for today!"`), true);
      K.emit("hometownVisit", { n: S.n, close: c.close, done: false });
    }

    let dialog = null;
    const css = el("style");
    css.textContent = "#hometown .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#hometown .say{white-space:pre-line;background:#2a1f14;border:1px solid #8a6a3a;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#hometown .opts{display:flex;flex-direction:column;gap:6px}#hometown .opts button{text-align:left}#hometown button{color:#eef2ff!important}#hometown .big{font-size:40px;text-align:center}";
    document.head.append(css);
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "hometown"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const who = x => `🧢 ${P(NAME)}: "${P(x)}"`;
    function guideTo(s) { const q = posOf(s); if (!q) return; if (s.place && distTo(s) > 600) { K.transit?.open?.(); return; } K.gwanakUI?.guideToStop?.({ x: q.x, z: q.z, name: P(s.n), en: s.n[1] }); }
    function stopScene() {
      const c = S.cur, t = TOURS.find(x => x[0] === c.plan), st = STOPS[t[3][c.step]];
      const parts = [el("h2", null, `${t[1]} ${P(t[2])} ${c.step + 1}/2`), el("p", "sub", stopName(st)), el("div", "say", who(st.say))];
      const box = el("div", "opts");
      st.a.forEach((a, i) => { const b = btn(P(a[0]), () => { const r = answer(i); if (!r) return; const nx = c.step < 2 ? STOPS[t[3][c.step]] : null; frame([el("div", "say", r.add >= 3 ? who(["그 말 좋다. 너 대학 와서 말 잘하게 됐네.", "I like that. College made you good with words."]) : r.add === 2 ? who(["하하, 여전하구나.", "Ha, you haven't changed."]) : who(["...응, 그렇구나.", "...Yeah, okay."])), el("p", "sub", L(`친밀도 +${r.add}`, `+${r.add} closeness`)), el("p", null, nx ? L(`다음은 ${P(nx.n)}. 가 보자!`, `Next: ${P(nx.n)}. Let's go!`) : L("이제 대전역으로 배웅하러 가요.", "Now see them off at Daejeon Station."))]); }); b.dataset.opt = i; box.append(b); });
      parts.push(box); frame(parts);
    }
    function open() {
      const c = S.cur, parts = [el("h2", null, L("🚆 고향 친구 도윤", "🚆 Doyun, a friend from home"))];
      parts.push(el("p", "sub", L(`같이 논 날 ${S.n}번, 친밀도 ${S.close}`, `${S.n} visits, closeness ${S.close}`)));
      if (c) {
        const t = TOURS.find(x => x[0] === c.plan);
        if (c.step < 2) { const st = STOPS[t[3][c.step]]; if (distTo(st) < radius(st)) return stopScene(); parts.push(el("p", null, L(`다음 목적지: ${stopName(st)}`, `Next stop: ${stopName(st)}`))); const r = el("div", "row"); r.append(btn(L("🧭 가는 길", "🧭 Directions"), () => { dialog.close(); guideTo(st); })); parts.push(r); return frame(parts); }
        if (atStation()) { const r = farewell(); const a = ARC[r.n] || AFTER; return frame([el("div", "big", "🚆"), el("div", "say", who(a[1])), el("p", "sub", L(`오늘 친밀도 +${r.close}, XP +${r.xp}`, `+${r.close} closeness today, +${r.xp} XP`))]); }
        parts.push(el("p", null, L("대전역으로 데려다주면 오늘 일정 끝.", "Walk them back to Daejeon Station to finish."))); const r = el("div", "row"); r.append(btn(L("🚌 버스, 지하철", "🚌 Bus, subway"), () => { dialog.close(); K.transit?.open?.(); })); parts.push(r); return frame(parts);
      }
      if (!today()) { parts.push(el("p", null, S.day === day() ? L("오늘은 이미 다녀갔어요.", "Already visited today.") : L("도윤이는 일요일 오전 10시~밤 9시(게임 시각) 사이에 대전역으로 와요.", "Doyun arrives at Daejeon Station on Sundays, 10 a.m. to 9 p.m. game time."))); return frame(parts); }
      if (!atStation()) { parts.push(el("p", null, L(`도윤이가 ${K.transit?.nameOf?.(STATION) || STATION}에 와 있어요. 마중 나가요.`, `Doyun is waiting at ${K.transit?.nameOf?.(STATION) || STATION}. Go pick them up.`))); const r = el("div", "row"); r.append(btn(L("🚌 버스, 지하철", "🚌 Bus, subway"), () => { dialog.close(); K.transit?.open?.(); })); parts.push(r); return frame(parts); }
      parts.push(el("div", "say", who(arc()[0])), el("p", "sub", L("오늘 어디 데려갈까?", "Where to today?")));
      const box = el("div", "opts");
      for (const t of TOURS) { const b = btn(`${t[1]} ${P(t[2])}: ${t[3].map(k => P(STOPS[k].n)).join(", ")}`, () => { if (meet(t[0])) open(); }); b.dataset.plan = t[0]; box.append(b); }
      parts.push(box); frame(parts);
    }
    let tick = 0;
    K.onFrame?.(dt => {
      tick += dt || 0.016; if (tick < 1) return; tick = 0;
      const c = S.cur; if (!c) return;
      if (c.day !== day() || hour() >= 22) return miss();
      if (c.step >= 2) return;
      const t = TOURS.find(x => x[0] === c.plan), st = STOPS[t[3][c.step]], inR = distTo(st) < radius(st);
      if (inR && !c.inside && !(dialog && dialog.open) && !document.querySelector("dialog[open]")) { c.inside = true; save(); stopScene(); }
      else if (!inR && c.inside) { c.inside = false; save(); }
    });
    K.on("busRide", e => { if (e?.to === STATION && today() && !S.cur) setTimeout(() => K.toast?.("🚆 " + L("도윤이가 대전역 앞에서 손을 흔들어요! 목표판에서 만나요.", "Doyun is waving outside Daejeon Station! Meet them from the goals panel."), true), 1500); });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur;
      if (c) { const t = TOURS.find(x => x[0] === c.plan), st = c.step < 2 ? STOPS[t[3][c.step]] : null; return { ic: "🚆", color: "#c99a5b", t: L("도윤이와 하루", "A day with Doyun"), m: st ? L(`다음: ${stopName(st)}`, `Next: ${stopName(st)}`) : L("대전역으로 배웅", "See them off at the station"), go: () => open() }; }
      return today() ? { ic: "🚆", color: "#c99a5b", t: L("고향 친구 도윤", "Doyun from home"), m: L("대전역으로 마중 나가기", "Pick them up at Daejeon Station"), go: () => open() } : null;
    });
    K.hometown = { open, today, meet, answer, TOURS, STOPS, get state() { return S; } };
  });
})();
