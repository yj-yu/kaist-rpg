/* campus-uam.js: 🏯 가양 우암사적공원 해설 봉사. 9~17시 용전, 가양 동네(yongjeon-gayang, 300m), 하루 한 번.
   - 공원 관리 선생님(지어낸 인물)이 그날 온 방문객 한 무리를 맡긴다. 남간정사, 장판각, 덕포루와 연못 세 곳을 돌며 곳마다 질문 하나에 답한다.
   - 모르면 안내판을 읽어도 되지만 방문객 인내심(❤️ 셋)이 하나 준다. 우정 1단계 친구를 데려가면 한 번, 틀린 답 하나를 지워 준다(우정 +3).
   - 둘 이상 맞히면 잘한 해설. 세 번 잘하면 관리 선생님이 목판 탁본을 준다.
   - 사실은 공개 안내(대전 동구 문화관광, 한국관광공사)에 있는 것만 쓴다. 송시열은 역사 인물로만 나오고 말하는 인물로 쓰지 않는다.
   이벤트 uamTour {ok, right, group, mate, n, good}
   API: KRPG.uam = {open(), start(mate?), answer(i), plaque(), hint(), state, cur}  저장 "kaist.uam.v1"  끄기 ?uam=0, 시험 ?uamany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]uam=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.uam.v1", ANY = /[?&]uamany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  let S = { day: -1, n: 0, good: 0, perfect: 0, rubbing: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const GROUPS = [
    { id: "family", ic: "👨‍👩‍👧", n: ["초등학생 가족", "a family with a young kid"], hi: ["아이가 벌써 연못 쪽으로 뛰어간다.", "The kid is already running toward the pond."] },
    { id: "exchange", ic: "🌏", n: ["교환학생 둘", "two exchange students"], hi: ["\"한옥 처음 봐요!\" 휴대폰 카메라부터 켠다.", "\"First time seeing a hanok!\" Phones come out first."] },
    { id: "photo", ic: "📷", n: ["사진 동호회 어르신들", "a seniors' photo club"], hi: ["삼각대 넷이 동시에 펼쳐진다.", "Four tripods unfold at once."] },
    { id: "school", ic: "🎒", n: ["현장 학습 온 중학생들", "middle schoolers on a field trip"], hi: ["\"이거 수행평가에 나와요?\"", "\"Is this going to be on our assignment?\""] }
  ];
  // 곳마다 [질문, 정답, 오답, 오답]
  const STOPS = [
    { id: "namgan", ic: "🏠", n: ["남간정사", "Namganjeongsa"],
      plaque: ["조선 후기 학자 송시열(1607~1689)이 제자를 가르치던 집. 뒤 골짜기에서 내려온 물이 집 아래로 흘러 앞마당 연못에 고인다.", "A house where the late Joseon scholar Song Si-yeol (1607-1689) taught his students. Water from the valley behind runs beneath the house into the pond out front."],
      qs: [
        [["이 집 밑으로 뭐가 흘러요?", "What flows under this house?"], ["뒤 골짜기 물이 집 아래로 흘러 연못으로 가요", "Valley water runs under it into the pond"], ["옛날 수도관이 지나가요", "An old water main"], ["아무것도 안 흘러요, 그냥 그늘이에요", "Nothing, it's just shade"]],
        [["여기는 뭐 하던 곳이에요?", "What was this place for?"], ["제자들을 가르치던 곳이에요", "Teaching students"], ["장이 서던 곳이에요", "A market"], ["군인들이 묵던 곳이에요", "Soldiers' barracks"]],
        [["누가 여기서 가르쳤어요?", "Who taught here?"], ["조선 후기 학자 송시열이요", "Song Si-yeol, a late Joseon scholar"], ["세종대왕이요", "King Sejong"], ["고려 시대 스님이요", "A Goryeo-era monk"]]
      ] },
    { id: "jangpan", ic: "🪵", n: ["장판각", "Jangpangak"],
      plaque: ["송시열의 글을 모은 송자대전을 찍던 나무 목판을 보관한다. 목판은 1907년 불에 탔고 1929년 후손과 제자들이 다시 새겼다. 창살 너머로만 볼 수 있다.", "Stores the wooden printing blocks for the Songjadaejeon, Song Si-yeol's collected writings. The blocks burned in 1907 and were recarved in 1929 by descendants and followers. You can only look through the bars."],
      qs: [
        [["저 안에 뭐가 있어요?", "What's in there?"], ["책을 찍던 나무 목판이요", "Wooden printing blocks for a book"], ["임금님 옷이요", "The king's robes"], ["옛날 활과 화살이요", "Old bows and arrows"]],
        [["왜 창살 너머로만 봐요?", "Why can we only look through bars?"], ["오래된 목판을 지키려고요", "To protect the old blocks"], ["안에 사람이 살아서요", "Someone lives inside"], ["입장료를 안 내서요", "We didn't pay admission"]],
        [["저 목판, 진짜 옛날 그대로예요?", "Are those blocks the original ones?"], ["1907년에 불타서 1929년에 다시 새겼대요", "They burned in 1907 and were recarved in 1929"], ["작년에 3D 프린터로 만들었어요", "3D printed last year"], ["한 번도 손댄 적 없어요", "Never touched at all"]]
      ] },
    { id: "deokpo", ic: "🪷", n: ["덕포루와 연못", "Deokporu and the pond"],
      plaque: ["덕포루는 연못을 내려다보는 쉼터. 우암은 송시열의 호다. 공원은 입장료, 주차비 없이 일 년 내내 연다.", "Deokporu is a rest pavilion over the pond. Uam is Song Si-yeol's pen name. The park is open all year with free admission and parking."],
      qs: [
        [["'우암'이 무슨 뜻이에요?", "What does 'Uam' mean?"], ["송시열의 호예요", "Song Si-yeol's pen name"], ["비 오는 바위라는 동네 이름이에요", "A neighborhood called rainy rock"], ["연못 이름이에요", "The pond's name"]],
        [["여기 들어올 때 돈 내요?", "Do we pay to get in?"], ["입장료도 주차비도 없어요", "No admission, no parking fee"], ["어른 만 원이에요", "Ten thousand won per adult"], ["학생증 있으면만 공짜예요", "Free only with a student ID"]],
        [["저 정자에서 뭐 해요?", "What's that pavilion for?"], ["연못 보면서 쉬어 가요", "Resting while looking at the pond"], ["옛날에 세금을 걷었어요", "Collecting taxes, long ago"], ["밤에 불꽃놀이를 쏴요", "Launching fireworks at night"]]
      ] }
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const openNow = () => ANY || (h() >= 9 && h() < 17);
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.uam_rubbing) K.bag.ITEMS.uam_rubbing = { ic: "📜", n: ["목판 탁본", "Woodblock rubbing"], price: 0, buff: 10, d: ["우암사적공원 관리 선생님이 준 탁본 한 장. 보면 10분 동안 XP +10%", "A rubbing from the Uam park caretaker. +10% XP for 10 min"] }; };
    setTimeout(reg, 0);
    let R = null, dialog = null;
    function start(mate) {
      if (R || S.day === d() || !near() || !openNow()) return null;
      const g = GROUPS[mix("ug" + d()) % GROUPS.length];
      const stops = STOPS.map((s, i) => {
        const q = s.qs[mix(d() + ":" + s.id) % s.qs.length], opts = [1, 2, 3].map(k => ({ t: q[k], ok: k === 1, k }));
        opts.sort((a, b) => mix(d() + s.id + a.k) - mix(d() + s.id + b.k));
        return { i, q: q[0], opts, read: false, gone: -1 };
      });
      R = { g, stops, at: 0, right: 0, heart: 3, mate: mate && friends().includes(mate) ? mate : null, hintUsed: false, done: false, log: [] };
      S.day = d(); save(); return R;
    }
    function plaque() {
      if (!R || R.done) return null; const st = R.stops[R.at]; if (st.read) return st;
      st.read = true; R.heart = Math.max(0, R.heart - 1); K.clock?.advance?.(5); return st;
    }
    function hint() {
      if (!R || R.done || !R.mate || R.hintUsed) return null; const st = R.stops[R.at];
      const j = st.opts.findIndex(o => !o.ok); if (j < 0) return null;
      st.gone = j; R.hintUsed = true; return st;
    }
    function answer(i) {
      if (!R || R.done) return null; const st = R.stops[R.at], o = st.opts[i];
      if (!o || i === st.gone) return null;
      if (o.ok) R.right++; else R.heart = Math.max(0, R.heart - 1);
      R.log.push(o.ok); R.at++; K.clock?.advance?.(15);
      if (R.at >= R.stops.length) return finish(o.ok);
      return { ok: o.ok };
    }
    function finish(last) {
      const r = R; r.done = true; R = null; S.n++;
      const good = r.right >= 2 && r.heart > 0, perfect = r.right === 3 && r.heart === 3;
      if (good) S.good++; if (perfect) S.perfect++;
      const rub = good && S.good >= 3 && !S.rubbing; if (rub) S.rubbing = 1; save(); reg();
      const xp = 40 + r.right * 15 + (perfect ? 20 : 0);
      K.rpg?.addXP?.(xp, L("우암사적공원 해설", "Uam park guiding"));
      if (rub) K.bag?.add?.("uam_rubbing", 1);
      if (r.mate) K.bonds?.add?.(r.mate, 3, "uam");
      K.life?.add?.("social", 8);
      K.emit("uamTour", { ok: good, right: r.right, group: r.g.id, mate: r.mate, n: S.n, good: S.good });
      return { ok: last, end: true, good, perfect, rub, xp, right: r.right, heart: r.heart, g: r.g, mate: r.mate };
    }
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "uam"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🏯 우암사적공원 해설 봉사", "🏯 Volunteer guide at Uam Historic Park"));
    const hearts = () => "❤️".repeat(R.heart) + "🤍".repeat(3 - R.heart);
    function stopView(last) {
      const st = R.stops[R.at], s = STOPS[st.i];
      const parts = [title(), el("p", "sub", L(`${R.at + 1}/3 ${s.ic} ${P(s.n)}, 맞힌 답 ${R.right}, 인내심 `, `${R.at + 1}/3 ${s.ic} ${P(s.n)}, right ${R.right}, patience `) + hearts())];
      if (last) parts.push(el("p", "say", last));
      parts.push(el("p", null, `${R.g.ic} "${P(st.q)}"`));
      if (st.read) { const pq = el("p", "sub", "🪧 " + P(s.plaque)); pq.id = "uam-plaque"; parts.push(pq); }
      const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:6px";
      st.opts.forEach((o, i) => { if (i === st.gone) return; const b = btn(P(o.t), () => { const r = answer(i); if (!r) return; if (r.end) return endView(r); stopView(r.ok ? L("방문객들이 고개를 끄덕인다.", "The visitors nod along.") : L("뒤에서 누가 안내판을 읽더니 \"어? 여기엔 다르게 써 있는데요\"", "Someone in back reads the sign. \"Huh? It says something else here.\"")); }); b.dataset.a = i; b.style.textAlign = "left"; box.append(b); });
      parts.push(box);
      const row = el("div"); row.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;margin-top:8px";
      if (!st.read) { const b = btn(L("🪧 안내판 읽기 (인내심 -1)", "🪧 Read the sign (patience -1)"), () => { plaque(); stopView(L("\"…선생님도 지금 읽으시는 거죠?\"", "\"...You're reading that just now too, aren't you?\"")); }); b.id = "uam-read"; row.append(b); }
      if (R.mate && !R.hintUsed) { const b = btn(L(`🤫 ${nm(R.mate)}에게 귓속말`, `🤫 Whisper to ${nm(R.mate)}`), () => { hint(); stopView(L(`${nm(R.mate)}: "그건 아닌 것 같아" (하나 지움)`, `${nm(R.mate)}: "Not that one, I think" (one removed)`)); }); b.id = "uam-hint"; row.append(b); }
      parts.push(row); frame(parts);
    }
    function endView(r) {
      const h3 = el("h3", null, r.perfect ? L("🌟 박수가 터졌다", "🌟 A round of applause") : r.good ? L("🏯 해설 끝, 잘했어요", "🏯 Tour done, nicely") : L("😅 해설 끝, 다음엔 더 잘할 거야", "😅 Tour done, next time will go better")); h3.id = "uam-done";
      const parts = [title(), h3, el("p", null, L(`${r.g.n[0]} 앞에서 세 곳을 돌았다. 맞힌 답 ${r.right}/3.`, `You led ${r.g.n[1]} around three spots. ${r.right}/3 right.`))];
      if (r.g.id === "family" && r.good) parts.push(el("p", "say", L("아이: \"선생님 여기서 일해요? 나도 커서 할래요.\"", "The kid: \"Do you work here? I want to when I grow up.\"")));
      if (r.g.id === "photo") parts.push(el("p", "say", L("어르신들이 찍은 연못 사진에 나도 조그맣게 들어갔다.", "You ended up small in the corner of the seniors' pond photos.")));
      if (r.mate) parts.push(el("p", null, L(`${nm(r.mate)}: "너 이런 거 잘하네. 다음에 또 불러."`, `${nm(r.mate)}: "You're good at this. Call me next time too."`)));
      if (r.rub) parts.push(el("p", "say", L("관리 선생님: \"세 번이나 잘해 줬네. 이건 장판각 목판에서 뜬 탁본이야, 기념으로 가져가.\"", "Caretaker: \"Three good tours. Here's a rubbing from the Jangpangak blocks, a keepsake.\"")));
      parts.push(el("p", "sub", `XP +${r.xp}`));
      frame(parts);
    }
    function open() {
      if (R) return stopView();
      const parts = [title()];
      if (S.day === d()) { parts.push(el("p", null, L("오늘 해설은 끝냈어요. 내일 또 와요.", "You've guided today. Come back tomorrow."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 동네, 가양동 우암사적공원이에요. 버스로 가요.`, `It's Uam Historic Park in Gayang-dong, ${pname()}. Take a bus.`))); return frame(parts); }
      if (!openNow()) { parts.push(el("p", null, L("해설 봉사는 9시부터 17시까지예요.", "Guide shifts run 9:00 to 17:00."))); return frame(parts); }
      const g = GROUPS[mix("ug" + d()) % GROUPS.length];
      parts.push(el("p", null, S.n ? L("관리 선생님: \"왔구나. 오늘 손님은 " + g.n[0] + ".\"", "Caretaker: \"You're here. Today's visitors are " + g.n[1] + ".\"") : L("관리 선생님: \"해설 봉사 왔다고? 마침 손님이 있어. " + g.n[0] + ". 모르는 건 안내판 봐도 되는데, 손님들이 기다리는 건 싫어하더라.\"", "Caretaker: \"Here to volunteer? Perfect timing. We have " + g.n[1] + ". You can check the signs, but visitors don't love waiting.\"")));
      parts.push(el("p", "sub", `${g.ic} ${P(g.hi)}`));
      const go = btn(L("🏯 혼자 안내하기", "🏯 Guide alone"), () => { if (start()) stopView(); }); go.id = "uam-go"; parts.push(go);
      const fs = friends();
      if (fs.length) {
        parts.push(el("p", "sub", L("친구와 같이 가면 한 번 귓속말로 도와줘요.", "A friend can whisper help once.")));
        const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of fs.slice(0, 6)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { if (start(id)) stopView(); }); b.dataset.mate = id; box.append(b); }
        parts.push(box);
      }
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => R && !R.done ? { ic: "🏯", color: "#7b5e3b", t: L("우암사적공원 해설 중", "Guiding at Uam park"), m: `${Math.min(R.at + 1, 3)}/3`, go: () => open() } : null);
    K.uam = { open, start, answer, plaque, hint, get state() { return S; }, get cur() { return R; } };
  });
})();
