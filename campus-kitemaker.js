/* campus-kitemaker.js: 🪁 연 할아버지. 유등천 둔치 정자에서 방패연을 만드는 박 할아버지(지어낸 인물)과 대나무 고르기부터 뿌리공원에서 띄우기까지 함께하는 시내 이야기 다섯 장.
   - 버스로 중구 남쪽(junggu-south)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 정자, 2장 대나무, 3장 방패연 구멍, 4장 그림, 5장 띄우기.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 shield_kite(내가 그린 방패연, 버프).
   이벤트 kiteMaker {step, good, done, warm}
   API: KRPG.kiteMaker = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.kitemaker.v1"  끄기 ?kitemaker=0, 시험 ?kitemakerany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]kitemaker=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.kitemaker.v1", ANY = /[?&]kitemakerany=1\b/.test(location.search), PLACE = "junggu-south";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["유등천 둔치 정자. 할아버지 한 분이 대나무를 칼로 가늘게 깎고 있다. 옆에 한지와 실타래. 꼬마 둘이 구경하다 지루해서 간다.", "A pavilion on the Yudeungcheon riverbank. A grandpa is shaving bamboo into thin strips with a knife. Hanji paper and a spool of string beside them. Two kids watch, get bored, and leave."],
      [[["\"연 만드세요?\"", "\"Making a kite?\""], 1, ["\"방패연. 요즘 애들은 사서 날리지.\" 연 할아버지가 깎던 대나무를 보여 준다. 머리카락처럼 가늘다.", "\"A shield kite. Kids these days just buy them.\" Old Grandpa Park shows you the bamboo. Thin as hair."]],
       [["가 버린 꼬마들을 불러온다", "Call the kids back"], 1, ["꼬마들이 다시 온다. 할아버지가 대나무 하나씩 쥐여 준다. \"살살, 손 베인다.\"", "The kids come back. Grandpa Park hands each a strip. \"Gently, it's sharp.\""]],
       [["둔치 산책을 계속한다", "Keep walking along the river"], 0, ["사각사각 대나무 깎는 소리가 뒤에 남는다.", "The scrape of bamboo stays behind you."]]]],
    [["\"연은 뼈대가 반이야.\" 할아버지가 대나무 세 가닥을 내민다. 하나는 너무 두껍고, 하나는 휘었고, 하나는 고르다.", "\"Half a kite is its frame.\" Grandpa Park offers three strips: one too thick, one warped, one even."],
      [[["고른 것을 집는다", "Pick the even one"], 1, ["\"눈이 있구먼.\" 할아버지가 고개를 끄덕인다.", "\"You've got an eye.\" Grandpa Park nods."]],
       [["두꺼운 게 튼튼하겠다고 한다", "Say the thick one looks sturdy"], 0, ["\"튼튼한 연은 안 떠.\" 할아버지가 껄껄 웃는다.", "\"A sturdy kite won't fly.\" Grandpa Park laughs."]],
       [["셋을 불빛에 비춰 보고 고른다", "Hold all three to the light first"], 1, ["결이 곧게 보이는 걸 고른다. 할아버지가 \"옛날 우리 아버지도 그렇게 했어\" 한다.", "You pick the one with straight grain. \"My father used to do that too,\" Grandpa Park says."]]]],
    [["한지를 붙일 차례. 할아버지가 묻는다. \"방패연 가운데 구멍, 왜 뚫는 줄 알아?\"", "Time to paste the hanji. \"Know why a shield kite has a hole in the middle?\""],
      [[["\"바람이 빠져나가서 덜 흔들리게요.\"", "\"So wind passes through and it wobbles less.\""], 1, ["\"공부한 티가 나는구먼.\" 할아버지가 구멍을 동그랗게 오려 낸다.", "\"You can tell who's been studying.\" Grandpa Park cuts the circle out neatly."]],
       [["\"멋있어 보이려고요?\"", "\"To look cool?\""], 0, ["\"그것도 맞아.\" 할아버지가 웃는다. \"근데 진짜 이유는 바람이야.\"", "\"That too.\" Grandpa Park laughs. \"But really, it's the wind.\""]],
       [["모르겠다고 솔직히 말한다", "Admit you don't know"], 1, ["\"바람 길이야. 막으면 연이 미쳐.\" 할아버지가 손가락으로 구멍 사이로 바람을 그린다.", "\"It's a wind path. Block it and the kite goes wild.\" Grandpa Park traces the air through the hole with a finger."]]]],
    [["연이 완성됐다. 할아버지가 붓을 내민다. \"연에 뭐 하나 그려. 연은 그린 사람 마음을 싣고 가는 거야.\"", "The kite is finished. Grandpa Park hands you a brush. \"Paint something. A kite carries the painter's wish.\""],
      [[["고향 집 지붕을 그린다", "Paint your hometown roof"], 1, ["할아버지가 한참 본다. \"높이 날면 거기까지 보이겠지.\"", "Grandpa Park looks for a while. \"Fly it high and they'll see it from there.\""]],
       [["학교 로고를 크게 그린다", "Paint the school logo big"], 0, ["\"홍보용이구먼.\" 할아버지가 피식 웃는다.", "\"An advertisement, eh.\" Grandpa Park snorts."]],
       [["꼬마들에게 하나씩 그리게 한다", "Let the kids each paint something"], 1, ["공룡, 해, 엄마 얼굴. 연이 시끌벅적해진다. 할아버지가 제일 좋아한다.", "A dinosaur, a sun, a mom's face. The kite gets crowded. Grandpa Park likes that best."]]]],
    [["바람 좋은 오후, 뿌리공원 풀밭. 할아버지가 얼레를 내민다. \"네가 띄워 봐.\"", "A windy afternoon on the Ppuri Park lawn. Grandpa Park holds out the reel. \"You launch it.\""],
      [[["바람을 등지고 실을 조금씩 푼다", "Back to the wind, let out the string bit by bit"], 1, ["연이 휘청이다가 한 번에 솟는다. 꼬마들이 소리를 지른다. 할아버지가 얼레 잡은 내 손등을 툭 친다. \"됐다.\"", "The kite wobbles, then shoots up. The kids shriek. Grandpa Park taps the back of your hand on the reel. \"That's it.\""]],
       [["냅다 달린다", "Just run for it"], 0, ["연이 땅에 끌리다 겨우 뜬다. 할아버지가 \"연은 달리기로 뜨는 게 아니야\" 하면서도 박수를 친다.", "The kite drags, then barely lifts. \"Kites don't fly by running,\" Grandpa Park says, but claps anyway."]],
       [["할아버지께 먼저 띄워 달라고 한다", "Ask them to launch it first"], 1, ["할아버지 손에서 연이 쑥 오른다. 그리고 얼레를 내게 넘긴다. 실이 팽팽하게 손에 감긴다.", "It rises smoothly from their hands. Then Grandpa Park passes you the reel. The string pulls taut in your grip."]]]]
  ];
  const N = STEPS.length;
  let S = { step: 0, warm: 0, day: -1, ready: false, done: 0, friend: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.shield_kite) K.bag.ITEMS.shield_kite = { ic: "🪁", n: ["내가 그린 방패연", "My painted shield kite"], price: 0, buff: 10, d: ["박 할아버지와 만든 방패연. 들고 있으면 10분 동안 XP +10%.", "The shield kite you made with Grandpa Park. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("tw:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("kite:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪁 유등천 둔치 정자에서 사각사각 대나무 깎는 소리가 난다.", "🪁 The scrape of bamboo carving drifts from a pavilion on the Yudeungcheon."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "kitemaker"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("shield_kite", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("연 할아버지", "The kite maker"));
      if (good) K.life?.add?.("social", 8);
      K.emit("kiteMaker", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪁", color: "#c48a3a", t: L("연 할아버지", "The kite maker"), m: L(`${S.step + 1}/${N}장, 중구 남쪽`, `Chapter ${S.step + 1}/${N}, Southern Jung-gu`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "kitemaker"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🪁 연 할아버지", "🪁 The kite maker"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("바람 부는 날 유등천 하늘에 방패연이 몇 개 떠 있다. 하나엔 공룡이 그려져 있다.", "On windy days a few shield kites hang over the Yudeungcheon. One has a dinosaur on it."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 중구 남쪽에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to southern Jung-gu and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("kmO:" + S.step + a) - mix("kmO:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "kitemaker-done";
            p.append(el("p", null, res.gift ? L("해 질 무렵 연을 감자 할아버지가 연을 내 품에 안긴다. \"이건 네 거야. 바람 좋은 날 꼭 띄워.\"", "At sunset, after reeling it in, Grandpa Park places the kite in your arms. \"It's yours. Fly it on windy days.\"") : L("할아버지가 얼레를 감으며 손을 흔든다. 정자엔 대나무가 또 한 묶음 놓여 있다.", "Grandpa Park waves while winding the reel. Another bundle of bamboo waits in the pavilion.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.kiteMaker = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
