/* campus-harmonica.js: 🪗 숲속 하모니카. 보문산 아래 하모니카 동호회 예 선생님(지어낸 인물)과, 박자가 다 따로 노는 회원들이 숲속 작은 음악회를 여는 시내 이야기 다섯 장.
   - 버스로 중구 남쪽(junggu-south)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 엇박자 합주, 2장 박자 맞추기, 3장 막내 회원, 4장 무대 자리, 5장 숲속 음악회. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 harmonica_reed(선생님이 준 하모니카 리드판, 버프).
   이벤트 harmonica {step, good, done, warm}
   API: KRPG.harmonica = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.harmonica.v1"  끄기 ?harmonica=0, 시험 ?harmonicaany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]harmonica=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.harmonica.v1", ANY = /[?&]harmonicaany=1\b/.test(location.search), PLACE = "junggu-south";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["보문산 입구 정자. 하모니카 소리가 여덟 갈래로 흩어진다. 같은 노래인데 다 다른 곳을 분다. 머리 희끗한 선생님이 손을 들어 멈추게 하고 웃는다. \"다음 달 숲속 음악회인데, 큰일이네.\"", "A pavilion at the foot of Bomunsan. Harmonica notes scatter in eight directions, everyone on the same song but at different places. A gray-haired teacher raises a hand to stop them and laughs. \"The forest concert is next month. We're in trouble.\""],
      [[["정자 끝에 앉아 끝까지 들어 본다", "Sit at the edge of the pavilion and listen to the end"], 1, ["노래가 끝나자 회원들이 \"학생, 어땠어?\" 하고 묻는다. 예 선생님: \"솔직히 말해 줘요. 우리끼린 몰라.\"", "When it ends the members ask, \"Well, how was it?\" Teacher Ye: \"Be honest. We can't tell among ourselves.\""]],
       [["\"박자를 맞추면 금방 좋아질 것 같아요\" 하고 말을 건넨다", "Say, \"If you matched the beat, it'd improve fast\""], 1, ["예 선생님이 손뼉을 친다. \"그거야. 다들 자기 숨대로 불어서.\" 회원 하나가 \"숨이 짧은 걸 어떡해\" 하자 모두 웃는다.", "Teacher Ye claps. \"That's it. Everyone plays to their own breath.\" One member says, \"Mine's just short,\" and they all laugh."]],
       [["산책길로 그냥 올라간다", "Head on up the trail"], 0, ["뒤에서 하모니카 소리가 다시 여덟 갈래로 흩어진다.", "Behind you, the harmonicas scatter eight ways again."]]]],
    [["선생님: \"박자 맞추는 게 제일 어려워. 손뼉을 쳐 주면 다들 손뼉 소리에 정신이 팔려.\"", "The teacher: \"Keeping the beat is hardest. If I clap, everyone gets distracted by the clapping.\""],
      [[["휴대폰 메트로놈을 작게 틀고 첫 박마다 선생님이 고개를 끄덕이자고 한다", "Suggest a quiet phone metronome, with the teacher nodding on each downbeat"], 1, ["딱, 딱, 딱. 선생님 고개가 첫 박에 내려간다. 세 번째 소절부터 여덟 소리가 하나로 모인다. 회원들이 서로 쳐다본다.", "Tick, tick, tick. The teacher's head dips on each downbeat. By the third bar, eight sounds become one. The members look at each other."]],
       ["friend", 1, ["친구가 노래 첫머리 넷을 숨 쉬는 자리에 쉼표를 크게 그린 악보를 만들어 온다. \"여기서 다 같이 숨 쉬세요.\" 숨이 맞으니 박자도 맞는다.", "Your friend brings sheet music with big rests marked where to breathe. \"Everyone breathe here.\" Matched breaths, matched beat."]],
       [["제일 잘 부는 사람 하나만 불게 하자고 한다", "Suggest just the best player performs"], 0, ["정자가 조용해진다. 선생님이 웃는다. \"그럼 동호회가 아니지.\"", "The pavilion goes quiet. The teacher smiles. \"Then it's not a club anymore.\""]]]],
    [["회원 중 막내는 쉰 넘은 손 씨다. 혼자 늘 한 박자 늦다. 쉬는 시간에 하모니카를 가방에 넣는다. \"나 빠질까 봐요. 다들 나 때문에.\"", "The club's youngest member, Ms. Son, in her fifties, is always a beat behind. At the break she packs her harmonica away. \"Maybe I should drop out. I'm holding everyone back.\""],
      [[["어느 구간에서 늦는지 같이 찾아 그 부분만 천천히 반복한다", "Find together where she falls behind and loop just that part slowly"], 1, ["늦는 곳은 높은 음으로 넘어가는 두 마디뿐이다. 열 번 반복하자 손이 먼저 간다. 손 씨가 하모니카를 다시 꺼낸다.", "It's only the two bars where it jumps to the high notes. After ten slow loops her hands get there first. Ms. Son takes the harmonica back out."]],
       [["손 씨에게 쉬운 화음 부분을 맡기자고 선생님께 말한다", "Suggest to the teacher that Ms. Son take a simpler harmony part"], 1, ["선생님이 낮은 화음 줄을 그려 준다. 손 씨가 불자 합주가 오히려 두꺼워진다. \"이게 더 좋은데?\"", "The teacher writes out a low harmony line. When Ms. Son plays it, the ensemble actually sounds fuller. \"That's better, isn't it?\""]],
       [["\"연습 더 하면 되죠\" 하고 넘긴다", "Say, \"Just practice more\""], 0, ["손 씨가 가방 지퍼를 잠근다.", "Ms. Son zips up her bag."]]]],
    [["음악회 자리를 정해야 한다. 선생님: \"숲속 무대는 넓은데 하모니카 소리는 작아. 뒤쪽은 하나도 안 들릴 거야.\"", "Time to plan the concert space. The teacher: \"The forest stage is wide, but harmonicas are quiet. The back rows won't hear a thing.\""],
      [[["숲 가장자리 큰 바위 앞에 반원으로 서서 바위에 소리가 맞고 퍼지게 한다", "Stand in a half circle in front of the big rock at the forest edge so sound bounces off it"], 1, ["시험 삼아 불어 보니 바위에 맞은 소리가 뒤쪽까지 간다. 맨 뒤에 선 네게도 또렷하다. 선생님: \"자연 확성기네.\"", "A test run: sound bounces off the rock and carries to the back. Even standing at the very back, you hear it clearly. The teacher: \"A natural loudspeaker.\""]],
       [["관객 자리를 무대 가까이 둥글게 모은다", "Gather the audience seats in close around the players"], 1, ["돗자리를 반원으로 깐다. 관객과 연주자 사이가 세 걸음. 선생님: \"얼굴 보면서 부는 게 더 좋지.\"", "Mats in a half circle, three steps from the players. The teacher: \"Better to play looking at faces anyway.\""]],
       [["큰 스피커를 빌려 오자고 한다", "Suggest borrowing a big speaker"], 0, ["선생님이 손사래를 친다. \"숲에서 스피커는 새들한테 미안해.\"", "The teacher waves it off. \"A speaker in the forest? Unfair to the birds.\""]]]],
    [["숲속 음악회 날. 바위 앞 반원에 회원 여덟이 선다. 손 씨는 낮은 화음 자리에 있다. 첫 곡이 시작되자 등산객들이 하나둘 멈춰 선다.", "Concert day. Eight members stand in a half circle before the rock, Ms. Son on the low harmony. As the first song starts, hikers stop one by one."],
      [[["맨 뒤에 서서 소리가 끝까지 오는지 선생님께 손짓으로 알려 준다", "Stand at the very back and signal the teacher that the sound reaches"], 1, ["엄지를 세우자 선생님이 눈으로 웃는다. 마지막 곡이 끝나자 숲에서 박수가 울린다. 손 씨가 하모니카를 가슴에 댄다.", "You give a thumbs-up and the teacher smiles with their eyes. After the last song, applause echoes through the trees. Ms. Son holds the harmonica to her chest."]],
       [["관객에게 하모니카 한 소절을 같이 따라 불어 보자고 한다", "Invite the audience to try one bar together"], 1, ["선생님이 여분 하모니카를 나눠 준다. 아이들이 \"도, 레, 미\"를 따라 분다. 숲이 하모니카 소리로 가득 찬다.", "The teacher hands out spare harmonicas. Kids follow along, \"Do, re, mi.\" The forest fills with harmonicas."]],
       [["첫 곡만 듣고 산을 오른다", "Hear the first song and keep climbing"], 0, ["산길 위까지 하모니카 소리가 희미하게 따라온다.", "The harmonicas follow faintly up the trail."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.harmonica_reed) K.bag.ITEMS.harmonica_reed = { ic: "🪗", n: ["하모니카 리드판", "A harmonica reed plate"], price: 0, buff: 10, d: ["예 선생님이 갈아 끼우고 남은 옛 리드판. 바람을 불면 아주 작게 \"도\" 소리가 난다. 들고 있으면 10분 동안 XP +10%.", "An old reed plate Teacher Ye replaced. Blow on it and it hums a tiny \"do.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("har:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("harmonica:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪗 보문산 입구 정자에서 엇갈린 하모니카 소리가 들린다.", "🪗 Out-of-step harmonicas drift from the pavilion at the foot of Bomunsan."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "harmonica"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("harmonica_reed", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("숲속 하모니카", "Harmonicas in the forest"));
      if (good) K.life?.add?.("social", 8);
      K.emit("harmonica", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪗", color: "#4ade80", t: L("숲속 하모니카", "Harmonicas in the forest"), m: L(`${S.step + 1}/${N}장, 보문산`, `Chapter ${S.step + 1}/${N}, Bomunsan`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "harmonica"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🪗 숲속 하모니카", "🪗 Harmonicas in the forest"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("보문산 입구 정자에서 하모니카 소리가 하나로 들린다. 손 씨가 낮은 화음을 맡고 있다. 회원이 열 명으로 늘었다.", "At the Bomunsan pavilion, the harmonicas sound as one. Ms. Son holds the low harmony. The club has grown to ten."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 중구 남쪽에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to south Jung-gu and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orha:" + S.step + a) - mix("orha:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "harmonica-done";
            p.append(el("p", null, res.gift ? L("음악회가 끝나고 선생님이 손수건에 싼 작은 쇳조각을 건넨다. \"갈아 끼운 리드판이야. 불면 아직 도 소리가 나.\"", "After the concert the teacher hands you a small metal piece wrapped in a handkerchief. \"A reed plate I replaced. It still hums a do.\"") : L("선생님이 하모니카를 들어 인사한다. 바위 앞에 아직 사람들이 모여 있다.", "The teacher raises a harmonica in farewell. People are still gathered by the rock.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.harmonica = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
