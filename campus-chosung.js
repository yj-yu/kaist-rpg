/* campus-chosung.js: 캠퍼스 초성 퀴즈. 관악 RPG chat-quiz.js(건물 낱말 초성 퀴즈)를 혼자 푸는 놀이로 작게 다시 썼다.
   - 🔤(놀거리)로 연다. 한 판 5문제, 문제는 campus.json 교내 건물 이름(한국어판은 초성, 영어판은 첫 글자와 글자 수).
   - 문제마다 30초. 10초마다 힌트 하나(건물 번호, 종류, 글자 하나 더). 힌트를 덜 볼수록 점수가 크다.
   - 맞히면 그 건물로 길 안내 단추. 하루 3판까지 XP(한 판 최대 50).
   저장 localStorage "kaist.chosung.v1" {day, plays, best, total}
   API: KRPG.chosung = {open, start(), answer(text), cho(name), game, state}  끄기: ?chosung=0 */
(function () {
  "use strict";
  if (/[?&]chosung=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), EN = () => I18N.lang === "en";
  const KEY = "kaist.chosung.v1", Q = 5, SEC = 30, DAILY = 3;
  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  const cho = s => [...s].map(c => { const k = c.charCodeAt(0) - 0xac00; return k >= 0 && k < 11172 ? CHO[Math.floor(k / 588)] : c; }).join("");
  const norm = s => String(s || "").replace(/[\s().,\u00b7-]/g, "").toLowerCase();
  const KIND = { lecture: ["강의동", "Lecture hall"], dorm: ["기숙사", "Dormitory"], lab: ["연구 시설", "Research facility"], food: ["식당", "Dining"], admin: ["행정", "Administration"], club: ["동아리, 학생 공간", "Student space"], library: ["도서관", "Library"] };
  let S = { day: -1, plays: 0, best: 0, total: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(function () {
    const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
    const sync = () => { const d = day(); if (S.day !== d) { S.day = d; S.plays = 0; save(); } };
    // 문제 후보: 교내, 이름 있고, 2~8글자 한글 이름(번호만 있는 건물 빼기), 같은 이름 하나만
    const seen = new Set(), POOL = [];
    for (const B of K.buildings || []) {
      const b = B.b; if (!b.in || !b.n || !b.d || seen.has(b.n)) continue;
      const n = b.n.replace(/\s+/g, ""); if (!/^[가-힣]{2,8}$/.test(n)) continue;
      seen.add(b.n); POOL.push(B);
    }
    let game = null, dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#chosung .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#chosung .big{font-size:34px;letter-spacing:8px;text-align:center;margin:14px 0 6px;font-weight:700;color:#f6c453}#chosung .hints{list-style:none;padding:0;margin:6px 0;font-size:14px}#chosung .hints li{padding:4px 0;color:#cfe0f0}"
      + "#chosung .ans{display:flex;gap:6px;margin-top:8px}#chosung .ans input{flex:1;min-width:0;font-size:16px;padding:8px 10px;border-radius:10px;border:1px solid #3a4a62;background:#0f1724;color:#e8eef6}#chosung .bar{height:6px;border-radius:4px;background:#1d2a3e;overflow:hidden;margin:6px 0}#chosung .bar i{display:block;height:100%;background:#6fb3d1}#chosung .say{background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.55}#chosung .ok{color:#7bd88f;font-weight:700}#chosung .no{color:#f08a7a;font-weight:700}";
    document.head.append(css);
    function frame(parts, keep) {
      if (!dialog) {
        dialog = el("dialog", "album"); dialog.id = "chosung"; dialog.setAttribute("aria-labelledby", "cho-title");
        dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
        dialog.addEventListener("close", () => { game = null; });
        document.body.append(dialog);
      }
      if (!keep) { const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const nameOf = B => EN() && B.b.en ? B.b.en : B.b.n;
    function puzzle(B) {
      const n = nameOf(B);
      if (EN()) return n.split(" ").map(w => w[0] + "_".repeat(Math.max(0, w.length - 1))).join(" ");
      return cho(n.replace(/\s+/g, ""));
    }
    function hintList(B, k) {
      const n = nameOf(B).replace(/\s+/g, ""), out = [];
      if (k >= 1) out.push(L("건물 번호: ", "Building code: ") + B.b.d);
      if (k >= 2) out.push(L("종류: ", "Type: ") + L(...(KIND[B.b.k] || ["건물", "Building"])));
      if (k >= 3) out.push(L("첫 글자: ", "First letter: ") + n[0]);
      return out;
    }
    function open(msg) {
      sync();
      const h = el("h2", null, "🔤 " + L("캠퍼스 초성 퀴즈", "Campus Name Quiz")); h.id = "cho-title";
      const parts = [h, el("p", "sub", L(`교내 건물 이름 맞히기 ${Q}문제. 오늘 ${S.plays}/${DAILY}판 (그 뒤는 연습). 최고 ${S.best}점.`, `Guess ${Q} campus building names. Today ${S.plays}/${DAILY} rounds (then practice). Best ${S.best}.`))];
      if (msg) parts.push(el("p", "say", msg));
      const o = el("div", "row"); o.append(btn(L("▶ 시작", "▶ Start"), () => start())); parts.push(o);
      frame(parts);
    }
    function start() {
      if (POOL.length < Q) return false;
      sync();
      const picks = POOL.slice().sort(() => Math.random() - 0.5).slice(0, Q);
      game = { picks, i: 0, t: 0, score: 0, right: 0, log: [] };
      ask(); return true;
    }
    function ask(res) {
      const B = game.picks[game.i], k = Math.min(3, Math.floor(game.t / 10));
      const h = el("h2", null, `🔤 ${game.i + 1}/${Q}`); h.id = "cho-title";
      const parts = [h, el("p", "big", puzzle(B))];
      const bar = el("div", "bar"), fill = el("i"); fill.style.width = Math.max(0, 100 - game.t / SEC * 100) + "%"; bar.append(fill); parts.push(bar);
      const hl = el("ul", "hints"); hintList(B, k).forEach(x => hl.append(el("li", null, "💡 " + x))); parts.push(hl);
      if (res) parts.push(res);
      const f = el("form", "ans"), inp = el("input"); inp.placeholder = L("건물 이름", "Building name"); inp.autocomplete = "off"; inp.setAttribute("aria-label", L("답", "Answer"));
      const go = btn(L("확인", "Check"), null); go.type = "submit"; f.append(inp, go);
      f.onsubmit = e => { e.preventDefault(); answer(inp.value); };
      const skip = btn(L("넘기기", "Skip"), () => next(false));
      parts.push(f, skip);
      frame(parts, true);
      game.ui = { fill, hl, inp, k };
      setTimeout(() => inp.focus(), 0);
    }
    function answer(text) {
      if (!game) return null;
      const B = game.picks[game.i], want = [B.b.n, B.b.en].filter(Boolean).map(norm);
      if (want.includes(norm(text)) || (norm(text).length >= 2 && norm(B.b.n) === norm(text))) { next(true); return true; }
      if (game.ui?.inp) { game.ui.inp.value = ""; game.ui.inp.placeholder = L("땡! 다시", "Nope! Try again"); }
      return false;
    }
    function next(ok) {
      const B = game.picks[game.i], k = Math.min(3, Math.floor(game.t / 10)), pts = ok ? 10 - k * 2 : 0;
      game.score += pts; if (ok) game.right++;
      game.log.push({ B, ok, pts });
      if (ok) K.emit("chosungRight", { code: B.b.d });
      game.i++; game.t = 0;
      if (game.i >= Q) return finish();
      const r = el("p", ok ? "ok" : "no", (ok ? "⭕ " : "❌ ") + nameOf(B) + (ok ? ` +${pts}` : ""));
      ask(r);
    }
    function finish() {
      const g = game; game = null; sync();
      let xp = 0;
      if (S.plays < DAILY) { S.plays++; xp = g.score; if (xp) K.rpg?.addXP?.(xp, L("초성 퀴즈", "Name quiz")); }
      S.best = Math.max(S.best, g.score); S.total += g.right; save();
      K.emit("chosung", { score: g.score, right: g.right });
      const h = el("h2", null, "🔤 " + L("결과", "Results")); h.id = "cho-title";
      const parts = [h, el("p", "say", L(`${g.right}/${Q} 정답, ${g.score}점`, `${g.right}/${Q} correct, ${g.score} points`) + (xp ? ` +${xp} XP` : ""))];
      const ul = el("ul", "hints");
      for (const x of g.log) {
        const li = el("li", null, (x.ok ? "⭕ " : "❌ ") + `${nameOf(x.B)} (${x.B.b.d}) `);
        if (K.gwanakUI?.guideToStop) li.append(btn("📍", () => { dialog.close(); K.gwanakUI.guideToStop({ x: x.B.c[0], z: x.B.c[1], name: x.B.b.n, en: x.B.b.en || x.B.b.n }); }));
        ul.append(li);
      }
      parts.push(ul);
      const o = el("div", "row"); o.append(btn(L("한 판 더", "Again"), () => start())); parts.push(o);
      frame(parts);
    }
    K.onFrame(dt => {
      if (!game || !game.ui) return;
      game.t += dt;
      game.ui.fill.style.width = Math.max(0, 100 - game.t / SEC * 100) + "%";
      const k = Math.min(3, Math.floor(game.t / 10));
      if (k !== game.ui.k) { game.ui.k = k; game.ui.hl.replaceChildren(...hintList(game.picks[game.i], k).map(x => el("li", null, "💡 " + x))); }
      if (game.t >= SEC) next(false);
    });
    if (K.addButton) K.addButton("chosung", "🔤", L("초성 퀴즈", "Name quiz"), () => open());
    try { K.dock?.assign?.("chosung", "play"); } catch (e) {}
    K.chosung = { open: () => open(), start, answer, cho, POOL: () => POOL.length, get game() { return game && { i: game.i, name: game.picks[game.i]?.b.n, score: game.score }; }, get state() { return S; } };
  });
})();
