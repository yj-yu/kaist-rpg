/* campus-cheer.js: 📣 친구의 큰 날 응원 가기. 열흘에 한 번꼴로 친한 친구(우정 2단계 이상)가 시내에서 큰일을 앞두고 "보러 와 줄래?" 한다.
   - 큰일 다섯 가지: 피아노 발표회(대흥 15~17시), 로봇 경진대회(도룡 13~16시), 갑천 하프 마라톤(월평 9~12시), 소극장 연극(대흥 19~21시), 학회 포스터 발표(도룡 10~13시).
     이틀 뒤 그 시각에 그 동네(260m)에 가면 응원 장면이 열린다. 꽃다발(10,000원)을 사 갈 수 있다.
   - 장면 셋: 시작 전 떨고 있는 친구에게 한마디, 하는 도중 지켜보는 법, 끝난 뒤 한마디(결과는 잘될 때도 아쉬울 때도 있다). 대답 순서는 섞인다.
   - 우정 +5, 좋은 대답마다 +1, 꽃다발 +2. 못 가면 친구가 서운해한다(-2).
   이벤트 cheerAsk {id, kind, day}, cheer {id, kind, score, flowers, won}
   API: KRPG.cheer = {open(), ask(id, kind), go(flowers), answer(i), KINDS, state, run}  저장 "kaist.cheer.v1"  끄기 ?cheer=0, 시험 ?cheerany=1(날짜, 자리, 시각 무시, 바로 부탁) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cheer=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.cheer.v1", ANY = /[?&]cheerany=1\b/.test(location.search), EVERY = 10, FLOWERS = 10000;
  // [아이콘, 이름, 동네, 시작, 끝, 도중 장면 [상황, 대답 셋 [글, 좋은가]]]
  const KINDS = {
    recital: ["🎹", ["피아노 발표회", "piano recital"], "daeheung-eunhaeng-seonhwa", 15, 17, [["곡 한가운데 긴 쉼표. 홀 안이 조용해진다.", "A long rest in the middle of the piece. The hall goes quiet."], [[["숨죽이고 다음 음을 기다린다", "Hold your breath and wait for the next note"], 1], [["끝난 줄 알고 박수를 친다", "Assume it's over and start clapping"], 0], [["사진을 찍으려고 휴대폰을 든다", "Raise your phone for a photo"], 0]]]],
    robot: ["🤖", ["로봇 경진대회", "robot contest"], "doryong-sinseong", 13, 16, [["친구 팀 로봇이 경기장 한가운데서 멈췄다. 팀원들이 노트북을 두드린다.", "Your friend's robot freezes mid-arena. The team is hammering at a laptop."], [[["팀 이름을 크게 부르며 응원한다", "Shout the team name and cheer them on"], 1], [["\"망했다\" 하고 한숨을 쉰다", "Sigh and mutter \"it's over\""], 0], [["다른 팀 경기를 보러 간다", "Wander off to watch another match"], 0]]]],
    marathon: ["🏃", ["갑천 하프 마라톤", "Gapcheon half marathon"], "wolpyeong-galma", 9, 12, [["15km 지점, 친구가 지친 얼굴로 다가온다.", "At the 15km mark, your friend comes up looking exhausted."], [[["물컵을 내밀며 \"끝까지!\" 하고 외친다", "Hold out a cup of water and yell \"All the way!\""], 1], [["주로로 뛰어들어 같이 달린다", "Jump onto the course and run alongside"], 0], [["지나가고 나서야 이름을 부른다", "Only call their name after they've passed"], 0]]]],
    play: ["🎭", ["소극장 연극", "small-theater play"], "daeheung-eunhaeng-seonhwa", 19, 21, [["친구의 긴 대사가 시작됐다. 객석이 숨을 죽인다.", "Your friend's long monologue begins. The audience holds its breath."], [[["조용히 집중해서 본다", "Watch quietly and take it in"], 1], [["반가워서 이름을 부른다", "Call out their name, too excited to help it"], 0], [["진동이 울린 휴대폰을 확인한다", "Check your buzzing phone"], 0]]]],
    poster: ["📜", ["학회 포스터 발표", "conference poster session"], "doryong-sinseong", 10, 13, [["심사위원이 친구 포스터 앞에서 까다로운 질문을 던진다.", "A judge stops at your friend's poster and asks a tough question."], [[["뒤에서 조용히 고개를 끄덕여 준다", "Nod quietly from behind to keep them steady"], 1], [["친구 대신 대답해 준다", "Jump in and answer for them"], 0], [["찰칵 소리 나게 사진을 찍는다", "Snap a photo, shutter sound and all"], 0]]]]
  };
  const KK = Object.keys(KINDS);
  const BEFORE = [["시작 전, 친구가 손을 떨고 있다. \"나 망하면 어떡하지?\"", "Before it starts, your friend's hands are shaking. \"What if I blow it?\""], [[["\"하던 대로만 해. 실수해도 아무도 몰라.\"", "\"Just do what you practiced. Nobody notices small slips.\""], 1], [["\"떨지 마. 떨면 진짜 망해.\"", "\"Don't be nervous. Nerves will ruin it.\""], 0], [["\"나 이따 약속 있어서 금방 가야 해.\"", "\"I've got plans later, so I can't stay long.\""], 0]]];
  const AFTER_WIN = [["끝났다! 친구가 상기된 얼굴로 뛰어온다. 결과가 좋다.", "It's over! Your friend runs over, flushed. It went great."], [[["\"오늘 네가 제일 멋있었어.\"", "\"You were the best one up there today.\""], 1], [["\"생각보다 잘했네?\"", "\"Better than I expected?\""], 0], [["\"이제 밥 사야겠다, 그치?\"", "\"Guess you're buying dinner now, right?\""], 0]]];
  const AFTER_LOSE = [["끝났다. 친구가 웃으려고 애쓴다. 결과는 아쉽다.", "It's over. Your friend is trying to smile. It didn't quite go their way."], [[["\"끝까지 해낸 게 대단해. 떡볶이 먹으러 가자.\"", "\"Finishing it was the hard part. Let's go get tteokbokki.\""], 1], [["\"그 부분만 아니었으면 됐는데.\"", "\"If it weren't for that one part...\""], 0], [["\"다음엔 잘하겠지 뭐.\"", "\"Eh, you'll do better next time.\""], 0]]];
  let S = { cur: null, last: -99, n: 0, missed: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const close2 = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const near = id => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const inTime = c => ANY || (d() === c.day && h() >= KINDS[c.kind][3] && h() < KINDS[c.kind][4]);
    const hrs = k => `${KINDS[k][3]}~${KINDS[k][4]}`;
    function ask(id, kind) {
      if (S.cur) return null;
      const fs = close2(); id = id && fs.includes(id) ? id : fs[mix("cheer:" + d()) % (fs.length || 1)];
      if (!id) return null;
      kind = KINDS[kind] ? kind : KK[mix("ck:" + id + ":" + d()) % KK.length];
      S.cur = { id, kind, day: ANY ? d() : d() + 2, won: mix("cw:" + id + ":" + d()) % 3 !== 0 }; S.last = d(); save();
      const k = KINDS[kind];
      K.toast?.(`${k[0]} ${nm(id)}: ` + L(`"모레 ${P(k[1])} 있어. ${hrs(kind)}시, ${pname(k[2])}. 보러 와 줄래?"`, `"My ${P(k[1])} is the day after tomorrow, ${hrs(kind)}h near ${pname(k[2])}. Will you come?"`), true);
      K.emit("cheerAsk", { id, kind, day: S.cur.day });
      return S.cur;
    }
    let R = null;
    function go(flowers) {
      const c = S.cur; if (!c || R || !near(KINDS[c.kind][2]) || !inTime(c)) return null;
      if (flowers && !ANY && K.wallet && !K.wallet.spend?.(FLOWERS, L("꽃다발", "Bouquet"))) flowers = false;
      R = { flowers: !!flowers, ans: [] };
      return R;
    }
    const scenes = () => { const c = S.cur; return [BEFORE, KINDS[c.kind][5], c.won ? AFTER_WIN : AFTER_LOSE]; };
    function answer(i) {
      if (!R || !S.cur) return null;
      const sc = scenes()[R.ans.length], a = sc?.[1]?.[i]; if (!a) return null;
      R.ans.push(a[1]);
      if (R.ans.length < 3) return { good: !!a[1] };
      return { good: !!a[1], end: finish() };
    }
    function finish() {
      const c = S.cur, r = R; R = null; S.cur = null;
      const score = r.ans.reduce((x, y) => x + y, 0), n = 5 + score + (r.flowers ? 2 : 0);
      K.bonds?.add?.(c.id, n, "cheer");
      S.n++; save();
      K.clock?.advance?.(120);
      K.life?.add?.("social", 25); K.life?.add?.("fun", 10);
      K.rpg?.addXP?.(30 + score * 5, L("친구 응원", "Cheering a friend"));
      const ev = { id: c.id, kind: c.kind, score, flowers: r.flowers, won: c.won, bond: n };
      K.emit("cheer", ev);
      return ev;
    }
    let acc = 0;
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 4000) return; acc = now;
      const c = S.cur;
      if (c && !ANY && (d() > c.day || (!R && d() === c.day && h() >= KINDS[c.kind][4]))) {
        S.cur = null; R = null; S.missed++; save(); K.bonds?.add?.(c.id, -2, "cheerMiss");
        K.toast?.(`${KINDS[c.kind][0]} ${nm(c.id)}: ` + L("\"바빴구나. 괜찮아, 다음엔 꼭 와.\"", "\"You must've been busy. It's fine, come next time.\""));
        return;
      }
      if (c || K.finale?.active || d() - S.last < EVERY) return;
      const x = h(); if (x < 9 || x >= 21) return;
      if (!close2().length || (!ANY && Math.random() > 0.04)) return;
      ask();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null; const k = KINDS[c.kind], q = (K.transit?.places?.() || []).find(p => p.id === k[2]);
      const when = c.day > d() ? L(`${c.day - d()}일 뒤`, `in ${c.day - d()} day(s)`) : L("오늘", "today");
      return { ic: k[0], color: "#e07a5f", t: L(`${nm(c.id)}의 ${P(k[1])} 응원`, `Cheer at ${nm(c.id)}'s ${P(k[1])}`), m: L(`${when} ${hrs(c.kind)}시, ${pname(k[2])}`, `${when} ${hrs(c.kind)}h, ${pname(k[2])}`), x: q?.x, z: q?.z, place: pname(k[2]), go: near(k[2]) && inTime(c) ? () => open() : undefined };
    });
    // 화면
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "cheer"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const c = S.cur, k = c && KINDS[c.kind];
      const parts = [el("h2", null, c ? `${k[0]} ${L(`${nm(c.id)}의 ${P(k[1])}`, `${nm(c.id)}'s ${P(k[1])}`)}` : L("📣 친구 응원", "📣 Cheering friends"))];
      if (last) parts.push(last);
      if (!c) { parts.push(el("p", null, L(`친한 친구가 큰일을 앞두면 보러 와 달라고 연락해요. 지금까지 ${S.n}번 응원했어요.`, `Close friends will ask you to come when they have a big day. You've cheered ${S.n} times.`))); return frame(parts); }
      if (R) {
        const sc = scenes()[R.ans.length];
        parts.push(el("p", "sub", `${R.ans.length + 1}/3`), el("p", null, P(sc[0])));
        const ord = [0, 1, 2], rr = mix(d() + ":cheer:" + R.ans.length + c.id);
        for (let i = 2; i > 0; i--) { const j = (rr >>> (i * 4)) % (i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
        for (const i of ord) { const b = btn(P(sc[1][i][0]), () => { const r = answer(i); if (!r) return; if (r.end) return done(r.end); open(el("p", "say", r.good ? L(`${nm(c.id)}의 어깨가 조금 풀린다.`, `${nm(c.id)}'s shoulders loosen a little.`) : L(`${nm(c.id)}의 표정이 살짝 굳는다.`, `${nm(c.id)}'s face tightens a little.`))); }); b.dataset.ans = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
        return frame(parts);
      }
      if (!near(k[2]) || !inTime(c)) { parts.push(el("p", null, L(`${c.day > d() ? `${c.day - d()}일 뒤` : "오늘"} ${hrs(c.kind)}시, ${pname(k[2])}에서 열려요.`, `${c.day > d() ? `In ${c.day - d()} day(s)` : "Today"}, ${hrs(c.kind)}h near ${pname(k[2])}.`))); return frame(parts); }
      parts.push(el("p", null, L(`${nm(c.id)}의 눈이 나를 찾았다. 손을 흔드는 얼굴이 긴장돼 보인다.`, `${nm(c.id)} spots you and waves. They look nervous.`)));
      const b1 = btn(L(`💐 꽃다발 사서 들어가기 (${K.wallet?.won?.(FLOWERS) || FLOWERS})`, `💐 Buy a bouquet and go in (${K.wallet?.won?.(FLOWERS) || FLOWERS})`), () => { if (go(true)) open(); }); b1.dataset.go = "flowers";
      const b2 = btn(L("그냥 들어가기", "Just go in"), () => { if (go(false)) open(); }); b2.dataset.go = "plain";
      parts.push(b1, b2);
      frame(parts);
    }
    function done(e) {
      const p = el("div");
      p.append(el("p", "say", e.won ? L(`${nm(e.id)}: "네가 와 줘서 더 잘된 것 같아."`, `${nm(e.id)}: "I think it went better because you came."`) : L(`${nm(e.id)}: "아쉽지만, 네가 와 줘서 괜찮아."`, `${nm(e.id)}: "It stings, but you being here makes it okay."`)));
      if (e.flowers) p.append(el("p", "sub", L("꽃다발을 받은 친구가 사진을 몇 장이나 찍었다.", "Your friend took a dozen photos of the bouquet.")));
      p.append(el("p", "sub", L(`우정 +${e.bond}`, `+${e.bond} friendship`)));
      p.id = "cheer-done";
      open(p);
    }
    K.cheer = { open, ask, go, answer, KINDS, BEFORE, AFTER_WIN, AFTER_LOSE, get state() { return S; }, get run() { return R; } };
  });
})();
