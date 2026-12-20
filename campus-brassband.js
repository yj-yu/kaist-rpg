/* campus-brassband.js: 🎺 동네 금관 합주단. 학교 관악부가 없어져 노은 공원 벤치에서 마우스피스만 부는 열네 살 은수(지어낸 인물)와 함께, 창고에 잠든 학교 악기를 빌리고 옛날 관악부였던 동네 어른을 찾아 노은 동네 금관 합주단을 꾸리는 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 마우스피스, 2장 창고 악기, 3장 가르칠 사람, 4장 연습할 곳, 5장 첫 연주. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 valve_oil(밸브 오일 한 병, 버프).
   이벤트 brassBand {step, good, done, warm}
   API: KRPG.brassBand = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.brassband.v1"  끄기 ?brassband=0, 시험 ?brassbandany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]brassband=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.brassband.v1", ANY = /[?&]brassbandany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["저녁 노은 공원. 벤치에서 '부우웅' 하는 낯선 소리가 난다. 열네 살 은수가 손바닥만 한 쇠붙이를 입에 대고 불고 있다. \"트럼펫 마우스피스예요. 학교 관악부가 올봄에 없어졌어요. 악기는 창고에 잠겼고, 이것만 들고 나왔어요.\"", "Evening in Noeun Park. A strange buzzing comes from a bench. Fourteen-year-old Eunsu is blowing into a palm-sized piece of metal. \"It's a trumpet mouthpiece. The school band got cut this spring. The instruments are locked in storage. This is all I got out.\""],
      [[["마우스피스로 무슨 곡을 연습하는지 들려 달라고 한다", "Ask Eunsu to play whatever they're practicing on the mouthpiece"], 1, ["은수가 입술을 떨며 음 몇 개를 낸다. 마우스피스만으로도 곡조가 들린다. \"관악부 마지막 연주 곡이에요. 다 같이 불 때 소리가 가슴을 치거든요. 그게 그리워서요.\"", "Eunsu buzzes a few notes. Even on the mouthpiece alone, a tune comes through. \"It was the band's last piece. When everyone plays together, the sound hits you in the chest. I miss that.\""]],
       [["관악부가 왜 없어졌는지 묻는다", "Ask why the band got cut"], 1, ["\"지도 선생님이 다른 학교로 가시고, 새로 오실 분이 없대요. 부원도 열둘밖에 안 돼서요.\" 은수가 마우스피스를 소매로 닦는다. \"그 열둘은 아직 다 불고 싶어 해요.\"", "\"The band teacher moved to another school, and no one's replacing them. And there were only twelve of us.\" Eunsu wipes the mouthpiece on a sleeve. \"All twelve still want to play.\""]],
       [["취미는 대학 가서 해도 된다고 한다", "Say hobbies can wait until college"], 0, ["은수가 마우스피스를 주머니에 넣는다. \"다들 그렇게 말해요.\" 벤치에서 일어난다.", "Eunsu pockets the mouthpiece. \"That's what everyone says.\" They get up from the bench."]]]],
    [["학교 창고 문틈으로 보이는 트럼펫, 트롬본, 호른, 튜바. 열두 대가 먼지를 덮어쓰고 있다. 교감 선생님이 말한다. \"빌려주고 싶어도 고장 나면 누가 고치고, 잃어버리면 누가 책임지니.\"", "Through a gap in the storage-room door: trumpets, trombones, horns, a tuba. Twelve instruments under dust. The vice principal says, \"I'd lend them if I could, but who fixes them if they break, and who's responsible if one goes missing?\""],
      [[["은수와 부원들이 악기마다 번호를 붙이고 대여 장부를 만들어 드린다", "Help Eunsu and the members number every instrument and draw up a loan ledger"], 1, ["\"1번 트럼펫, 은수. 빌린 날, 돌려줄 날, 상태.\" 열두 줄 장부에 부모님 서명까지 받았다. 교감 선생님이 안경을 고쳐 쓴다. \"이 정도면 학교 밖 동아리로 올려 볼 수 있겠다.\"", "\"Trumpet No. 1, Eunsu. Date out, date due, condition.\" A twelve-line ledger, with parents' signatures. The vice principal adjusts their glasses. \"With this, I can register it as an off-campus club.\""]],
       ["friend", 1, ["친구가 학교 관악 동아리를 데려온다. 대학생들이 창고 앞에 앉아 굳은 밸브를 풀고 기름을 친다. \"이 튜바는 소리가 아직 살아 있네.\" 열두 대가 하나씩 숨을 되찾는다.", "Your friend brings the campus wind ensemble. The students sit outside the storage room, loosening stuck valves and oiling them. \"This tuba still has a voice.\" One by one, the twelve instruments breathe again."]],
       [["값싼 새 악기를 사서 쓰자고 한다", "Suggest buying cheap new instruments instead"], 0, ["가격을 본 은수가 조용해진다. \"트럼펫 한 대가 제 용돈 일 년 치예요.\"", "Eunsu goes quiet at the prices. \"One trumpet is a whole year of my allowance.\""]]]],
    [["악기는 생겼는데 가르칠 사람이 없다. 동영상을 보며 불어 보지만 열두 소리가 다 따로 논다. 은수가 머리를 감싼다. \"누가 박자만 잡아 줘도 될 텐데.\"", "There are instruments now, but no one to teach. They try playing along with videos, and twelve sounds go twelve ways. Eunsu holds their head. \"If someone would just keep time for us.\""],
      [[["노은 동네 게시판에 '학창 시절 관악부였던 분 찾습니다'를 붙인다", "Post 'Looking for anyone who played in a school band' on the Noeun community board"], 1, ["사흘 만에 전화가 온다. 노은역 앞 시계 수리점 주인 기현이다. \"고등학교 때 튜바 불었어요. 삼십 년 만인데, 박자는 손이 기억하겠죠.\" 첫 연습 날, 기현이 지휘봉 대신 볼펜을 든다.", "A call comes in three days. Gihyeon, who runs the watch-repair shop by Noeun Station. \"I played tuba in high school. It's been thirty years, but my hands should remember the beat.\" At the first practice, Gihyeon holds up a ballpoint pen for a baton."]],
       [["떠난 지도 선생님께 편지를 써서 한 번만 와 달라고 부탁한다", "Write to the band teacher who left and ask them to come just once"], 1, ["답장이 온다. \"토요일마다 한 시간은 갈 수 있어.\" 첫 토요일, 선생님이 문을 열자 열두 명이 악기를 든 채 일어선다. 선생님 눈가가 붉어진다.", "A reply comes. \"I can come for an hour every Saturday.\" On the first Saturday, the teacher opens the door and twelve kids stand up, instruments in hand. The teacher's eyes go red."]],
       [["동영상으로 충분하다며 그냥 계속하라고 한다", "Say the videos are enough and they should just keep going"], 0, ["한 주 뒤, 둘이 그만둔다. \"다 같이 부는 게 아니면 혼자 하는 거랑 뭐가 달라요.\"", "A week later, two quit. \"If we're not playing together, how is it different from playing alone?\""]]]],
    [["연습할 곳이 문제다. 주민센터 다목적실을 빌렸더니 옆 작은도서관에서 쪽지가 온다. \"책 읽는 분들이 깜짝깜짝 놀라세요.\" 아파트 놀이터는 이미 민원이 들어갔다.", "Practice space is the problem. They borrowed the community center's multipurpose room, and a note came from the small library next door: \"Readers keep jumping in their seats.\" The apartment playground already drew a complaint."],
      [[["경로당에 오후 연습을 청하고, 어르신들을 첫 청중으로 모신다", "Ask the seniors' center if they can practice there in the afternoons, with the seniors as their first audience"], 1, ["경로당 어르신들이 소파를 한쪽으로 밀어 준다. 틀린 음이 나도 박수가 나온다. 한 어르신이 신청곡 쪽지를 내민다. \"다음 주엔 이것도 불어 줘.\" 옛날 노래 제목이 삐뚤빼뚤 적혀 있다.", "The seniors push the sofas to one side. Even wrong notes get applause. One of them hands over a request slip. \"Play this one next week.\" The title of an old song is written in shaky letters."]],
       [["도서관 휴관 요일과 시간을 받아 그때만 다목적실을 쓰고, 나머지는 약음기를 끼운다", "Get the library's closed hours, use the room only then, and fit mutes the rest of the time"], 1, ["게시판에 '월요일 저녁은 크게, 나머지는 약음기'가 붙는다. 도서관 사서가 쪽지를 하나 더 보낸다. \"월요일 저녁엔 저도 남아서 들을게요.\"", "A sign goes up: 'Monday evenings full volume, mutes the rest of the week.' The librarian sends another note. \"I'll stay late on Mondays to listen.\""]],
       [["악기 소리는 원래 큰 거라고 버틴다", "Insist that brass is supposed to be loud"], 0, ["주민센터에서 대여를 끊는다. 은수 무리는 한 주 동안 갈 곳이 없다.", "The community center cancels the booking. Eunsu's group has nowhere to go for a week."]]]],
    [["석 달 뒤 토요일 저녁, 노은역 광장. '노은 동네 금관 합주단' 첫 연주. 기현이 볼펜을 든다. 경로당 어르신들이 맨 앞 의자에, 도서관 사서가 그 옆에 앉았다. 은수가 트럼펫을 든다.", "Three months later, Saturday evening at Noeun Station plaza. The 'Noeun Neighborhood Brass' plays its first show. Gihyeon raises the ballpoint pen. The seniors sit in the front row, the librarian beside them. Eunsu lifts the trumpet."],
      [[["첫 곡을 경로당 어르신이 신청한 옛 노래로 하자고 은수에게 귓속말한다", "Whisper to Eunsu to open with the old song the senior requested"], 1, ["첫 소절에 어르신들이 따라 부른다. 지나가던 사람들이 걸음을 멈춘다. 은수 트럼펫이 한 번 삑 하지만 아무도 신경 쓰지 않는다. 노래가 끝나자 신청곡 쪽지를 낸 어르신이 손수건을 꺼낸다.", "At the first bars, the seniors start singing along. Passersby stop. Eunsu's trumpet squeaks once, but nobody minds. When the song ends, the senior who requested it takes out a handkerchief."]],
       [["연주가 끝나면 구경하던 아이들이 마우스피스를 불어 보게 하자고 한다", "Suggest letting the kids in the crowd try the mouthpieces after the show"], 1, ["줄이 길게 선다. 여덟 살짜리가 '뿌' 하고 소리를 내자 은수가 박수를 친다. \"저도 처음엔 그랬어요.\" 그날 합주단 가입 쪽지가 일곱 장 늘었다.", "A long line forms. An eight-year-old manages a 'pfft,' and Eunsu applauds. \"That's how I started too.\" Seven new sign-up slips that night."]],
       [["휴대폰으로 녹화만 하고 먼저 간다", "Just film it on your phone and leave early"], 0, ["지하철 계단을 내려가는데 위에서 박수가 터진다. 화면 속 소리는 가슴을 치지 않는다.", "Heading down into the subway, you hear applause break out above. The sound on your screen doesn't hit you in the chest."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.valve_oil) K.bag.ITEMS.valve_oil = { ic: "🎺", n: ["밸브 오일", "A bottle of valve oil"], price: 0, buff: 10, d: ["노은 동네 금관 합주단에서 은수가 건넨 밸브 오일 한 병. 들고 있으면 10분 동안 XP +10%.", "A bottle of valve oil Eunsu handed you at the Noeun Neighborhood Brass. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("bra:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("brassband:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🎺 노은 공원 벤치에서 마우스피스 하나가 부우웅 하고 운다.", "🎺 A lone mouthpiece buzzes from a bench in Noeun Park."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "brassband"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("valve_oil", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("동네 금관 합주단", "The neighborhood brass"));
      if (good) K.life?.add?.("social", 8);
      K.emit("brassBand", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🎺", color: "#fde68a", t: L("동네 금관 합주단", "The neighborhood brass"), m: L(`${S.step + 1}/${N}장, 노은 공원, 노은역 광장`, `Chapter ${S.step + 1}/${N}, Noeun Park, Noeun Station plaza`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "brassband"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🎺 동네 금관 합주단", "🎺 The neighborhood brass"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("노은 경로당 벽에 신청곡 쪽지가 줄줄이 붙어 있다. 주민센터 게시판엔 \"월요일 저녁은 크게, 나머지는 약음기\".", "Request slips line the wall of the Noeun seniors' center. The community-center board reads \"Monday evenings full volume, mutes the rest of the week.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 노은에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Noeun and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orbr:" + S.step + a) - mix("orbr:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "brassband-done";
            p.append(el("p", null, res.gift ? L("은수가 작은 병 하나를 건넨다. \"밸브 오일이에요. 동아리 대학생들이 남겨 준 거. 다음 연주 때 맨 앞에 앉아요.\"", "Eunsu hands you a small bottle. \"Valve oil. The college club left it for us. Sit in the front row next time.\"") : L("은수가 트럼펫을 들어 보인다. \"토요일 저녁 노은역이에요!\"", "Eunsu raises the trumpet. \"Saturday evening, Noeun Station!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.brassBand = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
