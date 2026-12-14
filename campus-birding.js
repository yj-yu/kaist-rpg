/* campus-birding.js: 🐦 하천 탐조. 아침 6~9시, 저녁 16~19시에 관평천(관평), 갑천(도안, 월평) 하차 지점(300m)에서 쌍안경으로 새를 본다. 하루 두 번까지.
   - 새 한 마리가 보인다(철, 때, 동네로 고름). 처음엔 실마리 하나(크기), "더 지켜보기"를 누를 때마다 10분 지나며 실마리가 하나씩 는다(색, 몸짓, 더 보기).
     지켜볼수록 날아가 버릴 수 있다(실마리마다 정해진 확률). 언제든 도감에서 이름을 고른다. 맞히면 탐조 수첩에 적힌다.
   - 새 열 종(우리 하천에 흔한 새, 철은 대강). 수첩은 휴대폰 🐦 앱(시내 탭). 친구(우정 1단계 이상)와 가면 우정 +2(why "birding").
   이벤트 birding {id, ok, clues, mate, isNew}
   API: KRPG.birding = {open(), spot(hood, mate), watch(), guess(id), BIRDS, state, app()}  저장 "kaist.birding.v1"  끄기 ?birding=0, 시험 ?birdingany=1 ?birdhood=ID */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]birding=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.birding.v1", ANY = /[?&]birdingany=1\b/.test(location.search), FIXH = (location.search.match(/[?&]birdhood=([a-z-]+)/) || [])[1];
  const HOODS = { "gwanpyeong-jeonmin": ["관평천", "Gwanpyeongcheon"], "doan-gwanjeo": ["도안 갑천", "Gapcheon at Doan"], "wolpyeong-galma": ["월평 갑천", "Gapcheon at Wolpyeong"] };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // id: [이름, 철(달 목록), 때(am, pm, both), 실마리 넷(크기, 색, 몸짓, 더 보기)]
  const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], SUM = [4, 5, 6, 7, 8, 9, 10], WIN = [11, 12, 1, 2, 3];
  const BIRDS = {
    egret: [["중대백로", "Great egret"], SUM, "both", [["사람 허리만큼 큰 새", "A big bird, about waist-high"], ["온통 하얗다", "Pure white all over"], ["얕은 물을 아주 천천히 걷다가 목을 쭉 뻗는다", "Walks very slowly in the shallows, then shoots its neck out"], ["목이 S자로 길게 굽었다", "A long neck bent in an S"]]],
    littleegret: [["쇠백로", "Little egret"], SUM, "both", [["비둘기보다 조금 큰 새", "A little bigger than a pigeon"], ["온통 하얗고 다리는 검다", "All white with black legs"], ["발을 물속에서 떨듯이 휘젓는다", "Shuffles its feet in the water"], ["발가락만 노랗다", "Only its toes are yellow"]]],
    heron: [["왜가리", "Grey heron"], ALL, "both", [["사람 허리보다 큰 새", "Taller than waist height"], ["잿빛 몸에 머리에 검은 줄", "Grey body, black stripe on the head"], ["물가에 꼼짝 않고 오래 서 있다", "Stands motionless by the water for ages"], ["날 때 목을 접어 움츠린다", "Folds its neck back when flying"]]],
    spotbill: [["흰뺨검둥오리", "Spot-billed duck"], ALL, "both", [["오리만 한 크기", "Duck-sized"], ["온몸이 갈색 얼룩", "Mottled brown all over"], ["둘셋이 물 위를 천천히 떠다닌다", "Two or three drift slowly on the water"], ["부리 끝이 노랗다", "The tip of the bill is yellow"]]],
    mallard: [["청둥오리", "Mallard"], WIN, "both", [["오리만 한 크기", "Duck-sized"], ["한 마리는 머리가 반짝이는 초록", "One has a glossy green head"], ["떼 지어 물 위에서 쉰다", "Rests in flocks on the water"], ["목에 하얀 띠가 있다", "A white ring around the neck"]]],
    kingfisher: [["물총새", "Common kingfisher"], SUM, "am", [["참새만 한 작은 새", "Tiny, sparrow-sized"], ["등은 파랗고 배는 주황", "Blue back, orange belly"], ["나뭇가지에 앉았다가 물속으로 쏙 뛰어든다", "Perches on a branch, then dives straight into the water"], ["부리가 몸에 비해 아주 길다", "A very long bill for its size"]]],
    cormorant: [["민물가마우지", "Great cormorant"], [10, 11, 12, 1, 2, 3, 4], "both", [["오리보다 훨씬 큰 새", "Much bigger than a duck"], ["온통 검다", "All black"], ["물에서 나와 날개를 활짝 펴고 말린다", "Climbs out and spreads its wings to dry"], ["물속으로 잠수해 한참 안 나온다", "Dives under and stays down a long time"]]],
    mandarin: [["원앙", "Mandarin duck"], [10, 11, 12, 1, 2, 3], "pm", [["오리보다 조금 작은 크기", "A bit smaller than a duck"], ["한 마리는 주황, 보라, 초록이 섞여 화려하다", "One is a riot of orange, purple, and green"], ["물가 나무 그늘 아래 숨듯이 떠 있다", "Floats half-hidden under overhanging trees"], ["등에 주황 돛 같은 깃이 섰다", "Orange sail-like feathers stand up on its back"]]],
    wagtail: [["알락할미새", "White wagtail"], ALL, "both", [["참새보다 조금 큰 새", "A little bigger than a sparrow"], ["흰색과 검은색이 섞였다", "Black and white"], ["꼬리를 위아래로 까딱까딱", "Bobs its tail up and down"], ["돌 위를 종종걸음으로 뛴다", "Scurries over the rocks"]]],
    nightheron: [["해오라기", "Black-crowned night heron"], SUM, "pm", [["까마귀보다 조금 큰 새", "A little bigger than a crow"], ["등은 검푸르고 배는 하얗다", "Dark blue-black back, white belly"], ["해 질 녘에 목을 움츠리고 웅크려 있다", "Hunched with its neck pulled in at dusk"], ["눈이 빨갛다", "Its eyes are red"]]]
  };
  const IDS = Object.keys(BIRDS);
  const FLY = [0, .12, .2, .3]; // 실마리 n개째를 볼 때 날아갈 확률
  let S = { day: -1, seen: 0, got: {}, n: 0, ok: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, got: o.got || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, mon = () => K.clock?.calendar?.month ?? 4;
    const when = () => h() >= 6 && h() < 9 ? "am" : h() >= 16 && h() < 19 ? "pm" : null;
    const hoodHere = () => {
      if (FIXH) return FIXH; if (ANY) return "gwanpyeong-jeonmin";
      const p = K.player?.pos; if (!p) return null;
      for (const q of K.transit?.places?.() || []) if (HOODS[q.id] && Math.hypot(q.x - p.x, q.z - p.z) < 300) return q.id;
      return null;
    };
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const avail = (m, w) => IDS.filter(id => BIRDS[id][1].includes(m) && (BIRDS[id][2] === "both" || BIRDS[id][2] === w));
    const left = () => { if (S.day !== d()) { S.day = d(); S.seen = 0; save(); } return 2 - S.seen; };
    function spot(hood, mate) {
      const w = ANY ? (when() || "am") : when();
      if (S.cur || left() <= 0 || !w || !HOODS[hood] || hoodHere() !== hood) return null;
      if (mate && !friends().includes(mate)) mate = null;
      const list = avail(mon(), w); if (!list.length) return null;
      const id = list[mix("bird:" + d() + ":" + hood + ":" + S.seen) % list.length];
      S.seen++; S.cur = { id, hood, clues: 1, mate: mate || null, t: d() }; save();
      return S.cur;
    }
    function watch() {
      const c = S.cur; if (!c || c.clues >= 4) return null;
      K.clock?.advance?.(10);
      const flew = (mix("fly:" + d() + ":" + c.id + ":" + c.clues) % 1000) / 1000 < FLY[c.clues];
      if (flew) return end(false, true);
      c.clues++; save(); return c;
    }
    function guess(id) {
      const c = S.cur; if (!c || !BIRDS[id]) return null;
      return end(id === c.id, false, id);
    }
    function end(ok, flew, picked) {
      const c = S.cur; S.cur = null; S.n++;
      const isNew = ok && !S.got[c.id];
      if (ok) { S.ok++; if (!S.got[c.id]) S.got[c.id] = { day: d(), hood: c.hood, clues: c.clues }; }
      S.last = { day: d(), id: c.id, ok, flew, mate: c.mate }; save();
      if (c.mate) K.bonds?.add?.(c.mate, 2, "birding");
      K.rpg?.addXP?.(ok ? 15 + (5 - c.clues) * 5 : 5, L("탐조", "Birdwatching"));
      K.life?.add?.("fun", 4);
      K.emit("birding", { id: c.id, ok, clues: c.clues, mate: c.mate, isNew, flew: !!flew });
      return { ok, flew: !!flew, id: c.id, picked, isNew, clues: c.clues, mate: c.mate };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts, id = "birding") {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "birding"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🐦 하천 탐조", "🐦 River birdwatching")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opt = (parts, label, attr, v, fn) => { const b = btn(label, fn); b.dataset[attr] = v; b.style.cssText += ";display:inline-block;margin:3px;white-space:normal"; parts.push(b); };
    function resultLine(r) {
      const B = BIRDS[r.id];
      if (r.flew) return L(`푸드덕, 날아가 버렸다. 너무 오래 봤나 보다. (${jo(P(B[0]), "이었을지도", "였을지도")})`, `Flap flap, it's gone. You watched too long. (Maybe a ${P(B[0])}.)`);
      if (r.ok) return L(`맞다, ${P(B[0])}! 탐조 수첩에 적었다.`, `Yes, a ${P(B[0])}! Logged in your notebook.`) + (r.isNew ? L(" (처음 본 새)", " (new species)") : "");
      return L(`도감을 다시 보니 ${jo(P(BIRDS[r.picked][0]), "은", "는")} 아니었다. 새는 그새 날아갔다.`, `Checking the guide again, it wasn't a ${P(BIRDS[r.picked][0])}. The bird has flown off.`);
    }
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const c = S.cur;
      if (c) {
        const B = BIRDS[c.id];
        parts.push(el("p", "sub", L(`${P(HOODS[c.hood])}, 쌍안경 너머`, `${P(HOODS[c.hood])}, through the binoculars`) + (c.mate ? L(`, ${jo(nm(c.mate), "과", "와")} 함께`, `, with ${nm(c.mate)}`) : "")));
        for (let i = 0; i < c.clues; i++) parts.push(el("p", null, "• " + P(B[3][i])));
        if (c.clues < 4) { const wb = btn(L(`👀 더 지켜보기 (10분, 날아갈 수도)`, `👀 Keep watching (10 min, it may fly)`), () => { const r = watch(); if (r?.ok === false && r.flew) note = resultLine(r); open(); }); wb.dataset.watch = "1"; parts.push(wb); }
        parts.push(el("p", null, L("도감에서 이름 고르기:", "Pick a name from the guide:")));
        for (const id of IDS) opt(parts, P(BIRDS[id][0]), "bird", id, () => { const r = guess(id); if (r) note = resultLine(r); open(); });
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`탐조 수첩 ${Object.keys(S.got).length}/${IDS.length}종`, `Notebook: ${Object.keys(S.got).length}/${IDS.length} species`)));
      const hood = hoodHere(), w = ANY ? (when() || "am") : when();
      if (!hood || !w) { parts.push(el("p", null, L("아침 6~9시나 저녁 16~19시에 관평천, 도안이나 월평 갑천에 가면 쌍안경으로 새를 볼 수 있어요.", "Mornings 6:00-9:00 or evenings 16:00-19:00, bring binoculars to Gwanpyeongcheon or the Gapcheon at Doan or Wolpyeong."))); return frame(parts); }
      if (left() <= 0) { parts.push(el("p", null, L("오늘은 새를 두 번 봤어요. 눈도 쉬어야죠.", "Two sightings today. Your eyes need a rest too."))); return frame(parts); }
      const fs = friends();
      if (fs.length) { parts.push(el("p", null, L("같이 볼 친구:", "Watching with:"))); const row = el("div", "row"); for (const id of fs.slice(0, 6)) { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; row.append(b); } parts.push(row); }
      const go = btn(L(`🔭 ${P(HOODS[hood])}에서 쌍안경 들기`, `🔭 Raise the binoculars at ${P(HOODS[hood])}`), () => { spot(hood, mate); mate = null; open(); }); go.dataset.spot = hood; parts.push(go);
      frame(parts);
    }
    function app() {
      const parts = [el("p", "sub", L(`${Object.keys(S.got).length}/${IDS.length}종, 본 횟수 ${S.n}, 맞힌 횟수 ${S.ok}`, `${Object.keys(S.got).length}/${IDS.length} species, ${S.n} sightings, ${S.ok} correct`))];
      for (const id of IDS) { const g = S.got[id]; parts.push(el("p", null, g ? `🐦 ${P(BIRDS[id][0])}  ${P(HOODS[g.hood] || [g.hood, g.hood])}` : "❔ ???")); }
      frame(parts);
    }
    K.on("busRide", e => { if (!HOODS[e?.to] || !when() || left() <= 0 || S.cur) return; setTimeout(() => { if (!document.querySelector("dialog[open]")) K.toast?.(L("🐦 물가에서 새소리가 들린다. 목표판에서 탐조를 열 수 있어요.", "🐦 Birdsong by the water. Open birdwatching from your goals.")); }, 1800); });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔭", color: "#8fc79a", t: L("새 지켜보는 중", "Watching a bird"), m: L("쌍안경 창 열기", "Open the binoculars"), go: open, urgent: true };
      if (ANY || !hoodHere() || !when() || left() <= 0) return null;
      return { ic: "🔭", color: "#8fc79a", t: L("하천 탐조", "River birdwatching"), m: L(`수첩 ${Object.keys(S.got).length}/${IDS.length}종`, `Notebook ${Object.keys(S.got).length}/${IDS.length}`), go: open, later: true };
    });
    K.birding = { open, spot, watch, guess, app, avail, BIRDS, HOODS, get state() { return S; } };
  });
})();
