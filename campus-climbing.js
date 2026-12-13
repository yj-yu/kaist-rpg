/* campus-climbing.js: 🧗 관평 실내 클라이밍장. 관평, 전민 동네(gwanpyeong-jeonmin) 정류장 300m 안, 12~23시, 하루 한 번(일일권 15000원).
   - 문제(볼더링)는 V0부터 V5까지. 지금까지 완등한 등급 +1까지 도전할 수 있다. 하루에 떨어질 수 있는 건 세 번.
   - 문제는 홀드 줄(5 + 등급개)이다. 홀드마다 맞는 동작이 있다: 큰 손잡이(저그)는 당기기, 작은 모서리(크림프)는 발 먼저, 둥근 혹(슬로퍼)은 몸 붙이기.
     맞으면 펌핑 1(V3부터 크림프는 2), 틀리면 3. 저그에서는 한 번 쉬어 펌핑 -3. 펌핑이 한계(10 + 체력 단계 x 2)를 넘으면 떨어진다.
   - 친구(우정 1단계 이상)와 가면 문제마다 한 번 "베타"(다음 홀드 동작 귀띔)를 준다. 새 등급을 친구와 함께 완등하면 우정 +1(why "climb").
   - 새 등급 완등 XP 30 + 등급 x 15, 다시 완등 XP 10.
   이벤트 climb {grade, sent, fresh, mate, best, n}
   API: KRPG.climbing = {open(), enter(mate), start(grade), move(tech), beta(), route(grade, k), limit(), TECH, state}  저장 "kaist.climbing.v1"  끄기 ?climbing=0, 시험 ?climbingany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]climbing=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.climbing.v1", ANY = /[?&]climbingany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin", FEE = 15000;
  const HOLD = { jug: ["🟢", ["저그", "jug"]], crimp: ["🔺", ["크림프", "crimp"]], sloper: ["🟠", ["슬로퍼", "sloper"]] };
  const TECH = { pull: ["jug", ["💪 당기기", "💪 Pull"]], feet: ["crimp", ["🦶 발 먼저", "🦶 Feet first"]], hips: ["sloper", ["🫴 몸 붙이기", "🫴 Hips in"]] };
  const TIP = {
    jug: ["큰 손잡이는 그냥 당기면 돼요.", "Big jugs: just pull."],
    crimp: ["작은 모서리는 발을 먼저 올려 무게를 덜어요.", "Small crimps: get your feet up first to take the weight."],
    sloper: ["둥근 혹은 몸을 벽에 붙여 마찰로 버텨요.", "Round slopers: hips to the wall and trust the friction."]
  };
  let S = { day: -1, best: -1, n: 0, sends: {}, cur: null, seenTip: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:3px"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const pname = () => K.transit?.nameOf?.(PLACE) || L("관평", "Gwanpyeong");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const openNow = () => ANY || h() >= 12 && h() < 23;
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const limit = () => 10 + 2 * (K.skills?.statLv?.("str") || 0);
    // 등급 g, k번째 시도: 높을수록 크림프, 슬로퍼가 많다
    function route(g, k = 0) {
      const n = 5 + g, out = [];
      for (let i = 0; i < n; i++) {
        const r = mix(`${d()}:${g}:${k}:${i}`) % 10;
        const hard = Math.min(8, 1 + g * 1.5);
        out.push(i === 0 || r >= hard ? "jug" : r % 2 ? "crimp" : "sloper");
      }
      return out;
    }
    function enter(mate) {
      if (S.day === d() || S.cur || !near() || !openNow()) return null;
      if (mate && !friends().includes(mate)) mate = null;
      if (K.wallet && !K.wallet.spend(FEE, L("클라이밍 일일권", "Climbing day pass"))) return null;
      S.day = d(); S.cur = { mate: mate || null, falls: 0, k: 0, r: null }; save();
      return S.cur;
    }
    function start(g) {
      const c = S.cur; if (!c || c.r || c.falls >= 3 || !(g >= 0 && g <= Math.min(5, S.best + 1))) return null;
      c.r = { g, holds: route(g, c.k++), i: 1, pump: 0, rest: false, beta: !!c.mate, betaShown: -1, last: null };
      save(); return c.r;
    }
    function beta() {
      const r = S.cur?.r; if (!r || !r.beta) return null;
      r.beta = false; r.betaShown = r.i; save();
      return r.holds[r.i];
    }
    function finish(sent) {
      const c = S.cur, r = c.r, g = r.g, fresh = sent && g > S.best;
      c.r = null;
      if (!sent) c.falls++;
      if (sent) { S.sends[g] = (S.sends[g] || 0) + 1; if (fresh) S.best = g; }
      S.n++; save();
      if (sent) K.rpg?.addXP?.(fresh ? 30 + g * 15 : 10, L("클라이밍 완등", "Climbing send"));
      K.life?.add?.("energy", -8);
      if (fresh && c.mate) K.bonds?.add?.(c.mate, 1, "climb");
      K.emit("climb", { grade: g, sent, fresh, mate: c.mate, best: S.best, n: S.n });
      return { sent, fresh, g };
    }
    function move(tech) {
      const c = S.cur, r = c?.r; if (!r) return null;
      const hold = r.holds[r.i];
      if (tech === "rest") {
        if (r.rest || r.holds[r.i - 1] !== "jug") return null;
        r.rest = true; r.pump = Math.max(0, r.pump - 3); r.last = "rest"; save(); return { ok: true, rest: true };
      }
      if (!TECH[tech]) return null;
      const ok = TECH[tech][0] === hold;
      r.pump += ok ? (hold === "crimp" && r.g >= 3 ? 2 : 1) : 3;
      r.last = ok ? "ok" : hold;
      if (r.pump > limit()) return Object.assign(finish(false), { ok, hold });
      r.i++;
      if (r.i >= r.holds.length) return Object.assign(finish(true), { ok, hold });
      save(); return { ok, hold };
    }

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "climbing"; document.body.append(dialog); }
      dialog.replaceChildren(el("h2", null, L("🧗 관평 실내 클라이밍장", "🧗 Gwanpyeong climbing gym")), ...parts, btn(L("닫기", "Close"), () => dialog.close()));
      if (!dialog.open) dialog.showModal();
    }
    const gname = g => "V" + g;
    function wall(r) {
      const w = el("div"); w.id = "climbing-wall"; w.style.cssText = "display:flex;flex-direction:column-reverse;gap:2px;margin:6px 0;font-size:20px;line-height:1.2";
      r.holds.forEach((t, i) => { const row = el("div", null, `${i < r.i ? "✔️" : i === r.i ? "👉" : "  "} ${HOLD[t][0]} ${i === r.i || i < r.i ? P(HOLD[t][1]) : ""}`); row.style.opacity = i < r.i ? .5 : 1; w.append(row); });
      return w;
    }
    function render(msg) {
      const c = S.cur; if (!c) return open();
      const parts = [];
      parts.push(el("p", "sub", L(`오늘 떨어질 수 있는 횟수 ${3 - c.falls}, 최고 등급 ${S.best >= 0 ? gname(S.best) : "없음"}`, `Falls left today ${3 - c.falls}, best grade ${S.best >= 0 ? gname(S.best) : "none"}`) + (c.mate ? L(`, 함께: ${emo(c.mate)} ${nm(c.mate)}`, `, with ${emo(c.mate)} ${nm(c.mate)}`) : "")));
      if (msg) parts.push(msg);
      const r = c.r;
      if (!r) {
        if (c.falls >= 3) { parts.push(el("p", "say", L("팔이 다 풀렸다. 오늘은 여기까지.", "Your forearms are done. That's it for today."))); return frame(parts); }
        if (!S.seenTip) parts.push(el("p", "sub", L("직원: \"홀드 모양마다 잡는 법이 달라요. 붙어 보면 알게 돼요.\"", "Staff: \"Each hold shape wants a different move. You'll feel it once you're on the wall.\"")));
        const row = el("div");
        for (let g = 0; g <= Math.min(5, S.best + 1); g++) { const b = btn(`${gname(g)}${S.sends[g] ? " ✔️" : ""}`, () => { if (start(g)) render(); }); b.dataset.grade = g; row.append(b); }
        parts.push(el("p", null, L("어느 문제를 붙을까요?", "Which problem will you try?")), row);
        return frame(parts);
      }
      parts.push(el("p", null, L(`${gname(r.g)} 문제, 펌핑 ${r.pump}/${limit()}`, `${gname(r.g)} problem, pump ${r.pump}/${limit()}`)));
      if (r.last && r.last !== "ok" && r.last !== "rest") parts.push(el("p", "say", L("손이 미끄러질 뻔했다. ", "Your hand nearly slips. ") + P(TIP[r.last])));
      if (r.betaShown === r.i) parts.push(el("p", "say", `${emo(c.mate)} ${nm(c.mate)}: "` + P(TIP[r.holds[r.i]]) + '"'));
      parts.push(wall(r));
      const row = el("div");
      for (const t of Object.keys(TECH)) { const b = btn(P(TECH[t][1]), () => { const x = move(t); S.seenTip = 1; save(); render(x && x.sent !== undefined ? doneMsg(x) : null); }); b.dataset.tech = t; row.append(b); }
      if (!r.rest && r.holds[r.i - 1] === "jug") { const b = btn(L("😮‍💨 저그에서 쉬기", "😮‍💨 Shake out on the jug"), () => { move("rest"); render(); }); b.dataset.tech = "rest"; row.append(b); }
      if (r.beta) { const b = btn(L("🗣️ 베타 묻기", "🗣️ Ask for beta"), () => { beta(); render(); }); b.dataset.tech = "beta"; row.append(b); }
      parts.push(row);
      frame(parts);
    }
    function doneMsg(x) {
      const box = el("div"); box.id = "climbing-result";
      box.append(el("p", "say", x.sent ? (x.fresh ? L(`${gname(x.g)} 첫 완등! 마지막 홀드를 두 손으로 잡았다.`, `First ${gname(x.g)} send! Both hands on the top hold.`) : L(`${gname(x.g)} 다시 완등.`, `Sent ${gname(x.g)} again.`))
        : L("펌핑이 와서 매트로 툭 떨어졌다.", "Pumped out. You drop onto the mat.")));
      if (x.sent && x.fresh && S.cur?.mate) box.append(el("p", null, L(`${nm(S.cur.mate)}이(가) 아래서 소리쳤다. "나이스!" (우정 +1)`, `${nm(S.cur.mate)} shouts from below. "Nice!" (bond +1)`)));
      return box;
    }
    function open() {
      if (S.cur && S.day === d()) return render();
      S.cur = null;
      const parts = [];
      if (S.day === d()) parts.push(el("p", null, L("오늘은 이미 다녀왔어요. 손바닥이 아직 화끈해요.", "You already climbed today. Your palms are still burning.")));
      else if (!near()) parts.push(el("p", null, L(`${pname()} 쪽에 있어요. 12~23시, 일일권 15000원.`, `It's near ${pname()}. 12:00-23:00, day pass ₩15,000.`)));
      else if (!openNow()) parts.push(el("p", null, L("12~23시에 열어요.", "Open 12:00-23:00.")));
      else {
        parts.push(el("p", null, L("암벽화를 신고 초크를 묻혔다. 누구랑 붙을까요? (일일권 15000원)", "Shoes on, chalk up. Who's climbing with you? (₩15,000)")));
        friends().sort((a, b) => (K.bonds?.score?.(b) || 0) - (K.bonds?.score?.(a) || 0)).slice(0, 4).forEach(id => { const b = btn(`${emo(id)} ${nm(id)}`, () => { if (enter(id)) render(); }); b.dataset.mate = id; parts.push(b); });
        const b = btn(L("🙂 혼자 간다", "🙂 Go alone"), () => { if (enter(null)) render(); }); b.dataset.mate = ""; parts.push(b);
      }
      parts.push(el("p", "sub", L(`최고 등급 ${S.best >= 0 ? gname(S.best) : "없음"}`, `Best grade ${S.best >= 0 ? gname(S.best) : "none"}`)));
      frame(parts);
    }
    K.climbing = { open, enter, start, move, beta, route, limit, TECH, HOLD, get state() { return S; } };
  });
})();
