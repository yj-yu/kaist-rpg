/* campus-remarks.js: 💭 특수 인물이 나와 같이 한 일을 기억하고 말한다. campus-specials.js 대화창의 한마디(remark)에 K.remarkHooks로 붙는다.
   - 같은 조로 팀 프로젝트를 한 사람은 학점 이야기를, 같이 스터디한 사람은 시험 이야기를, 내 방에 놀러 온 사람은 방 이야기를 한다.
   - 대중교통 랠리 금메달, 이번 주의 친구(지난주 돌아보기)도 가끔 알아본다. 최근 일(게임 10일 안)만, 대화창 한 번에 한 줄.
   API 없음. 끄기 ?remarks=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]remarks=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const recent = d => d != null && day() - d <= 10;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => {
      const t = K.teamProj?.state?.last; if (!t || !t.mates?.includes(id) || !recent(t.day)) return null;
      return /^A/.test(t.grade) ? L(`우리 조 ${t.grade} 받은 거 아직도 자랑하고 다녀. 다음에도 같은 조 하자.`, `I'm still bragging about our ${t.grade}. Same team next time.`)
        : L(`팀 프로젝트 ${t.grade}... 그래도 너랑 해서 덜 힘들었어.`, `Team project got a ${t.grade}... still, working with you made it easier.`);
    },
    id => {
      const s = K.studyGroup?.state?.last; if (!s || !s.ids?.includes(id) || !recent(s.day)) return null;
      return L("지난번 스터디 덕분에 그 부분은 이제 안 헷갈려. 또 하자.", "Thanks to our study session, I finally get that part. Let's do it again.");
    },
    id => {
      const g = K.myRoom?.state?.guests?.[id]; if (!g) return null;
      return g >= 3 ? L("네 방은 이제 거의 내 방 같아. 이불 그대로 있지?", "Your room's practically mine now. Is the duvet still there?")
        : L("네 방 생각보다 아늑하더라. 또 놀러 가도 돼?", "Your room was cozier than I expected. Can I come over again?");
    },
    id => {
      const w = K.weekly?.state?.past?.[0]; if (!w || !recent(w.wk * 7 + 7)) return null;
      const top = Object.entries(w.bond || {}).sort((a, b) => b[1] - a[1])[0];
      return top && top[0] === id ? L("지난주에 우리 꽤 자주 봤지? 덕분에 한 주가 덜 길었어.", "We saw each other a lot last week, huh? Made the week feel shorter.") : null;
    },
    () => {
      const m = K.busRally?.state?.medals; if (!m?.gold || Math.random() > .25) return null;
      return L("버스 랠리 금메달 땄다며? 노선도를 외우고 다니는 거야?", "You won gold in the transit rally? Did you memorize the route map?");
    }
  );
})();
// URP 사수는 연구실 이야기를
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  (K.remarkHooks = K.remarkHooks || []).push(id => { const c = K.urp?.state?.cur, LB = K.urp?.LABS; if (!c || !LB || LB[c.lab].mentor !== id) return null; return c.n >= 8 ? L("포스터 다 됐지? 발표 날 넥타이는 안 매도 돼.", "Poster ready? You don't need a tie on presentation day.") : L(`출근 ${c.n}번째. 요즘 실험 노트 글씨가 늘었더라.`, `Shift ${c.n}. Your lab notebook handwriting's improved.`); });
})(window.KRPG);
// 방탈출 같이 간 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  (K.remarkHooks = K.remarkHooks || []).push(id => { const e = K.escape?.state?.last; if (!e || e.mate !== id) return null; return e.out ? L(`미궁에서 단서 ${e.clues}개 찾은 거, 다 내 힌트 덕인 거 알지?`, `Those ${e.clues} clues in the maze? All thanks to my hint, right?`) : L("미궁에서 불 켜졌을 때 네 표정 아직도 생각나.", "I still remember your face when the maze lights came on."); });
})(window.KRPG);
// 같이 봉사 간 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  (K.remarkHooks = K.remarkHooks || []).push(id => { const v = K.volunteer?.state?.last, d = K.clock?.day ?? 0; if (!v || v.mate !== id || d - v.day > 10) return null; return L("지난번 봉사 다녀오고 나서 엄마한테 전화했어. 괜히 그러고 싶더라.", "After we volunteered, I called my mom. Just felt like it."); });
})(window.KRPG);
// 학과 리그 같은 팀
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  (K.remarkHooks = K.remarkHooks || []).push(id => { const v = K.sportsDay?.state?.last, d = K.clock?.day ?? 0; if (!v || !v.mates?.includes(id) || d - v.day > 7) return null; return v.win ? L("토요일 경기 아직도 생각나. 마지막에 네가 한 거 진짜 멋있었어.", "I keep replaying Saturday's match. That last bit you did was amazing.") : L("토요일엔 졌지만 다음 주엔 이긴다. 나 요즘 아침에 뛰어.", "We lost Saturday, but next week's ours. I've started running mornings."); });
})(window.KRPG);
// MT 밤에 이야기 나눈 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  (K.remarkHooks = K.remarkHooks || []).push(id => { const m = K.mt?.state?.last, d = K.clock?.day ?? 0; if (!m || m.talk !== id || d - m.day > 14) return null; return L("MT 날 밤에 한 이야기, 아무한테도 안 했지? 고마워. 덕분에 좀 가벼워졌어.", "What I said that night at MT, you kept it to yourself, right? Thanks. I feel lighter."); });
})(window.KRPG);
// 최근 큰일(선거, 전공, 장학금, 기차 엽서, 리그 트로피)을 아는 사람들이 가끔 알아본다
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const day = () => K.clock?.day ?? 0, chance = p => Math.random() < p;
  (K.remarkHooks = K.remarkHooks || []).push(
    () => (K.election?.state?.wins || 0) > 0 && chance(.3) ? L("회장님 오셨네! 열람실 24시간 공약은 언제 돼?", "Look who it is, the council president! When do we get 24-hour reading rooms?") : null,
    () => { const m = K.major?.state, M = m?.id && K.major.MAJORS[m.id]; return M && chance(.2) ? L(`${M[2][0]} 생활은 어때? 과제 많다던데.`, `How's ${M[2][1]}? I hear the workload is wild.`) : null; },
    () => { const s = K.scholarship?.state?.last; return s && day() - (s.sem * 28 + 27) < 10 && chance(.35) ? L("장학금 받았다며? 이번 밥은 네가 사는 거지?", "Heard you got a scholarship. Dinner's on you, right?") : null; },
    () => { const t = K.train?.state?.last; return t && day() - t.day <= 5 && chance(.3) ? L("기차 여행 다녀왔다며? 엽서 나도 보여 줘.", "You took a train trip? Show me the postcard.") : null; },
    () => K.sportsDay?.state?.trophy && chance(.2) ? L("학과 리그 우승 팀이다! 트로피 들어 봤어? 무겁지?", "League champions! Did you get to lift the trophy? Heavy?") : null,
    () => { const h = K.hackathon?.state?.last; return h && day() - h.day <= 4 && chance(.3) ? (h.rank <= 3 ? L("해커톤에서 상 받았다며! 시연 영상 있어?", "Heard you won at the hackathon! Got a demo video?") : L("해커톤 다녀왔구나. 밤샌 티가 아직 나.", "Back from the hackathon? You still look like an all-nighter.")) : null; },
    () => { const c = K.cooking?.state; return c && Object.keys(c.found || {}).length >= 5 && chance(.15) ? L("기숙사 주방 요리사 맞지? 부대찌개 소문 들었어.", "You're the dorm kitchen chef, right? I heard about your army stew.") : null; },
    () => { const r = K.cityRace?.state; return r?.w && chance(.15) ? L("한결이 시내 경주에서 너한테 졌다며 노선도를 외우고 다니더라.", "Hangyeol lost a city race to you and now walks around memorizing the transit map.") : null; },
    () => { const k = K.weather?.kind; return k === "rain" && chance(.2) ? (K.bag?.state?.inv?.umbrella ? L("우산 있구나, 다행이다. 나는 편의점 가서 하나 또 샀어.", "You've got an umbrella, good. I just bought yet another one at the store.") : L("비 오는데 우산 없어? 머리 다 젖었네.", "No umbrella in this rain? Your hair's soaked.")) : k === "snow" && chance(.25) ? L("눈 온다! 이따 오리연못 앞에서 눈사람 만들자.", "It's snowing! Let's build a snowman by the duck pond later.") : null; },
    () => { const w = K.seasonWalk?.state; return w?.n && chance(.12) ? L("너 철마다 누구랑 산책 다니더라. 다음엔 나도 껴 줘.", "You go on a walk with someone every season. Count me in next time.") : null; },
    () => { const h = K.holidays?.state; return h?.n && chance(.1) ? L("기념일마다 챙기는 거 너밖에 없더라. 고마워.", "You're the only one who remembers every holiday. Thanks.") : null; },
    () => { const db = K.doubleBook?.state; return db?.both && chance(.15) ? L("너 약속 겹치면 그냥 다 부른다며. 그래서 다들 친해졌대.", "Heard when you get double-booked you just invite everyone. Now they're all friends.") : null; },
    () => { const hd = K.homeDinner?.state; return hd?.n && chance(.15) ? L("친구네 가서 반찬통 받아 왔다며? 나도 좀 나눠 줘.", "Heard you came back from a friend's place with side dishes. Share some?") : null; },
    () => { const z = K.zeroFest?.state; return z?.n && chance(.15) ? (z.midnights ? L("0시 축제에서 자정까지 있었다며. 막차는 어떻게 했어?", "You stayed till midnight at the festival? What about the last bus?") : L("0시 축제 음악다방에서 신청곡 읽힌 사람이 너였어?", "Was it your request the DJ read at the festival music cafe?")) : null; },
    () => { const rp = K.roboPilot?.state; return rp?.done && chance(.15) ? L("송촌 아이들이 로봇 송이 따라다닌대. 네가 길 짰다며?", "Kids in Songchon follow that robot Songi around. You planned its routes?") : null; },
    () => { const it = K.intern?.state; return it?.stage >= 2 && chance(.15) ? (it.offer ? L("다음 여름 자리 벌써 잡았다며? 부럽다 진짜.", "You already have a seat for next summer? Seriously jealous.") : L("관평 로봇 회사 다닌다며. 점심은 누가 골라?", "Heard you're interning at the Gwanpyeong robot company. Who picks lunch?")) : null; },
    () => { const f = K.firstSnow?.state; return f?.n && chance(.12) ? L("첫눈 오는 날 둘이 만났다며. 다 봤어, 오리들이.", "Heard you two met on the first snow. The ducks saw everything.") : null; },
    () => { const H = K.hoods?.state; if (!H || !chance(.1)) return null; const top = Object.entries(H.pts || {}).sort((a, b) => b[1] - a[1])[0]; if (!top || top[1] < 15) return null; const n = K.transit?.nameOf?.(top[0]) || top[0]; return L(`요즘 ${n} 쪽 자주 간다며? 거기 맛집 하나만 알려 줘.`, `I hear you're always around ${n} these days. Tell me one good place there.`); },
    () => { const m = K.mural?.state; return m?.done && chance(.12) ? L("대전역 뒤 골목 벽화 너도 칠했다며? 주말에 사진 찍으러 가야겠다.", "You helped paint that alley mural behind the station? I'm going this weekend for photos.") : null; },
    () => { const c = K.cheer?.state; return c?.n && chance(.1) ? L("친구 공연 보러 꽃다발 들고 갔다며. 나 공연할 때도 와 줘.", "I heard you showed up with flowers for a friend's big day. Come to mine too.") : null; },
    () => { const v = K.docent?.state; return v?.ch && chance(.12) ? (v.done ? L("미술관에서 해설했다며? 별 그림 별 개수 진짜 맞아?", "You gave a museum tour? Is the star count in that painting really right?") : L("너 미술관 도슨트 준비한다며? 나한테 연습해 봐.", "Prepping to be a museum docent? Practice on me.")) : null; },
    () => { const c = K.friendPet?.state; return c?.id && chance(.12) ? L(`${K.specials?.info?.(c.id)?.name || ""}네 고양이 봤어? 사진만 백 장 받았어.`, "Have you seen that cat? I've been sent a hundred photos.") : null; },
    () => { const c = K.bowling?.state; return c?.n && chance(.1) ? L(`볼링 최고 ${c.best}점이라며? 다음엔 나도 끼워 줘.`, `Your bowling best is ${c.best}? Count me in next time.`) : null; },
    () => { const c = K.studyRoom?.state; return c?.n && chance(.12) ? (c.done ? L("공부방 꼬마 발표회 갔었다며? 너 그 얘기할 때 표정이 달라.", "You went to that kid's math show? Your face changes when you talk about it.") : L("요즘 공부방에서 초등학생 수학 가르친다며? 나도 7 곱하기 8 헷갈리는데.", "You tutor a kid in math now? I still mix up 7 times 8.")) : null; },
    () => { const c = K.camping?.state; return c?.n && chance(.12) ? L("캠핑 또 언제 가? 이번엔 내가 랜턴 챙길게.", "When are we camping again? I'll bring the lantern this time.") : null; },
    () => { const c = K.lakeConcert?.state; return c?.ch && chance(.12) ? (c.done ? L("도안 호숫가 음악회 너가 꾸렸다며? 다음엔 나도 탬버린 칠래.", "You organized that Doan lakeside concert? Next time I'm on tambourine.") : L("호숫가 음악회 연주자 모은다며? 나 리코더는 좀 부는데.", "Recruiting for the lakeside concert? I can play the recorder, sort of.")) : null; },
    () => { const a = K.auction?.state; return a?.ch && chance(.12) ? (a.done ? L("너 새벽 경매에서 손짓으로 사과 샀다며? 나한테도 가르쳐 줘.", "You bid on apples with hand signs at dawn? Teach me.") : L("새벽 다섯 시에 시장 간다고? 진짜 일어날 수 있어?", "You're going to the market at 5 a.m.? Can you really wake up?")) : null; },
    () => { const c = K.recipeBook?.state; return c?.ch && chance(.12) ? (c.done ? L("너 반찬 나눔 했다며? 남은 콩자반 있으면 나도 좀.", "You did a side-dish delivery? Save me some sweet beans if there are any left.") : L("반찬가게 할머니 공책 다시 쓴다며? 혀가 좋아야 할 텐데.", "Rewriting the side-dish grandma's notebook? Hope your tongue is up to it.")) : null; },
    () => { const p = K.puffer?.state; return p?.ch && chance(.12) ? (p.done ? L("유성 장날 뻥튀기 기계 새 주인 너 덕분이라며? 다음 장날에 같이 가자.", "The new owner of the Yuseong puffing machine is thanks to you? Let's go next market day.") : L("너 장날마다 뻥튀기 배운다며? 귀 괜찮아?", "You're learning to pop rice every market day? How are your ears?")) : null; },
    () => { const g = K.diary?.state; if (!g?.id || !chance(.12)) return null; const n = K.specials?.info?.(g.id)?.name || g.id; return (K.clock?.day ?? 0) >= g.back ? L(`${n} 교환일기 돌려줬다던데, 답장 읽어 봤어?`, `Heard ${n} passed the diary back. Did you read the reply?`) : L(`${n} 요즘 공책 들고 다니면서 뭐 쓰더라. 너랑 교환일기라며?`, `${n} has been scribbling in a notebook lately. An exchange diary with you?`); },
    () => { const u = K.underMall?.state; return u?.n && chance(.1) ? (u.n >= 5 ? L("너 지하상가 출구 번호 다 외웠다며? 다음에 나 길 잃으면 부를게.", "You know every exit number in the underground mall? I'm calling you next time I get lost.") : L("지하상가에서 길 잃은 사람 데려다줬다며? 거기 나도 매번 헤매.", "You helped someone lost in the underground mall? I get lost there every time.")) : null; },
    () => { const s = K.storytime?.state; return s?.ch && chance(.12) ? (s.done ? L("관평 도서관에서 그림책 읽어 줬다며? 토끼 목소리 나도 들어 보고 싶다.", "You read picture books at the Gwanpyeong library? I want to hear your rabbit voice.") : L("그림책 목소리 연습한다며? 거북이 목소리 한 번만 해 줘.", "You're practicing storybook voices? Do the turtle once for me.")) : null; },
    () => { const o = K.otter?.state; return o?.ch && chance(.12) ? (o.done ? L("갑천 산책로 조명 바뀐 거 너 때문이라며? 수달이 고마워할 듯.", "The Gapcheon path lights changed because of you? The otters owe you one.") : L("갑천에 진짜 수달 있어? 나도 새벽에 데려가.", "Are there really otters in the Gapcheon? Take me along one morning.")) : null; },
    () => { const m = K.meteor; return m?.shower?.() && chance(.15) ? L("오늘 밤 유성우래. 도시 불빛 없는 데로 가야 보인다던데.", "Meteor shower tonight, they say. You need to get away from the city lights.") : null; },
    () => { const b = K.bucket?.state; return b?.started >= 0 && !b.done && chance(.1) ? L("칠 년 차 선배 드디어 졸업한다며? 요즘 너랑 대전 여기저기 다니던데.", "The seventh-year senior is finally graduating? I keep seeing you two all over Daejeon.") : null; },
    () => { const p = K.busPhoto?.state; return p?.n && chance(.08) ? L("버스 타면 창밖 사진 찍는다며? 우리 동네 밤 사진도 있어?", "You take photos out the bus window? Got one of my neighborhood at night?") : null; },
    () => { const c = K.course?.state; return c?.n && chance(.08) ? L("주말에 친구들 데리고 동네 세 곳 돌았다며? 다음 코스엔 나도 끼워 줘.", "You took friends around three neighborhoods last weekend? Count me in next time.") : null; },
    () => { const b = K.bungeo; return b?.season?.() && chance(.08) ? L(`붕어빵 노점 소문 들었어? ${b.CLUES[b.today()][0]}`, `Heard the bun stall rumor? ${b.CLUES[b.today()][1]}`) : null; },
    () => { const a = K.abroad?.state; return a?.id && !a.done && K.abroad.away(a.id) && chance(.12) ? L("친구 교환학생 갔다며? 엽서 오면 나도 보여 줘.", "Your friend went on exchange? Show me when a postcard comes.") : null; },
    () => { const w = K.plogging?.state; return w?.n && chance(.1) ? (w.best === 5 ? L("갑천 줍깅에서 분리배출 다 맞혔다며? 우리 집 재활용도 좀 봐 줘.", "You sorted everything right at the Gapcheon plogging? Come check my recycling.") : L("토요일 아침마다 갑천에서 쓰레기 줍는다며. 부지런하다.", "Picking up litter on the Gapcheon every Saturday morning? That's dedication.")) : null; },
    () => { const fd = K.friendDay?.state; return fd?.n && chance(.08) ? L("친구랑 기념일 챙긴다며? 나도 우리 처음 만난 날 세어 봐야겠다.", "You celebrate anniversaries with friends? I should count the days since we met.") : null; },
    () => { const w = K.dogWalk?.state; return w?.n && chance(.1) ? (w.perfect ? L("도안에서 강아지 산책 알바 한다며? 그 집 강아지가 너만 기다린대.", "You walk dogs in Doan? I heard one of them waits by the door for you.") : L("강아지 산책 알바 어때? 줄은 안 놓쳤지?", "How's the dog-walking gig? You didn't drop the leash, right?")) : null; },
    () => { const s = K.sled?.state; return s?.n && chance(.12) ? (s.wins ? L(`눈썰매 시합에서 ${s.wins}번 이겼다며? 다음엔 나랑 붙자.`, `You've won ${s.wins} sled races? Race me next.`) : L("눈썰매 또 졌다며. 어묵 값 꽤 나갔겠다.", "Lost another sled race? Those fish cakes must be adding up.")) : null; },
    () => { const e = K.endLine?.state, n = e ? Object.keys(e.got || {}).length : 0; return n && chance(.12) ? (n >= 5 ? L(`종점을 ${n}곳이나 가 봤다며? 다음엔 나도 끼워 줘.`, `You've been to ${n} last stops? Take me next time.`) : L("아무 버스나 타고 종점까지 갔다며? 무섭지 않았어?", "You rode some random bus to the last stop? Wasn't that scary?")) : null; },
    () => { const s = K.snowBus?.state; return s?.n && chance(.1) ? L("그 눈 오는 날 버스 타고 다녔다며? 길 엄청 미끄러웠을 텐데.", "You took the bus on that snowy day? The roads must have been so slippery.") : null; },
    () => { const y = K.yearCards?.state; return y?.n && chance(.12) ? L("동네 이웃들한테 연말 카드 돌렸다며? 다정하다.", "You hand-delivered year-end cards to neighbors in town? That's sweet.") : null; },
    () => { const r = K.friendRun?.state; if (!r?.id || !chance(.12)) return null; const n = K.specials?.info?.(r.id)?.name || r.id; return r.done ? L(`${n}, 10km 완주했다며? 너도 옆에서 같이 뛰었다던데.`, `Heard ${n} finished the 10K? And that you ran alongside.`) : r.step === 1 ? L("요즘 새벽에 갑천에서 달리기 연습한다며? 부지런하다.", "You've been running on the Gapcheon path at dawn? Impressive.") : null; },
    () => { const c = K.popupCafe?.state; if (!c?.id || !chance(.12)) return null; return c.done ? L(`그 팝업 카페 손님 ${c.guests}명이었다며? 나도 갈걸.`, `That pop-up cafe had ${c.guests} guests? I should've gone.`) : c.step >= 3 ? L("동네에 팝업 카페 전단 붙은 거 봤어. 너 맞지?", "I saw pop-up cafe flyers around town. That was you, right?") : null; },
    () => { const k = K.knit?.state; return k?.cur && chance(.1) ? L("요즘 밤마다 뭐 뜬다며? 누구 거야?", "Heard you knit every night. Who's it for?") : k?.n && chance(.1) ? L("그 목도리 네가 뜬 거라며? 나도 하나만...", "You knit that scarf? Could I maybe get one too...") : null; },
    () => { const p = K.hotpot?.state; return p?.n && chance(.12) ? L("기숙사에서 전골 끓였다며? 나도 다음엔 불러 줘. 젓가락은 내가 챙길게.", "You made hotpot in the dorm? Invite me next time. I'll bring chopsticks.") : null; },
    () => { const k = K.skating?.state; return k?.n && chance(.12) ? (k.lv >= 3 ? L("너 빙상장에서 뒤로 탄다며? 언제 그렇게 늘었어.", "I hear you skate backward now? When did that happen?") : L(`빙상장 갔다며. 몇 번 넘어졌어? ${k.falls}번? 솔직해서 좋다.`, `You went skating? How many falls? ${k.falls}? I respect the honesty.`)) : null; },
    () => { const f = K.farm?.state; return f?.crop && chance(.12) ? L("텃밭에 뭐 심었다며? 다 크면 나도 한 줌만.", "You planted something in the garden? Save me a handful.") : f?.harvests && chance(.1) ? L(`텃밭에서 ${f.total}개나 거뒀다며. 농부 다 됐네.`, `${f.total} vegetables from your plot? You're a farmer now.`) : null; },
    () => { const a = K.arboretum?.state, n = a ? Object.keys(a.got || {}).length : 0; return n && chance(.12) ? (n >= 12 ? L("수목원 사계절 다 찍었다며? 사진전 열어도 되겠다.", "You shot all four seasons at the arboretum? Hold an exhibition.") : L(`수목원 도감 ${n}칸이라며. 다음 철엔 뭐가 피더라?`, `${n} plants in your arboretum log? What blooms next season?`)) : null; },
    () => { const m = K.mockInterview?.state; return m?.pass && chance(.13) ? L("네가 면접 연습시켜 준 친구 붙었다며? 나도 좀 봐 줘.", "Heard the friend you coached got the job? Coach me too.") : null; },
    () => { const s = K.sciFest?.state; return s?.n && chance(.12) ? L("과학 축제 부스에서 애들한테 둘러싸였다며. 인기 폭발이던데.", "Heard the kids mobbed you at the science festival booth. Big hit.") : null; },
    () => { const h = K.hoodMeet?.state; return h?.n >= 2 && chance(.1) ? L("너 요즘 시내에서 자주 보인다? 우리 동네 사람 다 됐네.", "You're showing up in town a lot. Practically a local now.") : null; },
    () => { const f = K.football?.state; return f?.games && chance(.13) ? (f.perfect ? L("서포터석 응원 다 맞췄다며? 응원단장 하라고 연락 올라.", "You nailed every chant? The capo might recruit you.") : L(`한밭 유나이티드 직관 ${f.games}번이라며. 이번 시즌 몇 승이야?`, `${f.games} Hanbat United matches? What's the record this season?`)) : null; },
    () => { const p = K.pottery?.state; return p?.n && chance(.13) ? ((p.kiln || []).length ? L("공방 가마에 뭐 넣었다며? 나오면 나 보여 줘.", "Something of yours is in the kiln? Show me when it's out.") : p.made ? L(`손수 빚은 그릇이 ${p.made}개라며. 그릇 가게 차려도 되겠다.`, `${p.made} handmade pieces? You could open a shop.`) : L("공방에서 금 간 거 나왔다며. 원래 첫 그릇은 다 깨진대.", "Heard one cracked in the kiln. Everyone's first piece breaks, they say.")) : null; },
    () => { const o = K.observatory?.state, n = o ? Object.keys(o.log || {}).length : 0; return n && chance(.13) ? (o.log.saturn ? L("토성 고리 직접 봤다며? 나도 데려가.", "You saw Saturn's rings yourself? Take me next time.") : L(`천문대 관측 노트 ${n}칸 채웠다며. 다음은 뭐 볼 거야?`, `${n} sights in your observatory log? What's next?`)) : null; },
    () => K.blood?.busToday?.() && chance(.2) ? L("오늘 학생회관 앞에 헌혈 버스 왔더라. 주스 준대.", "The blood bus is by the Student Union today. Free juice.") : null,
    () => { const b = K.blood?.state; return b?.n >= 2 && chance(.12) ? L(`헌혈 ${b.n}번이나 했다며. 팔뚝이 든든하네.`, `${b.n} blood donations? That's a sturdy arm.`) : null; },
    () => { const m = K.movie?.state?.last; return m?.mate && chance(.12) ? L("그 영화 결말 아직도 생각나. 진짜 꿈이었을까?", "Still thinking about that ending. Was it really a dream?") : null; },
    () => { const t = K.tastes?.state, n = t ? Object.keys(t.got || {}).length : 0; return n && chance(.15) ? (n >= 8 ? L("대전 맛 도장 다 모았다며? 이제 맛집은 너한테 물어보면 되겠다.", "You got all the Daejeon taste stamps? Guess we ask you for restaurants now.") : L(`대전 맛 도장 ${n}개째라며. 다음은 뭐 먹을 거야?`, `${n} taste stamps so far? What are you eating next?`)) : null; },
    () => { const b = K.barefoot?.state; return b?.n && chance(.15) ? (b.good ? L("계족산 맨발로 걸었다며. 발바닥 괜찮아?", "Heard you walked Gyejoksan barefoot. How are your soles?") : L("황톳길에서 자갈 밟았다며? 다음엔 짙은 흙만 골라.", "Stepped on gravel on the clay trail? Stick to the dark soil next time.")) : null; },
    () => { const u = K.uam?.state; return u?.good && chance(.15) ? (u.rubbing ? L("우암사적공원 탁본 받았다며? 해설사 명함도 파야겠다.", "You got the rubbing from Uam park? Time to print docent business cards.") : L("주말에 가양동에서 해설했다며. 남간정사 밑에 물 흐르는 거 진짜야?", "Heard you were guiding in Gayang-dong. Does water really run under Namganjeongsa?")) : null; },
    () => { const o = K.omok?.state; return o?.wins && chance(.15) ? (o.wins >= 5 ? L("유성 족욕장 할아버지 바둑알 통 물려받았다며? 그거 전설이야.", "You inherited the Yuseong foot-bath grandpa's stone box? That's legendary.") : L("족욕장 할아버지한테 오목 이겼다고? 나 세 판 다 졌는데.", "You beat the foot-bath grandpa at omok? I lost all three.")) : null; },
    () => { const f = K.sundayFC?.state; return f?.n && chance(.15) ? (f.member ? L("관평 조기축구 회원이라며? 형광 조끼 진짜 받았어?", "You're in the Gwanpyeong Sunday club? Did you really get the neon vest?") : L("일요일 새벽에 축구하러 관평까지 갔다고? 대단하다.", "You went all the way to Gwanpyeong for Sunday dawn football? Impressive.")) : null; },
    () => { const t = K.terminal?.state; return t?.n && chance(.12) ? L("터미널까지 배웅해 주는 사람 요즘 잘 없어. 너 좋은 친구다.", "Not many people walk you to the terminal these days. You're a good friend.") : null; },
    () => { const b = K.brush?.state; return b?.gifts && chance(.15) ? L("누가 붓글씨 선물 받았다고 자랑하던데, 너지?", "Someone was showing off a calligraphy gift. That was you, right?") : null; },
    () => { const b = K.bookshop?.state; return b?.done && chance(.15) ? (b.saved ? L("은행동 헌책방 1년 더 한대! 너 낭독 소문 났더라.", "The Eunhaeng-dong bookshop is staying another year! Word of your reading got around.") : L("헌책방 골목 안으로 옮긴 데 가 봤어. 의자가 그대로더라.", "I visited the bookshop's new spot down the alley. Same chairs.")) : null; },
    () => { const k = K.kimjang?.state; return k?.n && chance(.15) ? (k.perfect ? L("노은 시장 할머니가 너 손맛 좋다고 자랑하시던데?", "The Noeun market grandma's been bragging about your kimchi hands.") : L("너 시장에서 김치 담갔다며. 남은 거 있어?", "Heard you made kimchi at the market. Any left?")) : null; },
    () => { const p = K.parents?.state; return p?.n && chance(.12) ? L("부모님 오셨었다며? 대전 구경 잘 시켜 드렸어?", "Your parents came down? Did you give them a good tour?") : null; },
    () => { const b = K.photoBooth?.state; return b?.best >= 4 && chance(.15) ? L("너네 네 컷 봤어. 그거 인생 사진이더라.", "I saw your photo strip. That's photo of the year material.") : null; },
    () => { const j = K.bakeryJob?.state; return j?.shifts >= 5 && chance(.12) ? L("달빛제과 사장님이 너 칭찬하던데? 기억력 좋은 알바생이라고.", "The Dalbit Bakery owner was bragging about you. The part-timer with the great memory.") : null; },
    () => K.film?.state?.done && chance(.15) ? L("도룡동 할머니 앨범 얘기 들었어. 그 사진 나도 보고 싶다.", "I heard about the album you made for that grandma in Doryong. I want to see those photos.") : null,
    () => { const s = K.sickDay?.state; return s?.n && chance(.12) ? L("감기 걸리면 너한테 연락하면 된다며? 병문안 맛집이라던데.", "Word is you're the one to call when sick. Best sick visits around.") : null; },
    () => { const b = K.lastBus?.state; return b?.sauna && chance(.12) ? L("찜질방에서 첫차 기다려 봤다며. 양머리 수건 사진 있어?", "You waited for the first bus at a jjimjilbang? Got a sheep-towel photo?") : null; },
    () => { const b = K.bakery?.state; return b?.cake && chance(.15) ? L("달빛제과 딸기 시루 성공했다고? 그거 오픈런 아니면 못 사는데.", "You actually got the Dalbit strawberry cake? You can't get it without lining up at opening.") : null; },
    () => { const h = K.hike?.state; return h?.top && day() - h.day <= 3 && chance(.3) ? L("보문산 다녀왔다며? 계단 몇 개였는지 세 봤어?", "You climbed Bomunsan? Did you count the stairs?") : null; },
    () => { const k = K.karaoke?.state; return k?.hundred && day() - k.day <= 3 && chance(.3) ? L("노래방 점수 90 넘었다며. 다음에 나도 불러 줘, 듣기만 할게.", "Heard you scored over 90 at karaoke. Invite me next time, I'll just listen.") : null; },
    () => { const m = K.moving?.state?.last; return m && day() - m.day <= 3 && chance(.3) ? L("이삿짐 나르느라 팔 괜찮아? 친구가 너 덕에 살았대.", "How are your arms after the move? Your friend says you saved the day.") : null; }
  );
})(window.KRPG);
// 결혼식 같이 간 친구, 선거 나간 두 친구, 소풍 같이 간 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const w = K.wedding?.state; if (!w || w.mate !== id || !w.done || day() - (w.endDay ?? -99) > 14) return null; return w.went ? L("사촌 형이 결혼식 사진 보내 줬는데, 우리 둘 표정이 제일 진지하더라.", "My cousin sent the wedding photos. We have the most serious faces in all of them.") : L("결혼식 갈비찜, 너 몫까지 내가 먹었어.", "I ate your share of the wedding galbi-jjim too."); },
    id => { const r = K.friendRace?.state; if (!r || (r.a !== id && r.b !== id) || r.step === "run" || r.step === "none" || day() - (r.voteDay ?? -99) > 14) return null; return r.winner === id ? L("회장 일 생각보다 많아. 부회장이 다 해 주고 있긴 한데.", "Being president is more work than I thought. My VP is doing most of it, honestly.") : L("부회장도 나쁘지 않아. 회의 때 간식 고르는 게 내 일이야.", "Vice president isn't bad. Picking the meeting snacks is my job."); },
    id => { const p = K.picnic?.state?.last; if (!p || p.mate !== id || day() - p.day > 10) return null; return p.score > 5 ? L("그 도시락 또 먹고 싶어. 다음엔 내가 돗자리 챙길게.", "I want that lunchbox again. I'll bring the mat next time.") : L("소풍 좋았어. 다음엔 내가 반찬 하나 해 갈게.", "The picnic was nice. I'll make a side dish next time."); }
  );
})(window.KRPG);
// 팟캐스트 공동 진행자, 꺾꽂이 받은 친구, 오해 푼 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const p = K.podcast?.state; if (!p || p.host !== id || !p.ep) return null; return K.podcast.canRecord?.() ? L("이번 주 녹음 언제 해? 주제 하나 생각해 놨어.", "When are we recording this week? I've got a topic.") : L(`우리 팟캐스트 청취자 ${p.listeners}명이래. 엄마 빼고도 꽤 되는 듯.`, `Our podcast has ${p.listeners} listeners. Quite a few even without my mom.`); },
    id => { const t = K.windowPlant?.state?.shared?.[id]; if (t == null || day() - t < 4 || day() - t > 20) return null; return L("네가 준 꺾꽂이, 물컵에서 뿌리 났어! 이제 화분으로 옮겨 줄 거야.", "The cutting you gave me grew roots in the cup! Moving it to a pot soon."); },
    id => { const m = K.misread?.state?.lastOk; if (!m || m.id !== id || day() - m.day > 7) return null; return L("그때 먼저 물어봐 줘서 고마웠어. 나 원래 말 잘 안 하는데.", "Thanks for asking me first that time. I don't usually say things."); }
  );
})(window.KRPG);
// 학보에 고마운 사람으로 나온 친구, 동생 다녀간 뒤, 밥약 많이 한 선배
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const a = (K.interview?.state?.arts || []).filter(x => x.out && day() - x.day <= 10).pop(); if (!a) return null; if (a.credit === id) return L("기사 잘 봤어. 내 이름 나온 부분만 다섯 번 읽었어.", "Saw the article. I read the part with my name five times."); return a.tone === "funny" && day() - a.day <= 4 ? L("학보에 너 나왔더라? 제목 보고 혼자 웃었어.", "You were in the campus paper! The headline made me laugh out loud.") : null; },
    id => { const v = K.siblingVisit?.state; if (!v?.n || v.stage !== "none" || day() - v.day < 1 || day() - v.day > 5) return null; return L("동생 왔다 갔다며? 다음엔 나도 불러. 대전 구경 내가 더 잘 시켜.", "Heard your sibling visited? Invite me next time. I give better Daejeon tours."); },
    id => { const b = K.babyak?.state; if (!b || b.n < 3 || day() % 4 !== 1) return null; return L("요즘 새내기들 밥 다 네가 산다며? 지갑은 괜찮아?", "I hear you're feeding all the freshmen now. How's your wallet?"); }
  );
})(window.KRPG);
// 노선 공모전 대상 뒤 친구 한마디
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const r = K.routeContest?.state; if (!r?.route || r.prize !== "grand" || day() % 3 !== 0) return null; return L(`카이스트 순환 ${r.num}번 네가 짠 거라며? 오늘 그거 타고 왔어.`, `KAIST Loop ${r.num} is your route? I rode it here today.`); }
  );
})(window.KRPG);
// 장태산 다녀온 친구, 송년회 온 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const j = K.jangtae?.state?.last; if (!j || j.mate !== id || day() - j.day > 8) return null; return j.told ? L("출렁다리 얘기 아무한테도 안 했지? 다음엔 스카이웨이도 끝까지 걸어 볼래.", "You didn't tell anyone about the bridge, right? Next time I'll walk the whole skyway.") : j.fear ? L("장태산 좋았는데, 다리는 아직도 좀 후들거려.", "Jangtaesan was great, but my legs still feel wobbly.") : L("장태산 또 가자. 이번엔 출렁다리 두 번 건너.", "Let's go back to Jangtaesan. Crossing the bridge twice this time."); },
    id => { const y = K.yearParty?.state; if (!y?.done || !y.aw?.[id] || day() - (y.date ?? -99) > 10) return null; return y.aw[id].ok ? L("올해의 상장, 사진 찍어서 프로필에 걸어 놨어.", "I took a photo of my award and made it my profile picture.") : L("송년회 재밌었어. 근데 그 상은 아직도 왜 받았는지 모르겠어.", "The party was fun. Still not sure why I got that award, though."); }
  );
})(window.KRPG);
// 태풍 밤 같이 보낸 친구, 세종 같이 다녀온 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const t = K.typhoon?.state?.last; if (!t || !t.ids?.includes(id) || day() - t.day > 5) return null; return t.safe ? L("태풍 날 휴게실, 정전돼서 오히려 재밌었어. 또 그러면 안 되겠지만.", "That typhoon night in the lounge was fun because of the blackout. Not that I want another.") : L("사감 선생님이 아직도 나 보면 촛불 얘기하셔.", "The dorm supervisor still brings up the candle whenever they see me."); },
    id => { const s = K.sejong?.state?.last; if (!s || s.mate !== id || day() - s.day > 7) return null; return s.seen >= 3 ? L("세종 또 가자. 이번엔 도서관에서 한 권 더 읽을래.", "Let's do Sejong again. I want to finish another book at the library.") : L("세종 일정 다음엔 내가 짜 볼게. 기다리는 거 싫어.", "I'll plan the next Sejong trip. I hate waiting around."); }
  );
})(window.KRPG);
// 수강신청에서 같은 수업을 잡은 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const g = K.sugang?.state; if (!g?.done || g.mate !== id || !g.want || day() % 28 < 26) return null; const c = K.sugang.COURSES[g.want]; return g.got.includes(g.want) ? L(`${c[1][0]} 첫 수업 앞자리 맡을게. 늦지 마.`, `I'll grab front seats for ${c[1][1]}. Don't be late.`) : L(`${c[1][0]} 정정 기간에 자리 나면 바로 알려 줄게.`, `If a seat opens in ${c[1][1]} during add/drop, I'll tell you right away.`); }
  );
})(window.KRPG);
// 시험날 아침 깨워 준 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const w = K.wakeCall?.state?.last; if (!w || w.id !== id || day() - w.day > 4) return null; return w.ok ? L("그날 네 전화 아니었으면 시험 통째로 날렸어. 다음 시험도 부탁해도 돼?", "Without your call that morning I'd have missed the whole exam. Can I ask again next time?") : w.late ? L("시험장까지 뛰어서 숨 넘어가는 줄. 그래도 깨워 줘서 고마워.", "I sprinted all the way to the exam. Still, thanks for waking me.") : L("나 그날 지각했잖아… 다음엔 알람 세 개 맞출게.", "I was late that day… three alarms next time.") }
  );
})(window.KRPG);
// 바래다준 밤에 걱정을 털어놓은 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const s = K.seeHome?.state?.last; if (!s || s.id !== id || day() - s.day < 2 || day() - s.day > 9) return null; return s.ok ? L("그날 버스에서 한 얘기 있잖아. 조금씩 나아지고 있어. 네 덕분이야.", "About what I said on the bus that night. It's slowly getting better. Thanks to you.") : L("그날 밤 데려다줘서 고마웠어. 그 얘기는… 아직 생각 중이야.", "Thanks for riding home with me that night. That thing I mentioned… still thinking it over.") }
  );
})(window.KRPG);
// 고양이 맡긴 친구, 같이 공연 간 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const p = K.petSit?.state?.done; if (!p || p.id !== id || day() - p.day > 6) return null; return p.days >= 3 ? L("요즘 고양이가 현관만 보면 너 기다리는 것 같아. 또 놀러 와.", "My cat keeps staring at the door like it's waiting for you. Come by again.") : L("고양이 봐 줘서 고마웠어. 화분은 진짜 괜찮아.", "Thanks for checking on the cat. The plant really is fine."); },
    id => { const t = K.ticketing?.state?.last; if (!t || t.id !== id || day() - t.day > 6) return null; return t.fav ? L("아직도 앙코르 그 곡이 귀에서 안 떠나. 네가 외쳐서 나온 거라니까.", "That encore song is still stuck in my head. They played it because you shouted.") : L("공연 영상 다시 보는데 우리 목소리 들려. 다음 투어도 같이 광클하자.", "Rewatching the concert clip, you can hear us. Let's speed-click the next tour too."); }
  );
})(window.KRPG);
// 계룡산 같이 간 친구, 핫팩 받은 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const g = K.gyeryong?.state?.last; if (!g || g.mate !== id || day() - g.day > 6) return null; return g.back ? L("아직 계단 내려갈 때 다리가 후들거려. 그래도 삼불봉 사진 보면 또 가고 싶어.", "My legs still shake going downstairs. But the Sambulbong photos make me want to go again.") : L("그날 손전등 켜고 내려온 거, 지금 생각하면 웃기다. 다음엔 아침 일찍 가자.", "Coming down by flashlight that day is funny now. Let's start early next time."); },
    id => { const c = K.cold?.state; if (!c || c.gaveTo !== id || c.gave == null || c.gave < 0 || day() - c.gave > 3) return null; return L("그때 준 핫팩 덕에 버스 기다리는 동안 살았어. 다음엔 내가 챙길게.", "That hand warmer saved me at the bus stop. Next time it's on me."); }
  );
})(window.KRPG);
// 백일장 시를 읽은 친구: 마지막 줄을 기억한다
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const B = K.baekiljang, p = B?.state?.poems?.slice(-1)[0], t = K.clock?.day ?? 0; if (!p || p.day == null || t - p.day > 20 || (K.bonds?.level?.(id) || 0) < 1) return null; const ln = B.LINES[p.lines[3]]; if (!ln) return null; return L(`네 시 마지막 줄 있잖아, '${ln[0]}'. 그거 자꾸 생각나.`, `That last line of your poem, "${ln[1]}". I keep thinking about it.`); }
  );
})(window.KRPG);
// 같이 농구 뛴 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const h = K.hoops?.state?.last; if (!h || !h.mates?.includes(id) || day() - h.day > 5) return null; return h.win ? L("그날 농구 마지막 슛 기억나? 아직도 손끝에 감이 남아 있어.", "Remember that last shot at the court? I can still feel it in my fingertips.") : L("농구 진 거 아직 분해. 이번 주에 한 판 더 하자.", "Still salty about that basketball loss. One more game this week."); }
  );
})(window.KRPG);
// 2인승 카약 같이 탄 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const k = K.kayak?.state?.last; if (!k || k.mate !== id || day() - k.day > 5) return null; return k.hits ? L("카약 타고 젖은 운동화 아직도 안 말랐어. 다음엔 내가 뒷자리 할게.", "My sneakers from the kayak still aren't dry. I'll take the back seat next time.") : L("카약에서 우리 노 젓는 박자 딱 맞았지? 바위 하나도 안 박았잖아.", "Our paddling was perfectly in sync, right? Not one rock."); }
  );
})(window.KRPG);
// 눈싸움 같이 한 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const s = K.snowball?.state?.last; if (!s || !s.ids?.includes(id) || day() - s.day > 4) return null; return s.hits >= 6 ? L("눈싸움 때 너 바람까지 계산했지? 다음엔 나도 각도기 들고 간다.", "You calculated the wind in that snowball fight, didn't you? I'm bringing a protractor next time.") : L("눈싸움 하고 나서 장갑 아직도 라디에이터 위에서 말리는 중이야.", "My gloves from the snowball fight are still drying on the radiator."); }
  );
})(window.KRPG);
// 탐조 같이 간 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const s = K.birding?.state?.last; if (!s || s.mate !== id || day() - s.day > 4) return null; if (s.flew) return L("그날 새 날아간 거 솔직히 내 재채기 때문이었어. 미안.", "Honestly, that bird flew off because I sneezed. Sorry."); const B = K.birding.BIRDS[s.id]; return s.ok ? L(`요즘 물가 지나가면 자꾸 ${B[0][0]} 찾게 돼.`, `Every time I pass the water I look for a ${B[0][1]} now.`) : L("도감 다시 봤는데 그 새 진짜 헷갈리게 생겼더라. 우리 잘못 아님.", "I checked the guide again. That bird is honestly confusing. Not our fault."); }
  );
})(window.KRPG);
// 머리 자른 걸 알아보는 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const s = K.haircut?.state?.last; if (!s || day() - s.day > 3 || (K.bonds?.level?.(id) || 0) < 1) return null; return s.score >= 3 ? L("어? 머리 잘랐네. 잘 어울린다, 진짜로.", "Oh? You got a haircut. It really suits you.") : s.score === 2 ? L("머리 잘랐구나. 음, 괜찮아. 사흘 지나면 더 괜찮아질 거야.", "New haircut, huh. It's fine. It'll look even better in three days.") : L("머리... 아, 그 미용실 원장님이랑 말이 좀 안 통했구나. 모자 빌려줄까?", "Your hair... ah, you and the salon owner didn't quite connect. Want to borrow a hat?"); }
  );
})(window.KRPG);
// 감기 나은 뒤 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const c = K.myCold?.state; if (c?.cur) return (K.bonds?.level?.(id) || 0) >= 1 ? L("너 목소리 왜 그래. 오늘은 일찍 들어가.", "What's with your voice? Go home early today.") : null; const s = c?.hist; if (!s || day() - s.day > 3 || (K.bonds?.level?.(id) || 0) < 1) return null; return L("감기 다 나았어? 목소리 돌아왔네.", "Over the cold? Your voice is back."); }
  );
})(window.KRPG);
// 운전면허 딴 친구에게
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const s = K.license?.state; if (!s) return null; if (s.road != null && day() - s.road <= 6 && (K.bonds?.level?.(id) || 0) >= 1) return L("면허 땄다며? 첫 드라이브는 대청호다. 나 조수석 예약.", "Heard you got your license? First drive is the lake. I call shotgun."); if (s.reg && s.road == null && s.skill == null && s.tries > 0 && (K.bonds?.level?.(id) || 0) >= 1) return L("기능 시험 떨어졌어? 나도 경사로에서 한 번 밀렸어. 다들 그래.", "Failed the skills test? I rolled back on the hill once too. Everyone does."); return null; }
  );
})(window.KRPG);
// 드라이브 같이 간 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const s = K.drive?.state?.last; if (!s || s.id !== id || day() - s.day > 5) return null; return s.wrong >= 2 ? L("그날 내 길 안내, 반은 맞았잖아. 반은.", "My navigating that day was half right. Half.") : s.safe === 0 ? L("다음 드라이브 땐 내가 브레이크 밟는 시늉 안 하게 해 줘.", "Next drive, don't make me stomp an imaginary brake.") : L("다음엔 어디 갈까? 기름값은 내가 낼게.", "Where to next time? I'll cover fuel."); }
  );
})(window.KRPG);
// 과잠 받은 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const s = K.jacket?.state; if (!s?.last || day() - s.last.day > 5) return null; const i = (s.ppl || []).findIndex(p => p.id === id); if (i < 0 || !s.paid?.[i]) return null; return s.size[i] === K.jacket.SAY[s.ppl[i].say][1] ? L("과잠 딱 맞아. 총무님 감사합니다.", "The jacket fits perfectly. Thank you, treasurer.") : L("과잠 좀... 소매가 손을 다 덮어. 그래도 따뜻해.", "The jacket's a bit... the sleeves swallow my hands. Still warm though."); }
  );
})(window.KRPG);
// 축제 부스 같이 본 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const s = K.foodBooth?.state?.last; if (!s || !s.ids?.includes(id) || day() - s.day > 4) return null; return s.lost > s.sold / 2 ? L("부스 때 줄 너무 길어서 손님 다 갔잖아. 내년엔 사람 더 부르자.", "The line was so long at the booth, people left. Let's get more hands next year.") : L("팔 아직도 아파. 전 몇 장 뒤집은 거야 우리.", "My arm still hurts. How many pancakes did we flip?"); }
  );
})(window.KRPG);
// 돌탑 같이 쌓은 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const s = K.stoneTower?.state?.last; if (!s || s.mate !== id || day() - s.day > 5) return null; return s.fell ? L("돌탑 무너질 때 너 표정, 아직도 생각하면 웃겨.", "Your face when the tower fell. Still makes me laugh.") : L("우리 돌탑 아직 서 있을까? 바람 많이 불던데.", "Think our stone tower's still standing? It's been windy."); }
  );
})(window.KRPG);
// 교수님 메일 기다리는 중, 박람회 천막 본 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { if ((K.bonds?.level?.(id) || 0) < 1) return null; const w = K.profMail?.state?.wait; if (w) return L("교수님 답장 왔어? 메일 제목에 학번 썼지?", "Did the professor reply? You put your student ID in the subject, right?"); const r = K.clubRecruit?.state?.last; if (r && day() - r.day <= 2) return r.got >= 5 ? L("박람회 천막 앞에 줄 선 거 봤어. 너 홍보 체질이다.", "Saw the line at your fair tent. You're a natural at this.") : L("박람회 천막 지나가다 봤어. 목 괜찮아?", "Saw you at the fair tent. How's your voice?"); return null; }
  );
})(window.KRPG);
// 휴학 고민 뒤 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const s = K.gapYear?.state?.last; if (!s || s.id !== id) return null; if (s.backDay != null && day() - s.backDay <= 5) return L("쉬고 오니까 강의실 냄새도 반갑더라.", "After the break, even the lecture hall smell feels welcoming."); if (s.go || day() - s.day > 10) return null; return s.good ? L("남기로 한 거, 잘한 것 같아. 그날 물어봐 줘서 고마워.", "Staying was the right call, I think. Thanks for asking me that day.") : L("남길 잘한 거겠지? 가끔 그 얘기 다시 생각나.", "Staying was right, wasn't it? I keep thinking about it."); }
  );
})(window.KRPG);
// 활터 같이 간 친구
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const s = K.archery?.state?.last; if (!s || s.mate !== id || day() - s.day > 5) return null; return s.hits > (s.mateHits ?? 0) ? L("활터에서 네가 이긴 거 인정. 다음엔 바람 읽는 법 좀 알려 줘.", "Fine, you won at the range. Teach me to read the wind next time.") : L("활터에서 내가 이겼지? 팔 근육통은 같이 왔지만.", "I won at the range, right? We both got the sore arms though."); }
  );
})(window.KRPG);
// 갑천 자전거길, 선배 졸업식, 학술대회 사수
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const s = K.bikePath?.state?.last; if (!s || s.mate !== id || day() - s.day > 4) return null; return s.together >= 4 ? L("갑천 습지에서 본 백로 아직도 생각나. 또 나란히 달리자.", "I still think about the heron at the wetland. Let's ride side by side again.") : L("자전거길에서 네 뒷모습만 보고 달렸어. 다음엔 좀 기다려 줘!", "All I saw on the bike path was your back. Wait up next time!"); },
    id => { const s = K.seniorGrad?.state?.last; if (!s || s.who !== id || day() - s.day > 10) return null; return s.flowerOk ? L("졸업식 꽃, 아직 책상에 있어. 볼 때마다 네 생각 나.", "The graduation flowers are still on my desk. They remind me of you every time.") : L("졸업식 와 줘서 고마웠어. 사진 보면 학사모가 좀 삐뚤더라.", "Thanks for coming to my graduation. My cap is a little crooked in every photo."); },
    id => { const s = K.urpConf?.state?.last; if (!s || K.urp?.LABS?.[s.lab]?.mentor !== id || day() - s.day > 7) return null; return s.award ? L("발표상 받은 날 연구실 단톡방 난리 났던 거 알지? 다들 네 포스터 출력해서 붙였어.", "You know the lab chat exploded the day you won? Everyone printed your poster and put it up.") : L("학술대회 질문 받는 거, 처음엔 다 떨려. 다음엔 더 잘할 거야.", "Everyone's nervous taking questions at their first conference. You'll do even better next time."); }
  );
})(window.KRPG);
// 고깃집, 도서관 자리
(K => { if (!K || /[?&]remarks=0\b/.test(location.search)) return; const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), day = () => K.clock?.day ?? 0;
  (K.remarkHooks = K.remarkHooks || []).push(
    id => { const s = K.grill?.state?.last; if (!s || !s.mates?.includes(id) || day() - s.day > 4) return null; return s.burnt ? L("고깃집에서 탄 거 내 접시에 온 거, 일부러 그런 거 아니지?", "That burnt piece on my plate at the BBQ place wasn't on purpose, right?") : L("너 고기 굽는 거 진짜 잘해. 다음 모임도 집게는 네 거야.", "You're seriously good at grilling. The tongs are yours next time too."); },
    id => { const s = K.festMC?.state?.last; if (!s || s.friend !== id || day() - s.day > 5) return null; return s.fhit ? L("네가 우리 팀 소개할 때 객석이 먼저 웃어 줘서 하나도 안 떨렸어.", "When you introduced us, the crowd laughed first, so I wasn't nervous at all.") : L("장기자랑 소개 말투가 좀 우리랑 안 맞았던 것 같은데, 그래도 고마워.", "Your intro didn't quite fit our act, but thanks anyway."); },
    id => { const s = K.shuntYard?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("조차장 직원분이 다음 체험의 날 안내도 부탁하셨어.", "The yard staff asked us to guide the next open day too.") : L("요즘 책 정리할 때도 옆에 두 줄로 나눠 쌓아.", "Now I sort books into two side stacks too."); },
    id => { const s = K.eqBalance?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("화학 조교님이 다음 주 예습지도 우리한테 맡기신대.", "The chem TA wants us on next week's prelab too.") : L("요즘 라면 끓일 때도 물이랑 수프 비율 맞추고 있어.", "Now I even balance water and soup powder when I make ramyeon."); },
    id => { const s = K.debateSplit?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("토론 대회 우승한 애가 고맙다고 문자 보냈어.", "The debate winner texted us a thank-you.") : L("요즘 뭘 정할 때 일단 반대편부터 생각해 봐.", "Lately I think through the other side first whenever we decide something."); },
    id => { const s = K.stageCheck?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("공연 동아리에서 봄 축제 음향도 부탁한대.", "The show club wants us on sound for the spring festival too.") : L("요즘 약속 잡을 때 누가 제일 먼저 가는지부터 물어봐.", "Now when we make plans I ask who has to leave first."); },
    id => { const s = K.winterCamp?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("센터장님이 방학 끝나고 발표회에 오래.", "The center director invited us to the end-of-break show.") : L("요즘 단톡방에 일 생기면 누가 할 수 있나부터 세게 돼.", "Now whenever a group chat needs something done, I count who can do it."); },
    id => { const s = K.wireBond?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("연구원님이 다음 시제품도 우리한테 맡긴대.", "The engineer wants us on the next prototype too.") : L("요즘 이어폰 줄만 봐도 엇갈린 데부터 보여.", "Now I spot the crossings in every tangle of earphone cable."); },
    id => { const s = K.fairBooths?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("상인회장님이 연탄 배달 날짜 알려 주셨어.", "The market association head told us when the coal deliveries go out.") : L("요즘 뭘 사도 같이 쓸 사람부터 찾게 돼.", "Now whenever I buy something I look for someone to share it with."); },
    id => { const s = K.deadLock?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("운영체제 과제 서버 이번 주엔 안 멈췄대.", "Heard the OS assignment server hasn't frozen this week.") : L("요즘 줄 서 있으면 누가 누굴 기다리나 화살표가 보여.", "Now every queue I stand in looks like a wait graph."); },
    id => { const s = K.thermoRoom?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("경로당 어르신이 또 오라고 전화하셨어.", "One of the seniors called to ask us back.") : L("요즘 온도계만 보면 몇 칸 찼나 세게 돼.", "Now I count the marks on every thermometer I see."); },
    id => { const s = K.railLight?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("전시 보러 온 사람들이 조명 좋다고 했대.", "Visitors said the show lighting was great.") : L("요즘 천장만 보면 레일 개수부터 세.", "Now I count rails on every ceiling."); },
    id => { const s = K.fireLane?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("소방대장님이 진짜 대원 해 보래.", "The captain asked if we want to join for real.") : L("산길 지날 때마다 길 폭을 재게 돼.", "Now I size up every mountain road I pass."); },
    id => { const s = K.jointStage?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("합동 무대 리허설 봤는데 진짜 멋있더라.", "I caught the joint stage rehearsal. It was amazing.") : L("동아리들 사이가 그렇게 복잡한 줄 몰랐어.", "I had no idea clubs were so tangled up with each other."); },
    id => { const s = K.trailSplit?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("관평천에 왜가리가 돌아왔대.", "They say the herons are back on Gwanpyeong stream.") : L("팔이 아직도 집게 쥐는 모양이야.", "My hand is still shaped like a litter grabber."); },
    id => { const s = K.lockerSpot?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("끝방 친구가 보관함 가까워졌다고 고맙대.", "A friend in an end room thanked us for the closer locker.") : L("요즘 복도 걸을 때마다 걸음 수를 세.", "I count my steps every time I walk the hall now."); },
    id => { const s = K.seatLedger?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("소극장 대표님이 우리 이름을 감사 인사에 넣는대.", "The theater director is putting our names in the thank-you notes.") : L("요즘 극장 가면 자리 번호부터 더해 봐.", "Now at any theater I add up the seat numbers first."); },
    id => { const s = K.kmapCover?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("교수님이 우리 회로로 다음 시험 문제 낸대.", "The instructor will use our circuit on the next exam.") : L("요즘 표만 보면 네모로 묶고 싶어.", "Every table I see, I want to group into squares."); },
    id => { const s = K.plotSplit?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("텃밭 어르신들이 올해는 안 싸우신대.", "The garden elders say no fights this year.") : L("아직도 손에 흙냄새가 나.", "My hands still smell of soil."); },
    id => { const s = K.readMerge?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("우리가 이은 서열이 실습 모범 답안이 됐대.", "Our assembled sequence became the model answer.") : L("꿈에 A, C, G, T가 줄 서서 나왔어.", "I dreamed of A, C, G, T standing in line."); },
    id => { const s = K.cartSplit?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("장터 회장님이 다음 주에도 꼭 오래.", "The market head wants us back next week.") : L("손수레 바퀴 소리가 아직도 귀에 남아.", "I can still hear those cart wheels."); },
    id => { const s = K.markerPanel?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("실습 조교 선생님이 우리 검사표를 다음 학기에도 쓴대.", "The head TA will reuse our test sheet next semester.") : L("요즘 뭘 봐도 둘을 가를 질문부터 떠올라.", "Lately I look for the question that splits any two things."); },
    id => { const s = K.ineqGrid?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("과학관 애들이 다음 주에도 오냐고 물었대.", "The museum kids asked if we are coming next week.") : L("부등호 방향이 아직도 헷갈려. 벌어진 쪽이 크다, 맞지?", "I still mix up the signs. The open side is bigger, right?"); },
    id => { const s = K.shipPlan?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("우리 정답지가 시험 문제로 나온대.", "Our answer key is showing up on the exam.") : L("택배 차만 봐도 운송비가 떠올라.", "Every delivery truck makes me think of shipping costs."); },
    id => { const s = K.passPlan?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("그 학생이 아낀 돈으로 떡볶이 샀대.", "That student bought tteokbokki with the savings.") : L("요즘 지하철 탈 때마다 표 값을 셈하게 돼.", "Now I do fare math every time I ride the subway."); },
    id => { const s = K.numberShade?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("우리가 검수한 엽서, 수학 주간에 다 나갔대.", "The postcards we checked all went out for math week.") : L("요즘 숫자만 보면 칠하고 싶어.", "Lately I want to shade every number I see."); },
    id => { const s = K.stallMap?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("장날에 자리싸움이 하나도 없었대.", "Not one spot fight on market day.") : L("눈 감으면 천막 칸 수가 보여.", "I see tent counts when I close my eyes."); },
    id => { const s = K.labMove?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("연구원들이 배치도 액자에 넣었대.", "The researchers framed our floor plan.") : L("팔에 냉동고 무게가 아직 남았어.", "My arms still feel that freezer."); },
    id => { const s = K.expoVan?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("행사 실장님이 다음 행사도 우리한테 맡긴대.", "The event manager wants us for the next event too.") : L("꿈에 승합차가 한 대 모자랐어.", "In my dream we were one van short."); },
    id => { const s = K.dumplingRun?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("자치회에서 다음 학기에도 우리 부른대.", "The dorm council wants us again next semester.") : L("만두 냄새가 아직 옷에 배어 있어.", "My clothes still smell of dumplings."); },
    id => { const s = K.blockTown?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("도서관 게시판에 우리가 세운 도시 사진 붙었대.", "Our block town photo is on the library board.") : L("꿈에 탑이 몇 개 보이는지 세고 있었어.", "I was counting visible towers in my dream."); },
    id => { const s = K.dropTest?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("조교님이 우리 보고서 표본으로 쓴대.", "The TA is using our report as the example.") : L("쨍 소리가 아직 귀에 맴돌아.", "That crack still rings in my ears."); },
    id => { const s = K.gardenHose?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("텃밭 반장님이 남은 호스로 꽃밭도 하신대.", "The garden captain is using the spare hose for a flower bed.") : L("호스 감는 꿈을 꿨어.", "I dreamed about coiling hose."); },
    id => { const s = K.gpuPack?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("어제 실은 학습 작업 밤새 하나도 안 밀렸대.", "None of the jobs we loaded got queued overnight.") : L("서버 눈금 맞추는 꿈 꿨어.", "I dreamed about filling server gauges."); },
    id => { const s = K.pegJump?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("할아버지가 다음 주엔 더 어려운 판 내신대.", "Grandpa says next week's board will be harder.") : L("구석에 남은 알 두 개가 아직 눈에 밟혀.", "I still see those two pegs stuck in the corner."); },
    id => { const s = K.rnaFold?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("RNA 그거, 연구실에서 우리 구조 그대로 쓴대.", "The lab is using our RNA fold as is.") : L("눈 감으면 무지개 모양 짝이 떠올라.", "I close my eyes and see rainbow arcs of pairs."); },
    id => { const s = K.sandBag?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("이번 비에 도안 마을 하나도 안 잠겼대.", "Not a single Doan house flooded in this rain.") : L("아직 팔이 모래주머니 무게를 기억해.", "My arms still remember those sandbags."); },
    id => { const s = K.taAssign?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("조교들이 배정표 보고 다들 만족했대.", "The TAs were all happy with our sheet.") : L("표만 보면 대각선부터 보게 돼.", "Now every table I see, I check the diagonals."); },
    id => { const s = K.careVisit?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("송촌 할머니가 우리 또 오냐고 물으셨대.", "The Songchon grandmother asked if we're coming again.") : L("다음엔 귤 담을 가방 챙겨 가자.", "Next time let's bring a bag for the tangerines."); },
    id => { const s = K.dicing?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("다이싱 그거, 우리 라벨 값 진짜 아꼈대.", "That dicing job, we really saved them on labels.") : L("두부 썰 때도 정사각형부터 생각나.", "Even cutting tofu I think in squares now."); },
    id => { const s = K.guardPost?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("중구 골목에 우리가 정한 자리마다 지킴이 서 있더라.", "Guards were standing at every spot we picked in Jung-gu.") : L("밤길 걸을 때마다 갈림길을 세게 돼.", "Now I count junctions on every night walk."); },
    id => { const s = K.bindery?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("교양분관 가면 우리가 묶은 합본 있어.", "The volumes we bound are at the library now.") : L("손에서 아직 풀 냄새 나.", "My hands still smell like glue."); },
    id => { const s = K.muralWalk?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("가양동 벽화 골목에 우리 지도 붙었대.", "Our map is up in the Gayang mural alley.") : L("길 걸을 때마다 꺾는 횟수 세게 됐어.", "Now I count my turns on every walk."); },
    id => { const s = K.downLink?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("우리가 복구한 위성, 오늘 사진 보냈대.", "The satellite we patched sent photos today.") : L("자려고 누우면 칸마다 합이 떠올라.", "When I lie down, sums float over every square."); },
    id => { const s = K.choirPhoto?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("합창단 사진 단체방에 올라왔더라. 다 잘 나왔어.", "The choir photo is up in the group chat. Everyone looks great.") : L("아직도 귀에서 '김치' 소리가 들려.", "I can still hear them shouting kimchi."); },
    id => { const s = K.seqAlign?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("서열 정렬, 우리 둘이 하니까 금방이더라.", "That alignment shift went fast with the two of us.") : L("눈 감아도 A, C, G, T가 보여.", "I see A, C, G, T with my eyes closed."); },
    id => { const s = K.stampRoute?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("관평 축제 갔더니 애들이 우리 길대로 돌고 있더라.", "At the Gwanpyeong festival the kids were walking our route.") : L("꿈에서 부스 사이를 계속 돌았어.", "I kept circling booths in my dream."); },
    id => { const s = K.proctorSeat?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("시험 볼 때 감독 자리 보고 웃음 참느라 혼났어.", "During my exam I had to hold back a laugh at the proctor seats.") : L("감독님 두 분 진짜 수다 떠시더라.", "Those two proctors really did chat."); },
    id => { const s = K.busCharge?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("그 마을버스 타 봤어. 우리가 짠 대로 다니더라.", "I rode that shuttle. It runs just how we planned.") : L("새벽 여섯 시는 사람이 일어날 시간이 아니야.", "Six a.m. is not a human hour."); },
    id => { const s = K.dueBoard?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("그 선배가 우리 졸업하면 연락하래.", "That senior said to call when we graduate.") : L("이틀짜리 그거 안 받았어야 했어.", "We shouldn't have taken that two-day job."); },
    id => { const s = K.stepBridge?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("도안 습지 데크, 벌써 산책하는 사람 많대.", "Lots of people are already walking those Doan decks.") : L("데크 걷다가 개구리 밟을 뻔했어.", "I almost stepped on a frog on the decks."); },
    id => { const s = K.bitGrid?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("그 칩 시험 통과했대. 우리 패턴으로.", "That chip passed its test. With our patterns.") : L("눈 감아도 0이랑 1이 보여.", "I see 0s and 1s when I close my eyes."); },
    id => { const s = K.outingGuide?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("경로당 회장님이 다음 달 나들이도 우리 부르신대.", "The senior hall head wants us for next month's outing too.") : L("그 사탕, 아직 주머니에 있어.", "I still have that candy in my pocket."); },
    id => { const s = K.doublePark?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("경비 아저씨가 우리 이름 외우셨대.", "The guard apparently remembers our names now.") : L("주차장에 차 꽉 찬 거 보면 이제 머리부터 아파.", "A packed parking lot gives me a headache now."); },
    id => { const s = K.alleyLamp?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("갈마동 그 골목, 요즘 밤에도 애들이 뛰어논대.", "Kids play in that Galma alley even at night now.") : L("숫자 담장 보면 아직도 머릿속으로 등 세고 있어.", "I still count lamps in my head when I see a numbered wall."); },
    id => { const s = K.inkFlood?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("마블링 종이 하나 방에 붙여 놨어.", "I pinned one of the marbled prints in my room.") : L("손에 묻은 파랑이 아직 안 지워져.", "The blue on my hands still won't wash off."); },
    id => { const s = K.peerMatch?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("문화의집 선생님이 이번 짝은 한 쌍도 안 바뀌었대.", "The youth center teacher says not one pair has swapped.") : L("그 개구리 별명 아이, 멘토 바꿔 달라고 또 왔대.", "The kid nicknamed Frog asked for a new mentor again."); },
    id => { const s = K.toolBench?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("공구실 조교님이 다음 주에도 우리 둘 오래.", "The shop TA wants the two of us back next week.") : L("그 복도, 꿈에도 나오겠어.", "I'm going to dream about that hallway."); },
    id => { const s = K.ferryCross?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("나룻배 그거, 집에 가서 동생한테 문제로 냈어.", "I gave my little sibling that ferry riddle at home.") : L("노 젓느라 아직도 어깨가 뻐근해.", "My shoulders still ache from rowing."); },
    id => { const s = K.fiberNet?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("우리가 그린 길로 땅 파기 시작했대.", "They started digging along our route.") : L("요즘 땅에 맨홀만 보면 케이블 생각나.", "Every manhole cover makes me think of cables now."); },
    id => { const s = K.mathKids?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("센터 아이 하나가 숫자 카드 만들어서 집에서도 한대.", "One of the kids made number cards to play at home.") : L("목표 수 만들기, 아이들이 진짜 빠르더라.", "Those kids are seriously fast at making the target."); },
    id => { const s = K.coursePlan?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("그때 그 새내기가 고맙다고 연락 왔어.", "That freshman messaged to say thanks.") : L("내 졸업 계획도 다시 봐야겠어.", "I should recheck my own graduation plan."); },
    id => { const s = K.flyerRoute?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("시장 떡집 사장님이 우리 얼굴 기억하시더라.", "The rice cake lady at the market remembered us.") : L("요즘 길 걸을 때 왔던 길 안 밟으려고 해.", "I keep trying not to retrace my steps when I walk now."); },
    id => { const s = K.roomBook?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("행정실 선생님이 다음 주 예약표도 부탁하셨어.", "The office asked us to do next week too.") : L("면접 연습 모임이 결국 복도에서 했대. 미안하더라.", "The interview prep group ended up in the hallway. I felt bad."); },
    id => { const s = K.saltSort?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("공방 사장님이 우리 진열 사진 가게 계정에 올렸대.", "The workshop owner posted our shelf on the shop account.") : L("빈 병은 아껴 쓰기. 인생 교훈 같아.", "Save the empty jars. Sounds like a life lesson."); },
    id => { const s = K.huffZip?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("동아리 화이트보드에 아직 우리 이름 있더라.", "Our names are still on the club whiteboard.") : L("자주 쓰는 말은 짧게. 카톡에도 써먹는 중.", "Common words short. I use it in my texts now."); },
    id => { const s = K.tentPlot?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("캠핑장 소장님이 배치도 사진 보내 주셨어.", "The campsite manager sent a photo of our plan.") : L("요즘 나무만 보면 옆에 텐트 칠 자리부터 세.", "Every tree I see, I count tent spots next to it."); },
    id => { const s = K.sweepRoute?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("주임님이 우리 경로를 화이트보드에 그려 두셨대.", "The supervisor drew our route on the whiteboard.") : L("새벽 여섯 시 캠퍼스, 생각보다 예쁘더라.", "Campus at six a.m. is prettier than I thought."); },
    id => { const s = K.boxPush?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("창고 반장님이 다음에도 너랑 오래.", "The crew chief wants us both back next time.") : L("방 구석만 보면 상자가 박힐 것 같아.", "Every room corner looks like a box trap now."); },
    id => { const s = K.bazaarChange?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("바자회 모금액이 지난번보다 늘었대.", "The bazaar raised more than last time.") : L("6은 3 더하기 3. 아직도 머리에서 안 떠나.", "Six is three plus three. It's still stuck in my head."); },
    id => { const s = K.slideToy?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("수리점 사장님이 다음 주에 새 퍼즐 들어온대.", "The shop owner says new puzzles arrive next week.") : L("꿈에 나무 조각이 계속 미끄러져 다녔어.", "Wooden pieces kept sliding around in my dream."); },
    id => { const s = K.pourLab?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("조교 선생님이 다음 주에도 너 오냐고 물으셨어.", "The TA asked if you're coming again next week.") : L("요즘 컵에 물 따를 때마다 몇 mL인지 세게 돼.", "Now I count milliliters every time I pour a cup of water."); },
    id => { const s = K.lightsOut?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("과학관 그 꼬마가 집에서 종이로 전구판 만들었대.", "That kid from the museum made a paper light board at home.") : L("두 번 누르면 안 누른 거랑 같다는 거, 계속 생각나.", "Pressing twice is like not pressing at all. I keep thinking about it."); },
    id => { const s = K.dotsBox?.state?.last; if (!s || s.friend !== id || day() - s.day > 3) return null; return s.stars ? L("어제 땅따먹기 진 거 아직도 분해. 오늘 밤 다시 해.", "Still bitter about losing dots and boxes. Rematch tonight.") : L("땅따먹기 또 하자. 이번엔 봐주지 않을 거야.", "Dots and boxes again? I won't go easy this time."); },
    id => { const s = K.washRun?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("가양동 세탁소 사장님이 다음 주에도 우리 부르겠대.", "The Gayang laundry owner wants us back next week.") : L("기숙사 세탁실 갈 때도 이제 순서부터 짜.", "Now I plan the order even in the dorm laundry room."); },
    id => { const s = K.rampMap?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("산성동 아저씨가 우리 길로 시장 다녀오셨대.", "The Sanseong neighbor made it to the market on our route.") : L("요즘 길 걸으면 턱이랑 계단이 먼저 보여.", "Now I notice every curb and step when I walk."); },
    id => { const s = K.shelfSort?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("노은 도서관 사서 선생님이 다음 주에도 오래.", "The Noeun librarian wants us back next week.") : L("내 방 책장도 청구기호 붙이고 싶어졌어.", "Now I want call numbers on my own bookshelf."); },
    id => { const s = K.oldSafe?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("철물점 할머니가 우리 사진 가게에 붙여 놨대.", "The hardware store grandma put our photo up in the shop.") : L("자물쇠만 보면 귀를 대고 싶어져.", "Now every lock makes me want to put my ear to it."); },
    id => { const s = K.sangaji?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 3 ? L("전민동 할아버지가 우리 얘기 하신대. 다음엔 바둑 두자고.", "The Jeonmin grandpa talks about us. Next time he wants to play baduk.") : L("젓가락만 보면 셋으로 나눠 보게 돼.", "Now I split every pile of chopsticks into three."); },
    id => { const s = K.centerSlots?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("신성동 탁구 동아리 어르신이 우리 요일표 칭찬했대.", "The Sinseong table tennis seniors praised our schedule.") : L("이제 우리 동아리 회의 날짜 잡는 것도 겁 안 나.", "Scheduling our own club meetings doesn't scare me anymore."); },
    id => { const s = K.boxNet?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("우리가 검수한 상자, 디자인센터 진열장에 올라갔대.", "The box we checked went into the Design Center showcase.") : L("요즘 택배 상자만 보면 펼치고 싶어져.", "Lately every delivery box makes me want to unfold it."); },
    id => { const s = K.kidShuttle?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("학원 차에서 만난 애가 오늘 길에서 인사하더라.", "One of the van kids said hi to me on the street today.") : L("노란 차 지나갈 때마다 몇 단지 가나 보게 돼.", "Now I check which block every yellow van is heading to."); },
    id => { const s = K.banquetOrder?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("교수회관에서 우리 큐시트 그대로 다음 행사에도 쓴대.", "The Faculty Club is reusing our cue sheet for the next event.") : L("이제 영화 볼 때도 장면 순서를 따지게 돼.", "Now I judge scene order even in movies."); },
    id => { const s = K.wifiPlan?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("메타융합관2 가서 와이파이 속도 재 봤는데 잘 나와.", "I tested the Wi-Fi speed at Meta-Convergence Hall 2. It's great.") : L("요즘 어느 건물 가든 공유기 어디 달렸나부터 찾아.", "Now I look for the routers in every building I enter."); },
    id => { const s = K.truckLoad?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("택배 오면 이제 상자 쌓인 순서부터 보게 돼.", "Now when a parcel comes I check how it was stacked.") : L("상차하고 이틀째 팔이 안 올라가.", "Two days after loading and my arms still won't lift."); },
    id => { const s = K.hangShow?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("우리가 건 그림 앞에서 사진 찍는 사람 봤어?", "Did you see people taking photos in front of the paintings we hung?") : L("요즘 방 벽 보면 자꾸 30cm씩 띄우고 싶어.", "Now I want to leave 30cm gaps on my own room wall."); },
    id => { const s = K.pcrPrimer?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 4 ? L("선배가 우리 고른 프라이머로 다음 실험도 한대.", "The senior is using our primers for the next experiment too.") : L("요즘 간판에서 G랑 C만 눈에 들어와.", "Lately I only notice Gs and Cs on signs."); },
    id => { const s = K.foodBank?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("푸드뱅크 선생님이 고맙다고 문자 보내셨어.", "The food bank coordinator texted to say thanks.") : L("다음 주에도 노은 같이 갈래?", "Want to go to Noeun again next week?"); },
    id => { const s = K.logicGate?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 3 ? L("조교 선배가 우리 푼 회로를 후배 시험에 쓴대.", "The TA is using our circuits on the freshman quiz.") : L("요즘 대답을 0이랑 1로만 하고 싶어.", "Lately I want to answer everything with 0 or 1."); },
    id => { const s = K.robotArm?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 3 ? L("조교 선배가 우리한테 다음 학기 실습 시범 맡기고 싶대.", "The TA wants us to run next semester's lab demo.") : L("팔을 15도씩 돌리는 꿈 꿨어.", "I dreamed of turning my arm fifteen degrees at a time."); },
    id => { const s = K.quakeFind?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 4 ? L("관측소 연구원이 우리 둘 이름 적어 갔어. 여름 캠프에 부른대.", "The station researcher took our names. Something about a summer camp.") : L("요즘 버스가 덜컹거리면 몇 초 차인지 세고 있어.", "Lately I count the seconds whenever the bus jolts."); },
    id => { const s = K.rankVote?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 4 ? L("선관위원이 다음 선거 때도 와 달래.", "The election officer wants us back for the next election.") : L("우리 단톡방 투표도 이제 순위로 하자.", "Let's do ranked voting in our group chat too."); },
    id => { const s = K.streamBugs?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.grade === 0 ? L("대전천 물이 생각보다 깨끗하대. 좀 뿌듯해.", "Turns out Daejeoncheon is cleaner than I thought. Kind of proud.") : L("그 물 등급, 다음엔 좋아졌으면 좋겠다.", "I hope that water grade is better next time."); },
    id => { const s = K.cipherNight?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 3 ? L("선배가 너 다음 주 대회 나가 보래.", "The senior says you should enter next week's contest.") : L("요즘 간판 글자를 보면 자꾸 세 칸씩 밀어 보게 돼.", "Lately I keep shifting shop-sign letters by three in my head."); },
    id => { const s = K.groupSlot?.state?.last; if (!s || !s.stars || !s.friends?.includes(id) || day() - s.day > 4) return null; return s.stars === 2 ? L("이번 모임 시간 진짜 딱이었어. 어떻게 찾았어?", "That meetup time was perfect. How did you find it?") : L("다음엔 내 바람도 좀 들어 줘.", "Next time, hear my wish out too."); },
    id => { const s = K.thinning?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 4 ? L("해설가님이 우리 구획 사진 찍어 가셨어. 교육 자료로 쓴대.", "The guide took a photo of our plot. For teaching materials, apparently.") : L("아직도 머리에서 솔잎이 나와.", "I'm still finding pine needles in my hair."); },
    id => { const s = K.counterBal?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 4 ? L("우리가 짠 순서표로 다음 주부터 촬영한대.", "They start scanning next week with the tables we made.") : L("눈 감으면 얼굴, 집, 글자가 줄지어 지나가.", "When I close my eyes, faces, houses and letters march past."); },
    id => { const s = K.pvArray?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 4 ? L("우리가 배선한 옥상, 내년엔 진짜 판 올린대.", "They might actually put panels on the roof we wired next year.") : L("요즘 옥상만 보면 판이 몇 장 들어갈지 세고 있어.", "Lately I count how many panels would fit on every roof I see."); },
    id => { const s = K.centrifuge?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 6 ? L("그 선배가 우리 이름 논문 감사의 글에 넣는대!", "That PhD student is putting our names in the paper's acknowledgments!") : L("나 아직도 귀에서 원심기 소리 나.", "My ears still hum from the centrifuge."); },
    id => { const s = K.abTest?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.right === 4 ? L("그 팀장님이 우리 판단대로 앱 바꿨대. 진짜 반영됐어!", "The team lead changed the app the way we said. It actually shipped!") : L("나 요즘 별점 리뷰 볼 때 리뷰 수부터 봐.", "Now I check the number of reviews before the star rating."); },
    id => { const s = K.mediate?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 4 ? L("반장님이 우리 둘 이름 적어 갔어. 다음 달에도 부르신대.", "The group leader took down our names. They'll call us next month.") : L("나 룸메랑 냉장고 정리 문제, 너처럼 물어보면서 풀어 봤어. 됐어!", "I tried asking questions like you to settle the fridge thing with my roommate. It worked!"); },
    id => { const s = K.orienteer?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 4 ? L("나 그 크루 단톡방 들어갔어. 다음 주에도 같이 뛰자.", "I joined the crew's group chat. Let's run again next week.") : L("아직도 종아리 땡겨. 너는 멀쩡해?", "My calves still ache. Are you fine?"); },
    id => { const s = K.lineBalance?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 3 ? L("나 과제 순서도 라인 밸런싱처럼 짜 봤어. 마감은 그래도 빠듯하더라.", "I planned my assignments like a line balancing problem. Deadlines are still tight.") : L("드론 조립 그거, 프로펠러를 언제 넣었어야 했는지 계속 생각나.", "I keep wondering when we should have placed the propellers on that drone."); },
    id => { const s = K.langBuddy?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return L("아마라가 나한테도 고맙대. 다음 볼일도 같이 가도 돼?", "Amara thanked me too. Can I come on the next errand?"); },
    id => { const s = K.scopeBuild?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 3 ? L("토성 고리 사진 배경화면으로 해 놨어. 우리가 본 거랑 똑같진 않지만.", "I made Saturn's rings my wallpaper. Not quite what we saw, but close.") : L("다음 관측 땐 나 바로우 말고 핫팩 챙길게. 옥상 진짜 춥더라.", "Next time I'm bringing hand warmers instead of the Barlow. That roof was cold."); },
    id => { const s = K.marketLunch?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 3 ? L("경로당 총무님이 우리 둘 다음 주에도 오래. 이번엔 과일까지 산대.", "The senior center wants us both next week. Fruit is on the list this time.") : L("나 요즘 마트 가면 반찬 값부터 계산해. 너 때문이야.", "Now I do side-dish math every time I shop. Your fault."); },
    id => { const s = K.chipTest?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.right === 3 ? L("그 엔지니어가 우리 졸업하면 연락하래. 반쯤은 농담 같았지만.", "That engineer said to call after we graduate. Half joking, probably.") : L("나 어제 꿈에 NAND 게이트 나왔어. 0에 붙어 있더라.", "A NAND gate showed up in my dream last night. Stuck at 0."); },
    id => { const s = K.turtleBug?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 3 ? L("그 교실 선생님이 다음 주에도 와 달래. 꼬마들이 우리 이름 외웠대.", "The class teacher asked us back next week. The kids learned our names.") : L("나 요즘 길 걸을 때 머릿속으로 '앞으로 3칸, 오른쪽' 하고 있어.", "Lately when I walk I think 'forward 3, turn right' in my head."); },
    id => { const s = K.inkNote?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.right === 3 ? L("그 연구실에서 쪽지 또 붙었대. 이번엔 우리 앞으로.", "Another note went up in that lab. This time it was for us.") : L("나 그 뒤로 펜 바꿨어. 들키면 안 되니까.", "I switched pens after that. Can't get caught."); },
    id => { const s = K.journalClub?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.right === 3 ? L("어제 단톡에 건강 기사 올라왔길래 표본 몇 명이냐고 물어봤어. 너 때문이야.", "Someone posted a health article in the group chat and I asked about the sample size. Your fault.") : L("허점 찾기 그거, 다음 주에도 갈 거지? 나 젤리 기사는 아직도 헷갈려.", "You're going to the fact-check club next week too, right? I still can't get the jelly one."); },
    id => { const s = K.anchovyBox?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.solved === 3 ? L("그 건어물 사장님이 너 또 오래. 저울 고쳐도 너 부를 거래.", "The fish shop owner wants you back. Even after the scale is fixed.") : L("열두 상자 그거, 나 집에서 동전으로 다시 해 봤어. 어렵더라.", "I tried that twelve-box thing at home with coins. It's hard."); },
    id => { const s = K.maker3d?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars >= 7 ? L("네가 뽑아 준 거 진짜 튼튼해. 매달아 봤는데 안 부러짐.", "The part you printed is really sturdy. I hung stuff on it, no snapping.") : L("다음엔 내 거 채움 60%로 해 줘. 저번 거 살짝 휘었어.", "Next time do mine at 60% infill. The last one bent a little."); },
    id => { const s = K.folkGames?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.win ? L("나 몰래 딱지 연습 중이야. 다음엔 안 져.", "I'm secretly practicing ddakji. I won't lose next time.") : L("그 꼬마 대장 진짜 고수더라. 우리 둘이 붙어도 못 이길 듯.", "That kid champ is a real master. Even both of us couldn't win."); },
    id => { const s = K.lunchRush?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars >= 7 ? L("그 김밥집 이모님이 너 언제 또 오냐고 문자 보냈어.", "The gimbap auntie texted asking when you're coming back.") : L("나 요즘 편의점 김밥 보면 포장 시간부터 생각나.", "Now every convenience store gimbap makes me think about packing time."); },
    id => { const s = K.mineral?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars >= 2 ? L("나 길에서 반짝이는 돌만 보면 조흔색 궁금해져.", "Now every shiny rock on the street makes me wonder about its streak.") : L("다음 광물 감정 땐 염산부터 떨어뜨려 보자.", "Next mineral ID, let's start with the acid."); },
    id => { const s = K.liarGame?.state?.last; if (!s || !s.friends?.includes(id) || day() - s.day > 4) return null; return s.wins >= 2 ? L("너랑은 다시 라이어 게임 안 해. 표정을 못 읽겠어.", "Never playing liar game with you again. Can't read your face.") : L("다음 주 라이어 게임은 주제 내가 정할래.", "I'm picking the topics for next week's liar game."); },
    id => { const s = K.spectro?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars >= 2 ? L("요즘 가로등 보면 나트륨 선 생각나. 너 때문이야.", "Every streetlight reminds me of the sodium line now. Your fault.") : L("분광기 다음엔 자세히 보기 아끼지 말자.", "Next time at the spectrometer, let's not be stingy with scans."); },
    id => { const s = K.janggi?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.solved === 3 ? L("그 장기 어르신, 너 또 오냐고 물으시더라.", "That janggi elder asked if you're coming back.") : L("나 요즘 박보 책 샀어. 다음엔 훈수 안 하고 같이 풀자.", "I bought a janggi puzzle book. Next time we solve together, no whispering."); },
    id => { const s = K.pipeFix?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("가양동 할머니가 반장님 통해서 고맙다고 전해 달래.", "The Gayang grandmother sent her thanks through the team leader.") : L("다음 달 집수리도 같이 갈래? 이번엔 내가 모서리 맡을게.", "Want to do next month's home repair too? I'll take the edges this time."); },
    id => { const s = K.flyCross?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 2 ? L("조교님이 우리 실험 노트 다음 학기 예시로 쓴대.", "The TA wants our lab notes as next term's example.") : L("그 뒤로 귤에 날파리만 봐도 눈 색부터 봐.", "Since then I check the eye color of every fruit fly on the tangerines."); },
    id => { const s = K.stoneSkip?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.win ? L("물수제비 복수전 언제 할래? 납작한 돌 모아 뒀어.", "When's the stone-skipping rematch? I've been saving flat stones.") : L("다음에 갑천 가면 또 내가 이길 거야.", "Next time at the Gapcheon, I'm winning again."); },
    id => { const s = K.playlist?.state?.last; if (!s || s.id !== id || day() - s.day > 5) return null; return s.stars === 3 ? L("네 플레이리스트 친구들한테 돌렸어. 다들 누가 만들었냐고 물어.", "I shared your playlist with friends. Everyone asks who made it.") : L("네가 준 노래 중에 둘째 곡이 제일 좋더라.", "Of the songs you picked, the second one's my favorite."); },
    id => { const s = K.sikhye?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === s.of ? L("시장 할머니가 우리 또 오래. 다음엔 수정과도 나눠 달래.", "The market grandmother wants us back. Next time it's sujeonggwa.") : L("요즘 물 컵 세 개만 보면 반 나누기 해 보게 돼.", "Lately any three cups make me try to halve something."); },
    id => { const s = K.kenken?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.star ? L("수학 카페 칠판에 우리 이름 아직 있더라.", "Our names are still on the math cafe board.") : L("요즘 버스 번호판으로도 숫자 상자 만들어 봐.", "Lately I make number cages out of bus plate numbers."); },
    id => { const s = K.samul?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.star ? L("여덟 박 넘긴 거, 문화센터 선생님이 다음 달 공연에 나오래.", "The teacher wants us in next month's show after those eight beats.") : L("요즘 책상 두드리면서 갱 갱 덩 하고 있어.", "Lately I drum gaeng gaeng deong on my desk."); },
    id => { const s = K.lockerCode?.state?.last; if (!s || s.id !== id || day() - s.day > 4) return null; return s.ok ? L("사물함 번호 메모장에 적어 뒀어. 이제 안 까먹어. 아마.", "I wrote my locker code in my notes app. Won't forget again. Probably.") : L("관리실 아저씨가 나 얼굴 기억하셔. 너 덕분에 덜 창피했어.", "The office guy remembers my face now. You made it less embarrassing."); },
    id => { const s = K.laserMaze?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.star ? L("그 레이저 미로, 조교님이 우리 기록 칠판에 적어 뒀대.", "The TA wrote our laser maze record on the board.") : L("요즘 거울만 보면 각도를 재게 돼.", "Lately I measure angles every time I see a mirror."); },
    id => { const s = K.seatPlan?.state?.last; if (!s || !s.ids?.includes(id) || day() - s.day > 4) return null; return s.shy === id ? L("저번 저녁, 네 옆자리라서 덜 떨렸어. 고마워.", "At dinner, sitting next to you made me less nervous. Thanks.") : s.stars === 3 ? L("원탁 저녁 또 열어 줘. 그 조합 그대로.", "Host another round-table dinner. Same seating.") : L("다음 저녁엔 나 창가 쪽 앉을래.", "Next dinner, I want the window side."); },
    id => { const s = K.ledCanopy?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.star ? L("우리가 살린 그림, 은행동 지나가다 또 봤어. 괜히 뿌듯.", "I passed the canopy and saw our picture again. Weirdly proud.") : L("요즘 바둑판만 보면 숫자를 세고 있어.", "Lately I count runs on every grid I see."); },
    id => { const s = K.geiger?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.star ? L("네 번 만에 찾은 거, 조교님이 올해 최고 기록이래.", "The TA said four readings is the best this year.") : L("요즘 귀에서 딸깍딸깍 소리가 나는 것 같아.", "I keep hearing clicks in my head lately."); },
    id => { const s = K.waterFilter?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.star ? L("우리 거름통 사진, 조교님이 학과 게시판에 붙였대.", "The TA put a photo of our filter on the department board.") : L("손톱에 숯 아직 남았어. 너는?", "There's still charcoal under my nails. You?"); },
    id => { const s = K.pancakeSort?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.stars === 9 ? L("별 아홉 개 받은 사람이랑 친구라고 동아리에 소문냈어.", "I told the club I'm friends with the nine-star sorter.") : L("다음 월요일엔 내가 뒤집개 잡아 볼래.", "Next Monday I want a turn with the spatula."); },
    id => { const s = K.titration?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.pts === 3 ? L("커피에 시럽 넣을 때도 한 방울씩 넣게 됐어. 너 때문에.", "Now I add syrup to my coffee one drop at a time. Thanks to you.") : L("분홍 진하게 나왔을 때 조교님 표정 기억나?", "Remember the TA's face when it went deep pink?"); },
    id => { const s = K.waterRocket?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.hit ? L("요즘 페트병만 보면 3분의 1까지 물 채우고 싶어.", "Every plastic bottle I see, I want to fill a third with water.") : L("팔이 아직도 펌프질하는 느낌이야. 다음 토요일 또 갈래?", "My arms still feel like they're pumping. Again next Saturday?"); },
    id => { const s = K.ledBadge?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.burnt ? L("손에서 아직 탄 냄새 나는 것 같아. 다음엔 꼭 계산부터 하자.", "I still smell burnt LED on my hands. Math first next time.") : L("요즘 전광판 보면 저항 몇 옴짜리일까 생각해.", "Now every LED sign makes me wonder what resistor it uses."); },
    id => { const s = K.paperBridge?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.win ? L("다리 건널 때마다 가운데가 제일 두꺼운지 보게 돼.", "Every bridge I cross now, I check if the middle is the thickest.") : L("다음 목요일에 다시 하자. 이번엔 끝 칸 안 아낄게.", "Let's go again next Thursday. I won't skimp on the end spans this time."); },
    id => { const s = K.eggDrop?.state?.last; if (!s || s.friend !== id || day() - s.day > 5) return null; return s.ok ? L("요즘 뭐 떨어뜨릴 때마다 낙하산 생각나. 그 애들 잘 지내나.", "Every time I drop something I think of parachutes. Wonder how those kids are.") : L("그 계란말이 맛있었다며? 애들이 자랑하더라.", "Heard the omelet was good? The kids were bragging."); },
    id => { const s = K.jegi?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.win ? L("제기 연습하고 있어. 다음 일요일엔 내가 이긴다.", "I'm practicing jegi. I'm winning next Sunday.") : L("아직도 종아리가 당겨. 제기 그거 운동 되더라.", "My calves still ache. That jegi thing is real exercise."); },
    id => { const s = K.volleyScore?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return L("요즘 버스 탈 때 앞사람들 보면 자꾸 서브 순서로 세게 돼. 너 때문이야.", "Lately I count people on the bus like a serve order. That's your fault."); },
    id => { const s = K.midpoint?.state?.last; if (!s || !(s.ids || []).includes(id) || day() - s.day > 4) return null; return s.fair ? L("지난번 만난 동네, 나한테도 딱 적당했어. 다음에도 네가 정해.", "Last time's spot was just right for me too. You pick next time as well.") : L("지난번엔 버스 좀 오래 탔다. 다음엔 우리 집 쪽도 생각해 줘.", "That was a long bus ride last time. Think of my side of town next time?"); },
    id => { const s = K.snowShovel?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return L("어제 눈 치우고 팔이 안 올라가. 그래도 할머니 유자차 또 마시고 싶다.", "Can't lift my arms after the snow clearing. Still want another cup of that grandma's yuja tea."); },
    id => { const s = K.sweetPotato?.state?.last; if (!s || s.friend !== id || day() - s.day > 5) return null; return s.profit >= 20000 ? L("군고구마 판 돈으로 뭐 할까? 일단 군고구마 사 먹자.", "What do we do with the sweet potato money? Buy sweet potatoes, obviously.") : L("다음엔 손님 몰릴 때 맞춰 넣자. 식은 거 너무 많이 먹었어.", "Next time let's time the batches to the rush. I ate way too many cold ones."); },
    id => { const s = K.friendPitch?.state?.last; if (!s || s.id !== id || day() - s.day > 6) return null; return s.got * 3 >= s.best * 2 ? L("그때 결론 한 줄 넣으라던 거, 교수님도 똑같이 말하더라. 너 조교 해도 되겠다.", "You told me to add a takeaway, and the professor said the same. You could be a TA.") : L("다음 발표도 너한테 먼저 보여 줄게. 이번엔 더 잘 만들어서.", "I'll show you my next talk first too. Better made this time."); },
    id => { const s = K.choir?.state?.last; if (!s || s.friend !== id || day() - s.day > 5) return null; return s.concert ? L("공연 끝나고 할머니들이 우리한테 귤 주신 거, 그게 출연료였나 봐.", "The grannies giving us tangerines after the concert. I guess that was our fee.") : L("요즘 버스에서 자꾸 알토 줄을 흥얼거려. 너 때문이야.", "I keep humming the alto line on the bus. Your fault."); },
    id => { const s = K.woodshop?.state?.last; if (!s || s.friend !== id || day() - s.day > 5) return null; return s.perfect ? L("우리가 만든 거, 방에 두니까 진짜 가구 같아. 한 번에 맞힌 거 아직도 신기해.", "What we built looks like real furniture in my room. Still amazed we got it on the first try.") : L("공방에서 넘친 판 A, 이제 나도 긴 것부터 놓을 거야.", "That overflowing board A. From now on I place the long pieces first."); },
    id => { const s = K.jokgu?.state?.last; if (!s || !s.mates?.includes(id) || day() - s.day > 4) return null; return s.win ? L("족구 이긴 날 얻어먹은 음료수가 제일 맛있어. 다음 주도 같은 팀이다.", "Victory drinks after jokgu taste the best. Same team next week.") : L("그 페인트에 속은 거 아직도 분해. 다음 주엔 내가 먼저 읽는다.", "Still mad I fell for that feint. Next week I read them first."); },
    id => { const s = K.waterStation?.state?.last; if (!s || s.friend !== id || day() - s.day > 5) return null; return s.rate >= 90 ? L("급수대에서 주자들이 고맙다고 소리치던 거, 그게 이렇게 뿌듯할 줄 몰랐어.", "Never knew runners yelling thanks at the water table could feel that good.") : L("그날 스펀지 모자라서 빈손으로 지나간 분들 생각나. 다음엔 기온부터 보자.", "I keep thinking of the runners who got no sponge. Next time we check the weather first."); },
    id => { const s = K.drone?.state?.last; if (!s || s.friend !== id || day() - s.day > 5) return null; return s.safe ? L("드론 사진 받았어. 위에서 보니까 갑천이 완전 다른 데 같더라.", "Got the drone photos. Gapcheon looks like a different place from above.") : L("그날 드론 찾느라 풀숲에서 나온 메뚜기, 아직도 생각나.", "Still thinking about the grasshoppers from when we searched for that drone."); },
    id => { const s = K.magic?.state?.last; if (!s || s.friend !== id || day() - s.day > 5) return null; return s.hits >= 3 ? L("그 마술 진짜 어떻게 한 거야? 밤새 카드 돌려 봤는데 모르겠어.", "How did that trick actually work? I dealt cards all night and still can't tell.") : L("마술 실패한 판에 관객들이 더 웃었던 거 알지? 그것도 공연이야.", "The crowd laughed harder at the flop, you know. That counts as a show too."); },
    id => { const s = K.briquette?.state?.last; if (!s || s.friend !== id || day() - s.day > 4) return null; return s.ok ? L("연탄 나른 다음 날 팔이 안 올라가. 그래도 할머니 커피 생각하면 또 가고 싶어.", "Couldn't lift my arms the day after the briquettes. Still, that grandma's coffee makes me want to go again.") : L("트럭 떠날 때 다 못 올린 게 계속 걸려. 다음엔 자리 다시 짜 보자.", "Still bugs me we didn't finish before the truck left. Let's rethink the line next time."); },
    id => { const s = K.repairCafe?.state?.last; if (!s || s.friend !== id || day() - s.day > 6) return null; return s.fixed >= 3 ? L("수리 카페 다녀온 뒤로 우리 방 고장 난 것들이 다 눈에 들어와. 하나씩 고쳐 볼까?", "Since the repair café I keep spotting broken stuff in my room. Fix them one by one?") : L("그날 못 고친 거, 부품 찾아봤는데 인터넷에 있더라. 다음 달에 꼭 살리자.", "Found the part for that thing we couldn't fix. Let's save it next month."); },
    id => { const s = K.prompter?.state?.last; if (!s || s.friend !== id || day() - s.day > 5) return null; return s.fhit ? L("나 무대에서 굳었을 때 네 목소리 듣고 살았어. 관객들은 연출인 줄 알더라.", "When I froze on stage, your whisper saved me. The audience thought it was planned.") : L("대사 까먹은 거 아직도 꿈에 나와. 다음엔 대본 같이 외워 줄래?", "I still dream about forgetting that line. Help me run lines next time?"); },
    id => { const s = K.clothSwap?.state?.last; if (!s || s.friend !== id || day() - s.day > 6) return null; return s.fhit ? L("장터에서 골라 준 옷 오늘도 입었어. 어때?", "Wearing the piece you picked at the swap again today. How's it look?") : L("장터 옷은 고마운데 아직 옷장에서 못 꺼냈어. 용기가 좀 필요해.", "Thanks for the swap pick, but it's still in my closet. Need some courage."); },
    id => { const s = K.seatSave?.state?.last; if (!s || !s.mates?.includes(id) || day() - s.day > 3) return null; const ok = s.need?.[id] && s.seat?.[id] != null && K.seatSave?.attrs?.(s.seat[id])?.[s.need[id]]; return ok ? L("그날 자리 진짜 명당이었어. 시험 끝나면 밥 살게.", "That seat was perfect. Lunch is on me after exams.") : L("자리 맡아 준 건 고마운데, 다음엔 내 말 좀 기억해 줘.", "Thanks for the seat, but remember what I asked for next time."); }
  );
})(window.KRPG);
