/* campus-books.js: 📚 도서관 책 빌려 읽기.
   - 도서관(학술문화관 E9, 교양분관 N10) 건물 카드에 '책 빌리기' 단추. 한 번에 한 권, 반납 기한은 게임 7일.
   - 목표판의 '읽는 중' 줄을 누르면 한 장씩 읽는다(게임 시간 40분). 도서관 근처에서 읽으면 집중이 잘 돼 XP가 더 붙는다.
   - 세 장을 다 읽고 도서관에 반납하면 XP와 능력치(책 갈래: 지력, 체력, 매력, 감성). 기한을 넘기면 연체 안내가 붙는다.
   - 책마다 그 책을 좋아하는 특수 인물(fan)이 있어, 다 읽은 뒤 그 사람과 이야기하면 책 이야기로 우정이 오른다.
   자료 content/books.json(처음 열 때 지연 로드).
   이벤트 bookBorrow {id}, bookChapter {id, ch, lib}, bookRead {id, k, late}, bookTalk {id, fan}
   API: KRPG.books = {load, borrow(id), read(), giveBack(force), cur(), list(), state}  저장 localStorage "kaist.books.v1"  끄기 ?books=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]books=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.books.v1", DUE = 7, CH_MIN = 40;
  let S = { cur: null, done: {}, total: 0, late: 0, fan: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, done: o.done || {}, fan: o.fan || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  let D = null, loading = null;
  const load = () => D ? Promise.resolve(D) : (loading = loading || fetch("content/books.json").then(r => r.json()).then(j => (D = j)));
  const STAT = { int: ["🧠", "지력", "Intellect"], str: ["💪", "체력", "Stamina"], cha: ["💬", "매력", "Charm"], art: ["🎨", "감성", "Sensibility"] };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const jong = w => { const c = (w || "").trim().slice(-1).charCodeAt(0) - 0xac00; return c >= 0 && c <= 11171 ? c % 28 : -1; };
  const reul = w => w + (jong(w) > 0 ? "을" : jong(w) === 0 ? "를" : "을(를)"), iga = w => w + (jong(w) > 0 ? "이" : jong(w) === 0 ? "가" : "이(가)");
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const libs = (K.buildings || []).filter(B => B.b?.k === "library" && B.b.in);
    const nearLib = (r = 70) => { const p = K.player?.pos; if (!p) return null; let best = null, bd = r; for (const B of libs) { const d = Math.hypot(B.c[0] - p.x, B.c[1] - p.z); if (d < bd) { bd = d; best = B; } } return best; };
    const closestLib = () => { const p = K.player?.pos || { x: 0, z: 0 }; return libs.slice().sort((a, b) => Math.hypot(a.c[0] - p.x, a.c[1] - p.z) - Math.hypot(b.c[0] - p.x, b.c[1] - p.z))[0]; };
    const bname = B => B ? L(B.b.n, B.b.en || B.b.n) : "";
    const book = id => (D || []).find(b => b.id === id);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const met = id => !!K.specials?.state?.met?.[id];
    const left = () => S.cur ? S.cur.due - day() : 0;

    let dialog = null;
    const css = el("style");
    css.textContent = "#books .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#books .page{background:#f4ecd8;color:#3b2f1e;border-radius:10px;padding:12px 14px;margin:8px 0;line-height:1.7;font-family:serif}"
      + "#books ul{list-style:none;padding:0;margin:6px 0}#books li{padding:8px 10px;margin:0 0 6px;border-radius:10px;background:#1d2a3e;font-size:14px;display:flex;gap:8px;align-items:center;justify-content:space-between}#books li small{color:#9fb3c8;display:block;margin-top:2px}"
      + "#books button{color:#eef2ff!important}#books .page+.sub{margin-top:0}";
    document.head.append(css);
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "books"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = t => { const h = el("h2", null, t); h.style.margin = "0 0 6px"; return h; };

    function offer() {
      const all = D || [], unread = all.filter(b => S.done[b.id] == null), pool = unread.length >= 4 ? unread : all;
      const seed = day(); return pool.map((b, i) => [((i + 1) * 7919 + seed * 104729) % 1009, b]).sort((a, b) => a[0] - b[0]).slice(0, 4).map(x => x[1]);
    }
    function openShelf() {
      return load().then(() => {
        const B = nearLib(120) || closestLib(), parts = [title(L(`📚 ${bname(B)} 서가`, `📚 ${bname(B)} stacks`))];
        if (S.cur) {
          const b = book(S.cur.id), fin = S.cur.ch >= b.ch.length;
          parts.push(el("p", "sub", L(`빌린 책: ${b.ic} ${b.n[0]} (${S.cur.ch}/${b.ch.length}장, ${left() >= 0 ? `반납까지 ${left()}일` : `${-left()}일 연체`})`, `On loan: ${b.ic} ${b.n[1]} (${S.cur.ch}/${b.ch.length} ch, ${left() >= 0 ? `due in ${left()} days` : `${-left()} days overdue`})`)));
          const r = el("div", "row");
          if (!fin) r.append(btn(L("이어 읽기", "Keep reading"), () => openRead()));
          r.append(btn(fin ? L("반납하기", "Return it") : L("다 못 읽었지만 반납", "Return unfinished"), () => { const res = giveBack(); if (res) showReturn(res); }));
          parts.push(r);
        } else {
          parts.push(el("p", "sub", L(`오늘 눈에 띄는 책들. 한 권 빌리면 ${DUE}일 안에 돌려주면 돼요.`, `Today's picks. Borrow one and return it within ${DUE} days.`)));
          const ul = el("ul");
          for (const b of offer()) {
            const li = el("li"), info = el("div"), st = STAT[b.k];
            info.append(document.createTextNode(`${b.ic} ${P(b.n)}${S.done[b.id] != null ? " ✅" : ""}`), el("small", null, `${P(b.a)}, ${st[0]} ${L(st[1], st[2])}`));
            const bb = btn(L("빌리기", "Borrow"), () => { borrow(b.id); openRead(); }); bb.dataset.book = b.id;
            li.append(info, bb); ul.append(li);
          }
          parts.push(ul);
        }
        parts.push(el("p", "sub", L(`지금까지 읽은 책 ${S.total}권`, `Books read so far: ${S.total}`)));
        frame(parts);
      });
    }
    function borrow(id) {
      if (S.cur || !book(id)) return false;
      S.cur = { id, ch: 0, due: day() + DUE }; save();
      K.toast?.(L(`📚 ${book(id).n[0]} 빌림. 반납 기한 ${DUE}일.`, `📚 Borrowed ${book(id).n[1]}. Due in ${DUE} days.`));
      K.emit("bookBorrow", { id }); K.refreshGoals?.(); return true;
    }
    function read() {
      if (!S.cur) return null; const b = book(S.cur.id); if (!b || S.cur.ch >= b.ch.length) return null;
      const line = b.ch[S.cur.ch], lib = !!nearLib(); S.cur.ch++; save();
      K.clock?.advance?.(CH_MIN);
      K.rpg?.addXP?.(lib ? 15 : 10, lib ? L("도서관에서 집중해서 읽기", "Focused reading at the library") : L("책 읽기", "Reading"));
      K.emit("bookChapter", { id: b.id, ch: S.cur.ch, lib }); K.refreshGoals?.();
      return { line, ch: S.cur.ch, lib, fin: S.cur.ch >= b.ch.length };
    }
    function openRead() {
      return load().then(() => {
        if (!S.cur) return openShelf();
        const b = book(S.cur.id), parts = [title(`${b.ic} ${P(b.n)}`), el("p", "sub", P(b.a))];
        const showNext = () => {
          const res = read(); if (!res) return;
          const pg = el("div", "page", P(res.line)); pg.dataset.ch = res.ch;
          const tail = [title(`${b.ic} ${P(b.n)}`), el("p", "sub", L(`${res.ch}장 / ${b.ch.length}장`, `Chapter ${res.ch} / ${b.ch.length}`)), pg];
          tail.push(el("p", "sub", res.lib ? L(`도서관이라 집중이 잘 됐다. (게임 시간 ${CH_MIN}분)`, `The library helps you focus. (${CH_MIN} game min)`) : L(`게임 시간 ${CH_MIN}분이 흘렀다. 도서관에서 읽으면 더 잘 읽힌다.`, `${CH_MIN} game minutes pass. Reading at a library goes better.`)));
          const r = el("div", "row");
          if (!res.fin) r.append(btn(L("다음 장 읽기", "Read next chapter"), showNext));
          else { tail.push(el("p", null, L(`다 읽었다! ${bname(closestLib())}에 반납하러 가자.`, `Finished! Take it back to ${bname(closestLib())}.`))); if (nearLib()) r.append(btn(L("바로 반납", "Return now"), () => { const x = giveBack(); if (x) showReturn(x); })); }
          tail.push(r); frame(tail);
        };
        const r = el("div", "row"); r.append(btn(L(`${S.cur.ch + 1}장 읽기`, `Read chapter ${S.cur.ch + 1}`), showNext)); parts.push(r);
        frame(parts);
      });
    }
    function giveBack(force) {
      if (!S.cur || (!force && !nearLib(120))) return null;
      const b = book(S.cur.id); if (!b) { S.cur = null; save(); return null; }
      const fin = S.cur.ch >= b.ch.length, late = Math.max(0, -left()); S.cur = null;
      let xp = 0;
      if (fin) {
        const first = S.done[b.id] == null; S.done[b.id] = day(); S.total++; if (b.fan) S.fan[b.fan] = b.id;
        xp = (first ? 40 : 15) + (late ? 0 : 10);
        K.rpg?.addXP?.(xp, L(`책 다 읽음: ${b.n[0]}`, `Finished: ${b.n[1]}`));
        K.skills?.gain?.(b.k, 8);
        K.emit("bookRead", { id: b.id, k: b.k, late, first });
      }
      if (late) S.late++;
      save(); K.refreshGoals?.();
      return { b, fin, late, xp };
    }
    function showReturn({ b, fin, late, xp }) {
      const parts = [title(L("📚 반납 완료", "📚 Returned"))];
      parts.push(el("p", null, fin ? L(`${b.ic} ${reul(b.n[0])} 다 읽고 돌려줬다. XP +${xp}.`, `You finished and returned ${b.n[1]}. +${xp} XP.`) : L(`${b.ic} ${reul(b.n[0])} 다 못 읽고 돌려줬다. 다음에 다시 빌리면 처음부터.`, `Returned ${b.n[1]} unfinished. Next time you'll start over.`)));
      if (late) parts.push(el("div", "page", L(`[연체 안내] ${late}일 늦었습니다. 연체료 대신 사서 선생님의 한숨을 받았습니다. 한숨은 환불되지 않습니다.`, `[Overdue notice] ${late} day(s) late. Instead of a fine, you received a sigh from the librarian. Sighs are non-refundable.`)));
      else if (fin) parts.push(el("p", "sub", L("기한 안에 반납해서 XP +10 더.", "Returned on time: +10 XP.")));
      if (fin && b.fan && met(b.fan)) parts.push(el("p", "sub", L(`${emo(b.fan)} ${iga(nm(b.fan))} 이 책 좋아한다던데. 만나면 이야기해 보자.`, `${emo(b.fan)} ${nm(b.fan)} loves this book. Bring it up next time.`)));
      if (late && met("returner")) parts.push(el("p", "sub", L(`${emo("returner")} ${nm("returner")}: "반납함은 늘 열려 있어요. 밤에도요."`, `${emo("returner")} ${nm("returner")}: "The book drop is always open. Even at night."`)));
      frame(parts);
    }
    // 책 좋아하는 사람과 책 이야기
    K.on("specialTalk", e => {
      const id = e?.id, bid = id && S.fan[id]; if (!bid) return;
      delete S.fan[id]; save();
      load().then(() => {
        const b = book(bid); if (!b) return;
        K.bonds?.add?.(id, 4, "book");
        setTimeout(() => K.toast?.(`📚 ${emo(id)} ${nm(id)}: ` + L(`"${b.n[0]} 읽었어? 마지막 장 어땠어? 나 그거 세 번 읽었잖아." (우정 +4)`, `"You read ${b.n[1]}? How was the last chapter? I've read it three times." (+4 friendship)`), true), 900);
        K.emit("bookTalk", { id: bid, fan: id });
      }).catch(() => {});
    });
    // 도서관 건물 카드에 단추
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "library") return;
      const card = document.getElementById("card"), row = card?.querySelector(".row");
      if (!row || card.hidden) return;
      card.querySelector("#books-card")?.remove();
      const box = el("div", "fact"); box.id = "books-card";
      const hd = el("strong", null, L("📚 책 빌리기", "📚 Borrow a book")); hd.style.display = "block"; box.append(hd);
      const b = btn(S.cur ? L("빌린 책 보기, 반납", "Your loan, return") : L("서가 둘러보기", "Browse the stacks"), () => { K.closeCard?.(); openShelf(); });
      b.id = "books-open"; b.style.marginTop = "4px"; box.append(b); row.before(box);
    });
    // 목표판
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c || !D) return null; const b = book(c.id); if (!b) return null;
      const lt = left(), due = lt >= 0 ? L(`반납 D-${lt}`, `due in ${lt}d`) : L(`${-lt}일 연체`, `${-lt}d overdue`);
      if (c.ch < b.ch.length) return { ic: "📖", color: "#b08968", t: L(`읽는 중: ${b.n[0]}`, `Reading: ${b.n[1]}`), m: L(`${c.ch}/${b.ch.length}장, ${due}. 눌러서 읽기`, `${c.ch}/${b.ch.length} ch, ${due}. Tap to read`), go: () => openRead() };
      const B = closestLib();
      return { ic: "📚", color: "#b08968", t: L(`반납하기: ${b.n[0]}`, `Return: ${b.n[1]}`), m: due, ...(B ? { x: B.c[0], z: B.c[1], place: bname(B) } : {}) };
    });
    if (S.cur) load().then(() => K.refreshGoals?.()).catch(() => {});
    K.books = { load, borrow, read, giveBack, openShelf, openRead, cur: () => S.cur, list: () => D || [], get state() { return S; } };
  });
})();
