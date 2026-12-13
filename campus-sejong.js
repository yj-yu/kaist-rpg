/* campus-sejong.js: 🚌 세종 BRT 당일치기. 노은(반석역 쪽, 300m)에서 9~13시에 세종 가는 광역 BRT를 타고 다녀오는 글 여행. 하루 한 번.
   - 세 곳의 순서를 짠다: 호수공원 산책(60분), 국립세종도서관(90분, 월요일 쉼), 정부청사 옥상정원 해설 걷기(60분, 이 게임에선 11시, 14시에만 출발).
   - BRT 한 번 30분, 세 곳 사이 이동 20분. 해설 시간에 늦으면 다음 차례까지 기다리거나(늦으면 못 봄), 쉬는 곳은 건너뛴다. 18시 전에 마치면 좋다.
   - 친구(우정 1단계 이상) 한 명과 갈 수 있다(우정 +3, why "sejong"). 본 곳 수와 기다린 시간으로 점수.
   - 다른 도시 지형은 만들지 않는다(글 장면만). 시간표는 놀이를 위한 단순화다.
   이벤트 sejongTrip {mate, seen, wait, score}
   API: KRPG.sejong = {open(), plan(order, mate), simulate(order, startMin, weekday), SPOTS, state}  저장 "kaist.sejong.v1"  끄기 ?sejong=0, 시험 ?sejongany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sejong=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.sejong.v1", ANY = /[?&]sejongany=1\b/.test(location.search), PLACE = "noeun", FARE = 2000, RIDE = 30, MOVE = 20;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const SPOTS = {
    lake: { ic: "🦆", n: ["세종호수공원", "Sejong Lake Park"], dur: 60, say: ["물 위 무대 둘레를 한 바퀴 걸었다. 바람이 넓다.", "You walked a loop around the floating stage. Wide open wind."] },
    lib: { ic: "📚", n: ["국립세종도서관", "National Library of Korea, Sejong"], dur: 90, closed: 1, say: ["책장을 펼친 모양의 건물. 창가 자리에서 한 권을 다 읽었다.", "A building shaped like an open book. You finished a whole book by the window."] },
    roof: { ic: "🌿", n: ["정부청사 옥상정원", "Government Complex rooftop garden"], dur: 60, slots: [11 * 60, 14 * 60], say: ["건물 지붕을 잇는 긴 정원길을 해설을 들으며 걸었다.", "You walked the long garden path linking the rooftops, listening to the guide."] }
  };
  const SK = Object.keys(SPOTS);
  let S = { day: -1, n: 0, best: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;

  // 순서대로 돌았을 때 어떻게 되는지 계산(순수 함수, 시험에서도 쓴다)
  function simulate(order, startMin, weekday) {
    let t = startMin + RIDE, wait = 0; const log = [], seen = [];
    order.forEach((k, i) => {
      const s = SPOTS[k]; if (i) t += MOVE;
      if (s.closed === weekday) { log.push([k, "closed", t]); return; }
      if (s.slots) {
        const next = s.slots.find(x => x >= t);
        if (next == null) { log.push([k, "missed", t]); return; }
        wait += next - t; t = next;
      }
      t += s.dur; seen.push(k); log.push([k, "ok", t]);
    });
    t += RIDE;
    const late = Math.max(0, t - 18 * 60);
    const score = seen.length * 3 - Math.round(wait / 30) - Math.ceil(late / 30);
    return { seen, wait, end: t, late, score, log };
  }

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const now = () => Math.floor(K.clock?.minutes ?? 600) % 1440;
    const wd = () => K.clock?.calendar?.weekday ?? 3;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const openNow = () => ANY || (h() >= 9 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const nm = id => K.specials?.info?.(id)?.name || id;
    function plan(order, mate) {
      if (S.day === d() || !near() || !openNow()) return null;
      if (!Array.isArray(order) || order.length !== 3 || new Set(order).size !== 3 || order.some(k => !SPOTS[k])) return null;
      if (mate && !friends().includes(mate)) return null;
      if (K.wallet && !K.wallet.spend(FARE * 2, L("버스: 세종 BRT 왕복", "Bus: Sejong BRT round trip"))) return { broke: true };
      const r = simulate(order, now(), wd());
      S.day = d(); S.n++; S.best = Math.max(S.best, r.score); S.last = { day: d(), mate: mate || null, seen: r.seen.length }; save();
      K.clock?.advance?.(Math.max(0, r.end - now()));
      if (mate) K.bonds?.add?.(mate, 3, "sejong");
      K.life?.add?.("fun", 6 + r.seen.length * 4); K.life?.add?.("energy", -10);
      K.rpg?.addXP?.(30 + Math.max(0, r.score) * 6, L("세종 당일치기", "Sejong day trip"));
      K.emit("sejongTrip", { mate: mate || null, seen: r.seen.length, wait: r.wait, score: r.score });
      return r;
    }

    let dialog = null, pick = [], mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sejong"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚌 세종 BRT 당일치기", "🚌 Sejong BRT day trip")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opt = (parts, label, attr, v, fn) => { const b = btn(label, fn); b.dataset[attr] = v; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; parts.push(b); };
    function result(r) {
      const parts = [];
      for (const [k, st, t] of r.log) parts.push(el("p", "say", `${SPOTS[k].ic} ${P(SPOTS[k].n)}: ` + (st === "ok" ? P(SPOTS[k].say) : st === "closed" ? L("오늘은 쉬는 날이었다. 문 앞에서 사진만.", "Closed today. Just a photo at the door.") : L(`해설 걷기 마지막 차례가 이미 지났다(${hm(t)}).`, `The last guided walk had already left (${hm(t)}).`))));
      parts.push(el("p", null, L(`돌아온 시각 ${hm(r.end)}, 기다린 시간 ${r.wait}분. 점수 ${r.score}`, `Back at ${hm(r.end)}, waited ${r.wait} min. Score ${r.score}`)));
      if (mate) parts.push(el("p", "sub", L(`${jo(nm(mate), "이", "가")} BRT 창가에서 졸다가 반석역에서 깼다.`, `${nm(mate)} dozed by the BRT window and woke up at Banseok.`)));
      frame(parts);
    }
    function open() {
      const parts = [];
      if (S.day === d()) { parts.push(el("p", null, L("오늘은 세종에 다녀왔어요.", "You've been to Sejong today."))); return frame(parts); }
      if (!near() || !openNow()) { parts.push(el("p", null, L("노은 반석역 쪽에서 9~13시에 세종 가는 광역 BRT를 타요. 호수공원, 국립세종도서관(월요일 쉼), 정부청사 옥상정원(해설 11시, 14시) 세 곳을 도는 순서를 짜요.", "Catch the express BRT to Sejong from the Banseok end of Noeun, 9:00-13:00. Plan an order for the lake park, the national library (closed Mondays), and the rooftop garden (guided walks at 11:00 and 14:00)."))); return frame(parts); }
      parts.push(el("p", null, L(`지금 ${hm(now())}. BRT 30분, 곳 사이 20분. 순서대로 눌러요 (${pick.length}/3)`, `Now ${hm(now())}. BRT 30 min, 20 min between spots. Tap in order (${pick.length}/3)`)));
      for (const k of SK) if (!pick.includes(k)) { const s = SPOTS[k]; opt(parts, `${s.ic} ${P(s.n)}  ${s.dur}${L("분", " min")}${s.slots ? L(", 해설 11:00, 14:00", ", guided 11:00, 14:00") : ""}${s.closed === 1 ? L(", 월요일 쉼", ", closed Mon") : ""}`, "spot", k, () => { pick.push(k); open(); }); }
      if (pick.length) parts.push(el("p", "sub", pick.map((k, i) => `${i + 1}. ${P(SPOTS[k].n)}`).join("  ")));
      if (pick.length === 3) {
        const fs = friends();
        if (fs.length) { parts.push(el("p", null, L("같이 갈 사람:", "Who's coming:"))); const row = el("div", "row"); for (const id of fs.slice(0, 6)) { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; row.append(b); } parts.push(row); }
        opt(parts, L(`🚌 출발 (왕복 ${(FARE * 2).toLocaleString()}원)`, `🚌 Go (₩${(FARE * 2).toLocaleString()} round trip)`), "go", 1, () => { const r = plan(pick, mate); pick = []; if (!r) return open(); if (r.broke) { frame([el("p", null, L("지갑이 모자라요.", "Not enough money."))]); return; } result(r); mate = null; });
        opt(parts, L("다시 짜기", "Start over"), "reset", 1, () => { pick = []; open(); });
      }
      frame(parts);
    }
    K.sejong = { open, plan, simulate, SPOTS, get state() { return S; } };
  });
})();
