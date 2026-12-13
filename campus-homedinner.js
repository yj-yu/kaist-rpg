/* campus-homedinner.js: 🍚 친구네 저녁 초대. 친한 친구(우정 2단계 이상)가 열흘쯤마다 "우리 집에서 밥 먹자"고 부른다.
   - 친구 집은 친구마다 정해진 대전 동네 하나(덜 가 본 동네 위주). 초대받은 다음 토요일(없으면 그다음 날부터 사흘) 18~21시, 그 동네 300m 안.
   - 1) 들고 갈 것: 가방 물건 하나(직접 만들거나 사 온 먹을거리면 좋아함) 또는 그 자리에서 과일 바구니(15,000원), 빈손도 된다.
     2) 저녁 자리 질문 셋(친구 부모님, 지어낸 인물): 솔직하고 다정한 답이 좋다.
     3) 밥 먹고: 설거지 돕기, 친구 동생과 놀기, 친구 어릴 적 앨범 보기 가운데 하나(친구가 좋아하는 것이면 더).
   - 끝나면 우정이 오르고 부모님이 반찬통을 싸 준다(가방, 체력 회복). 기한을 넘기면 친구가 "다음에 꼭" 하고 넘어간다.
   이벤트 homeDinner {id, gift, score, after, liked}
   API: KRPG.homeDinner = {open(), invite(id?), bring(item|"fruit"|null), answer(i), after(k), state, cur}  저장 "kaist.homedinner.v1"  끄기 ?homedinner=0, 시험 ?dinnerany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]homedinner=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.homedinner.v1", ANY = /[?&]dinnerany=1\b/.test(location.search), FRUIT = 15000, EVERY = 10;
  const HOODS = ["yongjeon-gayang", "daedeok-songchon", "gwanpyeong-jeonmin", "noeun", "doan-gwanjeo", "wolpyeong-galma", "junggu-south"];
  let S = { next: 3, cur: null, n: 0, homes: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, homes: o.homes || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const MADE = /^(dish_|bread_|kimchi_jar|haejang|hometown_|cake|souv_)/;
  // 저녁 자리 질문. [질문, 좋은 답, 무난한 답, 아쉬운 답]
  const QS = [
    [["학교 생활은 할 만해요? 밥은 잘 챙겨 먹고?", "Is school treating you okay? Eating properly?"], ["솔직히 시험 기간엔 컵라면도 먹는데, 오늘 같은 밥이 제일 그리워요", "Honestly I live on cup ramen during exams. A meal like this is what I miss most"], ["네, 잘 지내요", "Yes, I'm doing fine"], ["학식이 집밥보다 낫던데요", "The cafeteria is better than home cooking, actually"]],
    [["우리 애가 학교에서 어때요? 집에선 말을 안 해서.", "How's our kid at school? They never tell us anything."], ["어려운 과제 있으면 먼저 같이 하자고 하는 친구예요. 저도 많이 배워요", "When there's a tough assignment, they're the first to say let's do it together. I learn a lot"], ["잘 지내요, 친구도 많고요", "Doing well, lots of friends"], ["음, 수업 시간에 자주 졸던데요", "Um, they nap in class a lot"]],
    [["졸업하면 뭐 하고 싶어요?", "What do you want to do after graduating?"], ["아직 정하진 못했는데, 사람들한테 쓸모 있는 걸 만들고 싶어요", "I haven't decided, but I want to make something useful to people"], ["대학원 갈 것 같아요", "Probably grad school"], ["돈 많이 버는 거요, 무조건", "Make lots of money. Period."]]
  ];
  const AFTER = {
    dishes: ["🧽", ["설거지 돕기", "Help with the dishes"], ["\"손님이 무슨 설거지야\" 하시면서도 앞치마를 건네주신다.", "\"Guests don't do dishes,\" they say, while handing you an apron."]],
    sibling: ["🧩", ["친구 동생과 보드게임", "Board game with your friend's little sibling"], ["동생이 지면 한 판 더를 다섯 번 외쳤다.", "The kid demanded one more round five times after losing."]],
    album: ["📔", ["어릴 적 앨범 보기", "Look at the childhood album"], ["유치원 학예회 사진에서 친구가 나무 역을 맡았다. 친구가 앨범을 빼앗으려 한다.", "In the kindergarten play photo, your friend played a tree. They try to snatch the album away."]]
  };
  const AK = Object.keys(AFTER);
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 19, wd = () => K.clock?.calendar?.weekday ?? 6;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const close = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id);
    const home = id => HOODS[mix("home" + id) % HOODS.length];
    const pname = id => K.transit?.nameOf?.(id) || id;
    const near = pid => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === pid), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const fave = id => AK[mix("after" + id) % AK.length];
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.side_dishes) K.bag.ITEMS.side_dishes = { ic: "🍱", n: ["친구네 반찬통", "Side dishes from a friend's home"], price: 0, hp: 50, d: ["체력 50 회복 (친구 부모님이 싸 주신 반찬)", "Heals 50 HP (packed by your friend's parents)"] }; };
    setTimeout(reg, 0);
    // 초대 날: 오늘부터 처음 오는 토요일(오늘이 토요일이면 다음 주), 거기서 사흘 동안 유효
    function invite(force) {
      if (S.cur) return null;
      const fs = close(); if (!fs.length) return null;
      const id = force && fs.includes(force) ? force : fs[mix("dn" + d() + S.n) % fs.length];
      const w = wd(), until = (6 - w + 7) % 7 || 7, from = d() + until;
      S.cur = { id, place: home(id), from: ANY ? d() : from, to: (ANY ? d() : from) + 2, step: 0, gift: null, score: 0, qi: 0 };
      S.next = d() + EVERY; save();
      K.toast?.(`🍚 ${emo(id)} ` + L(`${nm(id)}: "우리 부모님이 너 밥 한번 먹이고 싶대. 토요일 저녁 6시부터 9시, ${pname(S.cur.place)} 우리 집으로 와!"`, `${nm(id)}: "My parents want to feed you. Saturday 6 to 9 p.m., our place in ${pname(S.cur.place)}!"`), true);
      return S.cur;
    }
    const ready = () => { const c = S.cur; return !!c && (ANY || (d() >= c.from && d() <= c.to && h() >= 18 && h() < 21)) && near(c.place); };
    function bring(item) {
      const c = S.cur; if (!c || c.step !== 0 || !ready()) return null;
      let pts = 0;
      if (item === "fruit") { if (!ANY && K.wallet && !K.wallet.spend?.(FRUIT, L("과일 바구니", "Fruit basket"))) return { broke: true }; pts = 1; }
      else if (item) {
        const inv = K.bag?.state?.inv, it = K.bag?.ITEMS?.[item];
        if (!inv || !it || it.slot || !(inv[item] > 0)) return null;
        inv[item]--; if (!inv[item]) delete inv[item]; try { localStorage.setItem("kaist.bag.v1", JSON.stringify(K.bag.state)); } catch (e) {}
        pts = MADE.test(item) ? 2 : 1;
      }
      c.gift = item || null; c.score += pts; c.step = 1; save();
      return { pts };
    }
    function answer(i) {
      const c = S.cur; if (!c || c.step !== 1 || !ready()) return null;
      c.score += [2, 1, 0][i] ?? 0; c.qi++; if (c.qi >= QS.length) c.step = 2; save();
      return { good: i === 0, end: c.step === 2 };
    }
    function after(k) {
      const c = S.cur; if (!c || c.step !== 2 || !AFTER[k] || !ready()) return null;
      const liked = fave(c.id) === k; c.score += liked ? 2 : 1;
      const add = Math.min(12, 2 + c.score);
      S.cur = null; S.n++; S.homes[c.place] = 1; save(); reg();
      K.bonds?.add?.(c.id, add, "homeDinner"); K.bag?.add?.("side_dishes", 1);
      K.rpg?.addXP?.(40 + c.score * 8, L("친구네 저녁", "Dinner at a friend's")); K.life?.add?.("hunger", 70); K.life?.add?.("social", 20); K.clock?.advance?.(150);
      K.emit("homeDinner", { id: c.id, gift: c.gift, score: c.score, after: k, liked });
      return { id: c.id, add, liked, score: c.score, k };
    }
    // 하루에 한 번: 기한 지남, 새 초대
    let lastDay = -1;
    K.onFrame?.(() => {
      const t = d(); if (t === lastDay) return; lastDay = t;
      if (S.cur && t > S.cur.to) { const id = S.cur.id; S.cur = null; S.next = t + 5; save(); K.toast?.(`🍚 ${emo(id)} ` + L(`${nm(id)}: "바빴구나! 부모님이 다음에 꼭 오래."`, `${nm(id)}: "You were busy! My parents say next time for sure."`)); }
      if (!S.cur && t >= S.next && !ANY) invite();
    });
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "homedinner"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🍚 친구네 저녁", "🍚 Dinner at a friend's"));
    const col = () => { const b = el("div"); b.style.cssText = "display:flex;flex-direction:column;gap:6px"; return b; };
    function giftView() {
      const c = S.cur, parts = [title(), el("p", null, L(`${pname(c.place)}, ${emo(c.id)} ${nm(c.id)}: 현관문을 열며 "왔어? 신발 아무 데나 벗어."`, `${pname(c.place)}. ${emo(c.id)} ${nm(c.id)} opens the door. "You made it! Kick your shoes off anywhere."`)), el("p", "sub", L("빈손으로 가기 좀 그런데… 뭘 드릴까?", "Feels odd to show up empty-handed... what do you bring?"))], box = col();
      const inv = K.bag?.state?.inv || {}, items = Object.keys(inv).filter(k => inv[k] > 0 && K.bag?.ITEMS?.[k] && !K.bag.ITEMS[k].slot).slice(0, 6);
      for (const k of items) { const it = K.bag.ITEMS[k]; const b = btn(`${it.ic} ${P(it.n)}${MADE.test(k) ? " ⭐" : ""}`, () => { if (bring(k)) tableView(L("부모님: \"아이고, 이런 걸 뭘 사 와.\" 그래도 표정이 밝으시다.", "The parents: \"Oh, you shouldn't have.\" They look pleased anyway.")); }); b.dataset.item = k; box.append(b); }
      const f = btn(L(`🧺 과일 바구니 사 가기 (${FRUIT.toLocaleString()}원)`, `🧺 Buy a fruit basket (${FRUIT.toLocaleString()} won)`), () => { const r = bring("fruit"); if (r?.broke) return K.toast?.(L("돈이 모자라요.", "Not enough money.")); if (r) tableView(L("과일 바구니를 건네자 부모님이 바로 사과를 깎으신다.", "You hand over the fruit basket and the parents start peeling an apple right away.")); }); f.id = "hd-fruit"; box.append(f);
      const e = btn(L("🙌 그냥 들어가기", "🙌 Just go in"), () => { if (bring(null)) tableView(L("\"몸만 오면 되지!\" 부모님이 손을 끄신다.", "\"Just bring yourself!\" They pull you in by the hand.")); }); e.id = "hd-empty"; box.append(e);
      parts.push(box); frame(parts);
    }
    function tableView(last) {
      const c = S.cur; if (c.step === 2) return afterView(last);
      const q = QS[c.qi], parts = [title(), el("p", "sub", L(`저녁 자리 ${c.qi + 1}/3`, `At the table ${c.qi + 1}/3`))];
      if (last) parts.push(el("p", "say", last));
      parts.push(el("p", null, L("상 위에 반찬이 열두 가지다. 부모님이 물으신다.", "Twelve side dishes on the table. The parents ask:")), el("p", null, `🍲 "${P(q[0])}"`));
      const box = col(), order = [0, 1, 2].sort((a, b) => mix(d() + ":" + c.qi + ":" + a) - mix(d() + ":" + c.qi + ":" + b));
      for (const i of order) { const b = btn(P(q[i + 1]), () => { const r = answer(i); if (!r) return; tableView([L("부모님이 흐뭇하게 웃으시며 고기를 한 점 더 얹어 주신다.", "They smile warmly and put another piece of meat on your rice."), L("\"그렇구나.\" 고개를 끄덕이신다.", "\"I see.\" They nod."), L(`식탁 밑으로 ${nm(c.id)}의 발이 툭 날아온다.`, `${nm(c.id)} kicks your foot under the table.`)][i]); }); b.dataset.a = i; b.style.textAlign = "left"; box.append(b); }
      parts.push(box); frame(parts);
    }
    function afterView(last) {
      const parts = [title()]; if (last) parts.push(el("p", "say", last));
      parts.push(el("p", null, L("배가 터질 것 같다. 밥 먹고 뭐 할까?", "You're about to burst. What now?")));
      const box = col();
      for (const k of AK) { const a = AFTER[k]; const b = btn(`${a[0]} ${P(a[1])}`, () => { const r = after(k); if (r) endView(r); }); b.dataset.after = k; box.append(b); }
      parts.push(box); frame(parts);
    }
    function endView(r) {
      const h3 = el("h3", null, r.score >= 9 ? L("🍚 또 오래요, 진짜로", "🍚 They really want you back") : L("🍚 배부른 저녁", "🍚 A full evening")); h3.id = "hd-done";
      const parts = [title(), h3, el("p", "say", P(AFTER[r.k][2]))];
      if (r.liked) parts.push(el("p", null, L(`${nm(r.id)}: "이거 하고 싶었는데 어떻게 알았어?"`, `${nm(r.id)}: "How did you know I wanted to do that?"`)));
      parts.push(el("p", null, L("나올 때 부모님이 반찬통을 가방에 꾹꾹 넣어 주신다. \"다음에 또 와요.\"", "On your way out, the parents press side dishes into your bag. \"Come again.\"")));
      parts.push(el("p", "sub", L(`우정 +${r.add}, 가방에 반찬통`, `Friendship +${r.add}, side dishes in your bag`)));
      frame(parts);
    }
    function open() {
      const c = S.cur, parts = [title()];
      if (!c) { parts.push(el("p", null, L("친한 친구가 집에 초대하면 열려요.", "Opens when a close friend invites you home."))); return frame(parts); }
      if (!ready()) { parts.push(el("p", null, L(`${emo(c.id)} ${nm(c.id)}네 집: ${pname(c.place)}. 토요일부터 사흘 동안 18~21시에 가면 돼요.`, `${emo(c.id)} ${nm(c.id)}'s place: ${pname(c.place)}. Any day for three days from Saturday, 18:00-21:00.`))); return frame(parts); }
      return c.step === 0 ? giftView() : c.step === 1 ? tableView() : afterView();
    }
    (K.goalHooks = K.goalHooks || []).push(() => { const c = S.cur; if (!c) return null; return { urgent: d() >= c.from && h() >= 16 && h() < 21, ic: "🍚", color: "#d35400", t: L(`${nm(c.id)}네 저녁 초대`, `Dinner at ${nm(c.id)}'s`), m: d() < c.from ? L(`토요일 18~21시, ${pname(c.place)}`, `Saturday 18:00-21:00, ${pname(c.place)}`) : L(`18~21시, ${pname(c.place)}`, `18:00-21:00, ${pname(c.place)}`), go: () => open() }; });
    K.homeDinner = { open, invite, bring, answer, after, home, get state() { return S; }, get cur() { return S.cur; } };
  });
})();
