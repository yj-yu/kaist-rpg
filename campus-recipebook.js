/* campus-recipebook.js: 📓 반찬가게 할머니의 젖은 공책. 시내 이야기 하나(네 장). 중구 남쪽 동네(260m), 9~19시.
   - 1장: 오래된 반찬가게 최 할머니(지어낸 인물)의 요리 공책이 장맛비에 젖어 글씨가 번졌다. 손주에게 물려주고 싶다.
   - 2장 맛보고 맞히기: 반찬 셋. 할머니 귀띔을 듣고 번진 칸의 재료를 고른다(보기 셋). 둘 이상 맞히면 통과, 아니면 내일.
   - 3장 다시 쓰기: 공책을 어떻게 적을지 고른다(셋 중 하나).
   - 4장 나눔 날: 다음 일요일 11~15시. 친구를 셋까지 부른다(+3). 동네 어르신들께 반찬 나눔, 반찬 통(가방).
   이벤트 recipeStep {ch}, recipeDone {ids}
   API: KRPG.recipeBook = {open(), accept(), taste(i), write(i), share(ids), DISHES, STYLES, state}  저장 "kaist.recipebook.v1"  끄기 ?recipebook=0, 시험 ?recipeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]recipebook=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.recipebook.v1", ANY = /[?&]recipeany=1\b/.test(location.search), PLACE = "junggu-south";
  // 반찬: [이름, 할머니 귀띔, [맞는 재료, 틀린 둘]]
  const DISHES = [
    [["🫘 콩자반", "🫘 Sweet soy beans"], ["\"간장 넣고 졸이다가 마지막에 반짝반짝 윤기 나라고 넣는 거.\"", "\"Simmer in soy sauce, and at the end add the thing that makes it shine.\""], [["물엿", "Rice syrup"], ["식초", "Vinegar"], ["고춧가루", "Chili flakes"]]],
    [["🥬 시금치나물", "🥬 Seasoned spinach"], ["\"데쳐서 꼭 짜고, 고소한 냄새 나게 한 숟갈.\"", "\"Blanch, squeeze it hard, and one spoon of the thing that smells nutty.\""], [["참기름", "Sesame oil"], ["버터", "Butter"], ["케첩", "Ketchup"]]],
    [["🥒 오이소박이", "🥒 Stuffed cucumber kimchi"], ["\"오이 가른 속에 초록 줄기를 송송 썰어 채워.\"", "\"Into the split cucumbers, stuff finely chopped green stalks.\""], [["부추", "Garlic chives"], ["시금치", "Spinach"], ["대파 뿌리", "Leek roots"]]]
  ];
  const STYLES = [
    [["할머니 말 그대로 '자박자박하게'도 적고, 옆에 숟가락 계량도 같이 적는다", "Write Grandma's own words like 'just barely covered', with spoon measures beside them"], 1],
    [["그램 숫자만 표로 깔끔하게 적는다", "Only a neat table of grams"], 0],
    [["사진만 찍어 붙인다", "Just paste in photos"], 0]
  ];
  let S = { ch: 0, di: 0, ok: 0, failDay: -1, shareDay: -1, ids: [], done: 0, style: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const shuf = (n, seed) => { const o = [...Array(n).keys()], r = mix(seed); for (let i = n - 1; i > 0; i--) { const j = (r >>> (i * 3)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const openNow = () => ANY || (h() >= 9 && h() < 19);
    const ready = () => near() && openNow();
    const nextSun = () => { let k = (7 - wd()) % 7; if (k === 0) k = 7; return d() + k; };
    const shareNow = () => ANY || (d() === S.shareDay && h() >= 11 && h() < 15);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.banchan_box) K.bag.ITEMS.banchan_box = { ic: "🍱", n: ["할머니 반찬 통", "Grandma's side-dish box"], price: 0, hp: 25, d: ["콩자반, 시금치나물, 오이소박이가 칸칸이. HP +25.", "Sweet beans, spinach, and cucumber kimchi in neat compartments. HP +25."] }; };
    setTimeout(reg, 0);
    const step = ch => { S.ch = ch; save(); K.emit("recipeStep", { ch }); };
    function accept() { if (S.ch !== 0 || !ready()) return false; step(1); return true; }
    function taste(i) {
      if (S.ch !== 1 || !ready() || (!ANY && S.failDay === d()) || i < 0 || i > 2) return null;
      const good = i === 0; if (good) S.ok++;
      S.di++;
      const res = { good, want: DISHES[S.di - 1][2][0] };
      if (S.di >= DISHES.length) {
        res.end = true; res.pass = S.ok >= 2; S.di = 0; S.ok = 0;
        if (res.pass) { K.rpg?.addXP?.(30, L("맛보고 맞히기", "Taste test")); step(2); } else { S.failDay = d(); save(); }
      } else save();
      return res;
    }
    function write(i) {
      if (S.ch !== 2 || !ready() || !STYLES[i]) return null;
      if (!STYLES[i][1]) return { ok: false };
      S.style = i; S.shareDay = ANY ? d() : nextSun(); K.rpg?.addXP?.(20, L("공책 다시 쓰기", "Rewriting the notebook")); step(3); return { ok: true };
    }
    function share(ids) {
      if (S.ch !== 3 || !near() || !shareNow()) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 3);
      for (const id of ids) K.bonds?.add?.(id, 3, "recipe");
      S.ids = ids; S.done = 1; reg(); K.bag?.add?.("banchan_box", 1);
      K.clock?.advance?.(150);
      K.life?.add?.("hunger", 20); K.life?.add?.("social", 15 + ids.length * 5);
      K.rpg?.addXP?.(80 + ids.length * 10, L("반찬 나눔", "Side-dish sharing"));
      step(4);
      K.emit("recipeDone", { ids });
      return { ids };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.done || S.ch === 0) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      const m = [null, L("반찬 맛보고 번진 재료 맞히기, 9~19시", "Taste and guess the smudged ingredients, 9:00-19:00"), L("공책 다시 쓰기, 9~19시", "Rewrite the notebook, 9:00-19:00"), L(`나눔 날: ${Math.max(0, S.shareDay - d())}일 뒤 일요일 11~15시`, `Sharing day: Sunday in ${Math.max(0, S.shareDay - d())} day(s), 11:00-15:00`)][S.ch];
      return q ? { ic: "📓", color: "#a7c957", later: S.ch === 3 && !shareNow(), t: L("반찬가게 할머니의 젖은 공책", "The side-dish grandma's soaked notebook"), m, x: q.x, z: q.z, place: pname() } : null;
    });
    // 화면
    let dialog = null, sel = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "recipebook"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const say = t => el("p", "say", t);
    const col = b => { b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
    function open(last) {
      const parts = [el("h2", null, L("📓 반찬가게 할머니의 젖은 공책", "📓 The side-dish grandma's soaked notebook"))];
      if (last) parts.push(last);
      if (S.done) { parts.push(el("p", null, L("가게 선반에 새 공책이 꽂혀 있다. 표지에 손주 이름과 '할머니 맛'이라고 적혀 있다.", "A new notebook sits on the shop shelf. The cover reads the grandchild's name and 'Grandma's Taste'."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 골목 반찬가게에서 열어요. 9~19시.`, `Open this at the side-dish shop in ${pname()}. 9:00-19:00.`))); return frame(parts); }
      if (S.ch === 3) {
        if (!shareNow()) { parts.push(el("p", null, L(`나눔 날은 ${Math.max(0, S.shareDay - d())}일 뒤 일요일 11~15시예요.`, `Sharing day is Sunday in ${Math.max(0, S.shareDay - d())} day(s), 11:00-15:00.`))); return frame(parts); }
        parts.push(el("p", null, L("가게 앞 평상에 반찬 통이 줄지어 있다. 최 할머니가 앞치마를 건넨다. 같이 나를 친구를 셋까지 불러요.", "Side-dish boxes line the bench outside the shop. Grandma Choi hands you an apron. Call up to three friends to help deliver.")));
        const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of friends().slice(0, 8)) { const on = sel.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < 3 ? [...sel, id] : sel; open(); }); b.dataset.mate = id; fb.append(b); }
        parts.push(fb);
        const g = btn(L("🍱 반찬 나누러 가기", "🍱 Go deliver the side dishes"), () => { const r = share(sel); if (!r) return; sel = []; const p = el("div"); p.id = "recipebook-done"; p.append(say(L("골목 끝 집까지 반찬 통을 다 돌렸다. 돌아오니 최 할머니가 새 공책을 쓰다듬으며 웃는다. \"이제 우리 손주도 이 맛 낼 수 있겠다.\"", "You deliver boxes all the way to the last house in the alley. Back at the shop, Grandma Choi strokes the new notebook and smiles. \"Now my grandchild can make this taste too.\""))); for (const id of r.ids) p.append(el("p", "sub", L(`${nm(id)}: "어르신이 손 잡고 안 놔주셔서 한참 있었어."`, `${nm(id)}: "A grandma held my hand and wouldn't let go for a while."`))); p.append(el("p", "sub", L("🍱 할머니 반찬 통을 가방에 넣었다.", "🍱 Grandma's side-dish box added to your bag."))); open(p); });
        g.dataset.step = "share"; g.style.marginTop = "6px"; parts.push(g);
        return frame(parts);
      }
      if (!openNow()) { parts.push(el("p", null, L("반찬가게는 9~19시에 열어요.", "The side-dish shop is open 9:00-19:00."))); return frame(parts); }
      if (S.ch === 0) {
        parts.push(el("p", null, L("골목 반찬가게. 최 할머니가 물에 불은 공책을 펼쳐 보인다. \"장맛비에 다 번졌어. 손주한테 물려주려던 건데. 내 손이 요즘 떨려서 다시 쓰기도 힘들고.\"", "A side-dish shop in the alley. Grandma Choi opens a swollen, water-stained notebook. \"The monsoon rain smudged it all. I meant to pass it to my grandchild. My hands shake these days, so rewriting is hard.\"")));
        const b = btn(L("📓 제가 다시 써 드릴게요", "📓 I'll rewrite it for you"), () => { if (accept()) open(say(L("최 할머니: \"고마워라. 그럼 먼저 맛부터 봐. 번진 칸은 혀로 채우는 거야.\"", "Grandma Choi: \"Bless you. Taste first, then. You fill the smudged parts with your tongue.\""))); }); b.dataset.step = "accept"; parts.push(b);
      } else if (S.ch === 1) {
        if (!ANY && S.failDay === d()) parts.push(el("p", null, L("오늘 반찬은 다 팔렸다. 내일 다시 맛봐요.", "Today's side dishes are sold out. Taste again tomorrow.")));
        else {
          const D = DISHES[S.di];
          parts.push(el("p", "sub", L(`${S.di + 1}/${DISHES.length}. 번진 칸에 들어갈 재료는?`, `${S.di + 1}/${DISHES.length}. Which ingredient goes in the smudged spot?`)), el("p", null, P(D[0])), el("p", null, `👵 ${P(D[1])}`));
          for (const j of shuf(3, `taste:${S.di}:${d()}`)) { const b = col(btn(P(D[2][j]), () => { const r = taste(j); if (!r) return open(); open(say(r.end ? (r.pass ? L("최 할머니: \"혀가 좋네. 이제 받아 적기만 하면 돼.\"", "Grandma Choi: \"Good tongue. Now you just need to write it down.\"") : L("최 할머니: \"내일 새로 무치면 다시 먹어 봐.\"", "Grandma Choi: \"Come taste again tomorrow when I make a fresh batch.\"")) : r.good ? L("할머니가 \"그렇지!\" 하고 웃는다.", "Grandma laughs: \"That's it!\"") : L(`할머니가 고개를 젓는다. "${P(r.want)}야."`, `Grandma shakes their head. "It's ${P(r.want).toLowerCase()}."`))); })); b.dataset.taste = j; parts.push(b); }
        }
      } else if (S.ch === 2) {
        parts.push(el("p", null, L("새 공책을 펼쳤다. 어떻게 적을까요?", "You open a fresh notebook. How will you write it?")));
        for (const i of shuf(STYLES.length, "style:" + d())) { const b = col(btn(P(STYLES[i][0]), () => { const r = write(i); if (!r) return; open(say(r.ok ? L("최 할머니: \"그래, '자박자박'이 들어가야 내 맛이지. 일요일에 동네 어르신들한테 나눠 드리자.\"", "Grandma Choi: \"Yes, it needs 'just barely covered' to taste like mine. Let's share with the neighborhood elders on Sunday.\"") : L("최 할머니: \"음, 이걸로는 우리 손주가 내 맛을 모를 것 같은데.\"", "Grandma Choi: \"Hmm, with that my grandchild won't know how mine tastes.\""))); })); b.dataset.style = i; parts.push(b); }
      }
      frame(parts);
    }
    K.recipeBook = { open, accept, taste, write, share, DISHES, STYLES, get state() { return S; } };
  });
})();
