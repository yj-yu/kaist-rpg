/* campus-boxstop.js: 🦺 박스 정거장. 은행동 골목에서 밤마다 리어카로 폐지를 모으는 구 씨 어르신(지어낸 인물)과, 어두운 찻길과 젖은 박스와 읽기 힘든 저울을 동네 가게들과 함께 바꾸는 시내 이야기 다섯 장.
   - 버스로 대흥 은행 선화(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 휘청이는 리어카, 2장 밤길, 3장 박스 정거장, 4장 고물상 저울, 5장 겨울 첫날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 reflect_band(어르신이 준 반사 밴드, 버프).
   이벤트 boxStop {step, good, done, warm}
   API: KRPG.boxStop = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.boxstop.v1"  끄기 ?boxstop=0, 시험 ?boxstopany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]boxstop=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.boxstop.v1", ANY = /[?&]boxstopany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["저녁 아홉 시, 은행동 골목. 박스를 산처럼 실은 리어카가 오르막에서 뒤로 밀린다. 끄는 어르신이 버티다 찻길 쪽으로 휘청인다. 뒤에서 차가 경적을 울린다.", "Nine p.m., an Eunhaeng-dong alley. A handcart stacked high with cardboard slides back down the slope. The elder pulling it strains and lurches toward the road. A car honks behind."],
      [[["뒤에서 리어카를 같이 밀어 오르막을 넘는다", "Push from behind and get the cart over the hill"], 1, ["언덕 위에서 어르신이 숨을 고른다. \"고마워요. 구 씨라고 해요. 이 언덕이 제일 무서워.\"", "At the top the elder catches their breath. \"Thank you. I'm Gu. This hill scares me most.\""]],
       [["어디까지 가시는지 묻고 고물상까지 같이 걷는다", "Ask where they're headed and walk with them to the scrapyard"], 1, ["고물상까지 골목 여섯 개. 구 씨 어르신이 가게마다 \"여긴 화요일에 박스가 많아\" 하고 알려 준다. 동네가 박스 지도로 보인다.", "Six alleys to the scrapyard. At each shop Gu says, \"This one has lots of boxes on Tuesdays.\" The neighborhood turns into a cardboard map."]],
       [["찻길로 다니면 위험하다고만 말한다", "Just tell them the road is dangerous"], 0, ["구 씨가 고개를 끄덕이고 다시 찻길 가장자리로 리어카를 끈다. 인도엔 리어카가 들어가지 않는다.", "Gu nods and pulls the cart back along the road's edge. It doesn't fit on the sidewalk."]]]],
    [["구 씨 어르신: \"밤에 다니니까 차들이 나를 못 봐. 낮엔 가게들이 박스를 안 내놓고.\"", "Gu: \"I go out at night, so cars can't see me. In the daytime the shops don't put boxes out.\""],
      [[["리어카 네 귀퉁이에 반사 테이프를 감고 손잡이에 작은 깜빡이 등을 단다", "Wrap reflective tape on the cart's four corners and clip a small blinking light to the handle"], 1, ["골목 끝에서 보니 리어카가 네모난 빛으로 보인다. 지나가던 차가 멀리서부터 속도를 줄인다.", "From the end of the alley, the cart shows up as a glowing rectangle. A car slows from far off."]],
       ["friend", 1, ["친구가 동네 자전거포에서 바퀴 큰 가벼운 수레를 얻어 온다. 구 씨가 손잡이를 잡아 보고 놀란다. \"반은 가볍네.\"", "Your friend gets a light, big-wheeled cart from a local bike shop. Gu grips the handle, startled. \"Half the weight.\""]],
       [["낮에만 다니시라고 한다", "Suggest going out only during the day"], 0, ["\"낮엔 박스가 없다니까.\" 구 씨가 웃는다. 그날 밤도 리어카는 어둡다.", "\"I told you, no boxes in the daytime.\" Gu laughs. The cart is dark again that night."]]]],
    [["가게들이 박스를 아무 데나 내놓는다. 비가 온 날엔 박스가 젖어 고물상에서 값을 깎는다. 구 씨가 젖은 박스를 털며 한숨을 쉰다.", "Shops leave boxes anywhere. On rainy days they get soaked and the scrapyard docks the price. Gu shakes out a wet box and sighs."],
      [[["가게 다섯 곳에 박스를 접어 처마 밑 한 자리에 모아 두는 '박스 정거장'을 부탁한다", "Ask five shops to fold boxes and stack them under an awning: a 'box stop'"], 1, ["빵집, 꽃집, 약국 처마 밑에 \"박스 정거장\" 팻말이 붙는다. 비가 와도 박스가 마른 채로 기다린다.", "\"Box stop\" signs go up under the bakery, florist, and pharmacy awnings. Even in rain, the boxes wait dry."]],
       [["가게들에 박스 내놓는 시간을 어르신 다니는 시간에 맞춰 달라고 한다", "Ask the shops to put boxes out at the time Gu comes by"], 1, ["\"저녁 여덟 시 반.\" 가게들이 박스를 그 시간에 내놓는다. 구 씨가 시간 맞춰 돌면 한 바퀴에 리어카가 찬다.", "\"Eight thirty p.m.\" The shops put boxes out then. Going round on time, Gu fills the cart in one loop."]],
       [["박스를 대신 모아 팔아 드리겠다고 한다", "Offer to collect and sell the boxes yourself"], 0, ["구 씨가 손사래를 친다. \"이건 내 일이야. 일을 뺏지 마.\"", "Gu waves it off. \"This is my work. Don't take it from me.\""]]]],
    [["고물상 저울 앞. 구 씨 어르신이 눈을 가늘게 뜨고 숫자를 본다. 바늘이 작아서 잘 안 보인다. \"얼마 나왔대?\" 매번 그냥 주는 대로 받는다.", "At the scrapyard scale, Gu squints at the numbers. The needle is tiny and hard to read. \"How much is it?\" Every time, Gu just takes what's handed over."],
      [[["저울 숫자를 같이 읽고, 날짜와 무게를 수첩에 큰 글씨로 적어 드린다", "Read the scale together and write date and weight in big letters in a notebook"], 1, ["\"월요일 42킬로, 화요일 38킬로.\" 구 씨가 수첩을 넘겨 본다. \"이렇게 적어 놓으니 내가 일한 게 보이네.\"", "\"Monday 42 kg, Tuesday 38 kg.\" Gu flips the pages. \"Written down like this, I can see my work.\""]],
       [["고물상 사장님께 무게를 크게 불러 달라고 부탁한다", "Ask the scrapyard owner to call out the weight loudly"], 1, ["\"사십이 킬로!\" 사장님 목소리가 마당을 울린다. 줄 선 다른 어르신들도 고개를 끄덕인다. \"이제 다들 들리네.\"", "\"Forty-two kilos!\" The owner's voice fills the yard. Other elders in line nod. \"Now we can all hear.\""]],
       [["고물상이 속이는 것 같다며 따진다", "Accuse the scrapyard of cheating"], 0, ["사장님 얼굴이 굳는다. 구 씨가 네 팔을 잡아끈다. \"여기 아니면 팔 데가 없어.\"", "The owner's face hardens. Gu pulls you away by the arm. \"There's nowhere else to sell.\""]]]],
    [["겨울 첫 추위. 은행동 처마 밑마다 '박스 정거장' 팻말이 붙었고, 반짝이는 리어카가 골목을 돈다. 빵집 사장님이 구 씨에게 따뜻한 빵을 내민다.", "The first cold snap. 'Box stop' signs hang under awnings across Eunhaeng-dong, and a glowing cart makes its rounds. The bakery owner hands Gu a warm roll."],
      [[["구 씨 어르신이 동네 아이들에게 박스 납작하게 접는 법을 알려 주는 날을 만든다", "Set up a day where Gu shows neighborhood kids how to fold boxes flat"], 1, ["\"테이프부터 떼고, 모서리를 눌러.\" 아이들이 박스를 접어 정거장에 쌓는다. 구 씨가 \"선생님 된 기분이네\" 하고 웃는다.", "\"Peel the tape first, then press the corners.\" Kids fold boxes and stack them at the stop. Gu laughs. \"I feel like a teacher.\""]],
       [["반짝이는 리어카와 박스 정거장 사진을 동네 소식지에 싣는다", "Put the glowing cart and box stops in the neighborhood newsletter"], 1, ["소식지가 나간 주, 처마 밑 정거장이 다섯에서 열둘로 는다.", "The week the newsletter comes out, the box stops grow from five to twelve."]],
       [["이제 됐다며 발길을 끊는다", "Decide it's done and stop coming by"], 0, ["정거장 팻말 하나가 바람에 떨어져 있다. 아무도 다시 붙이지 않는다.", "One box-stop sign has blown down. No one puts it back up."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.reflect_band) K.bag.ITEMS.reflect_band = { ic: "🦺", n: ["반사 밴드", "A reflective band"], price: 0, buff: 10, d: ["구 씨 어르신이 리어카에 감고 남은 반사 테이프로 만들어 준 팔목 밴드. 들고 있으면 10분 동안 XP +10%.", "A wrist band Gu made from leftover reflective tape. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("box:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("boxstop:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🦺 은행동 오르막에서 박스를 실은 리어카가 뒤로 밀린다.", "🦺 A handcart full of cardboard slides back down an Eunhaeng-dong slope."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "boxstop"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("reflect_band", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("박스 정거장", "The box stop"));
      if (good) K.life?.add?.("social", 8);
      K.emit("boxStop", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🦺", color: "#fdba74", t: L("박스 정거장", "The box stop"), m: L(`${S.step + 1}/${N}장, 대흥 은행 선화`, `Chapter ${S.step + 1}/${N}, Eunhaeng-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "boxstop"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🦺 박스 정거장", "🦺 The box stop"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("은행동 처마 밑마다 박스 정거장 팻말이 붙어 있다. 저녁 여덟 시 반, 반짝이는 리어카가 골목을 돈다.", "Box-stop signs hang under every awning in Eunhaeng-dong. At 8:30 p.m., a glowing cart makes its rounds."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대흥 은행 선화에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Eunhaeng-dong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orbo:" + S.step + a) - mix("orbo:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "boxstop-done";
            p.append(el("p", null, res.gift ? L("헤어질 때 구 씨 어르신이 반사 테이프를 감은 팔목 밴드를 건넨다. \"밤에 다닐 땐 이거 차. 차들이 너를 봐.\"", "As you part, Gu hands you a wrist band wrapped in reflective tape. \"Wear this at night. Cars will see you.\"") : L("구 씨가 리어카 손잡이를 잡고 고개를 숙인다. 깜빡이 등이 골목 끝으로 멀어진다.", "Gu grips the cart handle and nods. The blinking light fades down the alley.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.boxStop = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
