/* campus-course.js: 🧭 주말 나들이 코스 짜기. 토, 일요일 8~14시에 친구 둘까지와 시내 동네 세 곳 코스를 짜고, 그 순서대로 버스, 지하철, 타슈로 직접 다닌다.
   - 친구마다 오늘 바라는 것 하나(맛집, 자연, 구경, 쇼핑)를 말한다. 동네마다 맞는 갈래가 있다.
   - 코스 순서대로 내리면(busRide to) 그 동네에서 친구들이 한마디. 바라던 갈래면 기뻐한다.
   - 세 곳을 21시 전에 다 돌면 끝: 친구마다 우정 +2, 바라던 곳마다 +1(셋까지), 모두 한 번 이상 만족하면 +1 더. XP 30 + 맞힌 곳마다 10.
   - 날이 바뀌면 코스는 흐지부지(벌 없음). 이레에 한 번.
   why "course". 이벤트 courseDone {ids, hits, hoods, all}
   API: KRPG.course = {open(), plan(ids, hoods), arrive(hood), wants(id), TAGS, CATS, state}  저장 "kaist.course.v1"  끄기 ?course=0, 시험 ?courseany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]course=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.course.v1", ANY = /[?&]courseany=1\b/.test(location.search);
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const CATS = { food: ["🍜", ["맛집", "Good food"], ["오늘은 맛있는 거 먹으러 다니고 싶어.", "Today I want to eat good things."]], nature: ["🌳", ["자연", "Nature"], ["바람 쐬면서 좀 걷고 싶다.", "I want to walk and get some fresh air."]], culture: ["🏛️", ["구경", "Sights"], ["뭔가 볼 게 있는 데 가자. 전시든 옛 건물이든.", "Let's go see something. An exhibit, old buildings, anything."]], shop: ["🛍️", ["쇼핑", "Shopping"], ["구경하면서 소소하게 뭐 사고 싶어.", "I want to browse and buy little things."]] };
  const TAGS = {
    "yuseong-center": ["food"], "noeun": ["food", "shop"], "doryong-sinseong": ["culture"], "gwanpyeong-jeonmin": ["culture"],
    "dunsan-tanbang": ["culture", "shop"], "wolpyeong-galma": ["nature"], "doan-gwanjeo": ["nature"], "daeheung-eunhaeng-seonhwa": ["shop", "food", "culture"],
    "station-market": ["food", "shop"], "yongjeon-gayang": ["culture"], "daedeok-songchon": ["nature"], "junggu-south": ["food", "nature"]
  };
  // 동네에서 친구가 하는 말(맞을 때)
  const HAPPY = {
    food: ["\"여기 냄새부터 다르다. 줄 서도 괜찮아.\"", "\"It smells different here already. I don't mind the line.\""],
    nature: ["\"아, 숨 쉬는 것 같다. 여기 오길 잘했어.\"", "\"Ah, I can finally breathe. Glad we came.\""],
    culture: ["\"이런 데 혼자는 잘 안 오게 되는데, 같이 오니까 좋다.\"", "\"I never come to places like this alone. It's nice together.\""],
    shop: ["\"이거 봐, 귀엽지? 하나씩 사자.\"", "\"Look, isn't this cute? Let's each get one.\""]
  };
  let S = { week: -1, cur: null, n: 0, best: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 6, week = () => Math.floor(d() / 7);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const canStart = () => ANY || ((wd() === 0 || wd() === 6) && h() >= 8 && h() < 14);
    const wants = id => Object.keys(CATS)[mix(id + ":" + d() + ":want") % 4];
    const live = () => S.cur && S.cur.day === d();
    function plan(ids, hoods) {
      if (S.week === week() || live() || !canStart()) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 2);
      hoods = [...new Set(hoods || [])].filter(x => TAGS[x]);
      if (!ids.length || hoods.length !== 3) return null;
      S.cur = { day: d(), ids, hoods, at: 0, hits: Object.fromEntries(ids.map(id => [id, 0])), want: Object.fromEntries(ids.map(id => [id, wants(id)])) };
      save();
      return S.cur;
    }
    function arrive(hood) {
      if (!live() || S.cur.hoods[S.cur.at] !== hood) return null;
      const c = S.cur, lines = [];
      for (const id of c.ids) { const ok = TAGS[hood].includes(c.want[id]); if (ok) c.hits[id]++; lines.push([id, ok]); }
      c.at++; save();
      if (c.at < 3) return { hood, lines, done: false };
      if (!ANY && h() >= 21) { S.cur = null; save(); return { hood, lines, late: true }; }
      const ids = c.ids, hits = c.hits, all = ids.every(id => hits[id] > 0), score = ids.reduce((s, id) => s + Math.min(3, hits[id]), 0);
      S.cur = null; S.week = week(); S.n++; S.best = Math.max(S.best, score); save();
      for (const id of ids) K.bonds?.add?.(id, 2 + Math.min(3, hits[id]) + (all ? 1 : 0), "course");
      K.rpg?.addXP?.(30 + 10 * score, L("나들이 코스", "Outing route"));
      K.life?.add?.("fun", 15); K.life?.add?.("social", 15);
      K.emit("courseDone", { ids, hits, hoods: c.hoods, all });
      return { hood, lines, done: true, hits, all, ids };
    }
    K.on("busRide", e => {
      if (!live() || !e?.to || e.mode === "taxi") return;
      const r = arrive(e.to); if (!r) return;
      const say = r.lines.map(([id, ok]) => `${emo(id)} ${ok ? L(HAPPY[S.cur?.want?.[id] || wants(id)]?.[0] || "", HAPPY[S.cur?.want?.[id] || wants(id)]?.[1] || "") : L("\"여기도 괜찮네.\"", "\"This place is nice too.\"")}`).join("  ");
      K.toast?.(`🧭 ${pname(r.hood)}: ${say}`);
      if (r.done) setTimeout(() => open(summary(r)), 600);
      else if (r.late) K.toast?.(L("🧭 너무 늦어서 오늘 코스는 여기까지. 다음엔 일찍 나오자.", "🧭 Too late, so today's route ends here. Let's start earlier next time."));
    });
    function summary(r) {
      const p = el("div"); p.id = "course-done";
      for (const id of r.ids) p.append(el("p", "say", `${emo(id)} ${nm(id)}: ${r.hits[id] >= 2 ? L("\"오늘 코스 누가 짰어? 완전 내 취향이었어.\"", "\"Who planned today? It was totally my thing.\"") : r.hits[id] === 1 ? L("\"좋았어. 특히 그 동네!\"", "\"That was great. Especially that one place!\"") : L("\"다리는 아픈데 재밌었다.\"", "\"My legs hurt, but it was fun.\"")}`));
      p.append(el("p", "sub", r.all ? L("모두 한 번씩은 바라던 곳에 갔어요.", "Everyone got at least one place they wanted.") : L("다음엔 친구가 바라는 걸 더 챙겨 봐요.", "Next time, try to fit in more of what your friends want.")));
      return p;
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (live()) { const nx = S.cur.hoods[S.cur.at], q = (K.transit?.places?.() || []).find(p => p.id === nx); return { ic: "🧭", color: "#90be6d", t: L(`나들이 코스 ${S.cur.at + 1}/3`, `Outing route ${S.cur.at + 1}/3`), m: L(`다음: ${pname(nx)}(버스, 지하철, 타슈로)`, `Next: ${pname(nx)} (bus, metro or Tashu)`), x: q?.x, z: q?.z, place: pname(nx) }; }
      if (S.week === week() || !canStart() || !friends().length) return null;
      return { ic: "🧭", color: "#90be6d", t: L("주말 나들이 코스 짜기", "Plan a weekend outing route"), m: L("친구와 동네 세 곳, 14시 전에 출발", "Three neighborhoods with friends, set off before 14:00"), go: () => open(), later: true };
    });
    let dialog = null, sel = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "course"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🧭 주말 나들이 코스", "🧭 Weekend outing route"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { sel = null; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (live()) { parts.push(el("p", null, L(`코스: ${S.cur.hoods.map((x, i) => (i < S.cur.at ? "✔ " : "") + pname(x)).join(" → ")}`, `Route: ${S.cur.hoods.map((x, i) => (i < S.cur.at ? "✔ " : "") + pname(x)).join(" → ")}`)), el("p", "sub", L("순서대로 버스, 지하철, 타슈로 내려요.", "Get off at each one in order by bus, metro or Tashu."))); return fin(); }
      if (S.week === week()) { parts.push(el("p", null, L("이번 주 나들이는 다녀왔어요.", "You've done this week's outing."))); return fin(); }
      if (!canStart()) { parts.push(el("p", null, L("토, 일요일 8~14시에 친구와 코스를 짜고 출발해요.", "Plan a route with friends on Saturday or Sunday, 8:00-14:00."))); return fin(); }
      if (!sel || !sel.go) {
        sel = sel || { ids: new Set(), hoods: [] };
        const fs = friends();
        parts.push(el("p", null, L("같이 갈 친구를 둘까지 골라요. 오늘 바라는 걸 말해 줄 거예요.", "Pick up to two friends. They'll tell you what they want today.")));
        fs.slice(0, 8).forEach(id => { const on = sel.ids.has(id); const b = btn(`${on ? "☑️" : "⬜"} ${emo(id)} ${nm(id)}${on ? ` ${CATS[wants(id)][0]} ${P(CATS[wants(id)][1])}` : ""}`, () => { if (sel.ids.has(id)) sel.ids.delete(id); else if (sel.ids.size < 2) sel.ids.add(id); open(); }); b.dataset.mate = id; parts.push(b); });
        for (const id of sel.ids) parts.push(el("p", "say", `${emo(id)} ${nm(id)}: "${P(CATS[wants(id)][2])}"`));
        const go = btn(L("➡️ 동네 고르기", "➡️ Choose neighborhoods"), () => { if (sel.ids.size) { sel.go = true; open(); } }); go.id = "course-next"; parts.push(go);
        return fin();
      }
      parts.push(el("p", null, L(`가는 순서대로 세 곳을 골라요 (${sel.hoods.length}/3).`, `Pick three in the order you'll visit (${sel.hoods.length}/3).`)));
      const want = [...sel.ids].map(id => `${emo(id)} ${CATS[wants(id)][0]}`).join(" ");
      const legend = Object.values(CATS).map(c => `${c[0]} ${P(c[1])}`).join(", ");
      parts.push(el("p", "sub", L(`바라는 것: ${want}  (${legend})`, `Wants: ${want}  (${legend})`)));
      const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      for (const x of Object.keys(TAGS)) {
        const k = sel.hoods.indexOf(x), b = el("button", null, `${k >= 0 ? `${k + 1}. ` : ""}${pname(x)} ${TAGS[x].map(t => CATS[t][0]).join("")}`); b.type = "button"; b.style.color = "#eef2ff"; b.dataset.hood = x;
        b.onclick = () => { if (k >= 0) sel.hoods.splice(k, 1); else if (sel.hoods.length < 3) sel.hoods.push(x); open(); };
        box.append(b);
      }
      parts.push(box);
      const st = btn(L("🚌 출발", "🚌 Set off"), () => { const c = plan([...sel.ids], sel.hoods); if (!c) return; sel = null; open(); }); st.id = "course-go"; if (sel.hoods.length !== 3) st.disabled = true; parts.push(st);
      fin();
    }
    K.course = { open, plan, arrive, wants, TAGS, CATS, get state() { return S; } };
  });
})();
