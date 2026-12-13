/* campus-returnslip.js: 📮 책 속에 두고 간 것. '반납함 지기'(returner)와 친한 사이(우정 2단계)가 되고 열이레가 지나면, "반납함에 들어오는 책마다 누군가의 시간이 묻어 있어"라던 지기가 책 사이에서 나온 물건 넷을 보여 준다. 한 번만.
   - 아침 6~10시 학술문화관(E9) 카드 단추나 목표판. 물건마다 단서 둘(하나는 헷갈리게)을 보고 대출 카드의 네 사람 중 주인을 고른다.
   - 맞힌 만큼 지기가 '돌려줄 곳' 쪽지를 붙인다. 우정 +4(셋 이상 +1, 넷 +1 더), 가방에 오래된 대출 카드.
   이벤트 returnSlip {step: ask|done, hits}  why "returnslip"
   API: KRPG.returnSlip = {open(), offer(), solve(picks), ITEMS, WHO_LIST, state}  저장 "kaist.returnslip.v1"  끄기 ?returnslip=0, 시험 ?returnslipany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]returnslip=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.returnslip.v1", ANY = /[?&]returnslipany=1\b/.test(location.search), WHO = "returner", CODE = "E9";
  const WHO_LIST = [
    ["⚙️", ["기계과 3학년, 늘 새벽에 반납", "Mech. eng. junior, always returns at dawn"]],
    ["✒️", ["문예 동아리 신입, 시를 쓴다", "New member of the writing club, writes poems"]],
    ["🍳", ["다음 학기 자취를 준비하는 기숙사생", "Dorm student getting ready to live alone next term"]],
    ["🌏", ["한국어를 배우는 교환학생", "Exchange student learning Korean"]]
  ];
  // 물건: 이모지, 이름, 나온 책, 단서, 주인 번호, 지기의 말
  const ITEMS = [
    ["🧾", ["마트 영수증", "A grocery receipt"], ["열역학 교재", "a thermodynamics textbook"], ["양파, 간장, 작은 냄비. 뒷면엔 공식이 빼곡하다. 찍힌 시각은 새벽 5시 12분, 24시 마트.", "Onions, soy sauce, a small pot. The back is crammed with formulas. Printed at 5:12 a.m., a 24-hour store."], 0, ["\"장바구니만 보면 자취생 같지? 근데 새벽 다섯 시에 공식 푸는 사람은 하나뿐이야.\"", "\"The groceries say future solo-liver, right? But only one person does formulas at 5 a.m.\""]],
    ["🍂", ["말린 은행잎", "A pressed ginkgo leaf"], ["시집", "a poetry book"], ["시집 사이에 끼워져 있었다. 잎에 연필로 '가을'이라고 세 번, 점점 반듯해지는 글씨.", "Tucked in a poetry book. On the leaf, 'autumn' written in Korean three times, each one neater."], 3, ["\"시집이라 시인인 줄 알았지. 근데 같은 낱말을 세 번 연습한 글씨야.\"", "\"A poetry book, so you'd guess the poet. But it's the same word practiced three times.\""]],
    ["🎫", ["시내버스 승차권", "A city bus ticket"], ["대전 여행 안내서", "a Daejeon travel guide"], ["여행 안내서에서 나왔다. 뒷면에 '창밖으로 갑천이 접혀 들어온다' 한 줄.", "Found in a travel guide. On the back, one line: 'Gapcheon folds itself into the window.'"], 1, ["\"여행 책이라 교환학생 같지만, 이런 문장은 시 쓰는 사람 거야.\"", "\"A travel book suggests the exchange student, but a line like that belongs to a poet.\""]],
    ["📝", ["반찬 가게 쿠폰", "A side-dish shop coupon"], ["영어 회화책", "an English conversation book"], ["도장 아홉 개. 뒷면에 '이사 가면 살 것: 밥솥, 수저 두 벌, 빨래 건조대'.", "Nine stamps. On the back: 'Buy after moving: rice cooker, two sets of spoons, drying rack.'"], 2, ["\"회화책에 있었지만 이건 이삿짐 목록이야. 다음 학기에 나가는 그 친구.\"", "\"It was in a conversation book, but that's a moving list. The one leaving next term.\""]]
  ];
  let S = { at: -1, done: false, hits: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = () => K.specials?.info?.(WHO)?.name || L("반납함 지기", "the book drop keeper"), emo = () => K.specials?.info?.(WHO)?.emoji || "📚";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const active = () => S.at >= 0 && !S.done;
    const can = () => active() && ready() && onCampus() && (ANY || (h() >= 6 && h() < 10));
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && !I.ret_card) I.ret_card = { ic: "📇", n: ["오래된 대출 카드", "An old library checkout card"], price: 0, buff: 10, d: [`반납함 지기가 준 옛 대출 카드. 마지막 줄에 내 이름, 반납 도장 ${S.hits}개. 들고 있으면 10분 동안 XP +10%.`, `An old checkout card from the book drop keeper. My name on the last line, ${S.hits} return stamps. Holding it gives +10% XP for 10 min.`] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"반납함에서 책 말고 다른 것도 나왔어. 아침에 학술문화관으로 와. 주인 찾는 거 도와줘.\"", "\"Things besides books came out of the drop. Come to the library in the morning and help me find the owners.\""));
      K.emit("returnSlip", { step: "ask" });
      return true;
    }
    function solve(picks) {
      if (!can() || !Array.isArray(picks) || picks.length !== ITEMS.length || picks.some(p => ![0, 1, 2, 3].includes(p))) return null;
      const hits = picks.filter((p, i) => p === ITEMS[i][4]).length;
      S.done = true; S.hits = hits; save();
      reg(); K.bag?.add?.("ret_card", 1);
      K.bonds?.add?.(WHO, 4 + (hits >= 3 ? 1 : 0) + (hits === 4 ? 1 : 0), "returnslip");
      K.rpg?.addXP?.(30 + hits * 10, L("책 속에 두고 간 것", "Left between the pages"));
      K.emit("returnSlip", { step: "done", hits });
      return { hits };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 17 || h() < 9 || h() >= 22)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      return { ic: "📮", color: "#29b6f6", t: L("책 속 물건 주인 찾기", "Find who left things in the books"), m: L("아침 6~10시, 학술문화관", "Morning 6:00-10:00, library"), go: can() ? () => open() : undefined, later: !can() };
    });
    let dialog = null, picks = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "returnslip"; document.body.append(dialog); }
      const parts = [el("h2", null, L("📮 책 속에 두고 간 것", "📮 Left between the pages"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { picks = null; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L(`네 물건 중 ${S.hits}개의 주인을 찾았어요. 반납함 옆 상자에 쪽지가 붙어 있어요.`, `Found the owners of ${S.hits} of the four things. The notes are on the box by the book drop.`))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("반납함 지기와 더 친해지면 도움을 청할지도 몰라요.", "Get closer to the book drop keeper and they might ask for help."))); return fin(); }
      if (!can()) { parts.push(el("p", null, L("아침 6~10시에 캠퍼스에서 만나요.", "Meet on campus in the morning, 6:00-10:00."))); return fin(); }
      picks = picks || [];
      const k = picks.length;
      if (k > 0) { const Q = ITEMS[k - 1], ok = picks[k - 1] === Q[4]; parts.push(el("p", "say", `${emo()} ${nm()}: ${ok ? L("\"맞아, 그 사람이야.\" ", "\"Yes, that's them.\" ") : L("\"음, 아닌 것 같아.\" ", "\"Hmm, I don't think so.\" ")}${P(Q[5])}`)); }
      if (k < ITEMS.length) {
        const Q = ITEMS[k];
        parts.push(el("p", "sub", L(`물건 ${k + 1}/${ITEMS.length}`, `Item ${k + 1}/${ITEMS.length}`)), el("p", null, `${Q[0]} ${P(Q[1])}, ${L(`${P(Q[2])}에서`, `from ${P(Q[2])}`)}`), el("p", "say", P(Q[3])), el("p", "sub", L("대출 카드의 네 사람 중 누구 걸까요?", "Which of the four on the checkout cards does it belong to?")));
        const sh = (k * 3 + S.at + 1) % 4;
        [0, 1, 2, 3].map(j => (j + sh) % 4).forEach(i => { const w = WHO_LIST[i]; const b = btn(`${w[0]} ${P(w[1])}`, () => { picks = [...picks, i]; open(); }); b.dataset.who = i; parts.push(b); });
        return fin();
      }
      const ps = picks; picks = null; const r = solve(ps); if (!r) return open();
      const p = el("div"); p.id = "returnslip-done";
      p.append(el("p", "say", `${emo()} ${nm()}: ${r.hits === 4 ? L("\"넷 다 찾았네. 책은 반납됐는데 시간은 이제야 다 돌아가는 기분이야. 이거, 옛날 대출 카드. 마지막 줄에 네 이름 써 뒀어.\"", "\"All four. The books came back, but it feels like the time is only now going home. Here, an old checkout card. I wrote your name on the last line.\"") : L("\"다 못 찾아도 괜찮아. 남은 건 반납함 옆에 두면 언젠가 찾으러 와. 이거 옛날 대출 카드, 너 줄게.\"", "\"It's fine if we missed some. Leave the rest by the drop and they'll come someday. This old checkout card is for you.\"")}`), el("p", "sub", L("오래된 대출 카드를 받았어요.", "You got an old library checkout card.")));
      open(p);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !active()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#returnslip-card")?.remove();
      const box = el("div", "fact"); box.id = "returnslip-card";
      const b = el("button", null, L("📮 책 속 물건 주인 찾기", "📮 Find who left things in the books")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); rw.before(box);
    });
    K.returnSlip = { open, offer, solve, ITEMS, WHO_LIST, get state() { return S; } };
  });
})();
