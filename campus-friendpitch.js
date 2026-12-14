/* campus-friendpitch.js: 📊 친구 발표 들어 주기. 우정 2단계 이상 친구가 열엿새쯤마다 저녁(19~23시)에 "내일 발표인데 화면 공유로 한 번만 들어 줄래?" 하고 부탁한다.
   - 발표 장 여섯. 넷에 고칠 점이 숨어 있다(글자 빽빽, 그래프 축 이름 없음, 줄임말, 작은 글씨, 순서 뒤바뀜, 결론 없음). 장마다 보이는 모습으로 알아챌 수 있다.
   - 포스트잇 셋을 붙인다. 무거운 문제(결론 없음 3, 축/순서/글자 2, 줄임말/작은 글씨 1)를 짚을수록 좋다. 멀쩡한 장에 붙이면 친구가 갸웃.
   - 그다음 말투를 고른다: 칭찬 먼저, 바로 고칠 것, 듣는 사람 입장. 친구마다 편한 말투가 하나 있다(tone(id)).
   - 다음 날 9시 뒤 결과 문자: 짚은 점수 비율 2/3 이상이면 발표가 잘 끝났다는 소식(우정 +2), 아니면 아쉬운 소식(+1). 말투가 맞으면 +1 더. why friendpitch.
   - deck(seed) -> 장 여섯 [{t, flaw}], hit(deck, notes) -> {got, best} 순수 함수.
   이벤트 friendPitch {id, got, best, tone, fit, first}
   API: KRPG.friendPitch = {open(), offer(id), note(i), say(tone), deck, hit, tone(id), FLAWS, state}  저장 "kaist.friendpitch.v1"  끄기 ?friendpitch=0, 시험 ?friendpitchany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]friendpitch=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.friendpitch.v1", ANY = /[?&]friendpitchany=1\b/.test(location.search), GAP = 16;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  // 고칠 점: [무게, 보이는 모습, 포스트잇 말]
  const FLAWS = {
    text: [2, ["문장 열두 줄이 빼곡하다.", "Twelve dense lines of text."], ["한 장에 한 가지만", "One idea per slide"]],
    axis: [2, ["막대그래프인데 축에 아무것도 안 적혀 있다.", "A bar chart with nothing on the axes."], ["축 이름이랑 단위", "Label the axes and units"]],
    jargon: [1, ["설명 없는 줄임말이 셋 나온다.", "Three unexplained acronyms."], ["줄임말 풀어 쓰기", "Spell out the acronyms"]],
    tiny: [1, ["표 글씨가 손톱만 하다.", "Table text the size of a fingernail."], ["글씨 키우기", "Bigger font"]],
    order: [2, ["결과가 방법보다 먼저 나온다.", "Results come before the method."], ["순서 바꾸기", "Swap the order"]],
    noend: [3, ["'감사합니다' 한 줄로 끝난다. 그래서 뭘 말하려던 건지 없다.", "It ends on a bare 'Thank you.' No takeaway."], ["결론 한 줄 넣기", "Add a one-line takeaway"]]
  };
  const FINE = [["사진 한 장과 한 줄 요약. 깔끔하다.", "One photo, one line. Clean."], ["숫자 셋을 크게 보여 준다. 눈에 쏙 들어온다.", "Three big numbers. Easy to take in."], ["질문 하나로 시작한다. 궁금해진다.", "Opens with a question. You're curious."]];
  const TOPICS = [
    [["기숙사 음식물 쓰레기 줄이기", "Cutting dorm food waste"], [["문제", "Problem"], ["조사 방법", "Method"], ["설문 결과", "Survey results"], ["버리는 시간대", "Peak waste hours"], ["해 본 것", "What we tried"], ["마무리", "Wrap-up"]]],
    [["캠퍼스 거위 이동 경로", "Campus goose routes"], [["왜 거위인가", "Why geese"], ["관찰 방법", "Method"], ["하루 경로", "A day's route"], ["사람과 마주치는 곳", "Where they meet people"], ["건널목 제안", "Crossing proposal"], ["마무리", "Wrap-up"]]],
    [["셔틀 배차 간격", "Shuttle intervals"], [["불편 사례", "Pain points"], ["타는 사람 세기", "Counting riders"], ["시간대별 승객", "Riders by hour"], ["기다린 시간", "Wait times"], ["새 시간표 안", "New timetable"], ["마무리", "Wrap-up"]]],
    [["도서관 자리 맡기 문제", "Library seat hogging"], [["문제", "Problem"], ["사진 기록", "Photo log"], ["빈자리 비율", "Empty-seat ratio"], ["다른 학교 사례", "Other campuses"], ["예약제 안", "Reservation idea"], ["마무리", "Wrap-up"]]]
  ];
  const TONES = [["gentle", ["😊 잘한 것부터 말하고 고칠 점", "😊 Praise first, then fixes"]], ["direct", ["🎯 고칠 것만 짧고 분명하게", "🎯 Just the fixes, short and clear"]], ["audience", ["🪑 듣는 사람 자리에서 본 느낌으로", "🪑 From where the audience sits"]]];
  // 장 여섯 가운데 넷에 고칠 점. 결론 없음은 마지막 장에만, 순서 뒤바뀜은 셋째, 넷째 장에만.
  function deck(seed) {
    const topic = mix(seed + "tp") % TOPICS.length;
    const flawed = [0, 1, 2, 3, 4, 5].sort((a, b) => mix(seed + "f" + (a * 7919 + a)) - mix(seed + "f" + (b * 7919 + b))).slice(0, 4);
    const pool = ["text", "axis", "jargon", "tiny"];
    const slides = [0, 1, 2, 3, 4, 5].map(i => {
      let flaw = null;
      if (flawed.includes(i)) {
        if (i === 5 && mix(seed + "e") % 3 !== 0) flaw = "noend";
        else if ((i === 2 || i === 3) && mix(seed + "o" + i) % 3 === 0) flaw = "order";
        else flaw = pool[mix(seed + "p" + (i * 31 + i)) % pool.length];
      }
      return { t: TOPICS[topic][1][i], flaw, fine: FINE[mix(seed + "n" + i) % FINE.length] };
    });
    return { topic, slides };
  }
  function hit(dk, notes) {
    const w = dk.slides.map(s => s.flaw ? FLAWS[s.flaw][0] : 0);
    const best = w.slice().sort((a, b) => b - a).slice(0, 3).reduce((a, x) => a + x, 0);
    const got = notes.reduce((a, i) => a + (w[i] || 0), 0);
    return { got, best, misses: notes.filter(i => !w[i]).length };
  }
  let S = { next: 0, n: 0, good: 0, offer: null, cur: null, pending: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const h = () => K.clock?.hour ?? 20, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const tone = id => TONES[mix("pitch:" + id) % 3][0];
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id);
    function offer(id) {
      if (S.offer || S.cur) return null;
      const fs = friends(); if (!fs.length) return null;
      id = id && fs.includes(id) ? id : fs[mix(d() + ":pitch") % fs.length];
      S.offer = { id, day: d() }; save();
      K.toast?.(L(`📊 ${nm(id)}: "내일 발표인데... 화면 공유로 한 번만 들어 줄래? 십 분이면 돼."`, `📊 ${nm(id)}: "I present tomorrow... could you watch it once over screen share? Ten minutes."`));
      return S.offer;
    }
    function begin() {
      const o = S.offer; if (!o || S.cur) return null;
      S.cur = { id: o.id, seed: "fp" + o.id + ":" + o.day, notes: [], tone: null }; S.offer = null; save(); return S.cur;
    }
    function note(i) {
      const c = S.cur; if (!c || c.tone || !(i >= 0 && i < 6)) return null;
      const k = c.notes.indexOf(i); if (k >= 0) c.notes.splice(k, 1); else if (c.notes.length < 3) c.notes.push(i); else return null;
      save(); return c.notes.slice();
    }
    function say(t) {
      const c = S.cur; if (!c || !c.notes.length || !TONES.some(x => x[0] === t)) return null;
      const dk = deck(c.seed), r = hit(dk, c.notes), fit = tone(c.id) === t, ok = r.got * 3 >= r.best * 2;
      S.cur = null; S.n++; if (ok) S.good++;
      S.pending = { id: c.id, day: d(), ok, topic: dk.topic };
      S.last = { day: d(), id: c.id, got: r.got, best: r.best, tone: t, fit, ok };
      S.next = d() + GAP; save();
      K.bonds?.add?.(c.id, fit ? 2 : 1, "friendpitch");
      K.rpg?.addXP?.(25 + r.got * 5, L("친구 발표 들어 주기", "Friend's practice talk"));
      K.emit("friendPitch", { id: c.id, got: r.got, best: r.best, tone: t, fit, first: S.n === 1 });
      return S.last;
    }
    function result() {
      const p = S.pending; if (!p) return null;
      S.pending = null; save();
      K.bonds?.add?.(p.id, p.ok ? 2 : 1, "friendpitch");
      K.toast?.(p.ok ? L(`📊 ${nm(p.id)}: "발표 잘 끝났어! 네가 짚어 준 데서 질문이 딱 나왔어. 고마워!"`, `📊 ${nm(p.id)}: "The talk went great! Someone asked about exactly what you flagged. Thank you!"`) : L(`📊 ${nm(p.id)}: "끝났다... 몇 군데 버벅였지만 그래도 들어 줘서 덜 떨렸어."`, `📊 ${nm(p.id)}: "It's over... stumbled a bit, but having you listen made me less nervous."`));
      return p;
    }
    K.onFrame?.(() => {
      if (S.pending && (d() > S.pending.day && h() >= 9 || ANY && d() > S.pending.day)) result();
      if (S.offer && d() > S.offer.day) { S.offer = null; S.next = d() + 4; save(); }
      if (!S.offer && !S.cur && !S.pending && (ANY || (d() >= S.next && d() > 2 && h() >= 19 && h() < 23))) { if (!ANY) offer(); }
    });

    let dialog = null, msg = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "friendpitch"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("📊 친구 발표 들어 주기", "📊 Friend's practice talk")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [];
      if (msg) { parts.push(el("p", "say", msg)); msg = null; }
      if (S.offer && !S.cur) begin();
      const c = S.cur;
      if (!c) {
        parts.push(el("p", "sub", L(`들어 준 발표 ${S.n}번, 잘 끝난 발표 ${S.good}번`, `${S.n} talks heard, ${S.good} went well`)));
        parts.push(el("p", null, S.pending ? L(`${nm(S.pending.id)}의 발표는 내일 아침. 결과 문자를 기다려요.`, `${nm(S.pending.id)} presents tomorrow morning. Wait for the text.`) : L("우정 2단계 이상 친구가 가끔 저녁에 발표 연습을 들어 달라고 해요.", "Close friends sometimes ask you to sit through a practice talk in the evening.")));
        return frame(parts);
      }
      const dk = deck(c.seed);
      parts.push(el("p", "letter", L(`${nm(c.id)}: "주제는 '${P(TOPICS[dk.topic][0])}'. 솔직하게 말해 줘. 근데 너무 아프게는 말고."`, `${nm(c.id)}: "Topic: '${P(TOPICS[dk.topic][0])}'. Be honest. Just not too brutal."`)));
      parts.push(el("p", "sub", L(`포스트잇 ${3 - c.notes.length}장 남음. 가장 고쳐야 할 장에 붙여요.`, `${3 - c.notes.length} sticky notes left. Put them on the slides that most need fixing.`)));
      dk.slides.forEach((s, i) => {
        const on = c.notes.includes(i);
        const b = btn(`${on ? "🟨" : "▫️"} ${i + 1}. ${P(s.t)}: ${s.flaw ? P(FLAWS[s.flaw][1]) : P(s.fine)}`, () => { note(i); open(); });
        b.dataset.slide = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      });
      if (c.notes.length) {
        parts.push(el("p", "sub", L("어떻게 말해 줄까?", "How do you put it?")));
        TONES.forEach(t => { const b = btn(P(t[1]), () => { const z = say(t[0]); if (!z) return; msg = (z.fit ? L(`${jo(nm(z.id), "이", "가")} 고개를 끄덕이며 받아 적는다. "응, 그렇게 말해 주니까 바로 알겠어."`, `${nm(z.id)} nods and takes notes. "Yeah, put like that I get it right away."`) : L(`${jo(nm(z.id), "이", "가")} 잠깐 말이 없다가 웃는다. "알았어, 고쳐 볼게."`, `${nm(z.id)} goes quiet a moment, then smiles. "Okay, I'll fix it."`)) + " " + (z.got * 3 >= z.best * 2 ? L("중요한 데를 잘 짚었다.", "You hit the important spots.") : L("더 급한 장이 있었던 것 같기도.", "There may have been more urgent slides.")); open(); }); b.dataset.tone = t[0]; parts.push(b); });
      }
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur || S.offer) { const id = (S.cur || S.offer).id; return { ic: "📊", color: "#5b8fd9", t: L("친구 발표 들어 주기", "Friend's practice talk"), m: L(`${nm(id)}, 오늘 밤`, `${nm(id)}, tonight`), go: open, urgent: true }; }
      return null;
    });
    K.friendPitch = { open, offer, note, say, result, deck, hit, tone, FLAWS, get state() { return S; } };
  });
})();
