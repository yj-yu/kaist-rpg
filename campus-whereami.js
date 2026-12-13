/* campus-whereami.js: 📍 "나 어디게?" 주말 낮, 친구(우정 1단계 이상)가 시내 어딘가에서 사진 대신 실마리를 보낸다. 맞히고 그 동네로 오면 친구가 간식을 산다.
   - 토, 일 11~16시, 열이틀마다 한 번. 실마리는 처음 하나, 게임 30분 뒤 둘째, 60분 뒤 셋째(점점 쉬워짐).
   - 세 시간 안에 버스, 지하철, 타슈, 택시로 그 동네에 내리거나 그 동네(260m)에 있으면 만난다. 실마리 하나만 보고 맞히면 +4, 둘이면 +3, 셋이면 +2(why "whereami").
   - 다른 동네에 내리면 "거기 아닌데?" 한 번은 봐준다. 두 번 틀리거나 세 시간이 지나면 친구가 답을 알려 준다.
   이벤트 whereAmI {step: "ask"|"found"|"miss", id, hood, clues, wrong}
   API: KRPG.whereAmI = {ask(id, hood), clues(), arrive(hood), open(), CLUES, state}  저장 "kaist.whereami.v1"  끄기 ?whereami=0, 시험 ?whereamiany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]whereami=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.whereami.v1", ANY = /[?&]whereamiany=1\b/.test(location.search), LIMIT = 180;
  // 동네마다 실마리 셋(어려운 것부터). 가게 이름 대신 냄새, 소리, 풍경으로
  const CLUES = {
    "yuseong-center": [["길가 하수구에서 김이 모락모락 올라와.", "Steam is rising from the street drains."], ["발 담그고 있는 할아버지들 사이에 끼어 앉았어.", "I squeezed in between grandpas soaking their feet."], ["온천 동네! 발이 따끈따끈해.", "Hot-spring town! My feet are toasty."]],
    noeun: [["트럭에서 수박 내리는 소리가 엄청 커.", "Trucks unloading watermelons, super loud."], ["저 멀리 축구 경기장 지붕이 보여.", "I can see a soccer stadium roof in the distance."], ["농수산물 시장 앞이야. 1호선 끝 쪽!", "In front of the produce market. Near the end of Line 1!"]],
    "doryong-sinseong": [["하늘 찌르는 탑 그림자가 내 발끝까지 와.", "A tower's shadow reaches my toes."], ["다리 밑으로 갑천이 흐르고, 아이들이 과학관으로 줄 서.", "Gapcheon under the bridge, kids lining up for a science museum."], ["엑스포 다리 건너왔어. 한빛탑 바로 아래!", "Crossed the Expo Bridge. Right under Hanbit Tower!"]],
    "gwanpyeong-jeonmin": [["점심시간에 사원증 목에 건 사람들이 쏟아져 나와.", "Lunchtime, people with lanyards pour out."], ["연구소랑 공장 사이 길이 바둑판처럼 반듯해.", "Streets between labs and factories, straight as a grid."], ["테크노밸리야. 우리 학교 북쪽 바로 위!", "Techno Valley. Just north of campus!"]],
    "dunsan-tanbang": [["유리 높은 건물들 사이로 바람이 엄청 세.", "Wind howling between tall glass towers."], ["공무원들이 커피 들고 줄줄이 걸어가.", "Civil servants filing by with coffees."], ["시청 앞 광장이야. 미술관도 근처고.", "City Hall plaza. The art museum's nearby."]],
    "wolpyeong-galma": [["강가 둑길로 자전거가 쌩쌩 지나가.", "Bikes zipping along a riverside embankment."], ["숲이 있는 산 아래 아파트 단지, 지하철역이 코앞이야.", "Apartments under a wooded hill, subway right there."], ["월평역 앞 갑천 둑방이야!", "Gapcheon embankment by Wolpyeong Station!"]],
    "doan-gwanjeo": [["새 아파트 사이로 공사 가림막이 길게 이어져.", "Construction hoardings run between new apartments."], ["호수 둘레를 도는 사람들이 엄청 많아.", "Tons of people circling a lake."], ["호수공원 앞이야. 트램 공사 중인 그 동네!", "By the lake park. The neighborhood with the tram works!"]],
    "daeheung-eunhaeng-seonhwa": [["오래된 벽돌 건물에 담쟁이가 잔뜩.", "Old brick buildings covered in ivy."], ["빵 봉투 든 사람들이 길에 줄을 서 있어.", "People queuing on the street with bread bags."], ["원도심 지하상가 입구 위야. 으능정이 거리!", "Above the old downtown underground mall. Euneungjeongi Street!"]],
    "station-market": [["기차 안내 방송이 멀리서 들려.", "A train announcement echoes in the distance."], ["시장 골목에서 순대 찌는 냄새가 나.", "Steamed sundae smell from a market alley."], ["대전역 광장 시계 앞이야!", "Under the clock at Daejeon Station plaza!"]],
    "yongjeon-gayang": [["고속버스가 줄지어 들어와.", "Express buses rolling in one after another."], ["볼링공 굴러가는 소리가 건물 밖까지 들려.", "You can hear bowling balls from outside the building."], ["복합터미널 앞이야. 시외버스 타는 데!", "In front of the bus terminal. Where the intercity buses leave!"]],
    "daedeok-songchon": [["물비린내가 나고 멀리 산이 겹겹이야.", "Smells like a big lake, mountains layered far off."], ["오래된 한옥 마당에서 선비 옷 입은 해설사가 이야기해.", "A guide in scholar's robes talking in an old hanok courtyard."], ["송촌 쪽이야. 대청호 가는 길목!", "Songchon side. On the way to Daecheong Lake!"]],
    "junggu-south": [["케이블카? 아니 산 위로 뭔가 올라가.", "A cable car? Something's going up the mountain."], ["동물 울음소리가 들리는데 동물원은 아니고… 아니 동물원인가?", "Animal noises… not a zoo? Wait, maybe a zoo."], ["보문산 아래야. 놀이공원이랑 뿌리공원 쪽!", "Under Bomunsan. Near the theme park and Root Park!"]]
  };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  let S = { cur: null, next: 5, n: 0, found: 0, best: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, mins = () => Math.floor(K.clock?.minutes ?? 0) % 1440, wd = () => K.clock?.calendar?.weekday ?? 0;
    const now = () => d() * 1440 + mins();
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const pname = id => K.transit?.nameOf?.(id) || id;
    const clues = () => { const c = S.cur; if (!c) return 0; return ANY ? Math.min(3, c.shown || 1) : Math.min(3, 1 + Math.floor((now() - c.at) / 30)); };
    function ask(id, hood) {
      if (S.cur || !id) return null;
      const hs = Object.keys(CLUES); hood = CLUES[hood] ? hood : hs[mix("wa" + d() + id) % hs.length];
      S.cur = { id, hood, at: now(), wrong: 0, shown: 1, told: 1 }; save();
      K.toast?.(`📍 ${emo(id)} ${nm(id)}: ` + L(`"나 어디게? 맞히고 오면 간식 쏜다! 첫 번째 힌트: ${P(CLUES[hood][0])}"`, `"Guess where I am! Find me and snacks are on me. Clue one: ${P(CLUES[hood][0])}"`), true);
      K.emit("whereAmI", { step: "ask", id, hood });
      K.refreshGoals?.(); return S.cur;
    }
    function end(step, extra) {
      const c = S.cur; S.cur = null; S.n++; S.next = d() + 12; save();
      K.emit("whereAmI", { step, id: c.id, hood: c.hood, ...extra });
      K.refreshGoals?.(); return c;
    }
    function arrive(hood) {
      const c = S.cur; if (!c || !hood || hood === "kaist" || !CLUES[hood]) return null;
      const n = clues();
      if (hood !== c.hood) {
        c.wrong++; save();
        if (c.wrong >= 2) { end("miss", { wrong: c.wrong }); K.toast?.(`📍 ${nm(c.id)}: ` + L(`"땡! 나 ${pname(c.hood)}였어 ㅋㅋ 다음엔 맞혀 봐."`, `"Nope! I was in ${pname(c.hood)}, haha. Next time."`), true); return { miss: true }; }
        K.toast?.(`📍 ${nm(c.id)}: ` + L(`"${pname(hood)}? 거기 아닌데? 한 번 더!"`, `"${pname(hood)}? Not there! One more try!"`), true); K.refreshGoals?.(); return { wrong: true };
      }
      const pts = n <= 1 ? 4 : n === 2 ? 3 : 2;
      end("found", { clues: n, wrong: c.wrong });
      S.found++; S.best = Math.max(S.best, pts); save();
      K.bonds?.add?.(c.id, pts, "whereami");
      K.life?.add?.("fun", 15); K.life?.add?.("hunger", 20);
      K.rpg?.addXP?.(20 + pts * 10, L("어디게 찾기", "Where-am-I"));
      pending = { id: c.id, hood, n }; tryOpen(); return { found: true, pts, clues: n };
    }
    K.on("busRide", e => { if (S.cur && e?.to) arrive(e.to); });

    let dialog = null, pending = null;
    const ensure = () => { if (!dialog) { dialog = el("dialog", "album"); dialog.id = "whereami"; document.body.append(dialog); } };
    const tryOpen = () => { if (pending && !document.querySelector("dialog[open]:not(#whereami)")) { const p = pending; pending = null; foundView(p); } };
    function foundView(p) {
      ensure();
      const snack = [["호떡", "hotteok"], ["붕어빵", "fish-shaped buns"], ["떡볶이", "tteokbokki"], ["아이스크림", "ice cream"]][mix("sn" + d() + p.id) % 4];
      const parts = [el("h2", null, L(`📍 찾았다! ${pname(p.hood)}`, `📍 Found! ${pname(p.hood)}`)),
        el("p", "say", p.n <= 1 ? L(`${nm(p.id)}: "헐, 힌트 하나로? 너 무서워." ${jo(P(snack), "을", "를")} 두 개 샀다.`, `${nm(p.id)}: "One clue?! You're scary." Buys two ${P(snack)}.`) : L(`${nm(p.id)}: "왔다! 약속대로 ${P(snack)} 쏜다."`, `${nm(p.id)}: "You made it! ${P(snack)} on me, as promised."`))];
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      ensure(); const c = S.cur, parts = [el("h2", null, L("📍 나 어디게?", "📍 Where am I?"))];
      if (!c) parts.push(el("p", null, S.n ? L(`지금까지 ${S.n}번 중 ${S.found}번 찾아냈어요.`, `Found your friend ${S.found} of ${S.n} times.`) : L("주말 낮에 친구가 실마리를 보내요.", "Friends send clues on weekend afternoons.")));
      else {
        const n = clues(), left = Math.max(0, LIMIT - (now() - c.at));
        parts.push(el("p", null, L(`${nm(c.id)}의 실마리 (${n}/3), 남은 시간 ${Math.floor(left / 60)}시간 ${left % 60}분`, `${nm(c.id)}'s clues (${n}/3), ${Math.floor(left / 60)}h ${left % 60}m left`)));
        for (let i = 0; i < n; i++) parts.push(el("p", "say", `${i + 1}. ${P(CLUES[c.hood][i])}`));
        if (n < 3) parts.push(el("p", null, L("30분마다 실마리가 하나씩 더 와요. 적게 보고 맞힐수록 친구가 놀라요.", "Another clue every 30 minutes. Fewer clues, bigger surprise.")));
        if (c.wrong) parts.push(el("p", null, L("한 번 틀렸어요. 다음이 마지막!", "One wrong guess. Next is your last!")));
        const t = btn(L("🚌 버스 노선 보기", "🚌 Bus routes"), () => { dialog.close(); K.transit?.open?.(); }); parts.push(t);
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const nearHood = id => { const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const pickFriend = () => (K.specials?.list?.() || []).filter(s => K.specials.state?.met?.[s.id] && (K.bonds?.level?.(s.id) || 0) >= 1 && !K.abroad?.away?.(s.id)).sort((a, b) => mix("wf" + d() + a.id) - mix("wf" + d() + b.id))[0];
    let tick = 0;
    K.onFrame?.(dt => {
      tick += dt || 0; if (tick < 1) return; tick = 0;
      tryOpen(); if (ANY) return;
      const c = S.cur, w = wd(), m = mins();
      if (!c && d() >= S.next && (w === 0 || w === 6) && m >= 660 && m < 960) { const f = pickFriend(); if (f) ask(f.id); }
      if (!c) return;
      const n = clues(); if (n > (c.told || 1)) { c.told = n; save(); K.toast?.(`📍 ${nm(c.id)}: ` + L(`"힌트 ${n}: ${P(CLUES[c.hood][n - 1])}"`, `"Clue ${n}: ${P(CLUES[c.hood][n - 1])}"`)); K.refreshGoals?.(); }
      if (nearHood(c.hood)) { arrive(c.hood); return; }
      if (now() - c.at > LIMIT) { end("miss", { wrong: c.wrong }); K.toast?.(`📍 ${nm(c.id)}: ` + L(`"시간 끝! 나 ${pname(c.hood)}에 있었어. 사진 보낼게."`, `"Time's up! I was in ${pname(c.hood)}. Sending a pic."`), true); }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null; const n = clues();
      return { urgent: true, ic: "📍", color: "#7ac4e0", t: L(`${nm(c.id)}, 어디게?`, `Where's ${nm(c.id)}?`), m: P(CLUES[c.hood][n - 1]), go: () => open() };
    });
    K.whereAmI = { ask, clues, arrive, open, more: () => { if (S.cur) { S.cur.shown = Math.min(3, (S.cur.shown || 1) + 1); save(); } }, CLUES, get state() { return S; } };
  });
})();
