/* campus-lostshift.js: 🧺 분실물 창구 하루 당번. '분실물 상자 지킴이'(lostkeeper)와 친한 사이(우정 2단계)가 되고 스무하루가 지나면, 지킴이가 "주인 없는 물건은 없어"라며 창구를 한 번 맡겨 본다. 한 번만.
   - 낮 10~18시 캠퍼스(W2 카드 단추도). 찾으러 온 사람 다섯. 지킴이가 적어 둔 장부 내용과 그 사람 말을 견주어 돌려줄지, 더 확인할지 고른다.
   - 다섯 중 둘은 잘못 알고 온 사람(진짜 주인은 따로 있음). 맞힌 만큼 우정 +4(넷 이상 +1, 다섯 +1 더), 가방에 분실물 상자 열쇠 복사본.
   이벤트 lostShift {step: ask|done, hits}  why "lostshift"
   API: KRPG.lostShift = {open(), offer(), solve(picks), CASES, state}  저장 "kaist.lostshift.v1"  끄기 ?lostshift=0, 시험 ?lostshiftany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lostshift=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.lostshift.v1", ANY = /[?&]lostshiftany=1\b/.test(location.search), WHO = "lostkeeper", CODE = "W2";
  // 물건, 장부, 찾으러 온 사람 말, 정답(1 돌려준다, 0 더 확인), 지킴이 한마디
  const CASES = [
    [["☂️", ["파란 우산", "A blue umbrella"]], ["손잡이 안쪽에 고양이 스티커. 우산살 하나 휨.", "Cat sticker inside the handle. One bent rib."], ["\"파란 우산이요. 손잡이 안쪽에 고양이 스티커 붙여 놨어요. 살 하나 휘었고요.\"", "\"A blue umbrella. I put a cat sticker inside the handle. One rib's bent.\""], 1, ["\"장부랑 두 군데나 맞아. 이건 주인 맞아.\"", "\"Two details match the ledger. That's the owner.\""]],
    [["👛", ["검은 지갑", "A black wallet"]], ["현금 없음. 영화표 두 장, 도서관 출입증.", "No cash. Two movie tickets, a library pass."], ["\"검은 지갑이요! 안에 현금 오만 원 들어 있었는데.\"", "\"A black wallet! There was fifty thousand won in it.\""], 0, ["\"현금은 처음부터 없었어. 검은 지갑을 다른 데서 잃어버린 사람일 거야. 학생지원팀에 물어보라고 하자.\"", "\"There was never any cash. They probably lost a different black wallet. Let's send them to student support.\""]],
    [["🎧", ["무선 이어폰 한 쪽", "One wireless earbud"]], ["왼쪽 한 쪽만. 케이스 없음, 실리콘 덮개 민트색.", "Left side only. No case, mint silicone cover."], ["\"왼쪽 하나만 잃어버렸어요. 민트색 덮개 씌운 거요.\"", "\"I lost just the left one. It has a mint cover.\""], 1, ["\"왼쪽, 민트색. 딱이네. 한 쪽만 찾는 사람은 표정이 다 똑같아.\"", "\"Left, mint. Exactly. People missing one earbud all have the same face.\""]],
    [["🥤", ["텀블러", "A tumbler"]], ["은색 스테인리스. 바닥에 '하루 물 2L' 메모.", "Silver stainless steel. A note on the bottom: '2L water a day.'"], ["\"흰색 플라스틱 텀블러 들어왔나요? 빨대 달린 거요.\"", "\"Did a white plastic tumbler come in? The one with a straw.\""], 0, ["\"이건 은색 스테인리스야. 흰 텀블러 들어오면 연락 준다고 하자.\"", "\"This one's silver steel. We'll call them if a white one comes in.\""]],
    [["🧮", ["공학용 계산기", "A scientific calculator"]], ["뒷면 이름 라벨 반쯤 지워짐. 켜 보니 마지막 계산이 3.14159.", "Name label on the back half rubbed off. Turned on, last result 3.14159."], ["\"계산기요. 뒷면 이름표가 반쯤 지워졌어요. 마지막에 원주율 계산했을 거예요.\"", "\"My calculator. The name label on the back is half gone. The last thing I did was pi.\""], 1, ["\"마지막 계산까지 아는 건 주인뿐이지. 잘 봤어.\"", "\"Only the owner knows the last calculation. Good eye.\""]]
  ];
  let S = { at: -1, done: false, hits: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = () => K.specials?.info?.(WHO)?.name || L("분실물 상자 지킴이", "the lost and found keeper"), emo = () => K.specials?.info?.(WHO)?.emoji || "🧺";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const active = () => S.at >= 0 && !S.done;
    const can = () => active() && ready() && onCampus() && (ANY || (h() >= 10 && h() < 18));
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && !I.lost_key) I.lost_key = { ic: "🗝️", n: ["분실물 상자 열쇠 복사본", "A copy of the lost-and-found key"], price: 0, buff: 10, d: [`지킴이가 맡긴 열쇠 복사본. 창구 하루 당번, 제대로 판단한 사람 ${S.hits}명. 들고 있으면 10분 동안 XP +10%.`, `A copy of the keeper's key. One day on the counter, ${S.hits} calls made right. Holding it gives +10% XP for 10 min.`] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"분실물 창구 하루만 같이 볼래? 장부랑 사람 말을 맞춰 보는 거야. 낮에 캠퍼스에서.\"", "\"Want to run the lost-and-found counter with me for a day? You match the ledger to what people say. Daytime, on campus.\""));
      K.emit("lostShift", { step: "ask" });
      return true;
    }
    function solve(picks) {
      if (!can() || !Array.isArray(picks) || picks.length !== CASES.length || picks.some(p => ![0, 1].includes(p))) return null;
      const hits = picks.filter((p, i) => p === CASES[i][3]).length;
      S.done = true; S.hits = hits; save();
      reg(); K.bag?.add?.("lost_key", 1);
      K.bonds?.add?.(WHO, 4 + (hits >= 4 ? 1 : 0) + (hits === 5 ? 1 : 0), "lostshift");
      K.rpg?.addXP?.(30 + hits * 8, L("분실물 창구 당번", "Lost-and-found shift"));
      K.emit("lostShift", { step: "done", hits });
      return { hits };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 21 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      return { ic: "🗝️", color: "#bcaaa4", t: L("분실물 창구 하루 당번", "A day on the lost-and-found counter"), m: L("낮 10~18시 캠퍼스", "Daytime 10:00-18:00 on campus"), go: can() ? () => open() : undefined, later: !can() };
    });
    let dialog = null, picks = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lostshift"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🧺 분실물 창구 당번", "🧺 Lost-and-found shift"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { picks = null; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L(`다섯 사람 중 ${S.hits}명을 제대로 판단했어요. 열쇠 복사본은 아직 가방에 있어요.`, `You judged ${S.hits} of five people right. The key copy is still in your bag.`))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("분실물 상자 지킴이와 더 친해지면 창구를 맡겨 볼지도 몰라요.", "Get closer to the lost and found keeper and they might let you run the counter."))); return fin(); }
      if (!can()) { parts.push(el("p", null, L("낮 10~18시에 캠퍼스에서 만나요.", "Meet on campus in the daytime, 10:00-18:00."))); return fin(); }
      picks = picks || [];
      const k = picks.length;
      if (k > 0) { const Q = CASES[k - 1], ok = picks[k - 1] === Q[3]; parts.push(el("p", "say", `${emo()} ${nm()}: ${ok ? "" : L("\"앗, 다시 보자.\" ", "\"Oops, look again.\" ")}${P(Q[4])}`)); }
      if (k < CASES.length) {
        const Q = CASES[k];
        parts.push(el("p", "sub", L(`찾으러 온 사람 ${k + 1}/${CASES.length}`, `Visitor ${k + 1}/${CASES.length}`)), el("p", null, `${Q[0][0]} ${P(Q[0][1])}. ${L("장부", "Ledger")}: ${P(Q[1])}`), el("p", "say", P(Q[2])));
        const opts = [[1, L("🤝 돌려준다", "🤝 Hand it over")], [0, L("🔎 더 확인한다", "🔎 Check further")]];
        (((k + S.at) % 2) ? opts.reverse() : opts).forEach(([v, x]) => { const b = btn(x, () => { picks = [...picks, v]; open(); }); b.dataset.give = v; parts.push(b); });
        return fin();
      }
      const ps = picks; picks = null; const r = solve(ps); if (!r) return open();
      const p = el("div"); p.id = "lostshift-done";
      p.append(el("p", "say", `${emo()} ${nm()}: ${r.hits === 5 ? L("\"다섯 다 맞았어. 주인 없는 물건은 없다니까. 이거 열쇠 복사본, 이제 너도 이 상자 사람이야.\"", "\"All five right. Told you nothing's truly ownerless. Here's a copy of the key. You belong to this box now too.\"") : L("\"헷갈리는 게 당연해. 물건은 말을 못 하니까. 그래도 오늘은 같이 봐서 좋았어. 열쇠 복사본, 너 가져.\"", "\"Of course it's confusing. Things can't talk. Still, it was good doing this together today. Take this key copy.\"")}`), el("p", "sub", L("분실물 상자 열쇠 복사본을 받았어요.", "You got a copy of the lost-and-found key.")));
      open(p);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !active()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#lostshift-card")?.remove();
      const box = el("div", "fact"); box.id = "lostshift-card";
      const b = el("button", null, L("🧺 분실물 창구 당번 서기", "🧺 Take the lost-and-found shift")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); rw.before(box);
    });
    K.lostShift = { open, offer, solve, CASES, get state() { return S; } };
  });
})();
