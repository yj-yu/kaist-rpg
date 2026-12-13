/* campus-yearparty.js: 🥂 친구들 송년회 총무. 12월 8일부터 친한 친구(우정 1단계 이상)가 셋 넘으면 단톡방에서 총무를 맡는다(해마다 한 번).
   - 날짜: 앞으로 올 금, 토요일 셋 가운데 고른다. 친구마다 안 되는 날이 하나씩 있고 단톡방 답장이 실마리다(사람이 많이 오는 날).
   - 장소: 은행동 칼국수집(조용, 1인 15,000원), 둔산 고깃집(고기, 25,000원), 기숙사 휴게실 배달(아낌, 10,000원). 친구마다 바라는 게 단톡방 말에 묻어 있다.
   - 그날 18~23시 그 동네(300m)에 가면 목표판 줄로 송년회. 온 친구마다 "올해의 상"을 고른다. 우정 연대기(friendLog)에서 그 친구와 가장 많이 한 일이 정답.
   - 점수 = 온 사람 비율, 장소 맞은 사람 비율, 상 맞힌 수. 온 친구 우정 +2, 상을 맞히면 +1 더(why "yearparty"). 날을 놓치면 단톡방에 서운한 한 줄.
   이벤트 yearParty {n, score, venue, missed}
   API: KRPG.yearParty = {open(), start(), pickDate(i), pickVenue(v), award(id, k), finish(), state, VENUES}  저장 "kaist.yearparty.v1"  끄기 ?yearparty=0, 시험 ?yearpartyany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]yearparty=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.yearparty.v1", ANY = /[?&]yearpartyany=1\b/.test(location.search);
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const VENUES = {
    quiet: { ic: "🍜", n: ["은행동 칼국수집 방", "Noodle house back room, Eunhaeng-dong"], hood: "daeheung-eunhaeng-seonhwa", cost: 15000, want: ["올해는 좀 조용히 얘기하고 싶다", "Would be nice to just talk quietly this year"] },
    meat: { ic: "🥩", n: ["둔산 고깃집", "Barbecue place, Dunsan"], hood: "dunsan-tanbang", cost: 25000, want: ["송년회면 고기 아니냐", "Year-end party means barbecue, right?"] },
    cheap: { ic: "🛋️", n: ["기숙사 휴게실 배달", "Delivery in the dorm lounge"], hood: "kaist", cost: 10000, want: ["이번 달 카드값이 무섭다", "My card bill this month is terrifying"] }
  };
  const VK = Object.keys(VENUES);
  // 안 되는 날 핑계
  const BUSY = [["조별 발표 리허설 있어", "team presentation rehearsal"], ["본가 내려가", "heading home"], ["알바 마감조야", "closing shift at work"], ["동아리 공연 있어", "club performance"]];
  let S = { year: 0, stage: "", dates: [], date: null, venue: "", who: [], came: [], aw: {}, done: false };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, cal = () => K.clock?.calendar || { year: 2026, month: 3, date: 2, weekday: 1 };
    const calAt = k => { const c = cal(), t = new Date(c.year, c.month - 1, c.date + k); return { month: t.getMonth() + 1, date: t.getDate(), weekday: t.getDay() }; };
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const inSeason = () => ANY || (cal().month === 12 && cal().date >= 8 && cal().date <= 27);
    const busyOn = id => mix(`yp:${S.year}:${id}`) % 3;
    const wants = id => VK[mix(`ypv:${S.year}:${id}`) % 3];
    const dayLabel = k => { const c = calAt(k - d()); return L(`${c.month}월 ${c.date}일 ${"일월화수목금토"[c.weekday]}요일`, `${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][c.weekday]}, Dec ${c.date}`); };

    function start() {
      if (S.year === cal().year || !inSeason()) return null;
      const fs = friends(); if (fs.length < 3) return null;
      const dates = []; for (let k = 2; k < 20 && dates.length < 3; k++) { const c = calAt(k); if ((c.weekday === 5 || c.weekday === 6) && (ANY || c.month === 12)) dates.push(d() + k); }
      if (dates.length < 3) return null;
      S = { year: cal().year, stage: "date", dates, date: null, venue: "", who: fs.sort((a, b) => (K.bonds?.score?.(b) || 0) - (K.bonds?.score?.(a) || 0)).slice(0, 6), came: [], aw: {}, done: false }; save();
      K.toast?.("🥂 " + L("단톡방: \"올해 송년회 총무 너가 해 줘!\" 목표판에서 정해요.", "Group chat: \"You're running the year-end party!\" Plan it from the goals panel."));
      K.refreshGoals?.(); return S;
    }
    const attend = i => S.who.filter(id => busyOn(id) !== i);
    function pickDate(i) {
      if (S.stage !== "date" || !(i >= 0 && i < 3)) return null;
      S.date = S.dates[i]; S.came = attend(i); S.stage = "venue"; save(); return S.came;
    }
    function pickVenue(v) {
      if (S.stage !== "venue" || !VENUES[v]) return null;
      S.venue = v; S.stage = "wait"; save(); K.refreshGoals?.(); return v;
    }
    // 올해의 상 보기 셋: 그 친구와 가장 많이 한 일, 다른 일 둘
    function awardOpts(id) {
      const e = K.friendLog?.entry?.(id), acts = (e?.acts || []).filter(a => a[0] !== "etc"), top = acts[0]?.[0] || null;
      const pool = Object.keys(K.friendLog?.NAMES || {}).filter(k => k !== top);
      const pick = pool.sort((a, b) => mix(id + a) - mix(id + b)).slice(0, top ? 2 : 3);
      return { top, opts: (top ? [top, ...pick] : pick).sort((a, b) => mix(S.year + id + a) - mix(S.year + id + b)) };
    }
    const near = () => { if (ANY) return true; const v = VENUES[S.venue]; if (!v) return false; if (v.hood === "kaist") return !(K.transit?.places?.() || []).some(q => q.id !== "kaist" && K.player?.pos && Math.hypot(q.x - K.player.pos.x, q.z - K.player.pos.z) < 600); const q = (K.transit?.places?.() || []).find(p => p.id === v.hood), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const partyNow = () => S.stage === "wait" && d() === S.date && (ANY || ((K.clock?.hour ?? 0) >= 18 && (K.clock?.hour ?? 0) < 23));
    function award(id, k) {
      if (!partyNow() && S.stage !== "party") return null;
      if (!S.came.includes(id) || S.aw[id] != null) return null;
      S.stage = "party"; const { top } = awardOpts(id); S.aw[id] = { k, ok: top ? k === top : true }; save();
      return S.aw[id];
    }
    function finish() {
      if (S.stage !== "party" || S.came.some(id => S.aw[id] == null)) return null;
      const v = VENUES[S.venue], right = S.came.filter(id => S.aw[id].ok).length, fit = S.came.filter(id => wants(id) === S.venue).length;
      const score = Math.round((S.came.length / S.who.length) * 2 + (fit / Math.max(1, S.came.length)) * 2 + right);
      for (const id of S.came) K.bonds?.add?.(id, S.aw[id].ok ? 3 : 2, "yearparty");
      K.wallet?.spend?.(v.cost, L("송년회 회비", "Year-end party dues"));
      K.life?.add?.("social", 15); K.life?.add?.("fun", 10);
      K.rpg?.addXP?.(40 + score * 8, L("송년회 총무", "Year-end party host"));
      S.stage = "done"; S.done = true; save(); K.refreshGoals?.();
      K.emit("yearParty", { n: S.came.length, score, venue: S.venue, missed: false });
      return { score, right, fit };
    }
    // 날을 놓치면
    K.onFrame?.(() => {
      if ((S.stage === "wait" || S.stage === "party") && S.date != null && d() > S.date) {
        S.stage = "done"; S.done = false; save(); K.refreshGoals?.();
        K.toast?.("🥂 " + L("단톡방: \"총무 어디 갔어? 우리끼리 먹었다…\"", "Group chat: \"Where was our host? We ate without you...\""));
        K.emit("yearParty", { n: 0, score: 0, venue: S.venue, missed: true });
      }
    });
    // 12월 8일 이후 처음 날이 바뀔 때 자동으로 맡긴다(친구 셋 이상)
    let lastD = -1;
    K.onFrame?.(() => { const x = d(); if (x === lastD) return; lastD = x; if (S.year !== cal().year && inSeason() && !ANY) start(); });

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "yearparty"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🥂 송년회 총무", "🥂 Year-end party host")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opt = (parts, label, attr, v, fn) => { const b = btn(label, fn); b.dataset[attr] = v; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; parts.push(b); };
    function chat(lines) { const box = el("div"); box.id = "yearparty-chat"; box.style.cssText = "background:#0f1724;border-radius:10px;padding:8px 12px;margin:8px 0;line-height:1.6"; for (const t of lines) box.append(el("p", null, t)); return box; }
    function open(msg) {
      const parts = []; if (msg) parts.push(el("p", "say", msg));
      if (!S.stage || S.year !== cal().year) { parts.push(el("p", null, L("12월이 되면 친구들 송년회 총무를 맡게 돼요(친한 친구 셋 이상).", "In December you'll host your friends' year-end party (three or more friends)."))); return frame(parts); }
      if (S.stage === "date") {
        parts.push(el("p", null, L("언제가 좋을까? 단톡방 답장:", "When works? Replies in the group chat:")));
        parts.push(chat(S.who.map(id => { const i = busyOn(id), b = BUSY[mix(id) % BUSY.length]; return L(`${nm(id)}: ${dayLabel(S.dates[i]).replace(/ .요일$/, "")}은 안 돼, ${b[0]}`, `${nm(id)}: Can't do ${dayLabel(S.dates[i])}, ${b[1]}`); })));
        S.dates.forEach((k, i) => opt(parts, dayLabel(k), "date", i, () => { pickDate(i); open(); }));
        return frame(parts);
      }
      if (S.stage === "venue") {
        parts.push(el("p", null, L(`${dayLabel(S.date)}, ${S.came.length}명. 어디서 할까?`, `${dayLabel(S.date)}, ${S.came.length} people. Where?`)));
        parts.push(chat(S.came.map(id => `${nm(id)}: ${P(VENUES[wants(id)].want)}`)));
        for (const v of VK) opt(parts, `${VENUES[v].ic} ${P(VENUES[v].n)}  ${L(`1인 ${VENUES[v].cost.toLocaleString()}원`, `₩${VENUES[v].cost.toLocaleString()} each`)}`, "venue", v, () => { pickVenue(v); open(L("단톡방에 공지를 올렸다. 다들 이모티콘으로 답했다.", "You posted the notice. Everyone replied with stickers.")); });
        return frame(parts);
      }
      if (S.stage === "wait" || S.stage === "party") {
        const v = VENUES[S.venue];
        if (!partyNow() && S.stage !== "party") { parts.push(el("p", null, L(`${dayLabel(S.date)} 18~23시, ${P(v.n)}. 그날 그 동네로 가요.`, `${dayLabel(S.date)}, 18:00-23:00, ${P(v.n)}. Head there that day.`))); return frame(parts); }
        if (!near()) { parts.push(el("p", null, L(`다들 ${P(v.n)}에 모이는 중이에요.`, `Everyone is gathering at ${P(v.n)}.`))); return frame(parts); }
        const next = S.came.find(id => S.aw[id] == null);
        if (next) {
          parts.push(el("p", null, L(`${v.ic} 건배 뒤 총무가 준비한 "올해의 상" 시간. ${nm(next)}에게 줄 상은?`, `${v.ic} After the toast, time for your "Award of the Year". What does ${nm(next)} get?`)));
          const { opts } = awardOpts(next), N = K.friendLog?.NAMES || {};
          for (const k of opts) { const x = N[k]; opt(parts, L(`🏆 올해의 ${x ? P(x[1]) : k} 짝꿍`, `🏆 ${x ? P(x[1]) : k} Buddy of the Year`), "award", k, () => { const r = award(next, k); open(r?.ok ? L(`${jo(nm(next), "이", "가")} "어떻게 알았어!" 하며 상장을 받았다.`, `${nm(next)}: "How did you know!" and took the certificate.`) : L(`${jo(nm(next), "이", "가")} "우리가 그걸 했었나?" 하며 웃었다.`, `${nm(next)} laughs: "Did we even do that?"`)); }); }
          return frame(parts);
        }
        const r = finish();
        parts.push(el("p", null, r && r.score >= 6 ? L("2차로 노래방까지 갔다. 다들 내년에도 총무 하라고 했다.", "You ended at karaoke. Everyone says you're host again next year.") : L("한 해 고생했다고 서로 말하며 헤어졌다.", "You parted saying it was a good year, all things considered.")));
        if (r) parts.push(el("p", "sub", L(`점수 ${r.score}, 상 맞힘 ${r.right}/${S.came.length}`, `Score ${r.score}, awards right ${r.right}/${S.came.length}`)));
        return frame(parts);
      }
      parts.push(el("p", null, S.done ? L("올해 송년회는 끝났어요. 내년에 또!", "This year's party is done. See you next year!") : L("올해 송년회는 지나갔어요.", "This year's party has passed.")));
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.year !== cal().year) return null;
      if (S.stage === "date" || S.stage === "venue") return { ic: "🥂", color: "#e07a5f", t: L("송년회 총무", "Year-end party host"), m: S.stage === "date" ? L("날짜 정하기", "Pick a date") : L("장소 정하기", "Pick a place"), go: () => open(), later: false };
      if (S.stage === "wait" || S.stage === "party") return { ic: "🥂", color: "#e07a5f", t: L("송년회", "Year-end party"), m: `${dayLabel(S.date)} ${P(VENUES[S.venue].n)}`, go: () => open(), later: d() !== S.date };
      return null;
    });
    K.yearParty = { open, start, pickDate, pickVenue, award, finish, awardOpts, wants, busyOn, VENUES, get state() { return S; } };
  });
})();
