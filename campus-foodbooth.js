/* campus-foodbooth.js: 🍢 봄 축제 학과 먹거리 부스. 5월 20~22일(게임 달력) 17~22시, 축제 날 하루 한 번.
   - 준비: 메뉴 넷(파전, 어묵탕, 떡볶이, 식혜) 재료를 적게, 보통, 많이(10, 20, 30인분) 산다(학과 돈, 이익에서 뺌). 그날 날씨 귀띔(쌀쌀하면 국물, 더우면 식혜).
   - 일손: 나와 친구 셋까지. 친구마다 잘하는 자리(전 굽기, 국물, 음료)가 있다(아이디로 정해짐, 합류할 때 한마디로 귀띔). 잘하는 자리면 빠르기 3, 아니면 1, 나는 어디서든 2.
   - 여섯 시간대: 자리마다 사람을 배치하고 "다음 시간대". 빠르기 1마다 2인분 낸다. 못 낸 줄은 반이 떠난다. 재료가 떨어진 메뉴는 못 판다.
   - 끝: 판 것, 놓친 손님, 남은 재료, 이익. 친구 우정 +3(why "foodbooth").
   이벤트 foodBooth {sold, lost, profit, ids}
   API: KRPG.foodBooth = {open(), isDay(), prep(map), join(ids), assign(who, st), round(), demand(r), MENU, state}  저장 "kaist.foodbooth.v1"  끄기 ?foodbooth=0, 시험 ?foodboothany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]foodbooth=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.foodbooth.v1", ANY = /[?&]foodboothany=1\b/.test(location.search), ROUNDS = 6;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const ST = { fry: ["🍳 전 굽기", "🍳 Griddle"], soup: ["🍲 국물", "🍲 Soup pot"], drink: ["🥤 음료", "🥤 Drinks"] };
  const MENU = {
    jeon: [["파전", "Scallion pancake"], "fry", 5000, 2000, 4], odeng: [["어묵탕", "Fish cake soup"], "soup", 6000, 2500, 3],
    ddeok: [["떡볶이", "Tteokbokki"], "soup", 4000, 1500, 4], sik: [["식혜", "Sikhye"], "drink", 2000, 600, 5]
  };
  const PREP = [10, 20, 30];
  const SKILL_SAY = { fry: ["\"나 전 뒤집는 거 하나는 자신 있어.\"", "\"Flipping pancakes is my one true skill.\""], soup: ["\"국물 간은 내가 좀 봐.\"", "\"I know how to season a broth.\""], drink: ["\"계산이랑 음료는 나한테 맡겨. 손이 빨라.\"", "\"Leave drinks and the register to me. I'm quick.\""] };
  let S = { day: -1, n: 0, best: null, run: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, cal = () => K.clock?.calendar || {};
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || (cal().month === 5 && cal().date >= 20 && cal().date <= 22);
    const isTime = () => ANY || (h() >= 17 && h() < 22);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const skill = id => ["fry", "soup", "drink"][mix("booth:" + id) % 3];
    const mood = () => { const w = K.weather?.kind || "", t = K.weather?.temp; return /rain|snow/.test(w) || (t != null && t < 15) ? "cold" : (t != null && t >= 26) || /clear|sun/.test(w) && mix("bm" + d()) % 2 ? "hot" : "mild"; };
    function demand(r, md) {
      const out = {}; md = md || S.run?.mood || "mild";
      for (const k in MENU) {
        let base = MENU[k][4] + (r === 2 || r === 3 ? 2 : 0) + (mix("dm" + d() + k + r) % 3) - 1;
        if (md === "cold" && MENU[k][1] === "soup") base = Math.round(base * 1.5);
        if (md === "hot" && k === "sik") base = Math.round(base * 1.6);
        out[k] = Math.max(0, base);
      }
      return out;
    }
    function begin() {
      if (S.run || S.day === d() || !isDay() || !isTime()) return null;
      S.run = { stage: "prep", mood: mood(), prep: { jeon: 1, odeng: 1, ddeok: 1, sik: 1 }, staff: { me: "fry" }, ids: [], r: 0, q: { jeon: 0, odeng: 0, ddeok: 0, sik: 0 }, stock: null, sold: 0, lost: 0, rev: 0, cost: 0, log: [] };
      S.day = d(); save(); return S.run;
    }
    function prep(map) {
      const r = S.run; if (!r || r.stage !== "prep") return null;
      for (const k in MENU) if (map && map[k] != null && PREP[map[k]] != null) r.prep[k] = map[k];
      r.stock = {}; r.cost = 0; for (const k in MENU) { r.stock[k] = PREP[r.prep[k]]; r.cost += PREP[r.prep[k]] * MENU[k][3]; }
      r.stage = "staff"; save(); return r.stock;
    }
    function join(ids) {
      const r = S.run; if (!r || r.stage !== "staff") return null;
      const ok = (ids || []).filter(id => friends().includes(id)).slice(0, 3);
      r.ids = ok; for (const id of ok) r.staff[id] = skill(id);
      r.stage = "run"; save(); return ok;
    }
    function assign(who, st) { const r = S.run; if (!r || r.stage !== "run" || !(who in r.staff) || !ST[st]) return null; r.staff[who] = st; save(); return true; }
    const speed = (who, st) => who === "me" ? 2 : skill(who) === st ? 3 : 1;
    function round() {
      const r = S.run; if (!r || r.stage !== "run") return null;
      const dm = demand(r.r);
      for (const k in MENU) r.q[k] += dm[k];
      const cap = { fry: 0, soup: 0, drink: 0 }; for (const w in r.staff) cap[r.staff[w]] += speed(w, r.staff[w]) * 2;
      let sold = 0, lost = 0;
      for (const st in cap) {
        const ks = Object.keys(MENU).filter(k => MENU[k][1] === st).sort((a, b) => r.q[b] - r.q[a]);
        let c = cap[st];
        for (const k of ks) { const n = Math.min(r.q[k], r.stock[k], c); r.q[k] -= n; r.stock[k] -= n; c -= n; sold += n; r.rev += n * MENU[k][2]; }
      }
      for (const k in MENU) { if (r.stock[k] <= 0) { lost += r.q[k]; r.q[k] = 0; } else { const gone = Math.floor(r.q[k] / 2); lost += gone; r.q[k] -= gone; } }
      r.sold += sold; r.lost += lost; r.log.push([sold, lost]); r.r++;
      K.clock?.advance?.(50);
      save();
      if (r.r >= ROUNDS) return finish();
      return { sold, lost };
    }
    function finish() {
      const r = S.run; S.run = null; S.n++;
      for (const k in MENU) r.lost += r.q[k];
      const profit = r.rev - r.cost, left = Object.values(r.stock).reduce((a, b) => a + b, 0);
      S.last = { day: d(), sold: r.sold, lost: r.lost, profit, left, ids: r.ids }; S.best = Math.max(S.best ?? -1e9, profit); save();
      for (const id of r.ids) K.bonds?.add?.(id, 3, "foodbooth");
      K.rpg?.addXP?.(30 + Math.min(40, Math.floor(r.sold / 3)), L("축제 부스", "Festival booth"));
      K.life?.add?.("fun", 15); K.life?.add?.("energy", -20);
      K.emit("foodBooth", { sold: r.sold, lost: r.lost, profit, ids: r.ids });
      return { done: true, ...S.last };
    }

    let dialog = null, note = null, pick = {}, mates = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "foodbooth"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🍢 학과 먹거리 부스", "🍢 Department food booth")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const won = n => (n < 0 ? "-" : "") + Math.abs(n).toLocaleString() + L("원", " won");
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      let r = S.run;
      if (!r) {
        if (!isDay()) { parts.push(el("p", null, S.last ? L(`지난 축제 부스: ${S.last.sold}그릇, 이익 ${won(S.last.profit)}.`, `Last festival booth: ${S.last.sold} served, profit ${won(S.last.profit)}.`) : L("봄 축제(5월 20~22일) 저녁엔 학과 부스를 맡아요.", "During the spring festival (May 20-22) you run the department booth in the evenings."))); return frame(parts); }
        if (S.day === d()) { parts.push(el("p", null, L("오늘 부스는 끝났어요. 다리가 후들거린다.", "Today's booth is done. Your legs are shaking."))); return frame(parts); }
        if (!isTime()) { parts.push(el("p", null, L("부스는 17시에 열어요.", "The booth opens at 17:00."))); return frame(parts); }
        r = begin();
      }
      if (r.stage === "prep") {
        parts.push(el("p", "say", r.mood === "cold" ? L("과대: \"오늘 쌀쌀하대. 국물 잘 나가겠다.\"", "Class rep: \"Chilly tonight. Soup will sell.\"") : r.mood === "hot" ? L("과대: \"오늘 덥대. 식혜 동나겠는데?\"", "Class rep: \"Hot today. Sikhye will sell out.\"") : L("과대: \"날씨 딱 좋다. 골고루 나갈 듯.\"", "Class rep: \"Perfect weather. Everything should move.\"")));
        parts.push(el("p", "sub", L("재료 사기 (학과 돈, 이익에서 뺌)", "Buy ingredients (department money, comes out of profit)")));
        for (const k in MENU) {
          const row = el("div"); row.append(el("span", null, `${P(MENU[k][0])} (${won(MENU[k][2])}) `));
          PREP.forEach((n, i) => { const sel = (pick[k] ?? r.prep[k]) === i; const b = btn((sel ? "✅ " : "") + L(`${n}인분`, `${n}`), () => { pick[k] = i; open(); }); b.dataset.menu = k; b.dataset.prep = i; b.style.cssText += ";display:inline-block;margin:2px"; row.append(b); });
          parts.push(row);
        }
        const go = btn(L("🛒 장보기 끝", "🛒 Done shopping"), () => { prep(pick); pick = {}; open(); }); go.dataset.prepgo = "1"; parts.push(go);
        return frame(parts);
      }
      if (r.stage === "staff") {
        const fs = friends();
        parts.push(el("p", "sub", L("같이 부스 볼 친구 (셋까지)", "Friends to help (up to three)")));
        const row = el("div", "row"); for (const id of fs.slice(0, 8)) { const b = btn((mates.includes(id) ? "✅ " : "") + nm(id), () => { mates = mates.includes(id) ? mates.filter(x => x !== id) : [...mates, id].slice(0, 3); open(); }); b.dataset.mate = id; row.append(b); } parts.push(row);
        const go = btn(L("🍢 부스 열기", "🍢 Open the booth"), () => { const ok = join(mates); mates = []; note = ok.length ? ok.map(id => `${nm(id)}: ${P(SKILL_SAY[skill(id)])}`).join("\n") : L("혼자 연다. 각오는 됐다.", "Opening solo. Ready for it."); open(); }); go.dataset.open = "1"; parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${r.r + 1}/${ROUNDS} 시간대, 판 것 ${r.sold}, 놓친 손님 ${r.lost}`, `Slot ${r.r + 1}/${ROUNDS}, served ${r.sold}, lost ${r.lost}`)));
      parts.push(el("p", null, Object.keys(MENU).map(k => `${P(MENU[k][0])} ${L("남은 재료", "stock")} ${r.stock[k]}, ${L("줄", "queue")} ${r.q[k]}`).join(" / ")));
      for (const w of Object.keys(r.staff)) {
        const row = el("div"); row.append(el("span", null, (w === "me" ? L("나", "Me") : nm(w)) + ": "));
        for (const st in ST) { const b = btn((r.staff[w] === st ? "✅ " : "") + P(ST[st]), () => { assign(w, st); open(); }); b.dataset.who = w; b.dataset.st = st; b.style.cssText += ";display:inline-block;margin:2px"; row.append(b); }
        parts.push(row);
      }
      const go = btn(L("⏭️ 다음 시간대", "⏭️ Next time slot"), () => {
        const x = round();
        if (x?.done) note = L(`부스 마감! ${x.sold}그릇 팔고 손님 ${x.lost}명 놓침, 남은 재료 ${x.left}인분. 이익 ${won(x.profit)}.`, `Booth closed! ${x.sold} served, ${x.lost} customers lost, ${x.left} portions left over. Profit ${won(x.profit)}.`);
        else if (x) note = L(`이번 시간대 ${x.sold}그릇` + (x.lost ? `, 기다리다 간 손님 ${x.lost}명` : ""), `This slot: ${x.sold} served` + (x.lost ? `, ${x.lost} gave up waiting` : ""));
        open();
      });
      go.dataset.next = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.run) return { ic: "🍢", color: "#f2a65a", t: L("축제 부스 운영 중", "Running the booth"), m: L("이어서", "Continue"), go: open, urgent: true };
      if (ANY || !isDay() || !isTime() || S.day === d()) return null;
      return { ic: "🍢", color: "#f2a65a", t: L("축제 학과 부스", "Festival booth"), m: L("17~22시", "17:00-22:00"), go: open, urgent: true };
    });
    K.foodBooth = { open, isDay, begin, prep, join, assign, round, demand, skill, MENU, get state() { return S; } };
  });
})();
