/* campus-terminal.js: 🧳 터미널 배웅. 열흘에 한 번꼴로 친한 친구 하나가 주말에 고향에 다녀온다며 용전 복합터미널(yongjeon-gayang, 260m)까지 와 달라고 한다.
   - 부탁 받은 날과 다음 날 17~21시에 터미널에 가면 버스 타기 전에 간식을 하나 사 준다(커피, 과자, 도시락, 책). 그 친구가 좋아하는 것이면 우정 +8, 아니면 +4.
   - 사흘 뒤 친구가 돌아와 고향 먹을거리를 가방에 넣어 준다. 못 가면 친구가 괜찮다고 문자만 남긴다.
   - 고향(지어낸 설정)은 이름으로 정해진다: 강릉, 여수, 안동, 제주.
   이벤트 terminalBye {id, item, liked}, terminalBack {id, town}
   API: KRPG.terminal = {open(), ask(id), see(item), back(), state}  저장 "kaist.terminal.v1"  끄기 ?terminal=0, 시험 ?terminalany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]terminal=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.terminal.v1", ANY = /[?&]terminalany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  let S = { cur: null, next: 4, n: 0, liked: 0, away: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // 고향: [이름, 먹을거리 이모지, 먹을거리, 돌아와서 한마디]
  const TOWNS = [
    [["강릉", "Gangneung"], "🥔", ["감자떡 한 봉지", "A bag of potato rice cakes"], ["엄마가 '그 친구 주라'면서 싸 줬어. 바다 냄새도 같이 왔어.", "Mom packed these 'for that friend.' The sea smell came along too."]],
    [["여수", "Yeosu"], "🥬", ["갓김치 한 통", "A jar of mustard-leaf kimchi"], ["할머니 갓김치야. 처음엔 맵다가 나중엔 그립다.", "Grandma's mustard-leaf kimchi. Spicy at first, then you miss it."]],
    [["안동", "Andong"], "🍶", ["식혜 한 병", "A bottle of sikhye"], ["우리 동네 식혜는 달라. 밥알이 살아 있어.", "Sikhye from my town is different. The rice grains are alive."]],
    [["제주", "Jeju"], "🍊", ["귤 한 봉지", "A bag of tangerines"], ["비행기 대신 배 타고 왔어. 귤은 다 무사해.", "Took the ferry instead of a plane. The tangerines all made it."]]
  ];
  const SNACKS = ["coffee", "snack", "meal", "book"];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 18;
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const openNow = () => ANY || (h() >= 17 && h() < 21);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const town = id => TOWNS[mix("town" + id) % TOWNS.length];
    const reg = () => { if (!K.bag?.ITEMS) return; TOWNS.forEach((t, i) => { const id = "hometown_" + i; if (!K.bag.ITEMS[id]) K.bag.ITEMS[id] = { ic: t[1], n: t[2], price: 0, hp: 35, d: [`체력 35 회복 (친구가 ${t[0][0]}에서 가져온 것)`, `Heals 35 HP (a friend brought it from ${t[0][1]})`] }; }); };
    setTimeout(reg, 0);
    const gifts = () => K.bonds?.GIFTS || {};
    function ask(id) {
      if (S.cur || S.away) return null;
      const fs = friends(); id = id && fs.includes(id) ? id : fs[mix("tm" + d()) % (fs.length || 1)]; if (!id) return null;
      S.cur = { id, day: d() }; save();
      K.toast?.(`🧳 ${emo(id)} ` + L(`${nm(id)}: "이번 주말 ${town(id)[0][0]} 내려가. 터미널까지 와 줄래? 저녁 5시부터 9시 사이에 있을게."`, `${nm(id)}: "Heading home to ${town(id)[0][1]} this weekend. Walk me to the terminal? I'll be there 5 to 9 p.m."`), true);
      return S.cur;
    }
    const valid = () => S.cur && (ANY || d() <= S.cur.day + 1);
    function see(item) {
      if (!valid() || !near() || !openNow() || !SNACKS.includes(item)) return null;
      const g = gifts()[item], cost = g ? g[2] : 3000;
      if (!ANY && K.wallet && !K.wallet.spend?.(cost, L("터미널 간식", "Snack for the bus"))) return { broke: true };
      const id = S.cur.id, liked = (K.bonds?.likes?.(id) || []).includes(item);
      K.bonds?.add?.(id, liked ? 8 : 4, "terminal");
      S.cur = null; S.n++; if (liked) S.liked++; S.away = { id, back: d() + 3 }; S.next = d() + 9 + mix("nx" + d()) % 4; save();
      K.rpg?.addXP?.(liked ? 35 : 25, L("터미널 배웅", "Terminal send-off")); K.life?.add?.("social", 10);
      K.emit("terminalBye", { id, item, liked });
      return { id, item, liked };
    }
    function back() {
      const a = S.away; if (!a || (!ANY && d() < a.back)) return null;
      const t = town(a.id), i = TOWNS.indexOf(t); S.away = null; save(); reg();
      K.bag?.add?.("hometown_" + i, 1); K.bonds?.add?.(a.id, 2, "terminal");
      K.toast?.(`${t[1]} ${emo(a.id)} ` + L(`${nm(a.id)}: "${t[3][0]}" 가방에 ${t[2][0]}.`, `${nm(a.id)}: "${t[3][1]}" ${t[2][1]} in your bag.`), true);
      K.emit("terminalBack", { id: a.id, town: t[0][1] });
      return { id: a.id, town: t };
    }
    // 하루에 한 번 살핀다: 돌아올 날, 부탁 기한 지남, 새 부탁
    let lastDay = -1;
    K.onFrame?.(() => {
      const t = d(); if (t === lastDay) return; lastDay = t;
      if (S.away && t >= S.away.back) back();
      if (S.cur && t > S.cur.day + 1) { const id = S.cur.id; S.cur = null; S.next = t + 6; save(); K.toast?.(`🧳 ${emo(id)} ` + L(`${nm(id)}: "바빴지? 괜찮아! 잘 다녀올게."`, `${nm(id)}: "Busy, huh? No worries! I'll be back soon."`)); }
      if (!S.cur && !S.away && t >= S.next && !ANY && friends().length) ask();
    });
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "terminal"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🧳 용전 터미널 배웅", "🧳 Seeing a Friend Off at Yongjeon Terminal"));
    function open() {
      const parts = [title()];
      if (S.away) { parts.push(el("p", null, L(`${nm(S.away.id)}, 지금 ${town(S.away.id)[0][0]}에 있어요. 곧 돌아와요.`, `${nm(S.away.id)} is in ${town(S.away.id)[0][1]} now. Back soon.`))); return frame(parts); }
      if (!valid()) { parts.push(el("p", null, L("가끔 친구가 고향 가는 날 터미널까지 와 달라고 해요.", "Now and then a friend asks you to see them off at the terminal."))); return frame(parts); }
      const id = S.cur.id, t = town(id);
      if (!near()) { parts.push(el("p", null, L(`${nm(id)}, ${pname()} 터미널에서 기다려요. 버스로 가요.`, `${nm(id)} is waiting at the terminal in ${pname()}. Take a bus.`))); return frame(parts); }
      if (!openNow()) { parts.push(el("p", null, L("친구는 저녁 5시부터 9시 사이에 터미널에 있어요.", "Your friend is at the terminal between 5 and 9 p.m."))); return frame(parts); }
      parts.push(el("p", null, L(`${emo(id)} ${nm(id)}: 배낭 하나에 종이 가방 둘. "${t[0][0]} 가는 막차 전에 왔네. 고마워."`, `${emo(id)} ${nm(id)}: one backpack, two paper bags. "You made it before the last bus to ${t[0][1]}. Thanks."`)));
      parts.push(el("p", "sub", L("매점에서 버스에서 먹을 걸 하나 사 줄까요?", "Buy them something for the ride from the kiosk?")));
      const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      for (const k of SNACKS) { const g = gifts()[k]; if (!g) continue; const b = btn(`${g[0]} ${P(g[1])} ${g[2].toLocaleString()}${L("원", " won")}`, () => { const r = see(k); if (!r) return; if (r.broke) return K.toast?.(L("돈이 모자라요.", "Not enough money.")); endView(r); }); b.dataset.snack = k; box.append(b); }
      parts.push(box); frame(parts);
    }
    function endView(r) {
      const h3 = el("h3", null, r.liked ? L("💛 딱 이거였어!", "💛 Exactly what I wanted!") : L("👋 잘 다녀와", "👋 Safe trip")); h3.id = "terminal-done";
      const parts = [title(), h3, el("p", null, r.liked ? L(`${nm(r.id)}: "어떻게 알았어? 버스에서 아껴 먹을게." 창가 자리에서 버스가 떠날 때까지 손을 흔든다.`, `${nm(r.id)}: "How did you know? I'll savor it on the bus." They wave from the window seat until the bus pulls out.`) : L(`${nm(r.id)}: "고마워, 잘 먹을게." 버스 뒷유리 너머로 손이 작아진다.`, `${nm(r.id)}: "Thanks, I'll enjoy it." Their hand grows small through the rear window.`)), el("p", "sub", L(`우정 +${r.liked ? 8 : 4}. 사흘 뒤 돌아와요.`, `Bond +${r.liked ? 8 : 4}. Back in three days.`))];
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => valid() ? { urgent: h() >= 15 && h() < 21, ic: "🧳", color: "#7f8c8d", t: L("터미널 배웅", "Terminal send-off"), m: L(`${nm(S.cur.id)}, 17~21시`, `${nm(S.cur.id)}, 17:00-21:00`), go: () => open() } : null);
    K.terminal = { open, ask, see, back, town, get state() { return S; } };
  });
})();
