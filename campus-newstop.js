/* campus-newstop.js: 🌳 정류장 새 이름. 송촌 버스 정류장 이름이 십 년 전에 문 닫은 약국 이름 그대로라 다들 헤매는 것을, 주민자치회 채 위원님(지어낸 인물)과 버스 기다리는 이웃들이 새 이름으로 바꾸는 시내 이야기 다섯 장.
   - 버스로 대덕 송촌(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 없는 약국, 2장 이름 모으기, 3장 가게냐 나무냐, 4장 서명 백 명, 5장 첫 안내 방송. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 stop_plate(위원님이 준 옛 정류장 이름표 조각, 버프).
   이벤트 newStop {step, good, done, warm}
   API: KRPG.newStop = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.newstop.v1"  끄기 ?newstop=0, 시험 ?newstopany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]newstop=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.newstop.v1", ANY = /[?&]newstopany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["버스에서 내리자 안내 방송이 끝난다. \"이번 정류장은 송촌 대성약국 앞입니다.\" 캐리어를 끈 사람이 두리번거린다. \"약국이 어디 있어요?\" 정류장 앞엔 휴대폰 가게와 빈 상가뿐이다.", "As you step off, the announcement ends: \"This stop is Songchon, in front of Daeseong Pharmacy.\" Someone pulling a suitcase looks around. \"Where's the pharmacy?\" There's only a phone shop and an empty storefront."],
      [[["정류장 벤치 어르신께 약국이 어디 갔는지 묻는다", "Ask an elder on the bench where the pharmacy went"], 1, ["\"십 년 전에 문 닫았지. 이름만 남았어.\" 옆에 앉은 채 위원님이 거든다. \"주민자치회에서 몇 번 말했는데, 바꾸자는 사람이 없어서.\"", "\"Closed ten years ago. Only the name stayed.\" Committee member Chae, seated beside them, adds, \"I've raised it at the residents' council, but nobody pushed to change it.\""]],
       [["캐리어 손님에게 가려는 곳을 묻고 길을 같이 찾는다", "Ask the suitcase traveler where they're going and help find it"], 1, ["\"약국 앞에서 내리라고 해서요.\" 찾는 곳은 느티나무 옆 게스트하우스다. 가는 길에 손님이 웃는다. \"없는 약국을 기준으로 길을 알려 주다니.\"", "\"They told me to get off at the pharmacy.\" The guesthouse is by the big zelkova tree. On the way the traveler laughs. \"Directions based on a pharmacy that doesn't exist.\""]],
       [["\"동네 사람은 다 알아요\" 하고 지나간다", "Say, \"Locals all know,\" and walk on"], 0, ["캐리어 바퀴 소리가 정류장 앞을 두 번 왔다 갔다 한다.", "The suitcase wheels rattle back and forth past the stop twice."]]]],
    [["채 위원님: \"바꾸려면 새 이름부터 있어야 해. 근데 뭐라고 하지?\"", "Committee member Chae: \"To change it, we need a new name first. But what?\""],
      [[["정류장 기둥에 '새 이름 제안함'을 달고, 버스 기다리는 사람들이 쪽지를 넣게 한다", "Hang a 'Suggest a new name' box on the stop pole for people waiting for the bus"], 1, ["일주일 만에 쪽지가 마흔 장. \"느티나무\", \"송촌초 앞\", \"떡볶이 골목\". 기다리는 오 분이 쪽지 쓰는 시간이 된다.", "Forty notes in a week. \"Zelkova Tree,\" \"Songchon Elementary,\" \"Tteokbokki Alley.\" The five-minute wait becomes note-writing time."]],
       ["friend", 1, ["친구가 동네 지도를 펼쳐 십 년 넘게 안 바뀐 것만 동그라미 친다. 초등학교, 느티나무, 개천 다리. 위원님이 \"그거다\" 하고 무릎을 친다.", "Your friend spreads out a neighborhood map and circles only things unchanged for over ten years: the school, the zelkova, the stream bridge. Chae slaps a knee. \"That's it.\""]],
       [["구청이 알아서 정하게 두자고 한다", "Suggest leaving it to the district office"], 0, ["위원님이 고개를 젓는다. \"그러면 또 무슨 빌딩 앞이 될걸.\"", "Chae shakes their head. \"Then it'll just be in front of some other building.\""]]]],
    [["주민 모임. 상가 번영회는 \"송촌 먹자골목\"을, 어르신들은 \"송촌 느티나무\"를 민다. 목소리가 점점 커진다.", "Residents' meeting. The shopkeepers' association wants \"Songchon Food Alley\"; the elders want \"Songchon Zelkova.\" Voices get louder."],
      [[["가게는 바뀌어도 남을 것을 이름으로 하자는 기준부터 정하자고 한다", "Suggest first agreeing on a rule: name it after something that outlasts shops"], 1, ["번영회장이 잠시 생각한다. \"약국도 그래서 문제였지.\" 다들 고개를 끄덕인다. 느티나무는 사백 살이다.", "The association head pauses. \"That's what went wrong with the pharmacy.\" Heads nod. The zelkova is four hundred years old."]],
       [["두 이름을 버스 안내 방송처럼 소리 내어 읽어 보자고 한다", "Suggest reading both names aloud like a bus announcement"], 1, ["\"이번 정류장은 송촌 먹자골목입니다.\" \"이번 정류장은 송촌 느티나무입니다.\" 모임방이 조용해진다. 번영회장이 웃는다. \"뒤에 게 듣기 좋네.\"", "\"This stop is Songchon Food Alley.\" \"This stop is Songchon Zelkova.\" The room goes quiet. The association head smiles. \"The second one sounds nicer.\""]],
       [["바로 손 들어 다수결로 정하자고 한다", "Suggest an immediate show of hands"], 0, ["열셋 대 열하나. 진 쪽 상인들이 말없이 자리를 뜬다.", "Thirteen to eleven. The losing shopkeepers leave without a word."]]]],
    [["구청에 내려면 주민 서명이 백 명 필요하다. 채 위원님이 서명지를 들고 한숨을 쉰다. \"동네 모임에 오는 사람은 서른 명뿐인데.\"", "The district office needs a hundred resident signatures. Chae holds the petition and sighs. \"Only thirty people come to council meetings.\""],
      [[["출근 시간에 정류장에서 버스 기다리는 사람들께 서명을 받는다", "Collect signatures from people waiting at the stop during rush hour"], 1, ["버스 한 대 올 때마다 서너 명. \"이름 바꾸는 거요? 진작 했어야지.\" 이틀 만에 백스무 명이 찬다.", "Three or four people per bus. \"Changing the name? Should've done it ages ago.\" A hundred and twenty in two days."]],
       [["이 노선 버스 기사님들께 안내 방송에 좋은 이름이 뭔지 물어 함께 적는다", "Ask the route's bus drivers what name works best for announcements and add their input"], 1, ["기사님 하나가 웃는다. \"약국 없냐고 하루에 다섯 번은 물어봐요.\" 기사님들 서명 열둘이 맨 위에 올라간다.", "A driver laughs. \"I get asked about the missing pharmacy five times a day.\" Twelve drivers' signatures go at the top."]],
       [["온라인 서명만 받자고 한다", "Suggest only collecting signatures online"], 0, ["링크는 젊은 사람들 사이에서만 돈다. 벤치 어르신들은 서명이 있는 줄도 모른다.", "The link circulates among younger people only. The elders on the bench never hear about it."]]]],
    [["석 달 뒤 아침. 버스가 정류장에 선다. \"이번 정류장은 송촌 느티나무입니다.\" 정류장 벤치에 앉은 채 위원님이 두 손을 무릎에 올린다.", "Three months later, morning. The bus pulls in. \"This stop is Songchon Zelkova.\" On the bench, Chae rests both hands on their knees."],
      [[["느티나무에 동네 아이들과 '정류장 이름 나무' 이름표를 단다", "Hang a 'This tree named our stop' tag on the zelkova with neighborhood kids"], 1, ["아이들이 이름표에 손 그림을 찍는다. 버스에서 내린 사람들이 나무를 올려다본다. 다들 처음 보는 것처럼.", "Kids press handprints on the tag. People stepping off the bus look up at the tree as if seeing it for the first time."]],
       [["새 정류장 이름 아래 작은 글씨로 옛 이름도 남기자고 한다", "Suggest keeping the old name in small print under the new one"], 1, ["\"(옛 대성약국 앞)\". 벤치 어르신이 그 글씨를 손가락으로 짚는다. \"약국 사장님이 좋아하겠네.\"", "\"(formerly Daeseong Pharmacy).\" The elder on the bench traces it with a finger. \"The old pharmacist would like that.\""]],
       [["방송만 듣고 버스를 타고 떠난다", "Hear the announcement and ride off"], 0, ["창밖으로 느티나무가 멀어진다. 정류장엔 아무 표시도 없다.", "The zelkova slides away out the window. Nothing at the stop marks the day."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.stop_plate) K.bag.ITEMS.stop_plate = { ic: "🌳", n: ["옛 정류장 이름표 조각", "A piece of the old stop sign"], price: 0, buff: 10, d: ["\"대성약국 앞\"이라고 적힌 옛 정류장 이름표의 한 조각. 채 위원님이 기념으로 잘라 줬다. 들고 있으면 10분 동안 XP +10%.", "A piece of the old stop sign reading \"Daeseong Pharmacy.\" Chae cut it off as a keepsake. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("new:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("newstop:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🌳 송촌 정류장에서 \"약국이 어디 있어요?\" 하고 묻는 소리가 들린다.", "🌳 At a Songchon bus stop, someone asks, \"Where's the pharmacy?\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "newstop"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("stop_plate", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("정류장 새 이름", "A new name for the stop"));
      if (good) K.life?.add?.("social", 8);
      K.emit("newStop", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🌳", color: "#86efac", t: L("정류장 새 이름", "A new name for the stop"), m: L(`${S.step + 1}/${N}장, 대덕 송촌`, `Chapter ${S.step + 1}/${N}, Songchon`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "newstop"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🌳 정류장 새 이름", "🌳 A new name for the stop"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("송촌 정류장 안내 방송이 \"송촌 느티나무입니다\" 하고 끝난다. 나무에 아이들 손도장 이름표가 달려 있다.", "The Songchon stop announcement ends, \"Songchon Zelkova.\" A tag of kids' handprints hangs on the tree."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대덕 송촌에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Songchon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orne:" + S.step + a) - mix("orne:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "newstop-done";
            p.append(el("p", null, res.gift ? L("헤어질 때 채 위원님이 옛 이름표 한 조각을 건넨다. \"대성약국 앞. 이 이름도 십 년은 수고했지.\"", "As you part, Chae hands you a piece of the old sign. \"Daeseong Pharmacy. This name did its job for ten years too.\"") : L("위원님이 벤치에서 손을 흔든다. 다음 버스가 \"송촌 느티나무\"에 선다.", "Chae waves from the bench. The next bus stops at \"Songchon Zelkova.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.newStop = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
