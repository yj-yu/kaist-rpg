/* campus-booksdown.js: 📚 책 물려주기. 학기 끝 무렵(학기 22~25일째) 이번 학기에 들은 과목(campus-sugang.js got)의 책을 밥약으로 친해진 후배(campus-babyak.js lv 1 이상)에게 물려준다.
   - 후배마다 다음 학기에 들을 수업을 과목 이름 대신 수업 모습으로 말한다("실험복부터 사야 한대요"). 맞는 후배에게 주면 후배와 한 칸 가까워진다(셋까지).
   - 아무도 안 듣는 책은 궁동 헌책방에 3,000원에 판다. 잘못 준 책은 "저 그 수업 안 들어요" 하고 돌아온다.
   이벤트 bookPass {k, id, ok}  API: KRPG.booksDown = {open(), books(), wants(), give(k, id), sell(k), state}  저장 "kaist.booksdown.v1"  끄기 ?booksdown=0, 시험 ?booksany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]booksdown=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.booksdown.v1", ANY = /[?&]booksany=1\b/.test(location.search);
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  // 과목마다 후배가 말하는 수업 모습
  const HINT = {
    ai: ["다음 학기엔 챗봇을 직접 만들어 보는 수업 들어요.", "Next term I'm taking the class where you build your own chatbot."],
    game: ["다음 학기에 보드게임부터 만들어 보는 수업 신청했어요.", "I signed up for the class that starts with designing a board game."],
    film: ["영화 보면서 과학 따지는 수업 있잖아요, 그거 들어요.", "You know the class where you watch movies and pick apart the science? That one."],
    stat: ["주사위 던지는 숙제가 나온다는 수업 들어야 해요.", "I have to take the one with the dice-rolling homework."],
    bio: ["실험복부터 사야 한다는 수업 들어요.", "I'm in the class where you buy a lab coat first."],
    kor: ["보고서 고쳐 쓰기만 다섯 번 한다는 수업 들어요.", "I'm taking the class where you rewrite one report five times."],
    phil: ["\"과학이란 무엇인가\"로 기말 보는 수업 들어요.", "I'm in the class whose final is \"What is science?\""],
    art: ["연필 한 자루로 한 학기 버티는 수업 들어요.", "I'm taking the class where one pencil lasts the whole term."]
  };
  let S = { sem: -1, given: {}, sold: {}, n: 0, miss: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, sem = () => Math.floor(d() / 28);
    const fresh = () => { if (S.sem !== sem()) { S = { ...S, sem: sem(), given: {}, sold: {} }; save(); } };
    const inWindow = () => ANY || (d() % 28 >= 22 && d() % 28 <= 25);
    const SG = () => K.sugang, BY = () => K.babyak;
    const cname = k => { const c = SG()?.COURSES?.[k]; return c ? `${c[0]} ${P(c[1])}` : k; };
    const jname = id => { const j = BY()?.JUNIORS?.find(x => x[0] === id); return j ? P(j[1]) : id; };
    // 이번 학기 책: 수강신청을 끝낸 학기의 got
    function books() {
      fresh(); const s = SG()?.state; if (!s || s.sem !== sem() || !s.done) return [];
      return (s.got || []).filter(k => !S.given[k] && !S.sold[k]);
    }
    const all = () => { const s = SG()?.state; return s && s.sem === sem() && s.done ? s.got || [] : []; };
    const juniors = () => (BY()?.JUNIORS || []).filter(j => (BY().state.lv[j[0]] || 0) >= 1).map(j => j[0]);
    // 후배마다 다음 학기 수업: 내 책 가운데 하나씩(책이 둘 넘으면 마지막 하나는 아무도 안 들음), 남는 후배는 다른 과목
    function wants() {
      const js = juniors().sort((a, b) => mix(sem() + ":" + a) - mix(sem() + ":" + b));
      const mine = all().slice().sort((a, b) => mix(sem() + "b" + a) - mix(sem() + "b" + b));
      const takers = mine.slice(0, mine.length >= 2 ? mine.length - 1 : mine.length);
      const other = Object.keys(SG()?.COURSES || {}).filter(k => !mine.includes(k));
      const w = {}; js.forEach((id, i) => { w[id] = i < takers.length ? takers[i] : other[mix(sem() + id) % (other.length || 1)]; });
      return w;
    }
    function bump(id) {
      const st = BY()?.state; if (!st) return 0;
      st.lv[id] = Math.min(3, (st.lv[id] || 0) + 1);
      try { localStorage.setItem("kaist.babyak.v1", JSON.stringify(st)); } catch (e) {}
      return st.lv[id];
    }
    function give(k, id) {
      if (!inWindow() || !books().includes(k) || !juniors().includes(id) || Object.values(S.given).includes(id)) return null;
      const ok = wants()[id] === k;
      if (!ok) { S.miss++; save(); K.emit("bookPass", { k, id, ok: false }); return { ok: false }; }
      S.given[k] = id; S.n++; const lv = bump(id); save();
      K.emit("bookPass", { k, id, ok: true });
      setTimeout(() => K.toast?.(L(`📚 ${jname(id)}: "선배님 책에 밑줄 친 데가 시험에 나왔어요!"`, `📚 ${jname(id)}: "The parts you underlined were on the exam!"`), true), 1500);
      return { ok: true, lv };
    }
    function sell(k) {
      if (!inWindow() || !books().includes(k)) return null;
      S.sold[k] = 1; save(); K.wallet?.earn?.(3000, L("헌책: ", "Used book: ") + cname(k));
      return { ok: true };
    }
    (K.goalHooks = K.goalHooks || []).push(() => inWindow() && books().length && juniors().length ? { ic: "📚", color: "#b48a5a", t: L("책 물려주기", "Pass down books"), m: L(`이번 학기 책 ${books().length}권, 들을 후배에게`, `${books().length} books from this term, for juniors who need them`), go: () => open() } : null);

    let dialog = null;
    function open(msg) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "booksdown"; document.body.append(dialog); }
      const parts = [];
      if (msg) for (const m of [].concat(msg)) parts.push(el("p", "say", m));
      const bs = books(), js = juniors(), w = wants();
      if (!inWindow()) parts.push(el("p", null, L("학기 끝 무렵(학기 22~25일째)에 책을 정리해요.", "Books get sorted near the end of term (days 22-25).")));
      else if (!all().length) parts.push(el("p", null, L("이번 학기 수강신청 기록이 없어요.", "No course registration this term.")));
      else if (!bs.length) parts.push(el("p", null, L("이번 학기 책은 다 정리했어요.", "All of this term's books are sorted.")));
      else {
        const free = js.filter(id => !Object.values(S.given).includes(id));
        if (free.length) {
          parts.push(el("p", null, L("후배들이 다음 학기 이야기를 한다.", "Your juniors talk about next term.")));
          for (const id of free) parts.push(el("p", "say", `${jname(id)}: "${P(HINT[w[id]] || HINT.phil)}"`));
        } else if (!js.length) parts.push(el("p", null, L("밥약으로 친해진 후배가 생기면 책을 물려줄 수 있어요.", "Once a junior warms up to you over a meal, you can pass books on.")));
        for (const k of bs) {
          const row = el("div", "row"); row.append(el("b", null, cname(k)));
          for (const id of free) { const b = btn(L(`${jname(id)}에게`, `To ${jname(id)}`), () => { const r = give(k, id); open(r?.ok ? L(`${jo(jname(id), "이", "")}가 책을 품에 안는다. "선배님 필기 그대로 볼게요!"`, `${jname(id)} hugs the book. "I'll study straight from your notes!"`) : L(`${jname(id)}: "어, 저 그 수업 안 들어요…"`, `${jname(id)}: "Oh, I'm not taking that one…"`)); }); b.dataset.k = k; b.dataset.id = id; row.append(b); }
          const s = btn(L("헌책방 3,000원", "Used bookstore, 3,000 won"), () => { sell(k); open(L("궁동 헌책방 주인이 책장을 훑어보고 지폐를 내민다.", "The Gung-dong used bookstore owner flips through and hands over the cash.")); }); s.dataset.sell = k; row.append(s);
          parts.push(row);
        }
      }
      const given = Object.entries(S.given); if (given.length) parts.push(el("p", null, given.map(([k, id]) => `${cname(k)} → ${jname(id)}`).join(", ")));
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("📚 책 물려주기", "📚 Passing down books")), ...parts); if (!dialog.open) dialog.showModal();
    }
    K.booksDown = { open, books, wants, give, sell, get state() { fresh(); return S; } };
  });
})();
