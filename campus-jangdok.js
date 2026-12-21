/* campus-jangdok.js: 🧂 열두 장독. 노은 옛 마을이 허물리며 아파트로 이사 가는 옥 할머니(지어낸 인물)의 장독 열두 개에 둘 자리를 찾아, 동네 공동 장독대로 만드는 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 이삿날, 2장 둘 자리, 3장 이웃 걱정, 4장 옮기는 날, 5장 첫 장 담그기. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 doenjang_dish(할머니 된장 한 종지, 버프).
   이벤트 jangDok {step, good, done, warm}
   API: KRPG.jangDok = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.jangdok.v1"  끄기 ?jangdok=0, 시험 ?jangdokany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]jangdok=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.jangdok.v1", ANY = /[?&]jangdokany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["노은 옛 마을 끝집, 허물 날을 알리는 빨간 글씨가 담벼락에 적혀 있다. 마당엔 장독 열두 개가 줄지어 있다. 이삿짐 업체 직원이 고개를 젓는다. \"할머니, 아파트엔 이거 못 들어가요. 버리셔야 해요.\" 옥 할머니는 대답 대신 장독 뚜껑을 닦는다.", "At the last house in Noeun's old village, red paint on the wall marks the demolition date. Twelve soy jars stand in rows in the yard. A mover shakes their head. \"Grandma, these won't fit in an apartment. You'll have to throw them out.\" Grandma Ok doesn't answer, just keeps wiping a lid."],
      [[["장독마다 무엇이 들었는지, 언제부터 있었는지 여쭌다", "Ask what's in each jar and how long it's been there"], 1, ["할머니가 하나씩 짚는다. \"이건 살림 차릴 때 가져온 씨간장. 이건 큰애 낳던 해 된장. 이건 작년 고추장.\" 마지막 장독 앞에서 손이 멈춘다. \"이건 할아버지랑 마지막으로 같이 담근 거.\"", "Grandma points to each in turn. \"Seed soy sauce I brought when we set up house. Doenjang from the year my eldest was born. Last year's gochujang.\" Their hand stops at the last jar. \"This one Grandpa and I made together, the last time.\""]],
       [["장독 하나를 들어 보며 무게를 가늠한다", "Try lifting one jar to see how heavy it is"], 1, ["꿈쩍도 안 한다. 할머니가 웃는다. \"장이 꽉 차면 쌀 한 가마야. 그래서 옛날엔 동네 사람들이 같이 옮겼지.\"", "It doesn't budge. Grandma laughs. \"A full jar weighs as much as a sack of rice. That's why the whole village used to move them together.\""]],
       [["골동품 가게에 팔면 값을 꽤 받을 거라고 한다", "Mention an antique shop would pay good money for them"], 0, ["할머니 손이 뚜껑 위에 멈춘다. \"그릇만 팔면 장은 어디다 부어.\"", "Grandma's hand freezes on the lid. \"Sell the pots and where do I pour the sauce?\""]]]],
    [["\"해 잘 들고, 바람 통하고, 내가 걸어서 갈 수 있는 데면 돼.\" 할머니의 조건은 셋이다.", "\"Somewhere sunny, with a breeze, that I can walk to.\" Grandma has three conditions."],
      [[["새 아파트에서 걸어서 십 분 안의 볕 드는 빈자리를 지도에 모은다", "Map every sunny open spot within a ten-minute walk of the new apartment"], 1, ["후보가 넷. 그중 주민센터 텃밭 구석이 남향이고 담이 낮다. 할머니가 직접 걸어 보더니 고개를 끄덕인다. \"여기 바람이 좋네.\"", "Four candidates. One, a corner of the community center garden, faces south behind a low wall. Grandma walks it personally and nods. \"Good breeze here.\""]],
       ["friend", 1, ["친구가 주민센터 텃밭 담당자와 이야기를 트고 온다. \"구석 자리가 몇 년째 비어 있대. 쓰는 사람이 관리만 하면 된대.\"", "Your friend gets talking with the person who runs the community garden. \"The corner's been empty for years. Anyone can use it if they look after it.\""]],
       [["아파트 베란다에 몇 개만이라도 들여놓자고 한다", "Suggest squeezing a few onto the apartment balcony"], 0, ["관리사무소에서 전화가 온다. \"베란다에 그 무게 올리면 안 돼요. 그리고 볕이 반나절밖에 안 들어요.\"", "The building office calls. \"You can't put that kind of weight on a balcony. And it only gets half a day of sun.\""]]]],
    [["텃밭 구석 자리를 얻었는데, 옆 동 주민 몇이 민원을 넣었다. \"냄새 나고 벌레 꼬일 거 아니에요.\" 텃밭 단체방이 시끄럽다.", "You've got the garden corner, but a few residents from the next building have complained. \"It'll smell and draw bugs.\" The garden group chat is buzzing."],
      [[["장독 뚜껑에 망사를 씌우고, 아침에 열고 해 질 때 닫는 당번표를 만든다", "Put mesh over the lids and make a rota for opening them mornings and closing them at dusk"], 1, ["당번표에 할머니 이름 밑으로 칸이 열한 개. 민원을 넣은 주민 하나가 첫 칸에 이름을 쓴다. \"뚜껑 닫는 것만 하면 되죠?\"", "Under Grandma's name on the rota are eleven blank slots. One of the complainers signs the first one. \"I just close the lids, right?\""]],
       [["이웃들에게 할머니 장 담그기 수업을 열고, 담근 장을 나누자고 한다", "Propose a jang-making class with Grandma for the neighbors, with the results shared"], 1, ["\"장을 나눠 준다고요?\" 단체방 분위기가 바뀐다. 신청자가 열다섯. 할머니가 웃는다. \"메주를 더 띄워야겠네.\"", "\"We'd get some?\" The chat changes tone. Fifteen sign up. Grandma laughs. \"I'd better ferment more blocks.\""]],
       [["말 없이 조용히 갖다 놓으면 익숙해질 거라고 한다", "Suggest just setting them out quietly; people will get used to it"], 0, ["다음 주 장독 위에 쪽지가 붙어 있다. \"치워 주세요.\" 할머니가 쪽지를 한참 들여다본다.", "Next week there's a note taped to a jar. \"Please remove.\" Grandma stares at it for a long time."]]]],
    [["옮기는 날. 장독 열두 개, 하나가 쌀 한 가마 무게다. 마을에서 텃밭까지 골목 오백 미터. 깨지면 끝이다.", "Moving day. Twelve jars, each as heavy as a sack of rice. Five hundred meters of alley from the village to the garden. If one breaks, that's it."],
      [[["장독마다 헌 이불로 싸서 리어카에 하나씩 싣고 천천히 끈다", "Wrap each jar in an old quilt and haul them one at a time on a handcart"], 1, ["리어카가 열두 번 오간다. 골목 할머니들이 나와서 길에 박힌 돌을 치워 준다. 금 간 장독이 하나도 없다.", "The handcart makes twelve trips. Neighbors come out to clear stones from the alley. Not one jar is cracked."]],
       [["텃밭 당번 이웃들, 경비원님들과 줄을 서서 손에서 손으로 장독을 넘긴다", "Line up with the garden volunteers and the security guards and pass the jars hand to hand"], 1, ["\"하나, 둘, 넘겨!\" 스무 명이 줄을 선다. 옛날 마을에서 하던 방식 그대로다. 할머니가 맨 끝에서 장독을 받으며 운다. \"꼭 그때 같네.\"", "\"One, two, pass!\" Twenty people line up, the way the village used to do it. Grandma receives the last jar at the end of the line and cries. \"Just like back then.\""]],
       [["빨리 끝내려고 트럭 짐칸에 한꺼번에 싣는다", "Load them all into a truck bed at once to finish fast"], 0, ["과속방지턱 하나에 쩍 소리가 난다. 된장 장독 하나에 금이 갔다. 할머니가 말없이 손으로 금을 쓸어 본다.", "One speed bump and there's a crack. A doenjang jar has split. Grandma silently runs a finger along the line."]]]],
    [["정월 말날, 장 담그는 날. 새 장독대 앞에 메주와 소금물 통이 놓였다. 이웃 열다섯이 앞치마를 둘렀다. 할머니가 말한다. \"열두 개 다 내가 못 돌봐. 하나씩 맡아 줘.\"", "The horse day of the first lunar month, jang-making day. Fermented soybean blocks and brine sit in front of the new jar stand. Fifteen neighbors have tied on aprons. Grandma says, \"I can't look after all twelve. Each of you take one.\""],
      [[["장독마다 맡은 집 이름표를 달고, 할머니 씨간장을 조금씩 나눠 붓는다", "Tag each jar with the household looking after it, and add a little of Grandma's seed soy to each"], 1, ["할머니가 국자로 씨간장을 한 숟갈씩 붓는다. \"이게 들어가야 맛이 이어져.\" 민원을 넣었던 옆 동 주민이 제 이름표를 단 장독을 두 손으로 쓰다듬는다.", "Grandma ladles a spoonful of seed soy into each. \"This is what carries the flavor on.\" The neighbor who complained strokes the jar with their own name tag on it."]],
       [["할머니께 숯과 마른 고추를 띄우는 법을 배워 받아 적는다", "Learn from Grandma how to float charcoal and dried peppers, and write it all down"], 1, ["\"숯은 나쁜 걸 빨아들이고, 고추는 잡귀를 쫓아.\" 할머니가 웃으며 덧붙인다. \"요샌 그냥 예뻐서 넣어.\" 받아 적은 종이가 텃밭 게시판에 붙는다.", "\"Charcoal soaks up the bad stuff, peppers chase off spirits.\" Grandma adds with a grin, \"These days we just do it because it looks nice.\" Your notes go up on the garden board."]],
       [["장독대 사진을 찍어 올리고 먼저 일어난다", "Snap a photo of the jar stand, post it, and head off"], 0, ["사진엔 장독만 나온다. 장 담그는 손들은 다 지나간 뒤다.", "The photo shows only jars. The hands making the jang are already gone."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.doenjang_dish) K.bag.ITEMS.doenjang_dish = { ic: "🧂", n: ["할머니 된장 한 종지", "A dish of Grandma's doenjang"], price: 0, buff: 10, d: ["노은 공동 장독대에서 옥 할머니가 덜어 준 된장 한 종지. 들고 있으면 10분 동안 XP +10%.", "A small dish of doenjang Grandma Ok scooped from the Noeun jar stand. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("jan:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("jangdok:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🧂 노은 옛 마을 끝집 마당에 장독 열두 개가 줄지어 있다. 담벼락엔 빨간 글씨.", "🧂 Twelve soy jars stand in rows in a yard at the edge of old Noeun village. Red paint on the wall."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "jangdok"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("doenjang_dish", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("열두 장독", "Twelve jars"));
      if (good) K.life?.add?.("social", 8);
      K.emit("jangDok", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🧂", color: "#fdba74", t: L("열두 장독", "Twelve jars"), m: L(`${S.step + 1}/${N}장, 노은 옛 마을, 주민센터 텃밭`, `Chapter ${S.step + 1}/${N}, Old Noeun village, community garden`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "jangdok"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🧂 열두 장독", "🧂 Twelve jars"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("노은 주민센터 텃밭 구석에 장독 열두 개가 볕을 쬐고 있다. 뚜껑마다 맡은 집 이름표가 달려 있다.", "Twelve jars sun themselves in a corner of the Noeun community garden, each lid tagged with the household that tends it."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 노은에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Noeun and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orja:" + S.step + a) - mix("orja:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "jangdok-done";
            p.append(el("p", null, res.gift ? L("옥 할머니가 작은 종지에 된장을 덜어 준다. \"학교 가서 라면 끓일 때 한 숟갈 넣어.\"", "Grandma Ok spoons some doenjang into a little dish for you. \"Put a spoonful in your ramen at school.\"") : L("옥 할머니가 장독 뚜껑을 덮으며 손을 흔든다. \"볕 좋은 날 또 와.\"", "Grandma Ok closes a lid and waves. \"Come again on a sunny day.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.jangDok = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
