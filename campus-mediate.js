/* campus-mediate.js: 🕊️ 가양동 이웃 조정 모임 봉사. 목요일 18~21시, 용전 가양 동네(정류장 300m)에서 주마다 한 번.
   - 행정복지센터 이웃 조정 모임에서 갈등 두 건(층간소음, 빌라 앞 주차, 원룸 쓰레기 가운데)을 맡는다. 양쪽 이웃은 저마다 속사정이 하나씩 있다(셋 가운데).
   - 질문은 건마다 세 번(친구와 오면 네 번). 질문 하나는 속사정 하나와 나머지 둘을 가른다. 대답으로 좁힌 뒤 조정안 넷 가운데 하나를 고른다.
   - 조정안이 양쪽 속사정에 다 맞으면 별 둘, 한쪽만 맞으면 하나. 두 건 합쳐 별 넷까지.
   - 친구(우정 1단계)와 오면 질문이 건마다 하나 더(why mediate, 우정 +2, 별 넷이면 +3). 봉사 시간 2시간(volunteerhours).
   이벤트 mediate {stars, friend, first}
   API: KRPG.mediate = {open(), start(friend), ask(side, q), propose(k), cur(), CASES, consistent, state}  저장 "kaist.mediate.v1"  끄기 ?mediate=0, 시험 ?mediateany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]mediate=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.mediate.v1", ANY = /[?&]mediateany=1\b/.test(location.search), PLACE = "yongjeon-gayang", ASKS = 3;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 건: 제목, 양쪽 [이름, 해결책 셋(속사정 0~2), 질문 둘 [질문, 갈리는 속사정, 그 속사정일 때 대답, 나머지 대답]]
  const CASES = [
    { t: ["층간소음", "Noise between floors"], side: [
      { who: ["위층 가족", "The upstairs family"], fix: [["아이들은 놀이터 공사가 끝날 때까지 주민센터 놀이방을 쓰고", "the kids use the community center playroom until the playground reopens"], ["러닝머신엔 방진 매트를 깔아 밤 10시 전에만 쓰고", "the treadmill gets a vibration mat and is used only before 10 p.m."], ["식탁 의자 다리에 펠트를 붙이고", "felt pads go on the dining chair legs"]],
        q: [[["아이들은 집에서 어떻게 지내요?", "How do the kids spend time at home?"], 0, ["놀이터가 공사 중이라 집에서만 놀아요. 미안하긴 한데...", "The playground's under construction, so they play inside. I do feel bad..."], ["학원 갔다가 늦게 와서 금방 자요.", "They come back late from classes and go right to sleep."]],
            [["저녁엔 주로 뭐 하세요?", "What do you usually do in the evening?"], 2, ["온 식구가 식탁에 모여 밥 먹고 숙제해요. 의자를 자주 끌긴 하죠.", "We all gather at the table for dinner and homework. We do drag the chairs a lot."], ["각자 쉬어요. 크게 소리 낼 일은 없는데요.", "Everyone rests. Nothing loud, really."]]] },
      { who: ["아래층 주민", "The downstairs neighbor"], fix: [["아래층은 낮잠 시간(오후 1~5시)을 알려 그때 특히 조심하기로 했다", "the downstairs neighbor shares their daytime sleep hours, 1-5 p.m., for extra care"], ["아기 재우는 저녁 8시 이후엔 조용히 하기로 했다", "everyone keeps it down after 8 p.m., the baby's bedtime"], ["아래층은 화상 회의 일정을 주마다 나누기로 했다", "the downstairs neighbor shares a weekly video-call schedule"]],
        q: [[["언제 가장 힘드세요?", "When is it hardest?"], 0, ["낮이요. 밤새 일하고 와서 자야 하거든요.", "Daytime. I work nights and need to sleep."], ["딱 정해진 때는 없어요. 집에 늘 있거든요.", "No set time. I'm home all day."]],
            [["집에 누가 같이 계세요?", "Who lives with you?"], 1, ["백일 된 아기가 있어요.", "We have a 100-day-old baby."], ["혼자 살아요.", "I live alone."]]] }] },
    { t: ["빌라 앞 주차", "Parking in front of the villa"], side: [
      { who: ["늘 문 앞에 대는 이웃", "The neighbor who parks by the door"], fix: [["밤늦게 오는 날엔 근처 공영 주차장 야간권을 쓰고", "they use a night pass at the public lot on late days"], ["가게 짐은 아침 30분만 문 앞에 대고 바로 빼고", "shop goods are unloaded at the door for 30 minutes in the morning only"], ["손님이 오면 미리 단톡방에 알리고", "they post in the group chat before guests arrive"]],
        q: [[["언제 주로 대세요?", "When do you usually park there?"], 1, ["아침에요. 가게 물건을 실어야 해서요.", "Mornings. I load goods for my shop."], ["저녁이나 밤에요.", "Evenings or at night."]],
            [["그 차는 누구 차예요?", "Whose car is it?"], 2, ["가끔은 저희 집 손님 차예요.", "Sometimes it's our guests' car."], ["제 차예요.", "Mine."]]] },
      { who: ["항의한 이웃", "The neighbor who complained"], fix: [["항의한 이웃은 출근 시간(아침 7시 반)만 알려 주기로 했다", "the other neighbor shares just their 7:30 a.m. commute"], ["문 앞 한 칸은 휠체어 차를 위해 늘 비워 두기로 했다", "one spot by the door stays clear for the wheelchair van"], ["골목 모퉁이에 비워 두는 줄을 같이 칠하기로 했다", "they paint a keep-clear line at the corner together"]],
        q: [[["뭐가 제일 걱정이세요?", "What worries you most?"], 2, ["불이라도 나면 소방차가 못 들어오잖아요.", "If there's a fire, the truck can't get in."], ["제 차가 못 나가서요.", "My car gets blocked in."]],
            [["언제 차를 쓰세요?", "When do you use your car?"], 0, ["매일 아침 7시 반에 나가요.", "Every morning at 7:30."], ["정해진 시간은 없어요.", "No fixed time."]]] }] },
    { t: ["원룸 앞 쓰레기", "Trash in front of the studio building"], side: [
      { who: ["원룸 세입자 대표 학생", "The student speaking for the studio tenants"], fix: [["원룸 현관에 배출 요일표를 크게 붙이고", "a big pickup-day chart goes up in the entrance"], ["새벽에 내놓을 땐 뚜껑 있는 통에 넣어 두고", "late-night trash goes into a lidded bin"], ["분리 기준을 그림과 영어로 같이 붙이고", "sorting rules go up as pictures with English"]],
        q: [[["버리는 요일은 다들 아세요?", "Does everyone know the pickup days?"], 0, ["솔직히 몰라요. 아무도 안 알려 줬어요.", "Honestly, no. Nobody told us."], ["알긴 아는데요...", "We know, but..."]],
            [["건물에 누가 사세요?", "Who lives in the building?"], 2, ["유학생이 반쯤 돼요.", "About half are international students."], ["거의 다 같은 학교 학생이에요.", "Mostly students from the same school."]]] },
      { who: ["옆집 할머니", "The grandma next door"], fix: [["할머니는 고양이 밥그릇을 골목 안쪽으로 옮기기로 했다", "grandma moves the cat food bowl deeper into the alley"], ["음식물은 모두 따로 꽉 묶어 내기로 했다", "everyone ties up food waste tightly and separately"], ["내놓는 자리를 전봇대 옆 한 곳으로 정하기로 했다", "everyone uses one spot by the utility pole"]],
        q: [[["언제 가장 불편하세요?", "When is it most bothersome?"], 2, ["아침에 산책 나갈 때요. 길이 막혀서.", "On my morning walk. The path gets blocked."], ["여름 낮에요.", "Summer afternoons."]],
            [["봉지는 어떻게 돼 있어요?", "What do the bags look like?"], 0, ["아침에 보면 다 뜯겨 있어요.", "By morning they're all torn open."], ["멀쩡하긴 해요.", "They're intact."]]] }] }
  ];
  // 지금까지 들은 대답(asked: [[side, q], ...])과 맞는 속사정 후보
  function consistent(ci, side, truth, asked) {
    const qs = CASES[ci].side[side].q;
    return [0, 1, 2].filter(i => asked.filter(a => a[0] === side).every(([, q]) => (qs[q][1] === i) === (qs[q][1] === truth)));
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 19, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 18 && h() < 21);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const cap = () => ASKS + (S.cur?.friend ? 1 : 0);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const v = mix("md" + wk()), skip = v % 3, list = [0, 1, 2].filter(i => i !== skip);
      const cases = list.map((ci, k) => {
        const r = mix("md" + wk() + ":" + k), truth = [r % 3, (r >>> 4) % 3];
        // 조정안 넷: 정답, 한쪽만 맞음 둘, 둘 다 틀림 하나
        const oa = [1, 2].map(x => (truth[0] + x) % 3), ob = [1, 2].map(x => (truth[1] + x) % 3);
        const props = [[truth[0], truth[1]], [truth[0], ob[(r >>> 8) & 1]], [oa[(r >>> 9) & 1], truth[1]], [oa[(r >>> 10) & 1], ob[(r >>> 11) & 1]]];
        for (let i = 3; i > 0; i--) { const j = (r >>> (12 + i * 2)) % (i + 1); [props[i], props[j]] = [props[j], props[i]]; }
        return { ci, truth, props };
      });
      S.cur = { cases, i: 0, asked: [], stars: 0, friend };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function ask(side, q) {
      const c = S.cur; if (!c || c.asked.length >= cap() || !(side === 0 || side === 1) || !(q === 0 || q === 1) || c.asked.some(a => a[0] === side && a[1] === q)) return null;
      const z = c.cases[c.i], Q = CASES[z.ci].side[side].q[q], hit = Q[1] === z.truth[side];
      c.asked.push([side, q]); K.clock?.advance?.(10); save(); return { side, q, hit, text: hit ? Q[2] : Q[3] };
    }
    function propose(k) {
      const c = S.cur; if (!c) return null; const z = c.cases[c.i], p = z.props[k]; if (!p) return null;
      const got = (p[0] === z.truth[0] ? 1 : 0) + (p[1] === z.truth[1] ? 1 : 0);
      c.stars += got; c.i++; c.asked = []; K.clock?.advance?.(30);
      const res = { got, truth: z.truth, ci: z.ci };
      if (c.i >= c.cases.length) { res.end = finish(); return res; }
      save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.stars += c.stars;
      S.last = { day: d(), stars: c.stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.stars === 4 ? 3 : 2, "mediate");
      K.rpg?.addXP?.(30 + c.stars * 10, L("이웃 조정 모임", "Neighbor mediation"));
      K.emit("mediate", { stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }
    const propText = (ci, p) => { const C = CASES[ci]; return L(`${T(C.side[0].fix[p[0]])}, ${T(C.side[1].fix[p[1]])}.`, `${(x => x[0].toUpperCase() + x.slice(1))(T(C.side[0].fix[p[0]]))}, and ${T(C.side[1].fix[p[1]])}.`); };

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "mediate"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🕊️ 가양동 이웃 조정 모임", "🕊️ Gayang neighbor mediation")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const z = c.cases[c.i], C = CASES[z.ci];
        parts.push(el("p", "sub", L(`${c.i + 1}/${c.cases.length}건: ${T(C.t)}. 질문 ${c.asked.length}/${cap()}`, `Case ${c.i + 1}/${c.cases.length}: ${T(C.t)}. Questions ${c.asked.length}/${cap()}`)));
        const log = el("div", "letter");
        if (!c.asked.length) log.append(el("div", null, L("양쪽 다 화가 나 있다. 겉으로 하는 말 뒤에 저마다 사정이 있을 것이다. 질문으로 속사정을 찾아보자.", "Both sides are upset. Behind what they say, each has a reason. Find it with your questions.")));
        c.asked.forEach(([s, q]) => { const Q = C.side[s].q[q], hit = Q[1] === z.truth[s]; log.append(el("div", null, `${T(C.side[s].who)}: "${T(hit ? Q[2] : Q[3])}"`)); });
        parts.push(log);
        if (c.asked.length < cap()) {
          C.side.forEach((sd, s) => { const r = el("div", "row"); r.append(el("span", "sub", T(sd.who) + ": ")); sd.q.forEach((Q, q) => { if (c.asked.some(a => a[0] === s && a[1] === q)) return; const b = btn("❓ " + T(Q[0]), () => { if (ask(s, q)) open(); }); b.dataset.ask = s + ":" + q; r.append(b); }); parts.push(r); });
        }
        if (c.friend && c.asked.length === ASKS && c.asked.length < cap()) parts.push(el("p", "letter", L(`${nm(c.friend)}: "한 번만 더 물어보자. 내가 분위기 풀어 볼게."`, `${nm(c.friend)}: "Let's ask one more. I'll lighten the mood."`)));
        parts.push(el("p", "sub", L("조정안 고르기", "Choose a proposal")));
        const pr = el("div"); pr.style.cssText = "display:flex;flex-direction:column;gap:4px";
        z.props.forEach((p, k) => { const b = btn(propText(z.ci, p), () => {
          const res = propose(k); if (!res) return;
          note = res.got === 2 ? L("양쪽이 고개를 끄덕였다. 위아래, 옆집이 처음으로 같이 웃었다.", "Both sides nodded. For the first time, the neighbors laughed together.")
            : res.got ? L("한쪽은 풀렸는데, 다른 쪽은 아직 표정이 굳어 있다. 진짜 속사정은: ", "One side relaxed, the other still looks tense. The real reasons were: ") + propText(res.ci, res.truth)
            : L("둘 다 \"그게 문제가 아닌데요\" 했다. 진짜 속사정은: ", "Both said \"That's not the problem.\" The real reasons were: ") + propText(res.ci, res.truth);
          if (res.end) note += " " + L(`오늘 별 ${res.end.stars}개. 모임 반장님이 보리차를 따라 주셨다.`, `${res.end.stars} stars today. The group leader poured you barley tea.`);
          open();
        }); b.dataset.prop = k; b.style.textAlign = "left"; pr.append(b); });
        parts.push(pr);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`조정 ${S.n}번, 별 ${S.stars}개`, `${S.n} sessions, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 18~21시, 가양동 행정복지센터에서 이웃 조정 모임이 열려요. 대학생 봉사자를 찾는대요.", "Thursdays 18:00-21:00, the Gayang community center holds neighbor mediation sessions. They welcome student volunteers."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 조정은 끝났어요. 남의 사정을 듣는 건 생각보다 기운이 드는 일이다.", "This week's sessions are done. Listening to others' troubles takes more energy than you'd think."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("모임은 18~21시예요.", "Sessions run 18:00-21:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("용전 가양 동네로 가야 해요. 버스를 타 보세요.", "Head to Yongjeon-Gayang. Try the bus."))); return frame(parts); }
      parts.push(el("p", null, L("반장님: \"누가 옳은지 가리는 자리가 아니에요. 왜 그러는지 들어 보면 길이 보여요. 질문은 많지 않게.\"", "Group leader: \"We're not here to decide who's right. Hear why, and a way forward appears. Keep the questions few.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🕊️ 자리에 앉기", "🕊️ Take a seat"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🕊️", color: "#e0f2fe", t: L("이웃 조정 중", "Mediating neighbors"), m: L(`${S.cur.i + 1}/${S.cur.cases.length}건`, `Case ${S.cur.i + 1}/${S.cur.cases.length}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 21) return null;
      return { ic: "🕊️", color: "#e0f2fe", t: L("가양동 이웃 조정 모임", "Gayang neighbor mediation"), m: L("목 18~21시, 용전 가양", "Thu 18:00-21:00, Yongjeon-Gayang"), go: open, later: h() < 16 };
    });
    K.mediate = { open, start, ask, propose, cur, CASES, consistent, get state() { return S; } };
  });
})();
