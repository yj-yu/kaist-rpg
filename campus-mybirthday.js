/* campus-mybirthday.js: 🎂 내 생일. 휴대폰(I)의 🎂 앱에서 게임 달력 날짜 하나를 내 생일로 정한다.
   - 게임 날짜가 그날이 되고 8시가 넘으면 한 번: 친한 사이(K.bonds 1단계) 이상 특수 인물(최대 8명)이 💌 문자로 축하,
     룸메이트(신뢰 12 이상)도 한 줄. 친구 한 명에 XP 30, 가방에 🎂 생일 케이크(먹으면 30분 XP +10%).
   - 📅 일정에도 뜬다. 게임 해마다 한 번.
   저장 localStorage "kaist.mybirthday.v1" {date:"MM-DD"|null, done:{year:1}}
   이벤트 myBirthday {friends}  API KRPG.myBirthday = {open(), set(m, d), is(cal), celebrate(), state}  끄기 ?mybirthday=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]mybirthday=0/.test(location.search)) return;
  const L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.mybirthday.v1";
  let S = { date: null, done: {} };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
  const WISH = [
    ["생일 축하해! 오늘은 과제 생각하지 말고 맛있는 거 먹어.", "Happy birthday! Forget assignments today and eat something good."],
    ["축하해! 다음에 만나면 내가 커피 살게.", "Congrats! Coffee's on me next time we meet."],
    ["생일 축하! 케이크는 나눠 먹는 게 규칙이야. 한 조각 남겨 둬.", "Happy birthday! Cake is for sharing, that's the rule. Save me a slice."],
    ["오늘 태어나 줘서 고마워. 덕분에 이 학교가 조금 더 재밌어.", "Thanks for being born today. This school is a bit more fun because of you."],
    ["생축! 선물은 내 응원이야. 엄청 큰 걸로.", "Happy birthday! My gift is cheering for you. The extra-large size."],
    ["생일 축하해. 소원 빌었어? 나는 너 대신 하나 더 빌었어.", "Happy birthday. Made a wish? I made an extra one for you."],
    ["축하해! 오늘만큼은 알람 꺼도 돼.", "Congrats! Today you're allowed to turn off your alarm."],
    ["생일 축하! 올해는 좋은 일이 많을 거야. 내 감이 그래.", "Happy birthday! This year will be full of good things. I can feel it."]
  ];

  K.onBuilt(() => {
    const CAKE = { ic: "🎂", n: ["생일 케이크", "Birthday cake"], price: 0, buff: 30, d: ["30분 동안 XP +10%", "+10% XP for 30 min"] };
    setTimeout(() => { if (K.bag?.ITEMS && !K.bag.ITEMS.bdaycake) K.bag.ITEMS.bdaycake = CAKE; }, 0);
    const pad = n => String(n).padStart(2, "0");
    const is = c => !!S.date && !!c && `${pad(c.month)}-${pad(c.date)}` === S.date;
    function set(m, d) {
      m = Math.max(1, Math.min(12, +m || 1)); d = Math.max(1, Math.min(31, +d || 1));
      S.date = `${pad(m)}-${pad(d)}`; save(); K.refreshGoals?.(); return S.date;
    }
    function celebrate() {
      const c = K.clock?.calendar; if (!c || !is(c) || S.done[c.year]) return null;
      S.done[c.year] = 1; save();
      const day = K.clock?.day ?? 0, label = K.clock?.label || "";
      const friends = (K.specials?.list?.() || []).filter(n => n.met && (K.bonds?.level?.(n.id) || 0) >= 1).map(n => n.id).slice(0, 8);
      const box = K.texts?.state?.box;
      friends.forEach((id, i) => { if (box) box.unshift({ k: "thanks", id, i: 0, day, t: label, r: -1, msg: WISH[(i + c.date) % WISH.length] }); });
      const rm = K.roommate?.state;
      if (rm && rm.trust >= 12 && box) box.unshift({ k: "thanks", id: "roommate", i: 0, day, t: label, r: -1, msg: ["방에 작은 케이크 올려 뒀어. 초는 하나만 꽂았어. 나머지는 마음으로.", "Left a little cake in our room. Just one candle. Imagine the rest."] });
      if (box) { K.texts.state.box = box.slice(0, 30); try { localStorage.setItem("kaist.texts.v1", JSON.stringify(K.texts.state)); } catch (_) {} }
      K.bag?.add?.("bdaycake", 1);
      if (friends.length) K.rpg?.addXP?.(30 * friends.length, L("생일 축하", "Birthday wishes"));
      K.toast?.("🎂 " + L(`생일 축하해요! ${friends.length ? `친구 ${friends.length}명이 문자를 보냈어요. ` : ""}가방에 생일 케이크가 있어요.`, `Happy birthday! ${friends.length ? `${friends.length} friends texted you. ` : ""}There's a cake in your bag.`), true);
      K.emit("myBirthday", { friends: friends.length });
      K.refreshGoals?.(); return friends.length;
    }
    let acc = 0;
    K.onFrame(() => { const now = performance.now(); if (now - acc < 3000) return; acc = now; if (!S.date || !K.clock || K.clock.hour < 8) return; const c = K.clock.calendar; if (is(c) && !S.done[c.year]) celebrate(); });

    // 창
    const css = document.createElement("style");
    css.textContent = "#mybday{width:min(360px,92vw);border:0;border-radius:16px;padding:16px;background:#fff5f8;color:#3a1f2a}#mybday h3{margin:0 0 8px}" +
      "#mybday select,#mybday button{font:inherit;color:#3a1f2a!important;padding:6px 10px;border-radius:9px;border:1px solid #e3a8bb;background:#fff;margin:4px 4px 0 0}#mybday .sub{font-size:13px;color:#8a5a6a;margin:6px 0}";
    document.head.append(css);
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    let dlg = null;
    function open() {
      if (!dlg) { dlg = el("dialog"); dlg.id = "mybday"; document.body.append(dlg); }
      dlg.textContent = "";
      const ms = el("select"), ds = el("select");
      for (let m = 1; m <= 12; m++) { const o = el("option", null, L(`${m}월`, `M${m}`)); o.value = m; ms.append(o); }
      for (let d = 1; d <= 31; d++) { const o = el("option", null, L(`${d}일`, `${d}`)); o.value = d; ds.append(o); }
      if (S.date) { ms.value = +S.date.slice(0, 2); ds.value = +S.date.slice(3); }
      const ok = el("button", null, L("저장", "Save")); ok.onclick = () => { set(ms.value, ds.value); open(); };
      const c = el("button", null, L("닫기", "Close")); c.onclick = () => dlg.close();
      dlg.append(el("h3", null, L("🎂 내 생일", "🎂 My birthday")), el("div", "sub", S.date ? L(`게임 달력 ${+S.date.slice(0, 2)}월 ${+S.date.slice(3)}일. 그날 친구들이 축하해 줘요.`, `Game calendar ${S.date}. Your friends will celebrate that day.`) : L("게임 달력의 날짜 하나를 골라요. 친한 친구들이 그날 문자를 보내요.", "Pick a date on the game calendar. Close friends will text you that day.")), ms, ds, ok, c);
      if (!dlg.open) dlg.showModal();
    }
    K.myBirthday = { open, set, is, celebrate, get state() { return S; } };
  });
})();
