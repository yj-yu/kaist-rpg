/* campus-talkrun.js: 🏃 이야기 5km. '새벽 조깅러'(jogger)와 친한 사이(우정 2단계)가 되고 보름이 지나면, "뛰면서 너한테 할 얘기를 생각해"라던 그 친구가 새벽 5km를 같이 뛰자고 한다. 한 번만.
   - 새벽 5~8시 캠퍼스. 1km마다 속도를 고른다: 천천히(7분, 숨 1, 친구가 아껴 둔 얘기 하나), 보통(6분, 숨 2), 힘껏(5분, 숨 3).
   - 숨은 10까지. 넘치면 그 km는 걸어서 9분. 목표는 30분 안에 들어오면서 얘기 둘 이상 듣기(기록도 얘기도).
   - 둘 다 해내면 우정 +6, 하나면 +4, 아니면 +3. 가방에 닳은 러닝화 끈.
   이벤트 talkRun {step: ask|km|done, km, pace, min, talks, ok}  why "talkrun"
   API: KRPG.talkRun = {open(), offer(), run(pace), PACE, TALKS, state}  저장 "kaist.talkrun.v1"  끄기 ?talkrun=0, 시험 ?talkrunany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]talkrun=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.talkrun.v1", ANY = /[?&]talkrunany=1\b/.test(location.search), WHO = "jogger", KM = 5, BREATH = 10, GOAL = 30;
  // 속도: 이름, 분, 숨
  const PACE = [[["천천히", "Easy"], 7, 1], [["보통", "Steady"], 6, 2], [["힘껏", "Push"], 5, 3]];
  const TALKS = [
    ["\"사실 처음 뛴 날, 1km도 못 가서 벤치에 앉았어. 그 벤치 아직 저기 있어.\"", "\"Truth is, on my first run I sat down on a bench before 1K. That bench is still over there.\""],
    ["\"기록 앱을 지웠던 적이 있어. 숫자만 보니까 길이 안 보이더라.\"", "\"I deleted my tracking app once. Staring at numbers, I stopped seeing the road.\""],
    ["\"요즘 뛰면서 네 생각을 해. 오늘 무슨 얘기 해 줄까, 그런 거.\"", "\"Lately I think about you while I run. Like, what should I tell you today.\""],
    ["\"오리연못 옆 내리막에서 하늘 봐. 해 뜨기 직전 색이 제일 좋아.\"", "\"Look up on the downhill by the duck pond. The color right before sunrise is the best.\""],
    ["\"혼자 뛰면 생각을 비우고, 같이 뛰면 생각이 채워져. 둘 다 좋아.\"", "\"Running alone empties my head. Running together fills it. I like both.\""]
  ];
  let S = { at: -1, done: false, laps: [], breath: 0, min: 0, talks: 0, ok: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = () => K.specials?.info?.(WHO)?.name || L("새벽 조깅러", "the dawn jogger"), emo = () => K.specials?.info?.(WHO)?.emoji || "🏃";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const active = () => S.at >= 0 && !S.done;
    const can = () => active() && ready() && onCampus() && (ANY || (h() >= 5 && h() < 8));
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && !I.jog_lace) I.jog_lace = { ic: "👟", n: ["닳은 러닝화 끈", "A worn running-shoe lace"], price: 0, buff: 10, d: [`같이 뛴 5km, ${S.min}분. 들은 얘기 ${S.talks}개. 들고 있으면 10분 동안 XP +10%.`, `The 5K we ran together: ${S.min} min. Stories heard: ${S.talks}. Holding it gives +10% XP for 10 min.`] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"뛰면서 너한테 할 얘기 모아 뒀어. 내일 새벽 5시부터 8시 사이, 5km 같이 뛸래?\"", "\"I've saved up things to tell you while running. Run 5K with me at dawn, 5 to 8 a.m.?\""));
      K.emit("talkRun", { step: "ask" });
      return true;
    }
    function run(pace) {
      if (!can() || ![0, 1, 2].includes(pace) || S.laps.length >= KM) return null;
      const [, m0, br] = PACE[pace];
      S.breath += br;
      const walk = S.breath > BREATH, min = walk ? 9 : m0, talk = pace === 0 && !walk;
      if (talk) S.talks++;
      S.min += min; S.laps.push(pace);
      const km = S.laps.length;
      K.emit("talkRun", { step: "km", km, pace, min, talks: S.talks });
      let r = { km, min, walk, talk, line: talk ? TALKS[S.talks - 1] : null };
      if (km === KM) {
        const fast = S.min <= GOAL, heard = S.talks >= 2;
        S.ok = (fast ? 1 : 0) + (heard ? 1 : 0); S.done = true;
        reg(); K.bag?.add?.("jog_lace", 1);
        K.bonds?.add?.(WHO, S.ok === 2 ? 6 : S.ok === 1 ? 4 : 3, "talkrun");
        K.rpg?.addXP?.(40 + S.ok * 20, L("이야기 5km", "The talking 5K"));
        K.emit("talkRun", { step: "done", min: S.min, talks: S.talks, ok: S.ok });
        r = Object.assign(r, { fin: true, fast, heard });
      }
      save();
      return r;
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 15 || h() < 9 || h() >= 22)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      return { ic: "👟", color: "#43a047", t: L("새벽에 이야기 5km 같이 뛰기", "Run the talking 5K at dawn"), m: L(`새벽 5~8시 캠퍼스, ${S.laps.length}/${KM}km`, `Dawn 5:00-8:00 on campus, ${S.laps.length}/${KM} km`), go: can() ? () => open() : undefined, later: !can() };
    });
    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "talkrun"; document.body.append(dialog); }
      const parts = [el("h2", null, L("👟 이야기 5km", "👟 The talking 5K"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => dialog.close(); r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) parts.push(last);
      if (S.done) {
        if (!last) parts.push(el("p", null, L(`같이 뛴 5km, ${S.min}분. 들은 얘기 ${S.talks}개.`, `The 5K together: ${S.min} min. Stories heard: ${S.talks}.`)));
        return fin();
      }
      if (!active()) { parts.push(el("p", null, L("새벽 조깅러와 더 친해지면 같이 뛰자고 할지도 몰라요.", "Get closer to the dawn jogger and they might ask you to run."))); return fin(); }
      if (!can()) { parts.push(el("p", null, L("새벽 5~8시에 캠퍼스에서 만나요.", "Meet on campus at dawn, 5:00-8:00."))); return fin(); }
      if (!S.laps.length && !last) parts.push(el("p", "say", `${emo()} ${nm()}: ` + L("\"30분 안에 들어오고 싶어. 근데 천천히 뛸 때만 얘기할 숨이 나. 숨은 10까지야. 넘으면 걸어야 해.\"", "\"I want to finish under 30 minutes. But I only have breath to talk when we go easy. We've got 10 breath. Go over and we walk.\"")));
      parts.push(el("p", "sub", L(`${S.laps.length}/${KM}km, ${S.min}분, 숨 ${S.breath}/${BREATH}, 들은 얘기 ${S.talks}`, `${S.laps.length}/${KM} km, ${S.min} min, breath ${S.breath}/${BREATH}, stories ${S.talks}`)));
      parts.push(el("p", null, L(`${S.laps.length + 1}번째 km는 어떻게 뛸까요?`, `How do you run km ${S.laps.length + 1}?`)));
      PACE.forEach(([n, m, br], i) => { const b = btn(`${P(n)}: ${L(`${m}분, 숨 ${br}`, `${m} min, breath ${br}`)}${i === 0 ? L(", 얘기 하나", ", one story") : ""}`, () => step(i)); b.dataset.pace = i; parts.push(b); });
      return fin();
    }
    function step(i) {
      const r = run(i); if (!r) return open();
      const p = el("div"); p.id = r.fin ? "talkrun-done" : "talkrun-km";
      p.append(el("p", "sub", L(`${r.km}km: ${r.min}분${r.walk ? ", 숨이 차서 걸었다" : ""}`, `${r.km} km: ${r.min} min${r.walk ? ", out of breath, walked" : ""}`)));
      if (r.line) p.append(el("p", "say", `${emo()} ${nm()}: ${P(r.line)}`));
      if (r.fin) {
        const t = r.fast && r.heard ? L("\"기록도 좋고 얘기도 다 했어. 이게 되는구나.\"", "\"Good time, and I got to talk. So it's possible.\"") : r.fast ? L("\"기록은 좋은데 할 말이 남았네. 다음에 또 뛰자.\"", "\"Great time, but I still have things to say. Let's run again.\"") : r.heard ? L("\"기록은 졌지만 얘기는 다 했어. 오늘은 이게 이긴 거야.\"", "\"Lost on time, but I said what I wanted. Today that's the win.\"") : L("\"헉헉. 다음엔 천천히, 같이 숨 쉬면서 뛰자.\"", "\"Phew. Next time, slower, breathing together.\"");
        p.append(el("p", null, L(`완주 ${S.min}분, 들은 얘기 ${S.talks}개.`, `Finished in ${S.min} min, ${S.talks} stories heard.`)), el("p", "say", `${emo()} ${nm()}: ${t}`), el("p", "sub", L("닳은 러닝화 끈을 받았어요.", "You got a worn running-shoe lace.")));
      }
      open(p);
    }
    K.talkRun = { open, offer, run, PACE, TALKS, get state() { return S; } };
  });
})();
