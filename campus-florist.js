/* campus-florist.js: 🌹 가양동 꽃집 알바. 용전, 가양 동네(yongjeon-gayang) 정류장 300m 안, 월, 금 15~19시, 하루 한 번.
   - 손님 셋의 사연을 듣고 꽃다발을 묶는다. 꽃(주인공 꽃) 하나에 곁꽃, 채움꽃을 하나씩 더 고를 수 있다(둘은 빼도 됨).
   - 점수: 꽃말이 사연과 맞으면 더하고(주인공 꽃은 두 배), 손님이 말한 색 밖의 색은 깎고, 예산을 넘기면 크게 깎고, 축하 자리에 국화는 안 됨.
   - best(req)는 모든 조합을 다 따져 가장 좋은 점수를 낸다(캐시). 별은 best와 견줘서(같으면 셋, 3 안이면 둘, 6 안이면 하나).
   - 단골 손님 이야기: 수줍은 대학원생 손님이 세 번 온다(고백, 사과, 졸업 축하). 셋째 뒤 다음 근무에 감사 쪽지.
   - 일당 18000 + 별 하나에 1500원. 끝나면 사장님이 남은 꽃으로 작은 꽃다발(가방 minibouquet, 선물 가능)을 묶어 준다.
   - score(req, pick), best(req), FLOWERS, reqs(seed) 순수.
   이벤트 florist {stars, arc, first}
   API: KRPG.florist = {open(), start(), pick(i,id), bind(), cur(), score, best, FLOWERS, state}  저장 "kaist.florist.v1"  끄기 ?florist=0, 시험 ?floristany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]florist=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.florist.v1", ANY = /[?&]floristany=1\b/.test(location.search), PLACE = "yongjeon-gayang", N = 3;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // [id, 이름, 색, 꽃말 태그, 한 송이 값, 자리(m 주인공, s 곁꽃, f 채움꽃)] 주인공 다섯 송이, 곁꽃 세 송이, 채움꽃 한 단(값 그대로)
  const FLOWERS = [
    ["rose", ["빨간 장미", "Red rose"], "red", ["love"], 4000, "m"],
    ["pinkrose", ["분홍 장미", "Pink rose"], "pink", ["thanks", "love"], 3500, "m"],
    ["tulip", ["노란 튤립", "Yellow tulip"], "yellow", ["cheer", "start"], 3000, "m"],
    ["sunflower", ["해바라기", "Sunflower"], "yellow", ["cheer", "respect"], 4500, "m"],
    ["carnation", ["카네이션", "Carnation"], "red", ["thanks", "respect"], 2500, "m"],
    ["lily", ["백합", "Lily"], "white", ["respect", "comfort"], 5000, "m"],
    ["mum", ["흰 국화", "White chrysanthemum"], "white", ["mourn"], 2500, "m"],
    ["hydrangea", ["수국", "Hydrangea"], "blue", ["sorry"], 6000, "m"],
    ["freesia", ["프리지어", "Freesia"], "yellow", ["start", "cheer"], 3000, "s"],
    ["lisianthus", ["리시안셔스", "Lisianthus"], "purple", ["sorry", "thanks"], 3500, "s"],
    ["ranunculus", ["라넌큘러스", "Ranunculus"], "pink", ["love", "cheer"], 3000, "s"],
    ["babysbreath", ["안개꽃", "Baby's breath"], "white", ["love", "thanks"], 5000, "f"],
    ["eucalyptus", ["유칼립투스", "Eucalyptus"], "green", ["comfort"], 6000, "f"],
    ["wax", ["왁스플라워", "Waxflower"], "pink", ["start"], 5000, "f"]
  ];
  const F = Object.fromEntries(FLOWERS.map(f => [f[0], f]));
  const STEMS = { m: 5, s: 3, f: 1 };
  const TAGS = { love: ["사랑", "love"], thanks: ["고마움", "thanks"], cheer: ["응원", "cheer"], start: ["새 출발", "new start"], respect: ["존경", "respect"], comfort: ["위로", "comfort"], sorry: ["미안함", "apology"], mourn: ["추모", "mourning"] };
  const COL = { red: ["빨강", "red"], pink: ["분홍", "pink"], yellow: ["노랑", "yellow"], white: ["하양", "white"], blue: ["파랑", "blue"], purple: ["보라", "purple"], green: ["초록", "green"] };
  const cost = pick => ["m", "s", "f"].reduce((a, r) => a + (pick[r] ? F[pick[r]][4] * STEMS[r] : 0), 0);
  // req {tags:[..], colors:[..]|null, budget, party:bool}
  function score(req, pick) {
    if (!pick?.m || F[pick.m]?.[5] !== "m") return -99;
    let s = 0;
    for (const r of ["m", "s", "f"]) {
      const f = F[pick[r]]; if (!f) continue;
      if (f[5] !== r) return -99;
      const hit = f[3].filter(t => req.tags.includes(t)).length;
      s += hit ? (r === "m" ? 4 : 2) : 0;
      if (req.colors && f[2] !== "green" && f[2] !== "white" && !req.colors.includes(f[2])) s -= 2;
      if (f[3].includes("mourn") && req.party) s -= 10;
    }
    const c = cost(pick);
    if (c > req.budget) s -= 6; else if (c >= req.budget * 0.7) s += 1;
    return s;
  }
  const BEST = new Map();
  function best(req) {
    const key = JSON.stringify(req); if (BEST.has(key)) return BEST.get(key);
    const ids = r => FLOWERS.filter(f => f[5] === r).map(f => f[0]);
    let top = -99, arg = null;
    for (const m of ids("m")) for (const s of [null, ...ids("s")]) for (const f of [null, ...ids("f")]) { const p = { m, s, f }, v = score(req, p); if (v > top) { top = v; arg = p; } }
    const z = { score: top, pick: arg }; BEST.set(key, z); return z;
  }
  // 손님: [누구, 사연, req]
  const GUESTS = [
    [["회사원", "Office worker"], ["\"팀장님이 이번에 퇴직하세요. 고마웠다고, 존경했다고 전하고 싶어요. 3만 원 안으로요.\"", "\"My team lead is retiring. I want to say thank you, and that I looked up to them. Under 30,000 won.\""], { tags: ["thanks", "respect"], colors: null, budget: 30000, party: true }],
    [["고등학생", "High schooler"], ["\"친구가 시험 떨어졌어요. 힘내라고 주고 싶은데 2만 원밖에 없어요. 밝은 색으로요.\"", "\"My friend failed an exam. I want to cheer them up but I only have 20,000 won. Something bright.\""], { tags: ["cheer"], colors: ["yellow"], budget: 20000, party: false }],
    [["할아버지", "Grandpa"], ["\"결혼 50주년이에요. 짝꿍이 분홍색을 좋아해요. 돈은 넉넉히, 4만 원.\"", "\"It's our 50th anniversary. My partner loves pink. I can spend 40,000 won.\""], { tags: ["love", "thanks"], colors: ["pink"], budget: 40000, party: true }],
    [["이웃 아주머니", "Neighbor"], ["\"옆집 분이 큰 수술을 받으셨어요. 쾌차하시라고, 위로가 되게요. 2만 5천 원.\"", "\"The neighbor just had major surgery. Something comforting, for a good recovery. 25,000 won.\""], { tags: ["comfort", "cheer"], colors: null, budget: 25000, party: false }],
    [["새내기 부모", "New student's parent"], ["\"아이가 내일 대학 입학식이에요. 새 출발 축하로, 노란 계열이면 좋겠어요. 3만 원.\"", "\"My kid starts university tomorrow. To celebrate a new start, something yellowish. 30,000 won.\""], { tags: ["start", "cheer"], colors: ["yellow"], budget: 30000, party: true }],
    [["카페 사장님", "Cafe owner"], ["\"가게 1주년이에요. 와 준 손님들께 고맙다는 뜻으로 계산대에 둘 거예요. 빨강이나 분홍. 2만 5천 원.\"", "\"It's the cafe's first anniversary. For the counter, to thank our customers. Red or pink. 25,000 won.\""], { tags: ["thanks"], colors: ["red", "pink"], budget: 25000, party: true }],
    [["대학생", "College student"], ["\"룸메랑 크게 싸웠어요. 미안하다고 하고 싶은데 말로는 못 하겠어요. 보라나 파랑. 3만 5천 원.\"", "\"I had a big fight with my roommate. I want to say sorry but can't find the words. Purple or blue. 35,000 won.\""], { tags: ["sorry"], colors: ["purple", "blue"], budget: 35000, party: false }],
    [["검은 옷 손님", "Customer in black"], ["\"오랜 친구를 보내는 자리에 가요. 조용하고 단정하게. 2만 원.\"", "\"I'm going to say goodbye to an old friend. Quiet and simple. 20,000 won.\""], { tags: ["mourn", "comfort"], colors: null, budget: 20000, party: false }]
  ];
  const ARC = [
    [["\"저, 처음 사 보는데요... 좋아하는 사람한테 주려고요. 분홍이 어울리는 사람이에요. 2만 5천 원이요.\"", "\"Um, it's my first time buying flowers... For someone I like. Pink suits them. 25,000 won.\""], { tags: ["love"], colors: ["pink"], budget: 25000, party: false }],
    [["\"저 또 왔어요. 사귀게 됐는데... 제가 기념일을 잊어버렸어요. 미안하다고 하고 싶어요. 보라나 파랑으로, 4만 2천 원.\"", "\"Me again. We're dating now... and I forgot our anniversary. I want to apologize. Purple or blue, 42,000 won.\""], { tags: ["sorry"], colors: ["purple", "blue"], budget: 42000, party: false }],
    [["\"그 사람 다음 주에 졸업해요. 새 출발 축하해 주고 싶어요. 노랑으로, 3만 원. 이번엔 기념일 안 잊었어요.\"", "\"They graduate next week. I want to celebrate their new start. Yellow, 30,000 won. And no, I didn't forget this time.\""], { tags: ["start", "cheer"], colors: ["yellow"], budget: 30000, party: true }]
  ];
  function reqs(seed, arc) {
    let v = mix("fl" + seed); const R = k => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % k; };
    const pool = GUESTS.map((g, i) => i), out = [];
    while (out.length < N) { const j = pool.splice(R(pool.length), 1)[0]; out.push({ g: j }); }
    if (arc < ARC.length) out[1] = { arc };
    return out;
  }
  const reqOf = q => q.arc != null ? ARC[q.arc][1] : GUESTS[q.g][2];
  const starsOf = (req, p) => { const b = best(req).score, v = score(req, p); return v >= b ? 3 : v >= b - 3 ? 2 : v >= b - 6 ? 1 : 0; };

  let S = { day: null, n: 0, stars: 0, arc: 0, thanked: false, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("용전, 가양", "Yongjeon-Gayang");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || [1, 5].includes(cal().weekday);
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 19);
    const today = () => ANY ? "any" + d() + ":" + S.n : "d" + d();
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.minibouquet) K.bag.ITEMS.minibouquet = { ic: "💐", n: ["작은 꽃다발", "Small bouquet"], price: 8000, hp: 5, d: ["체력 5. 꽃집 사장님이 남은 꽃으로 묶어 준 작은 꽃다발. 친구에게 선물해도 좋다.", "5 HP. A small bouquet the florist tied from leftover stems. Nice as a gift."] }; };
    setTimeout(reg, 0);
    function start() {
      if (S.cur || S.day === today() || !isTime() || !near()) return null;
      S.cur = { seed: today(), i: 0, q: reqs(today(), S.arc), pick: { m: null, s: null, f: null }, stars: 0, res: [] };
      S.day = today(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pick(role, id) {
      const c = S.cur; if (!c || !["m", "s", "f"].includes(role)) return null;
      if (id != null && F[id]?.[5] !== role) return null;
      c.pick[role] = c.pick[role] === id ? null : id; save(); return c.pick;
    }
    function bind() {
      const c = S.cur; if (!c || !c.pick.m) return null;
      const q = c.q[c.i], req = reqOf(q), st = starsOf(req, c.pick), b = best(req);
      const res = { stars: st, score: score(req, c.pick), best: b.score, cost: cost(c.pick), budget: req.budget, arc: q.arc ?? null };
      c.stars += st; c.res.push(st); c.i++; c.pick = { m: null, s: null, f: null };
      if (q.arc != null) S.arc = q.arc + 1;
      K.clock?.advance?.(30);
      if (c.i >= N) { res.end = finish(); return res; }
      save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.stars += c.stars;
      const pay = 18000 + 1500 * c.stars;
      S.last = { day: d(), stars: c.stars, pay }; save();
      K.wallet?.earn?.(pay, L("가양동 꽃집 알바 일당", "Gayang flower shop wage"));
      reg(); K.bag?.add?.("minibouquet", 1);
      K.rpg?.addXP?.(30 + c.stars * 6, L("꽃집 알바", "Flower shop job"));
      K.life?.add?.("fun", 1);
      K.emit("florist", { stars: c.stars, arc: S.arc, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "florist"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🌹 가양동 꽃집", "🌹 Gayang flower shop")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const fl = f => `${T(f[1])} (${f[3].map(t => T(TAGS[t])).join(", ")}, ${T(COL[f[2]])}, ${(f[4] * STEMS[f[5]]).toLocaleString()}${L("원", " won")})`;
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const q = c.q[c.i], arc = q.arc != null;
        parts.push(el("p", "sub", L(`손님 ${c.i + 1}/${N}. 주인공 꽃 하나는 꼭, 곁꽃과 채움꽃은 골라도 빼도 돼요. 괄호는 꽃말, 색, 값(주인공 다섯 송이, 곁꽃 세 송이, 채움꽃 한 단).`, `Customer ${c.i + 1}/${N}. One main flower is a must; side and filler are optional. In brackets: meaning, color, price (5 main stems, 3 side stems, 1 filler bunch).`)));
        parts.push(el("p", "letter", (arc ? L("단골이 될 것 같은 수줍은 대학원생: ", "A shy grad student who might become a regular: ") + T(ARC[q.arc][0]) : T(GUESTS[q.g][0]) + ": " + T(GUESTS[q.g][1]))));
        for (const [r, lab] of [["m", L("주인공 꽃", "Main flower")], ["s", L("곁꽃", "Side flower")], ["f", L("채움꽃", "Filler")]]) {
          parts.push(el("p", "sub", lab));
          const row = el("div", "row");
          FLOWERS.filter(f => f[5] === r).forEach(f => { const b = btn((c.pick[r] === f[0] ? "✅ " : "") + fl(f), () => { pick(r, f[0]); open(); }); b.dataset.f = f[0]; b.dataset.r = r; row.append(b); });
          parts.push(row);
        }
        parts.push(el("p", "sub", L(`지금 값 ${cost(c.pick).toLocaleString()}원`, `Current price ${cost(c.pick).toLocaleString()} won`)));
        const go = btn(L("🎀 리본 묶기", "🎀 Tie the ribbon"), () => {
          const z = bind(); if (!z) return;
          const face = z.stars === 3 ? L("손님 얼굴이 환해진다. \"딱 이거예요!\"", "The customer lights up. \"This is exactly it!\"") : z.stars === 2 ? L("\"예쁘네요. 고마워요.\"", "\"It's lovely. Thank you.\"") : z.stars === 1 ? L("손님이 고개를 갸웃하다가 받아 간다.", "The customer tilts their head, then takes it.") : L("사장님이 조용히 다시 묶어 주신다.", "The owner quietly reties it for you.");
          note = face + " " + "⭐".repeat(z.stars) + (z.cost > z.budget ? " " + L("(예산을 넘겼다)", "(over budget)") : "");
          if (z.arc === 2) note += " " + L("대학원생 손님: \"사장님, 저 이제 여기 단골이에요.\"", "The grad student: \"I'm officially a regular now.\"");
          if (z.end) note += " " + L(`일당 ${z.end.pay.toLocaleString()}원. 사장님이 남은 꽃으로 작은 꽃다발을 묶어 주신다.`, `Wage ${z.end.pay.toLocaleString()} won. The owner ties you a small bouquet from the leftovers.`);
          open();
        });
        go.dataset.go = "bind"; if (!c.pick.m) go.disabled = true;
        parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`일한 날 ${S.n}번, 별 ${S.stars}개`, `${S.n} shifts, ${S.stars} stars`)));
      if (S.arc >= ARC.length && !S.thanked && S.n > 0) { S.thanked = true; save(); parts.push(el("p", "letter", L("계산대에 쪽지가 붙어 있다. \"덕분에 졸업식에서 웃었대요. 다음엔 둘이 같이 올게요.\"", "A note is taped to the counter: \"Thanks to you, they smiled at graduation. Next time we'll come in together.\""))); }
      if (!isDay()) { parts.push(el("p", null, L(`월, 금 15~19시에 ${pname()} 꽃집에서 일손을 구해요.`, `The ${pname()} flower shop needs a hand Mon and Fri, 15:00-19:00.`))); return frame(parts); }
      if (S.day === today()) { parts.push(el("p", null, L("오늘 근무는 끝났어요. 손끝에서 꽃 냄새가 난다.", "Today's shift is done. Your fingertips smell like flowers."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("꽃집 근무는 15~19시예요.", "Shifts run 15:00-19:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 정류장 근처 꽃집으로 가요. 버스로 갈 수 있어요.`, `Head to the flower shop near the ${pname()} stop. A bus will get you there.`))); return frame(parts); }
      parts.push(el("p", null, L("꽃집 사장님: \"손님 말을 끝까지 들어. 꽃은 말 대신 가는 거야. 예산은 꼭 지키고.\"", "The owner: \"Listen to the whole story. Flowers go where words can't. And stay within budget.\"")));
      const go = btn(L("🧑‍🌾 앞치마 두르기", "🧑‍🌾 Put on the apron"), () => { start(); open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🌹", color: "#fb7185", t: L("꽃집 근무 중", "Flower shop shift"), m: L(`손님 ${S.cur.i + 1}/${N}`, `Customer ${S.cur.i + 1}/${N}`), go: open, urgent: true };
      if (ANY || !isDay() || S.day === today() || h() >= 19) return null;
      return { ic: "🌹", color: "#fb7185", t: L("가양동 꽃집 알바", "Gayang flower shop job"), m: L(`월금 15~19시, ${pname()}`, `Mon/Fri 15:00-19:00, ${pname()}`), go: open, later: h() < 13 };
    });
    K.florist = { open, start, pick, bind, cur, score, best, reqOf, FLOWERS, get state() { return S; } };
  });
})();
