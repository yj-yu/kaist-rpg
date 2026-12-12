/* campus-scrapbook.js: 📔 추억 앨범. 큰 순간(MT, 리그 승리, 기차 여행, 배웅, 당선, 졸업, 절친 등)을 날짜와 함께 한 장씩 남긴다.
   - '나의 기록'(campus-journal)이 숫자를 모은다면 앨범은 장면을 모은다. 휴대폰 📔 앱으로 본다. 최근 80장까지.
   이벤트 없음(다른 모듈 이벤트를 듣기만 함).
   API: KRPG.scrapbook = {open(), add(ic, ko, en), list(), state}  저장 "kaist.scrapbook.v1" {pages:[{d, ic, ko, en}]}  끄기 ?scrapbook=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]scrapbook=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.scrapbook.v1";
  let S = { pages: [] };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o?.pages) S = o; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const jong = w => { const c = (w || "").trim().slice(-1).charCodeAt(0) - 0xac00; return c >= 0 && c <= 11171 ? c % 28 : -1; };
  const wa = w => w + (jong(w) > 0 ? "과" : jong(w) === 0 ? "와" : "와(과)");

  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id;
    const names = ids => (ids || []).map(nm).join(", ");
    const stamp = () => { const c = K.clock?.calendar; return c ? `${c.month}/${c.date}` : String(K.clock?.day ?? 0); };
    function add(ic, ko, en) { S.pages.push({ d: stamp(), ic, ko, en }); S.pages = S.pages.slice(-80); save(); }
    const on = (ev, fn) => K.on(ev, e => { try { const r = fn(e || {}); if (r) add(...r); } catch (err) { console.warn("scrapbook", ev, err); } });
    on("mt", e => ["🏕️", `${(e.ids || []).length ? wa(names(e.ids)) + " " : ""}MT. 밤새 이야기하다 ${nm(e.talk)}의 속마음을 들었다.`, `MT with ${names(e.ids)}. Late at night, ${nm(e.talk)} opened up.`]);
    on("sportsDay", e => e.win ? ["🏆", `학과 리그 승리${e.mates?.length ? `, 팀원 ${names(e.mates)}` : ""}.`, `Won a league match${e.mates?.length ? ` with ${names(e.mates)}` : ""}.`] : null);
    on("sportsTrophy", () => ["🏆", "학과 리그 우승 트로피를 들어 올렸다.", "Lifted the department league trophy."]);
    on("hometownVisit", e => e.done ? ["🚆", `고향 친구 도윤이를 대전역에서 배웅했다(${e.n}번째).`, `Saw Doyun off at Daejeon Station (visit ${e.n}).`] : null);
    on("trainTrip", e => { const c = K.train?.CITIES?.[e.city]; return c ? [c[0], `기차 타고 ${c[1][0]}에 다녀왔다${e.mate ? `, ${wa(nm(e.mate))} 함께` : ""}.`, `Day trip to ${c[1][1]}${e.mate ? ` with ${nm(e.mate)}` : ""}.`] : null; });
    on("langExBye", e => e.missed ? null : ["🌍", "엘리를 대전역에서 배웅했다. Nähdään.", "Saw Elli off at Daejeon Station. Nähdään."]);
    on("election", e => e.win ? ["🗳️", `학생회장에 당선됐다(${e.votes}표).`, `Elected council president (${e.votes} votes).`] : ["🗳️", `학생회 선거에 나가 ${e.votes}표를 받았다.`, `Ran for council and got ${e.votes} votes.`]);
    on("graduate", e => ["🎓", "대강당에서 학위를 받았다.", "Received a degree in the auditorium."]);
    on("volunteerCert", e => ["📜", `봉사 ${e.hours}시간 인증서를 받았다.`, `Got a certificate for ${e.hours} volunteer hours.`]);
    on("cityCase", e => { const c = K.cityCase?.CASES?.[e.case]; return c ? ["🕵️", `시내 사건 해결: ${c[1][0]}.`, `Solved a city case: ${c[1][1]}.`] : null; });
    on("scholarship", e => ["🏅", `장학금 ${Number(e.amt).toLocaleString()}원을 받았다.`, `Received a ₩${Number(e.amt).toLocaleString()} scholarship.`]);
    on("majorPick", e => { const m = K.major?.MAJORS?.[e.id]; return m ? [m[1], `${m[2][0]} 학생이 됐다.`, `Declared ${m[2][1]}.`] : null; });
    on("majorDone", e => { const m = K.major?.MAJORS?.[e.id]; return m ? ["🎓", `${m[2][0]} 캡스톤 발표를 마쳤다.`, `Presented the ${m[2][1]} capstone.`] : null; });
    on("bondLevel", e => e.lv >= 3 ? ["💜", `${wa(nm(e.id))} 절친이 됐다.`, `${nm(e.id)} became a best friend.`] : null);
    on("storyChapter", e => ["🌟", "메인 이야기 한 장을 마쳤다. 편지 한 통이 더 쌓였다.", "Finished a main story chapter. One more letter in the pile."]);
    on("baseball", e => e.win ? ["⚾", `야구장에서 홈팀이 이겼다${e.mate ? `, ${wa(nm(e.mate))} 함께` : ""}.`, `The home team won at the ballpark${e.mate ? ` with ${nm(e.mate)}` : ""}.`] : null);
    on("escapeDone", e => e.out ? ["🗝️", `방탈출 미궁을 빠져나왔다(단서 ${e.clues}개).`, `Escaped the maze (${e.clues} clues).`] : null);
    on("lostDogFound", () => ["🐕", "대전 동네 넷을 돌아 콩이를 찾아 이모 품에 돌려보냈다.", "Searched four Daejeon neighborhoods and brought Kong-i home."]);
    on("cupid", e => e.ok ? ["💘", `${K.specials?.info?.(e.a)?.name || "친구"}, ${K.specials?.info?.(e.b)?.name || "친구"} 둘을 이어 줬다.`, `Matched ${K.specials?.info?.(e.a)?.name || "a friend"} and ${K.specials?.info?.(e.b)?.name || "a friend"}.`] : null);
    on("plantGift", e => ["🌻", `직접 키운 해바라기를 ${K.specials?.info?.(e.id)?.name || "친구"}에게 선물했다.`, `Gave home-grown sunflowers to ${K.specials?.info?.(e.id)?.name || "a friend"}.`]);
    on("gukbapDone", e => ["🍲", e.score >= 3 ? "역전 국밥집 앞에 줄이 섰다. 사장님이 울었다." : "역전 국밥집에 단골이 돌아오기 시작했다.", e.score >= 3 ? "A line formed outside the station soup shop. The owner cried." : "Regulars started coming back to the station soup shop."]);
    on("firstSnow", e => e.late ? ["❄️", "첫눈 약속에 늦었다. 그래도 친구는 기다리고 있었다.", "I was late for the first-snow promise. My friend waited anyway."] : ["❄️", "첫눈 오는 날, 약속한 자리에서 친구를 만났다.", "On the day of the first snow, I met my friend at our spot."]);
    on("rainyPajeon", e => e.id ? ["☔", "비 오는 날 친구와 시장에서 전을 먹었다.", "Had pancakes at the market with a friend on a rainy day."] : null);
    on("snowman", e => ["⛄", "오리연못 앞에 눈사람을 세웠다. 거위가 코를 쪼았다.", "Built a snowman by the duck pond. A goose pecked its nose."]);
    on("arborPlant", e => { const k = K.arborDay?.KINDS?.[e.kind]; return k ? [k[0], `식목일에 노천극장 옆에 ${k[1][0]}를 심었다${e.ids.length ? ", 친구들과 함께" : ""}.`, `Planted a ${k[1][1].toLowerCase()} by the amphitheater on Arbor Day${e.ids.length ? " with friends" : ""}.`] : null; });
    on("arborBloom", e => ["🌸", "내가 심은 나무에 첫 꽃이 피었다.", "The tree I planted bloomed for the first time."]);
    on("yearEnd", e => { const w = K.yearEnd?.WISHES?.[e.wish]; return w ? ["📅", `${e.year}년을 마무리했다. 내년엔 "${w[0]}".`, `Closed out ${e.year}. Next year: "${w[1]}".`] : null; });
    on("dongji", e => ["🥣", e.ids.length ? `동짓날 친구 ${e.ids.length}명에게 팥죽을 샀다. 새알심 개수로 한참 웃었다.` : "동짓날 혼자 팥죽 한 그릇. 그래도 속이 따뜻했다.", e.ids.length ? `Treated ${e.ids.length} friend(s) to solstice porridge. We laughed over rice ball counts.` : "A bowl of solstice porridge alone. Still warmed me up."]);
    on("halloween", e => { const c = K.halloween?.COSTUMES?.[e.costume]; return c ? [c[0], `핼러윈에 ${c[1][0]} 분장을 했다${e.win ? ". 분장 대회 1등!" : "."}${e.pairs?.length ? " 친구와 짝꿍 분장이었다." : ""}`, `Went as ${c[1][1]} for Halloween${e.win ? " and won the contest!" : "."}${e.pairs?.length ? " Matched costumes with a friend." : ""}`] : null; });
    on("hangeul", e => ["🔤", `한글날 우리말 겨루기에서 ${e.score}문제를 맞혔다${e.mate ? ", 친구와 한 팀으로" : ""}.`, `Got ${e.score} right in the Hangeul Day word contest${e.mate ? ", teamed up with a friend" : ""}.`]);
    on("sticks", e => [e.kind === "tteok" ? "🍢" : "🍫", `11월 11일, 친구 ${e.ids.length}명에게 ${e.kind === "tteok" ? "가래떡" : "막대과자"}를 나눠 줬다${e.back ? `. ${e.back}개가 답례로 돌아왔다` : ""}.`, `On November 11 I shared ${e.kind === "tteok" ? "rice cake sticks" : "chocolate sticks"} with ${e.ids.length} friend(s)${e.back ? `, and got ${e.back} back` : ""}.`]);
    on("newYearSun", e => ["🌅", e.ids.length ? `${e.year}년 첫 해를 계족산에서 친구들과 봤다.` : `${e.year}년 첫 해를 계족산에서 혼자 봤다. 그래도 따뜻했다.`, e.ids.length ? `Watched the first sunrise of ${e.year} from Gyejoksan with friends.` : `Watched the first sunrise of ${e.year} from Gyejoksan alone. Still felt warm.`]);
    on("resolution", e => e.done ? ["📝", "새해 다짐을 끝까지 지켰다. 수첩에 동그라미를 크게 쳤다.", "Kept my New Year's resolution to the end. Drew a big circle in the notebook."] : null);
    on("holiday", e => ({ teacher: ["💐", "스승의 날, 고마운 사람에게 카드를 건넸다.", "Gave a thank-you card on Teachers' Day."], chuseok: ["🌕", "추석에 기숙사에 남은 친구들과 송편을 빚었다.", "Made songpyeon with the friends who stayed at the dorm for Chuseok."], xmas: ["🎄", "크리스마스 마니또 선물을 주고받았다.", "Swapped Secret Santa gifts at Christmas."] })[e.id] || null);
    on("seasonWalk", e => { const n = { spring: ["유성 벚꽃길", "the Yuseong cherry blossom road"], summer: ["도안 호숫가 여름밤", "a Doan lakeside summer night"], autumn: ["대청호 단풍길", "the Daecheong Lake autumn trail"], winter: ["은행동 빛 거리", "the Eunhaeng-dong street of lights"] }[e.season]; return n ? ["🌸", `${n[0]}, 친구와 같이 걸었다.`, `Walked ${n[1]} with a friend.`] : null; });
    on("omok", e => e.win && e.wins === 5 ? ["⚫", "족욕장 할아버지에게 다섯 번째로 이겨 바둑알 통을 물려받았다.", "Beat the foot-bath grandpa a fifth time and inherited his stone box."] : e.win && e.wins === 1 ? ["⚫", "유성 족욕장에서 할아버지를 오목으로 처음 이겼다.", "First omok win against the grandpa at the Yuseong foot bath."] : null);
    on("terminalBye", e => ["🧳", e.liked ? "고향 가는 친구를 터미널에서 배웅했다. 간식을 딱 맞혔다." : "고향 가는 친구를 터미널에서 배웅했다.", e.liked ? "Saw a friend off at the terminal. Nailed their favorite snack." : "Saw a friend off at the terminal."]);
    on("sundayFC", e => ["⚽", e.win ? `관평 조기축구 승부차기에서 ${e.me} : ${e.them}로 이겼다. 해장국이 꿀맛.` : `관평 조기축구 승부차기에서 ${e.me} : ${e.them}로 졌다. 해장국은 아저씨들이 샀다.`, e.win ? `Won the Gwanpyeong Sunday shootout ${e.me} : ${e.them}. The soup tasted great.` : `Lost the Gwanpyeong Sunday shootout ${e.me} : ${e.them}. The uncles bought soup.`]);
    on("pickup", e => e.how === "fetch" ? ["🌙", "막차 놓친 친구를 데리러 한밤에 시내까지 갔다.", "Went into town at midnight to pick up a friend who missed the last bus."] : null);
    on("skate", e => e.up && e.lv === 3 ? ["⛸️", "빙상장에서 처음으로 뒤로 미끄러졌다. 벽 잡고 걷던 게 엊그제인데.", "Skated backward for the first time. Feels like yesterday I was hugging the wall."] : e.n === 1 ? ["⛸️", "탄방 빙상장에서 처음 스케이트를 신었다.", "Laced up skates for the first time at the Tanbang rink."] : null);
    on("farm", e => e.act === "harvest" && (K.farm?.state?.harvests || 0) === 1 ? ["🥬", "보문산 아래 텃밭에서 처음으로 내 손으로 기른 채소를 거뒀다.", "Harvested the first vegetables I ever grew, in my plot below Bomunsan."] : null);
    on("arboretum", e => e.first && (e.n === 1 || e.all) ? ["🌷", e.all ? "한밭수목원 사계절 꽃 열두 가지를 다 찍었다." : "한밭수목원에서 처음으로 꽃 사진을 제대로 찍었다.", e.all ? "Photographed all twelve seasonal plants at Hanbat Arboretum." : "Took my first proper flower photo at Hanbat Arboretum."] : null);
    on("rollingPaper", e => ["📜", `종강 날 친구 ${e.n}명이 롤링페이퍼를 써 줬다.`, `On the last day of term, ${e.n} friends wrote me a rolling paper.`]);
    on("hoodParty", e => ["🏮", `${K.transit?.nameOf?.(e.hood) || e.hood} 동네 잔치에 갔다${e.ids.length ? ", 친구들과" : ""}. ${e.dish ? "직접 만든 걸 들고 갔더니 다들 좋아했다." : "골목이 밤늦게까지 시끌벅적했다."}`, `Went to the ${K.transit?.nameOf?.(e.hood) || e.hood} block party${e.ids.length ? " with friends" : ""}. ${e.dish ? "Everyone loved what I made." : "The alley stayed loud until late."}`]);
    on("hoodLevel", e => e.lv === 3 ? ["🏠", `${K.transit?.nameOf?.(e.id) || e.id}, 이제 우리 동네라고 불러도 될 것 같다.`, `${K.transit?.nameOf?.(e.id) || e.id} feels like my own neighborhood now.`] : null);
    on("cheer", e => { const k = K.cheer?.KINDS?.[e.kind], n = K.specials?.info?.(e.id)?.name || "친구", ne = K.specials?.info?.(e.id)?.name || "a friend"; return k ? [k[0], `${n}의 ${k[1][0]}에 응원 갔다${e.flowers ? ", 꽃다발 들고" : ""}.`, `Went to cheer at ${ne}'s ${k[1][1]}${e.flowers ? ", bouquet in hand" : ""}.`] : null; });
    on("interviewResult", e => e.pass ? ["💼", `면접 연습을 도와준 ${K.specials?.info?.(e.id)?.name || "친구"}, 합격 소식을 보냈다.`, `${K.specials?.info?.(e.id)?.name || "A friend"} I coached got the job.`] : null);
    on("sciFest", e => e.star ? ["🧪", "과학 축제 부스에서 아이들 질문에 쉬운 말로 답했다. 설명왕 스티커를 받았다.", "Answered kids' questions in plain words at the science festival. Got an Explainer sticker."] : null);
    on("football", e => e.win && e.chant >= 3 ? ["⚽", "서포터석에서 응원을 다 맞췄고 한밭 유나이티드가 이겼다. 목이 쉬었다.", "Nailed every chant in the supporters' end and Hanbat United won. Lost my voice."] : null);
    on("friendNoteFull", e => ["📒", `${K.specials?.info?.(e.id)?.name || ""} 취향을 다 알게 됐다. 매운맛부터 좋아하는 색까지.`, `Learned everything about ${K.specials?.info?.(e.id)?.name || "a friend"}'s tastes, from spice to favorite color.`]);
    on("potteryPick", e => e.ok && (K.pottery?.state?.made || 0) === 1 ? ["🏺", "가양 공방에서 처음으로 내 손으로 빚은 그릇을 찾아왔다.", "Picked up the first piece I ever threw myself from the Gayang studio."] : null);
    on("observatory", e => e.first && (e.obj === "saturn" || e.n === 1) ? ["🔭", e.obj === "saturn" ? "천문대 망원경으로 토성 고리를 직접 봤다." : "대전시민천문대에서 처음으로 망원경 초점을 맞췄다.", e.obj === "saturn" ? "Saw Saturn's rings with my own eyes at the observatory." : "Focused a telescope for the first time at the Daejeon observatory."] : null);
    on("movie", e => e.n === 1 ? ["🎬", `대전에서 처음 영화를 봤다. 제목은 ${e.title}.`, `First movie in Daejeon: ${e.title}.`] : e.genre === "horror" && e.mate ? ["👻", "친구랑 공포 영화를 봤다. 누가 더 놀랐는지는 비밀.", "Saw a horror movie with a friend. Who jumped more is a secret."] : null);
    on("blood", e => e.n === 1 ? ["🩸", "처음으로 헌혈을 했다. 바늘보다 주스가 더 기억난다.", "Gave blood for the first time. I remember the juice more than the needle."] : null);
    on("barefoot", e => e.concert ? ["🦶", "계족산 황톳길을 맨발로 걷고 숲속 음악회까지 들었다.", "Walked the Gyejoksan clay trail barefoot and caught the forest concert."] : e.n === 1 ? ["🦶", "처음으로 계족산 황톳길을 맨발로 걸었다.", "Walked the Gyejoksan red clay trail barefoot for the first time."] : null);
    on("taste", e => e.all ? ["🍲", "대전의 맛 도장 여덟 개를 다 찍었다. 이제 대전 사람 입맛이다.", "Stamped all eight Daejeon tastes. My palate is local now."] : null);
    on("seollal", e => ["🧧", e.win ? "설날 기숙사 휴게실 윷놀이에서 이겼다. 떡국도 먹었다." : "설날 기숙사 휴게실에서 윷놀이 한 판. 졌지만 떡국은 맛있었다.", e.win ? "Won the New Year yut game in the dorm lounge. Had rice cake soup too." : "A New Year yut game in the dorm lounge. Lost, but the rice cake soup was good."]);
    on("examCare", e => ["🍙", "시험 전날 밤, 밤새는 친구에게 야식을 갖다줬다.", "On an exam eve I brought a snack to a friend pulling an all-nighter."]);
    on("rainbow", e => ["🌈", e.id ? "비 갠 하늘에 뜬 무지개를 찍어 친구에게 보냈다." : "비 갠 하늘에 뜬 무지개를 찍었다.", e.id ? "Photographed a rainbow after the rain and sent it to a friend." : "Photographed a rainbow after the rain."]);
    on("doubleBook", e => e.pick === "both" ? ["📆", e.mood === "intro" ? "약속이 겹친 두 친구를 한자리에 불러 서로 소개해 줬다." : e.mood === "awkward" ? "약속이 겹쳐 셋이 만났다. 조금 어색했다." : "약속이 겹쳐 셋이 만났는데 오히려 더 신났다.", e.mood === "intro" ? "Two friends double-booked me, so I introduced them." : e.mood === "awkward" ? "Double-booked, so the three of us met. A little awkward." : "Double-booked, so the three of us met. Even more fun."] : null);
    on("homeDinner", e => ["🍚", e.liked ? "친구네 집에서 저녁을 먹고 친구가 하고 싶던 일까지 같이 했다." : "친구네 집에서 저녁을 먹었다. 반찬이 열두 가지였다.", e.liked ? "Had dinner at a friend's home and did just what they wanted after." : "Had dinner at a friend's home. Twelve side dishes."]);
    on("zeroFest", e => e.midnight ? ["🎆", "대전 0시 축제에서 자정 카운트다운을 같이 외쳤다.", "Counted down to midnight at the Daejeon Midnight Festival."] : ["🕛", "대전 0시 축제의 과거, 현재, 미래 거리를 걸었다.", "Walked the past, present and future streets of the Daejeon Midnight Festival."]);
    on("roboPilot", e => e.done ? ["📦", "송촌 시범 단지에 배송 로봇이 세 집 배달을 마쳤다. 주민들이 송이라고 이름을 지어 줬다.", "The delivery robot finished three homes at the Songchon pilot complex. Residents named it Songi."] : null);
    on("intern", e => e.stage === "interview" && e.ok ? ["🤖", "관평 로봇 회사 인턴 면접에 붙었다.", "Passed the interview at the Gwanpyeong robotics startup."] : e.stage === "demo" ? ["🎤", e.ok ? "데모데이 발표를 마치고 다음 여름 자리를 약속받았다." : "데모데이 발표를 마쳤다. 떨렸지만 끝까지 했다.", e.ok ? "Finished the demo day pitch and was promised a seat next summer." : "Finished the demo day pitch. Nervous, but I saw it through."] : null);
    on("uamTour", e => e.ok ? ["🏯", "가양 우암사적공원에서 방문객들에게 남간정사와 장판각을 안내했다.", "Guided visitors around Namganjeongsa and Jangpangak at Uam Historic Park."] : null);
    on("brush", e => ["🖌️", e.gift ? "송촌 붓글씨 교실에서 쓴 석 자를 친구에게 선물했다." : "송촌 붓글씨 교실에서 석 자를 썼다. 먹 냄새가 옷에 뱄다.", e.gift ? "Gave a friend the three characters I brushed at the Songchon class." : "Brushed three characters at the Songchon class. My clothes smell of ink."]);
    on("busBuddy", e => e.done ? ["🚌", e.warm >= 4 ? "버스에서 만난 윤서가 시험에 붙었다. 책갈피를 선물로 받았다." : "버스에서 만난 윤서가 시험에 붙었다는 문자를 보냈다.", e.warm >= 4 ? "Yunseo from the bus passed their exam and gave me a bookmark." : "Yunseo from the bus texted that they passed."] : null);
    on("muralDone", e => ["🎨", e.ids.length ? "친구들과 언덕 골목 벽화를 다시 칠했다. 손자국이 어딘가에 남았다." : "언덕 골목 벽화를 주민들과 다시 칠했다.", e.ids.length ? "Repainted the hillside alley mural with friends. Our handprints are on there somewhere." : "Repainted the hillside alley mural with the neighbors."]);
    on("otterDone", e => ["🦦", `갑천 수달 가족 ${e.count}마리를 세고, 굴 근처 산책로 불빛을 낮추게 했다.`, `Counted a family of ${e.count} otters in the Gapcheon and got the path lights near the den dimmed.`]);
    on("storyMap", e => e.n === 16 ? ["📒", "시내 이야기 열여섯. 대전 어느 동네에 가도 아는 얼굴이 있다.", "Sixteen city stories. Every district in Daejeon has a face I know now."] : null);
    on("concertDone", e => ["🎻", e.ids.length ? "도안 호숫가에서 이웃 넷이 첫 음악회를 열었다. 친구들과 돗자리에 앉아 손뼉을 쳤다." : "도안 호숫가에서 이웃 넷이 첫 음악회를 열었다. 탬버린이 한 박자 늦었다.", e.ids.length ? "Four neighbors held their first concert by the Doan lake. My friends and I clapped along from a picnic mat." : "Four neighbors held their first concert by the Doan lake. The tambourine was a beat late."]);
    on("auctionDone", () => ["🍎", "노은 새벽 경매장에서 처음으로 손가락으로 값을 불렀다. 정 사장님 가게에 내가 받은 사과가 놓였다.", "Bid with my fingers for the first time at the Noeun dawn auction. Mr. Jeong's shop is selling apples I won."]);
    on("recipeDone", e => ["📓", e.ids.length ? "최 할머니의 젖은 공책을 새로 쓰고, 친구들과 골목 어르신들께 반찬을 돌렸다." : "최 할머니의 젖은 공책을 새로 쓰고, 골목 어르신들께 반찬을 돌렸다.", e.ids.length ? "Rewrote Grandma Choi's soaked notebook and delivered side dishes to the alley elders with friends." : "Rewrote Grandma Choi's soaked notebook and delivered side dishes to the alley elders."]);
    on("puffDone", e => ["🍿", e.ids.length ? "유성 장날, 친구들과 다 같이 '뻥이요!'를 외쳤다. 박 할아버지 기계가 새 주인을 만났다." : "유성 장날, 박 할아버지의 뻥튀기 기계가 떡집 막내딸에게 갔다. 첫 봉지는 내 차지.", e.ids.length ? "Yuseong market day: we all shouted \"Pop coming!\" together. Grandpa Park's machine found a new owner." : "Yuseong market day: Grandpa Park's puffing machine went to the rice-cake shop's daughter. The first bag was mine."]);
    on("familyShop", e => { const sh = K.familyShop?.SHOPS?.[e.kind]; const n = K.specials?.info?.(e.id)?.name || e.id; return sh ? [sh[0], `주말에 ${n}네 ${sh[1][0]} 일을 도왔다. 친구 어머니가 덤을 싸 주셨다.`, `Helped out at ${n}'s family ${sh[1][1].toLowerCase()} on the weekend. Their mom packed me a treat.`] : null; });
    on("diaryDone", e => ["📔", `교환일기 한 권이 다 찼다. 같이 쓴 사람은 ${K.specials?.info?.(e.id)?.name || e.id}. 마지막 쪽에 둘 다 '다음 권'이라고 적었다.`, `Filled an exchange diary with ${K.specials?.info?.(e.id)?.name || e.id}. We both wrote "next volume" on the last page.`]);
    on("underMall", e => e.n === 1 ? ["🧭", "지하상가에서 길 잃은 사람을 출구까지 데려다줬다. 표지판 번호를 처음으로 제대로 봤다.", "Led someone lost in the underground mall to their exit. First time I actually read the exit signs."] : e.n === 10 ? ["🧭", "지하상가 길 안내 열 번째. 이제 눈 감고도 출구를 찾는다.", "My tenth underground mall rescue. I could find the exits with my eyes closed now."] : null);
    on("storytimeDone", e => ["🧸", e.score >= 2 ? "관평 작은도서관에서 아이들에게 그림책을 읽어 줬다. 다 같이 '부엉' 하고 울었다." : "관평 작은도서관에서 그림책을 끝까지 읽어 줬다. 크레파스 그림을 받았다.", e.score >= 2 ? "Read a picture book to the kids at the Gwanpyeong little library. We all hooted together." : "Read a picture book all the way through at the Gwanpyeong little library. Got a crayon drawing."]);
    on("studioDone", () => ["🏺", "내 그릇을 걸고 연 작은 전시회 덕분에 가양 공방이 계속 문을 연다.", "The little show of my pieces kept the Gayang pottery studio open."]);
    on("bookshopDone", e => ["📚", e.saved ? "낭독의 밤 덕분에 은행동 헌책방이 1년 더 문을 연다." : "은행동 헌책방이 골목 안 작은 자리로 옮겨 이어 간다.", e.saved ? "Thanks to the reading night, the Eunhaeng-dong bookshop stays open another year." : "The Eunhaeng-dong bookshop moved to a small spot down the alley and carries on."]);
    on("kimjang", e => ["🥬", e.miss ? "노은 시장에서 박 할머니와 김치를 담갔다. 고무장갑이 빨개졌다." : "노은 시장 박 할머니에게 손맛을 인정받았다.", e.miss ? "Made kimchi with Grandma Park at Noeun market. The rubber gloves turned red." : "Grandma Park at Noeun market approved of my hands."]);
    on("parentsVisit", e => ["👪", e.full ? "부모님 대전 나들이를 하나도 빠짐없이 챙겨 드렸다." : "부모님이 대전에 다녀가셨다.", e.full ? "Showed my parents everything they wanted in Daejeon." : "My parents visited Daejeon."]);
    on("citizenParty", () => ["🏙️", "대전역 사장님들이 잔치를 열어 명예 대전 시민증을 주었다.", "The station shop owners threw a party and made me an honorary Daejeon citizen."]);
    on("lettersDone", () => ["✉️", "다리 밑 편지 넷을 찾아 졸업생에게 돌려주었다.", "Found the four bridge letters and returned them to a graduate."]);
    on("photoBooth", e => e.best ? ["🎞️", "둔산 사진관에서 인생 네 컷이 나왔다.", "Got the photo strip of the year at the Dunsan booth."] : null);
    on("bffTrip", e => ["💛", `절친과 하루 놀러 가서 사진을 찍었다(${K.specials?.info?.(e.id)?.name || e.id}).`, `Spent a day out with best friend ${K.specials?.info?.(e.id)?.name || e.id} and took a photo.`]);
    on("cityRace", e => e.win && !e.taxi ? ["🏁", "대중교통만으로 한결보다 먼저 시내에 도착했다.", "Beat Hangyeol across town on public transit alone."] : null);
    on("busDriverDone", () => ["🚌", "오 기사님의 마지막 운행에 롤링페이퍼를 건넸다.", "Gave Driver Oh a rolling paper on his last shift."]);
    on("lastBus", e => e.how === "crash" ? ["🏠", "막차를 놓쳐 이사 간 친구 집에서 하룻밤 잤다.", "Missed the last bus and crashed at a friend's new place."] : null);
    on("filmDone", e => ["🎞️", "서른 해 묵은 필름을 현상해 그때와 지금 앨범을 만들어 드렸다.", "Developed a thirty-year-old film and made a then-and-now album."]);
    on("bakery", e => e.cake ? ["🍓", "은행동 달빛제과에서 딸기 시루 케이크를 샀다.", "Got the strawberry layer cake at Dalbit Bakery."] : null);
    on("karaoke", e => e.score >= 90 && e.fave?.length ? ["🎤", `노래방에서 ${e.score}점, 친구들이 떼창했다.`, `Scored ${e.score} at karaoke while friends sang along.`] : null);
    on("hike", e => e.ok ? ["⛰️", `보문산성 정상에 올랐다(${e.min}분).`, `Reached Bomunsan Fortress summit (${e.min} min).`] : null);
    on("fleaMarket", e => e.sold >= 4 ? ["🧺", `호수공원 플리마켓에서 ${e.sold}개를 팔았다.`, `Sold ${e.sold} items at the lake park flea market.`] : null);
    on("runDone", e => e.medal === 2 && e.pb ? ["🏃", "러닝 코스에서 금메달 기록을 세웠다.", "Set a gold-medal record on a running route."] : null);
    on("housewarm", e => ["🏠", `${K.specials?.info?.(e.id)?.name || "친구"}의 새집 집들이에 갔다.`, `Went to ${K.specials?.info?.(e.id)?.name || "a friend"}'s housewarming.`]);
    on("moving", e => ["📦", `${K.specials?.info?.(e.id)?.name || "친구"}의 이사를 도왔다. 상자 위에서 짜장면을 먹었다.`, `Helped ${K.specials?.info?.(e.id)?.name || "a friend"} move. Jjajangmyeon on a box.`]);
    on("hackathon", e => e.rank <= 3 ? ["💻", `해커톤 ${["", "대상", "최우수상", "우수상"][e.rank]}! 밤새 만든 것이 상을 받았다.`, `Hackathon ${["", "grand prize", "excellence award", "merit award"][e.rank]}! The all-nighter paid off.`] : null);
    on("cook", e => e.first && e.q === 3 ? ["🍳", "처음 만든 요리를 별 셋으로 성공했다.", "Nailed a new recipe on the first try, three stars."] : null);
    on("goldenBell", e => e.bell ? ["🔔", "대강당에서 골든벨을 울렸다.", "Rang the Golden Bell in the auditorium."] : null);
    on("teamProject", e => /^A/.test(e.grade || "") ? ["👥", `팀 프로젝트 ${e.grade}.`, `Team project: ${e.grade}.`] : null);

    let dialog = null;
    const css = el("style");
    css.textContent = "#scrapbook{width:min(460px,94vw);max-height:86vh;overflow:auto;border:0;border-radius:16px;padding:14px;background:#fbf6ec;color:#3a2f22}#scrapbook h2{margin:0 0 8px}#scrapbook .pg{display:flex;gap:10px;align-items:flex-start;background:#fff;border-radius:10px;padding:8px 10px;margin:6px 0;box-shadow:0 1px 3px #0002;transform:rotate(var(--r))}#scrapbook .pg .ic{font-size:24px}#scrapbook .pg small{color:#8a7a66;display:block}#scrapbook button{font:inherit;color:#3a2f22!important;padding:6px 12px;border-radius:9px;border:1px solid #c9b79a;background:#fff;cursor:pointer;margin-top:8px}";
    document.head.append(css);
    function open() {
      if (!dialog) { dialog = el("dialog"); dialog.id = "scrapbook"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const parts = [el("h2", null, L("📔 추억 앨범", "📔 Scrapbook"))];
      if (!S.pages.length) parts.push(el("p", null, L("아직 빈 앨범이에요. MT, 리그 경기, 기차 여행, 배웅 같은 순간이 여기 남아요.", "Still empty. Moments like MT, league wins, train trips and goodbyes land here.")));
      S.pages.slice().reverse().forEach((p, i) => { const d = el("div", "pg"); d.style.setProperty("--r", `${(i % 3 - 1) * 0.6}deg`); const t = el("div"); t.append(el("small", null, p.d), el("span", null, L(p.ko, p.en))); d.append(el("span", "ic", p.ic), t); parts.push(d); });
      const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.onclick = () => dialog.close(); parts.push(c);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.scrapbook = { open, add, list: () => S.pages.slice(), get state() { return S; } };
  });
})();
