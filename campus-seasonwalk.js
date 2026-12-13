/* campus-seasonwalk.js: 🌸 철마다 친구와 걷는 길. 게임 달력이 그 철의 기간이면 시내 한 동네에 산책길이 열린다.
   - 봄(4월 1~14일) 유성 벚꽃길, 여름(7월 15일~8월 20일) 도안 호숫가 돗자리 밤, 가을(10월 15일~11월 10일) 대청호 단풍길(대덕, 송촌),
     겨울(12월 20일~2월 10일) 은행동 빛 거리. 철마다 친구 한 명당 한 번.
   - 걷는 동안 작은 장면 셋, 장면마다 대답 둘. 친구 마음에 드는 쪽(이름으로 정해진 성향: 장난, 다정)이면 우정 +2. 끝나면 그 철 사진 한 장.
   이벤트 seasonWalk {season, id, hits, firstSeason}
   API: KRPG.seasonWalk = {open(), now(), start(id), pick(j), state, cur}  저장 "kaist.seasonwalk.v1"  끄기 ?seasonwalk=0, 시험 ?walkany=spring|summer|autumn|winter(철 강제, 자리, 시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]seasonwalk=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.seasonwalk.v1", FORCE = (location.search.match(/[?&]walkany=(spring|summer|autumn|winter)\b/) || [])[1] || null;
  let S = { done: {}, n: 0, seasons: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // 철: 아이콘, 이름, 동네, 기간 [달, 날]~[달, 날], 시간, 장면 셋 [상황, 장난 대답, 다정 대답]
  const WALKS = {
    spring: { ic: "🌸", n: ["유성 벚꽃길", "Yuseong cherry blossom road"], place: "yuseong-center", from: [4, 1], to: [4, 14], hours: [10, 22], scenes: [
      [["{n} 머리에 꽃잎이 내려앉았다.", "A petal lands on {n}'s head."], ["말 안 하고 사진부터 찍는다", "Say nothing, take a photo first"], ["살짝 떼어 준다", "Gently brush it off"]],
      [["벚꽃 아이스크림 가게 앞, 줄이 길다.", "A long line at the cherry blossom ice cream stand."], ["가위바위보로 누가 줄 설지 정하자", "Rock-paper-scissors for who waits"], ["내가 설게, 벤치에 앉아 있어", "I'll wait, you sit on the bench"]],
      [["바람이 불어 꽃잎이 한꺼번에 쏟아진다.", "A gust sends petals pouring down."], ["꽃잎 잡기 시합!", "Petal-catching contest!"], ["가만히 같이 본다", "Just watch it together"]]
    ] },
    summer: { ic: "🎆", n: ["도안 호숫가 여름밤", "Doan lakeside summer night"], place: "doan-gwanjeo", from: [7, 15], to: [8, 20], hours: [19, 24], scenes: [
      [["돗자리를 펴는데 바람이 자꾸 들어 올린다.", "You spread a mat but the wind keeps lifting it."], ["{n} 위에 돗자리를 덮어 버린다", "Throw the mat over {n}"], ["신발로 네 귀퉁이를 눌러 둔다", "Pin the corners with your shoes"]],
      [["모기가 {n}만 문다.", "Mosquitoes only bite {n}."], ["\"너 피가 달달한가 봐\"", "\"Your blood must be sweet\""], ["모기 기피제를 꺼내 준다", "Hand over the bug spray"]],
      [["호수 건너 아파트 불빛이 하나씩 꺼진다.", "Across the lake, apartment lights go out one by one."], ["불 꺼지는 순서 맞히기 내기", "Bet on which light goes out next"], ["\"우리 졸업하면 어디 살까\"", "\"Where do you think we'll live after graduating?\""]]
    ] },
    autumn: { ic: "🍁", n: ["대청호 단풍길", "Daecheong Lake autumn trail"], place: "daedeok-songchon", from: [10, 15], to: [11, 10], hours: [9, 18], scenes: [
      [["빨간 단풍잎 하나가 유난히 예쁘다.", "One red maple leaf is especially pretty."], ["{n} 뺨에 대고 \"색이 똑같네\"", "Hold it to {n}'s cheek: \"Same color\""], ["책갈피 하라고 건넨다", "Give it to them as a bookmark"]],
      [["호숫가 데크 끝, 물안개가 낀다.", "Mist rises at the end of the lakeside deck."], ["\"여기서 소리 지르면 메아리 올까?\"", "\"Think we'd get an echo if we shout?\""], ["말없이 커피를 나눠 마신다", "Share coffee in silence"]],
      [["돌아가는 버스가 20분 뒤에 온다.", "The bus back comes in twenty minutes."], ["정류장까지 달리기 시합", "Race to the bus stop"], ["천천히 걸어가자, 다음 차 타면 되지", "Walk slowly, we'll catch the next one"]]
    ] },
    winter: { ic: "✨", n: ["은행동 빛 거리", "Eunhaeng-dong street of lights"], place: "daeheung-eunhaeng-seonhwa", from: [12, 20], to: [2, 10], hours: [17, 23], scenes: [
      [["거리 위로 전구 터널이 끝없이 이어진다.", "A tunnel of lights stretches overhead."], ["전구 개수 세기 시작", "Start counting the bulbs"], ["{n}의 사진을 찍어 준다", "Take a photo of {n}"]],
      [["붕어빵 노점에서 팥이냐 슈크림이냐.", "The fish-bread stall: red bean or custard?"], ["\"슈크림은 반칙이지\" 논쟁 시작", "Start the \"custard is cheating\" debate"], ["하나씩 사서 반 나눈다", "Buy one of each and split them"]],
      [["{n} 손이 빨갛게 얼었다.", "{n}'s hands are red with cold."], ["눈 한 줌을 목덜미에", "A handful of snow down the collar"], ["내 핫팩을 건넨다", "Hand over your hand warmer"]]
    ] }
  };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const inWin = (m, dd, a, b) => { const v = m * 100 + dd, A = a[0] * 100 + a[1], B = b[0] * 100 + b[1]; return A <= B ? v >= A && v <= B : v >= A || v <= B; };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || { year: 2026, month: 3, date: 2 };
    const h = () => K.clock?.hour ?? 20;
    // 지금 열린 철(없으면 null)과 그 철을 부르는 이름(해를 넘는 겨울은 시작한 해)
    function now() {
      if (FORCE) return FORCE;
      const c = cal(); for (const [k, w] of Object.entries(WALKS)) if (inWin(c.month, c.date, w.from, w.to)) return k;
      return null;
    }
    const tag = k => { const c = cal(); return k + ":" + (k === "winter" && c.month <= 2 ? c.year - 1 : c.year); };
    const place = id => (K.transit?.places?.() || []).find(p => p.id === id);
    const near = id => { if (FORCE) return true; const q = place(id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const hourOk = w => FORCE || (h() >= w.hours[0] && h() < w.hours[1]);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const style = id => mix("style" + id) % 2; // 0 장난, 1 다정
    const walked = (k, id) => !!S.done[tag(k)]?.[id];
    const reg = () => { if (!K.bag?.ITEMS) return; for (const [k, w] of Object.entries(WALKS)) { const id = "walkphoto_" + k; if (!K.bag.ITEMS[id]) K.bag.ITEMS[id] = { ic: w.ic, n: [`${w.n[0]} 사진`, `${w.n[1]} photo`], price: 0, buff: 10, d: ["친구와 걸은 철 산책 사진. 보면 10분 동안 XP +10%", "A seasonal walk photo with a friend. +10% XP for 10 min"] }; } };
    setTimeout(reg, 0);
    let R = null, dialog = null;
    function start(id) {
      const k = now(); if (!k || R) return null; const w = WALKS[k];
      if (!near(w.place) || !hourOk(w) || !friends().includes(id) || walked(k, id)) return null;
      R = { k, id, i: 0, hits: 0 }; return R;
    }
    function pick(j) {
      if (!R || (j !== 0 && j !== 1)) return null;
      const hit = j === style(R.id); if (hit) { R.hits++; K.bonds?.add?.(R.id, 2, "seasonWalk"); }
      R.i++;
      if (R.i < 3) return { hit };
      const r = R; R = null; const t = tag(r.k); S.done[t] = { ...(S.done[t] || {}), [r.id]: 1 }; S.n++; const firstSeason = !S.seasons[r.k]; S.seasons = { ...S.seasons, [r.k]: 1 }; save(); reg();
      K.bonds?.add?.(r.id, 2, "seasonWalk"); K.bag?.add?.("walkphoto_" + r.k, 1);
      K.rpg?.addXP?.(30 + r.hits * 10, L("철 산책", "Seasonal walk")); K.clock?.advance?.(60); K.life?.add?.("social", 20); K.life?.add?.("fun", 10);
      K.emit("seasonWalk", { season: r.k, id: r.id, hits: r.hits, firstSeason });
      return { hit, end: r };
    }
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "seasonwalk"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const fill = (t, id) => t.replace(/\{n\}/g, nm(id));
    function sceneView(last) {
      const w = WALKS[R.k], sc = w.scenes[R.i], parts = [el("h2", null, `${w.ic} ${P(w.n)}`), el("p", "sub", L(`${emo(R.id)} ${nm(R.id)}, 같이 걷는 중 ${R.i + 1}/3`, `Walking with ${emo(R.id)} ${nm(R.id)}, ${R.i + 1}/3`))];
      if (last) parts.push(el("p", "say", last));
      parts.push(el("p", null, fill(P(sc[0]), R.id)));
      const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:4px";
      [sc[1], sc[2]].forEach((o, j) => { const b = btn(fill(P(o), R.id), () => { const id = R.id; const r = pick(j); if (!r) return; if (r.end) return endView(r.end); sceneView(r.hit ? L(`${nm(id)}: 활짝 웃는다.`, `${nm(id)} beams.`) : L(`${nm(id)}: "응? 아, 그래."`, `${nm(id)}: "Huh? Oh, sure."`)); }); b.dataset.pick = j; box.append(b); });
      parts.push(box); frame(parts);
    }
    function endView(r) {
      const w = WALKS[r.k], h3 = el("h3", null, r.hits >= 3 ? L(`${w.ic} 오늘 완벽했다`, `${w.ic} A perfect day`) : L(`${w.ic} 산책 끝`, `${w.ic} Walk's over`)); h3.id = "walk-done";
      frame([el("h2", null, `${w.ic} ${P(w.n)}`), h3, el("p", null, r.hits >= 2 ? L(`${nm(r.id)}: "내년에도 여기 오자. 약속."`, `${nm(r.id)}: "Let's come back next year. Promise."`) : L(`${nm(r.id)}: "좋았어. 다리는 좀 아프다."`, `${nm(r.id)}: "That was nice. My legs hurt a bit."`)), el("p", "sub", L(`마음 맞은 장면 ${r.hits}/3, 가방에 철 사진 한 장`, `${r.hits}/3 moments clicked, a seasonal photo in your bag`))]);
    }
    function open() {
      if (R) return sceneView();
      const k = now(), parts = [el("h2", null, L("🌸 철 산책", "🌸 Seasonal Walks"))];
      if (!k) {
        parts.push(el("p", null, L("철마다 친구와 걷기 좋은 길이 열려요.", "Each season opens a good path to walk with a friend.")));
        for (const w of Object.values(WALKS)) parts.push(el("p", "sub", `${w.ic} ${P(w.n)}: ${w.from[0]}/${w.from[1]}~${w.to[0]}/${w.to[1]}, ${K.transit?.nameOf?.(w.place) || w.place}`));
        return frame(parts);
      }
      const w = WALKS[k]; parts[0] = el("h2", null, `${w.ic} ${P(w.n)}`);
      if (!near(w.place)) { parts.push(el("p", null, L(`지금이 딱 철이에요. ${K.transit?.nameOf?.(w.place) || w.place} 동네로 가요.`, `It's the season right now. Head to ${K.transit?.nameOf?.(w.place) || w.place}.`))); return frame(parts); }
      if (!hourOk(w)) { parts.push(el("p", null, L(`${w.hours[0]}시부터 ${w.hours[1]}시 사이가 좋아요.`, `Best between ${w.hours[0]}:00 and ${w.hours[1]}:00.`))); return frame(parts); }
      const fs = friends().filter(id => !walked(k, id));
      if (!fs.length) { parts.push(el("p", null, L("이번 철엔 친구들과 다 걸었어요. 아니면 친구를 더 사귀어요.", "You've walked with every friend this season. Or make more friends."))); return frame(parts); }
      parts.push(el("p", null, L("누구랑 걸을까요?", "Who will you walk with?")));
      const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      for (const id of fs) { const b = btn(`${emo(id)} ${nm(id)}`, () => { if (start(id)) sceneView(); }); b.dataset.mate = id; box.append(b); }
      parts.push(box); frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => { const k = now(); if (R) return { ic: WALKS[R.k].ic, color: "#e48fb3", t: L("철 산책 중", "On a seasonal walk"), m: `${R.i + 1}/3`, go: () => open() }; if (!k || FORCE || !friends().some(id => !walked(k, id))) return null; const w = WALKS[k]; return { ic: w.ic, color: "#e48fb3", t: P(w.n), m: L("친구와 걷기 좋은 철", "A good season for a walk"), go: () => open() }; });
    K.seasonWalk = { open, now, start, pick, style, WALKS, get state() { return S; }, get cur() { return R; } };
  });
})();
