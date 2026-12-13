/* campus-countdown.js: 🎆 새해 카운트다운. 12월 31일 22~24시 도룡(엑스포 다리 쪽, 260m)에서 친구 셋까지와 새해를 센다. 해마다 한 번.
   - 열부터 거꾸로 세는 숫자가 0이 되는 순간 "지금!"을 누른다(0이면 딱 맞음, 1이면 아슬아슬).
   - 새해 첫마디를 고르고, 집에 가는 길을 고른다: 연장 운행 심야 버스(1,400원), 택시 나눠 타기(12,000원을 나눔), 친구들과 걸어가기(기운 -20, 우정 +1 더).
   - 친구마다 우정 +3, 딱 맞으면 +1. XP 40. why "countdown".
   이벤트 countdown {ids, timing, way, year}
   API: KRPG.countdown = {open(), run(ids, timing, word, way), WORDS, WAYS, state}  저장 "kaist.countdown.v1"  끄기 ?countdown=0, 시험 ?countany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]countdown=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.countdown.v1", ANY = /[?&]countany=1\b/.test(location.search), PLACE = "doryong-sinseong", TAXI = 12000, BUS = 1400;
  const WORDS = [["🙏", ["올해도 잘 부탁해!", "Take care of me this year too!"]], ["🥳", ["새해 복 많이 받아!", "Happy New Year!"]], ["🤝", ["내년 이맘때도 여기서 같이 세자", "Let's count down here again next year"]]];
  const WAYS = { bus: ["🚌", ["연장 운행 심야 버스", "Extended late-night bus"]], taxi: ["🚕", ["택시 나눠 타기", "Share a taxi"]], walk: ["🚶", ["다 같이 걸어가기", "Walk back together"]] };
  let S = { year: -1, n: 0, perfect: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const eve = () => ANY || (cal().month === 12 && cal().date === 31);
    const openNow = () => ANY || (eve() && h() >= 22);
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const yr = () => cal().year ?? 2026;
    function run(ids, timing, word, way) {
      if (S.year === yr() || !openNow() || !near() || !WORDS[word] || !WAYS[way]) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 3);
      const cost = way === "bus" ? BUS : way === "taxi" ? Math.ceil(TAXI / (ids.length + 1) / 100) * 100 : 0;
      if (cost && K.wallet && !ANY && !K.wallet.spend?.(cost, L("새해 귀갓길", "New Year's ride home"))) return { broke: true };
      const perfect = timing === 0;
      S.year = yr(); S.n++; if (perfect) S.perfect++; save();
      for (const id of ids) K.bonds?.add?.(id, 3 + (perfect ? 1 : 0) + (way === "walk" ? 1 : 0), "countdown");
      K.rpg?.addXP?.(40, L("새해 카운트다운", "New Year countdown"));
      K.life?.add?.("fun", 20); if (ids.length) K.life?.add?.("social", 15); if (way === "walk") K.life?.add?.("energy", -20);
      K.clock?.advance?.(way === "walk" ? 90 : 60);
      K.emit("countdown", { ids, timing, way, year: S.year });
      return { ids, perfect, cost };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.year === yr() || !eve()) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      return { ic: "🎆", color: "#f72585", t: L("새해 카운트다운", "New Year countdown"), m: L(`${pname()}, 오늘 22~24시`, `${pname()}, tonight 22:00-24:00`), x: q?.x, z: q?.z, place: pname(), go: near() && openNow() ? () => open() : undefined };
    });
    let dialog = null, st = null, timer = null;
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "countdown"; document.body.append(dialog); dialog.addEventListener("close", () => { stop(); st = null; }); }
      const parts = [el("h2", null, L("🎆 새해 카운트다운", "🎆 New Year countdown"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => dialog.close(); r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.year === yr()) { parts.push(el("p", null, L("올해 새해는 벌써 같이 셌어요.", "You've already counted in this new year."))); return fin(); }
      if (!openNow() || !near()) { parts.push(el("p", null, L(`12월 31일 밤 22~24시, ${pname()} 엑스포 다리 쪽에 사람들이 모여 새해를 세요.`, `On December 31, 22:00-24:00, people gather by the Expo bridge in ${pname()} to count in the new year.`))); return fin(); }
      if (!st) {
        const fs = friends(), sel = new Set();
        parts.push(el("p", null, L("다리 불빛이 강물에 번진다. 같이 셀 친구를 셋까지 골라요.", "The bridge lights shimmer on the river. Pick up to three friends to count with.")));
        fs.slice(0, 8).forEach(id => { const b = btn(`⬜ ${emo(id)} ${nm(id)}`, () => { if (sel.has(id)) sel.delete(id); else if (sel.size < 3) sel.add(id); b.textContent = `${sel.has(id) ? "☑️" : "⬜"} ${emo(id)} ${nm(id)}`; }); b.dataset.mate = id; parts.push(b); });
        const go = btn(L("⏳ 카운트다운 시작", "⏳ Start the countdown"), () => { st = { ids: [...sel], n: 10 }; open(); }); go.id = "countdown-go"; parts.push(go);
        return fin();
      }
      if (st.timing == null) {
        const num = el("p", "say", String(st.n)); num.id = "countdown-num"; num.style.cssText = "font-size:44px;text-align:center;margin:8px 0";
        parts.push(el("p", null, L("다 같이 소리 내어 센다. 0이 되는 순간 눌러요!", "Everyone counts out loud. Press the moment it hits 0!")), num);
        const now = btn(L("🎆 지금!", "🎆 Now!"), () => { stop(); st.timing = Math.max(0, st.n); open(); }); now.id = "countdown-now"; parts.push(now);
        fin();
        stop(); timer = setInterval(() => { if (!st || st.timing != null) return stop(); st.n--; if (st.n < -1) { stop(); st.timing = 3; open(); return; } num.textContent = String(Math.max(0, st.n)); }, 600);
        return;
      }
      if (st.word == null) {
        parts.push(el("p", "say", st.timing === 0 ? L("딱 0에 맞춰 \"해피 뉴 이어!\" 불꽃이 다리 위로 터진다.", "Right on zero: \"Happy New Year!\" Fireworks burst over the bridge.") : st.timing === 1 ? L("한 박자 빨랐지만 아무도 모른다. 불꽃이 터진다.", "One beat early, but nobody noticed. Fireworks burst.") : L("놓쳤다! 다들 웃으며 다시 \"새해 복 많이 받아!\"", "Missed it! Everyone laughs and shouts \"Happy New Year!\" again.")));
        parts.push(el("p", null, L("친구들에게 새해 첫마디는?", "Your first words of the year to your friends?")));
        WORDS.forEach((w, i) => { const b = btn(`${w[0]} ${P(w[1])}`, () => { st.word = i; open(); }); b.dataset.word = i; parts.push(b); });
        return fin();
      }
      const n = st.ids.length + 1;
      parts.push(el("p", null, L("새벽 거리, 집에 어떻게 갈까?", "Streets after midnight. How do you get home?")));
      for (const k of Object.keys(WAYS)) {
        const c = k === "bus" ? L(`${BUS.toLocaleString()}원`, `${BUS.toLocaleString()} won`) : k === "taxi" ? L(`한 사람 ${(Math.ceil(TAXI / n / 100) * 100).toLocaleString()}원`, `${(Math.ceil(TAXI / n / 100) * 100).toLocaleString()} won each`) : L("기운 -20", "Energy -20");
        const b = btn(`${WAYS[k][0]} ${P(WAYS[k][1])} (${c})`, () => {
          const s = st; const r = run(s.ids, s.timing, s.word, k); st = null;
          if (!r) return open();
          if (r.broke) return open(el("p", null, L("지갑이 비었다. 결국 다 같이 걸어서 갔다(기록은 안 남았다).", "Your wallet's empty. You all walked in the end (nothing was recorded).")));
          const p = el("div"); p.id = "countdown-done";
          p.append(el("p", "say", k === "walk" ? L("새벽 갑천 다리를 다 같이 걸었다. 입김 사이로 계속 웃음이 났다.", "You all walked over the Gapcheon bridge before dawn, laughing between puffs of breath.") : k === "taxi" ? L("택시 뒷자리에 끼어 앉아 새해 첫 셀카를 찍었다.", "Squeezed in the back of a taxi, you took the first selfie of the year.") : L("심야 버스 안이 새해 인사로 가득했다.", "The late-night bus was full of New Year greetings.")));
          for (const id of r.ids) p.append(el("p", "sub", `${emo(id)} ${nm(id)}: "${P(WORDS[s.word][1])}" ${L("하고 되돌려 줬다.", "they said back.")}`));
          open(p);
        }); b.dataset.way = k; parts.push(b);
      }
      fin();
    }
    K.countdown = { open, run, WORDS, WAYS, get state() { return S; } };
  });
})();
