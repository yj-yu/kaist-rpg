/* campus-misread.js: 🥶 오해 풀기. 가끔 친한 친구(우정 2단계 이상) 하나의 답장이 짧아진다. 내가 모르는 사이 서운하게 한 일이 있다.
   - 12일째부터, 지난 오해 뒤 18일 넘게 지나고, 10~21시에 셋에 하나꼴로 시작(알림과 목표판 줄). 사흘 안에 안 풀면 저절로 흐려진다(정 -1).
   - 1단계 알아보기: 다른 친구에게 묻기(원인 힌트), 직접 묻기(\"아니야, 아무것도\"라서 힌트 반쯤), 그냥 두기(힌트 없음, 하루 지남).
   - 2단계 원인 고르기: 넷 가운데 하나(단톡방 사진, 같이 가자던 곳, 한 글자 답장, 늦은 생일 축하). 틀리면 한 번 더(두 번째 틀리면 실패).
   - 3단계 풀기: 원인에 맞는 방법이면 정 +2, 아니면 +0. 실패는 -1.
   이벤트 misread {id, cause, ok, tries, how}
   API: KRPG.misread = {open(), begin(id), ask(k), guess(c), mend(k), cur(), CAUSES, state}  저장 "kaist.misread.v1"  끄기 ?misread=0, 시험 ?misreadany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]misread=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.misread.v1", ANY = /[?&]misreadany=1\b/.test(location.search);
  // 원인: [이모지, 고르는 글, 힌트, 맞는 풀기]
  const CAUSES = {
    photo: ["📷", ["단톡방에 올린 사진에서 혼자 눈 감고 나왔다", "In the photo I posted to the group chat, they were mid-blink"], ["\"그 사진 말이야, 걔만 이상하게 나왔잖아. 다들 그걸로 프로필 바꿔서…\"", "\"That photo, they were the only one who looked weird. And everyone made it their profile pic…\""], "retake"],
    place: ["📍", ["같이 가자던 가게에 다른 친구들이랑 먼저 갔다", "I went to the place we'd planned with other friends first"], ["\"너 그 가게 사진 올렸지? 걔가 거기 너랑 처음 가려고 아껴 뒀대.\"", "\"You posted pics from that place, right? They'd been saving it to go with you first.\""], "invite"],
    short: ["💬", ["긴 고민 문자에 \"ㅇㅋ\"라고만 답했다", "I replied \"k\" to their long, worried text"], ["\"걔가 길게 보낸 문자 있잖아, 답장이 두 글자였다고 좀 시무룩하더라.\"", "\"That long text they sent you? They got a two-letter reply and moped about it.\""], "call"],
    bday: ["🎂", ["생일 축하를 다음 날 저녁에 했다", "I wished them happy birthday the next evening"], ["\"생일 날 하루 종일 네 문자 기다렸대. 다음 날 와서 웃기는 했는데…\"", "\"They waited all day for your text on their birthday. Laughed when it came the next day, but…\""], "gift"]
  };
  const CK = Object.keys(CAUSES);
  const MENDS = {
    retake: ["📸", ["\"그 사진 내릴게. 우리 다시 찍자, 네가 고르는 걸로.\"", "\"I'll take that photo down. Let's retake it, and you pick the one.\""]],
    invite: ["🍽️", ["\"그 가게 이번엔 둘이 가자. 메뉴는 네가 다 골라.\"", "\"Let's go there, just us two. You pick everything on the menu.\""]],
    call: ["📞", ["문자 말고 전화를 건다. \"그때 대충 답해서 미안. 지금 다 들을게.\"", "Call instead of texting. \"Sorry I brushed you off. I'm listening now.\""]],
    gift: ["🎁", ["늦은 생일 케이크를 사 들고 찾아간다. \"하루 늦은 건 하루 더 축하하라는 거야.\"", "Show up with a belated cake. \"Being a day late means celebrating a day longer.\""]]
  };
  let S = { cur: null, last: -99, n: 0, ok: 0, tryDay: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2);
    const cur = () => S.cur;
    function begin(id) {
      if (S.cur) return null;
      const fs = friends(); const f = id ? fs.find(s => s.id === id) : fs[mix("mr:" + d()) % (fs.length || 1)];
      if (!f) return null;
      const mate = (K.specials?.list?.() || []).find(s => s.met && s.id !== f.id)?.id || null;
      S.cur = { id: f.id, cause: CK[mix("mrc:" + f.id + d()) % CK.length], day: d(), stage: 0, hint: 0, miss: [], mate };
      save();
      K.toast?.("🥶 " + L(`${jo(nm(f.id), "이", "가")} 요즘 답장이 짧다. 무슨 일 있나?`, `${nm(f.id)}'s replies have gotten short lately. Something up?`), true);
      K.refreshGoals?.();
      return S.cur;
    }
    function end(ok, how) {
      const c = S.cur; if (!c) return null;
      const gain = ok === true ? 2 : ok === false ? -1 : 0;
      if (gain) K.bonds?.add?.(c.id, gain, "misread");
      if (ok === true) { S.ok++; S.lastOk = { id: c.id, day: d(), cause: c.cause }; K.rpg?.addXP?.(50, L("오해 풀기", "Clearing up a misunderstanding")); K.life?.add?.("social", 15); }
      S.n++; S.last = d(); S.cur = null; save();
      K.emit("misread", { id: c.id, cause: c.cause, ok: ok === true, tries: c.miss.length + 1, how: how || null });
      K.refreshGoals?.();
      return { gain, id: c.id };
    }
    function ask(k) {
      const c = S.cur; if (!c || c.stage !== 0) return null;
      if (k === "wait") { if (S.tryDay === d()) return null; S.tryDay = d(); c.waited = (c.waited || 0) + 1; save(); return { waited: true }; }
      c.hint = k === "mate" && c.mate ? 2 : 1; c.stage = 1; save();
      return { hint: c.hint };
    }
    function guess(g) {
      const c = S.cur; if (!c || c.stage !== 1 || !CAUSES[g] || c.miss.includes(g)) return null;
      if (g === c.cause) { c.stage = 2; save(); return { right: true }; }
      c.miss.push(g); save();
      if (c.miss.length >= 2) return { right: false, fail: end(false) };
      return { right: false };
    }
    function mend(m) {
      const c = S.cur; if (!c || c.stage !== 2 || !MENDS[m]) return null;
      const fit = CAUSES[c.cause][3] === m;
      return { fit, res: end(fit ? true : null, m) };
    }
    // 시작과 흐려짐
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 5) return; tick = 0;
      if (S.cur) { if (!ANY && d() - S.cur.day >= 3) { const id = S.cur.id; end(false); K.toast?.("🥶 " + L(`${jo(nm(id), "과", "와")}의 어색함이 그냥 흐려졌다. 조금 멀어진 느낌.`, `The awkwardness with ${nm(id)} just faded. Feels a bit distant now.`)); } return; }
      if (ANY || d() < 12 || d() - S.last < 18 || h() < 10 || h() >= 21 || S.tryDay === d()) return;
      S.tryDay = d(); save();
      if (mix("mrs:" + d()) % 3 === 0) begin();
    });
    (K.goalHooks = K.goalHooks || []).push(() => S.cur ? { ic: "🥶", color: "#7fa7c9", t: L("오해 풀기", "Clear up a misunderstanding"), m: L(`${nm(S.cur.id)}, ${Math.max(0, 3 - (d() - S.cur.day))}일 안에`, `${nm(S.cur.id)}, within ${Math.max(0, 3 - (d() - S.cur.day))} days`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "misread"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🥶 오해 풀기", "🥶 Clearing the air")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opt = (parts, label, data, fn) => { const b = btn(label, fn); b.dataset[data[0]] = data[1]; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal;max-width:100%"; parts.push(b); };
    function open(msg) {
      const parts = []; if (msg) { const p = el("div"); p.id = "misread-say"; for (const m of [].concat(msg)) p.append(el("p", "say", m)); parts.push(p); }
      const c = S.cur;
      if (!c) { if (!msg) parts.push(el("p", null, L("친구들과 별일 없이 지내고 있다.", "Things are fine with your friends."))); return frame(parts); }
      const n = nm(c.id);
      if (c.stage === 0) {
        parts.push(el("p", null, L(`${jo(n, "이", "가")} 요즘 \"응\", \"ㅋ\" 정도로만 답한다. 같이 밥 먹자는 말에도 \"바빠\". 뭔가 서운한 게 있는 것 같다.`, `${n} has been replying with just "ok" and "lol". "Busy" when you suggest lunch. Something's bothering them.`)));
        if (c.mate) opt(parts, L(`🤫 ${nm(c.mate)}에게 슬쩍 물어본다`, `🤫 Quietly ask ${nm(c.mate)}`), ["ask", "mate"], () => { ask("mate"); open(P(CAUSES[c.cause][2])); });
        opt(parts, L(`🙋 ${n}에게 직접 묻는다`, `🙋 Ask ${n} directly`), ["ask", "direct"], () => { ask("direct"); open(L(`${n}: "아니야, 아무것도. …근데 너 요즘 좀 그렇더라."`, `${n}: "Nothing, it's fine. …You've just been kind of off lately."`)); });
        opt(parts, L("⏳ 하루 기다려 본다", "⏳ Give it a day"), ["ask", "wait"], () => { const r = ask("wait"); open(r ? L("하루가 지나도 답장은 여전히 짧다.", "A day later, the replies are still short.") : L("오늘은 이미 기다려 봤다.", "You already waited today.")); });
        return frame(parts);
      }
      if (c.stage === 1) {
        parts.push(el("p", null, L(`최근에 ${jo(n, "을", "를")} 서운하게 했을 만한 일은?`, `What might have hurt ${n} lately?`)));
        if (c.miss.length) parts.push(el("p", "sub", L("그건 아니었던 것 같다. 한 번만 더 생각해 보자.", "That wasn't it. One more guess.")));
        const ord = CK.filter(k => !c.miss.includes(k)).sort((a, b) => mix("mro:" + c.day + a) - mix("mro:" + c.day + b));
        for (const k of ord) opt(parts, `${CAUSES[k][0]} ${P(CAUSES[k][1])}`, ["cause", k], () => { const r = guess(k); if (!r) return open(); open(r.right ? L("아, 그거였구나. 이제 어떻게 풀지 정하자.", "Ah, that was it. Now, how to make it right.") : r.fail ? L(`엉뚱한 이야기만 꺼냈다. ${n}: \"됐어, 그냥 넘어가자.\" 조금 멀어진 느낌.`, `You kept guessing wrong. ${n}: "Forget it, let's just move on." Feels a bit distant.`) : L(`${n}: "그건 괜찮았는데?"`, `${n}: "That was fine, though?"`)); });
        return frame(parts);
      }
      parts.push(el("p", null, L(`${n}에게 어떻게 마음을 전할까?`, `How do you make it up to ${n}?`)));
      const ord = Object.keys(MENDS).sort((a, b) => mix("mrm:" + c.day + a) - mix("mrm:" + c.day + b));
      for (const k of ord) opt(parts, `${MENDS[k][0]} ${P(MENDS[k][1])}`, ["mend", k], () => { const r = mend(k); if (!r) return open(); open(r.fit ? L(`${n}: "…알아줘서 고마워. 사실 나도 말 안 하고 삐져 있어서 미안."`, `${n}: "…Thanks for noticing. Sorry I sulked instead of saying something."`) : L(`${n}: "응, 고마워." 풀린 것 같긴 한데 뭔가 조금 어긋났다.`, `${n}: "Okay, thanks." It's mostly fine, but something didn't quite land.`)); });
      frame(parts);
    }
    K.misread = { open, begin, ask, guess, mend, cur, CAUSES, get state() { return S; } };
  });
})();
