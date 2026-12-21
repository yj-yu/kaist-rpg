/* campus-budgetstop.js: 🧃 그늘 없는 정류장. 탄방동 큰길 버스 정류장에 지붕도 의자도 없어 말희 할머니가 한여름에 땡볕 아래 서서 기다리는 걸 본 중학생 유건이, 구청 예산 담당 채린 주무관(모두 지어낸 인물)과 주인공의 도움으로 주민참여예산에 '정류장 그늘' 제안을 내고 투표까지 가는 시내 이야기 다섯 장(대중교통).
   - 버스로 둔산, 탄방(dunsan-tanbang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 땡볕, 2장 제안서, 3장 숫자, 4장 주민 투표, 5장 첫 그늘. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 budget_slip(주민참여예산 제안서 사본, 버프).
   이벤트 budgetStop {step, good, done, warm}
   API: KRPG.budgetStop = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.budgetstop.v1"  끄기 ?budgetstop=0, 시험 ?budgetstopany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]budgetstop=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.budgetstop.v1", ANY = /[?&]budgetstopany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["팔월 오후 두 시, 탄방동 큰길 버스 정류장. 지붕도 의자도 없이 표지판 기둥 하나. 말희 할머니가 양산을 쓰고 서 있다. 이마에 땀이 흐른다. 중학생 유건이 옆에서 휴대폰 날씨를 본다. 서른여섯 도. \"할머니, 저기 그늘 가서 기다리세요.\" \"거기 가면 버스가 그냥 가.\"", "Two p.m. in August at a bus stop on the big road in Tanbang-dong. No roof, no bench, just a sign pole. Grandma Malhui stands under a parasol, sweat on their forehead. Middle schooler Yugeon checks the weather: 36 degrees. \"Grandma, go wait in the shade over there.\" \"If I go there, the bus just passes by.\""],
      [[["유건과 정류장 다음 버스 시간과, 버스를 기다리는 사람 수를 한 시간 동안 세어 보자고 한다", "Suggest counting with Yugeon for an hour: bus intervals and how many people wait"], 1, ["한 시간에 버스 네 대, 기다린 사람 스물둘. 그중 어르신 아홉, 유모차 둘. 가장 오래 기다린 사람은 십팔 분. 유건이 숫자를 보며 말한다. \"십팔 분을 땡볕에요?\" 말희 할머니가 웃는다. \"난 매일 그래.\"", "Four buses in an hour, twenty-two people waiting: nine elders, two strollers. Longest wait: eighteen minutes. Yugeon looks at the numbers. \"Eighteen minutes in this sun?\" Grandma Malhui laughs. \"Every day for me.\""]],
       [["구청 홈페이지에서 주민이 직접 예산 사업을 제안할 수 있는 길이 있는지 같이 찾아본다", "Look up together on the district website whether residents can propose budget projects themselves"], 1, ["'주민참여예산 제안 접수. 구에 사는 사람 누구나.' 유건이 화면을 확대한다. \"중학생도요?\" 아래 줄에 '학생 포함'. 마감은 다음 달 말. 유건이 공책을 편다. \"제안서 써 볼래요.\"", "\"Participatory budget proposals open. Any district resident.\" Yugeon zooms in. \"Middle schoolers too?\" The next line: \"Including students.\" Deadline: end of next month. Yugeon opens a notebook. \"I'll write a proposal.\""]],
       [["정류장 일은 시청이 알아서 할 거라고 한다", "Say the city will take care of bus stops on its own"], 0, ["유건이 고개를 끄덕이고 집에 간다. 다음 날도 말희 할머니는 같은 자리에 서 있다. 일주일 뒤 정류장 옆에서 할머니가 어지럼증으로 주저앉는다. 지나가던 사람이 물을 건넨다.", "Yugeon nods and goes home. The next day Grandma Malhui stands in the same spot. A week later, dizzy, Grandma sits down hard by the stop. A passerby hands over water."]]]],
    [["유건 방, 제안서 양식. 칸이 많다. 사업 이름, 필요한 까닭, 예상 비용, 혜택 받는 사람. 유건이 '필요한 까닭' 칸에 '덥다'라고만 쓰고 멈춘다. \"이걸로 될까요?\"", "Yugeon's room, the proposal form. Many boxes: project name, rationale, estimated cost, beneficiaries. In the rationale box, Yugeon writes only \"It's hot\" and stops. \"Will this work?\""],
      [[["말희 할머니께 정류장 이야기를 직접 들어 그 말을 제안서에 그대로 옮기자고 한다", "Suggest hearing the bus stop story straight from Grandma Malhui and putting their words in the proposal"], 1, ["말희 할머니가 말한다. \"병원 가는 버스야. 무릎이 아파서 그늘까지 갔다 오면 버스를 놓쳐. 앉을 데만 있어도 살겠어.\" 유건이 받아 적는다. '필요한 까닭: 병원 가는 어르신이 앉을 곳이 없어 땡볕에 서서 버스를 기다림.' 첫 줄이 단단해진다.", "Grandma Malhui says, \"It's the bus to the hospital. My knees hurt, so if I walk to the shade and back I miss the bus. Even just somewhere to sit would save me.\" Yugeon writes: \"Rationale: elders going to the hospital have nowhere to sit and wait standing in direct sun.\" The first line firms up."]],
       [["채린 주무관께 전화해 제안서에서 무엇을 가장 많이 보는지 여쭤본다", "Call Officer Chaerin to ask what reviewers look at most in a proposal"], 1, ["채린 주무관이 친절하다. \"누가 얼마나 쓰는지, 그리고 그 자리가 정말 빈 자리인지요. 정류장 그늘은 인도 폭이 중요해요.\" 유건이 줄자를 든다. 인도 폭 삼 미터 이십. 주무관이 말한다. \"그 정도면 작은 지붕 들어가요.\"", "Officer Chaerin is helpful. \"Who uses it and how much, and whether the spot is really empty. For a stop shelter, sidewalk width matters.\" Yugeon grabs a tape measure: 3.2 meters. The officer says, \"That's enough for a small roof.\""]],
       [["제안서가 그럴듯해 보이게 인터넷에서 비슷한 글을 가져다 붙이자고 한다", "Suggest copying similar text from the internet to make it sound official"], 0, ["제안서가 매끈해진다. 다른 동네 정류장 이름이 그대로 남아 있다. 심사에서 첫 질문이 나온다. \"이건 어느 정류장 이야기죠?\" 유건이 대답을 못 한다.", "The proposal looks polished, with another neighborhood's stop name still in it. The first review question: \"Which stop is this about?\" Yugeon can't answer."]]]],
    [["제안서 '예상 비용' 칸. 유건이 머리를 긁는다. \"지붕 하나에 얼마예요? 의자는요?\" 인터넷엔 값이 제각각이다. 마감까지 열흘.", "The \"estimated cost\" box. Yugeon scratches their head. \"How much is one roof? A bench?\" Online prices are all over the place. Ten days to the deadline."],
      [[["채린 주무관께 지난해 다른 정류장 그늘 사업 결과 자료가 공개돼 있는지 여쭤보고, 그 값을 바탕으로 적자고 한다", "Ask Officer Chaerin whether last year's results for other shelter projects are public, and base the estimate on those"], 1, ["주무관이 공개 자료 주소를 보내 준다. 작년 둔산 쪽 정류장 그늘 셋의 실제 비용. 유건이 평균을 낸다. 의자 둘 달린 작은 지붕 하나. 제안서 칸이 숫자로 채워진다. 맨 밑에 유건이 덧붙인다. '출처: 구청 공개 자료.'", "The officer sends a link to the public data: actual costs for three Dunsan-area shelters last year. Yugeon averages them: one small roof with two seats. Numbers fill the box. At the bottom Yugeon adds, \"Source: district public data.\""]],
       ["friend", 1, ["친구가 학교 건설 동아리 둘을 데려온다. 대학생들이 정류장 사진 위에 작은 지붕을 그려 넣고, 해 방향에 따라 그늘이 어디 떨어지는지 시간별로 그린다. 오후 두 시 그늘이 인도 쪽으로 정확히 떨어진다. 유건이 그 그림을 제안서 맨 앞에 붙인다. \"이거 보면 다 알겠다.\"", "Your friend brings two people from the campus construction club. They draw a small roof onto a photo of the stop and map where its shadow falls hour by hour. At 2 p.m. the shade lands right on the sidewalk. Yugeon puts the drawing on the first page. \"One look and anyone gets it.\""]],
       [["비용은 대충 적고 심사하는 쪽이 알아서 고치게 두자고 한다", "Say just put a rough cost and let the reviewers fix it"], 0, ["유건이 '대략 많이'라고 적는다. 제안서가 1차 심사에서 '비용 근거 부족'으로 돌아온다. 마감은 지났다. 유건이 제안서를 서랍에 넣는다.", "Yugeon writes \"roughly a lot.\" The proposal comes back from the first review: \"insufficient cost basis.\" The deadline has passed. Yugeon puts it in a drawer."]]]],
    [["시월, 주민 투표 기간. 유건 제안 '탄방동 큰길 정류장 그늘과 의자'가 후보 서른 개 가운데 하나로 올라왔다. 다른 후보는 공원 운동 기구, 도서관 책, 축제. 유건이 걱정한다. \"정류장은 재미없어 보일 것 같아요.\"", "October, resident voting. Yugeon's proposal, \"Shade and seating for the Tanbang-dong main road stop,\" is one of thirty candidates, alongside park exercise equipment, library books, and a festival. Yugeon worries. \"A bus stop looks boring.\""],
      [[["정류장에 작은 종이 하나를 붙여, 지금 여기서 기다리는 사람들에게 투표 방법을 알리자고 한다", "Suggest posting a small sign at the stop itself, telling the people waiting right there how to vote"], 1, ["종이엔 큰 글씨로. '여기 그늘이 생길 수도 있어요. 투표는 이렇게.' 아래에 투표 주소와 주민센터 현장 투표 시간. 사흘 만에 종이 귀퉁이에 누가 볼펜으로 적는다. '나 투표했어.' 그 밑에 또. '나도.' 말희 할머니가 그걸 보고 웃는다.", "Big letters on the sign: \"This stop could get shade. Here's how to vote.\" Below, the voting link and in-person voting hours at the community center. Within three days someone writes in pen on the corner: \"I voted.\" Then below it: \"Me too.\" Grandma Malhui sees it and laughs."]],
       [["말희 할머니와 경로당 어르신들께 주민센터 현장 투표를 같이 가자고 한다", "Offer to go with Grandma Malhui and the seniors' center elders to vote in person at the community center"], 1, ["화요일 오전, 어르신 열셋이 줄지어 주민센터에 간다. 말희 할머니가 맨 앞이다. 담당 직원이 놀란다. \"오늘 현장 투표가 제일 많네요.\" 돌아오는 길, 어르신들이 땡볕 정류장 앞에서 잠깐 멈춘다. \"여기 맞지?\"", "Tuesday morning, thirteen elders walk in a line to the community center, Grandma Malhui in front. The clerk is surprised. \"Most in-person votes we've had.\" On the way back, they pause briefly at the sunbaked stop. \"This is the one, right?\""]],
       [["재미있어 보이게 제안 이름을 '탄방 핫플 정류장'으로 바꾸자고 한다", "Suggest renaming it \"Tanbang Hot Spot Stop\" to sound fun"], 0, ["이름은 바꿀 수 없다는 답이 온다. 유건이 학교 친구들에게만 홍보한다. 투표 마감, 유건 제안은 서른 개 중 스물한 번째. 정류장은 그대로다.", "The reply: names can't be changed. Yugeon only promotes it to school friends. When voting closes, the proposal is 21st of 30. The stop stays as it is."]]]],
    [["이듬해 유월. 탄방동 큰길 정류장에 작은 지붕과 의자 둘이 생겼다. 개통 날, 채린 주무관이 기둥에 작은 판을 붙인다. '주민 제안 사업.' 말희 할머니가 의자에 앉는다. 처음이다. 유건이 그 옆에 선다. 그런데 의자는 둘, 기다리는 사람은 일곱.", "The next June. A small roof and two seats have appeared at the Tanbang-dong main road stop. On opening day, Officer Chaerin fixes a small plate to the post: \"Resident-proposed project.\" Grandma Malhui sits down. For the first time. Yugeon stands beside them. But there are two seats and seven people waiting."],
      [[["의자 옆에 '먼저 앉으세요' 그림 스티커를 붙이고, 유건이 다음 해 제안서에 의자 하나 더를 쓰게 한다", "Put a \"please sit first\" picture sticker by the seats, and have Yugeon propose one more seat next year"], 1, ["스티커엔 지팡이, 유모차, 임신부 그림. 학생들이 일어서 자리를 비켜 준다. 유건이 새 제안서 첫 줄을 쓴다. '작년에 만든 정류장 그늘, 의자가 모자람.' 채린 주무관이 웃는다. \"두 번째 제안서는 더 빨리 쓰시네요.\"", "The sticker shows a cane, a stroller, a pregnant person. Students stand to give up seats. Yugeon writes the first line of a new proposal: \"Last year's stop shelter: not enough seats.\" Officer Chaerin smiles. \"Faster on your second proposal.\""]],
       [["유건이 제안서 쓴 방법을 한 장으로 정리해 학교 게시판과 경로당에 붙이게 한다", "Have Yugeon summarize how they wrote the proposal on one page for the school board and the seniors' center"], 1, ["'1. 직접 세기. 2. 쓰는 사람 말 그대로. 3. 공개 자료로 비용. 4. 그 자리에서 알리기.' 한 달 뒤, 경로당 어르신 하나가 유건을 찾아온다. \"우리 경로당 앞 횡단보도 말이야. 이거 나도 쓸 수 있나?\" 유건이 공책을 편다.", "\"1. Count it yourself. 2. Users' own words. 3. Costs from public data. 4. Tell people right at the spot.\" A month later an elder from the seniors' center finds Yugeon. \"About the crosswalk in front of our center. Can I write one of these too?\" Yugeon opens a notebook."]],
       [["다 끝났으니 이제 정류장 일은 잊어도 된다고 한다", "Say it's all done, so the bus stop can be forgotten"], 0, ["여름이 깊어진다. 의자 둘 앞에 사람들이 줄을 선다. 말희 할머니는 자리가 없으면 다시 땡볕에 선다. 유건은 다음 제안 마감 날을 모르고 지나간다.", "Summer deepens. People line up in front of the two seats. When they're taken, Grandma Malhui stands in the sun again. Yugeon lets the next proposal deadline pass without noticing."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.budget_slip) K.bag.ITEMS.budget_slip = { ic: "🧃", n: ["주민참여예산 제안서 사본", "A copy of the budget proposal"], price: 0, buff: 10, d: ["탄방동 큰길 정류장 그늘 제안서 사본. 맨 밑에 \"출처: 구청 공개 자료\". 들고 있으면 10분 동안 XP +10%.", "A copy of the Tanbang-dong bus stop shade proposal, \"Source: district public data\" at the bottom. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("bud:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("budgetstop:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🧃 탄방동 큰길 정류장, 말희 할머니가 지붕 없는 기둥 옆 땡볕에 양산 하나로 서 있다.", "🧃 At a Tanbang-dong main road stop, Grandma Malhui stands in full sun by a roofless pole with only a parasol."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "budgetstop"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("budget_slip", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("그늘 없는 정류장", "The Stop With No Shade"));
      if (good) K.life?.add?.("social", 8);
      K.emit("budgetStop", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🧃", color: "#fde68a", t: L("그늘 없는 정류장", "The Stop With No Shade"), m: L(`${S.step + 1}/${N}장, 탄방동 큰길 버스 정류장`, `Chapter ${S.step + 1}/${N}, A bus stop on the main road in Tanbang-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "budgetstop"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🧃 그늘 없는 정류장", "🧃 The Stop With No Shade"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("탄방동 큰길 정류장에 작은 지붕과 의자 둘. 기둥엔 \"주민 제안 사업\" 판과 \"먼저 앉으세요\" 스티커.", "A small roof and two seats at the Tanbang-dong main road stop. On the post, a \"Resident-proposed project\" plate and a \"please sit first\" sticker."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 둔산, 탄방에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Dunsan or Tanbang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orbu:" + S.step + a) - mix("orbu:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "budgetstop-done";
            p.append(el("p", null, res.gift ? L("유건이 제안서 사본을 건넨다. \"다음 제안서도 같이 써요. 이번엔 의자 하나 더요.\"", "Yugeon hands you a copy of the proposal. \"Help with the next one too. This time, one more seat.\"") : L("말희 할머니가 의자를 톡톡 친다. \"여기 앉았다 가. 버스 아직 멀었어.\"", "Grandma Malhui pats the seat. \"Sit here a while. The bus is still far off.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.budgetStop = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
