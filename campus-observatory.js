/* campus-observatory.js: 🔭 대전시민천문대 관측 노트. 도룡 신성 동네(300m)에서 화요일~일요일 19~22시, 맑은 밤에 하루 한 번.
   - 오늘 밤 볼 수 있는 대상은 달(위상이 맞을 때)과 철마다 다른 천체: 목성, 토성, 오리온 대성운, 플레이아데스, 알비레오, 안드로메다 은하, 헤라클레스 구상성단.
   - 망원경 초점 맞추기: 초점 손잡이 1~9 가운데 하나가 딱 맞는 자리. 세 번 돌릴 수 있고, 돌릴 때마다 얼마나 흐린지(선명, 살짝 흐림, 흐림, 많이 흐림, 뿌옇다)만 알려 준다.
   - 맞히면 관측 노트에 적힌다(XP 40, 같이 간 친구 +3). 못 맞혀도 해설사가 보여 준다(XP 10, 친구 +1).
   - 여덟 가지를 다 적으면 관측 수첩.
   이벤트 observatory {obj, ok, mate, n, all}
   API: KRPG.observatory = {open(), tonight(), start(obj, mate), turn(k), moonUp(), OBJ, state, run}  저장 "kaist.observatory.v1"  끄기 ?observatory=0, 시험 ?obsany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]observatory=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.observatory.v1", ANY = /[?&]obsany=1\b/.test(location.search), PLACE = "doryong-sinseong", TRIES = 3;
  // id: [아이콘, 이름, 보이는 달들, 본 모습]
  const OBJ = {
    moon: ["🌙", ["달", "The Moon"], null, ["크레이터 가장자리에 그림자가 길게 졌다. 표면이 손에 잡힐 것 같다.", "Long shadows along the crater rims. It looks close enough to touch."]],
    jupiter: ["🪐", ["목성", "Jupiter"], [11, 12, 1, 2, 3, 4], ["줄무늬 두 줄과 옆에 나란한 작은 점 넷. 갈릴레이 위성이다.", "Two cloud bands and four tiny dots in a row: the Galilean moons."]],
    saturn: ["💫", ["토성", "Saturn"], [8, 9, 10, 11, 12], ["고리가 진짜로 있다. 사진이 아니라 지금 저기에.", "The rings are really there. Not a photo, right now."]],
    m42: ["🌫️", ["오리온 대성운", "Orion Nebula"], [12, 1, 2, 3], ["희뿌연 구름 속에 별 넷이 사다리꼴로 박혀 있다. 별이 태어나는 곳.", "Four stars in a trapezoid inside a pale cloud. A star nursery."]],
    pleiades: ["✨", ["플레이아데스 성단", "The Pleiades"], [10, 11, 12, 1, 2], ["푸른 별 여러 개가 한 무리로 모여 있다. 좀생이별이라고도 한다.", "A tight cluster of blue stars. Also called the Seven Sisters."]],
    albireo: ["🔷", ["알비레오", "Albireo"], [6, 7, 8, 9, 10], ["맨눈으로는 하나인데 망원경으로 보니 금빛과 푸른빛 두 별이다.", "One star to the eye, but the telescope splits it into gold and blue."]],
    andromeda: ["🌀", ["안드로메다 은하", "Andromeda Galaxy"], [9, 10, 11, 12], ["희미한 타원 얼룩. 250만 년 전에 출발한 빛이다.", "A faint oval smudge. That light left 2.5 million years ago."]],
    m13: ["🎇", ["헤라클레스 구상성단", "Hercules Cluster"], [5, 6, 7, 8, 9], ["별 수십만 개가 공처럼 뭉쳐 있다. 가장자리부터 하나씩 풀린다.", "Hundreds of thousands of stars in a ball, resolving at the edges."]]
  };
  const OK = Object.keys(OBJ);
  const BLUR = [["선명!", "Sharp!"], ["살짝 흐림", "Slightly blurry"], ["흐림", "Blurry"], ["많이 흐림", "Very blurry"], ["뿌옇다", "Just a haze"]];
  let S = { day: -1, n: 0, log: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, log: o.log || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 20;
    const cal = () => K.clock?.calendar || { month: 3, weekday: 2 };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const phase = () => (((d() + 8) % 29.53) + 29.53) % 29.53 / 29.53;
    const moonUp = () => { const p = phase(); return p > 0.12 && p < 0.88; };
    const clear = () => { const k = K.weather?.kind; return !k || k === "clear"; };
    const openNow = () => ANY || (cal().weekday !== 1 && h() >= 19 && h() < 22);
    const tonight = () => OK.filter(k => k === "moon" ? (ANY || moonUp()) : OBJ[k][2].includes(cal().month));
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.star_notebook) K.bag.ITEMS.star_notebook = { ic: "📓", n: ["관측 수첩", "Stargazing notebook"], price: 0, buff: 10, d: ["천문대에서 본 여덟 가지를 적은 수첩. 보면 10분 동안 XP +10%", "Notes on eight sights from the observatory. +10% XP for 10 min"] }; };
    setTimeout(reg, 0);
    let R = null;
    function start(obj, mate) {
      if (R || S.day === d() || !near() || !openNow() || (!ANY && !clear()) || !tonight().includes(obj)) return null;
      if (mate && !friends().includes(mate)) mate = null;
      R = { obj, mate: mate || null, best: mix(d() + ":focus:" + obj) % 9 + 1, tries: [], ok: false };
      return R;
    }
    function turn(k) {
      if (!R || R.ok || R.tries.length >= TRIES || !(k >= 1 && k <= 9)) return null;
      const dist = Math.min(4, Math.abs(k - R.best));
      R.tries.push([k, dist]);
      if (dist === 0) R.ok = true;
      if (R.ok || R.tries.length >= TRIES) return { dist, end: finish() };
      return { dist };
    }
    function finish() {
      const r = R; R = null;
      const first = r.ok && !S.log[r.obj];
      if (r.ok) S.log[r.obj] = S.log[r.obj] || d() + 1;
      S.day = d(); S.n++;
      const cnt = Object.keys(S.log).length, all = first && cnt >= OK.length;
      save();
      K.rpg?.addXP?.(r.ok ? 40 : 10, L("천문대 관측", "Observatory"));
      K.life?.add?.("fun", 20); if (r.mate) K.life?.add?.("social", 10);
      if (r.mate) K.bonds?.add?.(r.mate, r.ok ? 3 : 1, "observatory");
      K.clock?.advance?.(50);
      if (all) { reg(); K.bag?.add?.("star_notebook", 1); K.toast?.(L("📓 관측 노트 여덟 칸을 다 채웠어요! 관측 수첩을 받았어요.", "📓 All eight observations logged! You got a stargazing notebook."), true); }
      const ev = { obj: r.obj, ok: r.ok, mate: r.mate, n: cnt, all, first };
      K.emit("observatory", ev);
      return { ...ev, tries: r.tries };
    }
    let dialog = null, pick = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "observatory"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🔭 대전시민천문대", "🔭 Daejeon Citizen Observatory"))];
      if (last) parts.push(last);
      if (R) {
        const O = OBJ[R.obj];
        parts.push(el("p", null, L(`${O[0]} ${O[1][0]} 쪽으로 망원경을 돌렸다. 초점 손잡이를 맞춰 보자. (${TRIES - R.tries.length}번 남음)`, `The telescope is pointed at ${O[1][1]}. Find the focus. (${TRIES - R.tries.length} turns left)`)));
        for (const [k, dist] of R.tries) parts.push(el("div", "sub", L(`${k}번: ${BLUR[dist][0]}`, `Notch ${k}: ${BLUR[dist][1]}`)));
        const row = el("div"); row.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;margin-top:4px";
        for (let k = 1; k <= 9; k++) { const b = btn(String(k), () => { const r = turn(k); if (!r) return; if (!r.end) return open(); const box = el("div"); const p = el("p", "say", r.end.ok ? P(OBJ[r.end.obj][3]) : L("끝내 또렷해지지 않았다. 해설사가 대신 맞춰 줬다. 그래도 멋지다.", "It never quite sharpened. The guide set it for you. Still amazing.")); p.id = "obs-done"; box.append(p); if (r.end.mate) box.append(el("p", null, r.end.ok ? L(`${nm(r.end.mate)}: "와, 진짜 보인다! 너 초점 장인이다."`, `${nm(r.end.mate)}: "Whoa, I can actually see it! You're a focus master."`) : L(`${nm(r.end.mate)}: "그래도 같이 봐서 좋았어."`, `${nm(r.end.mate)}: "Still glad we saw it together."`))); open(box); }); b.dataset.knob = k; b.style.minWidth = "2.4em"; row.append(b); }
        parts.push(row);
      } else {
        const done = Object.keys(S.log).length;
        parts.push(el("p", "sub", L(`관측 노트 ${done}/${OK.length}`, `Observation log ${done}/${OK.length}`)));
        const grid = el("div"); grid.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:4px";
        for (const k of OK) grid.append(el("div", "fact", `${S.log[k] ? "✅" : "⬜"} ${OBJ[k][0]} ${P(OBJ[k][1])}`));
        parts.push(grid);
        if (S.day === d()) parts.push(el("p", null, L("오늘 밤 관측은 끝났어요. 눈에 별이 아직 남아 있어요.", "Tonight's viewing is done. The stars are still in your eyes.")));
        else if (!near()) parts.push(el("p", null, L(`${pname()} 쪽 천문대에서 열어요. 화요일~일요일 19~22시.`, `Open this at the observatory near ${pname()}. Tue to Sun, 19:00-22:00.`)));
        else if (!openNow()) parts.push(el("p", null, L("천문대는 화요일~일요일 19~22시에 문을 열어요.", "The observatory is open Tue to Sun, 19:00-22:00.")));
        else if (!ANY && !clear()) parts.push(el("p", null, L("구름이 껴서 오늘은 영상 강의만 해요. 맑은 밤에 다시 와요.", "Too cloudy, so it's just a video talk tonight. Come back on a clear night.")));
        else {
          const fs = friends();
          if (fs.length) {
            const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;margin-top:4px";
            for (const id of fs.slice(0, 6)) { const b = btn(`${pick === id ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { pick = pick === id ? null : id; open(); }); b.dataset.mate = id; fb.append(b); }
            parts.push(fb);
          }
          parts.push(el("p", "sub", L("오늘 밤 볼 수 있는 것", "Visible tonight")));
          for (const k of tonight()) { const b = btn(`${OBJ[k][0]} ${P(OBJ[k][1])}${S.log[k] ? " ✅" : ""}`, () => { if (start(k, pick)) { pick = null; open(); } }); b.dataset.obj = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
        }
      }
      frame(parts);
    }
    K.observatory = { open, tonight, start, turn, moonUp, OBJ, get state() { return S; }, get run() { return R; } };
  });
})();
