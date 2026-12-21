/* campus-bookclub.js: 📖 노은 동네 책방 독서 모임(지어낸 책방, 지어낸 사람들). 도서관 책(content/books.json) 가운데 두 주마다 한 권을 같이 읽는다.
   - 모임: 두 주 묶음의 둘째 주 토요일 14~17시, 노은. 버스나 지하철로 내리거나 노은 동네(260m)에 있으면 자리가 열린다.
   - 그 책을 다 읽었으면(K.books.state.done) 회원들이 책 속 문장을 읽어 주며 "이거 몇 장이었죠?"를 두 번 묻는다. 진짜로 읽은 기억이 쓰인다.
     마지막엔 가장 좋았던 장을 고르면 그 장을 좋아한 회원이 맞장구친다. 맞힌 만큼 모임 정이 오른다.
   - 안 읽고 가면 듣기만 한다(정은 그대로). 모임 정 6 넘고 세 번 나가면 다음 책을 직접 고르는 진행을 부탁받는다(읽은 책 가운데서).
   이벤트 bookClub {step: "meet"|"host", book, right, read}
   API: KRPG.bookClub = {book(p), meetDay(), arrive(hood), answer(i), host(id), open(), MEMBERS, state}  저장 "kaist.bookclub.v1"  끄기 ?bookclub=0, 시험 ?bookclubany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bookclub=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.bookclub.v1", ANY = /[?&]bookclubany=1\b/.test(location.search), HOOD = "noeun";
  const MEMBERS = [
    { n: ["소연", "Soyeon"], r: ["책방 주인", "the shop owner"] },
    { n: ["명호 선생님", "Teacher Myeongho"], r: ["퇴직한 과학 선생님", "a retired science teacher"] },
    { n: ["현우", "Hyeonu"], r: ["밤 근무 마치고 온 간호사", "a nurse fresh off a night shift"] },
    { n: ["지우", "Jiu"], r: ["고3 수험생", "a high school senior"] }
  ];
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  let S = { warm: 0, n: 0, met: {}, pick: {}, host: false, hosted: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, met: o.met || {}, pick: o.pick || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, mins = () => Math.floor(K.clock?.minutes ?? 0) % 1440, wd = () => K.clock?.calendar?.weekday ?? 0;
    const per = (x = d()) => Math.floor(x / 14);
    const list = () => K.books?.list?.() || [];
    const book = (p = per()) => { const ls = list(); if (!ls.length) return null; const id = S.pick[p]; return ls.find(b => b.id === id) || ls[mix("bc" + p) % ls.length]; };
    // 모임 날: 둘째 주 토요일(d%14 >= 7)
    const meetDay = (x = d(), w = wd()) => w === 6 && x % 14 >= 7;
    const open14 = () => ANY || (meetDay() && mins() >= 840 && mins() < 1020);
    const nearHood = () => { const q = (K.transit?.places?.() || []).find(p => p.id === HOOD), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const nextMeet = () => { const w0 = wd(); for (let k = 0; k < 15; k++) if (meetDay(d() + k, (w0 + k) % 7) && !S.met[per(d() + k)]) return k; return null; };

    let M = null; // 진행 중인 모임 {p, b, read, qs:[{ch, who}], i, right, fav}
    function arrive(hood) {
      if (hood !== HOOD || M || !open14() || S.met[per()]) return null;
      K.books?.load?.(); const b = book(); if (!b) return null;
      const p = per(), read = !!K.books?.state?.done?.[b.id];
      const c1 = mix("q1" + p) % 3, c2 = (c1 + 1 + mix("q2" + p) % 2) % 3;
      M = { p, b, read, qs: [{ ch: c1, who: 1 + mix("w1" + p) % 3 }, { ch: c2, who: 1 + mix("w2" + p) % 3 }], i: 0, right: 0, fav: null };
      tryOpen(); return M;
    }
    function finish() {
      const m = M; if (!m) return; M = null;
      S.met[m.p] = 1; S.n++; if (m.read) S.warm += m.right + 1;
      S.last = { book: m.b.id, right: m.right, read: m.read, day: d() };
      const offerHost = !S.host && S.warm >= 6 && S.n >= 3; if (offerHost) S.host = true;
      save();
      K.emit("bookClub", { step: "meet", book: m.b.id, right: m.right, read: m.read });
      K.rpg?.addXP?.(m.read ? 20 + m.right * 15 : 10, L("독서 모임", "Book club"));
      K.refreshGoals?.(); return offerHost;
    }
    // i: 장 번호(0~2). 두 문제 뒤 셋째는 좋아한 장
    function answer(i) {
      const m = M; if (!m) return null;
      if (!m.read) { const h = finish(); return { done: true, host: h }; }
      if (m.i < 2) { const ok = m.qs[m.i].ch === i; if (ok) m.right++; m.i++; return { ok }; }
      m.fav = i; const h = finish(); return { done: true, fav: i, host: h };
    }
    function host(id) {
      if (!S.host || !K.books?.state?.done?.[id]) return null;
      S.pick[per() + 1] = id; S.hosted++; save();
      K.emit("bookClub", { step: "host", book: id });
      K.refreshGoals?.(); return { ok: true };
    }
    K.on("busRide", e => { if (e?.to === HOOD && e.mode !== "taxi") arrive(HOOD); });

    let dialog = null;
    const ensure = () => { if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bookclub"; document.body.append(dialog); } };
    const otherOpen = () => !!document.querySelector("dialog[open]:not(#bookclub)");
    function tryOpen() { if (M && !otherOpen()) meetView(); }
    const mname = i => P(MEMBERS[i].n);
    function meetView(msg, end) {
      ensure(); const m = M, parts = [el("h2", null, L("📖 노은 책방 독서 모임", "📖 Noeun bookshop book club"))];
      if (msg) parts.push(el("p", "say", msg));
      if (end) { parts.push(...end); const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); return; }
      const bt = P(m.b.n);
      if (m.i === 0 && !msg) parts.push(el("p", null, L(`책방 안쪽 긴 탁자. 이번 책은 『${bt}』. ${mname(0)} 씨가 보리차를 따라 준다.`, `The long table at the back of the shop. This time's book: "${bt}". ${mname(0)} pours barley tea.`)));
      const row = el("div", "row");
      const chBtn = (i, label) => { const b = btn(label, () => { const r = answer(i); if (!r) return; if (r.done) return endView(r); meetView(r.ok ? L("\"맞아요, 거기!\" 다들 고개를 끄덕인다.", "\"Yes, that's the one!\" Everyone nods.") : L(`"음, 그건 ${m.qs[m.i - 1].ch + 1}장이었던 것 같은데." ${mname(0)} 씨가 책을 펼쳐 보여 준다.`, `"Hmm, I think that was chapter ${m.qs[m.i - 1].ch + 1}." ${mname(0)} flips the book open to show you.`)); }); b.dataset.ch = i; return b; };
      if (!m.read) {
        parts.push(el("p", null, L(`이번 책 『${bt}』, 아직 다 못 읽었다. 다들 책 이야기로 웃는데 혼자 끼지 못하고 보리차만 마신다.`, `You haven't read "${bt}". Everyone laughs about it while you sip barley tea on the sidelines.`)));
        const b = btn(L("조용히 듣다 오기", "Just listen"), () => { const r = answer(0); endView(r); }); b.dataset.ch = 0; row.append(b);
      } else if (m.i < 2) {
        const q = m.qs[m.i], who = MEMBERS[q.who];
        parts.push(el("p", null, L(`${P(who.n)}, ${P(who.r)}. 책갈피 붙인 곳을 읽는다:`, `${P(who.n)}, ${P(who.r)}, reads from a bookmarked page:`)));
        parts.push(el("p", "say", `"${P(m.b.ch[q.ch])}"`));
        parts.push(el("p", null, L("\"이거 몇 장이었죠?\"", "\"Which chapter was this?\"")));
        [0, 1, 2].forEach(i => row.append(chBtn(i, L(`${i + 1}장`, `Chapter ${i + 1}`))));
      } else {
        parts.push(el("p", null, L("마지막 차례. \"학생은 어느 장이 제일 좋았어요?\"", "Last round. \"Which chapter did you like best?\"")));
        [0, 1, 2].forEach(i => row.append(chBtn(i, L(`${i + 1}장`, `Chapter ${i + 1}`))));
      }
      parts.push(row); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function endView(r) {
      const last = S.last, end = [];
      if (!last.read) end.push(el("p", null, L(`${mname(0)} 씨: "다음엔 꼭 읽고 와요. 도서관에 있대요."`, `${mname(0)}: "Read it next time, okay? The library has it."`)));
      else {
        const fan = 1 + (r.fav + mix("fan" + last.book)) % 3;
        end.push(el("p", null, L(`${last.right}/2 맞혔다. ${jo(mname(fan), "이", "가")} "${r.fav + 1}장! 저도 거기서 한참 멈췄어요" 하며 웃는다.`, `Got ${last.right} of 2. ${mname(fan)} grins: "Chapter ${r.fav + 1}! I stopped there for a long time too."`)));
        end.push(el("p", null, L(`모임 정 ${S.warm}`, `Club warmth ${S.warm}`)));
      }
      if (r.host) end.push(el("p", "say", L(`${mname(0)} 씨: "다음 책은 학생이 골라 볼래요? 휴대폰 📖에서 읽은 책 가운데 하나 골라 줘요."`, `${mname(0)}: "Want to pick the next book? Choose one you've read in 📖 on your phone."`)));
      meetView(null, end);
    }
    function open(msg) {
      if (M) return meetView();
      ensure(); if (!list().length) K.books?.load?.()?.then?.(() => { if (dialog.open && !M && list().length) open(msg); });
      const parts = [el("h2", null, L("📖 노은 책방 독서 모임", "📖 Noeun bookshop book club"))];
      if (msg) parts.push(el("p", "say", msg));
      const b = book(), k = nextMeet();
      parts.push(el("p", null, b ? L(`이번 책: 『${P(b.n)}』 (${K.books?.state?.done?.[b.id] ? "다 읽음" : "도서관에서 빌릴 수 있어요"})`, `This round's book: "${P(b.n)}" (${K.books?.state?.done?.[b.id] ? "read" : "borrow it at the library"})`) : L("책 목록을 불러오는 중…", "Loading the book list…")));
      parts.push(el("p", null, k == null ? L("이번 모임은 끝났어요. 다음 책은 다음 주에.", "This round's meeting is done. Next book next week.") : L(`모임: ${k ? `${k}일 뒤` : "오늘"} 토요일 14~17시, 노은. 회원 넷: 책방 주인, 퇴직한 과학 선생님, 간호사, 고3.`, `Meeting: Saturday ${k ? `in ${k} day(s)` : "today"}, 14:00-17:00, Noeun. Four members: the owner, a retired teacher, a nurse, a high school senior.`)));
      if (S.n) parts.push(el("p", null, L(`나간 횟수 ${S.n}, 모임 정 ${S.warm}`, `Meetings ${S.n}, warmth ${S.warm}`)));
      if (S.host && !S.pick[per() + 1]) {
        const read = list().filter(x => K.books?.state?.done?.[x.id]);
        if (read.length) {
          parts.push(el("p", null, L("다음 책 고르기 (내가 진행):", "Pick the next book (you host):")));
          const r = el("div", "row"); read.slice(0, 6).forEach(x => { const bb = btn(`${x.ic || "📘"} ${P(x.n)}`, () => { host(x.id); open(L(`다음 모임 책은 『${P(x.n)}』. 책방 칠판에 이름이 적혔다.`, `Next book: "${P(x.n)}". It's chalked up on the shop board.`)); }); bb.dataset.host = x.id; r.append(bb); }); parts.push(r);
        }
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }

    let tick = 0;
    K.onFrame?.(dt => {
      tick += dt || 0; if (tick < 1) return; tick = 0;
      if (M) { if (!dialog?.open) tryOpen(); return; }
      if (!ANY && open14() && !S.met[per()] && nearHood()) arrive(HOOD);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!S.n && !K.books?.state?.total) return null;
      const k = nextMeet(); if (k == null || k > 3) return null; const b = book();
      if (k === 0 && mins() < 1020) return { urgent: mins() >= 780, ic: "📖", color: "#c8a46e", t: L("독서 모임", "Book club"), m: L(`노은 책방 14~17시${b ? `, 『${P(b.n)}』` : ""}`, `Noeun bookshop 14:00-17:00${b ? `, "${P(b.n)}"` : ""}`), go: () => open() };
      return { later: true, ic: "📖", color: "#c8a46e", t: L("독서 모임", "Book club"), m: L(`${k}일 뒤 토요일${b ? `, 『${P(b.n)}』 ${K.books?.state?.done?.[b.id] ? "다 읽음" : "읽기"}` : ""}`, `Saturday in ${k} day(s)${b ? `, "${P(b.n)}" ${K.books?.state?.done?.[b.id] ? "read" : "to read"}` : ""}`), go: () => open() };
    });
    K.bookClub = { book, meetDay, arrive, answer, host, open, MEMBERS, cur: () => M, get state() { return S; } };
  });
})();
