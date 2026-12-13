/* campus-nbbang.js: 💸 N빵 정산. 친구 둘 이상과 노래방, 볼링, 전골을 하고 나면 가끔(사흘에 한 번까지) 계산을 내가 먼저 한다.
   - 영수증: 모두 같이 쓴 것(방값, 게임비, 냄비)과 사람마다 따로 시킨 음료. 음료를 안 마신 친구가 있다.
   - 친구마다 보낼 금액을 고른다(딱 맞게 나눈 값, 그냥 머릿수로 나눈 값, 천 원 아래 버린 값). 딱 맞게 나누면 공정하다고 좋아한다(+2),
     머릿수로 나누면 음료 안 마신 친구가 서운해한다(-1), 천 원 아래를 버리면 받는 돈이 조금 줄지만 털털한 친구는 좋아한다(+1).
   - 보낸 뒤 친구 하나는 깜박하고 안 보낸다. 이틀 안에 콕 찌르기: 장난스럽게, 대놓고, 그냥 넘기기. 친구마다 통하는 쪽이 있다.
   이벤트 nbbang {step: "bill"|"sent"|"nudge", ids, fair, tone, ok}
   API: KRPG.nbbang = {bill(ids, kind), shares(), send(choice), nudge(tone), cur(), state}  저장 "kaist.nbbang.v1"  끄기 ?nbbang=0, 시험 ?nbbangany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]nbbang=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.nbbang.v1", ANY = /[?&]nbbangany=1\b/.test(location.search);
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const won = n => n.toLocaleString(window.I18N?.lang === "en" ? "en-US" : "ko-KR") + L("원", " won");
  // 같이 쓴 것(이름, 값), 음료 한 잔 값
  const KINDS = {
    karaoke: [["코인 노래방 두 시간", "Two hours of coin karaoke"], 25000, ["음료", "drink"], 2000],
    bowling: [["볼링 두 게임, 신발", "Two bowling games and shoes"], 33000, ["음료", "drink"], 2500],
    hotpot: [["전골 재료", "Hotpot ingredients"], 27000, ["캔 음료", "canned drink"], 1500]
  };
  const TONES = [["😜 장난스럽게 \"입금 요정 기다리는 중~\"", "😜 Playful: \"Waiting on the deposit fairy~\""], ["📩 대놓고 \"N빵 아직 안 보냈더라\"", "📩 Direct: \"You haven't sent your share yet\""], ["🙂 그냥 넘기기", "🙂 Let it go"]];
  let S = { cur: null, last: -9, n: 0, fair: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const easy = id => mix("easy:" + id) % 2 === 0;      // 털털: 천 원 아래 버리면 좋아함
  const tone = id => mix("nudge:" + id) % 2;            // 통하는 콕 찌르기: 0 장난, 1 대놓고

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    function bill(ids, kind) {
      ids = [...new Set((ids || []).filter(Boolean))].filter(id => K.specials?.state?.met?.[id]).slice(0, 4);
      if (S.cur || ids.length < 2 || !KINDS[kind] || (!ANY && d() - S.last < 3)) return null;
      const Kd = KINDS[kind], heads = ids.length + 1, nodrink = ids[mix(d() + kind) % ids.length];
      const total = Kd[1] + Kd[3] * (heads - 1);
      if (K.wallet && !K.wallet.spend(total, L("N빵 먼저 계산", "Paid the group bill first"))) return null;
      S.cur = { kind, ids, nodrink, total, step: "split", d: d(), sent: {}, late: null }; S.last = d(); save();
      K.emit("nbbang", { step: "bill", ids, kind });
      K.toast?.(L(`💸 계산은 일단 내가 했다. ${won(total)}. N빵 정산하자!`, `💸 You covered the bill: ${won(total)}. Time to split it!`), true);
      K.refreshGoals?.(); return S.cur;
    }
    // 친구마다 세 값: 0 딱 맞게, 1 머릿수로, 2 천 원 아래 버림
    function shares() {
      const c = S.cur; if (!c) return null; const Kd = KINDS[c.kind], heads = c.ids.length + 1, base = Kd[1] / heads;
      const out = {}; for (const id of c.ids) { const exact = Math.round(base + (id === c.nodrink ? 0 : Kd[3])); out[id] = [exact, Math.round(c.total / heads), Math.floor(exact / 1000) * 1000]; }
      return out;
    }
    function send(choice) {
      const c = S.cur; if (!c || c.step !== "split" || !(choice >= 0 && choice < 3)) return null;
      const sh = shares(), res = {};
      for (const id of c.ids) {
        const pts = choice === 0 ? 2 : choice === 1 ? (id === c.nodrink ? -1 : 0) : easy(id) ? 1 : 0;
        if (pts > 0) K.bonds?.add?.(id, pts, "nbbang"); res[id] = pts;
      }
      c.amt = Object.fromEntries(c.ids.map(id => [id, sh[id][choice]]));
      c.late = c.ids[mix(c.d + ":late") % c.ids.length];
      for (const id of c.ids) if (id !== c.late) { K.wallet?.earn?.(c.amt[id], L("N빵: ", "Split: ") + nm(id)); c.sent[id] = 1; }
      c.step = "wait"; c.choice = choice; save();
      if (choice === 0) S.fair++;
      K.emit("nbbang", { step: "sent", ids: c.ids, fair: choice === 0 });
      K.refreshGoals?.(); return res;
    }
    function nudge(t) {
      const c = S.cur; if (!c || c.step !== "wait" || !(t >= 0 && t < 3)) return null;
      const id = c.late, ok = t === 2 ? null : t === tone(id);
      if (t !== 2) { K.wallet?.earn?.(c.amt[id], L("N빵: ", "Split: ") + nm(id)); if (ok) K.bonds?.add?.(id, 1, "nbbang"); }
      S.cur = null; S.n++; save();
      K.emit("nbbang", { step: "nudge", ids: [id], tone: t, ok });
      K.refreshGoals?.();
      return { ok, id, say: t === 2 ? L(`${nm(id)}의 몫은 그냥 넘겼다. 다음에 커피 한 잔 사겠지.`, `You let ${nm(id)}'s share slide. Maybe they'll buy coffee next time.`) : ok ? L(`${nm(id)}: "헉 미안!! 지금 보냈어 ㅋㅋ"`, `${nm(id)}: "Oh no, sorry!! Sent it just now lol"`) : L(`${nm(id)}: "아… 보냈어. 미안."`, `${nm(id)}: "Ah… sent. Sorry."`) };
    }
    let dialog = null;
    function show(msg) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "nbbang"; document.body.append(dialog); }
      const c = S.cur, parts = [el("h2", null, L("💸 N빵 정산", "💸 Splitting the bill"))];
      if (msg) for (const m of [].concat(msg)) parts.push(el("p", "say", m));
      if (c && c.step === "split") {
        const Kd = KINDS[c.kind];
        parts.push(el("p", null, L(`영수증: ${P(Kd[0])} ${won(Kd[1])}, ${P(Kd[2])} ${c.ids.length}잔 x ${won(Kd[3])} (나 빼고). 합계 ${won(c.total)}`, `Receipt: ${P(Kd[0])} ${won(Kd[1])}, ${c.ids.length} ${P(Kd[2])}s x ${won(Kd[3])} (not mine). Total ${won(c.total)}`)));
        parts.push(el("p", "say", L(`${nm(c.nodrink)}: "아 참, 나는 ${P(Kd[2])} 안 마셨어."`, `${nm(c.nodrink)}: "Oh, I didn't have a ${P(Kd[2])}."`)));
        const sh = shares();
        const labels = [L("딱 맞게 나누기", "Exact split"), L("머릿수로 똑같이", "Same for everyone"), L("천 원 아래 버리기", "Round down to 1,000")];
        for (const i of [0, 1, 2]) { const b = btn(`${labels[i]}: ` + c.ids.map(id => `${nm(id)} ${won(sh[id][i])}`).join(", "), () => { send(i); show(i === 0 ? L("다들 영수증 사진에 엄지를 올렸다.", "Everyone thumbs-upped the receipt photo.") : i === 1 ? L(`${nm(c.nodrink)}: "음… 나 음료 안 마셨는데."`, `${nm(c.nodrink)}: "Hmm… I didn't even have a drink."`) : L("\"천 원은 네가 쏘는 거지?\" 단톡방이 웃는다.", "\"So you're covering the change?\" The chat laughs.")); }); b.dataset.split = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; parts.push(b); }
      } else if (c && c.step === "wait") {
        parts.push(el("p", null, L(`${c.ids.filter(id => c.sent[id]).map(nm).join(", ")} 입금 완료. ${nm(c.late)}만 아직이다.`, `${c.ids.filter(id => c.sent[id]).map(nm).join(", ")} paid. Only ${nm(c.late)} hasn't.`)));
        TONES.forEach((t, i) => { const b = btn(P(t), () => { const r = nudge(i); show(r.say); }); b.dataset.tone = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); });
      } else if (!msg) parts.push(el("p", null, L("친구들과 놀고 계산을 먼저 하면 여기서 나눠요.", "When you cover a group bill, split it here.")));
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const after = (kind, ids) => { if (ANY) bill(ids, kind); else if (mix(d() + kind) % 2 === 0) setTimeout(() => bill(ids, kind), 3000); };
    K.on("karaoke", e => after("karaoke", e?.ids));
    K.on("bowling", e => after("bowling", e?.ids));
    K.on("hotpot", e => after("hotpot", e?.ids));
    let tick = 0;
    K.onFrame?.(dt => { tick += dt || 0; if (tick < 2) return; tick = 0; const c = S.cur; if (c && !ANY && d() > c.d + 2) { if (c.step === "wait") { K.wallet?.earn?.(c.amt[c.late], L("N빵: ", "Split: ") + nm(c.late)); K.toast?.(L(`💸 ${nm(c.late)}: "늦어서 미안, 방금 보냈어!"`, `💸 ${nm(c.late)}: "Sorry I'm late, just sent it!"`)); } S.cur = null; save(); K.refreshGoals?.(); } });
    (K.goalHooks = K.goalHooks || []).push(() => { const c = S.cur; if (!c) return null; return { ic: "💸", color: "#5fb58a", t: L("N빵 정산", "Split the bill"), m: c.step === "split" ? L(`${won(c.total)} 나누기`, `Split ${won(c.total)}`) : L(`${nm(c.late)} 아직 안 보냄`, `${nm(c.late)} hasn't paid`), go: () => show() }; });
    K.nbbang = { bill, shares, send, nudge, open: () => show(), cur: () => S.cur, easy, tone, get state() { return S; } };
  });
})();
