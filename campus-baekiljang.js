/* campus-baekiljang.js: ✍️ 시민 백일장. 해마다 10월 둘째 토요일 10~13시, 둔산 수목원 잔디밭(300m)에서 열린다. 한 해 한 번.
   - 그 자리에서 시제(버스, 단풍, 친구, 집 가운데 하나)가 걸린다. 시 구절 여덟 개 가운데 넷을 골라 차례대로 네 줄 시를 짓는다.
   - 구절 몇 개는 플레이어가 겪은 일에서 나온다(핫팩을 써 봤거나, 계룡산에 다녀왔거나, 창밖 사진을 보냈거나, 엄마 전화를 받았거나). 겪은 구절은 늘 후보에 오른다.
   - 심사(순수 함수 judge): 시제에 맞는 줄 x 2, 감각(보기, 듣기, 냄새, 만지기) 가짓수, 셋째나 넷째 줄 돌려 말하기 +2, 줄 길이(음절) 차이 3 이하 +2, 겪은 구절 하나에 +1.
     장원 15 이상(10만 원), 차상 12 이상(5만 원), 차하 9 이상(3만 원), 그 밖은 입선.
   이벤트 baekiljang {theme, score, prize}
   API: KRPG.baekiljang = {open(), pick(i), submit(), judge(lines, theme), pool(), LINES, THEMES, state}  저장 "kaist.baekiljang.v1"  끄기 ?baekiljang=0, 시험 ?baekiljangany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]baekiljang=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.baekiljang.v1", ANY = /[?&]baekiljangany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const THEMES = { bus: ["버스", "Bus"], maple: ["단풍", "Autumn leaves"], friend: ["친구", "Friend"], home: ["집", "Home"] };
  const SENSE = { sight: ["보기", "sight"], sound: ["듣기", "sound"], smell: ["냄새", "smell"], touch: ["만지기", "touch"] };
  // [한국어, 영어, 시제 꼬리표, 감각, 돌려 말하기, 겪어야 나오는 조건 이름]
  const LINES = [
    ["창에 김이 서려 손가락으로 이름을 쓴다", "Fog on the window, I write a name with my finger", ["bus", "home"], "touch"],
    ["정류장 바람막이 아래 어깨를 붙인다", "Under the bus stop windbreak, our shoulders touch", ["bus", "friend"], "touch"],
    ["하차 벨 소리가 내 차례를 알려 준다", "The stop bell tells me it is my turn", ["bus"], "sound"],
    ["은행잎이 버스 바퀴를 따라 굴러간다", "Ginkgo leaves roll after the bus wheels", ["bus", "maple"], "sight"],
    ["능선이 불타도 아무도 데지 않는다", "The ridge is on fire and no one gets burned", ["maple"], "sight", 1],
    ["붉은 잎 하나 책갈피로 데려온다", "I bring one red leaf home as a bookmark", ["maple", "home"], "touch"],
    ["네가 웃으면 김밥 냄새가 난다", "When you laugh it smells like gimbap", ["friend"], "smell"],
    ["같은 노래를 다른 이어폰으로 듣는다", "The same song in two different earbuds", ["friend", "bus"], "sound"],
    ["말없이 걸어도 발소리는 둘이다", "We walk without a word, yet the footsteps are two", ["friend"], "sound", 1],
    ["엄마 전화는 늘 밥 먹었냐로 시작한다", "Mom's calls always start with 'Did you eat?'", ["home"], "sound"],
    ["기숙사 창문에 내 방 불빛 하나", "One light in the dorm window is mine", ["home"], "sight"],
    ["반찬통 뚜껑을 열면 부엌이 따라온다", "Open the side-dish box and the kitchen follows", ["home"], "smell", 1],
    ["그래도 내일은 첫차가 온다", "Still, the first bus comes tomorrow", ["bus", "home"], "sight", 1],
    ["멀리 있어도 같은 달을 본다", "Far apart, we look at the same moon", ["friend", "home"], "sight", 1],
    ["군고구마 냄새에 발이 먼저 멈춘다", "My feet stop first at the smell of roasted sweet potatoes", ["maple", "friend"], "smell"],
    ["주머니 속 핫팩이 차가운 손을 기억한다", "The hand warmer in my pocket remembers cold hands", ["friend", "bus"], "touch", 0, "cold"],
    ["삼불봉 철계단에서 숨이 단풍처럼 붉었다", "On the Sambulbong stairs my breath was red as the leaves", ["maple", "friend"], "sight", 0, "gyeryong"],
    ["창밖 사진을 보내면 답장이 먼저 웃는다", "Send a window photo and the reply laughs first", ["friend", "bus"], "sight", 0, "busphoto"],
    ["일요일 저녁 전화는 집까지 가는 막차", "The Sunday evening call is the last bus home", ["home", "bus"], "sound", 1, "homecall"]
  ];
  const syl = s => (s.match(/[가-힣]/g) || []).length;
  // 심사(순수): lines = LINES 번호 넷
  function judge(lines, theme) {
    const ls = lines.map(i => LINES[i]);
    const fit = ls.filter(x => x[2].includes(theme)).length * 2;
    const senses = new Set(ls.map(x => x[3])).size;
    const turn = ls.slice(2).some(x => x[4]) ? 2 : 0;
    const ns = ls.map(x => syl(x[0])), rhythm = Math.max(...ns) - Math.min(...ns) <= 3 ? 2 : 0;
    const own = ls.filter(x => x[5]).length;
    const total = fit + senses + turn + rhythm + own;
    const prize = total >= 15 ? 3 : total >= 12 ? 2 : total >= 9 ? 1 : 0;
    return { fit, senses, turn, rhythm, own, total, prize };
  }
  const PRIZE = [[["입선", "Honorable mention"], 0], [["차하", "Third prize"], 30000], [["차상", "Second prize"], 50000], [["장원", "Grand prize"], 100000]];
  let S = { year: -1, cur: null, n: 0, best: -1, wins: 0, poems: [] };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, poems: o.poems || [] }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const calAt = k => { const c = K.clock?.calendar; if (!c) return null; const t = new Date(c.year, c.month - 1, c.date + k); return { year: t.getFullYear(), month: t.getMonth() + 1, date: t.getDate(), weekday: t.getDay() }; };
    const isDay = c => c && c.month === 10 && c.weekday === 6 && c.date >= 8 && c.date <= 14;
    const year = () => K.clock?.calendar?.year ?? 2026;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const openNow = () => ANY || (isDay(calAt(0)) && h() >= 10 && h() < 13);
    const daysTo = () => { for (let k = 0; k <= 7; k++) if (isDay(calAt(k))) return k; return -1; };
    // 겪은 일
    const has = {
      cold: () => (K.cold?.state?.drank ?? -1) >= 0 || (K.cold?.state?.given || 0) > 0,
      gyeryong: () => (K.gyeryong?.state?.n || 0) > 0,
      busphoto: () => Object.keys(K.busPhoto?.state?.got || {}).length > 0,
      homecall: () => (K.homeCall?.state?.n || 0) > 0
    };
    const unlocked = i => { const w = LINES[i][5]; return !w || !!has[w]?.(); };
    // 오늘 후보 여덟: 겪은 구절은 모두, 나머지는 날마다 섞어서
    function pool() {
      const own = LINES.map((x, i) => i).filter(i => LINES[i][5] && unlocked(i));
      const rest = LINES.map((x, i) => i).filter(i => !LINES[i][5]).sort((a, b) => mix(d() + ":" + a) - mix(d() + ":" + b));
      return own.concat(rest).slice(0, 8).sort((a, b) => mix("o" + d() + ":" + a) - mix("o" + d() + ":" + b));
    }
    function begin() {
      if (S.cur || S.year === year() || !near() || !openNow()) return null;
      const keys = Object.keys(THEMES);
      S.cur = { theme: keys[mix("theme:" + year()) % keys.length], lines: [], pool: pool() }; save();
      return S.cur;
    }
    function pick(i) {
      const c = S.cur; if (!c || c.lines.length >= 4 || !c.pool.includes(i) || c.lines.includes(i)) return null;
      c.lines.push(i); save(); return c;
    }
    function undo() { const c = S.cur; if (c?.lines.length) { c.lines.pop(); save(); } }
    function submit() {
      const c = S.cur; if (!c || c.lines.length !== 4) return null;
      const r = judge(c.lines, c.theme);
      S.cur = null; S.year = year(); S.n++; S.best = Math.max(S.best, r.total); if (r.prize === 3) S.wins++;
      S.poems.push({ y: year(), day: d(), theme: c.theme, lines: c.lines, total: r.total, prize: r.prize }); S.poems = S.poems.slice(-5); save();
      const money = PRIZE[r.prize][1]; if (money) K.wallet?.earn?.(money, L("백일장 상금", "Writing contest prize"));
      K.rpg?.addXP?.(40 + r.total * 6, L("시민 백일장", "Citizens' writing contest"));
      K.life?.add?.("fun", 10 + r.prize * 4);
      K.emit("baekiljang", { theme: c.theme, score: r.total, prize: r.prize });
      return { ...r, theme: c.theme, lines: c.lines };
    }

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "baekiljang"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("✍️ 시민 백일장", "✍️ Citizens' writing contest")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const poemEl = ls => { const box = el("div", "say"); box.style.whiteSpace = "pre-line"; box.textContent = ls.map(i => P(LINES[i])).join("\n"); return box; };
    function result(r) {
      const parts = [el("p", null, L(`시제 '${P(THEMES[r.theme])}'`, `Theme: "${P(THEMES[r.theme])}"`)), poemEl(r.lines)];
      parts.push(el("p", "sub", L(`시제 ${r.fit}, 감각 ${r.senses}, 돌려 말하기 ${r.turn}, 가락 ${r.rhythm}, 내 이야기 ${r.own}`, `Theme ${r.fit}, senses ${r.senses}, turn ${r.turn}, rhythm ${r.rhythm}, own story ${r.own}`)));
      const pz = PRIZE[r.prize];
      parts.push(el("p", "say", r.prize === 3
        ? L(`심사위원이 단상에서 이름을 불렀다. ${P(pz[0])}! 상금 ${pz[1].toLocaleString()}원.`, `A judge calls your name from the stage. ${P(pz[0])}! ₩${pz[1].toLocaleString()} prize.`)
        : r.prize ? L(`${P(pz[0])}. 상금 ${pz[1].toLocaleString()}원. 심사평에 '마지막 줄이 오래 남는다'고 적혔다.`, `${P(pz[0])}. ₩${pz[1].toLocaleString()} prize. The judges note: "the last line lingers."`)
        : L("입선. 수목원 게시판에 시가 한 달 동안 붙는다. 그것만으로도 좋다.", "Honorable mention. Your poem goes up on the arboretum board for a month. That alone feels good.")));
      frame(parts);
    }
    function open() {
      const parts = [], c = S.cur;
      if (!c) {
        if (S.year === year()) { const p = S.poems[S.poems.length - 1]; parts.push(el("p", null, L("올해 백일장은 다녀왔어요. 내 시:", "You entered this year's contest. Your poem:"))); if (p) parts.push(poemEl(p.lines)); return frame(parts); }
        if (!near() || !openNow()) { parts.push(el("p", null, L("해마다 10월 둘째 토요일 10~13시, 둔산 수목원 잔디밭에서 시민 백일장이 열려요. 그 자리에서 시제가 걸리고, 구절 넷을 골라 시 한 편을 지어요. 겪은 일이 많을수록 쓸 말이 늘어요.", "Every year on the second Saturday of October, 10:00-13:00, the citizens' writing contest is held on the Dunsan arboretum lawn. The theme is posted on the spot; pick four lines to make a poem. The more you've lived, the more you have to say."))); return frame(parts); }
        begin(); return open();
      }
      parts.push(el("p", null, L(`시제: '${P(THEMES[c.theme])}'. 구절을 차례대로 넷 고르세요 (${c.lines.length}/4)`, `Theme: "${P(THEMES[c.theme])}". Pick four lines in order (${c.lines.length}/4)`)));
      if (c.lines.length) parts.push(poemEl(c.lines));
      if (c.lines.length < 4) for (const i of c.pool) if (!c.lines.includes(i)) {
        const x = LINES[i], b = btn(`${LINES[i][5] ? "✨ " : ""}${P(x)}  (${P(SENSE[x[3]])})`, () => { pick(i); open(); });
        b.dataset.line = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; parts.push(b);
      }
      const row = el("div", "row");
      if (c.lines.length) { const u = btn(L("한 줄 지우기", "Erase a line"), () => { undo(); open(); }); u.dataset.undo = "1"; row.append(u); }
      if (c.lines.length === 4) { const s = btn(L("📜 원고 내기", "📜 Hand it in"), () => { const r = submit(); if (r) result(r); }); s.dataset.submit = "1"; row.append(s); }
      parts.push(row);
      parts.push(el("p", "sub", L("✨ 표시는 직접 겪은 일에서 나온 구절이에요.", "✨ marks lines from things you've lived.")));
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "✍️", color: "#c9a96e", t: L("백일장 원고 쓰는 중", "Writing your contest poem"), m: L("원고 창 열기", "Open your draft"), go: open, urgent: true };
      if (S.year === year()) return null;
      const k = daysTo(); if (k < 0) return null;
      if (k === 0 && h() >= 13) return null;
      return { ic: "✍️", color: "#c9a96e", t: L("시민 백일장", "Citizens' writing contest"), m: k ? L(`${k}일 뒤 토요일 10~13시, 둔산 수목원`, `In ${k} day(s), Sat 10:00-13:00, Dunsan arboretum`) : L("오늘 10~13시, 둔산 수목원", "Today 10:00-13:00, Dunsan arboretum"), place: PLACE, urgent: k === 0, later: k > 0 };
    });
    K.baekiljang = { open, begin, pick, undo, submit, judge, pool, LINES, THEMES, isDay, get state() { return S; } };
  });
})();
