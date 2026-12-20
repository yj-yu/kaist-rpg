/* campus-villagecast.js: 📢 우리 단지 방송. 도안 신도시 아파트 관리사무소에서 안내 방송을 맡은 우 주임님(지어낸 인물)과, 아무도 안 듣는 방송을 주민이 기다리는 방송으로 바꾸는 시내 이야기 다섯 장.
   - 버스로 도안 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 창문 닫는 방송, 2장 원고 고치기, 3장 못 듣는 이웃, 4장 주민 코너, 5장 첫 주민 방송. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 mic_pin(주임님이 준 방송실 마이크 배지, 버프).
   이벤트 villageCast {step, good, done, warm}
   API: KRPG.villageCast = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.villagecast.v1"  끄기 ?villagecast=0, 시험 ?villagecastany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]villagecast=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.villagecast.v1", ANY = /[?&]villagecastany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["도안 아파트 단지. 스피커에서 \"알려드립니다. 급수 배관 교체 공사로 인한 단수 예정 안내입니다\"가 쩌렁쩌렁 울린다. 놀이터 앞 집들이 하나둘 창문을 닫는다. 관리사무소 앞에서 우 주임님이 한숨을 쉰다. \"또 아무도 안 듣네.\"", "A Doan apartment complex. The speakers blare, \"Attention. Scheduled water outage due to supply pipe replacement work.\" Windows near the playground close one by one. Outside the management office, Manager Woo sighs. \"Nobody's listening again.\""],
      [[["놀이터 주민들에게 방송이 어떻게 들리는지 물어본다", "Ask residents at the playground how the broadcasts sound to them"], 1, ["\"시끄럽기만 하고 뭔 말인지 몰라요.\" \"끝까지 들으면 몇 동인지 까먹어.\" 우 주임님이 수첩에 받아 적는다.", "\"It's just loud, I can't tell what it says.\" \"By the end I forget which building.\" Manager Woo writes it all down."]],
       [["방송 원고를 주임님과 소리 내어 읽어 본다", "Read the script out loud with the manager"], 1, ["한 문장이 서른 단어다. 몇 동인지는 맨 끝에 나온다. 주임님이 웃는다. \"나도 읽다가 숨이 차네.\"", "One sentence runs thirty words, and the building numbers come at the very end. The manager laughs. \"I run out of breath reading it myself.\""]],
       [["볼륨을 더 키우자고 한다", "Suggest turning up the volume"], 0, ["스피커가 지직거린다. 창문이 두 개 더 닫힌다.", "The speaker crackles. Two more windows close."]]]],
    [["우 주임님: \"공문에 적힌 대로 읽으라고 해서 그래. 그래도 바꿔 볼까?\"", "Manager Woo: \"I'm told to read it exactly as the notice says. Should we try changing it anyway?\""],
      [[["언제, 몇 동, 무엇을 할지 세 가지를 먼저 짧게 말하고 두 번 되풀이하는 원고를 쓴다", "Write a script that says when, which buildings, and what to do first, short, then repeats it"], 1, ["\"내일 오전 열 시부터 두 시간, 103동과 104동 물이 안 나옵니다. 물을 미리 받아 두세요.\" 두 번. 놀이터 할머니가 \"이제 알겠네\" 하고 고개를 끄덕인다.", "\"Tomorrow from ten for two hours, no water in buildings 103 and 104. Please fill some water in advance.\" Twice. A grandmother at the playground nods. \"Now I get it.\""]],
       ["friend", 1, ["친구가 급한 소식과 동네 소식에 쓸 신호음 두 개를 만들어 온다. 띵동은 급한 일, 딩동댕은 좋은 일. 주민들이 신호음만 듣고도 귀를 기울인다.", "Your friend makes two chimes, one for urgent news and one for neighborhood news. Residents start listening from the chime alone."]],
       [["공문을 그대로 더 빨리 읽자고 한다", "Suggest reading the notice as written, just faster"], 0, ["주임님이 따라 해 보다 혀가 꼬인다. \"이건 아니다.\"", "The manager tries and trips over the words. \"Nope.\""]]]],
    [["105동에 사는 몽골 출신 가족은 방송을 알아듣기 어렵다. 귀가 어두운 702호 할아버지는 아예 못 듣는다. 지난 단수 때 두 집만 물을 못 받아 놓았다.", "A family from Mongolia in building 105 struggles to follow the broadcasts. The grandfather in unit 702, hard of hearing, can't hear them at all. In the last outage, those two homes were the only ones without water stored."],
      [[["중요한 방송은 단지 알림방에 쉬운 한국어와 영어로 같은 내용을 올리자고 한다", "Suggest posting important broadcasts in the complex's group chat, in plain Korean and English"], 1, ["105동 가족이 알림방에 \"감사합니다\" 하고 물방울 그림을 보낸다. 다음 날 몽골어 번역을 덧붙여 주겠다는 답이 온다.", "The family in 105 replies with \"Thank you\" and a water drop emoji. Next day they offer to add a Mongolian translation."]],
       [["귀가 어두운 집에는 경비원님께 문 앞 쪽지를 부탁하자고 한다", "Suggest asking the security staff to leave door notes for residents who are hard of hearing"], 1, ["경비원님이 큰 글씨 쪽지를 702호 문에 붙인다. 할아버지가 경비실에 귤 한 봉지를 들고 온다.", "The security guard tapes a large-print note to unit 702. The grandfather brings a bag of tangerines to the guardhouse."]],
       [["\"다들 알아서 듣겠죠\" 하고 넘긴다", "Say, \"They'll figure it out\""], 0, ["주임님이 말없이 지난 단수 날짜에 동그라미를 친다.", "The manager silently circles the date of the last outage."]]]],
    [["주임님: \"방송이 공사, 단수, 주차 얘기뿐이야. 좋은 소식은 하나도 없어.\"", "The manager: \"All we ever announce is construction, outages, parking. Never any good news.\""],
      [[["금요일 저녁 3분, 주민 한 명이 직접 나와 이야기하는 '우리 단지 소식'을 만들자고 한다", "Suggest a three-minute Friday evening 'Our complex news' where a resident speaks"], 1, ["게시판에 신청지를 붙이자 하루 만에 다섯 칸이 찬다. 그네 고친 이야기, 고양이 찾은 이야기, 생일 축하.", "The sign-up sheet on the board fills five slots in a day. The fixed swing, a found cat, a birthday."]],
       [["분실물 방송에 물건을 찾아 준 사람 이야기를 한 줄 넣자고 한다", "Suggest adding a line about who found the item in lost-and-found announcements"], 1, ["\"파란 장갑, 302동 초등학생이 주워 왔습니다.\" 다음 날 그 아이가 놀이터에서 으쓱한다.", "\"Blue glove, brought in by a grade schooler from 302.\" Next day that kid struts around the playground."]],
       [["광고 방송을 넣어 관리비를 아끼자고 한다", "Suggest running ads to cut maintenance fees"], 0, ["주임님이 고개를 젓는다. \"그럼 다들 또 창문 닫아.\"", "The manager shakes their head. \"Then everyone shuts their windows again.\""]]]],
    [["금요일 저녁. 방송실 앞에 아이 셋과 할머니 한 분이 줄을 선다. 첫 순서는 그네를 고쳐 달라고 편지를 썼던 아이다. 주임님이 마이크를 낮춘다.", "Friday evening. Three kids and a grandmother line up outside the broadcast room. First is the kid who wrote asking for the swing to be fixed. The manager lowers the mic."],
      [[["방송실 문을 열어 두고 줄 선 사람마다 한 문장씩 말하게 돕는다", "Keep the door open and help each person in line say one sentence"], 1, ["\"그네 고쳐 주셔서 고맙습니다!\" 놀이터에서 환호가 올라온다. 창문이 하나둘 열린다.", "\"Thank you for fixing the swing!\" Cheers rise from the playground. Windows open one by one."]],
       [["마지막에 주임님이 경비원님과 미화원님 이름을 불러 고맙다고 말하게 한다", "Have the manager end by thanking the security and cleaning staff by name"], 1, ["경비실 창문으로 경비원님이 손을 흔든다. 분리수거장 앞에서 박수 소리가 난다.", "The security guard waves from the guardhouse window. Applause comes from the recycling area."]],
       [["떨리니까 녹음본만 틀자고 한다", "Suggest just playing recordings since everyone's nervous"], 0, ["아이 목소리가 매끈하게 나온다. 놀이터는 조용하다. 주임님: \"떨리는 게 좋은 건데.\"", "The kid's voice comes out smooth. The playground stays quiet. The manager: \"The nerves were the good part.\""]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.mic_pin) K.bag.ITEMS.mic_pin = { ic: "📢", n: ["방송실 마이크 배지", "A broadcast room mic pin"], price: 0, buff: 10, d: ["우 주임님이 첫 주민 방송 날 달아 준 작은 마이크 모양 배지. 들고 있으면 10분 동안 XP +10%.", "A small mic-shaped pin Manager Woo gave you on the first residents' broadcast. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("vil:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("villagecast:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("📢 도안 아파트 스피커에서 긴 안내 방송이 울린다. 창문이 닫힌다.", "📢 A long announcement blares across a Doan apartment complex. Windows close."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "villagecast"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("mic_pin", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("우리 단지 방송", "Our complex broadcast"));
      if (good) K.life?.add?.("social", 8);
      K.emit("villageCast", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "📢", color: "#fb923c", t: L("우리 단지 방송", "Our complex broadcast"), m: L(`${S.step + 1}/${N}장, 도안 관저`, `Chapter ${S.step + 1}/${N}, Doan`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "villagecast"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("📢 우리 단지 방송", "📢 Our complex broadcast"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("금요일 저녁 도안 아파트에 딩동댕 신호음이 울리면 놀이터 아이들이 조용해진다. 오늘은 702호 할아버지 차례다.", "When the Friday chime rings over the Doan complex, the playground hushes. Tonight it's the grandfather from 702."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도안 관저에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doan and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orvi:" + S.step + a) - mix("orvi:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "villagecast-done";
            p.append(el("p", null, res.gift ? L("방송이 끝나자 주임님이 작은 배지를 네 가슴에 달아 준다. \"방송실 명예 직원. 다음엔 네 차례야.\"", "After the broadcast the manager pins a small badge on you. \"Honorary broadcast staff. You're up next.\"") : L("주임님이 방송실 불을 끄며 손을 흔든다. 놀이터 그네가 삐걱 소리 없이 움직인다.", "The manager turns off the broadcast room light and waves. The swing moves without a creak.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.villageCast = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
