/* campus-bowling.js: 🎳 용전 볼링장(지어낸 곳). 용전 가양 동네(260m)에서 매일 12~24시, 하루 한 게임.
   - 친구를 하나에서 셋까지 부른다. 짧은 게임 다섯 프레임. 프레임마다 앞 레인을 보고 겨냥(왼쪽, 가운데, 오른쪽)과 힘(살살, 세게)을 고른다.
   - 힌트: 공이 왼쪽으로 휘면 오른쪽을, 오른쪽으로 휘면 왼쪽을, 곧게 가면 가운데를 겨냥. 앞 공이 힘없이 멈추면 세게, 튀어 나가면 살살.
   - 겨냥과 힘이 다 맞으면 스트라이크(20점), 겨냥만 맞으면 스페어(12점), 한 칸 어긋나면 7점, 반대쪽이면 3점. 레인 상태는 날짜와 프레임으로 섞는다.
   - 친구 점수는 친구마다 정해진 솜씨에 날마다 조금씩 흔들린다. 내가 이기면 다들 한 판 더 하자고 조른다. 친구마다 +2(이기면 +1 더). 게임비 5,000원(신발 포함).
   이벤트 bowling {ids, score, strikes, win, best, perfect}
   API: KRPG.bowling = {open(), play(ids, picks), lane(day, i), state}  저장 "kaist.bowling.v1"  끄기 ?bowling=0, 시험 ?bowlany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bowling=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.bowling.v1", ANY = /[?&]bowlany=1\b/.test(location.search), PLACE = "yongjeon-gayang", FEE = 5000, FRAMES = 5;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const AIMS = [["⬅️ 왼쪽", "⬅️ Left"], ["⬆️ 가운데", "⬆️ Center"], ["➡️ 오른쪽", "➡️ Right"]];
  const POWS = [["🪶 살살", "🪶 Gently"], ["💪 세게", "💪 Hard"]];
  const CURVE = [["앞 레인 공이 핀 앞에서 오른쪽으로 휜다.", "The ball on the next lane hooks right just before the pins."], ["앞 레인 공이 곧게 굴러간다.", "The ball on the next lane rolls dead straight."], ["앞 레인 공이 핀 앞에서 왼쪽으로 휜다.", "The ball on the next lane hooks left just before the pins."]];
  const PUSH = [["공이 핀을 맞고 튀어 나갔다. 레인이 빠르다.", "It smacked the pins and bounced out. The lane is fast."], ["공이 핀 앞에서 힘없이 멈칫했다. 레인이 무겁다.", "It nearly stalled before the pins. The lane is heavy."]];
  let S = { day: -1, n: 0, best: 0, wins: 0, strikes: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  // 레인: aim(가장 좋은 겨냥 0~2), pow(0 살살, 1 세게). 휘는 방향 2(왼쪽으로 휨)면 오른쪽 겨냥.
  const lane = (day, i) => { const m = mix(day + ":bowl:" + i); return { aim: m % 3, pow: (m >>> 3) % 2 }; };
  const hit = (ln, a, p) => a === ln.aim ? (p === ln.pow ? 20 : 12) : Math.abs(a - ln.aim) === 1 ? 7 : 3;

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 15;
    const openNow = () => ANY || (h() >= 12 && h() < 24);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const skill = id => 40 + (mix("bowlskill:" + id) % 35) + (mix(d() + ":bowlday:" + id) % 15); // 40~88
    const played = () => S.day === d();

    function play(ids, picks) {
      if (played() || !openNow() || !near()) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 3);
      if (!ids.length || !Array.isArray(picks) || picks.length !== FRAMES) return null;
      if (K.wallet && !K.wallet.spend(FEE, L("볼링 한 게임", "A game of bowling"))) return { ok: false, why: "money" };
      const frames = picks.map((pk, i) => hit(lane(d(), i), pk[0] | 0, pk[1] | 0));
      const score = frames.reduce((a, b) => a + b, 0), strikes = frames.filter(x => x === 20).length;
      const them = ids.map(id => ({ id, score: skill(id) })), top = Math.max(...them.map(t => t.score));
      const win = score > top, perfect = strikes === FRAMES, best = score > S.best;
      for (const id of ids) K.bonds?.add?.(id, win ? 3 : 2, "bowling");
      S.day = d(); S.n++; S.strikes += strikes; if (win) S.wins++; if (best) S.best = score; save();
      K.life?.add?.("social", 20); K.life?.add?.("energy", -10); K.clock?.advance?.(70);
      K.rpg?.addXP?.(25 + strikes * 5 + (win ? 15 : 0), L("볼링", "Bowling"));
      K.emit("bowling", { ids, score, strikes, win, best, perfect });
      return { ok: true, score, frames, them, win, best, perfect, strikes };
    }

    (K.goalHooks = K.goalHooks || []).push(() => {
      if (played() || friends().length < 1 || !openNow()) return null;
      if (!ANY && (mix(d() + ":bowlgoal") % 4) !== 0) return null; // 목표판엔 가끔만
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      return { ic: "🎳", color: "#e76f51", t: L("친구들과 볼링 한 게임", "A game of bowling with friends"), m: L(`${pname()} 볼링장, 12~24시`, `Bowling alley in ${pname()}, 12:00-24:00`), x: q?.x, z: q?.z, place: pname(), later: true };
    });

    let dialog = null, sel = [], picks = [], aimSel = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bowling"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const wrap = () => { const w = el("div"); w.style.cssText = "display:flex;flex-wrap:wrap;gap:4px"; return w; };
    const mark = v => v === 20 ? "X" : v === 12 ? "/" : String(v);
    function open(last) {
      const parts = [el("h2", null, L("🎳 용전 볼링장", "🎳 Yongjeon Bowling"))];
      if (last) { parts.push(last); return frame(parts); }
      if (S.n) parts.push(el("p", "sub", L(`${S.n}게임, ${S.wins}승, 최고 ${S.best}점 (만점 100)`, `${S.n} game(s), ${S.wins} win(s), best ${S.best} (max 100)`)));
      if (played()) { parts.push(el("p", null, L("오늘은 한 게임 쳤어요. 팔이 내일 아플 거예요.", "You've bowled today. Your arm will feel it tomorrow."))); return frame(parts); }
      if (!openNow() || !near()) { parts.push(el("p", null, L(`${pname()} 볼링장에서 12~24시에 열어요.`, `Open this at the bowling alley in ${pname()}, 12:00-24:00.`))); return frame(parts); }
      if (!friends().length) { parts.push(el("p", null, L("같이 칠 친구가 아직 없어요.", "No one to bowl with yet."))); return frame(parts); }
      if (picks.length === 0 && aimSel == null) {
        parts.push(el("p", null, L(`한 게임 ${FEE.toLocaleString()}원(신발 포함). 같이 칠 친구를 셋까지 골라요. 앞 레인 공을 잘 보면 길이 보여요.`, `${FEE.toLocaleString()} won a game, shoes included. Pick up to three friends. Watch the next lane and you'll read the oil.`)), el("p", "sub", L("★은 친구 볼링 솜씨(날마다 조금씩 달라요).", "★ shows a friend's bowling skill (varies a bit day to day).")));
        const fb = wrap();
        for (const id of friends().slice(0, 8)) { const on = sel.includes(id); const stars = "★".repeat(1 + Math.floor((mix("bowlskill:" + id) % 35) / 12)); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)} ${stars}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < 3 ? [...sel, id] : sel; open(); }); b.dataset.mate = id; fb.append(b); }
        parts.push(fb);
        if (!sel.length) return frame(parts);
      }
      const i = picks.length, ln = lane(d(), i);
      parts.push(el("p", "sub", L(`프레임 ${i + 1}/${FRAMES}  `, `Frame ${i + 1}/${FRAMES}  `) + picks.map((pk, j) => mark(hit(lane(d(), j), pk[0], pk[1]))).join(" ")));
      parts.push(el("p", "say", L(CURVE[ln.aim][0], CURVE[ln.aim][1]) + " " + L(PUSH[ln.pow][0], PUSH[ln.pow][1])));
      const ab = wrap();
      AIMS.forEach((a, k) => { const b = btn(`${aimSel === k ? "✅ " : ""}${L(a[0], a[1])}`, () => { aimSel = k; open(); }); b.dataset.aim = k; ab.append(b); });
      parts.push(ab);
      if (aimSel != null) {
        const pb = wrap();
        POWS.forEach((p, k) => { const b = btn(L(p[0], p[1]), () => {
          picks = [...picks, [aimSel, k]]; aimSel = null;
          if (picks.length < FRAMES) return open();
          const r = play(sel, picks); const ids = sel; sel = []; picks = [];
          if (!r) return open();
          if (!r.ok) return open(el("p", "say", L("게임비가 모자라요.", "Not enough for the game.")));
          const out = el("div"); out.id = "bowling-done";
          out.append(el("p", "say", L(`내 점수 ${r.score}점  `, `My score ${r.score}  `) + r.frames.map(mark).join(" ")));
          for (const t of r.them) out.append(el("p", "sub", `${emo(t.id)} ${nm(t.id)} ${t.score}`));
          out.append(el("p", "say", r.perfect ? L("다섯 프레임 다 스트라이크! 옆 레인 사람들까지 박수를 쳤다.", "Five strikes in a row! Even the next lane applauded.") : r.win ? L(`이겼다! ${nm(ids[0])}: "한 판 더! 이번엔 진짜야."`, `You won! ${nm(ids[0])}: "One more! For real this time."`) : L(`졌다. ${nm(ids[0])}: "음료수는 네가 사는 거 알지?"`, `You lost. ${nm(ids[0])}: "You know drinks are on you, right?"`)));
          if (r.best) out.append(el("p", "sub", L("🏅 내 최고 점수!", "🏅 New personal best!")));
          open(out);
        }); b.dataset.pow = k; pb.append(b); });
        parts.push(pb);
      }
      frame(parts);
    }
    K.bowling = { open, play, lane, get state() { return S; } };
  });
})();
