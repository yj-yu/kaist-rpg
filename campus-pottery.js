/* campus-pottery.js: 🏺 가양 도자기 공방. 용전 가양 동네(260m)에서 10~19시, 하루 한 번 수업(25,000원).
   - 머그잔, 접시, 작은 화분 가운데 하나를 물레로 빚는다. 네 단계(중심 잡기, 구멍 내기, 벽 올리기, 굽 깎기)마다 흙 모양을 보고 손놀림 셋 가운데 하나를 고른다.
   - 흙 모양은 단계마다 두 가지 가운데 하나라, 보고 배우면 다음엔 잘 빚는다. 한 번은 선생님께 물어볼 수 있다(예술 2단계 이상이면 두 번).
   - 맞힌 단계 수가 별(0~4). 유약 색(청자, 백자, 갈색, 남색)을 고르고 가마에 맡기면 이틀 뒤 찾아간다. 별 하나 이하는 가마에서 금이 간다.
   - 찾은 그릇은 가방에 들어가고 친구에게 줄 수 있다(직접 만든 물건). 친구가 좋아하는 색이면 우정 +2 더.
   - 친구와 같이 수업을 들으면 +3.
   이벤트 pottery {kind, stars, glaze, mate}, potteryPick {kind, ok, glaze}
   API: KRPG.pottery = {open(), start(kind, mate), act(i), ask(), glaze(c), pick(), favGlaze(id), state, run}  저장 "kaist.pottery.v1"  끄기 ?pottery=0, 시험 ?potteryany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]pottery=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.pottery.v1", ANY = /[?&]potteryany=1\b/.test(location.search), PLACE = "yongjeon-gayang", FEE = 25000, KILN = 2;
  const KINDS = {
    mug: ["☕", ["머그잔", "Mug"]],
    plate: ["🍽️", ["접시", "Plate"]],
    pot: ["🪴", ["작은 화분", "Small planter"]]
  };
  const GLAZE = { celadon: ["🟢", ["청자색", "Celadon"]], white: ["⚪", ["백자색", "Porcelain white"]], brown: ["🟤", ["갈색", "Earth brown"]], navy: ["🔵", ["남색", "Navy"]] };
  // 단계: [이름, 손놀림 셋, 흙 모양 둘 [글, 맞는 손놀림]]
  const STAGES = [
    [["중심 잡기", "Centering"], [["물 묻혀 양손으로 꾹 누르기", "Wet hands, press firmly"], ["물 닦고 천천히 돌리기", "Wipe off water, spin slowly"], ["물레를 빠르게 올리기", "Speed up the wheel"]],
      [[["흙덩이가 한쪽으로 쏠려 덜컹거린다.", "The lump wobbles, leaning to one side."], 0], [["흙이 질척해서 손에 다 묻어난다.", "The clay is soggy and sticks to your hands."], 1]]],
    [["구멍 내기", "Opening"], [["엄지로 가운데를 천천히 누르기", "Press the center slowly with your thumbs"], ["바닥 두께를 손가락으로 재 보기", "Check the floor thickness with a finger"], ["손바닥으로 넓게 펴기", "Spread it wide with your palm"]],
      [[["가운데가 아직 볼록하다.", "The center is still domed."], 0], [["구멍이 꽤 깊어졌다. 바닥이 얼마나 남았을까.", "The hole is fairly deep. How much floor is left?"], 1]]],
    [["벽 올리기", "Pulling walls"], [["안팎 손가락을 맞대고 천천히 올리기", "Fingers inside and out, pull up slowly"], ["물레를 늦추고 손을 떼기", "Slow the wheel and let go"], ["위에서 눌러 높이 낮추기", "Press down from the top"]],
      [[["벽이 두껍고 낮다.", "The walls are thick and low."], 0], [["벽 끝이 얇아지며 살짝 흔들리기 시작한다.", "The rim is thinning and starting to wobble."], 1]]],
    [["굽 깎기", "Trimming"], [["말린 뒤 뒤집어 굽 깎기", "Let it firm up, flip and trim"], ["지금 바로 깎기", "Trim it right now"], ["굽 없이 두기", "Skip the foot ring"]],
      [[["겉이 아직 번들번들 젖어 있다.", "The surface is still glossy wet."], 0], [["가죽처럼 꾸덕하게 말랐다.", "It has dried to leather-hard."], 1]]]
  ];
  let S = { day: -1, n: 0, kiln: [], made: 0, cracked: 0, glazeOf: {}, best: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, kiln: o.kiln || [], glazeOf: o.glazeOf || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 14;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const openNow = () => ANY || (h() >= 10 && h() < 19);
    const favGlaze = id => Object.keys(GLAZE)[mix("glaze:" + id) % 4];
    const reg = () => {
      if (!K.bag?.ITEMS) return;
      for (const [k, v] of Object.entries(KINDS)) K.bag.ITEMS["pottery_" + k] ||= { ic: v[0], n: [`손수 빚은 ${v[1][0]}`, `Handmade ${v[1][1].toLowerCase()}`], price: 0, buff: 10, d: ["가양 공방에서 직접 빚어 구운 그릇. 보면 10분 동안 XP +10%. 친구에게 주면 좋아한다.", "Thrown and fired at the Gayang studio. +10% XP for 10 min. Friends love it as a gift."] };
    };
    setTimeout(reg, 0);
    let R = null;
    function start(kind, mate) {
      if (R || !KINDS[kind] || S.day === d() || !near() || !openNow()) return null;
      if (!ANY && K.wallet && !K.wallet.spend?.(FEE, L("도자기 공방 수업", "Pottery class"))) return { broke: true };
      if (mate && !friends().includes(mate)) mate = null;
      const asks = (K.skills?.statLv?.("art") || 0) >= 2 ? 2 : 1;
      R = { kind, mate: mate || null, stage: 0, right: 0, asks, hint: null, v: STAGES.map((s, i) => mix(d() + ":clay:" + i + kind) % 2), glaze: null };
      S.day = d(); save();
      return R;
    }
    function ask() {
      if (!R || R.stage >= STAGES.length || R.asks <= 0 || R.hint != null) return null;
      R.asks--; R.hint = STAGES[R.stage][2][R.v[R.stage]][1];
      return R.hint;
    }
    function act(i) {
      if (!R || R.stage >= STAGES.length) return null;
      const st = STAGES[R.stage], right = st[2][R.v[R.stage]][1] === i;
      if (right) R.right++;
      R.stage++; R.hint = null;
      K.clock?.advance?.(20);
      return { right, stage: R.stage, end: R.stage >= STAGES.length };
    }
    function glaze(c) {
      if (!R || R.stage < STAGES.length || !GLAZE[c]) return null;
      const r = R; R = null;
      const stars = r.right;
      S.n++; S.best = Math.max(S.best, stars);
      S.kiln.push({ kind: r.kind, glaze: c, stars, ready: d() + KILN, told: false });
      save();
      K.rpg?.addXP?.(20 + stars * 10, L("도자기 공방", "Pottery studio"));
      K.life?.add?.("fun", 20); if (r.mate) K.life?.add?.("social", 10);
      if (r.mate) K.bonds?.add?.(r.mate, 3, "pottery");
      const ev = { kind: r.kind, stars, glaze: c, mate: r.mate };
      K.emit("pottery", ev);
      return ev;
    }
    function pick() {
      const ready = S.kiln.filter(p => d() >= p.ready);
      if (!ready.length || !near() || !openNow()) return null;
      S.kiln = S.kiln.filter(p => d() < p.ready);
      reg();
      const out = ready.map(p => {
        const ok = p.stars >= 2;
        if (ok) { K.bag?.add?.("pottery_" + p.kind, 1); S.made++; S.glazeOf[p.kind] = p.glaze; } else S.cracked++;
        K.emit("potteryPick", { kind: p.kind, ok, glaze: p.glaze });
        return { ...p, ok };
      });
      save();
      return out;
    }
    // 그릇을 친구에게 주면: 좋아하는 색이면 +2 더
    K.on("bagGift", e => {
      const m = /^pottery_(\w+)$/.exec(e?.item || ""); if (!m) return;
      const g = S.glazeOf[m[1]];
      if (g && favGlaze(e.id) === g) { K.bonds?.add?.(e.id, 2, "pottery"); K.toast?.(L(`${GLAZE[g][0]} ${nm(e.id)}: "이 색 내가 제일 좋아하는 색인데! 어떻게 알았어?"`, `${GLAZE[g][0]} ${nm(e.id)}: "This is my favorite color! How did you know?"`), true); }
    });
    // 가마에서 나오면 알림
    let acc = 0;
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 5000) return; acc = now;
      const p = S.kiln.find(x => !x.told && d() >= x.ready); if (!p) return;
      p.told = true; save();
      K.toast?.(L(`🏺 가양 공방: "${KINDS[p.kind][1][0]} 가마에서 나왔어요. 찾으러 오세요!"`, `🏺 Gayang studio: "Your ${KINDS[p.kind][1][1].toLowerCase()} is out of the kiln. Come pick it up!"`));
    });
    let dialog = null, sel = { mate: null };
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "pottery"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🏺 가양 도자기 공방", "🏺 Gayang pottery studio"))];
      if (last) parts.push(last);
      if (R && R.stage < STAGES.length) {
        const st = STAGES[R.stage], v = st[2][R.v[R.stage]];
        parts.push(el("p", "sub", L(`${KINDS[R.kind][1][0]} 빚기 ${R.stage + 1}/4: ${st[0][0]}`, `Throwing a ${KINDS[R.kind][1][1].toLowerCase()} ${R.stage + 1}/4: ${st[0][1]}`)));
        parts.push(el("p", null, P(v[0])));
        if (R.hint != null) parts.push(el("p", "say", L(`선생님: "지금은 '${st[1][R.hint][0]}' 할 때예요."`, `Teacher: "Now's the time to '${st[1][R.hint][1].toLowerCase()}'."`)));
        const ord = [0, 1, 2], rr = mix(d() + ":ord:" + R.stage + R.kind);
        for (let i = 2; i > 0; i--) { const j = (rr >>> (i * 3)) % (i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
        ord.map(i => [st[1][i], i]).forEach(([a, i]) => { const b = btn(P(a), () => { const r = act(i); if (!r) return; open(el("p", "say", r.right ? L("손끝에서 흙이 말을 듣는다.", "The clay listens to your fingertips.") : L("어라, 흙이 휘청였다. 그래도 계속 간다.", "Whoops, the clay wobbled. Keep going."))); }); b.dataset.act = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); });
        if (R.asks > 0 && R.hint == null) { const q = btn(L(`🙋 선생님께 묻기 (${R.asks}번)`, `🙋 Ask the teacher (${R.asks} left)`), () => { ask(); open(); }); q.dataset.ask = "1"; parts.push(q); }
      } else if (R) {
        parts.push(el("p", null, L(`다 빚었다. 별 ${"★".repeat(R.right)}${"☆".repeat(4 - R.right)}. 유약 색을 고르면 가마에 넣어 준대요(이틀 뒤 찾기).`, `Done throwing. ${"★".repeat(R.right)}${"☆".repeat(4 - R.right)}. Pick a glaze and it goes in the kiln (ready in two days).`)));
        for (const [c, G] of Object.entries(GLAZE)) { const b = btn(`${G[0]} ${P(G[1])}`, () => { const r = glaze(c); if (!r) return; const p = el("p", "say", r.stars >= 2 ? L("선생님: \"잘 빚었네요. 이틀 뒤에 와요.\"", "Teacher: \"Nicely thrown. Come back in two days.\"") : L("선생님: \"가마에서 버틸지 모르겠네요. 그래도 구워 볼게요.\"", "Teacher: \"Not sure it'll survive the kiln, but we'll fire it.\"")); p.id = "pot-done"; if (r.mate) p.textContent += " " + L(`${nm(r.mate)}: "내 건 좀 찌그러졌는데 그게 매력이야."`, `${nm(r.mate)}: "Mine's a bit lopsided, but that's its charm."`); open(p); }); b.dataset.glaze = c; parts.push(b); }
      } else {
        const ready = S.kiln.filter(p => d() >= p.ready);
        parts.push(el("p", "sub", L(`지금까지 ${S.n}번 빚음, 완성 ${S.made}개, 금 간 것 ${S.cracked}개`, `${S.n} pieces thrown, ${S.made} finished, ${S.cracked} cracked`)));
        if (S.kiln.length) parts.push(el("p", null, S.kiln.map(p => `${KINDS[p.kind][0]} ${P(KINDS[p.kind][1])}: ` + (d() >= p.ready ? L("다 구워짐", "ready") : L(`${p.ready - d()}일 뒤`, `in ${p.ready - d()} day(s)`))).join(", ")));
        if (!near()) parts.push(el("p", null, L(`${pname()} 쪽 공방에서 열어요. 10~19시.`, `Open this at the studio near ${pname()}. 10:00-19:00.`)));
        else if (!openNow()) parts.push(el("p", null, L("공방은 10~19시에 열어요.", "The studio is open 10:00-19:00.")));
        else {
          if (ready.length) { const b = btn(L("🏺 구운 그릇 찾기", "🏺 Pick up fired pieces"), () => { const r = pick(); if (!r) return; const p = el("p", "say", r.map(x => x.ok ? L(`${P(KINDS[x.kind][1])} 완성! ${GLAZE[x.glaze][0]} 빛깔이 곱다.`, `${P(KINDS[x.kind][1])} finished! The ${GLAZE[x.glaze][1][1].toLowerCase()} glaze came out lovely.`) : L(`${P(KINDS[x.kind][1])}에는 금이 갔다. 다음엔 더 잘 빚자.`, `The ${KINDS[x.kind][1][1].toLowerCase()} cracked. Next time.`)).join(" ")); p.id = "pot-pick"; open(p); }); b.dataset.pick = "1"; parts.push(b); }
          if (S.day === d()) parts.push(el("p", null, L("오늘 수업은 들었어요.", "You've had today's class.")));
          else {
            parts.push(el("p", null, L(`물레 수업 한 번 ${FEE.toLocaleString()}원. 무엇을 빚을까요?`, `One wheel class is ${FEE.toLocaleString()} won. What will you make?`)));
            const fs = friends();
            if (fs.length) {
              const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
              for (const id of fs.slice(0, 6)) { const b = btn(`${sel.mate === id ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel.mate = sel.mate === id ? null : id; open(); }); b.dataset.mate = id; fb.append(b); }
              parts.push(fb);
            }
            for (const [k, v] of Object.entries(KINDS)) { const b = btn(`${v[0]} ${P(v[1])}`, () => { const r = start(k, sel.mate); if (r?.broke) return K.toast?.(L("돈이 모자라요.", "Not enough money.")); if (!r) return; sel.mate = null; open(); }); b.dataset.kind = k; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b); }
          }
        }
      }
      frame(parts);
    }
    K.pottery = { open, start, act, ask, glaze, pick, favGlaze, get state() { return S; }, get run() { return R; } };
  });
})();
