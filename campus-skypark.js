/* campus-skypark.js: 🌃 대동 하늘공원 야경 산책. 대전역(station-market) 300m 안에서 17~22시, 친구(우정 1단계 이상)와 하루 한 번. 비나 눈 오는 날은 쉼.
   - 대전역에서 한 정거장 떨어진 대동 언덕 마을. 갈림길 셋마다 벽화 실마리(풍차, 계단 수, 고양이)를 보고 오르막을 고른다. 틀리면 막다른 골목에서 10분.
   - 꼭대기 풍차 앞에서 친구와 불빛 셋 알아맞히기: 방향과 불빛 모양을 보고 한빛탑, 대전역, 보문산 전망대 가운데 고른다(밤마다 섞인 순서).
   - 맞힌 수와 길 잃은 횟수로 점수. 4 넘으면 우정 +3, 아니면 +2(why "skypark").
   이벤트 skyPark {mate, lost, right, score, n}
   API: KRPG.skyPark = {open(), go(mate), fork(i, pick), guess(i, pick), FORKS, LIGHTS, state}  저장 "kaist.skypark.v1"  끄기 ?skypark=0, 시험 ?skyparkany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]skypark=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.skypark.v1", ANY = /[?&]skyparkany=1\b/.test(location.search), PLACE = "station-market";
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  // 갈림길: 실마리, 길 셋, 맞는 번호
  const FORKS = [
    [["벽에 그려진 풍차 날개가 한쪽을 가리킨다.", "A windmill painted on the wall points one way with its blade."], [["날개 끝이 가리키는 왼쪽 계단", "Left stairs, where the blade tip points"], ["넓은 오른쪽 찻길", "The wide road to the right"], ["빨래 널린 가운데 골목", "The middle alley with laundry hung out"]], 0],
    [["담장에 \"꼭대기까지 108계단\"이라고 쓰여 있다. 계단 옆에 숫자가 칠해져 있다.", "\"108 steps to the top\" is painted on a wall, with numbers beside the steps."], [["숫자가 작아지는 내리막", "Downhill, where the numbers shrink"], ["숫자가 커지는 오르막", "Uphill, where the numbers grow"], ["숫자 없는 샛길", "A side path with no numbers"]], 1],
    [["골목 끝에 고양이 그림이 셋. 모두 같은 쪽을 보고 있다.", "Three painted cats at the end of the alley, all looking the same way."], [["고양이들이 보는 쪽", "The way the cats are looking"], ["고양이들 등 뒤쪽", "Behind the cats"], ["화분 많은 집 옆길", "Past the house with all the plants"]], 0]
  ];
  // 불빛: 이름, 생김새
  const LIGHTS = [
    ["hanbit", ["한빛탑", "Hanbit Tower"], ["북서쪽 멀리, 가늘고 높은 탑 끝이 색을 바꾼다.", "Far northwest, a tall thin spire changing color."]],
    ["station", ["대전역", "Daejeon Station"], ["바로 아래 서쪽, 넓고 하얀 지붕 위로 기차 불빛이 지나간다.", "Just below to the west, train lights slide past a wide white roof."]],
    ["bomun", ["보문산 전망대", "Bomunsan observatory"], ["남쪽 산 위에 점 하나만 노랗게 떠 있다.", "To the south, a single yellow dot floats on a mountaintop."]]
  ];
  let S = { day: -1, n: 0, best: 0, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const wet = () => !ANY && /rain|snow/.test(K.weather?.kind || "");
    const openNow = () => ANY || (h() >= 17 && h() < 22);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const can = () => S.day !== d() && !S.cur && near() && openNow() && !wet();
    function go(mate) {
      if (!can() || !friends().includes(mate)) return null;
      S.cur = { mate, step: 0, lost: 0, right: 0, order: [0, 1, 2].sort((a, b) => mix(d() + ":" + a) - mix(d() + ":" + b)), gi: 0 }; save();
      return S.cur;
    }
    function fork(i, pick) {
      const c = S.cur; if (!c || c.step !== i || i > 2 || !(pick >= 0 && pick < 3)) return null;
      const ok = pick === FORKS[i][2];
      if (!ok) { c.lost++; K.clock?.advance?.(10); } else c.step++;
      save(); return { ok };
    }
    function guess(i, pick) {
      const c = S.cur; if (!c || c.step !== 3 || c.gi !== i || !LIGHTS.some(l => l[0] === pick)) return null;
      const ok = LIGHTS[c.order[i]][0] === pick; if (ok) c.right++;
      c.gi++; save();
      if (c.gi < 3) return { ok };
      const score = c.right * 2 - c.lost;
      S.day = d(); S.n++; S.best = Math.max(S.best, score); S.cur = null; save();
      K.bonds?.add?.(c.mate, score > 4 ? 3 : 2, "skypark");
      K.life?.add?.("fun", 12); K.life?.add?.("social", 8);
      K.rpg?.addXP?.(20 + Math.max(0, score) * 4, L("하늘공원 야경", "Sky park night view"));
      K.emit("skyPark", { mate: c.mate, lost: c.lost, right: c.right, score, n: S.n });
      K.refreshGoals?.();
      return { ok, end: { score, right: c.right, lost: c.lost } };
    }

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "skypark"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🌃 대동 하늘공원", "🌃 Daedong Sky Park")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opt = (parts, label, attr, v, fn) => { const b = btn(label, fn); b.dataset[attr] = v; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; parts.push(b); };
    function open(msg) {
      const parts = []; if (msg) { const p = el("div"); p.id = "skypark-say"; for (const m of [].concat(msg)) p.append(el("p", "say", m)); parts.push(p); }
      const c = S.cur;
      if (!c) {
        if (S.day === d()) { if (!msg) parts.push(el("p", null, L("오늘은 이미 다녀왔어요.", "Already went today."))); return frame(parts); }
        if (!near() || !openNow() || wet()) { parts.push(el("p", null, L("대전역에서 한 정거장, 대동 언덕 꼭대기 풍차에서 보는 야경. 대전역 근처에서 17~22시에 출발해요(비, 눈 오는 날 빼고).", "A night view from the windmill on Daedong hill, one stop from Daejeon Station. Leave from near the station, 17:00-22:00, except in rain or snow."))); return frame(parts); }
        const fs = friends();
        if (!fs.length) { parts.push(el("p", null, L("같이 갈 친구가 있어야 해요(우정 1단계 이상).", "You need a friend to go with (friendship 1+)."))); return frame(parts); }
        parts.push(el("p", null, L("누구랑 오를까?", "Who's coming up the hill?")));
        for (const id of fs) opt(parts, nm(id), "mate", id, () => { go(id); open(L(`${jo(nm(id), "과", "와")} 대동역에서 내려 언덕 골목으로 들어선다. 벽마다 그림이 있다.`, `You and ${nm(id)} get off at Daedong and head into the hillside alleys. Murals on every wall.`)); });
        return frame(parts);
      }
      if (c.step < 3) {
        const f = FORKS[c.step];
        parts.push(el("p", null, L(`갈림길 ${c.step + 1}/3. `, `Fork ${c.step + 1}/3. `) + P(f[0])));
        f[1].forEach((x, i) => opt(parts, P(x), "fork", i, () => { const r = fork(c.step, i); open(r?.ok ? (c.step === 3 ? L("마지막 계단을 오르자 풍차가 나타난다. 발아래로 도시 불빛이 깔린다.", "Up the last steps, the windmill appears. City lights spread out below.") : L("길이 계속 위로 이어진다.", "The path keeps climbing.")) : L(`막다른 골목이다. ${jo(nm(c.mate), "이", "가")} "벽화가 거짓말했네" 하며 웃는다. 10분 돌아 나온다.`, `Dead end. ${nm(c.mate)} laughs, "The mural lied." Ten minutes to backtrack.`)); }));
        return frame(parts);
      }
      const l = LIGHTS[c.order[c.gi]];
      parts.push(el("p", null, L(`${jo(nm(c.mate), "이", "가")} 손가락으로 가리킨다. "저 불빛은 뭐게?" `, `${nm(c.mate)} points. "What's that light?" `) + P(l[2])));
      for (const x of LIGHTS.slice().sort((a, b) => mix(d() + c.gi + a[0]) - mix(d() + c.gi + b[0]))) opt(parts, P(x[1]), "light", x[0], () => {
        const r = guess(c.gi, x[0]); if (!r) return open();
        const say = r.ok ? L("\"오, 맞아!\"", "\"Oh, right!\"") : L(`"아닌데, 저건 ${P(l[1])}야."`, `"Nope, that's ${P(l[1])}."`);
        open(r.end ? [say, r.end.score > 4 ? L("풍차 아래 벤치에서 한참 말없이 야경을 본다. 내려가는 길에 친구가 \"다음에 또 오자\" 한다.", "You sit on the bench under the windmill, quiet for a long time. On the way down: \"Let's come back.\"") : L("사진 몇 장 찍고 언덕을 내려온다. 다리가 뻐근하다.", "A few photos, then back down the hill. Legs aching."), L(`점수 ${r.end.score}`, `Score ${r.end.score}`)] : say);
      });
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => S.cur ? { ic: "🌃", color: "#7d8fd9", t: L("하늘공원 야경", "Sky park night view"), m: S.cur.step < 3 ? L(`언덕 오르는 중 ${S.cur.step}/3`, `Climbing ${S.cur.step}/3`) : L("풍차 앞에서 불빛 맞히기", "Guess the lights at the windmill"), go: () => open() } : null);
    K.skyPark = { open, go, fork, guess, FORKS, LIGHTS, get state() { return S; } };
  });
})();
