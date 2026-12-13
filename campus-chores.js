/* campus-chores.js: 🧹 이번 주 방 청소. 기숙사 카드 단추로 한 주에 한 번 룸메이트 서하(campus-roommate.js의 지어낸 인물)와 청소를 나눈다.
   - 일 넷(바닥, 분리수거, 창틀, 냉장고)을 나와 서하에게 나눈다. 서하는 창틀과 냉장고 정리를 좋아하고 분리수거를 제일 싫어한다(처음엔 모름, 한 주 지나면 힌트).
   - 점수: 둘 둘로 고르게 +2, 서하에게 맡긴 좋아하는 일마다 +1, 싫어하는 일을 맡기면 -2, 셋 넘게 서하에게 몰면 -3.
   - 끝나면 내 몫 하나당 15분이 흐르고 XP. 점수만큼 룸메 신뢰가 오른다(0 아래로는 안 내림). 깨끗한 방이면 그 주 기분 +.
   이벤트 chores {score, mine, fair, week}
   API: KRPG.chores = {open(), assign(map), can(), LIKES, state}  저장 "kaist.chores.v1"  끄기 ?chores=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]chores=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.chores.v1";
  const JOBS = { floor: ["🧽", ["바닥 쓸고 닦기", "Sweep and mop"]], trash: ["♻️", ["분리수거 내놓기", "Take out recycling"]], window: ["🪟", ["창틀 먼지 닦기", "Dust the window frame"]], fridge: ["🧊", ["냉장고 정리", "Tidy the fridge"]] };
  const LIKES = { window: 1, fridge: 1, trash: -1, floor: 0 };
  let S = { week: -1, n: 0, best: 0, hint: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, week = () => Math.floor(d() / 7);
    const RM = () => L("서하", "Seoha");
    const can = () => S.week !== week();
    function assign(map) {
      if (!can() || !map) return null;
      const ks = Object.keys(JOBS); if (ks.some(k => map[k] !== "me" && map[k] !== "rm")) return null;
      const theirs = ks.filter(k => map[k] === "rm"), mine = ks.filter(k => map[k] === "me");
      let score = 0;
      const fair = theirs.length === 2;
      if (fair) score += 2;
      for (const k of theirs) score += LIKES[k] > 0 ? 1 : LIKES[k] < 0 ? -2 : 0;
      if (theirs.length >= 3) score -= 3;
      S.week = week(); S.n++; S.best = Math.max(S.best, score); S.hint = 1; save();
      K.clock?.advance?.(mine.length * 15);
      K.rpg?.addXP?.(10 + mine.length * 8 + Math.max(0, score) * 5, L("방 청소", "Room cleaning"));
      if (score >= 3) K.life?.add?.("fun", 8);
      // 룸메 신뢰(룸메이트 모듈이 있을 때만)
      const rs = K.roommate?.state;
      if (rs && score > 0) { rs.trust = (rs.trust || 0) + score; try { localStorage.setItem("kaist.roommate.v1", JSON.stringify(rs)); } catch (e) {} }
      K.emit("chores", { score, mine: mine.length, fair, week: week() });
      return { score, mine: mine.length, theirs, fair };
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "dorm" || !can()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#chores-card")?.remove();
      const box = el("div", "fact"); box.id = "chores-card";
      const b = el("button", null, L("🧹 이번 주 방 청소 나누기", "🧹 Split this week's cleaning")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); rw.before(box);
    });

    let dialog = null, pick = {};
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "chores"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧹 이번 주 방 청소", "🧹 This week's cleaning")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open(msg) {
      const parts = []; if (msg) { const p = el("div"); p.id = "chores-say"; for (const m of [].concat(msg)) p.append(el("p", "say", m)); parts.push(p); }
      if (!can()) { if (!msg) parts.push(el("p", null, L("이번 주 청소는 끝났어요. 방이 반짝인다.", "This week's cleaning is done. The room sparkles."))); return frame(parts); }
      parts.push(el("p", null, L(`${RM()}: "이번 주 청소 어떻게 나눌까? 네가 정해."`, `${RM()}: "How should we split the cleaning this week? You decide."`)));
      if (S.hint) parts.push(el("p", "sub", L(`지난번에 보니 ${RM()}는 창틀이나 냉장고 정리는 즐겁게 하는데, 분리수거 냄새는 질색한다.`, `Last time you noticed ${RM()} enjoys the window frame and fridge but hates the smell of recycling.`)));
      for (const k of Object.keys(JOBS)) {
        const row = el("div"); row.style.cssText = "display:flex;gap:6px;align-items:center;margin:4px 0";
        row.append(el("span", null, `${JOBS[k][0]} ${P(JOBS[k][1])}`));
        for (const [who, lab] of [["me", L("나", "Me")], ["rm", RM()]]) {
          const b = btn((pick[k] === who ? "✔ " : "") + lab, () => { pick[k] = who; open(); });
          b.dataset.job = k; b.dataset.who = who; row.append(b);
        }
        parts.push(row);
      }
      const go = btn(L("✅ 이렇게 하자", "✅ Let's do it"), () => {
        const r = assign(pick); if (!r) return; pick = {};
        const say = r.theirs.length === 0 ? L(`${RM()}: "다 네가 한다고? 미안해서 라면이라도 끓일게."`, `${RM()}: "You're doing all of it? I'll at least make ramen."`) : r.theirs.length >= 3 ? L(`${RM()}: "…나 혼자 다 하네?" 서랍 닫는 소리가 크다.`, `${RM()}: "…So I'm doing everything?" The drawer shuts a bit loudly.`) : r.theirs.includes("trash") ? L(`${RM()}가 코를 막고 분리수거 봉투를 든다. "이번만이야."`, `${RM()} pinches their nose and grabs the recycling bag. "Just this once."`) : r.score >= 4 ? L(`${RM()}가 냉장고 정리하다 흥얼거린다. "역시 너랑 같이 사니까 편해."`, `${RM()} hums while tidying the fridge. "Living with you is easy."`) : L(`${RM()}: "좋아, 공평하네."`, `${RM()}: "Okay, that's fair."`);
        open([say, L(`내 몫 ${r.mine}개 끝. 방이 한결 환해졌다.`, `Your ${r.mine} chores done. The room feels brighter.`)]);
      });
      go.id = "chores-go"; go.disabled = Object.keys(JOBS).some(k => !pick[k]); parts.push(go);
      frame(parts);
    }
    K.chores = { open: m => { pick = {}; open(m); }, assign, can, LIKES, get state() { return S; } };
  });
})();
