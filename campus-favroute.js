/* campus-favroute.js: 🚩 길잡이가 좋아하는 길. '새내기 길잡이 봉사자'(guide)와 친한 사이(우정 2단계)가 되고 열여드레가 지나면, 선배가 "네가 처음으로 내가 좋아하는 길을 물어봤지"라며 그 길을 같이 걷자고 한다. 한 번만.
   - 16~19시(해 질 녘), 캠퍼스에서 정해진 네 곳(창의학습관, 오리연못, 노천극장, 교양분관)을 차례로 직접 걸어간다(45m 안에 들어가면 도착).
     곳마다 선배가 왜 이 길을 좋아하는지 한 줄씩 말한다. 목표판이 다음 곳을 가리킨다.
   - 마지막에 선배가 "네가 좋아하는 길은?" 하고 되묻는다. 셋 가운데 하나를 고르면 끝. 선배 우정 +5.
   이벤트 favRoute {step: ask|stop|done, i, mine}  why "favroute"
   API: KRPG.favRoute = {open(), offer(), arrive(i), answer(k), stops(), state}  저장 "kaist.favroute.v1"  끄기 ?favroute=0, 시험 ?favrouteany=1(시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]favroute=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.favroute.v1", ANY = /[?&]favrouteany=1\b/.test(location.search), WHO = "guide", R = 45;
  const STOPS = [
    ["창의학습관", ["Creative Learning Bldg"], ["\"새내기 때 여기서 길을 잃었어. 그래서 시작점이야.\"", "\"I got lost here as a freshman. So it's the starting point.\""]],
    ["오리연못", ["Duck Pond"], ["\"이 시간엔 물에 노을이 두 개 떠. 하늘에 하나, 연못에 하나.\"", "\"At this hour there are two sunsets. One in the sky, one in the pond.\""], 140, 218],
    ["노천극장", ["Amphitheater"], ["\"아무도 없을 때 맨 윗계단에 앉으면 캠퍼스가 다 내 거 같아.\"", "\"Sit on the top step when no one's here, and the whole campus feels like yours.\""]],
    ["교양분관", ["Liberal Arts Library"], ["\"끝은 늘 도서관. 길 안내 끝나고 혼자 책 한 권 읽는 게 내 상이야.\"", "\"It always ends at the library. Reading one book alone after a tour is my reward.\""]]
  ];
  const MINE = [
    ["🌙", ["밤에 기숙사로 돌아가는 조용한 길", "The quiet way back to the dorm at night"], ["\"아, 그 길 가로등이 하나 건너 하나 꺼져 있지. 그래서 별이 보여.\"", "\"Ah, every other streetlight is out on that path. That's why you can see stars.\""]],
    ["🚌", ["정류장까지 뛰어가는 아침 길", "The morning dash to the bus stop"], ["\"너다운 답이다. 그 길은 늘 숨이 차지만 버스가 기다려 주잖아.\"", "\"Very you. That path always leaves you breathless, but the bus waits.\""]],
    ["🚶", ["오늘 같이 걸은 이 길", "This path we just walked together"], ["\"...그건 반칙이야. 근데 나도 지금 그 답 하려고 했어.\"", "\"...That's cheating. But I was about to say the same.\""]]
  ];
  let S = { at: -1, next: 0, done: false, mine: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 17;
    const nm = () => K.specials?.info?.(WHO)?.name || L("새내기 길잡이 봉사자", "the orientation volunteer"), emo = () => K.specials?.info?.(WHO)?.emoji || "🚩";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const active = () => S.at >= 0 && !S.done;
    const timeOk = () => ANY || (h() >= 16 && h() < 19);
    // 건물 중심(없으면 빼고 다음 곳)
    const stops = () => STOPS.map((s, i) => { const B = (K.buildings || []).find(x => x.b?.n === s[0]); return B ? { i, x: B.c[0], z: B.c[1] } : s[3] != null ? { i, x: s[3], z: s[4] } : null; }).filter(Boolean);
    const sname = i => L(STOPS[i][0], STOPS[i][1][0]);
    const cur = () => stops().find(s => s.i >= S.next) || null;
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"내가 좋아하는 길 물어본 사람, 네가 처음이었어. 해 질 녘에 그 길 같이 걸을래? 창의학습관에서 시작해.\"", "\"You were the first to ask which path I like. Walk it with me at sunset? It starts at the Creative Learning Building.\""));
      K.emit("favRoute", { step: "ask" });
      return true;
    }
    function arrive(i) {
      const c = cur();
      if (!active() || !timeOk() || !ready() || !c || c.i !== i) return null;
      S.next = i + 1; save();
      K.toast?.(`${emo()} ${nm()}: ${P(STOPS[i][2])}`);
      K.emit("favRoute", { step: "stop", i });
      if (!cur()) setTimeout(() => { if (!document.querySelector("dialog[open]")) open(); }, 400);
      return { i, left: stops().filter(s => s.i >= S.next).length };
    }
    function answer(k) {
      if (!active() || cur() || !MINE[k]) return null;
      S.done = true; S.mine = k; save();
      K.bonds?.add?.(WHO, 5, "favroute");
      K.rpg?.addXP?.(50, L("길잡이가 좋아하는 길", "The guide's favorite path"));
      K.life?.add?.("fun", 10);
      K.emit("favRoute", { step: "done", mine: MINE[k][1] });
      return { k };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 0.5) return; tick = 0;
      if (S.at < 0) { if (ready() && (ANY || (d() >= 18 && h() >= 9 && h() < 21)) && !document.querySelector("dialog[open]")) offer(); return; }
      if (!active() || !timeOk()) return;
      const c = cur(), p = K.player?.pos; if (!c || !p) return;
      if (Math.hypot(p.x - c.x, p.z - c.z) < R) arrive(c.i);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      const c = cur();
      if (!c) return { ic: "🚩", color: "#2f7d6d", t: L("길잡이에게 대답하기", "Answer the guide"), m: L("네가 좋아하는 길은?", "Which path do you like?"), go: () => open() };
      return { ic: "🚩", color: "#2f7d6d", t: L(`길잡이의 길: ${sname(c.i)}`, `The guide's path: ${sname(c.i)}`), m: L("16~19시, 직접 걸어가기", "16:00-19:00, walk there yourself"), x: c.x, z: c.z, place: sname(c.i), later: !timeOk() };
    });
    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "favroute"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🚩 길잡이가 좋아하는 길", "🚩 The guide's favorite path"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L(`선배의 길과 내 길(${P(MINE[S.mine][1])})을 서로 알게 됐어요.`, `Now you know each other's paths: theirs, and yours (${P(MINE[S.mine][1]).toLowerCase()}).`))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("길잡이 선배와 더 친해지면 좋아하는 길을 알려 줄지도 몰라요.", "Get closer to the guide and they might share their favorite path."))); return fin(); }
      const c = cur();
      if (c) {
        const done = stops().filter(s => s.i < S.next).map(s => sname(s.i));
        parts.push(el("p", null, L(`다음 곳: ${sname(c.i)} (16~19시, 걸어서)`, `Next: ${sname(c.i)} (16:00-19:00, on foot)`)));
        if (done.length) parts.push(el("p", "sub", L(`지나온 곳: ${done.join(", ")}`, `Passed: ${done.join(", ")}`)));
        return fin();
      }
      parts.push(el("p", null, L("도서관 계단에 나란히 앉았다. 하늘이 다 어두워졌다.", "You sit side by side on the library steps. The sky has gone dark.")), el("p", "say", `${emo()} ${nm()}: ${L("\"이번엔 내가 물어볼게. 네가 좋아하는 길은 어디야?\"", "\"My turn to ask. Which path do you like?\"")}`));
      MINE.forEach((m, i) => { const b = btn(`${m[0]} ${P(m[1])}`, () => {
        const r = answer(i); if (!r) return open();
        const p = el("div"); p.id = "favroute-done"; p.append(el("p", "say", `${emo()} ${nm()}: ${P(m[2])}`)); open(p);
      }); b.dataset.mine = i; parts.push(b); });
      fin();
    }
    K.favRoute = { open, offer, arrive, answer, stops, get state() { return S; } };
  });
})();
