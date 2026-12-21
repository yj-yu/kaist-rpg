/* campus-bookshop.js: 📚 은행동 헌책방의 마지막 책장. 시내 이야기 하나(네 장). 은행동 동네(daeheung-eunhaeng-seonhwa, 260m) 10~21시.
   - 1장: 헌책방 윤 사장님(지어낸 인물)이 임대 계약이 끝나 가게를 접는다고 한다. 마지막으로 '낭독의 밤'을 열고 싶어 한다.
   - 2장: 쌓인 책 여덟 권을 갈래(소설, 과학, 시, 만화) 책장에 꽂기. 맞힌 만큼 가게가 산다.
   - 3장: 낭독의 밤에 올 친구를 셋까지 고른다(다음 날부터 19~22시).
   - 4장: 낭독할 대목을 고르고 밤을 연다. 손님이 넉넉하면(책장 6권 이상 맞힘, 친구 둘 이상) 건물 주인이 1년 더 있으라 한다. 아니면 골목 안 작은 자리로 옮겨 이어 간다.
   이벤트 bookshopStep {ch, ok}, bookshopDone {saved, ids}
   API: KRPG.bookshop = {open(), next(), shelve(i, g), invite(ids), read(k), state}  저장 "kaist.bookshop.v1"  끄기 ?bookshop=0, 시험 ?bookshopany=1(자리, 시각, 날짜 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bookshop=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.bookshop.v1", ANY = /[?&]bookshopany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  let S = { ch: 0, right: 0, placed: [], ids: [], day: -1, done: 0, saved: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const GENRES = { novel: ["📕", ["소설", "Fiction"]], sci: ["🔭", ["과학", "Science"]], poem: ["🪶", ["시", "Poetry"]], comic: ["💬", ["만화", "Comics"]] };
  const GK = Object.keys(GENRES);
  // [제목, 갈래] 모두 지어낸 책
  const BOOKS = [
    [["밤의 기차는 대전에 서지 않는다", "The Night Train Doesn't Stop in Daejeon"], "novel"],
    [["별은 왜 깜빡일까", "Why Do Stars Twinkle?"], "sci"],
    [["갑천에 두고 온 말", "Words I Left by the Gapcheon"], "poem"],
    [["고양이 탐정 3권", "Cat Detective, Vol. 3"], "comic"],
    [["원소 주기율표 산책", "A Walk Through the Periodic Table"], "sci"],
    [["하숙집 마지막 여름", "The Last Summer at the Boarding House"], "novel"],
    [["새벽 네 시의 연구실", "The Lab at 4 A.M."], "poem"],
    [["로봇 반장 철이", "Cheol-i the Robot Class President"], "comic"]
  ];
  const PASSAGES = [
    ["poem", ["갑천에 두고 온 말", "Words I Left by the Gapcheon"], ["\"다리 밑에서 하던 말들은 물살이 다 가져갔지만, 너는 아직 여기 있다.\"", "\"The river took the words we said under the bridge, but you're still here.\""]],
    ["novel", ["하숙집 마지막 여름", "The Last Summer at the Boarding House"], ["\"주인 할머니는 이사 가는 날에도 밥을 지었다. 먹고 가라는 말 대신이었다.\"", "\"On moving day the grandma who owned the house still made rice. It was a way of saying eat before you go.\""]],
    ["sci", ["별은 왜 깜빡일까", "Why Do Stars Twinkle?"], ["\"별은 깜빡이지 않는다. 깜빡이는 건 우리 쪽 공기다. 흔들리는 건 늘 보는 쪽이다.\"", "\"Stars don't twinkle. Our air does. It's always the one watching who wavers.\""]]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const openNow = () => ANY || (h() >= 10 && h() < 21);
    const nightNow = () => ANY || (h() >= 19 && h() < 22);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.oldbook) K.bag.ITEMS.oldbook = { ic: "📖", n: ["헌책방 도장 찍힌 책", "Book with the shop's stamp"], price: 0, buff: 15, d: ["윤 사장님이 준 책. 읽으면 15분 동안 XP +10%", "A gift from Owner Yoon. Read it for +10% XP for 15 min"] }; };
    setTimeout(reg, 0);
    const step = (ch, ok, xp) => { S.ch = ch; save(); K.rpg?.addXP?.(xp, L("헌책방 이야기", "Bookshop story")); K.emit("bookshopStep", { ch, ok }); };
    // 1장
    function next() {
      if (S.ch !== 0 || S.done || !near() || !openNow()) return null;
      step(1, true, 40); return S;
    }
    // 2장: i번째 책을 갈래 g에
    function shelve(i, g) {
      if (S.ch !== 1 || !BOOKS[i] || !GENRES[g] || S.placed.includes(i)) return null;
      const ok = BOOKS[i][1] === g; S.placed.push(i); if (ok) S.right++; save();
      if (S.placed.length >= BOOKS.length) step(2, S.right >= 6, 30 + S.right * 5);
      return { ok, left: BOOKS.length - S.placed.length };
    }
    // 3장
    function invite(ids) {
      if (S.ch !== 2 || !near()) return null;
      ids = [...new Set(ids || [])].filter(id => friends().includes(id)).slice(0, 3);
      S.ids = ids; S.day = d(); for (const id of ids) K.bonds?.add?.(id, 2, "bookshop");
      step(3, ids.length >= 2, 30); return ids;
    }
    const nightReady = () => S.ch === 3 && (ANY || d() > S.day) && near() && nightNow();
    // 4장: 대목 k
    function read(k) {
      if (!nightReady() || !PASSAGES[k]) return null;
      const saved = S.right >= 6 && S.ids.length >= 2;
      for (const id of S.ids) K.bonds?.add?.(id, 3, "bookshop");
      S.ch = 4; S.done = 1; S.saved = saved ? 1 : 0; save(); reg();
      K.bag?.add?.("oldbook", 1); K.rpg?.addXP?.(150, L("헌책방 낭독의 밤", "Bookshop reading night")); K.clock?.advance?.(90);
      K.life?.add?.("social", 15); K.life?.add?.("fun", 10);
      K.emit("bookshopDone", { saved, ids: S.ids.slice() });
      return { saved, ids: S.ids.slice(), passage: PASSAGES[k] };
    }
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bookshop"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("📚 은행동 헌책방", "📚 The Eunhaeng-dong Used Bookshop"));
    const say = t => el("p", "say", t);
    function open(last) {
      const parts = [title()];
      if (S.done) {
        parts.push(el("p", null, S.saved ? L("헌책방 문에 '1년 더 합니다' 종이가 붙어 있다. 윤 사장님이 계산대에서 손을 흔든다.", "A note on the door says 'One more year.' Owner Yoon waves from the counter.") : L("골목 안 작은 책방에 새 간판이 걸렸다. 책장은 줄었지만 의자는 그대로다.", "A new sign hangs on the little shop down the alley. Fewer shelves, same chairs.")));
        return frame(parts);
      }
      if (!near()) { parts.push(el("p", null, S.ch ? L(`${pname()} 동네 헌책방에서 윤 사장님이 기다려요.`, `Owner Yoon is waiting at the bookshop in ${pname()}.`) : L(`${pname()} 동네 골목에 오래된 헌책방이 있대요. 버스나 도시철도로 가요.`, `There's an old used bookshop in an alley in ${pname()}. Take a bus or the metro.`))); return frame(parts); }
      if (last) parts.push(say(last));
      if (S.ch === 0) {
        if (!openNow()) { parts.push(el("p", null, L("셔터가 내려가 있다. 아침 10시부터 밤 9시까지 연대요.", "The shutter's down. Open 10 a.m. to 9 p.m."))); return frame(parts); }
        parts.push(say(L("윤 사장님: \"구경해요, 구경. 어차피 다음 달이면 다 정리해야 해서. 계약이 끝났거든. 서른 해 했으면 많이 했지.\"", "Owner Yoon: \"Look around, go ahead. I have to clear it all out next month anyway. The lease is up. Thirty years is a good run.\"")));
        parts.push(el("p", null, L("계산대 옆에 '낭독의 밤' 이라고 적다 만 종이가 있다.", "By the register there's a half-written sign: 'Reading Night'.")));
        const b = btn(L("🙋 낭독의 밤, 같이 해요", "🙋 Let's do the reading night together"), () => { if (next()) open(L("윤 사장님: \"정말? 그럼 먼저 이 산부터 치워야 해. 책장 정리 좀 도와줘.\"", "Owner Yoon: \"Really? Then we need to clear this pile first. Help me shelve.\"")); }); b.id = "bookshop-yes"; parts.push(b);
        return frame(parts);
      }
      if (S.ch === 1) {
        if (!openNow()) { parts.push(el("p", null, L("오늘은 문을 닫았어요. 10~21시에 와요.", "Closed for today. Come 10 a.m. to 9 p.m."))); return frame(parts); }
        const i = BOOKS.findIndex((_, j) => !S.placed.includes(j));
        parts.push(el("p", "sub", L(`쌓인 책 ${S.placed.length + 1}/${BOOKS.length}. 맞게 꽂은 책 ${S.right}`, `Book ${S.placed.length + 1}/${BOOKS.length}. Shelved right: ${S.right}`)));
        const card = el("p", null, `📗 ${P(BOOKS[i][0])}`); card.style.cssText = "font-size:18px;font-weight:700"; card.id = "bookshop-book"; parts.push(card);
        const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const g of GK) { const b = btn(`${GENRES[g][0]} ${P(GENRES[g][1])}`, () => { const r = shelve(i, g); if (!r) return; open(r.ok ? L("윤 사장님: \"맞아, 거기.\"", "Owner Yoon: \"Right, there.\"") : L(`윤 사장님: "그건 ${P(GENRES[BOOKS[i][1]][1])} 칸이야. 제목만 보면 헷갈리지."`, `Owner Yoon: "That goes under ${P(GENRES[BOOKS[i][1]][1])}. Titles can fool you."`)); }); b.dataset.genre = g; box.append(b); }
        parts.push(box); return frame(parts);
      }
      if (S.ch === 2) {
        parts.push(say(S.right >= 6 ? L("윤 사장님: \"책장이 이렇게 반듯한 건 처음 보네. 이제 사람만 오면 돼.\"", "Owner Yoon: \"Never seen the shelves this neat. Now we just need people.\"") : L("윤 사장님: \"좀 섞였지만 뭐, 헌책방은 원래 보물찾기야. 이제 사람만 오면 돼.\"", "Owner Yoon: \"A bit mixed up, but a used bookshop is a treasure hunt anyway. Now we just need people.\"")));
        const fs = friends(), pick = new Set();
        if (!fs.length) parts.push(el("p", null, L("데려올 친구가 아직 없어요. 혼자 가도 괜찮아요.", "No friends to bring yet. You can still go alone.")));
        else parts.push(el("p", "sub", L("낭독의 밤에 올 친구를 셋까지 골라요. 다음 날 저녁 7시부터 열려요.", "Pick up to three friends for the reading night. It opens from 7 p.m. the next day.")));
        const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of fs) { const b = btn(`${emo(id)} ${nm(id)}`, () => { if (pick.has(id)) pick.delete(id); else if (pick.size < 3) pick.add(id); b.style.outline = pick.has(id) ? "2px solid #f6c453" : ""; }); b.dataset.mate = id; box.append(b); }
        const go = btn(L("📨 초대장 보내기", "📨 Send invitations"), () => { const r = invite([...pick]); if (r) open(r.length ? L(`${r.map(nm).join(", ")}: "꼭 갈게!"`, `${r.map(nm).join(", ")}: "Wouldn't miss it!"`) : L("윤 사장님: \"손님은 내가 동네에 소문낼게.\"", "Owner Yoon: \"I'll spread the word around the neighborhood.\"")); }); go.id = "bookshop-invite"; go.style.marginTop = "8px";
        parts.push(box, go); return frame(parts);
      }
      if (S.ch === 3) {
        if (!nightReady()) { parts.push(el("p", null, L("낭독의 밤은 초대장 보낸 다음 날부터, 저녁 7시에서 10시 사이에 열어요.", "The reading night opens from the day after the invitations, 7 to 10 p.m."))); return frame(parts); }
        parts.push(el("p", null, L(`의자 스무 개. ${S.ids.length ? S.ids.map(id => emo(id) + " " + nm(id)).join(", ") + " 그리고 " : ""}동네 손님들이 앉았다. 첫 낭독은 내 차례다. 어떤 대목을 읽을까?`, `Twenty chairs. ${S.ids.length ? S.ids.map(id => emo(id) + " " + nm(id)).join(", ") + " and " : ""}neighbors fill them. I read first. Which passage?`)));
        const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:4px";
        PASSAGES.forEach((p, k) => { const b = btn(`${GENRES[p[0]][0]} ${P(p[1])}`, () => { const r = read(k); if (r) endView(r); }); b.dataset.passage = k; box.append(b); });
        parts.push(box); return frame(parts);
      }
      return frame(parts);
    }
    function endView(r) {
      const h3 = el("h3", null, r.saved ? L("🎉 1년 더!", "🎉 One more year!") : L("📦 골목 안으로 이사", "📦 Moving down the alley")); h3.id = "bookshop-done";
      const parts = [title(), h3, say(P(r.passage[2]))];
      parts.push(el("p", null, r.saved ? L("박수가 끝나자 맨 뒷줄 손님이 일어선다. 건물 주인이었다. \"이렇게 사람이 오는 가게를 내보내면 내가 욕먹지. 1년 더 해요.\" 윤 사장님이 안경을 벗고 한참 눈을 비빈다.", "When the applause ends, someone in the back row stands. The building owner. \"I'd never live it down if I kicked out a shop this full. Stay another year.\" Owner Yoon takes off their glasses and rubs their eyes for a long time.") : L("박수가 끝나고 윤 사장님이 말한다. \"골목 안에 작은 자리를 구했어. 책은 반만 가져가지만 오늘 온 사람들은 다 데려갈 거야.\"", "After the applause Owner Yoon speaks. \"I found a small spot down the alley. I can only take half the books, but I'm taking everyone who came tonight.\"")));
      if (r.ids.length) parts.push(el("p", "sub", L(`${r.ids.map(nm).join(", ")}: 우정 +3`, `${r.ids.map(nm).join(", ")}: bond +3`)));
      parts.push(el("p", "sub", L("가방에 헌책방 도장 찍힌 책, XP +150", "Stamped book in your bag, +150 XP")));
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!S.ch || S.done) return null;
      const m = S.ch === 1 ? L(`책장 정리 ${S.placed.length}/8`, `Shelving ${S.placed.length}/8`) : S.ch === 2 ? L("낭독의 밤 초대", "Invite friends") : L("낭독의 밤 19~22시", "Reading night 19:00-22:00");
      return { ic: "📚", color: "#8e6c4a", t: L("은행동 헌책방", "Eunhaeng-dong bookshop"), m, go: () => open() };
    });
    K.bookshop = { open, next, shelve, invite, read, BOOKS, get state() { return S; } };
  });
})();
