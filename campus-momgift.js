/* campus-momgift.js: 🎂 엄마 생일 선물(4월 17일). 일주일 전부터 동생 지우가 "같이 선물하자"고 문자한다(한 해 한 번).
   - 선물 다섯 가운데 하나와 돈 나누기(내가 더, 반반, 지우가 더)를 정하고, 우체국 창에서 부친다. 15일까지 부쳐야 생일에 닿는다.
   - 엄마 전화(homeCall)에서 엄마 안부를 되물어 수영 다니는 걸 들었다면 수영 모자와 물안경이 제일 반갑다. 지우 문자엔 어깨가 아프다는 힌트.
   - 손편지를 같이 넣으면 +1(30분). 생일 저녁 19~22시에 엄마한테서 고맙다는 전화가 온다.
   이벤트 momGift {gift, split, letter, late, cost}, momBirthday {gift, score, late, split, letter, year}
   API: KRPG.momGift = {open(), start(), pick(gift), split(k), letter(on), send(), call(), GIFTS, state}  저장 "kaist.momgift.v1"  끄기 ?momgift=0, 시험 ?momgiftany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]momgift=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.momgift.v1", ANY = /[?&]momgiftany=1\b/.test(location.search), BDAY = 417;
  // id, 아이콘, 이름, 값, 기본 점수, 엄마 반응
  const GIFTS = [
    ["swim", "🥽", ["수영 모자와 물안경", "Swim cap and goggles"], 30000, 2, ["\"어머, 엄마 수영 다니는 거 기억했어? 내일 바로 쓰고 갈게.\"", "\"You remembered I swim? I'm wearing them tomorrow.\""]],
    ["massager", "💆", ["목 어깨 안마기", "Neck and shoulder massager"], 40000, 2, ["\"지우가 말했구나. 어깨가 진짜 시원하다. 아빠가 자꾸 뺏어 가.\"", "\"Jiwoo told you, huh. It feels so good. Your dad keeps stealing it.\""]],
    ["flowers", "💐", ["꽃바구니", "Flower basket"], 25000, 1, ["\"꽃 예쁘다. 식탁에 올려놨어.\"", "\"Pretty flowers. I put them on the table.\""]],
    ["bread", "🥖", ["대전 빵 꾸러미", "Daejeon bread box"], 20000, 1, ["\"빵이 아직 따뜻했으면 좋았을 텐데. 그래도 맛있다.\"", "\"Wish it were still warm. Tasty though.\""]],
    ["letter", "✉️", ["손편지만", "Just a handwritten letter"], 500, 2, ["\"편지 읽다가 울 뻔했잖아. 냉장고에 붙여 놨어.\"", "\"I nearly cried reading it. It's on the fridge now.\""]]
  ];
  const SPLITS = { me: [0.7, ["내가 더 낼게", "I'll pay more"], ["\"오 진짜? 역시 대학생.\"", "\"For real? College money.\""]], half: [0.5, ["반반 하자", "Let's split it"], ["\"콜. 반반.\"", "\"Deal. Half and half.\""]], sib: [0.3, ["네가 더 내", "You pay more"], ["\"…나 용돈 받는 고등학생인데.\" 그래도 보낸다.", "\"…I'm a high schooler on allowance.\" Sends it anyway."]] };
  let S = { year: -1, stage: "none", gift: null, split: null, letter: false, late: false, sentMd: 0, heard: false, cost: 0, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const won = n => n.toLocaleString() + L("원", " won");

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || { year: 2026, month: 3, date: 2 }, md = () => cal().month * 100 + cal().date, h = () => K.clock?.hour ?? 12;
    const gift = id => GIFTS.find(g => g[0] === id);
    K.on("homeCall", e => { if (e?.askBack && !S.heard) { S.heard = true; save(); } });
    const heard = () => S.heard || (K.titles?.count?.("homeAskBack") || 0) > 0;
    const mine = () => { const g = gift(S.gift); return g && S.split ? Math.round(g[3] * SPLITS[S.split][0] / 100) * 100 : 0; };
    function start() {
      if (S.year === cal().year || S.stage !== "none" && S.stage !== "done") return null;
      S.year = cal().year; S.stage = "plan"; S.gift = null; S.split = null; S.letter = false; S.late = false; S.cost = 0; save();
      K.toast?.(L("💬 지우: \"엄마 생일 17일이야! 선물 같이 하자. 엄마 요즘 어깨 아프다던데… 뭐 할지 정해 줘.\"", "💬 Jiwoo: \"Mom's birthday is the 17th! Let's get Mom something together. Mom says their shoulders hurt lately… you decide.\""), true);
      K.refreshGoals?.(); return true;
    }
    function pick(id) { if (S.stage !== "plan" || !gift(id)) return null; S.gift = id; save(); return id; }
    function split(k) { if (S.stage !== "plan" || !SPLITS[k]) return null; S.split = k; save(); return k; }
    function letter(on) { if (S.stage !== "plan") return null; S.letter = !!on; save(); return S.letter; }
    function send() {
      if (S.stage !== "plan" || !S.gift || !S.split) return null;
      const m = mine(); if (m && K.wallet && !K.wallet.spend(m, L("엄마 생일 선물", "Mom's birthday gift"))) return { broke: true };
      if (S.letter) K.clock?.advance?.(30);
      S.stage = "sent"; S.sentMd = md(); S.late = !ANY && md() > BDAY - 2; S.cost = m; save();
      K.emit("momGift", { gift: S.gift, split: S.split, letter: S.letter, late: S.late, cost: m });
      setTimeout(() => K.toast?.(L("💬 지우: ", "💬 Jiwoo: ") + P(SPLITS[S.split][2]), true), 1200);
      K.refreshGoals?.(); return { cost: m, late: S.late };
    }
    function call() {
      if (S.stage !== "sent") return null;
      const g = gift(S.gift);
      let score = g[4] + (S.gift === "swim" && heard() ? 1 : 0) + (S.letter && S.gift !== "letter" ? 1 : 0) - (S.late ? 1 : 0);
      S.stage = "done"; S.n++; save();
      K.life?.add?.("social", 10); K.life?.add?.("fun", 4 + score * 2);
      K.rpg?.addXP?.(20 + score * 8, L("엄마 생일", "Mom's birthday"));
      const r = { gift: S.gift, score, late: S.late, split: S.split, letter: S.letter, year: S.year };
      K.emit("momBirthday", r); K.refreshGoals?.();
      return r;
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 5) return; tick = 0;
      if (ANY) return;
      const x = md();
      if (S.stage !== "plan" && S.stage !== "sent" && S.year !== cal().year && x >= BDAY - 7 && x < BDAY) start();
      if (S.stage === "plan" && x > BDAY) { S.stage = "done"; save(); K.toast?.(L("💬 지우: \"선물 내가 그냥 혼자 했어. 카드에 네 이름도 써 줬다.\"", "💬 Jiwoo: \"I just got the gift myself. Put your name on the card too.\""), true); K.refreshGoals?.(); }
      if (S.stage === "sent" && ((x === BDAY && h() >= 19 && h() < 22) || x > BDAY)) { K.toast?.(L("📞 엄마한테서 전화가 왔다.", "📞 Mom is calling."), true); open(); }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.stage === "plan") return { ic: "🎂", color: "#e889a4", t: L("엄마 생일 선물", "Mom's birthday gift"), m: !S.gift || !S.split ? L("지우와 선물, 돈 나누기 정하기", "Decide the gift and split with Jiwoo") : L("우체국에서 부치기 (15일까지)", "Send it from the post office (by the 15th)"), go: () => open() };
      if (S.stage === "sent") return { ic: "🎂", color: "#e889a4", t: L("엄마 생일", "Mom's birthday"), m: L("17일 저녁에 엄마 전화", "Mom calls the evening of the 17th"), later: true };
      return null;
    });

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "momgift"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🎂 엄마 생일", "🎂 Mom's birthday")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opt = (parts, label, attr, v, on, fn) => { const b = btn(label, fn); b.dataset[attr] = v; b.style.cssText += ";display:block;margin:3px 0;text-align:left;white-space:normal" + (on ? ";outline:2px solid #e889a4" : ""); parts.push(b); };
    function open(msg) {
      const parts = []; if (msg) { const p = el("div"); p.id = "momgift-say"; for (const m of [].concat(msg)) p.append(el("p", "say", m)); parts.push(p); }
      if (S.stage === "sent" && !msg && (ANY || md() >= BDAY)) {
        const r = call(), g = gift(r.gift);
        parts.push(el("p", "say", L("엄마: ", "Mom: ") + P(g[5])));
        if (r.letter && r.gift !== "letter") parts.push(el("p", "say", L("\"편지도 같이 넣었더라. 글씨는 여전히 엉망이네.\" 엄마가 웃는다.", "\"You put a letter in too. Your handwriting's still a mess.\" Mom laughs.")));
        if (r.late) parts.push(el("p", "say", L("\"하루 늦게 왔지만 괜찮아. 생일이 이틀이 된 셈이지.\"", "\"It came a day late, but that's fine. Two birthdays.\"")));
        if (r.split === "sib") parts.push(el("p", "say", L("\"지우가 용돈 털었다고 엄청 생색내더라.\"", "\"Jiwoo keeps bragging about emptying their allowance.\"")));
        return frame(parts);
      }
      if (S.stage === "plan") {
        parts.push(el("p", null, L("지우: \"선물 뭐 할까? 엄마 어깨 아프다던데.\"", "Jiwoo: \"What should we get? Mom says their shoulders hurt.\"")));
        for (const g of GIFTS) opt(parts, `${g[1]} ${P(g[2])} (${won(g[3])})`, "gift", g[0], S.gift === g[0], () => { pick(g[0]); open(); });
        parts.push(el("p", null, L("돈은 어떻게 나눌까?", "How do we split it?")));
        for (const k in SPLITS) opt(parts, P(SPLITS[k][1]), "split", k, S.split === k, () => { split(k); open(); });
        if (S.gift !== "letter") opt(parts, (S.letter ? "☑ " : "☐ ") + L("손편지도 같이 넣기 (30분)", "Add a handwritten letter (30 min)"), "letter", "1", S.letter, () => { letter(!S.letter); open(); });
        if (S.gift && S.split) parts.push(el("p", null, L(`내 몫 ${won(mine())}. 우체국 창에서 부쳐요.`, `Your share: ${won(mine())}. Send it from the post office.`)));
        return frame(parts);
      }
      if (!msg) parts.push(el("p", null, S.stage === "sent" ? L("선물을 부쳤어요. 생일 저녁을 기다려요.", "Gift sent. Wait for Mom's birthday evening.") : L("엄마 생일은 4월 17일. 일주일 전쯤 지우가 연락해요.", "Mom's birthday is April 17. Jiwoo will text about a week before.")));
      frame(parts);
    }
    K.on("shopVisit", e => { if (e?.kind === "post_office") setTimeout(() => row(6), 60); });
    function row(tries = 0) {
      const dl = document.getElementById("shop"); if (!dl?.open) { if (tries > 0) setTimeout(() => row(tries - 1), 150); return; }
      dl.querySelector("#momgift-row")?.remove();
      if (S.stage !== "plan" || !S.gift || !S.split) return;
      const box = el("div", "fact"); box.id = "momgift-row";
      const b = btn(L(`🎂 엄마 생일 선물 부치기 (${won(mine())})`, `🎂 Send Mom's birthday gift (${won(mine())})`), () => { const r = send(); dl.close(); open(r?.broke ? L("돈이 모자라 못 부쳤다.", "Not enough money to send it.") : r?.late ? L("부쳤다. 생일보다 하루쯤 늦게 닿겠다.", "Sent. It'll arrive about a day late.") : L("부쳤다. 생일 전에 닿는다.", "Sent. It'll arrive before the birthday.")); });
      b.style.color = ""; box.append(b);
      const r = dl.querySelector(".row"); if (r) r.before(box); else dl.append(box);
    }
    K.momGift = { open, start, pick, split, letter, send, call, GIFTS, get state() { return S; } };
  });
})();
