/* campus-oldsafe.js: 🔒 중앙시장 철물점 옛 금고 열기. 토요일 10~14시, 대전역 중앙시장 동네에서 주마다 한 번.
   - 오십 년 된 철물점 할머니가 금고 번호를 잊었다. 번호는 서로 다른 숫자 넷. 번호를 넣으면 금고가 소리로 알려 준다:
     자리와 숫자가 맞으면 "딸깍"(스트라이크), 숫자만 맞고 자리가 다르면 "틱"(볼). 숫자 야구와 같다.
   - 여덟 번 안에 열어야 한다. 여섯 번 안이면 별 둘, 여덟 번 안이면 별 하나. 못 열면 할머니가 열쇠공을 부른다(별 없음).
   - 지금까지 들은 소리와 어긋나는 번호를 넣으면 할머니가 "아까 그 소리랑 안 맞는 것 같은데" 하고 알려 준다(횟수는 쓴다).
   - 친구(우정 1단계)와 오면 한 번, 지금까지 소리와 맞는 번호가 몇 개 남았는지 세고 그중 하나를 불러 준다(why oldSafe, 우정 +2, 별 둘이면 +3).
     열면 할머니가 금고 속 옛 사진 이야기를 해 주고 수고비 15,000원 + 별마다 2,000원.
   이벤트 oldSafe {stars, tries, friend, first}
   API: KRPG.oldSafe = {open(), start(friend), guess(code), hint(), cur(), score, fits, left, make, state}  저장 "kaist.oldsafe.v1"  끄기 ?oldsafe=0, 시험 ?oldsafeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]oldsafe=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.oldsafe.v1", ANY = /[?&]oldsafeany=1\b/.test(location.search), PLACE = "station-market", MAX = 8;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const valid = s => /^\d{4}$/.test(s) && new Set(s).size === 4;
  const score = (code, g) => { let st = 0, ball = 0; for (let i = 0; i < 4; i++) { if (g[i] === code[i]) st++; else if (code.includes(g[i])) ball++; } return [st, ball]; };
  const fits = (hist, c) => hist.every(h => { const s = score(c, h.g); return s[0] === h.s[0] && s[1] === h.s[1]; });
  const ALL = []; for (let n = 0; n < 10000; n++) { const s = String(n).padStart(4, "0"); if (valid(s)) ALL.push(s); }
  const left = hist => ALL.filter(c => fits(hist, c));
  const STORIES = [
    ["금고 안엔 1974년 가게 문 열던 날 사진이 있었다. \"저 앞치마 입은 게 우리 할아버지야.\"", "Inside was a photo from opening day in 1974. \"That one in the apron is my late partner.\""],
    ["금고 안엔 손글씨 외상 장부가 있었다. \"다 갚은 사람들이야. 하나도 안 떼였어.\"", "Inside was a handwritten credit ledger. \"All paid back. Not one skipped out.\""],
    ["금고 안엔 우리 애 대학 합격 통지서가 있었다. \"대전역 앞에서 이거 들고 울었지.\"", "Inside was Grandma's kid's university acceptance letter. \"I cried holding this in front of Daejeon Station.\""],
    ["금고 안엔 가게 열고 처음 들여놓은 못 한 상자가 그대로 있었다. \"첫 손님한테 받은 돈으로 산 거야.\"", "Inside was the very first box of nails Grandma ever stocked, untouched. \"Bought with my first customer's money.\""]
  ];
  function make(seed) { let v = mix("os" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; }; return { code: ALL[R(ALL.length)], story: R(STORIES.length) }; }
  let S = { week: null, n: 0, stars: 0, opened: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 14);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const P = make(wk());
      S.cur = { ...P, hist: [], friend, hinted: false };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function finish(c, ok) {
      const st = !ok ? 0 : c.hist.length <= 6 ? 2 : 1, pay = ok ? 15000 + 2000 * st : 0;
      S.cur = null; S.n++; S.stars += st; S.earned += pay; if (ok) S.opened++; S.last = { day: d(), stars: st, friend: c.friend, pay, ok }; save();
      if (pay) K.wallet?.earn?.(pay, L("옛 금고 열기", "Old safe"));
      if (c.friend) K.bonds?.add?.(c.friend, st === 2 ? 3 : 2, "oldSafe");
      K.rpg?.addXP?.(20 + st * 12, L("옛 금고 열기", "Old safe"));
      K.emit("oldSafe", { stars: st, tries: c.hist.length, friend: c.friend, first: S.n === 1 });
      return { end: true, ok, stars: st, pay, story: c.story, code: c.code };
    }
    function guess(g) {
      const c = S.cur; g = String(g); if (!c || !valid(g)) return null;
      if (c.hist.some(x => x.g === g)) return { dup: true };
      const off = !fits(c.hist, g), s = score(c.code, g); c.hist.push({ g, s }); save();
      if (s[0] === 4) return { s, off, ...finish(c, true) };
      if (c.hist.length >= MAX) return { s, off, ...finish(c, false) };
      return { s, off };
    }
    function hint() { const c = S.cur; if (!c || !c.friend || c.hinted) return null; const l = left(c.hist); c.hinted = true; save(); return { n: l.length, pick: l[Math.floor(l.length / 2)] }; }

    let dialog = null, note = null, mate = null, typed = "";
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "oldsafe"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔒 철물점 옛 금고", "🔒 The hardware store's old safe")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const sound = s => s[0] + s[1] === 0 ? L("조용", "silence") : [s[0] ? L(`딸깍 ${s[0]}`, `click ${s[0]}`) : "", s[1] ? L(`틱 ${s[1]}`, `tick ${s[1]}`) : ""].filter(Boolean).join(", ");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`서로 다른 숫자 넷. 자리까지 맞으면 "딸깍", 숫자만 맞으면 "틱". ${MAX}번 안에 열어요. (${c.hist.length}/${MAX})`, `Four different digits. Right digit in the right place: "click". Right digit, wrong place: "tick". Open it within ${MAX}. (${c.hist.length}/${MAX})`)));
        c.hist.forEach((x, i) => parts.push(el("div", "sub", `${i + 1}. ${x.g} → ${sound(x.s)}`)));
        const disp = el("p", null, `🔢 ${(typed + "____").slice(0, 4).split("").join(" ")}`); disp.style.cssText = "font-family:monospace;font-size:1.4em;text-align:center;margin:6px 0"; parts.push(disp);
        const pad = el("div"); pad.style.cssText = "display:grid;grid-template-columns:repeat(5,1fr);gap:4px";
        for (let k = 0; k < 10; k++) { const ch = String((k + 1) % 10), b = btn(ch, () => { if (typed.length < 4 && !typed.includes(ch)) typed += ch; open(); }); b.dataset.d = ch; if (typed.includes(ch)) b.disabled = true; pad.append(b); }
        parts.push(pad);
        const r2 = el("div", "row");
        const bk = btn("⌫", () => { typed = typed.slice(0, -1); open(); }); bk.dataset.go = "back"; r2.append(bk);
        const go = btn(L("🔓 돌려 보기", "🔓 Try it"), () => {
          const z = guess(typed); if (!z) return; typed = "";
          if (z.dup) { note = L("할머니: \"그 번호는 아까 해 봤잖아.\"", "Grandma: \"You already tried that one.\""); return open(); }
          note = `${sound(z.s)}.` + (z.off ? " " + L("할머니: \"아까 그 소리랑 안 맞는 것 같은데?\"", "Grandma: \"That doesn't fit the earlier sounds, does it?\"") : "");
          if (z.end) note = z.ok ? L(`철커덕! 금고가 열렸어요. ${STORIES[z.story][0]} 별 ${z.stars}개, 수고비 ${z.pay.toLocaleString()}원.`, `Clunk! The safe opens. ${STORIES[z.story][1]} ${z.stars} stars, pay ₩${z.pay.toLocaleString()}.`) : L(`여덟 번을 다 썼어요. 번호는 ${z.code}였대요. 할머니: "열쇠공 부르면 돼. 그래도 덕분에 재밌었어."`, `Out of tries. It was ${z.code}. Grandma: "I'll call the locksmith. That was fun anyway."`);
          open();
        }); go.dataset.go = "guess"; if (typed.length !== 4) go.disabled = true; r2.append(go);
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} 수첩에 적어 보더니 "맞는 번호가 ${z.n}개 남았어. ${z.pick} 어때?"`, `${nm(c.friend)} scribbles in a notebook: "${z.n} codes still fit. How about ${z.pick}?"`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 연 금고 ${S.opened}, 별 ${S.stars}개`, `${S.n} weeks, ${S.opened} opened, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 10~14시, 중앙시장 철물점 할머니가 옛 금고 번호를 같이 찾아 줄 사람을 기다려요.", "Saturdays 10:00-14:00, the grandma at the market hardware store needs help finding the old safe's code."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 금고는 끝났어요. 할머니가 다음 주엔 다른 금고가 있대요.", "This week's safe is done. Grandma says there's another one next week."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("철물점은 10~14시에 한가해요.", "The store is quiet 10:00-14:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대전역 중앙시장으로 가야 해요. 지하철이나 버스를 타 보세요.", "Head to the Daejeon Station market. Try the subway or bus."))); return frame(parts); }
      parts.push(el("p", null, L("할머니: \"할아버지가 번호를 바꿔 놓고 먼저 갔어. 숫자 넷인데 겹치는 건 없었던 것 같아. 귀를 대 봐, 맞으면 소리가 나.\"", "Grandma: \"My partner changed the code before passing away. Four digits, none repeated, I think. Put your ear to it. It clicks when you're close.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🔒 금고 앞에 앉기", "🔒 Sit by the safe"), () => { if (start(mate)) { mate = null; typed = ""; } open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔒", color: "#d6d3d1", t: L("금고 여는 중", "Cracking the old safe"), m: L(`${S.cur.hist.length}/${MAX}번`, `${S.cur.hist.length}/${MAX} tries`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 14) return null;
      return { ic: "🔒", color: "#d6d3d1", t: L("철물점 옛 금고 열기", "The hardware store's old safe"), m: L("토 10~14시, 대전역 중앙시장", "Sat 10:00-14:00, station market"), go: open, later: h() < 8 };
    });
    K.oldSafe = { open, start, guess, hint, cur, score, fits, left, make, get state() { return S; } };
  });
})();
