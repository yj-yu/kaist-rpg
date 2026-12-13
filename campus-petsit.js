/* campus-petsit.js: 🐾 친구 고양이 돌봐 주기. 같이 입양한 친구 고양이(campus-friendpet.js)를, 친구가 본가에 가는 주말 사흘(금, 토, 일) 맡는다.
   - 목요일 19~23시 부탁 문자(입양 이레 뒤부터, 서른 날마다 한 번). 받으면 금, 토, 일 하루 한 번 8~22시에 친구가 사는 동네(K.friendHome)로 간다.
   - 들어가면 고양이가 숨어 있다. 소리와 낌새(방울 소리, 들썩이는 커튼, 떨어지는 털, 덜컹이는 상자)로 침대 밑, 커튼 뒤, 옷장 위, 상자 안 가운데 찾는다.
   - 친구 쪽지대로 밥 주기(사료 한 컵, 간식 하나). 한 번에 찾고 밥도 맞으면 그날 +2, 아니면 +1. 하루 빠지면 다음 날 화분이 엎어져 있다.
   - 월요일에 친구가 돌아오며 고맙다고(우정 = 다녀간 날 점수 합 + 사흘 다 오면 +2, why "petsit").
   이벤트 petSit {step: "ask"|"visit"|"done", id, day, first, food, pts}
   API: KRPG.petSit = {ask(id), accept(yes), arrive(hood), find(spot), feed(k), finish(), open(), SPOTS, state}  저장 "kaist.petsit.v1"  끄기 ?petsit=0, 시험 ?petsitany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]petsit=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.petsit.v1", ANY = /[?&]petsitany=1\b/.test(location.search);
  const SPOTS = {
    bed: [["침대 밑", "Under the bed"], ["바닥 가까이에서 방울 소리가 짤랑.", "A bell jingles somewhere near the floor."]],
    curtain: [["커튼 뒤", "Behind the curtain"], ["창 쪽에서 천이 살짝 들썩인다.", "Fabric stirs over by the window."]],
    top: [["옷장 위", "On top of the wardrobe"], ["머리 위에서 털 한 올이 팔랑 떨어진다.", "A single hair drifts down from above."]],
    box: [["현관 상자 안", "In the box by the door"], ["현관 옆 택배 상자가 혼자 덜컹.", "The parcel box by the door rattles by itself."]]
  };
  const FAV = { calm: "curtain", play: "top", shy: "box" };
  const FOOD = {
    right: ["사료 종이컵 한 컵, 간식 하나", "One paper cup of kibble, one treat"],
    full: ["그릇 가득 (이틀 치 미리)", "Fill the bowl (two days' worth)"],
    treats: ["간식 셋 (쓸쓸해 보여서)", "Three treats (it looks lonely)"]
  };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  let S = { cur: null, ask: null, last: -99, n: 0, best: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const FP = () => K.friendPet?.state;
    const catName = () => { const n = K.friendPet?.NAMES?.[FP()?.name]; return n ? P(n) : L("고양이", "the cat"); };
    const homeOf = id => K.friendHome?.(id) || K.homeDinner?.home?.(id) || "gwanpyeong-jeonmin";
    const pname = id => K.transit?.nameOf?.(id) || id;
    const nearHood = id => { const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const spotOf = day => { const fav = FAV[FP()?.cat] || "bed", ks = Object.keys(SPOTS), r = mix("ps" + day + (S.cur?.id || "")); return r % 2 ? fav : ks[(r >> 3) % ks.length]; };

    function ask(id) {
      if (S.cur || S.ask || !id) return null;
      S.ask = { id, day: d() }; save();
      K.toast?.(`🐾 ${emo(id)} ${nm(id)}: ` + L(`"이번 주말 본가 가는데 ${catName()} 밥 좀 부탁해도 돼? 금, 토, 일 하루 한 번만. 열쇠는 우편함 밑에!"`, `"I'm going home this weekend. Could you feed ${catName()}? Just once a day, Fri to Sun. Key's under the mailbox!"`), true);
      K.emit("petSit", { step: "ask", id });
      K.refreshGoals?.(); return S.ask;
    }
    function accept(yes = true) {
      const a = S.ask; if (!a) return null; S.ask = null; S.last = d();
      if (!yes) { save(); K.refreshGoals?.(); return { no: true }; }
      let start = d() + 1; if (!ANY) { const w0 = wd(); while ((w0 + (start - d())) % 7 !== 5) start++; }
      S.cur = { id: a.id, start: ANY ? d() : start, seen: {}, pts: 0, missed: 0 }; save();
      K.refreshGoals?.(); return S.cur;
    }
    const inWindow = () => { const c = S.cur; return !!c && (ANY || (d() >= c.start && d() <= c.start + 2 && h() >= 8 && h() < 22)); };
    let V = null; // 지금 방문 {spot, tries, found, food}
    function arrive(hood) {
      const c = S.cur; if (!c || V || hood !== homeOf(c.id) || !inWindow() || c.seen[d()]) return null;
      const mess = !ANY && d() > c.start && !c.seen[d() - 1];
      V = { spot: spotOf(d()), tries: 0, found: false, food: null, mess }; tryOpen(); return V;
    }
    function find(spot) {
      if (!V || V.found || !SPOTS[spot]) return null;
      V.tries++; if (spot === V.spot) V.found = true; return { ok: spot === V.spot };
    }
    function feed(k) {
      const c = S.cur; if (!V || !V.found || !FOOD[k]) return null;
      const pts = (V.tries === 1 && k === "right") ? 2 : 1;
      c.seen[d()] = pts; c.pts += pts; save();
      const r = { first: V.tries === 1, food: k, pts }; V = null;
      K.emit("petSit", { step: "visit", id: c.id, day: d(), ...r }); r.id = c.id; r.days = Object.keys(c.seen).length;
      K.rpg?.addXP?.(20 + pts * 10, L("고양이 돌보기", "Cat-sitting"));
      if (ANY && Object.keys(c.seen).length >= 3) finish();
      K.refreshGoals?.(); return r;
    }
    function finish() {
      const c = S.cur; if (!c) return null;
      const days = Object.keys(c.seen).length, all = days >= 3, pts = c.pts + (all ? 2 : 0);
      S.cur = null; S.n++; S.best = Math.max(S.best, pts); S.done = { id: c.id, day: d(), days, pts }; save();
      if (pts > 0) K.bonds?.add?.(c.id, pts, "petsit");
      K.emit("petSit", { step: "done", id: c.id, pts, days });
      K.toast?.(`🐾 ${emo(c.id)} ${nm(c.id)}: ` + (all ? L(`"나 왔어! ${catName()} 살 오른 것 같은데? 사흘 내내 와 줘서 고마워. 본가에서 귤 한 봉지 들고 왔어."`, `"I'm back! Did ${catName()} gain weight? Thanks for coming all three days. I brought you a bag of tangerines."`)
        : days ? L(`"다녀왔어. ${catName()} 챙겨 줘서 고마워. 화분은… 괜찮아, 원래 그 자리 싫어했어."`, `"I'm back. Thanks for looking after ${catName()}. The plant pot… it's fine, it never liked that spot."`)
        : L(`"${catName()} 밥그릇이 텅 비어 있더라… 바빴구나."`, `"${catName()}'s bowl was bone dry… I guess you were busy."`)), true);
      K.refreshGoals?.(); return { pts, days };
    }
    K.on("busRide", e => { if (S.cur && e?.to === homeOf(S.cur.id)) arrive(e.to); });

    let dialog = null;
    const ensure = () => { if (!dialog) { dialog = el("dialog", "album"); dialog.id = "petsit"; document.body.append(dialog); } };
    const otherOpen = () => !!document.querySelector("dialog[open]:not(#petsit)");
    function tryOpen() { if (V && !otherOpen()) visitView(); }
    function visitView(msg) {
      ensure(); const c = S.cur, parts = [el("h2", null, L(`🐾 ${nm(c.id)}네 집, ${catName()} 돌보기`, `🐾 ${nm(c.id)}'s place, looking after ${catName()}`))];
      if (msg) parts.push(el("p", "say", msg));
      const row = el("div", "row");
      if (!V.found) {
        if (!V.tries) {
          parts.push(el("p", null, V.mess ? L("문을 여니 화분이 엎어져 있다. 어제 안 와서 단단히 삐쳤다. 고양이는 안 보인다.", "The door opens on a knocked-over plant pot. Someone's sulking about yesterday. No cat in sight.") : L("우편함 밑 열쇠로 문을 연다. 조용하다. 고양이가 안 보인다.", "The key under the mailbox opens the door. Quiet. No cat in sight.")));
          parts.push(el("p", "say", P(SPOTS[V.spot][1])));
        }
        Object.keys(SPOTS).forEach(k => { const b = btn(P(SPOTS[k][0]), () => { const r = find(k); visitView(r.ok ? L(`찾았다! ${catName()}, 눈을 동그랗게 뜨고 나온다.`, `Found! ${catName()} peeks out, eyes round.`) : L("여긴 없다. 다시 귀를 기울인다.", "Not here. Listen again.")); }); b.dataset.spot = k; row.append(b); });
      } else {
        parts.push(el("p", null, L(`싱크대에 붙은 ${nm(c.id)}의 쪽지: "사료는 종이컵으로 한 컵, 간식은 하루에 딱 하나. 조르는 거 연기야!"`, `${nm(c.id)}'s note on the sink: "One paper cup of kibble, exactly one treat a day. The begging is an act!"`)));
        Object.keys(FOOD).sort((a, b) => mix("f" + d() + a) - mix("f" + d() + b)).forEach(k => { const b = btn(P(FOOD[k]), () => { const r = feed(k); endView(r); }); b.dataset.food = k; row.append(b); });
      }
      parts.push(row); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function endView(r) {
      ensure();
      const t = r.food === "right" ? L(`밥 먹는 사진을 ${nm(r.id)}에게 보냈다. 답장: "역시 믿고 맡길 사람!"`, `Sent a mealtime photo. Reply: "Knew I could count on you!"`)
        : r.food === "full" ? L("그릇 가득 부었더니 허겁지겁 먹고 바로 토했다. 치우고 사진은 안 보냈다.", "A full bowl got wolfed down and promptly thrown up. Cleaned it, skipped the photo.")
        : L("간식 셋을 받고 신나서 우다다. 사진 보내니 답장: \"그거 연기라니까!!\"", "Three treats sparked zoomies. The photo got a reply: \"I told you it's an act!!\"");
      const parts = [el("h2", null, L("🐾 오늘 돌보기 끝", "🐾 Done for today")), el("p", "say", t)];
      parts.push(el("p", null, L(`다녀간 날 ${r.days}/3`, `Days visited ${r.days}/3`)));
      const r2 = el("div", "row"); r2.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r2);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      if (V) return visitView();
      ensure(); const parts = [el("h2", null, L("🐾 고양이 돌보기", "🐾 Cat-sitting"))];
      if (S.ask) {
        parts.push(el("p", null, L(`${nm(S.ask.id)}의 부탁: 금, 토, 일 하루 한 번 ${pname(homeOf(S.ask.id))}에 가서 ${catName()} 밥 주기.`, `${nm(S.ask.id)} asks: once a day, Fri to Sun, go to ${pname(homeOf(S.ask.id))} and feed ${catName()}.`)));
        const r = el("div", "row"); const a = btn(L("맡겨 줘", "Leave it to me"), () => { accept(true); open(); }); a.dataset.accept = "1";
        r.append(a, btn(L("이번 주말은 어려워", "Can't this weekend"), () => { accept(false); dialog.close(); })); parts.push(r);
      } else if (S.cur) parts.push(el("p", null, L(`${pname(homeOf(S.cur.id))}, 금, 토, 일 8~22시 하루 한 번. 다녀간 날 ${Object.keys(S.cur.seen).length}/3`, `${pname(homeOf(S.cur.id))}, once a day Fri to Sun, 8:00-22:00. Days visited ${Object.keys(S.cur.seen).length}/3`)));
      else parts.push(el("p", null, L("지금 맡은 고양이는 없어요.", "No cat to look after right now.")));
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }

    let tick = 0;
    K.onFrame?.(dt => {
      tick += dt || 0; if (tick < 1) return; tick = 0;
      if (V) { if (!dialog?.open) tryOpen(); return; }
      if (ANY) return;
      const fp = FP();
      if (!S.cur && !S.ask && fp?.id && d() - (fp.day ?? d()) >= 7 && d() - S.last >= 30 && wd() === 4 && h() >= 19 && h() < 23 && !K.abroad?.away?.(fp.id)) ask(fp.id);
      if (S.ask && d() - S.ask.day >= 1) { S.ask = null; S.last = d(); save(); K.refreshGoals?.(); }
      const c = S.cur; if (!c) return;
      if (inWindow() && !c.seen[d()] && nearHood(homeOf(c.id))) arrive(homeOf(c.id));
      if (d() > c.start + 2) finish();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.ask) return { urgent: true, ic: "🐾", color: "#d9a27a", t: L("고양이 부탁", "Cat-sitting ask"), m: L(`${nm(S.ask.id)}에게 답하기`, `Answer ${nm(S.ask.id)}`), go: () => open() };
      const c = S.cur; if (!c) return null;
      const today = (ANY || (d() >= c.start && d() <= c.start + 2)) && !c.seen[d()];
      if (!today) return { later: true, ic: "🐾", color: "#d9a27a", t: L("고양이 돌보기", "Cat-sitting"), m: L(`금요일부터 ${pname(homeOf(c.id))}`, `From Friday, ${pname(homeOf(c.id))}`), go: () => open() };
      return { urgent: h() >= 18, ic: "🐾", color: "#d9a27a", t: L("고양이 밥 주기", "Feed the cat"), m: L(`${pname(homeOf(c.id))}, 22시까지 (${Object.keys(c.seen).length}/3)`, `${pname(homeOf(c.id))} by 22:00 (${Object.keys(c.seen).length}/3)`), go: () => open() };
    });
    K.petSit = { ask, accept, arrive, find, feed, finish, open, SPOTS, FOOD, cur: () => V, get state() { return S; } };
  });
})();
