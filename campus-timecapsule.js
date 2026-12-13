/* campus-timecapsule.js: ⏳ 타임캡슐. 오리연못가 벚나무 아래에 60일 뒤의 나에게 보내는 캡슐을 묻고, 날이 되면 같은 자리에서 연다.
   - 묻을 때: 세 가지 물음(60일 뒤 바라는 나, 지금 좋아하는 곳, 미래의 나에게 한마디)에 답하고, 가방 물건 하나를 넣을 수 있다. 우정 2단계 이상 친구 둘까지 한 줄씩 함께 넣는다.
   - 바라는 나는 실제로 잰다: 친구(우정 2단계 이상 둘 더), 공부(레벨 둘 더), 대전(버스, 지하철 열 번). 이루면 XP 40 더.
   - 열 때: 그때 답과 친구 쪽지를 다시 읽는다. 넣은 물건이 돌아오고, 같이 묻은 친구는 우정 +2(why "timecapsule"). XP 80.
   - 연못에서 25m 안이어야 묻고 연다. 휴대폰 ⏳ 앱.
   이벤트 timeCapsule {step: "bury"|"open", ids, goal, met, item, n}
   API: KRPG.timeCapsule = {open(), bury(a, b, c, item), dig(), due(), near(), progress(), GOALS, state}  저장 "kaist.timecapsule.v1"  끄기 ?timecapsule=0, 시험 ?timecapsuleany=1(자리 검사 끔) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]timecapsule=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.timecapsule.v1", ANY = /[?&]timecapsuleany=1\b/.test(location.search);
  const SPOT = { x: 140, z: 218 }, WAIT = 60;
  const GOALS = [
    ["friends", "🤝", ["친구가 많은 사람", "Someone with lots of friends"], ["우정 2단계 친구 둘 더", "Two more close friends"]],
    ["study", "📚", ["공부를 꾸준히 한 사람", "Someone who studied steadily"], ["레벨 둘 더", "Two more levels"]],
    ["city", "🚌", ["대전을 구석구석 아는 사람", "Someone who knows every corner of Daejeon"], ["버스, 지하철 열 번", "Ten bus or subway rides"]]
  ];
  const PLACES = [
    ["🦆", ["오리연못 벤치", "The duck pond bench"]],
    ["📖", ["도서관 창가 자리", "The library window seat"]],
    ["🚌", ["버스 맨 뒷자리", "The back seat of the bus"]]
  ];
  const WORDS = [
    ["지금도 밥은 잘 챙겨 먹지?", "Still eating properly, right?"],
    ["힘든 날도 있었겠지만, 여기까지 온 거 잘했어.", "There were hard days, but you made it this far. Well done."],
    ["그때 하려던 거, 아직 안 했으면 지금 해.", "That thing you meant to do? If you haven't yet, do it now."]
  ];
  const NOTES = [
    ["60일 뒤에도 우리 같이 밥 먹고 있을 거지?", "Sixty days from now, we'll still be grabbing meals together, right?"],
    ["이거 열 때 내가 옆에 있으면 아이스크림 사.", "If I'm next to you when you open this, you're buying ice cream."],
    ["미래의 너, 지금보다 조금만 덜 바쁘길.", "Future you, I hope you're a little less busy than now."],
    ["이 쪽지 기억나? 나는 벌써 잊어버렸을 듯.", "Remember this note? I've probably forgotten it already."],
    ["연못 거위들 아직 거기 있어? 안부 전해 줘.", "Are the pond geese still there? Say hi for me."]
  ];
  let S = { cur: null, n: 0, rides: 0, past: [] };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const pos = () => K.player?.pos || K.player?.position || K.camera?.position || null;
    const near = () => { if (ANY) return true; const p = pos(); return !!p && Math.hypot(p.x - SPOT.x, p.z - SPOT.z) <= 25; };
    const close2 = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id);
    const xpLv = () => K.rpg?.level?.() || 0;
    const items = () => Object.entries(K.bag?.state?.inv || {}).filter(([id, n]) => n > 0 && K.bag.ITEMS?.[id] && !K.bag.ITEMS[id].slot).map(([id]) => id).slice(0, 4);
    const itemName = id => { const it = K.bag?.ITEMS?.[id]; return it ? `${it.ic} ${P(it.n)}` : id; };
    const due = () => !!S.cur && d() >= S.cur.at;
    function progress() {
      const c = S.cur; if (!c) return null;
      const g = c.goal;
      if (g === "friends") return { now: close2().length - c.base, need: 2 };
      if (g === "study") return { now: xpLv() - c.base, need: 2 };
      return { now: S.rides - c.base, need: 10 };
    }
    function bury(a, b, c, item) {
      if (S.cur || !near() || !GOALS[a] || !PLACES[b] || !WORDS[c]) return null;
      if (item && !(K.bag?.state?.inv?.[item] > 0 && items().includes(item))) item = null;
      if (item) { K.bag.state.inv[item]--; try { localStorage.setItem("kaist.bag.v1", JSON.stringify(K.bag.state)); } catch (e) {} }
      const goal = GOALS[a][0];
      const pool = close2().sort((x, y) => (K.bonds?.score?.(y) || 0) - (K.bonds?.score?.(x) || 0)).slice(0, 2);
      const notes = pool.map((id, i) => [id, mix(d() + ":" + id + i) % NOTES.length]);
      const base = goal === "friends" ? close2().length : goal === "study" ? xpLv() : S.rides;
      S.cur = { day: d(), at: d() + WAIT, goal, base, place: b, word: c, item: item || null, notes };
      save();
      K.rpg?.addXP?.(20, L("타임캡슐 묻기", "Burying a time capsule"));
      pool.forEach(id => K.bonds?.add?.(id, 1, "timecapsule"));
      K.emit("timeCapsule", { step: "bury", ids: pool, goal, met: false, item: item || null, n: S.n });
      return S.cur;
    }
    function dig() {
      if (!due() || !near()) return null;
      const c = S.cur, pr = progress(), met = pr.now >= pr.need;
      const ids = c.notes.map(n => n[0]);
      S.cur = null; S.n++; S.past.push({ day: c.day, goal: c.goal, met }); if (S.past.length > 8) S.past.shift(); save();
      if (c.item) K.bag?.add?.(c.item, 1);
      const here = ids.filter(id => !K.abroad?.away?.(id));
      here.forEach(id => K.bonds?.add?.(id, 2, "timecapsule"));
      K.rpg?.addXP?.(80 + (met ? 40 : 0), L("타임캡슐 열기", "Opening a time capsule"));
      K.life?.add?.("social", 15);
      K.emit("timeCapsule", { step: "open", ids, goal: c.goal, met, item: c.item, n: S.n });
      return { c, met, pr, ids, here };
    }
    K.on("busRide", e => { if (S.cur && (e?.mode === "bus" || e?.mode === "subway")) { S.rides++; save(); } });

    // 열 날이 되면 한 번 알림
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 4) return; tick = 0;
      if (due() && S.cur.told !== d() && !S.cur.toldOnce) {
        S.cur.toldOnce = 1; save();
        K.toast?.("⏳ " + L(`${WAIT}일 전에 묻은 타임캡슐을 열 날이에요. 오리연못 벚나무 아래로!`, `The time capsule you buried ${WAIT} days ago is ready. Head to the cherry tree by the duck pond!`), true);
      }
    });

    let dialog = null;
    function show(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "timecapsule"; document.body.append(dialog); }
      dialog.replaceChildren(el("h2", null, L("⏳ 타임캡슐", "⏳ Time capsule")), ...parts, btn(L("닫기", "Close"), () => dialog.close()));
      if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [];
      if (S.cur && !due()) {
        const pr = progress(), g = GOALS.find(x => x[0] === S.cur.goal);
        parts.push(el("p", null, L(`오리연못 벚나무 아래에 묻어 둔 캡슐. 열기까지 ${S.cur.at - d()}일.`, `Buried under the cherry tree by the duck pond. ${S.cur.at - d()} days to go.`)));
        parts.push(el("p", "sub", `${g[1]} ${P(g[2])}: ${P(g[3])} (${Math.max(0, Math.min(pr.now, pr.need))}/${pr.need})`));
        if (S.cur.notes.length) parts.push(el("p", "sub", L("같이 묻은 친구: ", "Buried with: ") + S.cur.notes.map(n => emo(n[0]) + " " + nm(n[0])).join(", ")));
        return show(parts);
      }
      if (!near()) {
        parts.push(el("p", null, due() ? L("열 날이 됐어요! 오리연못 벚나무 아래(연못 25m 안)에서 열 수 있어요.", "It's time! Open it under the cherry tree by the duck pond (within 25 m).")
          : L("오리연못 벚나무 아래(연못 25m 안)에서 60일 뒤의 나에게 캡슐을 묻을 수 있어요.", "Under the cherry tree by the duck pond (within 25 m), you can bury a capsule for yourself sixty days from now.")));
        if (S.n) parts.push(el("p", "sub", L(`지금까지 연 캡슐 ${S.n}개`, `Capsules opened so far: ${S.n}`)));
        return show(parts);
      }
      if (due()) {
        const b = btn(L("🪏 파서 연다", "🪏 Dig it up and open"), () => {
          const r = dig(); if (!r) return open();
          const g = GOALS.find(x => x[0] === r.c.goal), out = [];
          const box = el("div"); box.id = "timecapsule-opened";
          box.append(el("p", "say", L(`${WAIT}일 전의 내가 쓴 종이: "${P(g[2])}이 되어 있기를."`, `A note from ${WAIT} days ago: "I hope I've become ${P(g[2]).replace(/^Someone/, "someone")}."`)));
          box.append(el("p", null, r.met ? L(`✅ 이뤘다! ${P(g[3])} (${r.pr.now}/${r.pr.need}) XP +40`, `✅ Done! ${P(g[3])} (${r.pr.now}/${r.pr.need}) XP +40`)
            : L(`아직은 반쯤. ${P(g[3])} (${Math.max(0, r.pr.now)}/${r.pr.need}). 그래도 괜찮다.`, `Halfway there. ${P(g[3])} (${Math.max(0, r.pr.now)}/${r.pr.need}). That's okay too.`)));
          box.append(el("p", null, L(`그때 좋아하던 곳: ${PLACES[r.c.place][0]} ${P(PLACES[r.c.place][1])}`, `Favorite spot back then: ${PLACES[r.c.place][0]} ${P(PLACES[r.c.place][1])}`)));
          box.append(el("p", "say", "\"" + P(WORDS[r.c.word]) + "\""));
          r.c.notes.forEach(([id, k]) => box.append(el("p", null, `${emo(id)} ${nm(id)}: "${P(NOTES[k])}"` + (r.here.includes(id) ? L(" (우정 +2)", " (bond +2)") : ""))));
          if (r.c.item) box.append(el("p", "sub", L(`넣어 둔 ${itemName(r.c.item)}, 가방에 돌아왔다. 포장이 조금 바랬다.`, `The ${itemName(r.c.item)} you packed is back in your bag. The wrapper has faded a little.`)));
          out.push(box); show(out);
        });
        b.id = "timecapsule-dig"; parts.push(el("p", null, L("벚나무 뿌리 옆, 돌 세 개로 표시해 둔 자리.", "Next to the cherry tree roots, the spot you marked with three stones.")), b);
        return show(parts);
      }
      // 묻기: 세 물음
      const pick = { a: -1, b: -1, c: -1, item: null };
      const qs = [["a", ["60일 뒤의 나는…", "Sixty days from now, I hope I'm…"], GOALS.map(g => g[1] + " " + P(g[2]))],
        ["b", ["지금 제일 좋아하는 곳", "My favorite place right now"], PLACES.map(p => p[0] + " " + P(p[1]))],
        ["c", ["미래의 나에게 한마디", "A word to future me"], WORDS.map(P)]];
      parts.push(el("p", "sub", L("빈 캔에 종이를 접어 넣는다. 60일 뒤에 열 수 있다.", "You fold paper into an empty can. It opens in sixty days.")));
      const go = btn(L("⏳ 묻는다", "⏳ Bury it"), () => {
        const r = bury(pick.a, pick.b, pick.c, pick.item); if (!r) return;
        const box = el("div"); box.id = "timecapsule-buried";
        box.append(el("p", "say", L("흙을 덮고 돌 세 개를 올렸다. 60일 뒤에 다시 만나자.", "You cover it with soil and place three stones on top. See you in sixty days.")));
        r.notes.forEach(([id, k]) => box.append(el("p", null, `${emo(id)} ${nm(id)}${L("도 쪽지를 넣었다.", " slipped in a note too.")}`)));
        show([box]);
      });
      go.id = "timecapsule-go"; go.disabled = true;
      const ready = () => { go.disabled = !(pick.a >= 0 && pick.b >= 0 && pick.c >= 0); };
      qs.forEach(([k, q, opts]) => {
        parts.push(el("p", "say", P(q)));
        opts.forEach((t, i) => { const b = btn(t, () => { pick[k] = i; b.parentNode.querySelectorAll(`button[data-q="${k}"]`).forEach(x => x.style.outline = ""); b.style.outline = "2px solid #ffd166"; ready(); }); b.dataset.q = k; b.dataset.i = i; parts.push(b); });
      });
      const its = items();
      if (its.length) {
        parts.push(el("p", "say", L("같이 넣을 물건(골라도, 안 골라도 돼요)", "Something to pack with it (optional)")));
        its.forEach(id => { const b = btn(itemName(id), () => { pick.item = pick.item === id ? null : id; b.parentNode.querySelectorAll('button[data-q="item"]').forEach(x => x.style.outline = ""); if (pick.item) b.style.outline = "2px solid #ffd166"; }); b.dataset.q = "item"; b.dataset.i = id; parts.push(b); });
      }
      const fr = close2();
      if (fr.length) parts.push(el("p", "sub", L("친구 쪽지도 함께: ", "Friends' notes go in too: ") + fr.sort((x, y) => (K.bonds?.score?.(y) || 0) - (K.bonds?.score?.(x) || 0)).slice(0, 2).map(nm).join(", ")));
      parts.push(go);
      show(parts);
    }
    K.timeCapsule = { open, bury, dig, due, near, progress, GOALS, get state() { return S; } };
  });
})();
