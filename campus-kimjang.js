/* campus-kimjang.js: 🥬 노은 시장 김장 품앗이. 주말 9~16시, 노은 동네(noeun, 260m)의 반찬가게 박 할머니가 일손을 구한다. 주에 한 번.
   - 가을, 겨울(10~2월)은 배추 김장, 봄, 여름은 열무김치. 다섯 단계를 순서대로 눌러야 한다. 틀리면 할머니가 바로잡아 준다.
   - 친구를 둘까지 데려가면 같이 버무리며 우정 +3. 끝나면 김치 한 통(가방, 체력 회복)과 요리 재료 김치 3.
   - 세 번째 품앗이에서 할머니가 비법(배 한 쪽)을 알려 준다.
   이벤트 kimjang {kind, miss, ids, n}
   API: KRPG.kimjang = {open(), start(ids), step(k), kind(), state, cur}  저장 "kaist.kimjang.v1"  끄기 ?kimjang=0, 시험 ?kimjangany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]kimjang=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.kimjang.v1", ANY = /[?&]kimjangany=1\b/.test(location.search), PLACE = "noeun";
  let S = { wk: -1, n: 0, perfect: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // 단계: [아이콘, 이름, 틀렸을 때 할머니 말]
  const STEPS = {
    cabbage: [
      ["🧂", ["배추 소금에 절이기", "Salt the cabbage"], ["\"생배추에 양념 바르면 다 겉돈다. 소금부터.\"", "\"Season raw cabbage and it all slides off. Salt first.\""]],
      ["🚿", ["헹궈서 물 빼기", "Rinse and drain"], ["\"짜서 못 먹어. 헹궈야지.\"", "\"Too salty to eat. Rinse it.\""]],
      ["🌶️", ["고춧가루, 젓갈로 소 버무리기", "Mix the chili and fish-sauce filling"], ["\"소가 있어야 넣지. 버무리는 게 먼저야.\"", "\"You need filling before you can stuff it. Mix first.\""]],
      ["🥬", ["잎 사이사이 소 넣기", "Stuff the filling between the leaves"], ["\"아이고, 순서가 엉켰네. 잎마다 소부터.\"", "\"Oh dear, out of order. Filling in every leaf first.\""]],
      ["🫙", ["통에 꾹꾹 눌러 담기", "Press it into the jars"], ["\"다 됐다. 이제 담자.\"", "\"All done. Now we pack it.\""]]
    ],
    yeolmu: [
      ["🔪", ["열무 다듬기", "Trim the young radish"], ["\"흙 붙은 채로 담글 거야? 다듬어야지.\"", "\"Pickle it with the dirt on? Trim it first.\""]],
      ["🧂", ["소금 살짝 뿌려 절이기", "Salt it lightly"], ["\"열무는 살살 절여. 그게 먼저.\"", "\"Young radish needs a light salting. That comes first.\""]],
      ["🚿", ["살살 헹구기", "Rinse gently"], ["\"세게 주무르면 풋내 난다. 살살 헹궈.\"", "\"Squeeze it hard and it turns grassy. Rinse gently.\""]],
      ["🥣", ["밀가루 풀에 양념 풀기", "Stir the seasoning into flour paste"], ["\"국물 맛은 풀에서 나와. 풀 먼저.\"", "\"The broth comes from the paste. Paste first.\""]],
      ["🫙", ["통에 담고 국물 붓기", "Pack it and pour the broth"], ["\"다 됐다. 이제 담자.\"", "\"All done. Now we pack it.\""]]
    ]
  };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const hash = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 6;
    const month = () => K.clock?.calendar?.month ?? 3;
    const kind = () => (month() >= 10 || month() <= 2) ? "cabbage" : "yeolmu";
    const openNow = () => ANY || ((wd() === 0 || wd() === 6) && h() >= 9 && h() < 16);
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const wk = () => Math.floor(d() / 7);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.kimchi_jar) K.bag.ITEMS.kimchi_jar = { ic: "🫙", n: ["할머니 김치 한 통", "Grandma's kimchi jar"], price: 0, hp: 40, d: ["체력 40 회복 (노은 시장 박 할머니와 담근 김치)", "Heals 40 HP (made with Grandma Park at Noeun market)"] }; };
    setTimeout(reg, 0);
    let R = null, dialog = null;
    function start(ids) {
      if (R || S.wk === wk() || !near() || !openNow()) return null;
      ids = [...new Set(ids || [])].filter(id => friends().includes(id)).slice(0, 2);
      const k = kind(), order = STEPS[k].map((_, i) => i);
      const seed = hash("kj" + d());
      const shuffled = order.slice(); let r = seed || 1;
      for (let i = shuffled.length - 1; i > 0; i--) { r = (Math.imul(r, 1103515245) + 12345) >>> 0; const j = (r >>> 8) % (i + 1); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; }
      R = { kind: k, ids, next: 0, miss: 0, shuffled }; S.wk = wk(); save(); return R;
    }
    function step(i) {
      if (!R || !STEPS[R.kind][i]) return null;
      if (i !== R.next) { R.miss++; return { ok: false, say: P(STEPS[R.kind][R.next][2]) }; }
      R.next++;
      if (R.next < STEPS[R.kind].length) return { ok: true };
      const r = R; R = null; S.n++; if (!r.miss) S.perfect++; save(); reg();
      K.bag?.add?.("kimchi_jar", 1);
      try { const c = K.cooking?.state; if (c?.pan) { c.pan.kimchi = (c.pan.kimchi || 0) + 3; const o = JSON.parse(localStorage.getItem("kaist.cooking.v1") || "{}"); o.pan = c.pan; localStorage.setItem("kaist.cooking.v1", JSON.stringify(o)); } } catch (e) {}
      for (const id of r.ids) K.bonds?.add?.(id, 3, "kimjang");
      K.rpg?.addXP?.(r.miss ? 40 : 60, L("김장 품앗이", "Kimchi-making help")); K.clock?.advance?.(120);
      K.life?.add?.("social", 10 + r.ids.length * 5);
      const secret = S.n === 3;
      if (secret) K.rpg?.addXP?.(30, L("할머니 비법", "Grandma's secret"));
      K.emit("kimjang", { kind: r.kind, miss: r.miss, ids: r.ids, n: S.n });
      return { ok: true, end: { ...r, secret } };
    }
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "kimjang"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, kind() === "cabbage" ? L("🥬 노은 시장 김장 품앗이", "🥬 Kimjang at Noeun Market") : L("🥬 노은 시장 열무김치 품앗이", "🥬 Young-radish kimchi at Noeun Market"));
    function workView(last) {
      const st = STEPS[R.kind], parts = [title()];
      parts.push(el("p", "sub", L(`${R.next}/${st.length} 단계. 다음은 뭘 할까?`, `Step ${R.next}/${st.length}. What comes next?`)));
      if (R.ids.length) parts.push(el("p", "sub", L(`같이 하는 친구: ${R.ids.map(id => emo(id) + " " + nm(id)).join(", ")}`, `Helping: ${R.ids.map(id => emo(id) + " " + nm(id)).join(", ")}`)));
      if (last) parts.push(el("p", "say", last));
      const done = el("p", null, st.slice(0, R.next).map(s => s[0]).join(" → ") || " "); parts.push(done);
      const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:4px";
      for (const i of R.shuffled) {
        if (i < R.next) continue;
        const s = st[i], b = btn(`${s[0]} ${P(s[1])}`, () => {
          const r = step(i); if (!r) return;
          if (r.end) return endView(r.end);
          workView(r.ok ? (R.ids.length ? L(`${nm(R.ids[hash(R.next) % R.ids.length])}: "오, 손 빠르다!"`, `${nm(R.ids[hash(R.next) % R.ids.length])}: "Whoa, you're quick!"`) : L("할머니가 고개를 끄덕인다.", "Grandma nods.")) : L(`박 할머니: ${r.say}`, `Grandma Park: ${r.say}`));
        });
        b.dataset.step = i; box.append(b);
      }
      parts.push(box); frame(parts);
    }
    function endView(r) {
      const h3 = el("h3", null, r.miss ? L("🫙 김치 완성!", "🫙 Kimchi done!") : L("🌟 손맛 인정!", "🌟 Grandma approves!")); h3.id = "kimjang-done";
      const parts = [title(), h3];
      parts.push(el("p", null, r.miss ? L("할머니가 김치 한 쪽을 찢어 입에 넣어 준다. \"처음엔 다 그래. 맛은 좋다.\"", "Grandma tears off a strip and feeds it to you. \"Everyone fumbles at first. Tastes good, though.\"") : L("할머니가 김치 한 쪽을 찢어 입에 넣어 준다. \"어디서 배웠어? 우리 가게 물려줘야겠네.\" 옆 가게 사장님까지 웃는다.", "Grandma tears off a strip and feeds it to you. \"Where'd you learn that? I should hand you the shop.\" Even the shopkeeper next door laughs.")));
      if (r.secret) parts.push(el("p", "say", L("박 할머니: \"너니까 알려 준다. 소에 배 한 쪽 갈아 넣어. 단맛이 달라.\"", "Grandma Park: \"Only telling you this. Grate a slice of pear into the filling. The sweetness changes everything.\"")));
      if (r.ids.length) parts.push(el("p", "sub", L(`${r.ids.map(nm).join(", ")}: 고무장갑 낀 채로 사진을 찍었다. 우정 +3`, `${r.ids.map(nm).join(", ")}: a photo in rubber gloves. Bond +3`)));
      parts.push(el("p", "sub", L(`가방에 김치 한 통, 요리 재료 김치 +3, XP +${r.miss ? 40 : 60}`, `Kimchi jar in your bag, +3 kimchi for cooking, +${r.miss ? 40 : 60} XP`)));
      frame(parts);
    }
    function open() {
      if (R) return workView();
      const parts = [title()];
      if (S.wk === wk()) { parts.push(el("p", null, L("이번 주 품앗이는 끝났어요. 다음 주말에 또 와요.", "This week's help is done. Come back next weekend."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 동네 시장이에요. 버스나 도시철도로 가요.`, `It's the market in ${pname()}. Take a bus or the metro.`))); return frame(parts); }
      if (!openNow()) { parts.push(el("p", null, L("토, 일요일 아침 9시부터 오후 4시까지 일손을 구해요.", "Help wanted Saturdays and Sundays, 9 a.m. to 4 p.m."))); return frame(parts); }
      parts.push(el("p", null, kind() === "cabbage" ? L("반찬가게 박 할머니: \"배추가 백 포기야. 학생, 손 좀 빌려줘. 김치 한 통 싸 줄게.\"", "Grandma Park at the side-dish shop: \"A hundred heads of cabbage. Lend me a hand, student. You'll take a jar home.\"") : L("반찬가게 박 할머니: \"열무가 좋길래 잔뜩 샀어. 학생, 좀 도와줘. 한 통 싸 줄게.\"", "Grandma Park at the side-dish shop: \"The young radish looked good so I bought a pile. Help me out? You'll take a jar home.\"")));
      const fs = friends(), pick = new Set();
      const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      if (fs.length) {
        parts.push(el("p", "sub", L("친구를 둘까지 데려갈 수 있어요.", "You can bring up to two friends.")));
        for (const id of fs) { const b = btn(`${emo(id)} ${nm(id)}`, () => { if (pick.has(id)) pick.delete(id); else if (pick.size < 2) pick.add(id); b.style.outline = pick.has(id) ? "2px solid #f6c453" : ""; }); b.dataset.mate = id; box.append(b); }
      }
      const go = btn(L("🧤 고무장갑 끼기", "🧤 Put on rubber gloves"), () => { if (start([...pick])) workView(); }); go.id = "kimjang-go"; go.style.marginTop = "8px";
      parts.push(box, go); frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => R ? { ic: "🥬", color: "#c0392b", t: L("김장 품앗이 중", "Making kimchi"), m: `${R.next}/5`, go: () => open() } : null);
    K.kimjang = { open, start, step, kind, get state() { return S; }, get cur() { return R; } };
  });
})();
