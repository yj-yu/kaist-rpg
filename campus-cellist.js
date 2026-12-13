/* campus-cellist.js: 🎻 지하철 첼로 그 사람. 도시철도에서 자꾸 마주치는 회사원 "한결"(지어낸 인물, 대학 때 오케스트라에서 첼로를 했다)과의 시내 이야기 여섯 장.
   - 도시철도에서 내릴 때 셋에 하나꼴(장 사이 하루 이상, 버스 그 사람 장면이 기다리는 중이면 미룸)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1~4장: 첼로 케이스, 시청역 연습, 동네 아마추어 오케스트라 오디션 고민, 오디션 곡 고르기. 다정하거나 맞는 고르기면 정 +1.
   - 5장: 합격 소식과 첫 연주회 초대(다음 토요일 18~21시, 둔산 시청 쪽 dunsan-tanbang 300m).
   - 6장: 그날 그 동네에 가면 연주회 장면. 정 4 이상이면 송진 조각(가방 rosin)을 받는다. 못 가면 다음 날 영상과 문자(이야기는 끝남, 송진은 없음).
   이벤트 cellist {step, good, done, warm, went}
   API: KRPG.cellist = {open(), pick(i), ready(), concert(), STEPS, state}  저장 "kaist.cellist.v1"  끄기 ?cellist=0, 시험 ?cellistany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cellist=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.cellist.v1", ANY = /[?&]cellistany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["퇴근길 지하철. 커다란 첼로 케이스가 덜컹하며 내 발등에 닿는다. 정장 입은 사람이 얼굴이 빨개진다. \"죄, 죄송해요!\"", "Evening subway. A big cello case lurches into your foot. The person in a suit turns red. \"S-sorry!\""],
      [[["\"괜찮아요. 첼로예요? 멋있네요.\"", "\"It's fine. Is that a cello? Cool.\""], 1, ["\"대학 때 하던 거예요. 다시 해 보려고요.\" 케이스를 꼭 끌어안는다.", "\"I played in college. Trying to pick it up again.\" They hug the case tight."]],
       [["말없이 발을 뺀다", "Silently move your foot"], 0, ["그 사람이 몇 번 더 고개를 숙이고는 다음 역에서 내린다.", "They bow a few more times and get off at the next station."]]]],
    [["시청역 대합실. 피아노 옆 기둥에 기대 누가 첼로를 켜고 있다. 지난번 그 사람이다. 활이 몇 번 미끄러진다.", "City Hall Station concourse. Someone's playing cello against a pillar by the piano. It's that person again. The bow slips a few times."],
      [[["끝날 때까지 서서 듣고 박수 친다", "Stay till the end and clap"], 1, ["\"들으셨어요? 아, 부끄럽다.\" 이름은 한결, 회사 다닌 지 칠 년째라고 한다.", "\"You heard that? Embarrassing.\" Their name is Hangyeol, seven years at the same company."]],
       [["\"한 곡 더 해 주세요!\"", "\"One more, please!\""], 1, ["한결이 웃으며 짧은 곡을 하나 더 켠다. 지나가던 아이가 따라 흥얼거린다.", "Hangyeol laughs and plays one more short piece. A passing kid hums along."]],
       [["시간이 없어 지나간다", "No time, walk past"], 0, ["뒤에서 첼로 소리가 멀어진다.", "The cello fades behind you."]]]],
    [["한결이 지하철 손잡이를 잡고 한숨을 쉰다. \"동네 아마추어 오케스트라 오디션이 있는데, 회사원이 이 나이에 무슨… 싶어서요.\"", "Hangyeol sighs, holding the strap. \"There's an audition for a community orchestra, but at my age, with a day job… I don't know.\""],
      [[["\"이 나이니까 하는 거죠. 보러 갈게요.\"", "\"That's exactly why. I'll come watch.\""], 1, ["한결이 손잡이를 고쳐 잡는다. \"…그럼 신청해 볼게요.\"", "Hangyeol tightens their grip. \"…Okay, I'll apply.\""]],
       [["\"연습 시간은 있어요? 현실적으로.\"", "\"Do you even have time to practice? Realistically.\""], 0, ["\"그렇죠…\" 한결의 어깨가 조금 내려간다.", "\"Right…\" Hangyeol's shoulders drop a little."]],
       [["\"저도 시청역 피아노 쳐요. 같이 연습해요.\"", "\"I play the City Hall Station piano too. Let's practice together.\""], 1, ["\"진짜요? 그럼 혼자가 아니네요.\" 처음으로 크게 웃는다.", "\"Really? Then I'm not alone.\" The first big laugh you've heard from them."]]]],
    [["\"오디션 곡을 못 정하겠어요. 들어 봐 줄래요?\" 한결이 이어폰 한쪽을 건넨다. 세 곡.", "\"I can't pick an audition piece. Will you listen?\" Hangyeol hands you one earbud. Three pieces."],
      [[["빠르고 화려한 곡", "The fast, flashy one"], 0, ["\"이건 손이 아직 안 따라와요…\" 한결이 고개를 젓는다.", "\"My fingers can't keep up with this one yet…\" Hangyeol shakes their head."]],
       [["대학 때 처음 배운 느린 곡", "The slow piece they first learned in college"], 1, ["\"이거 켤 때가 제일 저 같아요.\" 한결이 눈을 감고 손가락으로 무릎을 짚는다.", "\"This is the one that feels most like me.\" Hangyeol closes their eyes and fingers the notes on their knee."]],
       [["요즘 유행하는 영화 음악", "A trendy movie theme"], 0, ["\"심사위원들이 질려 할 것 같기도 하고…\"", "\"The judges might be sick of this one…\""]]]],
    [["휴대폰이 울린다. 한결이다. \"붙었어요!!! 첼로 파트 막내예요. 다음 토요일 저녁에 둔산에서 첫 연주회 하는데… 와 줄래요?\"", "Your phone buzzes. Hangyeol. \"I made it!!! Youngest in the cello section. Our first concert's next Saturday evening in Dunsan… will you come?\""],
      [[["\"당연하죠! 맨 앞줄 잡을게요.\"", "\"Of course! I'll grab the front row.\""], 1, null],
       [["\"시간 되면 갈게요.\"", "\"I'll come if I can.\""], 0, null]]]
  ];
  let S = { step: 0, warm: 0, day: -1, ready: false, done: 0, concert: -1, went: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const wd = () => K.clock?.calendar?.weekday ?? (d() % 7);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.rosin) K.bag.ITEMS.rosin = { ic: "🟫", n: ["한결의 송진 조각", "Hangyeol's piece of rosin"], price: 0, buff: 10, d: ["첫 연주회 날 받은 첼로 송진 한 조각. 들고 있으면 10분 동안 XP +10%.", "A chip of cello rosin from the first concert. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= STEPS.length || e?.mode !== "subway") return;
      if (K.busBuddy?.ready?.()) return;
      if (!ANY && (d() <= S.day || mix("cel:" + d() + ":" + (e.to || "")) % 3 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🎻 지하철에 첼로 케이스를 멘 그 사람이 보인다.", "🎻 That person with the cello case is on the train again."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < STEPS.length;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      if (S.step === STEPS.length) { const ahead = ((6 - wd() + 7) % 7) || 7; S.concert = d() + ahead; }
      save();
      K.rpg?.addXP?.(good ? 15 : 5, L("지하철 첼로", "Subway cello"));
      if (good) K.life?.add?.("social", 8);
      K.emit("cellist", { step, good, done: false, warm: S.warm, went: false });
      return { good, warm: S.warm, react: c[2], invite: S.step === STEPS.length };
    }
    const concertNow = () => !S.done && S.step === STEPS.length && (ANY || (d() === S.concert && h() >= 18 && h() < 21));
    function concert() {
      if (!concertNow() || !near()) return null;
      S.done = 1; S.went = 1; save();
      const gift = S.warm >= 4; if (gift) { reg(); K.bag?.add?.("rosin", 1); }
      K.rpg?.addXP?.(80 + S.warm * 10, L("한결의 첫 연주회", "Hangyeol's first concert"));
      K.life?.add?.("fun", 30); K.life?.add?.("social", 20);
      K.emit("cellist", { step: STEPS.length, good: true, done: true, warm: S.warm, went: true });
      return { gift };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.done || S.step < STEPS.length || S.concert < 0) return;
      if (!document.querySelector("dialog[open]") && concertNow() && near() && !S.seen) { S.seen = 1; save(); open(); }
      if (!ANY && (d() > S.concert || (d() === S.concert && h() >= 21))) {
        S.done = 1; save();
        K.emit("cellist", { step: STEPS.length, good: false, done: true, warm: S.warm, went: false });
        K.toast?.("🎻 " + L("한결: \"객석에서 못 봤지만 괜찮아요! 영상 보낼게요. 다음 연주회엔 꼭이에요.\"", "Hangyeol: \"Didn't see you in the audience, but it's okay! I'll send the video. Next concert for sure.\""), true);
      }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (ready()) return { ic: "🎻", color: "#8e7dbe", t: L("지하철 첼로 그 사람", "The subway cellist"), m: L(`${S.step + 1}/6장`, `Chapter ${S.step + 1}/6`), go: () => open() };
      if (!S.done && S.step === STEPS.length && d() <= S.concert) return { ic: "🎻", color: "#8e7dbe", t: L("한결의 첫 연주회", "Hangyeol's first concert"), m: L("토요일 18~21시, 둔산 시청 쪽", "Saturday 18:00-21:00, Dunsan City Hall side"), go: () => open() };
      return null;
    });

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "cellist"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🎻 지하철 첼로 그 사람", "🎻 The subway cellist"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, S.went ? L("시청역을 지날 때면 가끔 한결의 첼로 소리가 들린다.", "Sometimes, passing City Hall Station, you hear Hangyeol's cello.") : L("한결이 보낸 연주회 영상을 가끔 다시 본다.", "You rewatch Hangyeol's concert video sometimes."))); return frame(parts); }
      if (S.step === STEPS.length) {
        if (concertNow() && near()) {
          parts.push(el("p", null, L("구청 강당 맨 앞줄. 무대 맨 끝 자리에 한결이 앉아 있다. 느린 곡이 시작되자 한결이 눈을 감는다.", "Front row of the district hall. Hangyeol sits at the far end of the stage. The slow piece begins, and Hangyeol closes their eyes.")));
          const b = btn(L("👏 끝까지 듣고 꽃다발을 건넨다", "👏 Listen to the end and hand over flowers"), () => { const r = concert(); if (!r) return open(); const p = el("div"); p.id = "cellist-done"; p.append(el("p", "say", L("한결: \"객석에 아는 얼굴이 있으니까 손이 안 떨렸어요.\"", "Hangyeol: \"Seeing a face I knew in the audience kept my hands steady.\""))); if (r.gift) p.append(el("p", null, L("한결이 주머니에서 송진 한 조각을 꺼내 쥐여 준다. \"첫 연주회 기념이에요.\"", "Hangyeol presses a chip of rosin into your hand. \"For my first concert.\""))); open(p); });
          b.id = "cellist-concert"; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b);
        } else parts.push(el("p", null, L(`첫 연주회: 이번 토요일 18~21시, 둔산 시청 쪽. 그 시간에 그 동네로 가면 돼요.`, `First concert: this Saturday 18:00-21:00, Dunsan City Hall side. Just be in the neighborhood then.`)));
        return frame(parts);
      }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`도시철도를 타다 보면 또 마주칠 거예요. (${S.step}/6장)`, `Keep riding the subway and you'll run into them again. (${S.step}/6)`))); return frame(parts); }
      const st = STEPS[S.step];
      parts.push(el("p", "sub", L(`${S.step + 1}/6장`, `Chapter ${S.step + 1}/6`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).sort((a, b) => mix("celo:" + S.step + a) - mix("celo:" + S.step + b));
      for (const i of ord) {
        const b = btn(P(st[1][i][0]), () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.invite) p.append(el("p", "say", L("한결: \"토요일 저녁 여섯 시부터예요. 시청 쪽 구청 강당!\"", "Hangyeol: \"Saturday from six p.m. The district hall by City Hall!\"")));
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.cellist = { open, pick, ready, concert, STEPS, get state() { return S; } };
  });
})();
