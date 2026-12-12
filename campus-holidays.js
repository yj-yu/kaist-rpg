/* campus-holidays.js: 🎉 달력 기념일. 게임 달력(K.clock.calendar)이 그날이면 목표판에 뜨고, 해마다 한 번씩 한다. 어디서든 연다(휴대폰 같은 창).
   - 스승의 날(5월 15일): 고마운 사람 하나(만난 인물 누구나)에게 감사 카드. 한마디 셋 중 고르기, 우정 +6.
   - 추석(2026년 9월 24~26일, 2027년 9월 14~16일, 그 밖의 해는 9월 24~26일): 기숙사에 남은 친구 셋과 송편 빚기. 친구마다 좋아하는 소(깨, 콩, 밤)가 있어 맞히면 우정 +3.
   - 크리스마스(12월 24~25일): 친구들 마니또. 내 마니또(정해짐)에게 줄 선물을 고른다. 좋아하는 선물이면 우정 +10, 아니면 +4. 나도 누군가에게 선물을 받는다.
   이벤트 holiday {id, ids, hits}
   API: KRPG.holidays = {open(), today(), teacher(id, i), songpyeon(picks), santa(kind), state}  저장 "kaist.holidays.v1"  끄기 ?holidays=0, 시험 ?holiday=teacher|chuseok|xmas */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]holidays=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.holidays.v1", FORCE = (location.search.match(/[?&]holiday=(teacher|chuseok|xmas)\b/) || [])[1] || null;
  let S = { done: {}, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const CHUSEOK = { 2026: [9, 24, 26], 2027: [9, 14, 16] };
  const FILL = { sesame: ["🟤", ["깨", "Sesame"], ["\"난 고소한 게 좋더라\"", "\"I like nutty and toasty\""]], bean: ["🫘", ["콩", "Bean"], ["\"단 건 좀... 담백한 거\"", "\"Not too sweet... something plain\""]], chestnut: ["🌰", ["밤", "Chestnut"], ["\"가을엔 역시 포슬포슬한 거지\"", "\"Autumn means something soft and crumbly\""]] };
  const FK = Object.keys(FILL);
  const NOTES = [
    ["덕분에 이번 학기 버텼어요. 진심으로요.", "I made it through this semester thanks to you. Really."],
    ["늘 웃으면서 받아 주셔서 고맙습니다.", "Thank you for always taking me in with a smile."],
    ["다음엔 제가 커피 살게요. 약속!", "Next time the coffee's on me. Promise!"]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || { year: 2026, month: 3, date: 2 };
    function today() {
      if (FORCE) return FORCE;
      const c = cal(), ch = CHUSEOK[c.year] || [9, 24, 26];
      if (c.month === 5 && c.date === 15) return "teacher";
      if (c.month === ch[0] && c.date >= ch[1] && c.date <= ch[2]) return "chuseok";
      if (c.month === 12 && (c.date === 24 || c.date === 25)) return "xmas";
      return null;
    }
    const key = id => id + ":" + cal().year;
    const ready = () => { const t = today(); return t && !S.done[key(t)] ? t : null; };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const met = () => (K.specials?.list?.() || []).filter(s => s.met).map(s => s.id);
    const friends = () => met().filter(id => (K.bonds?.level?.(id) || 0) >= 1);
    const fave = id => FK[mix("fill" + id) % FK.length];
    const stay = () => friends().sort((a, b) => mix(cal().year + a) - mix(cal().year + b)).slice(0, 3);
    const manito = () => { const f = friends(); return f.length ? f[mix("mnt" + cal().year) % f.length] : null; };
    const finish = (id, ids, hits, xp) => { S.done[key(id)] = 1; S.n++; save(); K.rpg?.addXP?.(xp, L("기념일", "Holiday")); K.life?.add?.("social", 15); K.emit("holiday", { id, ids, hits }); };
    function teacher(id, i) {
      if (ready() !== "teacher" || !met().includes(id) || !NOTES[i]) return null;
      K.bonds?.add?.(id, 6, "holiday"); finish("teacher", [id], 1, 30); return { id, note: NOTES[i] };
    }
    function songpyeon(picks) {
      if (ready() !== "chuseok") return null;
      const ids = stay(); if (!ids.length) { finish("chuseok", [], 0, 20); return { ids, hits: [] }; }
      const hits = ids.filter(id => picks?.[id] === fave(id));
      for (const id of ids) K.bonds?.add?.(id, hits.includes(id) ? 3 : 1, "holiday");
      finish("chuseok", ids, hits.length, 30 + hits.length * 10); return { ids, hits };
    }
    function santa(kind) {
      if (ready() !== "xmas") return null;
      const to = manito(), G = K.bonds?.GIFTS || {}; if (!to || !G[kind]) return null;
      if (!FORCE && K.wallet && !K.wallet.spend?.(G[kind][2], L("마니또 선물", "Secret Santa gift"))) return { broke: true };
      const liked = (K.bonds?.likes?.(to) || []).includes(kind);
      K.bonds?.add?.(to, liked ? 10 : 4, "holiday");
      const others = friends().filter(x => x !== to), from = others.length ? others[mix("from" + cal().year) % others.length] : to;
      K.bonds?.add?.(from, 2, "holiday");
      finish("xmas", [to, from], liked ? 1 : 0, liked ? 50 : 35); return { to, from, liked, kind };
    }
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "holidays"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const done = (title, lines) => { const h3 = el("h3", null, title); h3.id = "holiday-done"; frame([h3, ...lines.map(t => el("p", null, t))]); };
    function open() {
      const t = ready();
      if (!t) { frame([el("h2", null, L("🎉 기념일", "🎉 Holidays")), el("p", null, L("스승의 날(5/15), 추석, 크리스마스(12/24~25)에 친구들과 할 일이 생겨요.", "Teachers' Day (5/15), Chuseok and Christmas (12/24-25) bring something to do with friends."))]); return; }
      if (t === "teacher") {
        const parts = [el("h2", null, L("💐 스승의 날", "💐 Teachers' Day")), el("p", null, L("카드 한 장. 이번 학기 가장 고마웠던 사람에게.", "One card. For the person you're most grateful to this semester."))];
        let who = null, note = 0;
        const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of met()) { const b = btn(`${emo(id)} ${nm(id)}`, () => { who = id; box.querySelectorAll("button").forEach(x => x.style.outline = x.dataset.to === who ? "2px solid #f6c453" : ""); }); b.dataset.to = id; box.append(b); }
        const nbox = el("div"); nbox.style.cssText = "display:flex;flex-direction:column;gap:4px;margin-top:6px";
        NOTES.forEach((n, i) => { const b = btn(`✉️ ${P(n)}`, () => { note = i; nbox.querySelectorAll("button").forEach(x => x.style.outline = +x.dataset.note === note ? "2px solid #f6c453" : ""); }); b.dataset.note = i; nbox.append(b); });
        const go = btn(L("💐 카드 건네기", "💐 Hand over the card"), () => { const r = who && teacher(who, note); if (r) done(L("💐 카드를 건넸다", "💐 Card delivered"), [L(`${nm(r.id)}: 카드를 두 번 읽고 지갑에 넣는다. "이거 버리면 안 되겠다."`, `${nm(r.id)} reads it twice and tucks it in their wallet. "Can't throw this one away."`), L("우정 +6", "Bond +6")]); }); go.id = "holiday-go";
        if (!met().length) parts.push(el("p", null, L("아직 만난 사람이 없어요.", "You haven't met anyone yet.")));
        parts.push(box, nbox, go); return frame(parts);
      }
      if (t === "chuseok") {
        const ids = stay(), picks = {};
        const parts = [el("h2", null, L("🌕 추석, 기숙사 송편", "🌕 Chuseok Songpyeon at the Dorm")), el("p", null, ids.length ? L(`고향에 못 간 ${ids.map(nm).join(", ")}, 공용 주방에 모였다. 송편 소는 뭘로 넣어 줄까?`, `${ids.map(nm).join(", ")} couldn't go home. Everyone's in the shared kitchen. Which filling for each?`) : L("다들 고향에 갔다. 혼자 송편 하나를 빚는다.", "Everyone went home. You shape one songpyeon alone."))];
        for (const id of ids) {
          const row = el("div"); row.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:4px 0"; row.append(el("span", null, `${emo(id)} ${nm(id)} ${P(FILL[fave(id)][2])}: `));
          for (const k of FK) { const b = btn(`${FILL[k][0]} ${P(FILL[k][1])}`, () => { picks[id] = k; row.querySelectorAll("button").forEach(x => x.style.outline = x.dataset.fill === k ? "2px solid #f6c453" : ""); }); b.dataset.fill = k; b.dataset.mate = id; row.append(b); }
          parts.push(row);
        }
        const go = btn(L("🥟 쪄 내기", "🥟 Steam them"), () => { const r = songpyeon(picks); if (r) done(L("🌕 송편이 다 쪄졌다", "🌕 The songpyeon are ready"), [r.ids.length ? L(`좋아하는 소를 맞힌 친구: ${r.hits.length ? r.hits.map(nm).join(", ") : "없음"}. 모양은 다들 제각각인데 맛은 똑같이 좋다.`, `Friends who got their favorite filling: ${r.hits.length ? r.hits.map(nm).join(", ") : "none"}. Every shape is different, every one tastes good.`) : L("창밖 보름달이 유난히 크다. 엄마한테 사진을 보냈다.", "The full moon is huge tonight. You send Mom a photo.")]); }); go.id = "holiday-go";
        parts.push(go); return frame(parts);
      }
      const to = manito(), G = K.bonds?.GIFTS || {};
      const parts = [el("h2", null, L("🎄 크리스마스 마니또", "🎄 Christmas Secret Santa"))];
      if (!to) { parts.push(el("p", null, L("마니또를 할 친구가 아직 없어요.", "No friends to swap with yet."))); return frame(parts); }
      parts.push(el("p", null, L(`쪽지를 펼쳤다. 내 마니또는 ${emo(to)} ${nm(to)}. 뭘 줄까?`, `You unfold the slip. Your secret santa target: ${emo(to)} ${nm(to)}. What to give?`)));
      const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      for (const [k, g] of Object.entries(G)) { const b = btn(`${g[0]} ${P(g[1])} ${g[2].toLocaleString()}${L("원", " won")}`, () => { const r = santa(k); if (!r) return; if (r.broke) return K.toast?.(L("돈이 모자라요.", "Not enough money.")); done(r.liked ? L("🎁 딱 원하던 거래!", "🎁 Exactly what they wanted!") : L("🎁 선물을 건넸다", "🎁 Gift delivered"), [r.liked ? L(`${nm(r.to)}: "누구야? 나 이거 진짜 갖고 싶었는데!" 끝까지 모른 척했다.`, `${nm(r.to)}: "Who was it? I really wanted this!" You keep a straight face.`) : L(`${nm(r.to)}: "고마워, 누군지 몰라도."`, `${nm(r.to)}: "Thanks, whoever you are."`), L(`내 책상에도 선물이 있다. 글씨체를 보니 ${nm(r.from)} 같다.`, `There's a gift on your desk too. The handwriting looks like ${nm(r.from)}'s.`)]); }); b.dataset.gift = k; box.append(b); }
      parts.push(box); frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => { const t = ready(); if (!t || FORCE) return null; const m = { teacher: ["💐", ["스승의 날 카드", "Teachers' Day card"]], chuseok: ["🌕", ["추석 송편 빚기", "Chuseok songpyeon"]], xmas: ["🎄", ["크리스마스 마니또", "Christmas secret santa"]] }[t]; return { ic: m[0], color: "#c0392b", t: P(m[1]), m: L("오늘만", "Today only"), go: () => open() }; });
    K.holidays = { open, today, teacher, songpyeon, santa, fave, stay, manito, get state() { return S; } };
  });
})();
