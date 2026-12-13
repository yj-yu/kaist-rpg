/* campus-meteor.js: ☄️ 유성우 보는 밤. 해마다 큰 유성우 셋(8월 12~13일 페르세우스, 12월 13~14일 쌍둥이자리, 1월 3~4일 사분의자리) 밤 22~03시,
   대덕 송촌 물가(불빛 적은 곳, 260m)에 누워 별똥별을 센다. 맑은 밤에만 보인다(흐리면 다음 날 밤).
   - '별 보는 동아리원'(stargazer)과 친한 사이면 그날 저녁 "이번엔 너 먼저 부른다"는 문자가 온다. 친구 둘까지 같이.
   - 열다섯 초 동안 화면에 스치는 ☄️를 눌러 센다. 마지막에 소원 하나.
   - XP 20 + 하나마다 5, 친구마다 우정 +3(여덟 넘게 세면 +1), 별 보는 동아리원은 +2 더. 유성우마다 한 번. why "meteor".
   이벤트 meteor {ids, n, shower, wish}
   API: KRPG.meteor = {open(), watch(ids, n, wish), shower(), SHOWERS, WISHES, state}  저장 "kaist.meteor.v1"  끄기 ?meteor=0, 시험 ?meteorany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]meteor=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.meteor.v1", ANY = /[?&]meteorany=1\b/.test(location.search), PLACE = "daedeok-songchon", STAR = "stargazer", SECS = 15;
  // [달, 첫날, 이름]
  const SHOWERS = { per: [8, 12, ["페르세우스자리 유성우", "the Perseids"]], gem: [12, 13, ["쌍둥이자리 유성우", "the Geminids"]], qua: [1, 3, ["사분의자리 유성우", "the Quadrantids"]] };
  const WISHES = [["🌠", ["다음 유성우도 같이 보기", "Watch the next one together too"]], ["🎓", ["무사히 졸업하기", "Graduate safely"]], ["🏡", ["집에 계신 가족 모두 건강", "Good health for everyone at home"]]];
  let S = { done: {}, n: 0, best: 0, told: "" };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  // 하늘 배경 작은 별(한 번 만듦)
  const STARS = Array.from({ length: 40 }, (_, i) => `radial-gradient(1.4px 1.4px at ${(i * 37) % 100}% ${(i * 53) % 90}%, rgba(255,255,255,${0.4 + (i % 5) * 0.12}), transparent)`).join(",");
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    // 밤 0~3시는 전날 밤으로 센다
    const nightCal = () => { const c = K.clock?.calendar; if (!c) return null; const dt = new Date(c.year, c.month - 1, c.date - (h() < 3 ? 1 : 0)); return { y: dt.getFullYear(), m: dt.getMonth() + 1, d: dt.getDate() }; };
    const shower = () => {
      if (ANY) return "gem";
      const c = nightCal(); if (!c) return null;
      for (const [k, s] of Object.entries(SHOWERS)) if (c.m === s[0] && (c.d === s[1] || c.d === s[1] + 1)) return k;
      return null;
    };
    const tag = k => `${nightCal()?.y ?? 0}:${k}`;
    const night = () => ANY || h() >= 22 || h() < 3;
    const clear = () => ANY || !K.weather || K.weather.kind === "clear";
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const doneNow = () => { const k = shower(); return !k || !!S.done[tag(k)]; };
    function watch(ids, n, wish) {
      const k = shower(); if (!k || doneNow() || !night() || !clear() || !near() || !WISHES[wish]) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 2);
      n = Math.max(0, Math.min(40, n | 0));
      S.done[tag(k)] = 1; S.n++; S.best = Math.max(S.best, n); save();
      for (const id of ids) K.bonds?.add?.(id, 3 + (n > 8 ? 1 : 0) + (id === STAR ? 2 : 0), "meteor");
      K.rpg?.addXP?.(20 + 5 * n, L("유성우", "Meteor shower"));
      K.life?.add?.("fun", 15); if (ids.length) K.life?.add?.("social", 10); K.clock?.advance?.(60);
      K.emit("meteor", { ids, n, shower: k, wish });
      return { ids, n, shower: k };
    }
    // 별 보는 동아리원이 먼저 부른다(그날 저녁 19~22시)
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      const k = shower(); if (!k || ANY || doneNow()) return;
      const c = nightCal(), t = `${c?.y}-${c?.m}-${c?.d}`;
      if (S.told === t || h() < 19 || h() >= 22) return;
      const s = K.specials?.state; if (!s?.met?.[STAR] || (K.bonds?.level?.(STAR) || 0) < 1 || K.abroad?.away?.(STAR)) return;
      S.told = t; save();
      K.toast?.(`${emo(STAR)} ${nm(STAR)}: ${L(`"오늘 밤 ${P(SHOWERS[k][2])}! 약속대로 너 먼저 부른다. 22시 넘어 ${pname()} 물가로 와."`, `"${P(SHOWERS[k][2])} tonight! As promised, you're the first I'm calling. Come to the waterside in ${pname()} after 22:00."`)}`);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const k = shower(); if (!k || doneNow()) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      return { ic: "☄️", color: "#7b2cbf", t: P(SHOWERS[k][2]), m: clear() ? L(`${pname()} 물가, 22~03시`, `Waterside in ${pname()}, 22:00-03:00`) : L("오늘 밤은 흐려요. 내일 밤에 다시.", "Cloudy tonight. Try tomorrow night."), x: q?.x, z: q?.z, place: pname(), go: near() && night() ? () => open() : undefined };
    });
    let dialog = null, st = null, timers = [];
    const stop = () => { timers.forEach(t => clearTimeout(t)); timers = []; };
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "meteor"; document.body.append(dialog); dialog.addEventListener("close", () => { stop(); st = null; }); }
      const k = shower();
      const parts = [el("h2", null, `☄️ ${k ? P(SHOWERS[k][2]) : L("유성우", "Meteor shower")}`)];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => dialog.close(); r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (!k) { parts.push(el("p", null, L("큰 유성우는 8월 12~13일, 12월 13~14일, 1월 3~4일 밤에 와요.", "The big meteor showers come on the nights of Aug 12-13, Dec 13-14 and Jan 3-4."))); return fin(); }
      if (doneNow()) { parts.push(el("p", null, L("이번 유성우는 봤어요. 다음 유성우를 기다려요.", "You've seen this shower. Wait for the next one."))); return fin(); }
      if (!night() || !near()) { parts.push(el("p", null, L(`밤 22~03시, 불빛이 적은 ${pname()} 물가에 누워서 봐요.`, `Lie down by the dark waterside in ${pname()}, 22:00-03:00.`))); return fin(); }
      if (!clear()) { parts.push(el("p", null, L("구름이 하늘을 덮었다. 오늘은 별이 안 보인다. 내일 밤에 다시 와요.", "Clouds cover the sky. No stars tonight. Come back tomorrow night."))); return fin(); }
      if (!st) {
        const fs = friends(), sel = new Set(fs.includes(STAR) ? [STAR] : []);
        parts.push(el("p", null, L("돗자리를 펴고 누웠다. 같이 볼 친구를 둘까지 골라요.", "You spread a mat and lie back. Pick up to two friends to watch with.")));
        fs.slice(0, 8).forEach(id => { const b = btn(`${sel.has(id) ? "☑️" : "⬜"} ${emo(id)} ${nm(id)}`, () => { if (sel.has(id)) sel.delete(id); else if (sel.size < 2) sel.add(id); b.textContent = `${sel.has(id) ? "☑️" : "⬜"} ${emo(id)} ${nm(id)}`; }); b.dataset.mate = id; parts.push(b); });
        const go = btn(L("🌌 하늘 보기 시작", "🌌 Start watching"), () => { st = { ids: [...sel], n: 0, over: false }; open(); }); go.id = "meteor-go"; parts.push(go);
        return fin();
      }
      if (!st.over) {
        const info = el("p", "sub", L(`☄️ ${st.n}개`, `☄️ ${st.n}`)); info.id = "meteor-count";
        const sky = el("div"); sky.id = "meteor-sky"; sky.style.cssText = "position:relative;height:220px;border-radius:10px;overflow:hidden;background:" + STARS + ",radial-gradient(ellipse at 50% 120%,#1b2a4a,#05070f 70%)";
        parts.push(el("p", null, L(`스치는 별똥별을 눌러 세요. ${SECS}초.`, `Tap the shooting stars as they streak by. ${SECS} seconds.`)), info, sky);
        fin();
        stop();
        let t = 0;
        while (t < SECS * 1000 - 900) {
          t += 500 + Math.random() * 700;
          timers.push(setTimeout(() => {
            if (!st || st.over) return;
            const m = el("button", null, "☄️"); m.type = "button"; m.className = "meteor-star";
            const x = 10 + Math.random() * 75, y = 8 + Math.random() * 60;
            m.style.cssText = `position:absolute;left:${x}%;top:${y}%;background:none;border:0;font-size:26px;cursor:pointer;transition:transform 1.1s linear,opacity 1.1s linear;transform:translate(0,0);opacity:1`;
            m.onclick = () => { if (!st || st.over || m.dataset.hit) return; m.dataset.hit = 1; st.n++; tickInfo(); m.remove(); };
            sky.append(m);
            requestAnimationFrame(() => { m.style.transform = "translate(-60px,40px)"; m.style.opacity = "0"; });
            setTimeout(() => m.remove(), 1150);
          }, t));
        }
        const t0 = Date.now(), tickInfo = () => { if (!st || st.over) return; const left = Math.max(0, Math.ceil(SECS - (Date.now() - t0) / 1000)); info.textContent = L(`☄️ ${st.n}개  ⏱️ ${left}초`, `☄️ ${st.n}  ⏱️ ${left}s`); };
        for (let i = 1; i < SECS; i++) timers.push(setTimeout(tickInfo, i * 1000));
        timers.push(setTimeout(() => { if (!st) return; st.over = true; open(); }, SECS * 1000));
        return;
      }
      parts.push(el("p", "say", st.n >= 8 ? L(`${st.n}개! 다들 셀 때마다 "와!" 하고 소리 질렀다.`, `${st.n}! Everyone shouted "whoa!" every time.`) : st.n > 0 ? L(`${st.n}개. 하나 볼 때마다 조용히 웃었다.`, `${st.n}. A quiet smile with each one.`) : L("하나도 못 셌지만 별은 많이 봤다.", "You didn't count any, but you saw plenty of stars.")), el("p", null, L("마지막 별똥별에 소원 하나.", "One wish on the last shooting star.")));
      WISHES.forEach((w, i) => { const b = btn(`${w[0]} ${P(w[1])}`, () => {
        const s = st; st = null; const r = watch(s.ids, s.n, i); if (!r) return open();
        const p = el("div"); p.id = "meteor-done";
        if (r.ids.includes(STAR)) p.append(el("p", "say", `${emo(STAR)} ${nm(STAR)}: ${L("\"구름 낀 날에도 기다린 보람이 있다. 다음에도 너 먼저 부를게.\"", "\"All those cloudy nights were worth it. I'll call you first next time too.\"")}`));
        else if (r.ids.length) p.append(el("p", "say", L("돌아오는 길 내내 누가 더 많이 봤는지 우겼다.", "All the way back you argued over who saw more.")));
        p.append(el("p", "sub", `${w[0]} ${P(w[1])}`));
        open(p);
      }); b.dataset.wish = i; parts.push(b); });
      fin();
    }
    K.meteor = { open, watch, shower, SHOWERS, WISHES, get state() { return S; } };
  });
})();
