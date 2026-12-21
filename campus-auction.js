/* campus-auction.js: 🍎 노은 새벽 경매 대신 서기. 시내 이야기 하나(네 장). 노은 동네(260m).
   - 1장 9~19시: 과일가게 정 사장님(지어낸 인물)이 발목을 다쳤다. 내일 새벽 경매에 대신 나가 달라고 한다.
   - 2장 9~19시: 이 시장 손짓 배우기(지어낸 단순한 규칙: 편 손가락 수, 손바닥을 뒤집으면 5 더하기). 셋 가운데 둘 이상 맞히면 통과.
   - 3장 새벽 5~8시(배운 다음 날부터): 사과 세 상자. 상자마다 지금 손 들기, 한 번 더 기다리기, 넘기기 가운데 하나. 둘 이상 잘 고르면 통과, 아니면 다음 새벽.
   - 4장 9~19시: 가게로 배달. 친구를 둘까지 부른다(+3). 새벽 사과(가방).
   이벤트 auctionStep {ch}, auctionDone {ids, good}
   API: KRPG.auction = {open(), accept(), sign(i), lot(i), deliver(ids), SIGNS, LOTS, state}  저장 "kaist.auction.v1"  끄기 ?auction=0, 시험 ?auctionany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]auction=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.auction.v1", ANY = /[?&]auctionany=1\b/.test(location.search), PLACE = "noeun";
  // 손짓 문제: [모양, 답, 보기 셋(답 포함)]
  const SIGNS = [
    [["✌️ 손가락 둘을 펴고 손바닥을 뒤집는다", "✌️ Two fingers up, palm flipped"], 7, [7, 2, 5]],
    [["🖐️ 엄지를 접고 손가락 넷을 편다", "🖐️ Thumb folded, four fingers up"], 4, [4, 9, 6]],
    [["🤟 손가락 셋을 펴고 손바닥을 뒤집는다", "🤟 Three fingers up, palm flipped"], 8, [8, 3, 6]]
  ];
  const ACTS = [["✋ 지금 손 든다", "✋ Raise your hand now"], ["⏳ 한 번 더 기다린다", "⏳ Wait one more call"], ["🙅 넘긴다", "🙅 Pass"]];
  // 상자: [모습, 맞는 행동 번호, 풀이]
  const LOTS = [
    [["빛깔 좋고 단단한 부사 한 상자. 옆 중도매인 셋이 벌써 눈짓을 주고받는다.", "A box of firm, bright Fuji apples. Three other buyers are already trading glances."], 0, ["좋은 물건은 망설이면 놓친다.", "Hesitate on good stock and it's gone."]],
    [["겉은 멀쩡한데, 아래 칸 사과에 멍이 보인다.", "Looks fine on top, but the bottom layer is bruised."], 2, ["정 사장님 가게엔 멍든 사과를 못 놓는다.", "Owner Jeong's shop can't sell bruised apples."]],
    [["괜찮은 홍로인데 아무도 관심이 없다. 값이 조금씩 내려간다.", "Decent Hongro apples, but nobody's interested. The price keeps dropping."], 1, ["찾는 사람이 없으면 한 번 더 기다려도 된다.", "If no one wants it, you can afford to wait one more call."]]
  ];
  let S = { ch: 0, si: 0, ok: 0, li: 0, lok: 0, good: 0, learnDay: -1, failDay: -1, ids: [], done: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const shuf = (n, seed) => { const o = [...Array(n).keys()], r = mix(seed); for (let i = n - 1; i > 0; i--) { const j = (r >>> (i * 3)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const dayNow = () => ANY || (h() >= 9 && h() < 19);
    const dawnNow = () => ANY || (h() >= 5 && h() < 8 && d() > S.learnDay && S.failDay !== d());
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.dawn_apple) K.bag.ITEMS.dawn_apple = { ic: "🍎", n: ["새벽 경매 사과", "Dawn-auction apple"], price: 0, hp: 15, buff: 5, d: ["내가 손 들어 받아 온 사과. HP +15, 10분 동안 XP +5%.", "An apple from a box you won yourself. HP +15, +5% XP for 10 min."] }; };
    setTimeout(reg, 0);
    const step = ch => { S.ch = ch; save(); K.emit("auctionStep", { ch }); };
    function accept() { if (S.ch !== 0 || !near() || !dayNow()) return false; step(1); return true; }
    function sign(n) {
      if (S.ch !== 1 || !near() || !dayNow()) return null;
      const Q = SIGNS[S.si], good = n === Q[1]; if (good) S.ok++;
      S.si++;
      const res = { good, want: Q[1] };
      if (S.si >= SIGNS.length) {
        res.end = true; res.pass = S.ok >= 2; S.si = 0; S.ok = 0;
        if (res.pass) { S.learnDay = ANY ? d() - 1 : d(); K.rpg?.addXP?.(25, L("경매 손짓", "Auction hand signs")); step(2); } else save();
      } else save();
      return res;
    }
    function lot(i) {
      if (S.ch !== 2 || !near() || !dawnNow() || !ACTS[i]) return null;
      const Lt = LOTS[S.li], good = i === Lt[1]; if (good) S.lok++;
      S.li++;
      const res = { good, why: Lt[2] };
      if (S.li >= LOTS.length) {
        res.end = true; res.pass = S.lok >= 2; S.good = S.lok; S.li = 0; S.lok = 0;
        if (res.pass) { K.rpg?.addXP?.(35, L("새벽 경매", "Dawn auction")); K.life?.add?.("energy", -15); step(3); } else { S.failDay = d(); save(); }
      } else save();
      return res;
    }
    function deliver(ids) {
      if (S.ch !== 3 || !near() || !dayNow()) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 2);
      for (const id of ids) K.bonds?.add?.(id, 3, "auction");
      S.ids = ids; S.done = 1; reg(); K.bag?.add?.("dawn_apple", 2);
      K.clock?.advance?.(60);
      K.life?.add?.("social", 10 + ids.length * 5);
      K.rpg?.addXP?.(70 + S.good * 10 + ids.length * 10, L("사과 배달", "Apple delivery"));
      step(4);
      K.emit("auctionDone", { ids, good: S.good });
      return { ids };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.done || S.ch === 0) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      const m = [null, L("경매 손짓 배우기, 9~19시", "Learn the auction hand signs, 9:00-19:00"), L("새벽 5~8시 경매장", "Auction hall, 5:00-8:00 a.m."), L("가게로 사과 배달, 9~19시", "Deliver the apples to the shop, 9:00-19:00")][S.ch];
      return q ? { ic: "🍎", color: "#e76f51", later: S.ch === 2 ? !dawnNow() : !dayNow(), t: L("노은 새벽 경매 대신 서기", "Standing in at the Noeun dawn auction"), m, x: q.x, z: q.z, place: pname() } : null;
    });
    // 화면
    let dialog = null, sel = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "auction"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const say = t => el("p", "say", t);
    const col = b => { b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
    function open(last) {
      const parts = [el("h2", null, L("🍎 노은 새벽 경매 대신 서기", "🍎 Standing in at the Noeun dawn auction"))];
      if (last) parts.push(last);
      if (S.done) { parts.push(el("p", null, L("정 사장님 가게 앞 사과 상자에 '새벽에 학생이 받아 온 사과'라고 적혀 있다.", "The apple crate outside Owner Jeong's shop has a sign: 'Apples a student won at dawn.'"))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 시장에서 열어요.`, `Open this at the ${pname()} market.`))); return frame(parts); }
      if (S.ch === 2) {
        if (!dawnNow()) { parts.push(el("p", null, S.failDay === d() ? L("오늘 경매는 끝났다. 다음 새벽 5~8시에 다시 와요.", "Today's auction is over. Come back next dawn, 5:00-8:00.") : L("경매는 새벽 5~8시예요. 배운 다음 날부터 나갈 수 있어요.", "The auction runs 5:00-8:00 a.m., starting the day after you learn the signs."))); return frame(parts); }
        const Lt = LOTS[S.li];
        parts.push(el("p", "sub", L(`경매장, 상자 ${S.li + 1}/${LOTS.length}. 경매사의 목소리가 빨라진다.`, `Auction hall, lot ${S.li + 1}/${LOTS.length}. The auctioneer speeds up.`)), el("p", null, P(Lt[0])));
        ACTS.forEach((a, i) => { const b = col(btn(P(a), () => { const r = lot(i); if (!r) return open(); open(say(r.end ? (r.pass ? L("경매가 끝났다. 정 사장님에게 문자: \"잘했어! 낮에 가게로 가져와 줘.\"", "The auction's over. A text from Owner Jeong: \"Great job! Bring them to the shop later today.\"") : L("손이 엉켰다. 정 사장님: \"괜찮아, 내일 새벽에 한 번 더.\"", "You fumbled it. Owner Jeong: \"It's okay, one more try tomorrow at dawn.\"")) : `${r.good ? "👍" : "🤔"} ${P(r.why)}`)); })); b.dataset.lot = i; parts.push(b); });
        return frame(parts);
      }
      if (!dayNow()) { parts.push(el("p", null, L("가게는 9~19시에 열어요.", "The shop is open 9:00-19:00."))); return frame(parts); }
      if (S.ch === 3) {
        parts.push(el("p", null, L("받아 온 사과 상자를 수레에 실었다. 같이 나를 친구를 둘까지 불러요.", "The crates you won are on a cart. Call up to two friends to help haul them.")));
        const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of friends().slice(0, 8)) { const on = sel.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < 2 ? [...sel, id] : sel; open(); }); b.dataset.mate = id; fb.append(b); }
        parts.push(fb);
        const g = btn(L("🛒 가게로 배달", "🛒 Deliver to the shop"), () => { const r = deliver(sel); if (!r) return; sel = []; const p = el("div"); p.id = "auction-done"; p.append(say(L("정 사장님이 깁스한 다리로 절뚝이며 나와 상자를 연다. \"이야, 내가 받아도 이보단 못했겠다.\" 사과 두 알을 쥐여 준다.", "Owner Jeong hobbles out in a cast and opens a crate. \"Wow, I couldn't have done better myself.\" Jeong presses two apples into your hands."))); for (const id of r.ids) p.append(el("p", "sub", L(`${nm(id)}: "수레 생각보다 무겁다. 근데 사과 냄새 좋다."`, `${nm(id)}: "The cart's heavier than I thought. Smells great though."`))); p.append(el("p", "sub", L("🍎 새벽 경매 사과 둘을 가방에 넣었다.", "🍎 Two dawn-auction apples added to your bag."))); open(p); });
        g.dataset.step = "deliver"; g.style.marginTop = "6px"; parts.push(g);
        return frame(parts);
      }
      if (S.ch === 0) {
        parts.push(el("p", null, L("노은 시장 과일가게. 정 사장님이 발목에 붕대를 감고 있다. \"새벽 경매 나가야 하는데 이 발로는 못 서. 학생, 대신 손 좀 들어 줄 수 있어?\"", "A fruit stall at Noeun market. Owner Jeong has an ankle wrapped. \"I need to be at the dawn auction, but I can't stand on this. Could you raise your hand for me?\"")));
        const b = btn(L("🍎 제가 나가 볼게요", "🍎 I'll go for you"), () => { if (accept()) open(say(L("정 사장님: \"고마워! 먼저 손짓부터 배워. 이 시장은 손가락으로 값을 불러.\"", "Owner Jeong: \"Thanks! First learn the signs. At this market we bid with our fingers.\""))); }); b.dataset.step = "accept"; parts.push(b);
      } else if (S.ch === 1) {
        parts.push(el("p", "sub", L("정 사장님: \"편 손가락이 그 수야. 손바닥을 뒤집으면 5를 더해.\"", "Owner Jeong: \"Raised fingers are the number. Flip your palm to add five.\"")));
        const Q = SIGNS[S.si];
        parts.push(el("p", "sub", `${S.si + 1}/${SIGNS.length}`), el("p", null, P(Q[0])));
        const row = el("div"); row.style.cssText = "display:flex;gap:6px";
        for (const j of shuf(3, `sign:${S.si}:${d()}`)) { const n = Q[2][j]; const b = btn(String(n), () => { const r = sign(n); if (!r) return; open(say(r.end ? (r.pass ? L("정 사장님: \"됐다! 내일 새벽 5시, 경매장에서 봐. 아, 난 못 가지.\"", "Owner Jeong: \"You've got it! Tomorrow, 5 a.m., the auction hall. Oh right, I can't go.\"") : L("정 사장님: \"헷갈리지? 다시 해 보자.\"", "Owner Jeong: \"Confusing, huh? Let's go again.\"")) : r.good ? L("정 사장님이 엄지를 든다.", "Owner Jeong gives a thumbs up.") : L(`정 사장님: "답은 ${r.want}."`, `Owner Jeong: "That's ${r.want}."`))); }); b.dataset.sign = n; row.append(b); }
        parts.push(row);
      }
      frame(parts);
    }
    K.auction = { open, accept, sign, lot, deliver, SIGNS, LOTS, get state() { return S; } };
  });
})();
