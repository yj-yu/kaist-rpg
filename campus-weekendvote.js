/* campus-weekendvote.js: 🗳️ 단톡방 주말 투표. 친한 사이 이상 친구가 셋 넘으면 목, 금요일(12~22시)에 친구들 단톡방에 주말 모임 투표가 올라온다.
   - 후보 셋(노래방, 볼링, 캠핑(철 맞을 때), 보드게임 카페, 네 컷 사진, 영화, 원도심 산책(다 찍기 전) 가운데). 친구마다 한 표씩 던지고 한마디 한다(id와 주로 섞음).
   - 마지막 한 표는 나. 고른 후보에 표를 던진 친구는 +2. 한 표뿐이던 후보를 고르면 그 친구는 +4("내 의견이 처음 뽑혔어").
   - 토, 일요일 안에 그 놀거리를 투표한 친구 하나 이상과 하면 모임 성사: 함께한 친구 +3, XP 40. 못 하면 단톡방이 조용해질 뿐(벌 없음).
   - 한 주에 한 번.
   이벤트 weekendVote {pick, ids, under}, weekendMeetup {pick, ids}
   API: KRPG.weekendVote = {open(), post(), vote(pick), cur, state}  저장 "kaist.weekendvote.v1"  끄기 ?weekendvote=0, 시험 ?votenow=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]weekendvote=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.weekendvote.v1", NOW = /[?&]votenow=1\b/.test(location.search);
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // id, 아이콘, 이름, 이벤트, 함께한 사람, 있는지, 한마디 둘
  const OPTS = {
    karaoke: ["🎤", ["유성 노래방", "Yuseong karaoke"], "karaoke", e => e.ids || [], () => !!K.karaoke, [["스트레스 풀 땐 노래방이지.", "Karaoke is how you blow off steam."], ["내 18번 들려줄 때가 됐어.", "Time you heard my signature song."]]],
    bowl: ["🎳", ["용전 볼링", "Yongjeon bowling"], "bowling", e => e.ids || [], () => !!K.bowling, [["지난번 진 거 갚아야 돼.", "I owe someone a rematch."], ["볼링화 신으면 사람이 달라져.", "I become someone else in bowling shoes."]]],
    camp: ["🏕️", ["대덕 캠핑", "Daedeok camping"], "campTrip", e => e.ids || [], () => !!K.camping?.season?.(), [["별 보러 가자. 진짜로.", "Let's go see the stars. For real."], ["모닥불 앞에서만 나오는 얘기가 있어.", "Some talks only happen by a campfire."]]],
    dice: ["🎲", ["월평 보드게임", "Wolpyeong board games"], "diceCafe", e => e.ids || [], () => !!K.diceCafe, [["머리 쓰는 게 제일 재밌어.", "Brain games are the most fun."], ["이번엔 주사위가 내 편일 거야.", "The dice are on my side this time."]]],
    booth: ["📷", ["둔산 네 컷 사진", "Dunsan photo booth"], "photoBooth", e => e.ids || [], () => !!K.photoBooth, [["우리 단체 사진 하나도 없잖아.", "We don't have a single group photo."], ["새 소품 들어왔대. 머리띠.", "They got new props. Headbands."]]],
    movie: ["🎬", ["둔산 영화관", "Dunsan cinema"], "movie", e => [e.mate], () => !!K.movie, [["요즘 볼 만한 거 많대.", "Apparently there's a lot worth watching."], ["팝콘은 큰 걸로.", "Large popcorn, obviously."]]],
    walk: ["🏛️", ["원도심 산책", "Old downtown walk"], "heritageStamp", e => [e.mate], () => !!K.heritageWalk && !K.heritageWalk.state.done, [["옛 도청 앞 계단에 앉아 보고 싶어.", "I want to sit on the old provincial office steps."], ["걷는 게 제일 좋아. 돈도 안 들고.", "Walking is the best. And it's free."]]]
  };
  let S = { wk: -1, cur: null, n: 0, met: 0, under: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 4;
    const week = () => Math.floor((d() + 1) / 7);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    // 이번 주 토요일, 일요일 날짜(게임 day). 일요일은 0, 토요일은 6.
    const satOf = () => d() + ((6 - wd() + 7) % 7);

    function post() {
      if (S.cur || (!NOW && (S.wk === week() || !(wd() === 4 || wd() === 5) || h() < 12 || h() >= 22))) return null;
      const fs = friends(); if (fs.length < 3) return null;
      const w = week(), voters = fs.slice().sort((a, b) => mix(w + ":wv:" + a) - mix(w + ":wv:" + b)).slice(0, 4);
      const pool = Object.keys(OPTS).filter(k => OPTS[k][4]()); if (pool.length < 3) return null;
      const opts = pool.sort((a, b) => mix(w + ":wo:" + a) - mix(w + ":wo:" + b)).slice(0, 3);
      const votes = {}; voters.forEach((id, i) => { votes[id] = opts[i < 3 ? i : mix(w + ":vv:" + id) % 3]; }); // 셋은 서로 다르게, 넷째는 아무 데나
      const sat = satOf();
      S.cur = { wk: w, opts, votes, pick: null, from: sat, until: sat + 1, done: 0 }; S.wk = w; S.n++; save();
      K.toast?.(L(`🗳️ 단톡방: "이번 주말 뭐 할래? 투표 ㄱㄱ" (${voters.length}명 투표함)`, `🗳️ Group chat: "What are we doing this weekend? Vote!" (${voters.length} voted)`), true);
      K.emit("weekendPoll", { opts, voters });
      return S.cur;
    }
    function tally(c) { const t = {}; for (const k of c.opts) t[k] = Object.keys(c.votes).filter(id => c.votes[id] === k); return t; }
    function vote(pick) {
      const c = S.cur; if (!c || c.pick || !c.opts.includes(pick)) return null;
      const t = tally(c), ids = t[pick], under = ids.length === 1 && Math.max(...c.opts.map(k => t[k].length)) > 1;
      c.pick = pick; if (under) S.under++; save();
      for (const id of ids) K.bonds?.add?.(id, under ? 4 : 2, "weekendvote");
      K.emit("weekendVote", { pick, ids, under });
      return { pick, ids, under };
    }
    for (const k of Object.keys(OPTS)) K.on(OPTS[k][2], e => {
      const c = S.cur; if (!c || c.pick !== k || c.done || !e) return;
      if (!NOW && (d() < c.from || d() > c.until)) return;
      const voters = Object.keys(c.votes), came = [].concat(OPTS[k][3](e) || []).filter(id => voters.includes(id));
      if (!came.length) return;
      c.done = 1; S.met++; S.cur = null; save();
      for (const id of came) K.bonds?.add?.(id, 3, "weekendvote");
      K.rpg?.addXP?.(40, L("주말 모임", "Weekend meetup"));
      K.toast?.(L(`🗳️ 주말 모임 성사! ${came.map(nm).join(", ")} 우정 +3`, `🗳️ Weekend plan happened! ${came.map(nm).join(", ")} +3 friendship`), true);
      K.emit("weekendMeetup", { pick: k, ids: came });
    });
    let lastT = -1;
    K.onFrame?.(() => {
      const t = d() * 100 + h(); if (t === lastT) return; lastT = t;
      const c = S.cur; if (c && d() > c.until) { S.cur = null; save(); return; }
      if (!c && !NOW) post();
    });

    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null;
      if (!c.pick) return { ic: "🗳️", color: "#9d4edd", t: L("단톡방 주말 투표, 내 표가 남았다", "Weekend poll: my vote is left"), m: L("투표하기", "Vote"), go: () => open() };
      const o = OPTS[c.pick];
      return { ic: o[0], color: "#9d4edd", t: L(`주말 모임: ${P(o[1])}`, `Weekend plan: ${P(o[1])}`), m: d() < c.from ? L(`토요일에 투표한 친구와 같이`, `On Saturday, with a friend who voted`) : L("오늘 투표한 친구와 같이", "Today, with a friend who voted"), later: d() < c.from };
    });

    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "weekendvote"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🗳️ 단톡방 주말 투표", "🗳️ Weekend poll"))], c = S.cur;
      if (last) parts.push(last);
      else if (!c) parts.push(el("p", null, L(`목, 금요일에 친구들이 주말 투표를 올려요. 모임 성사 ${S.met}번`, `Friends post a weekend poll on Thursdays and Fridays. Meetups so far: ${S.met}`)));
      else {
        const t = tally(c);
        const said = {};
        for (const id of Object.keys(c.votes)) { const k = c.votes[id], o = OPTS[k], j = (mix(c.wk + ":say:" + k) + (said[k] = (said[k] ?? -1) + 1)) % 2; parts.push(el("p", "sub", `${emo(id)} ${nm(id)}: ${o[0]} "${said[k] > 1 ? L("나도 찬성!", "Same here!") : P(o[5][j])}"`)); }
        if (c.pick) parts.push(el("p", "say", L(`정해졌다: ${P(OPTS[c.pick][1])}. 토, 일요일에 투표한 친구와 같이 가요.`, `Decided: ${P(OPTS[c.pick][1])}. Go with a friend who voted, Saturday or Sunday.`)));
        else for (const k of c.opts) { const o = OPTS[k]; const b = btn(`${o[0]} ${P(o[1])}  ${"●".repeat(t[k].length)}`, () => { const r = vote(k); if (!r) return; const p = el("div"); p.id = "weekendvote-done"; p.append(el("p", "say", r.under ? L(`${nm(r.ids[0])}: "헐, 내 의견이 처음으로 뽑혔어. 고마워!"`, `${nm(r.ids[0])}: "Whoa, my idea finally won. Thanks!"`) : L(`단톡방: "${P(o[1])} 확정! 토요일에 보자."`, `Group chat: "${P(o[1])} it is! See you Saturday."`))); open(p); }); b.dataset.pick = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.weekendVote = { open, post, vote, get cur() { return S.cur; }, get state() { return S; } };
  });
})();
