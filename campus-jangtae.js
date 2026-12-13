/* campus-jangtae.js: 🌲 장태산 숲 나들이. 도안, 관저(doan-gwanjeo) 300m 안에서 주말 9~16시, 친구(우정 1단계 이상)와 하루 한 번. 비나 눈 오는 날은 쉼.
   - 관저에서 시내버스를 한 번 더 타고 들어가는 서구 끝 휴양림. 메타세쿼이아 숲길, 나무 꼭대기 높이의 스카이웨이, 출렁다리 차례로 셋.
   - 친구마다 높은 곳이 괜찮은지 다르다(친구 id로 정해짐). 출발할 때 친구가 하는 한마디가 실마리다.
   - 스카이웨이와 출렁다리에서 걷는 방법을 고른다. 높은 곳이 무서운 친구에겐 천천히 같이, 신난 친구에겐 성큼성큼이 맞는다. 점수 0~4.
   - 3 넘으면 우정 +3, 아니면 +2(why "jangtae"). 무서운 친구를 끝까지 배려하면 내려오는 길에 털어놓는다.
   이벤트 jangtae {mate, afraid, score, told}
   API: KRPG.jangtae = {open(), go(mate), rest(i), step(i, pick), afraid(id), state}  저장 "kaist.jangtae.v1"  끄기 ?jangtae=0, 시험 ?jangtaeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]jangtae=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.jangtae.v1", ANY = /[?&]jangtaeany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  // 철마다 숲길 모습
  const SEASON = {
    spring: ["메타세쿼이아 가지마다 연둣빛 새잎이 돋았다.", "Fresh green needles on every metasequoia branch."],
    summer: ["키 큰 나무 그늘이 길을 덮어 한여름인데 서늘하다.", "Tall trees shade the whole path. Cool, even in midsummer."],
    fall: ["숲 전체가 붉은 갈색으로 물들었다. 발밑이 바늘잎으로 폭신하다.", "The whole forest has turned rusty red. Fallen needles cushion every step."],
    winter: ["잎 떨군 나무들이 줄지어 서 있다. 가지 사이로 하늘이 넓다.", "Bare trees stand in rows. Wide sky between the branches."]
  };
  const RESTS = [
    [["평상에 앉아 도시락 펴기", "Open lunchboxes on a wooden platform"], ["fun", 8], ["김밥 하나씩 바꿔 먹었다.", "You swapped a piece of gimbap each."]],
    [["신발 벗고 바늘잎 길 걷기", "Walk the needle path barefoot"], ["energy", 8], ["발바닥이 간지러워 둘 다 웃음이 터졌다.", "Ticklish soles. You both burst out laughing."]],
    [["나무 꼭대기까지 한 장에 담기", "Fit a whole tree into one photo"], ["fun", 5], ["누워서 찍어야 겨우 다 들어왔다.", "You had to lie down to get the whole thing in."]]
  ];
  // 높은 곳 두 군데: 고르기 셋, 무서운 친구 점수, 신난 친구 점수, 친구 반응(무서움, 신남)
  const HIGH = [
    { n: ["스카이웨이", "Skyway"], say: ["나무 꼭대기 높이로 데크 길이 이어진다. 발밑 틈새로 숲 바닥이 보인다.", "A deck path runs at treetop height. Through the slats you can see the forest floor."],
      opts: [[["성큼성큼 앞장서기", "Stride ahead"], -1, 2, ["\"어, 같이 가…\" 친구 목소리가 작아졌다.", "\"Hey, wait up...\" Your friend's voice got small."], ["\"경주야?\" 친구가 뛰어서 따라붙었다.", "\"Is this a race?\" Your friend sprints to catch up."]],
        [["천천히 옆에서 얘기하며 걷기", "Walk slowly side by side, chatting"], 2, 1, ["얘기에 빠져 걷다 보니 어느새 끝이었다.", "Lost in conversation, you reached the end before you knew it."], ["\"좀 느리다\" 하면서도 얘기는 재밌어했다.", "\"Bit slow,\" but the conversation was fun."]],
        [["아래 숲길로 돌아가자고 하기", "Suggest the forest path below instead"], 1, 0, ["\"응, 그러자.\" 친구 어깨가 조금 풀렸다.", "\"Yeah, let's.\" Your friend's shoulders relaxed a little."], ["\"에이, 여기까지 와서?\" 아쉬워했다.", "\"Come on, we came all this way?\""]]] },
    { n: ["출렁다리", "Suspension bridge"], say: ["골짜기를 건너는 출렁다리. 사람이 걸을 때마다 다리가 출렁인다.", "A suspension bridge over the valley. It sways with every footstep."],
      opts: [[["가운데서 일부러 흔들기", "Bounce it on purpose in the middle"], -2, 2, ["친구가 난간을 붙잡고 굳어 버렸다. 얼른 멈췄다.", "Your friend froze on the rail. You stopped right away."], ["\"더 세게!\" 둘이 같이 흔들며 웃었다.", "\"Harder!\" You bounced it together, laughing."]],
        [["가운데서 사진 한 장", "One photo in the middle"], 0, 1, ["사진 속 친구 웃음이 조금 굳어 있었다.", "In the photo your friend's smile looks a bit stiff."], ["골짜기 배경으로 잘 나왔다.", "Great shot with the valley behind."]],
        [["난간 잡고 발맞춰 천천히", "Hold the rail and match steps, slowly"], 2, 1, ["\"하나, 둘\" 발을 맞추니 다리가 덜 흔들렸다.", "Counting \"one, two\" together, the bridge swayed less."], ["\"군대 행진이냐\" 하면서도 박자를 맞춰 줬다.", "\"What is this, a march?\" but kept the beat anyway."]]] }
  ];
  let S = { day: -1, n: 0, best: 0, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const wet = () => !ANY && /rain|snow/.test(K.weather?.kind || "");
    const openNow = () => ANY || ((wd() === 0 || wd() === 6) && h() >= 9 && h() < 16);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const afraid = id => mix("jangtae:" + id) % 3 === 0;
    const season = () => { const m = K.clock?.calendar?.month ?? 4; return m >= 3 && m <= 5 ? "spring" : m <= 8 && m >= 6 ? "summer" : m >= 9 && m <= 11 ? "fall" : "winter"; };
    const can = () => S.day !== d() && !S.cur && near() && openNow() && !wet();
    function go(mate) {
      if (!can() || !friends().includes(mate)) return null;
      S.cur = { mate, at: 0, score: 0, picks: [] }; save(); K.refreshGoals?.();
      return S.cur;
    }
    function rest(i) {
      const c = S.cur, r = RESTS[i]; if (!c || c.at !== 0 || !r) return null;
      K.life?.add?.(r[1][0], r[1][1]); c.at = 1; save(); return { say: r[2] };
    }
    function step(i, pick) {
      const c = S.cur; if (!c || c.at !== i + 1 || !HIGH[i] || !HIGH[i].opts[pick]) return null;
      const o = HIGH[i].opts[pick], fear = afraid(c.mate);
      c.score += fear ? o[1] : o[2]; c.picks.push(pick); c.at++; save();
      const say = fear ? o[3] : o[4];
      if (c.at < 3) return { say };
      const score = Math.max(0, Math.min(4, c.score)), told = fear && score >= 4;
      S.day = d(); S.n++; S.best = Math.max(S.best, score); S.cur = null; S.last = { mate: c.mate, day: d(), told, fear, score }; save();
      K.bonds?.add?.(c.mate, score >= 3 ? 3 : 2, "jangtae");
      K.life?.add?.("fun", 10); K.life?.add?.("social", 8);
      K.rpg?.addXP?.(25 + score * 5, L("장태산 숲", "Jangtaesan forest"));
      // 무서운 친구는 털어놓아야 알게 되고, 신난 친구는 티가 나서 바로 안다
      if (told || !fear) K.friendNote?.learn?.(c.mate, "height", fear ? 1 : 0);
      K.emit("jangtae", { mate: c.mate, afraid: fear, score, told });
      K.refreshGoals?.();
      return { say, end: { score, told, fear } };
    }

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "jangtae"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🌲 장태산 숲", "🌲 Jangtaesan forest")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opt = (parts, label, attr, v, fn) => { const b = btn(label, fn); b.dataset[attr] = v; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; parts.push(b); };
    function open(msg) {
      const parts = []; if (msg) { const p = el("div"); p.id = "jangtae-say"; for (const m of [].concat(msg)) p.append(el("p", "say", m)); parts.push(p); }
      const c = S.cur;
      if (!c) {
        if (S.day === d()) { if (!msg) parts.push(el("p", null, L("오늘은 이미 숲에 다녀왔어요.", "Already went to the forest today."))); return frame(parts); }
        if (!near() || !openNow() || wet()) { parts.push(el("p", null, L("관저에서 버스를 한 번 더 타고 들어가는 메타세쿼이아 휴양림. 도안, 관저 근처에서 주말 9~16시에 출발해요(비, 눈 오는 날 빼고).", "A metasequoia forest one more bus ride past Gwanjeo. Leave from near Doan or Gwanjeo on weekends, 9:00-16:00, except in rain or snow."))); return frame(parts); }
        const fs = friends();
        if (!fs.length) { parts.push(el("p", null, L("같이 갈 친구가 있어야 해요(우정 1단계 이상).", "You need a friend to go with (friendship 1+)."))); return frame(parts); }
        parts.push(el("p", null, L("누구랑 숲에 갈까?", "Who's coming to the forest?")));
        const known = id => { const v = K.friendNote?.known?.(id)?.height; return v == null ? "" : +v ? L("  📒 높은 곳 무서워함", "  📒 scared of heights") : L("  📒 높을수록 신남", "  📒 loves heights"); };
        for (const id of fs) opt(parts, nm(id) + known(id), "mate", id, () => {
          go(id);
          open([L(`${jo(nm(id), "과", "와")} 관저에서 버스를 갈아타고 장태산 입구에 내렸다.`, `You and ${nm(id)} change buses at Gwanjeo and get off at the Jangtaesan gate.`),
            afraid(id) ? L(`${nm(id)}: "높은 데 걷는 길도 있다던데… 어, 좋지 뭐."`, `${nm(id)}: "I heard there's a high walkway... uh, sounds great."`) : L(`${nm(id)}: "출렁다리 있대! 가운데서 흔들어 봐야지."`, `${nm(id)}: "There's a suspension bridge! Gotta bounce it in the middle."`)]);
        });
        return frame(parts);
      }
      if (c.at === 0) {
        parts.push(el("p", null, L("메타세쿼이아 숲길. ", "The metasequoia path. ") + P(SEASON[season()])));
        RESTS.forEach((r, i) => opt(parts, P(r[0]), "rest", i, () => { const x = rest(i); open(x ? P(x.say) : null); }));
        return frame(parts);
      }
      const hi = HIGH[c.at - 1];
      parts.push(el("p", null, `${P(hi.n)}. ` + P(hi.say)));
      hi.opts.forEach((o, i) => opt(parts, P(o[0]), "step", i, () => {
        const r = step(c.at - 1, i); if (!r) return open();
        if (!r.end) return open(P(r.say));
        open([P(r.say), r.end.told ? L(`내려오는 길에 ${jo(nm(c.mate), "이", "가")} 말했다. "사실 나 높은 데 좀 무서워. 오늘은 하나도 안 무서웠어."`, `On the way down, ${nm(c.mate)} says, "Honestly, heights scare me. Today they didn't, not once."`)
          : r.end.score >= 3 ? L("숲 냄새가 옷에 밴 채 버스에 올랐다. 둘 다 금방 잠들었다.", "You board the bus smelling of the forest. Both of you doze off fast.") : L("다리가 뻐근하다. 그래도 숲은 좋았다.", "Legs aching. The forest was good, though."), L(`점수 ${r.end.score}/4`, `Score ${r.end.score}/4`)]);
      }));
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => S.cur ? { ic: "🌲", color: "#6a994e", t: L("장태산 숲 나들이", "Jangtaesan forest day"), m: [L("숲길에서 쉬기", "Rest on the forest path"), L("스카이웨이", "Skyway"), L("출렁다리", "Suspension bridge")][S.cur.at] || "", go: () => open() } : null);
    K.jangtae = { open, go, rest, step, afraid, get state() { return S; } };
  });
})();
