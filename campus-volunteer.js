/* campus-volunteer.js: 🤲 대전 시내 봉사 활동. 하루 한 곳, 오늘의 봉사처가 목표판에 뜬다.
   - 봉사처 8곳은 시내 동네(transit places)에 있다. 그 동네(반경 260m)에 내리면 목표판 줄로 봉사를 시작한다.
   - 두 장면마다 할 일을 고르면(능력치 수준이 높을수록 잘 됨) 봉사 시간 2~4시간, XP, 능력치 경험이 쌓인다. 게임 시각 3시간 흐름.
   - 같은 곳에 자주 가면 담당 선생님(지어낸 인물)이 알아보고 대사가 바뀐다(1, 3, 5번째).
   - 우정 1단계 이상 친구 한 명과 같이 갈 수 있다(우정 +3). 봉사 시간 10, 30, 60시간마다 봉사 인증서(XP).
   이벤트 volunteer {id, hours, mate, total}, volunteerCert {hours}
   - addHours(h, why): 다른 봉사 모듈이 봉사 시간만 더한다(인증서는 같이).
   API: KRPG.volunteer = {open(), today(), start(mate), pick(i), addHours(h, why), state}  저장 "kaist.volunteer.v1"  끄기 ?volunteer=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]volunteer=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.volunteer.v1", CERTS = [10, 30, 60];
  let S = { day: -1, cur: null, hours: 0, n: 0, at: {}, cert: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  // [id, 동네, 아이콘, 이름, 담당, 두 장면[설명, [선택지, 능력치, 기본점]]]
  const SITES = [
    ["coal", "daedeok-songchon", "🧱", ["연탄 나눔", "Coal Briquette Drive"], ["오 반장님", "Foreman Oh"],
      [[["언덕 위 골목 끝 집까지 연탄 200장. 리어카는 하나뿐이다.", "Two hundred briquettes to the house at the top of the alley. One cart."],
        [[["한 줄로 서서 손에서 손으로 넘긴다", "Form a line and pass them hand to hand"], "cha", 2], [["리어카를 끌고 비탈을 오른다", "Haul the cart up the slope"], "str", 3], [["몇 번 나르면 끝나는지 셈해 동선을 짠다", "Count the trips and plan the route"], "int", 2]]],
       [["창고에 다 쌓았더니 할머니가 귤을 한 봉지 내미신다.", "Once they're all stacked, the grandmother holds out a bag of tangerines."],
        [[["손사래 치다가 결국 하나 까 먹는다", "Wave it off, then eat one anyway"], "cha", 2], [["남은 연탄 자리를 반듯하게 정리한다", "Square up the stack neatly"], "art", 2], [["다음 주 올 집 목록을 같이 확인한다", "Check next week's list together"], "int", 2]]]]],
    ["shelter", "doan-gwanjeo", "🐕", ["유기견 보호소 산책", "Animal Shelter Walks"], ["한 선생님", "Teacher Han"],
      [[["산책 줄을 보자마자 다섯 마리가 동시에 짖는다.", "Five dogs start barking the moment they see the leashes."],
        [[["가장 큰 녀석부터 차분히 데리고 나간다", "Calmly take the biggest one out first"], "str", 3], [["낮은 목소리로 이름을 하나씩 불러 준다", "Call each name in a low voice"], "cha", 3], [["겁 많은 아이의 산책 기록을 살핀다", "Read the timid one's walk log"], "int", 2]]],
       [["입양 홍보 사진을 찍는 날이다. 다들 카메라를 보지 않는다.", "It's adoption photo day. Nobody will look at the camera."],
        [[["간식 소리로 시선을 끈다", "Rustle a treat bag"], "cha", 2], [["역광을 피해 자리를 옮겨 찍는다", "Move out of the backlight and shoot"], "art", 3], [["소개 글을 짧고 다정하게 쓴다", "Write a short, warm profile"], "art", 2]]]]],
    ["phone", "wolpyeong-galma", "📱", ["어르신 스마트폰 교실", "Seniors' Smartphone Class"], ["박 복지사님", "Social Worker Park"],
      [[["오늘 주제는 영상 통화. 할아버지 한 분이 화면을 거꾸로 들고 계신다.", "Today's topic is video calls. One grandfather is holding his phone upside down."],
        [[["천천히 한 단계씩 같이 눌러 본다", "Press through it together, one step at a time"], "cha", 3], [["큰 글씨 순서표를 그려 드린다", "Draw a big-print step card"], "art", 2], [["글자 크기 설정부터 바꿔 드린다", "Start by enlarging the font"], "int", 3]]],
       [["손주에게 첫 영상 통화가 연결됐다. 교실이 박수로 가득하다.", "The first video call to a grandchild connects. The room applauds."],
        [[["사진 보내는 법까지 알려 드린다", "Show how to send photos too"], "int", 2], [["사기 문자 구별법을 짧게 덧붙인다", "Add a quick tip on spotting scam texts"], "int", 3], [["단체 사진을 찍어 드린다", "Take a group photo"], "art", 2]]]]],
    ["science", "junggu-south", "🧪", ["아동센터 과학 교실", "Kids' Science Class"], ["최 센터장님", "Director Choi"],
      [[["오늘은 페트병 로켓. 아이들 열 명이 벌써 물을 쏟았다.", "Bottle rockets today. Ten kids have already spilled the water."],
        [[["발사 각도를 같이 재 본다", "Measure launch angles together"], "int", 3], [["날개 모양 그리기 대회를 연다", "Hold a fin design contest"], "art", 3], [["펌프질은 형이 맡는다", "Take over the pumping"], "str", 2]]],
       [["한 아이가 '로켓은 왜 떨어져요?' 하고 묻는다.", "A kid asks, 'Why do rockets fall down?'"],
        [[["공을 던지며 중력 이야기를 한다", "Toss a ball and talk about gravity"], "int", 3], [["'형도 맨날 떨어져' 하고 웃긴다", "Joke that you fall down all the time too"], "cha", 2], [["다음 시간에 낙하산을 만들자고 약속한다", "Promise to build parachutes next time"], "cha", 2]]]]],
    ["meals", "daeheung-eunhaeng-seonhwa", "🍚", ["무료 급식소 배식", "Free Meal Kitchen"], ["김 실장님", "Manager Kim"],
      [[["점심 줄이 길다. 국이 식기 전에 나가야 한다.", "The lunch line is long. The soup has to go out before it cools."],
        [[["국솥 앞을 맡아 쉬지 않고 푼다", "Take the soup pot and ladle nonstop"], "str", 3], [["줄 선 분들께 먼저 물을 돌린다", "Hand out water down the line first"], "cha", 2], [["배식 순서를 바꿔 줄을 두 줄로 나눈다", "Split the line in two"], "int", 3]]],
       [["설거지 산이 남았다. 오늘 함께한 봉사자들이 지쳐 보인다.", "A mountain of dishes remains. The other volunteers look worn out."],
        [[["노래를 틀고 박자 맞춰 닦는다", "Put on music and scrub to the beat"], "cha", 3], [["무거운 통부터 나른다", "Carry the heavy tubs first"], "str", 2], [["그릇을 크기별로 모아 쌓는다", "Stack the bowls by size"], "int", 2]]]]],
    ["river", "doryong-sinseong", "🏞️", ["갑천 정화 활동", "Gapcheon River Cleanup"], ["정 대장님", "Captain Jeong"],
      [[["물가 갈대숲에 비닐이 잔뜩 걸려 있다.", "Plastic bags are tangled all through the reeds."],
        [[["장화 신고 물가로 들어간다", "Pull on boots and wade in"], "str", 3], [["분리수거 칸을 나눠 정리한다", "Set up sorting bins"], "int", 2], [["산책하던 분들께 같이 하자고 권한다", "Invite passersby to join"], "cha", 3]]],
       [["다 모으니 쓰레기 자루가 스무 개. 기념 사진을 남기자고 한다.", "Twenty full bags. Someone suggests a photo."],
        [[["자루로 하트 모양을 만든다", "Arrange the bags into a heart"], "art", 3], [["무게를 달아 기록지에 적는다", "Weigh them and log it"], "int", 2], [["다 같이 하이파이브", "High-fives all around"], "cha", 2]]]]],
    ["braille", "dunsan-tanbang", "📚", ["점자 도서관 낭독 녹음", "Audio Book Recording"], ["윤 사서님", "Librarian Yoon"],
      [[["오늘 읽을 책은 모험 소설. 첫 장부터 인물이 열 명 나온다.", "Today's book is an adventure novel. Ten characters in chapter one."],
        [[["인물마다 목소리를 다르게 낸다", "Give each character a voice"], "art", 3], [["또박또박 천천히 읽는다", "Read slowly and clearly"], "cha", 2], [["인물 관계도를 먼저 그려 둔다", "Sketch a character map first"], "int", 3]]],
       [["녹음을 들어 보니 중간에 배에서 꼬르륵 소리가 들어갔다.", "On playback, your stomach growls halfway through."],
        [[["그 대목만 다시 녹음한다", "Re-record just that part"], "int", 2], [["사서님과 한참 웃고 넘어간다", "Laugh it off with the librarian"], "cha", 2], [["간식 먹고 다음 장까지 읽는다", "Grab a snack and read the next chapter"], "str", 2]]]]],
    ["market", "station-market", "🛒", ["시장 장보기 도우미", "Market Shopping Helper"], ["이 사장님", "Owner Lee"],
      [[["홀로 사시는 어르신들 장보기 목록 일곱 장. 시장은 넓다.", "Seven shopping lists for seniors living alone. The market is huge."],
        [[["가게 순서대로 지도를 그린다", "Map the shops in order"], "int", 3], [["무거운 쌀부터 들고 다닌다", "Carry the heavy rice first"], "str", 3], [["상인분들께 덤을 부탁해 본다", "Ask the vendors for a little extra"], "cha", 3]]],
       [["배달을 마치자 한 할머니가 집에 들어와 차 한 잔 하라신다.", "After delivery, a grandmother invites you in for tea."],
        [[["옛날 시장 이야기를 듣는다", "Listen to stories of the old market"], "cha", 3], [["고장 난 형광등을 갈아 드린다", "Change her broken light bulb"], "str", 2], [["달력에 다음 장보기 날을 적어 드린다", "Mark the next shopping day on her calendar"], "art", 2]]]]]
  ];
  const GREET = [
    ["처음 왔어요? 장갑부터 끼고 시작해요.", "First time? Gloves on, let's start."],
    ["또 왔네! 이제 얼굴 알아요.", "Back again! I know your face now."],
    ["우리 단골 봉사자 왔다. 오늘도 든든하네.", "Our regular is here. I feel better already."],
    ["이제 우리 식구지. 오늘은 새로 온 분 좀 챙겨 줘요.", "You're family now. Look after the newcomer today, would you?"]
  ];
  const greetIdx = n => n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0;
  const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const jong = w => { const c = (w || "").trim().slice(-1).charCodeAt(0) - 0xac00; return c >= 0 && c <= 11171 ? c % 28 : -1; };
  const wa = w => w + (jong(w) > 0 ? "과" : jong(w) === 0 ? "와" : "와(과)");
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const lv = k => K.skills?.statLv?.(k) || 0;
    const today = () => { const m = /[?&]volsite=([a-z]+)/.exec(location.search); return SITES.find(s => s[0] === m?.[1]) || SITES[hash("vol" + day()) % SITES.length]; };
    const placeName = s => K.transit?.nameOf?.(s[1]) || s[1];
    const near = s => { const q = (K.transit?.places?.() || []).find(p => p.id === s[1]), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    function start(mate) {
      if (S.cur || S.day === day()) return false;
      const s = today(); if (!near(s)) return false;
      if (mate && (K.bonds?.level?.(mate) || 0) < 1) mate = null;
      S.cur = { id: s[0], i: 0, pts: 0, mate: mate || null }; S.day = day(); save(); return true;
    }
    function pick(i) {
      const c = S.cur; if (!c) return null; const s = SITES.find(x => x[0] === c.id); const o = s?.[5][c.i]?.[1][i]; if (!o) return null;
      const pts = o[2] + Math.min(3, lv(o[1])); c.pts += pts; c.i++; save();
      K.skills?.gain?.(o[1], 3);
      if (c.i < 2) return { pts };
      const hours = c.pts >= 10 ? 4 : c.pts >= 7 ? 3 : 2, mate = c.mate;
      S.cur = null; S.last = { id: c.id, mate, day: day() }; S.n++; S.hours += hours; S.at[c.id] = (S.at[c.id] || 0) + 1; save();
      K.clock?.advance?.(180);
      const xp = 30 + hours * 15;
      K.rpg?.addXP?.(xp, L("봉사 활동", "Volunteering"));
      if (mate) K.bonds?.add?.(mate, 3, "volunteer");
      K.emit("volunteer", { id: c.id, hours, mate, total: S.hours });
      const cert = certs();
      return { pts, end: { hours, mate, xp, cert, site: s } };
    }
    function certs() {
      let cert = null;
      while (S.cert < CERTS.length && S.hours >= CERTS[S.cert]) {
        cert = CERTS[S.cert++]; save();
        K.rpg?.addXP?.(cert * 5, L("봉사 인증서", "Volunteer certificate"));
        K.emit("volunteerCert", { hours: cert });
      }
      return cert;
    }
    // 다른 모듈의 봉사(연탄 나눔 등)도 봉사 시간으로 친다. volunteer 이벤트는 내지 않는다(학기 점수 겹침 막기).
    function addHours(h, why) { if (!(h > 0)) return null; S.hours += h; S.other = (S.other || 0) + h; save(); return { total: S.hours, cert: certs(), why }; }

    let dialog = null;
    const css = el("style");
    css.textContent = "#volunteer .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#volunteer .say{white-space:pre-line;background:#1f2a14;border:1px solid #5d7a32;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#volunteer .opts{display:flex;flex-direction:column;gap:6px}#volunteer .opts button{text-align:left}#volunteer button{color:#eef2ff!important}#volunteer .big{font-size:40px;text-align:center}#volunteer .pick.on{outline:2px solid #f2cc8f}";
    document.head.append(css);
    function frame(parts, lock) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "volunteer"; dialog.addEventListener("click", e => { if (e.target === dialog && !S.cur) dialog.close(); }); dialog.addEventListener("cancel", e => { if (S.cur) e.preventDefault(); }); document.body.append(dialog); }
      if (!lock) { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function scene(msg) {
      const c = S.cur; if (!c) return; const s = SITES.find(x => x[0] === c.id), sc = s[5][c.i];
      const parts = [el("h2", null, `${s[2]} ${P(s[3])} ${c.i + 1}/2`), el("p", "sub", L(`손발 점수 ${c.pts}${c.mate ? `, ${emo(c.mate)} ${wa(nm(c.mate))} 함께` : ""}`, `Teamwork ${c.pts}${c.mate ? `, with ${nm(c.mate)}` : ""}`))];
      if (msg) parts.push(el("p", null, msg));
      if (c.i === 0) parts.push(el("div", "say", `${P(s[4])}: "${P(GREET[greetIdx(S.at[c.id] || 0)])}"`));
      parts.push(el("div", "say", P(sc[0])));
      const box = el("div", "opts");
      sc[1].forEach((o, i) => { const b = btn(P(o[0]), () => { const r = pick(i); if (!r) return; if (!r.end) return scene(L(`손발 +${r.pts}!`, `Teamwork +${r.pts}!`)); done(r.end); }); b.dataset.opt = i; box.append(b); });
      parts.push(box); frame(parts, true);
    }
    function done(e) {
      const s = e.site, parts = [el("div", "big", s[2]), el("h2", null, L(`봉사 ${e.hours}시간 완료!`, `${e.hours} volunteer hours logged!`))];
      parts.push(el("div", "say", `${P(s[4])}: ` + (e.hours >= 4 ? L('"오늘 정말 큰일 했어요. 또 와요!"', '"You did a huge job today. Come again!"') : e.hours >= 3 ? L('"덕분에 일찍 끝났네요. 고마워요."', '"We finished early thanks to you."') : L('"처음엔 다 그래요. 와 준 게 제일 고마워요."', '"Everyone starts somewhere. Thanks for showing up."'))));
      if (e.mate) parts.push(el("div", "say", `${emo(e.mate)} ${nm(e.mate)}: ` + L('"생각보다 힘들었는데 기분은 좋다. 다음에 또 같이 오자."', '"Harder than I thought, but it feels good. Let\'s come again."')));
      parts.push(el("p", "sub", L(`XP +${e.xp}, 누적 봉사 ${S.hours}시간${e.mate ? ", 우정 +3" : ""}`, `+${e.xp} XP, ${S.hours} hours total${e.mate ? ", +3 friendship" : ""}`)));
      if (e.cert) parts.push(el("p", null, L(`📜 봉사 인증서를 받았어요: 누적 ${e.cert}시간! XP +${e.cert * 5}`, `📜 Volunteer certificate for ${e.cert} hours! +${e.cert * 5} XP`)));
      frame(parts);
    }
    function open() {
      if (S.cur) return scene();
      const s = today(), parts = [el("h2", null, L("🤲 오늘의 봉사", "🤲 Today's Volunteering"))];
      parts.push(el("p", null, `${s[2]} ${P(s[3])}, ${placeName(s)}`));
      parts.push(el("p", "sub", L(`누적 봉사 ${S.hours}시간, ${S.n}번. 다음 인증서까지 ${S.cert < CERTS.length ? CERTS[S.cert] - S.hours : 0}시간`, `${S.hours} hours over ${S.n} visits. ${S.cert < CERTS.length ? CERTS[S.cert] - S.hours : 0} hours to the next certificate`)));
      if (S.day === day()) { parts.push(el("p", null, L("오늘 봉사는 마쳤어요. 내일은 다른 곳이 기다려요.", "You've volunteered today. Somewhere new tomorrow."))); return frame(parts); }
      if (!near(s)) {
        parts.push(el("p", null, L(`${placeName(s)} 쪽으로 버스를 타고 가면 시작할 수 있어요. 게임 시각으로 3시간 걸려요.`, `Take a bus to ${placeName(s)} to start. It takes 3 hours of game time.`)));
        if (K.transit?.open) { const r = el("div", "row"); r.append(btn(L("🚌 버스 정류장 안내", "🚌 Bus info"), () => { dialog.close(); K.transit.open(); })); parts.push(r); }
        return frame(parts);
      }
      const fs = (K.specials?.list?.() || []).filter(x => x.met && !K.abroad?.away?.(x.id) && (K.bonds?.level?.(x.id) || 0) >= 1).map(x => x.id);
      let mate = null;
      if (fs.length) { const box = el("div", "opts"); parts.push(el("p", "sub", L("같이 할 친구(골라도, 안 골라도 돼요)", "Bring a friend (optional)"))); for (const id of fs.slice(0, 6)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { mate = mate === id ? null : id; box.querySelectorAll(".pick").forEach(x => x.classList.toggle("on", x.dataset.mate === mate)); }); b.className = "pick"; b.dataset.mate = id; box.append(b); } parts.push(box); }
      const r = el("div", "row"), go = btn(L("봉사 시작", "Start volunteering"), () => { if (start(mate)) scene(); else open(); }); go.id = "vol-go"; r.append(go); parts.push(r);
      frame(parts);
    }
    K.on("busRide", e => { const s = today(); if (e?.to === s[1] && S.day !== day()) setTimeout(() => K.toast?.(s[2] + " " + L(`오늘의 봉사처 근처예요: ${P(s[3])}. 목표판에서 시작해요.`, `Today's volunteer spot is nearby: ${P(s[3])}. Start from the goals panel.`)), 1800); });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.day === day() && !S.cur) return null;
      const s = today(), here = near(s);
      return { later: !(here || S.cur), ic: "🤲", color: "#8fb35a", t: L("오늘의 봉사", "Today's volunteering"), m: here || S.cur ? L(`${P(s[3])}, 지금 시작할 수 있어요`, `${P(s[3])}, ready to start`) : L(`${P(s[3])}, ${placeName(s)}`, `${P(s[3])} in ${placeName(s)}`), go: () => open() };
    });
    const siteOn = d => { const s = SITES[hash("vol" + d) % SITES.length]; return { id: s[0], ic: s[2], n: s[3], place: s[1] }; };
    K.volunteer = { open, siteOn, addHours, today: () => ({ id: today()[0], place: today()[1] }), start, pick, SITES, get state() { return S; } };
  });
})();
