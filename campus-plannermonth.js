/* campus-plannermonth.js: 🗓️ 할 일 달력 "앞으로 한 달" 보기. 📅 이번 주 일정 창 아래에 단추를 붙인다.
   - 다음 주부터 4주(8~35일 뒤) 동안 K.planner.day(k)에 뜨는 일 가운데, 세 날 넘게 되풀이되는 일(주말 시티투어 같은 것)은 빼고 큰날만 날짜 순으로 보인다.
   - 생일, 축제, 국경일, 동생 방문, 후배의 날처럼 미리 알아 두면 좋은 날을 놓치지 않게.
   API: KRPG.plannerMonth = {list(), open()}  끄기 ?plannermonth=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]plannermonth=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const WD = [["일", "Sun"], ["월", "Mon"], ["화", "Tue"], ["수", "Wed"], ["목", "Thu"], ["금", "Fri"], ["토", "Sat"]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };

  K.onBuilt(() => {
    const calAt = k => { const c = K.clock?.calendar; if (!c) return null; const t = new Date(c.year, c.month - 1, c.date + k); return { month: t.getMonth() + 1, date: t.getDate(), weekday: t.getDay() }; };
    function list() {
      const P = K.planner; if (!P?.day) return [];
      const rows = [], seen = {};
      for (let k = 7; k < 35; k++) {
        let it = []; try { it = P.day(k) || []; } catch (e) {}
        for (const x of it) { const key = x.ic + x.t; seen[key] = (seen[key] || 0) + 1; rows.push({ k, ic: x.ic, t: x.t, key }); }
      }
      return rows.filter(r => seen[r.key] <= 3);
    }
    function open(box) {
      const host = box || document.getElementById("planner"); if (!host) return;
      host.querySelector("#plannermonth-list")?.remove();
      const wrap = el("div"); wrap.id = "plannermonth-list";
      wrap.append(el("h3", null, L("🗓️ 앞으로 한 달의 큰날", "🗓️ Big days in the coming month")));
      const rows = list();
      if (!rows.length) wrap.append(el("div", "e", L("아직 잡힌 큰날이 없어요", "No big days coming up yet")));
      for (const r of rows) { const c = calAt(r.k); wrap.append(el("div", "i", L(`${c.month}/${c.date}(${WD[c.weekday][0]}) ${r.ic} ${r.t}`, `${WD[c.weekday][1]} ${c.month}/${c.date} ${r.ic} ${r.t}`))); }
      const close = host.querySelector(":scope > button:last-of-type");
      if (close) close.before(wrap); else host.append(wrap);
      try { wrap.scrollIntoView({ block: "start" }); } catch (e) {}
    }
    const hook = () => {
      const P = K.planner; if (!P?.open || P.__month) return !!P?.__month;
      const o = P.open; P.open = function () { const r = o.apply(this, arguments); const dlg = document.getElementById("planner"); if (dlg && !dlg.querySelector("#plannermonth-btn")) { const b = el("button", null, L("🗓️ 앞으로 한 달 보기", "🗓️ Show the coming month")); b.id = "plannermonth-btn"; b.type = "button"; b.style.cssText = "margin:6px 6px 6px 0"; b.onclick = () => { b.remove(); open(dlg); }; const c = dlg.querySelector(":scope > button:last-of-type"); if (c) c.before(b); else dlg.append(b); } return r; };
      P.__month = true; return true;
    };
    if (!hook()) { let n = 0; const t = setInterval(() => { if (hook() || ++n > 40) clearInterval(t); }, 250); }
    K.plannerMonth = { list, open };
  });
})();
