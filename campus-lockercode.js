/* campus-lockercode.js: 🔐 친구 사물함 비밀번호 찾기. 스포츠 컴플렉스(N3) 건물 카드, 9일에 한 번꼴 친구(우정 1단계)가 부탁하면 그날과 다음 날 7~22시.
   - 친구가 운동 끝나고 사물함 번호를 까먹었다. 네 자리, 숫자는 1~6(같은 숫자 되풀이 가능). 여덟 번 안에 연다.
   - 넣을 때마다 다이얼 옆 불빛: ● 자리까지 맞은 숫자 수, ○ 숫자는 있는데 자리가 다른 수. 친구가 기억 한 조각(한 자리 숫자)을 처음에 알려 준다.
   - 열면 우정 +2, 다섯 번 안이면 +3(why lockercode). 여덟 번 넘기면 관리실 열쇠로 연다(우정 +1, 친구가 고맙다고 함).
   - code(seed), feedback(code, guess) 순수 함수.
   이벤트 lockerCode {id, tries, ok, first}
   API: KRPG.lockerCode = {open(), ask(id), accept(), guess(arr), cur(), code, feedback, state}  저장 "kaist.lockercode.v1"  끄기 ?lockercode=0, 시험 ?lockercodeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lockercode=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.lockercode.v1", ANY = /[?&]lockercodeany=1\b/.test(location.search), LEN = 4, MAXD = 6, TRIES = 8, GAP = 9;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const code = seed => { let v = mix("lc" + seed); return [0, 1, 2, 3].map(() => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return 1 + v % MAXD; }); };
  function feedback(c, g) {
    let black = 0; const rc = {}, rg = {};
    for (let i = 0; i < LEN; i++) { if (c[i] === g[i]) black++; else { rc[c[i]] = (rc[c[i]] || 0) + 1; rg[g[i]] = (rg[g[i]] || 0) + 1; } }
    let white = 0; for (const k in rg) white += Math.min(rg[k], rc[k] || 0);
    return { black, white };
  }
  let S = { next: 0, ask: null, cur: null, n: 0, opened: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  K.onBuilt(() => {
    const h = () => K.clock?.hour ?? 12, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const live = () => S.ask && d() <= S.ask.day + 1 && (ANY || (h() >= 7 && h() < 22));
    function ask(id) {
      if (S.ask || S.cur) return null;
      const fs = friends(); if (!fs.length) return null;
      if (!id || !fs.includes(id)) id = fs[mix("lk" + d()) % fs.length];
      S.ask = { id, day: d() }; save();
      K.toast?.(L(`🔐 ${nm(id)}: "나 사물함 비번 까먹었어… 스포츠 컴플렉스로 와 줄 수 있어?"`, `🔐 ${nm(id)}: "I forgot my locker code... can you come to the sports complex?"`));
      return S.ask;
    }
    function accept() {
      if (!S.ask || S.cur || !live()) return null;
      const seed = S.ask.id + ":" + S.ask.day, c = code(seed), pos = mix(seed + "p") % LEN;
      S.cur = { id: S.ask.id, seed, hint: [pos, c[pos]], log: [] }; S.ask = null; save(); return S.cur;
    }
    const cur = () => S.cur;
    function guess(g) {
      const c = S.cur; if (!c || !Array.isArray(g) || g.length !== LEN || g.some(x => !(Number.isInteger(x) && x >= 1 && x <= MAXD))) return null;
      const f = feedback(code(c.seed), g); c.log.push({ g: g.slice(), ...f }); K.clock?.advance?.(1);
      if (f.black === LEN || c.log.length >= TRIES) return { ...f, end: end(f.black === LEN) };
      save(); return f;
    }
    function end(ok) {
      const c = S.cur; S.cur = null; S.n++; if (ok) S.opened++;
      S.next = d() + GAP; S.last = { day: d(), id: c.id, tries: c.log.length, ok }; save();
      K.bonds?.add?.(c.id, ok ? (c.log.length <= 5 ? 3 : 2) : 1, "lockercode");
      K.rpg?.addXP?.(ok ? 40 + (TRIES - c.log.length) * 5 : 15, L("사물함 비밀번호", "Locker code"));
      K.emit("lockerCode", { id: c.id, tries: c.log.length, ok, first: S.n === 1 });
      return S.last;
    }
    K.onFrame?.(() => {
      if (S.ask && d() > S.ask.day + 1) { S.ask = null; S.next = d() + 3; save(); }
      if (ANY || S.ask || S.cur || d() < S.next || d() < 3) return;
      if (h() < 9 || h() >= 19) return;
      if (mix("lkday" + d()) % 3) { S.next = d() + 1; save(); return; }
      ask();
    });

    let dialog = null, note = null, entry = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lockercode"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔐 사물함 비밀번호", "🔐 Locker code")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "sub", L(`네 자리, 숫자 1~6. 남은 기회 ${TRIES - c.log.length}번. ● 자리까지 맞음, ○ 숫자만 맞음.`, `Four digits, 1-6. ${TRIES - c.log.length} tries left. ● right digit right place, ○ right digit wrong place.`)));
        parts.push(el("p", "letter", L(`${nm(c.id)}: "${c.hint[0] + 1}번째 자리는 ${c.hint[1]}였던 것 같아. 나머진 하나도 모르겠어."`, `${nm(c.id)}: "I think digit ${c.hint[0] + 1} was ${c.hint[1]}. No idea about the rest."`)));
        c.log.forEach(r => { const p = el("p", null, `${r.g.join(" ")} → ${"●".repeat(r.black)}${"○".repeat(r.white)}${r.black + r.white ? "" : "-"}`); p.style.fontVariantNumeric = "tabular-nums"; parts.push(p); });
        parts.push(el("p", null, "🔢 " + [0, 1, 2, 3].map(i => entry[i] ?? "_").join(" ")));
        const r = el("div", "row");
        for (let n = 1; n <= MAXD; n++) { const b = btn(String(n), () => { if (entry.length < LEN) entry.push(n); open(); }); b.dataset.digit = n; r.append(b); }
        const bk = btn("⌫", () => { entry.pop(); open(); }); bk.dataset.back = "1"; r.append(bk);
        parts.push(r);
        if (entry.length === LEN) {
          const go = btn(L("🔓 돌려 보기", "🔓 Try it"), () => {
            const z = guess(entry); entry = [];
            if (z?.end) note = z.end.ok ? L(`딸깍! 사물함이 열렸다. ${nm(z.end.id)}, 운동화를 꺼내며 하이파이브를 한다. (${z.end.tries}번)`, `Click! The locker opens. ${nm(z.end.id)} grabs their sneakers and high-fives you. (${z.end.tries} tries)`) : L("여덟 번을 다 썼다. 결국 관리실 열쇠로 열었지만 친구는 같이 고민해 줘서 고맙다고 한다.", "All eight tries used. The office key opened it in the end, but your friend thanks you for trying.");
            open();
          }); go.dataset.go = "1"; parts.push(go);
        }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`도와준 날 ${S.n}번, 직접 연 날 ${S.opened}번`, `${S.n} times helped, ${S.opened} opened yourself`)));
      if (S.ask && live()) {
        parts.push(el("p", null, L(`${nm(S.ask.id)}, 사물함 앞에 수건을 두르고 서 있다. "운동하고 나니까 번호가 하얗게 날아갔어."`, `${nm(S.ask.id)} stands at the locker in a towel. "After the workout, the code just vanished from my head."`)));
        const go = btn(L("🔐 같이 맞혀 보기", "🔐 Help crack it"), () => { accept(); entry = []; open(); }); go.dataset.accept = "1"; parts.push(go);
      } else parts.push(el("p", null, L("친구가 사물함 번호를 까먹으면 연락이 와요.", "If a friend forgets their locker code, they'll text you.")));
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== "N3" || !(S.cur || (S.ask && live()))) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#lockercode-card")?.remove();
      const box = el("div", "fact"); box.id = "lockercode-card";
      const b = btn(L("🔐 친구 사물함", "🔐 Friend's locker"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔓", color: "#c4b5fd", t: L("사물함 번호 맞히는 중", "Cracking the locker"), m: L(`남은 기회 ${TRIES - S.cur.log.length}번`, `${TRIES - S.cur.log.length} tries left`), go: open, urgent: true };
      if (!S.ask || !live()) return null;
      return { ic: "🔓", color: "#c4b5fd", t: L(`${nm(S.ask.id)}의 사물함 열기`, `Open ${nm(S.ask.id)}'s locker`), m: L("스포츠 컴플렉스(N3), 7~22시", "Sports Complex (N3), 7:00-22:00"), go: open, urgent: true };
    });
    K.lockerCode = { open, ask, accept, guess, cur, code, feedback, get state() { return S; } };
  });
})();
