/* campus-plazasax.js: 🎷 한 곡만 부는 색소폰. 대전역 서광장에서 저녁마다 옛 노래 한 곡만 하루 마흔 번 부는 일흔 용수와, 옆자리 스무 살 기타 버스커 하랑(모두 지어낸 인물)이 상인, 역무원과 시간을 나누고 같이 무대를 여는 시내 이야기 다섯 장.
   - 버스로 대전역, 중앙시장(station-market)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 한 곡, 2장 새 곡 배우기, 3장 안내 방송, 4장 명당 다툼, 5장 생일 무대. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 sax_reed(색소폰 리드, 버프).
   이벤트 plazaSax {step, good, done, warm}
   API: KRPG.plazaSax = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.plazasax.v1"  끄기 ?plazasax=0, 시험 ?plazasaxany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]plazasax=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.plazasax.v1", ANY = /[?&]plazasaxany=1\b/.test(location.search), PLACE = "station-market";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["저녁, 대전역 서광장. 낡은 색소폰 소리가 퍼진다. 같은 옛 노래다. 끝나면 처음부터 다시. 일흔 용수가 눈을 감고 분다. 광장 건너 김밥집 사장님이 머리를 감싼다. \"저 곡을 하루에 마흔 번 들어. 꿈에도 나와.\"", "Evening at the west plaza of Daejeon Station. The sound of an old saxophone drifts across. The same old song. When it ends, it starts again. Seventy-year-old Yongsu plays with eyes closed. Across the plaza, the owner of a gimbap shop holds their head. \"Forty times a day I hear that song. It's in my dreams.\""],
      [[["한 곡이 끝났을 때 용수에게 왜 이 곡만 부는지 조용히 여쭌다", "When the song ends, quietly ask Yongsu why they only play this one"], 1, ["용수가 색소폰을 무릎에 내린다. \"먼저 간 짝이 좋아하던 노래야. 이것만 귀로 배웠어. 악보는 못 읽고.\" 잠시 말이 없다. \"다른 걸 불면 그 사람한테 미안할 것 같아서.\"", "Yongsu lowers the sax to their knee. \"My partner, who passed, loved this song. It's the only one I learned by ear. Can't read music.\" A pause. \"Playing anything else feels like letting them down.\""]],
       [["김밥집에 들러 사장님 사정을 듣는다", "Stop by the gimbap shop and hear the owner out"], 1, ["\"나도 처음엔 좋았어. 근데 석 달째야. 손님들도 웃다가 지쳐.\" 사장님이 김밥을 썰다 멈춘다. \"싫어서 그런 게 아니야. 한 곡만 아니면 돼. 저 어르신 소리는 좋거든.\"", "\"I liked it at first. But it's been three months. Even customers laugh, then get tired.\" The owner stops slicing. \"It's not that I dislike it. Just not one song. That old-timer has a good sound.\""]],
       [["역 앞에서 시끄러우니 경찰에 알리자고 한다", "Suggest reporting the noise to the police"], 0, ["김밥집 사장님이 손을 내젓는다. \"그렇게까진 말고.\" 색소폰 소리가 다시 처음부터 시작된다.", "The gimbap owner waves the idea off. \"Not that far.\" The sax starts the song over from the top."]]]],
    [["용수가 결심한다. \"딱 한 곡만 더 배워 볼까.\" 그런데 악보를 못 읽으니 어디서부터 해야 할지 모른다. 광장 반대편에서 스무 살 하랑이 기타를 치며 노래하고 있다.", "Yongsu decides. \"Maybe just one more song.\" But without reading music, they don't know where to start. On the other side of the plaza, twenty-year-old Harang is singing and playing guitar."],
      [[["하랑에게 용수에게 귀로 곡을 가르쳐 줄 수 있는지 부탁한다", "Ask Harang if they could teach Yongsu a song by ear"], 1, ["하랑이 기타를 메고 건너온다. \"저도 악보 못 읽어요. 귀로 해요.\" 한 소절 치고, 용수가 따라 분다. 틀리면 다시. 한 시간 뒤, 김밥집 사장님이 고개를 든다. \"어, 다른 노래다.\"", "Harang slings the guitar and walks over. \"I can't read music either. All by ear.\" Harang plays a phrase, Yongsu echoes it. Wrong note, again. An hour later, the gimbap owner looks up. \"Hey, that's a different song.\""]],
       ["friend", 1, ["친구가 학교 재즈 동아리를 데려온다. 대학생들이 용수가 좋아할 옛 노래 열 곡을 골라 녹음해 온다. 휴대폰에 담아 이어폰을 꽂아 드린다. \"반복 재생 누르시면 돼요.\" 용수가 이어폰을 꽂고 고개를 끄덕인다. \"이거면 밤새 배우겠다.\"", "Your friend brings the campus jazz club. The students record ten old songs Yongsu might like and load them onto a phone with earbuds. \"Just press repeat.\" Yongsu puts in the earbuds and nods. \"With this, I'll learn all night.\""]],
       [["다른 데 가서 불면 되지 않냐고 한다", "Ask why they don't just go play somewhere else"], 0, ["용수가 광장을 둘러본다. \"여기가 짝이랑 기차 기다리던 자리야.\" 다시 그 곡을 분다.", "Yongsu looks around the plaza. \"This is where my partner and I used to wait for trains.\" The same song starts again."]]]],
    [["역무원이 광장으로 나온다. \"어르신, 열차 안내 방송이 색소폰에 묻혀요. 어제 한 분이 열차를 놓치셨어요.\"", "A station attendant comes out to the plaza. \"Excuse me, the train announcements are getting drowned out by the sax. Yesterday someone missed their train.\""],
      [[["안내 방송이 나오면 역무원이 손을 들고, 그동안 용수가 멈추기로 신호를 정한다", "Agree on a signal: when an announcement comes on, the attendant raises a hand and Yongsu pauses"], 1, ["역무원이 출입문 앞에 선다. 방송이 나오자 손을 든다. 용수가 색소폰을 내린다. 방송이 끝나자 손을 내린다. 용수가 이어서 분다. 광장 사람들이 그 박자에 익숙해진다. 누군가 웃는다. \"방송도 곡의 일부네.\"", "The attendant stands at the entrance. When an announcement comes on, a hand goes up. Yongsu lowers the sax. Announcement ends, hand comes down, Yongsu picks up where they left off. People on the plaza get used to the rhythm. Someone laughs. \"The announcements are part of the song now.\""]],
       [["광장 출입문 반대쪽 끝으로 자리를 옮기고 소리가 역이 아닌 쪽을 향하게 한다", "Move to the far end of the plaza, away from the entrance, and face the bell away from the station"], 1, ["스무 걸음 옮기고 방향을 튼다. 역무원이 안에서 방송을 틀어 보고 엄지를 든다. \"이제 잘 들려요.\" 대신 김밥집 쪽으로 더 가까워졌다. 사장님이 창문을 연다. \"새 곡이면 괜찮아.\"", "Twenty paces over, turned around. The attendant tests an announcement from inside and gives a thumbs-up. \"Clear now.\" It's closer to the gimbap shop, though. The owner opens the window. \"As long as it's a new song, I'm fine.\""]],
       [["광장은 모두의 것이라며 그대로 하자고 한다", "Say the plaza belongs to everyone, so carry on as is"], 0, ["역무원이 관리 사무소에 보고한다. 다음 주부터 광장 공연은 허가제로 바뀐다.", "The attendant reports it to the management office. Starting next week, plaza performances need a permit."]]]],
    [["하랑이 굳은 얼굴로 온다. \"저녁 여섯 시부터 여덟 시가 사람 제일 많은데, 어르신이 그 시간을 다 쓰세요. 저도 그 시간에 불러야 공연비를 받아요.\" 용수도 한 발 물러서지 않는다. \"내가 여기 먼저 왔어.\"", "Harang comes over, face tight. \"Six to eight is the busiest time, and you take all of it. I need that time slot to make any tips.\" Yongsu won't budge. \"I was here first.\""],
      [[["한 시간씩 나누고, 마지막 삼십 분은 둘이 같이 하자고 한다", "Suggest splitting it an hour each, with the last thirty minutes played together"], 1, ["여섯 시 용수, 일곱 시 하랑, 일곱 시 반부터는 기타와 색소폰. 첫날 합주에서 관객이 두 배가 된다. 하랑 기타 가방에 지폐가 쌓인다. 하랑이 반을 용수 쪽으로 민다. 용수가 다시 민다.", "Six o'clock, Yongsu. Seven, Harang. From seven-thirty, guitar and sax. On the first night of playing together, the crowd doubles. Bills pile up in Harang's guitar case. Harang pushes half toward Yongsu. Yongsu pushes it back."]],
       [["광장에 버스킹 시간표판을 세워 다른 버스커들까지 시간을 적게 한다", "Put up a busking schedule board on the plaza for all the street performers to sign up"], 1, ["분필 칠판 하나. 요일마다 칸. 하루 만에 마술사, 비보이, 하모니카 동호회가 이름을 적는다. 역무원이 맨 위에 쓴다. '안내 방송 땐 잠깐 멈춤.' 김밥집 사장님이 칠판을 보고 웃는다. \"이제 한 곡만 듣는 일은 없겠네.\"", "One chalkboard, a column for each day. Within a day, a magician, a breakdancer, and a harmonica club have signed up. The attendant writes at the top: 'Pause for announcements.' The gimbap owner looks at it and laughs. \"No more one-song days.\""]],
       [["먼저 온 사람이 임자라고 한다", "Say first come, first served"], 0, ["하랑이 기타를 챙겨 다른 광장으로 간다. 용수가 다시 혼자 그 곡을 분다.", "Harang packs up the guitar and heads to another plaza. Yongsu plays the song alone again."]]]],
    [["한 달 뒤 저녁. 하랑이 몰래 알아낸 용수의 일흔한 번째 생일이다. 시간표판에 오늘은 한 줄만 적혀 있다. '7시, 용수 생일 무대.' 김밥집 사장님이 김밥 한 판을 들고 나왔다. 광장에 사람이 모인다.", "A month later, evening. Harang found out it's Yongsu's seventy-first birthday. Today the schedule board has just one line: '7 p.m., Yongsu's birthday show.' The gimbap owner comes out with a whole tray of gimbap. A crowd gathers."],
      [[["마지막 곡은 그 옛 노래로, 이번엔 하랑 기타와 함께 하자고 한다", "Suggest closing with that old song, this time with Harang on guitar"], 1, ["새로 배운 곡 아홉. 그리고 마지막. 그 옛 노래. 하랑 기타가 처음으로 반주를 깐다. 용수가 눈을 감는다. 김밥집 사장님이 따라 흥얼거린다. \"이 곡 이렇게 좋은 줄 처음 알았네.\"", "Nine newly learned songs. Then the last one: that old song. For the first time, Harang's guitar plays along underneath. Yongsu closes their eyes. The gimbap owner hums along. \"Never knew this song was so beautiful.\""]],
       [["김밥집 사장님 신청곡을 받아 첫 곡으로 하자고 한다", "Suggest opening with a request from the gimbap owner"], 1, ["사장님이 쑥스러워하며 제목을 적는다. 신혼여행 때 기차에서 듣던 노래다. 용수가 한 소절 듣더니 바로 분다. 귀로 배운 솜씨다. 사장님이 앞치마로 눈가를 누른다. \"마흔 번 들은 보람이 있네.\"", "The owner, a bit embarrassed, writes down a title: a song they heard on the train during their honeymoon. Yongsu listens to one phrase and plays it straight off, all by ear. The owner presses an apron to their eyes. \"Worth all forty times a day.\""]],
       [["생일 축하한다고 하고 먼저 기차 타러 간다", "Wish Yongsu happy birthday and go catch your train"], 0, ["역 안으로 들어가는데 광장에서 박수가 터진다. 마지막 곡이 무엇이었는지는 기차 안에서 짐작만 한다.", "Heading into the station, you hear applause from the plaza. On the train, you can only guess what the last song was."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.sax_reed) K.bag.ITEMS.sax_reed = { ic: "🎷", n: ["색소폰 리드", "A saxophone reed"], price: 0, buff: 10, d: ["대전역 서광장 용수가 쓰던 색소폰 리드 하나. 들고 있으면 10분 동안 XP +10%.", "A saxophone reed Yongsu used on the Daejeon Station west plaza. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("pla:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("plazasax:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🎷 대전역 서광장, 같은 옛 노래 한 곡이 끝나고 다시 처음부터 시작된다.", "🎷 On Daejeon Station's west plaza, the same old song ends and starts over from the top."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "plazasax"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("sax_reed", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("한 곡만 부는 색소폰", "The one-song saxophone"));
      if (good) K.life?.add?.("social", 8);
      K.emit("plazaSax", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🎷", color: "#fcd34d", t: L("한 곡만 부는 색소폰", "The one-song saxophone"), m: L(`${S.step + 1}/${N}장, 대전역 서광장`, `Chapter ${S.step + 1}/${N}, Daejeon Station west plaza`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "plazasax"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🎷 한 곡만 부는 색소폰", "🎷 The one-song saxophone"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("대전역 서광장에 분필 칠판 하나가 서 있다. 요일마다 버스커 이름이 빼곡하고, 맨 위엔 \"안내 방송 땐 잠깐 멈춤\".", "A chalkboard stands on Daejeon Station's west plaza, each day packed with performers' names. At the top: \"Pause for announcements.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대전역에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daejeon Station and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orpl:" + S.step + a) - mix("orpl:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "plazasax-done";
            p.append(el("p", null, res.gift ? L("용수가 리드 하나를 건넨다. \"다 쓴 거야. 근데 그 노래는 이걸로 백 번은 불었지.\"", "Yongsu hands you a reed. \"Worn out. But I played that song a hundred times on it.\"") : L("하랑이 기타 줄을 튕기며 손을 흔든다. \"저녁 일곱 시 반, 합주 시간이에요!\"", "Harang strums and waves. \"Seven-thirty tonight, duet time!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.plazaSax = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
