/* campus-parentsday.js: 💐 어버이날 안부. 게임 달력 5월 7~8일, 어디서나(목표판, 📱). 한 해에 한 번.
   - 마음 전할 방법 하나: 카네이션 꽃바구니 택배(15,000원), 손편지(30분), 영상통화.
   - 편지나 통화에 넣을 이야기 하나. 부모님이 대전에 다녀가신 적 있으면 '대전역에서 같이 걸은 날' 이야기가 더 생기고, 그걸 고르면 부모님이 더 반가워하신다.
   - 고향이 먼 친구 하나(인맥 1단계 이상)가 뭘 보내야 할지 묻는다. 같이 골라 주면 +3.
   이벤트 parentsDay {how, memory, mate, year}
   API: KRPG.parentsDay = {open(), send(how, memory, mate), today(), HOWS, state}  저장 "kaist.parentsday.v1"  끄기 ?parentsday=0, 시험 ?pdayany=1(날짜 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]parentsday=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.parentsday.v1", ANY = /[?&]pdayany=1\b/.test(location.search);
  // 방법: [아이콘, 이름, 값, 걸리는 분, 부모님 답]
  const HOWS = {
    basket: ["💐", ["카네이션 꽃바구니 택배", "Carnation basket by courier"], 15000, 0, ["엄마: \"꽃이 왔네! 현관에 뒀더니 아빠가 자꾸 들여다본다.\"", "Mom: \"The flowers came! Dad keeps peeking at them in the hallway.\""]],
    letter: ["✉️", ["손편지", "Handwritten letter"], 0, 30, ["아빠: \"편지 잘 받았다. 글씨는 여전하더라. 냉장고에 붙여 놨다.\"", "Dad: \"Got your letter. Handwriting's the same as ever. It's on the fridge.\""]],
    call: ["📱", ["영상통화", "Video call"], 0, 0, ["엄마: \"얼굴 보니까 됐다. 밥은 잘 먹고 다니지?\"", "Mom: \"Seeing your face is enough. You're eating properly, right?\""]]
  };
  // 이야기: [이름, 글, 부모님 덧말]
  const MEMS = {
    food: [["학식 메뉴 이야기", "Cafeteria menu stories"], ["학식 돈가스가 엄마 거보다 얇다고 썼다.", "Wrote that the cafeteria pork cutlet is thinner than Mom's."], ["\"방학에 두꺼운 거 해 줄게.\"", "\"I'll make you a thick one over break.\""]],
    friends: [["새로 사귄 친구들", "New friends"], ["친구들 이름을 하나씩 적고, 다들 잘해 준다고 썼다.", "Listed your friends by name and said they're all kind to you."], ["\"좋은 친구들이구나. 한번 데려와.\"", "\"Sounds like good friends. Bring them home sometime.\""]],
    sorry: [["걱정 끼쳐 죄송한 것", "Sorry for the worry"], ["연락 자주 못 해서 미안하다고 썼다.", "Apologized for not calling often."], ["\"바쁜 게 좋은 거지. 그래도 가끔은 해.\"", "\"Busy is good. Still, call sometimes.\""]],
    daejeon: [["대전역에서 같이 걸은 날", "The day we walked around Daejeon Station"], ["부모님이 대전에 오셨던 날 같이 걸은 길을 썼다.", "Wrote about the streets you walked together when they visited Daejeon."], ["\"그날 참 좋았다. 다음 학기에 또 가마.\"", "\"That was a lovely day. We'll come again next semester.\""]]
  };
  let S = { years: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { years: o.years || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || { year: 2026, month: 3, date: 2 };
    const year = () => cal().year;
    const today = () => ANY || (cal().month === 5 && (cal().date === 7 || cal().date === 8));
    const done = () => !!S.years[year()];
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const visited = () => (K.parents?.state?.n || 0) > 0;
    const mems = () => Object.keys(MEMS).filter(k => k !== "daejeon" || visited());
    const mateOf = () => { const fs = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id); return fs.length ? fs[mix("pday:" + year()) % fs.length] : null; };
    function send(how, memory, mate) {
      if (!today() || done() || !HOWS[how] || !MEMS[memory] || (memory === "daejeon" && !visited())) return null;
      const H = HOWS[how];
      if (H[2] && !(K.wallet?.spend?.(H[2], L("어버이날 꽃바구니", "Parents' Day flowers")) ?? true)) return { ok: false, why: "money" };
      if (H[3]) K.clock?.advance?.(H[3]);
      const m = mateOf(), helped = !!(mate && m && mate === m);
      if (helped) K.bonds?.add?.(m, 3, "parentsDay");
      S.years[year()] = { how, memory, mate: helped ? m : null }; save();
      K.life?.add?.("social", 10); K.life?.add?.("fun", 5);
      K.rpg?.addXP?.(40 + (memory === "daejeon" ? 20 : 0) + (helped ? 10 : 0), L("어버이날", "Parents' Day"));
      K.emit("parentsDay", { how, memory, mate: helped ? m : null, year: year() });
      return { ok: true, reply: H[4], add: MEMS[memory][2], mate: helped ? m : null };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!today() || done()) return null;
      return { ic: "💐", color: "#ef476f", t: L("어버이날, 집에 안부 전하기", "Parents' Day: send love home"), m: L("꽃, 편지, 영상통화 가운데 하나", "Flowers, a letter, or a video call"), go: () => open() };
    });
    // 화면
    let dialog = null, pick = { how: null, memory: null, mate: false };
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "parentsday"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const say = t => el("p", "say", t);
    function open(last) {
      const parts = [el("h2", null, L("💐 어버이날", "💐 Parents' Day"))];
      if (last) { parts.push(last); return frame(parts); }
      if (done()) { const y = S.years[year()]; parts.push(el("p", null, L(`올해는 이렇게 마음을 전했어요: ${P(HOWS[y.how][1])}.`, `This year you sent: ${P(HOWS[y.how][1])}.`))); return frame(parts); }
      if (!today()) { parts.push(el("p", null, L("어버이날(5월 8일) 즈음에 다시 열어요.", "Open this again around Parents' Day (May 8)."))); return frame(parts); }
      parts.push(el("p", null, L("5월 8일 어버이날. 기숙사 창밖으로 카네이션 파는 트럭이 지나간다.", "May 8, Parents' Day. A truck selling carnations rolls past the dorm window.")));
      parts.push(el("p", "sub", L("① 어떻게 전할까?", "① How will you send it?")));
      for (const k of Object.keys(HOWS)) { const H = HOWS[k]; const b = btn(`${pick.how === k ? "✅ " : ""}${H[0]} ${P(H[1])}${H[2] ? ` (${H[2].toLocaleString()}${L("원", " won")})` : ""}`, () => { pick.how = k; open(); }); b.dataset.how = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      parts.push(el("p", "sub", L("② 무슨 이야기를 할까?", "② What will you talk about?")));
      for (const k of mems()) { const M = MEMS[k]; const b = btn(`${pick.memory === k ? "✅ " : ""}${P(M[0])}`, () => { pick.memory = k; open(); }); b.dataset.mem = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      const m = mateOf();
      if (m) {
        parts.push(el("p", "sub", L(`③ ${emo(m)} ${nm(m)}에게서 문자: "고향이 멀어서 뭘 보내야 할지 모르겠어. 같이 골라 줄래?"`, `③ ${emo(m)} ${nm(m)} texts: "Home's far and I don't know what to send. Help me pick?"`)));
        const b = btn(`${pick.mate ? "✅ " : ""}${L("같이 골라 주기", "Help them choose")}`, () => { pick.mate = !pick.mate; open(); }); b.dataset.mate = "1"; parts.push(b);
      }
      const go = btn(L("💌 보내기", "💌 Send"), () => {
        if (!pick.how || !pick.memory) return;
        const r = send(pick.how, pick.memory, pick.mate ? m : null);
        if (!r) return;
        if (!r.ok) return open(say(L("지갑이 가벼워요. 다른 방법을 골라요.", "Your wallet's too light. Pick another way.")));
        const p = el("div"); p.id = "parentsday-done";
        p.append(el("p", "sub", P(MEMS[pick.memory][1])), say(`${P(r.reply)} ${P(r.add)}`));
        if (r.mate) p.append(el("p", "sub", L(`${nm(r.mate)}: "덕분에 우리 엄마 울었대. 좋은 뜻으로!"`, `${nm(r.mate)}: "My mom cried, apparently. In a good way!"`)));
        pick = { how: null, memory: null, mate: false };
        open(p);
      });
      go.dataset.step = "send"; go.style.cssText += ";display:block;margin-top:8px"; parts.push(go);
      frame(parts);
    }
    K.parentsDay = { open, send, today, HOWS, MEMS, mate: mateOf, get state() { return S; } };
  });
})();
