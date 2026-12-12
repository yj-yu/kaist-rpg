/* campus-cupid.js: 💘 다리 놓아 주기. 친한 친구(우정 2+)가 서로 아는 사이(K.bonds.edges, 라이벌 제외)인 다른 인물을 좋아한다고 털어놓는다(열흘쯤마다).
   1) 도와주기로 하면 2) 그 상대에게 말을 걸어(specialTalk) 슬쩍 취향을 알아낸다(조용한 곳, 별, 단 것 가운데 하나, 이름으로 정해짐)
   3) 약속 장소를 고른다: 오리연못 벤치, 장영실상 잔디 별 보기, 학생회관(N12) 디저트 4) 그날이나 다음 날 저녁 19~22시 그 장소(30m)에 가면 장면.
   취향과 맞으면 성공, 아니면 50% + 매력 단계 x 10%. 성공하면 둘이 사귀고(인물 반응), 털어놓은 친구 우정 +6, 상대 +4. 아니면 좋은 친구로 남고 우정 +2.
   이벤트 cupid {a, b, ok}
   API: KRPG.cupid = {open(), ask(a, b), accept(), pick(spot), likes(id), state}  저장 "kaist.cupid.v1"  끄기 ?cupid=0, 시험 ?cupidnow=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cupid=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.cupid.v1", NOW = /[?&]cupidnow=1\b/.test(location.search);
  let S = { next: 8, cur: null, couples: [], n: 0, used: [] };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const SPOTS = {
    quiet: { ic: "🦆", n: ["오리연못 벤치", "Duck pond bench"], x: 140, z: 218, hint: ["\"시끄러운 데는 좀 피곤해. 물소리 나는 데가 좋더라.\"", "\"Loud places wear me out. I like somewhere with the sound of water.\""],
      ok: ["연못에 노을이 비쳤다. 둘이 한참 말없이 앉아 있다가 동시에 웃었다.", "Sunset on the pond. They sit in silence a long while, then laugh at the same moment."] },
    stars: { ic: "🌌", n: ["장영실상 잔디에서 별 보기", "Stargazing on the statue lawn"], x: 96.8, z: 90.9, hint: ["\"요즘 별자리 앱 깔았어. 근데 같이 볼 사람이 없네.\"", "\"I installed a stargazing app. No one to look with, though.\""],
      ok: ["\"저게 거문고자리야.\" \"아닌데, 비행기인데.\" 둘이 배를 잡고 웃었다. 분위기는 완벽했다.", "\"That's Lyra.\" \"No, that's a plane.\" They double over laughing. The mood is perfect."] },
    sweet: { ic: "🍰", n: ["학생회관 디저트", "Desserts at the student center"], x: -107, z: -470, hint: ["\"시험 끝나면 케이크 한 판 다 먹을 거야. 진심이야.\"", "\"After exams I'm eating a whole cake. I mean it.\""],
      ok: ["케이크 한 조각을 둘이 나눠 먹다가 포크가 부딪혔다. 둘 다 얼굴이 빨개졌다.", "Sharing one slice of cake, their forks clink. Both go red."] }
  };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const likes = id => Object.keys(SPOTS)[hash("cupid" + id) % 3];

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const met = id => !!K.specials?.state?.met?.[id];
    const paired = id => S.couples.some(c => c.includes(id));
    function pairs() {
      const out = [];
      for (const e of K.bonds?.edges?.() || []) {
        if (e[2] === "rival" || e[2] === "student" || e[2] === "senior") continue;
        for (const [a, b] of [[e[0], e[1]], [e[1], e[0]]]) if (met(a) && met(b) && (K.bonds?.level?.(a) || 0) >= 2 && !paired(a) && !paired(b) && !S.used.includes(a + ">" + b)) out.push([a, b]);
      }
      return out;
    }
    function ask(a, b) { S.cur = { a, b, step: 0, day: d() }; S.used.push(a + ">" + b); save(); return S.cur; }
    function tick() {
      const c = S.cur;
      if (c && c.step === 3 && d() > c.date + 1) { K.toast?.(L(`💘 약속 날이 지나 버렸어요. ${nm(c.a)}: "괜찮아, 다음에 내가 직접 말해 볼게."`, `💘 The date slipped by. ${nm(c.a)}: "It's okay, I'll tell them myself someday."`)); S.cur = null; S.next = d() + 6; save(); return; }
      if (c && c.step === 0 && d() > c.day + 2) { S.cur = null; S.next = d() + 6; save(); return; }
      if (c || (!NOW && d() < S.next) || h() < 9 || h() >= 22) return;
      const ps = pairs(); if (!ps.length) { if (!NOW) { S.next = d() + 3; save(); } return; }
      const [a, b] = ps[hash("cp" + d()) % ps.length]; ask(a, b);
      K.toast?.(`💘 ${nm(a)}: ` + L("\"잠깐 시간 돼? 할 얘기가 있어...\"", "\"Got a minute? There's something I need to tell you...\""));
    }
    function accept() { const c = S.cur; if (!c || c.step !== 0) return false; c.step = 1; save(); return true; }
    K.on("specialTalk", e => {
      const c = S.cur; if (!c || c.step !== 1 || e?.id !== c.b) return;
      c.step = 2; save();
      const sp = SPOTS[likes(c.b)];
      K.toast?.(`💘 ${L(`${nm(c.a)} 얘기를 슬쩍 꺼냈다. ${nm(c.b)}: "좋은 사람이지." 그리고 덧붙인다. ${sp.hint[0]}`, `You casually bring up ${nm(c.a)}. ${nm(c.b)}: "Good person." Then adds: ${sp.hint[1]}`)}`, true);
      c.clue = likes(c.b); save();
    });
    function pick(spot) { const c = S.cur; if (!c || c.step !== 2 || !SPOTS[spot]) return false; c.step = 3; c.spot = spot; c.date = h() < 19 ? d() : d() + 1; save(); return true; }
    const nearSpot = () => { const c = S.cur, sp = c && SPOTS[c.spot], p = K.player?.pos; return !!(sp && p && Math.hypot(sp.x - p.x, sp.z - p.z) < 30); };
    const dateOn = () => { const c = S.cur; return !!c && c.step === 3 && (d() === c.date || d() === c.date + 1) && h() >= 19 && h() < 22; };
    function play() {
      const c = S.cur; if (!c || !dateOn() || !nearSpot()) return null;
      const match = c.spot === likes(c.b), ok = match || Math.random() < 0.5 + (K.skills?.statLv?.("cha") || 0) * 0.1;
      if (ok) { S.couples.push([c.a, c.b]); K.bonds?.add?.(c.a, 6, "cupid"); K.bonds?.add?.(c.b, 4, "cupid"); K.rpg?.addXP?.(60, L("다리 놓아 주기", "Matchmaking")); }
      else { K.bonds?.add?.(c.a, 2, "cupid"); K.rpg?.addXP?.(25, L("다리 놓아 주기", "Matchmaking")); }
      K.skills?.gain?.("cha", 4);
      const r = { a: c.a, b: c.b, ok, spot: c.spot, match };
      S.n++; S.cur = null; S.next = d() + 9 + hash("nx" + d()) % 4; save();
      K.emit("cupid", { a: r.a, b: r.b, ok });
      return r;
    }
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "cupid"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("💘 다리 놓아 주기", "💘 Matchmaker"));
    function open() {
      tick();
      const c = S.cur, parts = [title()];
      if (!c) { parts.push(el("p", null, S.couples.length ? L(`이어 준 커플: ${S.couples.map(p => `${nm(p[0])} ❤️ ${nm(p[1])}`).join(", ")}`, `Couples you matched: ${S.couples.map(p => `${nm(p[0])} ❤️ ${nm(p[1])}`).join(", ")}`) : L("친한 친구가 가끔 마음을 털어놓아요.", "Close friends will sometimes confide in you."))); return frame(parts); }
      if (c.step === 0) {
        parts.push(el("p", null, `${emo(c.a)} ` + L(`"있잖아... 나 ${nm(c.b)} 좋아하는 것 같아. 너 둘 다 알잖아. 좀 도와줄 수 있어?"`, `"So... I think I like ${nm(c.b)}. You know us both. Could you help?"`)));
        const y = btn(L("💘 내가 도와줄게!", "💘 I'll help!"), () => { accept(); open(); }); y.id = "cupid-yes";
        const n = btn(L("직접 말해 보는 게 어때?", "Why not tell them yourself?"), () => { K.bonds?.add?.(c.a, 1, "cupid"); S.cur = null; S.next = d() + 8; save(); frame([title(), el("p", null, L(`${nm(c.a)}: "그렇지... 용기 내 볼게. 들어 줘서 고마워."`, `${nm(c.a)}: "You're right... I'll find the courage. Thanks for listening."`))]); });
        parts.push(y, n); return frame(parts);
      }
      if (c.step === 1) {
        parts.push(el("p", null, L(`${nm(c.b)}에게 말을 걸어 슬쩍 마음을 떠봐요.`, `Talk to ${nm(c.b)} and casually feel things out.`)));
        const at = K.specials?.info?.(c.b)?.at; if (at) { const g = btn(L("🧭 길 안내", "🧭 Guide me"), () => { dialog.close(); K.gwanakUI?.guideToStop?.({ x: at.x, z: at.z, name: nm(c.b), en: nm(c.b) }); }); parts.push(g); }
        return frame(parts);
      }
      if (c.step === 2) {
        parts.push(el("p", null, L(`${nm(c.b)}의 말: ${SPOTS[c.clue].hint[0]}`, `What ${nm(c.b)} said: ${SPOTS[c.clue].hint[1]}`)), el("p", "sub", L("둘을 어디로 부를까요? (저녁 7~10시)", "Where should they meet? (7 to 10 p.m.)")));
        for (const [k, sp] of Object.entries(SPOTS)) { const b = btn(`${sp.ic} ${P(sp.n)}`, () => { pick(k); open(); }); b.dataset.spot = k; b.style.cssText += ";display:block;width:100%;text-align:left;margin:4px 0"; parts.push(b); }
        return frame(parts);
      }
      const sp = SPOTS[c.spot];
      if (!dateOn() || !nearSpot()) { parts.push(el("p", null, L(`${d() < c.date ? "내일" : "오늘"} 저녁 7~10시, ${sp.ic} ${P(sp.n)}에서 둘이 만나요. 근처에서 지켜봐요.`, `${d() < c.date ? "Tomorrow" : "Tonight"}, 7 to 10 p.m., ${P(sp.n)}. Watch from nearby.`))); const g = btn(L("🧭 길 안내", "🧭 Guide me"), () => { dialog.close(); K.gwanakUI?.guideToStop?.({ x: sp.x, z: sp.z, name: sp.n[0], en: sp.n[1] }); }); parts.push(g); return frame(parts); }
      parts.push(el("p", null, L(`${nm(c.a)}, ${nm(c.b)} 둘이 마주 앉았다. 너는 멀찍이서 지켜본다.`, `${nm(c.a)} and ${nm(c.b)} sit facing each other. You watch from a distance.`)));
      const go = btn(L("👀 지켜보기", "👀 Watch"), () => { const r = play(); if (!r) return; frame([title(), el("p", null, r.ok ? P(SPOTS[r.spot].ok) : L("이야기는 즐거웠는데, 둘 다 '좋은 친구'라는 말을 먼저 꺼냈다. 그래도 웃으며 헤어졌다.", "They had fun talking, but both said 'good friends' first. Still, they part with smiles.")), el("h3", null, r.ok ? L(`💕 ${nm(r.a)} ❤️ ${nm(r.b)}`, `💕 ${nm(r.a)} ❤️ ${nm(r.b)}`) : L("🤝 좋은 친구로", "🤝 Just friends")), el("p", "sub", r.ok ? L(`${nm(r.a)} 우정 +6, ${nm(r.b)} 우정 +4`, `${nm(r.a)} +6, ${nm(r.b)} +4 friendship`) : L(`${nm(r.a)} 우정 +2`, `${nm(r.a)} +2 friendship`))]); dialog.querySelector("h3").id = "cupid-done"; });
      go.id = "cupid-watch"; parts.push(go); frame(parts);
    }
    let acc = 0;
    K.onFrame(() => { const now = performance.now(); if (now - acc < 4000) return; acc = now; tick(); });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null;
      const g = { ic: "💘", color: "#ff7aa8", t: L("다리 놓아 주기", "Matchmaker") };
      if (c.step === 0) return { ...g, m: L(`${nm(c.a)}의 이야기 듣기`, `Hear ${nm(c.a)} out`), go: () => open() };
      if (c.step === 1) { const at = K.specials?.info?.(c.b)?.at; return { ...g, m: L(`${nm(c.b)}에게 말 걸기`, `Talk to ${nm(c.b)}`), ...(at ? { x: at.x, z: at.z, place: nm(c.b) } : { go: () => open() }) }; }
      if (c.step === 2) return { ...g, m: L("약속 장소 고르기", "Pick the meeting spot"), go: () => open() };
      const sp = SPOTS[c.spot]; return { ...g, m: L(`저녁 7~10시 ${P(sp.n)}`, `7-10 p.m., ${P(sp.n)}`), ...(dateOn() && nearSpot() ? { go: () => open() } : { x: sp.x, z: sp.z, place: P(sp.n) }) };
    });
    (K.remarkHooks = K.remarkHooks || []).push(() => S.couples.length && Math.random() < 0.15 ? (p => L(`${nm(p[0])}, ${nm(p[1])} 둘이 사귄다며? 네가 다리 놨다던데.`, `Heard ${nm(p[0])} and ${nm(p[1])} are dating? Word is you set them up.`))(S.couples[hash("rm" + d()) % S.couples.length]) : null);
    K.cupid = { open, ask, accept, pick, play, likes, get state() { return S; } };
  });
})();
