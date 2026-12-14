/* campus-jacket.js: 🧥 과잠 단체 주문 총무. 봄 학기 초(28일 학기의 짝수 학기 2~12일째), 과대가 바빠 내가 과잠 주문을 맡는다. 한 해 한 번.
   - 1단계 디자인: 색(남색, 회색, 버건디)과 등 글씨(영문 학과명, 한글 별명)를 고른다. 단톡 반응(사람마다 좋아하는 것)으로 만족도.
   - 2단계 치수: 여섯 명이 단톡에 남긴 말("평소 M인데 넉넉하게", "작년 L 컸어")을 읽고 S, M, L, XL을 정해 준다. "아무거나"는 한 번 더 물어보면 진짜 답.
   - 3단계 입금(45,000원 예시값): 덜 낸 사람이 남는다. 대신 내 주기(지갑, 나중에 받음), 한 번 더 공지(하루 늦게 주문), 빼고 주문(그 사람 서운) 가운데 고른다.
   - 주문하고 열흘 뒤 도착: 맞는 사람 수, 디자인 만족으로 결과. 대신 내 준 돈은 도착 날 돌려받는다. 친구가 끼어 있으면 우정 +3(why "jacket").
   이벤트 jacket {stage: design|sizes|order|arrive, fit, like, left}
   API: KRPG.jacket = {open(), people(), design(c, t), setSize(i, s), ask(i), pay(mode), state}  저장 "kaist.jacket.v1"  끄기 ?jacket=0, 시험 ?jacketany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]jacket=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.jacket.v1", ANY = /[?&]jacketany=1\b/.test(location.search), PRICE = 45000, WAIT = 10;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const COLORS = [["남색", "Navy"], ["회색", "Gray"], ["버건디", "Burgundy"]], TEXTS = [["영문 학과명", "Department name in English"], ["한글 별명", "Korean nickname"]];
  const SIZES = ["S", "M", "L", "XL"];
  // 치수 말: [한국어, 영어, 진짜 치수 번호] ; "아무거나"는 null → 다시 물으면 두 번째 말
  const SAY = [
    [["평소 M 입어", "I usually wear M"], 1], [["M인데 과잠은 넉넉하게 입고 싶어", "I'm an M, but I want the jacket roomy"], 2], [["작년 과잠 L 샀는데 컸어", "Bought an L last year, it was big"], 1],
    [["어깨가 넓어서 늘 XL", "Broad shoulders, always XL"], 3], [["나 작아. 맨날 제일 작은 거", "I'm small. Always the smallest"], 0], [["L이 딱 맞아", "L fits me just right"], 2],
    [["후드티는 XL인데 과잠은 하나 작게", "XL in hoodies, one size down for the jacket"], 2], [["S는 끼고 M은 커", "S is tight, M is big"], 1], [["L인데 소매가 늘 짧아", "I'm an L but sleeves are always short"], 3]
  ];
  const ANYS = [["아무거나 괜찮아~", "Anything's fine~"], ["알아서 해 줘 ㅎㅎ", "Your call lol"]];
  const FILL = [["민재", "Minjae"], ["서윤", "Seoyun"], ["도현", "Dohyun"], ["하은", "Haeun"], ["지호", "Jiho"], ["유나", "Yuna"], ["태윤", "Taeyun"], ["수아", "Sua"]];
  let S = { year: -1, step: 0, color: null, text: null, like: 0, ppl: null, size: {}, asked: {}, paid: null, cover: 0, notice: false, orderDay: null, done: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const year = () => Math.floor(d() / 56), inWindow = () => ANY || (d() % 56 >= 2 && d() % 56 <= 12);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id)).map(s => s.id);
    function people() {
      if (S.ppl) return S.ppl;
      const seed = "jk" + year(), fs = friends().sort((a, b) => mix(seed + a) - mix(seed + b)).slice(0, 2);
      const fill = FILL.map((f, i) => i).sort((a, b) => mix(seed + "f" + a) - mix(seed + "f" + b)).slice(0, 6 - fs.length);
      const says = SAY.map((_, i) => i).sort((a, b) => mix(seed + "s" + a) - mix(seed + "s" + b));
      const ppl = [...fs.map(id => ({ id })), ...fill.map(i => ({ f: i }))].map((p, k) => ({ ...p, say: says[k], vague: mix(seed + "v" + k) % 4 === 0, col: mix(seed + "c" + k) % 3, txt: mix(seed + "t" + k) % 2, pays: mix(seed + "p" + k) % 3 !== 0 }));
      S.ppl = ppl; save(); return ppl;
    }
    const who = p => p.id ? nm(p.id) : P(FILL[p.f]);
    function begin() { if (S.year === year()) return; S = { ...S, year: year(), step: 1, color: null, text: null, like: 0, ppl: null, size: {}, asked: {}, paid: null, cover: 0, notice: false, orderDay: null }; people(); save(); }
    function design(c, t) {
      if (S.step !== 1 || !COLORS[c] || !TEXTS[t]) return null;
      S.color = c; S.text = t; S.like = people().filter(p => p.col === c).length + people().filter(p => p.txt === t).length; S.step = 2; save();
      K.emit("jacket", { stage: "design", like: S.like }); return S.like;
    }
    function ask(i) { const p = people()[i]; if (S.step !== 2 || !p || !p.vague || S.asked[i]) return null; S.asked[i] = 1; save(); return p.say; }
    const saidNow = (p, i) => p.vague && !S.asked[i] ? null : SAY[p.say];
    function setSize(i, s) {
      if (S.step !== 2 || !people()[i] || !SIZES[s]) return null;
      S.size[i] = s; save();
      if (Object.keys(S.size).length === people().length) {
        S.step = 3; S.paid = people().map(p => p.pays); save();
        K.emit("jacket", { stage: "sizes", fit: people().filter((p, k) => S.size[k] === SAY[p.say][1]).length });
      }
      return true;
    }
    function pay(mode) {
      if (S.step !== 3) return null;
      const left = S.paid.map((v, i) => v ? -1 : i).filter(i => i >= 0);
      if (mode === "notice" && !S.notice && left.length) { S.notice = true; S.noticeDay = d(); left.forEach((i, k) => { if (k % 2 === 0) S.paid[i] = true; }); save(); return { notice: true }; }
      if (mode === "notice") return null;
      if (S.notice && S.noticeDay === d()) return null; // 공지한 날은 하루 기다린다
      if (mode === "cover") { const amt = left.length * PRICE; if (amt && K.wallet && !K.wallet.spend(amt, L("과잠 대신 입금", "Covering jacket payments"))) return { broke: true }; S.cover = amt; left.forEach(i => { S.paid[i] = true; }); }
      else if (mode !== "skip") return null;
      S.left = S.paid.filter(v => !v).length;
      S.step = 4; S.orderDay = d(); save();
      K.emit("jacket", { stage: "order", left: S.left });
      return { ordered: true, left: S.left };
    }
    function arrive() {
      if (S.step !== 4 || d() - S.orderDay < WAIT) return null;
      const ppl = people(), got = ppl.map((p, i) => S.paid[i]);
      const fit = ppl.filter((p, i) => got[i] && S.size[i] === SAY[p.say][1]).length, n = got.filter(Boolean).length;
      if (S.cover) K.wallet?.earn?.(S.cover, L("과잠 대신 낸 돈 돌려받음", "Jacket money paid back"));
      for (const [i, p] of ppl.entries()) if (p.id && got[i]) K.bonds?.add?.(p.id, 3, "jacket");
      S.last = { day: d(), fit, n, like: S.like, left: S.left || 0, color: S.color }; S.step = 5; S.done++; save();
      K.rpg?.addXP?.(20 + fit * 5, L("과잠 총무", "Jacket organizer"));
      K.emit("jacket", { stage: "arrive", fit, like: S.like, left: S.left || 0, n, ids: ppl.filter((p, i) => p.id && got[i]).map(p => p.id) });
      return S.last;
    }
    K.onFrame(() => { if (S.step === 4 && d() - S.orderDay >= WAIT) { const r = arrive(); if (r) K.toast?.(L(`🧥 과잠 도착! ${r.n}벌 가운데 ${r.fit}벌이 딱 맞았다. 과방에 상자가 쌓였다.`, `🧥 Jackets arrived! ${r.fit} of ${r.n} fit perfectly. Boxes pile up in the department lounge.`), true); } });

    let dialog = null, note = null, pc = null, pt = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "jacket"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧥 과잠 단체 주문", "🧥 Department jacket order")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (S.year !== year() && inWindow()) begin();
      if (S.year !== year()) { parts.push(el("p", null, S.last ? L(`지난 과잠: ${S.last.n}벌, 딱 맞은 ${S.last.fit}벌.`, `Last order: ${S.last.n} jackets, ${S.last.fit} fit perfectly.`) : L("과잠 주문은 봄 학기 초에 해요.", "Jacket orders happen early in the spring term."))); return frame(parts); }
      const ppl = people();
      if (S.step === 1) {
        parts.push(el("p", "say", L("과대: \"이번 과잠 주문 네가 좀 맡아 줘! 나 지금 행사 세 개 겹쳤어. 고마워 진짜.\"", "Class rep: \"Can you handle the jacket order this time? I have three events at once. Thank you so much.\"")));
        parts.push(el("p", "sub", L("단톡 반응:", "Group chat:")));
        ppl.forEach((p, i) => { if (i % 2 === 0) parts.push(el("p", null, `${who(p)}: ` + L(`"${COLORS[p.col][0]} 예쁘지 않아?"`, `"Isn't ${COLORS[p.col][1].toLowerCase()} nice?"`))); else parts.push(el("p", null, `${who(p)}: ` + L(`"등에 ${TEXTS[p.txt][0]} 좋더라"`, `"${TEXTS[p.txt][1]} on the back would be nice"`))); });
        const r1 = el("div", "row"); COLORS.forEach((c, i) => { const b = btn((pc === i ? "✅ " : "") + P(c), () => { pc = i; open(); }); b.dataset.color = i; r1.append(b); }); parts.push(r1);
        const r2 = el("div", "row"); TEXTS.forEach((t, i) => { const b = btn((pt === i ? "✅ " : "") + P(t), () => { pt = i; open(); }); b.dataset.text = i; r2.append(b); }); parts.push(r2);
        if (pc != null && pt != null) { const b = btn(L("🎨 이 디자인으로", "🎨 Go with this design"), () => { design(pc, pt); pc = pt = null; open(); }); b.dataset.design = "1"; parts.push(b); }
        return frame(parts);
      }
      if (S.step === 2) {
        parts.push(el("p", "sub", L("치수 조사. 단톡에 남긴 말을 보고 정해 줘요.", "Size survey. Decide from what each person said in the chat.")));
        ppl.forEach((p, i) => {
          const s = saidNow(p, i);
          parts.push(el("p", null, `${who(p)}: "` + (s ? P(s[0]) : P(ANYS[i % 2])) + `"`));
          const row = el("div");
          SIZES.forEach((z, k) => { const b = btn((S.size[i] === k ? "✅ " : "") + z, () => { setSize(i, k); open(); }); b.dataset.who = i; b.dataset.size = k; b.style.cssText += ";display:inline-block;margin:2px"; row.append(b); });
          if (!s) { const b = btn(L("💬 다시 물어보기", "💬 Ask again"), () => { ask(i); open(); }); b.dataset.ask = i; b.style.cssText += ";display:inline-block;margin:2px"; row.append(b); }
          parts.push(row);
        });
        return frame(parts);
      }
      if (S.step === 3) {
        const left = S.paid.map((v, i) => v ? null : who(ppl[i])).filter(Boolean);
        parts.push(el("p", "sub", L(`입금 ${S.paid.filter(Boolean).length}/${ppl.length}명 (한 벌 45,000원, 예시값)`, `Paid ${S.paid.filter(Boolean).length}/${ppl.length} (45,000 won each, example price)`)));
        if (S.notice && S.noticeDay === d()) { parts.push(el("p", null, L("단톡에 공지했어요. 내일 다시 확인해요.", "Posted a reminder. Check again tomorrow."))); return frame(parts); }
        if (!left.length) { const b = btn(L("📦 주문 넣기", "📦 Place the order"), () => { pay("skip"); open(); }); b.dataset.pay = "skip"; parts.push(b); return frame(parts); }
        parts.push(el("p", null, L("아직 안 낸 사람: ", "Not paid yet: ") + left.join(", ")));
        const opt = (k, t) => { const b = btn(t, () => { const x = pay(k); if (x?.broke) note = L("지갑이 모자라요.", "Not enough money."); open(); }); b.dataset.pay = k; b.style.cssText += ";display:block;margin:4px 0;white-space:normal"; parts.push(b); };
        opt("cover", L(`💳 대신 내 주기 (${(left.length * PRICE).toLocaleString()}원, 도착 날 돌려받음)`, `💳 Cover them (${(left.length * PRICE).toLocaleString()} won, paid back on arrival)`));
        if (!S.notice) opt("notice", L("📢 단톡에 한 번 더 공지 (주문 하루 늦어짐)", "📢 Post another reminder (order a day later)"));
        opt("skip", L("✂️ 낸 사람 것만 주문", "✂️ Order only for those who paid"));
        return frame(parts);
      }
      if (S.step === 4) { parts.push(el("p", null, L(`주문 넣었어요. 도착까지 ${Math.max(0, WAIT - (d() - S.orderDay))}일.`, `Order placed. ${Math.max(0, WAIT - (d() - S.orderDay))} days to delivery.`))); return frame(parts); }
      const r = S.last;
      parts.push(el("p", null, L(`${COLORS[r.color][0]} 과잠 ${r.n}벌, 딱 맞은 ${r.fit}벌, 디자인 좋아한 사람 ${r.like}명.`, `${COLORS[r.color][1]} jackets: ${r.n}, ${r.fit} perfect fits, ${r.like} liked the design.`) + (r.left ? L(` 못 받은 사람 ${r.left}명은 조금 서운해했다.`, ` ${r.left} who missed out were a bit sad.`) : "")));
      parts.push(el("p", "sub", L("캐릭터 꾸미기에서 과잠을 입어 볼 수 있어요.", "You can wear the jacket from avatar style.")));
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (ANY) return null;
      const live = S.year === year() && S.step >= 1 && S.step <= 3, fresh = inWindow() && S.year !== year();
      if (!live && !fresh) return null;
      return { ic: "🧥", color: "#8aa4d6", t: L("과잠 단체 주문", "Jacket group order"), m: fresh ? L("과대가 부탁함", "The class rep is asking") : [L("디자인 정하기", "Pick a design"), L("치수 정하기", "Sort out sizes"), L("입금 확인", "Check payments")][S.step - 1], go: open };
    });
    K.jacket = { open, people, design, setSize, ask, pay, arrive, SAY, get state() { return S; } };
  });
})();
