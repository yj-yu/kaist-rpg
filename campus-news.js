/* campus-news.js: 오늘의 캠퍼스 소식. 관악 RPG의 campus-news('어제 캠퍼스 소식' 한 장)를 혼자 하기 기준으로 줄여 다시 만든 것.
   - 이번에 더한 기능들의 지금 상태를 한 장에 모은다: 열린 축제와 다음 축제, 이번 주 보물찾기, 오늘의 챌린지와 연속 출석,
     지금 시각에 나와 있는 특수 인물(못 만난 사람은 힌트만), 내 역할 이야기 다음 장소, 오늘 밤 별보기.
   - 서버, 메시 없음. 내 생활 판의 "오늘의 소식". 날짜가 바뀐 뒤 처음 들어오면 알림 한 줄로만 알려 준다.
   저장 localStorage "kaist.news.v1" {day}
   API: KRPG.news = { open(), items() }  끄기: ?news=0 */
(function () {
  "use strict";
  if (/[?&]news=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b);
  const KEY = "kaist.news.v1";
  K.onBuilt(function () {
    const bname = code => { const B = K.buildings.find(B => B.b.in && B.b.d === code); return B ? (I18N.lang === "en" && B.b.en) || B.b.n : code; };
    function items() {
      const out = [];
      const f = K.festival; const fa = f?.active?.();
      if (fa) out.push(["🎪", L("축제 기간이에요! 축제 달력에서 장소를 확인하세요.", "It's festival time! Check the festival calendar for the venue.")]);
      const d = K.daily?.today?.();
      if (d) { const n = d.filter(x => x.done).length, st = K.daily.state?.streak || 0; out.push(["📅", L(`오늘의 챌린지 ${n}/3${st ? `, 연속 ${st}일째` : ""}`, `Daily challenges ${n}/3${st ? `, ${st}-day streak` : ""}`)]); }
      const c = K.cluehunt?.state;
      if (c) out.push(["🗺️", c.done ? L("이번 주 보물은 이미 찾았어요. 월요일에 새 쪽지가 숨겨져요.", "You found this week's treasure. New notes on Monday.") : L(`이번 주 보물찾기 쪽지 ${c.step + (c.solved ? 1 : 0)}/5`, `This week's treasure hunt: note ${c.step + (c.solved ? 1 : 0)}/5`)]);
      const sp = K.specials?.present?.() || [], list = K.specials?.list?.() || [];
      if (sp.length) {
        const met = sp.filter(x => x.met).map(x => x.emoji).join(" "), un = sp.length - sp.filter(x => x.met).length;
        out.push(["⭐", L(`지금 캠퍼스에 특수 인물 ${sp.length}명이 나와 있어요${met ? ": " + met : ""}${un ? `, 처음 보는 사람 ${un}명` : ""}`, `${sp.length} special people are out now${met ? ": " + met : ""}${un ? `, ${un} you haven't met` : ""}`)]);
      } else if (list.length) out.push(["⭐", L("지금 시각엔 특수 인물이 안 보여요. 시간을 바꿔 다시 둘러보세요.", "No special people out at this hour. Try another time of day.")]);
      const r = K.role?.id && K.role.stories?.find(s => s.id === K.role.id), k = K.role?.step?.();
      if (r && k != null && k < r.sites.length) out.push(["🎭", L(`내 역할 이야기: 다음은 ${bname(r.sites[k])}`, `Role story: next stop ${bname(r.sites[k])}`)]);
      else if (!K.role?.id) out.push(["🎭", L("아직 역할이 없어요. 내 생활 판에서 골라 보세요.", "No role yet. Pick one in the My life menu.")]);
      const h = K.clock?.hour ?? new Date().getHours(), seen = Object.keys(K.stargaze?.state?.seen || {}).length;
      if (K.stargaze) out.push(["🔭", (h >= 19 || h < 5) ? L(`지금 노천극장 망원경으로 별을 볼 수 있어요 (도감 ${seen}/7)`, `The Amphitheater telescope is open now (logbook ${seen}/7)`) : L(`저녁 7시부터 노천극장에서 별보기 (도감 ${seen}/7)`, `Stargazing at the Amphitheater from 7 p.m. (logbook ${seen}/7)`)]);
      const rumor = K.specials?.rumor?.();
      if (rumor) out.push(["🗞️", L("오늘의 소문: ", "Today's rumor: ") + rumor]);
      const cp = K.fishing?.cup?.();
      if (cp) out.push(["🏆", L(`이번 주 월척 대회 내 기록: ${cp.best ? cp.best + "cm" : "아직 없음"}`, `Big fish cup, my best this week: ${cp.best ? cp.best + "cm" : "none yet"}`)]);
      const score = K.photoContest?.weeklyScore();
      if (score != null) out.push(["📸", L(`사진 공모전 이번 주 합계 ${score}/300점`, `Photo contest this week: ${score}/300`)]);
      const bingo = K.bingo?.weeklyProgress();
      if (bingo) out.push(["🎯", L(`캠퍼스 빙고 ${bingo.marked}/9칸, ${bingo.lines}줄`, `Campus bingo ${bingo.marked}/9 squares, ${bingo.lines} lines`)]);
      const myst = K.mystery?.rumor?.();
      if (myst) out.push(["🔎", L("이번 주 사건: ", "This week's case: ") + myst]);
      const legend = K.legends?.rumor?.();
      if (legend) out.push(["👻", L("캠퍼스 괴담: ", "Campus legend: ") + legend]);
      return out;
    }
    let dialog = null;
    const el = (tg, c, x) => { const e = document.createElement(tg); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const css = document.createElement("style");
    css.textContent = "#news ul{list-style:none;padding:0;margin:8px 0}#news li{display:flex;gap:10px;padding:8px 10px;margin:0 0 6px;border-radius:10px;background:#1d2a3e;line-height:1.5}#news li b{font-size:18px}#news .sub{color:#9fb3c8;font-size:13px;margin:4px 0}";
    document.head.append(css);
    function open() {
      if (!dialog) {
        dialog = el("dialog", "album"); dialog.id = "news"; dialog.setAttribute("aria-labelledby", "news-title");
        dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
        document.body.append(dialog);
      }
      dialog.replaceChildren();
      const h = el("h2", null, "📰 " + L("오늘의 캠퍼스 소식", "Campus news today")); h.id = "news-title";
      const sub = el("p", "sub", (K.clock?.date ? K.clock.date + " " : "") + (K.clock?.label || ""));
      const ul = el("ul"); for (const [i, t] of items()) { const li = el("li"); li.append(el("b", null, i), el("span", null, t)); ul.append(li); }
      const row = el("div", "row"), b = el("button", null, L("닫기", "Close")); b.type = "button"; b.onclick = () => dialog.close(); row.append(b);
      dialog.append(h, sub, ul, row);
      if (!dialog.open) dialog.showModal();
    }
    if (K.addButton) { K.addButton("news", "📰", L("오늘의 소식", "Campus news"), open); K.dock?.assign?.("news", "me"); }
    const today = new Date().toDateString();
    try { if (localStorage.getItem(KEY) !== today) { localStorage.setItem(KEY, today); setTimeout(() => K.toast?.("📰 " + L("오늘의 캠퍼스 소식이 나왔어요 (내 생활 메뉴)", "Today's campus news is out (My life menu)")), 12000); } } catch (_) {}
    K.news = { open, items };
  });
})();
