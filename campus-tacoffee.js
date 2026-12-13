/* campus-tacoffee.js: 📝 조교 선배의 커피. '조교 선배'(ta)와 친한 사이(우정 2단계)가 되고 열여드레가 지나면, 선배가 "커피는 이제 내가 살게"라던 약속대로 쿠폰 도장판을 내민다. 한 번만.
   - 이레에 한 잔, 평일 13~17시 캠퍼스에서 선배가 커피를 산다. 이번엔 선배가 고민을 털어놓는 쪽(채점, 실험, 논문, 진로). 대답 셋 가운데 고르면 도장 하나.
     잘 들어 준 대답이면 우정 +2, 아니면 +1.
   - 도장 넷이면 선배가 학위 논문 심사를 통과했다며 꽉 찬 도장판을 준다(가방, 선물 가능). 잘 들어 준 대답이 셋 이상이면 우정 +3 더.
   이벤트 taCoffee {step: ask|cup|done, n, good}  why "tacoffee"
   API: KRPG.taCoffee = {open(), offer(), cup(answer), topic(), state}  저장 "kaist.tacoffee.v1"  끄기 ?tacoffee=0, 시험 ?tacoffeeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]tacoffee=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.tacoffee.v1", ANY = /[?&]tacoffeeany=1\b/.test(location.search), WHO = "ta";
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 고민 넷(순서대로): 선배 말, 대답 셋 [말, 잘 들어 줌?], 선배 대꾸
  const TALKS = [
    [["\"채점하다가 백 장째에 똑같은 실수를 봤어. 내가 설명을 못 한 걸까?\"", "\"Grading, I saw the same mistake on the hundredth sheet. Did I explain it badly?\""],
      [[["\"백 장을 다 읽었다는 게 먼저 대단해요. 그 실수, 다음 시간에 같이 짚으면 되죠.\"", "\"Reading all hundred is impressive first. We can go over that mistake together next class.\""], 1], [["\"학생들이 공부를 안 한 거예요.\"", "\"Students just didn't study.\""], 0], [["\"채점 기계 하나 사요.\"", "\"Buy a grading machine.\""], 0]],
      ["\"그 말 들으니 빨간 펜이 좀 가벼워졌다.\"", "\"Hearing that, the red pen feels lighter.\""]],
    [["\"실험이 석 달째 같은 데서 멈춰. 교수님 얼굴 보기가 무서워.\"", "\"My experiment's been stuck at the same spot for three months. I'm scared to face my advisor.\""],
      [[["\"석 달 동안 안 된 방법 목록도 결과잖아요. 그걸 들고 가 봐요.\"", "\"A list of what failed for three months is a result too. Bring that.\""], 1], [["\"그만두고 싶어요?\"", "\"Do you want to quit?\""], 0], [["\"저도 과제가 무서워요.\"", "\"I'm scared of homework too.\""], 0]],
      ["\"안 된 목록... 그렇게 보니 꽤 두껍네.\"", "\"The failure list... put that way, it's pretty thick.\""]],
    [["\"논문 첫 문장을 일주일째 쓰고 지우는 중이야.\"", "\"I've been writing and deleting my thesis's first sentence for a week.\""],
      [[["\"첫 문장은 맨 나중에 써도 되지 않아요? 제일 쉬운 장부터요.\"", "\"Can't the first sentence come last? Start with the easiest chapter.\""], 1], [["\"인공지능한테 써 달라고 해요.\"", "\"Just have an AI write it.\""], 0], [["\"멋있게 시작해야죠.\"", "\"It has to start cool.\""], 0]],
      ["\"맨 나중에. 왜 그 생각을 못 했지.\"", "\"Last. Why didn't I think of that.\""]],
    [["\"졸업하면 회사 갈지 연구 계속할지 모르겠어. 다들 정한 것 같은데.\"", "\"After graduating, company or more research? Everyone else seems decided.\""],
      [[["\"정한 척하는 사람이 반은 될걸요. 선배는 언제 제일 재밌었어요?\"", "\"Half of them are pretending. When were you happiest?\""], 1], [["\"돈 많이 주는 데요.\"", "\"Wherever pays more.\""], 0], [["\"아무 데나 가도 잘할 거예요.\"", "\"You'll do fine anywhere.\""], 0]],
      ["\"제일 재밌었던 때... 너희 질문 받을 때였어.\"", "\"Happiest... when you all asked me questions.\""]]
  ];
  let S = { at: -1, week: -1, n: 0, good: 0, done: false };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 14, wd = () => K.clock?.calendar?.weekday ?? 2, week = () => Math.floor(d() / 7);
    const nm = () => K.specials?.info?.(WHO)?.name || L("조교 선배", "the TA"), emo = () => K.specials?.info?.(WHO)?.emoji || "📝";
    const ready = () => !!K.specials?.state?.met?.[WHO] && (K.bonds?.level?.(WHO) || 0) >= 2 && !K.abroad?.away?.(WHO);
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const openNow = () => ANY || (wd() >= 1 && wd() <= 5 && h() >= 13 && h() < 17);
    const active = () => S.at >= 0 && !S.done;
    const can = () => active() && S.week !== week() && ready() && openNow() && onCampus();
    const topic = () => (S.n < 4 ? TALKS[S.n] : null);
    const reg = () => { const I = K.bag?.ITEMS; if (I && S.done && !I.ta_stamps) I.ta_stamps = { ic: "🎫", n: ["꽉 찬 커피 도장판", "A full coffee stamp card"], price: 0, buff: 10, d: ["조교 선배가 커피 넉 잔을 사고 도장 넷을 다 찍어 준 판. 뒷면에 '이번엔 내가 배웠다'. 들고 있으면 10분 동안 XP +10%.", "The card your TA stamped after buying four coffees. On the back: \"This time I learned.\" Holding it gives +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    function offer() {
      if (S.at >= 0 || !ready()) return false;
      S.at = d(); save();
      K.toast?.(`${emo()} ${nm()}: ` + L("\"커피는 이제 내가 산다고 했지? 도장판 만들었어. 평일 오후에 연락해.\"", "\"I said coffee's on me now, right? Made a stamp card. Ping me on a weekday afternoon.\""));
      K.emit("taCoffee", { step: "ask" });
      return true;
    }
    function cup(a) {
      const t = topic(); if (!can() || !t || !t[1][a]) return null;
      const good = t[1][a][1];
      S.week = week(); S.n++; S.good += good; save();
      K.bonds?.add?.(WHO, good ? 2 : 1, "tacoffee");
      K.life?.add?.("energy", 10); K.life?.add?.("social", 8); K.clock?.advance?.(30);
      K.emit("taCoffee", { step: "cup", n: S.n, good });
      if (S.n >= 4) {
        S.done = true; save(); reg(); K.bag?.add?.("ta_stamps", 1);
        if (S.good >= 3) K.bonds?.add?.(WHO, 3, "tacoffee");
        K.rpg?.addXP?.(50, L("조교 선배의 커피", "The TA's coffee"));
        K.emit("taCoffee", { step: "done", n: S.n, good: S.good });
      }
      return { good, n: S.n, done: S.done, reply: t[2] };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (S.at >= 0 || !ready() || (!ANY && (d() < 18 || h() < 9 || h() >= 21)) || document.querySelector("dialog[open]")) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active() || S.week === week()) return null;
      return { ic: "🎫", color: "#3d6b8a", t: L(`조교 선배와 커피 (${S.n}/4)`, `Coffee with the TA (${S.n}/4)`), m: L("평일 13~17시 캠퍼스, 이번엔 선배가 산다", "Weekdays 13:00-17:00 on campus, the TA's treat"), go: can() ? () => open() : undefined, later: !openNow() };
    });
    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "tacoffee"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🎫 조교 선배의 커피", "🎫 The TA's coffee"))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => dialog.close(); r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      parts.push(el("p", "sub", "☕".repeat(S.n) + "○".repeat(Math.max(0, 4 - S.n))));
      if (last) { parts.push(last); return fin(); }
      if (S.done) { parts.push(el("p", null, L("도장판이 꽉 찼어요. 선배는 학위 논문 심사를 통과했대요.", "The card is full. Your TA passed their thesis defense."))); return fin(); }
      if (!active()) { parts.push(el("p", null, L("조교 선배와 더 친해지면 커피 한 잔 얻어 마실지도 몰라요.", "Get closer to the TA and you might get a coffee out of it."))); return fin(); }
      if (S.week === week()) { parts.push(el("p", null, L("이번 주 커피는 마셨어요. 다음 주에 또.", "You've had this week's coffee. Next week again."))); return fin(); }
      if (!can()) { parts.push(el("p", null, L("평일 13~17시에 캠퍼스에서 만나요.", "Meet on campus, weekdays 13:00-17:00."))); return fin(); }
      const t = topic();
      parts.push(el("p", null, L("선배가 아메리카노 두 잔을 들고 와 앉더니, 한숨부터 쉰다.", "Your TA sits down with two americanos and sighs first.")), el("p", "say", `${emo()} ${nm()}: ${P(t[0])}`));
      const order = [0, 1, 2].sort((a, b) => mix(S.at + ":tac" + S.n + a) - mix(S.at + ":tac" + S.n + b));
      for (const i of order) { const b = btn(P(t[1][i][0]), () => {
        const r = cup(i); if (!r) return open();
        const p = el("div"); p.id = r.done ? "tacoffee-done" : "tacoffee-cup";
        p.append(el("p", "say", `${emo()} ${nm()}: ${P(r.reply)}`));
        if (r.done) p.append(el("p", "say", `${emo()} ${nm()}: ${L("\"그리고... 논문 심사 통과했어. 커피 넉 잔 동안 내가 조교 같지가 않았네. 도장판은 네가 가져.\"", "\"And... I passed my thesis defense. Over four coffees I didn't feel like the TA at all. Keep the card.\"")}`), el("p", "sub", L("꽉 찬 도장판이 가방에 들어갔어요.", "The full stamp card went into your bag.")));
        open(p);
      }); b.dataset.a = i; parts.push(b); }
      fin();
    }
    K.taCoffee = { open, offer, cup, topic, get state() { return S; } };
  });
})();
