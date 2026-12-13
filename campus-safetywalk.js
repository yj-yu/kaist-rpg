/* campus-safetywalk.js: 🥽 같이 도는 안전 점검. '연구실 안전 지킴이'(safety)와 친한 사이(우정 2단계)가 되고 열엿새가 지나면, 선배가 "다들 피하는데 너는 보안경 쓰고 와 줬지"라며 실험실 점검을 같이 돌자고 한다. 한 번만.
   - 평일 9~17시 캠퍼스(궁리실험관 E6-5 카드 단추도). 실험실 두 곳, 곳마다 눈에 띄는 것 여섯 가운데 위험한 것만 골라 표시한다(셋씩).
     맞게 고른 것 +1, 괜히 고른 것 -1. 선배가 하나씩 왜 위험한지(왜 괜찮은지) 짧게 말해 준다.
   - 끝나면 선배가 내 이름 적힌 보안경을 준다(가방). 선배 우정 +4(5점 이상 +1, 6점이면 +1 더).
   이벤트 safetyWalk {step: ask|done, score}  why "safetywalk"
   API: KRPG.safetyWalk = {open(), offer(), check(room, marks), finish(), ROOMS, state}  저장 "kaist.safetywalk.v1"  끄기 ?safetywalk=0, 시험 ?safetywalkany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]safetywalk=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.safetywalk.v1", ANY = /[?&]safetywalkany=1\b/.test(location.search), WHO = "safety", CODE = "E6-5";
  // 방: 이름, 것 여섯 [아이콘, 모습, 위험?, 선배 한마디]
  const ROOMS = [
    [["화학 실험실", "Chemistry lab"], [
      ["🧪", ["뚜껑 열린 채 후드 밖에 놓인 용매 병", "An open solvent bottle sitting outside the fume hood"], 1, ["증기는 보이지 않아도 퍼져. 뚜껑 닫고 후드 안으로.", "Vapor spreads even when you can't see it. Cap it, into the hood."]],
      ["🥽", ["벽 고리에 줄지어 걸린 보안경", "Goggles hanging in a row on wall hooks"], 0, ["이건 칭찬할 일. 제자리에 있는 보안경은 아름다워.", "That deserves praise. Goggles where they belong are beautiful."]],
      ["🥡", ["실험대 위에 먹다 남은 김밥", "Half-eaten gimbap on the lab bench"], 1, ["실험대에서 먹으면 장갑에 묻은 게 입으로 가.", "Eat at the bench and whatever's on your gloves goes in your mouth."]],
      ["🚿", ["앞이 비어 있는 비상 샤워기", "An emergency shower with clear space in front"], 0, ["앞이 비어 있어야 3초 안에 닿아. 잘 지켰네.", "Clear space means you reach it in three seconds. Well kept."]],
      ["🔌", ["물 묻은 바닥 위 멀티탭", "A power strip on a wet floor"], 1, ["물과 전기는 친구가 아니야. 바로 들어 올려.", "Water and electricity aren't friends. Lift it now."]],
      ["🏷️", ["날짜와 이름이 적힌 시약 라벨", "Reagent labels with date and name"], 0, ["라벨은 다음 사람한테 쓰는 편지야.", "A label is a letter to the next person."]]
    ]],
    [["기계 공작실", "Machine shop"], [
      ["👔", ["선반 앞에서 늘어진 넥타이", "A dangling necktie in front of the lathe"], 1, ["도는 기계는 늘어진 걸 좋아해. 넥타이, 긴 머리, 끈 다.", "Spinning machines love anything dangling. Ties, long hair, strings."]],
      ["🧯", ["문 옆 눈높이에 걸린 소화기", "A fire extinguisher at eye level by the door"], 0, ["찾기 쉬운 데 있어야 쓸 수 있지. 합격.", "You can only use it if it's easy to find. Pass."]],
      ["🧤", ["드릴 돌리면서 낀 면장갑", "Cotton gloves worn while running the drill press"], 1, ["면장갑은 드릴에 감겨. 회전 기계엔 맨손이 오히려 안전해.", "Cotton gloves get caught in the drill. Bare hands are safer with rotating tools."]],
      ["📋", ["기계 옆에 붙은 사용 순서표", "Operating steps posted beside the machine"], 0, ["순서표 읽는 사람이 제일 멋있어.", "People who read the steps are the coolest."]],
      ["🚪", ["상자로 반쯤 막힌 비상구", "An emergency exit half-blocked by boxes"], 1, ["비상구는 비상일 때 열려야 해. 상자는 창고로.", "Exits must open in an emergency. Boxes go to storage."]],
      ["👟", ["앞이 막힌 작업화", "Closed-toe work shoes"], 0, ["발가락은 열 개뿐이야. 지켜 줘서 고마워.", "You only get ten toes. Thanks for protecting them."]]
    ]]
  ];
  let S = { at: -1, done: false, scores: [], score: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 2;
    const nm = () => K.specials?.info?.(WHO)?.name || L("연구실 안전 지킴이", "the lab safety keeper"), emo = () => K.specials?.info?.(WHO)?.emoji || "🥽";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const active = () => S.at >= 0 && !S.done;
    const can = () => active() && ready() && onCampus() && (ANY || (wd() >= 1 && wd() <= 5 && h() >= 9 && h() < 17));
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && !I.safety_goggles) I.safety_goggles = { ic: "🥽", n: ["내 이름 적힌 보안경", "Goggles with my name on them"], price: 0, buff: 10, d: ["안전 지킴이 선배가 테에 내 이름을 써 준 보안경. 쓰면 \"어울려?\" 하고 묻고 싶어진다. 들고 있으면 10분 동안 XP +10%.", "Goggles with my name written on the rim by the safety keeper. Wearing them makes you want to ask, \"Does this suit me?\" Holding them gives +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"이번 주 실험실 점검, 같이 돌래? 다들 날 피하는데 너는 보안경 쓰고 와 줬잖아. 평일 낮에.\"", "\"Want to do this week's lab inspection with me? Everyone avoids me, but you showed up in goggles. Weekday daytime.\""));
      K.emit("safetyWalk", { step: "ask" });
      return true;
    }
    function check(r, marks) {
      if (!can() || r !== S.scores.length || !ROOMS[r] || !Array.isArray(marks)) return null;
      const set = new Set(marks.filter(i => i >= 0 && i < 6)), items = ROOMS[r][1];
      let sc = 0; items.forEach((it, i) => { if (set.has(i)) sc += it[2] ? 1 : -1; });
      S.scores.push(sc); save();
      return { score: sc, rooms: S.scores.length };
    }
    function finish() {
      if (!active() || S.scores.length < ROOMS.length) return null;
      const score = S.scores.reduce((a, b) => a + b, 0);
      S.done = true; S.score = score; save();
      reg(); K.bag?.add?.("safety_goggles", 1);
      K.bonds?.add?.(WHO, 4 + (score >= 5 ? 1 : 0) + (score >= 6 ? 1 : 0), "safetywalk");
      K.rpg?.addXP?.(30 + Math.max(0, score) * 8, L("같이 도는 안전 점검", "Safety walk together"));
      K.clock?.advance?.(60);
      K.emit("safetyWalk", { step: "done", score });
      return { score };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 16 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      return { ic: "🥽", color: "#f9a825", t: L(`안전 점검 같이 돌기 (${S.scores.length}/${ROOMS.length})`, `Safety walk together (${S.scores.length}/${ROOMS.length})`), m: L("평일 9~17시 캠퍼스", "Weekdays 9:00-17:00 on campus"), go: can() ? () => open() : undefined, later: !can() };
    });
    let dialog = null, marks = new Set(), review = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "safetywalk"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🥽 같이 도는 안전 점검", "🥽 Safety walk together"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { review = null; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L(`점검 점수 ${S.score}점. 보안경 테에 내 이름이 있어요.`, `Inspection score: ${S.score}. My name is on the goggle rim.`))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("안전 지킴이 선배와 더 친해지면 점검에 데려가 줄지도 몰라요.", "Get closer to the safety keeper and they might take you on an inspection."))); return fin(); }
      if (review) { parts.push(review); review = null; }
      if (S.scores.length >= ROOMS.length) {
        const b = btn(L("✅ 점검표에 서명하기", "✅ Sign the inspection sheet"), () => {
          const r = finish(); if (!r) return open();
          const p = el("div"); p.id = "safetywalk-done";
          p.append(el("p", "sub", L(`두 곳 합계 ${r.score}점`, `Total for both rooms: ${r.score}`)), el("p", "say", `${emo()} ${nm()}: ${L("\"점검표 서명란에 이름 둘은 처음이야. 이거, 네 거. 테에 이름 써 놨어. ...어울려.\"", "\"First time there are two names on the sign-off. These are yours, I wrote your name on the rim. ...They suit you.\"")}`));
          open(p);
        }); b.id = "safetywalk-sign"; parts.push(b);
        return fin();
      }
      if (!can()) { parts.push(el("p", null, L("평일 9~17시에 캠퍼스에서 만나요.", "Meet on campus on a weekday, 9:00-17:00."))); return fin(); }
      const r = S.scores.length, R = ROOMS[r];
      parts.push(el("p", "sub", `${P(R[0])} (${r + 1}/${ROOMS.length})`), el("p", "say", `${emo()} ${nm()}: ${L("\"위험해 보이는 것만 눌러. 괜찮은 걸 누르면 점수 깎여.\"", "\"Tap only what looks dangerous. Tapping safe things costs points.\"")}`));
      R[1].forEach((it, i) => { const on = marks.has(i); const b = btn(`${on ? "🚩" : "▫️"} ${it[0]} ${P(it[1])}`, () => { if (marks.has(i)) marks.delete(i); else marks.add(i); open(); }); b.dataset.item = i; if (on) b.style.outline = "2px solid #f9a825"; parts.push(b); });
      const go = btn(L("📝 이 방 점검 끝", "📝 Done with this room"), () => {
        const ms = [...marks]; marks = new Set(); const res = check(r, ms); if (!res) return open();
        const p = el("div"); p.id = "safetywalk-review";
        p.append(el("p", "sub", L(`${P(R[0])}: ${res.score}점`, `${P(R[0])}: ${res.score} points`)));
        R[1].forEach((it, i) => { if (it[2] || ms.includes(i)) p.append(el("p", null, `${it[2] ? (ms.includes(i) ? "✅" : "⚠️") : "❎"} ${it[0]} ${P(it[3])}`)); });
        review = p; open();
      }); go.id = "safetywalk-next"; parts.push(go);
      fin();
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !active()) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#safetywalk-card")?.remove();
      const box = el("div", "fact"); box.id = "safetywalk-card";
      const b = el("button", null, L("🥽 안전 점검 같이 돌기", "🥽 Do the safety walk")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); row.before(box);
    });
    K.safetyWalk = { open, offer, check, finish, ROOMS, get state() { return S; } };
  });
})();
