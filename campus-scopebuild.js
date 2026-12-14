/* campus-scopebuild.js: 🪐 천문 동아리 망원경 짜기. 금요일 20~23시, 기초실험연구동(N5) 건물 카드에서 주마다 한 번(비나 눈이면 쉼).
   - 오늘 밤 볼 천체 셋과 동아리 조건(가방에 들어가는 경통 길이, 예산) 하나. 대물렌즈 하나를 고르고, 천체마다 접안렌즈를 골라 끼운다.
   - 실제 공식: 배율 M = 대물 초점거리 / 접안 초점거리, 경통 ≈ 두 초점거리 합, 쓸 만한 최대 배율 ≈ 구경(mm) x 2, 사출 동공 = 구경 / 배율.
   - 천체마다 맞는 배율이나 사출 동공 범위가 있다(달 전체, 목성 줄무늬, 토성 고리, 오리온 성운, 플레이아데스, 알비레오). 맞히면 별.
   - 대물렌즈 가운데 일부만 세 천체를 다 볼 수 있는 판만 낸다(make 순수, solve 전수).
   - 친구(우정 1단계)와 오면 친구가 2배 바로우 렌즈를 빌려 와 접안 보기가 두 배가 된다(why scopebuild, 우정 +2, 별 셋이면 +3).
   이벤트 scopeBuild {stars, friend, first}
   API: KRPG.scopeBuild = {open(), start(friend), pickObj(i), view(eye, barlow), cur(), fits, solve, make, OBJS, EYES, TARGETS, state}  저장 "kaist.scopebuild.v1"  끄기 ?scopebuild=0, 시험 ?scopebuildany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]scopebuild=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.scopebuild.v1", ANY = /[?&]scopebuildany=1\b/.test(location.search), CODE = "N5";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 대물렌즈 [초점거리 mm, 구경 mm, 값 원]
  const OBJS = [[400, 70, 90000], [600, 80, 130000], [700, 90, 170000], [900, 100, 220000], [1000, 114, 280000], [1200, 130, 360000]];
  const EYES = [32, 25, 20, 15, 12, 9, 6, 4];
  // 천체: 이름, 조건 함수(M, 사출동공 ep, 구경 D), 조건 설명
  const TARGETS = {
    moon: [["달 전체", "The whole Moon"], (M) => M >= 20 && M <= 60, ["배율 20~60배(달이 시야에 다 들어오게)", "20x-60x (the whole disc fits)"]],
    jupiter: [["목성 줄무늬", "Jupiter's cloud bands"], (M, ep, D) => M >= 100 && M <= 2 * D, ["배율 100배 이상, 구경x2 이하", "100x or more, but no more than 2x aperture"]],
    saturn: [["토성 고리 틈", "The gap in Saturn's rings"], (M, ep, D) => M >= 140 && M <= 2 * D, ["배율 140배 이상, 구경x2 이하", "140x or more, but no more than 2x aperture"]],
    orion: [["오리온 성운", "The Orion Nebula"], (M, ep) => ep >= 4 && ep <= 7, ["사출 동공 4~7mm(어두운 빛을 모으게)", "Exit pupil 4-7mm (gathers faint light)"]],
    pleiades: [["플레이아데스 성단", "The Pleiades"], (M) => M <= 30, ["배율 30배 이하(넓게)", "30x or less (wide field)"]],
    albireo: [["알비레오 두 별 색", "Albireo's two colors"], (M) => M >= 40 && M <= 90, ["배율 40~90배", "40x-90x"]]
  };
  const TK = Object.keys(TARGETS);
  const fits = (t, fo, D, fe) => { const M = fo / fe; return TARGETS[t][1](M, D / M, D); };
  const opts = barlow => barlow ? EYES.flatMap(e => [[e, 0], [e, 1]]) : EYES.map(e => [e, 0]);
  const eff = (fo, b) => fo * (b ? 2 : 1);
  // 대물 i로 천체 t를 볼 수 있나(경통 제한: fo + fe, 바로우는 길이 변화 무시)
  const canSee = (i, t, tube, barlow) => opts(barlow).some(([e, b]) => OBJS[i][0] + e <= tube && fits(t, eff(OBJS[i][0], b), OBJS[i][1], e));
  function solve(z, barlow) { return OBJS.map((o, i) => i).filter(i => OBJS[i][2] <= z.budget && z.targets.every(t => canSee(i, t, z.tube, barlow))); }
  function make(seed) {
    let v = mix("sc" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    for (let t = 0; t < 400; t++) {
      const targets = []; while (targets.length < 3) { const k = TK[R(TK.length)]; if (!targets.includes(k)) targets.push(k); }
      const tube = [700, 800, 950, 1100, 1300][R(5)], budget = [150000, 200000, 250000, 300000, 400000][R(5)];
      const z = { targets, tube, budget }, ok = solve(z, false);
      if (!ok.length || ok.length > 2) continue;
      return z;
    }
    return null;
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 21, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const wet = () => !ANY && /rain|snow/.test(K.weather?.kind || "");
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 20 && h() < 23);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || wet()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const z = make(wk()); if (!z) return null;
      S.cur = { ...z, friend, obj: null, i: 0, got: [] };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pickObj(i) {
      const c = S.cur; if (!c || c.obj != null || !OBJS[i] || OBJS[i][2] > c.budget) return null;
      c.obj = i; K.clock?.advance?.(20); save(); return i;
    }
    function view(e, barlow) {
      const c = S.cur; if (!c || c.obj == null || !EYES.includes(e)) return null;
      barlow = !!(barlow && c.friend);
      const [fo, D] = OBJS[c.obj], t = c.targets[c.i];
      if (fo + e > c.tube) return null;
      const f = eff(fo, barlow), ok = fits(t, f, D, e), M = Math.round(f / e);
      c.got.push(ok); c.i++; K.clock?.advance?.(20);
      const res = { ok, t, M, ep: Math.round(D / (f / e) * 10) / 10 };
      if (c.i >= 3) { res.end = finish(); return res; }
      save(); return res;
    }
    function finish() {
      const c = S.cur, stars = c.got.filter(Boolean).length; S.cur = null; S.n++; S.stars += stars;
      S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 3 ? 3 : 2, "scopebuild");
      K.rpg?.addXP?.(25 + stars * 12, L("천문 동아리 관측", "Astronomy club night"));
      K.emit("scopeBuild", { stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }
    const won = n => L(`${(n / 10000).toLocaleString()}만 원`, `₩${n.toLocaleString()}`);
    const SEEN = {
      moon: [["달 전체가 시야에 꽉 찼다. 크레이터 그림자가 칼로 그은 것 같다.", "The whole Moon fills the view. Crater shadows look knife-cut."], ["달이 시야 밖으로 넘친다(또는 너무 작다).", "The Moon overflows the view (or looks tiny)."]],
      jupiter: [["줄무늬 두 줄과 작은 점 넷, 갈릴레이 위성이 보였다.", "Two cloud bands and four tiny dots, the Galilean moons."], ["희뿌연 공 하나만 흔들린다.", "Just a fuzzy, wobbling ball."]],
      saturn: [["고리 사이 까만 틈이 실처럼 보였다. 다들 숨을 멈췄다.", "The dark gap in the rings showed like a thread. Everyone held their breath."], ["고리는 보이는데 틈은 안 보인다.", "You see the rings, but not the gap."]],
      orion: [["새 날개 같은 성운이 희미하게 퍼졌다.", "The nebula spread faintly like a bird's wings."], ["별 몇 개뿐, 성운은 어둠에 묻혔다.", "A few stars. The nebula is lost in the dark."]],
      pleiades: [["일곱 자매 별이 한 시야에 반짝였다.", "The Seven Sisters sparkle in one view."], ["별 두셋만 보여 무리인지 모르겠다.", "Only two or three stars. You can't tell it's a cluster."]],
      albireo: [["금색과 파란색 두 별이 나란히. \"이게 진짜 색이야?\"", "A gold star and a blue one, side by side. \"Are those real colors?\""], ["한 점처럼 붙어 보인다.", "They blur into one point."]]
    };

    let dialog = null, note = null, mate = null, bar = false;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "scopebuild"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪐 천문 동아리 망원경 짜기", "🪐 Astronomy club telescope build")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const memo = el("div", "letter");
        memo.append(el("div", null, L(`오늘 밤: ${c.targets.map(t => T(TARGETS[t][0])).join(", ")}`, `Tonight: ${c.targets.map(t => T(TARGETS[t][0])).join(", ")}`)));
        c.targets.forEach(t => memo.append(el("div", "sub", `• ${T(TARGETS[t][0])}: ${T(TARGETS[t][2])}`)));
        memo.append(el("div", null, L(`동아리 조건: 경통 ${c.tube}mm 이하(가방), 대물렌즈 예산 ${won(c.budget)}`, `Club limits: tube up to ${c.tube}mm (the bag), objective budget ${won(c.budget)}`)));
        memo.append(el("div", "sub", L("배율 = 대물 초점거리 / 접안 초점거리, 경통 = 두 초점거리 합, 사출 동공 = 구경 / 배율", "Magnification = objective focal length / eyepiece focal length, tube = sum of both, exit pupil = aperture / magnification")));
        parts.push(memo);
        if (c.obj == null) {
          parts.push(el("p", "sub", L("대물렌즈를 하나 고르세요.", "Pick one objective lens.")));
          const r = el("div", "row");
          OBJS.forEach(([fo, D, p], i) => { const b = btn(L(`f${fo} 구경${D} ${won(p)}`, `f${fo} D${D} ${won(p)}`), () => { if (pickObj(i) != null) open(); }); b.dataset.obj = i; if (p > c.budget) b.disabled = true; r.append(b); });
          parts.push(r);
          return frame(parts);
        }
        const [fo, D] = OBJS[c.obj], t = c.targets[c.i];
        parts.push(el("p", "sub", L(`대물 f${fo}, 구경 ${D}mm. ${c.i + 1}/3번째: ${T(TARGETS[t][0])}`, `Objective f${fo}, ${D}mm. ${c.i + 1}/3: ${T(TARGETS[t][0])}`)));
        if (c.friend) { const b = btn((bar ? "✅ " : "") + L(`2배 바로우 끼우기(빌려 온 사람: ${nm(c.friend)})`, `Add the 2x Barlow (borrowed by ${nm(c.friend)})`), () => { bar = !bar; open(); }); b.dataset.barlow = "1"; parts.push(b); }
        const r = el("div", "row");
        EYES.forEach(e => { if (fo + e > c.tube) return; const M = Math.round(eff(fo, bar) / e); const b = btn(L(`접안 ${e}mm (${M}배)`, `${e}mm eyepiece (${M}x)`), () => {
          const z = view(e, bar); if (!z) return; bar = false;
          note = (z.ok ? "✨ " + T(SEEN[z.t][0]) : T(SEEN[z.t][1])) + L(` (${z.M}배, 사출 동공 ${z.ep}mm)`, ` (${z.M}x, exit pupil ${z.ep}mm)`);
          if (z.end) note += " " + L(`관측이 끝났다. 동아리 사람들이 옥상에서 컵라면을 나눠 먹었다. 별 ${z.end.stars}개.`, `The session's over. The club shared cup noodles on the roof. ${z.end.stars} stars.`);
          open();
        }); b.dataset.eye = e; r.append(b); });
        parts.push(r);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`관측 ${S.n}번, 별 ${S.stars}개`, `${S.n} nights, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 20~23시, 천문 동아리가 기초실험연구동 옥상에서 망원경을 짜서 관측해요.", "Fridays 20:00-23:00, the astronomy club builds a telescope and observes from the Basic Experiment Research Building roof."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 관측은 끝났어요. 눈을 감아도 토성 고리가 보이는 것 같다.", "This week's session is over. You can still see Saturn's rings with your eyes closed."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("관측은 해가 지고 20~23시에 해요.", "Observing runs 20:00-23:00, after dark."))); return frame(parts); }
      if (wet()) { parts.push(el("p", null, L("구름 끼고 비가 와서 오늘 관측은 쉬어요. 동아리방에서 별자리 퀴즈만 했다.", "Cloudy and wet, so no observing tonight. The club did a constellation quiz in the room instead."))); return frame(parts); }
      parts.push(el("p", null, L("동아리 회장: \"부품 상자에서 대물렌즈 하나 고르고, 볼 때마다 접안렌즈 바꿔 끼우면 돼. 가방에 들어가야 들고 올라가지!\"", "Club president: \"Pick one objective from the parts box and swap eyepieces for each target. It has to fit the bag, or we can't carry it up!\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🔭 부품 상자 열기", "🔭 Open the parts box"), () => { if (start(mate)) { mate = null; bar = false; } open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#scopebuild-card")?.remove();
      const box = el("div", "fact"); box.id = "scopebuild-card";
      const b = btn(L("🪐 천문 동아리 관측", "🪐 Astronomy club night"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪐", color: "#c4b5fd", t: L("천문 동아리 관측 중", "Observing with the astronomy club"), m: S.cur.obj == null ? L("대물렌즈 고르기", "Pick an objective") : L(`${S.cur.i + 1}/3번째 천체`, `Target ${S.cur.i + 1}/3`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 23 || wet()) return null;
      return { ic: "🪐", color: "#c4b5fd", t: L("천문 동아리 망원경 짜기", "Astronomy club telescope build"), m: L("금 20~23시, N5", "Fri 20:00-23:00, N5"), go: open, later: h() < 18 };
    });
    K.scopeBuild = { open, start, pickObj, view, cur, fits, solve, make, canSee, OBJS, EYES, TARGETS, get state() { return S; } };
  });
})();
