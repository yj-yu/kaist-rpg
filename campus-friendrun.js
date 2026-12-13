/* campus-friendrun.js: 🏃 친구의 10km 도전. 친한 친구(우정 2+, 팝업 카페 친구와 다른 사람)가 "갑천 강변 달리기 대회(지어낸 대회) 10km를 끝까지 달려 보고 싶다"고 한다(서른닷새 뒤부터).
   1) 같이 연습: 월평 갈마 갑천 산책로(260m)에서 새벽 6~8시나 저녁 19~21시, 서로 다른 날 세 번. 연습마다 친구 상태 둘에 알맞은 말을 고른다.
   2) 대회 날: 연습을 마친 다음 일요일 8~11시 도안 관저. 3km, 7km, 9km 지점에서 응원을 고른다.
   - 기록 = 70분에서 맞힌 것마다 2분 빠름(52~70분). 끝나면 우정 +6, 60분 안이면 +3 더, 완주 메달(가방), 칭호. 한 번 있는 이야기.
   이벤트 runAsk {id}, runTrain {id, n, hits}, runRace {id, ids, time, hits, n}
   API: KRPG.friendRun = {open(), offer(), accept(), train(picks), race(picks), state}  저장 "kaist.friendrun.v1"  끄기 ?friendrun=0, 시험 ?runany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]friendrun=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.friendrun.v1", ANY = /[?&]runany=1\b/.test(location.search), TRAIN = "wolpyeong-galma", RACE = "doan-gwanjeo";
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 연습 때 친구 상태, 고를 말 셋(0번이 알맞음)
  const STATE = [
    [["😮‍💨", "\"헉헉, 숨이 너무 차.\"", "\"I'm so out of breath.\""], [["말할 수 있을 만큼만 천천히 가자", "Slow down to a pace where we can talk"], ["조금만 더 빨리 가 보자", "Let's push a little faster"], ["멈추고 오늘은 접자", "Stop and call it a day"]]],
    [["🦵", "\"다리가 돌덩이 같아.\"", "\"My legs feel like stone.\""], [["보폭을 줄이고 팔을 흔들어 봐", "Shorten your stride and swing your arms"], ["보폭을 크게 늘려 봐", "Take bigger strides"], ["다리에 힘을 꽉 줘", "Tense your legs hard"]]],
    [["😑", "\"지루해. 아직 반도 안 왔어?\"", "\"I'm bored. Aren't we even halfway?\""], [["다음 가로등까지 누가 먼저 가나 내기하자", "Race you to the next streetlight"], ["거리 얘기는 하지 말자", "Let's not talk about distance"], ["시계를 자주 보자", "Let's check the watch more"]]],
    [["😣", "\"옆구리가 결려.\"", "\"I've got a side stitch.\""], [["숨을 길게 내쉬면서 속도를 늦춰", "Breathe out long and ease off"], ["물을 벌컥벌컥 마셔", "Gulp down some water"], ["참고 그냥 뛰어", "Just tough it out"]]],
    [["🥶", "\"아침이라 몸이 안 풀렸어.\"", "\"It's early and I'm stiff.\""], [["걷기부터 천천히 몸을 데우자", "Warm up with a walk first"], ["바로 전력으로 뛰자", "Sprint right away"], ["스트레칭은 건너뛰자", "Skip the stretching"]]]
  ];
  const CHEER = [
    [["😬", "표정이 굳어 있다. 긴장한 모양이다.", "Their face is stiff. Nerves, probably."], [["웃긴 응원판을 흔들기", "Wave a silly cheer sign"], ["\"더 빨리!\" 외치기", "Shout \"Faster!\""], ["조용히 지켜보기", "Watch quietly"]]],
    [["🐢", "속도가 눈에 띄게 떨어졌다.", "Their pace has dropped noticeably."], [["물을 건네고 몇 걸음 같이 뛰기", "Hand over water and run a few steps beside them"], ["기록표를 보여 주기", "Show them the split times"], ["\"괜찮아, 걸어도 돼\" 하기", "Say \"It's fine, you can walk\""]]],
    [["🔥", "마지막 1km. 얼굴이 빨갛다.", "The last kilometer. Their face is red."], [["이름을 크게 부르기", "Shout their name as loud as you can"], ["휴대폰으로 찍기만 하기", "Just film it"], ["결승선으로 먼저 가 있기", "Head to the finish line first"]]]
  ];
  let S = { id: null, step: 0, train: [], last: -1, trainDay: -1, hits: 0, done: 0, time: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 7, wd = () => K.clock?.calendar?.weekday ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const close2 = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id).filter(id => id !== K.popupCafe?.state?.id && id !== K.citySong?.state?.id);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const nearHood = id => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const trainOpen = () => ANY || (h() >= 6 && h() < 8) || (h() >= 19 && h() < 21);
    const raceOpen = () => ANY || (wd() === 0 && h() >= 8 && h() < 11 && d() > S.trainDay);
    const states = n => STATE.map((_, i) => i).sort((a, b) => mix(S.id + ":rs:" + n + ":" + a) - mix(S.id + ":rs:" + n + ":" + b)).slice(0, 2);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.run_medal) K.bag.ITEMS.run_medal = { ic: "🏅", n: ["친구와 받은 완주 메달", "Finisher medal (with a friend)"], price: 0, buff: 10, d: ["친구가 결승선에서 목에 걸어 준 메달. 보면 10분 동안 XP +10%.", "The medal your friend hung around your neck at the finish. +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.id || S.done) return false;
      const fs = close2(); if (!fs.length || (!ANY && d() < 35)) return false;
      S.id = fs[mix(d() + ":runwho") % fs.length]; S.step = 0; save();
      K.emit("runAsk", { id: S.id });
      K.toast?.(`🏃 ${emo(S.id)} ` + L(`${nm(S.id)}: "나 부탁 하나만 해도 돼?"`, `${nm(S.id)}: "Can I ask you a favor?"`), true);
      return true;
    }
    function accept() { if (!S.id || S.step !== 0) return false; S.step = 1; save(); return true; }
    function train(picks) {
      if (S.step !== 1 || !trainOpen() || !nearHood(TRAIN) || (!ANY && S.last === d()) || !Array.isArray(picks) || picks.length !== 2) return null;
      const hits = picks.filter(p => p === 0).length;
      S.train.push(hits); S.hits += hits; S.last = d();
      if (S.train.length >= 3) { S.step = 2; S.trainDay = d(); }
      save();
      K.bonds?.add?.(S.id, 1, "friendrun");
      K.life?.add?.("energy", -15); K.life?.add?.("fun", 6); K.clock?.advance?.(60);
      K.rpg?.addXP?.(20 + hits * 5, L("같이 달리기 연습", "Running practice together"));
      K.emit("runTrain", { id: S.id, n: S.train.length, hits });
      return { hits, n: S.train.length };
    }
    function race(picks) {
      if (S.step !== 2 || !raceOpen() || !nearHood(RACE) || !Array.isArray(picks) || picks.length !== 3) return null;
      const ch = picks.filter(p => p === 0).length, all = S.hits + ch, time = 70 - all * 2;
      S.time = time; S.done = 1; S.step = 3; save();
      K.bonds?.add?.(S.id, 6 + (time < 60 ? 3 : 0), "friendrun");
      reg(); K.bag?.add?.("run_medal", 1);
      K.rpg?.addXP?.(120 + all * 5, L("친구의 10km 완주", "Friend's 10K finish"));
      K.life?.add?.("social", 20); K.clock?.advance?.(150);
      K.emit("runRace", { id: S.id, ids: [S.id], time, hits: all, n: 1 });
      return { time, ch, all };
    }
    K.onFrame?.(() => { if (!S.id && !S.done && (ANY || (d() >= 35 && h() >= 9 && h() < 21 && d() % 4 === 1))) offer(); });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!S.id || S.done) return null;
      const n = nm(S.id), go = () => open();
      if (S.step === 0) return { ic: "🏃", color: "#6a994e", t: L(`${n}의 부탁 듣기`, `Hear ${n}'s favor`), m: L("눌러서 듣기", "Tap to listen"), go };
      if (S.step === 1) { const q = (K.transit?.places?.() || []).find(p => p.id === TRAIN); return { ic: "🏃", color: "#6a994e", t: L(`달리기 연습 ${S.train.length}/3, ${n}`, `Running practice with ${n} ${S.train.length}/3`), m: L(`${pname(TRAIN)} 갑천 산책로, 6~8시나 19~21시`, `Gapcheon path in ${pname(TRAIN)}, 6-8 or 19-21`), x: q?.x, z: q?.z, place: pname(TRAIN), go: trainOpen() && nearHood(TRAIN) ? go : undefined, later: !trainOpen() }; }
      if (S.step === 2) { const q = (K.transit?.places?.() || []).find(p => p.id === RACE); return { ic: "🏅", color: "#6a994e", t: L(`${n}의 10km 대회 응원`, `Cheer ${n} at the 10K`), m: L(`${pname(RACE)}, 일요일 8~11시`, `${pname(RACE)}, Sunday 8:00-11:00`), x: q?.x, z: q?.z, place: pname(RACE), go: raceOpen() && nearHood(RACE) ? go : undefined }; }
      return null;
    });
    let dialog = null, picks = [];
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "friendrun"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🏃 친구의 10km 도전", "🏃 A friend's 10K challenge"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => { picks = []; dialog.close(); })); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      const add = (tag, cls, txt) => parts.push(el(tag, cls, txt));
      if (last) { parts.push(last); return fin(); }
      if (!S.id) { add("p", null, L("아직 아무 부탁도 없다.", "No favors asked yet.")); return fin(); }
      const n = nm(S.id), e = emo(S.id);
      if (S.done) { add("p", "say", L(`${e} ${n}, 10km 완주 ${S.time}분. 메달은 아직 가방에 있다.`, `${e} ${n} finished the 10K in ${S.time} minutes. The medal is still in your bag.`)); return fin(); }
      if (S.step === 0) {
        add("p", "say", L(`${e} ${n}: "갑천 강변 달리기 대회 10km에 나가 보려고. 근데 혼자선 자꾸 포기할 것 같아. 같이 연습해 줄래?"`, `${e} ${n}: "I want to run the 10K at the Gapcheon riverside race. But alone I'll keep quitting. Will you train with me?"`));
        const b = btn(L("👟 좋아, 같이 뛰자", "👟 Sure, let's run together"), () => { accept(); open(el("p", "say", L(`${n}, 운동화 끈을 두 번 묶었다. 갑천 산책로에서 보자.`, `${n} double-knots their shoelaces. See you on the Gapcheon path.`))); });
        b.id = "friendrun-yes"; parts.push(b); return fin();
      }
      const cards = (list, idx, label, done) => {
        const cu = list[idx[picks.length]];
        add("p", "sub", label);
        add("p", "say", `${cu[0][0]} ${L(cu[0][1], cu[0][2])}`);
        const sh = mix(S.id + ":" + list.length + ":" + idx[picks.length] + ":" + picks.length) % 3;
        for (let j = 0; j < 3; j++) { const k = (j + sh) % 3; const b = btn(P(cu[1][k]), () => { picks = [...picks, k]; if (picks.length < idx.length) return open(); const ps = picks; picks = []; done(ps); }); b.dataset.pick = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      };
      if (S.step === 1) {
        if (!trainOpen() || !nearHood(TRAIN) || (!ANY && S.last === d())) { add("p", null, L(`연습 ${S.train.length}/3. ${pname(TRAIN)} 갑천 산책로에서 새벽 6~8시나 저녁 19~21시, 하루 한 번.`, `Practice ${S.train.length}/3. Gapcheon path in ${pname(TRAIN)}, 6-8 a.m. or 7-9 p.m., once a day.`)); return fin(); }
        cards(STATE, states(S.train.length), L(`연습 ${S.train.length + 1}/3, ${picks.length + 1}/2`, `Practice ${S.train.length + 1}/3, ${picks.length + 1}/2`), ps => {
          const r = train(ps); if (!r) return open();
          const p = el("p", "say", r.hits === 2 ? L(`${n}: "오늘은 끝까지 갔다! 네 말 듣고 뛰니까 덜 힘들어."`, `${n}: "Made it all the way today! It's easier when I listen to you."`) : L(`${n}: "휴, 오늘은 좀 힘들었다. 그래도 나왔으니까 됐지?"`, `${n}: "Phew, tough one today. But showing up counts, right?"`));
          p.id = "friendrun-train"; open(p);
        });
        return fin();
      }
      if (S.step === 2) {
        if (!raceOpen() || !nearHood(RACE)) { add("p", null, L(`연습 끝! 대회는 다음 일요일 8~11시, ${pname(RACE)}.`, `Training done! Race day is next Sunday 8:00-11:00 in ${pname(RACE)}.`)); return fin(); }
        if (!picks.length) add("p", "say", L(`출발 총소리. ${e} ${n}, 인파 속으로 사라졌다.`, `The starting gun. ${e} ${n} disappears into the crowd.`));
        cards(CHEER, [0, 1, 2], L(`${["3km", "7km", "9km"][picks.length]} 지점`, `${["3km", "7km", "9km"][picks.length]} mark`), ps => {
          const r = race(ps); if (!r) return open();
          const p = el("div"); p.id = "friendrun-done";
          p.append(el("p", "say", L(`결승선! 기록 ${r.time}분.`, `Finish line! ${r.time} minutes.`)));
          p.append(el("p", "say", L(`${e} ${n}: "나 진짜 해냈어. 이거, 너도 하나 받아." 메달 하나를 내 목에 걸어 줬다.`, `${e} ${n}: "I actually did it. Here, you get one too." They hang a medal around your neck.`)));
          open(p);
        });
        return fin();
      }
      fin();
    }
    K.friendRun = { open, offer, accept, train, race, get state() { return S; } };
  });
})();
