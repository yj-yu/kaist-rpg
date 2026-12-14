/* campus-meetplan.js: 📆 단톡방 약속 잡기. 우정 1단계 이상 친구가 셋 넘으면, 나흘에 한 번 친구 셋이 "이번 주말 다 같이 보자"고 한다.
   - 주말 이틀, 10시부터 22시까지 두 시간 칸 열두 개. 친구마다 알바, 동아리, 과제, 본가 같은 일로 안 되는 칸이 있다. 셋 다 되는 칸을 찾는다.
   - 만날 동네 후보 셋. 친구마다 사는 동네(K.homeDinner.home)에서 버스로 걸리는 시간이 다르다. 가장 먼 사람 시간이 짧은 곳이 좋은 곳.
   - 한 친구는 "아침 약함" 같은 바람이 있다(10시 칸이면 기분이 덜하다).
   - 정한 날, 정한 시각부터 두 시간 안에 그 동네(정류장 300m)에 가면 모인다: 셋 모두 우정 +2, 좋은 곳이고 바람까지 맞추면 +1 더. XP 50.
   - 못 가면 단톡방에 "다음에 보자" 한 줄(벌 없음).
   이벤트 meetPlan {step: "set"|"meet"|"miss", ids, place, slot, best, kind}
   API: KRPG.meetPlan = {open(), ask(), set(slot, place), busy(id), free(), travel(id, place), state}  저장 "kaist.meetplan.v1"  끄기 ?meetplan=0, 시험 ?meetplanany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]meetplan=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.meetplan.v1", ANY = /[?&]meetplanany=1\b/.test(location.search);
  const HOURS = [10, 12, 14, 16, 18, 20];
  const WHY = [["알바", "shift"], ["동아리", "club"], ["과제", "assignment"], ["본가", "visiting home"], ["스터디", "study group"], ["병원 예약", "appointment"]];
  const WISH = [["morning", ["아침 약함", "not a morning person"], s => s % 6 === 0], ["night", ["밤엔 일찍 들어가야 함", "has to be home early"], s => s % 6 === 5]];
  const PLACES = ["dunsan-tanbang", "daeheung-eunhaeng-seonhwa", "yuseong-center", "doan-gwanjeo", "noeun", "wolpyeong-galma", "station-market", "doryong-sinseong"];
  let S = { cur: null, last: -99, n: 0, met: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:2px"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const pname = id => K.transit?.nameOf?.(id) || id;
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wd = () => K.clock?.calendar?.weekday ?? (d() % 7);
    const home = id => K.friendHome?.(id) || K.homeDinner?.home?.(id) || PLACES[mix("mh" + id) % PLACES.length];
    const pl = id => (K.transit?.places?.() || []).find(p => p.id === id);
    // 캠퍼스 첫 화면에서는 시내 자료를 받지 않는다. 약속이 생기거나 저장된 약속을 이어갈 때만 필요하다.
    const loadPlaces = () => K.transit?.load?.()?.catch(() => null);
    if (S.cur) queueMicrotask(loadPlaces);
    function travel(id, place) {
      const a = pl(home(id)), b = pl(place); if (!a || !b) return 20 + mix(id + place) % 30;
      return a === b ? 10 : Math.round(10 + Math.hypot(a.x - b.x, a.z - b.z) / 250);
    }
    // 칸 번호 0~11: 토 0~5, 일 6~11
    const busy = id => { const c = S.cur; if (!c) return []; const k = c.seed + ":" + id, out = []; for (let s = 0; s < 12; s++) if (mix(k + ":" + s) % 100 < 40) out.push(s); return out; };
    const free = () => { const c = S.cur; if (!c) return []; const b = c.ids.map(busy); return [...Array(12).keys()].filter(s => b.every(x => !x.includes(s))); };
    function ask() {
      const fs = friends();
      if (S.cur || fs.length < 3 || (!ANY && d() - S.last < 4) || (!ANY && (wd() === 0 || wd() === 6))) return null;
      loadPlaces();
      const pick = fs.slice().sort((a, b) => mix(d() + a) - mix(d() + b)).slice(0, 3);
      const sat = d() + ((6 - wd() + 7) % 7 || 7);
      let seed = d() * 7, c;
      // 셋 다 되는 칸이 한두 개만 있게
      for (let t = 0; t < 60; t++) {
        S.cur = { ids: pick, sat, seed: seed + ":" + t, places: [], wish: null, wishId: null, plan: null };
        const f = free(); if (f.length >= 1 && f.length <= 2) break;
      }
      c = S.cur;
      if (!free().length) c.forced = mix(c.seed) % 12;
      const ps = PLACES.slice().sort((a, b) => mix(c.seed + a) - mix(c.seed + b)).slice(0, 3);
      c.places = ps;
      const wi = mix(c.seed + ":wish") % WISH.length; c.wish = WISH[wi][0]; c.wishId = pick[mix(c.seed + ":wid") % 3];
      S.last = d(); save();
      K.toast?.("📆 " + L(`단톡방: ${pick.map(nm).join(", ")} "이번 주말에 다 같이 보자! 언제 돼?"`, `Group chat: ${pick.map(nm).join(", ")}: "Let's all meet this weekend! When works?"`));
      return c;
    }
    const isBusy = (id, s) => { const c = S.cur; return c.forced === s ? false : busy(id).includes(s); };
    const freeAll = () => [...Array(12).keys()].filter(s => S.cur.ids.every(id => !isBusy(id, s)));
    const worst = place => Math.max(...S.cur.ids.map(id => travel(id, place)));
    function set(slot, place) {
      const c = S.cur; if (!c || c.plan || !c.places.includes(place) || !freeAll().includes(slot)) return null;
      const best = c.places.every(p => worst(place) <= worst(p));
      const w = WISH.find(x => x[0] === c.wish), wishOk = !w[2](slot);
      c.plan = { slot, place, best, wishOk, day: c.sat + (slot >= 6 ? 1 : 0), h: HOURS[slot % 6] }; save();
      K.emit("meetPlan", { step: "set", ids: c.ids, place, slot, best, kind: wishOk ? "wish" : "" });
      return c.plan;
    }
    function meet() {
      const c = S.cur, p = c.plan, bonus = p.best && p.wishOk ? 1 : 0;
      S.cur = null; S.n++; S.met++; save();
      c.ids.forEach(id => K.bonds?.add?.(id, 2 + bonus, "meetplan"));
      K.rpg?.addXP?.(50, L("주말 약속", "Weekend meetup"));
      K.life?.add?.("social", 30);
      K.emit("meetPlan", { step: "meet", ids: c.ids, place: p.place, slot: p.slot, best: !!bonus, kind: "" });
      K.toast?.("📆 " + L(`${pname(p.place)}에서 셋이 다 모였다! ${bonus ? "\"여기 딱 중간이네, 시간도 좋고.\" " : ""}(우정 +${2 + bonus})`, `All three made it to ${pname(p.place)}! ${bonus ? "\"Perfect middle spot, and good timing.\" " : ""}(bond +${2 + bonus})`), true);
    }
    function miss() {
      const c = S.cur; S.cur = null; S.n++; save();
      K.emit("meetPlan", { step: "miss", ids: c.ids, place: c.plan?.place || null, slot: c.plan?.slot ?? -1, best: false, kind: "" });
      K.toast?.("📆 " + L(`단톡방: ${nm(c.ids[0])} "이번엔 엇갈렸네. 다음에 보자!"`, `Group chat: ${nm(c.ids[0])}: "We missed each other this time. Next time!"`));
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      const c = S.cur;
      if (!c) { if (!document.querySelector("dialog[open]") && friends().length >= 3 && d() - S.last >= 4 && wd() >= 1 && wd() <= 4 && h() >= 9 && h() < 21) ask(); return; }
      if (d() > c.sat + 1) return miss();
      const p = c.plan; if (!p || d() !== p.day || h() < p.h || h() >= p.h + 2) { if (p && (d() > p.day || (d() === p.day && h() >= p.h + 2))) miss(); return; }
      const q = pl(p.place), me = K.player?.pos;
      if (ANY || (q && me && Math.hypot(q.x - me.x, q.z - me.z) < 300)) meet();
    });

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "meetplan"; document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.replaceChildren(el("h2", null, L("📆 단톡방 약속 잡기", "📆 Plan a group meetup")), ...parts, row);
      if (!dialog.open) dialog.showModal();
    }
    function open() {
      const c = S.cur, parts = [];
      if (!c) {
        parts.push(el("p", null, friends().length < 3 ? L("친한 친구가 셋 넘으면 단톡방에서 주말 약속 얘기가 나와요.", "Once you have three close friends, weekend plans start popping up in the group chat.")
          : L("지금 잡힌 약속은 없어요. 평일에 단톡방에서 주말 얘기가 나올 거예요.", "No plans right now. Weekend talk shows up in the chat on weekdays.")));
        if (S.met) parts.push(el("p", "sub", L(`지금까지 다 모인 주말 ${S.met}번`, `Weekends everyone made it: ${S.met}`)));
        return frame(parts);
      }
      const w = WISH.find(x => x[0] === c.wish);
      if (c.plan) {
        const p = c.plan;
        parts.push(el("p", "say", L(`정했다: ${p.slot >= 6 ? "일요일" : "토요일"} ${p.h}시, ${pname(p.place)}. 두 시간 안에 그 동네로 가요.`, `Set: ${p.slot >= 6 ? "Sunday" : "Saturday"} ${p.h}:00 at ${pname(p.place)}. Get there within two hours.`)));
        parts.push(el("p", "sub", c.ids.map(id => `${emo(id)} ${nm(id)} ${L("버스", "bus")} ${travel(id, p.place)}${L("분", " min")}`).join("  ")));
        return frame(parts);
      }
      parts.push(el("p", null, L("셋 다 되는 칸을 골라요. ✖는 안 되는 사람.", "Pick a slot that works for all three. ✖ marks who can't.")));
      parts.push(el("p", "sub", c.ids.map(id => `${emo(id)} ${nm(id)}`).join(", ")));
      parts.push(el("p", "sub", `${emo(c.wishId)} ${nm(c.wishId)}: ${P(w[1])}`));
      const grid = el("div"); grid.id = "meetplan-grid"; grid.style.cssText = "display:grid;grid-template-columns:auto repeat(6,1fr);gap:3px;font-size:13px";
      let chosen = null, place = null;
      grid.append(el("div"));
      HOURS.forEach(x => grid.append(el("div", null, x + L("시", ":00"))));
      for (let day = 0; day < 2; day++) {
        grid.append(el("div", null, day ? L("일", "Sun") : L("토", "Sat")));
        for (let k = 0; k < 6; k++) {
          const s = day * 6 + k, who = c.ids.filter(id => isBusy(id, s));
          const b = btn(who.length ? who.map(id => emo(id) + "✖").join("") : "✅", () => { chosen = s; grid.querySelectorAll("button").forEach(x => x.style.outline = ""); b.style.outline = "2px solid #ffd166"; go.disabled = chosen == null || !place; });
          b.dataset.slot = s; b.title = who.map(id => `${nm(id)}: ${P(WHY[mix(c.seed + id + s) % WHY.length])}`).join(", "); b.style.cssText += ";padding:4px 2px";
          grid.append(b);
        }
      }
      parts.push(grid);
      parts.push(el("p", null, L("어디서 볼까요? (친구마다 버스 시간)", "Where? (bus time for each friend)")));
      const pr = el("div");
      c.places.forEach(p => { const b = btn(`${pname(p)}: ` + c.ids.map(id => `${emo(id)}${travel(id, p)}${L("분", "m")}`).join(" "), () => { place = p; pr.querySelectorAll("button").forEach(x => x.style.outline = ""); b.style.outline = "2px solid #ffd166"; go.disabled = chosen == null || !place; }); b.dataset.place = p; b.style.display = "block"; pr.append(b); });
      parts.push(pr);
      const go = btn(L("📌 이걸로 정하기", "📌 Lock it in"), () => {
        const r = set(chosen, place);
        if (!r) { const m = el("p", "say", L("앗, 그 칸은 누가 안 된대요.", "Oops, someone can't make that slot.")); parts.splice(0, 0, m); return frame([m, ...parts.slice(1)]); }
        open();
      });
      go.id = "meetplan-go"; go.disabled = true; parts.push(go);
      frame(parts);
    }
    K.meetPlan = { open, ask, set, busy, free: () => (S.cur ? freeAll() : []), travel, worst, get state() { return S; } };
  });
})();
