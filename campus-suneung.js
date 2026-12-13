/* campus-suneung.js: 📣 수능 아침 응원. 대학수학능력시험 날(2026년은 11월 19일, 그 뒤 해는 11월 셋째 목요일로 셈) 6~8시, 노은 동네(260m) 고등학교 앞(지어낸 학교).
   - 친구를 셋까지 데려간다. 교문 앞을 지나는 수험생 셋(넷 가운데 날마다 섞음)에게 알맞게 도와준다:
     떨고 있는 학생은 따뜻한 차, 긴장한 학생은 "평소처럼만", 늦은 학생은 길을 터 주기, 수험표를 찾는 학생은 같이 가방 뒤지기.
   - 맞힐 때마다 1점. 친구마다 +2, 셋 다 맞히면 +3. 한 해 한 번. 칭호.
   이벤트 suneung {score, ids, year}
   API: KRPG.suneung = {open(), cheer(ids, picks), today(), date(year), state}  저장 "kaist.suneung.v1"  끄기 ?suneung=0, 시험 ?suneungany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]suneung=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.suneung.v1", ANY = /[?&]suneungany=1\b/.test(location.search), PLACE = "noeun";
  const DATES = { 2026: [11, 19] };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const date = y => { if (DATES[y]) return DATES[y]; let n = 0; for (let dd = 1; dd <= 30; dd++) if (new Date(y, 10, dd).getDay() === 4 && ++n === 3) return [11, dd]; return [11, 18]; };
  const ACTS = { tea: ["🍵", ["따뜻한 차 건네기", "Hand over warm tea"]], calm: ["🙌", ["\"평소처럼만!\" 외치기", "Shout \"Just like practice!\""]], way: ["🚶", ["길 터 주고 교문까지 같이 뛰기", "Clear the way and run to the gate"]], bag: ["🎒", ["같이 가방 뒤져 보기", "Help search the bag"]] };
  const KIDS = [
    ["cold", ["목도리도 없이 나온 학생이 손을 호호 불며 떤다.", "A student with no scarf is shivering, blowing on their hands."], "tea", ["손이 녹자 연필 쥐는 시늉을 해 본다. \"이제 됐어요.\"", "Hands warm again, they mime holding a pencil. \"Okay, I'm good.\""]],
    ["nervous", ["학생이 교문 앞에서 멈춰 서서 깊은 숨만 몰아쉰다.", "A student stops at the gate, breathing hard."], "calm", ["학생이 피식 웃고 주먹을 쥐어 보인다.", "The student cracks a smile and raises a fist."]],
    ["late", ["입실 마감 십 분 전, 학생 하나가 헐레벌떡 언덕을 뛰어 올라온다.", "Ten minutes to cutoff, a student comes sprinting up the hill."], "way", ["응원단이 갈라지며 길이 났다. 학생이 교문을 통과하자 박수가 터진다.", "The crowd parts. As the student makes it through the gate, everyone cheers."]],
    ["ticket", ["학생이 주머니를 다 뒤지며 얼굴이 하얘진다. 수험표가 없단다.", "A student pats every pocket, going pale. No exam ticket."], "bag", ["문제집 사이에 끼어 있었다! 학생이 수험표를 꼭 쥐고 뛰어 들어간다.", "It was tucked between workbooks! The student clutches it and runs in."]]
  ];
  const MISS = ["학생이 고개를 꾸벅하고 들어간다. 조금 다른 게 필요했을지도.", "The student nods and goes in. Maybe they needed something else."];
  let S = { years: {}, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || { year: 2026, month: 3, date: 2 }, h = () => K.clock?.hour ?? 7;
    const isDay = () => { if (ANY) return true; const c = cal(), t = date(c.year); return c.month === t[0] && c.date === t[1]; };
    const openNow = () => ANY || (isDay() && h() >= 6 && h() < 8);
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const today = () => { const y = cal().year, s = mix("suneung:" + y) % 4; return [0, 1, 2].map(k => KIDS[(s + k) % 4]); };
    const done = () => !!S.years[cal().year];

    function cheer(ids, picks) {
      if (done() || !openNow() || !near() || !Array.isArray(picks) || picks.length !== 3) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 3);
      const kids = today(), hits = kids.map((k, i) => k[2] === picks[i]), score = hits.filter(Boolean).length;
      S.years[cal().year] = { score, ids }; S.n++; save();
      for (const id of ids) K.bonds?.add?.(id, score === 3 ? 3 : 2, "suneung");
      K.life?.add?.("energy", -8); K.life?.add?.("social", 15); K.clock?.advance?.(90);
      K.rpg?.addXP?.(30 + score * 15, L("수능 아침 응원", "Exam-day morning cheer"));
      K.emit("suneung", { score, ids, year: cal().year });
      return { score, hits, kids };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!isDay() || done() || (!ANY && h() >= 8)) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      return { ic: "📣", color: "#ffb703", t: L("오늘은 수능, 아침 응원 가기", "Exam day: go cheer in the morning"), m: L(`${pname()} 고등학교 앞, 6~8시`, `In front of a high school in ${pname()}, 6:00-8:00`), x: q?.x, z: q?.z, place: pname(), later: !openNow() };
    });

    let dialog = null, sel = [], picks = [];
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "suneung"; document.body.append(dialog); }
      const parts = [el("h2", null, L("📣 수능 아침 응원", "📣 Exam-day morning cheer"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      const t = date(cal().year);
      if (done()) { parts.push(el("p", null, L(`올해 응원은 마쳤어요. 맞춘 도움 ${S.years[cal().year].score}/3`, `This year's cheer is done. Right help: ${S.years[cal().year].score}/3`))); return fin(); }
      if (!openNow() || !near()) { parts.push(el("p", null, L(`수능 날(올해 ${t[0]}월 ${t[1]}일) 6~8시, ${pname()} 고등학교 앞에서 열어요.`, `Open this on exam day (this year ${t[0]}/${t[1]}), 6:00-8:00, in front of a high school in ${pname()}.`))); return fin(); }
      if (!picks.length) {
        parts.push(el("p", null, L("교문 앞에 후배들 응원단이 줄을 섰다. 입김이 하얗다. 같이 온 친구를 골라요(없어도 돼요).", "Juniors line the gate with banners. Your breath fogs. Pick friends who came along (optional).")));
        const w = el("div"); w.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
        for (const id of friends().slice(0, 8)) { const on = sel.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < 3 ? [...sel, id] : sel; open(); }); b.dataset.mate = id; w.append(b); }
        parts.push(w);
      }
      const kid = today()[picks.length];
      parts.push(el("p", "sub", L(`수험생 ${picks.length + 1}/3`, `Student ${picks.length + 1}/3`)), el("p", "say", P(kid[1])));
      const keys = Object.keys(ACTS), sh = mix(cal().year + ":" + picks.length) % 4;
      for (let j = 0; j < 4; j++) { const k = keys[(j + sh) % 4], a = ACTS[k]; const b = btn(`${a[0]} ${P(a[1])}`, () => {
        picks = [...picks, k];
        if (picks.length < 3) return open();
        const r = cheer(sel, picks); const ids = sel; sel = []; picks = [];
        if (!r) return open();
        const p = el("div"); p.id = "suneung-done";
        r.kids.forEach((kd, i) => p.append(el("p", r.hits[i] ? "say" : "sub", r.hits[i] ? P(kd[3]) : P(MISS))));
        p.append(el("p", "sub", r.score === 3 ? L("교문이 닫히자 다 같이 \"수고했다!\"를 외쳤다. 내 수능 날 아침도 생각난다.", "As the gate closes, everyone shouts \"You've got this!\" It brings back your own exam morning.") : L("교문이 닫혔다. 오늘 하루 다들 잘 풀리길.", "The gate closes. Hope today goes well for all of them.")));
        for (const id of ids) p.append(el("p", "sub", L(`${nm(id)}: "우리 때도 누가 이렇게 해 줬었는데."`, `${nm(id)}: "Someone did this for us back then too."`)));
        open(p);
      }); b.dataset.act = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      fin();
    }
    K.suneung = { open, cheer, today, date, get state() { return S; } };
  });
})();
