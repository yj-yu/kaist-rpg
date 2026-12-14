/* campus-jokgu.js: 🦶 학과 족구 한 판. 체육관(N3) 150m, 수요일 16~19시, 한 주 한 번. 친구 둘과 한 팀(없으면 학과 선배들).
   - 한 랠리는 두 단계. 먼저 상대 공격을 받는다: 상대 몸짓(cue)을 보고 받는 자리를 고른다(뒤로, 앞으로, 빈자리 메우기).
     몸짓은 열에 둘은 속임수(seed)라 늘 맞지는 않는다. 못 받으면 상대 점수.
   - 받으면 우리 공격: 상대 수비 모양(깊게, 앞으로, 가운데로 좁게)을 보고 공격(강타, 연타, 페인트)을 고른다. 깊으면 연타, 앞이면 강타, 좁으면 페인트가 먹힌다.
     먹히면 우리 점수, 아니면 상대 점수. 우정 2단계 이상 친구가 같은 팀이면 어긋나도 열에 셋은 친구가 살려 낸다.
   - 7점 먼저 내면 이긴다. 이기면 친구 우정 +2, 지면 +1(why jokgu).
   - defend(kind, pick)과 attack(form, pick)은 순수 함수(맞으면 true).
   이벤트 jokgu {win, us, them, mates, first}
   API: KRPG.jokgu = {open(), start(mates), receive(k), spike(k), cur(), defend, attack, state}  저장 "kaist.jokgu.v1"  끄기 ?jokgu=0, 시험 ?jokguany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]jokgu=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.jokgu.v1", ANY = /[?&]jokguany=1\b/.test(location.search), WIN = 7;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const CUES = [["상대 공격수가 크게 뒤로 물러서며 도움닫기를 한다.", "Their attacker backs way up for a run-up."], ["상대 공격수가 네트에 바짝 붙는다.", "Their attacker creeps right up to the net."], ["상대 공격수 눈이 우리 코트 빈자리를 훑는다.", "Their attacker's eyes scan our open spots."]];
  const RECV = [["⬇️ 뒤로 물러서 받기", "⬇️ Drop back"], ["⬆️ 앞으로 나와 받기", "⬆️ Step up"], ["↔️ 빈자리 메우기", "↔️ Cover the gap"]];
  const FORMS = [["상대 수비 둘이 뒤에 깊게 서 있다.", "Their two defenders stand deep."], ["상대 수비가 네트 앞으로 바짝 나와 있다.", "Their defense crowds the net."], ["상대 수비가 가운데로 좁게 모였다.", "Their defense bunches in the middle."]];
  const ATK = [["💥 강타", "💥 Power kick"], ["🪶 연타", "🪶 Soft tap"], ["🎭 페인트", "🎭 Feint"]];
  const defend = (kind, pick) => kind === pick;
  const attack = (form, pick) => [1, 0, 2][form] === pick;
  let S = { week: -1, n: 0, wins: 0, best: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 17, wd = () => K.clock?.calendar?.weekday ?? 3, wk = () => Math.floor(d() / 7);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const p = K.player?.pos, B = (K.buildings || []).find(B => B.b?.d === "N3"); return !!p && !!B && Math.hypot(B.c[0] - p.x, B.c[1] - p.z) < 150; };
    const isTime = () => ANY || (wd() === 3 && h() >= 16 && h() < 19);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function rallyData(c) {
      const s = c.seed + ":" + c.r, kind = mix(s + "k") % 3, fake = mix(s + "f") % 10 < 2, cue = fake ? (kind + 1 + mix(s + "c") % 2) % 3 : kind;
      return { kind, cue, form: mix(s + "o") % 3, save: mix(s + "v") % 10 < 3 };
    }
    function start(mates) {
      if (S.cur || S.week === wk() || !near() || !isTime()) return null;
      const fs = friends(); mates = [...new Set(mates || [])].filter(id => fs.includes(id)).slice(0, 2);
      S.cur = { seed: "jg" + (ANY ? "any" + d() : wk()), mates, r: 0, us: 0, them: 0, phase: "recv", log: [] };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const strong = c => c.mates.some(id => (K.bonds?.level?.(id) || 0) >= 2);
    function point(c, ours, how) {
      if (ours) c.us++; else c.them++; c.log.push([ours ? 1 : 0, how]); c.r++; c.phase = "recv"; save();
      if (c.us >= WIN || c.them >= WIN) return end();
      return null;
    }
    function receive(k) {
      const c = S.cur; if (!c || c.phase !== "recv" || !RECV[k]) return null;
      const R = rallyData(c); let ok = defend(R.kind, k), saved = false;
      if (!ok && strong(c) && R.save) { ok = true; saved = true; }
      if (!ok) { const done = point(c, false, "recv"); return { ok, kind: R.kind, done }; }
      c.phase = "atk"; save(); return { ok, saved, kind: R.kind };
    }
    function spike(k) {
      const c = S.cur; if (!c || c.phase !== "atk" || !ATK[k]) return null;
      const R = rallyData(c); let ok = attack(R.form, k), saved = false;
      if (!ok && strong(c) && mix(c.seed + ":" + c.r + "a") % 10 < 3) { ok = true; saved = true; }
      const done = point(c, ok, "atk"); return { ok, saved, done };
    }
    function end() {
      const c = S.cur; S.cur = null; S.n++;
      const win = c.us > c.them; if (win) S.wins++; S.best = Math.max(S.best, c.us - c.them);
      S.last = { day: d(), win, us: c.us, them: c.them, mates: c.mates }; save();
      for (const id of c.mates) K.bonds?.add?.(id, win ? 2 : 1, "jokgu");
      K.clock?.advance?.(70);
      K.rpg?.addXP?.(30 + c.us * 6 + (win ? 40 : 0), L("족구", "Jokgu"));
      K.life?.add?.("energy", -12); K.life?.add?.("fun", 12);
      K.emit("jokgu", { win, us: c.us, them: c.them, mates: c.mates, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, pick = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "jokgu"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🦶 학과 족구", "🦶 Department jokgu")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const line = b => { b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
    const fin = z => z ? " " + (z.win ? L(`경기 끝! ${z.us} 대 ${z.them}, 이겼다!`, `Match over! ${z.us}-${z.them}, you win!`) : L(`경기 끝. ${z.us} 대 ${z.them}. 음료수는 우리가 산다.`, `Match over. ${z.us}-${z.them}. Drinks are on us.`)) : "";
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const c = S.cur;
      if (c) {
        const R = rallyData(c);
        parts.push(el("p", "sub", L(`우리 ${c.us} : ${c.them} 상대 (${WIN}점 먼저)`, `Us ${c.us} : ${c.them} Them (first to ${WIN})`) + (c.mates.length ? L(` 팀: ${c.mates.map(nm).join(", ")}`, ` Team: ${c.mates.map(nm).join(", ")}`) : L(" 팀: 학과 선배들", " Team: department seniors"))));
        if (c.phase === "recv") {
          parts.push(el("p", null, P(CUES[R.cue])));
          RECV.forEach((t, i) => { const b = line(btn(P(t), () => { const z = receive(i); note = z.ok ? (z.saved ? L("못 읽었는데 친구가 몸을 날려 살려 냈다!", "You misread it, but your friend dives and saves it!") : L("받았다! 공이 우리 쪽으로 떠오른다.", "Got it! The ball floats up on our side.")) : L("공이 발끝을 스치고 나갔다.", "The ball skims your foot and goes out.") + fin(z.done); open(); })); b.dataset.recv = i; parts.push(b); });
        } else {
          parts.push(el("p", null, P(FORMS[R.form])));
          ATK.forEach((t, i) => { const b = line(btn(P(t), () => { const z = spike(i); note = (z.ok ? (z.saved ? L("빗맞았는데 친구가 한 번 더 차 넣었다!", "Mishit, but your friend kicks it in!") : L("상대 코트에 꽂혔다!", "It slams into their court!")) : L("상대가 가볍게 받아 넘겼다.", "They return it easily.")) + fin(z.done); open(); })); b.dataset.atk = i; parts.push(b); });
        }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`족구 ${S.n}판, ${S.wins}승`, `${S.n} matches, ${S.wins} wins`)));
      if (S.week === wk() && !ANY) { parts.push(el("p", null, L("이번 주 족구는 끝났어요. 발등이 얼얼하다.", "This week's match is done. Your foot stings."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("수요일 16~19시, 체육관(N3) 옆 코트에서 학과 족구를 해요.", "Wednesdays 16:00-19:00, department jokgu by the gym (N3)."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("체육관(N3) 쪽으로 가요. 선배들이 벌써 몸을 푼다.", "Head toward the gym (N3). The seniors are already warming up."))); return frame(parts); }
      parts.push(el("p", null, L("상대 몸짓을 읽고 받고, 수비 모양을 보고 공격해요. 몸짓은 가끔 속임수예요.", "Read their body language to receive, read their defense to attack. Sometimes it's a fake.")));
      const fs = friends();
      if (fs.length) { parts.push(el("p", "sub", L(`같은 팀 친구 (둘까지, ${pick.length}/2)`, `Teammates (up to two, ${pick.length}/2)`))); const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const on = pick.includes(id), b = btn((on ? "✅ " : "") + nm(id), () => { pick = on ? pick.filter(x => x !== id) : pick.length < 2 ? [...pick, id] : pick; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🦶 경기 시작", "🦶 Kick off"), () => { if (start(pick)) pick = []; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🏐", color: "#f4a261", t: L("족구 경기 중", "Jokgu match"), m: `${S.cur.us} : ${S.cur.them}`, go: open, urgent: true };
      if (ANY || wd() !== 3 || S.week === wk() || h() >= 19) return null;
      return { ic: "🏐", color: "#f4a261", t: L("학과 족구", "Department jokgu"), m: L("수 16~19시, 체육관(N3)", "Wed 16:00-19:00, gym (N3)"), go: open, later: h() < 13 };
    });
    K.jokgu = { open, start, receive, spike, cur, defend, attack, get state() { return S; } };
  });
})();
