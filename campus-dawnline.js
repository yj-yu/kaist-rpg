/* campus-dawnline.js: 🍵 새벽 다섯 시의 줄. 대전역 동광장 인력사무소 앞에서 처음 일감을 기다리는 스물셋 누리(지어낸 인물)와 서른 해 목수 일을 한 쉰여덟 태경이, 보리차 주전자 하나로 시작해 새벽 쉼터를 얻는 시내 이야기 다섯 장.
   - 버스로 대전역, 중앙시장(station-market)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 첫 새벽, 2장 추위, 3장 첫 일감, 4장 받지 못한 일당, 5장 새벽 쉼터. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 barley_tea(보리차 티백, 버프).
   이벤트 dawnLine {step, good, done, warm}
   API: KRPG.dawnLine = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.dawnline.v1"  끄기 ?dawnline=0, 시험 ?dawnlineany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dawnline=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.dawnline.v1", ANY = /[?&]dawnlineany=1\b/.test(location.search), PLACE = "station-market";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["새벽 다섯 시, 대전역 동광장 인력사무소 앞. 입김 속에 스무 명쯤이 줄을 섰다. 맨 끝에 운동화를 신은 스물셋 누리가 손을 비빈다. 앞에 선 쉰여덟 태경이 장갑 한 켤레를 내민다. \"처음이지? 운동화로는 현장에 못 들어가.\"", "Five a.m., outside a day-labor office on the east plaza of Daejeon Station. About twenty people stand in line, breath fogging. At the very end, twenty-three-year-old Nuri, in sneakers, rubs their hands together. Fifty-eight-year-old Taegyeong, ahead of them, holds out a pair of gloves. \"First time? They won't let you on site in sneakers.\""],
      [[["누리 옆에 서서 어떻게 여기까지 왔는지 묻는다", "Stand next to Nuri and ask how they ended up here"], 1, ["\"편의점 야간 하다 가게가 문을 닫았어요. 학자금 갚을 날은 다가오고요. 하루 일당이 제일 세다길래.\" 누리가 운동화 끝을 내려다본다. \"근데 뭘 챙겨 와야 하는지도 몰랐어요.\"", "\"I worked nights at a convenience store, then it closed. Student loan payments keep coming. I heard day labor pays the most.\" Nuri looks down at their sneakers. \"I didn't even know what to bring.\""]],
       [["태경에게 첫날 꼭 알아야 할 것을 여쭌다", "Ask Taegyeong what a first-timer needs to know"], 1, ["태경이 손가락을 하나씩 꼽는다. \"안전화, 장갑, 물. 모르면 모른다고 말하고. 다치면 일당보다 손해야.\" 누리를 힐끗 본다. \"나도 서른 해 전엔 저 자리에 섰어.\"", "Taegyeong counts on their fingers. \"Safety boots, gloves, water. If you don't know, say so. Getting hurt costs more than a day's pay.\" They glance at Nuri. \"Thirty years ago, I stood right there.\""]],
       [["이런 일 말고 다른 일을 알아보라고 한다", "Tell Nuri they should look for some other kind of work"], 0, ["누리가 웃지도 않는다. \"알아봤어요. 다 알아봤어요.\" 줄이 한 칸 앞으로 간다.", "Nuri doesn't even smile. \"I looked. I looked everywhere.\" The line shuffles forward one place."]]]],
    [["영하 칠 도. 사무소 문은 여섯 시에 열린다. 한 시간을 길에서 떨어야 한다. 태경이 언 손으로 종이컵을 감싼다. 컵 안은 비어 있다. \"뜨거운 물 한 잔이면 버티는데.\"", "Minus seven degrees. The office doesn't open until six. An hour of shivering on the street. Taegyeong cups an empty paper cup in frozen hands. \"One cup of hot water and I could make it.\""],
      [[["시장 국밥집 사장님께 새벽마다 보리차 큰 주전자를 끓여 줄 수 있는지 여쭌다", "Ask the market gukbap restaurant owner if they could boil a big kettle of barley tea every dawn"], 1, ["\"우리 가게 네 시에 육수 올리니까, 옆에 주전자 하나 더 얹으면 돼.\" 이튿날 새벽, 사무소 앞에 김 나는 주전자가 놓인다. 줄 선 사람들이 하나둘 컵을 든다. 태경이 첫 잔을 누리에게 건넨다.", "\"I start the broth at four anyway. One more kettle on the stove's no trouble.\" The next dawn, a steaming kettle sits outside the office. One by one, people in line pick up cups. Taegyeong hands the first one to Nuri."]],
       ["friend", 1, ["친구가 학교 봉사 동아리를 깨운다. 대학생 넷이 새벽 다섯 시에 핫팩 한 상자와 보온병을 들고 나타난다. \"시험 기간이라 어차피 밤새웠어요.\" 줄 선 사람들이 피식 웃으며 핫팩을 받는다.", "Your friend rouses the campus volunteer club. At five a.m., four students show up with a box of hand warmers and thermoses. \"It's exam week, we were up all night anyway.\" The people in line chuckle as they take the warmers."]],
       [["자판기 커피를 한 잔씩 뽑아 돌린다", "Buy everyone a cup of vending-machine coffee"], 0, ["한 번은 고맙다. 다음 날 새벽, 자판기 앞엔 아무도 없고 컵은 다시 비어 있다.", "It's appreciated, once. The next dawn, no one's at the machine, and the cups are empty again."]]]],
    [["여섯 시 반. 일감이 하나둘 나간다. 누리 이름은 끝내 불리지 않는다. 사무소 직원이 말한다. \"경력 없으면 현장에서 안 받아요. 안전교육 이수증도 없고.\"", "Six-thirty. Jobs go out one by one. Nuri's name is never called. The office clerk says, \"Sites won't take you without experience. And you don't have a safety training certificate.\""],
      [[["누리에게 건설 현장 기초 안전교육(네 시간)을 먼저 받게 하고 교육장을 같이 찾아본다", "Get Nuri signed up for the four-hour basic construction-safety course and look up a training center together"], 1, ["토요일 오전 네 시간 교육. 누리가 이수증을 코팅해 지갑에 넣는다. 월요일 새벽, 사무소 직원이 이수증을 보고 고개를 끄덕인다. \"이제 이름 올려 줄게요.\"", "A four-hour course on Saturday morning. Nuri laminates the certificate and tucks it in their wallet. Monday at dawn, the clerk checks it and nods. \"Now I can put your name down.\""]],
       [["태경이 누리를 자기 목수 팀 조수로 데려가자고 사무소에 말한다", "Have Taegyeong tell the office they'll take Nuri on as an assistant for their carpentry crew"], 1, ["태경이 사무소 창구에 몸을 기댄다. \"내가 데리고 다닐게. 첫날은 자재만 날라.\" 현장 가는 승합차에서 태경이 누리에게 줄자를 쥐여 준다. \"치수 읽는 것부터 배워.\"", "Taegyeong leans on the office counter. \"I'll take them along. First day, they just carry materials.\" In the van to the site, Taegyeong presses a tape measure into Nuri's hand. \"Start by learning to read measurements.\""]],
       [["경력을 대충 지어서 말하라고 한다", "Tell Nuri to just make up some experience"], 0, ["현장에서 반장이 대패를 건넨다. 누리가 손을 못 댄다. 점심 전에 돌려보내진다.", "On site, the foreman hands over a plane. Nuri doesn't know where to start. They're sent home before lunch."]]]],
    [["두 주 뒤. 누리 얼굴이 굳어 있다. \"하청 업체가 일주일 치 일당을 안 줘요. 다음 달에 준다는데, 연락이 안 돼요.\" 태경이 한숨을 쉰다. \"이 바닥에서 제일 흔한 일이야.\"", "Two weeks later. Nuri's face is tight. \"The subcontractor won't pay a week of wages. They say next month, but they won't pick up.\" Taegyeong sighs. \"Most common thing in this line of work.\""],
      [[["누리가 휴대폰에 남긴 출근 사진, 승합차 시간, 현장 이름으로 일한 날 기록을 정리하게 한다", "Help Nuri put together a record of every workday from phone photos, van times, and site names"], 1, ["날짜, 현장, 시간, 같이 일한 사람. 일곱 줄 표가 만들어진다. 태경이 들여다본다. \"이런 거 만들 줄 알았으면 내가 떼인 돈도 받았을 텐데.\" 누리가 그 표를 사무소 직원에게 보여 준다. 직원이 업체에 전화를 건다.", "Date, site, hours, coworkers. A seven-row table takes shape. Taegyeong leans in. \"If I'd known to make one of these, I'd have gotten back what I was owed too.\" Nuri shows the table to the clerk, who calls the company."]],
       [["고용노동부 상담 전화(1350)에 같이 전화해 체불 신고 방법을 묻는다", "Call the labor ministry helpline (1350) together and ask how to report unpaid wages"], 1, ["상담사가 차근차근 알려 준다. \"일한 날 증거만 있으면 신고하실 수 있어요.\" 누리가 받아 적는다. 이틀 뒤, 업체에서 먼저 전화가 온다. \"이번 주 안에 넣어 드릴게요.\"", "The counselor explains step by step. \"As long as you have proof of the days worked, you can file.\" Nuri writes it down. Two days later, the company calls first. \"We'll pay you this week.\""]],
       [["처음엔 다 그렇다며 참으라고 한다", "Say everyone goes through it at first, so just put up with it"], 0, ["누리가 입을 다문다. 그 주 일당은 끝내 들어오지 않는다.", "Nuri goes silent. That week's pay never comes."]]]],
    [["석 달 뒤 새벽. 중앙시장 상인회가 사무소 옆 빈 점포를 새벽 네 시부터 일곱 시까지 쉼터로 내줬다. 문 위에 손글씨 간판: '새벽 쉼터'. 안은 아직 텅 비어 있다.", "Three months later, at dawn. The Central Market merchants' association has lent the empty shop next to the office as a shelter from four to seven a.m. A handwritten sign over the door: 'Dawn Shelter.' Inside, it's still bare."],
      [[["태경이 현장에서 남은 각목으로 쉼터 긴 의자를 짜게 돕는다", "Help Taegyeong build long benches for the shelter from leftover site lumber"], 1, ["태경이 톱질하고 누리가 못을 박는다. 긴 의자 셋. 태경이 의자 다리를 손바닥으로 탁 친다. \"이제 서서 안 기다려도 되네.\" 첫 손님들이 의자에 앉아 김 나는 컵을 든다.", "Taegyeong saws, Nuri hammers. Three long benches. Taegyeong slaps a bench leg. \"No more waiting on our feet.\" The first arrivals sit down with steaming cups."]],
       [["쉼터 벽에 '처음 온 사람 챙길 것' 목록을 누리가 쓰게 한다", "Have Nuri write a 'what to bring your first day' list for the shelter wall"], 1, ["'안전화, 장갑, 물, 안전교육 이수증, 일한 날 사진 찍기, 모르면 묻기.' 그날 새벽, 운동화를 신은 열아홉 살이 문을 열고 들어온다. 누리가 장갑 한 켤레를 내민다. \"처음이죠?\"", "'Safety boots, gloves, water, safety certificate, photo every workday, ask when you don't know.' That dawn, a nineteen-year-old in sneakers comes through the door. Nuri holds out a pair of gloves. \"First time?\""]],
       [["쉼터가 생겼으니 이제 됐다며 먼저 간다", "Say the shelter's open so you're done, and head off"], 0, ["역 광장을 가로지르는데 쉼터 창문에 김이 서린다. 안에서 웃음소리가 들린다. 문을 다시 열기엔 좀 멀리 왔다.", "Crossing the station plaza, you see the shelter window fog up. Laughter comes from inside. You've walked a little too far to go back in."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.barley_tea) K.bag.ITEMS.barley_tea = { ic: "🍵", n: ["보리차 티백", "A barley tea bag"], price: 0, buff: 10, d: ["대전역 새벽 쉼터에서 누리가 챙겨 준 보리차 티백. 들고 있으면 10분 동안 XP +10%.", "A barley tea bag Nuri slipped you at the Daejeon Station dawn shelter. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("daw:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("dawnline:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🍵 새벽 대전역 동광장, 인력사무소 앞 줄에서 입김이 피어오른다.", "🍵 Breath fogs over the line outside a day-labor office on Daejeon Station's east plaza at dawn."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "dawnline"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("barley_tea", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("새벽 다섯 시의 줄", "The five a.m. line"));
      if (good) K.life?.add?.("social", 8);
      K.emit("dawnLine", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🍵", color: "#bbf7d0", t: L("새벽 다섯 시의 줄", "The five a.m. line"), m: L(`${S.step + 1}/${N}장, 대전역 동광장 인력사무소 앞`, `Chapter ${S.step + 1}/${N}, Day-labor office, Daejeon Station east plaza`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "dawnline"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🍵 새벽 다섯 시의 줄", "🍵 The five a.m. line"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("대전역 동광장 옆 빈 점포에 \"새벽 쉼터\" 간판이 걸려 있다. 각목 긴 의자 셋, 보리차 주전자, 벽에는 \"처음 온 사람 챙길 것\" 목록.", "A \"Dawn Shelter\" sign hangs over an old shop by Daejeon Station's east plaza. Three lumber benches, a kettle of barley tea, and a \"what to bring your first day\" list on the wall."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대전역에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daejeon Station and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orda:" + S.step + a) - mix("orda:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "dawnline-done";
            p.append(el("p", null, res.gift ? L("누리가 주머니에서 보리차 티백 하나를 꺼낸다. \"국밥집 사장님이 한 상자 주셨어요. 추운 날 꼭 드세요.\"", "Nuri pulls a barley tea bag from a pocket. \"The gukbap owner gave us a whole box. Have one on a cold day.\"") : L("태경이 쉼터 문 앞에서 컵을 들어 보인다. \"새벽에 지나가면 한 잔 하고 가!\"", "Taegyeong raises a cup at the shelter door. \"Passing by at dawn? Stop in for a cup!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.dawnLine = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
