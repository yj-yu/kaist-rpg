/* campus-regulars.js: 🧑‍🤝‍🧑 단골 얼굴과 📱 동기 단톡방. 말 건 보행자(campus-chatter.js "pedTalk" {idx})를 기억해 이름, 학과, 학년, 취미가 있는 사람으로 만든다.
   - 보행자 번호마다 정해진 인물(지어낸 이름, 실존 인물 아님). 하루 한 번씩 이야기할 때마다 친숙도 +1.
     1 본 적 있는 얼굴, 3 아는 얼굴(이름이 보이고 나를 알아봄), 6 단골 친구(단톡방에 들어옴, 지나가면 손 인사), 10 오랜 친구(가끔 작은 선물).
   - 아는 얼굴부터는 말 걸면 그 사람 이야기(학과, 취미, 아는 특수 인물, 지금 캠퍼스 소식)를 한다(K.chatter가 line(idx)를 먼저 묻는다).
   - 📱 단톡방: 단골 친구들의 메시지가 게임 시각마다 바뀐다. 👍 반응(게임 한 시간에 한 번), 식사 시간엔 "같이 밥 먹을 사람?"에 끼면 식당 건물 카드에서 함께 먹는다(4,000원, 친숙도 +2).
   저장 localStorage "kaist.regulars.v1" {fam:{idx:{n, day}}, react, meal:{idx, until}|null, meals}
   이벤트 "regularLevel" {idx, lv}, "regularMeal" {idx}.  API: KRPG.regulars = {open, persona(i), level(i), line(i), label(i), list(), state}  끄기: ?regulars=0 */
