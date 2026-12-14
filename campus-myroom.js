/* campus-myroom.js: 🛏️ 내 기숙사 방 꾸미기. 기숙사 건물 카드의 '내 방' 단추로 연다.
   - 방은 칸 여섯(책상, 침대, 벽, 바닥, 창가, 선반). 칸마다 지갑 돈으로 산 가구 하나를 둔다. 벽지 색은 공짜로 바꾼다.
   - 선반 물건 몇은 돈이 아니라 기록으로 열린다(책 3권, 팀 프로젝트 A, 대중교통 랠리 금메달, 칭호 5개, 목공 공방 가구, 합창단 공연 악보).
   - 가구마다 아늑함 점수. 아늑할수록 잠잘 때(life의 sleep 이벤트) 'XP 푹 잤다' 보너스가 붙는다.
   - 하루 한 번 아는 사람(우정 1단계 이상)을 방에 초대할 수 있다. 방에서 눈에 띄는 물건 이야기를 하고 우정 +3(아늑하면 +4).
   그리기 호출 없음(창 안에 이모지로 그린 방).
   이벤트 roomBuy {id, slot}, roomVisit {id, cozy}
   API: KRPG.myRoom = {open(), buy(id), place(id), cozy(), invite(id), state, ITEMS}  저장 "kaist.myroom.v1"  끄기 ?myroom=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]myroom=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.myroom.v1";
  let S = { own: {}, on: {}, wall: 0, inv: -1, visits: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, own: o.own || {}, on: o.on || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const SLOTS = { desk: ["책상", "Desk"], bed: ["침대", "Bed"], wall: ["벽", "Wall"], floor: ["바닥", "Floor"], window: ["창가", "Window"], shelf: ["선반", "Shelf"] };
  // id: [칸, 아이콘, 이름, 값(원, 0이면 기록으로 열림), 아늑함, 친구 한마디]
  const ITEMS = {
    chair: ["desk", "🪑", ["중고 책상 의자", "Used desk chair"], 8000, 1, ["의자 삐걱거리는 소리가 정겹다.", "That creaky chair has charm."]],
    lamp: ["desk", "💡", ["스탠드 조명", "Desk lamp"], 12000, 2, ["조명 색이 따뜻하네. 공부가 될 것 같은 방이야.", "Warm light. Feels like a room where studying happens."]],
    monitor: ["desk", "🖥️", ["듀얼 모니터", "Dual monitors"], 40000, 3, ["모니터 두 대? 여기가 관제실이야?", "Two monitors? Is this mission control?"]],
    duvet: ["bed", "🛏️", ["폭신한 이불", "Fluffy duvet"], 15000, 2, ["이불 진짜 폭신하다. 눕고 싶다.", "This duvet is so soft. I want to lie down."]],
    doll: ["bed", "🧸", ["넙죽이 인형", "Nupzuki plush"], 9000, 2, ["넙죽이가 침대를 지키고 있네.", "Nupzuki is guarding the bed."]],
    photo: ["wall", "🖼️", ["캠퍼스 사진 액자", "Campus photo frame"], 6000, 1, ["이 사진 어디서 찍었어? 오리 연못이지?", "Where's this photo from? The duck pond?"]],
    map: ["wall", "🗺️", ["대전 지도 포스터", "Daejeon map poster"], 5000, 1, ["가 본 동네에 표시해 둔 거야? 꽤 많이 다녔네.", "You marked places you've been? That's a lot."]],
    rug: ["floor", "🧶", ["동그란 러그", "Round rug"], 10000, 2, ["러그 덕에 방이 확 달라졌다.", "The rug changes the whole room."]],
    console: ["floor", "🎮", ["중고 게임기", "Used game console"], 35000, 3, ["게임기 있어? 한 판만 하고 가자.", "You have a console? Just one round."]],
    plant: ["floor", "🪴", ["몬스테라 화분", "Monstera plant"], 14000, 2, ["화분 잎이 반짝반짝하네. 물 잘 주나 봐.", "The leaves are shiny. You water it well."]],
    cactus: ["window", "🌵", ["작은 선인장", "Tiny cactus"], 4000, 1, ["선인장 이름 있어? 없으면 지어 주자.", "Does the cactus have a name? Let's give it one."]],
    curtain: ["window", "🌙", ["암막 커튼", "Blackout curtains"], 11000, 2, ["암막 커튼이면 낮잠 천국이겠다.", "Blackout curtains: nap heaven."]],
    chime: ["window", "🎐", ["유리 풍경", "Glass wind chime"], 7000, 1, ["바람 불 때마다 소리 나는 거 좋다.", "I like how it rings with the breeze."]],
    books: ["shelf", "📚", ["읽은 책 무더기", "Stack of books you read"], 0, 2, ["이거 다 읽은 거야? 한 권 추천해 줘.", "You read all these? Recommend me one."], ["도서관 책 3권 읽기", "Read 3 library books"]],
    trophy: ["shelf", "🏆", ["발표 트로피", "Presentation trophy"], 0, 3, ["팀 프로젝트 A? 같은 조 하고 싶다.", "An A on the team project? Put me on your team."], ["팀 프로젝트 A 이상", "Get an A on a team project"]],
    medal: ["shelf", "🥇", ["랠리 금메달", "Rally gold medal"], 0, 3, ["버스로 금메달 딴 사람 처음 봐.", "First time I've met a bus gold medalist."], ["대중교통 랠리 금메달", "Win a transit rally gold"]],
    woodmade: ["floor", "🪵", ["직접 짠 원목 가구", "Furniture you built"], 0, 3, ["이거 네가 만든 거야? 모서리까지 매끈하네.", "You built this? Even the edges are smooth."], ["도안 목공 공방에서 하나 만들기", "Build something at the Doan woodshop"]],
    score: ["wall", "🎼", ["공연 악보 액자", "Framed concert score"], 0, 2, ["알토 줄에 연필 표시가 빼곡하네. 공연 어땠어?", "Your alto line is covered in pencil marks. How was the concert?"], ["동네 합창단 정기 공연 서기", "Sing at the neighborhood choir concert"]],
    badges: ["shelf", "🎖️", ["칭호 배지 모음", "Title badge collection"], 0, 2, ["배지가 이렇게 많아? 캠퍼스 유명인이네.", "So many badges? You're campus famous."], ["칭호 5개", "Earn 5 titles"]]
  };
  const unlocked = id => {
    if (ITEMS[id][3]) return true;
    if (id === "books") return (K.books?.state?.total || 0) >= 3;
    if (id === "trophy") return Object.keys(K.teamProj?.state?.grades || {}).some(g => g[0] === "A");
    if (id === "medal") return !!K.busRally?.state?.medals?.gold;
    if (id === "woodmade") return (K.woodshop?.state?.n || 0) >= 1;
    if (id === "score") return (K.choir?.state?.concerts || 0) >= 1;
    if (id === "badges") return Object.keys(K.titles?.state?.got || {}).length >= 5;
    return false;
  };
  const WALLS = [["#e8dcc6", ["크림", "Cream"]], ["#cfe0d4", ["민트", "Mint"]], ["#d6d9ef", ["라벤더", "Lavender"]], ["#f1d1c6", ["살구", "Apricot"]], ["#c9d6e3", ["하늘", "Sky"]]];
  const TIERS = [[0, ["썰렁한 방", "A bare room"]], [5, ["사람 사는 방", "A lived-in room"]], [10, ["아늑한 방", "A cozy room"]], [15, ["다들 놀러 오고 싶은 방", "The room everyone wants to visit"]]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const W = () => K.wallet, won = n => W()?.won?.(n) ?? n + "";
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const cozy = () => Object.values(S.on).reduce((s, id) => s + (ITEMS[id]?.[4] || 0), 0);
    const tier = () => { let t = TIERS[0]; for (const x of TIERS) if (cozy() >= x[0]) t = x; return t; };
    function buy(id) {
      const it = ITEMS[id]; if (!it || S.own[id]) return false;
      if (it[3]) { if (!W()?.spend?.(it[3], L(`내 방: ${it[2][0]}`, `My room: ${it[2][1]}`))) return false; }
      else if (!unlocked(id)) return false;
      S.own[id] = 1; S.on[it[0]] = id; save(); K.emit("roomBuy", { id, slot: it[0] }); return true;
    }
    function place(id) { const it = ITEMS[id]; if (!it || !S.own[id]) return false; if (S.on[it[0]] === id) delete S.on[it[0]]; else S.on[it[0]] = id; save(); return true; }
    function invite(id) {
      if (S.inv === day() || (K.bonds?.level?.(id) || 0) < 1) return null;
      const ids = Object.values(S.on); if (!ids.length) return null;
      const top = ids.slice().sort((a, b) => ITEMS[b][4] - ITEMS[a][4] || a.localeCompare(b))[(day() + id.length) % Math.min(2, ids.length)];
      const c = cozy(), n = c >= 10 ? 4 : 3;
      S.inv = day(); S.visits++; S.guests = { ...(S.guests || {}), [id]: (S.guests?.[id] || 0) + 1 }; save();
      K.bonds?.add?.(id, n, "room"); K.rpg?.addXP?.(15, L("방에 친구 초대", "Had a friend over"));
      K.emit("roomVisit", { id, cozy: c });
      return { id, item: top, line: P(ITEMS[top][5]), n };
    }
    // 잠잘 때 아늑함 보너스
    K.on("sleep", () => { const c = cozy(); if (c >= 3) { const xp = Math.min(25, 5 + c); K.rpg?.addXP?.(xp, L("아늑한 내 방에서 푹 잤다", "Slept well in your cozy room")); } });

    let dialog = null, tab = "room";
    const css = el("style");
    css.textContent = "#myroom .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#myroom .room{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;border-radius:14px;padding:12px;margin:8px 0;border:4px solid #6b4f3a}"
      + "#myroom .slot{background:rgba(255,255,255,.45);border-radius:10px;min-height:74px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#3b2f1e;font-size:12px}#myroom .slot b{font-size:34px;line-height:1.1}#myroom .slot.empty{opacity:.55}"
      + "#myroom ul{list-style:none;padding:0;margin:6px 0}#myroom li{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 10px;margin:0 0 5px;border-radius:10px;background:#1d2a3e;font-size:14px}#myroom li small{color:#9fb3c8;display:block}#myroom button{color:#eef2ff!important}#myroom .say{background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#myroom .tabs{display:flex;gap:6px;flex-wrap:wrap}#myroom .tabs .on{outline:2px solid #f2cc8f}";
    document.head.append(css);
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "myroom"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function roomView() {
      const g = el("div", "room"); g.style.background = WALLS[S.wall % WALLS.length][0];
      for (const s of ["wall", "window", "shelf", "desk", "bed", "floor"]) {
        const id = S.on[s], d = el("div", "slot" + (id ? "" : " empty")); d.dataset.slot = s;
        d.append(el("b", null, id ? ITEMS[id][1] : "＋"), el("span", null, id ? P(ITEMS[id][2]) : P(SLOTS[s])));
        g.append(d);
      }
      return g;
    }
    function open(t, msg) {
      tab = t || tab;
      const h = el("h2", null, L("🛏️ 내 방", "🛏️ My room")); h.style.margin = "0 0 4px";
      const parts = [h, el("p", "sub", L(`${P(tier()[1])} (아늑함 ${cozy()}). 지갑 ${won(W()?.balance?.() ?? 0)}`, `${P(tier()[1])} (coziness ${cozy()}). Wallet ${won(W()?.balance?.() ?? 0)}`))];
      const tabs = el("div", "tabs");
      for (const [k, n] of [["room", ["방 보기", "Room"]], ["shop", ["가구 사기", "Furniture"]], ["invite", ["친구 초대", "Invite"]]]) { const b = btn(P(n), () => open(k)); b.dataset.tab = k; if (k === tab) b.className = "on"; tabs.append(b); }
      parts.push(tabs);
      if (msg) parts.push(el("div", "say", msg));
      if (tab === "room") {
        parts.push(roomView());
        const r = el("div", "tabs"); r.append(el("span", "sub", L("벽지:", "Wallpaper:")));
        WALLS.forEach((w, i) => { const b = btn(P(w[1]), () => { S.wall = i; save(); open("room"); }); if (i === S.wall) b.className = "on"; r.append(b); });
        parts.push(r, el("p", "sub", L("아늑함 3 이상이면 잘 때 XP 보너스. 가구는 '가구 사기'에서 놓고 뺄 수 있어요.", "Coziness 3+ gives bonus XP when you sleep. Place or remove furniture under Furniture.")));
      } else if (tab === "shop") {
        const ul = el("ul");
        for (const [id, it] of Object.entries(ITEMS)) {
          const li = el("li"), info = el("div"), own = !!S.own[id], on = S.on[it[0]] === id;
          info.append(document.createTextNode(`${it[1]} ${P(it[2])} `), el("small", null, `${P(SLOTS[it[0]])}, ${L("아늑함", "cozy")} +${it[4]}, ` + (it[3] ? won(it[3]) : L(`조건: ${it[6][0]}`, `Unlock: ${it[6][1]}`))));
          let b;
          if (own) b = btn(on ? L("빼기", "Remove") : L("놓기", "Place"), () => { place(id); open("shop"); });
          else if (it[3]) b = btn(L("사기", "Buy"), () => open("shop", buy(id) ? L(`${it[1]} ${P(it[2])} 들였다!`, `Got the ${P(it[2])}!`) : L("돈이 모자라요. 알바로 벌어 와요.", "Not enough money. Earn some with jobs.")));
          else { b = btn(unlocked(id) ? L("받기", "Claim") : "🔒", () => open("shop", buy(id) ? L(`${it[1]} ${P(it[2])} 선반에 올렸다!`, `Put the ${P(it[2])} on the shelf!`) : L("아직 조건이 안 됐어요.", "Not unlocked yet."))); b.disabled = !unlocked(id); }
          b.dataset.item = id; li.append(info, b); ul.append(li);
        }
        parts.push(ul);
      } else {
        const done = S.inv === day();
        parts.push(el("p", "sub", done ? L("오늘은 이미 손님이 다녀갔어요. 내일 또 불러요.", "You already had a guest today. Invite someone tomorrow.") : L("하루 한 명, 우정 1단계 이상인 사람을 부를 수 있어요.", "Invite one friend (level 1+) per day.")));
        if (!done) {
          const ul = el("ul"), ks = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
          if (!ks.length) parts.push(el("p", null, L("아직 부를 만큼 친한 사람이 없어요. 캠퍼스에서 더 이야기해 봐요.", "No one close enough yet. Chat more around campus.")));
          for (const id of ks.slice(0, 10)) {
            const li = el("li"), b = btn(L("초대", "Invite"), () => { const r = invite(id); if (!r) return open("invite", L("방이 텅 비어서 부르기 민망해요. 가구부터 하나.", "The room's too empty to invite anyone. Get some furniture first.")); open("room", `${emo(id)} ${nm(id)}: "${r.line}" ` + L(`(우정 +${r.n})`, `(+${r.n} friendship)`)); });
            b.dataset.guest = id; li.append(el("span", null, `${emo(id)} ${nm(id)} ${"♥".repeat(K.bonds?.level?.(id) || 0)}`), b); ul.append(li);
          }
          parts.push(ul);
        }
      }
      frame(parts);
    }
    // 기숙사 건물 카드 단추
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "dorm") return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#myroom-card")?.remove();
      const box = el("div", "fact"); box.id = "myroom-card";
      const b = btn(L("🛏️ 내 방 가기", "🛏️ Go to my room"), () => { K.closeCard?.(); open("room"); }); b.id = "myroom-open"; box.append(b); row.before(box);
    });
    K.myRoom = { open, buy, place, cozy, invite, unlocked, get state() { return S; }, ITEMS };
  });
})();
