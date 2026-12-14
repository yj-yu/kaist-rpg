/* campus-seatplan.js: 🪑 갈마동 원탁 저녁, 자리 배치. 월평, 갈마 동네(wolpyeong-galma) 정류장 300m 안, 일요일 17~21시, 주마다 한 번.
   - 친구(우정 1단계) 넷을 골라 다섯 자리 원탁 저녁을 연다. 내 자리는 정해져 있고, 나머지 넷을 시계 방향으로 앉힌다.
   - 옆자리 궁합: 같이 좋아하는 선물 하나마다 +2, 인맥 관계(친구, 연구실, 팀, 동아리, 선후배, 단골 질문자) +2, 라이벌 -1.
     그날 가장 낯을 가리는 친구(우정 점수가 가장 낮은 사람)는 내 옆이면 +2.
   - 내가 아는 관계만 창에 보인다(bonds.known). 모르는 관계는 앉혀 봐야 드러난다.
   - 네 사람 순서 24가지 가운데 가장 좋은 합과 견줘: 같으면 별 3, 2 안 모자라면 별 2, 그 밖 별 1. 손님마다 우정 +1, 궁합 좋은 옆자리(2 이상)는 둘 다 +1 더(why seatplan). 밥값 10,000원.
   - chem(a, b, D), total(order, D), best(ids, D) 순수 함수. D = {likes: {id: [...]}, edges: [[a,b,kind]], shy}
   이벤트 seatPlan {ids, score, best, stars, shy, first}
   API: KRPG.seatPlan = {open(), seat(ids), chem, total, best, state}  저장 "kaist.seatplan.v1"  끄기 ?seatplan=0, 시험 ?seatplanany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]seatplan=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.seatplan.v1", ANY = /[?&]seatplanany=1\b/.test(location.search), PLACE = "wolpyeong-galma", COST = 10000, ME = "@me";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const KIC = { friend: "🤝", rival: "⚔️", senior: "🎓", lab: "🧪", team: "🧩", club: "🎪", student: "✋" };
  const GOOD = { friend: 2, lab: 2, team: 2, club: 2, senior: 2, student: 2, rival: -1 };
  function chem(a, b, D) {
    if (a === ME || b === ME) { const o = a === ME ? b : a; return o === D.shy ? 2 : 0; }
    const la = D.likes[a] || [], lb = D.likes[b] || [];
    let s = 2 * la.filter(k => lb.includes(k)).length;
    for (const e of D.edges) if ((e[0] === a && e[1] === b) || (e[0] === b && e[1] === a)) s += GOOD[e[2]] ?? 0;
    return s;
  }
  // order: 손님 넷 순서(내 자리 다음부터 시계 방향). 원탁이라 마지막 손님은 다시 내 옆.
  const total = (order, D) => { const r = [ME, ...order]; let s = 0; for (let i = 0; i < r.length; i++) s += chem(r[i], r[(i + 1) % r.length], D); return s; };
  function best(ids, D) {
    let b = -1e9, arg = null;
    const P = (a, r) => { if (!a.length) { const t = total(r, D); if (t > b) { b = t; arg = r; } return; } a.forEach((x, i) => P(a.filter((_, j) => j !== i), r.concat(x))); };
    P(ids, []); return { score: b, order: arg };
  }
  let S = { week: null, n: 0, perfect: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 18, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("월평, 갈마", "Wolpyeong-Galma");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 17 && h() < 21);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    const GIFTS = () => K.bonds?.GIFTS || {};
    function dataFor(ids) {
      const likes = {}; ids.forEach(id => { likes[id] = K.bonds?.likes?.(id) || []; });
      const all = K.bonds?.edges?.() || [], edges = all.filter(e => ids.includes(e[0]) && ids.includes(e[1]));
      const shy = ids.slice().sort((a, b) => (K.bonds?.score?.(a) || 0) - (K.bonds?.score?.(b) || 0) || (a < b ? -1 : 1))[0];
      return { likes, edges, shy, knownEdges: all.map((e, i) => [e, i]).filter(([e, i]) => ids.includes(e[0]) && ids.includes(e[1]) && K.bonds?.known?.(i)).map(([e]) => e) };
    }
    function seat(order) {
      if (S.week === wk() || !isTime() || !near()) return null;
      const fs = friends();
      if (!Array.isArray(order) || order.length !== 4 || new Set(order).size !== 4 || order.some(id => !fs.includes(id))) return null;
      const D = dataFor(order), score = total(order, D), b = best(order, D);
      const stars = score >= b.score ? 3 : score >= b.score - 2 ? 2 : 1;
      K.wallet?.spend?.(COST, L("원탁 저녁 밥값", "Round-table dinner"));
      const ring = [ME, ...order], warm = [];
      for (let i = 0; i < ring.length; i++) { const a = ring[i], c = ring[(i + 1) % ring.length]; if (a !== ME && c !== ME && chem(a, c, D) >= 2) warm.push([a, c]); }
      order.forEach(id => K.bonds?.add?.(id, 1, "seatplan"));
      warm.forEach(([a, c]) => { K.bonds?.add?.(a, 1, "seatplan"); K.bonds?.add?.(c, 1, "seatplan"); });
      S.week = wk(); S.n++; if (stars === 3) S.perfect++;
      S.last = { day: d(), ids: order, score, best: b.score, stars, shy: D.shy, warm }; save();
      K.clock?.advance?.(90);
      K.rpg?.addXP?.(30 + stars * 15, L("원탁 저녁", "Round-table dinner"));
      K.life?.add?.("fun", 4);
      K.emit("seatPlan", { ids: order, score, best: b.score, stars, shy: D.shy, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, picked = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "seatplan"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪑 원탁 저녁 자리 배치", "🪑 Round-table seating")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const likeTxt = id => (K.bonds?.likes?.(id) || []).map(k => GIFTS()[k]?.[0] || "").join("");
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      parts.push(el("p", "sub", L(`연 저녁 ${S.n}번, 꼭 맞은 자리 ${S.perfect}번`, `${S.n} dinners hosted, ${S.perfect} perfect tables`)));
      if (!isDay()) { parts.push(el("p", null, L(`일요일 17~21시, ${pname()} 원탁 식당에서 친구 넷과 저녁을 열어요.`, `Sundays 17:00-21:00, host four friends at a round-table restaurant in ${pname()}.`))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 저녁은 열었어요. 단톡방에 아직 사진이 올라온다.", "You hosted this week. Photos are still landing in the group chat."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("원탁 식당은 17~21시에 자리를 내줘요.", "The round-table place seats groups 17:00-21:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 정류장 근처 원탁 식당으로 가요. 버스로 갈 수 있어요.`, `Head to the round-table restaurant near the ${pname()} stop. A bus will get you there.`))); return frame(parts); }
      const fs = friends();
      if (fs.length < 4) { parts.push(el("p", null, L(`친한 친구가 넷은 있어야 원탁이 차요. 지금 ${fs.length}명.`, `You need four friends to fill the table. You have ${fs.length}.`))); return frame(parts); }
      picked = picked.filter(id => fs.includes(id));
      parts.push(el("p", null, L("사장님: \"원탁이라 누가 누구 옆이냐가 반이에요. 학생 자리는 문 쪽, 나머지는 시계 방향으로 앉혀요.\"", "The owner: \"At a round table, who sits by whom is half the meal. You take the door seat; seat the rest clockwise.\"")));
      const ring = [L("나", "Me"), ...[0, 1, 2, 3].map(i => picked[i] ? nm(picked[i]) : "…")];
      parts.push(el("p", null, "🪑 " + ring.join(" → ") + " → " + L("나", "Me")));
      if (picked.length === 4) {
        const D = dataFor(picked);
        parts.push(el("p", "sub", L(`${nm(D.shy)}, 오늘 좀 낯을 가리는 것 같다.`, `${nm(D.shy)} seems a little shy tonight.`)));
        if (D.knownEdges.length) parts.push(el("p", "sub", L("아는 사이: ", "Known ties: ") + D.knownEdges.map(e => `${nm(e[0])}-${nm(e[1])} ${KIC[e[2]] || "🤝"}`).join(", ")));
      }
      const r = el("div", "row");
      fs.slice(0, 10).forEach(id => {
        const i = picked.indexOf(id);
        const b = btn((i >= 0 ? `${i + 1}. ` : "") + nm(id) + " " + likeTxt(id), () => { if (i >= 0) picked.splice(i, 1); else if (picked.length < 4) picked.push(id); open(); });
        b.dataset.pick = id; r.append(b);
      });
      parts.push(r);
      if (picked.length === 4) {
        const go = btn(L(`🍽️ 앉히기 (밥값 ${COST.toLocaleString()}원)`, `🍽️ Seat everyone (₩${COST.toLocaleString()})`), () => {
          const z = seat(picked.slice()); if (!z) return open(); picked = [];
          note = (z.stars === 3 ? L("테이블 전체가 웃음바다다. 자리를 이보다 잘 짤 순 없었다.", "The whole table is laughing. The seating couldn't have been better.") : z.stars === 2 ? L("대체로 즐거웠다. 한쪽이 잠깐 조용했을 뿐.", "Mostly a great night. One side went quiet for a bit.") : L("어색한 침묵이 몇 번 흘렀다. 다음엔 자리를 바꿔 보자.", "A few awkward silences. Try a different seating next time.")) + " " + L(`궁합 ${z.score}점 (가장 좋은 배치 ${z.best}점), 별 ${z.stars}개.`, `Chemistry ${z.score} (best possible ${z.best}), ${z.stars} stars.`);
          open();
        }); go.dataset.go = "1"; parts.push(go);
      }
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (ANY || !isDay() || S.week === wk() || h() >= 21 || friends().length < 4) return null;
      return { ic: "🍽️", color: "#fbbf24", t: L("원탁 저녁 열기", "Host a round-table dinner"), m: L(`일 17~21시, ${pname()}`, `Sun 17:00-21:00, ${pname()}`), go: open, later: h() < 14 };
    });
    K.seatPlan = { open, seat, chem, total, best, dataFor, get state() { return S; } };
  });
})();
