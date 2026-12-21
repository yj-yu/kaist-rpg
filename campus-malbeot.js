/* campus-malbeot.js: 🫖 송촌 말벗 봉사. 대덕 송촌 동네(daedeok-songchon) 정류장 300m 안, 수요일 14~17시, 주마다 한 번.
   - 혼자 사시는 봉례 할머니(지어낸 인물) 댁에 들러 이야기 상대가 된다. 여섯 번에 걸쳐 할머니 이야기가 이어진다(계족산, 군자란, 손주, 1993년 엑스포, 열여섯 살 공장, 목도리).
   - 들를 때마다: 지난번 이야기 떠올리기(할머니가 "내가 뭐라 그랬지?" 하고 물음, 둘째 방문부터), 이야기 두 마디에 맞장구(되묻기가 가장 좋고, 내 얘기로 돌리면 그저 그렇고, 훈수는 서운해하심).
   - 셋째 방문엔 영상 통화 단추 찾기를 도와 드린다. 여섯째 방문 뒤엔 손뜨개 목도리(가방 bongrye_scarf)를 받는다. 그 뒤로는 지난 이야기 가운데 하나를 떠올리는 짧은 수다.
   - 따뜻함 점수: 떠올리기 맞으면 2, 되묻기 2, 내 얘기 0, 훈수 -1, 전화 도움 2. 봉사 2시간(volunteerhours RULES).
   - CH 장면 표, score(ch, answers) 순수.
   이벤트 malbeot {ch, warm, done}
   API: KRPG.malbeot = {open(), start(), recall(i), reply(i), help(i), cur(), CH, state}  저장 "kaist.malbeot.v1"  끄기 ?malbeot=0, 시험 ?malbeotany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]malbeot=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.malbeot.v1", ANY = /[?&]malbeotany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 장면: talk 두 마디 [할머니 말, 대답 셋 [되묻기, 내 얘기, 훈수]], ask 다음 방문 떠올리기 [질문, 보기 셋(0이 정답)]
  const CH = [
    { talk: [
      [["\"젊을 땐 일요일마다 계족산에 올랐지. 친구 셋이랑 김밥 싸 들고.\"", "\"When I was young I climbed Gyejoksan every Sunday. Three friends and me, with gimbap.\""], [["\"꼭대기에서 뭐 하셨어요?\"", "\"What did you do at the top?\""], ["\"저도 지난주에 산에 갔었어요!\"", "\"I went hiking last week too!\""], ["\"무릎 조심하셔야 해요.\"", "\"You should be careful with your knees.\""]]],
      [["\"꼭대기 바위에 앉아서 대전 시내를 내려다보며 노래를 불렀어. 다들 목청이 좋았거든.\"", "\"We sat on the rock at the top, looked down at the city and sang. We all had big voices.\""], [["\"무슨 노래 부르셨어요?\"", "\"What songs did you sing?\""], ["\"저는 노래방 점수가 늘 낮아요.\"", "\"My karaoke scores are always low.\""], ["\"요즘은 산에서 노래하면 안 돼요.\"", "\"You're not supposed to sing on mountains these days.\""]]]
    ], ask: [["\"내가 계족산에 누구랑 다녔다 그랬지?\"", "\"Who did I say I climbed Gyejoksan with?\""], [["친구 셋", "Three friends"], ["자제분", "Their kid"], ["할아버지", "Grandpa"]]] },
    { talk: [
      [["\"저 창가 군자란 좀 봐. 할아버지가 서른 해 전에 사다 준 거야.\"", "\"Look at that clivia by the window. Grandpa bought it thirty years ago.\""], [["\"그때 무슨 날이었어요?\"", "\"What was the occasion?\""], ["\"저도 기숙사에 화분 있어요.\"", "\"I have a plant in my dorm too.\""], ["\"분갈이 하셔야겠어요.\"", "\"It needs repotting.\""]]],
      [["\"내 생일이었지. 꽃은 금방 진다고 오래가는 걸 고른 거래. 무뚝뚝한 사람이.\"", "\"My birthday. Grandpa said flowers wilt fast and picked something that lasts. Always so gruff.\""], [["\"요즘도 꽃이 피어요?\"", "\"Does it still bloom?\""], ["\"저희 아빠도 무뚝뚝해요.\"", "\"My dad is gruff too.\""], ["\"영양제 꽂아 주세요.\"", "\"Give it some plant food.\""]]]
    ], ask: [["\"할아버지가 사다 준 화분이 뭐였지?\"", "\"What was the plant Grandpa gave me?\""], [["군자란", "Clivia"], ["난초", "Orchid"], ["선인장", "Cactus"]]] },
    { talk: [
      [["\"손주가 부산에서 간호 공부를 해. 근데 영상 통화 단추가 어디 갔는지 모르겠어.\"", "\"My grandkid studies nursing in Busan. But I can't find the video call button.\""], [["\"손주분이랑 자주 통화하세요?\"", "\"Do you talk with your grandkid often?\""], ["\"저도 부산 가 보고 싶어요.\"", "\"I want to visit Busan too.\""], ["\"휴대폰 새로 바꾸세요.\"", "\"You should get a new phone.\""]]],
      [["\"일요일 밤마다 해. 손주 얼굴 보는 게 한 주의 낙이야.\"", "\"Every Sunday night. Seeing that face is the joy of my week.\""], [["\"손주분이 뭐라고 하세요?\"", "\"What do they tell you?\""], ["\"저도 일요일엔 엄마랑 통화해요.\"", "\"I call my mom on Sundays too.\""], ["\"문자로 하셔도 돼요.\"", "\"You could just text.\""]]]
    ], help: [["할머니 휴대폰 화면엔 앱이 잔뜩이다. 어떻게 할까?", "Grandma's phone screen is crowded with apps. What do you do?"], [["메신저 앱의 손주 대화방 위 카메라 단추를 큰 글씨 바로가기로 바탕화면에 꺼내 드린다", "Pull the camera button from the grandkid's chat into a big-print shortcut on the home screen"], ["설정을 처음 상태로 되돌린다", "Reset the phone to factory settings"], ["단추 위치를 종이에 적어 드린다", "Write the button's location on paper"]]],
      ask: [["\"내 손주가 어디서 공부한다 그랬지?\"", "\"Where did I say my grandkid studies?\""], [["부산", "Busan"], ["서울", "Seoul"], ["광주", "Gwangju"]]] },
    { talk: [
      [["\"이거 봐, 1993년 엑스포 사진이야. 우리 애 손 잡고 줄을 세 시간 섰어.\"", "\"Look, a photo from the 1993 Expo. I stood in line three hours holding my kid's hand.\""], [["\"무슨 관을 보셨어요?\"", "\"Which pavilion did you see?\""], ["\"저도 엑스포 다리 가 봤어요.\"", "\"I've been to the Expo Bridge.\""], ["\"사진 디지털로 옮겨 두세요.\"", "\"You should digitize these photos.\""]]],
      [["\"우주 탐험관. 우리 애가 거기서 과학자 된다고 했지. 마스코트 인형도 하나 사 줬어.\"", "\"The space pavilion. My kid said they'd be a scientist. I bought them a mascot doll too.\""], [["\"자제분은 지금 뭐 하세요?\"", "\"What does your kid do now?\""], ["\"저 과학자 되려고 공부해요!\"", "\"I'm studying to be a scientist!\""], ["\"인형은 버리지 마세요.\"", "\"Don't throw the doll away.\""]]]
    ], ask: [["\"엑스포에서 우리 애한테 뭘 사 줬다 그랬지?\"", "\"What did I say I bought my kid at the Expo?\""], [["마스코트 인형", "A mascot doll"], ["부채", "A fan"], ["모자", "A hat"]]] },
    { talk: [
      [["\"열여섯에 대전 실 공장에 들어갔어. 새벽 다섯 시에 기계 소리에 깼지.\"", "\"I started at a thread mill in Daejeon at sixteen. I woke at five to the sound of machines.\""], [["\"그때 제일 기억에 남는 게 뭐예요?\"", "\"What do you remember most from then?\""], ["\"저도 새벽 수업 있어요.\"", "\"I have early classes too.\""], ["\"그때는 다들 고생하셨죠.\"", "\"Everyone had it hard back then.\""]]],
      [["\"월급날 공장 동무들이랑 원도심 빵집에 간 거. 단팥빵 하나를 넷이 나눠 먹었어.\"", "\"Payday, going to a bakery downtown with my mill friends. Four of us shared one red bean bun.\""], [["\"그 빵집 아직 있어요?\"", "\"Is that bakery still there?\""], ["\"저 빵 진짜 좋아해요.\"", "\"I love bread.\""], ["\"단 거 너무 드시면 안 돼요.\"", "\"Don't eat too many sweets.\""]]]
    ], ask: [["\"내가 몇 살에 공장에 들어갔다 그랬지?\"", "\"How old did I say I was when I started at the mill?\""], [["열여섯", "Sixteen"], ["스무 살", "Twenty"], ["스물다섯", "Twenty-five"]]] },
    { talk: [
      [["\"군자란에 꽃대가 올라왔어. 할아버지 가고 처음이야. 자네 오고부터 집에 웃음소리가 나서 그런가.\"", "\"The clivia has a flower stalk. First time since Grandpa passed. Maybe because there's laughter in the house since you started coming.\""], [["\"꽃 피면 사진 찍어 드릴까요?\"", "\"Shall I take a photo when it blooms?\""], ["\"제 화분은 아직 안 폈어요.\"", "\"My plant hasn't bloomed yet.\""], ["\"햇빛을 더 보여 주세요.\"", "\"Give it more sun.\""]]],
      [["\"이거 받아. 겨우내 뜬 목도리야. 공장 다닐 때 배운 솜씨가 아직 남았더라.\"", "\"Take this. A scarf I knit all winter. My mill-days skill is still there.\""], [["\"할머니 손 따뜻한 거 같아요. 자주 올게요.\"", "\"It feels like your warm hands. I'll keep coming.\""], ["\"저 목도리 세 개 있어요.\"", "\"I already have three scarves.\""], ["\"이제 뜨개질 그만하셔도 돼요.\"", "\"You can stop knitting now.\""]]]
    ] }
  ];
  const AFTER = [
    [["\"계족산 노래 얘기 했던가? 그날도 바람이 좋았지.\"", "\"Did I tell you about singing on Gyejoksan? The wind was nice that day too.\""], 0],
    [["\"군자란 꽃이 이번에 다섯 송이 폈어.\"", "\"The clivia has five blooms this time.\""], 1],
    [["\"손주가 영상 통화에서 자네 안부를 묻더라.\"", "\"My grandkid asked about you on our video call.\""], 2],
    [["\"우리 애가 엑스포 사진을 액자에 넣어 왔어.\"", "\"My kid framed the Expo photo.\""], 3]
  ];
  // answers {recall, replies:[..], help} → 따뜻함
  function score(ch, a) {
    let w = 0;
    if (a.recall === 0) w += 2;
    (a.replies || []).forEach(r => { w += r === 0 ? 2 : r === 2 ? -1 : 0; });
    if (CH[ch]?.help && a.help === 0) w += 2;
    return w;
  }
  let S = { week: null, ch: 0, n: 0, warm: 0, cur: null, last: null, scarf: false };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("송촌", "Songchon");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.bongrye_scarf) K.bag.ITEMS.bongrye_scarf = { ic: "🧣", n: ["봉례 할머니 목도리", "Grandma Bongrye's scarf"], price: 0, hp: 10, d: ["체력 10. 할머니가 겨우내 뜬 목도리. 실 공장 시절 솜씨.", "10 HP. A scarf Grandma knit all winter, with skills from the thread mill."] }; };
    setTimeout(reg, 0);
    // 지난번 장(ch-1)의 ask, 이야기를 다 들은 뒤엔 AFTER 가운데 하나 + 옛 ask
    function askFor(ch, seed) {
      if (ch >= 1 && ch < CH.length) return CH[ch - 1].ask;
      if (ch >= CH.length) return CH[mix("mb" + seed) % (CH.length - 1)].ask;
      return null;
    }
    function start() {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      const seed = wk(), ask = askFor(S.ch, seed);
      const order = [0, 1, 2].sort((a, b) => (mix(seed + a) % 97) - (mix(seed + b) % 97));
      S.cur = { seed, ch: S.ch, step: ask ? "recall" : "talk", t: 0, a: { recall: null, replies: [], help: null }, order };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const chOf = c => CH[Math.min(c.ch, CH.length - 1)];
    const after = c => c.ch >= CH.length;
    function recall(i) {
      const c = S.cur; if (!c || c.step !== "recall" || !(i >= 0 && i < 3)) return null;
      c.a.recall = i; c.step = after(c) ? "done" : "talk"; save();
      if (c.step === "done") return finish();
      return i === 0;
    }
    function reply(i) {
      const c = S.cur; if (!c || c.step !== "talk" || !(i >= 0 && i < 3)) return null;
      c.a.replies.push(i); c.t++;
      if (c.t >= chOf(c).talk.length) c.step = chOf(c).help ? "help" : "done";
      save(); if (c.step === "done") return finish();
      return i;
    }
    function help(i) {
      const c = S.cur; if (!c || c.step !== "help" || !(i >= 0 && i < 3)) return null;
      c.a.help = i; c.step = "done"; save(); return finish();
    }
    function finish() {
      const c = S.cur; S.cur = null;
      const w = after(c) ? (c.a.recall === 0 ? 3 : 1) : score(c.ch, c.a);
      S.n++; S.warm += w; const ch = c.ch;
      if (!after(c)) S.ch++;
      const done = ch === CH.length - 1;
      if (done && !S.scarf) { S.scarf = true; reg(); K.bag?.add?.("bongrye_scarf", 1); }
      S.last = { day: d(), ch, warm: w }; save();
      K.rpg?.addXP?.(30 + Math.max(0, w) * 5, L("말벗 봉사", "Companion visit"));
      K.life?.add?.("fun", 1);
      K.emit("malbeot", { ch, warm: w, done });
      return S.last;
    }

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "malbeot"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🫖 봉례 할머니 댁", "🫖 Grandma Bongrye's place")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opts = (c, list, fn, key) => { const row = el("div", "row"); c.order.forEach(i => { const b = btn(T(list[i]), () => { fn(i); open(); }); b.dataset[key] = i; row.append(b); }); return row; };
    const end = z => { if (!z?.day && z?.day !== 0) return; note = (z.warm >= 6 ? L("할머니가 손을 꼭 잡고 \"또 와\" 하신다.", "Grandma squeezes your hand. \"Come again.\"") : z.warm >= 3 ? L("할머니가 웃으며 귤을 하나 더 쥐여 주신다.", "Grandma smiles and presses another tangerine into your hand.") : L("할머니가 조금 피곤해 보이신다. 다음엔 더 잘 들어 드리자.", "Grandma looks a little tired. Listen better next time.")) + " " + L("봉사 2시간.", "Two volunteer hours.") + (z.ch === CH.length - 1 ? " " + L("손뜨개 목도리를 받았다.", "You received the hand-knit scarf.") : ""); };
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const ch = chOf(c);
        parts.push(el("p", "sub", after(c) ? L("이야기를 다 들은 뒤의 수다", "Chatting after all the stories") : L(`이야기 ${c.ch + 1}/${CH.length}`, `Story ${c.ch + 1}/${CH.length}`)));
        if (c.step === "recall") {
          const ask = askFor(c.ch, c.seed);
          if (after(c)) parts.push(el("p", "letter", T(AFTER[mix(c.seed) % AFTER.length][0])));
          parts.push(el("p", "letter", T(ask[0])));
          parts.push(opts(c, ask[1], i => end(recall(i)), "recall"));
        } else if (c.step === "talk") {
          const [say, reps] = ch.talk[c.t];
          parts.push(el("p", "letter", T(say)));
          parts.push(opts(c, reps, i => end(reply(i)), "reply"));
        } else if (c.step === "help") {
          parts.push(el("p", "sub", T(ch.help[0])));
          parts.push(opts(c, ch.help[1], i => end(help(i)), "help"));
        }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`찾아뵌 날 ${S.n}번, 이야기 ${Math.min(S.ch, CH.length)}/${CH.length}`, `${S.n} visits, story ${Math.min(S.ch, CH.length)}/${CH.length}`)));
      if (!isDay()) { parts.push(el("p", null, L(`수요일 14~17시, ${pname()}의 봉례 할머니 댁에 말벗 봉사를 가요.`, `Wednesdays 14:00-17:00, visit Grandma Bongrye in ${pname()} as a companion volunteer.`))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 다녀왔어요. 주머니에 할머니가 주신 귤이 있다.", "You visited this week. There's a tangerine from Grandma in your pocket."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("할머니는 14~17시에 기다리세요.", "Grandma expects you 14:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 정류장 근처 할머니 댁으로 가요. 버스로 갈 수 있어요.`, `Head to Grandma's place near the ${pname()} stop. A bus will get you there.`))); return frame(parts); }
      parts.push(el("p", null, S.n ? L("할머니: \"왔어? 앉아, 앉아. 보리차 끓여 놨어.\"", "Grandma: \"You're here? Sit, sit. I made barley tea.\"") : L("복지관 담당자: \"봉례 할머니는 이야기를 참 좋아하세요. 잘 들어 드리는 게 제일이에요.\"", "The welfare center coordinator: \"Grandma Bongrye loves to talk. Listening well is what matters most.\"")));
      const go = btn(L("🚪 초인종 누르기", "🚪 Ring the bell"), () => { start(); open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🫖", color: "#fdba74", t: L("봉례 할머니 댁", "At Grandma Bongrye's"), m: L("이야기 듣는 중", "Listening"), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🫖", color: "#fdba74", t: L("송촌 말벗 봉사", "Songchon companion visit"), m: L(`수 14~17시, ${pname()}`, `Wed 14:00-17:00, ${pname()}`), go: open, later: h() < 12 };
    });
    K.malbeot = { open, start, recall, reply, help, cur, score, CH, get state() { return S; } };
  });
})();
