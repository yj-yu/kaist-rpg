/* campus-stoneskip.js: 🌊 갑천 물수제비. 월평, 갈마 동네(wolpyeong-galma) 정류장 300m 안, 매일 16~19시, 비 오면 쉼, 하루 한 번.
   - 물가에서 돌 다섯 가운데 하나를 골라 던진다. 세 번. 돌마다 납작함(0.3~1)과 무게(1~5)가 있다.
   - 각도(5~45도, 20도 근처가 좋음)와 힘(1~10, 무거운 돌일수록 세게)을 고른다. 물 튀는 횟수 = 12 x 납작함 x 각도 맞음 x 힘 맞음 + 흔들림(-1~+1).
   - 친구(우정 1단계)와 오면 친구도 세 번 던진다(친구 솜씨는 id로 4~9). 내 최고가 더 많으면 이김. 우정 +2, 열 번 넘게 튀기면 +3(why stoneskip).
   - skips(stone, ang, pow, wob) 순수 함수. 돌과 흔들림은 날짜로 정해진다.
   이벤트 stoneSkip {best, win, friend, first}
   API: KRPG.stoneSkip = {open(), start(friend), pick(i), throwIt(ang, pow), cur(), skips, stonesOf, state}  저장 "kaist.stoneskip.v1"  끄기 ?stoneskip=0, 시험 ?stoneskipany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]stoneskip=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.stoneskip.v1", ANY = /[?&]stoneskipany=1\b/.test(location.search), PLACE = "wolpyeong-galma", THROWS = 3;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const optPow = w => 2 + w * 1.5;
  function skips(st, ang, pow, wob) {
    const a = Math.max(0, 1 - Math.abs(ang - 20) / 25), p = Math.max(0, 1 - Math.abs(pow - optPow(st.w)) / 6);
    return Math.max(0, Math.round(12 * st.f * a * p + wob));
  }
  function stonesOf(seed) {
    let v = mix("sk" + seed);
    const R = n => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % n; };
    return Array.from({ length: 5 }, () => ({ f: (3 + R(8)) / 10, w: 1 + R(5) }));
  }
  const wobOf = (seed, i) => ((mix("skw" + seed + i) >>> 4) % 3) - 1;
  let S = { day: null, n: 0, wins: 0, best: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const h = () => K.clock?.hour ?? 17, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("월평, 갈마", "Wolpyeong-Galma");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const rainy = () => { const w = K.weather?.kind; return !ANY && (w === "rain" || w === "snow"); };
    const isTime = () => ANY || (h() >= 16 && h() < 19);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const dk = () => ANY ? "any" + d() : "d" + d();
    const skillOf = id => 4 + mix("sks" + id) % 6;
    function start(friend) {
      if (S.cur || S.day === dk() || !isTime() || !near() || rainy()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const seed = dk(), fr = friend ? [0, 1, 2].map(i => Math.max(1, skillOf(friend) + wobOf(seed + friend, i) * 2)) : null;
      S.cur = { seed, stones: stonesOf(seed), used: [], sel: null, log: [], friend, fr };
      S.day = dk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pick(i) { const c = S.cur; if (!c || !(i >= 0 && i < 5) || c.used.includes(i)) return null; c.sel = i; save(); return c.stones[i]; }
    function throwIt(ang, pow) {
      const c = S.cur; if (!c || c.sel == null || !(ang >= 5 && ang <= 45) || !(pow >= 1 && pow <= 10)) return null;
      const n = skips(c.stones[c.sel], ang, pow, wobOf(c.seed, c.log.length));
      c.log.push(n); c.used.push(c.sel); c.sel = null; K.clock?.advance?.(3);
      if (c.log.length >= THROWS) return { n, end: finish() };
      save(); return { n };
    }
    function finish() {
      const c = S.cur; S.cur = null;
      const best = Math.max(...c.log), fbest = c.fr ? Math.max(...c.fr) : null, win = c.fr ? best > fbest : null;
      S.n++; if (win) S.wins++; S.best = Math.max(S.best, best);
      S.last = { day: d(), best, fbest, win, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, best >= 10 ? 3 : 2, "stoneskip");
      K.rpg?.addXP?.(15 + best * 3, L("갑천 물수제비", "Gapcheon stone skipping"));
      K.life?.add?.("fun", 3);
      K.emit("stoneSkip", { best, win, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null, ang = 30, pow = 5;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "stoneskip"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🌊 갑천 물수제비", "🌊 Stone skipping on the Gapcheon")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const slider = (lab, min, max, v, set, id, unit) => { const w = el("label"); w.style.cssText = "display:block;margin:4px 0"; const s = el("span", null, `${lab} ${v}${unit}`); const i = el("input"); i.type = "range"; i.min = min; i.max = max; i.value = v; i.id = id; i.style.width = "100%"; i.oninput = () => { set(+i.value); s.textContent = `${lab} ${i.value}${unit}`; }; w.append(s, i); return w; };
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "sub", L(`던진 돌 ${c.log.length}/${THROWS}. 튄 횟수: ${c.log.join(", ") || "-"}`, `Throws ${c.log.length}/${THROWS}. Skips: ${c.log.join(", ") || "-"}`)));
        if (c.friend && !c.log.length) parts.push(el("p", "letter", L(`${nm(c.friend)}: "돌은 납작한 게 최고. 손목은 물이랑 거의 나란히, 무거우면 좀 더 세게."`, `${nm(c.friend)}: "Flat stones are best. Keep your wrist almost level with the water, and throw harder if it's heavy."`)));
        const r = el("div", "row");
        c.stones.forEach((st, i) => { if (c.used.includes(i)) return; const b = btn(`${c.sel === i ? "✅ " : ""}🪨 ${L("납작", "flat")} ${"▬".repeat(Math.round(st.f * 5))} ${L("무게", "weight")} ${st.w}`, () => { pick(i); open(); }); b.dataset.stone = i; r.append(b); });
        parts.push(r);
        parts.push(slider(L("각도", "Angle"), 5, 45, ang, v => { ang = v; }, "sk-angle", "°"), slider(L("힘", "Power"), 1, 10, pow, v => { pow = v; }, "sk-power", ""));
        if (c.sel != null) {
          const go = btn(L("🤾 던지기", "🤾 Throw"), () => {
            const z = throwIt(ang, pow); if (!z) return open();
            note = z.n >= 10 ? L(`퐁퐁퐁… ${z.n}번! 둔치 산책하던 사람들이 박수를 친다.`, `Plip plip plip... ${z.n} skips! People on the riverside path clap.`) : z.n >= 5 ? L(`${z.n}번 튀었다. 나쁘지 않다.`, `${z.n} skips. Not bad.`) : z.n ? L(`${z.n}번. 퐁, 하고 가라앉았다.`, `${z.n}. Plip, then gone.`) : L("풍덩. 바로 가라앉았다.", "Plunk. Straight to the bottom.");
            if (z.end) note += " " + (z.end.win == null ? L(`오늘 최고 ${z.end.best}번.`, `Today's best: ${z.end.best}.`) : L(`내 최고 ${z.end.best}번, ${nm(c.friend)} 최고 ${z.end.fbest}번. ${z.end.win ? "이겼다!" : "다음엔 꼭."}`, `Your best ${z.end.best}, ${nm(c.friend)}'s best ${z.end.fbest}. ${z.end.win ? "You win!" : "Next time."}`));
            open();
          }); go.dataset.throw = "1"; parts.push(go);
        } else parts.push(el("p", "sub", L("던질 돌을 먼저 골라요.", "Pick a stone first.")));
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`던지러 간 날 ${S.n}번, 최고 ${S.best}번, 친구한테 이긴 날 ${S.wins}번`, `${S.n} days, best ${S.best} skips, ${S.wins} wins over friends`)));
      if (S.day === dk()) { parts.push(el("p", null, L("오늘은 던졌어요. 어깨가 조금 뻐근하다.", "You threw today. Your shoulder's a bit stiff."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L(`매일 16~19시, ${pname()} 갑천 둔치에서 물수제비를 떠요.`, `Daily 16:00-19:00, skip stones on the Gapcheon bank in ${pname()}.`))); return frame(parts); }
      if (rainy()) { parts.push(el("p", null, L("비 오는 날 물가는 미끄러워요. 다음에.", "The bank is slippery in the rain. Another day."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 정류장 근처 갑천 둔치로 가요. 버스로 갈 수 있어요.`, `Head to the Gapcheon bank near the ${pname()} stop. A bus will get you there.`))); return frame(parts); }
      parts.push(el("p", null, L("해 질 녘 갑천. 물이 잔잔하고 돌이 많다. 저 건너편까지 몇 번이나 튈까.", "Sunset on the Gapcheon. The water is calm and the stones are plenty. How many skips to the far side?")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🪨 돌 줍기", "🪨 Gather stones"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🌊", color: "#7dd3fc", t: L("물수제비 뜨는 중", "Skipping stones"), m: L(`${S.cur.log.length}/${THROWS}번 던짐`, `${S.cur.log.length}/${THROWS} thrown`), go: open, urgent: true };
      return null;
    });
    K.stoneSkip = { open, start, pick, throwIt, cur, skips, stonesOf, get state() { return S; } };
  });
})();
