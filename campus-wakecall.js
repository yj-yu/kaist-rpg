/* campus-wakecall.js: 📞 시험날 모닝콜. 중간, 기말고사 전날 밤(학기 11, 24일째 20~24시) 친한 친구가 "내일 알람 못 들을까 봐, 몇 시에 전화 좀 해 줘" 하고 부탁한다.
   - 시험날 아침 그 시각에 맞춰 전화한다(목표판 단추). 15분 넘게 이르면 "5분만…" 하고 끊긴다(다시 걸 수 있지만 두 번째부터 투덜). 10분 안 늦으면 딱 맞음, 40분 안이면 허둥지둥.
   - 40분 넘게 안 걸면 친구가 알람을 못 듣고 지각한다. 딱 맞으면 우정 +4(일찍 한 번 깨웠으면 +2), 허둥지둥이면 +1.
   이벤트 wakeCall {id, ok, late, early, missed}  bonds why "wakecall"
   API: KRPG.wakeCall = {ask(id?, at?), call(), cur(), state}  저장 "kaist.wakecall.v1"  끄기 ?wakecall=0, 시험 ?wakeany=1(부탁을 오늘 아침 일로 받음) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]wakecall=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.wakecall.v1", ANY = /[?&]wakeany=1\b/.test(location.search);
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const TIMES = [420, 450, 480]; // 7:00, 7:30, 8:00
  const hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
  let S = { req: null, last: null, asked: -1, n: 0, ok: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, mod = () => Math.floor(K.clock?.minutes ?? 0) % 1440;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function ask(id, at) {
      if (S.req) return null;
      const fs = friends(); id = id || fs[mix(d() + ":wake") % (fs.length || 1)]; if (!id) return null;
      at = at ?? TIMES[mix(d() + ":" + id) % TIMES.length];
      S.req = { id, day: ANY ? d() : d() + 1, at, early: 0 }; S.asked = d(); save();
      K.toast?.(L(`📞 ${nm(id)}: "내일 시험인데 알람 못 들을까 봐… ${hm(at)}에 전화 좀 해 줘!"`, `📞 ${nm(id)}: "Exam tomorrow and I'll sleep through my alarm… call me at ${hm(at)}?"`), true);
      K.refreshGoals?.(); return S.req;
    }
    function finish(r) {
      const q = S.req; S.req = null; S.n++; if (r.ok) S.ok++;
      S.last = { id: q.id, day: d(), ok: !!r.ok, late: !!r.late, missed: !!r.missed }; save();
      const pts = r.ok ? (q.early ? 2 : 4) : r.late ? 1 : 0;
      if (pts) K.bonds?.add?.(q.id, pts, "wakecall");
      K.emit("wakeCall", { id: q.id, ok: !!r.ok, late: !!r.late, early: q.early, missed: !!r.missed });
      K.refreshGoals?.(); return { ...r, pts };
    }
    function call() {
      const q = S.req; if (!q || d() !== q.day) return null;
      const diff = mod() - q.at;
      if (diff < -15) {
        q.early++; save();
        K.toast?.(q.early > 1 ? L(`📞 ${nm(q.id)}: "아 진짜… 아직 ${hm(q.at)} 아니잖아…" 뚝.`, `📞 ${nm(q.id)}: "Seriously… it's not ${hm(q.at)} yet…" Click.`) : L(`📞 ${nm(q.id)}: "으음… 5분만…" 뚝.`, `📞 ${nm(q.id)}: "Mmm… five more minutes…" Click.`));
        return { early: q.early };
      }
      if (diff <= 10) { K.toast?.(L(`📞 ${nm(q.id)}: "일어났어! 고마워, 시험 잘 보자!"`, `📞 ${nm(q.id)}: "I'm up! Thanks, good luck on the exam!"`), true); return finish({ ok: true }); }
      if (diff <= 40) { K.toast?.(L(`📞 ${nm(q.id)}: "헐 지금 몇 시야!! 일단 뛴다!"`, `📞 ${nm(q.id)}: "Wait, what time is it?! Running!"`), true); return finish({ ok: false, late: true }); }
      return null;
    }
    let tick = 0;
    K.onFrame?.(dt => {
      tick += dt || 0; if (tick < 1) return; tick = 0;
      const q = S.req;
      if (q && (d() > q.day || (d() === q.day && mod() - q.at > 40))) {
        K.toast?.(L(`📞 ${nm(q.id)}: "알람 못 듣고 지각했어… 시험지 받는 데 10분 늦었어."`, `📞 ${nm(q.id)}: "Slept through the alarm… got my exam paper ten minutes late."`));
        finish({ ok: false, missed: true }); return;
      }
      if (!q && !ANY && S.asked !== d() && (d() % 28 === 11 || d() % 28 === 24) && h() >= 20) ask();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const q = S.req; if (!q) return null;
      const today = d() === q.day, diff = mod() - q.at;
      return { ic: "📞", color: "#7fb3e6", t: L("모닝콜", "Wake-up call"), m: L(`${jo(nm(q.id), "을", "를")} ${hm(q.at)}에 깨우기`, `Wake ${nm(q.id)} at ${hm(q.at)}`), go: () => { if (today) call(); else K.toast?.(L(`내일 아침 ${hm(q.at)}에 전화해요.`, `Call tomorrow morning at ${hm(q.at)}.`)); }, later: !today || diff < -30, urgent: today && diff >= -30 };
    });
    K.wakeCall = { ask, call, cur: () => S.req, TIMES, get state() { return S; } };
  });
})();
