/* campus-recordshop.js: 📀 레코드 가게의 마지막 신청곡. 은행동 골목 지하 레코드 가게를 이달 말 닫는 남 사장님(지어낸 인물)과 마지막 "신청곡의 밤"을 여는 시내 이야기 다섯 장.
   - 버스로 대흥 은행 선화(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 문 닫는다는 종이, 2장 신청곡 쪽지 벽, 3장 늘어진 턴테이블 벨트, 4장 토요일 손님 찾기, 5장 신청곡의 밤. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 record_note(사장님이 준 신청곡 쪽지 한 장, 버프).
   이벤트 recordShop {step, good, done, warm}
   API: KRPG.recordShop = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.recordshop.v1"  끄기 ?recordshop=0, 시험 ?recordshopany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]recordshop=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.recordshop.v1", ANY = /[?&]recordshopany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["은행동 골목, 계단을 내려가면 나오는 지하 레코드 가게. 문에 손글씨 종이가 붙어 있다. \"이달 말까지만 엽니다. 그동안 고마웠습니다.\" 안에서 흰 앞치마를 두른 사장님이 판을 상자에 담는다.", "Down a flight of stairs off an Eunhaeng-dong alley is a basement record shop. A handwritten note on the door: \"Open until the end of the month. Thank you for everything.\" Inside, the owner in a white apron is packing records into boxes."],
      [[["\"정말 닫으세요?\"", "\"You're really closing?\""], 1, ["\"서른두 해 했어요. 건물이 팔려서.\" 남 사장님이 판 하나를 들어 먼지를 분다. \"아쉬운 건 손님들한테 인사를 못 하는 거지.\"", "\"Thirty-two years. The building was sold.\" Owner Nam blows dust off a record. \"What bothers me is not getting to say goodbye to the regulars.\""]],
       [["상자 나르는 걸 거든다", "Help carry the boxes"], 1, ["판 상자는 생각보다 무겁다. 계단을 두 번 오르내리자 사장님이 캔 커피를 내민다. \"학생 손이 빠르네.\"", "Record boxes are heavier than they look. After two trips up the stairs Owner Nam hands you a can of coffee. \"Quick hands.\""]],
       [["떨이 상자만 훑고 나온다", "Flip through the bargain bin and leave"], 0, ["천 원짜리 판 하나를 산다. 사장님이 봉투에 넣어 주며 짧게 웃는다.", "You buy a thousand-won record. Owner Nam bags it with a brief smile."]]]],
    [["계산대 뒤 벽에 누렇게 바랜 쪽지가 빼곡하다. 날짜, 노래 제목, 이름 한 글자. \"손님들이 듣고 싶은 곡 적어 두던 거예요. 마지막 날 이 쪽지 노래를 다 틀어 주고 싶은데, 연락처가 하나도 없네.\"", "The wall behind the counter is covered with yellowed slips: a date, a song title, one letter of a name. \"Customers wrote down songs they wanted to hear. I'd like to play every one on the last day, but I don't have a single phone number.\""],
      [[["쪽지 노래 목록으로 \"신청곡의 밤\" 안내문을 만들어 골목에 붙이자고 한다", "Suggest a \"Request Night\" poster listing the songs, posted around the alley"], 1, ["\"노래 제목을 보면 자기 쪽지인 줄 알겠지.\" 사장님이 매직을 꺼낸다. 둘이 앉아 서른두 해 치 제목을 옮겨 적는다.", "\"They'll recognize their own songs.\" Owner Nam pulls out a marker. You sit together copying thirty-two years of titles."]],
       ["friend", 1, ["친구가 쪽지 벽 사진을 찍어 동네 소식 모임 게시판에 올린다. 한 시간 만에 \"이거 제 글씨예요!\" 댓글이 달린다.", "Your friend photographs the wall and posts it to the neighborhood board. Within an hour: \"That's my handwriting!\""]],
       [["\"요즘 누가 판으로 들어요\" 하고 말한다", "Say, \"Who even listens to vinyl anymore?\""], 0, ["사장님이 웃는다. \"그러게요.\" 쪽지 하나가 벽에서 떨어진다.", "Owner Nam laughs. \"Right.\" A slip falls off the wall."]]]],
    [["턴테이블에서 노래가 늘어진다. 가수 목소리가 잠에 취한 듯 느려진다. 사장님이 고개를 젓는다. \"벨트가 늘어났어. 이 기계 부품은 이제 안 나와.\"", "A song drags on the turntable, the singer sounding half asleep. Owner Nam shakes their head. \"The belt's stretched. They don't make parts for this anymore.\""],
      [[["벨트 둘레와 두께를 재서 학교 공작실에서 맞는 고무 벨트를 찾아 온다", "Measure the belt and find a matching rubber one at the campus workshop"], 1, ["새 벨트를 끼우자 노래가 제 빠르기로 돌아온다. 사장님이 회전 표시를 들여다본다. \"딱 서른셋과 삼분의 일이다.\"", "With the new belt the song returns to speed. Owner Nam checks the strobe marks. \"Exactly thirty-three and a third.\""]],
       [["손가락으로 판을 살짝 밀어 빠르기를 맞춘다", "Nudge the platter with a finger to keep speed"], 0, ["한 곡 내내 손가락을 대고 있을 수는 없다. 사장님이 웃으며 손을 내린다.", "You can't hold a finger there for a whole song. Owner Nam laughs and lowers your hand."]],
       [["사장님과 창고 부품 상자를 같이 뒤진다", "Dig through the storeroom parts boxes with them"], 1, ["맨 밑 상자에서 비닐도 안 뜯은 예비 벨트가 나온다. \"이걸 왜 잊고 있었지.\"", "At the bottom of the last box: a spare belt, still sealed. \"How did I forget this?\""]]]],
    [["쪽지 하나를 사장님이 오래 본다. \"1994년부터 토요일마다 같은 노래를 신청하던 손님이 있었어. 어느 날부터 안 오더라. 그 사람이 꼭 왔으면 좋겠는데.\"", "Owner Nam stares at one slip. \"From 1994, someone requested the same song every Saturday. Then one day they stopped coming. I really hope they come.\""],
      [[["쪽지를 들고 골목 오래된 가게들에 물어본다", "Take the slip around the alley's oldest shops and ask"], 1, ["칼국숫집 사장님이 쪽지 글씨를 알아본다. \"토요일마다 여기서 국수 먹고 내려가던 사람이네. 요즘은 선화동 쪽에서 피아노를 가르친대.\"", "The noodle shop owner recognizes the handwriting. \"Ate here every Saturday before heading down. Teaches piano over in Seonhwa-dong now.\""]],
       [["안내문 맨 위에 그 노래 제목을 크게 적는다", "Write that song's title big at the top of the poster"], 1, ["사장님이 고개를 끄덕인다. \"그 사람이면 제목만 봐도 알 거야.\"", "Owner Nam nods. \"If it's them, the title alone will tell them.\""]],
       [["\"그렇게 오래됐으면 못 찾아요\" 하고 넘긴다", "Say, \"After that long, you won't find them\""], 0, ["\"그렇겠지.\" 사장님이 쪽지를 다시 벽에 꽂는다.", "\"I suppose.\" Owner Nam pins the slip back on the wall."]]]],
    [["마지막 날 저녁. 지하 가게가 사람으로 꽉 찼다. 쪽지 주인들이 자기 노래가 나올 때마다 손을 든다. 마지막 곡 차례에 문이 열리고, 흰머리 손님이 숨을 고르며 계단을 내려온다.", "The last evening. The basement shop is packed. Each slip's owner raises a hand when their song comes on. Just before the final track, the door opens and a gray-haired customer comes down the stairs, catching their breath."],
      [[["사장님 옆에서 조용히 마지막 곡을 듣는다", "Stand beside them and listen quietly to the last song"], 1, ["토요일 노래가 흐른다. 흰머리 손님이 \"늦어서 미안해요\" 하자 사장님이 \"딱 맞춰 왔어요\" 한다.", "The Saturday song plays. The gray-haired customer says, \"Sorry I'm late,\" and Owner Nam says, \"Right on time.\""]],
       [["사장님 대신 판을 올려 드린다", "Lower the needle for them"], 1, ["바늘이 내려앉는 소리에 가게가 조용해진다. 사장님이 두 손을 앞치마에 닦고 손님에게 간다.", "The shop goes quiet at the sound of the needle. Owner Nam wipes their hands on their apron and walks over to the customer."]],
       [["사람이 너무 많아 먼저 나온다", "Leave early, it's too crowded"], 0, ["계단 위까지 노래가 따라 올라온다.", "The song follows you up the stairs."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.record_note) K.bag.ITEMS.record_note = { ic: "📀", n: ["토요일 신청곡 쪽지", "The Saturday request slip"], price: 0, buff: 10, d: ["레코드 가게 벽에서 떼어 온 1994년 쪽지. 사장님이 \"이건 학생이 가져요\" 했다. 들고 있으면 10분 동안 XP +10%.", "The 1994 slip from the record shop wall. Owner Nam said, \"You keep this one.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("rs:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("record:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("📀 은행동 골목 계단 아래에서 판 긁히는 소리가 들린다.", "📀 The crackle of vinyl rises from a basement stair in Eunhaeng-dong."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "recordshop"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("record_note", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("레코드 가게의 마지막 신청곡", "The record shop's last request"));
      if (good) K.life?.add?.("social", 8);
      K.emit("recordShop", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "📀", color: "#a78bfa", t: L("레코드 가게의 마지막 신청곡", "The record shop's last request"), m: L(`${S.step + 1}/${N}장, 은행동`, `Chapter ${S.step + 1}/${N}, Eunhaeng-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "recordshop"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("📀 레코드 가게의 마지막 신청곡", "📀 The record shop's last request"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("은행동 골목 계단 앞을 지나면 문에 새 종이가 붙어 있다. \"토요일 저녁, 신청곡 틀어 드립니다. 장소는 칼국숫집 2층.\"", "Passing the Eunhaeng-dong stairs, there's a new note on the door: \"Saturday evenings, requests played. Upstairs at the noodle shop.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대흥 은행 선화에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daeheung and Eunhaeng and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orR:" + S.step + a) - mix("orR:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "recordshop-done";
            p.append(el("p", null, res.gift ? L("불이 꺼지기 전 사장님이 벽에서 토요일 쪽지를 떼어 건넨다. \"이건 학생이 가져요. 학생 덕에 마지막 곡을 틀었어.\"", "Before the lights go out Owner Nam takes the Saturday slip off the wall and hands it to you. \"You keep this one. Thanks to you, I got to play the last song.\"") : L("사장님이 셔터를 반쯤 내리고 손을 흔든다. 계단 아래 불빛이 오래 남는다.", "Owner Nam pulls the shutter halfway and waves. The light at the bottom of the stairs lingers.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.recordShop = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
