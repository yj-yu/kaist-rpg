/* campus-sidegate.js: 🎒 담장 쪽문. 도안 두 아파트 단지 사이 담장 때문에 초등학생들이 큰길로 십 분을 돌아 학교에 가는 것을, 한쪽 단지 기 회장님(지어낸 인물)과 두 단지 이웃들이 등하굣길 쪽문으로 여는 시내 이야기 다섯 장.
   - 버스로 도안 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 담장 틈, 2장 쪽문 제안, 3장 반대하는 이웃, 4장 누가 여닫나, 5장 쪽문 여는 날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 gate_key(회장님이 준 쪽문 열쇠 모형, 버프).
   이벤트 sideGate {step, good, done, warm}
   API: KRPG.sideGate = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.sidegate.v1"  끄기 ?sidegate=0, 시험 ?sidegateany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sidegate=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.sidegate.v1", ANY = /[?&]sidegateany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["아침 여덟 시, 도안 아파트 두 단지 사이 담장. 철망이 벌어진 틈으로 책가방이 먼저, 아이가 뒤따라 빠져나간다. 담장 너머로 초등학교 운동장이 바로 보인다.", "Eight a.m., the wall between two Doan apartment complexes. Through a gap in the fence, a backpack squeezes out first, then a kid. The elementary school playground is right on the other side."],
      [[["아이에게 왜 틈으로 다니는지 묻는다", "Ask the kid why they use the gap"], 1, ["\"큰길로 가면 십 분이에요. 여기로 가면 이 분.\" 아이가 철망에 걸린 소매를 뺀다. \"엄마한테는 비밀이에요.\"", "\"The main road takes ten minutes. This way takes two.\" The kid tugs a sleeve free of the wire. \"Don't tell my mom.\""]],
       [["큰길로 돌아가는 아이들과 같이 걸으며 시간을 재 본다", "Walk the long way with kids and time it"], 1, ["단지 정문, 큰 사거리 신호 두 번, 학교 정문. 십일 분. 신호등 앞에서 아이들이 \"담장만 없으면\" 하고 투덜댄다.", "The complex gate, two lights at the big intersection, the school gate. Eleven minutes. At the light the kids grumble, \"If only the wall wasn't there.\""]],
       [["철망 틈을 관리사무소에 말해 막자고 한다", "Suggest reporting the gap so it gets closed"], 0, ["다음 주, 틈 옆에 새 틈이 생긴다. 아이들은 여전히 기어 나간다.", "The next week, a new gap opens beside the old one. Kids keep crawling through."]]]],
    [["이쪽 단지 기 회장님이 팔짱을 낀다. \"쪽문 내자는 말 몇 번 나왔지. 근데 저쪽 단지는 외부 차 들어올까 봐 싫대. 우리 쪽도 반반이고.\"", "Chairperson Gi of this complex folds their arms. \"A side gate's come up a few times. But the other complex worries about outside cars. Our side is split too.\""],
      [[["사람만 지나는 좁은 쪽문을 등하교 시간에만 열자고 한다", "Suggest a narrow pedestrian-only gate, open just for school hours"], 1, ["\"아침 일곱 시 반부터 아홉 시, 오후 한 시부터 다섯 시.\" 회장님이 수첩에 적는다. \"차는 못 들어오고, 밤엔 닫고. 이건 말이 되네.\"", "\"Seven thirty to nine, one to five.\" Gi writes it down. \"No cars, closed at night. That makes sense.\""]],
       ["friend", 1, ["친구가 두 단지 초등학생 수와 걸음 시간을 표로 만들어 온다. 아이 백열 명, 하루 이 분 대신 십 분. 회장님이 계산기를 두드린다. \"일 년이면 한 아이당 하루씩 길에서 버리네.\"", "Your friend charts the number of kids in both complexes and their walking times. A hundred and ten kids, ten minutes instead of two. Gi taps a calculator. \"Over a year, each kid loses a whole day on the road.\""]],
       [["담장을 아예 허물자고 한다", "Suggest tearing down the whole wall"], 0, ["회장님이 고개를 젓는다. \"그 말 꺼내면 회의가 끝나.\"", "Gi shakes their head. \"Say that and the meeting's over.\""]]]],
    [["저쪽 단지 주민 회의. 한 주민이 일어선다. \"쪽문 열리면 이쪽 놀이터에 저쪽 애들이 다 올 거예요. 우리 애들 놀 데가 없어져요.\"", "The other complex's residents' meeting. One resident stands. \"Open a gate and all their kids will come to our playground. Ours won't have anywhere to play.\""],
      [[["두 단지 놀이터를 요일 정해 서로 오가는 '놀이터 바꾸기 날'을 제안한다", "Propose a 'playground swap day' where the two complexes visit each other's on set days"], 1, ["\"저쪽엔 짚라인이 있어요.\" 이쪽 아이가 말하자 그 주민 아이 눈이 반짝인다. 주민이 아이를 보고 웃는다. \"그럼 화요일만.\"", "\"They have a zip line over there,\" a kid from this side says, and the resident's own kid lights up. The resident looks at their kid and laughs. \"Tuesdays, then.\""]],
       [["그 주민에게 다음 날 아침 등굣길을 같이 걸어 보자고 한다", "Invite that resident to walk the school route with you next morning"], 1, ["큰 사거리에서 신호를 기다리는 동안 트럭이 바짝 지나간다. 주민이 자기 아이 손을 꽉 잡는다. \"이 길이었구나.\"", "Waiting at the big intersection, a truck passes close. The resident grips their kid's hand. \"So this is the route.\""]],
       [["찬성이 많으니 투표로 밀자고 한다", "Push for a vote since most are in favor"], 0, ["통과는 된다. 반대한 주민들이 다음 회의부터 나오지 않는다.", "It passes. The residents who objected stop coming to meetings."]]]],
    [["쪽문을 달기로 했다. 남은 문제: 누가 아침에 열고 저녁에 닫나. 두 단지 관리사무소가 서로 쳐다본다.", "The gate is approved. One problem left: who opens it in the morning and closes it at night? The two management offices look at each other."],
      [[["두 단지 경비원님이 아침은 이쪽, 저녁은 저쪽이 맡게 나누자고 한다", "Suggest the security staff split it: this side opens, that side closes"], 1, ["두 경비원님이 쪽문 앞에서 처음 인사를 나눈다. \"아침엔 제가.\" \"저녁엔 제가.\" 열쇠가 하나씩 돌아간다.", "The two guards greet each other at the gate for the first time. \"I'll take mornings.\" \"I'll take evenings.\" Each gets a key."]],
       [["두 단지 학부모 당번표를 만들어 주마다 돌아가며 맡자고 한다", "Suggest a rotating weekly parent duty roster from both complexes"], 1, ["당번표에 두 단지 이름이 번갈아 적힌다. 첫 주 당번 둘이 쪽문 앞에서 커피를 나눠 마신다.", "The roster alternates names from both complexes. The first week's two parents share coffee at the gate."]],
       [["비싼 자동문을 달자고 한다", "Suggest an expensive automatic gate"], 0, ["견적서를 보고 두 회장님이 동시에 한숨을 쉰다. 회의가 한 달 미뤄진다.", "Both chairpersons sigh at the quote. The meeting gets pushed back a month."]]]],
    [["쪽문 여는 날 아침. 철망 틈은 막혔고 그 옆에 작은 문이 섰다. 두 단지 아이들이 양쪽에 줄을 섰다. 기 회장님과 저쪽 회장님이 열쇠 하나를 같이 잡는다.", "Gate-opening morning. The gap is patched and a small gate stands beside it. Kids from both complexes line up on either side. Chairperson Gi and the other chair hold one key together."],
      [[["두 단지 아이들이 쪽문 양쪽 기둥에 손도장을 함께 찍게 한다", "Have kids from both sides press handprints on the gate posts together"], 1, ["왼쪽 기둥엔 이쪽, 오른쪽엔 저쪽 아이들 손. 문이 열리자 손도장이 가운데서 만난다. 아이들이 우르르 학교로 뛴다. 이 분.", "This side's hands on the left post, that side's on the right. When the gate opens, the prints meet in the middle. The kids stampede to school. Two minutes."]],
       [["반대했던 주민에게 첫 번째로 문을 열어 달라고 부탁한다", "Ask the resident who objected to open the gate first"], 1, ["주민이 잠시 망설이다 열쇠를 돌린다. 자기 아이가 맨 먼저 나간다. \"화요일 놀이터 바꾸기, 잊지 마.\"", "The resident hesitates, then turns the key. Their own kid goes through first. \"Don't forget Tuesday playground swap.\""]],
       [["테이프 커팅 사진만 찍고 끝낸다", "Just take a ribbon-cutting photo"], 0, ["사진 속 회장님 둘이 어색하게 웃는다. 아이들은 사진 밖에서 이미 뛰어가고 있다.", "In the photo the two chairs smile awkwardly. The kids are already running off outside the frame."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.gate_key) K.bag.ITEMS.gate_key = { ic: "🎒", n: ["쪽문 열쇠 모형", "A model of the side-gate key"], price: 0, buff: 10, d: ["기 회장님이 쪽문 여는 날 기념으로 나눠 준 나무 열쇠. 들고 있으면 10분 동안 XP +10%.", "A wooden key Chairperson Gi handed out on gate-opening day. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sid:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("sidegate:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🎒 도안 아파트 담장 틈으로 책가방이 먼저 빠져나간다.", "🎒 A backpack squeezes through a gap in the wall between Doan apartment complexes."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "sidegate"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("gate_key", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("담장 쪽문", "The side gate"));
      if (good) K.life?.add?.("social", 8);
      K.emit("sideGate", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🎒", color: "#c4b5fd", t: L("담장 쪽문", "The side gate"), m: L(`${S.step + 1}/${N}장, 도안 관저`, `Chapter ${S.step + 1}/${N}, Doan`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sidegate"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🎒 담장 쪽문", "🎒 The side gate"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("도안 두 단지 사이 쪽문 기둥에 손도장이 가운데서 만난다. 아침 여덟 시, 아이들이 이 분 만에 학교에 닿는다.", "On the Doan side-gate posts, handprints meet in the middle. At eight a.m., the kids reach school in two minutes."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도안 관저에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doan and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orsi:" + S.step + a) - mix("orsi:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "sidegate-done";
            p.append(el("p", null, res.gift ? L("헤어질 때 기 회장님이 나무 열쇠 하나를 건넨다. \"진짜 열쇠는 경비원님들 거고, 이건 우리 거야.\"", "As you part, Gi hands you a wooden key. \"The real ones belong to the guards. This one's ours.\"") : L("회장님이 쪽문 앞에서 손을 흔든다. 하교하는 아이들이 문을 지나 각자 단지로 흩어진다.", "Gi waves at the gate. Kids heading home pass through and scatter to their own complexes.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.sideGate = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
