/* campus-notimetable.js: 🚌 배차표 없는 날. 'OLEV 배차표 외우는 선배'(olev)와 친한 사이(우정 2단계)가 되고 스무 날이 지나면, 주말에 선배가 "오늘은 배차표 집에 두고 왔어. 아무 버스나 타 보자"고 한다. 한 번만(놓치면 다음 주말).
   - 수락한 날 안에(8~22시) 버스나 도시철도로 서로 다른 동네 세 곳에 내린다(택시, 타슈 빼고). 내릴 때마다 선배가 한 줄씩.
   - 셋을 채우면 선배 수첩 한 장을 받는다(가방, "오늘: 모름"). 선배 우정 +5. 날이 지나면 다음 주말에 다시 물어본다.
   - 친구 스토리의 "너랑 다니면서 처음으로 버스를 놓쳐도 괜찮다고 느꼈어"를 잇는다.
   이벤트 noTimetable {step: ask|go|stop|done, to, n}  why "notimetable"
   API: KRPG.noTimetable = {open(), offer(), go(), ride({to, mode}), state}  저장 "kaist.notimetable.v1"  끄기 ?notimetable=0, 시험 ?notimetableany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]notimetable=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.notimetable.v1", ANY = /[?&]notimetableany=1\b/.test(location.search), WHO = "olev", NEED = 3;
  const LINES = [
    ["\"몇 분에 올지 모르는 버스를 기다리는 거, 생각보다 설렌다.\"", "\"Waiting for a bus without knowing when it comes is more exciting than I thought.\""],
    ["\"방금 그 정류장 이름, 처음 들어 봤어. 외울 필요도 없고.\"", "\"Never heard that stop's name before. And I don't need to memorize it.\""],
    ["\"놓쳤으면 다음 거 타면 되지. 내가 이 말을 하다니.\"", "\"If we miss it, we take the next one. Can't believe I'm saying that.\""]
  ];
  let S = { at: -1, week: -1, day: -1, hoods: [], done: false };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 10, wd = () => K.clock?.calendar?.weekday ?? 6, week = () => Math.floor(d() / 7);
    const nm = () => K.specials?.info?.(WHO)?.name || L("OLEV 배차표 외우는 선배", "the OLEV timetable senior"), emo = () => K.specials?.info?.(WHO)?.emoji || "🚌";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const weekend = () => ANY || wd() === 0 || wd() === 6;
    const live = () => S.at >= 0 && !S.done && S.day === d();
    const hoodName = id => K.transit?.nameOf?.(id) || id;
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && !I.olev_page) I.olev_page = { ic: "🗒️", n: ["배차표 수첩 한 장", "A page from the timetable notebook"], price: 0, buff: 10, d: [`빼곡한 시각표 사이 한 장에 "오늘: 모름. ${S.hoods.map(hoodName).join(", ")}." 들고 있으면 10분 동안 XP +10%.`, `Among pages of dense timetables, one says: "Today: no idea. ${S.hoods.map(hoodName).join(", ")}." Holding it gives +10% XP for 10 min.`] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.done || S.week === week() || !ready() || !weekend()) return false;
      if (S.at < 0) S.at = d();
      S.week = week(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"오늘 배차표 집에 두고 나왔어. 일부러. 아무 버스나 같이 타 볼래?\"", "\"I left my timetable at home today. On purpose. Want to just hop on any bus with me?\""));
      K.emit("noTimetable", { step: "ask" });
      return true;
    }
    function go() {
      if (S.done || S.week !== week() || !ready() || !weekend() || S.day === d()) return null;
      S.day = d(); S.hoods = []; save();
      K.emit("noTimetable", { step: "go" });
      return true;
    }
    function ride(e) {
      if (!live() || !e || !["bus", "subway"].includes(e.mode) || !e.to || e.to === "kaist" || S.hoods.includes(e.to) || (!ANY && (h() < 8 || h() >= 22))) return null;
      S.hoods.push(e.to); save();
      const n = S.hoods.length;
      K.toast?.(`${emo()} ${nm()}: ${P(LINES[Math.min(n, LINES.length) - 1])}`);
      K.emit("noTimetable", { step: "stop", to: e.to, n });
      if (n >= NEED) {
        S.done = true; save(); reg(); K.bag?.add?.("olev_page", 1);
        K.bonds?.add?.(WHO, 5, "notimetable");
        K.rpg?.addXP?.(50, L("배차표 없는 날", "A day without a timetable"));
        K.emit("noTimetable", { step: "done", n });
      }
      return { n, done: S.done };
    }
    K.on("busRide", e => { ride(e); });
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.done || S.week === week() || !ready() || !weekend() || (!ANY && (d() < 20 || h() < 9 || h() >= 14)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.done || S.at < 0) return null;
      if (live()) return { ic: "🚌", color: "#26a69a", t: L(`배차표 없는 날 (${S.hoods.length}/${NEED})`, `No-timetable day (${S.hoods.length}/${NEED})`), m: L("버스나 도시철도로 처음 내리는 동네", "Get off in new neighborhoods by bus or subway") };
      if (S.week === week() && S.day !== d() && weekend()) return { ic: "🚌", color: "#26a69a", t: L("배차표 없는 날", "No-timetable day"), m: L("선배가 아무 버스나 타자고 해요", "Your senior wants to ride any bus"), go: () => open() };
      return null;
    });
    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "notimetable"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🚌 배차표 없는 날", "🚌 A day without a timetable"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L(`그날 내린 곳: ${S.hoods.map(hoodName).join(", ")}. 선배 수첩에 "오늘: 모름".`, `Where we got off that day: ${S.hoods.map(hoodName).join(", ")}. In the notebook: "Today: no idea."`))); return fin(); }
      if (live()) { parts.push(el("p", null, L(`지금까지 ${S.hoods.length}곳: ${S.hoods.map(hoodName).join(", ") || "아직 없음"}. 정류장에서 아무 버스나 타요.`, `So far ${S.hoods.length}: ${S.hoods.map(hoodName).join(", ") || "none yet"}. Take any bus from a stop.`))); return fin(); }
      if (S.at < 0 || S.week !== week() || !weekend()) { parts.push(el("p", null, L("OLEV 선배와 더 친해지면 주말에 연락이 올지도 몰라요.", "Get closer to the OLEV senior and they might call on a weekend."))); return fin(); }
      parts.push(el("p", "say", `${emo()} ${nm()}: ${L("\"계획 없이 세 동네만 내려 보자. 버스든 지하철이든. 택시는 반칙.\"", "\"No plan, just get off in three neighborhoods. Bus or subway. Taxis are cheating.\"")}`));
      const b = btn(L("🎲 좋아, 아무거나 타자", "🎲 Sure, let's ride anything"), () => { if (!go()) return open(); const p = el("p", "sub", L("오늘 안에 버스나 도시철도로 서로 다른 동네 세 곳에 내려요.", "Today, get off in three different neighborhoods by bus or subway.")); p.id = "notimetable-go"; open(p); }); b.id = "notimetable-yes"; parts.push(b);
      fin();
    }
    K.noTimetable = { open, offer, go, ride, get state() { return S; } };
  });
})();
