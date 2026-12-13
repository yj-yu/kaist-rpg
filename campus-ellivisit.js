/* campus-ellivisit.js: ✈️ 엘리가 다시 대전에. 핀란드의 엘리와 영상 통화(campus-ellicall.js)를 세 번 이으면 "다음 주 토요일에 한국 가!" 하고 알린다. 한 번만.
   - 그 토요일 10~18시 대전역(260m)에서 마중. 그날 안에 엘리가 가고 싶은 곳 셋을 순서 없이 같이 간다(버스, 지하철, 택시 아무거나):
     유성 족욕 체험장("한국 사우나는 발만?"), 도안 갑천 호숫가("여긴 호수가 하나네"), 학생식당 N11(둘이 처음 만난 곳, 캠퍼스 45m).
   - 곳마다 엘리가 그때 배운 한국말을 써 보고, 고른 대답에 따라 웃음(+2) 또는 끄덕임(+1). 셋을 채우면 핀란드 짠맛 감초 사탕(가방 salmiakki)을 선물하고 "Nähdään".
   - 그날이 지나면 "다음엔 꼭" 문자(벌 없음).
   이벤트 elliVisit {step: "meet"|"spot"|"done"|"missed", spot, pts}
   API: KRPG.elliVisit = {announce(), meet(), visit(spot), answer(i), cur(), SPOTS, state}  저장 "kaist.ellivisit.v1"  끄기 ?ellivisit=0, 시험 ?ellivisitany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]ellivisit=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.ellivisit.v1", ANY = /[?&]ellivisitany=1\b/.test(location.search);
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  // 곳: 동네 id 또는 건물 코드, 이름, 엘리 말, 대답 둘(웃음, 끄덕임)
  const SPOTS = {
    footbath: ["yuseong-center", ["유성 족욕 체험장", "Yuseong foot bath"], ["\"한국 사우나는 발만 담가? 그럼 나머지는 뭐 해?\"", "\"Korean sauna is just feet? What does the rest of me do?\""], [["\"나머지는 '아이고' 담당이야.\"", "\"The rest of you says 'aigo'.\""], ["\"발이 따뜻하면 다 따뜻해.\"", "\"Warm feet, warm everything.\""]]],
    lake: ["doan-gwanjeo", ["도안 갑천 호숫가", "Doan lakeside by the Gapcheon"], ["\"핀란드엔 호수가 십팔만 개야. 여긴 하나네. 그래도 예뻐.\"", "\"Finland has 188,000 lakes. Here there's one. Still pretty.\""], [["\"대신 여긴 오리가 일을 열심히 해.\"", "\"But the ducks here work extra hard.\""], ["\"하나라서 더 아끼는 거야.\"", "\"We treasure it more because it's the only one.\""]]],
    n11: ["N11", ["학생식당 N11", "Student cafeteria N11"], ["\"여기서 처음 '잘 먹겠습니다' 배웠어. 오늘은 내가 살게!\"", "\"I learned 'jal meokgesseumnida' right here. My treat today!\""], [["\"그럼 나는 '잘 먹었습니다'를 두 번 할게.\"", "\"Then I'll say 'thanks for the meal' twice.\""], ["\"고마워. 그때 메뉴 그대로야.\"", "\"Thanks. Same menu as back then.\""]]]
  };
  const SK = Object.keys(SPOTS);
  let S = { day: null, done: false, met: false, seen: {}, pts: 0, cur: null, told: false };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, seen: o.seen || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 6;
    const reg = () => { const I = K.bag?.ITEMS; if (I && !I.salmiakki) I.salmiakki = { ic: "🍬", n: ["짠맛 감초 사탕", "Salty licorice candy"], price: 0, hp: 5, d: ["엘리가 핀란드에서 가져온 사탕. 처음엔 다들 놀란다.", "Candy Elli brought from Finland. Everyone's surprised at first."] }; };
    setTimeout(reg, 0);
    const today = () => ANY || (S.day != null && d() === S.day);
    const openHr = () => ANY || (h() >= 10 && h() < 18);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const nearHood = id => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    function announce() {
      if (S.day != null || S.done) return null;
      let t = d() + 5; if (!ANY) while (((wd() + (t - d())) % 7 + 7) % 7 !== 6) t++;
      S.day = ANY ? d() : t; save();
      K.toast?.(L(`✈️ 엘리: "나 다음 주 토요일에 한국 가! 대전역으로 마중 와 줄래? 10시부터 있을게."`, `✈️ Elli: "I'm coming to Korea next Saturday! Meet me at Daejeon Station? I'll be there from 10."`), true);
      K.refreshGoals?.(); return S.day;
    }
    function meet() {
      if (!today() || S.met || S.done || !openHr() || !nearHood("station-market")) return false;
      S.met = true; save(); K.emit("elliVisit", { step: "meet" }); K.refreshGoals?.(); return true;
    }
    function visit(k) {
      if (!today() || !S.met || S.done || !SPOTS[k] || S.seen[k] || S.cur) return false;
      S.cur = k; save(); return true;
    }
    function answer(i) {
      const k = S.cur; if (!k || !(i === 0 || i === 1)) return null;
      const pts = i === 0 ? 2 : 1; S.seen[k] = pts; S.pts += pts; S.cur = null;
      const ls = K.langEx?.state; if (ls) { ls.close = (ls.close || 0) + pts; try { localStorage.setItem("kaist.langex.v1", JSON.stringify(ls)); } catch (e) {} }
      K.emit("elliVisit", { step: "spot", spot: k, pts });
      if (SK.every(x => S.seen[x])) { S.done = true; reg(); K.bag?.add?.("salmiakki", 3); K.rpg?.addXP?.(80, L("엘리와 대전 하루", "A Daejeon day with Elli")); K.emit("elliVisit", { step: "done", pts: S.pts }); }
      save(); K.refreshGoals?.(); return { pts, done: S.done };
    }
    let dialog = null;
    function show(msg) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "ellivisit"; document.body.append(dialog); }
      const parts = [el("h2", null, L("✈️ 엘리가 다시 대전에", "✈️ Elli is back in Daejeon"))];
      if (msg) for (const m of [].concat(msg)) parts.push(el("p", "say", m));
      if (S.cur) {
        const s = SPOTS[S.cur];
        parts.push(el("p", null, P(s[1])), el("p", "say", L("엘리: ", "Elli: ") + P(s[2])));
        s[3].forEach((a, i) => { const b = btn(P(a), () => { const r = answer(i); show([i === 0 ? L("엘리가 배를 잡고 웃는다.", "Elli doubles over laughing.") : L("엘리가 고개를 끄덕인다.", "Elli nods along."), ...(r.done ? [L("엘리: \"오늘 진짜 좋았어. 이거 선물, 핀란드 사탕이야. 놀라지 마. Nähdään!\"", "Elli: \"Today was perfect. Here, Finnish candy. Don't be shocked. Nähdään!\"")] : [])]); }); b.dataset.ans = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); });
      } else if (S.done) parts.push(el("p", null, L("엘리와 대전에서 하루를 보냈어요. Nähdään!", "You spent a Daejeon day with Elli. Nähdään!")));
      else if (!S.met) parts.push(el("p", null, S.day == null ? L("엘리 소식을 기다려요.", "Waiting for news from Elli.") : L(`${S.day - d() > 0 ? `${S.day - d()}일 뒤 ` : "오늘 "}10~18시 대전역에서 마중.`, `${S.day - d() > 0 ? `In ${S.day - d()} day(s), ` : "Today, "}10:00-18:00 at Daejeon Station.`)));
      else {
        parts.push(el("p", null, L("엘리가 가고 싶은 곳(순서 상관없이):", "Where Elli wants to go (any order):")));
        for (const k of SK) parts.push(el("p", null, `${S.seen[k] ? "✔" : "○"} ${P(SPOTS[k][1])}`));
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    // 곳 도착: 시내는 버스 도착이나 260m 안, N11은 건물 카드 열 때나 45m 안
    K.on("busRide", e => { if (!today() || !openHr()) return; if (!S.met && e?.to === "station-market") { if (meet()) pend = L("대전역 대합실에서 커다란 배낭을 멘 엘리가 손을 흔든다!", "In the Daejeon Station hall, Elli waves under a huge backpack!"); return; } const k = SK.find(x => SPOTS[x][0] === e?.to); if (k && visit(k)) pend = ""; });
    let tick = 0, pend = null;
    K.onFrame?.(dt => {
      tick += dt || 0; if (tick < 1) return; tick = 0;
      const ec = K.elliCall?.state; if (!S.done && S.day == null && (ec?.ok || 0) >= 3) announce();
      if (S.day != null && !S.done && !ANY && d() > S.day) { K.toast?.(S.met ? L("✈️ 엘리: \"오늘 다 못 가 봤네. 다음에 또 올게!\"", "✈️ Elli: \"We didn't see it all. I'll come again!\"") : L("✈️ 엘리: \"바빴구나! 다음엔 꼭 보자.\"", "✈️ Elli: \"You were busy! Next time for sure.\"")); K.emit("elliVisit", { step: "missed" }); S.done = true; save(); K.refreshGoals?.(); return; }
      if (today() && openHr() && !S.done) {
        if (!S.met && nearHood("station-market") && !ANY) { if (meet()) pend = L("대전역 대합실에서 커다란 배낭을 멘 엘리가 손을 흔든다!", "In the Daejeon Station hall, Elli waves under a huge backpack!"); }
        else if (S.met && !S.cur && !ANY) {
          const p = K.player?.pos, B = (K.buildings || []).find(b => b?.b?.d === "N11");
          if (p && B && !S.seen.n11 && Math.hypot(B.c[0] - p.x, B.c[1] - p.z) < 45 && visit("n11")) pend = "";
          for (const k of SK) if (k !== "n11" && !S.seen[k] && nearHood(SPOTS[k][0]) && visit(k)) { pend = ""; break; }
        }
      }
      if (pend != null && !document.querySelector("dialog[open]:not(#ellivisit)")) { const m = pend; pend = null; show(m || undefined); }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.day == null || S.done) return null; const t = today();
      return { urgent: t && openHr(), later: !t, ic: "✈️", color: "#6aa6d8", t: L("엘리가 대전에", "Elli in Daejeon"), m: !S.met ? L("토요일 10~18시 대전역 마중", "Saturday 10:00-18:00, meet at Daejeon Station") : L(`같이 갈 곳 ${SK.filter(k => S.seen[k]).length}/3`, `Places together ${SK.filter(k => S.seen[k]).length}/3`), go: () => show() };
    });
    K.elliVisit = { announce, meet, visit, answer, open: () => show(), cur: () => S.cur, SPOTS, get state() { return S; } };
  });
})();
