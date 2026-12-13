/* campus-puffer.js: 🍿 유성 장날 뻥튀기 할아버지. 시내 이야기 하나(네 장). 유성 동네(260m), 장날(4, 9로 끝나는 날) 8~18시.
   - 1장: 사십 년 뻥튀기를 튀긴 박 할아버지(지어낸 인물)가 올해를 끝으로 그만둔다. 기계를 물려받을 사람이 없다.
   - 2장 튀기기 배우기: 세 번. 바늘, 소리, 냄새를 보고 알맞은 때를 고른다(보기 셋). 둘 이상 맞히면 통과, 아니면 다음 장날.
   - 3장 이을 사람 찾기: 장터 사람 셋 이야기를 듣고 기계를 맡길 사람을 고른다.
   - 4장 물려주는 날: 다음 장날. 친구를 셋까지 부른다(온 친구마다 +3). 첫 '뻥이요!'를 같이 외치고, 뻥튀기 한 봉지(가방).
   이벤트 puffStep {ch}, puffDone {ids}
   API: KRPG.puffer = {open(), accept(), pop(i), heir(i), hand(ids), ROUNDS, HEIRS, state}  저장 "kaist.puffer.v1"  끄기 ?puffer=0, 시험 ?pufferany=1(자리, 시각, 장날 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]puffer=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.puffer.v1", ANY = /[?&]pufferany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 튀기기: [상황, [맞는 때, 틀린 둘]]
  const ROUNDS = [
    [["쌀을 넣고 기계를 돌린다. 압력 바늘이 천천히 오른다.", "You load the rice and crank the machine. The pressure needle creeps up."], [["바늘이 표시선에 닿을 때까지 고르게 돌린다", "Keep turning evenly until the needle hits the mark"], ["빨리 끝내려고 불을 세게 올린다", "Crank up the flame to finish faster"], ["바늘이 반쯤 왔을 때 연다", "Open it when the needle's halfway"]]],
    [["바늘이 표시선에 닿았다. 둘레에 아이들과 어르신들이 모여 있다.", "The needle hits the mark. Kids and grandparents are gathered around."], [["\"뻥이요!\" 하고 크게 외친 뒤 연다", "Shout \"Pop coming!\" loudly, then open it"], ["아무 말 없이 바로 연다", "Open it without a word"], ["사람들이 다 갈 때까지 기다린다", "Wait until everyone leaves"]]],
    [["두 번째 판. 이번엔 옥수수다. 고소한 냄새가 올라오기 시작한다.", "Second batch: corn this time. A nutty smell starts to rise."], [["할아버지처럼 냄새가 짙어질 때까지 조금 더 돌린다", "Like Grandpa, keep turning a little longer until the smell deepens"], ["냄새가 나자마자 연다", "Open it the moment you smell anything"], ["탄내가 날 때까지 둔다", "Leave it until it smells burnt"]]]
  ];
  // 이을 사람: [이름, 이야기, 맞는가]
  const HEIRS = [
    [["🧑‍🍳 떡집 막내딸", "🧑‍🍳 The rice-cake shop's youngest daughter"], ["\"어릴 때부터 할아버지 옆에서 귀 막고 구경했어요. 기계 소리가 좋아요. 주말 장날은 제가 맡을 수 있어요.\"", "\"I've watched Grandpa with my ears covered since I was little. I love the sound of the machine. I can take the weekend market days.\""], 1],
    [["🧔 지나가던 사업가", "🧔 A passing businessman"], ["\"기계만 팔면 사 갈게요. 공장에서 대량으로 튀기면 되죠.\"", "\"Sell me the machine. We'll mass-produce it in a factory.\""], 0],
    [["🧒 장터 꼬마", "🧒 A market kid"], ["\"제가 할래요! 근데 불은 무서워요.\"", "\"I'll do it! But fire scares me.\""], 0]
  ];
  let S = { ch: 0, ri: 0, ok: 0, failDay: -1, handDay: -1, ids: [], done: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const shuf = (n, seed) => { const o = [...Array(n).keys()], r = mix(seed); for (let i = n - 1; i > 0; i--) { const j = (r >>> (i * 3)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, date = () => K.clock?.calendar?.date ?? 4;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const marketDay = () => ANY || date() % 5 === 4;
    const openNow = () => ANY || (marketDay() && h() >= 8 && h() < 18);
    const ready = () => near() && openNow();
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.puff_bag) K.bag.ITEMS.puff_bag = { ic: "🍿", n: ["물려주는 날 뻥튀기", "Handover-day puffed rice"], price: 0, hp: 15, buff: 10, d: ["박 할아버지 기계의 마지막 판이자 새 주인의 첫 판. HP +15, 10분 동안 XP +10%.", "Grandpa Park's last batch and the new owner's first. HP +15, +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    const step = ch => { S.ch = ch; save(); K.emit("puffStep", { ch }); };
    function accept() { if (S.ch !== 0 || !ready()) return false; step(1); return true; }
    function pop(i) {
      if (S.ch !== 1 || !ready() || (!ANY && S.failDay === d()) || i < 0 || i > 2) return null;
      const good = i === 0; if (good) S.ok++;
      S.ri++;
      const res = { good };
      if (S.ri >= ROUNDS.length) {
        res.end = true; res.pass = S.ok >= 2; S.ri = 0; S.ok = 0;
        if (res.pass) { K.rpg?.addXP?.(30, L("뻥튀기 배우기", "Learning to pop")); step(2); } else { S.failDay = d(); save(); }
      } else save();
      return res;
    }
    function heir(i) {
      if (S.ch !== 2 || !ready() || !HEIRS[i]) return null;
      if (!HEIRS[i][2]) return { ok: false };
      S.handDay = d(); K.rpg?.addXP?.(20, L("이을 사람", "A successor")); step(3); return { ok: true };
    }
    const handNow = () => ANY || (d() > S.handDay && openNow());
    function hand(ids) {
      if (S.ch !== 3 || !near() || !handNow()) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 3);
      for (const id of ids) K.bonds?.add?.(id, 3, "puffer");
      S.ids = ids; S.done = 1; reg(); K.bag?.add?.("puff_bag", 1);
      K.clock?.advance?.(90);
      K.life?.add?.("fun", 20); K.life?.add?.("hunger", 10); if (ids.length) K.life?.add?.("social", 15);
      K.rpg?.addXP?.(80 + ids.length * 10, L("물려주는 날", "Handover day"));
      step(4);
      K.emit("puffDone", { ids });
      return { ids };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.done || S.ch === 0) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      const m = [null, L("장날 8~18시, 뻥튀기 배우기", "Market day 8:00-18:00, learn to pop"), L("장날, 기계를 이을 사람 찾기", "Market day, find a successor"), L("다음 장날, 물려주는 날", "Next market day, the handover")][S.ch];
      return q ? { ic: "🍿", color: "#e9c46a", later: !openNow() || (S.ch === 3 && !handNow()), t: L("유성 장날 뻥튀기 할아버지", "The puffed-rice grandpa at Yuseong market"), m, x: q.x, z: q.z, place: pname() } : null;
    });
    // 화면
    let dialog = null, sel = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "puffer"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const say = t => el("p", "say", t);
    const col = b => { b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
    function open(last) {
      const parts = [el("h2", null, L("🍿 유성 장날 뻥튀기 할아버지", "🍿 The puffed-rice grandpa at Yuseong market"))];
      if (last) parts.push(last);
      if (S.done) { parts.push(el("p", null, L("장날마다 떡집 막내딸이 기계를 돌린다. 박 할아버지는 옆 의자에 앉아 \"뻥이요!\"만 외친다.", "Every market day the rice-cake shop's daughter turns the machine. Grandpa Park sits beside her and just shouts \"Pop coming!\""))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 장터에서 열어요. 장날(4, 9로 끝나는 날) 8~18시.`, `Open this at the ${pname()} market. Market days (dates ending in 4 or 9), 8:00-18:00.`))); return frame(parts); }
      if (!openNow()) { parts.push(el("p", null, L("할아버지는 장날(4, 9로 끝나는 날) 8~18시에만 나와요.", "Grandpa only comes out on market days (dates ending in 4 or 9), 8:00-18:00."))); return frame(parts); }
      if (S.ch === 3) {
        if (!handNow()) { parts.push(el("p", null, L("물려주는 날은 다음 장날이에요.", "The handover is on the next market day."))); return frame(parts); }
        parts.push(el("p", null, L("기계 둘레에 장터 사람들이 모였다. 떡집 막내딸이 장갑을 낀다. 같이 지켜볼 친구를 셋까지 불러요.", "Market folks gather around the machine. The rice-cake shop's daughter pulls on gloves. Call up to three friends to watch.")));
        const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of friends().slice(0, 8)) { const on = sel.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < 3 ? [...sel, id] : sel; open(); }); b.dataset.mate = id; fb.append(b); }
        parts.push(fb);
        const g = btn(L("📣 다 같이 \"뻥이요!\"", "📣 All together: \"Pop coming!\""), () => { const r = hand(sel); if (!r) return; sel = []; const p = el("div"); p.id = "puffer-done"; p.append(say(L("뻥! 하얀 김 속에서 쌀알이 꽃처럼 터진다. 박 할아버지가 새 주인의 등을 두드리고, 첫 봉지를 당신에게 건넨다.", "Pop! Rice bursts like blossoms in the white steam. Grandpa Park pats the new owner's back and hands the first bag to you."))); for (const id of r.ids) p.append(el("p", "sub", L(`${nm(id)}: "귀 막는 거 깜빡했어. 근데 이 소리 좋다."`, `${nm(id)}: "Forgot to cover my ears. But I love that sound."`))); p.append(el("p", "sub", L("🍿 뻥튀기 한 봉지를 가방에 넣었다.", "🍿 A bag of puffed rice added to your bag."))); open(p); });
        g.dataset.step = "hand"; g.style.marginTop = "6px"; parts.push(g);
        return frame(parts);
      }
      if (S.ch === 0) {
        parts.push(el("p", null, L("장터 끝, 까맣게 그을린 무쇠 기계 앞에 박 할아버지가 앉아 있다. \"사십 년 했어. 올해까지만 하려고. 근데 이 녀석 맡길 사람이 없네.\"", "At the end of the market, Grandpa Park sits beside a soot-black iron machine. \"Forty years I've done this. This year's my last. But there's no one to take this old thing.\"")));
        const b = btn(L("🍿 제가 배워 볼게요", "🍿 Let me learn"), () => { if (accept()) open(say(L("박 할아버지: \"허허, 학생이? 좋아. 귀부터 막고 따라 해.\"", "Grandpa Park: \"Ha, a student? All right. Cover your ears and follow me.\""))); }); b.dataset.step = "accept"; parts.push(b);
      } else if (S.ch === 1) {
        if (!ANY && S.failDay === d()) parts.push(el("p", null, L("오늘은 쌀이 다 떨어졌다. 다음 장날에 다시 해요.", "Out of rice for today. Try again next market day.")));
        else {
          const R = ROUNDS[S.ri];
          parts.push(el("p", "sub", L(`${S.ri + 1}/${ROUNDS.length}판`, `Batch ${S.ri + 1}/${ROUNDS.length}`)), el("p", null, P(R[0])));
          for (const j of shuf(3, `pop:${S.ri}:${d()}`)) { const b = col(btn(P(R[1][j]), () => { const r = pop(j); if (!r) return open(); open(say(r.end ? (r.pass ? L("박 할아버지: \"손이 좋네. 이제 이 녀석 맡을 사람만 찾으면 돼.\"", "Grandpa Park: \"Good hands. Now we just need someone to take this old thing.\"") : L("박 할아버지: \"다음 장날에 한 번 더 하자. 처음엔 다 그래.\"", "Grandpa Park: \"Let's try again next market day. Everyone starts like this.\"")) : r.good ? L("할아버지가 고개를 끄덕인다.", "Grandpa nods.") : L("할아버지가 \"어허!\" 하고 손을 잡는다.", "Grandpa grabs your hand: \"Whoa there!\""))); })); b.dataset.pop = j; parts.push(b); }
        }
      } else if (S.ch === 2) {
        parts.push(el("p", "sub", L("장터 사람들이 하나둘 말을 건넨다. 기계를 누구에게 맡길까요?", "Market folks chime in one by one. Who should take the machine?")));
        for (const i of shuf(HEIRS.length, "heir:" + d())) { const H = HEIRS[i]; parts.push(el("p", null, `${P(H[0])}: ${P(H[1])}`)); const b = col(btn(L(`이 사람에게 맡긴다: ${P(H[0])}`, `Choose: ${P(H[0])}`), () => { const r = heir(i); if (!r) return; open(say(r.ok ? L("박 할아버지: \"그래, 저 애라면 소리를 알지. 다음 장날에 넘겨주자.\"", "Grandpa Park: \"Yes, she knows the sound. We'll hand it over next market day.\"") : L("박 할아버지: \"글쎄, 이 녀석은 장터에 있어야 하는데.\"", "Grandpa Park: \"Hmm, this old thing belongs at the market.\""))); })); b.dataset.heir = i; parts.push(b); }
      }
      frame(parts);
    }
    K.puffer = { open, accept, pop, heir, hand, ROUNDS, HEIRS, get state() { return S; } };
  });
})();
