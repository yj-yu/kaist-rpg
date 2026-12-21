/* campus-footbath.js: 🩴 족욕장의 마지막 완주. 유성 온천 거리 족욕장에서 만난 여든 살 할아버지(지어낸 인물)가 마지막 마라톤 완주를 준비하는 시내 이야기 다섯 장.
   - 버스로 유성(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 족욕장 첫 만남, 2장 닳은 운동화, 3장 걱정하는 손주(친구 부탁), 4장 비 오는 새벽 연습, 5장 대회 날 결승선.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 foot_salt(족욕 소금, 버프).
   이벤트 footBath {step, good, done, warm}
   API: KRPG.footBath = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.footbath.v1"  끄기 ?footbath=0, 시험 ?footbathany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]footbath=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.footbath.v1", ANY = /[?&]footbathany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["유성 온천 거리 족욕장. 옆자리 할아버지가 발을 담근 채 스톱워치를 들여다본다. \"오늘 5km 32분. 여든에 이 정도면 괜찮지?\"", "The foot bath on Yuseong's hot spring street. The grandpa beside you soaks their feet, eyes on a stopwatch. \"5 km in 32 minutes today. Not bad for eighty, right?\""],
      [[["어떻게 달리기를 시작하셨는지 여쭌다", "Ask how Grandpa got into running"], 1, ["\"예순에 무릎 수술하고 의사가 걸으라더라. 걷다 보니 뛰고 있더라고.\" 할아버지가 발가락을 꼼지락거린다. \"다음 달 대회가 마지막이야. 풀코스는 무리고 10km.\"", "\"After knee surgery at sixty, the doctor said walk. Walking turned into running.\" Grandpa wiggles their toes. \"Next month's race is my last. Not a full marathon, just 10 km.\""]],
       [["기록이 대단하다고 박수를 친다", "Applaud their time"], 1, ["\"박수는 결승선에서 받을게.\" 할아버지가 수건으로 발을 닦으며 웃는다. \"다음 달 10km. 마지막 대회야.\"", "\"Save the applause for the finish line.\" Grandpa dries their feet with a towel, grinning. \"10 km next month. My last race.\""]],
       [["물이 뜨거워 발만 담그고 일어난다", "The water's too hot; you dip and leave"], 0, ["뒤에서 할아버지가 부른다. \"처음엔 다 뜨거워. 삼 분만 참아 봐.\"", "Grandpa calls after you. \"It's always hot at first. Give it three minutes.\""]]]],
    [["할아버지 운동화 밑창이 반쯤 떨어져 덜렁거린다. \"이 신발로 대회 세 번 나갔어. 정이 들어서 못 버리겠네.\"", "The sole of their running shoe is half off and flapping. \"Three races in these. I'm too attached to toss them.\""],
      [[["온천 거리 구두 수선집에 같이 가 본다", "Walk them to the shoe repair stall on the hot spring street"], 1, ["수선집 사장님이 밑창을 꿰매며 말한다. \"한 번은 더 뛰어요. 딱 한 번.\" 할아버지가 \"한 번이면 돼\" 한다.", "The repairman stitches the sole. \"Good for one more race. Just one.\" The grandpa says, \"One's all I need.\""]],
       [["새 운동화를 사시라고 권한다", "Suggest Grandpa buy new shoes"], 0, ["\"새 신은 발이 놀라.\" 할아버지가 밑창을 테이프로 감는다.", "\"New shoes shock the feet.\" Grandpa wraps the sole with tape."]],
       [["밑창에 날짜를 적어 기록해 두자고 한다", "Suggest writing each race date inside the sole"], 1, ["할아버지가 볼펜으로 날짜 세 개를 적고 빈칸 하나를 남긴다. \"마지막 칸은 결승선 지나고 쓰자.\"", "Grandpa writes three dates with a ballpoint and leaves one blank. \"The last one we'll write after the finish.\""]]]],
    [["족욕장에 젊은 여자가 찾아와 할아버지 팔을 붙든다. 손주다. \"할아버지 여든이에요. 쓰러지시면 어떡해요.\"", "A young person arrives at the foot bath and grabs Grandpa's arm. Grandpa's grandkid. \"Grandpa, you're eighty. What if you collapse?\""],
      [[["손주에게 할아버지 연습 기록을 보여 준다", "Show the grandkid Grandpa's training log"], 1, ["한 달 기록이 빼곡하다. 손주가 한참 보더니 한숨을 쉰다. \"그럼 저도 같이 뛸게요. 옆에서.\"", "A month of entries, packed. The grandkid studies it, then sighs. \"Fine. I'll run with you. Right beside you.\""]],
       ["friend", 1, ["친구가 '여든 살 할아버지 마지막 완주 응원단 모집' 글을 동네 게시판에 붙인다. 손주가 그 글을 보고 웃음을 터뜨린다. \"응원단까지 있으면 못 말리죠.\"", "Your friend pins a notice on the neighborhood board: 'Cheer squad wanted for an 80-year-old's last race.' The grandkid bursts out laughing. \"With a cheer squad, there's no stopping them.\""]],
       [["가족 일이라 끼지 않는다", "Stay out of it, it's family business"], 0, ["다음 날 할아버지가 혼자 족욕장에 앉아 있다. \"손주가 아직 화났어.\"", "Next day Grandpa sits alone at the foot bath. \"My grandkid's still upset.\""]]]],
    [["대회 일주일 전 새벽, 비가 온다. 할아버지가 우비를 입고 갑천 둔치에 서 있다. \"비 와도 대회는 하잖아.\"", "A week before the race, it rains at dawn. Grandpa stands on the Gapcheon bank in a raincoat. \"The race happens rain or shine.\""],
      [[["우산을 들고 옆에서 같이 걷는다", "Walk alongside holding an umbrella"], 1, ["할아버지가 우산을 밀어낸다. \"우산은 학생 써.\" 둘 다 젖어서 족욕장으로 돌아온다. 김이 모락모락 난다.", "Grandpa pushes the umbrella back. \"You use it.\" Both soaked, you return to the foot bath. Steam rises everywhere."]],
       [["오늘은 쉬시고 족욕만 하자고 한다", "Suggest skipping the run and just soaking today"], 1, ["\"쉬는 것도 연습이지.\" 할아버지가 의외로 순순히 발을 담근다. \"손주가 그러더라. 쉬는 날을 지켜야 마지막까지 간다고.\"", "\"Rest is training too.\" Grandpa soaks their feet without a fight. \"My grandkid said keeping rest days gets you to the end.\""]],
       [["빗길이 미끄러우니 그냥 간다", "The path is slippery; you head home"], 0, ["창밖으로 우비 입은 작은 사람이 혼자 달려간다.", "Through the window, a small figure in a raincoat runs past alone."]]]],
    [["대회 날, 결승선 앞. 할아버지가 손주와 나란히 마지막 직선 주로로 들어온다. 기록판 숫자가 1시간을 넘어간다.", "Race day, the finish line. The grandpa enters the final straight side by side with their grandkid. The clock passes one hour."],
      [[["결승선 옆에서 이름을 크게 부른다", "Shout their name from beside the finish line"], 1, ["할아버지가 손을 번쩍 든다. 결승선을 지나 운동화를 벗더니 밑창 빈칸에 오늘 날짜를 적는다. 그리고 족욕 소금 한 봉지를 건넨다. \"학생 몫. 발은 평생 쓰는 거야.\"", "Grandpa throws their hand up. Past the line, Grandpa pulls off a shoe and writes today's date in the last blank. Then Grandpa hands you a bag of foot salt. \"Yours. You'll use those feet your whole life.\""]],
       [["마지막 100m를 같이 뛴다", "Run the last 100 m with them"], 1, ["셋이 나란히 결승선을 넘는다. 손주가 울고 할아버지가 웃는다. \"다음 달엔 족욕장에서 보세.\"", "The three of you cross together. The grandkid cries; the grandpa laughs. \"See you at the foot bath next month.\""]],
       [["사진만 찍고 바로 간다", "Snap a photo and leave"], 0, ["사진 속 할아버지는 흐릿하다. 그만큼 빨랐나 보다.", "In the photo Grandpa's a blur. Must have been that fast."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.foot_salt) K.bag.ITEMS.foot_salt = { ic: "🧂", n: ["족욕 소금", "Foot bath salt"], price: 0, buff: 10, d: ["유성 족욕장 할아버지가 준 소금. 들고 있으면 10분 동안 XP +10%.", "Salt from the Yuseong foot bath grandpa. Hold it for +10% XP for 10 minutes."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("footbath1:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("footbath2:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🩴 유성 족욕장에서 스톱워치 소리가 들린다.", "🩴 A stopwatch beeps at the Yuseong foot bath."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "footbath"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("foot_salt", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("족욕장의 마지막 완주", "The foot bath grandpa's last race"));
      if (good) K.life?.add?.("social", 8);
      K.emit("footbath", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🩴", color: "#5fa8d3", t: L("족욕장의 마지막 완주", "The foot bath grandpa's last race"), m: L(`${S.step + 1}/${N}장, 유성`, `Chapter ${S.step + 1}/${N}, Yuseong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "footbath"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, "🩴 " + L("족욕장의 마지막 완주", "The foot bath grandpa's last race"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("유성 족욕장 할아버지 운동화 밑창엔 날짜 네 개가 적혀 있다.", "Four dates are written inside the Yuseong grandpa's shoe sole."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yuseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("footbath3:" + S.step + a) - mix("footbath3:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "footbath-done";
            p.append(el("p", null, res.gift ? L("족욕 소금을 가방에 넣었다. 온천 냄새가 살짝 난다.", "You tuck the foot salt into your bag. It smells faintly of the hot springs.") : L("족욕장 할아버지가 스톱워치를 목에 걸고 손을 흔든다.", "The foot bath grandpa waves, stopwatch around their neck.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.footBath = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
