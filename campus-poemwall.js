/* campus-poemwall.js: ✒️ 늦게 배운 글씨. 탄방동 주민센터 어르신 한글 교실의 봉순 씨(지어낸 인물, 일흔여덟)와 자원봉사 현 선생님(지어낸 인물)이 처음 쓴 시로 시화전을 여는 시내 이야기 다섯 장.
   - 버스로 둔산 탄방(dunsan-tanbang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 받침에서 막힌 목소리, 2장 쓸 말이 없다, 3장 틀린 글자, 4장 이름 가리기, 5장 시화전. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 pencil_stub(봉순 씨가 준 몽당연필, 버프).
   이벤트 poemWall {step, good, done, warm}
   API: KRPG.poemWall = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.poemwall.v1"  끄기 ?poemwall=0, 시험 ?poemwallany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]poemwall=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.poemwall.v1", ANY = /[?&]poemwallany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["탄방동 주민센터 2층. 열린 창문으로 또박또박 읽는 소리가 흘러나온다. \"가, 갸, 거, 겨.\" 한 목소리가 \"닭\" 앞에서 멈춘다. \"이 받침 둘은 어떻게 읽어?\" 교실 맨 앞, 일흔여덟 살 봉순 씨다.", "Second floor of the Tanbang community center. Careful reading drifts out an open window. \"Ga, gya, geo, gyeo.\" One voice stops at 닭 (chicken). \"How do you read two final consonants?\" It's Bongsun, seventy-eight, in the front row."],
      [[["현 선생님 허락을 받고 봉순 씨 옆에 앉아 같이 읽는다", "Ask the teacher's okay and sit beside Bongsun to read together"], 1, ["\"닭, 닭.\" 두 번 따라 하자 봉순 씨가 웃는다. \"시장에서 닭 사면서 팔십 년을 말했는데, 쓴 건 처음이야.\"", "\"Dak, dak.\" After two repeats, Bongsun laughs. \"I've said it buying chicken at the market for eighty years. First time I've written it.\""]],
       [["겹받침을 짧은 노래로 만들어 같이 부르자고 한다", "Suggest turning double final consonants into a little song"], 1, ["\"닭, 흙, 읽다, 앉아.\" 교실 어르신 열둘이 박자를 맞춘다. 현 선생님이 칠판에 노랫말을 적는다.", "\"Dak, heuk, ikda, anja.\" Twelve elders clap in time. Teacher Hyeon writes the lyrics on the board."]],
       [["봉순 씨 대신 읽어 준다", "Read it for Bongsun"], 0, ["봉순 씨가 공책을 덮는다. \"남이 읽어 주는 건 팔십 년 동안 들었어.\"", "Bongsun closes the notebook. \"I've had people read to me for eighty years.\""]]]],
    [["현 선생님: \"다음 달 주민센터 로비에서 시화전을 해요. 다들 시 한 편씩.\" 봉순 씨가 연필을 내려놓는다. \"나는 쓸 말이 없어. 배운 게 없는데.\"", "Teacher Hyeon: \"Next month we're holding a poem-and-picture exhibit in the lobby. One poem each.\" Bongsun sets down the pencil. \"I've got nothing to write. I never learned anything.\""],
      [[["살면서 제일 기억나는 날을 말로 해 달라고 하고, 받아 적어 같이 줄을 나눈다", "Ask Bongsun to tell the most memorable day aloud, take it down, and break it into lines together"], 1, ["\"대전 오던 날 버스에서 이름표를 못 읽어서 세 정거장을 지나쳤어.\" 받아 적으니 그대로 시가 된다. 봉순 씨가 종이를 들여다본다. \"이게 시야?\"", "\"The day I came to Daejeon, I couldn't read the bus sign and rode three stops too far.\" Written down, it's already a poem. Bongsun peers at the page. \"That's a poem?\""]],
       ["friend", 1, ["친구가 봉순 씨 이야기를 듣고 버스와 정류장을 크레파스로 그려 온다. \"그림은 제가, 글은 봉순 씨가.\" 봉순 씨가 그림 위에 손가락으로 버스 창을 짚는다.", "Your friend listens to Bongsun's story and draws the bus and stops in crayon. \"I'll do the picture, you do the words.\" Bongsun traces the bus window with a finger."]],
       [["유명한 시를 골라 베껴 쓰자고 한다", "Suggest copying a famous poem"], 0, ["봉순 씨가 남의 시를 천천히 베낀다. 다 쓰고 나서 고개를 젓는다. \"내 얘기가 아니네.\"", "Bongsun slowly copies someone else's poem. Finished, they shake their head. \"It's not my story.\""]]]],
    [["봉순 씨 시 첫 줄: \"대전 오던 날 뻐스는 아라볼수 업는 글씨를 다라 달렷다.\" 맞춤법이 여기저기 틀렸다. 현 선생님이 빨간 펜을 들었다가 멈춘다.", "The first line of Bongsun's poem is full of misspellings, written by ear. Teacher Hyeon raises a red pen, then stops."],
      [[["원래 글씨는 그대로 두고, 바른 글자는 옆에 연필로 아주 작게 적자고 한다", "Suggest leaving Bongsun's writing as is, with corrections in tiny pencil beside it"], 1, ["큰 글씨는 봉순 씨 것, 작은 글씨는 선생님 것. 봉순 씨가 두 글씨를 번갈아 본다. \"내 글씨가 더 크네.\"", "The big letters are Bongsun's, the tiny ones the teacher's. Bongsun looks from one to the other. \"Mine are bigger.\""]],
       [["소리 나는 대로 쓴 게 이 시의 맛이라고 그대로 두자고 한다", "Say writing by ear is the poem's charm and leave it untouched"], 1, ["현 선생님이 빨간 펜을 필통에 넣는다. \"이건 시니까. 받아쓰기 시험이 아니고.\" 봉순 씨가 어깨를 편다.", "Teacher Hyeon puts the red pen away. \"It's a poem, not a spelling test.\" Bongsun sits up straighter."]],
       [["맞춤법대로 다 고쳐 깨끗이 다시 쓰자고 한다", "Suggest correcting everything and recopying it neatly"], 0, ["깨끗해진 시를 봉순 씨가 한참 본다. \"이건 선생님 글씨지.\"", "Bongsun looks at the tidy copy a long while. \"That's the teacher's handwriting.\""]]]],
    [["전시 일주일 전. 봉순 씨가 이름 칸을 손으로 가린다. \"손주들이 와서 보면 어떡해. 할미가 이제 글 배운다고 놀릴 거야.\"", "A week before the exhibit, Bongsun covers the name line with a hand. \"What if the grandkids come and see? They'll tease me for only now learning to write.\""],
      [[["이름 대신 시에 어울리는 호를 하나 짓자고 한다", "Suggest choosing a pen name that fits the poem instead"], 1, ["\"세 정거장.\" 봉순 씨가 소리 내어 웃는다. \"그래, 내 호는 세 정거장이다.\" 이름 칸에 크게 쓴다.", "\"Three Stops.\" Bongsun laughs out loud. \"Fine, my pen name is Three Stops.\" They write it big on the name line."]],
       [["전시 전에 손주에게 시를 편지로 먼저 보내 보자고 한다", "Suggest mailing the poem to a grandchild before the exhibit"], 1, ["사흘 뒤 손주에게서 답장이 온다. 삐뚤빼뚤한 초등학생 글씨. \"할머니 시 최고. 나도 세 정거장 지나친 적 있어.\" 봉순 씨가 답장을 지갑에 넣는다.", "Three days later a reply comes in a grade schooler's wobbly hand. \"Best poem ever. I rode past my stop once too.\" Bongsun tucks it into their wallet."]],
       [["부끄러우면 전시에서 빼자고 한다", "Suggest leaving it out of the exhibit if it's embarrassing"], 0, ["봉순 씨가 시를 공책 사이에 끼운다. 로비 벽에 빈자리가 하나 남는다.", "Bongsun slips the poem between notebook pages. One empty spot is left on the lobby wall."]]]],
    [["시화전 날. 주민센터 로비 벽에 시 열두 편이 걸렸다. '세 정거장' 앞에 사람들이 오래 서 있다. 봉순 씨가 지팡이를 짚고 벽 앞에 선다.", "Exhibit day. Twelve poems hang on the lobby wall. People linger in front of 'Three Stops.' Bongsun stands before the wall with a cane."],
      [[["어르신들이 자기 시를 직접 소리 내어 읽는 시간을 만든다", "Set up a time for each elder to read their own poem aloud"], 1, ["봉순 씨 차례. \"대전 오던 날.\" 겹받침 하나 틀리지 않는다. 다 읽자 손주가 맨 앞에서 박수를 친다.", "Bongsun's turn. \"The day I came to Daejeon.\" Not one double consonant wrong. When it ends, a grandchild in the front row claps first."]],
       [["시마다 아래에 관람객이 답장 쪽지를 붙이는 자리를 만든다", "Add a spot under each poem for visitors to stick reply notes"], 1, ["'세 정거장' 아래 쪽지가 스무 장. \"저도 엄마한테 이 시 보여 드릴게요.\" 봉순 씨가 쪽지를 하나하나 소리 내어 읽는다.", "Twenty notes under 'Three Stops.' \"I'll show this poem to my mom.\" Bongsun reads each note aloud, one by one."]],
       [["사진만 찍고 다음 일정으로 간다", "Take a photo and head to your next plan"], 0, ["사진 속 봉순 씨가 지팡이를 꼭 쥐고 있다. 로비가 조용하다.", "In the photo Bongsun grips the cane tight. The lobby is quiet."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.pencil_stub) K.bag.ITEMS.pencil_stub = { ic: "✒️", n: ["봉순 씨의 몽당연필", "Bongsun's pencil stub"], price: 0, buff: 10, d: ["한글 교실에서 봉순 씨가 손가락만 해질 때까지 쓴 연필. 들고 있으면 10분 동안 XP +10%.", "The pencil Bongsun wore down to a finger's length in literacy class. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("poe:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("poemwall:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("✒️ 탄방동 주민센터 창문에서 \"가, 갸, 거, 겨\" 읽는 소리가 들린다.", "✒️ \"Ga, gya, geo, gyeo\" drifts from a Tanbang community center window."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "poemwall"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("pencil_stub", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("늦게 배운 글씨", "Letters learned late"));
      if (good) K.life?.add?.("social", 8);
      K.emit("poemWall", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "✒️", color: "#e9d5ff", t: L("늦게 배운 글씨", "Letters learned late"), m: L(`${S.step + 1}/${N}장, 둔산 탄방`, `Chapter ${S.step + 1}/${N}, Tanbang`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "poemwall"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("✒️ 늦게 배운 글씨", "✒️ Letters learned late"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("탄방동 주민센터 로비에 \"세 정거장\" 시가 아직 걸려 있다. 아래 붙은 답장 쪽지가 서른 장으로 늘었다.", "\"Three Stops\" still hangs in the Tanbang community center lobby. The reply notes underneath have grown to thirty."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 둔산 탄방에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Tanbang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orpo:" + S.step + a) - mix("orpo:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "poemwall-done";
            p.append(el("p", null, res.gift ? L("시화전이 끝나고 봉순 씨가 손가락만 한 몽당연필을 건넨다. \"이걸로 닭을 처음 썼어. 너 가져.\"", "After the exhibit, Bongsun hands you a finger-length pencil stub. \"I wrote my first 닭 with this. You keep it.\"") : L("봉순 씨가 지팡이를 들어 인사한다. 교실 창문에서 \"닭, 흙, 읽다, 앉아\" 노래가 들린다.", "Bongsun lifts the cane in farewell. From the classroom window: \"Dak, heuk, ikda, anja.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.poemWall = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
