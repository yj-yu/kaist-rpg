/* campus-lend.js: 🤲 빌려주기. 엿새쯤마다 친구(우정 1단계 이상) 하나가 물건을 빌려 달라고 한다: 필기 노트, 보조 배터리, 우산, 공학용 계산기, 면접 정장, 캠핑 의자.
   - 빌려주면 우정 +1, 거절하면 이유를 고른다(솔직하게 0, 핑계 대면 친구가 나중에 알아채 -1).
   - 친구마다 성격이 정해져 있다(날짜 섞기): 꼬박꼬박(사흘 뒤 돌려줌), 깜빡(안 돌려줌, 닷새 뒤 목표판 줄), 통 큰(돌려주며 간식까지).
   - 깜빡한 친구에게는 말 거는 법을 고른다: 가볍게 농담(+1, 바로 돌려줌), 정색(돌려주지만 -1), 그냥 기다리기(이레 뒤 미안하다며 돌려줌 +2, 그동안 그 물건 없음).
   - 우산을 빌려준 사이 비가 오면 한마디 알림(기분 조금 -).
   이벤트 lend {id, item, act, how}
   API: KRPG.lend = {open(), ask(id, item), give(), refuse(how), remind(how), ITEMS, kind(id), out(), state}  저장 "kaist.lend.v1"  끄기 ?lend=0, 시험 ?lendany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lend=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.lend.v1", ANY = /[?&]lendany=1\b/.test(location.search);
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  // id, 아이콘, 이름, 부탁 말
  const ITEMS = [
    ["notes", "📓", ["필기 노트", "lecture notes"], ["지난주 수업 빠졌는데 필기 좀 빌려줄 수 있어? 사진만 찍고 줄게!", "Missed class last week. Can I borrow your notes? I'll just snap photos!"]],
    ["battery", "🔋", ["보조 배터리", "power bank"], ["폰 3퍼센트야… 보조 배터리 있어? 내일 꼭 줄게", "Phone's at 3%… got a power bank? I'll give it back tomorrow, promise"]],
    ["umbrella", "☂️", ["우산", "umbrella"], ["갑자기 비 온대. 우산 두 개 있으면 하나만 빌려줘", "They say it'll rain. If you have two umbrellas, lend me one?"]],
    ["calc", "🧮", ["공학용 계산기", "scientific calculator"], ["내일 시험인데 계산기가 고장 났어. 진짜 살려 줘", "Exam tomorrow and my calculator died. Please save me"]],
    ["suit", "👔", ["면접 정장", "interview suit"], ["다음 주 면접인데 정장이 없어. 사이즈 비슷하지 않아?", "Interview next week and no suit. Aren't we about the same size?"]],
    ["chair", "🪑", ["캠핑 의자", "camping chair"], ["주말에 갑천 가는데 캠핑 의자 하나만 빌려줄래?", "Going to the Gapcheon this weekend. Lend me a camping chair?"]]
  ];
  const KINDS = ["steady", "forget", "generous"];
  let S = { next: 3, req: null, out: [], n: 0, refused: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, out: o.out || [] }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const item = k => ITEMS.find(x => x[0] === k);
    const kind = id => KINDS[mix("lend:" + id) % 3];
    const has = k => !S.out.some(o => o.item === k);
    const emit = (id, it, act, how) => K.emit("lend", { id, item: it, act, how: how || null });
    function ask(id, it) {
      if (S.req) return null;
      const fs = friends().filter(f => !S.out.some(o => o.id === f)); if (!fs.length) return null;
      id = id && fs.includes(id) ? id : fs[mix(d() + ":lend") % fs.length];
      const free = ITEMS.filter(x => has(x[0])); if (!free.length) return null;
      it = it && has(it) && item(it) ? it : free[mix(d() + id) % free.length][0];
      S.req = { id, item: it, day: d() }; S.next = d() + 6; save();
      K.toast?.(`💬 ${nm(id)}: "${P(item(it)[3])}"`, true);
      K.refreshGoals?.(); return S.req;
    }
    function give() {
      const r = S.req; if (!r) return null;
      const k = kind(r.id), back = k === "forget" ? -1 : d() + 3;
      S.out.push({ id: r.id, item: r.item, day: d(), back, kind: k, nudged: false }); S.req = null; S.n++; save();
      K.bonds?.add?.(r.id, 1, "lend"); emit(r.id, r.item, "lend"); K.refreshGoals?.();
      return { kind: k };
    }
    function refuse(how) {
      const r = S.req; if (!r || (how !== "honest" && how !== "excuse")) return null;
      S.req = null; S.refused++; save();
      if (how === "excuse") setTimeout(() => { K.bonds?.add?.(r.id, -1, "lend"); K.toast?.(L(`💬 ${nm(r.id)}: "어제 너 ${P(item(r.item)[2])} 쓰는 거 봤는데… 뭐, 괜찮아."`, `💬 ${nm(r.id)}: "Saw you using your ${P(item(r.item)[2])} yesterday… whatever, it's fine."`), true); }, 4000);
      emit(r.id, r.item, "refuse", how); K.refreshGoals?.();
      return { how };
    }
    const late = () => S.out.find(o => o.back < 0 && !o.nudged && d() - o.day >= 5);
    function remind(how) {
      const o = S.out.find(x => x.back < 0 && d() - x.day >= 5 && !x.nudged); if (!o || !["joke", "stern", "wait"].includes(how)) return null;
      if (how === "wait") { o.nudged = true; o.back = d() + 7; o.waited = true; save(); emit(o.id, o.item, "remind", how); K.refreshGoals?.(); return { later: true }; }
      S.out = S.out.filter(x => x !== o); save();
      K.bonds?.add?.(o.id, how === "joke" ? 1 : -1, "lend");
      emit(o.id, o.item, "remind", how); emit(o.id, o.item, "return", how); K.refreshGoals?.();
      return { back: true };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 5) return; tick = 0;
      for (const o of S.out.slice()) {
        if (o.back < 0 || d() < o.back) continue;
        S.out = S.out.filter(x => x !== o); save();
        if (o.waited) { K.bonds?.add?.(o.id, 2, "lend"); K.toast?.(L(`💬 ${nm(o.id)}: "${P(item(o.item)[2])} 이제야 돌려줘서 진짜 미안해. 말 안 하고 기다려 줘서 고마워."`, `💬 ${nm(o.id)}: "So sorry I'm only now returning your ${P(item(o.item)[2])}. Thanks for not nagging."`), true); }
        else if (o.kind === "generous") { K.bag?.add?.("coffee", 1); K.toast?.(L(`💬 ${jo(nm(o.id), "이", "가")} ${P(item(o.item)[2])}에 커피 쿠폰을 붙여 돌려줬다. 가방에 아메리카노.`, `${nm(o.id)} returned your ${P(item(o.item)[2])} with a coffee attached. An Americano in your bag.`), true); }
        else K.toast?.(L(`💬 ${nm(o.id)}: "${P(item(o.item)[2])} 잘 썼어, 고마워!"`, `💬 ${nm(o.id)}: "Thanks for the ${P(item(o.item)[2])}!"`), true);
        emit(o.id, o.item, "return", o.waited ? "wait" : o.kind);
        K.refreshGoals?.();
      }
      if (!has("umbrella") && /rain/.test(K.weather?.kind || "") && S.wetDay !== d()) { S.wetDay = d(); save(); K.life?.add?.("fun", -3); K.toast?.(L("☔ 비가 온다. 우산은 지금 친구한테 있다…", "☔ It's raining. Your umbrella is at a friend's place…"), true); }
      if (!ANY && !S.req && d() >= S.next && h() >= 10 && h() < 22) ask();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.req) return { ic: "🤲", color: "#c7a46b", t: L("빌려 달래요", "Lend request"), m: L(`${nm(S.req.id)}: ${P(item(S.req.item)[2])}`, `${nm(S.req.id)}: ${P(item(S.req.item)[2])}`), go: () => open() };
      const o = late(); if (o) return { ic: "🤲", color: "#c7a46b", t: L("돌려받을 물건", "Item to get back"), m: L(`${jo(nm(o.id), "이", "가")} ${jo(P(item(o.item)[2]), "을", "를")} 잊은 듯`, `${nm(o.id)} seems to have forgotten your ${P(item(o.item)[2])}`), go: () => open(), later: true };
      return null;
    });

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lend"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🤲 빌려주기", "🤲 Lending")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opt = (parts, label, attr, v, fn) => { const b = btn(label, fn); b.dataset[attr] = v; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; parts.push(b); };
    function open(msg) {
      const parts = []; if (msg) { const p = el("div"); p.id = "lend-say"; for (const m of [].concat(msg)) p.append(el("p", "say", m)); parts.push(p); }
      if (S.req) {
        const r = S.req, it = item(r.item);
        parts.push(el("p", "say", `${nm(r.id)}: "${P(it[3])}"`));
        opt(parts, L(`${it[1]} 빌려준다`, `${it[1]} Lend it`), "act", "give", () => { give(); open(L("\"고마워! 진짜 금방 줄게.\"", "\"Thanks! I'll give it right back.\"")); });
        opt(parts, L("솔직하게 \"나도 지금 써야 해서\"", "Be honest: \"I need it myself right now\""), "act", "honest", () => { refuse("honest"); open(L("\"아 그렇구나, 괜찮아!\"", "\"Oh, okay, no worries!\"")); });
        opt(parts, L("\"집에 두고 왔어\" 하고 둘러댄다", "Make an excuse: \"Left it at home\""), "act", "excuse", () => { refuse("excuse"); open(L("\"그래? 알았어.\" 친구가 고개를 갸웃한다.", "\"Really? Okay.\" Your friend tilts their head.")); });
        return frame(parts);
      }
      const o = late();
      if (o) {
        parts.push(el("p", null, L(`${jo(nm(o.id), "이", "가")} ${P(item(o.item)[2])} 빌려 간 지 ${d() - o.day}일째. 아무 말이 없다.`, `${d() - o.day} days since ${nm(o.id)} borrowed your ${P(item(o.item)[2])}. Not a word.`)));
        opt(parts, L("\"내 " + P(item(o.item)[2]) + " 잘 지내?\" 농담처럼 묻는다", `Joke: "How's my ${P(item(o.item)[2])} doing?"`), "how", "joke", () => { remind("joke"); open(L("\"앗! 맞다! 내일 바로 줄게, 미안!\" 다음 날 정말 돌려준다.", "\"Oh no! Right! Tomorrow, sorry!\" And they actually do.")); });
        opt(parts, L("\"그거 언제 줄 거야?\" 딱 잘라 묻는다", "Ask flatly: \"When are you giving it back?\""), "how", "stern", () => { remind("stern"); open(L("돌려받긴 했는데 둘 사이 공기가 조금 차갑다.", "You get it back, but things feel a little cold.")); });
        opt(parts, L("그냥 더 기다려 본다", "Just wait a bit longer"), "how", "wait", () => { remind("wait"); open(L("말하지 않기로 한다. 당분간은 없이 지내야 한다.", "You decide not to say anything. You'll do without it for now.")); });
        return frame(parts);
      }
      if (!msg) {
        parts.push(el("p", null, S.out.length ? L("빌려준 물건:", "Lent out:") : L("친구가 빌려 달라고 하면 여기서 정해요.", "When a friend asks to borrow something, decide here.")));
        for (const x of S.out) parts.push(el("p", null, `${item(x.item)[1]} ${P(item(x.item)[2])} → ${nm(x.id)}`));
      }
      frame(parts);
    }
    K.lend = { open, ask, give, refuse, remind, ITEMS, kind, out: () => S.out.slice(), get state() { return S; } };
  });
})();
