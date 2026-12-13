/* campus-football.js: ⚽ 축구 직관(응원가 외우기). 3~11월 토, 일 16~20시, 노은 동네(월드컵경기장 쪽 400m)에서 하루 한 경기. 표 12,000원.
   - 팀 이름과 선수는 지어낸 것(홈팀 한밭 유나이티드).
   - 전반, 후반, 추가 시간 세 장면마다 서포터석 응원 순서(👏 박수, 🥁 북, 🙌 만세, 🎶 노래)가 셋, 넷, 다섯 개로 늘어난다. 보고 외운 뒤 그대로 따라 하면 응원 성공.
   - 성공한 장면 수만큼 홈팀이 이길 확률이 오른다(40% + 장면당 15%). 이기면 XP 60, 지면 30. 친구와 가면 이기면 +4, 지면 +2.
   이벤트 football {win, mate, chant, goals}
   API: KRPG.football = {open(), on(), start(mate), seq(), memorized(), tap(sym), state, run}  저장 "kaist.football.v1"  끄기 ?football=0, 시험 ?footballany=1, ?footballwin=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]football=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.football.v1", ANY = /[?&]footballany=1\b/.test(location.search), WIN = /[?&]footballwin=1\b/.test(location.search);
  const PLACE = "noeun", PRICE = 12000;
  const SYM = { clap: ["👏", ["박수", "Clap"]], drum: ["🥁", ["북", "Drum"]], hands: ["🙌", ["만세", "Hands up"]], sing: ["🎶", ["노래", "Sing"]] };
  const SK = Object.keys(SYM);
  const SCENES = [
    [["전반 20분. 서포터석 북이 울리기 시작한다. 앞줄 응원단장이 순서를 보여 준다.", "20 minutes in. The drums start in the supporters' end. The capo shows the routine."], 3],
    [["후반 시작. 0 대 0. 응원단장이 더 긴 순서를 외친다.", "Second half, still 0-0. The capo calls a longer routine."], 4],
    [["추가 시간 3분. 경기장 전체가 일어섰다. 마지막 응원이다.", "Three minutes of stoppage time. The whole stadium is on its feet. Last chant."], 5]
  ];
  let S = { day: -1, games: 0, wins: 0, perfect: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 17;
    const cal = () => K.clock?.calendar || { month: 5, weekday: 6 };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 400); };
    const season = () => { const m = cal().month; return m >= 3 && m <= 11; };
    const matchDay = () => { const w = cal().weekday; return season() && (w === 0 || w === 6); };
    const gameOn = () => ANY || (matchDay() && h() >= 16 && h() < 20);
    let R = null;
    function makeSeq(i) { const n = SCENES[i][1], out = []; for (let j = 0; j < n; j++) out.push(SK[mix(d() + ":chant:" + i + ":" + j) % SK.length]); return out; }
    function start(mate) {
      if (R || S.day === d() || !near() || !gameOn()) return null;
      if (!ANY && K.wallet && !K.wallet.spend?.(PRICE, L("축구 표", "Football ticket"))) return { broke: true };
      if (mate && !friends().includes(mate)) mate = null;
      S.day = d(); save();
      R = { mate: mate || null, scene: 0, seq: makeSeq(0), shown: true, input: [], ok: 0 };
      return R;
    }
    const seq = () => R ? R.seq.slice() : null;
    function memorized() { if (!R || !R.shown) return false; R.shown = false; R.input = []; return true; }
    function tap(sym) {
      if (!R || R.shown || !SYM[sym]) return null;
      R.input.push(sym);
      const i = R.input.length - 1;
      if (R.input[i] !== R.seq[i]) return next(false);
      if (R.input.length === R.seq.length) return next(true);
      return { more: true };
    }
    function next(ok) {
      if (ok) R.ok++;
      R.scene++;
      if (R.scene >= SCENES.length) return { ok, end: finish() };
      R.seq = makeSeq(R.scene); R.shown = true; R.input = [];
      return { ok };
    }
    function finish() {
      const r = R; R = null;
      const win = WIN || Math.random() < 0.4 + r.ok * 0.15;
      const goals = win ? 1 + (mix("g" + d()) % 2) : 0;
      S.games++; if (win) S.wins++; if (r.ok === SCENES.length) S.perfect++; save();
      K.rpg?.addXP?.(win ? 60 : 30, L("축구 직관", "Football match"));
      K.life?.add?.("fun", 30); if (r.mate) K.life?.add?.("social", 15);
      if (r.mate) K.bonds?.add?.(r.mate, win ? 4 : 2, "football");
      K.clock?.advance?.(110);
      const ev = { win, mate: r.mate, chant: r.ok, goals };
      K.emit("football", ev);
      return ev;
    }
    let dialog = null, pick = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "football"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const symLine = arr => arr.map(s => SYM[s][0]).join(" ");
    function open(last) {
      const parts = [el("h2", null, L("⚽ 한밭 유나이티드 홈경기", "⚽ Hanbat United home match"))];
      if (last) parts.push(last);
      if (R) {
        parts.push(el("p", "sub", L(`응원 성공 ${R.ok}/${R.scene}`, `Chants nailed ${R.ok}/${R.scene}`)));
        parts.push(el("p", null, P(SCENES[R.scene][0])));
        if (R.shown) {
          const s = el("p", "say", symLine(R.seq)); s.id = "fb-seq"; s.style.fontSize = "26px"; s.style.letterSpacing = "6px"; parts.push(s);
          const b = btn(L("외웠다! 따라 하기", "Got it! Follow along"), () => { memorized(); open(); }); b.dataset.mem = "1"; parts.push(b);
        } else {
          parts.push(el("p", null, L(`순서대로 따라 해요. ${R.input.length}/${R.seq.length}`, `Follow in order. ${R.input.length}/${R.seq.length}`) + (R.input.length ? "  " + symLine(R.input) : "")));
          const row = el("div"); row.style.cssText = "display:flex;flex-wrap:wrap;gap:6px";
          for (const k of SK) { const b = btn(`${SYM[k][0]} ${P(SYM[k][1])}`, () => { const r = tap(k); if (!r) return; if (r.more) return open(); if (r.end) return result(r.end); open(el("p", "say", r.ok ? L("서포터석이 한 몸처럼 움직였다!", "The whole end moved as one!") : L("박자가 꼬였다. 옆 사람이 웃으며 어깨를 두드린다.", "You lost the beat. The person next to you laughs and pats your shoulder."))); }); b.dataset.sym = k; row.append(b); }
          parts.push(row);
        }
      } else if (S.day === d()) parts.push(el("p", null, L("오늘 경기는 끝났어요. 목이 쉬었어요.", "Today's match is over. Your voice is gone.")));
      else if (!near()) parts.push(el("p", null, L("노은 쪽 월드컵경기장에서 열어요. 3~11월 토, 일 16~20시.", "Open this at the World Cup Stadium in Noeun. Sat and Sun 16:00-20:00, March to November.")));
      else if (!gameOn()) parts.push(el("p", null, L("홈경기는 3~11월 토, 일 16~20시예요.", "Home matches are Sat and Sun 16:00-20:00, March to November.")));
      else {
        parts.push(el("p", null, L(`표 ${PRICE.toLocaleString()}원. 서포터석에서 응원 순서를 외워 따라 하면 팀이 힘을 낸대요.`, `Tickets ${PRICE.toLocaleString()} won. Follow the supporters' chants and the team plays better, they say.`)));
        parts.push(el("p", "sub", L(`직관 ${S.games}번, 이긴 경기 ${S.wins}번`, `${S.games} matches, ${S.wins} wins`)));
        const fs = friends();
        if (fs.length) {
          const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
          for (const id of fs.slice(0, 6)) { const b = btn(`${pick === id ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { pick = pick === id ? null : id; open(); }); b.dataset.mate = id; fb.append(b); }
          parts.push(fb);
        }
        const g = btn(L("🎟️ 표 사고 입장", "🎟️ Buy a ticket and go in"), () => { const r = start(pick); if (r?.broke) return K.toast?.(L("돈이 모자라요.", "Not enough money.")); if (!r) return; pick = null; open(); });
        g.dataset.start = "1"; g.style.marginTop = "6px"; parts.push(g);
      }
      frame(parts);
    }
    function result(e) {
      const box = el("div");
      const p = el("p", "say", e.win ? L(`휘슬! ${e.goals} 대 0 승리. 모르는 사람들과 하이파이브를 했다.`, `Full time! ${e.goals}-0 win. High-fives with total strangers.`) : L("휘슬. 0 대 1로 졌다. 그래도 서포터석은 끝까지 노래했다.", "Full time. Lost 0-1. The supporters sang to the very end anyway."));
      p.id = "fb-done"; box.append(p);
      if (e.mate) box.append(el("p", null, e.win ? L(`${nm(e.mate)}: "다음 홈경기도 무조건 같이 와."`, `${nm(e.mate)}: "We're coming to the next home game. No excuses."`) : L(`${nm(e.mate)}: "졌는데 왜 이렇게 재밌지?"`, `${nm(e.mate)}: "We lost, so why was that so fun?"`)));
      open(box);
    }
    K.football = { open, on: gameOn, start, seq, memorized, tap, get state() { return S; }, get run() { return R; } };
  });
})();
