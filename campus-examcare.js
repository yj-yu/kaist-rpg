/* campus-examcare.js: 🍙 시험 전날 밤 야식 배달. 중간고사, 기말고사 전날(학기 28일 가운데 12, 25일째) 21~01시.
   - 친한 친구(우정 1단계 이상) 하나가 "내일 시험인데 밤새는 중… 뭐라도 먹고 싶다" 하고 문자. 친구가 자주 있는 건물(content/special-npcs.json haunts 첫 자리).
   - 편의점에서 고를 간식 셋(바나나우유, 삼각김밥, 귤 한 봉지). 친구마다 좋아하는 것이 정해져 있다. 그 건물 30m 안에 가면 건네기.
   - 좋아하는 것이면 우정 +5, 아니면 +3. 다음 날 시험이 끝나면 친구가 "덕분에 버텼어" 문자. 하룻밤 한 번.
   이벤트 examCare {id, snack, liked}
   API: KRPG.examCare = {ask(id?), give(snack), state, cur}  저장 "kaist.examcare.v1"  끄기 ?examcare=0, 시험 ?careany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]examcare=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.examcare.v1", ANY = /[?&]careany=1\b/.test(location.search), EVE = [11, 24], NEAR = 30;
  let S = { night: -1, cur: null, n: 0, thank: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const SNACKS = { milk: ["🥛", ["바나나우유", "Banana milk"], 1500], onigiri: ["🍙", ["삼각김밥", "Triangle kimbap"], 1300], tangerine: ["🍊", ["귤 한 봉지", "A bag of tangerines"], 3000] };
  const SK = Object.keys(SNACKS);
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const h = () => K.clock?.hour ?? 22, day = () => K.clock?.day ?? 0;
    const night = () => day() - (h() < 2 ? 1 : 0); // 새벽 1시까지는 전날 밤
    const isEve = () => ANY || EVE.includes(night() % 28);
    const inHours = () => ANY || h() >= 21 || h() < 1;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const fave = id => SK[mix("snack" + id) % SK.length];
    const bcode = id => K.specials?.info?.(id)?.haunts?.[0]?.b || "N11";
    const bld = code => (K.buildings || []).find(B => B.b?.d === code);
    const bname = code => { const B = bld(code); return B ? (I18N?.lang === "en" && B.b.en) || B.b.n || code : code; };
    const near = id => { if (ANY) return true; const B = bld(bcode(id)), p = K.player?.pos; if (!B || !p) return false; return K.distToBuilding ? K.distToBuilding(B, p.x, p.z) < NEAR : Math.hypot(B.c[0] - p.x, B.c[1] - p.z) < NEAR + 20; };
    function ask(force) {
      if (S.cur || S.night === night() || !isEve() || !inHours()) return null;
      const fs = friends(); if (!fs.length) return null;
      const id = force && fs.includes(force) ? force : fs[mix("care" + night()) % fs.length];
      S.cur = { id, night: night(), b: bcode(id) }; S.night = night(); save();
      K.toast?.(`🍙 ${emo(id)} ` + L(`${nm(id)}: "내일 시험인데 밤새는 중… 뭐라도 먹고 싶다. 나 ${bname(S.cur.b)}에 있어."`, `${nm(id)}: "Exam tomorrow, pulling an all-nighter... I'd kill for a snack. I'm at ${bname(S.cur.b)}."`), true);
      return S.cur;
    }
    function give(snack) {
      const c = S.cur; if (!c || !SNACKS[snack] || !near(c.id) || (!ANY && (!inHours() || night() !== c.night))) return null;
      if (!ANY && K.wallet && !K.wallet.spend?.(SNACKS[snack][2], L("시험 야식", "Exam snack"))) return { broke: true };
      const liked = fave(c.id) === snack;
      K.bonds?.add?.(c.id, liked ? 5 : 3, "examCare");
      S.cur = null; S.n++; S.thank = { id: c.id, day: c.night + 1 }; save();
      K.rpg?.addXP?.(30, L("시험 야식 배달", "Exam snack delivery")); K.life?.add?.("social", 10); K.clock?.advance?.(15);
      K.emit("examCare", { id: c.id, snack, liked });
      return { id: c.id, liked };
    }
    let dialog = null, lastQ = -1;
    K.onFrame?.(() => {
      const q = Math.floor((day() * 24 + h()) * 4); if (q === lastQ) return; lastQ = q;
      if (!ANY && !S.cur && isEve() && inHours() && S.night !== night()) ask();
      if (S.cur && !ANY && night() !== S.cur.night) { const id = S.cur.id; S.cur = null; save(); K.toast?.(`🍙 ${emo(id)} ` + L(`${nm(id)}: "결국 라면 먹었어. 시험 잘 보자!"`, `${nm(id)}: "Ended up eating ramen. Good luck on the exam!"`)); }
      if (S.thank && day() >= S.thank.day && h() >= 15) { const id = S.thank.id; S.thank = null; save(); K.toast?.(`🍙 ${emo(id)} ` + L(`${nm(id)}: "시험 끝! 어젯밤 야식 덕분에 버텼어. 다음엔 내가 살게."`, `${nm(id)}: "Exam's over! Your snack got me through. Next one's on me."`), true); }
      if (S.cur && near(S.cur.id) && !document.querySelector("dialog[open]")) open();
    });
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "examcare"; document.body.append(dialog); }
      const c = S.cur, parts = [el("h2", null, L("🍙 시험 전날 야식", "🍙 Exam-eve snack"))];
      if (!c) parts.push(el("p", null, L("시험 전날 밤에 친구가 연락하면 열려요.", "Opens when a friend texts on an exam eve.")));
      else if (!near(c.id)) parts.push(el("p", null, L(`${emo(c.id)} ${nm(c.id)}: ${bname(c.b)}에 있어요. 편의점 들러서 가요.`, `${emo(c.id)} ${nm(c.id)} is at ${bname(c.b)}. Grab something from a convenience store on the way.`)));
      else {
        parts.push(el("p", null, L(`${bname(c.b)} 복도, ${emo(c.id)} ${nm(c.id)}: 눈 밑이 거뭇하다. "왔어? 진짜 왔네."`, `In a ${bname(c.b)} hallway, ${emo(c.id)} ${nm(c.id)} has dark circles. "You came? You actually came."`)));
        const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:6px";
        for (const k of SK) { const s = SNACKS[k]; const b = btn(`${s[0]} ${P(s[1])} (${s[2].toLocaleString()}${L("원", " won")})`, () => { const r = give(k); if (r?.broke) return K.toast?.(L("돈이 모자라요.", "Not enough money.")); if (r) done(r, k); }); b.dataset.snack = k; box.append(b); }
        parts.push(box);
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function done(r, k) {
      const h3 = el("h3", null, r.liked ? L("🍙 딱 이거 먹고 싶었어", "🍙 Exactly what I wanted") : L("🍙 고마워, 진짜로", "🍙 Thanks, really")); h3.id = "care-done";
      const parts = [el("h2", null, L("🍙 시험 전날 야식", "🍙 Exam-eve snack")), h3, el("p", null, r.liked ? L(`${nm(r.id)}: "어떻게 알았어? 이거면 세 단원 더 본다."`, `${nm(r.id)}: "How did you know? This buys me three more chapters."`) : L(`${nm(r.id)}: "와, 챙겨 준 것만으로도 힘 난다."`, `${nm(r.id)}: "Just you thinking of me gives me energy."`)), el("p", "sub", L(`우정 +${r.liked ? 5 : 3}`, `Friendship +${r.liked ? 5 : 3}`))];
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row);
      dialog.replaceChildren(...parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => { const c = S.cur; if (!c) return null; const B = bld(c.b); return { urgent: true, ic: "🍙", color: "#2980b9", t: L(`${nm(c.id)}에게 야식`, `Snack for ${nm(c.id)}`), m: L(`${bname(c.b)}, 새벽 1시까지`, `${bname(c.b)}, until 1 a.m.`), ...(B ? { x: B.c[0], z: B.c[1] } : { go: () => open() }) }; });
    K.examCare = { ask, give, open, fave, get state() { return S; }, get cur() { return S.cur; } };
  });
})();
