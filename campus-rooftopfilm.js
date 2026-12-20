/* campus-rooftopfilm.js: 📽️ 옥상 영화의 밤. 송촌동 오래된 아파트 관리사무소 남궁 과장님(지어낸 인물)과 이웃끼리 얼굴 익히는 옥상 영화 상영회를 여는 시내 이야기 다섯 장.
   - 버스로 대덕, 송촌(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 모르는 이웃, 2장 낡은 빔 프로젝터, 3장 틀어도 되는 영화, 4장 비 예보, 5장 상영의 밤. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 film_ticket(손으로 쓴 옥상 영화 입장권, 버프).
   이벤트 rooftopFilm {step, good, done, warm}
   API: KRPG.rooftopFilm = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.rooftopfilm.v1"  끄기 ?rooftopfilm=0, 시험 ?rooftopfilmany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]rooftopfilm=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.rooftopfilm.v1", ANY = /[?&]rooftopfilmany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["송촌동 오래된 아파트 관리사무소. 과장님이 게시판 앞에서 머리를 긁는다. \"택배 잘못 간 걸 아무도 안 찾아가. 옆집이 누군지 몰라서.\" 게시판 구석에 \"옥상 개방 행사 아이디어 모집\" 종이가 붙어 있다.", "The management office of an old Songchon-dong apartment complex. The manager scratches their head at the bulletin board. \"Misdelivered packages sit here forever. No one knows who lives next door.\" A corner notice reads: \"Ideas wanted for a rooftop open day.\""],
      [[["\"옥상에서 영화를 틀면 어때요?\" 하고 묻는다", "Ask, \"What about showing a movie on the roof?\""], 1, ["남궁 과장님 눈이 커진다. \"벽이 하얀 데가 있긴 해. 근데 빔 프로젝터가 창고에 십 년째 있어서.\"", "Manager Namgung's eyes widen. \"There's a white wall up there. But the projector has sat in storage for ten years.\""]],
       [["게시판에 쪽지로 이웃 의견을 먼저 받아 보자고 한다", "Suggest gathering neighbors' ideas on the board first"], 1, ["사흘 뒤 쪽지가 열두 장. 그중 다섯 장이 \"옛날 영화 보고 싶어요.\" 과장님: \"영화로 가자.\"", "Three days later, twelve notes. Five say, \"I'd love to watch an old movie.\" The manager: \"Movie it is.\""]],
       [["택배만 찾아 주고 나온다", "Just help sort the packages and leave"], 0, ["택배 둘이 주인을 찾는다. 남은 상자들은 그대로다.", "Two packages find their owners. The rest stay put."]]]],
    [["창고에서 꺼낸 빔 프로젝터. 켜 보니 화면이 누렇고 흐릿하다. 과장님: \"새로 사기엔 관리비가 빠듯해.\"", "The projector from storage powers on, but the picture is yellow and blurry. The manager: \"The maintenance budget can't stretch to a new one.\""],
      [[["렌즈와 먼지 필터부터 닦고 초점을 다시 맞춘다", "Clean the lens and dust filter first, then refocus"], 1, ["먼지 덩어리가 필터에서 쏟아진다. 닦고 나니 화면이 하얘진다. 초점 고리를 돌리자 글자가 또렷해진다. 과장님: \"고장이 아니라 먼지였네.\"", "A clump of dust pours out of the filter. Clean, the picture turns white. A twist of the focus ring and text sharpens. The manager: \"Not broken. Just dusty.\""]],
       ["friend", 1, ["친구가 램프 사용 시간을 메뉴에서 찾아본다. \"아직 반도 안 썼어요. 색 설정이 엉켜 있었네.\" 초기화하자 색이 돌아온다.", "Your friend finds the lamp hours in the menu. \"Not even half used. The color settings were scrambled.\" A reset brings the colors back."]],
       [["새로 사자고 주민 모금을 하자고 한다", "Suggest a resident fundraiser for a new one"], 0, ["과장님이 고개를 젓는다. \"첫 행사부터 돈 걷으면 아무도 안 와.\"", "The manager shakes their head. \"Ask for money at the first event and nobody comes.\""]]]],
    [["\"옛날 영화\"를 틀기로 했다. 과장님: \"근데 아무 영화나 틀어도 되나? 여러 사람 앞에서 트는 건 다르다던데.\"", "An old movie it is. The manager: \"But can we show just any film? I hear showing to a crowd is different.\""],
      [[["공공 상영이 허락된 영화나 저작권이 끝난 옛 영화 목록을 찾아본다", "Look for films cleared for public screening or old films out of copyright"], 1, ["공공 영상 자료실 공개 목록에서 흑백 영화 몇 편을 찾는다. 과장님이 \"우리 어머니가 좋아하던 거다\" 하고 하나를 고른다.", "You find a few black-and-white films on a public film archive list. The manager points at one. \"My mother loved this.\""]],
       [["주민센터에 공동체 상영 절차를 물어본다", "Ask the community center about community screening rules"], 1, ["주민센터 직원이 공공 상영 가능한 영화 목록과 신청서를 준다. \"동네 행사면 이렇게 하시면 돼요.\"", "The center staff hand over a list of screenable films and a form. \"For a neighborhood event, this is how.\""]],
       [["휴대폰에 있는 최신 영화를 틀자고 한다", "Suggest playing a new release from your phone"], 0, ["과장님이 손을 내젓는다. \"관리사무소가 그걸 했다가 일 나면 내 책임이야.\"", "The manager waves it off. \"If the office gets in trouble for that, it's on me.\""]]]],
    [["상영 전날. 일기 예보에 \"내일 밤 비 올 확률 60%\". 과장님 얼굴이 굳는다. \"벌써 백 명이 온다고 했는데.\"", "The day before. The forecast says a 60% chance of rain tomorrow night. The manager's face falls. \"A hundred people already said they're coming.\""],
      [[["비가 오면 지하 주차장 벽에 트는 계획 둘을 같이 세운다", "Make a backup plan to project on the underground garage wall if it rains"], 1, ["주차장 벽도 하얗다. 의자 배치를 둘로 그려 게시판에 붙인다. \"비 오면 B1.\" 과장님이 숨을 내쉰다.", "The garage wall is white too. You draw two seating plans and post them: \"If it rains, B1.\" The manager exhales."]],
       [["옥상 천막을 빌릴 곳을 찾는다", "Find somewhere to borrow a rooftop tent"], 1, ["경로당 행사용 천막이 있다. 어르신들이 \"영화 보는 데 쓰면 좋지\" 하며 직접 날라 준다.", "The senior center has an event tent. The elders carry it up themselves. \"Good use for it.\""]],
       [["취소 공지를 미리 붙이자고 한다", "Suggest posting a cancellation notice now"], 0, ["과장님이 종이를 들었다 내려놓는다. \"60%면 40%는 안 온다는 거잖아.\"", "The manager picks up paper, then sets it down. \"Sixty means forty percent it doesn't rain.\""]]]],
    [["상영의 밤. 비는 오지 않았다. 옥상에 돗자리와 의자가 빼곡하다. 흑백 화면이 하얀 벽에 뜨자 어르신 한 분이 대사를 따라 읊는다. 옆자리 처음 보는 이웃이 웃는다.", "Screening night. No rain. Mats and chairs crowd the rooftop. When the black-and-white picture appears on the wall, an elder recites the lines along with it. The stranger in the next seat laughs."],
      [[["쉬는 시간에 이웃끼리 동 호수를 적은 이름표를 나눠 준다", "At intermission, hand out name tags with building and unit numbers"], 1, ["\"아, 702호세요? 택배가 늘 우리 집에 와요!\" 여기저기서 웃음이 터진다. 과장님이 이름표를 한 묶음 더 꺼낸다.", "\"Oh, you're 702? Your packages always come to us!\" Laughter breaks out all over. The manager pulls out another stack of tags."]],
       [["영사기 옆에서 초점과 소리를 지킨다", "Stay by the projector minding focus and sound"], 1, ["끝날 때까지 화면이 흔들리지 않는다. 엔딩 자막이 오르자 옥상 전체가 박수를 친다. 과장님이 네 어깨를 두드린다.", "The picture never wavers. When the credits roll, the whole roof applauds. The manager pats your shoulder."]],
       [["모기가 많아 중간에 내려간다", "Too many mosquitoes, go down halfway"], 0, ["계단을 내려가는데 위에서 웃음소리가 들린다.", "Going down the stairs, you hear laughter above."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.film_ticket) K.bag.ITEMS.film_ticket = { ic: "📽️", n: ["옥상 영화 입장권", "Rooftop movie ticket"], price: 0, buff: 10, d: ["남궁 과장님이 손으로 써 준 1번 입장권. \"옥상 영화의 밤, 자리 아무 데나.\" 들고 있으면 10분 동안 XP +10%.", "Ticket number 1, handwritten by Manager Namgung: \"Rooftop Movie Night, sit anywhere.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("roo:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("rooftopfilm:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("📽️ 송촌동 아파트 관리사무소 게시판에 새 종이가 붙어 있다.", "📽️ A new notice is up on the Songchon apartment office board."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "rooftopfilm"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("film_ticket", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("옥상 영화의 밤", "Rooftop movie night"));
      if (good) K.life?.add?.("social", 8);
      K.emit("rooftopFilm", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "📽️", color: "#fbbf24", t: L("옥상 영화의 밤", "Rooftop movie night"), m: L(`${S.step + 1}/${N}장, 송촌`, `Chapter ${S.step + 1}/${N}, Songchon`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "rooftopfilm"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("📽️ 옥상 영화의 밤", "📽️ Rooftop movie night"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("송촌동 아파트 게시판에 \"다음 옥상 영화 투표\" 종이가 붙어 있다. 택배 칸이 텅 비었다. 다들 서로 갖다 준다고 한다.", "A \"Vote for the next rooftop movie\" sheet is up on the Songchon board. The package shelf is empty: neighbors deliver to each other now."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대덕, 송촌에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daedeok and Songchon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orro:" + S.step + a) - mix("orro:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "rooftopfilm-done";
            p.append(el("p", null, res.gift ? L("정리하던 과장님이 남은 입장권 첫 장을 건넨다. 손글씨로 \"1번\"이라고 적혀 있다. \"다음에도 영사기 맡아 줘.\"", "Packing up, the manager hands you the first ticket, marked \"No. 1\" by hand. \"Run the projector next time too.\"") : L("과장님이 돗자리를 말며 손을 흔든다. 옥상 벽에 아직 하얀 빛이 남아 있다.", "The manager waves while rolling up a mat. A pale glow lingers on the rooftop wall.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.rooftopFilm = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
