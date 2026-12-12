/* campus-parents.js: 👨‍👩‍👧 부모님 대전 나들이. 학기마다 한 번(학기 10일째 넘은 토, 일요일) 부모님이 대전역에 오신다고 연락이 온다.
   - 10~18시 대전역 동네(station-market, 260m)에서 만나면, 부모님이 하고 싶은 것 셋을 말씀하신다(말로만, 동네는 내가 골라 안내).
   - 바른 동네로 모시고 가면(그 동네 260m, onFrame 자동) 장면 하나. 틀린 곳을 고르면 "여기 맞니?" 하고 다시 고른다.
   - 셋을 다 하면 대전역으로 배웅: 용돈 5만 원, XP 120, 앨범. 그날 21시를 넘기면 "다음에 또 올게" 하고 일찍 가신다(용돈만 절반).
   이벤트 parentsVisit {sem, wishes, full}
   API: KRPG.parents = {call(), meet(), pick(place), arrive(), farewell(), state, WISHES}  저장 "kaist.parents.v1"  끄기 ?parents=0, 시험 ?parentsany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]parents=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.parents.v1", ANY = /[?&]parentsany=1\b/.test(location.search), STATION = "station-market";
  let S = { sem: -1, cur: null, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // [바람, 동네, 도착 장면]
  const WISHES = [
    [["\"뜨끈한 물에 발 좀 담그고 싶다. 대전은 온천이 유명하다며?\"", "\"I'd love to soak my feet somewhere warm. Isn't Daejeon famous for hot springs?\""], "yuseong-center", ["족욕장에 셋이 나란히 앉았다. 아빠가 '이래서 대전 오는구나' 하신다.", "The three of you sit in a row at the foot bath. Dad says, 'So this is why people come to Daejeon.'"]],
    [["\"줄 서서 사 먹는 빵집이 있다던데, 거기 한번 가 보자.\"", "\"There's a bakery people line up for, right? Let's try it.\""], "daeheung-eunhaeng-seonhwa", ["엄마가 빵을 고르는 데 십오 분이 걸렸다. 결국 하나씩 다 샀다.", "Mom takes fifteen minutes to choose. In the end she buys one of each."]],
    [["\"과학관이 크다며? 우리 애가 무슨 공부 하는지 구경 좀 하자.\"", "\"The science museum is big, right? Show us what kind of stuff you study.\""], "doryong-sinseong", ["체험관에서 아빠가 버튼을 제일 많이 눌렀다. 엄마가 사진을 서른 장 찍었다.", "Dad presses the most buttons in the hands-on hall. Mom takes thirty photos."]],
    [["\"호수 공원에서 좀 걷고 싶다. 바람 쐬게.\"", "\"Let's walk by a lake park. Get some fresh air.\""], "doan-gwanjeo", ["호숫가를 한 바퀴 돌며 엄마가 내 친구들 이름을 하나씩 물어본다.", "Walking the lake, Mom asks your friends' names one by one."]],
    [["\"시청 쪽이 번화가라며? 밥 한 끼 근사하게 먹자.\"", "\"Isn't the city hall area the busy part of town? Let's have a nice meal.\""], "dunsan-tanbang", ["아빠가 계산서를 먼저 집었다. '오늘은 우리가 사는 날이야.'", "Dad grabs the bill first. 'Today's our treat.'"]]
  ];
  const OPTS = ["yuseong-center", "daeheung-eunhaeng-seonhwa", "doryong-sinseong", "doan-gwanjeo", "dunsan-tanbang", "noeun"];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 6;
    const sem = () => Math.floor(d() / 28);
    const place = id => (K.transit?.places?.() || []).find(p => p.id === id);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const near = id => { if (ANY) return true; const q = place(id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    function call() {
      if (S.cur || S.sem === sem()) return null;
      const k = d() % WISHES.length, wishes = [k, (k + 1) % WISHES.length, (k + 3) % WISHES.length];
      S.cur = { day: d(), phase: "meet", wishes, i: 0, guess: null }; S.sem = sem(); save();
      K.toast?.(L("📞 엄마: \"우리 오늘 대전 간다! 대전역 앞에서 보자. 열 시부터 기다릴게.\"", "📞 Mom: \"We're coming to Daejeon today! Meet us at the station. We'll be there from ten.\""), true);
      return S.cur;
    }
    function meet() { const c = S.cur; if (!c || c.phase !== "meet" || !near(STATION) || (!ANY && (h() < 10 || h() >= 18))) return null; c.phase = "wish"; save(); return c; }
    const wish = () => WISHES[S.cur.wishes[S.cur.i]];
    function pick(id) {
      const c = S.cur; if (!c || c.phase !== "wish") return null;
      if (id !== wish()[1]) return { ok: false };
      c.guess = id; c.phase = "go"; save(); return { ok: true };
    }
    function arrive() {
      const c = S.cur; if (!c || c.phase !== "go" || !near(c.guess)) return null;
      const w = wish(); c.i++; c.guess = null; c.phase = c.i >= 3 ? "home" : "wish"; save();
      K.rpg?.addXP?.(20, L("부모님 나들이", "Parents' visit")); K.clock?.advance?.(60);
      return { text: w[2], left: 3 - c.i };
    }
    function farewell(full = true) {
      const c = S.cur; if (!c) return null;
      if (full && (c.phase !== "home" || !near(STATION))) return null;
      S.cur = null; S.n++; save();
      const won = full ? 50000 : 25000;
      K.wallet?.earn?.(won, L("부모님 용돈", "Allowance from parents"));
      if (full) { K.rpg?.addXP?.(120, L("부모님 대전 나들이", "Parents' Daejeon visit")); K.life?.add?.("social", 50); K.life?.add?.("fun", 20); }
      K.emit("parentsVisit", { sem: sem(), wishes: c.i, full });
      return { won, full };
    }
    let acc = 0, dialog = null;
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 3000) return; acc = now;
      const c = S.cur;
      if (c) {
        if (c.phase === "go") { const r = arrive(); if (r) { K.toast?.("👨‍👩‍👧 " + P(r.text), true); if (!r.left) K.toast?.(L("👨‍👩‍👧 \"이제 기차 시간이다. 대전역까지 같이 가자.\"", "👨‍👩‍👧 \"Almost train time. Walk us back to the station.\""), true); } }
        if (d() > c.day || h() >= 21) { if (c.phase !== "meet") { farewell(false); K.toast?.(L("📞 엄마: \"기차 시간이 돼서 먼저 간다. 다음에 또 올게! 용돈 조금 보냈어.\"", "📞 Mom: \"Train time, we have to go. We'll come again! Sent you a little money.\""), true); } else { S.cur = null; save(); } }
        return;
      }
      if (S.sem === sem() || (!ANY && (d() % 28 < 10 || !(wd() === 0 || wd() === 6) || h() < 8 || h() >= 12))) return;
      call();
    });
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "parents"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("👨‍👩‍👧 부모님 대전 나들이", "👨‍👩‍👧 Parents in Daejeon"));
    function open() {
      const c = S.cur, parts = [title()];
      if (!c) { parts.push(el("p", null, L("학기마다 한 번, 주말에 부모님이 대전에 오세요.", "Once a semester, your parents visit on a weekend."))); return frame(parts); }
      if (c.phase === "meet" && !meet()) { parts.push(el("p", null, L(`${pname(STATION)}에서 10~18시에 만나요.`, `Meet them in ${pname(STATION)}, 10:00-18:00.`))); return frame(parts); }
      if (c.phase === "wish") {
        parts.push(el("p", "sub", L(`하고 싶은 것 ${c.i + 1}/3`, `Wish ${c.i + 1}/3`)), el("p", null, P(wish()[0])), el("p", null, L("어디로 모시고 갈까?", "Where will you take them?")));
        const row = el("div"); row.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const o of [...OPTS.slice(c.i + 1), ...OPTS.slice(0, c.i + 1)]) { const b = btn(pname(o), () => { const r = pick(o); if (!r) return; if (!r.ok) K.toast?.(L("아빠: \"거기가 그런 데니? 다시 생각해 봐.\"", "Dad: \"Is that the place? Think again.\"")); open(); }); b.dataset.go = o; row.append(b); }
        parts.push(row);
      } else if (c.phase === "go") parts.push(el("p", null, L(`${pname(c.guess)}로 모시고 가요. 버스나 도시철도를 같이 타요.`, `Take them to ${pname(c.guess)}. Ride the bus or metro together.`)));
      else if (c.phase === "home") {
        parts.push(el("p", null, L("셋 다 했다. 대전역 개찰구 앞에서 배웅하자.", "All three done. See them off at the station gates.")));
        if (near(STATION)) { const b = btn(L("👋 배웅하기", "👋 See them off"), () => { const r = farewell(true); if (!r) return; const h3 = el("h3", null, L("👋 다음에 또 올게", "👋 See you next time")); h3.id = "parents-done"; frame([title(), h3, el("p", null, L("개찰구 앞에서 엄마가 봉투를 쥐여 준다. \"밥 잘 챙겨 먹어.\" 아빠는 끝까지 손을 흔든다.", "At the gates Mom presses an envelope into your hand. \"Eat well.\" Dad waves until the end.")), el("p", "sub", L(`용돈 ${r.won.toLocaleString()}원, XP +120`, `₩${r.won.toLocaleString()} allowance, +120 XP`))]); }); b.id = "parents-bye"; parts.push(b); }
      }
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null;
      const G = { ic: "👨‍👩‍👧", color: "#e09a6a", t: L("부모님 대전 나들이", "Parents in Daejeon") };
      const at = c.phase === "meet" || c.phase === "home" ? STATION : c.phase === "go" ? c.guess : null, q = at && place(at);
      const m = c.phase === "meet" ? L("대전역에서 만나기", "Meet at the station") : c.phase === "wish" ? L(`하고 싶은 것 ${c.i + 1}/3 듣기`, `Hear wish ${c.i + 1}/3`) : c.phase === "go" ? pname(c.guess) : L("대전역 배웅", "See them off at the station");
      return q && !near(at) ? { ...G, m, x: q.x, z: q.z, place: pname(at) } : { ...G, m, go: () => open() };
    });
    K.parents = { call, meet, pick, arrive, farewell, open, WISHES, get state() { return S; } };
  });
})();
