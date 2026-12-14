/* campus-mycold.js: 🤧 내가 감기 걸린 날. campus-sickday.js(친구 병문안)의 반대쪽.
   - 아침 7시 넘어 하루 한 번, 지난 감기에서 18일 넘게 지났으면 걸릴 수 있다. 잘 안 자서 에너지가 낮거나(30 아래), 한파 날 핫팩이 없거나, 씻은 지 오래면 더 잘 걸린다.
   - 걸리면 심한 정도 3. 날마다 하나 고른다: 🛏️ 푹 쉬기(저녁까지 잠, -2), 🏥 학교 진료소 들렀다 수업(5천 원, -1), 💪 그냥 버티기(그날 밤 안 나음, 에너지 -15).
     날이 바뀌면 1씩 낫는다(버틴 날은 빼고). 0이 되면 다 나음.
   - 걸린 날 저녁 18~23시, 우정 2단계 이상 친구들이 기숙사로 온다. 전에 내가 병문안 가 준 친구(sickVisit)는 꼭 오고 "지난번엔 네가 와 줬잖아".
     친구마다 들고 오는 것(죽, 귤, 이온 음료, 유자차)은 가방에. 우정 +3(why "mycold"). 아무도 못 오면 옆방 사람이 문고리에 귤을 걸어 둔다.
   이벤트 myCold {stage: start|choice|visit|well, choice, ids, days}
   API: KRPG.myCold = {open(), start(), choose(k), visit(), risk(), state}  저장 "kaist.mycold.v1"  끄기 ?mycold=0, 시험 ?mycoldnow=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]mycold=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.mycold.v1", NOW = /[?&]mycoldnow=1\b/.test(location.search), CLINIC = 5000, GAP = 18;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const GIFTS = {
    juk: { ic: "🥣", n: ["전복죽", "Abalone porridge"], price: 9000, hp: 40, d: ["체력 40. 친구가 들고 온 따뜻한 죽.", "40 HP. Warm porridge a friend brought."] },
    gyul: { ic: "🍊", n: ["귤 한 봉지", "Bag of tangerines"], price: 4000, hp: 15, d: ["체력 15. 까 먹다 보면 손이 노래진다.", "15 HP. Your fingers turn orange."] },
    ion: { ic: "🥤", n: ["이온 음료", "Sports drink"], price: 1800, hp: 10, d: ["체력 10. 아플 땐 물 많이.", "10 HP. Lots of fluids when sick."] },
    yuja: { ic: "🍯", n: ["유자차 한 병", "Jar of yuja tea"], price: 7000, hp: 20, d: ["체력 20. 뜨거운 물에 두 숟가락.", "20 HP. Two spoons in hot water."] }
  };
  const reg = () => { const I = K.bag?.ITEMS; if (!I) return; for (const k in GIFTS) if (!I["cold_" + k]) I["cold_" + k] = GIFTS[k]; };
  setTimeout(reg, 0);
  let S = { cur: null, last: -99, chk: -1, n: 0, owed: {}, visitors: 0, hist: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, owed: o.owed || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    reg(); setTimeout(reg, 0);
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const lv = id => K.bonds?.level?.(id) || 0;
    const met = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id)).map(s => s.id);
    K.on("sickVisit", e => { if (e?.id) { S.owed[e.id] = 1; save(); } });
    function risk() {
      const n = K.life?.state?.n || {}, cold = K.cold?.today?.() || 0, packs = K.bag?.state?.inv?.hotpack || 0;
      return .03 + ((n.energy ?? 80) < 30 ? .1 : 0) + (cold >= 1 && !packs ? .08 : 0) + ((n.clean ?? 80) < 25 ? .04 : 0);
    }
    function start() {
      if (S.cur) return null;
      S.cur = { day: d(), sev: 3, seen: d(), choice: null, choiceDay: -1, visited: false, days: 1 }; S.last = d(); S.n++; save();
      K.emit("myCold", { stage: "start" });
      const fs = met().filter(id => lv(id) >= 1).sort((a, b) => mix("ct" + d() + a) - mix("ct" + d() + b)).slice(0, 3);
      const T = [["\"괜찮아? 오늘 수업 필기 내가 보내 줄게.\"", "\"You okay? I'll send you my notes today.\""], ["\"아프면 연락해. 진짜로.\"", "\"Text me if it gets bad. I mean it.\""], ["\"따뜻한 물 많이 마셔. 잔소리 아님.\"", "\"Drink lots of warm water. Not nagging.\""], ["\"헐, 이따 뭐 사 갈까?\"", "\"Oh no. Want me to bring something later?\""]];
      fs.forEach((id, i) => setTimeout(() => K.toast?.(`📱 ${nm(id)}: ` + P(T[mix(id + d()) % T.length])), 2500 + i * 2200));
      return S.cur;
    }
    function choose(k) {
      const c = S.cur; if (!c || c.choiceDay === d() || !["rest", "clinic", "push"].includes(k)) return null;
      if (k === "clinic" && K.wallet && !K.wallet.spend(CLINIC, L("진료소", "Campus clinic"))) return { broke: true };
      c.choice = k; c.choiceDay = d();
      if (k === "rest") { const hh = h(); if (hh < 18) K.clock?.advance?.((18 - hh) * 60); c.sev -= 2; K.life?.add?.("energy", 40); }
      else if (k === "clinic") { K.clock?.advance?.(40); c.sev -= 1; }
      else { K.life?.add?.("energy", -15); }
      save();
      K.emit("myCold", { stage: "choice", choice: k });
      if (c.sev <= 0 && k !== "push") c.sev = 1; // 그날 바로 낫진 않는다. 다음 날 아침에.
      save(); return c;
    }
    function visit() {
      const c = S.cur; if (!c || c.visited) return null;
      c.visited = true;
      let ids = met().filter(id => lv(id) >= 2);
      const owed = ids.filter(id => S.owed[id]), rest = ids.filter(id => !S.owed[id]).sort((a, b) => (K.bonds?.score?.(b) || 0) - (K.bonds?.score?.(a) || 0));
      ids = [...owed, ...rest].slice(0, Math.max(3, owed.length));
      const lines = [];
      reg();
      for (const id of ids) {
        const g = Object.keys(GIFTS)[mix("gift:" + id) % 4];
        K.bag?.add?.("cold_" + g); K.bonds?.add?.(id, 3, "mycold");
        const w = S.owed[id] ? L(`"지난번엔 네가 와 줬잖아. 이번엔 내 차례."`, `"You came when I was sick. My turn."`) : P([["\"문 앞에 두고 갈까 하다가 얼굴은 보고 가려고.\"", "\"Almost left it at the door, but wanted to see your face.\""], ["\"아픈 사람이 왜 일어나. 누워 있어.\"", "\"Why are you up? Lie down.\""], ["\"편의점 다 뒤져서 제일 비싼 걸로 샀어.\"", "\"Raided the store and got the priciest one.\""]][mix("w" + id) % 3]);
        lines.push(`${GIFTS[g].ic} ` + L(`${jo(nm(id), "이", "가")} ${GIFTS[g].n[0]} 들고 왔다.`, `${nm(id)} brought ${GIFTS[g].n[1]}.`) + " " + w);
        if (S.owed[id]) delete S.owed[id];
      }
      if (!ids.length) { K.bag?.add?.("cold_gyul"); lines.push(L("🍊 문고리에 귤 봉지가 걸려 있다. '옆방입니다. 기침 소리 들려서요. 빨리 나으세요.'", "🍊 A bag of tangerines hangs on the doorknob. 'From next door. Heard the coughing. Get well soon.'")); }
      S.visitors += ids.length; c.who = ids; save();
      K.emit("myCold", { stage: "visit", ids });
      note = lines.join("\n"); K.toast?.(L(`🚪 똑똑. 친구 ${ids.length}명이 먹을 걸 들고 왔다. 목표판에서 보기`, `🚪 Knock knock. ${ids.length} friends brought food. See your goals`), true); if (!document.querySelector("dialog[open]")) open();
      return ids;
    }
    function tick() {
      if (h() < 7 || S.chk === d()) return;
      S.chk = d();
      const c = S.cur;
      if (c) {
        const gone = d() - c.seen; if (gone <= 0) return save();
        c.sev -= c.choice === "push" && c.choiceDay === d() - 1 ? gone - 1 : gone; c.seen = d(); c.days++;
        if (c.sev <= 0) { S.hist = { day: d(), days: c.days - 1, visited: c.visited }; S.cur = null; save(); K.emit("myCold", { stage: "well", days: S.hist.days }); K.toast?.(L("😮‍💨 목이 안 아프다. 감기가 다 나았다!", "😮‍💨 Throat feels fine. The cold is gone!"), true); return; }
        save(); return;
      }
      save();
      if (NOW && S.n === 0) { start(); K.toast?.(L("🤧 목이 칼칼하다. 감기 기운이다. 목표판에서 오늘 어떻게 할지 골라요.", "🤧 Scratchy throat. A cold is coming on. Pick what to do from your goals."), true); return; }
      if (d() < 5 || d() - S.last < GAP) return;
      if ((mix("cold:" + d()) % 1000) / 1000 < risk()) { start(); K.toast?.(L("🤧 목이 칼칼하다. 감기 기운이다. 목표판에서 오늘 어떻게 할지 골라요.", "🤧 Scratchy throat. A cold is coming on. Pick what to do from your goals."), true); }
    }
    K.onFrame(() => {
      tick();
      const c = S.cur;
      if (c && !c.visited && c.day === d() && h() >= 18 && h() < 23) visit();
    });

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "mycold"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🤧 감기 걸린 날", "🤧 Down with a cold")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [];
      if (note) { for (const ln of note.split("\n")) parts.push(el("p", "say", ln)); note = null; }
      const c = S.cur;
      if (!c) { parts.push(el("p", null, S.hist ? L(`지난 감기는 ${S.hist.days}일 만에 나았어요. 와 준 친구 모두 ${S.visitors}명.`, `Your last cold lasted ${S.hist.days} days. Friends who came by: ${S.visitors}.`) : L("아픈 데 없이 잘 지내는 중.", "Healthy and doing fine."))); return frame(parts); }
      const sv = ["", L("거의 다 나았다", "almost better"), L("콧물 훌쩍", "sniffly"), L("목이 칼칼하고 머리가 띵하다", "scratchy throat, foggy head")][Math.max(1, Math.min(3, c.sev))];
      parts.push(el("p", "sub", L(`감기 ${c.days}일째, ${sv}.`, `Cold day ${c.days}, ${sv}.`)));
      if (c.choiceDay === d()) parts.push(el("p", null, { rest: L("오늘은 쉬기로 했다. 이불 속이 최고.", "Resting today. Blankets are the best."), clinic: L("진료소에서 약을 받아 왔다. 식후 30분.", "Got medicine at the clinic. Thirty minutes after meals."), push: L("오늘은 버티는 중. 내일이 걱정된다.", "Pushing through today. Worried about tomorrow.") }[c.choice]));
      else {
        parts.push(el("p", null, L("오늘은 어떻게 할까?", "What to do today?")));
        const opts = [["rest", L("🛏️ 푹 쉬기 (저녁까지 자기, 많이 나음)", "🛏️ Rest (sleep till evening, heals most)")], ["clinic", L("🏥 학교 진료소 들렀다 수업 (5,000원, 조금 나음)", "🏥 Campus clinic, then class (5,000 won, heals a bit)")], ["push", L("💪 그냥 버티기 (오늘 밤엔 안 나음)", "💪 Push through (won't heal tonight)")]];
        for (const [k, t] of opts) { const b = btn(t, () => { const r = choose(k); if (r?.broke) note = L("지갑이 모자라요.", "Not enough money."); open(); }); b.dataset.cold = k; b.style.cssText += ";display:block;margin:4px 0;white-space:normal"; parts.push(b); }
      }
      if (!c.visited && c.day === d()) parts.push(el("p", "sub", L("저녁엔 누가 올지도 몰라요.", "Someone might drop by this evening.")));
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (note) return { ic: "🚪", color: "#e0a3a3", t: L("병문안 온 친구들", "Friends at the door"), m: L("누가 왔는지 보기", "See who came"), go: open, urgent: true };
      const c = S.cur; if (!c || c.choiceDay === d()) return null;
      return { ic: "🤧", color: "#e0a3a3", t: L("감기 기운", "Coming down with a cold"), m: L("오늘 쉴지 버틸지 정하기", "Rest or push through?"), go: open, urgent: true };
    });
    K.myCold = { open, start, choose, visit, risk, GIFTS, get state() { return S; } };
  });
})();
