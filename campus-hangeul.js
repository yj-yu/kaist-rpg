/* campus-hangeul.js: 🔤 한글날 우리말 겨루기. 게임 달력이 10월 9일이면 도서관 건물 카드(9~18시)에 단추가 생긴다. 한 해에 한 번.
   - 순우리말 다섯 낱말의 뜻을 보기 셋에서 고른다(해마다 열둘 가운데 다섯, 보기 순서는 섞인다).
   - 우정 2단계 이상 친구 하나와 같은 편이 되면 한 문제를 귀띔해 준다(친구 +3).
   - 넷 이상 맞히면 우리말 수첩(가방). 다섯 다 맞히면 칭호.
   이벤트 hangeul {score, mate, year}
   API: KRPG.hangeul = {open(), start(mate), answer(i), WORDS, state, run}  저장 "kaist.hangeul.v1"  끄기 ?hangeul=0, 시험 ?hangeulany=1(날짜, 시각, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]hangeul=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.hangeul.v1", ANY = /[?&]hangeulany=1\b/.test(location.search), N = 5;
  // [낱말(로마자), 뜻 셋(첫째가 정답)]
  const WORDS = [
    [["윤슬", "yunseul"], [["햇빛이나 달빛에 반짝이는 잔물결", "Ripples sparkling in sun or moonlight"], ["새벽에 끼는 옅은 안개", "Thin mist at dawn"], ["비 온 뒤의 흙냄새", "The smell of soil after rain"]]],
    [["미리내", "mirinae"], [["은하수", "The Milky Way"], ["작은 시냇물", "A little stream"], ["봄에 처음 피는 꽃", "The first flower of spring"]]],
    [["시나브로", "sinabeuro"], [["모르는 사이에 조금씩", "Little by little, without noticing"], ["아주 빠르게 한꺼번에", "All at once, very fast"], ["해 질 무렵", "Around sunset"]]],
    [["가람", "garam"], [["강", "River"], ["산꼭대기", "Mountain peak"], ["들판", "Open field"]]],
    [["너울", "neoul"], [["크고 사나운 바다 물결", "Big, rough ocean swells"], ["얇은 비단 천", "Thin silk cloth"], ["저녁노을", "Evening glow"]]],
    [["다솜", "dasom"], [["사랑", "Love"], ["그리움", "Longing"], ["웃음", "Laughter"]]],
    [["여우비", "yeoubi"], [["해가 떠 있는데 잠깐 내리는 비", "A brief shower while the sun is out"], ["밤새 내리는 굵은 비", "Heavy rain all night"], ["눈과 섞여 내리는 비", "Rain mixed with snow"]]],
    [["타래", "tarae"], [["실이나 끈을 둥글게 감아 놓은 뭉치", "A coiled bundle of thread or string"], ["좁은 골목길", "A narrow alley"], ["잘 익은 열매", "Ripe fruit"]]],
    [["아람", "aram"], [["밤이나 상수리가 잘 익어 저절로 떨어질 정도가 된 것", "Chestnuts or acorns ripe enough to drop on their own"], ["아침 햇살", "Morning sunlight"], ["어린아이의 웃음소리", "A child's laughter"]]],
    [["그루잠", "geurujam"], [["깼다가 다시 드는 잠", "Falling back asleep after waking"], ["낮에 잠깐 자는 잠", "A short daytime nap"], ["밤새 한숨도 못 잔 잠", "A sleepless night"]]],
    [["볼우물", "bolumul"], [["보조개", "Dimple"], ["눈물 자국", "Tear stain"], ["입가의 주름", "Smile lines"]]],
    [["한울", "hanul"], [["큰 울타리", "A great fence"], ["맑은 하늘", "A clear sky"], ["깊은 숲", "A deep forest"]]]
  ];
  let S = { years: {}, n: 0, best: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, years: o.years || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const shuf = (n, seed) => { const o = [...Array(n).keys()], r = mix(seed); for (let i = n - 1; i > 0; i--) { const j = (r >>> (i * 3)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || { year: 2026, month: 10, date: 9 }, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const close2 = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id);
    const yr = () => String(cal().year);
    const isDay = () => ANY || (cal().month === 10 && cal().date === 9 && h() >= 9 && h() < 18);
    const today = () => isDay() && !S.years[yr()];
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.word_notebook) K.bag.ITEMS.word_notebook = { ic: "📔", n: ["우리말 수첩", "Korean words notebook"], price: 0, buff: 10, d: ["한글날 겨루기에서 받은 수첩. 고운 낱말이 적혀 있다. 보면 10분 동안 XP +10%", "A notebook from the Hangeul Day contest, full of lovely words. +10% XP for 10 min"] }; };
    setTimeout(reg, 0);
    let R = null;
    function start(mate) {
      if (R || !today()) return null;
      if (mate && !close2().includes(mate)) mate = null;
      const qs = shuf(WORDS.length, "hg:" + yr()).slice(0, N);
      R = { qs, i: 0, score: 0, mate: mate || null, hintAt: mate ? mix("hint:" + mate + yr()) % N : -1, got: [] };
      return R;
    }
    function answer(i) {
      if (!R || i < 0 || i > 2) return null;
      const ok = i === 0; if (ok) R.score++;
      R.got.push(ok); R.i++;
      const res = { ok, word: WORDS[R.qs[R.i - 1]] };
      if (R.i >= N) res.end = finish();
      return res;
    }
    function finish() {
      const r = R; R = null;
      S.years[yr()] = { score: r.score, mate: r.mate }; S.n++; S.best = Math.max(S.best, r.score); save();
      if (r.mate) K.bonds?.add?.(r.mate, 3, "hangeul");
      if (r.score >= 4) { reg(); K.bag?.add?.("word_notebook", 1); }
      K.rpg?.addXP?.(20 + r.score * 8, L("한글날 우리말 겨루기", "Hangeul Day word contest"));
      K.life?.add?.("fun", 15);
      const ev = { score: r.score, mate: r.mate, year: +yr() };
      K.emit("hangeul", ev);
      return ev;
    }
    (K.goalHooks = K.goalHooks || []).push(() => today() ? { ic: "🔤", color: "#6d9dc5", t: L("한글날 우리말 겨루기", "Hangeul Day word contest"), m: L("도서관, 9~18시", "Library, 9:00-18:00"), go: () => open() } : null);
    // 화면
    let dialog = null, pick = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "hangeul"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🔤 한글날 우리말 겨루기", "🔤 Hangeul Day word contest"))];
      if (last) parts.push(last);
      if (R) {
        const w = WORDS[R.qs[R.i]];
        parts.push(el("p", "sub", `${R.i + 1}/${N}`), el("p", null, L(`'${w[0][0]}'의 뜻은?`, `What does '${w[0][1]}' (${w[0][0]}) mean?`)));
        if (R.i === R.hintAt) parts.push(el("p", "say", L(`${nm(R.mate)}의 귀띔: "이거 알아! ${P(w[1][0])}."`, `${nm(R.mate)} whispers: "I know this one! ${P(w[1][0])}."`)));
        for (const i of shuf(3, "hgo:" + yr() + ":" + R.i)) { const b = btn(P(w[1][i]), () => { const r = answer(i); if (!r) return; if (r.end) return done(r.end); open(el("p", "sub", r.ok ? L("⭕ 맞았다!", "⭕ Correct!") : L(`❌ ${r.word[0][0]}: ${P(r.word[1][0])}`, `❌ ${r.word[0][1]}: ${P(r.word[1][0])}`))); }); b.dataset.ans = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
        return frame(parts);
      }
      if (!isDay()) parts.push(el("p", null, L("10월 9일 한글날, 도서관에서 9~18시에 열려요.", "Held at the library on October 9, Hangeul Day, 9:00-18:00.")));
      else if (!today()) { const y = S.years[yr()]; parts.push(el("p", null, L(`올해 기록: ${y.score}/${N}. 내년 한글날에 또 와요.`, `This year: ${y.score}/${N}. Come back next Hangeul Day.`))); }
      else {
        parts.push(el("p", null, L("도서관 로비에 '우리말 겨루기' 현수막이 걸렸다. 순우리말 다섯 낱말의 뜻을 맞히는 놀이다.", "A banner in the library lobby reads 'Korean Word Contest'. Guess the meaning of five native Korean words.")));
        const fs = close2();
        if (fs.length) {
          const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
          for (const id of fs.slice(0, 8)) { const b = btn(`${pick === id ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { pick = pick === id ? null : id; open(); }); b.dataset.mate = id; fb.append(b); }
          parts.push(el("p", "sub", L("같은 편 친구(한 문제 귀띔)", "Teammate (one hint)")), fb);
        }
        const go = btn(L("🔤 시작", "🔤 Start"), () => { if (start(pick)) { pick = null; open(); } }); go.id = "hg-go"; parts.push(go);
      }
      frame(parts);
    }
    function done(e) {
      const p = el("div"); p.id = "hg-done";
      p.append(el("p", null, L(`${e.score}/${N} 맞혔다!`, `${e.score}/${N} correct!`)));
      if (e.score >= 4) p.append(el("p", "sub", L("📔 우리말 수첩을 받았다.", "📔 You got the Korean words notebook.")));
      if (e.mate) p.append(el("p", "sub", L(`${nm(e.mate)}: "우리 팀 최고!" (+3)`, `${nm(e.mate)}: "Best team ever!" (+3)`)));
      open(p);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "library" || !today()) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#hg-card")?.remove();
      const box = el("div", "fact"); box.id = "hg-card";
      const b = btn(L("🔤 한글날 우리말 겨루기", "🔤 Hangeul Day word contest"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); row.before(box);
    });
    K.hangeul = { open, start, answer, WORDS, get state() { return S; }, get run() { return R; } };
  });
})();
