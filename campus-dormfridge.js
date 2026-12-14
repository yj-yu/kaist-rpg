/* campus-dormfridge.js: 🧊 기숙사 층 공용 냉장고 규칙 정하기와 대청소. 6일째부터, 끝내면 30일 뒤 다시(7일 안에 안 하면 넘어감).
   - 층 대표 차례가 돌아왔다. 냉장고 문에 붙은 이웃 다섯의 쪽지를 읽고 규칙 여섯 가운데 셋을 고른다.
     쪽지에 반기는 것과 싫은 것이 적혀 있다. 아무도 언짢지 않고 넷 이상이 반기면 "모두 만족".
   - 그다음 대청소: 칸에서 나온 음식 여덟 개를 남기기, 버리기, 단톡에 묻기 가운데 하나로 나눈다.
     넣은 지 오래돼 상한 건 이름이 있어도 버리기, 이름 있고 멀쩡하면 남기기, 이름 없고 멀쩡하면 묻기.
   이벤트 dormFridge {happy, upset, sorted, first}
   API: KRPG.dormFridge = {open(), start(), rule(k), confirm(), sort(i, act), cur(), RES, RULES, FOODS, items(seed), state}  저장 "kaist.dormfridge.v1"  끄기 ?dormfridge=0, 시험 ?fridgeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dormfridge=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.dormfridge.v1", ANY = /[?&]fridgeany=1\b/.test(location.search);
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const RULES = [
    ["이름표와 넣은 날짜 꼭 쓰기", "Always label with name and date"],
    ["한 사람에 한 칸씩 나누기", "One shelf per person"],
    ["김치, 젓갈은 밀폐 통에 담아 맨 아래 칸", "Kimchi and salted seafood go airtight, bottom shelf"],
    ["일요일 밤 10시에 다 같이 정리", "Clean up together Sundays at 22:00"],
    ["2주 지난 이름 없는 음식은 버리기", "Unlabeled food older than two weeks gets tossed"],
    ["냉동실 얼음 틀 자리는 비워 두기", "Keep space for ice trays in the freezer"]
  ];
  // 이웃 다섯: 쪽지와 규칙마다 마음(+1 반김, -1 싫음)
  const RES = [
    { id: "cook", n: ["야식 요리하는 옆방", "The late-night cook next door"], s: [0, 0, 0, 1, -1, 0],
      note: ["\"소스병에 이름 쓰는 걸 자주 깜빡해. 이름 없다고 버려지면 진짜 슬퍼. 정리하는 날이 정해지면 그날은 꼭 갈게.\"", "\"I keep forgetting to label my sauce bottles. I'd be crushed if they got tossed. If there's a set cleanup day, I'll show up.\""] },
    { id: "prep", n: ["도시락 싸는 운동파", "The gym regular who meal-preps"], s: [0, -1, 1, 0, 0, 0],
      note: ["\"닭가슴살 도시락이 일곱 통이라 한 칸으론 어림없어. 김치 냄새가 도시락에 배는 것만 좀 막아 줘.\"", "\"Seven chicken lunch boxes. One shelf won't cut it. Just keep the kimchi smell out of them.\""] },
    { id: "fresh", n: ["우유 사 오는 새내기", "The freshman who buys milk"], s: [1, 1, 0, 0, 0, 0],
      note: ["\"내 우유가 자꾸 없어져요. 누구 건지 알 수 있게만 해 줘도, 아니면 제 칸만 있어도 좋겠어요.\"", "\"My milk keeps disappearing. Just make it clear whose is whose, or give me my own shelf.\""] },
    { id: "grad", n: ["새벽에 들어오는 대학원생", "The grad student who gets in at dawn"], s: [0, 0, 0, -1, 0, 1],
      note: ["\"실험 끝나면 새벽 2시야. 밤 10시 모임은 못 가. 얼음 넣은 물 한 잔이 낙인데 얼음 틀 자리가 없어.\"", "\"Lab ends at 2 a.m. I can't make a 22:00 meeting. A glass of ice water is my one joy and there's no room for the tray.\""] },
    { id: "kimchi", n: ["집에서 김치 받는 학생", "The student whose family sends kimchi"], s: [1, 0, 0, 0, -1, 0],
      note: ["\"이름이랑 날짜 쓰는 건 찬성. 근데 2주 지난 김치는 이제 맛이 드는 거야. 버리면 안 돼.\"", "\"Labels and dates, sure. But two-week-old kimchi is just getting good. Don't toss it.\""] }
  ];
  // [이모지, 이름, 며칠까지 멀쩡]
  const FOODS = [["🥛", ["우유", "Milk"], 7], ["🍱", ["닭가슴살 도시락", "Chicken lunch box"], 4], ["🥬", ["김치 통", "Kimchi tub"], 60], ["🫙", ["소스병", "Sauce bottle"], 90], ["🍰", ["케이크 상자", "Cake box"], 3], ["🥡", ["반찬통", "Side-dish box"], 10], ["🥤", ["요구르트", "Yogurt drink"], 14], ["🍕", ["남은 피자", "Leftover pizza"], 3], ["🥚", ["계란", "Eggs"], 21], ["🧈", ["두부", "Tofu"], 7], ["🍡", ["떡", "Rice cakes"], 5], ["🍌", ["바나나 우유", "Banana milk"], 10]];
  const ACTS = { keep: ["남기기", "Keep"], toss: ["버리기", "Toss"], ask: ["단톡에 묻기", "Ask the group chat"] };
  function items(seed) {
    return Array.from({ length: 8 }, (_, i) => {
      const f = FOODS[mix(seed + "f" + i) % FOODS.length], named = mix(seed + "n" + i) % 10 < 6, age = mix(seed + "a" + i) % 25;
      const who = named ? RES[mix(seed + "w" + i) % RES.length].id : null;
      return { f: FOODS.indexOf(f), who, age, ans: age > f[2] ? "toss" : who ? "keep" : "ask" };
    });
  }
  let S = { n: 0, next: 6, cur: null, best: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const due = () => !S.cur && (ANY || d() >= S.next);
    function start() {
      if (!due()) return null;
      S.cur = { day: d(), phase: "rules", pick: [], seed: "fr" + S.n + ":" + d(), sorted: {} }; save(); return S.cur;
    }
    const cur = () => S.cur;
    function rule(k) {
      const c = S.cur; if (!c || c.phase !== "rules" || !RULES[k]) return null;
      const i = c.pick.indexOf(k); if (i >= 0) c.pick.splice(i, 1); else if (c.pick.length < 3) c.pick.push(k); else return null;
      save(); return c.pick.slice();
    }
    const mood = pick => RES.map(r => pick.reduce((a, k) => a + r.s[k], 0));
    function confirm() {
      const c = S.cur; if (!c || c.phase !== "rules" || c.pick.length !== 3) return null;
      const m = mood(c.pick); c.happy = m.filter(v => v > 0).length; c.upset = m.filter(v => v < 0).length; c.mood = m;
      c.phase = "clean"; c.items = items(c.seed); save();
      return { happy: c.happy, upset: c.upset, mood: m };
    }
    function sort(i, act) {
      const c = S.cur; if (!c || c.phase !== "clean" || !ACTS[act] || !c.items[i] || c.sorted[i]) return null;
      c.sorted[i] = act; save();
      const ok = c.items[i].ans === act;
      if (Object.keys(c.sorted).length >= c.items.length) return end();
      return { ok };
    }
    function end() {
      const c = S.cur; S.cur = null; S.n++;
      const sorted = c.items.filter((x, i) => c.sorted[i] === x.ans).length, first = S.n === 1;
      S.best = Math.max(S.best, c.happy); S.next = d() + 30;
      S.last = { day: d(), happy: c.happy, upset: c.upset, sorted, pick: c.pick }; save();
      K.clock?.advance?.(60);
      K.rpg?.addXP?.(30 + c.happy * 12 - c.upset * 8 + sorted * 5, L("공용 냉장고", "Shared fridge"));
      K.emit("dormFridge", { happy: c.happy, upset: c.upset, sorted, first });
      return { done: true, happy: c.happy, upset: c.upset, sorted };
    }
    K.onFrame?.(() => { if (S.cur && !ANY && d() - S.cur.day > 7) { S.cur = null; S.next = d() + 30; save(); } });

    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "dorm" || !(due() || S.cur)) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#dormfridge-card")?.remove();
      const box = el("div", "fact"); box.id = "dormfridge-card";
      const b = el("button", null, L("🧊 층 공용 냉장고가 꽉 찼어요", "🧊 The floor fridge is overflowing")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); rw.before(box);
    });

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "dormfridge"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧊 층 공용 냉장고", "🧊 Floor fridge")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const face = v => v > 0 ? "🙂" : v < 0 ? "😠" : "😐";
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      let c = S.cur;
      if (!c && due()) {
        parts.push(el("p", null, L("층 대표 차례가 돌아왔다. 냉장고 문이 안 닫힐 만큼 꽉 찼고, 문에 쪽지가 다섯 장 붙어 있다.", "It's your turn as floor rep. The fridge is too full to close, and five notes are stuck to the door.")));
        const b = btn(L("🧊 쪽지 읽고 규칙 정하기", "🧊 Read the notes and set rules"), () => { start(); open(); }); b.dataset.go = "1"; parts.push(b);
        return frame(parts);
      }
      if (!c) {
        parts.push(el("p", "sub", L(`층 대표 ${S.n}번`, `${S.n} turns as floor rep`)));
        if (S.last) parts.push(el("p", null, L(`지난번: 반긴 이웃 ${S.last.happy}, 언짢은 이웃 ${S.last.upset}, 대청소 ${S.last.sorted}/8`, `Last time: ${S.last.happy} pleased, ${S.last.upset} annoyed, cleanup ${S.last.sorted}/8`)));
        parts.push(el("p", null, L("냉장고는 아직 괜찮아요. 한 달쯤 지나면 또 꽉 찰 거예요.", "The fridge is fine for now. Give it a month.")));
        return frame(parts);
      }
      if (c.phase === "rules") {
        for (const r of RES) parts.push(el("p", "letter", `📝 ${P(r.n)}: ${P(r.note)}`));
        parts.push(el("p", null, L(`규칙 셋 고르기 (${c.pick.length}/3)`, `Pick three rules (${c.pick.length}/3)`)));
        RULES.forEach((ru, k) => { const b = btn((c.pick.includes(k) ? "✅ " : "") + P(ru), () => { rule(k); open(); }); b.dataset.rule = k; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b); });
        if (c.pick.length === 3) { const b = btn(L("📌 단톡에 규칙 올리기", "📌 Post the rules to the group chat"), () => { const z = confirm(); note = z.upset ? L(`단톡이 시끄럽다. 언짢은 이웃이 ${z.upset}명.`, `The chat gets heated. ${z.upset} neighbors are annoyed.`) : z.happy >= 4 ? L("엄지 이모티콘이 줄줄이 달린다. 모두 만족!", "Thumbs-up after thumbs-up. Everyone's happy!") : L("큰 불만은 없지만 반응이 미지근하다.", "No complaints, but the response is lukewarm."); open(); }); b.dataset.confirm = "1"; parts.push(b); }
        return frame(parts);
      }
      parts.push(el("p", "sub", RES.map((r, i) => face(c.mood[i]) + " " + P(r.n)).join(", ")));
      parts.push(el("p", null, L("대청소. 칸에서 꺼낸 것들을 나눠요. 상한 건 이름이 있어도 버리고, 이름 없는 멀쩡한 건 단톡에 물어요.", "Cleanup. Sort what came out of the shelves. Spoiled goes even if labeled; unlabeled but fine, ask the chat.")));
      c.items.forEach((x, i) => {
        const f = FOODS[x.f], who = x.who ? P(RES.find(r => r.id === x.who).n) : L("이름 없음", "no label");
        const row = el("div", "row"); row.append(el("span", null, `${f[0]} ${P(f[1])} | ${who} | ${L(`넣은 지 ${x.age}일`, `${x.age} days in`)}`));
        if (c.sorted[i]) row.append(el("span", null, " → " + P(ACTS[c.sorted[i]])));
        else for (const a of Object.keys(ACTS)) { const b = btn(P(ACTS[a]), () => { const z = sort(i, a); if (z?.done) note = L(`대청소 끝! 여덟 개 가운데 ${z.sorted}개를 제대로 나눴다. 냉장고 문이 딸깍 닫힌다.`, `Cleanup done! ${z.sorted} of 8 sorted right. The fridge door clicks shut.`); open(); }); b.dataset.sort = i + ":" + a; row.append(b); }
        parts.push(row);
      });
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🫙", color: "#9fd3e6", t: L("층 공용 냉장고 정리", "Sort out the floor fridge"), m: S.cur.phase === "rules" ? L("규칙 정하기", "Set rules") : L("대청소", "Cleanup"), go: open, urgent: true };
      if (ANY || !due()) return null;
      return { ic: "🫙", color: "#9fd3e6", t: L("공용 냉장고가 꽉 찼어요", "The shared fridge is full"), m: L("기숙사 카드에서", "From the dorm card"), go: open, later: true };
    });
    K.dormFridge = { open, start, rule, confirm, sort, cur, RES, RULES, FOODS, items, get state() { return S; } };
  });
})();