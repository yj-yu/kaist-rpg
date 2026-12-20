/* campus-cherrymove.js: 🌸 벚나무 이사. 재건축으로 헐리는 갈마동 옛 아파트 단지에서 사십 년 된 벚나무 열두 그루가 베일 처지가 되자, 입주 첫해에 나무를 심은 채 할머니(지어낸 인물)와 나무를 동네 공원으로 옮겨 심는 시내 이야기 다섯 장.
   - 버스로 월평, 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 베일 나무, 2장 옮길 자리, 3장 돈 문제, 4장 뿌리 돌림, 5장 다음 봄. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 petal_bookmark(벚꽃잎 책갈피, 버프).
   이벤트 cherryMove {step, good, done, warm}
   API: KRPG.cherryMove = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.cherrymove.v1"  끄기 ?cherrymove=0, 시험 ?cherrymoveany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cherrymove=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.cherrymove.v1", ANY = /[?&]cherrymoveany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["갈마동 옛 아파트 단지, 이주가 거의 끝나 창문마다 X 표시가 붙었다. 단지 안 길을 따라 굵은 벚나무 열두 그루가 서 있다. 나무마다 빨간 리본. 채 할머니가 리본을 만지며 말한다. \"다음 달에 다 벤대. 1986년 입주하던 봄에 우리가 심은 건데.\"", "An old apartment complex in Galma-dong, nearly emptied for redevelopment, X's taped on the windows. Twelve thick cherry trees line the inner road, each tied with a red ribbon. Grandma Chae touches one. \"They're cutting them all next month. We planted these the spring we moved in, 1986.\""],
      [[["나무를 심던 날 이야기를 여쭌다", "Ask about the day the trees were planted"], 1, ["\"동마다 한 그루씩. 우리 동 나무는 우리 애 돌 때 심었어. 그 애가 지금 마흔이야.\" 할머니가 나무껍질의 긁힌 자국을 짚는다. \"이건 그 애가 자전거 배우다 박은 자리.\"", "\"One tree per building. Ours went in on my kid's first birthday. That kid's forty now.\" Grandma traces a scar in the bark. \"That's where they crashed learning to ride a bike.\""]],
       [["재개발 조합 사무실에 나무를 살릴 방법이 있는지 같이 물으러 간다", "Go with Grandma to the redevelopment association office to ask if the trees can be saved"], 1, ["조합 직원이 머리를 긁는다. \"공사 때문에 그 자리엔 못 남겨요. 근데 옮겨 가겠다면 말리진 않아요. 비용이 문제죠.\" 할머니 눈이 반짝인다. \"옮기면 되는 거네.\"", "The association clerk scratches their head. \"They can't stay there during construction. But if you want to move them, we won't stop you. Cost is the issue.\" Grandma's eyes light up. \"So we just move them.\""]],
       [["새 아파트 들어서면 새 나무를 심을 거라고 위로한다", "Reassure Grandma that the new complex will plant new trees"], 0, ["할머니가 웃지만 리본에서 손을 떼지 않는다. \"새 나무는 내 애 자전거 자국이 없잖아.\"", "Grandma smiles but doesn't let go of the ribbon. \"New trees don't have my kid's bike scar.\""]]]],
    [["\"옮기려면 어디로 가야 해? 나무가 살 만하고, 우리가 보러 갈 수 있는 데.\"", "\"If we move them, where to? Somewhere they can live, and somewhere we can visit.\""],
      [[["단지에서 걸어갈 만한 공원과 학교 담장을 돌며 빈 땅과 흙을 살핀다", "Walk the parks and school fences near the complex, checking open ground and soil"], 1, ["근처 어린이공원 둘레에 빈 화단이 길게 있다. 해도 잘 들고 흙도 깊다. 구청 공원 담당자가 반긴다. \"그늘 나무 심으려던 자리예요. 사십 년짜리면 우리야 고맙죠.\"", "Around the nearby children's park runs a long, empty planting bed with good sun and deep soil. The district parks officer is pleased. \"We were going to plant shade trees there. Forty-year-old ones? We'd be grateful.\""]],
       ["friend", 1, ["친구가 학교 생명과학과 조경 동아리 사람을 데려온다. 나무마다 줄자로 둘레를 재고 사진을 찍는다. \"열둘 중 열은 옮겨도 살 확률이 높아요. 둘은 속이 비어서 어려워요.\"", "Your friend brings someone from the campus landscaping club in biology. They measure each trunk and photograph it. \"Ten of the twelve have a good shot at surviving a move. Two are hollow inside; that's harder.\""]],
       [["각자 집 베란다 화분에 가지라도 꺾어 가자고 한다", "Suggest everyone take a cutting home in a balcony pot"], 0, ["할머니가 가지 하나를 받아 들고 고개를 젓는다. \"이건 나무가 아니라 기념품이야.\"", "Grandma takes a cutting and shakes their head. \"This isn't a tree. It's a souvenir.\""]]]],
    [["조경 업체 견적이 나왔다. 큰 나무 한 그루 옮기는 데 크레인, 트럭, 뿌리 작업까지 수백만 원. 옛 주민 모임 단체방이 조용해진다.", "The landscaping quote arrives: crane, truck, and root work run into the millions of won per large tree. The former residents' group chat goes quiet."],
      [[["옛 주민들에게 '내가 심은 나무 이사 비용'으로 동별 모금을 하자고 한다", "Propose that former residents fund 'moving costs for the tree I planted,' building by building"], 1, ["흩어진 옛 주민 이백 집에 연락이 간다. \"우리 동 나무 살린대.\" 서울, 부산, 미국에서까지 송금이 온다. 한 사람은 메모를 붙였다. \"그 나무 밑에서 고백했어요.\"", "Word goes out to two hundred scattered former households. \"They're saving our building's tree.\" Money arrives from Seoul, Busan, even the US. One transfer comes with a note: \"I confessed my love under that tree.\""]],
       [["재건축 시공사에 크레인과 트럭을 공사 장비로 하루만 빌려 달라고 부탁한다", "Ask the construction company to lend their crane and truck for one day as part of site work"], 1, ["현장 소장님이 도면을 보다 말한다. \"어차피 그날 크레인 세워 두는 날이에요. 기사님 하루 수당만 주세요.\" 비용이 삼분의 일로 준다.", "The site manager looks over the plans. \"The crane's idle that day anyway. Just cover the operator's day rate.\" The cost drops to a third."]],
       [["비싸니까 제일 큰 나무 하나만 옮기자고 한다", "It's expensive; suggest moving only the biggest tree"], 0, ["단체방에 \"그럼 우리 동 나무는?\" 메시지가 열한 개 올라온다. 할머니가 휴대폰을 엎어 둔다.", "Eleven messages pop up in the chat: \"Then what about our building's tree?\" Grandma turns the phone face down."]]]],
    [["조경 기사님이 설명한다. \"이렇게 큰 나무는 바로 못 떠요. 두 달 전에 뿌리 둘레를 미리 끊어서 잔뿌리를 내게 해야 해요. 그동안 물을 잘 줘야 하고.\"", "The landscaper explains. \"Trees this big can't be dug up at once. Two months ahead, you cut around the roots so new fine roots grow. And they need steady water the whole time.\""],
      [[["옛 주민과 아이들이 나무마다 물 주기 당번을 맡는다", "Set up a watering rota so former residents and local kids each look after a tree"], 1, ["나무마다 물통과 이름표. \"3동 벚나무, 당번 채 할머니, 수요일 하은이.\" 한여름에도 열두 그루에 하루도 빠짐없이 물이 간다. 기사님이 잎을 보고 엄지를 든다. \"잔뿌리 잘 났어요.\"", "Each tree gets a bucket and a tag: \"Building 3 cherry, keeper Grandma Chae, Wednesdays Haeun.\" Through midsummer, not one day is missed. The landscaper checks the leaves and gives a thumbs-up. \"Good fine roots.\""]],
       [["뿌리 돌림 작업 날 동네 아이들을 불러 흙 속 뿌리 이야기를 듣게 한다", "Invite local kids on root-cutting day to hear the landscaper talk about what's underground"], 1, ["기사님이 흙을 파 보인다. \"나무는 땅 위만큼 땅 밑에도 퍼져 있어.\" 아이 하나가 묻는다. \"그럼 이사 가면 뿌리가 아파요?\" \"그래서 미리 준비하는 거야.\" 할머니가 고개를 끄덕인다. \"사람도 그래.\"", "The landscaper digs to show them. \"A tree spreads as far underground as above.\" A kid asks, \"Does it hurt the roots to move?\" \"That's why we prepare ahead.\" Grandma nods. \"People are the same.\""]],
       [["시간 없으니 뿌리 돌림 없이 바로 옮기자고 한다", "No time; skip the root prep and move them now"], 0, ["기사님이 단호하게 말한다. \"그럼 반은 죽어요.\" 일정이 다시 두 달 미뤄진다.", "The landscaper is firm. \"Then half of them die.\" The schedule slips back two months."]]]],
    [["늦가을, 이사 날. 크레인이 첫 나무를 들어 올린다. 할머니가 숨을 멈춘다. 공원 화단에 열 그루가 차례로 내려앉는다. 그리고 다음 봄.", "Late autumn, moving day. The crane lifts the first tree. Grandma holds their breath. One by one, ten trees settle into the park bed. And then, the next spring."],
      [[["봄에 옛 주민들을 불러 옮긴 벚나무 아래에서 첫 꽃놀이를 연다", "In spring, invite the former residents for a first blossom picnic under the moved trees"], 1, ["열 그루 중 아홉에 꽃이 핀다. 흩어졌던 옛 이웃 백 명이 돗자리를 편다. 할머니가 3동 나무 아래 앉아 자전거 자국을 쓰다듬는다. 마흔 살 된 아이가 옆에 앉는다. \"엄마, 이 나무 아직 있네.\"", "Nine of the ten bloom. A hundred scattered former neighbors spread out mats. Grandma sits under the Building 3 tree, stroking the bike scar. The forty-year-old kid sits down beside them. \"Mom, the tree's still here.\""]],
       [["옮기지 못한 두 그루로 동네 아이들이 앉을 나무 의자를 만든다", "Turn the two trees that couldn't be moved into wooden benches for neighborhood kids"], 1, ["속이 빈 두 그루가 목공소에서 긴 의자 둘이 된다. 공원 벚나무 아래 놓인 의자에 작은 글씨가 새겨진다. \"1986년부터 갈마동 벚나무.\" 아이들이 그 위에 앉아 꽃잎을 받는다.", "The two hollow trees become two long benches at the woodshop. Set under the park cherries, they carry a small carving: \"Galma-dong cherry, since 1986.\" Kids sit on them catching petals."]],
       [["옮기는 날 사진만 보고 봄 꽃놀이엔 가지 않는다", "See photos of moving day but skip the spring picnic"], 0, ["단체방에 꽃 사진이 줄줄이 올라온다. 아홉 그루가 피었다고 한다. 직접 보진 못했다.", "Blossom photos stream into the group chat. Nine trees bloomed, they say. You didn't see it yourself."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.petal_bookmark) K.bag.ITEMS.petal_bookmark = { ic: "🌸", n: ["벚꽃잎 책갈피", "A cherry petal bookmark"], price: 0, buff: 10, d: ["갈마동 옮겨 심은 벚나무 첫 꽃잎으로 만든 책갈피. 들고 있으면 10분 동안 XP +10%.", "A bookmark pressed from the first petals of the moved Galma-dong cherry trees. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("che:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("cherrymove:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🌸 갈마동 옛 아파트 단지, 벚나무마다 빨간 리본이 묶여 있다. 누가 리본을 만지고 있다.", "🌸 In an old Galma-dong apartment complex, each cherry tree has a red ribbon. Someone is touching one."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "cherrymove"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("petal_bookmark", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("벚나무 이사", "Moving the cherry trees"));
      if (good) K.life?.add?.("social", 8);
      K.emit("cherryMove", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🌸", color: "#fbcfe8", t: L("벚나무 이사", "Moving the cherry trees"), m: L(`${S.step + 1}/${N}장, 갈마동 옛 아파트, 어린이공원`, `Chapter ${S.step + 1}/${N}, Old Galma-dong apartments, children's park`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "cherrymove"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🌸 벚나무 이사", "🌸 Moving the cherry trees"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갈마동 어린이공원 둘레에 사십 년 된 벚나무 열 그루가 서 있다. 나무 아래 의자에 \"1986년부터 갈마동 벚나무\"가 새겨져 있다.", "Ten forty-year-old cherry trees ring the Galma-dong children's park. A bench beneath them reads \"Galma-dong cherry, since 1986.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orch:" + S.step + a) - mix("orch:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "cherrymove-done";
            p.append(el("p", null, res.gift ? L("채 할머니가 꽃잎을 눌러 만든 책갈피를 건넨다. \"3동 나무 첫 꽃이야. 책 읽다 우리 나무 생각해.\"", "Grandma Chae hands you a pressed-petal bookmark. \"First blossoms from Building 3's tree. Think of it when you read.\"") : L("채 할머니가 3동 벚나무에 기대 손을 흔든다. \"꽃 질 때 또 와.\"", "Grandma Chae leans on the Building 3 tree and waves. \"Come again when the petals fall.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.cherryMove = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
