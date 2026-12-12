/* campus-goldenbell.js: 🔔 도전 캠퍼스 골든벨. 목요일 밤(게임 19~22시) 대강당(E15)에서 열리는 주간 퀴즈 대회.
   - 문제 10개는 강의 자료(content/lectures.json, 대회를 열 때만 받음)에서. 틀리면 탈락, 단 친한 친구(우정 2단계 이상)가 있으면 패자부활 한 번.
   - 맞힌 문제마다 XP 15, 끝까지 맞히면 골든벨(XP 400, 칭호). 남은 참가자 수가 문제마다 줄어든다(100명에서 시작).
   이벤트 goldenBell {score, bell}
   API: KRPG.goldenBell = {open(), start(), answer(i), isOn(), state}  저장 "kaist.goldenbell.v1"  끄기 ?goldenbell=0  시험 ?gbany=1(요일, 시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]goldenbell=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.goldenbell.v1", N = 10, any = /[?&]gbany=1\b/.test(location.search);
  let S = { week: -1, cur: null, best: 0, bells: 0, plays: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? 0, week = () => Math.floor(day() / 7);
  let Q = null;
  const load = () => Q ? Promise.resolve(Q) : fetch("content/lectures.json").then(r => r.json()).then(d => { Q = []; for (const c of d.courses || []) for (const l of c.L || []) if (l.q && l.o && l.a != null) Q.push(l); return Q; });
  const en = () => L("ko", "en") === "en";
  const qOf = l => en() && l.en?.q ? l.en.q : l.q, oOf = l => en() && l.en?.o ? l.en.o : l.o;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const hall = () => { const B = (K.buildings || []).find(b => b?.b?.d === "E15"); return B?.c ? { x: B.c[0], z: B.c[1] } : null; };
    const near = () => { const h = hall(), p = K.player?.pos; return !!(h && p && Math.hypot(h.x - p.x, h.z - p.z) < 60); };
    const isOn = () => any || ((K.clock?.calendar?.weekday ?? 4) === 4 && (K.clock?.hour ?? 20) >= 19 && (K.clock?.hour ?? 20) < 22);
    const friend = () => (K.specials?.list?.() || []).find(s => s.met && (K.bonds?.level?.(s.id) || 0) >= 2)?.id || null;
    async function start() {
      if (S.cur || S.week === week() || !isOn() || !near()) return false;
      const all = await load(); if (all.length < N) return false;
      const pick = all.map(l => [Math.random(), l.id]).sort((a, b) => a[0] - b[0]).slice(0, N).map(x => x[1]);
      S.cur = { ids: pick, i: 0, revive: !!friend(), left: 100 }; S.week = week(); S.plays++; save(); return true;
    }
    function finish(score) {
      const bell = score >= N; S.cur = null; S.best = Math.max(S.best, score); if (bell) S.bells++; save();
      K.rpg?.addXP?.(score * 15 + (bell ? 400 : 0), bell ? L("골든벨!", "Golden Bell!") : L("골든벨 도전", "Golden Bell quiz"));
      K.skills?.gain?.("int", score);
      K.emit("goldenBell", { score, bell }); return { score, bell };
    }
    function answer(i) {
      const c = S.cur; if (!c || !Q) return null; const l = Q.find(x => x.id === c.ids[c.i]); if (!l) return null;
      const ok = i === l.a;
      if (ok) { c.i++; c.left = Math.max(1, Math.round(c.left * (c.i >= N - 1 ? 0.3 : 0.7))); save(); if (c.i >= N) return { ok, end: finish(N) }; return { ok }; }
      if (c.revive) { c.revive = false; c.i++; c.revived = true; save(); if (c.i >= N) return { ok, revived: true, end: finish(N - 1) }; return { ok, revived: true }; }
      return { ok, end: finish(c.i) };
    }

    let dialog = null;
    const css = el("style");
    css.textContent = "#goldenbell .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#goldenbell .q{font-size:17px;font-weight:600;margin:10px 0;line-height:1.5}#goldenbell .opts{display:flex;flex-direction:column;gap:6px}#goldenbell .opts button{text-align:left}#goldenbell button{color:#eef2ff!important}#goldenbell .big{font-size:44px;text-align:center}#goldenbell .say{background:#2b2410;border:1px solid #d4a017;border-radius:10px;padding:8px 12px;margin:8px 0}";
    document.head.append(css);
    function frame(parts, lock) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "goldenbell"; dialog.addEventListener("click", e => { if (e.target === dialog && !S.cur) dialog.close(); }); dialog.addEventListener("cancel", e => { if (S.cur) e.preventDefault(); }); document.body.append(dialog); }
      if (!lock) { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function question(msg) {
      const c = S.cur; if (!c) return; const l = Q.find(x => x.id === c.ids[c.i]);
      const parts = [el("h2", null, L(`🔔 골든벨 ${c.i + 1}/${N}`, `🔔 Golden Bell ${c.i + 1}/${N}`)), el("p", "sub", L(`남은 참가자 ${c.left}명${c.revive ? ", 패자부활 1번" : ""}`, `${c.left} contestants left${c.revive ? ", one revival" : ""}`))];
      if (msg) parts.push(el("div", "say", msg));
      parts.push(el("div", "q", qOf(l)));
      const box = el("div", "opts");
      oOf(l).forEach((o, i) => { const b = btn(o, () => { const r = answer(i); if (!r) return; if (r.end) return done(r.end); question(r.revived ? L(`틀렸지만 ${K.specials?.info?.(friend())?.name || "친구"}의 응원으로 패자부활!`, `Wrong, but ${K.specials?.info?.(friend())?.name || "a friend"} cheered you back in!`) : L("정답! 화이트보드를 번쩍 든다.", "Correct! You hold up your whiteboard.")); }); b.dataset.opt = i; box.append(b); });
      parts.push(box); frame(parts, true);
    }
    function done(r) {
      frame([el("div", "big", r.bell ? "🔔" : "📋"), el("h2", null, r.bell ? L("골든벨을 울렸다!", "You rang the Golden Bell!") : L(`${r.score}번 문제까지`, `Made it through ${r.score}`)), el("p", null, r.bell ? L("대강당이 함성으로 가득하다. 종소리가 캠퍼스에 울린다.", "The auditorium roars. The bell rings across campus.") : L("화이트보드를 내려놓았다. 다음 주 목요일에 다시.", "You set down the whiteboard. Next Thursday, again.")), el("p", "sub", L(`XP +${r.score * 15 + (r.bell ? 400 : 0)}, 최고 기록 ${S.best}`, `+${r.score * 15 + (r.bell ? 400 : 0)} XP, best ${S.best}`))]);
    }
    async function open() {
      if (S.cur) { await load(); return question(); }
      const parts = [el("h2", null, L("🔔 도전 캠퍼스 골든벨", "🔔 Campus Golden Bell")), el("p", "sub", L(`참가 ${S.plays}번, 최고 ${S.best}/${N}, 골든벨 ${S.bells}번`, `${S.plays} plays, best ${S.best}/${N}, ${S.bells} bells`))];
      if (!isOn()) { parts.push(el("p", null, L("목요일 밤 7시~10시(게임 시각) 대강당(E15)에서 열려요. 강의에서 배운 내용이 나와요.", "Thursdays 7 to 10 p.m. (game time) in the auditorium (E15). Questions come from lectures."))); return frame(parts); }
      if (S.week === week()) { parts.push(el("p", null, L("이번 주 대회는 나갔어요.", "You've played this week."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대강당(E15)으로 가요.", "Head to the auditorium (E15)."))); const r = el("div", "row"); r.append(btn(L("🧭 길 안내", "🧭 Guide me"), () => { dialog.close(); const h = hall(); if (h) K.gwanakUI?.guideToStop?.({ x: h.x, z: h.z, name: "대강당 (E15)", en: "Auditorium (E15)" }); })); parts.push(r); return frame(parts); }
      parts.push(el("p", null, L("화이트보드와 마커를 받았다. 100명이 강당 바닥에 앉아 있다.", "You get a whiteboard and marker. A hundred people sit on the auditorium floor.")));
      const r = el("div", "row"), go = btn(L("도전!", "Let's go!"), async () => { if (await start()) question(); else open(); }); go.id = "gb-go"; r.append(go); parts.push(r); frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => S.cur || (isOn() && S.week !== week() && (K.rpg?.level?.() ?? 1) >= 2) ? { ic: "🔔", color: "#d4a017", t: L("캠퍼스 골든벨", "Campus Golden Bell"), m: S.cur ? L("대회 이어 하기", "Back to the quiz") : L("대강당(E15) 목요일 밤", "Auditorium (E15), Thursday night"), go: () => open() } : null);
    K.goldenBell = { open, start, answer, isOn, get state() { return S; } };
  });
})();
