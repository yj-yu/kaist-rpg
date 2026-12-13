/* campus-plogging.js: 🗑️ 갑천 줍깅. 토요일 7~11시 월평 갈마 갑천 산책로(260m)에서 친구 둘까지와 달리며 쓰레기를 줍는다(이레에 한 번).
   - 주운 것 다섯(여덟 가운데 날마다 섞음)을 분리배출 통에 넣는다. 고를 것 셋 가운데 맞는 통 하나.
     통: 종이, 플라스틱, 캔과 유리병, 비닐, 일반 쓰레기(종량제 봉투). 깨진 유리와 담배꽁초는 일반 쓰레기.
   - XP 20 + 맞힌 것마다 8, 같이 간 친구마다 우정 +2(다섯 다 맞히면 +3). 다섯 번 하면 칭호.
   이벤트 plog {ids, score, n}
   API: KRPG.plogging = {open(), run(ids, picks), today(), ITEMS, BINS, state}  저장 "kaist.plogging.v1"  끄기 ?plogging=0, 시험 ?plogany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]plogging=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.plogging.v1", ANY = /[?&]plogany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const BINS = { paper: ["📦", ["종이", "Paper"]], plastic: ["🧴", ["플라스틱", "Plastic"]], can: ["🥫", ["캔과 유리병", "Cans and glass bottles"]], vinyl: ["🛍️", ["비닐", "Plastic film"]], general: ["🗑️", ["일반 쓰레기(종량제 봉투)", "General waste (pay-as-you-throw bag)"]] };
  // 주운 것: 아이콘, 이름, 맞는 통, 틀린 통 둘, 맞혔을 때 한마디
  const ITEMS = [
    ["🥤", ["찌그러진 음료 캔", "A crushed soda can"], "can", ["plastic", "general"], ["캔은 캔끼리. 납작하게 밟아 두면 더 좋다.", "Cans go with cans. Stepping them flat helps."]],
    ["🧃", ["라벨 뗀 투명 페트병", "A clear PET bottle, label off"], "plastic", ["can", "general"], ["뚜껑 닫고 찌그러뜨려 플라스틱으로.", "Cap on, crush it, into plastic."]],
    ["🍿", ["과자 봉지", "A snack bag"], "vinyl", ["paper", "general"], ["반짝이는 과자 봉지도 비닐로 모은다.", "Even shiny snack bags go with plastic film."]],
    ["🚬", ["담배꽁초", "A cigarette butt"], "general", ["paper", "vinyl"], ["꽁초는 재활용이 안 된다. 일반 쓰레기로.", "Butts can't be recycled. General waste."]],
    ["🪟", ["깨진 유리 조각", "Broken glass shards"], "general", ["can", "plastic"], ["깨진 유리는 재활용 통이 아니다. 신문지에 싸서 종량제 봉투로.", "Broken glass isn't recyclable. Wrap it in newspaper for the general-waste bag."]],
    ["📰", ["젖지 않은 전단지", "A dry flyer"], "paper", ["vinyl", "general"], ["마른 종이는 종이로.", "Dry paper goes in paper."]],
    ["🍦", ["아이스크림 막대", "An ice cream stick"], "general", ["paper", "plastic"], ["나무 막대는 일반 쓰레기.", "Wooden sticks are general waste."]],
    ["🍶", ["빈 유리 음료병", "An empty glass drink bottle"], "can", ["plastic", "general"], ["안 깨진 유리병은 유리병 통으로.", "Unbroken glass bottles go with glass."]]
  ];
  let S = { week: -1, n: 0, best: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 8, wd = () => K.clock?.calendar?.weekday ?? 6, week = () => Math.floor(d() / 7);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const openNow = () => ANY || (wd() === 6 && h() >= 7 && h() < 11);
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const today = () => ITEMS.map((_, i) => i).sort((a, b) => mix(d() + ":plog:" + a) - mix(d() + ":plog:" + b)).slice(0, 5);
    function run(ids, picks) {
      if (S.week === week() || !openNow() || !near() || !Array.isArray(picks) || picks.length !== 5) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 2);
      const t = today(), hits = t.map((i, k) => picks[k] === ITEMS[i][2]), score = hits.filter(Boolean).length;
      S.week = week(); S.n++; S.best = Math.max(S.best, score); save();
      for (const id of ids) K.bonds?.add?.(id, score === 5 ? 3 : 2, "plog");
      K.rpg?.addXP?.(20 + score * 8, L("갑천 줍깅", "Gapcheon plogging"));
      K.life?.add?.("energy", -15); K.life?.add?.("fun", 8); if (ids.length) K.life?.add?.("social", 10); K.clock?.advance?.(90);
      K.emit("plog", { ids, score, n: S.n });
      return { score, hits, t, ids };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.week === week() || !openNow()) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      return { ic: "🗑️", color: "#52b788", t: L("갑천 줍깅", "Gapcheon plogging"), m: L(`${pname()} 갑천 산책로, 토요일 7~11시`, `Gapcheon path in ${pname()}, Saturday 7:00-11:00`), x: q?.x, z: q?.z, place: pname(), go: near() ? () => open() : undefined, later: true };
    });
    let dialog = null, mates = null, picks = [];
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "plogging"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🗑️ 갑천 줍깅", "🗑️ Gapcheon plogging"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => { mates = null; picks = []; dialog.close(); })); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.n) parts.push(el("p", "sub", L(`줍깅 ${S.n}번, 최고 ${S.best}/5`, `Plogging runs: ${S.n}, best ${S.best}/5`)));
      if (S.week === week()) { parts.push(el("p", null, L("이번 주 줍깅은 했어요. 산책로가 한결 깨끗하다.", "You've plogged this week. The path looks cleaner."))); return fin(); }
      if (!openNow() || !near()) { parts.push(el("p", null, L(`토요일 아침 7~11시, ${pname()} 갑천 산책로에서 달리며 주워요.`, `Saturday 7:00-11:00, jog and pick up litter on the Gapcheon path in ${pname()}.`))); return fin(); }
      if (!mates) {
        const fs = friends();
        parts.push(el("p", null, L("같이 뛸 친구를 둘까지 골라요. 혼자도 괜찮아요.", "Pick up to two friends to run with. Solo is fine too.")));
        const sel = new Set();
        fs.slice(0, 8).forEach(id => { const b = btn(`⬜ ${emo(id)} ${nm(id)}`, () => { if (sel.has(id)) sel.delete(id); else if (sel.size < 2) sel.add(id); b.textContent = `${sel.has(id) ? "☑️" : "⬜"} ${emo(id)} ${nm(id)}`; }); b.dataset.mate = id; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); });
        const go = btn(L("🏃 출발", "🏃 Start"), () => { mates = [...sel]; picks = []; open(); }); go.id = "plogging-go"; parts.push(go);
        return fin();
      }
      const t = today(), it = ITEMS[t[picks.length]];
      parts.push(el("p", "sub", L(`주운 것 ${picks.length + 1}/5`, `Item ${picks.length + 1}/5`)), el("p", "say", `${it[0]} ${P(it[1])}`));
      const opts = [it[2], ...it[3]], sh = mix(d() + ":plo:" + picks.length) % 3;
      for (let j = 0; j < 3; j++) { const k = opts[(j + sh) % 3]; const b = btn(`${BINS[k][0]} ${P(BINS[k][1])}`, () => {
        picks = [...picks, k]; if (picks.length < 5) return open();
        const ps = picks, ms = mates; picks = []; mates = null; const r = run(ms, ps); if (!r) return open();
        const p = el("div"); p.id = "plogging-done";
        r.t.forEach((i, n) => p.append(el("p", r.hits[n] ? "say" : "sub", `${ITEMS[i][0]} ${r.hits[n] ? P(ITEMS[i][4]) : L(`${P(ITEMS[i][1])}: ${P(BINS[ITEMS[i][2]][1])} 통이 맞았다.`, `${P(ITEMS[i][1])}: belonged in ${P(BINS[ITEMS[i][2]][1]).toLowerCase()}.`)}`)));
        p.append(el("p", "sub", L(`분리배출 ${r.score}/5${r.ids.length ? `, 같이 뛴 친구 ${r.ids.map(nm).join(", ")}` : ""}`, `Sorted ${r.score}/5${r.ids.length ? `, ran with ${r.ids.map(nm).join(", ")}` : ""}`)));
        open(p);
      }); b.dataset.bin = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      fin();
    }
    K.plogging = { open, run, today, ITEMS, BINS, get state() { return S; } };
  });
})();
