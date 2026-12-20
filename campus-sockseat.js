/* campus-sockseat.js: 🧦 정류장 양말목 방석. 관저동 경로당 길 할머니(지어낸 인물)가 양말 공장에서 버려지는 자투리 양말목으로 방석을 떠서, 한겨울 얼음장 같은 버스 정류장 의자에 깔아 주는 시내 이야기 다섯 장.
   - 버스로 도안, 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 차가운 의자, 2장 양말목 구하기, 3장 뜨개 모임, 4장 방석 도둑, 5장 첫눈 오는 날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 sock_loop(양말목 열쇠고리, 버프).
   이벤트 sockSeat {step, good, done, warm}
   API: KRPG.sockSeat = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.sockseat.v1"  끄기 ?sockseat=0, 시험 ?sockseatany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sockseat=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.sockseat.v1", ANY = /[?&]sockseatany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["십이월 아침, 관저동 버스 정류장. 쇠 의자에 서리가 앉았다. 버스를 기다리는 어르신들이 다 서 있다. 길 할머니가 무릎을 두드린다. \"앉으면 엉덩이가 얼고, 서 있으면 무릎이 아파. 버스는 십오 분 뒤고.\"", "A December morning at a Gwanjeo-dong bus stop. Frost coats the metal bench. The elders waiting for the bus are all standing. Grandma Gil taps a knee. \"Sit and your backside freezes; stand and your knees ache. And the bus is fifteen minutes out.\""],
      [[["할머니 옆에 서서 이 정류장을 자주 쓰는 사람들 이야기를 듣는다", "Stand with Grandma and hear about the people who use this stop"], 1, ["\"아침엔 복지관 가는 노인들, 낮엔 병원 가는 사람, 저녁엔 학원 끝난 애들.\" 할머니가 의자를 손바닥으로 쓸어 본다. \"다들 여기 안 앉아. 차가워서.\"", "\"Mornings, old folks heading to the welfare center. Daytime, people going to the clinic. Evenings, kids out of cram school.\" Grandma runs a palm over the bench. \"Nobody sits here. Too cold.\""]],
       [["주머니 손난로를 할머니께 드리며 무릎 위에 올려 드린다", "Give Grandma your pocket hand warmer and set it on their knee"], 1, ["할머니가 손난로를 무릎에 대고 눈을 감는다. \"아, 살겠다.\" 그러다 의자를 본다. \"이 의자도 누가 데워 주면 좋을 텐데.\"", "Grandma presses the warmer to their knee and closes their eyes. \"Ah, that's better.\" Then looks at the bench. \"Somebody ought to warm this thing up too.\""]],
       [["열선 의자 있는 큰 정류장으로 가시라고 한다", "Suggest going to a bigger stop that has heated seats"], 0, ["할머니가 웃는다. \"그건 이십 분 걸어가야 있어. 그럼 무릎이 더 아프지.\"", "Grandma laughs. \"That one's a twenty-minute walk. My knees would hurt worse.\""]]]],
    [["할머니가 경로당 서랍에서 알록달록한 고리 한 줌을 꺼낸다. \"양말 공장에서 양말 끝 자르고 남는 거야. 양말목. 이걸로 방석을 뜨면 두툼하고 따뜻해. 근데 구하기가 어려워.\"", "Grandma pulls a handful of colorful loops from a drawer at the seniors' center. \"Leftovers from cutting sock tops at the sock factory. Sock loops. Knit them into a cushion and it's thick and warm. But they're hard to come by.\""],
      [[["동네 양말 공장들에 전화해 버리는 양말목을 받아 올 수 있는지 묻는다", "Call the local sock factories and ask if you can take their discarded loops"], 1, ["세 번째 공장 사장님이 반긴다. \"한 달에 몇 포대씩 버려요. 폐기물 비용도 드는데 가져가면 고맙죠.\" 다음 주 경로당 앞에 양말목 포대 다섯 개가 쌓인다. 빨강, 노랑, 하늘색.", "The third factory owner is glad to hear it. \"We throw out several sacks a month. Costs us to dispose of them. Take them, please.\" The next week, five sacks of sock loops sit outside the seniors' center: red, yellow, sky blue."]],
       ["friend", 1, ["친구가 학교 환경 동아리 사람들과 양말목을 실어 온다. \"업사이클 재료로 받아 둔 게 창고에 있었어요.\" 할머니가 한 줌 쥐고 웃는다. \"학생들 창고가 보물창고네.\"", "Your friend arrives with the campus environmental club and a carload of loops. \"We had a stash for upcycling projects.\" Grandma grabs a handful and laughs. \"The students' storeroom is a treasure chest.\""]],
       [["새 털실을 사서 뜨면 되지 않느냐고 한다", "Suggest just buying new yarn instead"], 0, ["할머니가 고개를 젓는다. \"털실 방석은 비 맞으면 다 젖어. 양말목은 금방 말라. 그리고 버리는 걸 쓰는 게 맛이지.\"", "Grandma shakes their head. \"Yarn cushions soak through in the rain. Sock loops dry fast. Besides, half the fun is using what gets thrown out.\""]]]],
    [["재료는 넉넉한데 방석 하나 뜨는 데 할머니 혼자 이틀이다. 관저동 정류장은 열네 곳, 의자는 서른 개가 넘는다.", "Plenty of material, but one cushion takes Grandma two days alone. Gwanjeo-dong has fourteen stops and more than thirty benches."],
      [[["경로당에 '양말목 뜨개 모임'을 열고, 할머니가 선생님이 되어 이웃들에게 가르친다", "Start a 'sock-loop knitting circle' at the seniors' center with Grandma teaching the neighbors"], 1, ["첫 모임에 열한 명. 할머니 다섯, 할아버지 둘, 엄마들, 방과 후 초등학생. 할머니가 손가락으로 고리를 엮어 보인다. \"손가락 베틀이야. 바늘도 필요 없어.\" 한 주 만에 방석 열여섯 장.", "Eleven come the first time: five grandmas, two grandpas, a few parents, and kids after school. Grandma shows how to weave the loops on bare fingers. \"A finger loom. You don't even need needles.\" Sixteen cushions in a week."]],
       [["방석마다 정류장 이름과 뜬 사람 이름을 넣은 작은 꼬리표를 달자고 한다", "Suggest a small tag on each cushion with the stop name and the knitter's name"], 1, ["\"관저 중앙 정류장, 길순 뜸.\" \"관저 초등학교 앞, 민재(9살) 뜸.\" 꼬리표를 다는 순간 다들 자기 정류장이 생긴 듯 웃는다. 초등학생이 묻는다. \"제 방석에 누가 앉는지 볼 수 있어요?\"", "\"Gwanjeo Central stop, knit by Gilsun.\" \"Gwanjeo Elementary stop, knit by Minjae, age 9.\" The moment the tags go on, everyone grins like they've each adopted a stop. A kid asks, \"Can I go see who sits on mine?\""]],
       [["기계로 짠 방석을 사서 섞자고 한다", "Suggest mixing in some store-bought machine-made cushions"], 0, ["할머니가 입을 다문다. 모임 사람들도 손을 멈춘다. \"그럼 우리는 왜 뜨는 거야.\"", "Grandma goes quiet. The circle's hands stop too. \"Then why are we knitting?\""]]]],
    [["방석을 깔고 사흘 뒤, 정류장 다섯 곳에서 방석이 사라졌다. 할머니가 빈 의자 앞에서 한숨을 쉰다. \"누가 가져갔나 봐.\"", "Three days after the cushions go out, they vanish from five stops. Grandma sighs at an empty bench. \"Somebody must've taken them.\""],
      [[["방석을 의자에 끈으로 묶고, 꼬리표에 '정류장 방석, 앉고 두고 가세요'라고 적는다", "Tie the cushions to the benches and add to the tags: 'Bus stop cushion. Sit, then leave it for the next person.'"], 1, ["끈 묶은 뒤론 사라지는 게 없다. 일주일 뒤 경로당 문 앞에 방석 두 장과 쪽지가 놓여 있다. \"집에 깔려고 가져갔어요. 죄송합니다. 너무 예뻐서.\" 모임 사람들이 웃음을 터뜨린다.", "Once they're tied, nothing goes missing. A week later, two cushions and a note sit at the seniors' center door: \"I took them home. Sorry. They were just so pretty.\" The circle bursts out laughing."]],
       [["가져가고 싶은 사람을 위해 '집에 가져가는 방석' 바구니를 경로당 앞에 따로 둔다", "Set out a basket of 'take-home cushions' at the seniors' center for anyone who wants one"], 1, ["바구니 옆 팻말: \"갖고 싶으면 여기서 가져가세요. 정류장 건 두고 가요.\" 바구니가 하루에 세 장씩 빈다. 대신 방석 뜨러 오는 사람이 는다. \"나도 하나 떠서 정류장에 깔래요.\"", "A sign beside it: \"Want one? Take it from here. Leave the bus stop ones.\" Three cushions disappear from the basket daily. But more people show up to knit. \"I'll make one for the bus stop too.\""]],
       [["정류장에 CCTV를 달아 달라고 구청에 요청한다", "Ask the district office to install security cameras at the stops"], 0, ["구청 답장: \"방석 분실은 설치 사유가 되지 않습니다.\" 그사이 방석이 두 개 더 사라진다.", "The district replies: \"Missing cushions do not justify camera installation.\" Meanwhile, two more cushions disappear."]]]],
    [["첫눈 오는 아침. 관저동 정류장 열네 곳 의자마다 알록달록한 방석이 깔려 있다. 눈 위로 빨강, 노랑, 하늘색이 도드라진다. 길 할머니가 버스를 기다리며 처음으로 앉는다.", "The morning of the first snow. Every bench at Gwanjeo-dong's fourteen stops wears a bright cushion. Red, yellow, sky blue pop against the snow. Waiting for the bus, Grandma Gil sits down for the first time."],
      [[["할머니 옆에 앉아 정류장 사람들이 방석 꼬리표를 읽는 모습을 같이 본다", "Sit beside Grandma and watch the people at the stop read the cushion tags"], 1, ["학원 가방 멘 아이가 꼬리표를 읽는다. \"민재(9살) 뜸? 우리 반 민재인데!\" 출근하던 사람이 사진을 찍는다. 버스가 오자 할머니가 아쉬운 듯 일어선다. \"이제 앉아서 기다리니 버스가 빨리 오네.\"", "A kid with a cram-school bag reads a tag. \"Knit by Minjae, age 9? That's Minjae from my class!\" A commuter snaps a photo. When the bus arrives, Grandma stands, almost reluctantly. \"Now that I can sit, the bus comes too fast.\""]],
       [["버스 회사에 방석 사진을 보내 다른 동네 정류장에도 퍼뜨리자고 한다", "Send photos to the bus company and suggest spreading it to stops in other neighborhoods"], 1, ["버스 회사 홍보 담당자가 답장한다. \"기사님들 사이에서 벌써 소문났어요. 관저 노선 기사님이 '방석 정류장'이라고 부른대요.\" 이웃 동네 경로당 두 곳에서 뜨개 모임을 배우러 온다.", "The bus company's PR person writes back. \"The drivers are already talking about it. The Gwanjeo route driver calls them 'the cushion stops.'\" Two seniors' centers from nearby neighborhoods come to learn the knitting circle."]],
       [["방석 깔린 것만 확인하고 기숙사로 돌아간다", "Check the cushions are out and head back to the dorm"], 0, ["버스 창밖으로 알록달록한 정류장이 스쳐 지나간다. 할머니가 앉았는지는 보지 못했다.", "Colorful stops flash past the bus window. You didn't see whether Grandma got to sit."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.sock_loop) K.bag.ITEMS.sock_loop = { ic: "🧦", n: ["양말목 열쇠고리", "A sock-loop keyring"], price: 0, buff: 10, d: ["관저 경로당 뜨개 모임에서 길 할머니가 엮어 준 양말목 열쇠고리. 들고 있으면 10분 동안 XP +10%.", "A sock-loop keyring Grandma Gil wove at the Gwanjeo knitting circle. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("soc:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("sockseat:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🧦 관저동 버스 정류장, 서리 앉은 쇠 의자 앞에 어르신들이 다 서서 버스를 기다린다.", "🧦 At a Gwanjeo-dong bus stop, everyone waits standing in front of a frost-covered metal bench."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "sockseat"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("sock_loop", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("정류장 양말목 방석", "Sock-loop cushions for the bus stops"));
      if (good) K.life?.add?.("social", 8);
      K.emit("sockSeat", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🧦", color: "#f0abfc", t: L("정류장 양말목 방석", "Sock-loop cushions for the bus stops"), m: L(`${S.step + 1}/${N}장, 관저동 버스 정류장, 경로당`, `Chapter ${S.step + 1}/${N}, Gwanjeo-dong bus stops, seniors' center`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sockseat"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🧦 정류장 양말목 방석", "🧦 Sock-loop cushions for the bus stops"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관저동 정류장 열네 곳 의자마다 양말목 방석이 끈으로 묶여 있다. 꼬리표엔 정류장 이름과 뜬 사람 이름. \"민재(9살) 뜸.\"", "Sock-loop cushions are tied to the benches at all fourteen Gwanjeo-dong stops, each tagged with the stop and the knitter: \"Knit by Minjae, age 9.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관저에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanjeo and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orso:" + S.step + a) - mix("orso:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "sockseat-done";
            p.append(el("p", null, res.gift ? L("길 할머니가 양말목 열쇠고리를 손에 쥐여 준다. \"자투리로 엮었어. 기숙사 버스 정류장도 추우면 말해.\"", "Grandma Gil presses a sock-loop keyring into your hand. \"Made from scraps. If the dorm bus stop gets cold, let me know.\"") : L("길 할머니가 방석 위에 앉은 채 손을 흔든다. \"이제 앉아서 인사하네.\"", "Grandma Gil waves from a cushioned bench. \"Now I can wave sitting down.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.sockSeat = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
