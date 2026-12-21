/* campus-oboklap.js: 🪇 오복 할머니의 첫 랩. 대전역 앞 시장에서 사십 년 국밥을 팔고 일흔에 한글을 배운 여든한 살 오복 할머니(모두 지어낸 인물)의 시 공책을, 비트 만드는 열여섯 살 손주 시헌이 몰래 읽는다. 둘과 주인공이 할머니 인생을 랩으로 만들어 중앙시장 무대에 서는 시내 이야기 다섯 장.
   - 버스로 대전역 중앙시장(station-market)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 시 공책, 2장 시장 소리 녹음, 3장 숨에 맞춘 박자, 4장 시장 축제 마이크, 5장 한글 교실 랩 시간. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 versebook(오복 할머니의 가사 공책, 버프).
   이벤트 obokLap {step, good, done, warm}
   API: KRPG.obokLap = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.oboklap.v1"  끄기 ?oboklap=0, 시험 ?oboklapany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]oboklap=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.oboklap.v1", ANY = /[?&]oboklapany=1\b/.test(location.search), PLACE = "station-market";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["대전역 뒤 복지관 한글 교실이 끝난 오후. 시헌이 할머니를 데리러 왔다가 책상 위 공책을 펼친다. 삐뚤빼뚤한 글씨. '새벽 네 시 솥에 불 넣고 / 첫차 손님 국밥 한 그릇 / 사십 년 동안 내 이름은 / 국밥집 할머니'. 시헌이 중얼거린다. \"이거... 랩인데.\" 오복 할머니가 공책을 낚아챈다. \"남의 공책을 왜 봐!\"", "Afternoon, after the Korean literacy class at a welfare center behind Daejeon Station. Siheon, there to pick up Grandma, opens a notebook on the desk. Wobbly handwriting: \"Four a.m., fire under the pot / A bowl of soup for the first-train crowd / For forty years my name was / Soup Shop Grandma.\" Siheon murmurs, \"This is... a rap.\" Grandma Obok snatches the notebook back. \"Why are you reading other people's notebooks!\""],
      [[["시헌이 휴대폰으로 비트를 깔고, 할머니는 공책을 그냥 읽기만 해 보시게 하자고 한다", "Suggest Siheon play a beat on the phone while Grandma just reads the notebook aloud"], 1, ["둥, 둥, 탁. 할머니가 쭈뼛거리며 읽는다. \"새벽 네 시 솥에 불 넣고.\" 비트 위에 할머니 목소리가 얹힌다. 시헌이 눈을 크게 뜬다. 할머니가 다 읽고 공책을 덮는다. \"이게 노래가 돼?\" 시헌이 녹음 버튼을 보여 준다. 이미 눌려 있다.", "Boom, boom, tak. Grandma reads hesitantly. \"Four a.m., fire under the pot.\" Grandma's voice settles onto the beat. Siheon's eyes go wide. Grandma finishes and closes the notebook. \"This can be a song?\" Siheon shows the record button. Already on."]],
       [["할머니께 공책에서 제일 하고 싶은 이야기가 뭔지 먼저 여쭤 본다", "First ask Grandma which story in the notebook they most want to tell"], 1, ["할머니가 공책을 한참 넘긴다. 손이 한 장에서 멈춘다. '글 몰라 간판도 못 읽던 내가 / 일흔에 내 이름 석 자 썼다'. \"이거. 이건 누가 들어 줬으면 좋겠어.\" 시헌이 그 장을 사진으로 찍는다. \"할머니, 이게 첫 곡이에요.\"", "Grandma pages through a long time, hand stopping on one sheet: \"I, who couldn't read a shop sign / wrote my own name at seventy.\" \"This one. I'd like someone to hear this.\" Siheon photographs the page. \"Grandma, this is the first track.\""]],
       [["할머니가 무슨 랩이냐며 웃어넘기자고 한다", "Laugh it off, saying Grandma rapping is silly"], 0, ["시헌이 같이 웃는다. 할머니도 웃는다. 공책은 가방 맨 아래로 들어간다. 다음 주 한글 교실에서 할머니는 공책을 꺼내지 않는다. 새 시도 쓰지 않는다.", "Siheon laughs along. So does Grandma. The notebook goes to the bottom of the bag. At the next week's class Grandma doesn't take it out, and writes no new poems."]]]],
    [["토요일. 시헌 방. 가사는 있는데 비트가 밋밋하다. 시헌이 머리를 감싼다. \"할머니 이야기에 맞는 소리가 없어요. 다 요즘 소리예요.\" 할머니가 창밖을 본다. 대전역 쪽에서 기차 들어오는 소리가 난다.", "Saturday, Siheon's room. The lyrics are there, but the beat is flat. Siheon holds their head. \"There's no sound that fits Grandma's story. It's all modern.\" Grandma looks out the window. From the direction of the station, a train is pulling in."],
      [[["셋이 중앙시장에 가서 시장 소리를 녹음해 비트에 넣자고 한다", "Suggest the three of you go record market sounds and put them in the beat"], 1, ["칼로 무 써는 소리. 솥뚜껑 여닫는 소리. 기차 도착 안내 방송. 손님 부르는 소리. 할머니가 옛 가게 자리 앞에서 국자로 솥을 세 번 두드린다. 탕, 탕, 탕. \"사십 년 동안 장사 시작할 때 이렇게 했어.\" 시헌이 그 소리를 첫 박자로 쓴다.", "Knives slicing radish. Pot lids opening and closing. A train arrival announcement. Vendors calling out. At the old shop's spot, Grandma taps a pot three times with a ladle. Tang, tang, tang. \"For forty years, that's how I opened shop.\" Siheon makes it the first beat."]],
       [["한글 교실 친구 할머니 세 분께도 공책을 가져와 달라고 하자고 한다", "Suggest asking three classmates from the literacy class to bring their notebooks too"], 1, ["말례 할머니는 열다섯 살 서울 공장 시절을, 갑례 할머니는 피난길을, 막동 할머니는 처음 탄 기차를 썼다. 네 공책이 탁자 위에 펼쳐진다. 시헌이 말한다. \"한 곡에 네 분이 한 줄씩.\" 할머니들이 서로 공책을 넘겨 보며 웃는다. \"너도 그랬어?\"", "Grandma Mallye wrote about a Seoul factory at fifteen, Grandma Gapnye about fleeing the war, Grandma Makdong about a first train ride. Four notebooks open on the table. Siheon says, \"One song, a line from each of you.\" The grandmas swap notebooks and laugh. \"You too?\""]],
       [["요즘 사람들이 알아듣게 가사를 유행하는 말로 바꾸자고 한다", "Suggest changing the lyrics to trendy slang so people today get it"], 0, ["시헌이 가사를 고친다. 할머니가 읽는다. 혀가 꼬인다. 무슨 뜻인지 모른다. 할머니가 공책을 덮는다. \"이건 내 얘기가 아니네.\"", "Siheon rewrites the lyrics. Grandma reads them, tongue tangling, not knowing what they mean. Grandma closes the notebook. \"This isn't my story anymore.\""]]]],
    [["연습 셋째 주. 할머니가 박자를 자꾸 놓친다. 시헌 비트는 빠르고, 할머니는 한 줄 읽고 숨을 쉰다. 시헌이 답답해한다. \"할머니, 여기서 들어와야 돼요!\" 할머니가 마이크를 내려놓는다. \"나는 안 되는 거야.\"", "Week three of practice. Grandma keeps missing the beat. Siheon's beat is fast, and Grandma breathes after every line. Siheon gets frustrated. \"Grandma, you have to come in here!\" Grandma sets down the mic. \"I just can't do it.\""],
      [[["박자에 할머니를 맞추지 말고, 할머니 숨에 박자를 맞춰 비트를 다시 만들자고 시헌에게 제안한다", "Suggest Siheon rebuild the beat to fit Grandma's breathing instead of making Grandma fit the beat"], 1, ["시헌이 할머니가 읽는 걸 녹음한다. 숨 쉬는 자리마다 표시한다. 그 자리에 기차 소리를 넣는다. 빠르기는 반으로. 할머니가 다시 읽는다. 한 줄, 숨, 기차, 한 줄. 끝까지 간다. 할머니가 웃는다. \"이제 기차가 나를 기다려 주네.\"", "Siheon records Grandma reading and marks every breath. A train sound goes into each spot. Half speed. Grandma reads again: a line, a breath, a train, a line. All the way to the end. Grandma laughs. \"Now the train waits for me.\""]],
       ["friend", 1, ["친구가 할머니에게 국자를 쥐여 준다. \"솥 두드리던 손으로 박자를 세 보세요.\" 할머니가 탁자를 국자로 두드린다. 탕, 탕, 탕. 시헌이 할머니 손에 비트를 맞춘다. 할머니 손이 기억하는 박자는 사십 년짜리다. 한 번도 안 놓친다.", "Your friend puts a ladle in Grandma's hand. \"Count the beat with the hand that tapped the pot.\" Grandma taps the table. Tang, tang, tang. Siheon matches the beat to Grandma's hand. That hand remembers a forty-year rhythm. Not one miss."]],
       [["될 때까지 같은 비트로 백 번 연습하자고 한다", "Suggest practicing the same beat a hundred times until it works"], 0, ["스무 번째에 할머니 목이 쉰다. 서른 번째에 시헌도 지친다. 할머니가 말한다. \"내 나이에 이게 뭐 하는 짓이냐.\" 그 주 연습은 거기서 멈춘다.", "By the twentieth try Grandma is hoarse. By the thirtieth, Siheon is worn out too. Grandma says, \"What am I doing at my age?\" Practice stops there that week."]]]],
    [["중앙시장 가을 축제. 무대 앞에 상인들과 손님 이백 명. 사회자가 부른다. \"다음은 오복 크루!\" 할머니 넷이 무대에 오른다. 오복 할머니가 마이크 앞에 선다. 조명이 눈부시다. 입이 안 떨어진다. 첫 박자가 지나간다.", "The Central Market fall festival. Two hundred vendors and customers in front of the stage. The MC calls out, \"Next up, the Obok Crew!\" Four grandmas climb on stage. Grandma Obok steps up to the mic. The lights are blinding. No words come. The first beat passes."],
      [[["시헌이 무대로 올라가 할머니 옆에 앉아 공책을 펴 들고 첫 줄을 같이 읽게 하자고 한다", "Have Siheon go up, sit beside Grandma, hold the notebook open and read the first line together"], 1, ["시헌이 무대 바닥에 앉는다. 공책을 든다. 둘이 같이 읽는다. \"새벽 네 시 솥에 불 넣고.\" 둘째 줄부터 할머니 혼자다. \"사십 년 동안 내 이름은.\" 객석에서 상인 하나가 외친다. \"국밥집 할머니!\" 할머니가 웃는다. 끝까지 간다. 시장이 떠나갈 듯하다.", "Siheon sits on the stage floor holding the notebook. They read together: \"Four a.m., fire under the pot.\" From the second line Grandma goes alone. \"For forty years my name was.\" A vendor in the crowd shouts, \"Soup Shop Grandma!\" Grandma laughs and goes to the end. The market roars."]],
       [["무대 대신 할머니 옛 국밥집 자리 앞에서 솥 두드리며 하자고 사회자에게 부탁한다", "Ask the MC to move it from the stage to the old soup shop spot, starting with a pot tap"], 1, ["이백 명이 할머니를 따라 시장 골목으로 움직인다. 옛 가게 자리. 지금은 과일 가게다. 할머니가 솥을 세 번 두드린다. 탕, 탕, 탕. 할머니 목소리가 골목에 울린다. 과일 가게 사장님이 사과 상자를 치워 자리를 만든다. 다 끝나고 할머니가 말한다. \"여기선 하나도 안 떨렸어.\"", "Two hundred people follow Grandma into the market alley to the old shop spot, now a fruit stand. Grandma taps the pot three times. Tang, tang, tang. Grandma's voice fills the alley. The fruit seller moves apple crates to make room. When it ends Grandma says, \"I didn't shake one bit here.\""]],
       [["시헌이 할머니 대신 가사를 랩하게 하자고 한다", "Have Siheon rap the lyrics in Grandma's place"], 0, ["시헌이 마이크를 잡는다. 잘한다. 박수가 나온다. 할머니 셋은 뒤에서 손뼉만 친다. 오복 할머니는 무대 옆 계단에 앉아 있다. 집에 가는 길에 할머니가 말한다. \"잘하더라. 네 노래 같더라.\"", "Siheon takes the mic and nails it. Applause. The other three grandmas just clap in the back. Grandma Obok sits on the steps beside the stage. On the way home Grandma says, \"You were good. It sounded like your song.\""]]]],
    [["축제 영상이 퍼진 뒤. 복지관에 전화가 온다. 다른 동네 한글 교실 세 곳이다. \"우리 어르신들도 공책이 있어요. 오복 크루처럼 하고 싶대요.\" 오복 할머니가 시헌을 본다. 시헌이 노트북을 연다.", "After the festival video spreads, the welfare center gets calls from three literacy classes in other neighborhoods. \"Our elders have notebooks too. They want to do what the Obok Crew did.\" Grandma Obok looks at Siheon. Siheon opens a laptop."],
      [[["한글 교실마다 한 달에 한 번 '공책 랩 시간'을 열고, 시헌이 비트를, 오복 할머니가 첫 줄 읽기를 가르치게 하자고 한다", "Suggest a monthly \"notebook rap hour\" at each literacy class, with Siheon on beats and Grandma Obok teaching how to read the first line"], 1, ["첫 시간. 공책 열두 권. 할머니 열하나, 할아버지 하나. 오복 할머니가 말한다. \"박자 걱정 마요. 손주가 우리 숨에 맞춰 줘요.\" 할아버지 하나가 처음 쓴 글을 읽는다. '내 이름 석 자 / 먼저 간 사람 이름 석 자'.", "First session: twelve notebooks, eleven grandmas and one grandpa. Grandma Obok says, \"Don't worry about the beat. The grandkid matches it to our breath.\" The grandpa reads the first thing they ever wrote: \"My name in three letters / and the name of the one who went before me.\""]],
       [["할머니들 가사를 모아 작은 가사집을 만들고, 시장 가게마다 한 권씩 두자고 한다", "Suggest collecting the grandmas' lyrics into a small lyric book, one copy for each market shop"], 1, ["얇은 가사집, 오십 부. 표지엔 할머니 넷의 손글씨 이름. 첫 장은 '일흔에 내 이름 석 자 썼다'. 국밥집, 떡집, 과일 가게 계산대 옆에 한 권씩. 손님 하나가 가사집을 읽다 말한다. \"우리 엄마도 이랬는데.\" 사장님이 한 권 더 건넨다.", "A slim lyric book, fifty copies. On the cover, four grandmas' handwritten names. First page: \"I wrote my own name at seventy.\" One copy beside the register at the soup shop, the rice-cake shop, the fruit stand. A customer reads one and says, \"My mom was just like this.\" The owner hands over another copy."]],
       [["축제 한 번 했으면 됐으니 이제 그만하시라고 한다", "Say one festival was enough, time to stop"], 0, ["할머니가 고개를 끄덕인다. 다른 교실엔 영상 주소만 보낸다. 공책은 다시 가방 아래로 들어간다. 시헌 컴퓨터엔 '오복 크루 2'라는 빈 파일 하나가 남는다.", "Grandma nods. The other classes just get a video link. The notebook goes back to the bottom of the bag. On Siheon's computer, an empty file named \"Obok Crew 2\" remains."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.versebook) K.bag.ITEMS.versebook = { ic: "🪇", n: ["오복 할머니의 가사 공책", "Grandma Obok's lyric notebook"], price: 0, buff: 10, d: ["삐뚤빼뚤한 글씨로 \"일흔에 내 이름 석 자 썼다\"가 적힌 공책. 들고 있으면 10분 동안 XP +10%.", "A notebook in wobbly handwriting: \"I wrote my own name at seventy.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("obo:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("oboklap:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪇 대전역 뒤 복지관 한글 교실, 시헌이 할머니 공책을 몰래 펼친다. \"새벽 네 시 솥에 불 넣고...\" \"이거 랩인데.\"", "🪇 At the literacy class behind Daejeon Station, Siheon sneaks a look at Grandma's notebook. \"Four a.m., fire under the pot...\" \"This is a rap.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "oboklap"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("versebook", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("오복 할머니의 첫 랩", "Grandma Obok's First Rap"));
      if (good) K.life?.add?.("social", 8);
      K.emit("obokLap", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪇", color: "#fcd34d", t: L("오복 할머니의 첫 랩", "Grandma Obok's First Rap"), m: L(`${S.step + 1}/${N}장, 대전역 중앙시장과 복지관 한글 교실`, `Chapter ${S.step + 1}/${N}, Daejeon Station Central Market and a welfare center literacy class`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "oboklap"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🪇 오복 할머니의 첫 랩", "🪇 Grandma Obok's First Rap"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("대전역 복지관 한글 교실엔 한 달에 한 번 \"공책 랩 시간\". 시장 가게 계산대 옆엔 할머니들 가사집이 있다.", "Once a month the literacy class near Daejeon Station holds a \"notebook rap hour.\" Market shop counters keep a copy of the grandmas' lyric book."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대전역 중앙시장에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daejeon Station Central Market and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orob:" + S.step + a) - mix("orob:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "oboklap-done";
            p.append(el("p", null, res.gift ? L("오복 할머니가 가사 공책 한 장을 찢어 건넨다. \"이건 네 거. 박자는 네 숨에 맞춰.\"", "Grandma Obok tears out a notebook page for you. \"This one's yours. Match the beat to your own breath.\"") : L("시헌이 시장 소리 녹음 파일을 보내 준다. \"솥 세 번 두드리는 소리부터 시작해요.\"", "Siheon sends you the market sound recording. \"It starts with three taps on the pot.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.obokLap = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
