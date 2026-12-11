/* campus-mystery.js: 이번 주 캠퍼스 사건. 게임 7일마다 작은 사건 하나(사라진 물건, 10가지가 돌아감). 특수 인물 셋에게 말을 걸면 그 사람이 본 것을 들려준다.
   단서를 모아 범인 셋 가운데 하나를 지목한다. 맞히면 80 XP(틀린 뒤 맞히면 40). 범인은 늘 사람이 아닌 것이거나 자기 자신이라 아무도 혼나지 않는다.
   - 단서는 특수 인물 대화(specialTalk 이벤트) 때 그 창에 한 줄 덧붙고 수첩에 남는다.
   저장 localStorage "kaist.mystery.v1" {week, clues:{id:1}, solved, wrong}
   API: KRPG.mystery = {open, current(), accuse(i), clue(id), state}  끄기: ?mystery=0 */
(function () {
  "use strict";
  if (/[?&]mystery=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.mystery.v1";
  const CASES = [
    { id: "scarf", ic: "🧣", t: ["사라진 넙죽이 목도리", "The Missing Neopjuki Scarf"], d: ["겨울맞이로 넙죽이 상에 둘러 둔 빨간 목도리가 하룻밤 새 사라졌다.", "The red scarf wrapped around the Neopjuki statue for winter vanished overnight."],
      sus: [["오리연못 거위", "The duck pond geese"], ["밤바람", "The night wind"], ["장난꾸러기 동아리", "A prankster club"]], ans: 0,
      clues: [["goose", ["거위들이 요즘 둥지를 꾸미더라. 색감에 아주 까다로워.", "The geese are decorating nests lately. Very picky about color."]],
        ["oracle", ["점심때 빨간 털실 한 가닥이 연못 쪽으로 이어져 있던데. 예언이 아니라 그냥 봤어.", "At lunch I saw a red thread leading toward the pond. Not a prophecy, I just saw it."]],
        ["jogger", ["새벽 달리기 때 거위 한 마리가 뭔가 빨간 걸 끌고 가더라. 속도가 나보다 빨랐어.", "On my dawn run a goose was dragging something red. Faster than me."]]],
      end: ["연못가 둥지 한가운데 빨간 목도리가 곱게 깔려 있었다. 거위들은 돌려줄 생각이 없어 보인다. 넙죽이에게는 새 목도리를 떠 주기로 했다.", "The red scarf lay neatly in the middle of a nest by the pond. The geese have no plans to return it. Neopjuki gets a new one."] },
    { id: "cushion", ic: "🪑", t: ["학술문화관 창가 방석 실종", "The Library Window Cushion"], d: ["학술문화관 3층 창가 자리의 푹신한 방석이 아침마다 사라졌다가 저녁에 돌아온다.", "The cushion from the library's third-floor window seat vanishes every morning and returns each evening."],
      sus: [["청소 로봇", "The cleaning robot"], ["밤샘하는 대학원생 본인", "A grad student pulling all-nighters"], ["도서관 고양이", "The library cat"]], ans: 1,
      clues: [["alchemist", ["새벽 두 시에 방석을 안고 자판기 쪽으로 걷는 사람을 봤어. 눈이 반쯤 감겨 있었지.", "At 2 a.m. I saw someone hugging a cushion, walking to the vending machine. Eyes half closed."]],
        ["returner", ["아침 여섯 시 반납함 옆 의자에 방석이 있었어. 따뜻하더라.", "At 6:30 a.m. the cushion was on the chair by the book drop. Still warm."]],
        ["hacker", ["우리 연구실 막내가 요즘 허리가 안 아프대. 비결은 안 알려 주더라.", "Our lab's junior says their back stopped hurting. Won't share the secret."]]],
      end: ["범인은 밤샘하던 대학원생이었다. 연구실 의자에 방석을 깔고 자다가 저녁에 슬쩍 돌려놓았던 것. 도서관은 방석을 하나 더 사기로 했다.", "It was a grad student pulling all-nighters, napping on it in the lab and sneaking it back each evening. The library is buying a second cushion."] },
    { id: "mic", ic: "🎤", t: ["노천극장 무선 마이크의 행방", "Where Did the Amphitheater Mic Go?"], d: ["공연 직전, 노천극장 무선 마이크가 감쪽같이 사라졌다.", "Right before a show, the Amphitheater's wireless mic disappeared."],
      sus: [["충전기에 꽂힌 채 잊힘", "Forgotten on the charger"], ["무대 위 비둘기", "A pigeon on stage"], ["관객 가운데 누군가", "Someone in the audience"]], ans: 0,
      clues: [["stargazer", ["어젯밤 망원경 보러 왔을 때 무대 뒤 콘센트에 초록 불이 하나 켜져 있었어.", "Last night at the telescope I saw a green light glowing at a backstage outlet."]],
        ["festprep", ["리허설 끝나고 배터리가 없다길래 어디다 꽂았는데... 어디였더라.", "After rehearsal the battery was dead so I plugged it in somewhere... where was it."]],
        ["nupcollector", ["무대 뒤 창고 문이 살짝 열려 있었어. 안에서 삑 소리가 나던데.", "The backstage storeroom door was ajar. Something inside beeped."]]],
      end: ["마이크는 무대 뒤 창고 충전기에 꽂혀 완충된 채 기다리고 있었다. 공연은 10분 늦게 시작했고 박수는 두 배였다.", "The mic sat fully charged on the backstage storeroom charger. The show started ten minutes late and got twice the applause."] },
    { id: "pudding", ic: "🍮", t: ["연구실 냉장고 푸딩 사건", "The Lab Fridge Pudding Case"], d: ["연구실 공용 냉장고에서 이름 안 적힌 푸딩이 사라졌다. 주인은 몹시 슬프다.", "An unlabeled pudding vanished from the shared lab fridge. Its owner is very sad."],
      sus: [["실험 시료로 착각한 동료", "A labmate who mistook it for a sample"], ["새벽의 푸딩 주인 본인", "The owner, at 4 a.m."], ["냉장고 정리 당번", "The fridge cleanup rota"]], ans: 1,
      clues: [["safety", ["새벽 실험실 순찰 때 누가 숟가락 들고 냉장고 앞에 서 있었어. 실험 중이라고 하던데.", "On my dawn safety round someone stood at the fridge with a spoon. Said it was an experiment."]],
        ["grad7", ["푸딩? 아... 나 새벽에 뭐 먹었던 것 같기도 하고. 기억이 흐릿해.", "Pudding? Oh... I might have eaten something at dawn. It's hazy."]],
        ["barista", ["아침에 푸딩 주인이 커피 사러 왔는데 입가에 캐러멜이 묻어 있더라.", "The pudding owner came for coffee this morning with caramel on their lip."]]],
      end: ["푸딩 주인이 새벽에 반쯤 잠든 채 먹은 것이었다. 냉장고에 '이름 쓰기, 그리고 기억하기'라는 쪽지가 붙었다.", "The owner ate it at dawn, half asleep. A new note on the fridge: 'Label it. And remember it.'"] },
    { id: "bowl", ic: "🥣", t: ["사랑관 고양이 밥그릇 이사", "The Sarang Hall Cat Bowl Move"], d: ["사랑관 앞 고양이 밥그릇이 아침마다 조금씩 다른 자리에 가 있다.", "The cat bowl outside Sarang Hall is in a slightly different spot every morning."],
      sus: [["그릇을 차고 다니는 학생", "A student kicking it by accident"], ["고양이들 스스로", "The cats themselves"], ["청소차", "The street sweeper"]], ans: 1,
      clues: [["catkeeper", ["그릇이 움직인 방향을 따라가 보면 늘 햇볕 드는 자리야.", "Follow the bowl's moves and it always ends up in the sun."]],
        ["fixer", ["밤에 기숙사 수리하러 갔다가 고양이 둘이 그릇을 코로 미는 걸 봤어.", "Fixing something at the dorm at night, I saw two cats nosing the bowl along."]],
        ["swimmer", ["아침 수영 가는 길에 보면 그릇 옆에 늘 젖은 발자국이 있어. 작은 거.", "On my way to morning swim there are always small wet paw prints by the bowl."]]],
      end: ["고양이들이 해 드는 쪽으로 그릇을 조금씩 밀고 있었다. 이제 그릇은 처음부터 양지바른 곳에 둔다.", "The cats were nudging the bowl toward the sun. Now it starts in the sunny spot."] },
    { id: "poster", ic: "📜", t: ["태울관 게시판 포스터 증발", "The Vanishing Taeul Hall Poster"], d: ["태울관 게시판의 동아리 공연 포스터가 붙이자마자 사라진다.", "A club show poster on the Taeul Hall board disappears as soon as it's put up."],
      sus: [["그 위에 덧붙인 새 포스터들", "New posters stuck on top"], ["포스터를 모으는 수집가", "A poster collector"], ["게시판 관리 규정", "The bulletin board rules"]], ans: 0,
      clues: [["olev", ["셔틀 기다리며 보는데 포스터가 한 시간에 세 장씩 늘어. 두께가 손가락 하나야.", "Waiting for the shuttle I watch three posters go up an hour. The stack is a finger thick."]],
        ["buddy", ["게시판 가장자리를 들춰 보면 밑에 옛날 포스터가 겹겹이 있어. 지층 같아.", "Lift a corner and there are layers of old posters underneath. Like rock strata."]],
        ["catkeeper", ["저녁마다 새 포스터가 붙는 소리가 들려. 압정 소리가 리듬감 있어.", "Every evening I hear new posters going up. The thumbtacks have rhythm."]]],
      end: ["포스터는 사라진 게 아니라 새 포스터 열한 장 밑에 묻혀 있었다. 동아리는 포스터를 게시판 맨 위 틀에 붙이기로 했다.", "The poster wasn't gone, just buried under eleven newer ones. The club now pins it to the top frame."] },
    { id: "pick", ic: "🎸", t: ["사라진 기타 피크", "The Missing Guitar Pick"], d: ["통기타 선배가 아끼는 노란 피크가 노천극장 공연 직후 사라졌다.", "The Acoustic Guitar Senior's favorite yellow pick vanished right after a show at the Amphitheater."],
      sus: [["기타 줄 사이에 낀 채 그대로", "Stuck between the guitar strings"], ["피크를 모으는 까치", "A magpie that collects picks"], ["앙코르를 외친 관객", "An encore-shouting fan"]], ans: 0,
      clues: [["busker", ["공연 끝나고 기타를 흔들었더니 달그락 소리가 났어. 그땐 신경 안 썼지.", "After the show I shook the guitar and heard a rattle. Didn't think much of it."]],
        ["stargazer", ["망원경 맞추다가 기타 몸통 안에서 노란 게 반짝이는 걸 봤어. 별은 아니었어.", "Lining up the telescope, I saw something yellow glint inside the guitar body. Not a star."]],
        ["festprep", ["무대 정리할 때 까치는 한 마리도 없었어. 그날은 거위만 많았지.", "There wasn't a single magpie during cleanup. Only lots of geese."]]],
      end: ["피크는 기타 울림구멍 안쪽에 얌전히 들어가 있었다. 선배는 기타를 거꾸로 들고 5분 동안 흔든 끝에 피크를 되찾았고, 그 장면이 앙코르보다 더 큰 박수를 받았다.", "The pick was resting inside the sound hole. After five minutes of shaking the guitar upside down, the senior got it back, to louder applause than the encore."] },
    { id: "roster", ic: "📋", t: ["조교의 출석부 행방불명", "The TA's Missing Roster"], d: ["조교 선배의 출석부가 1교시 직전 사라졌다. 오늘 출석은 어떻게 부르나.", "The TA's roster disappeared right before first period. How will attendance be taken?"],
      sus: [["커피 두 잔 사이에 끼워 둔 채 잊음", "Forgotten between two coffee cups"], ["바람에 날아감", "Blown away by the wind"], ["출석이 싫은 누군가", "Someone who hates roll call"]], ans: 0,
      clues: [["ta", ["커피 두 잔을 들고 출석부까지 들고 오는 건 무리였나... 어디 내려놨더라.", "Carrying two coffees and the roster was too much... where did I put it down."]],
        ["barista", ["아까 조교님이 커피 받으면서 종이 뭉치를 컵 홀더 사이에 끼우더라.", "When the TA picked up coffee, they slid a stack of paper between the cup holders."]],
        ["goose", ["오늘 아침엔 바람이 한 점도 없었어. 거위 깃털도 안 날렸어.", "Not a breath of wind this morning. Not even goose feathers moved."]]],
      end: ["출석부는 카페 컵 홀더 사이에 커피 얼룩과 함께 끼워져 있었다. 조교 선배는 그날 출석을 '커피 향 출석'이라 부르며 이름을 불렀다.", "The roster was wedged in the cafe cup holder, coffee stains and all. The TA called it 'coffee-scented attendance' and read the names."] },
    { id: "bike", ic: "🚲", t: ["자전거 안장 바꿔치기", "The Swapped Bike Saddle"], d: ["기숙사 앞 자전거 거치대에서 안장 세 개가 서로 자리를 바꿨다. 높이가 다 엉망이다.", "Three saddles at the dorm bike rack swapped places overnight. All the heights are wrong."],
      sus: [["정비하다 헷갈린 선배", "A senior who mixed them up while fixing"], ["밤마다 장난치는 동아리", "A prankster club"], ["안장을 좋아하는 고양이", "A saddle-loving cat"]], ans: 0,
      clues: [["fixer", ["어젯밤에 안장 세 개를 한꺼번에 조였거든. 같은 색이라 헷갈렸을 수도... 아니 헷갈렸어.", "Last night I tightened three saddles at once. Same color, so I might have mixed... no, I definitely mixed them up."]],
        ["catkeeper", ["고양이들은 안장보다 자전거 바구니를 좋아해. 안장은 안 건드려.", "The cats prefer bike baskets to saddles. They don't touch saddles."]],
        ["jogger", ["새벽에 지나가는데 누가 렌치를 들고 거치대 앞에서 '이게 누구 거였지' 하더라.", "At dawn someone was at the rack with a wrench muttering 'whose was this again.'"]]],
      end: ["범인은 자전거 고치는 선배였다. 밤새 고쳐 주다가 안장 셋을 섞어 끼운 것. 선배는 안장마다 주인 이름 스티커를 붙여 주었고, 이제 거치대는 이름표 전시장이 됐다.", "It was the bike-fixing senior, who swapped three saddles while doing free repairs. Now every saddle has a name sticker, and the rack looks like a name-tag gallery."] },
    { id: "lantern", ic: "🏮", t: ["괴담 동아리의 사라진 랜턴", "The Ghost Club's Missing Lantern"], d: ["괴담 동아리 회장의 랜턴이 밤 산책 도중 사라졌다. 회장은 괴담 탓이라고 우긴다.", "The Ghost Club president's lantern vanished during a night walk. The president insists a legend took it."],
      sus: [["진짜 캠퍼스 괴담", "An actual campus legend"], ["분실물 상자에 들어감", "It ended up in the lost and found"], ["배터리가 다 돼 어둠 속에 그대로", "Dead battery, sitting in the dark"]], ans: 1,
      clues: [["ghostclub", ["분명 손에 들고 있었는데 무서운 대목에서 놓쳤어. 그 뒤로 기억이 없어.", "I had it in my hand, then dropped it at the scary part. No memory after that."]],
        ["lostkeeper", ["오늘 아침 분실물 상자에 랜턴이 하나 들어왔어. 아직 따뜻했지... 농담이야.", "A lantern came into the lost-and-found box this morning. Still warm... just kidding."]],
        ["returner", ["반납함 옆에 랜턴이 놓여 있길래 분실물 상자로 옮겼어. 불은 켜져 있었어.", "There was a lantern by the book drop, so I moved it to the lost-and-found. It was still lit."]]],
      end: ["랜턴은 분실물 상자 안에서 밤새 켜진 채로 기다리고 있었다. 회장은 '랜턴이 스스로 집을 찾아간 괴담'이라며 도감에 한 줄을 보탰다.", "The lantern had been glowing in the lost-and-found box all night. The president logged it as 'the legend of the lantern that walked itself home.'"] }
  ];
  let S = { week: -1, clues: {}, solved: 0, wrong: 0, total: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.clues) S = { ...S, ...s }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const weekNo = () => Math.floor((K.clock?.day ?? Math.floor(Date.now() / 864e5)) / 7);

  K.onBuilt(function () {
    const roll = () => { const w = weekNo(); if (S.week !== w) { S = { ...S, week: w, clues: {}, solved: 0, wrong: 0 }; save(); } return CASES[((w % CASES.length) + CASES.length) % CASES.length]; };
    const current = () => roll();
    function clue(id) {
      const c = roll(); if (S.solved) return null;
      const k = c.clues.findIndex(x => x[0] === id); if (k < 0) return null;
      const fresh = !S.clues[id]; S.clues[id] = 1; save();
      if (fresh) { K.toast?.("🔎 " + L("단서를 얻었다: ", "New clue: ") + P(c.t) + ` (${Object.keys(S.clues).length}/3)`); K.emit("mysteryClue", { id }); K.refreshGoals?.(); }
      return P(c.clues[k][1]);
    }
    // 특수 인물과 이야기할 때 단서 한 줄
    K.on("specialTalk", e => {
      const id = e?.id; if (!id) return;
      const text = clue(id); if (!text) return;
      setTimeout(() => { const say = document.querySelector("#specials[open] .say"); if (say) say.append(document.createElement("br"), document.createElement("br"), document.createTextNode("🔎 " + text)); }, 0);
    });
    function accuse(i) {
      const c = roll(); if (S.solved) return null;
      if (i === c.ans) {
        S.solved = 1; S.total = (S.total | 0) + 1; save();
        const xp = S.wrong ? 40 : 80; K.rpg?.addXP?.(xp, L("캠퍼스 사건 해결", "Campus case solved"));
        K.emit("mysterySolved", { id: c.id, wrong: S.wrong }); K.refreshGoals?.();
        return { ok: true, xp };
      }
      S.wrong++; save(); return { ok: false };
    }

    let dialog = null;
    const el = (tg, c, x) => { const e = document.createElement(tg); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#mystery .say{background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.55}#mystery .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#mystery ul{list-style:none;padding:0;margin:8px 0}#mystery li{padding:8px 10px;margin:0 0 6px;border-radius:10px;background:#1d2a3e;font-size:14px;line-height:1.5}#mystery li.no{opacity:.7;font-style:italic}#mystery .opts{display:flex;flex-direction:column;gap:6px}#mystery .opts button{text-align:left}#mystery li .go{font-size:12px;padding:2px 8px;margin-left:4px;font-style:normal}";
    document.head.append(css);
    function open(msg) {
      const c = roll();
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "mystery"; dialog.setAttribute("aria-labelledby", "mystery-title"); dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const h = el("h2", null, "🔎 " + L("이번 주 캠퍼스 사건", "This week's campus case")); h.id = "mystery-title";
      const parts = [h, el("p", "say", c.ic + " " + P(c.t) + "\n" + P(c.d))]; parts[1].style.whiteSpace = "pre-line";
      const ul = el("ul");
      for (const [id, txt] of c.clues) {
        const inf = K.specials?.info?.(id), who = inf ? inf.emoji + " " + inf.name : id, got = S.clues[id];
        if (got) { ul.append(el("li", "", who + ": " + P(txt))); continue; }
        const li = el("li", "no", "❔ " + (inf?.met ? L(`${who}에게 물어보기`, `Ask ${who}`) : L("아직 못 만난 사람: ", "Someone you haven't met: ") + (inf?.hint || "")));
        if (inf?.at && K.gwanakUI?.guideToStop) { const b = btn(L("📍 지금 있는 곳", "📍 Where now"), () => { dialog.close(); K.gwanakUI.guideToStop({ x: inf.at.x, z: inf.at.z, name: inf.met ? inf.name : "단서 가진 사람", en: inf.met ? inf.name : "Clue holder" }); }); b.className = "go"; li.append(" ", b); }
        ul.append(li);
      }
      parts.push(el("p", "sub", L(`단서 ${Object.keys(S.clues).length}/3. 특수 인물에게 말을 걸면 본 것을 들려줘요. 단서가 모자라도 지목할 수 있어요.`, `Clues ${Object.keys(S.clues).length}/3. Talk to special people to hear what they saw. You can accuse anytime.`)), ul);
      if (msg) parts.push(el("p", "say", msg));
      if (S.solved) parts.push(el("p", "say", "✅ " + P(c.end)));
      else {
        const opts = el("div", "opts");
        c.sus.forEach((s, i) => opts.append(btn("👉 " + P(s), () => { const r = accuse(i); open(r?.ok ? "🎉 " + L(`정답! +${r.xp} XP`, `Correct! +${r.xp} XP`) : "🤔 " + L("그건 아닌 것 같다. 단서를 다시 보자.", "Doesn't add up. Check the clues again.")); })));
        parts.push(el("p", "sub", L("누구 짓일까?", "Who did it?")), opts);
      }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    if (K.addButton) K.addButton("mystery", "🔎", L("캠퍼스 사건", "Campus case"), () => open());
    try { K.dock?.assign?.("mystery", "play"); } catch (e) {}
    (K.goalHooks = K.goalHooks || []).push(() => { const c = roll(); if (S.solved || !Object.keys(S.clues).length) return null; return { ic: "🔎", color: "#8a6fd1", t: P(c.t), m: L(`단서 ${Object.keys(S.clues).length}/3`, `Clues ${Object.keys(S.clues).length}/3`), go: () => open() }; });
    // 소문용 한 줄(보행자 대화, 오늘의 소식)
    const rumor = () => { const c = roll(); return S.solved ? null : c.ic + " " + P(c.t); };
    K.mystery = { open: () => open(), rumor, current: () => ({ id: roll().id, ans: roll().ans, clues: roll().clues.map(x => x[0]) }), accuse, clue, get state() { return S; } };
  });
})();
