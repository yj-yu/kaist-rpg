/* campus-groupslot.js: 🕐 단톡방 모임 시간 잡기. 일요일 19~23시, 친구가 셋 이상(우정 1단계)이면 주마다 한 번.
   - 친구 셋과 나, 넷이 다음 주 평일에 두 시간 모일 때를 잡는다. 시간표: 월~금, 9~21시(한 칸 한 시간).
     칸마다 그 시간에 수업, 알바로 바쁜 사람 수가 보인다. 넷 다 비는 두 시간이어야 모두 온다.
     친구마다 바람이 하나씩 있다(아침은 힘듦, 저녁 알바, 금요일엔 본가, 점심 직후 졸림, 수요일 좋음 등). 바람을 어기면 투덜거린다.
   - 제안 두 번까지. 바쁜 사람이 있으면 그 친구가 안 된다고 답하고 다시 제안할 수 있다.
     모두 되고 투덜거림이 가장 적으면 별 둘(친구마다 우정 +2), 모두 되면 별 하나(+1), 끝내 못 맞추면 모임은 다음 주로.
   - make는 "가장 이른 빈 시간"이 바람을 더 어기는 주만 낸다.
   이벤트 groupSlot {stars, friends, first}
   API: KRPG.groupSlot = {open(), start(), propose(day, hour), cur(), cost, best, earliest, make, state}  저장 "kaist.groupslot.v1"  끄기 ?groupslot=0, 시험 ?groupslotany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]groupslot=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.groupslot.v1", ANY = /[?&]groupslotany=1\b/.test(location.search), H0 = 9, H1 = 21, LEN = 2;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const DAYS = [["월", "Mon"], ["화", "Tue"], ["수", "Wed"], ["목", "Thu"], ["금", "Fri"]];
  // 바람: [이름, 어겼는지(day, h), 말(ko, en), 투덜(ko, en)]
  const WISH = {
    am: [(d, h) => h < 11, ["아침 11시 전은 힘들어", "Before 11am is rough for me"], ["아침이라 눈이 반쯤 감겼어.", "I'm half asleep this early."]],
    pm: [(d, h) => h + LEN > 18, ["저녁 6시부턴 알바야", "I work from 6pm"], ["알바 늦을까 봐 시계만 보게 되네.", "I keep checking the clock, worried about work."]],
    fri: [(d, h) => d === 4, ["금요일엔 본가 가", "I go home on Fridays"], ["본가 가는 버스 한 대 미뤘어.", "I pushed my bus home back."]],
    lunch: [(d, h) => h === 13, ["점심 바로 뒤는 졸려", "Right after lunch I'm sleepy"], ["점심 먹고 바로라 자꾸 졸려.", "I keep nodding off after lunch."]],
    wed: [(d, h) => d !== 2, ["수요일이면 제일 좋아", "Wednesday would be best"], ["수요일이었으면 더 좋았을 텐데.", "Wednesday would have been nicer."]],
    late: [(d, h) => h + LEN > 20, ["8시 넘으면 기숙사 가야 돼", "I need to be back at the dorm by 8"], ["기숙사 들어가려면 뛰어야겠다.", "I'll have to run to make it back to the dorm."]],
    mon: [(d, h) => d === 0, ["월요일은 과제 마감날이야", "Monday is my deadline day"], ["마감 때문에 노트북만 보고 있을게.", "I'll be glued to my laptop for the deadline."]]
  };
  const WK = Object.keys(WISH);
  const free = (busy, d, h) => { for (let t = h; t < h + LEN; t++) if (busy[d][t - H0]) return false; return true; };
  // 그 시간에 바쁜 사람 번호들(0 = 나), 어긴 바람 수
  function cost(P, d, h) {
    if (!(d >= 0 && d < 5 && h >= H0 && h + LEN <= H1)) return null;
    const busy = P.busy.map((b, i) => free(b, d, h) ? -1 : i).filter(i => i >= 0);
    const soft = P.wish.map((w, i) => w && WISH[w][0](d, h) ? i : -1).filter(i => i >= 0);
    return { busy, soft };
  }
  function slots() { const o = []; for (let d = 0; d < 5; d++) for (let h = H0; h + LEN <= H1; h++) o.push([d, h]); return o; }
  function best(P) { let m = 99; for (const [d, h] of slots()) { const c = cost(P, d, h); if (!c.busy.length) m = Math.min(m, c.soft.length); } return m; }
  function earliest(P) { for (const [d, h] of slots()) { const c = cost(P, d, h); if (!c.busy.length) return [d, h, c.soft.length]; } return null; }
  function make(seed) {
    let v = mix("gs" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    for (let t = 0; t < 400; t++) {
      const busy = [0, 1, 2, 3].map(() => {
        const b = DAYS.map(() => Array(H1 - H0).fill(0));
        for (let d = 0; d < 5; d++) { const k = 1 + R(3); for (let j = 0; j < k; j++) { const s = R(H1 - H0 - 1), len = 1 + R(3); for (let q = s; q < Math.min(H1 - H0, s + len); q++) b[d][q] = 1; } }
        return b;
      });
      const pool = WK.slice(); const wish = [null]; for (let i = 0; i < 3; i++) wish.push(pool.splice(R(pool.length), 1)[0]);
      const P = { busy, wish }, m = best(P), e = earliest(P);
      if (m > 1 || !e || e[2] <= m) continue;
      let n = 0; for (const [d, h] of slots()) { const c = cost(P, d, h); if (!c.busy.length) n++; } if (n < 3 || n > 12) continue;
      return P;
    }
    return null;
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 20, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 19 && h() < 23);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const ready = () => isTime() && S.week !== wk() && friends().length >= 3;
    function start() {
      if (S.cur || !ready()) return null;
      const fs = friends(), m = mix("gsf" + wk()), pick = [];
      for (let i = 0; pick.length < 3 && i < fs.length * 3; i++) { const id = fs[(m + i * 7) % fs.length]; if (!pick.includes(id)) pick.push(id); }
      for (const id of fs) if (pick.length < 3 && !pick.includes(id)) pick.push(id);
      const P = make(wk()); if (!P) return null;
      S.cur = { P, fr: pick, tries: 0 }; S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const who = i => i === 0 ? L("나", "Me") : nm(S.cur.fr[i - 1]);
    function propose(dd, hh) {
      const c = S.cur; if (!c) return null;
      const z = cost(c.P, dd, hh); if (!z) return null;
      c.tries++;
      if (z.busy.length) { if (c.tries < 2) { save(); return { busy: z.busy, again: true }; } return { busy: z.busy, end: finish(0, c, dd, hh) }; }
      const st = z.soft.length <= best(c.P) ? 2 : 1;
      return { soft: z.soft, end: finish(st, c, dd, hh) };
    }
    function finish(st, c, dd, hh) {
      S.cur = null; S.n++; S.stars += st;
      S.last = { day: d(), stars: st, friends: c.fr.slice(), when: [dd, hh] }; save();
      if (st) c.fr.forEach(id => K.bonds?.add?.(id, st, "groupSlot"));
      K.rpg?.addXP?.(10 + st * 8, L("단톡방 모임 시간 잡기", "Group chat scheduling"));
      K.emit("groupSlot", { stars: st, friends: c.fr.slice(), first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, pick = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "groupslot"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🕐 단톡방: 모임 시간 잡기", "🕐 Group chat: pick a meeting time")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function table(c) {
      const t = el("div"); t.style.cssText = `display:grid;grid-template-columns:auto repeat(${H1 - H0},1fr);gap:2px;font-size:11px;margin:6px 0`;
      t.append(el("span"));
      for (let hh = H0; hh < H1; hh++) { const s = el("span", "sub", String(hh)); s.style.textAlign = "center"; t.append(s); }
      DAYS.forEach((dn, dd) => {
        t.append(el("span", "sub", L(dn[0], dn[1])));
        for (let hh = H0; hh < H1; hh++) {
          const n = c.P.busy.filter(b => b[dd][hh - H0]).length, can = hh + LEN <= H1;
          const b = btn(n ? String(n) : "", () => { if (can) { pick = [dd, hh]; open(); } });
          b.dataset.slot = dd + ":" + hh; b.style.cssText = `min-width:0;padding:5px 0;font-size:11px;color:#eef2ff;background:${n ? `rgba(248,113,113,${0.15 + n * 0.18})` : "rgba(134,239,172,0.18)"}`;
          if (pick && pick[0] === dd && hh >= pick[1] && hh < pick[1] + LEN) b.style.outline = "2px solid #fde047";
          t.append(b);
        }
      });
      return t;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "sub", L(`나, ${c.fr.map(nm).join(", ")}. 다음 주 평일 두 시간. 제안 ${2 - c.tries}번 남음`, `Me, ${c.fr.map(nm).join(", ")}. Two hours on a weekday next week. ${2 - c.tries} proposals left`)));
        const ch = el("div", "letter");
        c.fr.forEach((id, i) => ch.append(el("div", null, `${nm(id)}: "${L(...WISH[c.P.wish[i + 1]][1])}"`)));
        parts.push(ch);
        parts.push(el("p", "sub", L("칸 숫자는 그 시간에 바쁜 사람 수. 시작할 칸을 누르면 두 시간이 표시돼요.", "Cell numbers show how many are busy then. Tap a start cell to mark two hours.")));
        parts.push(table(c));
        if (pick) {
          const go = btn(L(`📨 ${L(...DAYS[pick[0]])} ${pick[1]}~${pick[1] + LEN}시로 제안`, `📨 Propose ${DAYS[pick[0]][1]} ${pick[1]}:00-${pick[1] + LEN}:00`), () => {
            const z = propose(pick[0], pick[1]); if (!z) return; pick = null;
            if (z.again) note = L(`${z.busy.map(who).join(", ")}: "나 그때 안 돼." 다시 골라 보자.`, `${z.busy.map(who).join(", ")}: "Can't make it then." Try again.`);
            else if (z.busy) note = L(`${z.busy.map(who).join(", ")}: "이번에도 안 되네." 모임은 다음 주로 미뤘다.`, `${z.busy.map(who).join(", ")}: "Still no good." The meetup slips to next week.`);
            else {
              const g = z.soft.map(i => i === 0 ? "" : `${nm(S.last.friends[i - 1])}: "${L(...WISH[c.P.wish[i]][2])}"`).filter(Boolean);
              note = z.end.stars === 2 ? L("다들 엄지 이모티콘을 보냈다. 모임 확정!", "Thumbs-up from everyone. Meetup confirmed!") : L("모임은 잡혔다.", "The meetup is set.");
              if (g.length) note += " " + g.join(" ");
            }
            open();
          }); go.dataset.go = "propose"; parts.push(go);
        }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}번 잡음, 별 ${S.stars}개`, `${S.n} scheduled, ${S.stars} stars`)));
      if (S.last && S.week === wk()) { parts.push(el("p", null, L("이번 주 단톡방은 조용하다.", "The group chat is quiet this week."))); return frame(parts); }
      if (friends().length < 3) { parts.push(el("p", null, L("친한 친구가 셋은 있어야 단톡방이 굴러가요.", "You need at least three friends for a group chat."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("일요일 저녁 19~23시에 단톡방이 시끄러워져요.", "The group chat lights up Sunday evenings, 19:00-23:00."))); return frame(parts); }
      parts.push(el("p", null, L("단톡방: \"다음 주에 한 번 모이자! 언제 돼?\" 다들 \"아무 때나\"라더니 시간표를 올리기 시작한다.", "Group chat: \"Let's meet next week! When works?\" Everyone says \"whenever\", then starts posting timetables.")));
      const go = btn(L("🕐 시간 맞춰 보기", "🕐 Find a time"), () => { start(); open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🕐", color: "#93c5fd", t: L("모임 시간 잡는 중", "Scheduling a meetup"), m: L(`제안 ${2 - S.cur.tries}번 남음`, `${2 - S.cur.tries} proposals left`), go: open, urgent: true };
      if (ANY || !ready()) return null;
      return { ic: "🕐", color: "#93c5fd", t: L("단톡방: 모임 언제 해?", "Group chat: when do we meet?"), m: L("일 19~23시", "Sun 19:00-23:00"), go: open, urgent: true };
    });
    K.groupSlot = { open, start, propose, cur, cost, best, earliest, make, WISH, get state() { return S; } };
  });
})();
