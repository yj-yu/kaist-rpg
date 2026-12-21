/* campus-prompter.js: 🎭 둔산 동네 극단 대사 프롬프터. 둔산(dunsan-tanbang) 300m, 토요일 18~21시, 한 주 한 번.
   - 그 주 연극 하나(셋 가운데). 막 뒤에서 대본을 한 번 읽고(연습), 공연이 시작되면 대본이 사라진다.
   - 배우가 대사를 잊는 곳이 셋(2~7번째 줄 가운데 seed). 앞 대사를 보고 다음 대사를 속삭인다. 보기 셋은 맞는 줄과 같은 연극의 다른 줄 둘.
   - 친구가 배우로 나오면 친구 배역 대사 하나는 꼭 막힌다.
   - 대본 다시 보기(한 번만 엿보기)를 쓰면 그 막은 맞혀도 반만 친다.
   - 셋 다 맞히면 완벽한 막. 친구가 배우로 나오면(있으면 늘 하나) 친구가 잊은 대사를 맞혀 주면 우정 +2, 아니면 +1(why prompter).
   - choices(play, line, seed)는 순수 함수: 맞는 줄 번호를 포함한 셋을 섞어 돌려준다.
   이벤트 prompter {hits, peeked, friend, first}
   API: KRPG.prompter = {open(), start(), ready(), whisper(k), peek(), cur(), choices, PLAYS, state}  저장 "kaist.prompter.v1"  끄기 ?prompter=0, 시험 ?prompterany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]prompter=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.prompter.v1", ANY = /[?&]prompterany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const PLAYS = [
    [["버스 정류장의 아침", "Morning at the bus stop"], [
      ["기사: 카드 찍으세요, 뒤에 줄 깁니다.", "Driver: Tap your card, the line's long."],
      ["학생: 잔액이 부족하대요. 어제 분명 충전했는데.", "Student: It says insufficient balance. I topped up yesterday, I swear."],
      ["할머니: 이 학생 거 내가 찍어 줄게요.", "Grandma: I'll tap for this student."],
      ["학생: 아니에요, 현금 있어요! 아, 동전뿐이네.", "Student: No, I have cash! Oh, only coins."],
      ["기사: 동전도 돈입니다. 천천히 넣으세요.", "Driver: Coins are money too. Take your time."],
      ["할머니: 우리 손주도 저렇게 덤벙대는데.", "Grandma: My grandkid's just as scatterbrained."],
      ["학생: 할머니, 내리실 때 짐 들어 드릴게요.", "Student: I'll carry your bags when you get off."],
      ["기사: 다음 정류장은 시청입니다. 다들 좋은 하루 되세요.", "Driver: Next stop, City Hall. Have a good day, everyone."]]],
    [["김장하는 날", "Kimchi-making day"], [
      ["엄마: 배추 오십 포기, 오늘 안에 끝낸다.", "Mom: Fifty cabbages, done by tonight."],
      ["막내: 오십? 다섯 아니었어요?", "Youngest: Fifty? Wasn't it five?"],
      ["할머니: 작년엔 칠십이었어. 감사하게 생각해.", "Grandma: Last year it was seventy. Be grateful."],
      ["막내: 고무장갑이 왼손만 두 개예요.", "Youngest: Both rubber gloves are left hands."],
      ["엄마: 그럼 오른손은 마음으로 껴.", "Mom: Then wear the right one in spirit."],
      ["할머니: 속은 맛을 봐야 알지. 자, 아.", "Grandma: You only know the filling by tasting. Say ah."],
      ["막내: 맵다! 근데 밥 생각난다.", "Youngest: Spicy! But now I want rice."],
      ["엄마: 그게 김장이야. 수육 삶아 놨다.", "Mom: That's kimjang. The pork's boiled and ready."]]],
    [["잃어버린 우산", "The lost umbrella"], [
      ["주인: 혹시 파란 장우산 못 보셨어요?", "Owner: Have you seen a long blue umbrella?"],
      ["역무원: 오늘만 파란 우산이 열한 개 들어왔어요.", "Station clerk: Eleven blue umbrellas came in today alone."],
      ["주인: 손잡이에 고양이 스티커가 붙어 있어요.", "Owner: There's a cat sticker on the handle."],
      ["역무원: 고양이는 네 개, 강아지는 두 개.", "Station clerk: Four with cats, two with dogs."],
      ["주인: 고양이가 윙크하고 있어요.", "Owner: The cat is winking."],
      ["역무원: 윙크하는 고양이, 딱 하나 있네요.", "Station clerk: A winking cat, there's exactly one."],
      ["주인: 그거예요! 할머니가 사 주신 거예요.", "Owner: That's it! My grandma bought it for me."],
      ["역무원: 비 그쳤어요. 그래도 꼭 쥐고 가세요.", "Station clerk: The rain's stopped. Hold on to it anyway."]]]
  ];
  const CAST = [["학생", "Student"], ["막내", "Youngest"], ["주인", "Owner"]];
  // 맞는 줄 line과, line에서 둘 이상 떨어진 같은 연극의 줄 둘
  const choices = (p, line, seed) => {
    const n = PLAYS[p][1].length, far = [...Array(n).keys()].filter(i => Math.abs(i - line) >= 2 && i !== line - 1);
    const two = far.sort((a, b) => mix(seed + (a * 7919 + a)) - mix(seed + (b * 7919 + b))).slice(0, 2);
    return [line, ...two].sort((a, b) => mix(seed + "o" + (a * 7919 + a)) - mix(seed + "o" + (b * 7919 + b)));
  };
  let S = { week: -1, n: 0, perfect: 0, hits: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 19, wd = () => K.clock?.calendar?.weekday ?? 6, wk = () => Math.floor(d() / 7);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300; };
    const isTime = () => ANY || (wd() === 6 && h() >= 18 && h() < 21);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function start() {
      if (S.cur || S.week === wk() || !near() || !isTime()) return null;
      const seed = "pr" + (ANY ? "any" + d() : wk()), p = mix(seed) % PLAYS.length;
      const lines = [2, 3, 4, 5, 6, 7].sort((a, b) => mix(seed + "l" + (a * 7919 + a)) - mix(seed + "l" + (b * 7919 + b))).slice(0, 3).sort((a, b) => a - b);
      const fs = friends(), friend = fs.length ? fs[mix(seed + "f") % fs.length] : null;
      let fline = -1;
      if (friend) { const mine = [2, 3, 4, 5, 6, 7].filter(i => PLAYS[p][1][i][0].startsWith(CAST[p][0])); fline = lines.find(i => mine.includes(i)) ?? mine[mix(seed + "fl") % mine.length]; if (!lines.includes(fline)) { lines[mix(seed + "r") % 3] = fline; lines.sort((a, b) => a - b); } }
      S.cur = { p, lines, seed, friend, fline, phase: "read", i: 0, hits: 0, peeked: 0, peek: false, fhit: false };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function ready() { const c = S.cur; if (!c || c.phase !== "read") return null; c.phase = "show"; save(); return c; }
    function peek() { const c = S.cur; if (!c || c.phase !== "show" || c.peek) return null; c.peek = true; c.peeked++; save(); return PLAYS[c.p][1].map(l => P(l)); }
    function whisper(k) {
      const c = S.cur; if (!c || c.phase !== "show") return null;
      const line = c.lines[c.i], ok = k === line, half = c.peek;
      if (ok) c.hits += half ? 0.5 : 1;
      if (ok && line === c.fline) c.fhit = true;
      c.i++; c.peek = false; save();
      if (c.i >= 3) return { ok, done: end() };
      return { ok };
    }
    function end() {
      const c = S.cur; S.cur = null; S.n++; S.hits += c.hits;
      const perfect = c.hits === 3; if (perfect) S.perfect++;
      S.last = { day: d(), hits: c.hits, peeked: c.peeked, friend: c.friend, fhit: c.fhit, p: c.p }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.fhit ? 2 : 1, "prompter");
      K.clock?.advance?.(100);
      K.rpg?.addXP?.(30 + Math.round(c.hits * 20) + (perfect ? 40 : 0), L("대사 프롬프터", "Theater prompter"));
      K.life?.add?.("fun", 10);
      K.emit("prompter", { hits: c.hits, peeked: c.peeked, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "prompter"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🎭 동네 극단 프롬프터", "🎭 Community theater prompter")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const line = b => { b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
    let shown = null;
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const c = S.cur;
      if (c && c.phase === "read") {
        const pl = PLAYS[c.p];
        parts.push(el("p", "sub", L(`오늘 연극: ${pl[0][0]}. 막 뒤에서 대본을 읽어 두세요. 공연이 시작되면 대본은 덮어요.`, `Tonight: ${pl[0][1]}. Read the script backstage. It closes once the show starts.`)));
        if (c.friend) parts.push(el("p", null, L(`${jo(nm(c.friend), "이", "가")} ${P(CAST[c.p])} 역으로 나온다. "나 대사 까먹으면 꼭 알려 줘."`, `${nm(c.friend)} plays the ${P(CAST[c.p]).toLowerCase()}. "If I forget a line, you've got me."`)));
        pl[1].forEach((l, i) => parts.push(el("p", "letter", `${i + 1}. ${P(l)}`)));
        const go = btn(L("🎬 막 올리기", "🎬 Raise the curtain"), () => { ready(); open(); }); go.dataset.ready = "1"; parts.push(go);
        return frame(parts);
      }
      if (c && c.phase === "show") {
        const pl = PLAYS[c.p], ln = c.lines[c.i], isF = ln === c.fline;
        parts.push(el("p", "sub", L(`공연 중, 막힌 곳 ${c.i + 1}/3`, `Show in progress, freeze ${c.i + 1}/3`)));
        parts.push(el("p", "letter", L("앞 대사: ", "Previous line: ") + P(pl[1][ln - 1])));
        parts.push(el("p", null, (isF ? L(`${jo(nm(c.friend), "이", "가")} 굳었다. 눈이 막 뒤를 찾는다.`, `${nm(c.friend)} freezes, eyes searching the wings.`) : L("배우가 굳었다. 객석이 조용해진다.", "An actor freezes. The audience goes quiet."))));
        if (shown) { parts.push(el("p", "sub", L("(대본을 엿봤다)", "(You peeked at the script)"))); shown.forEach((l, i) => parts.push(el("p", "letter", `${i + 1}. ${l}`))); shown = null; }
        else if (!c.peek) { const pk = btn(L("📜 대본 엿보기 (반만 인정)", "📜 Peek at the script (half credit)"), () => { shown = peek(); open(); }); pk.dataset.peek = "1"; parts.push(pk); }
        choices(c.p, ln, c.seed + c.i).forEach(k => { const b = line(btn("🤫 " + P(pl[1][k]), () => { const z = whisper(k); note = (z.ok ? L("배우가 고개를 살짝 끄덕이고 이어 간다. 아무도 눈치채지 못했다.", "The actor gives a tiny nod and carries on. No one noticed.") : L("엉뚱한 대사가 나왔다. 배우가 애드리브로 겨우 수습한다.", "The wrong line comes out. The actor scrambles to ad-lib.")) + (z.done ? " " + L(`막이 내렸다. 세 곳 가운데 ${z.done.hits}곳을 살렸다.`, `Curtain. You saved ${z.done.hits} of 3 moments.`) : ""); open(); })); b.dataset.line = k; parts.push(b); });
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`프롬프터 ${S.n}번, 완벽한 막 ${S.perfect}번`, `${S.n} shows, ${S.perfect} perfect`)));
      if (S.week === wk() && !ANY) { parts.push(el("p", null, L("이번 주 공연은 끝났어요. 다음 주 대본이 벌써 돌고 있다.", "This week's show is over. Next week's script is already going around."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("토요일 18~21시, 둔산 동네 극단 공연 막 뒤에서 대사를 속삭여 줘요.", "Saturdays 18:00-21:00, whisper lines from the wings at the Dunsan community theater."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("둔산으로 가요. 막 뒤 의자가 비어 있어요.", "Head to Dunsan. The chair in the wings is empty."))); return frame(parts); }
      const go = btn(L("🎭 막 뒤로 들어가기", "🎭 Go backstage"), () => { start(); open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🤫", color: "#d58fd6", t: L("동네 극단 프롬프터", "Theater prompter"), m: S.cur.phase === "read" ? L("대본 읽는 중", "Reading the script") : L(`막힌 곳 ${S.cur.i + 1}/3`, `Freeze ${S.cur.i + 1}/3`), go: open, urgent: true };
      if (ANY || wd() !== 6 || S.week === wk() || h() >= 21) return null;
      return { ic: "🤫", color: "#d58fd6", t: L("둔산 동네 극단 프롬프터", "Dunsan theater prompter"), m: L("토 18~21시", "Sat 18:00-21:00"), go: open, later: h() < 15 };
    });
    K.prompter = { open, start, ready, whisper, peek, cur, choices, PLAYS, get state() { return S; } };
  });
})();