(function () {
  "use strict";
  if (/[?&]regulars=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.regulars.v1";
  let S = { fam: {}, react: -1, meal: null, meals: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, fam: s.fam || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const SUR = ["김", "이", "박", "최", "정", "강", "조", "윤", "장", "임", "한", "오", "서", "신", "권", "황", "안", "송", "류", "홍"];
  const SUR_EN = ["Kim", "Lee", "Park", "Choi", "Jung", "Kang", "Cho", "Yoon", "Jang", "Lim", "Han", "Oh", "Seo", "Shin", "Kwon", "Hwang", "Ahn", "Song", "Ryu", "Hong"];
  const G1 = ["서", "지", "민", "하", "도", "예", "수", "현", "유", "다", "시", "주", "윤", "채", "태", "은"], G1E = ["Seo", "Ji", "Min", "Ha", "Do", "Ye", "Su", "Hyeon", "Yu", "Da", "Si", "Ju", "Yun", "Chae", "Tae", "Eun"];
  const G2 = ["연", "우", "준", "윤", "진", "원", "빈", "아", "호", "린", "율", "온"], G2E = ["yeon", "woo", "jun", "yun", "jin", "won", "bin", "a", "ho", "rin", "yul", "on"];
  const DEPT = [["전산학부", "Computing"], ["기계공학과", "Mechanical Eng."], ["전기및전자공학부", "Electrical Eng."], ["화학과", "Chemistry"], ["생명과학과", "Biology"], ["물리학과", "Physics"], ["수리과학과", "Math"], ["산업디자인학과", "Industrial Design"], ["건설및환경공학과", "Civil Eng."], ["신소재공학과", "Materials"], ["항공우주공학과", "Aerospace"], ["뇌인지과학과", "Brain Science"], ["산업및시스템공학과", "Industrial Eng."], ["새내기과정학부", "Freshman program"]];
  const YEAR = [["새내기", "freshman"], ["2학년", "sophomore"], ["3학년", "junior"], ["4학년", "senior"], ["석사과정", "master's student"], ["박사과정", "PhD student"]];
  const HOBBY = [["보드게임", "board games", "🎲"], ["자전거", "cycling", "🚲"], ["밴드 드럼", "band drums", "🥁"], ["별 보기", "stargazing", "🔭"], ["요리", "cooking", "🍳"], ["달리기", "running", "🏃"], ["웹툰 그리기", "drawing webtoons", "✏️"], ["코딩 대회", "coding contests", "💻"], ["오리 관찰", "duck watching", "🦆"], ["사진", "photography", "📷"], ["탁구", "table tennis", "🏓"], ["독서 모임", "book club", "📚"]];
  const LVN = [[0, ["낯선 사람", "Stranger"]], [1, ["본 적 있는 얼굴", "Familiar face"]], [3, ["아는 얼굴", "Acquaintance"]], [6, ["단골 친구", "Regular friend"]], [10, ["오랜 친구", "Old friend"]]];
  const rng = i => { let x = (i * 2654435761 + 97) >>> 0; return n => { x = (x * 1664525 + 1013904223) >>> 0; return x % n; }; };
  const persona = i => {
    const r = rng(i), s = r(SUR.length), g1 = r(G1.length), g2 = r(G2.length), d = r(DEPT.length), h = r(HOBBY.length);
    const y = d === DEPT.length - 1 ? 0 : r(YEAR.length);
    return { i, name: SUR[s] + G1[g1] + G2[g2], en: G1E[g1] + G2E[g2] + " " + SUR_EN[s], dept: DEPT[d], year: YEAR[y], hobby: HOBBY[h], spec: r(25) };
  };

  K.onBuilt(function () {
    const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
    const hour = () => K.clock?.hour ?? new Date().getHours();
    const n = i => S.fam[i]?.n || 0;
    const level = i => { let k = 0; LVN.forEach((l, j) => { if (n(i) >= l[0]) k = j; }); return k; };
    const nm = p => L(p.name, p.en);
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
    const specName = p => { const l = K.specials?.list?.() || []; const sp = l[p.spec % (l.length || 1)]; return sp ? P(sp.name || ["", ""]) : null; };
    const list = () => Object.keys(S.fam).map(Number).filter(i => n(i) > 0).sort((a, b) => n(b) - n(a));
    function bump(i, k = 1, why) {
      if (!(i >= 0)) return;
      const f = S.fam[i] = S.fam[i] || { n: 0, day: -1 };
      const lv0 = level(i); f.n += k; save();
      const lv = level(i);
      if (lv > lv0) {
        const p = persona(i), xp = [0, 0, 15, 30, 50][lv];
        if (xp) K.rpg?.addXP?.(xp, L("단골 얼굴", "Regular face"));
        if (lv >= 2) K.toast?.(`🧑 ` + L(`${jo(p.name, "과", "와")} ${["", "", "아는 얼굴이", "단골 친구가", "오랜 친구가"][lv]} 됐어요 (${p.dept[0]} ${p.year[0]}).${lv === 3 ? " 📱 단톡방에 초대됐어요!" : ""} +${xp} XP`, `${p.en} is now your ${P(LVN[lv][1]).toLowerCase()} (${p.dept[1]}, ${p.year[1]}).${lv === 3 ? " You've been added to the 📱 group chat!" : ""} +${xp} XP`), true);
        K.emit("regularLevel", { idx: i, lv });
      }
    }
    K.on("pedTalk", e => {
      const i = e?.idx; if (!(i >= 0)) return;
      const f = S.fam[i] = S.fam[i] || { n: 0, day: -1 };
      if (f.day === day()) return; f.day = day(); save(); bump(i, 1 + (K.skills?.bonus?.("fam") || 0), "talk");
      if (level(i) >= 4 && Math.random() < 0.3 && K.wallet) { K.wallet.earn(1000, L("친구가 준 간식값", "Snack money from a friend")); K.toast?.("🎁 " + L(`${persona(i).name}: "이거 먹어. 지난번에 고마웠어." (+1,000원)`, `${persona(i).en}: "Here, have a snack. Thanks for last time." (+₩1,000)`)); }
    });
    // 말 걸 때 대사(chatter가 먼저 묻는다)
    function line(i) {
      const lv = level(i); if (lv < 2 || Math.random() < 0.35) return null;
      const p = persona(i), sp = specName(p), h = p.hobby;
      const pool = [
        [`안녕! 나 ${p.dept[0]} ${jo(p.name, "이야", "야")}. 기억하지?`, `Hi! It's ${p.en} from ${p.dept[1]}. Remember me?`],
        [`요즘 ${h[0]}에 빠졌어 ${h[2]}. 다음에 같이 할래?`, `I'm really into ${h[1]} lately ${h[2]}. Join me sometime?`],
        [`${p.year[0]}은 원래 이렇게 바빠? 과제가 끝이 없어.`, `Is being a ${p.year[1]} always this busy? The assignments never end.`]
      ];
      if (sp) pool.push([`${sp} 알아? 우리 동아리 사람이야. 생각보다 재밌어.`, `Know ${sp}? We're in the same club. Funnier than you'd think.`]);
      const fest = K.festival?.active?.(); if (fest) pool.push(["축제 가 봤어? 우리 과 부스도 있어!", "Been to the festival? My department has a booth!"]);
      if (K.outings?.state?.cur) pool.push(["시내 나간다며? 버스 타면 창가 자리 꼭 잡아.", "Heading into the city? Grab a window seat on the bus."]);
      if (lv >= 3) pool.push([`단톡방 봤어? 다들 너 얘기하더라.`, `Seen the group chat? Everyone's talking about you.`]);
      return P(pool[Math.floor(Math.random() * pool.length)]);
    }
    const label = i => level(i) >= 2 ? nm(persona(i)) : null;

    // 지나가다 손 인사
    let wAcc = 0, lastWave = 0; const waved = {};
    K.onFrame(dt => {
      if ((wAcc += dt) < 2) return; wAcc = 0;
      const list = K.combat?.pedestrians, pp = K.player?.pos; if (!list || !pp || K.vehicles?.active) return;
      const now = performance.now(); if (now - lastWave < 180000) return;
      for (const i of Object.keys(S.fam).map(Number)) {
        if (level(i) < 3) continue; const q = list[i];
        if (!q?.position || q.driver || !(q.hp > 0) || q.anger) continue;
        if (Math.hypot(q.position.x - pp.x, q.position.z - pp.z) < 10 && now - (waved[i] || -1e9) > 600000) {
          waved[i] = now; lastWave = now; q.chat = Math.max(q.chat || 0, 2);
          K.toast?.("👋 " + L(`${jo(persona(i).name, "이", "가")} 손을 흔들어요.`, `${persona(i).en} waves at you.`)); break;
        }
      }
    });

    // 📱 단톡방
    const friends = () => list().filter(i => level(i) >= 3);
    function feed() {
      const h = Math.floor(hour()), d = day(), fs = friends();
      const who = fs.length ? fs : [];
      const r = rng(d * 31 + h), msgs = [];
      const T = [
        ["오늘 학식 메뉴 뭐야?", "What's on the cafeteria menu today?"], ["과제 마감 연장됐대!!", "The deadline got extended!!"], ["누가 오리연못에서 거위한테 쫓기는 거 봤다 ㅋㅋ", "Just saw someone get chased by a goose at the pond lol"],
        ["도서관 자리 있어?", "Any seats at the library?"], ["셔틀 방금 떠났어... 다음 거 타야지", "Shuttle just left... next one then"], ["오늘 하늘 엄청 예쁘다", "The sky is gorgeous today"],
        ["실험 또 망함. 위로 좀", "Experiment failed again. Comfort me"], ["주말에 시내 나갈 사람?", "Anyone going into the city this weekend?"], ["넙죽이 굿즈 새로 나왔대", "New Nupzuki merch is out"]
      ];
      const ev = [];
      if (K.festival?.active?.()) ev.push(["축제 부스 같이 돌 사람!", "Who wants to tour the festival booths?"]);
      const my = K.mystery?.rumor?.(); if (my) ev.push([`${my} 얘기 들었어? 누가 범인이래?`, `Heard about "${my}"? Who did it?`]);
      if (K.worldev?.now?.()?.active) ev.push(["지금 월드 이벤트 한대! 목표판 봐", "World event happening now! Check the goal board"]);
      const n2 = Math.min(6, 2 + who.length);
      for (let k = 0; k < n2; k++) {
        const pk = r(who.length + 2), i = pk < who.length ? who[pk] : null, p = i != null ? persona(i) : null;
        const pool = ev.length && k === 0 ? ev : T;
        msgs.push({ i, from: p ? nm(p) : P([["과 동기", "Classmate"], ["같은 층 선배", "Senior on my floor"]][k % 2]), ic: p ? p.hobby[2] : "🙂", t: P(pool[r(pool.length)]), at: `${String((h - (n2 - k) / 3 + 24) % 24 | 0).padStart(2, "0")}:${String((k * 9 + r(9)) % 60).padStart(2, "0")}` });
      }
      const mealTime = (h >= 11 && h < 14) || (h >= 17 && h < 20);
      if (mealTime && who.length) { const i = who[r(who.length)], p = persona(i); msgs.push({ i, from: nm(p), ic: "🍚", t: L("밥 같이 먹을 사람? 가까운 식당에서 보자!", "Anyone up for a meal? Let's meet at the nearest cafeteria!"), meal: true }); }
      return msgs;
    }
    let dialog = null;
    const el = (tg, c, x) => { const e = document.createElement(tg); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#regulars .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#regulars .chat{background:#b2c7d9;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:7px;max-height:46vh;overflow:auto}#regulars .msg{max-width:85%;background:#fff;color:#18202b;border-radius:4px 12px 12px 12px;padding:6px 10px;font-size:14px;line-height:1.45}#regulars .msg b{display:block;font-size:12px;color:#4a5a6a}#regulars .msg small{color:#8a96a3;font-size:11px;margin-left:6px}#regulars ul{list-style:none;padding:0;margin:6px 0}#regulars li{padding:7px 10px;margin:0 0 5px;border-radius:10px;background:#1d2a3e;font-size:14px;display:flex;justify-content:space-between;gap:8px}#regulars li small{color:#9fb3c8}";
    document.head.append(css);
    function open(tab) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "regulars"; dialog.setAttribute("aria-labelledby", "reg-title"); dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const parts = [];
      const tabs = el("div", "row"); tabs.append(btn("📱 " + L("단톡방", "Group chat"), () => open("chat")), btn("🧑‍🤝‍🧑 " + L("단골 얼굴", "Regulars"), () => open("faces")));
      if (tab === "faces") {
        const h = el("h2", null, "🧑‍🤝‍🧑 " + L("단골 얼굴", "Regular faces")); h.id = "reg-title";
        parts.push(h, el("p", "sub", L("지나가는 사람과 날마다 이야기하면 친해져요. 세 번이면 이름을, 여섯 번이면 단톡방 초대를 받아요.", "Chat with passersby daily to get closer. 3 talks reveal names; 6 get you into the group chat.")), tabs);
        const ul = el("ul");
        for (const i of list().slice(0, 40)) { const p = persona(i), lv = level(i), li = el("li"); li.append(el("span", null, lv >= 2 ? `${p.hobby[2]} ${nm(p)} (${P(p.dept)} ${P(p.year)})` : L(`🙂 이름 모를 사람 #${i}`, `🙂 Unknown #${i}`)), el("small", null, `${P(LVN[lv][1])} ${n(i)}`)); ul.append(li); }
        parts.push(list().length ? ul : el("p", "sub", L("아직 없어요. 길에서 E로 말을 걸어 보세요.", "No one yet. Press E near a passerby.")));
      } else {
        const fs = friends();
        const h = el("h2", null, "📱 " + L(`KAIST 동기 단톡방 (${fs.length})`, `KAIST group chat (${fs.length})`)); h.id = "reg-title";
        parts.push(h, tabs);
        if (!fs.length) parts.push(el("p", "sub", L("단골 친구(이야기 여섯 번)가 생기면 이 방이 시끄러워져요. 지금은 과 공지만 와요.", "Once you have regular friends (6 chats), this room gets lively. For now it's just class notices.")));
        const box = el("div", "chat");
        for (const m of feed()) {
          const d = el("div", "msg"), b = el("b", null, `${m.ic} ${m.from}`); if (m.at) b.append(el("small", null, m.at)); d.append(b, document.createTextNode(m.t));
          if (m.meal && m.i != null) { const mb = btn(S.meal?.idx === m.i ? L("✔ 가는 중", "✔ On my way") : L("🙋 나도!", "🙋 Me too!"), () => { joinMeal(m.i); open("chat"); }); mb.dataset.meal = m.i; mb.style.marginTop = "4px"; d.append(el("br"), mb); }
          box.append(d);
        }
        parts.push(box);
        const hh = day() * 24 + Math.floor(hour());
        if (fs.length) { const rb = btn(S.react === hh ? L("👍 반응함", "👍 Reacted") : L("👍 반응하기", "👍 React"), () => { if (S.react === hh) return; S.react = hh; save(); bump(fs[Math.floor(Math.random() * fs.length)], 1, "react"); K.rpg?.addXP?.(3, L("단톡방", "Group chat")); open("chat"); }); rb.disabled = S.react === hh; rb.dataset.react = "1"; parts.push(el("div", "row").appendChild(rb).parentNode); }
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function joinMeal(i) { S.meal = { idx: i, until: Date.now() + 10 * 60000 }; save(); K.refreshGoals?.(); K.toast?.("🍚 " + L(`${persona(i).name}: "좋아! 가까운 식당에서 봐."`, `${persona(i).en}: "Great! See you at the nearest cafeteria."`)); }
    K.on("visit", ({ B } = {}) => {
      const m = S.meal; if (!m || B?.b?.k !== "food") return;
      S.meal = null; save(); K.refreshGoals?.();
      if (Date.now() > m.until) { K.toast?.("🍚 " + L("친구는 먼저 먹고 갔대요. 다음엔 빨리!", "Your friend already ate. Be quicker next time!")); return; }
      const p = persona(m.idx), paid = K.wallet ? K.wallet.spend(4000, L("친구와 밥", "Meal with a friend")) : true;
      bump(m.idx, paid ? 2 : 1, "meal"); S.meals++; save(); K.rpg?.addXP?.(20, L("같이 밥", "Meal together"));
      K.emit("regularMeal", { idx: m.idx });
      K.toast?.("🍚 " + (paid ? L(`${jo(p.name, "과", "와")} 밥을 먹었어요. ${p.hobby[0]} 얘기로 한참 웃었어요. (-4,000원) +20 XP`, `You ate with ${p.en} and laughed about ${p.hobby[1]}. (-₩4,000) +20 XP`) : L(`${jo(p.name, "이", "가")} 밥을 사 줬어요! 다음엔 네가 사.`, `${p.en} treated you! Your turn next time.`)), true);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const m = S.meal; if (!m || Date.now() > m.until) return null;
      const p = K.player?.pos; let B = null, bd = 1e9; for (const b of K.buildings || []) if (b.b.k === "food" && b.b.d) { const d = Math.hypot(b.c[0] - p.x, b.c[1] - p.z); if (d < bd) { bd = d; B = b; } }
      return { ic: "🍚", color: "#c0703a", t: L(`${jo(persona(m.idx).name, "과", "와")} 밥 약속`, `Meal with ${persona(m.idx).en}`), m: L(`${Math.ceil((m.until - Date.now()) / 60000)}분 안에 식당 건물 카드 열기`, `Open a cafeteria card within ${Math.ceil((m.until - Date.now()) / 60000)} min`), ...(B ? { x: B.c[0], z: B.c[1], place: B.b.n } : {}) };
    });
    if (K.addButton) K.addButton("regulars", "📱", L("단톡", "Chat"), () => open("chat"));
    try { K.dock?.assign?.("regulars", "me"); } catch (e) {}
    K.regulars = { open, persona, level, line, label, list, bump, feed, joinMeal, get state() { return S; } };
  });
})();
