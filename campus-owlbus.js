/* campus-owlbus.js: 🦉 올빼미 버스. 새벽 두 시 유성 온천 거리에서 손님 차를 데려다주고 나면 돌아갈 차가 없는 대리운전 추 기사님(지어낸 인물)과, 같은 새벽길이 필요한 사람들을 모아 심야 버스 시범 노선을 여는 시내 이야기 다섯 장.
   - 버스로 유성 도심(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 새벽 두 시, 2장 새벽길 지도, 3장 적자 걱정, 4장 첫 시범 운행, 5장 정식 노선. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 owl_sticker(정류장에 붙인 올빼미 스티커, 버프).
   이벤트 owlBus {step, good, done, warm}
   API: KRPG.owlBus = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.owlbus.v1"  끄기 ?owlbus=0, 시험 ?owlbusany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]owlbus=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.owlbus.v1", ANY = /[?&]owlbusany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["새벽 두 시, 유성 온천 거리. 불 꺼진 정류장에 조끼 입은 사람 여럿이 서 있다. 대리운전 기사들이다. 한 사람이 휴대폰을 보며 중얼거린다. \"관저동 손님 내려 드리고 나면 여기까지 어떻게 와.\"", "Two a.m. in the Yuseong hot-spring district. Several people in vests stand at a dark bus stop: designated drivers. One mutters at a phone. \"Once I drop the Gwanjeo client, how do I get back here?\""],
      [[["몇 시에 일이 끝나고 어디서 어디로 다니는지 여쭌다", "Ask when their shifts end and where they travel"], 1, ["\"손님 집까지는 손님 차로 가. 문제는 돌아오는 길이야.\" 추 기사님이 손가락으로 허공에 선을 긋는다. \"관저에서 유성까지 걸어서 한 시간 반.\"", "\"I get to the client's house in their car. The problem is getting back.\" Driver Chu draws a line in the air. \"Gwanjeo to Yuseong is an hour and a half on foot.\""]],
       [["다음 콜까지 같이 정류장 벤치에 앉아 기다린다", "Sit on the stop bench with them until the next call"], 1, ["벤치에 일곱이 나란히 앉는다. 서로 처음 보는 얼굴이 아니다. \"매일 밤 여기서 만나. 버스는 안 오는데.\" 다들 웃는다.", "Seven of you sit in a row. They're not strangers. \"We meet here every night. The bus never comes, though.\" Everyone laughs."]],
       [["택시를 타면 되지 않느냐고 한다", "Ask why they don't just take a taxi"], 0, ["추 기사님이 씁쓸하게 웃는다. \"택시비가 대리비의 반이야. 그럼 뭐 하러 일해.\"", "Chu smiles bitterly. \"A taxi costs half the fare I just earned. Then why work at all?\""]]]],
    [["추 기사님: \"심야 버스 얘기는 몇 년째 나와. 근데 '누가 타냐'고 하면 할 말이 없어.\"", "Chu: \"A night bus has been talked about for years. But when they ask 'Who'd ride it?' we've got nothing.\""],
      [[["대리기사님들의 새벽 귀갓길을 한 주 동안 지도에 그려 모은다", "Map the drivers' early-morning return routes for a week"], 1, ["선 마흔 개가 관저, 도안, 노은에서 유성으로 모인다. 지도 위에 굵은 길 하나가 저절로 생긴다. \"이게 노선이네.\"", "Forty lines converge on Yuseong from Gwanjeo, Doan, and Noeun. A thick path appears on the map on its own. \"That's the route.\""]],
       ["friend", 1, ["친구가 같은 새벽에 움직이는 사람들을 모아 온다. 대학병원 야간 간호사, 편의점 교대 알바, 새벽 빵집 제빵사. \"대리기사님들만이 아니었어요.\"", "Your friend tallies others on the road at that hour: night-shift nurses, convenience store shift workers, early bakers. \"It's not just the drivers.\""]],
       [["시청 게시판에 '심야 버스 만들어 주세요' 글을 올린다", "Post 'Please make a night bus' on the city board"], 0, ["추천 열둘. 답글: \"수요 조사 후 검토하겠습니다.\"", "Twelve upvotes. The reply: \"Will review after a demand survey.\""]]]],
    [["버스 회사 노선 담당 민 과장님이 지도를 본다. \"새벽에 버스 한 대 돌리면 기사 인건비가 나와요. 다섯 명 타면 적자예요.\"", "Manager Min from the bus company's route office looks at the map. \"Running one bus at night means paying a driver. If five people ride, we lose money.\""],
      [[["석 달 시범 운행을 하며 탄 사람 수를 매일 세서 보여 드리자고 한다", "Propose a three-month trial with daily rider counts"], 1, ["과장님이 수첩을 편다. \"하루 평균 서른 명 넘으면 정식으로 올려 볼게요.\" 추 기사님이 주먹을 쥔다.", "Min opens a notebook. \"Average over thirty a day and I'll push for a permanent route.\" Chu clenches a fist."]],
       [["새 노선 대신 막차 노선 하나를 새벽 세 시까지 늘려 병원, 터미널, 유성을 잇자고 한다", "Suggest extending an existing last-bus route to 3 a.m., linking the hospital, terminal, and Yuseong"], 1, ["과장님 눈이 커진다. \"차고지가 그쪽이라 회차하면서 돌면 되겠네. 기름값만 더 들어.\"", "Min's eyes widen. \"The depot's that way anyway. It could run the loop on the way back. Just extra fuel.\""]],
       [["대리기사님들이 돈을 모아 버스를 빌리자고 한다", "Suggest the drivers pool money to charter a bus"], 0, ["추 기사님이 고개를 젓는다. \"그럴 돈이 있으면 택시 타지.\"", "Chu shakes their head. \"If we had that money, we'd take taxis.\""]]]],
    [["시범 운행 첫날 새벽. 노선은 생겼는데 정류장에 아무 표시가 없다. 버스가 빈 채로 지나간다. 다들 모르는 것이다.", "First night of the trial. The route exists, but the stops have no markings. The bus passes empty. Nobody knows."],
      [[["대리기사 단체 대화방과 병원 게시판에 시간표를 올린다", "Post the timetable in the drivers' group chat and on the hospital board"], 1, ["다음 날 새벽 두 시 반, 버스에 열넷이 탄다. 간호사 하나가 \"이거 진짜예요?\" 하고 묻는다. 추 기사님이 대답한다. \"석 달은 진짜야.\"", "Next night, two thirty a.m., fourteen people board. A nurse asks, \"Is this for real?\" Chu answers, \"For three months it is.\""]],
       [["새벽에만 타는 정류장 기둥마다 올빼미 스티커를 붙인다", "Stick owl stickers on every pole where the night bus stops"], 1, ["올빼미 스티커가 열여섯 정류장에 붙는다. 편의점 알바가 퇴근길에 스티커를 보고 휴대폰으로 찍는다. \"이거 여기 서요?\"", "Owl stickers go up at sixteen stops. A convenience store worker heading home snaps a photo. \"It stops here?\""]],
       [["타는 사람이 알아서 찾아오겠지 하고 기다린다", "Wait for riders to find it on their own"], 0, ["첫 주 하루 평균 여섯 명. 과장님 수첩에 빨간 줄이 그어진다.", "Week one averages six a day. A red line goes through Min's notebook."]]]],
    [["석 달째 마지막 밤. 하루 평균 서른여덟 명. 민 과장님이 정류장에 직접 나왔다. \"다음 달부터 정식 노선이에요. 번호는 '올빼미 1'.\"", "The last night of month three. Average: thirty-eight a day. Min comes to the stop in person. \"Starting next month it's a permanent route. The number is 'Owl 1.'\""],
      [[["추 기사님과 정식 첫 차에 같이 타서 관저까지 간다", "Ride the first official run with Chu all the way to Gwanjeo"], 1, ["창밖으로 불 꺼진 거리가 지나간다. 추 기사님이 등받이에 머리를 기댄다. \"이 시간에 앉아서 가 보는 거, 십 년 만이다.\" 간호사, 제빵사, 알바생이 같은 칸에서 꾸벅꾸벅 존다.", "Dark streets slide past. Chu leans back against the seat. \"First time in ten years I've sat down at this hour.\" A nurse, a baker, and a clerk doze in the same row."]],
       [["새벽 버스 기사님께 대리기사님들이 모은 따뜻한 커피를 전한다", "Hand the night-bus driver a hot coffee the designated drivers chipped in for"], 1, ["버스 기사님이 커피를 받아 들고 웃는다. \"밤에 운전하는 사람끼리 알지.\" 추 기사님이 엄지를 든다.", "The bus driver takes the coffee and laughs. \"People who drive at night understand each other.\" Chu gives a thumbs-up."]],
       [["정식 노선이 됐으니 이제 됐다며 집에 간다", "It's permanent, so you head home satisfied"], 0, ["첫 차가 떠난다. 정류장엔 올빼미 스티커만 남는다.", "The first run pulls away. Only the owl sticker remains at the stop."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.owl_sticker) K.bag.ITEMS.owl_sticker = { ic: "🦉", n: ["올빼미 스티커", "An owl sticker"], price: 0, buff: 10, d: ["심야 버스 정류장 기둥에 붙이고 남은 올빼미 스티커. 들고 있으면 10분 동안 XP +10%.", "A leftover owl sticker from marking the night-bus stops. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("owl:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("owlbus:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🦉 새벽 두 시 유성 온천 거리, 불 꺼진 정류장에 조끼 입은 사람들이 서 있다.", "🦉 Two a.m. in Yuseong: people in vests wait at a dark bus stop."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "owlbus"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("owl_sticker", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("올빼미 버스", "The owl bus"));
      if (good) K.life?.add?.("social", 8);
      K.emit("owlBus", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🦉", color: "#a5b4fc", t: L("올빼미 버스", "The owl bus"), m: L(`${S.step + 1}/${N}장, 유성 도심`, `Chapter ${S.step + 1}/${N}, Yuseong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "owlbus"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🦉 올빼미 버스", "🦉 The owl bus"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("유성 정류장 기둥에 올빼미 스티커가 붙어 있다. 새벽 두 시 반, \"올빼미 1\"이 서고 조끼 입은 사람들이 탄다.", "An owl sticker on the Yuseong stop pole. At 2:30 a.m., \"Owl 1\" pulls in and people in vests climb aboard."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성 도심에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yuseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orow:" + S.step + a) - mix("orow:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "owlbus-done";
            p.append(el("p", null, res.gift ? L("헤어질 때 추 기사님이 올빼미 스티커 한 장을 건넨다. \"남은 거야. 너도 밤길 다닐 때 이 표시 찾아.\"", "As you part, Chu hands you an owl sticker. \"A spare. Look for this mark when you're out late.\"") : L("추 기사님이 조끼를 여미며 손을 흔든다. 다음 콜이 울린다.", "Chu zips up the vest and waves. The next call buzzes.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.owlBus = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
