/* campus-blood.js: 🩸 헌혈. 헌혈의 집(둔산 탄방, 대흥 은행 선화 동네 260m, 9~18시)이나 2주에 이틀 학생회관 #1(W2) 앞에 오는 헌혈 버스(10~17시)에서 한다.
   - 전혈(다음까지 56일, 15분)이나 혈장(14일, 40분)을 고르고 문진 세 가지에 답한다. 잠(기운 35 이상), 끼니(배부름 35 이상), 최근 해외여행.
   - 솔직하게 "아니요"라고 하면 오늘은 돌아가라고 한다(다음에 오라는 쪽지, XP 10). 거짓으로 "예"라고 하면 헌혈은 되지만 어지러워 30분 누워 있는다(기운 -30, 보상 XP 없음).
   - 끝나면 헌혈증(가방)과 기념품 하나: 편의점 상품권 5천 원, 영화 관람권(가방), 기부(XP +20). 친구와 같이 가면 우정 +3.
   이벤트 blood {kind, where, gift, mate, honest, n}, bloodSkip {why}
   API: KRPG.blood = {open(), canNow(), donate(kind, answers, mate), gift(id), busToday(), busOn(day), state}  저장 "kaist.blood.v1"  끄기 ?blood=0, 시험 ?bloodany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]blood=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.blood.v1", ANY = /[?&]bloodany=1\b/.test(location.search);
  const CENTERS = ["dunsan-tanbang", "daeheung-eunhaeng-seonhwa"], BUS_B = "W2";
  const KIND = { whole: [56, 15, ["전혈", "Whole blood"]], plasma: [14, 40, ["혈장", "Plasma"]] };
  const QS = [
    ["sleep", ["어젯밤 충분히 잤나요?", "Did you sleep enough last night?"]],
    ["meal", ["최근 네 시간 안에 밥을 먹었나요?", "Have you eaten in the last four hours?"]],
    ["abroad", ["최근 한 달 동안 국내에만 있었나요?", "Have you been in the country all of the past month?"]]
  ];
  const GIFTS = { store: ["🏪", ["편의점 상품권 5천 원", "5,000 won convenience store voucher"]], movie: ["🎬", ["영화 관람권", "Movie ticket"]], give: ["💝", ["기념품 대신 기부", "Donate instead of a gift"]] };
  let S = { last: -999, lastKind: null, n: 0, skips: 0, pending: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const need = k => K.life?.need?.(k) ?? 60;
    const reg = () => {
      if (!K.bag?.ITEMS) return;
      K.bag.ITEMS.blood_card ||= { ic: "🩸", n: ["헌혈증", "Blood donation card"], price: 0, d: ["헌혈하고 받은 증서. 누군가에게 힘이 된다.", "Proof you donated blood. It may help someone someday."] };
      K.bag.ITEMS.movie_ticket ||= { ic: "🎬", n: ["영화 관람권", "Movie ticket"], price: 0, d: ["헌혈 기념품으로 받은 영화 관람권. 친구에게 주면 좋아한다.", "A movie ticket from donating blood. Friends love getting one."] };
    };
    setTimeout(reg, 0);
    const busOn = dd => dd % 14 === 3 || dd % 14 === 4, busToday = () => ANY || busOn(d());
    const near = id => { const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const atCenter = () => ANY ? CENTERS[0] : CENTERS.find(near) || null;
    const where = () => { const c = atCenter(); if (c && (ANY || (h() >= 9 && h() < 18))) return c; return null; };
    const wait = () => { const k = S.lastKind ? KIND[S.lastKind][0] : 0; return Math.max(0, S.last + k - d()); };
    const truth = { sleep: () => need("energy") >= 35, meal: () => need("hunger") >= 35, abroad: () => true };
    function canNow(w) { return !!(w || where()) && wait() === 0 && !S.pending; }
    // answers: {sleep:true/false,...} 플레이어가 고른 답
    function donate(kind, answers, mate, w) {
      w = w || where(); const K0 = KIND[kind];
      if (!K0 || !canNow(w)) return null;
      answers = answers || {};
      const said = QS.map(q => q[0]).filter(k => answers[k] === false);
      if (said.length) { S.skips++; save(); K.rpg?.addXP?.(10, L("솔직한 문진", "Honest screening")); K.emit("bloodSkip", { why: said[0] }); return { skip: said[0] }; }
      const lied = QS.map(q => q[0]).filter(k => answers[k] !== false && !truth[k]());
      if (mate && !friends().includes(mate)) mate = null;
      S.last = d(); S.lastKind = kind; S.n++; S.pending = { kind, where: w, mate: mate || null, honest: !lied.length };
      save();
      K.clock?.advance?.(K0[1] + (lied.length ? 30 : 0));
      K.life?.add?.("energy", lied.length ? -30 : -10);
      reg(); K.bag?.add?.("blood_card", 1);
      return { ok: true, lied, n: S.n };
    }
    function gift(id) {
      const p = S.pending; if (!p || !GIFTS[id]) return null;
      S.pending = null; save();
      if (id === "store") K.wallet?.earn?.(5000, L("헌혈 기념품", "Donation gift"));
      if (id === "movie") { reg(); K.bag?.add?.("movie_ticket", 1); }
      if (p.honest) K.rpg?.addXP?.(40 + (id === "give" ? 20 : 0), L("헌혈", "Blood donation"));
      if (p.mate) K.bonds?.add?.(p.mate, 3, "blood");
      K.life?.add?.("social", p.mate ? 10 : 0);
      const res = { kind: p.kind, where: p.where, gift: id, mate: p.mate, honest: p.honest, n: S.n };
      K.emit("blood", res);
      return res;
    }
    let dialog = null, kind = "whole", mate = null, ans = {}, busMode = false;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "blood"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const placeName = w => w === BUS_B ? L("학생회관 앞 헌혈 버스", "Blood bus by the Student Union") : L(`헌혈의 집. 동네: ${K.transit?.nameOf?.(w) || w}`, `Blood center. Area: ${K.transit?.nameOf?.(w) || w}`);
    function open(last, bus) {
      if (bus != null) busMode = bus;
      const w = busMode ? BUS_B : where();
      const parts = [el("h2", null, L("🩸 헌혈", "🩸 Give blood"))];
      if (last) parts.push(last);
      if (S.pending) {
        parts.push(el("p", null, S.pending.honest ? L("헌혈을 마쳤다. 팔에 반창고, 손에는 주스.", "Done. A bandage on your arm and juice in your hand.") : L("일어나다가 핑 돌았다. 간호사가 30분 누워 있으라고 했다. 다음엔 잘 자고 먹고 오자.", "You got dizzy standing up and had to lie down for 30 minutes. Sleep and eat first next time.")));
        parts.push(el("p", "sub", L("기념품을 하나 골라요.", "Pick a thank-you gift.")));
        for (const [id, G] of Object.entries(GIFTS)) { const b = btn(`${G[0]} ${P(G[1])}`, () => { const r = gift(id); if (!r) return; const p = el("p", "say", L(`헌혈 ${r.n}번째. 고마워요!`, `Donation #${r.n}. Thank you!`)); p.id = "blood-done"; if (r.mate) p.textContent += " " + L(`${nm(r.mate)}: "다음에도 같이 오자."`, `${nm(r.mate)}: "Let's come together again."`); open(p); }); b.dataset.gift = id; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b); }
      } else if (!w) parts.push(el("p", null, L("둔산 탄방이나 은행동 헌혈의 집(9~18시)에서 열어요. 2주에 이틀은 학생회관 앞에 헌혈 버스가 와요.", "Open this at a blood center in Dunsan-Tanbang or Eunhaeng-dong (9:00-18:00). Every two weeks a blood bus parks by the Student Union for two days.")));
      else if (wait() > 0) parts.push(el("p", null, L(`다음 헌혈까지 ${wait()}일 남았어요. (헌혈 ${S.n}번)`, `${wait()} days until you can donate again. (${S.n} donations)`)));
      else {
        parts.push(el("p", "sub", placeName(w)), el("p", "sub", L(`지금까지 헌혈 ${S.n}번`, `Donations so far: ${S.n}`)));
        const kr = el("div"); kr.style.cssText = "display:flex;gap:4px;flex-wrap:wrap";
        for (const [id, k] of Object.entries(KIND)) { const b = btn(`${kind === id ? "✅ " : ""}${P(k[2])} (${L(`다음까지 ${k[0]}일`, `${k[0]}-day gap`)})`, () => { kind = id; open(); }); b.dataset.kind = id; kr.append(b); }
        parts.push(kr);
        parts.push(el("p", "sub", L("문진표", "Screening questions")));
        for (const [k, q] of QS) {
          const row = el("div"); row.style.cssText = "display:flex;align-items:center;gap:6px;margin:3px 0";
          row.append(el("span", null, P(q)));
          for (const v of [true, false]) { const b = btn(`${ans[k] === v ? "✅ " : ""}${v ? L("예", "Yes") : L("아니요", "No")}`, () => { ans[k] = v; open(); }); b.dataset.q = k; b.dataset.v = v ? "1" : "0"; row.append(b); }
          parts.push(row);
        }
        const fs = friends();
        if (fs.length) {
          const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;margin-top:4px";
          for (const id of fs.slice(0, 6)) { const b = btn(`${mate === id ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; fb.append(b); }
          parts.push(fb);
        }
        const all = QS.every(q => ans[q[0]] != null);
        const go = btn(L("🩸 접수하기", "🩸 Check in"), () => {
          if (!all) return K.toast?.(L("문진표를 다 채워 주세요.", "Please answer every question."));
          const r = donate(kind, ans, mate, w); ans = {}; mate = null;
          if (!r) return;
          if (r.skip) { const p = el("p", "say", L("간호사: \"솔직하게 말해 줘서 고마워요. 오늘은 쉬고 다음에 와요.\"", "Nurse: \"Thanks for being honest. Rest today and come back another time.\"")); p.id = "blood-skip"; return open(p); }
          open();
        });
        go.dataset.go = "1"; go.style.marginTop = "6px"; parts.push(go);
      }
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== BUS_B || !busToday() || (!ANY && (h() < 10 || h() >= 17))) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#blood-card")?.remove();
      const box = el("div", "fact"); box.id = "blood-card";
      const b = btn(L("🩸 헌혈 버스 왔어요", "🩸 The blood bus is here"), () => { K.closeCard?.(); open(null, true); }); b.style.color = ""; box.append(b); row.before(box);
    });
    K.blood = { open: (last, bus) => open(last, bus ?? false), canNow, donate, gift, busToday, busOn, wait, get state() { return S; } };
  });
})();
