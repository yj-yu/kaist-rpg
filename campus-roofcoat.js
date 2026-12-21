/* campus-roofcoat.js: 🏚️ 여덟 집의 옥상. 갈마동 오래된 4층 빌라 꼭대기 층 옥분 할머니 천장에 장마 빗물이 새자, 1층에 사는 회사원 상현, 동네 방수 가게 기순 사장님(모두 지어낸 인물)과 주인공이 빌라 여덟 집이 함께 옥상 방수를 하도록 반상회를 꾸리는 시내 이야기 다섯 장.
   - 버스로 월평, 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 양동이, 2장 반상회, 3장 견적서, 4장 칠하는 날, 5장 다음 장마. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 roof_chip(옥상 방수 페인트 조각, 버프).
   이벤트 roofCoat {step, good, done, warm}
   API: KRPG.roofCoat = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.roofcoat.v1"  끄기 ?roofcoat=0, 시험 ?roofcoatany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]roofcoat=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.roofcoat.v1", ANY = /[?&]roofcoatany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["장마 셋째 날, 갈마동 오래된 4층 빌라 꼭대기 집. 옥분 할머니 방 천장에 누런 얼룩이 번지고, 양동이 셋에 물이 똑똑 떨어진다. 할머니가 걸레를 짜며 말한다. \"작년엔 하나였는데. 옥상이 다 갈라졌어. 근데 나 혼자 고칠 돈이 어딨어.\"", "Day three of the monsoon, the top unit of an old four-story villa in Galma-dong. A yellow stain spreads across Grandma Okbun's ceiling, and water drips into three buckets. Grandma wrings out a rag. \"Last year it was one bucket. The roof's cracked all over. But where would I get the money to fix it alone?\""],
      [[["옥상에 같이 올라가 갈라진 데를 사진으로 찍고, 어디서 물이 드는지 확인한다", "Go up to the roof together, photograph the cracks, and find where the water gets in"], 1, ["옥상 바닥 초록 칠이 거북이 등처럼 갈라졌다. 배수구엔 낙엽이 꽉 찼다. 물이 빠지지 못하고 고여 틈으로 스민다. 사진 열두 장. 옥분 할머니가 배수구를 보며 말한다. \"저거라도 내가 치울걸.\" 둘이 낙엽을 긁어낸다. 물이 꿀렁 빠진다.", "The green coating on the roof is cracked like a turtle shell. The drain is packed with leaves. The water can't run off, so it pools and seeps into the cracks. Twelve photos. Grandma Okbun looks at the drain. \"I should've at least cleared that.\" Together you scrape out the leaves. The water gurgles away."]],
       [["옥상은 여덟 집 모두의 것이니, 빌라 사람들과 같이 고칠 방법을 찾아보자고 한다", "Point out the roof belongs to all eight units and suggest finding a fix with the other residents"], 1, ["옥분 할머니가 손을 젓는다. \"다들 자기 집 안 새는데 돈 내겠어?\" 그래도 계단 게시판에 쪽지를 붙인다. '옥상 이야기 좀 해요. 토요일 저녁 일곱 시, 1층 주차장.' 할머니가 쪽지 끝에 덧붙인다. '수박 있음.'", "Grandma Okbun waves it off. \"Their units don't leak. Would they pay?\" But you post a note on the stairwell board anyway: \"Let's talk about the roof. Saturday 7 p.m., ground-floor parking.\" Grandma adds at the bottom: \"There'll be watermelon.\""]],
       [["테이프와 비닐로 천장을 막아 일단 장마만 넘기자고 한다", "Suggest taping plastic over the ceiling to get through the monsoon"], 0, ["천장 비닐에 물이 고여 배가 불룩해진다. 사흘째 밤, 비닐이 터지며 이불이 젖는다. 옥분 할머니가 거실 소파에서 잔다.", "Water pools in the ceiling plastic until it bulges. On the third night it bursts and soaks the bedding. Grandma Okbun sleeps on the living room sofa."]]]],
    [["토요일 저녁, 빌라 1층 주차장. 수박 한 통과 플라스틱 의자 여덟. 다섯 집이 나왔다. 1층 상현이 팔짱을 낀다. \"죄송한데, 저희 집은 1층이라 안 새요. 왜 저희가 같이 내야 해요?\" 다른 집들도 조용히 상현 쪽을 본다.", "Saturday evening, the villa's ground-floor parking. A watermelon and eight plastic chairs. Five households show up. Sanghyeon from the first floor crosses their arms. \"Sorry, but we're on the ground floor. We don't leak. Why should we chip in?\" Others quietly look toward Sanghyeon."],
      [[["옥상 사진을 보여 주며, 물이 벽을 타고 내려가면 아래층 벽과 계단에도 번진다는 걸 설명한다", "Show the roof photos and explain that water runs down the walls and spreads to lower units and the stairwell"], 1, ["사진을 넘기다 3층 사람이 말한다. \"우리 집 안방 벽 곰팡이가 그래서였나.\" 2층도 거든다. \"계단 벽 칠 벗겨진 거.\" 상현이 휴대폰으로 사진을 확대한다. \"1층 현관 천장도 얼룩 있던데.\" 팔짱이 풀린다.", "Flipping through the photos, the third-floor resident says, \"So that's why our bedroom wall has mold.\" The second floor adds, \"The peeling paint in the stairwell.\" Sanghyeon zooms in on a photo. \"The ground-floor entrance ceiling has a stain too.\" The arms uncross."]],
       [["내는 몫을 층마다 똑같이 나누지 말고, 각 집 형편에 맞게 정할 수 있는지 같이 이야기해 보자고 한다", "Suggest discussing whether shares could fit each household's situation, rather than splitting evenly"], 1, ["한참 이야기가 오간다. 옥분 할머니는 돈 대신 칠하는 날 점심을 맡기로 한다. 상현은 견적을 받아 오는 일을 맡는다. \"돈은 제가 좀 더 낼게요. 대신 발품은 못 팔아요.\" 수박이 금세 바닥난다.", "The talk goes back and forth for a while. Grandma Okbun will cover lunch on painting day instead of cash. Sanghyeon takes on getting quotes. \"I'll pay a bit more. But I can't do the legwork.\" The watermelon is gone in no time."]],
       [["안 내는 집은 옥상 출입을 막자고 한다", "Suggest locking the roof to any household that doesn't pay"], 0, ["주차장이 조용해진다. 상현이 일어선다. \"그럼 빨래도 못 널겠네요.\" 다섯 집 가운데 셋이 먼저 들어간다. 수박이 반이나 남는다.", "The parking area goes quiet. Sanghyeon stands up. \"Then we can't even hang laundry.\" Three of the five households head in early. Half the watermelon is left."]]]],
    [["견적서 세 장이 탁자에 놓였다. 가장 싼 곳과 가장 비싼 곳이 세 배 차이다. 상현이 머리를 긁는다. \"뭐가 다른지 모르겠어요.\" 동네 방수 가게 기순 사장님이 지나가다 견적서를 힐끗 본다.", "Three quotes lie on the table. The cheapest and the priciest differ by three times. Sanghyeon scratches their head. \"I can't tell what's different.\" Gisun, who runs the neighborhood waterproofing shop, glances at the quotes in passing."],
      [[["기순 사장님께 견적서 세 장을 읽는 법을 여쭤보고, 칸마다 무엇이 빠졌는지 비교한다", "Ask Gisun how to read the three quotes and compare what each one leaves out"], 1, ["기순 사장님이 손가락으로 짚는다. \"이건 바탕 정리가 빠졌고, 이건 하도 한 번에 상도 한 번. 배수구 손질은 아무 데도 없네.\" 상현이 받아 적는다. 가운데 견적에 배수구를 더하니 제일 싼 곳보다 조금 비싸다. \"이게 맞네요.\"", "Gisun points with a finger. \"This one skips surface prep. This one's one base coat, one top coat. And none of them fix the drain.\" Sanghyeon takes notes. Add drain work to the middle quote and it's only a bit more than the cheapest. \"This is the one.\""]],
       ["friend", 1, ["친구가 학교 건설환경 동아리 둘을 데려온다. 대학생들이 옥상 갈라진 곳을 줄자로 재고 평면도를 그려, 견적서의 면적이 맞는지 따진다. 하나는 실제보다 이십 평방미터나 많다. 기순 사장님이 웃는다. \"대학생 손님은 무섭네.\" 상현이 평면도를 빌라 단체 대화방에 올린다.", "Your friend brings two people from the campus civil engineering club. They tape-measure the cracks and draw a floor plan to check each quote's area. One quote claims twenty square meters more than the real roof. Gisun laughs. \"Student customers are scary.\" Sanghyeon posts the plan in the villa group chat."]],
       [["무조건 제일 싼 곳으로 하자고 한다", "Insist on the cheapest quote, no matter what"], 0, ["기순 사장님이 어깨를 으쓱한다. \"바탕 정리 안 하면 일 년 가요.\" 상현이 망설이다 싼 곳에 전화한다. 다음 해 장마에 옥분 할머니 방 양동이는 다시 둘이 된다.", "Gisun shrugs. \"Skip the prep and it lasts a year.\" Sanghyeon hesitates, then calls the cheap one. The next monsoon, Grandma Okbun is back to two buckets."]]]],
    [["칠하는 날, 맑음. 기순 사장님 일꾼 둘과 빌라 사람들이 옥상에 모였다. 옥분 할머니는 1층 주차장에서 국수를 삶는다. 바탕을 긁어내는 데만 오전이 다 간다. 상현이 땀을 닦는다. \"이거 생각보다 힘드네요.\" 빌라 아이 둘이 옥상 문틈으로 고개를 내민다.", "Painting day, clear skies. Gisun's two workers and the villa residents gather on the roof. Grandma Okbun is boiling noodles in the parking area. Scraping the old surface takes all morning. Sanghyeon wipes sweat. \"This is harder than I thought.\" Two villa kids peek through the roof door."],
      [[["아이들에게 배수구 둘레 낙엽 치우기와 붓으로 구석 칠하기를 맡겨, 빌라 모두의 옥상이 되게 한다", "Give the kids leaf clearing around the drain and brushing the corners, so the roof becomes everyone's"], 1, ["아이들이 작은 붓을 들고 구석을 칠한다. 초록 페인트가 신발에 묻는다. 기순 사장님이 붓 쥐는 법을 보여 준다. 점심때 옥분 할머니 국수가 올라온다. 여덟 집 가운데 일곱 집이 옥상에 있다. 상현이 국수를 두 그릇 먹는다.", "The kids paint corners with small brushes, green paint on their shoes. Gisun shows them how to hold a brush. At lunch, Grandma Okbun's noodles come up. Seven of eight households are on the roof. Sanghyeon eats two bowls."]],
       [["기순 사장님께 하도가 다 마를 때까지 기다리는 이유를 여쭤보고, 그동안 배수구에 거름망을 단다", "Ask Gisun why to wait for the base coat to dry fully, and fit a strainer over the drain in the meantime"], 1, ["\"덜 마르면 위에 칠한 게 들떠요.\" 기다리는 두 시간 동안 배수구에 철망 거름망을 단다. 상현이 직접 나사를 조인다. \"이거면 낙엽이 안 막히겠네요.\" 기순 사장님이 손톱으로 하도를 눌러 본다. \"됐어요. 이제 상도.\"", "\"If it's not dry, the top coat lifts.\" During the two-hour wait, you fit a mesh strainer over the drain. Sanghyeon tightens the screws themself. \"That'll keep the leaves out.\" Gisun presses a fingernail into the base coat. \"Good. Now the top coat.\""]],
       [["빨리 끝내게 하도가 덜 말라도 상도를 바로 올리자고 한다", "Suggest putting on the top coat right away to finish fast, even if the base isn't dry"], 0, ["기순 사장님이 고개를 젓는다. 결국 일꾼들이 상도를 올린다. 일주일 뒤 옥상 군데군데 물집처럼 칠이 부푼다. 기순 사장님이 다시 와서 그 자리를 긁어낸다.", "Gisun shakes their head. In the end the workers lay on the top coat. A week later the paint bubbles up like blisters in patches. Gisun comes back to scrape those spots off."]]]],
    [["이듬해 장마 첫날 밤. 비가 세차게 온다. 옥분 할머니가 양동이 셋을 방 한가운데 두고 앉아 천장을 올려다본다. 한 시간, 두 시간. 아무 소리도 없다. 할머니가 휴대폰을 든다. 빌라 단체 대화방에 사진 한 장. 빈 양동이 셋.", "The first night of the next monsoon. Heavy rain. Grandma Okbun sits with three buckets in the middle of the room, looking up at the ceiling. One hour, two. Not a sound. Grandma picks up a phone and posts one photo to the villa group chat: three empty buckets."],
      [[["옥상 관리 당번표를 만들자고 한다. 장마 전 배수구 청소와 봄가을 갈라짐 사진을 여덟 집이 돌아가며", "Suggest a roof duty roster: eight units take turns clearing the drain before monsoon and photographing cracks each spring and fall"], 1, ["상현이 표를 만들어 계단 게시판에 붙인다. 첫 당번은 상현 자신. 옥분 할머니가 그 밑에 '당번 날 국수'라고 쓴다. 3층 아이가 '사진은 내가'라고 쓴다. 표가 여덟 칸 다 찬다.", "Sanghyeon makes the roster and pins it on the stairwell board. First shift: Sanghyeon. Grandma Okbun writes beneath it: \"Noodles on duty days.\" The third-floor kid writes: \"I'll take photos.\" All eight slots fill."]],
       [["견적서 읽는 법과 반상회 이야기를 옆 빌라 사람들에게 나눠 주자고 한다", "Suggest sharing how to read quotes and how the residents' meeting went with the villa next door"], 1, ["옆 빌라 사람이 주차장 수박 모임에 찾아온다. 상현이 견적서 세 장과 기순 사장님 손글씨 메모를 보여 준다. \"배수구 칸 꼭 보세요.\" 옥분 할머니가 수박을 한 조각 더 자른다. 그해 가을, 옆 빌라 옥상도 초록으로 바뀐다.", "Someone from the next villa comes to the watermelon gathering. Sanghyeon shows them the three quotes and Gisun's handwritten notes. \"Check the drain line.\" Grandma Okbun cuts another slice. That fall, the next villa's roof turns green too."]],
       [["안 새니 이제 옥상 일은 잊어도 된다고 한다", "Say it doesn't leak anymore, so the roof can be forgotten"], 0, ["가을에 낙엽이 배수구 거름망 위에 쌓인다. 아무도 올라가지 않는다. 이듬해 장마 둘째 주, 옥분 할머니가 창고에서 양동이 하나를 다시 꺼낸다.", "In fall, leaves pile on the drain strainer. Nobody goes up. In the second week of the following monsoon, Grandma Okbun pulls one bucket back out of storage."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.roof_chip) K.bag.ITEMS.roof_chip = { ic: "🏚️", n: ["옥상 방수 페인트 조각", "A roof coating chip"], price: 0, buff: 10, d: ["갈마동 빌라 옥상을 칠하던 날 아이들 붓에서 떨어진 초록 페인트 조각. 들고 있으면 10분 동안 XP +10%.", "A chip of green coating that fell from the kids' brushes on painting day at the Galma-dong villa roof. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("roo:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("roofcoat:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🏚️ 갈마동 오래된 빌라 꼭대기 집, 옥분 할머니가 양동이 셋 사이에서 걸레를 짠다.", "🏚️ In the top unit of an old Galma-dong villa, Grandma Okbun wrings a rag among three buckets."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "roofcoat"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("roof_chip", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("여덟 집의 옥상", "The Roof of Eight Homes"));
      if (good) K.life?.add?.("social", 8);
      K.emit("roofCoat", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🏚️", color: "#86efac", t: L("여덟 집의 옥상", "The Roof of Eight Homes"), m: L(`${S.step + 1}/${N}장, 갈마동 오래된 4층 빌라`, `Chapter ${S.step + 1}/${N}, An old four-story villa in Galma-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "roofcoat"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🏚️ 여덟 집의 옥상", "🏚️ The Roof of Eight Homes"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갈마동 빌라 계단 게시판에 옥상 당번표가 붙어 있다. 이번 달 칸엔 \"국수\".", "The roof duty roster hangs on the Galma-dong villa stairwell board. This month's slot says \"noodles.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 월평, 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Wolpyeong or Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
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
            p.id = "roofcoat-done";
            p.append(el("p", null, res.gift ? L("옥분 할머니가 초록 페인트 조각을 쥐여 준다. \"아이들 붓에서 떨어진 거야. 빈 양동이 사진이랑 같이 간직하려고 하나 남겼어.\"", "Grandma Okbun presses a green paint chip into your hand. \"It fell off the kids' brushes. I kept one to go with the empty-bucket photo.\"") : L("상현이 당번표를 가리킨다. \"장마 전엔 배수구부터요. 잊지 마세요!\"", "Sanghyeon points at the roster. \"Drain first before monsoon. Don't forget!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.roofCoat = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
