/* campus-buswallet.js: 👛 버스에 두고 내린 지갑. 시내버스(지하철, 타슈 말고)에서 내릴 때 가끔(여드레에 한 번쯤) 옆자리에서 지갑을 줍는다.
   - 지갑 속 단서 둘(영수증, 회원증 등)로 주인이 사는 동네를 짐작한다. 주인과 단서는 모두 지어낸 것.
   - 돌려주는 법 셋: 기사님께 맡기기(바로 끝, XP 10), 내린 동네 지구대에 맡기기(바로 끝, XP 15), 직접 찾아 주기(동네 셋 가운데 골라 그 동네(260m)에 가서 열기).
     맞는 동네면 주인을 만나 사례금(10,000원)을 받거나 사양한다. 틀린 동네면 "여기 아닌 것 같다", 다시 고를 수 있다(이틀 안).
   이벤트 walletFound {owner}, walletReturned {owner, how, tries, took}
   API: KRPG.busWallet = {open(), found(owner), hand(how), guess(hood), meet(take), cur, state}  저장 "kaist.buswallet.v1"  끄기 ?buswallet=0, 시험 ?walletany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]buswallet=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.buswallet.v1", ANY = /[?&]walletany=1\b/.test(location.search), REWARD = 10000;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // id, 주인, 사는 동네, 단서 둘, 헷갈리는 동네 둘, 만났을 때 한마디
  const OWNERS = [
    ["teacher", ["은퇴한 수학 선생님", "a retired math teacher"], "yongjeon-gayang", [["남간정사 해설 봉사자 명찰", "A volunteer guide badge for Namganjeongsa pavilion"], ["복합터미널 상가 약국 영수증", "A pharmacy receipt from the Complex Terminal arcade"]], ["noeun", "junggu-south"], ["\"손주 사진이 들어 있어서 밤새 잠을 못 잤어요. 고마워요, 학생.\"", "\"My grandkids' photo was in there. I couldn't sleep all night. Thank you, young one.\""]],
    ["nurse", ["새내기 간호사", "a first-year nurse"], "dunsan-tanbang", [["정부청사역 앞 병원 직원 출입증", "A staff pass for a hospital by Government Complex Station"], ["실내 빙상장 회원권", "An indoor ice rink membership card"]], ["wolpyeong-galma", "station-market"], ["\"야간 근무 끝나고 졸다가 흘렸나 봐요. 출입증 없으면 큰일 날 뻔했어요.\"", "\"I must have dozed off after the night shift. I'd have been in trouble without that pass.\""]],
    ["student", ["고3 수험생", "a high school senior"], "noeun", [["월드컵경기장역 앞 수학학원 수강증", "A math academy class card from by World Cup Stadium Station"], ["농수산물 시장 떡볶이 도장 쿠폰(아홉 칸 찍힘)", "A tteokbokki stamp card from the produce market (nine stamps)"]], ["doan-gwanjeo", "yuseong-center"], ["\"쿠폰 한 칸만 더 찍으면 공짜였는데! 진짜 감사합니다.\"", "\"One more stamp and it'd be free! Thank you so much.\""]],
    ["courier", ["택배 기사님", "a delivery driver"], "daedeok-songchon", [["계족산 아래 택배 영업소 작업표", "A work sheet from a delivery depot below Gyejoksan"], ["계족산 황톳길 기념 엽서", "A souvenir postcard from the Gyejoksan clay trail"]], ["dunsan-tanbang", "gwanpyeong-jeonmin"], ["\"하루 종일 남의 물건 찾아 주다가 내 걸 잃어버렸네. 허허.\"", "\"Spent all day delivering other people's things and lost my own. Ha.\""]],
    ["florist", ["꽃집 사장님", "a florist"], "station-market", [["중앙시장 꽃 도매 영수증", "A wholesale flower receipt from Jungang Market"], ["기차역 물품 보관함 영수증", "A train station locker receipt"]], ["daeheung-eunhaeng-seonhwa", "junggu-south"], ["\"새벽 시장 다녀오는 길이었어요. 이거 들고 가요, 오늘 들어온 프리지어.\"", "\"I was coming back from the dawn market. Take these, freesias that came in today.\""]]
  ];
  const byId = id => OWNERS.find(o => o[0] === id);
  let S = { cur: null, last: -99, n: 0, found: 0, kept: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const pname = id => K.transit?.nameOf?.(id) || id;
    const nearHood = id => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };

    function found(owner) {
      if (S.cur) return null;
      const o = byId(owner) || OWNERS[mix(d() + ":wallet") % OWNERS.length];
      const choices = [o[2], ...o[4]].sort((a, b) => mix(d() + a) - mix(d() + b));
      S.cur = { owner: o[0], choices, guess: null, tries: 0, day: d(), until: d() + 2 }; S.last = d(); S.found++; save();
      K.toast?.(L("👛 옆자리에 지갑이 떨어져 있다. 주인은 벌써 내린 것 같다.", "👛 There's a wallet on the next seat. Its owner must have gotten off already."), true);
      K.emit("walletFound", { owner: o[0] });
      return S.cur;
    }
    K.on("busRide", e => {
      if (!e || e.mode === "subway" || e.mode === "bike" || e.mode === "taxi" || S.cur) return;
      if (!ANY && (d() - S.last < 8 || mix(d() + ":walletroll") % 4 !== 0)) return;
      setTimeout(() => found(), 600);
    });
    function finish(how, took) {
      const c = S.cur, o = byId(c.owner);
      S.cur = null; S.n++; if (how === "self" && !took) S.kept++; save();
      K.rpg?.addXP?.(how === "driver" ? 10 : how === "police" ? 15 : 40, L("지갑 돌려주기", "Returned a wallet"));
      K.emit("walletReturned", { owner: o[0], how, tries: c.tries, took: !!took });
    }
    function hand(how) {
      if (!S.cur || S.cur.guess || (how !== "driver" && how !== "police")) return null;
      finish(how); return { how };
    }
    function guess(hood) {
      const c = S.cur; if (!c || c.guess || !c.choices.includes(hood)) return null;
      if (!nearHood(hood)) return { ok: false, why: "far" };
      c.tries++;
      if (hood !== byId(c.owner)[2]) { save(); return { ok: false, why: "wrong" }; }
      c.guess = hood; save(); return { ok: true };
    }
    function meet(take) {
      const c = S.cur; if (!c || !c.guess) return null;
      if (take && K.wallet) K.wallet.earn(REWARD, L("지갑 사례금", "Reward for a wallet"));
      if (!take) { K.life?.add?.("fun", 10); }
      finish("self", take); return { took: !!take };
    }
    let lastT = -1;
    K.onFrame?.(() => { const t = d(); if (t === lastT) return; lastT = t; const c = S.cur; if (c && !c.guess && d() > c.until) { S.cur = null; save(); K.toast?.(L("👛 주인을 못 찾은 지갑은 가까운 지구대에 맡겼다.", "👛 You left the unclaimed wallet at the nearest police box."), true); K.emit("walletReturned", { owner: c.owner, how: "late", tries: c.tries, took: false }); } });

    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null;
      return { ic: "👛", color: "#e9c46a", t: L("버스에서 주운 지갑", "The wallet from the bus"), m: c.guess ? L("주인에게 건네기", "Hand it to the owner") : L(`단서를 보고 주인 동네 찾기, ${Math.max(0, c.until - d())}일 안`, `Use the clues to find the owner's neighborhood, within ${Math.max(0, c.until - d())} day(s)`), go: () => open() };
    });

    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "buswallet"; document.body.append(dialog); }
      const parts = [el("h2", null, L("👛 버스에서 주운 지갑", "👛 The wallet from the bus"))], c = S.cur;
      const done = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return done(); }
      if (!c) { parts.push(el("p", null, L(`버스에서 주운 지갑 ${S.found}개, 직접 찾아 준 것 ${S.n}개 가운데 사례금 사양 ${S.kept}번`, `Wallets found on buses: ${S.found}. Returned: ${S.n}. Rewards politely declined: ${S.kept}`))); return done(); }
      const o = byId(c.owner);
      if (c.guess) {
        parts.push(el("p", null, L(`${pname(c.guess)}에서 주인을 찾았다. ${P(o[1])}였다.`, `Found the owner in ${pname(c.guess)}: ${P(o[1])}.`)), el("p", "say", P(o[5])), el("p", "sub", L(`주인이 사례금 ${REWARD.toLocaleString()}원을 내민다.`, `The owner holds out ${REWARD.toLocaleString()} won as thanks.`)));
        const fin = (take) => { meet(take); const p = el("div"); p.id = "buswallet-done"; p.append(el("p", "say", take ? L("\"그래야 내 마음이 편해요.\" 고맙게 받았다.", "\"It puts my mind at ease.\" You accepted it gratefully.") : L("\"그럼 다음에 동네 오면 꼭 들러요.\" 손을 꼭 잡아 주었다.", "\"Then stop by next time you're in the area.\" They squeezed your hand."))); open(p); };
        const a = btn(L("💵 고맙게 받기", "💵 Accept it"), () => fin(true)); a.dataset.take = "1";
        const b = btn(L("🙏 사양하기", "🙏 Politely decline"), () => fin(false)); b.dataset.take = "0";
        parts.push(a, b); return done();
      }
      parts.push(el("p", null, L("지갑 안에 신분증은 없다. 대신 이런 게 들어 있다.", "No ID inside. But there's this:")));
      for (const cl of o[3]) parts.push(el("p", "say", "• " + P(cl)));
      parts.push(el("p", "sub", L("주인이 사는 동네로 가서 열면 찾아 줄 수 있어요. 아니면 바로 맡겨요.", "Open this in the owner's neighborhood to find them. Or hand it in now.")));
      for (const hd of c.choices) { const b = btn(`🏘️ ${pname(hd)}`, () => { const r = guess(hd); if (!r) return; if (r.ok) return open(); open(el("p", "say", r.why === "far" ? L(`${pname(hd)}에 가서 열어야 해요.`, `You need to be in ${pname(hd)}.`) : L("동네 가게 몇 군데 물어봤는데 다들 모르는 얼굴이래요. 여기 아닌 것 같다.", "You asked around a few shops. Nobody knows the face. Probably not here."))); }); b.dataset.hood = hd; parts.push(b); }
      const dr = btn(L("🚌 기사님께 맡기기", "🚌 Give it to the bus driver"), () => { hand("driver"); const p = el("p", "say", L("기사님이 차고지 분실물 센터로 보내 주신단다.", "The driver will send it to the depot's lost and found.")); p.id = "buswallet-done"; open(p); }); dr.dataset.hand = "driver";
      const po = btn(L("🚓 지구대에 맡기기", "🚓 Take it to a police box"), () => { hand("police"); const p = el("p", "say", L("경찰관이 습득물 서류를 같이 써 주었다.", "An officer filled out the found-property form with you.")); p.id = "buswallet-done"; open(p); }); po.dataset.hand = "police";
      parts.push(el("p", "sub", L("바로 맡기기", "Hand it in now")), dr, po);
      done();
    }
    K.busWallet = { open, found, hand, guess, meet, OWNERS, get cur() { return S.cur; }, get state() { return S; } };
  });
})();
