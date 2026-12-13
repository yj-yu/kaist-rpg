/* campus-storytime.js: 🧸 작은도서관 그림책 읽어 주는 날. 시내 이야기 하나(네 장). 관평, 전민 동네(260m)에서 10~18시.
   - 시작: 동네 작은도서관 서 사서(지어낸 인물)가 토요일 그림책 시간에 읽어 줄 사람을 찾는다. 늘 오던 자원봉사자가 이사를 갔다.
   - 1장 목소리 연습: 책 속 셋(거북, 토끼, 부엉이 할머니)에게 어울리는 목소리를 고른다. 둘 이상 맞히면 통과, 아니면 내일 다시.
   - 2장 찢어진 마지막 장: 책 끝장이 찢겨 있다. 아이들이 좋아할 끝맺음을 고른다(셋 중 하나).
   - 3장 그림책 시간: 다음 토요일 10~13시. 친구를 셋까지 도우미로 부른다(온 친구마다 +3). 아이들이 끼어드는 세 순간에 대답을 고른다.
   - 4장 끝: 아이들이 그린 감사 그림(가방, 선물 가능). 시민 이야기.
   이벤트 storytimeStep {ch}, storytimeDone {ids, score}
   API: KRPG.storytime = {open(), accept(), voice(ci, vi), ending(i), read(ids, answers), CHARS, ENDINGS, KIDS, state}
   저장 "kaist.storytime.v1"  끄기 ?storytime=0, 시험 ?storytimeany=1(자리, 시각, 날짜 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]storytime=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.storytime.v1", ANY = /[?&]storytimeany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 목소리 셋. 인물마다 맞는 목소리 번호
  const VOICES = [["🐢 느리고 낮게", "🐢 Slow and low"], ["⚡ 빠르고 높게", "⚡ Fast and high"], ["🌙 천천히, 다정하게 속삭이듯", "🌙 Slow and kind, almost a whisper"]];
  const CHARS = [
    [["🐢 늘 늦는 거북", "🐢 The turtle who's always late"], ["\"나는... 천천히... 가도... 괜찮아.\"", "\"I... can go... slowly... and that's fine.\""], 0],
    [["🐇 급한 토끼", "🐇 The hasty rabbit"], ["\"빨리빨리! 해 지기 전에 다 해야 해!\"", "\"Hurry hurry! We have to finish before sunset!\""], 1],
    [["🦉 부엉이 할머니", "🦉 Grandma Owl"], ["\"얘들아, 밤은 서두르는 사람한테는 안 보여.\"", "\"Children, the night doesn't show itself to people in a hurry.\""], 2]
  ];
  // 끝맺음: [글, 맞는가]
  const ENDINGS = [
    [["토끼가 거북을 기다렸다가, 둘이 같이 부엉이 할머니 나무에서 별을 본다", "The rabbit waits for the turtle, and they watch the stars together from Grandma Owl's tree"], 1],
    [["토끼가 먼저 도착해서 거북을 놀린다", "The rabbit arrives first and teases the turtle"], 0],
    [["밤이 너무 깜깜해서 다들 길을 잃는다", "The night is so dark that everyone gets lost"], 0]
  ];
  // 아이들이 끼어드는 순간: [말, 대답 셋, 좋은 대답 번호]
  const KIDS = [
    [["👦 \"거북이는 왜 이렇게 느려요? 답답해요!\"", "👦 \"Why is the turtle so slow? It's annoying!\""],
      [["\"거북이는 천천히 가면서 길가의 꽃을 다 봐. 너는 오늘 뭐 봤어?\"", "\"The turtle sees every flower on the way. What did you see today?\""], ["\"쉿, 끝까지 들어 봐.\"", "\"Shh, just listen till the end.\""], ["\"맞아, 거북이는 좀 답답하지.\"", "\"Yeah, the turtle is kind of annoying.\""]], 0],
    [["👧 \"저 토끼 흉내 낼 수 있어요!\"", "👧 \"I can do the rabbit voice!\""],
      [["\"좋아, 다음 토끼 대사는 네가 해 줘!\"", "\"Great, you read the rabbit's next line!\""], ["\"나중에 하자, 지금은 내가 읽을게.\"", "\"Later, I'm reading right now.\""], ["\"토끼 목소리는 어려운데...\"", "\"The rabbit voice is tricky...\""]], 0],
    [["🧒 (맨 뒤에서 한 아이가 졸고 있다)", "🧒 (A kid in the back is nodding off)"],
      [["\"부엉이 할머니처럼 다 같이 '부엉' 하고 불러 볼까?\"", "\"Shall we all hoot like Grandma Owl? 'Hoo!'\""], ["못 본 척 계속 읽는다", "Pretend not to notice and keep reading"], ["\"거기, 자면 안 돼요!\"", "\"Hey, no sleeping back there!\""]], 0]
  ];
  let S = { ch: 0, ci: 0, ok: 0, day: -1, readDay: -1, ids: [], score: 0, done: 0, end: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const shuf = (n, seed) => { const o = [...Array(n).keys()], r = mix(seed); for (let i = n - 1; i > 0; i--) { const j = (r >>> (i * 3)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 6;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const openNow = () => ANY || (h() >= 10 && h() < 18);
    const ready = () => near() && openNow();
    const nextSat = () => { let k = (6 - wd() + 7) % 7; if (k === 0) k = 7; return d() + k; };
    const readNow = () => ANY || (d() === S.readDay && h() >= 10 && h() < 13);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.kids_drawing) K.bag.ITEMS.kids_drawing = { ic: "🖍️", n: ["아이들의 감사 그림", "Kids' thank-you drawing"], price: 0, buff: 10, d: ["크레파스로 그린 거북, 토끼, 그리고 나. 보면 10분 동안 XP +10%. 친구에게 줄 수도 있다.", "A crayon turtle, rabbit, and you. +10% XP for 10 min. Can be given as a gift."] }; };
    setTimeout(reg, 0);
    const step = ch => { S.ch = ch; save(); K.emit("storytimeStep", { ch }); };
    function accept() { if (S.ch !== 0 || !ready()) return false; step(1); return true; }
    function voice(ci, vi) {
      if (S.ch !== 1 || !ready() || (!ANY && S.day === d()) || ci !== S.ci || !VOICES[vi]) return null;
      const good = CHARS[ci][2] === vi; if (good) S.ok++;
      S.ci++;
      const res = { good, want: CHARS[ci][2] };
      if (S.ci >= CHARS.length) {
        res.end = true; res.pass = S.ok >= 2; S.ci = 0; S.ok = 0;
        if (res.pass) { K.rpg?.addXP?.(25, L("목소리 연습", "Voice practice")); step(2); } else { S.day = d(); save(); }
      } else save();
      return res;
    }
    function ending(i) {
      if (S.ch !== 2 || !ready() || !ENDINGS[i]) return null;
      if (!ENDINGS[i][1]) return { ok: false };
      S.end = i; S.readDay = ANY ? d() : nextSat(); K.rpg?.addXP?.(20, L("마지막 장", "The last page")); step(3); return { ok: true };
    }
    function read(ids, answers) {
      if (S.ch !== 3 || !near() || !readNow()) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 3);
      const score = KIDS.reduce((a, k, i) => a + ((answers || [])[i] === k[2] ? 1 : 0), 0);
      for (const id of ids) K.bonds?.add?.(id, 3, "storytime");
      S.ids = ids; S.score = score; S.done = 1; reg(); K.bag?.add?.("kids_drawing", 1);
      K.clock?.advance?.(120);
      K.life?.add?.("fun", 20); K.life?.add?.("energy", -10); K.life?.add?.("social", 15 + ids.length * 5);
      K.rpg?.addXP?.(70 + score * 15 + ids.length * 10, L("그림책 시간", "Storytime"));
      step(4);
      K.emit("storytimeDone", { ids, score });
      return { ids, score };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.done || S.ch === 0) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      const m = [null, L("세 인물의 목소리 연습, 10~18시", "Practice three character voices, 10:00-18:00"), L("찢어진 마지막 장 채우기, 10~18시", "Fill in the torn last page, 10:00-18:00"), L(`그림책 시간: ${Math.max(0, S.readDay - d())}일 뒤 토요일 10~13시`, `Storytime: Saturday in ${Math.max(0, S.readDay - d())} day(s), 10:00-13:00`)][S.ch];
      return q ? { ic: "🧸", color: "#f4a261", later: S.ch === 3 && !readNow(), t: L("작은도서관 그림책 시간", "Storytime at the little library"), m, x: q.x, z: q.z, place: pname() } : null;
    });
    // 화면
    let dialog = null, sel = [], ans = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "storytime"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const say = t => el("p", "say", t);
    const col = b => { b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
    function open(last) {
      const parts = [el("h2", null, L("🧸 작은도서관 그림책 시간", "🧸 Storytime at the little library"))];
      if (last) parts.push(last);
      if (S.done) { parts.push(el("p", null, L("도서관 게시판에 크레파스 그림이 붙어 있다. 거북 등에 별이 잔뜩 그려져 있다.", "A crayon drawing hangs on the library board. The turtle's shell is covered in stars."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 동네 작은도서관에서 열어요. 10~18시.`, `Open this at the little library in ${pname()}. 10:00-18:00.`))); return frame(parts); }
      if (S.ch === 3) {
        if (!readNow()) { parts.push(el("p", null, L(`그림책 시간은 ${Math.max(0, S.readDay - d())}일 뒤 토요일 10~13시예요.`, `Storytime is Saturday in ${Math.max(0, S.readDay - d())} day(s), 10:00-13:00.`))); return frame(parts); }
        parts.push(el("p", null, L("방석 위에 아이들 열두 명이 옹기종기 앉았다. 서 사서가 고개를 끄덕인다. 도와줄 친구를 셋까지 불러요.", "Twelve kids huddle on floor cushions. Librarian Seo gives you a nod. Call up to three friends to help.")));
        const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of friends().slice(0, 8)) { const on = sel.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < 3 ? [...sel, id] : sel; open(); }); b.dataset.mate = id; fb.append(b); }
        parts.push(fb);
        const i = ans.length;
        if (i < KIDS.length) {
          const k = KIDS[i];
          parts.push(el("p", "sub", L(`읽는 중 ${i + 1}/${KIDS.length}`, `Reading ${i + 1}/${KIDS.length}`)), el("p", null, P(k[0])));
          for (const j of shuf(k[1].length, `kid:${i}:${d()}`)) { const b = col(btn(P(k[1][j]), () => { ans.push(j); open(say(j === k[2] ? L("아이들 눈이 반짝인다.", "The kids' eyes light up.") : L("아이들이 잠깐 웅성거린다.", "The kids murmur for a moment."))); })); b.dataset.kid = j; parts.push(b); }
          return frame(parts);
        }
        const g = btn(L("📖 마지막 장 읽기", "📖 Read the last page"), () => { const r = read(sel, ans); if (!r) return; sel = []; ans = []; const p = el("div"); p.append(say(r.score >= 2 ? L("\"거북이랑 토끼가 같이 별을 봤대!\" 아이들이 손뼉을 친다. 한 아이가 크레파스 그림을 내민다.", "\"The turtle and rabbit watched the stars together!\" The kids clap. One holds out a crayon drawing.") : L("끝까지 다 읽었다. 몇몇은 딴짓을 했지만, 한 아이가 다가와 크레파스 그림을 내민다.", "You made it to the end. A few kids drifted off, but one walks up and hands you a crayon drawing."))); for (const id of r.ids) p.append(el("p", "sub", L(`${nm(id)}: "부엉이 소리 내다가 목 쉬었어. 그래도 또 하고 싶다."`, `${nm(id)}: "I lost my voice hooting. Still, I'd do it again."`))); p.append(el("p", "sub", L("🖍️ 아이들의 감사 그림을 가방에 넣었다.", "🖍️ Kids' thank-you drawing added to your bag."))); p.id = "storytime-done"; open(p); });
        g.dataset.step = "read"; g.style.marginTop = "6px"; parts.push(g);
        return frame(parts);
      }
      if (!openNow()) { parts.push(el("p", null, L("10~18시에 와요. 그때 도서관이 열려 있어요.", "Come 10:00-18:00, when the library is open."))); return frame(parts); }
      if (S.ch === 0) {
        parts.push(el("p", null, L("아파트 상가 2층 작은도서관. 서 사서가 그림책 한 권을 들고 한숨을 쉰다. \"토요일마다 읽어 주던 분이 이사를 가셨어요. 아이들은 벌써 기다리는데... 혹시 해 줄 수 있어요?\"", "A little library on the second floor of an apartment arcade. Librarian Seo sighs over a picture book. \"The volunteer who read every Saturday moved away. The kids are already waiting... could you do it?\"")));
        const b = btn(L("🧸 제가 읽어 볼게요", "🧸 I'll give it a try"), () => { if (accept()) open(say(L("서 사서: \"고마워요! 먼저 목소리부터 맞춰 봐요. 아이들은 목소리가 다르면 금방 알아채요.\"", "Librarian Seo: \"Thank you! Let's work on the voices first. Kids notice right away when voices don't fit.\""))); }); b.dataset.step = "accept"; parts.push(b);
      } else if (S.ch === 1) {
        if (!ANY && S.day === d()) parts.push(el("p", null, L("목이 다 쉬었다. 내일 다시 연습해요.", "Your voice is shot. Practice again tomorrow.")));
        else {
          const c = CHARS[S.ci];
          parts.push(el("p", "sub", L(`${S.ci + 1}/${CHARS.length}. 이 대사에 어울리는 목소리는?`, `${S.ci + 1}/${CHARS.length}. Which voice fits this line?`)), el("p", null, `${P(c[0])}: ${P(c[1])}`));
          for (const v of shuf(VOICES.length, `voice:${S.ci}:${d()}`)) { const b = col(btn(P(VOICES[v]), () => { const r = voice(S.ci, v); if (!r) return open(); open(say(r.end ? (r.pass ? L("서 사서: \"벌써 아이들이 웃는 소리가 들리는 것 같아요.\"", "Librarian Seo: \"I can already hear the kids laughing.\"") : L("서 사서: \"음, 인물들이 다 비슷하게 들려요. 내일 한 번 더 해요.\"", "Librarian Seo: \"Hmm, they all sound alike. One more try tomorrow.\"")) : r.good ? L("딱 그 인물 같다!", "That's exactly them!") : L(`좀 어색하다. 어울리는 건 ${P(VOICES[r.want])}.`, `A bit off. It suits: ${P(VOICES[r.want])}.`))); })); b.dataset.voice = v; parts.push(b); }
        }
      } else if (S.ch === 2) {
        parts.push(el("p", null, L("책을 넘기다 보니 마지막 장이 찢겨 나가고 없다. 서 사서: \"아이고, 끝을 지어서 읽어 줄 수밖에 없겠네요. 아이들이 좋아할 끝으로요.\"", "Flipping through, you find the last page torn out. Librarian Seo: \"Oh dear, we'll have to make up the ending. One the kids will love.\"")));
        for (const i of shuf(ENDINGS.length, "ending:" + d())) { const b = col(btn(P(ENDINGS[i][0]), () => { const r = ending(i); if (!r) return; open(say(r.ok ? L("서 사서: \"좋다! 거북이도 토끼도 다 행복하네요. 토요일에 봐요.\"", "Librarian Seo: \"Lovely! The turtle and the rabbit are both happy. See you Saturday.\"") : L("서 사서: \"음, 그러면 우는 아이가 나올 것 같은데요.\"", "Librarian Seo: \"Hmm, I think that one might make someone cry.\""))); })); b.dataset.ending = i; parts.push(b); }
      }
      frame(parts);
    }
    K.storytime = { open, accept, voice, ending, read, CHARS, ENDINGS, KIDS, VOICES, get state() { return S; } };
  });
})();
