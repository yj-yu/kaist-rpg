/* campus-otter.js: 🦦 갑천 수달 지킴이. 시내 이야기 하나(네 장). 월평 갈마 동네(갑천 습지 쪽, 260m)에서 새벽 6~9시나 저녁 17~20시.
   - 시작: 생태 해설사 강 선생님(지어낸 인물)이 갑천에 수달이 몇 마리 사는지 시민 조사를 도와 달라고 한다.
   - 1장 흔적 찾기: 물가 세 군데에서 수달 흔적을 고른다(물갈퀴 발자국, 비늘 섞인 배설물, 미끄럼 자국). 셋 중 둘 맞히면 통과, 아니면 내일 다시.
   - 2장 무인 카메라: 네 자리 가운데 하나에 단다. 이틀 뒤 영상 확인. 엉뚱한 자리면 고라니, 고양이만 찍혀 다시 단다.
   - 3장 영상 보기: 장면 넷을 보고 서로 다른 수달이 몇 마리인지 센다(귀, 흰 점으로 구별). 틀리면 선생님이 힌트를 준다.
   - 4장 주민 설명회: 산책로 밝은 조명 공사 이야기. 친구를 셋까지 데려가고(+2), 제안 하나를 고른다. 좋은 제안이면 끝, 아니면 내일 다시.
   이벤트 otterStep {ch}, otterDone {ids, count}
   API: KRPG.otter = {open(), accept(), track(i), place(spot), check(), count(n), meet(ids, plan), state}  저장 "kaist.otter.v1"  끄기 ?otter=0, 시험 ?otterany=1(자리, 시각, 날짜 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]otter=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.otter.v1", ANY = /[?&]otterany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 흔적 찾기: [물가 이름, 보기 셋 [글, 수달인가]]
  const TRACKS = [
    [["모래톱", "Sandbar"], [[["발가락 다섯 개에 사이가 막으로 이어진 둥근 발자국", "Round prints with five toes joined by webbing"], 1], [["발가락 넷에 발톱 자국이 또렷한 발자국", "Four-toed prints with sharp claw marks"], 0], [["가늘고 긴 발가락 셋이 앞으로 뻗은 자국", "Three long thin toes pointing forward"], 0]]],
    [["징검다리 바위", "Stepping stones"], [[["바위 위에 말라붙은 진흙 덩어리", "A dried lump of mud on a rock"], 0], [["바위 꼭대기에 놓인 배설물, 물고기 비늘과 가시가 섞였다", "Droppings on top of a rock, full of fish scales and bones"], 1], [["바위 틈에 끼인 나뭇가지 더미", "A pile of twigs wedged between the rocks"], 0]]],
    [["갈대 둑", "Reed bank"], [[["갈대가 사방으로 짓밟힌 넓은 자리", "A wide patch of reeds trampled every which way"], 0], [["둑을 따라 길게 파인 구멍 여러 개", "A row of small holes dug along the bank"], 0], [["둑에서 물까지 매끈하게 반들거리는 미끄럼 자국", "A smooth, polished slide from the bank down into the water"], 1]]]
  ];
  // 카메라 자리: [이름, 좋은 자리인가]
  const SPOTS = [
    [["배설물이 있던 바위 쪽, 물을 보게", "Facing the water by the droppings rock"], 1],
    [["산책로 가로등 기둥", "A lamppost on the walking path"], 0],
    [["꽃이 핀 풀밭 한가운데", "The middle of a flowering meadow"], 0],
    [["다리 밑 그늘", "Under the bridge in the shade"], 0]
  ];
  const FRAMES = [
    ["새벽 5시 12분. 큰 수달 한 마리가 물고기를 물고 바위에 오른다. 왼쪽 귀 끝이 갈라져 있다.", "5:12 a.m. A big otter climbs the rock with a fish. The tip of its left ear is split."],
    ["새벽 5시 20분. 작은 수달 한 마리가 뒤따른다. 목에 흰 점이 있다.", "5:20 a.m. A small otter follows. It has a white spot on its throat."],
    ["밤 9시 41분. 귀 끝이 갈라진 큰 수달이 다시 지나간다.", "9:41 p.m. The big otter with the split ear passes again."],
    ["밤 10시 3분. 작은 수달 둘이 나란히 헤엄친다. 하나는 목에 흰 점, 하나는 없다.", "10:03 p.m. Two small otters swim side by side. One has the white throat spot, one doesn't."]
  ];
  const COUNT = 3;
  // 설명회 제안: [글, 좋은가, 반응]
  const PLANS = [
    [["수달 굴 근처 200m만 불빛을 낮추고, 바닥에 붙은 조명으로 바꾸면 어떨까요.", "What if we dim the lights for just 200m near the den and switch to low ground lights?"], 1, ["주민들이 고개를 끄덕인다. 구청 담당자가 받아 적는다. \"산책로도 지키고 수달도 지키네요.\"", "Residents nod. The district officer writes it down. \"Keeps the path and the otters.\""]],
    [["수달 때문에 저녁 산책로를 아예 막아야 해요.", "We should close the evening path entirely for the otters."], 0, ["뒷줄에서 \"그럼 우린 어디서 걸어요?\" 소리가 난다. 이야기가 엇나갔다.", "Someone in the back calls out, \"Then where do we walk?\" The meeting goes sideways."]],
    [["조명은 그대로 두고 표지판만 세우면 될 것 같아요.", "Just keep the lights and put up a sign."], 0, ["강 선생님이 조용히 고개를 젓는다. \"수달은 글을 못 읽어요.\"", "Teacher Kang quietly shakes their head. \"Otters can't read.\""]]
  ];
  let S = { ch: 0, day: -1, camAt: -1, spot: -1, ok: 0, tr: 0, miss: 0, ids: [], done: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const shuf = (n, seed) => { const o = [...Array(n).keys()], r = mix(seed); for (let i = n - 1; i > 0; i--) { const j = (r >>> (i * 3)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 7;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const dusk = () => ANY || (h() >= 6 && h() < 9) || (h() >= 17 && h() < 20);
    const ready = () => near() && dusk();
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.otter_badge) K.bag.ITEMS.otter_badge = { ic: "🦦", n: ["수달 지킴이 배지", "Otter keeper badge"], price: 0, buff: 10, d: ["강 선생님이 준 갑천 수달 조사단 배지. 보면 10분 동안 XP +10%", "Teacher Kang's Gapcheon otter survey badge. +10% XP for 10 min"] }; };
    setTimeout(reg, 0);
    const step = ch => { S.ch = ch; save(); K.emit("otterStep", { ch }); };
    function accept() { if (S.ch !== 0 || !ready()) return false; step(1); K.rpg?.addXP?.(10, L("수달 조사", "Otter survey")); return true; }
    // 1장: 물가 하나씩, 고른 보기 번호 i
    function track(i) {
      if (S.ch !== 1 || !ready() || (!ANY && S.day === d())) return null;
      const t = TRACKS[S.tr], a = t?.[1]?.[i]; if (!a) return null;
      if (a[1]) S.ok++;
      S.tr++;
      const res = { good: !!a[1] };
      if (S.tr >= TRACKS.length) {
        res.end = true; res.pass = S.ok >= 2; S.tr = 0; S.ok = 0;
        if (res.pass) { K.rpg?.addXP?.(25, L("수달 흔적", "Otter signs")); step(2); } else { S.day = d(); save(); }
      } else save();
      return res;
    }
    function place(spot) { if (S.ch !== 2 || !ready() || !SPOTS[spot]) return false; S.spot = spot; S.camAt = d(); step(3); return true; }
    const camReady = () => S.ch === 3 && (ANY || d() >= S.camAt + 2);
    function check() {
      if (!camReady() || !ready()) return null;
      if (!SPOTS[S.spot][1]) { S.spot = -1; step(2); return { empty: true }; }
      return { frames: FRAMES };
    }
    function count(n) {
      if (!camReady() || !SPOTS[S.spot]?.[1]) return null;
      if (n !== COUNT) { S.miss++; save(); return { ok: false }; }
      K.rpg?.addXP?.(30, L("수달 세기", "Counting otters")); step(4);
      return { ok: true };
    }
    function meet(ids, plan) {
      if (S.ch !== 4 || !ready() || (!ANY && S.day === d()) || !PLANS[plan]) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 3);
      for (const id of ids) K.bonds?.add?.(id, 2, "otter");
      const good = !!PLANS[plan][1];
      if (!good) { S.day = d(); save(); return { good, ids }; }
      S.ids = ids; S.done = 1; reg(); K.bag?.add?.("otter_badge", 1);
      K.life?.add?.("fun", 20); if (ids.length) K.life?.add?.("social", 15);
      K.rpg?.addXP?.(80, L("갑천 수달 지킴이", "Gapcheon otter keeper"));
      step(5);
      K.emit("otterDone", { ids, count: COUNT });
      return { good, ids };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.done || S.ch === 0) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      const m = [null, L("물가에서 수달 흔적 찾기", "Find otter signs by the water"), L("무인 카메라 달기", "Set up the trail camera"), camReady() ? L("카메라 영상 보기", "Check the camera footage") : L("이틀 뒤 영상 확인", "Check the footage in two days"), L("주민 설명회 가기", "Go to the residents' meeting")][S.ch];
      return q ? { ic: "🦦", color: "#5b8fa8", t: L("갑천 수달 지킴이", "Gapcheon otter keeper"), m: m + L(", 새벽 6~9시나 저녁 17~20시", ", 6-9 a.m. or 5-8 p.m."), x: q.x, z: q.z, place: pname() } : null;
    });
    // 화면
    let dialog = null, sel = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "otter"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const say = t => el("p", "say", t);
    function open(last) {
      const parts = [el("h2", null, L("🦦 갑천 수달 지킴이", "🦦 Gapcheon otter keeper"))];
      if (last) parts.push(last);
      if (S.done) { parts.push(el("p", null, L(`굴 근처 산책로는 바닥 조명으로 바뀌었다. 강 선생님이 보낸 영상에 수달 ${COUNT}마리가 그대로 나온다.`, `The path near the den now has low ground lights. Teacher Kang's latest clip still shows all ${COUNT} otters.`))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 쪽 갑천 습지에서 열어요. 새벽 6~9시나 저녁 17~20시.`, `Open this at the Gapcheon wetland near ${pname()}. 6-9 a.m. or 5-8 p.m.`))); return frame(parts); }
      if (!dusk()) { parts.push(el("p", null, L("수달은 새벽이나 해 질 녘에 움직여요. 6~9시나 17~20시에 와요.", "Otters move at dawn and dusk. Come 6-9 a.m. or 5-8 p.m."))); return frame(parts); }
      if (S.ch === 0) {
        parts.push(el("p", null, L("망원경을 멘 사람이 물가에 쪼그려 앉아 있다. 생태 해설사 강 선생님이다. \"갑천에 수달이 살아요. 몇 마리인지 세어 보려는데, 손이 모자라네요. 도와줄래요?\"", "Someone with binoculars is crouched by the water. It's Teacher Kang, an ecology guide. \"There are otters in the Gapcheon. I'm trying to count them, but I need more hands. Want to help?\"")));
        const b = btn(L("🦦 도울게요", "🦦 I'll help"), () => { if (accept()) open(say(L("강 선생님: \"먼저 흔적부터 찾아봐요. 수달은 자기가 다녀간 자리를 꼭 남겨요.\"", "Teacher Kang: \"Let's start with signs. Otters always leave a trace.\""))); }); b.dataset.step = "accept"; parts.push(b);
      } else if (S.ch === 1) {
        if (!ANY && S.day === d()) parts.push(el("p", null, L("오늘은 물가를 다 돌았어요. 내일 다시 찾아봐요.", "You've walked the whole bank today. Try again tomorrow.")));
        else {
          const t = TRACKS[S.tr];
          parts.push(el("p", "sub", L(`${S.tr + 1}/${TRACKS.length}, ${P(t[0])}. 수달 흔적은 어느 쪽일까?`, `${S.tr + 1}/${TRACKS.length}, ${P(t[0])}. Which one is an otter sign?`)));
          for (const i of shuf(3, d() + ":tr:" + S.tr)) { const b = btn(P(t[1][i][0]), () => { const r = track(i); if (!r) return; open(say(r.end ? (r.pass ? L("강 선생님: \"눈썰미 좋네요. 이제 카메라를 달아 봐요.\"", "Teacher Kang: \"Sharp eyes. Now let's set up a camera.\"") : L("강 선생님: \"아깝다. 내일 아침에 한 번 더 돌아봐요.\"", "Teacher Kang: \"So close. Let's walk it again tomorrow morning.\"")) : r.good ? L("강 선생님: \"맞아요, 그게 수달이에요.\"", "Teacher Kang: \"Yes, that's an otter.\"") : L("강 선생님: \"음, 그건 다른 동물 같아요.\"", "Teacher Kang: \"Hmm, that looks like another animal.\""))); }); b.dataset.track = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
        }
      } else if (S.ch === 2) {
        parts.push(el("p", null, L("무인 카메라를 어디에 달까요? 수달이 자주 들르는 자리여야 해요.", "Where should the trail camera go? It has to be somewhere the otters visit often.")));
        for (const i of shuf(SPOTS.length, "spot:" + d())) { const b = btn(P(SPOTS[i][0]), () => { if (place(i)) open(say(L("카메라를 달았다. 이틀 뒤에 영상을 확인해요.", "Camera's up. Check the footage in two days."))); }); b.dataset.spot = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      } else if (S.ch === 3) {
        if (!camReady()) parts.push(el("p", null, L("카메라가 찍는 중이에요. 이틀 뒤에 와요.", "The camera is still recording. Come back in two days.")));
        else if (!SPOTS[S.spot]?.[1]) { const b = btn(L("📹 영상 보기", "📹 Check the footage"), () => { check(); open(say(L("고라니 한 마리, 길고양이 셋, 산책하는 강아지 다섯. 수달은 없다. 강 선생님: \"자리를 옮겨 봐요.\"", "One water deer, three stray cats, five dogs on walks. No otters. Teacher Kang: \"Let's try another spot.\""))); }); b.dataset.step = "check"; parts.push(b); }
        else {
          parts.push(el("p", null, L("영상에서 장면 넷을 골라 왔다. 서로 다른 수달은 몇 마리일까?", "Four clips from the footage. How many different otters are there?")));
          const ul = el("ul"); ul.style.cssText = "margin:4px 0;padding-left:18px"; for (const f of FRAMES) ul.append(el("li", null, P(f))); parts.push(ul);
          if (S.miss) parts.push(el("p", "sub", L("강 선생님: \"귀하고 목의 흰 점을 잘 봐요. 같은 아이가 두 번 나올 수도 있어요.\"", "Teacher Kang: \"Watch the ears and the white throat spot. The same one can show up twice.\"")));
          const row = el("div"); row.style.cssText = "display:flex;gap:6px";
          for (const n of [2, 3, 4, 5]) { const b = btn(L(`${n}마리`, `${n}`), () => { const r = count(n); if (!r) return; open(say(r.ok ? L("강 선생님: \"맞아요, 엄마 하나에 새끼 둘. 가족이에요!\"", "Teacher Kang: \"Right, a mother and two pups. A family!\"") : L("강 선생님: \"다시 세어 봐요.\"", "Teacher Kang: \"Count again.\""))); }); b.dataset.count = n; row.append(b); }
          parts.push(row);
        }
      } else if (S.ch === 4) {
        if (!ANY && S.day === d()) parts.push(el("p", null, L("설명회는 끝났어요. 내일 다시 열린대요.", "The meeting's over. There's another one tomorrow.")));
        else {
          parts.push(el("p", null, L("동네 주민센터에서 설명회가 열렸다. 산책로에 밝은 조명을 다는 공사 이야기다. 그 길은 수달 가족이 다니는 물가 바로 옆이다.", "A meeting at the community center. The plan: bright lights along the river path, right next to where the otter family goes.")));
          const fs = friends();
          if (fs.length) {
            const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
            for (const id of fs.slice(0, 8)) { const on = sel.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < 3 ? [...sel, id] : sel; open(); }); b.dataset.mate = id; fb.append(b); }
            parts.push(el("p", "sub", L("같이 갈 친구(셋까지)", "Bring friends (up to three)")), fb);
          }
          parts.push(el("p", "sub", L("무슨 말을 할까?", "What will you say?")));
          for (const i of shuf(PLANS.length, d() + ":plan")) { const b = btn(P(PLANS[i][0]), () => { const r = meet(sel, i); if (!r) return; sel = []; const p = say(P(PLANS[i][2]) + (r.good ? "" : L(" 내일 다시 이야기해 봐요.", " Let's try again tomorrow."))); if (r.good) p.id = "otter-done"; open(p); }); b.dataset.plan = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
        }
      }
      frame(parts);
    }
    K.otter = { open, accept, track, place, check, count, meet, TRACKS, SPOTS, PLANS, get state() { return S; } };
  });
})();
