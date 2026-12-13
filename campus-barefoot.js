/* campus-barefoot.js: 🦶 계족산 황톳길 맨발 걷기. 대덕 송촌 동네(daedeok-songchon, 400m)에서 게임 9~17시, 비나 눈이 오지 않는 날 하루 한 번.
   - 그늘 구간(둘째, 다섯째)에서는 황토와 웅덩이가 똑같이 어둑해 보이고, 웅덩이 쪽에서만 찰랑 소리가 난다.
   - 여섯 구간마다 왼쪽, 가운데, 오른쪽 길바닥을 보고 디딜 곳을 고른다. 짙고 촉촉한 황토(+2), 밝고 갈라진 흙(0), 물웅덩이(-1, 친구가 있으면 물장난), 반짝이는 자갈(-2).
   - 점수 8 이상이면 "발바닥이 개운하다": XP 50, 같이 간 친구 우정 +3(아니면 +1). 끝나면 세족장에서 발을 씻는다.
   - 4~10월 토, 일 14~17시에 끝내면 숲속 음악회를 들을 수 있다(놀이 +20, XP 20).
   - 개운한 걷기 세 번이면 황토 발도장 엽서.
   이벤트 barefoot {score, good, mate, concert, n}
   API: KRPG.barefoot = {open(), start(mate), step(lane), finish(listen), state, run}  저장 "kaist.barefoot.v1"  끄기 ?barefoot=0, 시험 ?barefootany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]barefoot=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.barefoot.v1", ANY = /[?&]barefootany=1\b/.test(location.search), PLACE = "daedeok-songchon", SEGS = 6, GOOD = 8;
  // 바닥: [점수, 보이는 모습, 밟은 느낌]
  const GROUND = {
    soft: [2, ["🟫 짙고 윤기 나는 흙", "🟫 Dark, glossy soil"], ["말랑한 황토가 발가락 사이로 올라온다. 시원하다.", "Soft clay squishes up between your toes. Cool and nice."]],
    dry: [0, ["🟨 밝고 갈라진 흙", "🟨 Pale, cracked soil"], ["바싹 마른 흙. 딱딱하지만 걸을 만하다.", "Bone-dry soil. Hard, but walkable."]],
    puddle: [-1, ["💧 하늘이 비치는 자리", "💧 A patch reflecting the sky"], ["철벅! 물웅덩이에 발목까지 빠졌다.", "Splash! Ankle-deep in a puddle."]],
    pebble: [-2, ["✨ 반짝이는 알갱이", "✨ Glittering grains"], ["아야, 자갈이다. 발바닥이 얼얼하다.", "Ouch, gravel. Your soles sting."]]
  };
  // 그늘 구간(1, 4)에서는 짙은 황토와 웅덩이가 비슷해 보인다. 웅덩이 쪽에서만 물소리가 난다.
  const SHADE = { 1: true, 4: true }, SHADE_LOOK = { soft: ["🌑 그늘져 어둑한 흙", "🌑 Dim soil in the shade"], puddle: ["🌑 그늘져 어둑한 흙, 찰랑 소리", "🌑 Dim soil in the shade, a faint slosh"] };
  const SCENE = [
    ["임도 입구. 신발을 벗어 신발장에 넣었다.", "The forest road entrance. You leave your shoes on the rack."],
    ["참나무 그늘이 길게 드리운 구간.", "A long stretch shaded by oaks."],
    ["맞은편에서 맨발의 등산객들이 인사하며 지나간다.", "Barefoot hikers pass the other way and say hello."],
    ["길옆으로 대청호 쪽 하늘이 잠깐 열린다.", "The sky over Daecheong Lake opens up for a moment."],
    ["황토를 고르게 펴는 관리 차량이 지나간 자리.", "A patch freshly smoothed by the clay maintenance truck."],
    ["마지막 내리막. 세족장 물소리가 들린다.", "The last downhill. You can hear the foot-wash taps."]
  ];
  let S = { day: -1, n: 0, good: 0, best: 0, concert: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 10;
    const cal = () => K.clock?.calendar || { month: 5, weekday: 6 };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 400); };
    const wet = () => { const k = K.weather?.kind; return k === "rain" || k === "snow"; };
    const concertNow = () => { const c = cal(); return (c.weekday === 0 || c.weekday === 6) && c.month >= 4 && c.month <= 10 && h() >= 14 && h() < 17; };
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.clay_postcard) K.bag.ITEMS.clay_postcard = { ic: "🦶", n: ["황토 발도장 엽서", "Clay footprint postcard"], price: 0, gift: 2, d: ["계족산 황톳길 세족장 옆에서 찍은 발도장 엽서. 선물하면 웃는다.", "A footprint postcard from the clay trail. Makes people smile as a gift."] }; };
    setTimeout(reg, 0);
    let R = null;
    // 구간마다 세 자리: 좋은 자리 하나는 꼭 있다
    function lanes(seg) {
      const kinds = ["soft", "dry", "puddle", "pebble"], r = mix(d() + ":bf:" + seg);
      const out = ["soft"], rest = kinds.slice(1);
      out.push(rest.splice(r % 3, 1)[0]); out.push(rest[(r >>> 3) % 2]);
      if (SHADE[seg] && !out.includes("puddle")) out[2] = "puddle";
      for (let i = 2; i > 0; i--) { const j = (r >>> (5 + i)) % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
      return out;
    }
    function start(mate) {
      if (R || S.day === d() || !near() || (!ANY && (h() < 9 || h() >= 17 || wet()))) return null;
      if (mate && !friends().includes(mate)) mate = null;
      R = { seg: 0, score: 0, mate: mate || null, log: [] };
      return R;
    }
    function step(lane) {
      if (!R || R.seg >= SEGS) return null;
      const g = lanes(R.seg)[lane]; if (!g) return null;
      const G = GROUND[g]; R.score += G[0];
      let say = P(G[2]);
      if (g === "puddle" && R.mate) say += " " + L(`${nm(R.mate)}에게 물이 튀었다. 둘 다 웃음이 터졌다.`, `Water splashed onto ${nm(R.mate)}. You both crack up.`);
      R.log.push(g); R.seg++;
      K.clock?.advance?.(20);
      return { g, say, seg: R.seg, score: R.score, end: R.seg >= SEGS };
    }
    function finish(listen) {
      if (!R || R.seg < SEGS) return null;
      const good = R.score >= GOOD, mate = R.mate;
      S.day = d(); S.n++; if (good) S.good++; S.best = Math.max(S.best, R.score);
      const concert = !!listen && (ANY || concertNow());
      if (concert) S.concert++;
      save();
      K.rpg?.addXP?.(good ? 50 : 20, L("맨발 걷기", "Barefoot walk"));
      K.life?.add?.("fun", 10 + (concert ? 20 : 0)); K.life?.add?.("energy", -10);
      if (concert) { K.rpg?.addXP?.(20, L("숲속 음악회", "Forest concert")); K.clock?.advance?.(40); }
      if (mate) K.bonds?.add?.(mate, good ? 3 : 1, "barefoot");
      if (good && S.good === 3) { reg(); K.bag?.add?.("clay_postcard", 1); K.toast?.(L("🦶 황토 발도장 엽서를 받았어요.", "🦶 Got a clay footprint postcard."), true); }
      const res = { score: R.score, good, mate, concert, n: S.n };
      R = null;
      K.emit("barefoot", res);
      return res;
    }
    let dialog = null, pick = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "barefoot"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🦶 계족산 황톳길", "🦶 Gyejoksan red clay trail"))];
      if (last) parts.push(last);
      if (R && R.seg < SEGS) {
        parts.push(el("p", "sub", L(`${R.seg + 1}/${SEGS} 구간, 발바닥 점수 ${R.score}`, `Section ${R.seg + 1}/${SEGS}, sole score ${R.score}`)));
        parts.push(el("p", null, P(SCENE[R.seg])));
        const ls = lanes(R.seg), names = [["왼쪽", "Left"], ["가운데", "Middle"], ["오른쪽", "Right"]];
        ls.forEach((g, i) => { const look = SHADE[R.seg] && SHADE_LOOK[g] ? SHADE_LOOK[g] : GROUND[g][1]; const b = btn(`${P(names[i])}: ${P(look)}`, () => { const r = step(i); if (!r) return; const p = el("p", "say", r.say); p.id = "bf-step"; open(p); }); b.dataset.lane = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); });
      } else if (R) {
        const good = R.score >= GOOD;
        parts.push(el("p", null, good ? L(`세족장에서 발을 씻었다. 발바닥이 개운하다. (점수 ${R.score})`, `You rinse your feet at the wash station. Your soles feel great. (score ${R.score})`) : L(`세족장에서 발을 씻었다. 다음엔 디딜 곳을 더 잘 골라 보자. (점수 ${R.score})`, `You rinse your feet. Pick your steps better next time. (score ${R.score})`)));
        if (ANY || concertNow()) {
          parts.push(el("p", "sub", L("숲속 공연장에서 주말 음악회가 시작한다.", "The weekend forest concert is starting at the outdoor stage.")));
          const b = btn(L("🎻 앉아서 음악회 듣기", "🎻 Sit and listen"), () => done(true)); b.dataset.end = "listen"; parts.push(b);
        }
        const b2 = btn(L("👟 신발 신고 내려가기", "👟 Put shoes on and head down"), () => done(false)); b2.dataset.end = "leave"; parts.push(b2);
      } else if (S.day === d()) parts.push(el("p", null, L("오늘은 이미 걸었어요. 발바닥이 아직 따끈해요.", "You already walked today. Your soles are still warm.")));
      else if (!near()) parts.push(el("p", null, L(`${pname()} 쪽 계족산 입구에서 열어요. 9~17시.`, `Open this at the Gyejoksan trailhead near ${pname()}. 9:00-17:00.`)));
      else if (!ANY && (h() < 9 || h() >= 17)) parts.push(el("p", null, L("황톳길은 9~17시에 걸어요.", "The clay trail is for 9:00-17:00.")));
      else if (!ANY && wet()) parts.push(el("p", null, L("비 오는 날 황토는 미끄러워요. 갠 날 다시 와요.", "Wet clay is slippery. Come back on a clear day.")));
      else {
        parts.push(el("p", null, L("신발을 벗고 붉은 황톳길을 걷는다. 디딜 곳을 잘 고르면 발바닥이 개운해진다.", "Shoes off for the red clay trail. Pick your steps well and your soles will thank you.")));
        parts.push(el("p", "sub", L(`개운했던 걷기 ${S.good}번, 최고 점수 ${S.best}`, `Great walks: ${S.good}, best score ${S.best}`)));
        const fs = friends();
        if (fs.length) {
          const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
          for (const id of fs.slice(0, 6)) { const b = btn(`${pick === id ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { pick = pick === id ? null : id; open(); }); b.dataset.mate = id; fb.append(b); }
          parts.push(fb);
        }
        const g = btn(L("🦶 맨발로 출발", "🦶 Set off barefoot"), () => { if (start(pick)) { pick = null; open(); } }); g.dataset.start = "1"; g.style.marginTop = "6px"; parts.push(g);
      }
      frame(parts);
    }
    function done(listen) {
      const r = finish(listen); if (!r) return;
      const box = el("div");
      const p = el("p", "say", r.concert ? L("숲 사이로 현악기 소리가 퍼졌다. 맨발로 듣는 음악회라니.", "Strings drift through the trees. A concert heard barefoot.") : L("신발을 신으니 발이 낯설다.", "Your shoes feel strange on your feet now."));
      p.id = "bf-done"; box.append(p);
      if (r.mate) box.append(el("p", null, r.good ? L(`${nm(r.mate)}: "다음 주에 또 오자. 발이 날아갈 것 같아."`, `${nm(r.mate)}: "Let's come again next week. My feet feel light."`) : L(`${nm(r.mate)}: "자갈은 좀 피해 가자, 우리."`, `${nm(r.mate)}: "Let's dodge the gravel next time."`)));
      open(box);
    }
    K.barefoot = { open, start, step, finish, lanes, get state() { return S; }, get run() { return R; } };
  });
})();
