/* campus-menuprophecy.js: 🔮 이번엔 내가 예언. '학식 메뉴 예언가'(oracle)와 친한 사이(우정 2단계)가 되고 열사흘이 지나면, 예언가가 "늘 내가 예언했으니 이번엔 네가 해 봐"라며 지난 메뉴 기록을 내민다. 한 번만.
   - 점심 11~14시 캠퍼스(학생식당 N11 카드 단추도). 지난 메뉴 줄을 보고 다음 메뉴를 셋 가운데 고른다(규칙 찾기 셋, 점점 어려움).
   - 맞힌 만큼 예언가가 "오늘은 맞았네!" 하고 웃는다. 예언가 우정 +4(둘 이상 +1, 셋 +1 더), 가방에 예언 수첩 한 장.
   - 친구 스토리의 "네가 '오늘은 맞았네' 하고 웃어 줄 때가 제일 좋았어"를 뒤집는다.
   이벤트 menuProphecy {step: ask|done, hits}  why "menuprophecy"
   API: KRPG.menuProphecy = {open(), offer(), solve(picks), PUZZLES, state}  저장 "kaist.menuprophecy.v1"  끄기 ?menuprophecy=0, 시험 ?menuprophecyany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]menuprophecy=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.menuprophecy.v1", ANY = /[?&]menuprophecyany=1\b/.test(location.search), WHO = "oracle", CODE = "N11";
  const F = { curry: ["🍛", ["카레", "Curry"]], noodle: ["🍜", ["잔치국수", "Banquet noodles"]], katsu: ["🍖", ["돈가스", "Pork cutlet"]], bibim: ["🥗", ["비빔밥", "Bibimbap"]], fish: ["🐟", ["생선구이", "Grilled fish"]], soup: ["🍲", ["미역국", "Seaweed soup"]], tteok: ["🍢", ["떡볶이", "Tteokbokki"]] };
  // 퍼즐: 지난 줄, 고를 것 셋, 정답 번호, 예언가 설명
  const PUZZLES = [
    [["curry", "noodle", "katsu", "curry", "noodle"], ["katsu", "curry", "bibim"], 0, ["\"셋이 돌아가지. 카레, 국수, 돈가스. 쉬웠지?\"", "\"Three on rotation. Curry, noodles, cutlet. Easy, right?\""]],
    [["fish", "curry", "fish", "noodle", "fish", "katsu", "fish"], ["fish", "curry", "bibim"], 1, ["\"생선은 하루 걸러 나오고, 사이사이 셋이 돌아. 그러니 다음은 카레!\"", "\"Fish every other day, and the three rotate in between. So next is curry!\""]],
    [["soup", "bibim", "bibim", "tteok", "tteok", "tteok", "soup"], ["soup", "bibim", "tteok"], 1, ["\"하나, 둘, 셋씩 늘어나다가 다시 처음부터. 미역국 하나 나왔으니 비빔밥 둘째 바퀴야.\"", "\"One, two, three in a row, then back to the start. Soup came once, so bibimbap starts the next round.\""]]
  ];
  let S = { at: -1, done: false, hits: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = () => K.specials?.info?.(WHO)?.name || L("학식 메뉴 예언가", "the cafeteria menu oracle"), emo = () => K.specials?.info?.(WHO)?.emoji || "🔮";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const active = () => S.at >= 0 && !S.done;
    const can = () => active() && ready() && onCampus() && (ANY || (h() >= 11 && h() < 14));
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && !I.oracle_page) I.oracle_page = { ic: "🔮", n: ["예언 수첩 한 장", "A page from the prophecy notebook"], price: 0, buff: 10, d: [`예언가 수첩에 처음으로 남의 글씨. '오늘은 맞았네!' 동그라미 ${S.hits}개. 들고 있으면 10분 동안 XP +10%.`, `For the first time, someone else's handwriting in the oracle's notebook. 'Got it right today!' circled ${S.hits} times. Holding it gives +10% XP for 10 min.`] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"늘 내가 예언했잖아. 이번엔 네가 해 봐. 점심때 지난 메뉴 기록 보여 줄게.\"", "\"I'm always the one prophesying. Your turn. I'll show you past menus at lunch.\""));
      K.emit("menuProphecy", { step: "ask" });
      return true;
    }
    function solve(picks) {
      if (!can() || !Array.isArray(picks) || picks.length !== PUZZLES.length || picks.some(p => ![0, 1, 2].includes(p))) return null;
      const hits = picks.filter((p, i) => p === PUZZLES[i][2]).length;
      S.done = true; S.hits = hits; save();
      reg(); K.bag?.add?.("oracle_page", 1);
      K.bonds?.add?.(WHO, 4 + (hits >= 2 ? 1 : 0) + (hits === 3 ? 1 : 0), "menuprophecy");
      K.rpg?.addXP?.(30 + hits * 12, L("이번엔 내가 예언", "My turn to prophesy"));
      K.emit("menuProphecy", { step: "done", hits });
      return { hits };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 13 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      return { ic: "🔮", color: "#ab47bc", t: L("이번엔 내가 학식 예언", "My turn to predict the menu"), m: L("점심 11~14시 캠퍼스", "Lunch, 11:00-14:00 on campus"), go: can() ? () => open() : undefined, later: !can() };
    });
    let dialog = null, picks = null;
    const row = ids => ids.map(id => F[id][0]).join(" ");
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "menuprophecy"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🔮 이번엔 내가 예언", "🔮 My turn to prophesy"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { picks = null; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L(`세 예언 중 ${S.hits}개 적중. 예언가 수첩에 내 글씨가 남았어요.`, `${S.hits} of three prophecies came true. My handwriting is in the oracle's notebook.`))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("학식 예언가와 더 친해지면 예언 비결을 알려 줄지도 몰라요.", "Get closer to the menu oracle and they might share their secret."))); return fin(); }
      if (!can()) { parts.push(el("p", null, L("점심 11~14시에 캠퍼스에서 만나요.", "Meet on campus at lunch, 11:00-14:00."))); return fin(); }
      picks = picks || [];
      const k = picks.length;
      if (k > 0) { const Q = PUZZLES[k - 1], ok = picks[k - 1] === Q[2]; parts.push(el("p", "say", `${emo()} ${nm()}: ${ok ? L("\"오늘은 맞았네!\" ", "\"Got it right today!\" ") : L("\"아깝다! \" ", "\"So close!\" ")}${P(Q[3])}`)); }
      if (k < PUZZLES.length) {
        const Q = PUZZLES[k];
        parts.push(el("p", "sub", L(`예언 ${k + 1}/${PUZZLES.length}`, `Prophecy ${k + 1}/${PUZZLES.length}`)), el("p", null, L("지난 메뉴:", "Past menus:")), el("p", "say", `${row(Q[0])} ❓`));
        const leg = el("p", "sub"); leg.textContent = [...new Set(Q[0].concat(Q[1]))].map(id => `${F[id][0]} ${P(F[id][1])}`).join(", "); parts.push(leg);
        const sh = (k + S.at + 1) % 3; [0, 1, 2].map(j => (j + sh) % 3).forEach(i => { const id = Q[1][i]; const b = btn(`${F[id][0]} ${P(F[id][1])}`, () => { picks = [...picks, i]; open(); }); b.dataset.pick = i; parts.push(b); });
        return fin();
      }
      const ps = picks; picks = null; const r = solve(ps); if (!r) return open();
      const p = el("div"); p.id = "menuprophecy-done";
      p.append(el("p", "say", `${emo()} ${nm()}: ${r.hits === 3 ? L("\"셋 다 적중이라니. 너 나보다 잘한다. 이 수첩에 네 글씨 남겨 줘.\"", "\"All three right? You're better than me. Leave your handwriting in this notebook.\"") : L("\"예언은 틀리는 게 반이야. 근데 같이 맞히니까 반이 넘네.\"", "\"Half of prophecy is getting it wrong. But together we got more than half.\"")}`), el("p", "sub", L("예언 수첩 한 장을 받았어요.", "You got a page from the prophecy notebook.")));
      open(p);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !active()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#menuprophecy-card")?.remove();
      const box = el("div", "fact"); box.id = "menuprophecy-card";
      const b = el("button", null, L("🔮 이번엔 내가 학식 예언", "🔮 My turn to predict the menu")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); rw.before(box);
    });
    K.menuProphecy = { open, offer, solve, PUZZLES, get state() { return S; } };
  });
})();
