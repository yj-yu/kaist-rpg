/* campus-toastlog.js: 🔔 알림 기록(휴대폰 앱). 화면 위 알림은 2~4초면 사라지고 네 개가 넘으면 밀려난다.
   - K.toast를 감싸 최근 마흔 개를 날짜, 시각과 함께 남긴다. 같은 알림이 잇달아 오면 한 줄에 ×n으로 묶는다.
   - 금빛 알림(레벨 업, 칭호 같은 큰일)만 골라 보기 단추.
   - 조용히 모드: 화면에는 금빛 알림만 띄우고 나머지는 기록에만 남긴다(알림이 몰리는 날 화면이 덜 붐빈다). 안 본 알림 수는 🔔 앱 점으로.
   API: KRPG.toastLog = {open(), list(), clear(), state}  저장 "kaist.toastlog.v1"  끄기 ?toastlog=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]toastlog=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.toastlog.v1", MAX = 40;
  let S = { list: [], gold: false, quiet: false, unseen: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o && Array.isArray(o.list)) S = { ...S, ...o }; } catch (e) {}
  let tm = 0; const save = () => { clearTimeout(tm); tm = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }, 400); };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  function record(msg, gold) {
    const t = String(msg ?? "").trim(); if (!t) return;
    const day = K.clock?.day ?? 0, hm = K.clock?.label || "", last = S.list[S.list.length - 1];
    if (last && last.t === t && last.d === day) { last.n = (last.n || 1) + 1; last.h = hm; }
    else { S.list.push({ t, d: day, h: hm, g: gold ? 1 : 0 }); if (S.list.length > MAX) S.list.splice(0, S.list.length - MAX); }
    save(); if (dialog?.open) open();
  }
  // ui.js가 K.toast를 먼저 만든다. 그 뒤에 덮어쓰는 모듈이 있어도 한 번만 감싸도록 표시를 남긴다.
  function wrap() {
    const f = K.toast; if (typeof f !== "function" || f.__logged) return;
    const g = function (msg, gold) {
      try { record(msg, gold); } catch (e) {}
      if (S.quiet && !gold) { S.unseen = Math.min(99, (S.unseen || 0) + 1); return; }
      return f.apply(this, arguments);
    };
    g.__logged = true; K.toast = g;
  }
  wrap(); K.onBuilt?.(wrap);

  let dialog = null;
  function open() {
    if (!dialog) { dialog = el("dialog", "album"); dialog.id = "toastlog"; document.body.append(dialog); }
    const today = K.clock?.day ?? 0; if (!dialog?.open) { S.unseen = 0; save(); }
    const parts = [el("h2", null, L("🔔 알림 기록", "🔔 Notifications"))];
    parts.push(el("p", "sub", L("지나간 알림을 다시 봐요. 최근 마흔 개까지 남아요.", "Look back at missed notifications. The latest forty are kept.")));
    const box = el("div"); box.id = "toastlog-list"; box.style.cssText = "max-height:50vh;overflow:auto";
    const rows = S.list.filter(x => !S.gold || x.g).slice().reverse();
    if (!rows.length) box.append(el("p", null, S.gold ? L("큰 소식은 아직 없어요.", "No big news yet.") : L("아직 알림이 없어요.", "No notifications yet.")));
    let lastDay = null;
    for (const x of rows) {
      if (x.d !== lastDay) {
        lastDay = x.d; const k = today - x.d;
        box.append(el("p", "sub", k === 0 ? L("오늘", "Today") : k === 1 ? L("어제", "Yesterday") : L(`${k}일 전`, `${k} days ago`)));
      }
      const p = el("p", x.g ? "say" : null, `${x.h ? x.h + "  " : ""}${x.g ? "⭐ " : ""}${x.t}${x.n > 1 ? ` ×${x.n}` : ""}`);
      p.style.margin = "2px 0"; box.append(p);
    }
    parts.push(box);
    const r = el("div", "row");
    const gb = btn(S.gold ? L("모두 보기", "Show all") : L("⭐ 큰 소식만", "⭐ Big news only"), () => { S.gold = !S.gold; save(); open(); }); gb.id = "toastlog-gold";
    const cb = btn(L("비우기", "Clear"), () => { clear(); open(); }); cb.id = "toastlog-clear";
    const qb = btn(S.quiet ? L("🔕 조용히 끄기", "🔕 Quiet mode off") : L("🔕 조용히 켜기", "🔕 Quiet mode on"), () => { S.quiet = !S.quiet; save(); open(); }); qb.id = "toastlog-quiet";
    r.append(gb, qb, cb, btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
    if (S.quiet) parts.splice(2, 0, el("p", "sub", L("조용히 켜짐: 화면엔 큰 소식만 뜨고 나머지는 여기에만 쌓여요.", "Quiet mode is on: only big news pops up; everything else waits here.")));
    dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
  }
  function clear() { S.list = []; save(); }
  K.toastLog = { open, clear, list: () => S.list.slice(), quiet: v => { if (v != null) { S.quiet = !!v; save(); } return S.quiet; }, unseen: () => (S.quiet ? S.unseen || 0 : 0), get state() { return S; } };
})();
