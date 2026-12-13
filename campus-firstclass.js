/* campus-firstclass.js: 🚪 개강 첫 수업 강의실 찾기. 수강신청(campus-sugang.js)으로 잡은 과목은 다음 학기 첫 이틀(학기 1, 2일째)에 첫 수업이 있다.
   - 과목마다 강의 건물 하나(날마다가 아니라 학기와 과목으로 정해짐)와 시각: 첫 과목 1일째 10시, 둘째 1일째 14시, 셋째 2일째 10시.
   - 목표판 줄을 누르면 지도에 그 건물이 핀으로 찍힌다. 시작 30분 전부터 15분 뒤까지 그 건물 20m 안에 들어가면 제시간, 그 뒤 한 시간 안은 지각, 더 늦으면 못 감.
   - 제시간이면 XP 30과 기분, 지각이면 뒷문으로 살금살금. 친구가 같이 듣자던 과목이면 친구가 자리를 맡아 두었다(우정 +1, why "firstclass").
   이벤트 firstClass {course, late, missed, mate}
   API: KRPG.firstClass = {plan(), next(), arrive(i), state}  저장 "kaist.firstclass.v1"  끄기 ?firstclass=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]firstclass=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.firstclass.v1";
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const SLOTS = [[0, 600], [0, 840], [1, 600]];
  let S = { sem: -1, res: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, res: o.res || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, sem = () => Math.floor(d() / 28), mins = () => Math.floor(K.clock?.minutes ?? 0) % 1440;
    const lectures = () => (K.buildings || []).filter(B => B.b?.k === "lecture" && B.b?.d).sort((a, b) => (a.b.d < b.b.d ? -1 : 1));
    // 이번 학기 첫 수업 목록: [{course, code, day, at}]
    function plan() {
      const prev = K.sugang?.state?.prev; if (!prev || prev.sem !== sem() - 1 || !prev.got?.length) return [];
      if (S.sem !== sem()) { S = { sem: sem(), res: {} }; save(); }
      const bs = lectures(); if (!bs.length) return [];
      return prev.got.slice(0, 3).map((c, i) => ({ course: c, code: bs[mix(`fc:${sem()}:${c}`) % bs.length].b.d, day: sem() * 28 + SLOTS[i][0], at: SLOTS[i][1], i, friend: prev.want === c ? prev.mate : null }));
    }
    const status = c => { if (S.res[c.i]) return "done"; if (d() > c.day) return "gone"; if (d() < c.day) return "later"; const m = mins(); return m < c.at - 30 ? "soon" : m <= c.at + 15 ? "now" : m <= c.at + 60 ? "late" : "gone"; };
    const next = () => plan().find(c => ["soon", "now", "late", "later"].includes(status(c))) || null;
    const bld = code => (K.buildings || []).find(B => B.b?.d === code);
    const near = (code, r) => { const B = bld(code), p = K.player?.pos; if (!B || !p) return false; const b = B.box; if (!b) return Math.hypot(p.x - B.c[0], p.z - B.c[1]) < r; return Math.hypot(Math.max(b[0] - p.x, 0, p.x - b[2]), Math.max(b[1] - p.z, 0, p.z - b[3])) < r; };
    const cname = c => { const x = K.sugang?.COURSES?.[c]; return x ? `${x[0]} ${P(x[1])}` : c; };
    const hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
    function arrive(i) {
      const c = plan().find(x => x.i === i); if (!c) return null;
      const st = status(c); if (st !== "now" && st !== "late") return null;
      const late = st === "late"; S.res[i] = late ? 2 : 1; save();
      if (!late) { K.rpg?.addXP?.(30, L("첫 수업 제시간", "On time for the first class")); K.life?.add?.("fun", 5); }
      else K.rpg?.addXP?.(10, L("첫 수업", "First class"));
      if (c.friend) K.bonds?.add?.(c.friend, 1, "firstclass");
      const fn = c.friend ? K.specials?.info?.(c.friend)?.name || c.friend : null;
      K.toast?.(late ? L(`🚪 ${cname(c.course)}: 뒷문으로 살금살금 들어갔다. 출석은 불렀대.`, `🚪 ${cname(c.course)}: slipped in the back door. Roll call already happened.`) + (fn ? L(` ${jo(fn, "이", "가")} 손짓했다.`, ` ${fn} waved you over.`) : "")
        : L(`🚪 ${cname(c.course)}: 첫 수업 제시간 도착!`, `🚪 ${cname(c.course)}: made it to the first class on time!`) + (fn ? L(` ${jo(fn, "이", "가")} 맡아 둔 앞자리에 앉았다.`, ` You sat in the front seat ${fn} saved.`) : ""), true);
      K.emit("firstClass", { course: c.course, late, missed: false, mate: c.friend });
      K.refreshGoals?.(); return { late };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 1) return; tick = 0;
      for (const c of plan()) {
        const st = status(c);
        if ((st === "now" || st === "late") && near(c.code, 20)) arrive(c.i);
        else if (st === "gone" && !S.res[c.i]) { S.res[c.i] = 3; save(); K.emit("firstClass", { course: c.course, late: true, missed: true, mate: c.friend }); K.refreshGoals?.(); }
      }
    });
    const pinIt = c => { const B = bld(c.code), nav = K.wayfinding; if (!B || !nav) return; const pin = nav.destination(B, B.c, `${c.code} ${cname(c.course)}`); if (pin) nav.pin(pin, { resumeStory: false }); K.toast?.(L(`🗺️ ${c.code} 건물로 길 안내를 켰어요.`, `🗺️ Guiding you to building ${c.code}.`)); };
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = next(); if (!c) return null;
      const st = status(c), when = c.day === d() ? hm(c.at) : L(`내일 ${hm(c.at)}`, `tomorrow ${hm(c.at)}`);
      return { ic: "🚪", color: st === "late" ? "#e07a5f" : "#90be6d", t: L(`첫 수업: ${cname(c.course)}`, `First class: ${cname(c.course)}`), m: `${c.code}, ${when}` + (st === "late" ? L(" (지각 중!)", " (running late!)") : ""), go: () => pinIt(c), later: st === "later" };
    });
    K.firstClass = { plan, next, arrive, get state() { return S; } };
  });
})();
