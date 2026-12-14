/* campus-phone.js: 📱 휴대폰 (koreaworld-rpg phone.js를 KRPG로 다시 씀)
   I 키나 📱 단추로 꺼낸다. 위쪽 위젯(시각, 잔액, 기분, 가까운 정류장의 다음 버스, 가까운 공공자전거)과
   앱 칸(이미 있는 창들을 한곳에 모음). 앱은 그 기능이 켜져 있을 때만 보인다.
   다음 버스는 정류장마다 게임 시각 8분 간격으로 오는 것으로 친 예상값이다.
   이벤트 phoneApp {id}  API KRPG.phone = {open(), close(), apps()}  끄기 ?phone=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]phone=0/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);

  K.onBuilt(() => {
    const APPS = () => [
      ["map", "🗺️", ["지도", "Map"], () => K.gwanakUI?.openMap?.()],
      ["bus", "🚌", ["버스", "Bus"], () => K.transit?.open?.()],
      ["city", "🚏", ["시내 놀거리", "City fun"], () => K.cityHub?.open?.()],
      ["today", "🎯", ["오늘 뭐 하지", "Today"], () => K.todayPick?.open?.()],
      ["feed", "📸", ["친구 스토리", "Stories"], () => K.friendFeed?.open?.()],
      ["fnote", "📒", ["취향 노트", "Taste notes"], () => K.friendNote?.open?.()],
      ["paper", "📜", ["롤링페이퍼", "Rolling paper"], () => K.rollingPaper?.open?.()],
      ["weather", "🌦️", ["날씨", "Weather"], () => K.weather?.open?.()],
      ["chat", "💬", ["단톡", "Chats"], () => K.regulars?.open?.()],
      ["bonds", "🤝", ["인맥", "Friends"], () => K.bonds?.open?.()],
      ["town", "🏘️", ["이웃", "Neighbors"], () => K.townfolk?.open?.()],
      ["hoods", "🏡", ["동네 정", "Hood ties"], () => K.hoods?.open?.()],
      ["storymap", "🗺️", ["이야기 지도", "Story map"], () => K.storyMap?.open?.()],
      ["bphoto", "📷", ["창밖 사진첩", "Window album"], () => K.busPhoto?.open?.()],
      ["wbingo", "🪟", ["창밖 빙고", "Window bingo"], () => K.windowBingo?.open?.()],
      ["blines", "🚏", ["노선 수첩", "Bus lines"], () => K.busLine?.open?.()],
      ["diary", "📔", ["교환일기", "Exchange diary"], () => K.diary?.open?.()],
      ["flog", "📖", ["우정 연대기", "Friend log"], () => K.friendLog?.open?.()],
      ["hletter", "✉️", ["손편지", "Letters"], () => K.handLetter?.open?.()],
      ["tweek", "🗓️", ["교통 미션", "Transit missions"], () => K.transitWeek?.open?.()],
      ["vote", "🗳️", ["주말 투표", "Weekend poll"], () => K.weekendVote?.open?.()],
      ["board", "📋", ["의뢰", "Requests"], () => K.board?.open?.()],
      ["life", "🙂", ["생활", "Life"], () => K.life?.open?.()],
      ["bag", "🎒", ["가방", "Bag"], () => K.bag?.open?.()],
      ["skills", "📊", ["능력치", "Stats"], () => K.skills?.open?.()],
      ["journal", "📒", ["기록", "Records"], () => K.journal?.open?.()],
      ["people", "⭐", ["인물 도감", "People"], () => K.specials?.book?.()],
      ["story", "🌟", ["이야기", "Story"], () => K.mainstory?.open?.()],
      ["search", "🔎", ["검색", "Search"], () => K.search?.open?.()],
      ["tour", "🎫", ["투어", "Tours"], () => K.tours?.open?.()],
      ["views", "🏔️", ["전망", "Views"], () => K.views?.open?.()],
      ["taxi", "🚕", ["택시", "Taxi"], () => K.taxi?.open?.()],
      ["trips", "🧳", ["이동 기록", "Trips"], () => K.trips?.open?.()],
      ["birds", "🐦", ["탐조 수첩", "Bird notebook"], () => K.birding?.app?.()],
      ["dialect", "📗", ["충청 말 수첩", "Local speech"], () => K.dialect?.open?.()],
      ["sugang", "🖱️", ["수강신청", "Registration"], () => K.sugang?.open?.()],
      ["alerts", "🔔", ["알림 기록", "Notifications"], () => K.toastLog?.open?.()],
      ["codex", "🗂️", ["놀거리 도감", "Activity codex"], () => K.codex?.open?.()],
      ["langtest", "📝", ["어학 시험", "Language test"], () => K.langTest?.open?.()],
      ["tutor", "✏️", ["과외", "Tutoring"], () => K.homeTutor?.open?.()],
      ["tix", "🎟️", ["티켓팅", "Ticketing"], () => K.ticketing?.open?.()],
      ["bookclub", "📖", ["독서 모임", "Book club"], () => K.bookClub?.open?.()],
      ["texts", "💌", ["문자", "Texts"], () => K.texts?.open?.()],
      ["clubs", "🎪", ["동아리", "Clubs"], () => K.clubs?.open?.()],
      ["roommate", "🛏️", ["룸메", "Roommate"], () => K.roommate?.open?.()],
      ["planner", "📅", ["일정", "Planner"], () => K.planner?.open?.()],
      ["mybday", "🎂", ["내 생일", "Birthday"], () => K.myBirthday?.open?.()],
      ["gather", "🍻", ["모임", "Gather"], () => K.gathering?.open?.()],
      ["cards", "🃏", ["카드", "Cards"], () => K.cards?.open?.()],
      ["market", "🥕", ["중고", "Resale"], () => K.secondhand?.open?.()],
      ["album", "📔", ["앨범", "Album"], () => K.scrapbook?.open?.()],
      ["homebus", "🎫", ["귀성 버스", "Holiday bus"], () => K.homecoming?.open?.()],
      ["meetplan", "📆", ["약속 잡기", "Meetup plan"], () => K.meetPlan?.open?.()],
      ["capsule", "⏳", ["타임캡슐", "Time capsule"], () => K.timeCapsule?.open?.()],
      ["ledger", "📒", ["가계부", "Budget"], () => K.ledger?.open?.()],
      ["balance", "🆚", ["밸런스 게임", "Would you rather"], () => K.balance?.open?.()],
      ["podcast", "🎙️", ["팟캐스트", "Podcast"], () => K.podcast?.open?.()],
      ["playlist", "🎧", ["플레이리스트", "Playlist"], () => K.playlist?.open?.()],
      ["family", "👪", ["가족 단톡", "Family chat"], () => K.familyChat?.open?.()],
      ["news", "📰", ["학보", "Campus paper"], () => K.interview?.open?.()],
      ["babyak", "🍚", ["밥약", "Sunbae meals"], () => K.babyak?.open?.()],
      ["match", "🔗", ["친구 이어 주기", "Introduce friends"], () => K.matchFriends?.open?.()],
      ["idcard", "🪪", ["학생증 찾기", "Lost ID"], () => K.lostCard?.open?.()]
    ].filter(a => {
      const need = { map: K.gwanakUI?.openMap, bus: K.transit, city: K.cityHub, today: K.todayPick, weather: K.weather, feed: K.friendFeed, fnote: K.friendNote, hoods: K.hoods, diary: K.diary, vote: K.weekendVote, tweek: K.transitWeek, hletter: K.handLetter, flog: K.friendLog, storymap: K.storyMap, bphoto: K.busPhoto, wbingo: K.windowBingo, blines: K.busLine, capsule: K.timeCapsule, ledger: K.ledger, balance: K.balance, podcast: K.podcast, playlist: K.playlist, match: K.matchFriends, babyak: K.babyak, news: K.interview, family: K.familyChat, idcard: K.lostCard?.state?.step === "lost" ? K.lostCard : null, meetplan: K.meetPlan, homebus: K.homecoming, paper: K.rollingPaper, texts: K.texts, clubs: K.clubs, roommate: K.roommate, planner: K.planner, mybday: K.myBirthday, gather: K.gathering, cards: K.cards, market: K.secondhand, album: K.scrapbook, chat: K.regulars, bonds: K.bonds, town: K.townfolk, board: K.board, life: K.life, bag: K.bag, skills: K.skills, journal: K.journal, people: K.specials?.book, story: K.mainstory, search: K.search, tour: K.tours, views: K.views, taxi: K.taxi, trips: K.trips, alerts: K.toastLog, codex: K.codex, langtest: K.langTest, tutor: (K.homeTutor?.state?.cur || K.homeTutor?.state?.offer || K.homeTutor?.state?.last) ? K.homeTutor : null, tix: (K.ticketing?.state?.cur || K.ticketing?.state?.n) ? K.ticketing : null, bookclub: (K.bookClub?.state?.n || K.books?.state?.total) ? K.bookClub : null, dialect: Object.keys(K.dialect?.state?.heard || {}).length ? K.dialect : null, birds: K.birding?.state?.n ? K.birding : null, sugang: K.sugang?.isOpen?.() ? K.sugang : null }[a[0]];
      return !!need;
    });
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const css = document.createElement("style");
    css.textContent = "#phone{width:min(330px,92vw);max-height:86vh;padding:14px 12px 10px;border-radius:30px;border:6px solid #1b1f27;background:linear-gradient(170deg,#24324a,#141a26);color:#eef2f8}#phone .bar{display:flex;justify-content:space-between;font-size:12px;opacity:.8;margin:0 6px 8px}#phone .wid{background:#ffffff14;border-radius:14px;padding:8px 10px;margin:0 0 6px;font-size:13px;line-height:1.45}#phone .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px 6px;margin:10px 0 8px}#phone .app{display:flex;flex-direction:column;align-items:center;gap:3px;background:none;border:0;color:inherit;font:inherit;font-size:11px;cursor:pointer;padding:0}#phone .app b{display:grid;place-items:center;width:48px;height:48px;border-radius:14px;background:#ffffff1f;font-size:24px}#phone .app:focus-visible b,#phone .app:hover b{background:#ffffff38}#phone .home{display:block;margin:6px auto 0;width:90px;height:5px;border-radius:3px;border:0;background:#ffffff66;cursor:pointer}#phone .app{position:relative}#phone .app[hidden]{display:none}#phone .tabs{display:flex;gap:4px;margin:8px 0 0}#phone .tab{flex:1;background:#1d2a3e;border:0;border-radius:10px;color:#cfd8e6;font:inherit;font-size:12px;padding:5px 0;cursor:pointer}#phone .tab.on{background:#3b5b8a;color:#fff}#phone .app i.badge{position:absolute;top:2px;right:8px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#e5484d;color:#fff;font:700 11px/18px system-ui,sans-serif;font-style:normal;text-align:center}";
    document.head.append(css);
    let dialog = null;
    function widgets() {
      const out = [], p = K.player?.pos;
      const w = K.wallet ? K.wallet.won(K.wallet.balance()) : null, mood = K.life ? ["😫", "😟", "😐", "🙂", "😄"][K.life.mood()] : "";
      out.push(L(`${mood} 잔액 ${w ?? "-"}`, `${mood} Balance ${w ?? "-"}`));
      const stops = K.transit?.stops?.() || [];
      if (p && stops.length) {
        const s = stops.map(s => ({ s, d: Math.hypot(s.x - p.x, s.z - p.z) })).sort((a, b) => a.d - b.d)[0];
        const eta = 8 - Math.floor((K.clock?.minutes ?? 0) % 8);
        const nm = s.s.n ? L(s.s.n, s.s.en && s.s.en !== s.s.n ? s.s.en : "Bus stop") : L("정류장", "Bus stop");
        out.push(L(`🚏 ${nm} ${Math.round(s.d)}m, 다음 버스 약 ${eta}분`, `🚏 ${nm} ${Math.round(s.d)} m, next bus in ~${eta} min`));
      }
      const docks = K.bikeShare?.spots || [];
      if (p && docks.length) {
        const b = docks.map(s => ({ s, d: Math.hypot(s.x - p.x, s.z - p.z) })).sort((a, c) => a.d - c.d)[0];
        out.push(K.bikeRide?.riding?.() ? L("🚲 자전거 타는 중", "🚲 Riding a bike") : L(`🚲 가까운 대여소 ${Math.round(b.d)}m, ${b.s.count}대`, `🚲 Nearest dock ${Math.round(b.d)} m, ${b.s.count} bikes`));
      }
      return out;
    }
    const BADGE = {
      texts: () => K.texts?.unread?.() || 0,
      feed: () => Math.min(K.friendFeed?.state?.unseen || 0, 9),
      paper: () => (K.rollingPaper?.state?.unread != null ? 1 : 0),
      vote: () => (K.weekendVote?.cur && !K.weekendVote.cur.pick ? 1 : 0),
      today: () => (K.todayPick?.picks?.() || []).some(p => p.id === "sleep" || p.id === "eat") ? 1 : 0,
      clubs: () => (K.clubs?.now?.() ? 1 : 0),
      homebus: () => (K.homecoming?.isOpen?.() && K.homecoming.state.key !== K.homecoming.next()?.key ? 1 : 0),
      meetplan: () => (K.meetPlan?.state?.cur && !K.meetPlan.state.cur.plan ? 1 : 0),
      capsule: () => (K.timeCapsule?.due?.() ? 1 : 0),
      babyak: () => (K.babyak?.state?.req ? 1 : 0),
      playlist: () => (K.playlist?.ask?.() ? 1 : 0),
      podcast: () => (K.podcast?.canRecord?.() && K.podcast.state.ep > 0 ? 1 : 0),
      balance: () => (K.balance && !K.balance.today().done && K.balance.today().ids.length ? 1 : 0),
      idcard: () => (K.lostCard?.state?.step === "lost" ? 1 : 0),
      sugang: () => (K.sugang?.isOpen?.() && !K.sugang.state.done ? 1 : 0),
      alerts: () => Math.min(K.toastLog?.unseen?.() || 0, 9),
      town: () => Object.values(K.townfolk2?.state?.st || {}).filter(v => v === 1 || v === 2).length
    };
    // 앱 묶음 탭: 전체, 친구, 시내, 나. 단추는 모두 두고 탭에 없는 것만 숨긴다(시험이 data-app으로 누름).
    const TABS = [["all", ["전체", "All"]], ["friends", ["친구", "Friends"]], ["city", ["시내", "City"]], ["me", ["나", "Me"]]];
    const GROUP = {
      friends: "tix babyak balance podcast playlist match meetplan feed fnote paper chat bonds diary flog hletter vote people texts roommate gather mybday",
      city: "birds bookclub dialect homebus map bus city storymap bphoto wbingo blines tweek town hoods tour views taxi trips market weather"
    };
    const groupOf = id => Object.keys(GROUP).find(g => GROUP[g].split(" ").includes(id)) || "me";
    let tab = "all";
    const blocked = () => K.play?.asking || K.gooseCinema?.active;
    function open() {
      if (blocked() || (!dialog?.open && document.querySelector("dialog[open]"))) return;
      if (!dialog) {
        dialog = el("dialog"); dialog.id = "phone"; dialog.setAttribute("aria-label", L("휴대폰", "Phone"));
        dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog);
      }
      const bar = el("div", "bar"); bar.append(el("span", null, K.clock?.label || ""), el("span", null, "📶 🔋"));
      const wid = el("div", "wid"); for (const t of widgets()) wid.append(el("div", null, t));
      const grid = el("div", "grid"), tabs = el("div", "tabs"), apps = APPS(), dots = {};
      for (const [id] of apps) { const nb = (() => { try { return BADGE[id]?.() || 0; } catch (e) { return 0; } })(); if (nb) dots[groupOf(id)] = dots.all = 1; }
      for (const [k, n] of TABS) {
        const t = el("button", "tab" + (tab === k ? " on" : ""), L(n[0], n[1]) + (dots[k] && k !== "all" ? " •" : "")); t.type = "button"; t.dataset.tab = k;
        t.onclick = () => { tab = k; for (const b of grid.children) b.hidden = tab !== "all" && groupOf(b.dataset.app) !== tab; for (const x of tabs.children) x.classList.toggle("on", x.dataset.tab === tab); };
        tabs.append(t);
      }
      for (const [id, ic, n, fn] of apps) {
        const b = el("button", "app"); b.type = "button"; b.dataset.app = id;
        b.append(el("b", null, ic), el("span", null, L(n[0], n[1])));
        // 알림 숫자: 안 읽은 문자, 지금 열린 동아리 모임 등
        const nb = (() => { try { return BADGE[id]?.() || 0; } catch (e) { return 0; } })();
        if (nb) { const d = el("i", "badge", nb > 9 ? "9+" : String(nb)); b.append(d); }
        b.onclick = () => { dialog.close(); K.emit("phoneApp", { id }); try { fn(); } catch (e) { console.warn("phone app", id, e); } };
        b.hidden = tab !== "all" && groupOf(id) !== tab;
        grid.append(b);
      }
      const home = el("button", "home"); home.type = "button"; home.setAttribute("aria-label", L("닫기", "Close")); home.onclick = () => dialog.close();
      dialog.replaceChildren(bar, wid, tabs, grid, home);
      if (!dialog.open) dialog.showModal(); K.player?.clearInput?.();
      dialog.querySelector(".app:not([hidden])")?.focus();
    }
    const close = () => dialog?.close();
    addEventListener("keydown", e => {
      if (blocked() || e.code !== "KeyI" || e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing || e.keyCode === 229) return;
      const t = e.target; if (t && (t.closest?.("input,textarea,select,[contenteditable=true]") || t.isContentEditable)) return;
      if (dialog?.open) { close(); e.preventDefault(); return; }
      if (document.querySelector("dialog[open]")) return;
      e.preventDefault(); open();
    }, true);
    if (K.addButton) K.addButton("phone", "📱", L("휴대폰 (I)", "Phone (I)"), open);
    // 알림이 있으면 휴대폰 단추(와 그 묶음)에 점
    let bAcc = 0, lastDot = null;
    K.onFrame(() => {
      const t = performance.now(); if (t - bAcc < 2000) return; bAcc = t;
      let n = 0; for (const f of Object.values(BADGE)) { try { n += f() || 0; } catch (e) {} }
      const dot = n > 0; if (dot === lastDot) return; lastDot = dot;
      document.getElementById("hx-phone")?.classList.toggle("dot", dot);
    });
    try { K.dock?.assign?.("phone", "me"); } catch (e) {}
    (K.helpLines = K.helpLines || []).push(L("📱 I 키로 휴대폰을 꺼내 앱을 열어요", "📱 Press I for your phone and its apps"));
    K.phone = { open, close, apps: () => APPS().map(a => a[0]), groupOf };
  });
})();
