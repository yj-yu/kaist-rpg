/* campus-surprise.js: 🎉 깜짝 생일 파티. 친한 사이(우정 2단계 이상) 친구 생일 전날이나 당일, 몰래 파티를 준비한다.
   - 준비: 케이크(15,000원), 같이 준비할 친구 둘(우정 1단계 이상), 장소 셋 중 하나(오리연못, 장영실상 앞 잔디, 학생회관 앞).
   - 생일 당일 게임 18~22시에 장소(40m)에 가면 목표판 줄로 파티. 그날 파티 전에 생일인 친구와 말을 걸었으면 "들킬 뻔"(반응 한 단계 낮음).
   - 결과: 생일 친구 우정 +10(들킬 뻔이면 +7), 준비한 친구 +3, XP 200, 추억 앨범. 친구마다 학기에 한 번.
   이벤트 surpriseParty {id, helpers, caught}
   API: KRPG.surprise = {open(), target(), prep(helpers, place), party(), state, PLACES}  저장 "kaist.surprise.v1"  끄기 ?surprise=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]surprise=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.surprise.v1", CAKE = 15000;
  let S = { cur: null, done: {}, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? 0, sem = () => Math.floor(day() / 28);
  const PLACES = [{ id: "pond", x: 140, z: 218, n: ["오리연못 벤치", "the duck pond bench"] }, { id: "statue", x: 96.8, z: 90.9, n: ["장영실상 앞 잔디", "the lawn by the statue"] }, { id: "n12", b: "N12", n: ["학생회관 앞", "outside the student center"] }];
  const jong = w => { const c = (w || "").trim().slice(-1).charCodeAt(0) - 0xac00; return c >= 0 && c <= 11171 ? c % 28 : -1; };
  const wa = w => w + (jong(w) > 0 ? "과" : jong(w) === 0 ? "와" : "와(과)");
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const LEN = 28;
    const bdayIn = id => { const d = K.birthdays?.dayOf?.(id); if (d == null) return null; return ((d - day() % LEN) + LEN) % LEN; };
    // 준비할 수 있는 대상: 생일이 오늘이나 내일인 친한 친구, 이번 학기에 아직 안 한 사람
    const target = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2 && S.done[s.id] !== sem() && [0, 1].includes(bdayIn(s.id))).map(s => s.id)[0] || null;
    const posOf = pl => { if (pl.b) { const B = (K.buildings || []).find(b => b?.b?.d === pl.b); return B?.c ? { x: B.c[0], z: B.c[1] } : null; } return pl; };
    const near = pl => { const q = posOf(pl), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < (pl.b ? 50 : 40)); };
    const partyTime = () => { const c = S.cur; if (!c) return false; const h = K.clock?.hour ?? 20; return day() === c.bday && h >= 18 && h < 22; };
    function prep(helpers, place) {
      const id = target(); if (!id || S.cur) return false;
      helpers = (helpers || []).filter(h => h !== id && (K.bonds?.level?.(h) || 0) >= 1).slice(0, 2);
      const pl = PLACES.find(p => p.id === place); if (helpers.length !== 2 || !pl) return false;
      if (!K.wallet?.spend?.(CAKE, L("생일 케이크", "Birthday cake"))) return false;
      S.cur = { id, helpers, place, bday: day() + bdayIn(id), caught: false }; save(); return true;
    }
    K.on("specialTalk", e => { const c = S.cur; if (c && e?.id === c.id && day() === c.bday && !partyTime()) { c.caught = true; save(); K.toast?.("🤫 " + L(`${nm(c.id)}: "오늘 왜 이렇게 수상하게 웃어?" 들킬 뻔했다!`, `${nm(c.id)}: "Why are you grinning like that today?" Almost blew it!`)); } });
    function party() {
      const c = S.cur; if (!c || !partyTime() || !near(PLACES.find(p => p.id === c.place))) return null;
      S.cur = null; S.done[c.id] = sem(); S.n++; save();
      K.bonds?.add?.(c.id, c.caught ? 7 : 10, "surpriseParty"); for (const h of c.helpers) K.bonds?.add?.(h, 3, "surpriseParty");
      K.rpg?.addXP?.(200, L("깜짝 생일 파티", "Surprise party"));
      K.birthdays?.wish?.(c.id);
      K.scrapbook?.add?.("🎉", `${nm(c.id)} 깜짝 생일 파티${c.caught ? "(사실 눈치챘다)" : ""}.`, `Surprise birthday party for ${nm(c.id)}${c.caught ? " (they kind of knew)" : ""}.`);
      K.emit("surpriseParty", { id: c.id, helpers: c.helpers, caught: c.caught }); return c;
    }
    // 생일이 지나도록 못 열면 케이크만 남는다
    K.on("sleep", () => { const c = S.cur; if (c && day() > c.bday) { S.cur = null; save(); K.bag?.add?.("choco", 2); K.toast?.("🎂 " + L("파티를 못 열었어요. 남은 케이크는 초콜릿 두 개로 가방에.", "The party didn't happen. The leftover cake became two chocolates in your bag.")); } });

    let dialog = null;
    const css = el("style");
    css.textContent = "#surprise .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#surprise .say{white-space:pre-line;background:#2a1626;border:1px solid #d45fa0;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#surprise .opts{display:flex;flex-direction:column;gap:6px}#surprise .opts button{text-align:left}#surprise button{color:#eef2ff!important}#surprise .big{font-size:44px;text-align:center}#surprise .pick.on{outline:2px solid #f2cc8f}";
    document.head.append(css);
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "surprise"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const c = S.cur, parts = [el("h2", null, L("🎉 깜짝 생일 파티", "🎉 Surprise Birthday Party"))];
      if (c) {
        const pl = PLACES.find(p => p.id === c.place);
        if (partyTime() && near(pl)) {
          const r = party();
          return frame([el("div", "big", "🎂"), el("h2", null, L("서프라이즈!", "Surprise!")), el("div", "say", `${c.helpers.map(h => emo(h)).join(" ")} ` + L("셋 둘 하나, 불 끄고 촛불!", "Three, two, one, lights off, candles!") + `\n${emo(r.id)} ${nm(r.id)}: ` + (r.caught ? L('"사실 아침부터 좀 눈치챘어... 그래도 진짜 좋다. 고마워."', '"Honestly, I kind of guessed this morning... but I love it. Thank you."') : L('"뭐야, 진짜 몰랐어! 너희 언제 이런 걸 준비했어?"', '"What?! I had no idea! When did you plan all this?"'))), el("p", "sub", L(`${wa(nm(r.id))} 우정 +${r.caught ? 7 : 10}, 준비한 친구 +3, XP +200`, `+${r.caught ? 7 : 10} friendship with ${nm(r.id)}, +3 helpers, +200 XP`))]);
        }
        parts.push(el("p", null, L(`${nm(c.id)} 생일 파티: ${P(pl.n)}, ${c.bday === day() ? "오늘" : "내일"} 저녁 6~10시.`, `Party for ${nm(c.id)}: ${P(pl.n)}, ${c.bday === day() ? "today" : "tomorrow"} 6 to 10 p.m.`)), el("p", "sub", L("그날 파티 전에는 생일인 친구에게 말 걸지 않는 게 좋아요.", "Best not to talk to the birthday friend before the party that day.")));
        const r = el("div", "row"); r.append(btn(L("🧭 장소로", "🧭 To the spot"), () => { dialog.close(); const q = posOf(pl); if (q) K.gwanakUI?.guideToStop?.({ x: q.x, z: q.z, name: pl.n[0], en: pl.n[1] }); })); parts.push(r);
        return frame(parts);
      }
      const id = target();
      if (!id) { parts.push(el("p", null, L("친한 친구(우정 2단계 이상) 생일 전날이나 당일에 준비할 수 있어요. 학기마다 친구 한 명에 한 번.", "Prepare the day before or on a close friend's birthday (friendship 2+). Once per friend each term."))); return frame(parts); }
      parts.push(el("p", null, L(`${emo(id)} ${nm(id)} 생일이 ${bdayIn(id) ? "내일" : "오늘"}이에요. 몰래 파티를 열까요? 케이크 ${CAKE.toLocaleString()}원.`, `${nm(id)}'s birthday is ${bdayIn(id) ? "tomorrow" : "today"}. Throw a secret party? Cake ₩${CAKE.toLocaleString()}.`)));
      const helpers = [], hb = el("div", "opts");
      for (const h of (K.specials?.list?.() || []).filter(s => s.met && s.id !== id && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id).slice(0, 8)) { const b = btn(`${emo(h)} ${nm(h)}`, () => { const k = helpers.indexOf(h); if (k >= 0) helpers.splice(k, 1); else if (helpers.length < 2) helpers.push(h); hb.querySelectorAll(".pick").forEach(x => x.classList.toggle("on", helpers.includes(x.dataset.mate))); }); b.className = "pick"; b.dataset.mate = h; hb.append(b); }
      let place = "pond"; const pb = el("div", "opts");
      PLACES.forEach(p => { const b = btn(P(p.n), () => { place = p.id; pb.querySelectorAll(".pick").forEach(x => x.classList.toggle("on", x.dataset.place === place)); }); b.className = "pick" + (p.id === place ? " on" : ""); b.dataset.place = p.id; pb.append(b); });
      const r = el("div", "row"), go = btn(L("케이크 사고 준비 시작", "Buy the cake and start"), () => { if (prep(helpers, place)) open(); else K.toast?.(L("같이 준비할 친구 둘과 케이크값이 필요해요.", "You need two helpers and money for the cake.")); }); go.id = "sp-go"; r.append(go);
      parts.push(el("p", "sub", L("같이 준비할 친구 둘", "Two helpers")), hb, el("p", "sub", L("장소", "Place")), pb, r); frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur;
      if (c) return { ic: "🎉", color: "#d45fa0", t: L("깜짝 생일 파티", "Surprise party"), m: partyTime() ? L(`지금! ${P(PLACES.find(p => p.id === c.place).n)}`, `Now! ${P(PLACES.find(p => p.id === c.place).n)}`) : L(`${nm(c.id)} 생일 저녁 6~10시`, `${nm(c.id)}'s birthday, 6 to 10 p.m.`), go: () => open() };
      const id = target(); return id ? { ic: "🎉", color: "#d45fa0", t: L("깜짝 파티 준비", "Plan a surprise party"), m: L(`${nm(id)} 생일이 곧이에요`, `${nm(id)}'s birthday is coming`), go: () => open() } : null;
    });
    K.surprise = { open, target, prep, party, PLACES, get state() { return S; } };
  });
})();
