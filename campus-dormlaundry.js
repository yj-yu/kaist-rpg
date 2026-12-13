/* campus-dormlaundry.js: 🧺 기숙사 세탁실. 기숙사 건물 카드에 '세탁실' 단추. 하루 한 번 빨래를 돌리며(게임 40분) 세탁실에서 생기는 일 하나를 겪는다.
   - 일은 다섯 가지 중 날마다 하나(남의 빨래가 끝난 채 세탁기에, 세제가 떨어짐, 건조기 고장, 짝 잃은 양말, 새벽 세탁실 음악). 고르는 답마다 결과가 다르다.
   - 늘 청결 +70, XP 10. 남의 빨래를 곱게 꺼내 쪽지를 남기면 다음 날 고맙다는 쪽지와 초콜릿(가방 choco). 친구(우정 1단계 이상)가 같은 세탁실에 있으면 세제 빌릴 때 우정 +1.
   이벤트 dormLaundry {kind, pick}
   API: KRPG.dormLaundry = {open(), wash(pick), today(), KINDS, state}  저장 "kaist.dormlaundry.v1" {day, n, thanks}  끄기 ?dormlaundry=0, 시험 ?dormlaundryany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dormlaundry=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.dormlaundry.v1", ANY = /[?&]dormlaundryany=1\b/.test(location.search);
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // id, 상황, 답 [글, 결과, 더 걸리는 분]
  const KINDS = [
    ["done", ["하나 남은 세탁기에 남의 빨래가 다 돈 채 들어 있다.", "The only free washer still holds someone's finished load."], [
      [["주인이 올 때까지 기다린다", "Wait for the owner"], ["20분 뒤 주인이 헐레벌떡 왔다. \"죄송해요!\" 하며 꾸벅.", "Twenty minutes later the owner rushes in. \"Sorry!\" A quick bow."], 20],
      [["곱게 꺼내 바구니에 담고 쪽지를 남긴다", "Move it gently to a basket and leave a note"], ["'먼저 돌릴게요. 바구니에 곱게 담아 뒀어요.' 쪽지를 붙였다.", "You leave a note: 'Went ahead. Your clothes are in the basket, folded neatly.'"], 5],
      [["꺼내서 세탁기 위에 올려 둔다", "Pile it on top of the machine"], ["빨래 더미가 기울어 바닥에 양말 한 짝이 떨어졌다. 조금 찜찜하다.", "The pile tips and a sock lands on the floor. You feel a bit bad."], 0]]],
    ["soap", ["세제 통을 열었더니 텅 비었다.", "You open the detergent. Empty."], [
      [["옆 사람에게 한 번만 빌린다", "Ask the person next to you for a capful"], ["\"얼마든지요.\" 다음에 갚기로 했다.", "\"Sure, go ahead.\" You promise to pay it back."], 0],
      [["기숙사 편의점에 다녀온다", "Run to the dorm convenience store"], ["작은 세제 한 통. 왕복 15분.", "A small bottle of detergent. Fifteen minutes there and back."], 15],
      [["세제 없이 물로만 돌린다", "Wash with water only"], ["옷이 빳빳하다. 그래도 땀 냄새는 빠졌다.", "The clothes come out stiff. At least the sweat smell's gone."], 0]]],
    ["dryer", ["건조기에 '고장' 종이가 붙어 있다.", "A sign on the dryer says 'Out of order.'"], [
      [["관리실에 알린다", "Report it to the dorm office"], ["\"내일 기사님 오세요. 알려 줘서 고마워요.\"", "\"A repair tech comes tomorrow. Thanks for telling us.\""], 5],
      [["방 창가에 넌다", "Hang it by your window"], ["창가에 빨래가 줄줄이. 방에 섬유유연제 냄새가 돈다.", "A row of laundry by the window. The room smells of fabric softener."], 10],
      [["옆 동 세탁실까지 간다", "Go to the next building's laundry room"], ["옆 동은 줄이 없었다. 대신 20분 걸었다.", "No line next door. Twenty minutes of walking, though."], 20]]],
    ["sock", ["세탁기 안쪽에서 내 것이 아닌 양말 한 짝이 나왔다.", "A sock that isn't yours turns up inside the drum."], [
      [["세탁실 분실물 바구니에 넣는다", "Put it in the laundry room lost-and-found basket"], ["바구니엔 이미 짝 잃은 양말이 일곱 짝. 여기도 사연이 많다.", "Seven lonely socks already in there. This room has stories."], 0],
      [["'짝 찾습니다' 쪽지를 붙인다", "Post a 'Seeking my other half' note"], ["양말 그림까지 그려 붙였다. 지나가던 사람이 웃는다.", "You even draw the sock. Someone passing by laughs."], 5],
      [["창틀에 올려 둔다", "Leave it on the window ledge"], ["양말이 창밖을 본다. 주인도 언젠가 보겠지.", "The sock gazes outside. Its owner will see it someday."], 0]]],
    ["music", ["누가 세탁기 위에 휴대폰을 두고 노래를 틀어 놨다.", "Someone left a phone on a washer, playing music."], [
      [["빨래 도는 동안 같이 듣는다", "Listen along while the laundry spins"], ["주인이 돌아와 \"이 노래 아세요?\" 하고 웃는다. 이야기가 길어졌다.", "The owner returns. \"You know this song?\" You end up chatting a while."], 10],
      [["조금만 줄여 달라고 부탁한다", "Ask them to turn it down a bit"], ["\"앗, 늦은 시간이죠.\" 볼륨이 내려갔다.", "\"Oh, it's late, right.\" The volume drops."], 0],
      [["이어폰을 낀다", "Put in your earbuds"], ["세탁기 소리와 내 노래가 섞인다. 나쁘지 않다.", "The washer hum blends with your own playlist. Not bad."], 0]]]
  ];
  let S = { day: -1, n: 0, thanks: -1, gave: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const today = () => KINDS[mix(d() + ":laundry") % KINDS.length];
    const friendHere = () => { const ls = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1); return ls.length ? ls[mix(d() + ":lf") % ls.length].id : null; };
    function wash(pick) {
      if (S.day === d() || ![0, 1, 2].includes(pick)) return null;
      const k = today(), o = k[2][pick];
      S.day = d(); S.n++;
      if (k[0] === "done" && pick === 1) S.thanks = d() + 1;
      save();
      K.clock?.advance?.(40 + o[2]);
      K.life?.add?.("clean", 70);
      if (k[0] === "music" && pick === 0) K.life?.add?.("social", 15);
      K.rpg?.addXP?.(10, L("기숙사 빨래", "Dorm laundry"));
      let extra = null;
      if (k[0] === "soap" && pick === 0) { const f = friendHere(); if (f) { K.bonds?.add?.(f, 1, "laundry"); extra = L(`알고 보니 옆 사람은 ${K.specials?.info?.(f)?.name || "친구"}였다.`, `Turns out the person next to you was ${K.specials?.info?.(f)?.name || "a friend"}.`); } }
      K.emit("dormLaundry", { kind: k[0], pick });
      return { line: P(o[1]), extra };
    }
    // 다음 날 고맙다는 쪽지
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.thanks >= 0 && d() >= S.thanks && !document.querySelector("dialog[open]")) {
        S.thanks = -1; S.gave++; save();
        K.bag?.add?.("choco", 1);
        K.toast?.("🧺 " + L("세탁실 내 칸에 쪽지와 초콜릿 하나: '어제 빨래 곱게 꺼내 줘서 고마워요!'", "A note and a chocolate on your laundry shelf: 'Thanks for moving my clothes so gently yesterday!'"), true);
      }
    });
    let dialog = null;
    function open(msg) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "dormlaundry"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🧺 기숙사 세탁실", "🧺 Dorm laundry room"))];
      if (msg) parts.push(msg);
      else if (S.day === d()) parts.push(el("p", null, L("오늘 빨래는 이미 했어요. 건조대에서 햇볕 냄새가 나요.", "You already did laundry today. The drying rack smells like sunshine.")));
      else {
        const k = today();
        parts.push(el("p", "sub", L("빨래 한 판(40분). 그런데…", "One load (40 min). But then…")), el("p", "say", P(k[1])));
        k[2].forEach((o, i) => { const b = btn(P(o[0]) + (o[2] ? L(` (+${o[2]}분)`, ` (+${o[2]} min)`) : ""), () => { const r = wash(i); if (!r) return open(); const p = el("div"); p.id = "dormlaundry-done"; p.append(el("p", "say", r.line)); if (r.extra) p.append(el("p", null, r.extra)); p.append(el("p", "sub", L("빨래 끝. 청결 +70", "Laundry done. Cleanliness +70"))); open(p); }); b.dataset.pick = i; parts.push(b); });
      }
      const row = el("div", "row"), c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => dialog.close(); row.append(c); parts.push(row);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "dorm") return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#dormlaundry-card")?.remove();
      const box = el("div", "fact"); box.id = "dormlaundry-card";
      const b = el("button", null, L("🧺 세탁실 가기", "🧺 Go to the laundry room")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); rw.before(box);
    });
    K.dormLaundry = { open, wash, today, KINDS, get state() { return S; } };
  });
})();
