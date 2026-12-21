/* campus-liftway.js: 🛗 엘리베이터 출구 찾기. 도시철도로 동네 역에 내리면 가끔(셋에 하나, 하루 한 번) 계단 대신 엘리베이터가 필요한 사람이 어느 출구로 나가야 하는지 묻는다.
   - 역 안내판(지어낸 배치): 출구 넷, 1, 2번은 북쪽, 3, 4번은 남쪽. 출구마다 가는 곳 하나와 엘리베이터 상태(운행, 점검 중, 없음).
   - 가려는 곳의 출구 엘리베이터가 운행 중이면 그 출구, 점검 중이거나 없으면 같은 쪽의 운행 중인 출구가 정답(길 하나 건너면 된다).
   - 맞히면 XP 25, 사교 +4. 틀리면 그 사람이 안내판을 다시 보고 스스로 찾는다. 길을 알려 준 횟수는 기록에 남는다.
   - 목표판 줄로 알리고 창을 저절로 띄우지 않는다. 묻는 사람은 자기 일을 스스로 하는 사람이고, 처음 온 역이라 출구만 모를 뿐이다.
   이벤트 liftWay {ok, who, hood}
   API: KRPG.liftWay = {spawn(hood), answer(exit), open(), cur(), board(hood, day), state}  저장 "kaist.liftway.v1"  끄기 ?liftway=0  시험 ?liftwayany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]liftway=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.liftway.v1", ANY = /[?&]liftwayany=1\b/.test(location.search);
  let S = { n: 0, ok: 0, day: -1 }, cur = null;
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const PLACES = [["전통시장", "the market"], ["구청", "the district office"], ["종합병원", "the hospital"], ["공원 입구", "the park entrance"], ["시내버스 환승 정류장", "the bus transfer stop"], ["도서관", "the library"], ["아파트 단지", "the apartment blocks"], ["주민센터", "the community center"], ["대형 마트", "the big supermarket"], ["체육관", "the sports center"]];
  const WHO = [
    ["유모차를 민 아빠", "A dad pushing a stroller", "아이가 낮잠 자는 중이라 계단은 피하고 싶대요.", "The baby is napping, so they would rather skip the stairs."],
    ["휠체어를 탄 대학원생", "A grad student in a wheelchair", "이 역은 처음이라 엘리베이터 출구만 모른대요.", "First time at this station, so the elevator exit is all they need."],
    ["큰 캐리어 둘을 끄는 여행자", "A traveler with two big suitcases", "캐리어를 들고 계단을 오르긴 무리래요.", "Hauling the suitcases up the stairs is not happening."],
    ["목발을 짚은 고등학생", "A high schooler on crutches", "다리 깁스를 한 지 사흘째래요.", "Day three in a leg cast."],
    ["장바구니 수레를 끄는 할머니", "A grandmother with a shopping cart", "수레가 무거워서 엘리베이터를 찾으신대요.", "The cart is heavy, so they are looking for the elevator."]
  ];
  const LIFT = { ok: ["🛗 운행", "🛗 working"], fix: ["🚧 점검 중", "🚧 under repair"], none: ["🚶 계단만", "🚶 stairs only"] };

  // 그날 그 역 안내판: 쪽마다 운행 중인 엘리베이터가 적어도 하나 있게 만든다.
  function board(hood, day) {
    const h = mix(`liftway:${day}:${hood}`), used = new Set(), ex = [];
    for (let i = 0; i < 4; i++) { let p = (h >>> (i * 3)) % PLACES.length; while (used.has(p)) p = (p + 1) % PLACES.length; used.add(p); ex.push({ no: i + 1, side: i < 2 ? "n" : "s", place: p, lift: "ok" }); }
    for (const side of [[0, 1], [2, 3]]) {
      const k = mix(`lw:${day}:${hood}:${side[0]}`), bad = side[k % 2];
      ex[bad].lift = (k >>> 4) % 3 === 0 ? "ok" : (k >>> 4) % 3 === 1 ? "fix" : "none";
    }
    return ex;
  }
  function rightExit(ex, place) {
    const t = ex.find(e => e.place === place); if (!t) return null;
    if (t.lift === "ok") return t.no;
    return ex.find(e => e.side === t.side && e.lift === "ok")?.no ?? null;
  }

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const nameOf = id => K.transit?.nameOf?.(id) || id;
    const stn = id => { const s = (K.subway?.LINE || []).find(x => x[2] === id); return s ? L(s[0] + "역", s[1] + " Station") : nameOf(id); };
    function spawn(hood) {
      if (!hood) return null;
      const day = d(), ex = board(hood, day), h = mix(`lwq:${day}:${hood}`);
      // 가려는 곳은 점검 중인 출구 쪽을 자주 고른다: 그래야 안내판을 읽을 맛이 난다
      const tricky = ex.filter(e => e.lift !== "ok"), pool = tricky.length && h % 3 ? tricky : ex;
      const goal = pool[(h >>> 3) % pool.length], who = WHO[(h >>> 7) % WHO.length];
      cur = { hood, day, ex, place: goal.place, who, right: rightExit(ex, goal.place) };
      S.day = day; save(); K.refreshGoals?.();
      K.toast?.("🛗 " + L(`${jo(who[0], "이", "가")} 엘리베이터 출구를 묻고 싶어 해요. 목표판에서 도와줘요.`, `${who[1]} is looking for the elevator exit. Help from the goals panel.`));
      return cur;
    }
    function answer(no) {
      if (!cur) return null; const ok = +no === cur.right, was = cur;
      S.n++; if (ok) S.ok++; save(); cur = null; K.refreshGoals?.();
      if (ok) { K.rpg?.addXP?.(25, L("엘리베이터 출구 안내", "Elevator exit help")); K.life?.add?.("social", 4); }
      K.emit("liftWay", { ok, who: WHO.indexOf(was.who), hood: was.hood });
      return { ok, right: was.right, was };
    }
    K.on("busRide", e => {
      if (e?.mode !== "subway" || !e.to || e.to === "kaist" || cur || S.day === d()) return;
      if (ANY || mix(`lwr:${d()}:${e.to}`) % 3 === 0) setTimeout(() => { if (!cur) spawn(e.to); }, 2200);
    });
    // 날이 바뀌면 줄을 거둔다
    K.onFrame?.(() => { if (cur && cur.day !== d()) { cur = null; K.refreshGoals?.(); } });

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "liftway"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function boardEl(ex) {
      const t = el("div"); t.id = "liftway-board"; t.style.cssText = "background:#0f1724;border:1px solid #2b3a52;border-radius:10px;padding:8px 12px;margin:8px 0;line-height:1.7;white-space:pre-line";
      const side = s => s === "n" ? L("북쪽", "north") : L("남쪽", "south");
      t.textContent = ex.map(e => L(`${e.no}번 출구 (${side(e.side)}) ${PLACES[e.place][0]}  ${LIFT[e.lift][0]}`, `Exit ${e.no} (${side(e.side)}) ${PLACES[e.place][1]}  ${LIFT[e.lift][1]}`)).join("\n");
      return t;
    }
    function open() {
      if (!cur) return;
      const c = cur, pl = PLACES[c.place];
      const parts = [el("h2", null, "🛗 " + L(`${stn(c.hood)} 안내판 앞`, `At the ${stn(c.hood)} map`)),
        el("p", null, `${P([c.who[0], c.who[1]])}: ` + L(`"${pl[0]} 쪽으로 나가려는데, 엘리베이터 있는 출구가 어디예요?"`, `"I'm heading to ${pl[1]}. Which exit has an elevator?"`)),
        el("p", "sub", L(c.who[2], c.who[3])), boardEl(c.ex),
        el("p", "sub", L("같은 쪽 출구끼리는 길 하나만 건너면 이어져요.", "Exits on the same side are just one crosswalk apart."))];
      const row = el("div", "row");
      for (const e of c.ex) { const b = btn(L(`${e.no}번 출구`, `Exit ${e.no}`), () => {
        const r = answer(e.no); if (!r) return;
        frame([el("h2", null, L("🛗 출구 안내", "🛗 Exit help")),
          el("p", null, r.ok ? L(`"고마워요!" ${r.right}번 출구 엘리베이터 쪽으로 같이 걸어갔다. XP +25`, `"Thank you!" You walked together to the Exit ${r.right} elevator. +25 XP`)
            : L(`안내판을 다시 보더니 "아, ${r.right}번이네요" 하고 웃으며 그쪽으로 갔다.`, `They checked the board again, said "Ah, it's Exit ${r.right}," and headed off with a smile.`)),
          el("p", "sub", L(`엘리베이터 출구 안내 ${S.ok}/${S.n}`, `Elevator exits found ${S.ok}/${S.n}`))]);
      }); b.dataset.exit = e.no; row.append(b); }
      parts.push(row); frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => cur ? { ic: "🛗", color: "#8ecae6", t: L("엘리베이터 출구 찾기", "Find the elevator exit"), m: L(`${PLACES[cur.place][0]} 쪽으로 나가려는 사람`, `Someone heading to ${PLACES[cur.place][1]}`), go: () => open() } : null);
    K.liftWay = { spawn, answer, open, board, cur: () => cur, get state() { return S; } };
  });
})();
