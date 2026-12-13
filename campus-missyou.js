/* campus-missyou.js: 📵 요즘 뜸한 친구. 친한 사이 이상인 친구와 열이틀 넘게 직접 함께한 일이 없으면 그 친구가 먼저 연락한다.
   - 직접 함께한 일 = 우정 점수가 오른 일 가운데 문자, 친구 스토리, 교환일기, 이 모듈이 아닌 것(같이 놀기, 선물, 나들이 등)과 직접 말 걸기(specialTalk), 부탁(specialQuest).
   - 연락이 오면 답 셋: 이번 주에 밥 먹자(약속, 닷새 안에 그 친구와 뭐든 같이 하면 +5, 못 지키면 -2), 지금 전화하기(+3, 기운 -10), 곧 볼게(+1).
   - 한 번에 한 친구만. 같은 친구는 서른 날에 한 번까지. 첫 판정은 처음 본 날부터 센다.
   이벤트 missYou {id}, missYouReply {id, how}, missYouKept {id, kept}
   API: KRPG.missYou = {open(), check(), reply(how), state}  저장 "kaist.missyou.v1"  끄기 ?missyou=0, 시험 ?missyounow=1(기준 날 0) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]missyou=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.missyou.v1", NOW = /[?&]missyounow=1\b/.test(location.search);
  const GAP = NOW ? 0 : 12, PROMISE = 5, AGAIN = 30;
  const REMOTE = new Set(["text", "feed", "diary", "missyou", "textHelp"]);
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const OPEN = [
    ["요즘 많이 바쁘지? 얼굴 본 지 진짜 오래됐다.", "Busy lately? It's been ages since I saw your face."],
    ["혹시 나 뭐 서운하게 한 거 있어? 아님 다행이고.", "Did I do something to upset you? If not, good."],
    ["지나가다 네가 좋아하는 가게 봤어. 생각나서 연락해 봄.", "Walked past that place you like and thought of you."]
  ];
  const HOW = {
    meal: [["🍚 미안, 이번 주에 밥 먹자", "🍚 Sorry, let's eat this week"], ["\"약속이다? 이번엔 진짜 잡는다.\"", "\"It's a promise? I'm holding you to it this time.\""]],
    call: [["📞 지금 전화하기", "📞 Call right now"], ["한 시간 넘게 통화했다. 끊고 나니 목이 다 쉬었다.", "You talked for over an hour. Your voice was hoarse after."]],
    later: [["🙏 요즘 정신없었어, 곧 볼게", "🙏 It's been hectic, see you soon"], ["\"응응, 무리하지 말고.\" 짧은 답이 왔다.", "\"Okay, don't overdo it.\" A short reply came back."]]
  };
  let S = { seen: {}, asked: {}, cur: null, kept: 0, broke: 0, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const close = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);

    // 직접 말을 걸거나 부탁을 들어준 것도 만난 것으로 친다(우정 점수가 안 올라도)
    const met = e => { if (!e?.id) return; S.seen[e.id] = d(); const c = S.cur; if (c && c.id === e.id && !c.how) { S.cur = null; } save(); };
    K.on("specialTalk", met); K.on("specialQuest", met);
    K.on("bondPts", e => {
      if (!e?.id || !(e.n > 0) || REMOTE.has(e.why)) return;
      S.seen[e.id] = d();
      const c = S.cur;
      if (c && c.id === e.id && c.promise && !c.settled) { c.settled = 1; S.kept++; S.cur = null; save(); K.bonds?.add?.(e.id, 5, "missyou"); K.toast?.(`🍚 ${emo(e.id)} ${nm(e.id)}: ` + L("\"약속 지켰네. 역시 너다.\" 우정 +5", "\"You kept your word. That's so you.\" +5 friendship"), true); K.emit("missYouKept", { id: e.id, kept: true }); return; }
      save();
    });

    function check() {
      if (h() < 9 || h() >= 22) return null;
      const c = S.cur;
      if (c) {
        if (c.promise && d() > c.until) { S.cur = null; S.broke++; save(); K.bonds?.add?.(c.id, -2, "missyou"); K.toast?.(`📵 ${emo(c.id)} ${nm(c.id)}: ` + L("\"이번 주도 지나갔네. 괜찮아, 다음에 보자.\"", "\"Another week gone. It's fine, maybe next time.\""), true); K.emit("missYouKept", { id: c.id, kept: false }); }
        return null;
      }
      const today = d(), ids = close();
      for (const id of ids) if (S.seen[id] == null) S.seen[id] = today;
      const cand = ids.filter(id => !K.abroad?.away?.(id) && today - S.seen[id] >= GAP && (S.asked[id] == null || today - S.asked[id] >= AGAIN));
      if (!cand.length) { save(); return null; }
      cand.sort((a, b) => (S.seen[a] - S.seen[b]) || (mix(today + ":" + a) - mix(today + ":" + b)));
      const id = cand[0];
      S.cur = { id, day: today, line: mix(today + ":miss:" + id) % OPEN.length }; S.asked[id] = today; S.n++; save();
      K.toast?.(`📵 ${emo(id)} ${nm(id)}: "${P(OPEN[S.cur.line])}"`, true);
      K.emit("missYou", { id });
      return S.cur;
    }
    function reply(how) {
      const c = S.cur; if (!c || c.how || !HOW[how]) return null;
      c.how = how;
      if (how === "meal") { c.promise = 1; c.until = d() + PROMISE; }
      else { S.cur = null; K.bonds?.add?.(c.id, how === "call" ? 3 : 1, "missyou"); if (how === "call") { K.life?.add?.("energy", -10); K.life?.add?.("social", 15); K.clock?.advance?.(60); } }
      save();
      K.emit("missYouReply", { id: c.id, how });
      return { id: c.id, how };
    }
    let lastCheck = -1;
    K.onFrame?.(() => { const t = d() * 100 + h(); if (t === lastCheck) return; lastCheck = t; check(); });

    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null;
      if (!c.how) return { ic: "📵", color: "#adb5bd", t: L(`${nm(c.id)}에게서 연락이 왔어요`, `A message from ${nm(c.id)}`), m: L("답장하기", "Reply"), go: () => open() };
      return { ic: "🍚", color: "#adb5bd", t: L(`${nm(c.id)}, 밥 약속`, `Meal promise with ${nm(c.id)}`), m: L(`${Math.max(0, c.until - d())}일 안에 같이 뭐든 하기`, `Do anything together within ${Math.max(0, c.until - d())} day(s)`), later: true };
    });

    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "missyou"; document.body.append(dialog); }
      const parts = [el("h2", null, L("📵 요즘 뜸한 친구", "📵 Drifting apart"))], c = S.cur;
      if (last) parts.push(last);
      else if (!c) parts.push(el("p", null, L(`한동안 못 본 친구가 먼저 연락해 오면 여기서 답해요. 지킨 약속 ${S.kept}, 못 지킨 약속 ${S.broke}`, `When a friend you haven't seen in a while reaches out, reply here. Promises kept ${S.kept}, broken ${S.broke}`)));
      else if (c.how) parts.push(el("p", null, L(`${nm(c.id)}와 밥 약속. ${Math.max(0, c.until - d())}일 안에 같이 뭐든 해요.`, `Meal promise with ${nm(c.id)}. Do anything together within ${Math.max(0, c.until - d())} day(s).`)));
      else {
        parts.push(el("p", "say", `${emo(c.id)} ${nm(c.id)}: "${P(OPEN[c.line])}"`));
        const keys = Object.keys(HOW), sh = mix(d() + ":missord") % 3;
        for (let j = 0; j < 3; j++) { const k = keys[(j + sh) % 3]; const b = btn(P(HOW[k][0]), () => { const r = reply(k); if (!r) return; const p = el("p", "say", P(HOW[k][1])); p.id = "missyou-done"; open(p); }); b.dataset.how = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.missYou = { open, check, reply, get state() { return S; } };
  });
})();
