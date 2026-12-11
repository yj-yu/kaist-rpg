/* campus-chatter.js: 지나가는 사람에게 말 걸기. 관악 RPG의 npc-mind(지나가는 NPC 한마디)를 KRPG 보행자(K.combat.pedestrians)에 맞춰 다시 만든 것.
   - 보행자 2.4m 안에서 E: 그 사람이 잠깐 멈춰 이쪽을 보고(combat.js의 person.chat), 머리 위에 말풍선.
   - 한마디는 역할(학생, 연구원, 방문객, 산책객), 시간대, 가까운 건물 종류에 따라 고른다. 가끔 소문: 못 만난 특수 인물 힌트, 열린 축제, 이번 주 보물찾기.
   - 하루에 새 사람 10명까지 한 명당 5 XP. 이벤트 "pedTalk"(오늘의 챌린지에서 센다).
   - 싸우는 중이거나 화난 사람, 쓰러진 사람, 운전자는 말을 받지 않는다.
   저장 localStorage "kaist.chatter.v1" {day, met:[번호], total}
   API: KRPG.chatter = { near(), talk(), state }  끄기: ?chatter=0 */
(function () {
  "use strict";
  if (/[?&]chatter=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.chatter.v1", REACH = 2.4, DAILY = 10, XP = 5;
  let S = { day: "", met: [], total: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && typeof s === "object" && Array.isArray(s.met)) S = { ...S, ...s }; } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
  const pick = a => a[Math.floor(Math.random() * a.length)];

  // 한마디 묶음. role: 역할 이름(한국어)으로 고른다. 비어 있으면 누구나.
  const BY_ROLE = {
    "학생": [
      ["이번 주 과제가 세 개인데 마감이 다 같은 날이야. 이건 우연이 아니라고 봐.", "Three assignments this week, all due the same day. I refuse to believe that's a coincidence."],
      ["수업 끝나고 바로 실험 수업이야. 점심은 걸으면서 먹는 거지.", "Lab right after class. Lunch happens while walking."],
      ["건물 번호는 외웠는데 강의실 번호가 또 달라. 끝이 없어.", "I memorized the building codes, now the room numbers changed. It never ends."],
      ["동아리 방에 라면 끓이는 냄새가 나면 회의가 길어진다는 뜻이야.", "If you smell ramen in the club room, the meeting's running long."],
      ["기숙사에서 강의동까지 자전거로 4분, 걸어서 15분, 늦잠 자면 영원.", "Dorm to class: 4 minutes by bike, 15 on foot, forever if you oversleep."]
    ],
    "연구원": [
      ["장비 예약이 새벽 두 시밖에 안 남았어. 그래도 잡았지.", "The only equipment slot left was 2 a.m. I took it anyway."],
      ["실험이 한 번에 되면 오히려 불안해. 뭔가 놓친 것 같거든.", "When an experiment works on the first try, I get nervous. I must have missed something."],
      ["학회 발표 자료 만드는 중이야. 그림 하나에 세 시간째.", "Making conference slides. Three hours on one figure."],
      ["커피 머신 앞에서 다른 연구실 사람이랑 얘기하다가 아이디어가 나왔어. 연구는 복도에서 된다니까.", "Got an idea chatting with another lab at the coffee machine. Research happens in hallways."]
    ],
    "방문객": [
      ["캠퍼스가 이렇게 넓은 줄 몰랐어요. 본관은 어느 쪽이에요?", "I didn't know campus was this big. Which way is the Main Building?"],
      ["연못에 거위가 있다길래 보러 왔어요. 근데 거위가 저를 보고 있네요.", "I came to see the geese at the pond. Now the geese are watching me."],
      ["아이 견학 왔어요. 벌써 과학자가 되겠다고 하네요. 오늘만이겠지만요.", "Brought my kid on a tour. Now they want to be a scientist. For today, at least."]
    ],
    "산책객": [
      ["저녁마다 이 길을 걸어요. 학생들 표정으로 시험 기간을 알 수 있죠.", "I walk this path every evening. You can tell exam season from the students' faces."],
      ["봄에는 연못가 벚꽃이 참 좋아요. 사람도 거위도 많지만요.", "The cherry blossoms by the pond are lovely in spring. So are the crowds. And the geese."],
      ["여기 나무들이 많이 컸어요. 처음 왔을 땐 다 어린 나무였는데.", "These trees have grown so much. They were all saplings when I first came."]
    ]
  };
  const BY_TIME = [
    [5, 9, [["아침 수업 전에 커피부터. 아니면 아무것도 못 해.", "Coffee before morning class. Otherwise nothing works."], ["이 시간 캠퍼스는 조용해서 좋아. 거위만 빼고.", "Campus is nice and quiet now. Except the geese."]]],
    [11, 14, [["학생식당 줄 봤어? 오늘 메뉴가 좋은가 봐.", "Did you see the cafeteria line? Today's menu must be good."], ["점심 뭐 먹지. 이 고민이 하루에서 제일 어려워.", "What to eat for lunch. The hardest decision of the day."]]],
    [17, 20, [["저녁 먹고 다시 연구실 가야 해. 저녁이 휴식이야.", "Back to the lab after dinner. Dinner is my break."], ["노을 질 때 연못 쪽이 제일 예뻐.", "The pond looks best at sunset."]]],
    [22, 29, [["이 시간에 불 켜진 건물이 더 많은 것 같지 않아?", "Doesn't it feel like more buildings have lights on at this hour?"], ["야식 시킬까 말까. 시키면 지는 건데.", "Order a late-night snack or not. Ordering means losing."], ["별 보러 나왔는데 가로등이 더 밝네.", "Came out to see the stars, but the streetlamps are brighter."]]]
  ];
  const BY_KIND = {
    food: [["여기 오면 일단 메뉴판부터 봐야 해. 그게 예의야.", "Whenever you're here, read the menu board first. It's only polite."]],
    library: [["안에서는 조용히! 밖에서는 괜찮아. 아마도.", "Quiet inside! Out here is fine. Probably."], ["시험 기간엔 자리 맡기가 전쟁이야.", "During exams, getting a seat is a war."]],
    lab: [["이 건물은 밤에도 기계 소리가 나. 자장가 같아.", "This building hums all night. Like a lullaby."]],
    dorm: [["룸메이트가 아직 자. 나는 조용히 나왔지.", "My roommate's still asleep. I slipped out quietly."], ["택배 찾으러 나왔다가 산책하는 중이야.", "Came out for a package, ended up on a walk."]],
    lecture: [["다음 수업 강의실이 이 건물 맞나? 맞겠지.", "Is my next class in this building? I hope so."]],
    club: [["오늘 공연 연습 있어. 소리가 크면 우리 동아리야.", "We have rehearsal today. If it's loud, that's us."]]
  };
  const ANY = [
    ["안녕! 날씨 좋다.", "Hi! Nice weather."],
    ["넙죽이 봤어? 오늘도 웃고 있더라.", "Seen Nupzuki? Smiling again today."],
    ["거위가 길을 막으면 돌아가는 게 상책이야.", "If a goose blocks the path, going around is the best plan."]
  ];

  K.onBuilt(function () {
    const T = window.THREE, C = () => K.combat;
    let lastText = "", near = null, acc = 0, bubble = null, bubbleFor = null, bubbleTime = 0;
    const roleOf = p => { try { return typeof p.name === "function" ? p.name() : String(p.name || ""); } catch (_) { return ""; } };
    const roleKo = p => { const n = roleOf(p); return ({ Student: "학생", Researcher: "연구원", Visitor: "방문객", Walker: "산책객" })[n] || n; };
    const usable = p => p && !p.driver && p.hp > 0 && !p.anger && !p.prone && !p.impact && !p.pull && p.position && p.visible !== false;

    function scan() {
      near = null;
      const list = C()?.pedestrians; if (!list || K.vehicles?.active || C().down) return;
      let best = REACH; const pp = K.player.pos;
      for (const p of list) { if (!usable(p)) continue; const d = Math.hypot(p.position.x - pp.x, p.position.z - pp.z); if (d < best) { best = d; near = p; } }
    }
    function rumor() {
      const out = [];
      const r = K.specials?.rumor?.(); if (r) out.push(L("그러고 보니 소문 들었어? ", "Heard the rumor? ") + r);
      const g = K.legends?.rumor?.(); if (g) out.push(L("이건 괴담인데, ", "Here's a spooky one: ") + g);
      const cp = K.fishing?.cup?.(); if (cp) out.push(L("이번 주 월척 대회 대상이 뭔지 알아? 연못가 사람들이 다 그 얘기야.", "Know this week's big fish cup target? Everyone at the pond is talking about it."));
      const ph = K.photoContest?.themes?.()[0]; if (ph) out.push(L("사진 공모전 주제 봤어? 시간대 맞추는 게 제일 어렵더라.", "Seen the photo contest themes? Getting the hour right is the hardest part."));
      if (K.bingo && !K.bingo.state.full) out.push(L("빙고 판 몇 칸 채웠어? 난 가운데 칸만 찍었어.", "How many bingo squares do you have? I've only got the center one."));
      const my = K.mystery?.rumor?.(); if (my) out.push(L(`${my} 얘기 들었어? 아는 사람들한테 물어보면 실마리가 나온대.`, `Heard about "${my}"? Ask around and you might find a lead.`));
      const f = K.festival?.active?.(); if (f) out.push(L("요즘 축제 기간이래. 축제 달력 봤어?", "It's festival time. Checked the festival calendar?"));
      if (K.cluehunt && !K.cluehunt.state.done) out.push(L("누가 캠퍼스에 쪽지를 숨겨 놨대. 이번 주 보물찾기 해 봤어?", "Someone hid notes around campus. Tried this week's treasure hunt?"));
      return out.length ? pick(out) : null;
    }
    // 기억: 오늘 이미 이야기한 사람, 나한테 맞은 사람은 먼저 그 얘기를 한다(관악/코리아월드 NPC 기억을 아주 작게)
    const AGAIN = [["또 만났네! ", "Hey, you again! "], ["오늘 자주 보네. ", "We keep running into each other today. "], ["아까 그 사람이구나. ", "Oh, it's you from earlier. "]];
    const HURT = [["아까 그 주먹, 기억하고 있어. 오늘은 그냥 지나가 줄래?", "I remember that punch. Could you just walk on by today?"], ["멍이 들었잖아. 사과는 학식으로 받을게.", "You left a bruise. I'll take an apology in cafeteria food."]];
    function line(p) {
      if (p.hp < p.maxHp) return P(pick(HURT));
      { const rl = K.regulars?.line?.(C().pedestrians.indexOf(p)); if (rl) return rl; }
      const id = C().pedestrians.indexOf(p), again = S.day === new Date().toDateString() && S.met.includes(id);
      if (again && Math.random() < .7) { const r = Math.random() < .4 && rumor(); return P(pick(AGAIN)) + (r || base(p)); }
      return base(p);
    }
    // 내 역할(campus-role.js)을 알아보는 한마디(관악 직업 수첩의 'NPC가 직업을 알아봄'을 작게)
    const KNOW = {
      ug: [["새내기구나? 가방이 아직 반짝반짝하네.", "A freshman? Your backpack still looks brand new."], ["과제 많지? 학술문화관 2층 창가 자리가 명당이야.", "Lots of homework? The window seats on the library's second floor are the best."]],
      grad: [["대학원생이지? 텀블러 크기로 알 수 있어.", "Grad student, right? I can tell by the size of your tumbler."], ["실험은 잘 돼? 아니, 대답 안 해도 돼.", "How are the experiments? Actually, you don't have to answer."]],
      staff: [["교직원이시죠? 이 서류는 어디로 내면 돼요?", "You're staff, right? Where do I hand in this form?"], ["행정실 덕분에 학기가 굴러가요. 고맙습니다.", "The admin office keeps the semester rolling. Thank you."]],
      visitor: [["처음 오셨어요? 오리연못은 꼭 보고 가세요.", "First visit? Don't miss the duck pond."], ["본관 앞에서 사진 찍으면 잘 나와요.", "Photos come out great in front of the Main Building."]]
    };
    // 하루 일과: 시간대에 맞는 건물 종류로 가는 중이라고 말한다(코리아월드 NPC 일과 planAt를 아주 작게)
    const PLAN = [[7, 9, "food", ["아침 먹으러 {b} 가는 길이에요.", "Heading to breakfast at {b}."]], [9, 12, "lecture", ["{b}에 수업 들으러 가요. 벌써 늦었나?", "Off to class at {b}. Am I late already?"]],
      [11.5, 13.5, "food", ["점심 먹으러 {b} 가요. 줄 길기 전에!", "Going to {b} for lunch, before the line gets long!"]], [13.5, 18, "lab", ["{b로} 실험하러 가요. 오늘은 잘 되겠죠.", "Heading to {b} for experiments. It'll work today, right?"]],
      [17.5, 19.5, "food", ["저녁은 {b}에서 먹으려고요.", "Planning to have dinner at {b}."]], [19, 24, "library", ["{b}에서 오늘 할 일 마저 하려고요.", "Going to finish today's work at {b}."]], [22, 26, "dorm", ["이제 {b로} 들어가요. 내일 봐요.", "Heading back to {b} now. See you tomorrow."]]];
    function going(p) {
      const h0 = K.clock && Number.isFinite(K.clock.hour) ? K.clock.hour : new Date().getHours(), h = h0 < 2 ? h0 + 24 : h0;
      const plans = PLAN.filter(([a, b]) => h >= a && h < b); if (!plans.length) return null;
      const [, , kind, text] = plans[Math.floor(Math.random() * plans.length)];
      let best = null, bd = 400;
      for (const B of K.buildings) { if (!B.b.in || B.b.k !== kind || !B.b.n) continue; const d = Math.hypot(B.c[0] - p.position.x, B.c[1] - p.position.z); if (d < bd) { bd = d; best = B; } }
      if (!best) return null;
      const nm = I18N.lang === "en" && best.b.en ? best.b.en : best.b.n;
      const c = nm.charCodeAt(nm.length - 1) - 0xac00, jong = c >= 0 && c < 11172 ? c % 28 : 0;
      return P(text).replace("{b로}", nm + (jong && jong !== 8 ? "으로" : "로")).replace("{b}", nm);
    }
    function base(p) {
      const rk = K.role?.id; if (rk && KNOW[rk] && Math.random() < .3) return P(pick(KNOW[rk]));
      if (Math.random() < .25) { const r = rumor(); if (r) return r; }
      if (Math.random() < .2) { const g = going(p); if (g) return g; }
      // 역할 없는 보행자는 번호로 학생, 연구원, 방문객, 산책객 중 하나처럼 말한다
      const role = BY_ROLE[roleKo(p)] ? roleKo(p) : Object.keys(BY_ROLE)[Math.max(0, C().pedestrians.indexOf(p)) % 4];
      const pool = [...BY_ROLE[role], ...ANY];
      const h = K.clock && Number.isFinite(K.clock.hour) ? K.clock.hour : new Date().getHours();
      for (const [a, b, ls] of BY_TIME) if ((h >= a && h < b) || (h + 24 >= a && h + 24 < b)) pool.push(...ls, ...ls);
      const B = K.buildingsNear(p.position.x, p.position.z, 30).find(B => B.b.in && K.distToBuilding(B, p.position.x, p.position.z) < 25);
      if (B && BY_KIND[B.b.k]) pool.push(...BY_KIND[B.b.k], ...BY_KIND[B.b.k]);
      return P(pick(pool));
    }
    // 여러 줄 말풍선
    function bubbleSprite(text) {
      const c = document.createElement("canvas"), g = c.getContext("2d"), font = "600 26px system-ui,sans-serif", maxW = 460;
      g.font = font; const lines = []; let cur = "";
      for (const w of text.split(/(\s+)/)) { const t = cur + w; if (g.measureText(t).width > maxW && cur.trim()) { lines.push(cur.trim()); cur = w.trimStart(); } else cur = t; }
      if (cur.trim()) lines.push(cur.trim());
      // 띄어쓰기 없이 긴 줄은 글자로 자른다
      const out = []; for (const ln of lines) { let s = ""; for (const ch of ln) { if (g.measureText(s + ch).width > maxW) { out.push(s); s = ch; } else s += ch; } out.push(s); }
      const w = Math.min(maxW, Math.max(...out.map(s => g.measureText(s).width))) + 36, h = out.length * 34 + 22;
      c.width = Math.ceil(w); c.height = h + 14;
      g.font = font; g.fillStyle = "rgba(255,255,255,.96)";
      const r = 16; g.beginPath(); g.moveTo(r, 0); g.arcTo(c.width, 0, c.width, h, r); g.arcTo(c.width, h, 0, h, r); g.arcTo(0, h, 0, 0, r); g.arcTo(0, 0, c.width, 0, r); g.fill();
      g.beginPath(); g.moveTo(c.width / 2 - 10, h); g.lineTo(c.width / 2, h + 13); g.lineTo(c.width / 2 + 10, h); g.fill();
      g.fillStyle = "#18202b"; g.textBaseline = "middle"; out.forEach((s, i) => g.fillText(s, 18, 11 + 17 + i * 34));
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
      const sp = new T.Sprite(new T.SpriteMaterial({ map: t, depthWrite: false, depthTest: false, transparent: true }));
      const scale = .0075; sp.scale.set(c.width * scale, c.height * scale, 1); sp.renderOrder = 6; return sp;
    }
    function clearBubble() { if (bubble) { K.scene.remove(bubble); bubble.material.map.dispose(); bubble.material.dispose(); bubble = null; bubbleFor = null; } }
    function talk() {
      const p = near; if (!p) return false;
      const text = line(p);
      p.chat = 4.5;
      clearBubble(); bubble = bubbleSprite(text); bubbleFor = p; bubbleTime = 5; K.scene.add(bubble);
      const today = new Date().toDateString();
      if (S.day !== today) { S.day = today; S.met = []; }
      const id = C().pedestrians.indexOf(p);
      if (!S.met.includes(id) && S.met.length < DAILY) { S.met.push(id); K.rpg.addXP(XP, L("캠퍼스 사람과 대화", "Chatted on campus")); }
      S.total++; save();
      lastText = text; K.emit("pedTalk", { role: roleKo(p), text, idx: id });
      return true;
    }
    (K.interactors = K.interactors || []).push({ priority: 1,
      prompt: () => { if (!near) return null; const nm = K.regulars?.label?.(C().pedestrians.indexOf(near)) || roleOf(near); return "💬 " + L(`${nm || "사람"}에게 말 걸기`, `Talk to ${nm || "someone"}`); },
      interact: () => (near ? talk() : false)
    });
    K.onFrame(dt => {
      if ((acc += dt) > .25) { acc = 0; scan(); }
      if (bubble) {
        bubbleTime -= dt;
        const p = bubbleFor;
        if (bubbleTime <= 0 || !p || !usable(p) || Math.hypot(p.position.x - K.player.pos.x, p.position.z - K.player.pos.z) > 14) clearBubble();
        else bubble.position.set(p.position.x, p.position.y + 2.35 + bubble.scale.y / 2, p.position.z);
      }
    });
    // 서로 스쳐 가는 보행자끼리 손 인사(👋). 플레이어 60m 안, 한 번에 한 쌍, 같은 사람은 30초에 한 번.
    const wave = [0, 1].map(() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); g.font = "48px system-ui,'Apple Color Emoji','Segoe UI Emoji',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("👋", 32, 36); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const sp = new T.Sprite(new T.SpriteMaterial({ map: t, depthWrite: false, transparent: true })); sp.scale.set(.6, .6, 1); sp.visible = false; K.scene.add(sp); return sp; });
    let pair = null, pairTime = 0, gAcc = 0; const lastWave = new Map();
    function greet(dt) {
      if (pair) { pairTime -= dt; pair.forEach((p, i) => wave[i].position.set(p.position.x, p.position.y + 2.2, p.position.z)); if (pairTime <= 0) { pair = null; wave.forEach(w => (w.visible = false)); } return; }
      if ((gAcc += dt) < 1) return; gAcc = 0;
      const list = C()?.pedestrians; if (!list) return;
      const pp = K.player.pos, now = performance.now();
      const near = list.filter(p => usable(p) && !p.chat && Math.hypot(p.position.x - pp.x, p.position.z - pp.z) < 60 && now - (lastWave.get(p) || -1e9) > 30000);
      for (let i = 0; i < near.length && !pair; i++) for (let j = i + 1; j < near.length; j++) {
        const a = near[i], b = near[j];
        if (Math.hypot(a.position.x - b.position.x, a.position.z - b.position.z) < 1.8) { pair = [a, b]; pairTime = 1.6; lastWave.set(a, now); lastWave.set(b, now); wave.forEach(w => (w.visible = true)); break; }
      }
    }
    K.onFrame(greet);
    K.chatter = { going, get lastText() { return lastText; }, near: () => !!near, talk, get state() { return S; }, get bubble() { return !!bubble; } };
  });
})();
