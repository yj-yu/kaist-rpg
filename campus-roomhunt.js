/* campus-roomhunt.js: 🏠 방 보러 가기. 보름쯤마다 금요일 저녁, 친한 친구(우정 2단계)가 "기숙사 나가려고. 주말에 방 보러 같이 가 줄래?" 하고 묻는다.
   - 주말(토, 일 10~19시)에 매물 세 곳이 있는 시내 동네로 버스, 지하철, 택시를 타고 가서 본다. 월세와 학교까지 걸리는 시간은 보이고,
     조용한지는 벽을 두드려 봐야 안다(방마다 한 번, 두드려 보기, 수도 틀어 보기, 창문 열어 보기 가운데 하나).
   - 친구는 문자에서 무엇이 가장 중요한지 슬쩍 말한다(돈, 1교시, 밤 작업). 세 곳을 다 보고 그 기준에 가장 맞는 방을 권하면 우정 +5, 아니면 +2.
   - 주말이 지나면 친구가 혼자 보고 계약한다(변화 없음).
   이벤트 roomHunt {id, hood, ok, want}  bonds why "roomhunt"
   API: KRPG.roomHunt = {ask(id?), arrive(hood), inspect(hood, k), recommend(hood), best(), cur(), LISTING, state}  저장 "kaist.roomhunt.v1"  끄기 ?roomhunt=0, 시험 ?roomhuntany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]roomhunt=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.roomhunt.v1", ANY = /[?&]roomhuntany=1\b/.test(location.search), GAP = 15;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  // 동네: 학교까지 버스 분, 월세(만 원), 조용함 1~3, 방 한 줄
  const LISTING = {
    "yuseong-center": [15, 48, 1, ["온천 거리 뒤 원룸. 밤늦게까지 가게 불이 켜져 있다.", "A studio behind the spa street. Shops stay lit late."]],
    "noeun": [25, 42, 3, ["노은역 근처 신축. 복도가 조용하다.", "A new build near Noeun Station. Quiet hallways."]],
    "doryong-sinseong": [10, 55, 2, ["연구단지 옆 오피스텔. 창밖이 한빛탑 쪽이다.", "An officetel by the research park. The window faces Hanbit Tower."]],
    "gwanpyeong-jeonmin": [25, 45, 3, ["관평동 주택가 2층. 골목에 고양이가 산다.", "Second floor in a Gwanpyeong residential lane. Cats live in the alley."]],
    "dunsan-tanbang": [30, 50, 1, ["둔산 큰길가. 버스 정류장이 바로 앞이다.", "On a big Dunsan road. The bus stop is right outside."]],
    "wolpyeong-galma": [25, 38, 2, ["갈마동 오래된 빌라. 수압이 세다고 자랑한다.", "An older Galma villa. The landlord brags about water pressure."]],
    "doan-gwanjeo": [35, 40, 3, ["도안 호수공원 쪽 원룸. 아침 산책하기 좋다.", "A studio near Doan Lake Park. Good for morning walks."]],
    "daeheung-eunhaeng-seonhwa": [40, 36, 1, ["원도심 옥탑. 밤마다 거리 공연 소리가 들린다.", "A rooftop room downtown. Street music floats up every night."]],
    "station-market": [45, 32, 1, ["역전시장 위층. 새벽부터 장 서는 소리가 난다.", "Above the station market. Market sounds start before dawn."]],
    "yongjeon-gayang": [45, 34, 2, ["터미널 근처 원룸. 고향 가기 편하다.", "A studio near the terminal. Easy trips home."]],
    "daedeok-songchon": [40, 35, 3, ["송촌동 조용한 단지. 대신 버스를 한 번 갈아탄다.", "A quiet Songchon complex. You do change buses once."]],
    "junggu-south": [50, 30, 3, ["보문산 아래 주택. 새소리에 깬다.", "A house under Bomunsan. You wake to birdsong."]]
  };
  const WANT = {
    rent: [["알바비로 월세 내야 해서 한 푼이라도 아껴야 해.", "Rent comes out of my part-time pay, so every won counts."], ["돈", "money"]],
    commute: [["다음 학기 1교시가 네 개야. 학교 가까운 게 최고야.", "I have four 9 a.m. classes next term. Close to campus wins."], ["학교 가까움", "a short commute"]],
    quiet: [["밤에 작업하고 낮에 자야 해서 조용한 데가 꼭 필요해.", "I work nights and sleep days, so it has to be quiet."], ["조용함", "quiet"]]
  };
  const CHECKS = {
    knock: [["벽 두드려 보기", "Knock on the wall"], q => q === 3 ? L("똑똑. 옆집에서 아무 소리도 안 난다.", "Knock knock. Not a sound from next door.") : q === 2 ? L("똑똑. 옆방 텔레비전 소리가 조금 들린다.", "Knock knock. A faint TV next door.") : L("똑똑. 옆방에서 \"네?\" 하고 대답한다.", "Knock knock. Next door answers, \"Yes?\"")],
    tap: [["수도 틀어 보기", "Run the tap"], () => L("물은 잘 나온다. 이걸로는 시끄러운지 모르겠다.", "Water runs fine. Doesn't tell you about noise, though.")],
    window: [["창문 열어 보기", "Open the window"], () => L("바람이 시원하다. 소음은 창문을 닫아 봐야 알겠다.", "A nice breeze. Hard to judge noise with it open.")]
  };
  const QUIET = { 1: ["시끄러움", "noisy"], 2: ["보통", "so-so"], 3: ["조용함", "quiet"] };
  let S = { cur: null, next: 0, n: 0, good: 0, moved: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, moved: o.moved || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 6;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = id => K.transit?.nameOf?.(id) || id;
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && !S.moved[s.id] && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id);
    const open_ = () => ANY || ((wd() === 6 || wd() === 0) && h() >= 10 && h() < 19);
    const score = (k, want) => { const x = LISTING[k]; return want === "rent" ? -x[1] : want === "commute" ? -x[0] : x[2] * 100 - x[1]; };
    // 친구 기준으로 딱 하나가 가장 좋은 세 동네
    function pick3(seed, want) {
      const ks = Object.keys(LISTING);
      for (let t = 0; t < 40; t++) {
        const s = ks.slice().sort((a, b) => mix(seed + t + a) - mix(seed + t + b)).slice(0, 3);
        const v = s.map(k => score(k, want)).sort((a, b) => b - a); if (v[0] > v[1]) return s;
      }
      return ["noeun", "doryong-sinseong", "station-market"];
    }
    function ask(id) {
      if (S.cur) return null;
      const fs = friends(); id = id || fs[mix(d() + ":room") % (fs.length || 1)]; if (!id || !fs.includes(id)) return null;
      const want = Object.keys(WANT)[mix("roomwant:" + id + d()) % 3];
      S.cur = { id, want, day: d(), hoods: pick3(id + d(), want), seen: {}, chk: {} }; S.next = d() + GAP; save();
      K.toast?.(L(`🏠 ${nm(id)}: "나 기숙사 나가려고. 주말에 방 보러 같이 가 줄래? ${P(WANT[want][0])}"`, `🏠 ${nm(id)}: "I'm moving out of the dorm. Come see rooms with me this weekend? ${P(WANT[want][0])}"`), true);
      K.refreshGoals?.(); return S.cur;
    }
    function arrive(k) {
      const c = S.cur; if (!c || !c.hoods.includes(k) || !open_() || c.seen[k]) return false;
      c.seen[k] = 1; save(); pending = k; K.refreshGoals?.(); return true;
    }
    function inspect(k, what) {
      const c = S.cur; if (!c || !c.seen[k] || c.chk[k] || !CHECKS[what]) return null;
      c.chk[k] = what; save(); return CHECKS[what][1](LISTING[k][2]);
    }
    const best = () => { const c = S.cur; return c ? c.hoods.slice().sort((a, b) => score(b, c.want) - score(a, c.want))[0] : null; };
    function recommend(k) {
      const c = S.cur; if (!c || !c.hoods.every(x => c.seen[x]) || !c.hoods.includes(k)) return null;
      const bst = best(), ok = k === bst; S.cur = null; S.n++; if (ok) S.good++; S.moved[c.id] = k; S.last = { id: c.id, hood: k, ok, day: d() }; save();
      K.bonds?.add?.(c.id, ok ? 5 : 2, "roomhunt");
      K.emit("roomHunt", { id: c.id, hood: k, ok, want: c.want });
      setTimeout(() => K.toast?.(ok ? L(`🏠 ${nm(c.id)}: "${pname(k)} 방 계약했어! 딱 내가 원하던 데야. 집들이 때 꼭 와."`, `🏠 ${nm(c.id)}: "Signed for the ${pname(k)} place! Exactly what I wanted. Come to the housewarming."`) : L(`🏠 ${nm(c.id)}: "${pname(k)}로 정했어. 살아 보면 괜찮겠지?"`, `🏠 ${nm(c.id)}: "Went with ${pname(k)}. It'll be fine once I live there, right?"`), true), 1200);
      K.refreshGoals?.(); return { ok, best: bst };
    }
    let dialog = null, pending = null;
    function show(k, msg) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "roomhunt"; document.body.append(dialog); }
      const c = S.cur, parts = [el("h2", null, L("🏠 방 보러 가기", "🏠 Room hunting"))];
      if (msg) parts.push(el("p", "say", msg));
      if (!c) parts.push(el("p", null, L("친구가 방 보러 가자고 하면 여기서 볼 수 있어요.", "When a friend asks you to look at rooms, it shows up here.")));
      else {
        parts.push(el("p", null, L(`${nm(c.id)}의 말: "${P(WANT[c.want][0])}"`, `${nm(c.id)} said: "${P(WANT[c.want][0])}"`)));
        for (const x of c.hoods) {
          const Lx = LISTING[x], box = el("div"); box.style.cssText = "border:1px solid #445;border-radius:8px;padding:6px 8px;margin:6px 0";
          box.append(el("b", null, `${c.seen[x] ? "✔ " : ""}${pname(x)}`));
          if (!c.seen[x]) box.append(el("p", null, L("아직 안 가 봤어요. 주말 10~19시에 그 동네로.", "Not seen yet. Go there on the weekend, 10:00-19:00.")));
          else {
            box.append(el("p", null, P(Lx[3])), el("p", null, L(`월세 ${Lx[1]}만 원, 학교까지 버스 ${Lx[0]}분, 소음: ${c.chk[x] === "knock" ? P(QUIET[Lx[2]]) : "?"}`, `Rent ${(Lx[1] * 10000).toLocaleString("en-US")} won/mo, ${Lx[0]} min to campus by bus, noise: ${c.chk[x] === "knock" ? P(QUIET[Lx[2]]) : "?"}`)));
            if (!c.chk[x]) { const r = el("div", "row"); for (const w of Object.keys(CHECKS)) { const b = btn(P(CHECKS[w][0]), () => show(x, inspect(x, w))); b.dataset.check = w; b.dataset.hood = x; r.append(b); } box.append(r); }
          }
          parts.push(box);
        }
        if (c.hoods.every(x => c.seen[x])) {
          parts.push(el("p", null, L("어디를 권할까?", "Which one do you recommend?")));
          const r = el("div", "row"); for (const x of c.hoods) { const b = btn(pname(x), () => { const res = recommend(x); dialog.close(); }); b.dataset.rec = x; r.append(b); } parts.push(r);
        }
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.on("busRide", e => arrive(e?.to));
    // 이사를 도와주면 취향 노트의 사는 동네도 새 동네로
    K.on("moving", e => { if (e?.id && e.dest) K.friendNote?.learn?.(e.id, "home", e.dest); });
    let tick = 0;
    K.onFrame?.(dt => {
      tick += dt || 0; if (tick < 1) return; tick = 0;
      const c = S.cur;
      if (c && !ANY && d() > c.day + 3) { K.toast?.(L(`🏠 ${nm(c.id)}: "주말에 혼자 보고 계약했어. 다음에 놀러 와!"`, `🏠 ${nm(c.id)}: "Saw a place alone this weekend and signed. Come visit!"`)); S.cur = null; save(); K.refreshGoals?.(); }
      if (!S.cur && !ANY && d() >= S.next && wd() === 5 && h() >= 18 && h() < 22) ask();
      if (pending && !document.querySelector("dialog[open]:not(#roomhunt)")) { const k = pending; pending = null; show(k, L(`${pname(k)} 매물에 도착했다. ${jo(nm(S.cur?.id), "이", "가")} 벌써 신발을 벗고 있다.`, `You reach the ${pname(k)} listing. ${nm(S.cur?.id)} is already taking off their shoes.`)); }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null; const n = c.hoods.filter(x => c.seen[x]).length;
      return { later: !open_(), ic: "🏠", color: "#c49a6c", t: L(`${jo(nm(c.id), "과", "와")} 방 보러 가기 ${n}/3`, `Room hunting with ${nm(c.id)} ${n}/3`), m: n < 3 ? c.hoods.filter(x => !c.seen[x]).map(pname).join(", ") : L("어디를 권할지 고르기", "Pick one to recommend"), go: () => show() };
    });
    // 친구가 지금 사는 동네: 이사를 도왔으면 그 동네, 같이 방을 골랐으면 그 동네, 아니면 본가(campus-homedinner.js)
    K.friendHome = id => K.moving?.state?.homes?.[id] || S.moved[id] || K.homeDinner?.home?.(id) || null;
    K.roomHunt = { ask, arrive, inspect, recommend, best, open: () => show(), cur: () => S.cur, LISTING, get state() { return S; } };
  });
})();
