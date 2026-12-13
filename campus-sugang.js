/* campus-sugang.js: 🖱️ 수강신청. 학기(게임 28일) 끝 무렵 26, 27일째에 다음 학기 수강신청이 열린다(학기마다 한 번, 휴대폰 앱).
   - 먼저 장바구니: 과목 여덟 가운데 셋. 과목마다 인기가 다르다(🔥 금방 마감, 보통, 여유).
   - 그다음 실제 시간으로 흐르는 서버 시계(09:59:57부터)를 보며 "신청"을 누른다. 10:00:00 전에 누르면 "신청 기간이 아닙니다"로 1.5초 묶인다.
     10시가 지나면 과목마다 남은 자리가 줄어든다(🔥 1.2초, 보통 5초, 여유는 안 참). 누를 때마다 장바구니 순서대로 한 과목씩.
   - 인기 과목을 먼저 넣어야 셋 다 잡는다. 친구(우정 1단계 이상) 하나가 "이거 같이 듣자"고 한 과목을 잡으면 우정 +2(why "sugang").
   - 결과는 다음 학기 시간표로 남는다(이 모듈 안 기록만, 강의 진도와는 따로).
   이벤트 sugang {got, want, friend, mate}
   API: KRPG.sugang = {open(), isOpen(), offer(), basket(ids), tryAt(ms), finish(), state, COURSES}  저장 "kaist.sugang.v1"  끄기 ?sugang=0, 시험 ?sugangany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sugang=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.sugang.v1", ANY = /[?&]sugangany=1\b/.test(location.search);
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  // 과목: 이름, 자리가 다 차는 데 걸리는 ms(0이면 안 참)
  const COURSES = {
    ai: ["🤖", ["인공지능 개론", "Intro to AI"], 1200], game: ["🎮", ["게임 디자인", "Game Design"], 1200], film: ["🎬", ["영화로 보는 과학", "Science Through Film"], 1200],
    stat: ["📊", ["확률과 통계", "Probability and Statistics"], 5000], bio: ["🧬", ["생명과학 실험", "Biology Lab"], 5000], kor: ["✍️", ["글쓰기", "Writing"], 5000],
    phil: ["🤔", ["과학철학", "Philosophy of Science"], 0], art: ["🎨", ["드로잉 기초", "Basic Drawing"], 0]
  };
  const CK = Object.keys(COURSES);
  let S = { sem: -1, basket: [], got: [], want: null, mate: null, done: false, t: {}, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, sem = () => Math.floor(d() / 28);
    const isOpen = () => ANY || (d() % 28 >= 26);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const fresh = () => { if (S.sem !== sem()) { const prev = S.done ? { sem: S.sem, got: S.got.slice(), want: S.want, mate: S.mate } : S.prev || null; S = { ...S, sem: sem(), basket: [], got: [], want: null, mate: null, done: false, t: {}, prev }; save(); } }; // 지난 학기 결과(prev)는 첫 수업(campus-firstclass.js)이 쓴다
    // 이번 학기 과목 여섯(인기 둘, 보통 둘, 여유 둘)과 친구가 같이 듣자는 과목
    function offer() {
      fresh();
      const by = k => CK.filter(c => (COURSES[c][2] === 0 ? 0 : COURSES[c][2] < 2000 ? 2 : 1) === k).sort((a, b) => mix(sem() + a) - mix(sem() + b)).slice(0, 2);
      const list = [...by(2), ...by(1), ...by(0)];
      if (S.want == null) { const fs = friends(); S.mate = fs.length ? fs[mix("sgm" + sem()) % fs.length] : null; S.want = S.mate ? list[mix("sgw" + sem()) % 4] : null; save(); }
      return list;
    }
    function basket(ids) {
      fresh(); if (S.done || !isOpen()) return null;
      const list = offer(); ids = [...new Set(ids || [])].filter(c => list.includes(c)).slice(0, 3);
      if (ids.length !== 3) return null;
      S.basket = ids; S.got = []; S.t = {}; save(); return ids;
    }
    // ms: 10:00:00.000 기준 누른 시각(음수면 이르다). 장바구니 순서대로 다음 과목 하나를 처리한다.
    let lockUntil = -Infinity;
    function tryAt(ms) {
      if (S.done || S.basket.length !== 3) return null;
      if (ms < lockUntil) return { lock: true };
      if (ms < 0) { lockUntil = ms + 1500; return { early: true }; }
      const k = S.basket.find(c => S.t[c] == null); if (!k) return null;
      const full = COURSES[k][2], ok = !full || ms < full;
      S.t[k] = ok ? ms : -1; if (ok) S.got.push(k); save();
      const left = S.basket.filter(c => S.t[c] == null).length;
      if (!left) finish();
      return { k, ok, left };
    }
    function finish() {
      if (S.done) return null;
      for (const c of S.basket) if (S.t[c] == null) S.t[c] = -1;
      S.done = true; S.n++; save(); lockUntil = -Infinity;
      const friend = !!(S.want && S.got.includes(S.want));
      if (friend) K.bonds?.add?.(S.mate, 2, "sugang");
      K.rpg?.addXP?.(15 + S.got.length * 15, L("수강신청", "Course registration"));
      K.life?.add?.("fun", S.got.length === 3 ? 8 : -4);
      K.emit("sugang", { got: S.got.slice(), want: S.want, friend, mate: S.mate });
      K.refreshGoals?.();
      return { got: S.got, friend };
    }

    let dialog = null, sel = [], raf = 0, t0 = 0, msg = "";
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sugang"; dialog.addEventListener("close", () => cancelAnimationFrame(raf)); document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🖱️ 수강신청", "🖱️ Course registration")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const tag = c => { const f = COURSES[c][2]; return f === 0 ? L("여유", "plenty") : f < 2000 ? L("🔥 인기", "🔥 hot") : L("보통", "normal"); };
    const cname = c => `${COURSES[c][0]} ${P(COURSES[c][1])}`;
    function result() {
      const parts = [el("p", null, L(`다음 학기 시간표: ${S.got.length}/3 과목`, `Next term: ${S.got.length}/3 courses`))];
      for (const c of S.basket) parts.push(el("p", "sub", `${S.got.includes(c) ? "✅" : "❌"} ${cname(c)}` + (S.t[c] > 0 ? ` (+${(S.t[c] / 1000).toFixed(2)}s)` : "")));
      if (S.want) parts.push(el("p", "say", S.got.includes(S.want) ? L(`${nm(S.mate)}: "같이 듣는다! 자리 맡아 둘게."`, `${nm(S.mate)}: "We're in together! I'll save you a seat."`) : L(`${nm(S.mate)}: "아 그거 못 잡았구나… 다음 학기엔 같이 듣자."`, `${nm(S.mate)}: "Aw, you didn't get it... next term, then."`)));
      if (S.got.length < 3) parts.push(el("p", "sub", L("인기 과목은 맨 앞에 두는 게 좋아요.", "Put the hot courses first next time.")));
      frame(parts);
    }
    function race() {
      t0 = performance.now(); msg = "";
      const parts = [], clock = el("p"); clock.id = "sugang-clock"; clock.style.cssText = "font:700 28px monospace;text-align:center;margin:8px 0";
      const info = el("p", "sub"); info.id = "sugang-msg";
      const go = btn(L("신청", "Register"), () => {
        const ms = performance.now() - t0 - 3000, r = tryAt(ms); if (!r) return;
        if (r.lock) return; if (r.early) { msg = L("⛔ 신청 기간이 아닙니다.", "⛔ Registration is not open yet."); return; }
        msg = r.ok ? L(`✅ ${P(COURSES[r.k][1])} 신청 완료`, `✅ ${P(COURSES[r.k][1])} registered`) : L(`❌ ${P(COURSES[r.k][1])} 정원 초과`, `❌ ${P(COURSES[r.k][1])} is full`);
        if (!r.left) { cancelAnimationFrame(raf); result(); }
      });
      go.id = "sugang-go"; go.style.cssText += ";display:block;width:100%;font-size:20px;padding:14px";
      parts.push(el("p", null, L("서버 시계가 10:00:00이 되는 순간 눌러요. 장바구니 순서대로 들어가요.", "Tap the moment the server clock hits 10:00:00. Courses go in basket order.")), clock, go, info);
      frame(parts);
      const tick = () => {
        const ms = performance.now() - t0 - 3000, s = 10 * 3600000 + ms, hh = Math.floor(s / 3600000), mm = Math.floor(s / 60000) % 60, ss = Math.floor(s / 1000) % 60, cs = Math.floor((s % 1000 + 1000) % 1000 / 10);
        clock.textContent = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
        info.textContent = msg;
        if (ms > 12000 && !S.done) { finish(); result(); return; }
        raf = requestAnimationFrame(tick);
      };
      tick();
    }
    function open() {
      fresh();
      const parts = [];
      if (S.done) return result();
      if (!isOpen()) { parts.push(el("p", null, L(`학기 끝 무렵(학기 26, 27일째)에 다음 학기 수강신청이 열려요. 지금은 학기 ${d() % 28 + 1}일째.`, `Registration for next term opens near the end of the term (days 26 and 27). Today is day ${d() % 28 + 1}.`))); return frame(parts); }
      const list = offer();
      parts.push(el("p", null, L("장바구니에 셋을 순서대로 담아요.", "Put three courses in your basket, in order.")));
      if (S.want) parts.push(el("p", "say", L(`${nm(S.mate)}: "${P(COURSES[S.want][1])} 같이 듣자!"`, `${nm(S.mate)}: "Let's take ${P(COURSES[S.want][1])} together!"`)));
      for (const c of list) { const i = sel.indexOf(c); const b = btn(`${i >= 0 ? `${i + 1}. ` : ""}${cname(c)}  ${tag(c)}`, () => { sel = i >= 0 ? sel.filter(x => x !== c) : sel.length < 3 ? [...sel, c] : sel; open(); }); b.dataset.course = c; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      if (sel.length === 3) { const g = btn(L("🕙 서버 시계 앞으로", "🕙 To the server clock"), () => { if (basket(sel)) { sel = []; race(); } }); g.id = "sugang-ready"; g.style.marginTop = "8px"; parts.push(g); }
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => isOpen() && !(S.sem === sem() && S.done) ? { ic: "🖱️", color: "#9d4edd", t: L("다음 학기 수강신청", "Register for next term"), m: L("휴대폰 수강신청 앱", "Phone: registration app"), go: () => open(), later: true } : null);
    K.sugang = { open, isOpen, offer, basket, tryAt, finish, COURSES, get state() { fresh(); return S; } };
  });
})();
