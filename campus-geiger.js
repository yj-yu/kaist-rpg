/* campus-geiger.js: 📟 원자력 및 양자공학과 계수기 실습, 숨은 선원 찾기. 화요일 10~13시, 원자력 및 양자공학과(N7-1) 건물 카드에서 주마다 한 번.
   - 실습실 바닥 7x7 칸 어딘가에 교육용 밀봉 선원(아주 약한 것)이 숨어 있다. 계수기를 칸에 대면 1분 세기가 나온다.
   - 세기 = 400 / (거리제곱 + 1) + 바탕 3, 칸마다 조금씩 흔들림(+-8%). 거리 제곱에 반비례하니 세 군데만 재도 자리가 좁혀진다.
   - 재기는 여섯 번. 그다음 선원 자리를 고른다. 맞히면 2점, 옆 칸(대각선 포함)이면 1점. 네 번 안에 재고 맞히면 별.
   - 친구(우정 1단계)와 오면 "세기가 네 배면 거리는 절반이야" 하고 귀띔한다. 우정 +2, 별이면 +3(why geiger).
   - srcOf(seed), count(src, x, y, seed) 순수 함수.
   이벤트 geiger {pts, star, used, friend, first}
   API: KRPG.geiger = {open(), start(friend), measure(x,y), guess(x,y), cur(), srcOf, count, state}  저장 "kaist.geiger.v1"  끄기 ?geiger=0, 시험 ?geigerany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]geiger=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.geiger.v1", ANY = /[?&]geigerany=1\b/.test(location.search), N = 7, MAXM = 6, A = 400, BG = 3;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const srcOf = seed => { const v = mix("gg:" + seed); return [v % N, (v >>> 8) % N]; };
  function count(src, x, y, seed) {
    const d2 = (src[0] - x) ** 2 + (src[1] - y) ** 2;
    const wob = 1 + (((mix(seed + ":" + x + "," + y) >>> 3) % 17) - 8) / 100;
    return Math.max(0, Math.round((A / (d2 + 1) + BG) * wob));
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { seed: wk(), src: srcOf(wk()), reads: [], friend };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const inGrid = (x, y) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < N && y < N;
    function measure(x, y) {
      const c = S.cur; if (!c || c.reads.length >= MAXM || !inGrid(x, y)) return null;
      const old = c.reads.find(r => r.x === x && r.y === y); if (old) return old;
      const r = { x, y, n: count(c.src, x, y, c.seed) }; c.reads.push(r); K.clock?.advance?.(3); save(); return r;
    }
    function guess(x, y) {
      const c = S.cur; if (!c || !inGrid(x, y)) return null;
      const dx = Math.abs(c.src[0] - x), dy = Math.abs(c.src[1] - y);
      const pts = !dx && !dy ? 2 : dx <= 1 && dy <= 1 ? 1 : 0, used = c.reads.length, star = pts === 2 && used <= 4;
      S.cur = null; S.n++; if (star) S.stars++;
      S.last = { day: d(), pts, star, used, src: c.src, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, star ? 3 : 2, "geiger");
      K.rpg?.addXP?.(30 + pts * 20 + (star ? 15 : 0), L("계수기 실습", "Geiger counter lab"));
      K.life?.add?.("fun", 3);
      K.emit("geiger", { pts, star, used, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null, mode = "measure";
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "geiger"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("📟 숨은 선원 찾기", "📟 Find the hidden source")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function grid(c) {
      const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${N},1fr);gap:3px;max-width:320px;margin:6px 0`;
      const max = Math.max(1, ...c.reads.map(r => r.n));
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const r = c.reads.find(q => q.x === x && q.y === y);
        const b = btn(r ? String(r.n) : "", () => {
          if (mode === "guess") { const z = guess(x, y); mode = "measure"; note = z.pts === 2 ? L(`찾았다! 선원은 바로 그 칸. 잰 횟수 ${z.used}번${z.star ? ", 별 하나!" : "."}`, `Found it! The source was right there. ${z.used} readings${z.star ? ", plus a star!" : "."}`) : z.pts === 1 ? L(`한 칸 옆이었다. 조교가 납 상자를 들고 웃는다. (1점)`, `One square off. The TA smiles, holding the lead box. (1 point)`) : L(`빗나갔다. 선원은 (${z.src[0] + 1}, ${z.src[1] + 1})에 있었다.`, `Missed. The source was at (${z.src[0] + 1}, ${z.src[1] + 1}).`); }
          else measure(x, y);
          open();
        });
        b.dataset.x = x; b.dataset.y = y;
        b.style.cssText = "min-width:0;min-height:38px;padding:0;font-size:12px;color:#eef2ff;" + (r ? `background:rgba(250,204,21,${0.15 + 0.7 * r.n / max})` : "");
        g.append(b);
      }
      return g;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "sub", mode === "guess" ? L("선원이 있을 칸을 누르세요.", "Tap the square where the source is.") : L(`칸을 눌러 1분 세기를 재요. 남은 재기 ${MAXM - c.reads.length}번.`, `Tap a square for a one-minute count. ${MAXM - c.reads.length} readings left.`)));
        if (c.friend && !c.reads.length) parts.push(el("p", "letter", L(`${nm(c.friend)}: "세기가 네 배면 거리는 절반이야. 멀리서 셋 재고 좁혀 가자."`, `${nm(c.friend)}: "Four times the count means half the distance. Take three far apart, then close in."`)));
        if (c.reads.length >= MAXM) mode = "guess";
        parts.push(grid(c));
        const g = btn(mode === "guess" ? L("📏 다시 재기", "📏 Back to measuring") : L("🎯 자리 고르기", "🎯 Pick the spot"), () => { mode = mode === "guess" && c.reads.length < MAXM ? "measure" : "guess"; open(); }); g.dataset.mode = "1";
        parts.push(g);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`실습한 날 ${S.n}번, 별 ${S.stars}개`, `${S.n} lab days, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 10~13시, 원자력 및 양자공학과에서 계수기로 숨은 선원을 찾아요.", "Tuesdays 10:00-13:00, find a hidden source with a Geiger counter at Nuclear and Quantum Engineering."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 했어요. 선량계는 0을 가리킨다. 다행이다.", "Done this week. Your dosimeter reads zero. Good."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("실습은 10~13시.", "The lab runs 10:00-13:00."))); return frame(parts); }
      parts.push(el("p", null, L("조교: \"교육용으로 아주 약한 밀봉 선원이에요. 그래도 원칙은 셋, 짧게, 멀리, 가려서. 여섯 번 안에 찾아 주세요.\"", "The TA: \"It's a very weak sealed teaching source. Still, three rules: short time, long distance, shielding. Find it within six readings.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("📟 계수기 켜기", "📟 Switch on the counter"), () => { if (start(mate)) { mate = null; mode = "measure"; } open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== "N7-1" || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#geiger-card")?.remove();
      const box = el("div", "fact"); box.id = "geiger-card";
      const b = btn(L("📟 계수기 실습", "📟 Geiger counter lab"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "📟", color: "#facc15", t: L("숨은 선원 찾는 중", "Hunting the source"), m: L(`남은 재기 ${MAXM - S.cur.reads.length}번`, `${MAXM - S.cur.reads.length} readings left`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "📟", color: "#facc15", t: L("계수기 실습", "Geiger counter lab"), m: L("화 10~13시, 원자력 및 양자공학과(N7-1)", "Tue 10:00-13:00, Nuclear and Quantum Eng. (N7-1)"), go: open, later: h() < 8 };
    });
    K.geiger = { open, start, measure, guess, cur, srcOf, count, get state() { return S; } };
  });
})();
