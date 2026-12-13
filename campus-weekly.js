/* campus-weekly.js: 📮 지난주 돌아보기. 게임 한 주(7일)가 넘어가면 지난주 기록을 한 장으로 보여 준다.
   - 한 주 동안 얻은 XP, 레벨업, 친해진 사람(우정 점수 가장 많이 오른 사람이 '이번 주의 친구'), 탄 버스와 지하철, 다 읽은 책,
     팀 프로젝트 학점, 랠리 메달, 알바, 친구 초대 같은 일을 센다. 있었던 일만 줄로 보인다.
   - 주가 바뀌면 알림과 목표판 줄이 생기고, 열면 XP +20(한 주에 한 번). 창을 저절로 띄우지 않는다. 지난 8주 기록은 '나의 기록'에서 다시 본다.
   이벤트 weeklyRecap {wk}
   API: KRPG.weekly = {open(wk), cur(), roll(force), state}  저장 "kaist.weekly.v1" {wk, cur:{..}, past:[]}  끄기 ?weekly=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]weekly=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.weekly.v1";
  const blank = wk => ({ wk, xp: 0, lv: 0, bond: {}, rides: 0, books: 0, team: null, medal: null, gigs: 0, guests: 0, talks: 0, towns: 0 });
  let S = { wk: null, cur: null, past: [], seen: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, past: o.past || [] }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const week = () => Math.floor((K.clock?.day ?? Math.floor(Date.now() / 864e5)) / 7);
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    // 주가 바뀌면 지난주를 past로
    function roll(force) {
      const w = week();
      if (!S.cur) { S.cur = blank(w); S.wk = w; save(); return null; }
      if (!force && S.cur.wk === w) return null;
      const done = S.cur; S.past.unshift(done); S.past.length = Math.min(S.past.length, 8);
      S.cur = blank(w); S.wk = w; save();
      const has = done.xp > 0 || done.rides || done.books || Object.keys(done.bond).length;
      if (has) { S.unread = done.wk; save(); K.toast?.("📮 " + L("지난주 돌아보기가 도착했어요. 목표판에서 열어 봐요.", "Your weekly review arrived. Open it from the goals panel.")); K.refreshGoals?.(); }
      return done;
    }
    const C = () => { roll(); return S.cur; };
    K.on("xp", e => { if (e?.n > 0) { C().xp += e.n; save(); } });
    K.on("levelup", () => { C().lv++; save(); });
    K.on("bondPts", e => { if (e?.id && e.n > 0) { const c = C(); c.bond[e.id] = (c.bond[e.id] || 0) + e.n; save(); } });
    K.on("busRide", e => { const c = C(); c.rides++; if (e?.first) c.towns++; save(); });
    K.on("bookRead", () => { C().books++; save(); });
    K.on("teamProject", e => { C().team = e?.grade || null; save(); });
    K.on("busRally", e => { if (e?.medal) { C().medal = e.medal; save(); } });
    K.on("gig", () => { C().gigs++; save(); });
    K.on("roomVisit", () => { C().guests++; save(); });
    K.on("specialTalk", () => { C().talks++; save(); });
    K.on("codexNew", e => { const c = C(); (c.firsts = c.firsts || []).push(e?.kind); save(); });
    // 시간이 흘러 주가 넘어가는지 가끔 본다
    let acc = 0; K.onFrame?.(dt => { acc += dt || 0; if (acc < 5) return; acc = 0; if (!document.querySelector("dialog[open]")) roll(); });

    let dialog = null;
    const css = el("style");
    css.textContent = "#weekly .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#weekly ul{list-style:none;padding:0;margin:8px 0}#weekly li{padding:8px 11px;margin:0 0 6px;border-radius:10px;background:#1d2a3e;font-size:14px;display:flex;gap:8px}#weekly .mvp{background:#2b2440;border:1px solid #b388eb;border-radius:12px;padding:10px 12px;margin:8px 0;line-height:1.55}#weekly button{color:#eef2ff!important}#weekly .end{font-style:italic;color:#cbd5e1;margin:8px 0}";
    document.head.append(css);
    const MEDAL = { gold: "🥇", silver: "🥈", bronze: "🥉" };
    const ENDS = [["다음 주도 너무 무리하지 말고.", "Don't overdo it next week either."], ["거위는 이번 주에도 화가 나 있었다.", "The geese were angry again this week."], ["좋은 한 주였다. 아마도.", "It was a good week. Probably."], ["다음 주 나에게: 빨래 좀 해.", "Note to next week's me: do the laundry."], ["학식은 이번 주에도 맛있었다.", "The cafeteria was good again this week."]];
    function open(wk, fresh) {
      const r = wk == null ? S.past[0] : S.past.find(p => p.wk === wk) || (S.cur?.wk === wk ? S.cur : null);
      if (!r) return null;
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "weekly"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const parts = [el("h2", null, L(`📮 ${r.wk + 1}주차 돌아보기`, `📮 Week ${r.wk + 1} in review`))];
      const top = Object.entries(r.bond).sort((a, b) => b[1] - a[1])[0];
      if (top) { const m = el("div", "mvp"); m.dataset.mvp = top[0]; m.textContent = L(`💜 이번 주의 친구: ${emo(top[0])} ${nm(top[0])} (우정 +${top[1]})`, `💜 Friend of the week: ${emo(top[0])} ${nm(top[0])} (+${top[1]} friendship)`); parts.push(m); }
      const ul = el("ul"), row = (ic, t) => { const li = el("li"); li.append(el("span", null, ic), el("span", null, t)); ul.append(li); };
      row("⭐", L(`XP ${r.xp.toLocaleString()}${r.lv ? `, 레벨업 ${r.lv}번` : ""}`, `${r.xp.toLocaleString()} XP${r.lv ? `, ${r.lv} level-ups` : ""}`));
      const nb = Object.keys(r.bond).length; if (nb) row("🤝", L(`가까워진 사람 ${nb}명, 말 건 횟수 ${r.talks}`, `${nb} people got closer, ${r.talks} chats`));
      if (r.rides) row("🚌", L(`버스, 지하철 ${r.rides}번${r.towns ? `, 처음 가 본 동네 ${r.towns}곳` : ""}`, `${r.rides} bus and metro rides${r.towns ? `, ${r.towns} new neighborhoods` : ""}`));
      if (r.books) row("📚", L(`다 읽은 책 ${r.books}권`, `${r.books} books finished`));
      if (r.team) row("👥", L(`팀 프로젝트 ${r.team}`, `Team project: ${r.team}`));
      if (r.medal) row(MEDAL[r.medal] || "🏁", L("대중교통 랠리 메달", "Transit rally medal"));
      if (r.gigs) row("💼", L(`알바 ${r.gigs}번`, `${r.gigs} job shifts`));
      if (r.firsts?.length) { const D = K.semester?.DEF || {}, names = r.firsts.filter(k => D[k]).slice(0, 4).map(k => `${D[k].ic} ${L(D[k].n[0], D[k].n[1])}`); row("🗂️", L(`처음 해 본 놀거리 ${r.firsts.length}가지: ${names.join(", ")}${r.firsts.length > 4 ? " 등" : ""}`, `${r.firsts.length} first-time activities: ${names.join(", ")}${r.firsts.length > 4 ? ", and more" : ""}`)); }
      if (r.guests) row("🛏️", L(`내 방 손님 ${r.guests}번`, `${r.guests} room guests`));
      parts.push(ul);
      const e = ENDS[(r.wk * 3 + r.rides) % ENDS.length]; parts.push(el("p", "end", L(e[0], e[1])));
      if (fresh && S.seen !== r.wk) { S.seen = r.wk; if (S.unread === r.wk) S.unread = null; save(); K.refreshGoals?.(); K.rpg?.addXP?.(20, L("지난주 돌아보기", "Weekly review")); K.emit("weeklyRecap", { wk: r.wk }); parts.push(el("p", "sub", "XP +20")); }
      if (S.past.length > 1) { const pr = el("div", "row"); for (const p of S.past.slice(0, 8)) { const b = btn(L(`${p.wk + 1}주`, `W${p.wk + 1}`), () => open(p.wk)); pr.append(b); } parts.push(pr); }
      const rr = el("div", "row"); rr.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(rr);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
      return r;
    }
    (K.goalHooks = K.goalHooks || []).push(() => S.unread != null ? { ic: "📮", color: "#b388eb", t: L("지난주 돌아보기", "Weekly review"), m: L("눌러서 열기, XP +20", "Tap to open, +20 XP"), go: () => open(S.unread, true) } : null);
    roll();
    K.weekly = { open, roll, cur: () => S.cur, get state() { return S; } };
  });
})();
