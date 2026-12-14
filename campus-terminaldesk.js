/* campus-terminaldesk.js: 🚍 용전 터미널 안내 창구 알바. 용전, 가양 동네(yongjeon-gayang) 정류장 300m 안, 토일 10~16시, 주마다 한 번.
   - 그날 시외버스 시간표(도시 여섯, 도시마다 다섯 편, 일반/우등, 걸리는 시간과 요금은 게임 속 어림값)를 보고 손님 여섯에게 알맞은 버스를 골라 준다.
   - 손님마다 조건이 있다: 몇 시 뒤에 떠야 함(표 사고 짐 맡길 시간), 우등만, 요금 얼마 이하, 몇 시까지 도착. 조건을 다 맞는 가장 이른 버스가 정답.
   - 맞히면 1점. 일당 20,000원 + 점수 x 2,000원. 6점이면 별. 친구와 함께하는 일은 아니다(혼자 하는 알바).
   - table(seed), ask(seed, i), answer(tb, q) 순수 함수. ask는 답이 늘 있도록 만든다.
   이벤트 terminalDesk {score, pay, star, first}
   API: KRPG.terminalDesk = {open(), start(), pick(i), cur(), table, ask, answer, CITIES, state}  저장 "kaist.terminaldesk.v1"  끄기 ?terminaldesk=0, 시험 ?terminaldeskany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]terminaldesk=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.terminaldesk.v1", ANY = /[?&]terminaldeskany=1\b/.test(location.search), PLACE = "yongjeon-gayang", Q = 6, BASE = 20000;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // id, 이름, 걸리는 분, 일반 요금
  const CITIES = [["seoul", ["서울", "Seoul"], 120, 11000], ["daegu", ["대구", "Daegu"], 130, 13000], ["gwangju", ["광주", "Gwangju"], 170, 15000], ["busan", ["부산", "Busan"], 200, 21000], ["jeonju", ["전주", "Jeonju"], 90, 9000], ["cheongju", ["청주", "Cheongju"], 60, 5000]];
  const hm = m => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  function table(seed) {
    const out = {};
    for (const [id, , dur, fare] of CITIES) {
      const deps = new Set(); let a = 0;
      while (deps.size < 5 && a++ < 50) deps.add(540 + (mix(seed + id + a) % 37) * 15);
      out[id] = [...deps].sort((x, y) => x - y).map((t, i) => { const vip = mix(seed + id + "g" + t) % 2 === 1; return { t, vip, dur, arr: t + dur, fare: vip ? Math.round(fare * 1.45 / 100) * 100 : fare }; });
    }
    return out;
  }
  // 손님: who, city, after(분), vip, max(요금), by(도착 분)
  const WHO = { grandma: ["보따리를 든 할머니", "A grandmother with a cloth bundle"], soldier: ["휴가 끝난 군인", "A soldier heading back from leave"], office: ["출장 가는 회사원", "An office worker on a business trip"], student: ["주머니 가벼운 대학생", "A student on a tight budget"], traveler: ["배낭 멘 여행자", "A backpacker"], parent: ["아이 손 잡은 부모", "A parent holding a child's hand"] };
  const WHOS = Object.keys(WHO);
  const answer = (tb, q) => { const r = (tb[q.city] || []).map((b, i) => [b, i]).filter(([b]) => b.t >= q.after && (!q.vip || b.vip) && (!q.max || b.fare <= q.max) && (!q.by || b.arr <= q.by)); return r.length ? r[0][1] : -1; };
  function ask(seed, i) {
    const tb = table(seed);
    for (let a = 0; a < 200; a++) {
      const v = mix(seed + ":q" + i + ":" + a), who = WHOS[(i + mix(seed)) % WHOS.length], c = CITIES[(v >>> 4) % CITIES.length], list = tb[c[0]];
      const q = { who, city: c[0], after: 540 + ((v >>> 8) % 20) * 15 };
      if (who === "office") q.vip = true;
      if (who === "grandma" || who === "student") q.max = c[3] + 500;
      if (who === "soldier" || who === "parent") q.by = q.after + c[2] + 60 + ((v >>> 12) % 5) * 30;
      const ans = answer(tb, q);
      // 답이 있고, 조건 하나만 보면 고를 첫 버스와 다를 때가 더 재밌으니 절반은 그런 문제로
      const naive = list.findIndex(b => b.t >= q.after);
      if (ans < 0) continue;
      if (who !== "traveler" && ans === naive && (v >>> 20) % 2) continue;
      return q;
    }
    return { who: "traveler", city: CITIES[0][0], after: 0 };
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 12, d = () => K.clock?.day ?? 0;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("용전, 가양", "Yongjeon-Gayang");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 0 || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 16);
    const wk = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    const cname = id => { const c = CITIES.find(x => x[0] === id); return c ? L(c[1][0], c[1][1]) : id; };
    function start() {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      S.cur = { seed: wk(), i: 0, score: 0, log: [] };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pick(j) {
      const c = S.cur; if (!c) return null;
      const tb = table(c.seed), q = ask(c.seed, c.i), right = answer(tb, q), ok = j === right;
      if (!(j >= 0 && j < tb[q.city].length)) return null;
      if (ok) c.score++; c.log.push(ok ? 1 : 0); c.i++; K.clock?.advance?.(20);
      const res = { ok, right, q };
      if (c.i >= Q) res.end = finish(); else save();
      return res;
    }
    function finish() {
      const c = S.cur; S.cur = null;
      const star = c.score === Q, pay = BASE + c.score * 2000;
      S.n++; if (star) S.stars++;
      S.last = { day: d(), score: c.score, pay, star }; save();
      K.wallet?.earn?.(pay, L("터미널 안내 창구 일당", "Terminal info desk wage"));
      K.rpg?.addXP?.(30 + c.score * 8 + (star ? 15 : 0), L("터미널 안내 창구", "Terminal info desk"));
      K.life?.add?.("fun", 2);
      K.emit("terminalDesk", { score: c.score, pay, star, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "terminaldesk"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚍 터미널 안내 창구", "🚍 Terminal info desk")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function wants(q) {
      const w = [L(`${hm(q.after)} 넘어서 출발`, `leaving after ${hm(q.after)}`)];
      if (q.vip) w.push(L("우등만", "premium only"));
      if (q.max) w.push(L(`${q.max.toLocaleString()}원 이하`, `₩${q.max.toLocaleString()} or less`));
      if (q.by) w.push(L(`${hm(q.by)}까지 도착`, `arriving by ${hm(q.by)}`));
      return w.join(", ");
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const tb = table(c.seed), q = ask(c.seed, c.i), w = WHO[q.who];
        parts.push(el("p", "sub", L(`손님 ${c.i + 1}/${Q}, 지금 ${c.score}점`, `Customer ${c.i + 1}/${Q}, score ${c.score}`)));
        parts.push(el("p", "letter", L(`${w[0]}: "${cname(q.city)} 가는 버스요. ${wants(q)}."`, `${w[1]}: "A bus to ${cname(q.city)}. ${wants(q)}."`)));
        parts.push(el("p", "sub", L("조건을 다 맞는 가장 이른 버스를 골라 드려요.", "Pick the earliest bus that meets every condition.")));
        const box = el("div");
        tb[q.city].forEach((b, j) => {
          const t = btn(`${hm(b.t)} → ${hm(b.arr)}  ${b.vip ? L("우등", "Premium") : L("일반", "Standard")}  ${b.fare.toLocaleString()}${L("원", " won")}`, () => {
            const z = pick(j); if (!z) return open();
            const rb = tb[q.city][z.right];
            note = z.ok ? L("손님이 표를 받아 들고 고개를 숙인다. 맞아요!", "The customer takes the ticket with a bow. Correct!") : L(`손님이 잠시 뒤 돌아왔다. 맞는 건 ${hm(rb.t)} 버스였다.`, `The customer came back a minute later. The right one was the ${hm(rb.t)} bus.`);
            if (z.end) note += " " + L(`오늘 일 끝. ${z.end.score}/${Q}, 일당 ${z.end.pay.toLocaleString()}원${z.end.star ? ", 별 하나!" : "."}`, `Shift over. ${z.end.score}/${Q}, paid ${z.end.pay.toLocaleString()} won${z.end.star ? ", plus a star!" : "."}`);
            open();
          });
          t.dataset.bus = j; t.style.cssText += ";display:block;width:100%;text-align:left;margin:3px 0;font-variant-numeric:tabular-nums"; box.append(t);
        });
        parts.push(box);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`일한 날 ${S.n}번, 별 ${S.stars}개`, `${S.n} shifts, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L(`토, 일 10~16시, ${pname()} 시외버스 터미널 안내 창구에서 일손을 구해요.`, `Sat and Sun 10:00-16:00, the intercity terminal info desk in ${pname()} needs help.`))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 일했어요. 시간표가 꿈에 나올 것 같다.", "You worked this week. The timetable might show up in your dreams."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("안내 창구 알바는 10~16시.", "The info desk shift runs 10:00-16:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 정류장 근처 시외버스 터미널로 가요. 버스로 갈 수 있어요.`, `Head to the intercity terminal near the ${pname()} stop. A bus will get you there.`))); return frame(parts); }
      parts.push(el("p", null, L("창구 실장님: \"시간표는 여기 있어요. 손님 말 끝까지 듣고, 조건 다 맞는 제일 빠른 거. 그게 다예요.\"", "The desk manager: \"Here's the timetable. Hear the customer out, then the earliest bus that fits everything. That's the whole job.\"")));
      const go = btn(L("🎫 창구 앉기", "🎫 Take the desk"), () => { start(); open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🚍", color: "#93c5fd", t: L("터미널 안내 창구", "Terminal info desk"), m: L(`손님 ${S.cur.i + 1}/${Q}`, `Customer ${S.cur.i + 1}/${Q}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 16) return null;
      return { ic: "🚍", color: "#93c5fd", t: L("터미널 안내 창구 알바", "Terminal info desk shift"), m: L(`토일 10~16시, ${pname()}`, `Sat-Sun 10:00-16:00, ${pname()}`), go: open, later: h() < 8 };
    });
    K.terminalDesk = { open, start, pick, cur, table, ask, answer, CITIES, get state() { return S; } };
  });
})();
