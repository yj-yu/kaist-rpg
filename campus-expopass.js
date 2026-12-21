/* campus-expopass.js: 🎫 1993년 엑스포 여권. 한빛탑 광장 벤치에서 그해 엑스포 안내 봉사를 했던 윤 할머니와 손주 도윤(둘 다 지어낸 인물)과의 시내 이야기 다섯 장. 도룡 신성 동네 첫 시내 이야기.
   - 버스로 도룡 신성(doryong-sinseong)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 빛바랜 여권, 2장 옛 전시관 자리 찾기, 3장 엑스포 다리, 4장 손주의 새 여권, 5장 한빛탑 불빛.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 expo_passport(할머니가 만들어 준 새 여권, 버프).
   이벤트 expoPass {step, good, done, warm}
   API: KRPG.expoPass = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.expopass.v1"  끄기 ?expopass=0, 시험 ?expopassany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]expopass=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.expopass.v1", ANY = /[?&]expopassany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["한빛탑 광장 벤치. 할머니 한 분이 빛바랜 수첩을 손주에게 펼쳐 보이고 있다. 표지에 '93 엑스포 여권'이라고 적혀 있다. 손주는 휴대폰 게임에 빠져 있다.", "A bench on Hanbit Tower plaza. A grandma holds a faded booklet open for a grandkid. The cover reads '93 Expo Passport.' The kid is absorbed in a phone game."],
      [[["\"그거 엑스포 여권이에요? 처음 봐요.\"", "\"Is that an Expo passport? I've never seen one.\""], 1, ["\"그해 여름에 여기서 안내 봉사를 했어요.\" 윤 할머니가 웃으며 도장 찍힌 쪽을 넘긴다. 전시관마다 도장이 하나씩 있다.", "\"I was a volunteer guide here that summer.\" Grandma Yoon smiles and flips through the stamped pages. One stamp per pavilion."]],
       [["손주 옆에 앉아 무슨 게임인지 물어본다", "Sit by the grandkid and ask about the game"], 1, ["\"우주 탐사 게임이요.\" 도윤이 화면을 보여 준다. 할머니가 \"우리 땐 그걸 진짜로 보러 왔지\" 하고 끼어든다.", "\"A space exploration game.\" Doyun shows you. Grandma chimes in, \"Back then we came here to see the real thing.\""]],
       [["그냥 지나간다", "Walk on by"], 0, ["뒤에서 \"할머니, 그만 가자\" 하는 소리가 들린다.", "Behind you, you hear, \"Grandma, let's go.\""]]]],
    [["할머니가 여권 지도를 가리킨다. \"자기부상열차 타는 곳이 이쯤이었는데, 지금은 다 바뀌었네.\" 도윤이 고개를 갸웃한다.", "Grandma points at the passport map. \"The maglev stop was about here, but it's all changed.\" Doyun tilts their head."],
      [[["옛 지도와 지금 지도를 휴대폰으로 겹쳐 본다", "Overlay the old map on a phone map"], 1, ["갑천 쪽 길 모양이 그대로다. \"여기네!\" 도윤이 먼저 소리친다.", "The riverside road still has the same shape. \"Here!\" Doyun shouts first."]],
       [["\"그냥 아무 데서나 사진 찍으시죠.\"", "\"Just take a photo anywhere.\""], 0, ["할머니가 웃지만 여권을 조용히 덮는다.", "Grandma smiles but quietly closes the passport."]],
       [["공원 관리 사무소에 물어보자고 한다", "Suggest asking the park office"], 1, ["관리소 직원이 옛 배치도를 꺼내 준다. \"이런 거 물어보시는 분 오랜만이에요.\"", "A staffer pulls out an old site plan. \"Haven't had anyone ask about this in a while.\""]]]],
    [["엑스포 다리 앞. 할머니가 다리를 건너 그해 숙소까지 걸어 보고 싶다고 한다. 도윤은 다리 높이를 보고 할머니 손을 꼭 잡는다.", "At the Expo Bridge. Grandma wants to walk across to where Grandma stood that year. Doyun eyes the height and grips Grandma's hand."],
      [[["도윤과 할머니 사이에서 같이 천천히 걷는다", "Walk slowly between them"], 1, ["가운데쯤 오자 도윤이 손을 놓고 난간 너머 갑천을 내려다본다. \"별로 안 무섭네.\"", "Halfway across, Doyun lets go and looks down at the Gapcheon. \"Not that scary.\""]],
       [["먼저 뛰어가서 반대편에서 기다린다", "Run ahead and wait on the far side"], 0, ["둘이 한참 뒤에 도착한다. 도윤 얼굴이 하얗다.", "They arrive long after. Doyun looks pale."]],
       [["다리 위 사진 찍는 자리를 찾아 쉬어 간다", "Find a photo spot on the bridge and take a break"], 1, ["사진을 찍으며 멈추니 도윤이 풍경을 보기 시작한다. 할머니가 그해 여름 이야기를 하나 더 꺼낸다.", "Stopping for photos, Doyun starts looking at the view. Grandma tells another story from that summer."]]]],
    [["도윤이 여권을 만지작거린다. \"나도 이런 거 있으면 좋겠다.\" 할머니가 빈 수첩을 꺼낸다. \"그럼 만들자. 도장은 뭘로 하지?\"", "Doyun fiddles with the passport. \"I wish I had one.\" Grandma pulls out a blank notebook. \"Then let's make one. What do we use for stamps?\""],
      [[["가 본 곳마다 그림을 그려 도장 대신 넣자고 한다", "Suggest drawing each place in place of a stamp"], 1, ["도윤이 한빛탑을 삐뚤빼뚤 그린다. 할머니가 \"그해 도장보다 낫다\" 한다.", "Doyun draws a wobbly Hanbit Tower. Grandma says, \"Better than the old stamps.\""]],
       [["과학관 기념 도장대에 데려간다", "Take Doyun to the science museum stamp station"], 1, ["첫 도장이 찍히자 도윤이 페이지를 넘기며 다음 칸을 센다.", "With the first stamp in, Doyun flips ahead, counting empty slots."]],
       [["\"요즘은 다 휴대폰으로 하잖아.\"", "\"Everyone does this on phones now.\""], 0, ["도윤이 수첩을 내려놓는다. 할머니가 어색하게 웃는다.", "Doyun sets the notebook down. Grandma laughs awkwardly."]]]],
    [["저녁, 한빛탑에 불이 들어온다. 할머니가 말한다. \"개막하던 밤에도 저 탑이 저렇게 켜졌어. 그때 나는 스무 살이었지.\" 도윤이 할머니 여권과 자기 수첩을 나란히 놓는다.", "Evening. Hanbit Tower lights up. Grandma says, \"It lit up just like that on opening night. I was twenty.\" Doyun sets Grandma's passport next to their own notebook."],
      [[["셋이 나란히 탑 불빛을 끝까지 본다", "Watch the tower lights to the end, the three of you"], 1, ["불빛이 바뀔 때마다 도윤이 색을 세어 할머니께 알려 준다.", "Each time the lights change, Doyun counts the colors out for Grandma."]],
       [["두 여권을 나란히 놓고 사진을 찍어 드린다", "Photograph the two passports side by side"], 1, ["서른 해 넘게 떨어진 두 수첩이 한 장에 담긴다. 할머니가 그 사진을 오래 들여다본다.", "Two booklets, more than thirty years apart, in one frame. Grandma studies it a long time."]],
       [["일정이 있어 먼저 일어난다", "Leave early for another plan"], 0, ["뒤에서 탑 불빛이 바뀐다. 도윤이 손을 흔든다.", "Behind you the tower changes color. Doyun waves."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.expo_passport) K.bag.ITEMS.expo_passport = { ic: "🎫", n: ["할머니가 만든 새 여권", "Grandma Yoon's new passport"], price: 0, buff: 10, d: ["도윤이 그린 한빛탑이 첫 장에 있는 수첩. 들고 있으면 10분 동안 XP +10%.", "A notebook with Doyun's Hanbit Tower on the first page. +10% XP for 10 min while carried."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("tw:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("expo:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🎫 한빛탑 광장 벤치에 낯익은 할머니와 손주가 앉아 있다.", "🎫 A familiar grandmother and grandson sit on a Hanbit Tower plaza bench."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "expopass"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("expo_passport", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("1993년 엑스포 여권", "The 1993 Expo passport"));
      if (good) K.life?.add?.("social", 8);
      K.emit("expoPass", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🎫", color: "#5e60ce", t: L("1993년 엑스포 여권", "The 1993 Expo passport"), m: L(`${S.step + 1}/${N}장, 도룡 신성`, `Chapter ${S.step + 1}/${N}, Doryong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "expopass"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🎫 1993년 엑스포 여권", "🎫 The 1993 Expo passport"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("한빛탑 광장을 지날 때면 도윤이 새 수첩을 들고 도장 칸을 채우고 있다.", "Passing Hanbit Tower plaza, you see Doyun filling in another page of that notebook."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도룡 신성에 내리다 보면 또 만나게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doryong and you'll run into them again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("exO:" + S.step + a) - mix("exO:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "expopass-done";
            p.append(el("p", null, res.gift ? L("헤어질 때 할머니가 빈 수첩 하나를 건넨다. 첫 장에 도윤이 그린 한빛탑이 있다. \"학생 것도 만들었어. 가는 데마다 채워요.\"", "As you part, Grandma hands you a notebook. Doyun's Hanbit Tower is on the first page. \"I made one for you too. Fill it wherever you go.\"") : L("할머니와 도윤이 손을 흔든다. 탑 불빛이 오래 남는다.", "Grandma and Doyun wave. The tower lights linger.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.expoPass = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
